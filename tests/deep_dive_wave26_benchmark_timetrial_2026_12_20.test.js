/**
 * Wave 26 Section C.4 — Blind 25-PDF Benchmark Human Time-Trial Telemetry Tests.
 *
 * Strictly zero fabricated competitor numbers: validates fail-closed CLI guards,
 * atomic persistence, per-tool/archetype aggregation, and NOT_RUN_REQUIRES_LICENSE
 * preservation for unrun commercial competitors.
 */
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const CLI_PATH = path.join(REPO_ROOT, 'dev-tools', 'benchmark_messy_pdfs.cjs');
const MANIFEST_PATH = path.join(REPO_ROOT, 'tests', 'fixtures', 'messy_pdf_benchmark', 'manifest.json');
const TEMPLATE_PATH = path.join(REPO_ROOT, 'tests', 'fixtures', 'messy_pdf_benchmark', 'time_trial_template.json');

const Bench = require(CLI_PATH);

describe('Wave 26 Benchmark Time-Trial Telemetry', () => {
  it('ships a clean time_trial_template.json with zero fabricated trials', () => {
    const tpl = JSON.parse(fs.readFileSync(TEMPLATE_PATH, 'utf8'));
    expect(tpl.schema).toBe('alloflow.messy_pdf_benchmark.time_trials.v1');
    expect(tpl.trials).toEqual([]);
    expect(tpl.competitorStatus.equidox).toBe('NOT_RUN_REQUIRES_LICENSE');
    expect(tpl.competitorStatus.commonlook).toBe('NOT_RUN_REQUIRES_LICENSE');
    expect(tpl.competitorStatus.adobe_acrobat_pro).toBe('NOT_RUN_REQUIRES_LICENSE');
  });

  it('rejects invalid docIds, missing competitor licenseEvidence, negative minutes, and out-of-range rubric scores', () => {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    const docMap = new Map(manifest.documents.map((d) => [d.id, d]));

    const base = {
      docId: 'tbl-01',
      tool: 'alloflow',
      reviewerId: 'REV-A',
      activeMinutes: 12.5,
      developerRescueRequired: false,
      rubric: { readingOrder: 3, tableHeaders: 3, altText: null, acroFormLabels: null, kerningTextIntegrity: 3 },
    };

    expect(() => Bench.validateTrialRecord({ ...base, docId: 'nope-99' }, docMap)).toThrow(/docId/i);
    expect(() => Bench.validateTrialRecord({ ...base, tool: 'fake_tool' }, docMap)).toThrow(/Invalid tool/i);
    expect(() => Bench.validateTrialRecord({ ...base, activeMinutes: -1 }, docMap)).toThrow(/activeMinutes/i);
    expect(() => Bench.validateTrialRecord({ ...base, rubric: { ...base.rubric, readingOrder: 4 } }, docMap)).toThrow(/rubric\.readingOrder/i);
    expect(() => Bench.validateTrialRecord({ ...base, tool: 'equidox', licenseEvidence: '' }, docMap)).toThrow(/licenseEvidence/i);
    expect(() => Bench.validateTrialRecord({ ...base, tool: 'commonlook' }, docMap)).toThrow(/licenseEvidence/i);
    expect(() => Bench.validateTrialRecord({ ...base, tool: 'adobe_acrobat_pro' }, docMap)).toThrow(/licenseEvidence/i);
  });

  it('records valid trials atomically via CLI and preserves NOT_RUN_REQUIRES_LICENSE for unrun competitors', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wave26-timetrial-'));
    try {
      const trialsPath = path.join(tmpDir, 'trials.json');

      const t1 = {
        docId: 'tbl-01',
        tool: 'alloflow',
        toolVersion: 'v9-local',
        reviewerId: 'REV-A',
        activeMinutes: 8,
        developerRescueRequired: false,
        atTested: 'NVDA + Firefox',
        rubric: { readingOrder: 3, tableHeaders: 3, altText: null, acroFormLabels: null, kerningTextIntegrity: 3 },
      };
      const t2 = {
        docId: 'krn-04',
        tool: 'alloflow',
        toolVersion: 'v9-local',
        reviewerId: 'REV-B',
        activeMinutes: 14,
        developerRescueRequired: true,
        rescueReason: 'manual heading polish',
        atTested: 'VoiceOver + Safari',
        rubric: { readingOrder: 2, tableHeaders: 3, altText: 2, acroFormLabels: null, kerningTextIntegrity: 3 },
      };
      const t3 = {
        docId: 'tbl-01',
        tool: 'equidox',
        toolVersion: 'trial-2026',
        reviewerId: 'REV-A',
        activeMinutes: 20,
        developerRescueRequired: false,
        licenseEvidence: 'synthetic-test-seat-only',
        atTested: 'NVDA + Firefox',
        rubric: { readingOrder: 3, tableHeaders: 3, altText: null, acroFormLabels: null, kerningTextIntegrity: 3 },
      };

      for (const rec of [t1, t2, t3]) {
        execFileSync(
          process.execPath,
          [CLI_PATH, '--record-trial', JSON.stringify(rec), '--trials', trialsPath, '--manifest', MANIFEST_PATH],
          { encoding: 'utf8' }
        );
      }

      const sumRaw = execFileSync(
        process.execPath,
        [CLI_PATH, '--timetrial-summary', '--trials', trialsPath, '--manifest', MANIFEST_PATH, '--json'],
        { encoding: 'utf8' }
      );
      const sum = JSON.parse(sumRaw);

      expect(sum.corpusSize).toBe(25);
      expect(sum.totalTrialsRecorded).toBe(3);
      expect(sum.byTool.alloflow.status).toBe('RECORDED_HUMAN_TRIALS');
      expect(sum.byTool.alloflow.trialCount).toBe(2);
      expect(sum.byTool.alloflow.uniqueDocs).toBe(2);
      expect(sum.byTool.alloflow.activeMinutesMean).toBe(11);
      expect(sum.byTool.alloflow.activeMinutesMedian).toBe(11);
      expect(sum.byTool.alloflow.rescueRatePct).toBe(50);

      expect(sum.byTool.equidox.status).toBe('RECORDED_HUMAN_TRIALS');
      expect(sum.byTool.equidox.activeMinutesMedian).toBe(20);

      expect(sum.byTool.commonlook.status).toBe('NOT_RUN_REQUIRES_LICENSE');
      expect(sum.byTool.commonlook.activeMinutesMedian).toBeNull();
      expect(sum.byTool.adobe_acrobat_pro.status).toBe('NOT_RUN_REQUIRES_LICENSE');

      const mdOut = execFileSync(
        process.execPath,
        [CLI_PATH, '--timetrial-summary', '--trials', trialsPath, '--manifest', MANIFEST_PATH, '--markdown'],
        { encoding: 'utf8' }
      );
      expect(mdOut).toContain('`commonlook` | `NOT_RUN_REQUIRES_LICENSE`');
      expect(mdOut).toContain('`adobe_acrobat_pro` | `NOT_RUN_REQUIRES_LICENSE`');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('keeps baseline --json summary working with 25 frozen PDFs and NOT_RUN_REQUIRES_LICENSE competitors', () => {
    const raw = execFileSync(process.execPath, [CLI_PATH, '--manifest', MANIFEST_PATH, '--json'], { encoding: 'utf8' });
    const d = JSON.parse(raw);
    expect(d.totals.documents).toBe(25);
    expect(d.totals.equidox).toBe('NOT_RUN_REQUIRES_LICENSE');
    expect(d.totals.commonlook).toBe('NOT_RUN_REQUIRES_LICENSE');
    expect(d.totals.adobeAcrobatPro).toBe('NOT_RUN_REQUIRES_LICENSE');
  });
});

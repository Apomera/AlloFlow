/**
 * Wave 39 Track 39C: Scientific Benchmark Rigor & Closed Calibration Loop tests.
 * Zero Chromium launches, zero network calls, zero edits to repo fixtures.
 */
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Bench = require('../dev-tools/benchmark_messy_pdfs.cjs');
const Calibrator = require('../dev-tools/calibrate_decision_model.cjs');
const Adapter = require('../desktop/mcp/decision_model_adapter.cjs');

const CALIBRATE_CLI = path.resolve(__dirname, '../dev-tools/calibrate_decision_model.cjs');

describe('Wave 39: benchmark_messy_pdfs.cjs exemptions & quantitative metrics', () => {
  it('exempts calendar weekday headers and Snellen eye-chart lines while flagging real kerning', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wave39-bench-kern-'));
    try {
      const cleanHtml = path.join(tmpDir, 'exempt.html');
      fs.writeFileSync(cleanHtml, [
        '<!doctype html><html lang="en"><head><title>Vision and Calendar</title></head><body>',
        '<table><tr><td>M</td><td>T</td><td>W</td><td>T</td><td>F</td></tr></table>',
        '<table><tr><td>S</td><td>M</td><td>T</td><td>W</td><td>T</td><td>F</td><td>S</td></tr></table>',
        '<p>E F P T O Z</p>',
        '<p>L P E D</p>',
        '<p>P E C F D</p>',
        '<p>E D F C Z P</p>',
        '<p>F E L O P Z D</p>',
        '<p>D E F P O T E C</p>',
        '</body></html>',
      ].join('\n'), 'utf8');

      const exemptRes = Bench.inspectHtml(cleanHtml);
      expect(exemptRes.spacedKerningNonCalendarHits).toBe(0);
      expect(exemptRes.spacedKerningExemptHits).toBeGreaterThanOrEqual(7);

      const badHtml = path.join(tmpDir, 'kerning.html');
      fs.writeFileSync(badHtml, '<html lang="en"><head><title>Bad</title></head><body><p>D E E R I N G</p><p>S C H O O L</p></body></html>', 'utf8');
      const badRes = Bench.inspectHtml(badHtml);
      expect(badRes.spacedKerningNonCalendarHits).toBe(2);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('computes reading-order fidelity, multiset table-cell F1, and form-widget recall accurately', () => {
    const roExact = Bench.computeReadingOrderScore(['Intro', 'Body', 'Footer'], ['intro', '  Body ', 'FOOTER']);
    expect(roExact.score).toBe(1);
    expect(roExact.kendallTau).toBe(1);
    expect(roExact.inversions).toBe(0);

    const roSwapped = Bench.computeReadingOrderScore(['A', 'B', 'C'], ['A', 'C', 'B']);
    expect(roSwapped.inversions).toBe(1);
    expect(roSwapped.kendallTau).toBeCloseTo(2 / 3, 4);
    expect(roSwapped.coverage).toBe(1);
    expect(roSwapped.score).toBeCloseTo(2 / 3, 4);
    expect(roSwapped.normalizedEditScore).toBeLessThan(1);

    const roPartial = Bench.computeReadingOrderScore(['A', 'B', 'C', 'D'], ['A', 'C']);
    expect(roPartial.coverage).toBe(0.5);
    expect(roPartial.kendallTau).toBe(1);
    expect(roPartial.score).toBe(0.5);

    const tbl = Bench.computeTableCellF1(
      [['Item', 'Qty'], ['Milk', '0'], ['Bread', '0']],
      [{ text: 'Item' }, { text: 'Qty' }, { text: 'Milk' }, { text: '0' }, { text: 'Bread' }, { text: '9' }],
    );
    expect(tbl.truePositives).toBe(5);
    expect(tbl.falsePositives).toBe(1);
    expect(tbl.falseNegatives).toBe(1);
    expect(tbl.f1).toBeCloseTo(5 / 6, 4);

    const form = Bench.computeFormWidgetRecall(
      [
        { name: 'student_name', label: 'Student Name' },
        { name: 'dob', label: 'Date of Birth' },
        { name: 'consent', label: 'Parent Consent' },
      ],
      [
        { name: 'student_name', label: 'Student Name' },
        { name: 'dob', label: 'Text2' },
      ],
    );
    expect(form.matchedCount).toBe(2);
    expect(form.labelMatchedCount).toBe(1);
    expect(form.recall).toBeCloseTo(2 / 3, 4);
    expect(form.labelMatchRate).toBeCloseTo(1 / 3, 4);
    expect(form.missingFields).toEqual(['consent']);
  });

  it('preserves real negatives and rejects spaced separator hyphens in numeric exact-match', () => {
    const ref = 'Call (877) 362 - 3500 re: § 071 - 101 - VII for 2024 - 25 on 2026-12-20; change -5%, -$12.50, temperature -4.';
    const ok = 'Call (877) 362 - 3500 re: § 071 - 101 - VII for 2024 - 25 on 2026-12-20; change −5%, $-12.50, temperature -4.';
    const cleanMatch = Bench.computeNumericExactMatch(ref, ok);
    expect(cleanMatch.isExactMatch).toBe(true);
    expect(cleanMatch.exactMatchRate).toBe(1);
    expect(cleanMatch.missingNumbers).toEqual([]);
    expect(cleanMatch.extraNumbers).toEqual([]);
    // Ensure spaced hyphens did NOT fabricate negative tokens
    expect(cleanMatch.extraNumbers.find((e) => ['-3500', '-101', '-25', '-12', '-20'].includes(e.token))).toBeUndefined();

    const droppedSign = 'Call (877) 362 - 3500 re: § 071 - 101 - VII for 2024 - 25 on 2026-12-20; change 5%, $12.50, temperature 4.';
    const bad = Bench.computeNumericExactMatch(ref, droppedSign);
    expect(bad.isExactMatch).toBe(false);
    const missingTokens = bad.missingNumbers.map((m) => m.token);
    expect(missingTokens).toEqual(expect.arrayContaining(['-5%', '-$12.50', '-4']));
  });

  it('summarizes time_trials.json separating human-measured vs simulated rows honestly', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wave39-trials-'));
    try {
      const trialsPath = path.join(tmpDir, 'time_trials.json');
      const payload = {
        schema: 'alloflow.messy_pdf_benchmark.time_trials.v1',
        trials: [
          { docId: 'tbl-01', tool: 'alloflow', reviewerId: 'H1', origin: 'human_measured', activeMinutes: 10, pages: 5, developerRescueRequired: false },
          { docId: 'tbl-02', tool: 'alloflow', reviewerId: 'H2', origin: 'human_measured', elapsedMinutes: 18, pages: 6, developerRescueRequired: false },
          { docId: 'sim-01', tool: 'alloflow', reviewerId: 'BOT', simulated: true, activeMinutes: 0.5, pages: 100, developerRescueRequired: false },
        ],
      };
      fs.writeFileSync(trialsPath, JSON.stringify(payload), 'utf8');

      const summary = Bench.summarizeTimeTrials(trialsPath);
      expect(summary.totalTrialsRecorded).toBe(3);
      expect(summary.humanMeasuredCount).toBe(2);
      expect(summary.simulatedCount).toBe(1);
      // Median computed over human-measured rows only: median([10, 18]) = 14, median([2, 3]) = 2.5
      expect(summary.medianMinutesPerDoc).toBe(14);
      expect(summary.medianMinutesPerPage).toBe(2.5);
      expect(summary.roiComparison.basis).toBe('ILLUSTRATIVE_ASSUMPTION_NOT_COMPETITOR_TRIAL');
      expect(summary.roiComparison.competitorStatus).toBe('NOT_RUN_REQUIRES_LICENSE');
      expect(summary.complianceClaim).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('Wave 39: calibrate_decision_model.cjs & closed calibration loop', () => {
  it('fits Platt/temperature scaling that improves Brier/ECE/NLL on miscalibrated predictions', () => {
    // Deliberately overconfident + positively biased synthetic scores
    const synthetic = [
      { probability: 0.99, label: 1 },
      { probability: 0.98, label: 1 },
      { probability: 0.97, label: 0 },
      { probability: 0.96, label: 1 },
      { probability: 0.95, label: 0 },
      { probability: 0.94, label: 1 },
      { probability: 0.93, label: 0 },
      { probability: 0.92, label: 0 },
      { probability: 0.85, label: 0 },
      { probability: 0.80, label: 0 },
      { probability: 0.70, label: 0 },
      { probability: 0.65, label: 0 },
    ];
    const fit = Calibrator.fitTemperatureCalibration(synthetic, 5);
    expect(fit.applied).toBe(true);
    expect(fit.temperature).toBeGreaterThanOrEqual(0.25);
    expect(fit.temperature).toBeLessThanOrEqual(4.0);
    expect(fit.bias).toBeGreaterThanOrEqual(-2.0);
    expect(fit.bias).toBeLessThanOrEqual(2.0);
    expect(fit.postNll).toBeLessThan(fit.preNll);
    expect(fit.postBrier).toBeLessThan(fit.preBrier);
    expect(fit.postEce).toBeLessThan(fit.preEce);

    // Too few samples -> conservative identity
    const tiny = Calibrator.fitTemperatureCalibration([{ probability: 0.9, label: 1 }], 5);
    expect(tiny.method).toBe('identity_insufficient_samples');
    expect(tiny.applied).toBe(false);
    expect(tiny.temperature).toBe(1);
    expect(tiny.bias).toBe(0);
  });

  it('renders valid accessible standalone SVG reliability diagram with XML escaping', () => {
    const pre = Calibrator.computeECE([
      { probability: 0.9, label: 1 },
      { probability: 0.8, label: 0 },
      { probability: 0.2, label: 0 },
    ], 5);
    const svg = Calibrator.renderReliabilityDiagramSvg(pre.bins, {
      task: 'needsRescue <test>&"1"',
      preBrier: 0.23,
      preEce: pre.ece,
      postBrier: 0.14,
      postEce: 0.05,
      calibratedBins: pre.bins,
    });
    expect(svg).toContain('<svg ');
    expect(svg).toContain('role="img"');
    expect(svg).toContain('aria-labelledby="rel-title rel-desc"');
    expect(svg).toContain('<title id="rel-title">');
    expect(svg).toContain('<desc id="rel-desc">');
    expect(svg).toContain('&lt;test&gt;&amp;&quot;1&quot;');
    expect(svg).not.toContain('<test>');
    expect(svg).toContain('#b91c1c');
    expect(svg).toContain('#0f4c81');
    expect(svg).toContain('Advisory only');
  });

  it('runs CLI --input-mode raw and writes calibration JSON + SVG artifacts offline', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wave39-cal-cli-'));
    try {
      const calPath = path.join(tmpDir, 'decision_calibration.json');
      const svgPath = path.join(tmpDir, 'reliability.svg');
      const stdout = execFileSync(
        process.execPath,
        [CALIBRATE_CLI, '--input-mode', 'raw', '--out-calibration', calPath, '--out-svg', svgPath, '--json'],
        { encoding: 'utf8', shell: false },
      );
      const report = JSON.parse(stdout);
      expect(report.inputModeRequested).toBe('raw');
      expect(report.totalDocs).toBe(25);
      expect(report.providersUsed).toEqual(['offline_heuristic']);
      expect(report.externalEgressAttempted).toBe(false);
      expect(report.perDocument.some((d) => d.inputMode === 'raw_pdf_text' || d.inputMode === 'raw_pdf_empty_scan')).toBe(true);

      const artifact = JSON.parse(fs.readFileSync(calPath, 'utf8'));
      expect(artifact.schema).toBe('alloflow.decision_calibration.v1');
      expect(artifact.complianceClaim).toBe(false);
      expect(artifact.tasks.needsRescue).toBeDefined();

      const svg = fs.readFileSync(svgPath, 'utf8');
      expect(svg).toContain('<svg ');
      expect(svg).toContain('</svg>');

      const loaded = Adapter.loadCalibrationProfile(calPath);
      expect(loaded.valid).toBe(true);
      expect(loaded.tasks.needsRescue).toBeDefined();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('fails closed in decision_model_adapter.cjs on corrupt/out-of-range calibration profiles and preserves FERPA/SSRF gates', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wave39-adapter-cal-'));
    try {
      const badJson = path.join(tmpDir, 'bad.json');
      fs.writeFileSync(badJson, '{corrupt', 'utf8');
      expect(Adapter.loadCalibrationProfile(badJson).valid).toBe(false);

      const badRange = path.join(tmpDir, 'range.json');
      fs.writeFileSync(badRange, JSON.stringify({
        schema: 'alloflow.decision_calibration.v1',
        tasks: {
          requiresOcr: { temperature: 99, bias: 0 },
          hasComplexTables: { temperature: 1, bias: -9 },
        },
      }), 'utf8');
      const loadedRange = Adapter.loadCalibrationProfile(badRange);
      expect(loadedRange.valid).toBe(false);
      expect(loadedRange.rejectedTasks).toEqual(['requiresOcr', 'hasComplexTables']);
      expect(Adapter.applyCalibratedProbability(0.7, loadedRange, 'requiresOcr')).toBe(0.7);
      expect(Adapter.applyCalibratedProbability(1.5, loadedRange, 'requiresOcr')).toBeNull();
      expect(Adapter.loadCalibrationProfile(path.join(tmpDir, 'missing.json')).valid).toBe(false);

      const validFile = path.join(tmpDir, 'valid.json');
      fs.writeFileSync(validFile, JSON.stringify({
        schema: 'alloflow.decision_calibration.v1',
        tasks: {
          requiresOcr: { method: 'platt_temperature_scaling', temperature: 2.0, bias: -0.5, applied: true },
        },
      }), 'utf8');
      const loadedValid = Adapter.loadCalibrationProfile(validFile);
      expect(loadedValid.valid).toBe(true);
      const scaled = Adapter.applyCalibratedProbability(0.8, loadedValid, 'requiresOcr');
      expect(scaled).toBeGreaterThan(0);
      expect(scaled).toBeLessThan(0.8);
      expect(Adapter.applyCalibratedProbability(0.8, loadedValid, 'unknownTask')).toBe(0.8);

      // Via env var + alias export
      const resCal = await Adapter.triageDocumentWithDecisionModel({
        html: '<main><h1>Policy</h1><p>Public board notice.</p></main>',
        env: { ALLOFLOW_DECISION_CALIBRATION_PATH: validFile },
      });
      expect(resCal.calibrationApplied).toBe(true);
      expect(resCal.calibrationStatus).toBe('applied');
      expect(resCal.decisions.requiresOcr.calibrationApplied).toBe(true);
      expect(resCal.complianceClaim).toBe(false);
      expect(resCal.canAutoApprovePublish).toBe(false);

      // Corrupt profile falls back gracefully with calibrationApplied: false
      const resFallback = await Adapter.evaluateDecision({
        html: '<main><h1>Policy</h1><p>Public board notice.</p></main>',
        calibrationProfile: badJson,
      });
      expect(resFallback.calibrationApplied).toBe(false);
      expect(resFallback.calibrationStatus).toBe('fallback_invalid_profile');

      // FERPA hard block & SSRF block remain untouched even when calibrationProfile is valid
      let calls = 0;
      const resFerpa = await Adapter.evaluateDecisions({
        containsStudentRecord: true,
        enableDecisionModel: true,
        env: { GEMINI_API_KEY: 'live-key', ALLOFLOW_DECISION_CALIBRATION_PATH: validFile },
        text: 'IEP confidential note.',
        fetchImpl: async () => {
          calls++;
          throw new Error('must not egress');
        },
      });
      expect(calls).toBe(0);
      expect(resFerpa.routingReason).toBe('FERPA_STUDENT_RECORDS_HARD_BLOCK');
      expect(resFerpa.externalEgressAttempted).toBe(false);
      expect(resFerpa.complianceClaim).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

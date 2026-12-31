import { afterAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const ROOT = process.cwd();

const BOOKMARKS_PATH = resolve(ROOT, 'docs', 'pps-deployment', 'chromebook-managed-bookmarks.json');
const ALLOWLIST_PATH = resolve(ROOT, 'docs', 'pps-deployment', 'chromebook-allowlist-urls.txt');
const RUNBOOK_PATH = resolve(ROOT, 'docs', 'pps-deployment', 'DISTRICT-SELF-HOSTING-RUNBOOK.md');
const GENERATOR_PATH = resolve(ROOT, 'dev-tools', 'generate_pps_trust_evidence.cjs');
const EVIDENCE_DIR = resolve(ROOT, '.codex-artifacts', 'pps-review');
const EVIDENCE_JSON_PATH = resolve(EVIDENCE_DIR, 'PPS-PRE-AUDIT-EVIDENCE.json');
const EVIDENCE_HTML_PATH = resolve(EVIDENCE_DIR, 'PPS-PRE-AUDIT-EVIDENCE.html');

const generator = require2(GENERATOR_PATH);
const axe = require2('axe-core');

const EXPECTED_DISCLAIMER =
  'Automated Pre-Audit Engineering Evidence — Supports, and does NOT replace, independent third-party WCAG 2.2 AA / VPAT manual assistive-technology testing.';

const EXPECTED_FLAGSHIP_FILES = [
  'pps-launch.html',
  'pae-study.html',
  'pae-library.html',
  'allopedia-k3.html',
  'ada-title2-workbench.html',
  'packets-sel.html',
  'packets-quiz-export.html',
  'packets-results.html',
  'packets-pathway.html',
  'packets-math-pathway.html',
  'packets-literacy-cbm.html',
  'packets-stem-lab.html',
  'remediation.html'
];

const tempDirs = [];

afterAll(() => {
  for (const d of tempDirs) {
    try {
      rmSync(d, { recursive: true, force: true });
    } catch (_) {}
  }
});

describe('Wave G — PPS District IT Deployment Pack', () => {
  it('validates chromebook-managed-bookmarks.json against Google Admin ManagedBookmarks schema', () => {
    expect(existsSync(BOOKMARKS_PATH)).toBe(true);
    const raw = readFileSync(BOOKMARKS_PATH, 'utf8');
    const parsed = JSON.parse(raw);

    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed).toHaveLength(6);
    expect(parsed[0]).toEqual({ toplevel_name: 'Portland Public Schools — AlloFlow' });

    const expectedEntries = [
      { name: 'PPS Toolkit Launcher', url: 'https://YOUR-ALLOFLOW-HOST/app/pps-launch.html' },
      { name: 'PAE Learning Lab (Adult Ed)', url: 'https://YOUR-ALLOFLOW-HOST/pae-study.html' },
      { name: 'AlloPedia K–3 Visual Explorer', url: 'https://YOUR-ALLOFLOW-HOST/allopedia-k3.html' },
      { name: 'ADA Title II & Title VI Workbench', url: 'https://YOUR-ALLOFLOW-HOST/ada-title2-workbench.html' },
      { name: '2-Min Self-Guided Demo Tour', url: 'https://YOUR-ALLOFLOW-HOST/app/pps-launch.html?tour=1' }
    ];

    expect(parsed.slice(1)).toEqual(expectedEntries);
    expect(generator.scanSensitiveHits(raw)).toEqual([]);
  });

  it('validates chromebook-allowlist-urls.txt covers Securly/GoGuardian/Google Admin, zero third-party CDNs, and Staff-Only AI blocking', () => {
    expect(existsSync(ALLOWLIST_PATH)).toBe(true);
    const text = readFileSync(ALLOWLIST_PATH, 'utf8');

    expect(text).toContain('Securly');
    expect(text).toContain('GoGuardian');
    expect(text).toContain('Google Admin');
    expect(text).toContain('https://YOUR-ALLOFLOW-HOST/*');
    expect(text).toMatch(/Zero third-party CDNs/i);
    expect(text).toMatch(/BLOCKED on Student/i);
    expect(text).toContain('https://generativelanguage.googleapis.com/*');
    expect(text).toContain('https://api.openai.com/*');
    expect(text).toContain('https://api.anthropic.com/*');
    expect(generator.scanSensitiveHits(text)).toEqual([]);
  });

  it('validates DISTRICT-SELF-HOSTING-RUNBOOK.md covers AGPL-3.0, 3 hosting stacks, and verification commands', () => {
    expect(existsSync(RUNBOOK_PATH)).toBe(true);
    const md = readFileSync(RUNBOOK_PATH, 'utf8');

    expect(md).toContain('GNU AGPL-3.0');
    expect(md).toMatch(/zero backend database/i);
    expect(md).toMatch(/zero license server/i);
    expect(md).toMatch(/zero expiring/i);
    expect(md).toMatch(/zero student PII egress/i);
    expect(md).toContain('Cloudflare Pages');
    expect(md).toContain('Google Cloud Storage / Firebase Hosting');
    expect(md).toContain('IIS / Nginx / Apache');
    expect(md).toContain('node dev-tools/verify_district_build.cjs');
    expect(md).toContain('node dev-tools/generate_pps_trust_evidence.cjs');
    expect(md).toContain('Test This Chromebook');
    expect(md).toMatch(/does \*\*not\*\* replace, independent third-party WCAG 2\.2 AA \/ VPAT/i);
    expect(generator.scanSensitiveHits(md)).toEqual([]);
  });
});

describe('Wave G — Automated Pre-Audit Engineering Trust Evidence Packet', () => {
  it('verifies live generated JSON & HTML artifacts exist in Git-ignored .codex-artifacts/pps-review/ with GIT_LEAK_COUNT=0', () => {
    expect(existsSync(EVIDENCE_JSON_PATH)).toBe(true);
    expect(existsSync(EVIDENCE_HTML_PATH)).toBe(true);

    // Verify Git ignores the output directory and reports zero untracked leaks
    const ignored = execFileSync(
      'git',
      ['check-ignore', '.codex-artifacts/pps-review/PPS-PRE-AUDIT-EVIDENCE.json', '.codex-artifacts/pps-review/PPS-PRE-AUDIT-EVIDENCE.html'],
      { cwd: ROOT, encoding: 'utf8' }
    ).trim().split(/\r?\n/).filter(Boolean);
    expect(ignored).toHaveLength(2);

    const statusOut = execFileSync(
      'git',
      ['status', '--porcelain', '.codex-artifacts'],
      { cwd: ROOT, encoding: 'utf8' }
    ).trim();
    expect(statusOut).toBe('');
  });

  it('validates the evidence schema, disclaimer, both PAE pages, all PAE and AlloPedia banks, and 5 passing gates', () => {
    const raw = readFileSync(EVIDENCE_JSON_PATH, 'utf8');
    const report = JSON.parse(raw);

    expect(report.schemaVersion).toBe('pps-pre-audit-evidence/1');
    expect(report.license).toBe('GNU AGPL-3.0');
    expect(report.disclaimer).toBe(EXPECTED_DISCLAIMER);
    expect(report.nonCertificationNotice.statement).toBe(EXPECTED_DISCLAIMER);
    expect(report.nonCertificationNotice.certifiesWcagCompliance).toBe(false);
    expect(report.nonCertificationNotice.replacesManualVpatTesting).toBe(false);

    // Include both standalone PAE pages in the mirror and CSP check.
    expect(report.flagshipPages.map((p) => p.file)).toEqual(EXPECTED_FLAGSHIP_FILES);
    expect(report.summary.flagshipPageCount).toBe(13);
    expect(report.summary.flagshipExistsCount).toBe(13);
    expect(report.summary.flagshipCspCount).toBe(13);
    expect(report.summary.flagshipThreeWayParityCount).toBe(13);
    expect(report.summary.allFlagshipThreeWayParity).toBe(true);
    expect(report.summary.allFlagshipHaveCsp).toBe(true);

    for (const page of report.flagshipPages) {
      expect(page.exists).toBe(true);
      expect(page.bytes).toBeGreaterThan(0);
      expect(page.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(page.hasCspMeta).toBe(true);
      expect(typeof page.externalNonXmlnsUrlCount).toBe('number');
      expect(typeof page.inlineScriptCount).toBe('number');
      expect(typeof page.inlineEventHandlerCount).toBe('number');
      expect(page.mirrorParity.publicExists).toBe(true);
      expect(page.mirrorParity.publicMatchesRoot).toBe(true);
      expect(page.mirrorParity.buildExists).toBe(true);
      expect(page.mirrorParity.buildMatchesRoot).toBe(true);
      expect(page.mirrorParity.threeWayParity).toBe(true);
    }

    // This report covers PAE and AlloPedia. The district bundle also has reading and fluency clips.
    expect(report.offlineAudio.pae.clipCount).toBe(237);
    expect(report.offlineAudio.paeBridge.clipCount).toBe(100);
    expect(report.offlineAudio.paeBridge.totalBytes).toBeGreaterThan(0);
    expect(report.offlineAudio.paeMultilingual.clipCount).toBe(720);
    expect(report.offlineAudio.paePrelit.clipCount).toBe(528);
    expect(report.offlineAudio.allopedia.clipCount).toBe(624);
    expect(report.offlineAudio.allManifestsPresent).toBe(true);
    expect(report.offlineAudio.totalClips).toBe(2209);
    expect(report.summary.offlineAudioPaeClips).toBe(1585);
    expect(report.summary.offlineAudioTotalClips).toBe(2209);

    // All 5 repo gates passed
    expect(report.gates).toHaveLength(5);
    expect(report.gates.map((g) => g.id)).toEqual([
      'shell-boundaries',
      'student-ai-gating',
      'view-props',
      'pae-audio',
      'allopedia-audio'
    ]);
    for (const gate of report.gates) {
      expect(gate.exitCode).toBe(0);
      expect(gate.status).toBe('PASS');
      expect(gate.summary.length).toBeGreaterThan(5);
    }
    expect(report.summary.allGatesPassed).toBe(true);
    expect(report.securitySanity.zeroNetworkExecution).toBe(true);
    expect(report.securitySanity.sensitiveHits).toBe(0);
    expect(generator.scanSensitiveHits(raw)).toEqual([]);
  });

  it('validates PPS-PRE-AUDIT-EVIDENCE.html enforces script-src none, 0 script tags, 0 external URLs, Letter print layout, disclaimer, and axe-core AA cleanliness', async () => {
    const html = readFileSync(EVIDENCE_HTML_PATH, 'utf8');

    expect(html).toContain(EXPECTED_DISCLAIMER);
    expect(html).toContain('MaineCITE');
    expect(html).toContain('Iris Network');
    expect(html).toMatch(/<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*script-src 'none'/i);
    expect(html).toMatch(/<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*connect-src 'none'/i);
    expect(html).toMatch(/@page\s*\{\s*size:\s*letter;/i);
    expect(html).toContain('@media print');

    // Strict zero-script, zero-inline-handler, zero-external-URL guarantees
    expect(/<script\b/i.test(html)).toBe(false);
    expect(/https?:\/\//i.test(html)).toBe(false);
    expect(/\son[a-z]+\s*=/i.test(html)).toBe(false);
    expect(generator.scanSensitiveHits(html)).toEqual([]);

    // Mount into JSDOM and verify axe-core WCAG 2.1 AA structural checks
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    document.documentElement.lang = parsed.documentElement.lang || 'en';
    document.head.innerHTML = parsed.head.innerHTML;
    document.body.innerHTML = parsed.body.innerHTML;

    const results = await axe.run(document.documentElement, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      rules: {
        'color-contrast': { enabled: false }
      }
    });
    expect(results.violations).toEqual([]);
  });

  it('supports deterministic --out-dir generation and zero sensitive hits across all owned Wave G files', () => {
    const out1 = mkdtempSync(join(tmpdir(), 'alloflow-waveg-1-'));
    const out2 = mkdtempSync(join(tmpdir(), 'alloflow-waveg-2-'));
    tempDirs.push(out1, out2);

    const mockGates = [
      { id: 'shell-boundaries', name: 'Shell Boundary Integrity', command: 'node dev-tools/check_shell_boundaries.cjs', exitCode: 0, status: 'PASS', summary: 'OK' }
    ];

    const r1 = generator.generateTrustEvidence({ rootDir: ROOT, outDir: out1, gatesOverride: mockGates });
    const r2 = generator.generateTrustEvidence({ rootDir: ROOT, outDir: out2, gatesOverride: mockGates });

    // Byte-for-byte deterministic output across separate output directories
    expect(r1.jsonText).toBe(r2.jsonText);
    expect(r1.htmlText).toBe(r2.htmlText);
    expect(existsSync(join(out1, 'PPS-PRE-AUDIT-EVIDENCE.json'))).toBe(true);
    expect(existsSync(join(out1, 'PPS-PRE-AUDIT-EVIDENCE.html'))).toBe(true);

    // Sensitive leak detector catches synthetic Windows path & service account patterns
    const fakePath = ['C:', 'Users', 'exampleuser', 'secret.txt'].join('\\');
    const fakeSa = 'bot@demo-proj' + '.iam.gserviceaccount.com';
    expect(generator.scanSensitiveHits(fakePath).length).toBeGreaterThan(0);
    expect(generator.scanSensitiveHits(fakeSa).length).toBeGreaterThan(0);

    // Zero sensitive hits in all Wave G tracked files + generated evidence files
    const TEST_PATH = resolve(ROOT, 'tests', 'wave_g_trust_evidence.test.js');
    for (const filePath of [BOOKMARKS_PATH, ALLOWLIST_PATH, RUNBOOK_PATH, GENERATOR_PATH, TEST_PATH, EVIDENCE_JSON_PATH, EVIDENCE_HTML_PATH]) {
      const content = readFileSync(filePath, 'utf8');
      expect(generator.scanSensitiveHits(content)).toEqual([]);
    }
  });
});

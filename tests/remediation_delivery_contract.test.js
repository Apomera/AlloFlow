// Exercise the built engines and read the actual download back through JSZip.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { TextEncoder, TextDecoder } from 'node:util';

const require = createRequire(import.meta.url);
const JSZip = require('jszip');
const { JSDOM } = require('jsdom');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const text = n => '<!doctype html><html lang="en"><head><title>Activity</title></head>' +
  '<body><h1>Weather</h1><p>Unique activity ' + n + '</p></body></html>';

describe.each(['doc_pipeline_module.js', 'doc_pipeline_browser_module.js'])('delivery through %s', moduleName => {
  let dom, w, p, rows, toasts, blob;
  beforeEach(() => {
    dom = new JSDOM('', { runScripts: 'outside-only', url: 'https://example.invalid/' });
    w = dom.window;
    Object.assign(w, { AlloModules: {}, JSZip, TextEncoder, TextDecoder });
    Object.defineProperty(w, 'crypto', { value: webcrypto });
    for (const file of ['dompurify/3.4.17/purify.min.js', 'accessibility_evidence_module.js',
      'verification_policy_module.js', moduleName]) w.eval(readFileSync(file, 'utf8'));
    toasts = [];
    rows = [];
    blob = undefined;
    w.URL.createObjectURL = b => { blob = b; return 'blob:test'; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = () => {};
    p = w.AlloModules.createDocPipeline({
      state: { pdfBatchQueue: rows, pdfBatchSummary: { fullyVerified: 99, succeeded: 99, reviewRequired: 0 } },
      t: key => key, addToast: (...args) => toasts.push(args), warnLog: () => {},
    });
  });
  afterEach(() => dom?.window.close());

  async function add(fileName, i, overrides = {}) {
    const r = {
      accessibleHtml: p.sanitizeRemediationHtml(text(i)), afterScore: 100, integrityCoverage: 100,
      verificationState: 'complete', afterScoreVerified: true, fullyVerifiedSuccess: true,
      verificationAudit: { score: 100, issues: [], chunksRequested: 1, chunksAudited: 1 },
      axeAudit: { score: 100, totalViolations: 0, totalIncomplete: 0 },
      secondEngineAudit: { score: 100, failViolations: 0, potentialViolations: 0, manualViolations: 0 },
      ...overrides,
    };
    r.verificationHtmlBinding = await p.createVerificationHtmlBinding(r.accessibleHtml);
    const result = await p.rehydrateVerificationHtmlBinding(r);
    expect(p.isLiveVerificationHtmlBound(result)).toBe(true);
    rows.push({ fileName, id: 'row' + i, status: 'done', result });
    return result;
  }
  async function download() {
    blob = undefined;
    await p.downloadBatchResults();
    expect(blob, JSON.stringify(toasts)).toBeTruthy();
    const bytes = blob.arrayBuffer ? await blob.arrayBuffer() : await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(blob);
    });
    const zip = await JSZip.loadAsync(bytes, { checkCRC32: true });
    const read = name => zip.file(name).async('string');
    const report = JSON.parse(await read('telemetry.json'));
    return { zip, report, read };
  }

  it('keeps signs and unambiguous measurement labels while tolerating harmless notation', () => {
    const losses = (...args) => Array.from(p.numericFidelityLosses(...args));
    for (const [a, b] of [
      ['Sunrise -5 degrees. Midday 3 degrees.', 'Sunrise 5 degrees. Midday -3 degrees.'],
      ['At dawn −5 °C', 'At dawn 5 °C'],
      ['Sunrise−5°C', 'Sunrise5°C'],
      ['Sunrise-5°C Midday3°C', 'Sunrise5°C Midday-3°C'],
      ['Find x−3', 'Find x3'],
      ['Calculate 5−3', 'Calculate 53'],
      ['Charge +4', 'Charge 4'],
      ['Error ±0.5', 'Error 0.5'],
      ['Room A 5 kg Room B 3 kg', 'Room A 3 kg Room B 5 kg'],
      ['Dawn:-5 Midday:3', 'Dawn:5 Midday:-3'],
      ['x≥2', 'x≤2'],
      ['Speed < -3,5', 'Speed > -3,5'],
      ['−3,5 °C', '3,5 °C'],
      ['-5. Compare.', '5. Compare.'],
      ['5 -3', '5 3'],
      ['درجة −٥', 'درجة ٥'],
      ['.25', '25'],
      ['.5 mg', '5 mg'],
      ['−$5', '$5'],
      ['5 €', '5 £'],
      ['5 kg', '5 g'],
      ['5 °C', '5 °F'],
      ['3%', '3'],
      ['٣٫٥', '٣٥'],
      ['½', '12'],
      ['1/2', '1/3'],
      ['1½', '11/2'],
      ['8:05', '9:05'],
    ]) expect(losses(a, b), a).not.toEqual([]);
    for (const [a, b] of [
      ['At dawn −5 °C', 'At dawn -5°C'],
      ['Sunrise−5°C', 'Sunrise -5 °C'],
      ['Grades K–5', 'Grades K-5'],
      ['Find x−3', 'Find x-3'],
      ['Grades K-5. Find n−3.', 'Grades K–5. Find n - 3.'],
      ['Calculate 5−3', 'Calculate 5 - 3'],
      ['Value >= 3', 'Value ≥3'],
      ['x < -5', 'x<-5'],
      ['Room 2 at 8:30', 'Room 2 at 8:30'],
      ['Reading −3.50 kg', 'Reading -3.5kg'],
      ['.50 mg', '0.5mg'],
      ['− $ .25', '$−0.25'],
      ['5 lbs', '5 lb'],
      ['1½', '1 1/2'],
      ['1 / 2', '½'],
      ['8 : 05', '8:05'],
      ['2026-12-10', '2026-12-10'],
      ['Call 555-0123', 'Call 555-0123'],
      ['Read pages 3-5', 'Read pages 3–5'],
      ['Page 1', 'Page 2'],
      ['Task 7', 'Task 7'],
    ]) expect(losses(a, b), a).toEqual([]);
    expect(losses('Temperature -5', 'Temperature 5 -5', null, 'Temperature 5')).toContain('-5');
  });

  it('credits only summarized ticks while preserving the actual observation in both builds', () => {
    const original = 'Axis $10 $20 $30 $40 $50 $60 Reading $40';
    const compare = out => Array.from(p.numericFidelityLosses(original, out, null, out, new Map(), [{ text: original }]));
    expect(compare('Axis $10 to $60. Reading $40')).toEqual([]);
    expect(compare('Axis $10 to $60. Reading -$40')).toContain('$40');
    expect(compare('Axis $10 to $60.')).toContain('$40');
  });

  it('pairs only unambiguous values and leaves repeated readings for the reviewer', () => {
    const compare = (before, after) => {
      const observed = new Map();
      const values = p.numericFidelityLosses(before, after, null, after, observed);
      return Array.from(p.numericValueEvidence(values, observed), e => [e.value, e.observed]);
    };
    expect(compare('Sunrise −5 degrees. Midday 3 degrees.', 'Sunrise 5 degrees. Midday −3 degrees.'))
      .toEqual([['-5', '5'], ['3', '-3']]);
    expect(compare('Room A 5 kg Room B 3 kg', 'Room A 3 kg Room B 5 kg'))
      .toEqual([['5kg', '3kg'], ['3kg', '5kg']]);
    expect(compare('Test −5. Test −5.', 'Test 5. Test −5.')).toEqual([['-5', undefined]]);
    expect(compare('Dawn −5.', 'Dawn −5.')).toEqual([]);
    expect(compare('Balance − $ 5', 'Balance $5')).toEqual([['-$5', '$5']]);
  });

  it('requires evidence for a score and for a previously complete result', async () => {
    const result = await add('sample.pdf', 0);
    expect(p.distributionVerdict(result).level).toBe('ready');
    expect(p.taggedPdfReleaseGate(result).ok).toBe(true);
    expect(p.remediationOutcome(result).state).toBe('success');
    const { secondEngineAudit, ...original } = result;
    const initial = await p.rehydrateVerificationHtmlBinding({ ...original, equalAccessAudit: secondEngineAudit });
    expect(p.isLiveVerificationHtmlBound(initial)).toBe(true);
    expect(p.distributionVerdict(initial).level).toBe('ready');
    expect(p.remediationOutcome(initial).state).toBe('success');
    for (const [reason, saved] of Object.entries({
      scoreOnly: { afterScore: 100 },
      claimOnly: { afterScore: 100, verificationState: 'complete' },
      missingSemantic: { afterScore: 100, axeAudit: result.axeAudit, secondEngineAudit: result.secondEngineAudit },
      axeOnly: { afterScore: 100, axeAudit: result.axeAudit },
      missingSecond: { ...result, secondEngineAudit: null },
      staleHtml: { ...result, accessibleHtml: text(2) },
      explicitReview: { ...result, requiresManualReview: true },
      scoreWithheld: { ...result, afterScoreVerified: false },
      incompleteEvidence: { ...result, fullyVerifiedSuccess: false },
      expertReview: { ...result, needsExpertReview: true },
      valueChanged: { ...result, fidelityNotes: [{ kind: 'numeric' }] },
      reviewCount: { ...result, verificationReviewCount: 1 },
      manualIssue: { ...result, verificationAudit: { ...result.verificationAudit, issues: [{ requiresManualReview: true }] } },
    })) {
      // Spreading drops the runtime-only proof. Restore it before testing each independent hold.
      const record = saved.verificationHtmlBinding ? await p.rehydrateVerificationHtmlBinding(saved) : saved;
      if (saved.accessibleHtml === result.accessibleHtml) expect(p.isLiveVerificationHtmlBound(record)).toBe(true);
      if (['explicitReview', 'reviewCount', 'scoreWithheld', 'incompleteEvidence'].includes(reason)) {
        expect(record, reason).toMatchObject({ requiresManualReview: true, afterScoreVerified: false, fullyVerifiedSuccess: false });
        expect(p.batchVerificationFor(record).fullyVerifiedSuccess, reason).toBe(false);
      }
      expect(p.distributionVerdict(record).level, reason).toBe('review');
      expect(p.taggedPdfReleaseGate(record).ok, reason).toBe(false);
      expect(p.remediationOutcome(record), reason).toMatchObject({ state: 'incomplete', requiresManualReview: true });
    }
  });

  it('reserves all final paths and preserves every body in every input order', async () => {
    const names = ['Lesson.pdf', 'Lesson.docx', 'lesson-2.pdf'];
    for (const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]) {
      rows.length = 0;
      for (const i of order) await add(names[i], i);
      const { report, zip, read } = await download();
      expect(report.summary).toMatchObject({ processed: 3, fullyVerified: 3, reviewRequired: 0, succeeded: 3 });
      expect(Object.keys(zip.files)).toHaveLength(6);
      expect(new Set(Object.keys(zip.files).map(x => x.toLowerCase())).size).toBe(6);
      for (const f of report.files) {
        const { html } = f.artifacts;
        const content = await read(html.name);
        expect(content).toContain('Unique activity ' + names.indexOf(f.fileName));
        expect(html).toMatchObject({ name: f.zipName + '_accessible.html', matchesAuditedHtml: true,
          sha256: sha256(content), auditedSha256: sha256(content), bytes: Buffer.byteLength(content) });
      }
    }
  });

  it('reserves the typeset suffix and shares the same manifest with Electron', async () => {
    for (const [i, file] of ['Unit.pdf', 'Unit_typeset.pdf', 'Unit-2.txt', 'Unit.docx'].entries()) await add(file, i);
    let payload;
    w.alloAPI = { remediation: { saveFiles: async x => { payload = x; return { canceled: true }; } } };
    await p.downloadBatchResults();
    const files = new Map(payload.files.map(f => [f.name, Buffer.from(f.data, 'base64')]));
    const { files: report } = JSON.parse(files.get('telemetry.json').toString());
    expect(files.size).toBe(7);
    expect(new Set(report.flatMap(f => ['_tagged.pdf', '_typeset_tagged.pdf'].map(s => f.zipName.toLowerCase() + s))).size).toBe(8);
    report.forEach((f, i) => expect(files.get(f.artifacts.html.name).toString()).toContain('Unique activity ' + i));
  });

  it('keeps a bound expert hold in every report and withholds unattended tagged output', async () => {
    const expert = await add('Expert.pdf', 0, { needsExpertReview: true, expertReviewReason: 'content-fidelity',
      fidelityNotes: [{ kind: 'numeric', msg: 'A value changed.' }] });
    rows[0].base64 = 'JVBERi0xLjcK';
    expect(p.batchVerificationFor(expert)).toMatchObject({ verificationState: 'review-required', requiresManualReview: true });
    await add('Clear.docx', 1);
    const { report, read, zip } = await download();
    expect(report.summary).toMatchObject({ processed: 2, fullyVerified: 1, reviewRequired: 1, needsExpert: 1, succeeded: 1, above90Verified: 1 });
    expect(report.files[0]).toMatchObject({ needsExpertReview: true, verificationState: 'review-required', afterScoreVerified: false,
      requiresManualReview: true, artifacts: { pdf: null, html: { matchesAuditedHtml: true } } });
    expect(report.files[0].verificationReasons).toContain('expert-review-required');
    expect(report.files[0].taggedPdf).toContain('EXCLUDED');
    expect(zip.file('Expert_tagged.pdf')).toBeNull();
    const row = (await read('batch_accessibility_report.csv')).split('\n')[1];
    expect(row).toContain('"review-required",No,Yes,');
    expect(row).toContain('expert-review-required');
    const html = await read('batch_report.html');
    expect(html).toContain('Expert review required');
    expect(html).toContain('1 Fully verified');
    expect(html).toContain('1 Need review');
    expect(html).toContain('Processed · review required');
  });

  it('preserves source holds across all batch reports even with a bound 100 and no expert flag', async () => {
    const notes = [
      { kind: 'linkDestination', msg: 'Check link 1.', evidence: [{ link: 1, url: 'private.example.edu' }] },
      { kind: 'tableAssociation', msg: 'Check row 2.', evidence: [{ row: 2, value: 'private cell' }] },
    ];
    const record = await add('Review.pdf', 0, { fidelityNotes: notes });
    rows[0].base64 = 'JVBERi0xLjcK';
    expect(p.taggedPdfReleaseGate(record).ok).toBe(false);
    expect(p.batchVerificationFor(record)).toMatchObject({ fullyVerifiedSuccess: false, requiresManualReview: true });
    const { report, read, zip } = await download();
    expect(report.summary).toMatchObject({ fullyVerified: 0, reviewRequired: 1 });
    expect(report.files[0].artifacts.pdf).toBeNull();
    expect(zip.file('Review_tagged.pdf')).toBeNull();
    const csv = await read('batch_accessibility_report.csv');
    for (const reason of ['link-destination', 'table-association', 'content-fidelity']) {
      expect(report.files[0].verificationReasons).toContain(reason);
      expect(csv).toContain(reason);
    }
    const html = await read('batch_report.html');
    expect(html).toContain('Check link names and destinations');
    expect(html).toContain('Check entries against row and column headings');
    expect(JSON.stringify(report) + html + csv).not.toMatch(/private\.example|private cell/);
  });

  it('keeps sanitization and records when the saved HTML differs from the audited input', async () => {
    const result = await add('Changed.docx', 0, { accessibleHtml: text(0).replace('</body>', '<script>void 0</script></body>') });
    const { report, read } = await download();
    const entry = report.files[0];
    const saved = await read(entry.artifacts.html.name);
    expect(saved).not.toContain('<script');
    expect(entry.artifacts.html).toMatchObject({ sha256: sha256(saved), auditedSha256: sha256(result.accessibleHtml), matchesAuditedHtml: false });
    expect(entry.verificationReasons).toContain('export-html-not-bound-to-audit');
    expect(report.summary).toMatchObject({ fullyVerified: 0, reviewRequired: 1 });
  });

  it('stops before saving a partial archive and releases the export lock', async () => {
    await add('A.docx', 0);
    await add('B.docx', 1);
    rows[1].id = rows[0].id;
    await p.downloadBatchResults();
    expect(blob).toBeUndefined();
    expect(toasts.some(t => t[1] === 'error')).toBe(true);
    rows[1].id = 'repaired';
    const { report } = await download();
    expect(report.files).toHaveLength(2);
  });
});

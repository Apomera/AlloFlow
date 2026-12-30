import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const MCP = path.join(ROOT, 'desktop', 'mcp');

const QA = require(path.join(MCP, 'remediation_comprehensive_qa.cjs'));
const SpeechDryRun = require(path.join(MCP, 'accessibility_tree_speech_dryrun.cjs'));
const FactReview = require(path.join(MCP, 'fact_review_core.cjs'));
const Verification = require(path.join(MCP, 'remediation_verification.cjs'));
const VisualFidelity = require(path.join(MCP, 'remediation_visual_fidelity.cjs'));
const ImageReview = require(path.join(MCP, 'remediation_image_review.cjs'));
const Hotspots = require(path.join(MCP, 'review_hotspot_analyzer.cjs'));
const Telemetry = require(path.join(MCP, 'review_telemetry_aggregator.cjs'));
const AceBrowser = require(path.join(MCP, 'remediation_ace_browser.cjs'));
const AceRunner = require(path.join(MCP, 'remediation_ace_playwright_runner.cjs'));

function makeSolidRgba(width, height, r, g, b, a = 255) {
  const buf = new Uint8Array(width * height * 4);
  for (let i = 0; i < buf.length; i += 4) {
    buf[i] = r;
    buf[i + 1] = g;
    buf[i + 2] = b;
    buf[i + 3] = a;
  }
  return buf;
}

describe('QA Engine Hardening (2026-12-26) — Stage 1 Comprehensive QA', () => {
  it('fails on .temml-error/.katex-error/<merror>, spoken ParseError in [role="math"], leaked attrs, and corrupted math inside <code>', () => {
    const html = `<!doctype html><html lang="en"><head><title>IR Lecture</title></head><body><main>
      <h1>Information Retrieval</h1>
      <p>Score formula: <span class="eq-inline" role="math" aria-label="Dice equals backslash frac open brace 2 n ParseError colon Expected prime close brace prime comma got prime EOF prime at end of input" data-allo-spoken="ParseError colon Unexpected end of input" tabindex="0"><span class="temml-error">\\frac{2 n_{ab</span></span></p>
      <p>Leaked attr text: \\theta" data-allo-spoken="theta" tabindex="0"> in prose.</p>
      <p>Broken code math: <code>&lt;span class="eq-inline"&gt;&lt;math&gt;x&lt;/math&gt;&lt;/span&gt;</code> and <code><apply></apply></code>.</p>
    </main></body></html>`;
    const res = QA.runComprehensiveQaPass(html);
    const codes = res.findings.map((f) => f.code);
    expect(res.overallStatus).toBe('needs_fix');
    expect(codes).toContain('math-render-error');
    expect(codes).toContain('math-parse-error-speech');
    expect(codes).toContain('leaked-html-attribute-in-prose');
    expect(codes).toContain('corrupted-math-inside-code');

    // Legitimate XML/MathML code samples (<code>&lt;math&gt;</code>, <pre>&lt;span id="q_898"&gt;...&lt;span id="q_898"&gt;</pre>) must NOT false-positive
    const legitimateCodeDoc = `<!doctype html><html lang="en"><head><title>MIR Monograph</title></head><body><main>
      <h1>Math Information Retrieval</h1>
      <p>Presentation MathML uses <code>&lt;math&gt;</code> elements.</p>
      <pre><code>&lt;span id="q_898"&gt;A&lt;/span&gt;\n&lt;span id="q_898"&gt;B&lt;/span&gt;</code></pre>
    </main></body></html>`;
    const legitCodes = QA.runComprehensiveQaPass(legitimateCodeDoc).findings.map((f) => f.code);
    expect(legitCodes).not.toContain('corrupted-math-inside-code');
    expect(legitCodes).not.toContain('duplicate-element-id');
  });

  it('warns on trivial plain-number/percent MathML (including <mi>%</mi>) while sparing real equations', () => {
    const html = `<!doctype html><html lang="en"><head><title>Stats</title></head><body><main>
      <h1>Course Statistics</h1>
      <p>Pass rate is <math aria-label="100 percent"><mrow><mn>100</mn><mi>%</mi></mrow></math> and password needs <math aria-label="8"><mn>8</mn></math> characters.</p>
      <p>Formula: <math aria-label="x plus 1 equals 5"><mi>x</mi><mo>+</mo><mn>1</mn><mo>=</mo><mn>5</mn></math>.</p>
    </main></body></html>`;
    const res = QA.runComprehensiveQaPass(html);
    const triv = res.findings.find((f) => f.code === 'trivial-plain-number-mathml');
    expect(triv).toBeTruthy();
    expect(res.pillars.screen_reader_and_tables.metrics.trivialMathCount).toBe(2);
    expect(res.pillars.screen_reader_and_tables.metrics.mathElements).toBe(3);
  });

  it('catches double-escaped & mid-entity-truncated aria-label/alt/title attributes plus 120-char mid-word truncation', () => {
    const truncated120 = 'Table summarizing undergraduate tuition and fees for Fall 2026 through Spring 2027 Full Academic Year, Se';
    const padded120 = truncated120 + ' '.repeat(0); // make exact 120-char mid-word case
    const label120 = 'Academic Calendar Summary for University of Southern Maine Portland and Gorham Campuses Full Academic Year, Se'.padStart(120, 'A');
    const html = `<!doctype html><html lang="en"><head><title>Clery</title></head><body><main>
      <h1>Annual Report</h1>
      <div class="table-wrap" aria-label="Crime Stats &amp;ndash; Source pp. 71&amp;nd">
        <table><caption>Stats</caption><thead><tr><th scope="col">Year</th></tr></thead><tbody><tr><td>2024</td></tr></tbody></table>
      </div>
      <div class="table-wrap" aria-label="${label120}">
        <table><caption>Calendar</caption><thead><tr><th scope="col">Term</th></tr></thead><tbody><tr><td>Fall</td></tr></tbody></table>
      </div>
    </main></body></html>`;
    const res = QA.runComprehensiveQaPass(html);
    const codes = res.findings.map((f) => f.code);
    expect(codes).toContain('corrupted-entity-in-accessible-attr');
    expect(codes).toContain('truncated-aria-label');
    expect(res.overallStatus).toBe('needs_fix');
    expect(padded120.length).toBeGreaterThan(50);

    // Uppercase ampersand abbreviations (AT&T, A&M, Q&A, R&D) must NOT false-positive as truncated entities
    const abbrevHtml = `<!doctype html><html lang="en"><head><title>FAQ</title></head><body><main>
      <h1>Campus Partners</h1>
      <img src="x.png" alt="Welcome to AT&T" title="Texas A&M">
      <section aria-label="FAQ Q&A"><p>Department of R&D.</p></section>
      <section aria-label="Campus R&D"><p>Research overview.</p></section>
    </main></body></html>`;
    const abbrevRes = QA.runComprehensiveQaPass(abbrevHtml);
    expect(abbrevRes.findings.map((f) => f.code)).not.toContain('corrupted-entity-in-accessible-attr');
    const axAbbrev = SpeechDryRun.analyzeAccessibilityTree([
      { nodeId: '1', role: { value: 'heading' }, name: { value: 'FAQ Q&A' }, properties: [{ name: 'level', value: { value: 1 } }] },
      { nodeId: '2', role: { value: 'image' }, name: { value: 'Welcome to AT&T' } },
      { nodeId: '3', role: { value: 'region' }, name: { value: 'Campus R&D' } },
    ]);
    expect(axAbbrev.findings.map((f) => f.code)).not.toContain('corrupted-entity-in-ax-name');
  });

  it('detects PUA Wingdings glyphs, UTF-8 mojibake, OCR gibberish, per-block raw Markdown (without footnote ** false positives), and repeated boilerplate', () => {
    const dirty = `<!doctype html><html lang="en"><head><title>OCR Report</title></head><body><main>
      <h1>Condition of Education</h1>
      <h2>Page 50</h2>
      <h2>Page 50</h2>
      <h3>${'Very long paragraph mistakenly tagged as a heading '.repeat(5)}</h3>
      <p>\uF070 Higher than U.S. gap. \uF071 Lower than U.S. gap.</p>
      <p>Broken UTF-8: donâ€™t miss â€œthisâ€\u009d notice \uFFFD.</p>
      <p>OCR noise: vvvuuiiiiiiiiiiiiiiiiiiiiiiiiinns on line 4.</p>
      <p>Unrendered **markdown bold phrase** and [link](https://example.org).</p>
      <p>Repeated header banner line for every page in budget.</p>
      <p>Repeated header banner line for every page in budget.</p>
      <p>Repeated header banner line for every page in budget.</p>
      <p>Repeated header banner line for every page in budget.</p>
      <section><h4>Empty Section Heading</h4></section>
    </main></body></html>`;
    const res = QA.runComprehensiveQaPass(dirty);
    const codes = res.findings.map((f) => f.code);
    expect(codes).toContain('pua-symbol-glyph-leak');
    expect(codes).toContain('mojibake-or-replacement-char');
    expect(codes).toContain('ocr-gibberish-token');
    expect(codes).toContain('raw-markdown-in-prose');
    expect(codes).toContain('page-number-heading');
    expect(codes).toContain('duplicate-consecutive-heading');
    expect(codes).toContain('overlong-heading');
    expect(codes).toContain('repeated-boilerplate-paragraph');
    expect(codes).toContain('empty-section');

    // Footnote ** markers across separate paragraphs must NOT false-positive as raw Markdown
    const footnotes = `<!doctype html><html lang="en"><head><title>Water Quality</title></head><body><main>
      <h1>Portland Water Quality Report</h1>
      <p>**Number of sites exceeding the action level: 0</p>
      <p>***Complete lead tap sampling data are available upon request.</p>
    </main></body></html>`;
    const fnRes = QA.runComprehensiveQaPass(footnotes);
    expect(fnRes.findings.map((f) => f.code)).not.toContain('raw-markdown-in-prose');
  });

  it('catches unnamed inline <svg>, empty wrapping <label><input></label>, flattened AcroForms, ghost Column N headers, empty <th>, broken/missing skip links, and named CSS low contrast', () => {
    const html = `<!doctype html><html lang="en"><head><title>Transfer Map</title></head><body>
      <header><nav aria-label="Top"><a href="#home">Home</a></nav></header>
      <a class="skip-link" href="#missing-main">Skip to main</a>
      <main id="main">
        <h1>Transfer Map</h1>
        <p style="color: white; background: yellow">Unreadable named color pair.</p>
        <p>Verified with veraPDF 1.30.2 PDF/UA-2 validation (0 failed checks).</p>
        <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/></svg>
        <label><input type="text" name="student"></label>
        <table>
          <caption>Equivalencies</caption>
          <thead><tr><th scope="col">Course</th><th scope="col">Column 2</th><th scope="col">Column 3</th><th scope="col"></th></tr></thead>
          <tbody><tr><td>ENG 100</td><td>-</td><td>3</td><td></td></tr></tbody>
        </table>
      </main>
    </body></html>`;
    const res = QA.runComprehensiveQaPass(html);
    const codes = res.findings.map((f) => f.code);
    expect(codes).toContain('unnamed-inline-svg');
    expect(codes).toContain('form-control-missing-label');
    expect(codes).toContain('table-generic-column-headers');
    expect(codes).toContain('table-empty-th');
    expect(codes).toContain('broken-skip-link');
    expect(codes).toContain('low-inline-color-contrast');
    expect(codes).toContain('pipeline-meta-commentary-in-main');

    // Flattened fillable form (0 interactive controls, origAcroFormFields > 0, remPdfWidgets === 0) + missing skip link
    const flattenedHtml = `<!doctype html><html lang="en"><head><title>Residency Form</title></head><body>
      <header><nav aria-label="Main"><a href="#top">Top</a></nav></header>
      <main id="main"><h1>Residency Form</h1><p>[ ] Option A [ ] Option B [ ] Option C [ ] Option D</p></main>
    </body></html>`;
    const flatRes = QA.runComprehensiveQaPass(flattenedHtml, { origAcroFormFields: 45, remPdfWidgets: 0 });
    expect(flatRes.findings.map((f) => f.code)).toContain('flattened-fillable-form');
    expect(flatRes.findings.find((f) => f.code === 'flattened-fillable-form')?.severity).toBe('fail');
    expect(flatRes.findings.map((f) => f.code)).toContain('missing-skip-link');

    const asciiFlat = QA.runComprehensiveQaPass(flattenedHtml);
    expect(asciiFlat.findings.find((f) => f.code === 'flattened-fillable-form')?.severity).toBe('warn');
  });

  it('catches Korean Hangul and Japanese Kana language mismatches, regional BCP-47 tags, exact numeric token loss ($5 vs $50), and truncation', () => {
    const koTaggedEn = '<!doctype html><html lang="en"><head><title>안내</title></head><body><main><h1>학교 안내문</h1><p>이 문서는 학부모님께 새 학기 일정과 급식 신청 방법 및 방과 후 프로그램 등록 절차를 안내하기 위해 작성되었습니다.</p></main></body></html>';
    expect(QA.runComprehensiveQaPass(koTaggedEn).findings.map((f) => f.code)).toContain('declared-lang-script-mismatch');

    const jaTaggedEn = '<!doctype html><html lang="en"><head><title>お知らせ</title></head><body><main><h1>学校からのお知らせ</h1><p>このお知らせは保護者のみなさまへ新学期の予定と給食の申し込み方法についてご案内するものです。</p></main></body></html>';
    expect(QA.runComprehensiveQaPass(jaTaggedEn).findings.map((f) => f.code)).toContain('declared-lang-script-mismatch');

    expect(QA.detectDeclaredLangMismatch('This is an English student handbook with many normal English words for families and students.', 'ar-SA')?.code).toBe('declared-lang-script-mismatch');

    // Exact numeric boundary: source "$5" must NOT be satisfied by output "$50"
    const numHtml = '<!doctype html><html lang="en"><head><title>Fee</title></head><body><main><h1>Fee</h1><p>Registration fee is $50 and attendance is 90%.</p></main></body></html>';
    const numRes = QA.runComprehensiveQaPass(numHtml, {
      sourceText: 'The registration fee is $5 per student and attendance rate was 95% in 2026 across all district campuses with many details. '.repeat(5),
    });
    const numCodes = numRes.findings.map((f) => f.code);
    expect(numCodes).toContain('source-number-retention-loss');
    expect(numCodes).toContain('possible-content-truncation');
  });

  it('counts Stage 3 "serious"/"moderate" findings and treats malformed Stage 2 results as incomplete', async () => {
    const html = '<!doctype html><html lang="en"><head><title>Clean</title></head><body><main><h1>Clean</h1><p>Readable body copy.</p></main></body></html>';
    const seriousRes = await QA.runFullThreeStageQa({
      html,
      skipSpeechDryRun: true,
      aiVisualQa: {
        status: 'issues-found',
        pagesInspected: 2,
        totalPdfPages: 2,
        findings: [{ page: 1, area: 'table', severity: 'serious', finding: 'Table text clipped on right margin.' }],
      },
    });
    expect(seriousRes.overallStatus).toBe('needs_fix');

    const modRes = await QA.runFullThreeStageQa({
      html,
      skipSpeechDryRun: true,
      aiVisualQa: {
        status: 'pass-with-notes',
        pagesInspected: 2,
        totalPdfPages: 2,
        findings: [{ page: 2, area: 'margins', severity: 'moderate', finding: 'Tight bottom margin.' }],
      },
    });
    expect(modRes.overallStatus).toBe('ready_for_human_qa');

    // Stage 3 status='issues-found' even without explicit fail severity must never stamp clean_for_human_qa
    const statusFailRes = await QA.runFullThreeStageQa({
      html,
      skipSpeechDryRun: true,
      aiVisualQa: { status: 'issues-found', pagesInspected: 1, totalPdfPages: 1, findings: [] },
    });
    expect(statusFailRes.overallStatus).toBe('needs_fix');
  });
});

describe('QA Engine Hardening (2026-12-26) — AXTree Speech Dry-Run & DOM Layout', () => {
  it('fails on ParseError/backslash math speech, .temml-error DOM errors, missing-alt non-ignored images, empty <th>, empty headings, corrupted AX entities, and overflow-x: clip', () => {
    expect(SpeechDryRun.auditSpokenMathLabel('ParseError colon Expected close brace got EOF')).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'math-parse-error-speech', severity: 'fail' })])
    );
    expect(SpeechDryRun.auditSpokenMathLabel('equals backslash frac open brace 2 n')).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'math-parse-error-speech', severity: 'fail' })])
    );
    expect(SpeechDryRun.auditSpokenMathLabel('100 percent sign')).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'math-sre-percent-sign', severity: 'warn' })])
    );

    const axNodes = [
      { nodeId: '1', role: { value: 'RootWebArea' }, name: { value: 'Doc' }, childIds: ['2', '3', '4', '5', '6'] },
      { nodeId: '2', role: { value: 'heading' }, name: { value: 'Title' }, properties: [{ name: 'level', value: { value: 1 } }] },
      { nodeId: '3', role: { value: 'heading' }, name: { value: '' }, properties: [{ name: 'level', value: { value: 2 } }] },
      { nodeId: '4', role: { value: 'image' }, name: { value: '' } },
      { nodeId: '5', role: { value: 'region' }, name: { value: 'Table &ndash; Source pp. 71&nd' } },
      { nodeId: '6', role: { value: 'table' }, name: { value: 'Scores' }, childIds: ['6a', '6b'] },
      { nodeId: '6a', role: { value: 'row' }, childIds: ['6a1'] },
      { nodeId: '6a1', role: { value: 'columnheader' }, name: { value: '' } },
      { nodeId: '6b', role: { value: 'row' }, childIds: ['6b1'] },
      { nodeId: '6b1', role: { value: 'cell' }, name: { value: '92' } },
    ];
    const rep = SpeechDryRun.analyzeAccessibilityTree(axNodes, {
      mathRenderErrors: ['\\frac{2 n_{ab'],
      mathItems: [{ ariaLabel: 'x', dataAlloSpoken: 'ParseError colon Unexpected end of input', latex: 'x' }],
      domAudit: {
        contrastViolations: [{ selector: 'p.muted', ratio: 3.5, fg: '#888888', bg: '#ffffff', isLarge: false, sample: 'Low contrast AA' }],
        contrastScanTruncated: true,
        reflow320: { viewportWidth: 320, scrollWidth: 320, offenders: [], clippedOffenders: [{ selector: 'html', clippedPx: 80 }] },
      },
    });
    const codes = rep.findings.map((f) => f.code);
    expect(rep.status).toBe('failed');
    expect(codes).toContain('empty-heading');
    expect(codes).toContain('missing-image-alt');
    expect(codes).toContain('corrupted-entity-in-ax-name');
    expect(codes).toContain('table-missing-headers');
    expect(codes).toContain('table-empty-header-cell');
    expect(codes).toContain('math-render-error');
    expect(codes).toContain('math-speech-failures');
    expect(codes).toContain('computed-color-contrast');
    expect(codes).toContain('contrast-scan-truncated');
    expect(codes).toContain('reflow-320px-clipped-content');
    expect(rep.layoutSummary.computedContrastFailures).toBe(1);
    expect(rep.layoutSummary.reflow320pxClippedCount).toBe(1);
  });
});

describe('QA Engine Hardening (2026-12-26) — Fact Review Core', () => {
  it('spares valid 7-digit local tel: links with 10-digit NANP href while catching true tel/www mismatches, Subtotal/Grand Total/row totals, Unicode minus, ISO dates, and HIPAA/SSN privacy', () => {
    const { window } = new JSDOM(`<!doctype html><html lang="en"><body><main>
      <p>Call Portland High at <a href="tel:+12078748100">874-8100</a> or wrong line <a href="tel:+12078749999">874-8100</a>.</p>
      <p>Visit <a href="https://wrong.example.org/info">www.portlandschools.org</a> before 2026-02-30 or 02/30/2026.</p>
      <table>
        <thead><tr><th>Line</th><th>Q1</th><th>Q2</th><th>Total</th></tr></thead>
        <tbody>
          <tr><td>Books</td><td>10</td><td>20</td><td>30</td></tr>
          <tr><td>Lab</td><td>\u22125</td><td>15</td><td>10</td></tr>
          <tr><td>Subtotal</td><td>5</td><td>35</td><td>40</td></tr>
          <tr><td>Travel</td><td>10</td><td>10</td><td>25</td></tr>
          <tr><td>Supplies</td><td>10</td><td>5</td><td>15</td></tr>
          <tr><td>Subtotal</td><td>20</td><td>15</td><td>35</td></tr>
          <tr><td>Grand Total</td><td>25</td><td>50</td><td>99</td></tr>
        </tbody>
      </table>
    </main></body></html>`);
    try {
      const flags = FactReview.runDeterministicFactChecks(window.document);
      const reasons = flags.map((f) => f.reason).join(' || ');
      // Local 7-digit 874-8100 -> +12078748100 must NOT flag; wrong digits 874-9999 MUST flag
      expect(reasons).not.toContain('+12078748100');
      expect(reasons).toContain('+12078749999');
      // Bare www. host mismatch MUST flag
      expect(reasons).toContain('portlandschools.org');
      expect(reasons).toContain('wrong.example.org');
      // ISO and unambiguous slash impossible dates MUST flag
      expect(reasons).toContain('2026-02-30');
      expect(reasons).toContain('02/30/2026');
      // Correct Subtotals (including Unicode minus 10 + (-5) = 5) must NOT false-positive, while wrong Grand Total (40 + 35 = 75 vs 99) and wrong Travel row total (10 + 10 = 20 vs 25) MUST flag
      expect(reasons).toContain('75');
      expect(reasons).toContain('99');
      expect(reasons).toContain('20');
      expect(reasons).toContain('25');
    } finally {
      window.close();
    }

    const hipaa = FactReview.classifyFactCheckSensitivity('MaineCare ID: 12345678A — HIPAA Protected Health Information');
    expect(hipaa.sensitive).toBe(true);
    expect(hipaa.webSearchAllowed).toBe(false);

    // Non-additive "% Change" columns and scientific "Total Coliform" rows must NOT false-positive as arithmetic errors
    const { window: w2 } = new JSDOM(`<!doctype html><html lang="en"><body><main>
      <table>
        <thead><tr><th>Substance</th><th>MCL</th><th>% Change</th></tr></thead>
        <tbody>
          <tr><td>Copper</td><td>1300</td><td>-3.0%</td></tr>
          <tr><td>Lead</td><td>15</td><td>8.1%</td></tr>
          <tr><td>Total Coliform</td><td>0</td><td>1.2%</td></tr>
        </tbody>
      </table>
      <table>
        <thead><tr><th>Department</th><th>FY25</th><th>% Change</th></tr></thead>
        <tbody>
          <tr><td>Elementary</td><td>100</td><td>5.0%</td></tr>
          <tr><td>High School</td><td>200</td><td>-2.0%</td></tr>
          <tr><td>Total</td><td>300</td><td>0.3%</td></tr>
        </tbody>
      </table>
    </main></body></html>`);
    try {
      expect(FactReview.runDeterministicFactChecks(w2.document)).toEqual([]);
    } finally {
      w2.close();
    }
  });
});

describe('QA Engine Hardening (2026-12-26) — Verification, Visual Fidelity, Image Review, Hotspots, Telemetry & Ace', () => {
  it('handles veraPDF batch duplicate basenames by full path, rejects empty MRR XML numeric attrs, rejects contradictory pdfUaEvidence, strips UDL chrome in colourMeaningCues, and preserves layoutChecks', () => {
    const batch = {
      report: {
        jobs: [
          { itemDetails: { name: 'C:\\kits\\doc2\\02_TAGGED.pdf', size: 100 }, validationResult: [{ compliant: true, profileName: 'PDF/UA-2 validation profile', details: { passedRules: 50, failedRules: 0, passedChecks: 200, failedChecks: 0 } }] },
          { itemDetails: { name: 'C:\\kits\\doc1\\02_TAGGED.pdf', size: 120 }, validationResult: [{ compliant: true, profileName: 'PDF/UA-2 validation profile', details: { passedRules: 50, failedRules: 0, passedChecks: 300, failedChecks: 0 } }] },
        ],
      },
    };
    const parsed = Verification.parseVerapdfCliBatchReport(batch, 0, ['C:\\kits\\doc1\\02_TAGGED.pdf', 'C:\\kits\\doc2\\02_TAGGED.pdf'], { profile: 'ua2' });
    expect(parsed.results[0].passedChecks).toBe(300);
    expect(parsed.results[1].passedChecks).toBe(200);

    const badMrr = '<report><jobs><job><item><name>a.pdf</name></item><validationReport isCompliant="true" profileName="PDF/UA-2 validation profile"><details passedRules="50" failedRules="" passedChecks="100" failedChecks=""/></validationReport></job></jobs></report>';
    expect(() => Verification.parseVerapdfMrrBatchXml(badMrr, { profile: 'ua2' })).toThrow(/contradictory|missing|whole number/i);

    const sha = 'a'.repeat(64);
    const badPdfEv = Verification.pdfUaEvidence({
      validator: 'veraPDF CLI', profile: 'ua2', compliant: false,
      inputSha256: sha, inputBytes: 500, passedChecks: 100, failedChecks: 3, failedRuleCount: 0, failedRules: [],
    }, { hasPdf: true, requested: true, profile: 'ua2', sha256: sha, bytes: 500 });
    expect(badPdfEv.status).toBe('unavailable');

    const udlHtml = '<div data-allo-udl-bar="1"><button>Yellow on Black</button><p>Items highlighted in blue</p></div><!-- red text --><main><p>Normal policy paragraph.</p></main>';
    expect(Verification.colourMeaningCues(udlHtml)).toEqual([]);

    const compact = Verification.compactVerificationEvidence({
      axe: { score: 90, totalViolations: 0, totalIncomplete: 0, layoutChecks: { reflow320: { passed: false, overflowPx: 42 }, textSpacing: { passed: true, clippedCount: 0 }, targetSize: { passed: true, undersizedCount: 0 } } },
    });
    expect(compact.axe.layoutChecks.status).toBe('failed');
    expect(compact.axe.layoutChecks.reflow320.overflowPx).toBe(42);
  });

  it('catches chromatic hue swaps, localized macro-region drift, and invalid buffers in remediation_visual_fidelity.cjs', () => {
    // Equal-luma color swap: green (0, 149, 0) vs magenta-red (255, 50, 255) have near-identical Rec.709 luma (~106.5)
    const green = makeSolidRgba(32, 32, 0, 149, 0);
    const magenta = makeSolidRgba(32, 32, 255, 50, 255);
    const chromaEval = VisualFidelity.evaluateDualOutputFidelity({
      originalPages: [{ rgba: green, width: 32, height: 32 }],
      taggedPages: [{ rgba: magenta, width: 32, height: 32 }],
      minSsim: 0.90,
    });
    expect(chromaEval.ok).toBe(false);
    expect(chromaEval.reason).toBe('CHROMATIC_DRIFT_DETECTED');
    expect(chromaEval.chromaticDriftPages).toHaveLength(1);

    // Invalid buffer fails gracefully per page instead of throwing
    const badBuf = VisualFidelity.evaluateDualOutputFidelity({
      originalPages: [{ rgba: new Uint8Array(4), width: 32, height: 32 }],
      taggedPages: [{ rgba: green, width: 32, height: 32 }],
    });
    expect(badBuf.ok).toBe(false);
    expect(badBuf.mismatchedPages[0].reason).toBe('INVALID_BUFFER');
  });

  it('detects [Diagram: - see original PDF] stubs, PDF line continuations, and guards empty pictureReviewPage tables', () => {
    expect(ImageReview.isDraftDescription('[Diagram: - see original PDF for visual figure.]')).toBe(true);
    expect(ImageReview.isDraftDescription('TODO: add alt text')).toBe(true);
    expect(ImageReview.pdfDraftLabels('/Alt (Draft alt text \\\nawaiting human review)')).toBe(1);
    const proof = ImageReview.pictureReviewPage({
      total: 1,
      cards: [{ number: 1, page: 1, cell: { row: 2, column: 1, onlyImage: true }, src: 'data:image/png;base64,AAAA' }],
      errors: [],
      tables: [{ page: 1, rows: [] }],
    }, { measured: 1, pageCount: 1, limited: false });
    expect(proof).toContain('Private picture review');
  });

  it('tracks closed role="group" ranges accurately, detects BROKEN_MATH, spares M M D D Y Y Y Y, exposes mathSummary, and places walkthrough <footer> outside <main>', () => {
    const html = `<!doctype html><html lang="ar-SA"><head><title>Form</title></head><body><main>
      <h1>Student Survey</h1>
      <p>This survey has enough English words to detect a regional ar-SA language mismatch cleanly across the form body text.</p>
      <div role="group" aria-label="Section 1"><input id="c1" type="checkbox"><label for="c1">A</label></div>
      <input id="r_orphan" type="radio" name="q2"><label for="r_orphan">Orphan Radio After Closed Group</label>
      <p>M M D D Y Y Y Y</p>
      <span class="eq-inline" role="math" aria-label="ParseError colon Unexpected end of input"><span class="temml-error">\\frac{1}{</span></span>
    </main></body></html>`;
    const hs = Hotspots.analyzeReviewHotspots(html);
    expect(hs.counts.UNGROUPED_RADIO_CHECKBOX).toBe(1);
    expect(hs.counts.POTENTIAL_KERNING).toBe(0);
    expect(hs.counts.BROKEN_MATH).toBeGreaterThanOrEqual(1);
    expect(hs.items.some((i) => i.type === 'UNTRANSLATED_PLACEHOLDER' && /lang="ar-sa"/i.test(i.snippet || ''))).toBe(true);
    expect(hs.reviewTier).toBe('full_at_15m');

    const wt = Hotspots.buildSpeechWalkthrough(html);
    expect(wt.chapters).toHaveLength(6);
    expect(wt.mathSummary.itemCount).toBeGreaterThanOrEqual(1);
    const wtWithMath = Hotspots.buildSpeechWalkthrough(html, { includeMathChapter: true });
    expect(wtWithMath.chapters.map((c) => c.id)).toContain('math');
    const rendered = Hotspots.renderSpeechWalkthroughHtml(wt);
    expect(rendered).toMatch(/<\/main>\s*<footer\b/i);
  });

  it('prevents cross-document TTS substring contamination and NaN cohort poisoning in review_telemetry_aggregator.cjs', () => {
    const recs = [
      { file: 'ops1.json', data: { schema: 'alloflow.human_review_telemetry.v1', document: { doc_id: 'usm_ops_1', doc_lang: 'en' }, session: { reviewer_id: 'r1', review_duration_sec: 'bad-num' } } },
      { file: 'ops10.json', data: { schema: 'alloflow.human_review_telemetry.v1', document: { doc_id: 'usm_ops_10', doc_lang: 'en' }, session: { reviewer_id: 'r1', review_duration_sec: 60 } } },
      { file: 'nested.json', data: { schema: 'alloflow.human_review_telemetry.v1', document: { doc_id: 'sub/doc1.html', doc_lang: 'en' }, session: { reviewer_id: 'r1', review_duration_sec: 30 } } },
      { file: 'stem.json', data: { schema: 'alloflow.human_review_telemetry.v1', document: { doc_id: 'doc2', doc_lang: 'en' }, session: { reviewer_id: 'r1', review_duration_sec: 30 } } },
    ];
    const tts = [
      { schema: 'alloflow.tts_audio_flags.v1', doc_id: 'usm_ops_10', language: 'en', flags: [{ reason: 'mispronounced' }, { reason: 'awkward' }] },
      { schema: 'alloflow.tts_audio_flags.v1', doc_id: 'doc1', language: 'en', flags: [{ reason: 'pacing' }] },
      { schema: 'alloflow.tts_audio_flags.v1', doc_id: 'folder/doc2.html', language: 'en', flags: [{ reason: 'clarity' }] },
    ];
    const agg = Telemetry.aggregateTelemetryRecords(recs, tts);
    expect(agg.rows[0].tts_flagged_sentences).toBe(0);
    expect(agg.rows[1].tts_flagged_sentences).toBe(2);
    expect(agg.rows[2].tts_flagged_sentences).toBe(1);
    expect(agg.rows[3].tts_flagged_sentences).toBe(1);
    expect(Number.isFinite(agg.summary.totals.review_duration_sec)).toBe(true);
    expect(agg.summary.totals.review_duration_sec).toBe(120);
    expect(Telemetry.csvSafeCell('\n=SUM(A1:A2)')).toBe('"\'\n=SUM(A1:A2)"');
  });

  it('enforces strict positive file: resource allowlist and pre-flight URL denial in Ace runners', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ace-allow-'));
    try {
      const epubRoot = path.join(tmp, 'epub');
      const scriptRoot = path.join(tmp, 'scripts');
      fs.mkdirSync(epubRoot);
      fs.mkdirSync(scriptRoot);
      const chapter = path.join(epubRoot, 'ch1.xhtml');
      fs.writeFileSync(chapter, '<html xmlns="http://www.w3.org/1999/xhtml"><head><title>T</title></head><body></body></html>');
      const chUrl = pathToFileURL(chapter).href;

      const allowed = AceRunner._internals.makeAllowedChecker(epubRoot);
      expect(allowed(chUrl, 'document')).toBe(true);
      expect(allowed(chUrl, 'stylesheet')).toBe(true);
      expect(allowed(chUrl, 'image')).toBe(true);
      expect(allowed(chUrl, 'font')).toBe(true);
      expect(allowed(chUrl, 'script')).toBe(false);
      expect(allowed(chUrl, 'beacon')).toBe(false);
      expect(allowed(chUrl, 'manifest')).toBe(false);
      expect(allowed(chUrl, 'other')).toBe(false);

      const fakePup = { launch: async () => ({ close: async () => {}, newPage: async () => ({}) }) };
      const policy = AceBrowser.install(fakePup, { epubRoot, trustedScriptRoot: scriptRoot });
      expect(policy.allowed(chUrl, 'font')).toBe(true);
      expect(policy.allowed(chUrl, 'beacon')).toBe(false);
      expect(policy.allowed(chUrl, 'other')).toBe(false);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('QA Engine Wave 3 Enhancements (2026-12-26)', () => {
  it('Stage 1 detects pseudo-bullet <p> runs, mid-word kerning splits, stubbed figures, pipe-interleaved columns, multi-row spanned tables without headers/id, and condensed missing scope disclosure', () => {
    const html = `<!doctype html><html lang="en"><head><title>Governance Standards</title></head><body><main>
      <h1>Standards for Accreditation</h1>
      <p>• First bulleted paragraph item</p>
      <p>• Second bulleted paragraph item</p>
      <p>• Third bulleted paragraph item</p>
      <p>• Fourth bulleted paragraph item</p>
      <p>The se lf-governing instit ution conducts accred itation and ev aluation annually.</p>
      <p>[Diagram: - see original PDF for visual figure.]</p>
      <ul>
        <li>Section D1 Left Column | Section D3 Right Column</li>
        <li>Section D1 Item 2 | Section D3 Item 2</li>
        <li>Section D1 Item 3 | Section D3 Item 3</li>
        <li>Section D1 Item 4 | Section D3 Item 4</li>
        <li>Section D1 Item 5 | Section D3 Item 5</li>
        <li>Section D1 Item 6 | Section D3 Item 6</li>
        <li>Section D1 Item 7 | Section D3 Item 7</li>
        <li>Section D1 Item 8 | Section D3 Item 8</li>
      </ul>
      <table>
        <caption>Two-Tier Metric Table</caption>
        <thead>
          <tr><th rowspan="2" scope="col">Model</th><th colspan="2" scope="colgroup">Accuracy</th></tr>
          <tr><th scope="col">Top-1</th><th scope="col">Top-5</th></tr>
        </thead>
        <tbody><tr><td>BM25</td><td>0.71</td><td>0.89</td></tr></tbody>
      </table>
    </main></body></html>`;
    const bigSource = 'Full original 30-page accreditation manual with detailed policies, governance rules, faculty bylaws, and assessment rubrics. '.repeat(25);
    const res = QA.runComprehensiveQaPass(html, { sourceText: bigSource });
    const codes = res.findings.map((f) => f.code);
    expect(codes).toContain('pseudo-bullet-paragraphs');
    expect(codes).toContain('mid-word-kerning-splits');
    expect(codes).toContain('stubbed-figure-description');
    expect(codes).toContain('pipe-interleaved-multicolumn');
    expect(codes).toContain('table-complex-headers-missing-id-bindings');
    expect(codes).toContain('condensed-output-missing-scope-disclosure');

    // Explicit scope disclosure, wired headers/id, normal English phrases ("Adult Ed", "been able", "cargo ship"), and conditional-probability <math><mo>|</mo></math> stay clean
    const mathPipeLis = Array.from({ length: 10 }, (_, i) => `<li>Likelihood term ${i + 1}: <math alttext="P of q given M sub d"><mi>P</mi><mo>(</mo><mi>q</mi><mo>|</mo><msub><mi>M</mi><mi>d</mi></msub><mo>)</mo></math> estimates relevance.</li>`).join('');
    const cleanCondensed = `<!doctype html><html lang="en"><head><title>Summary</title></head><body><main>
      <h1>Summary Edition</h1>
      <div data-allo-scope-disclosure="1"><p>Structured Reference Edition covering executive summary highlights. Adult Ed students have been able to board the research cargo ship and local ER volunteers able to assist.</p></div>
      <ul>${mathPipeLis}</ul>
      <table>
        <caption>Wired Two-Tier Table</caption>
        <thead>
          <tr><th id="h-m" rowspan="2" scope="col">Model</th><th id="h-acc" colspan="2" scope="colgroup">Accuracy</th></tr>
          <tr><th id="h-t1" scope="col">Top-1</th><th id="h-t5" scope="col">Top-5</th></tr>
        </thead>
        <tbody><tr><td headers="h-m">BM25</td><td headers="h-acc h-t1">0.71</td><td headers="h-acc h-t5">0.89</td></tr></tbody>
      </table>
    </main></body></html>`;
    const cleanCodes = QA.runComprehensiveQaPass(cleanCondensed, { sourceText: bigSource }).findings.map((f) => f.code);
    expect(cleanCodes).not.toContain('condensed-output-missing-scope-disclosure');
    expect(cleanCodes).not.toContain('table-complex-headers-missing-id-bindings');
    expect(cleanCodes).not.toContain('mid-word-kerning-splits');
    expect(cleanCodes).not.toContain('pipe-interleaved-multicolumn');
  });

  it('fact_review_core detects composition % of Total != 100% and broken "See Table N / Figure N" cross-references without false positives', () => {
    const { window } = new JSDOM(`<!doctype html><html lang="en"><body><main>
      <h1>Enrollment Share</h1>
      <p>As shown in Table 1 and Figure 1, enrollment changed; see Table 4 and Figure 3 for breakdown.</p>
      <table>
        <caption>Table 1: Enrollment by Program</caption>
        <thead><tr><th>Program</th><th>Students</th><th>% of Total</th></tr></thead>
        <tbody>
          <tr><td>STEM</td><td>40</td><td>40%</td></tr>
          <tr><td>Arts</td><td>40</td><td>40%</td></tr>
          <tr><td>Total</td><td>80</td><td>80%</td></tr>
        </tbody>
      </table>
      <figure><img src="x.png" alt="Enrollment chart"><figcaption>Figure 1: Campus trend</figcaption></figure>
    </main></body></html>`);
    try {
      const flags = FactReview.runDeterministicFactChecks(window.document);
      const reasons = flags.map((f) => f.reason).join(' || ');
      expect(reasons).toContain('80% instead of 100%');
      expect(reasons).toContain('Table 4');
      expect(reasons).toContain('Figure 3');
      expect(reasons).not.toContain('Table 1');
      expect(reasons).not.toContain('Figure 1');
    } finally {
      window.close();
    }
  });

  it('Stage 2 AXTree audits skip-link focusability, unnamed fieldset/group containers, and duplicate/unnamed <aside> landmarks', () => {
    const axNodes = [
      { nodeId: '1', role: { value: 'RootWebArea' }, name: { value: 'Portal' }, childIds: ['2', '3', '4', '5'] },
      { nodeId: '2', role: { value: 'heading' }, name: { value: 'Portal' }, properties: [{ name: 'level', value: { value: 1 } }] },
      { nodeId: '3', role: { value: 'complementary' }, name: { value: '' } },
      { nodeId: '4', role: { value: 'complementary' }, name: { value: '' } },
      { nodeId: '5', role: { value: 'group' }, name: { value: '' }, childIds: ['5a'] },
      { nodeId: '5a', role: { value: 'checkbox' }, name: { value: 'Email updates' } },
    ];
    const rep = SpeechDryRun.analyzeAccessibilityTree(axNodes, {
      domAudit: {
        skipLinkIssues: [{ href: '#main-content', issue: 'non-focusable-landmark-no-tabindex' }],
      },
    });
    const codes = rep.findings.map((f) => f.code);
    expect(codes).toContain('unlabeled-multiple-aside-landmarks');
    expect(codes).toContain('unnamed-fieldset-group');
    expect(codes).toContain('skip-link-target-unfocusable');
    expect(rep.axSummary.complementaryLandmarkCount).toBe(2);
    expect(rep.formSummary.unnamedFieldsetCount).toBe(1);
    expect(rep.layoutSummary.skipLinkIssues).toBe(1);
  });
});

describe('QA Engine Wave 4A FP Polish (2026-12-26)', () => {
  it('Stage 1 treats <th id="..."> referenced by <td headers="..."> as valid in table-th-missing-scope while still flagging unreferenced <th> cells', () => {
    const boundComplexHtml = `<!doctype html><html lang="en"><head><title>Complex Table</title></head><body><main>
      <h1>Model Metrics</h1>
      <table>
        <caption>Benchmark Results</caption>
        <thead>
          <tr><th id="h-model" rowspan="2">Model</th><th id="h-acc" colspan="2">Accuracy</th></tr>
          <tr><th id="h-t1">Top-1</th><th id="h-t5">Top-5</th></tr>
        </thead>
        <tbody>
          <tr><th id="r-bm25" headers="h-model">BM25</th><td headers="r-bm25 h-acc h-t1">0.71</td><td headers="r-bm25 h-acc h-t5">0.89</td></tr>
        </tbody>
      </table>
    </main></body></html>`;
    const boundCodes = QA.runComprehensiveQaPass(boundComplexHtml).findings.map((f) => f.code);
    expect(boundCodes).not.toContain('table-th-missing-scope');
    expect(boundCodes).not.toContain('table-complex-headers-missing-id-bindings');

    const orphanThHtml = `<!doctype html><html lang="en"><head><title>Orphan Header</title></head><body><main>
      <h1>Metrics</h1>
      <table>
        <caption>Unbound Table</caption>
        <thead><tr><th id="unused-hdr">Metric</th><th>Score</th></tr></thead>
        <tbody><tr><td>F1</td><td>0.85</td></tr></tbody>
      </table>
    </main></body></html>`;
    const orphanCodes = QA.runComprehensiveQaPass(orphanThHtml).findings.map((f) => f.code);
    expect(orphanCodes).toContain('table-th-missing-scope');
  });

  it('fact_review_core matches full international E.164 phone links and exempts cumulative degree-total rows while keeping real mismatches active', () => {
    const { window } = new JSDOM(`<!doctype html><html lang="en"><body><main>
      <h1>Transfer Agreement &amp; International Contact</h1>
      <p>Amsterdam office: <a href="tel:+31205091070">+31 20 509 1070</a></p>
      <p>Berlin typo office: <a href="tel:+493012345679">+49 30 12345678</a></p>
      <table>
        <caption>Semester 4 Transfer Map</caption>
        <thead><tr><th>Course</th><th>Credits</th></tr></thead>
        <tbody>
          <tr><td>CMS 301</td><td>3</td></tr>
          <tr><td>CMS 302</td><td>3</td></tr>
          <tr><td>Total Credits for Degree</td><td>120</td></tr>
          <tr><td>Minimum Credits Required</td><td>62</td></tr>
          <tr><td>Program Total</td><td>62</td></tr>
          <tr><td>Total EMCC Credits (34 Gen Ed + 36 Major)</td><td>70</td></tr>
        </tbody>
      </table>
      <table>
        <caption>Single Semester Budget</caption>
        <thead><tr><th>Item</th><th>Cost</th></tr></thead>
        <tbody>
          <tr><td>Books</td><td>100</td></tr>
          <tr><td>Lab Fee</td><td>50</td></tr>
          <tr><td>Total</td><td>999</td></tr>
        </tbody>
      </table>
    </main></body></html>`);
    try {
      const flags = FactReview.runDeterministicFactChecks(window.document);
      const reasons = flags.map((f) => f.reason).join(' || ');
      expect(reasons).not.toContain('+31205091070');
      expect(reasons).not.toContain('not 120');
      expect(reasons).not.toContain('not 62');
      expect(reasons).not.toContain('not 70');
      expect(reasons).toContain('+493012345679');
      expect(reasons).toContain('add up to 150, not 999');
    } finally {
      window.close();
    }
  });
});

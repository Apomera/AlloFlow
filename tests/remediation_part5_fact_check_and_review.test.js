import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { JSDOM } from 'jsdom';
import { createContext, runInContext } from 'node:vm';

const requireCjs = createRequire(import.meta.url);
const ROOT = process.cwd();
const FactReview = requireCjs(resolve(ROOT, 'desktop/mcp/fact_review_core.cjs'));

const FORBIDDEN_OVERCLAIM_RE = /\b(verified|fact-checked|accurate|compliant|approved|certified)\b/i;

function makeDoc(html) {
  const dom = new JSDOM(html);
  return { dom, doc: dom.window.document };
}

function loadBrowserFactReviewAndPipeline() {
  const src = readFileSync(resolve(ROOT, 'doc_pipeline_module.js'), 'utf8');
  const dom = new JSDOM('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"></head><body></body></html>', { url: 'http://localhost/' });
  const win = dom.window;
  const ctx = createContext({
    window: win,
    self: win,
    document: win.document,
    DOMParser: win.DOMParser,
    Node: win.Node,
    NodeFilter: win.NodeFilter,
    Element: win.Element,
    HTMLElement: win.HTMLElement,
    TextEncoder,
    TextDecoder,
    URL,
    console,
    setTimeout,
    clearTimeout,
    AbortController,
    performance,
  });
  win.DOMParser = win.DOMParser;
  win.NodeFilter = win.NodeFilter;
  runInContext(src, ctx);
  const FR = win.AlloModules && win.AlloModules.FactReview;
  const createDocPipeline = win.AlloModules && win.AlloModules.createDocPipeline;
  const pipeline = createDocPipeline({
    callGemini: async () => '[]',
    callGeminiVision: async () => '',
    callGeminiWithGrounding: null,
  });
  return { dom, FR, pipeline };
}

function loadWrapAsReviewCopyHtml() {
  const src = readFileSync(resolve(ROOT, 'view_pdf_audit_source.jsx'), 'utf8');
  const rdStart = src.indexOf('function _rdEsc(');
  const rdEnd = src.indexOf('const _READER_APP_JS =', rdStart);
  const shaStart = src.indexOf('function _readerSha256Base64(');
  const shaEnd = src.indexOf('function _wrapAsReaderApp(', shaStart);
  const rvStart = src.indexOf('const _REVIEW_COPY_CSS =');
  const rvEnd = src.indexOf("if (typeof window !== 'undefined') {\n  window.AlloModules = window.AlloModules || {};\n  window.AlloModules.wrapAsReviewCopyHtml", rvStart);
  if (rdStart === -1 || rdEnd === -1 || shaStart === -1 || shaEnd === -1 || rvStart === -1 || rvEnd === -1) {
    throw new Error('Could not extract _wrapAsReviewCopyHtml from view_pdf_audit_source.jsx');
  }
  const code = src.slice(rdStart, rdEnd) + '\n' + src.slice(shaStart, shaEnd) + '\n' + src.slice(rvStart, rvEnd) + '\nreturn _wrapAsReviewCopyHtml;';
  return new Function(code)();
}

function createMinimalPdf(filePath, lines = ['Science Lesson: Water boils at 100 degrees Celsius.']) {
  const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const textOps = lines.map((l, i) => `BT /F1 12 Tf 72 ${720 - i * 18} Td (${esc(l)}) Tj ET`).join('\n');
  const stream = textOps + '\n';
  const objs = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream\nendobj\n`,
  ];
  let out = '%PDF-1.4\n';
  const offsets = [0];
  for (const o of objs) {
    offsets.push(Buffer.byteLength(out, 'latin1'));
    out += o;
  }
  const xrefPos = Buffer.byteLength(out, 'latin1');
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) out += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  writeFileSync(filePath, Buffer.from(out, 'latin1'));
  return filePath;
}

function startMcpServer(extraEnv = {}, onServerRequest = null) {
  const serverPath = resolve(ROOT, 'desktop/mcp/alloflow-remediation-mcp-stdio.cjs');
  const env = { ...process.env, ALLOFLOW_MCP_NO_KEY_FILES: '1', ...extraEnv };
  delete env.GEMINI_API_KEY;
  const proc = spawn(process.execPath, [serverPath], { cwd: ROOT, env, stdio: ['pipe', 'pipe', 'pipe'] });
  proc.stdout.setEncoding('utf8');
  proc.stderr.setEncoding('utf8');
  let buf = '';
  let stderr = '';
  let nextId = 1;
  const pending = new Map();
  const serverRequests = [];

  proc.stdout.on('data', (chunk) => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      const msg = JSON.parse(line);
      if (msg.method && msg.id !== undefined) {
        serverRequests.push(msg);
        Promise.resolve(onServerRequest ? onServerRequest(msg) : { action: 'decline' })
          .then((result) => {
            proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result }) + '\n');
          })
          .catch((err) => {
            proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, error: { code: -32000, message: String(err) } }) + '\n');
          });
      } else if (msg.id !== undefined && pending.has(msg.id)) {
        const resolveFn = pending.get(msg.id);
        pending.delete(msg.id);
        resolveFn(msg);
      }
    }
  });
  proc.stderr.on('data', (c) => { stderr += c; });

  const rpc = (method, params = {}, timeoutMs = 45000) => new Promise((res, rej) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      rej(new Error(`RPC timeout on ${method}: ${stderr.slice(-800)}`));
    }, timeoutMs);
    pending.set(id, (msg) => { clearTimeout(timer); res(msg); });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });

  const close = () => new Promise((res) => {
    try { proc.stdin.end(); } catch (_) {}
    const t = setTimeout(() => { try { proc.kill(); } catch (_) {} res(); }, 3000);
    proc.once('exit', () => { clearTimeout(t); res(); });
  });

  return { rpc, close, serverRequests, getStderr: () => stderr };
}

describe('Part 5 — Fact-check flags, human review sign-off, standalone REVIEW-COPY & MCP', () => {
  let tmpDir;
  beforeAll(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'alloflow-part5-'));
  });
  afterAll(() => {
    try { rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  });

  describe('Core fact_review_core.cjs & browser parity', () => {
    it('matches NIST FIPS 180-4 SHA-256 vectors synchronously without crypto.subtle', () => {
      expect(FactReview.sha256Hex('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
      expect(FactReview.sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
      expect(FactReview.sha256Hex('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')).toBe('248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
      expect(FactReview.localIsoDate(new Date(2026, 11, 13, 23, 30, 0))).toBe('2026-12-13');
    });

    it('extracts visible prose cleanly while skipping scripts, math, svg, hidden, review chrome, reader bar, and footer', () => {
      const { dom, doc } = makeDoc(`<!DOCTYPE html><html lang="en"><body>
        <div id="allo-reader-bar">Reading tools Font Size</div>
        <div data-allo-review-chrome="1">REVIEW COPY BAR</div>
        <main>
          <h1>Photosynthesis</h1>
          <p>Plants convert sunlight into energy.</p>
          <p aria-hidden="true">Hidden note</p>
          <math><mi>x</mi><mo>+</mo><mn>2</mn></math>
          <svg><text>SVG label</text></svg>
          <script>var secret = 1;</script>
        </main>
        <footer role="contentinfo"><p>Prepared with AlloFlow accessibility tools on December 13, 2026. This is not a certification of WCAG conformance.</p></footer>
      </body></html>`);
      try {
        const prose = FactReview.extractVisibleProse(doc);
        expect(prose).toBe('Photosynthesis\nPlants convert sunlight into energy.');
        expect(prose).not.toContain('Reading tools');
        expect(prose).not.toContain('REVIEW COPY');
        expect(prose).not.toContain('Hidden note');
        expect(prose).not.toContain('SVG label');
        expect(prose).not.toContain('Prepared with AlloFlow');
      } finally { dom.window.close(); }
    });

    it('triggers privacy gate on student records (IEP/504/parent letters) and allows public lessons', () => {
      const iep = FactReview.classifyFactCheckSensitivity('Individualized Education Program (IEP) PLAAFP goals for Student Name: Jordan Rivera, DOB 04/12/2014.');
      expect(iep.sensitive).toBe(true);
      expect(iep.reasons.length).toBeGreaterThan(0);

      const parentLetter = FactReview.classifyFactCheckSensitivity('Dear Parent or Guardian, please sign and return this permission slip regarding your child.');
      expect(parentLetter.sensitive).toBe(true);

      const lesson = FactReview.classifyFactCheckSensitivity('World History Lesson 4: The Treaty of Westphalia was signed in 1648 and ended the Thirty Years War.');
      expect(lesson.sensitive).toBe(false);
    });

    it('detects deterministic arithmetic, percentage, impossible date, and inverted year-range errors at zero AI cost', () => {
      const { dom, doc } = makeDoc(`<!DOCTYPE html><html lang="en"><body><main>
        <p>The committee met on February 30, 2026 to review World War II (1945–1939).</p>
        <table>
          <thead><tr><th>Category</th><th>Count</th></tr></thead>
          <tbody>
            <tr><td>Apples</td><td>12</td></tr>
            <tr><td>Oranges</td><td>15</td></tr>
            <tr><td>Total</td><td>30</td></tr>
          </tbody>
        </table>
      </main></body></html>`);
      try {
        const flags = FactReview.runDeterministicFactChecks(doc);
        const reasons = flags.map((f) => f.reason).join(' | ');
        expect(flags.length).toBeGreaterThanOrEqual(3);
        expect(flags.every((f) => f.basis === 'arithmetic-check')).toBe(true);
        expect(reasons).toMatch(/February 30/i);
        expect(reasons).toMatch(/1945|1939/);
        expect(reasons).toMatch(/27|30/);
      } finally { dom.window.close(); }
    });

    it('validates flags strictly: grounds cited-source, labels agent-source, strips ai-recall suggestions & caps ai-recall at 3', () => {
      const prose = [
        'Water boils at 90 degrees Celsius at sea level.',
        'The Moon orbits Jupiter every month.',
        'Mars has nine large moons.',
        'Venus is the coldest planet.',
        'Mercury has thick rings.',
        'Saturn is closer to the Sun than Earth.',
        'The event meets on Tuesday, March 10.',
      ].join('\n');
      const res = FactReview.validateFactFlags(prose, [
        {
          quote: 'Water boils at 90 degrees Celsius at sea level.',
          basis: 'cited-source',
          reason: 'Standard boiling point of water at sea level is 100 degrees Celsius.',
          suggestion: 'Water boils at 100 degrees Celsius at sea level.',
          sources: [{ url: 'https://nist.gov/water', title: 'NIST Water Data', fetched_quote: 'Water boils at 100 °C at 1 atm.' }],
        },
        {
          quote: 'The event meets on Tuesday, March 10.',
          basis: 'your-reference',
          reason: 'Reference schedule says Wednesday, March 11.',
          referenceQuote: 'Event date: Wednesday, March 11',
          suggestion: 'The event meets on Wednesday, March 11.',
        },
        { quote: 'The Moon orbits Jupiter every month.', basis: 'ai-recall', reason: 'The Moon orbits Earth, not Jupiter.', suggestion: 'The Moon orbits Earth every month.' },
        { quote: 'Mars has nine large moons.', basis: 'ai-recall', reason: 'Mars has two small moons.', suggestion: 'Mars has two small moons.' },
        { quote: 'Venus is the coldest planet.', basis: 'ai-recall', reason: 'Venus is the hottest planet.' },
        { quote: 'Mercury has thick rings.', basis: 'ai-recall', reason: 'Mercury has no planetary rings.' },
        { quote: 'Saturn is closer to the Sun than Earth.', basis: 'ai-recall', reason: 'Saturn is farther from the Sun.' },
      ], {
        referenceText: 'Syllabus note — Event date: Wednesday, March 11 in Room 204.',
        agentMode: true,
        htmlSha256: 'a'.repeat(64),
        maxAiRecall: 3,
      });

      const agentSrc = res.flags.find((f) => f.quote.includes('90 degrees'));
      expect(agentSrc.basis).toBe('agent-source');
      expect(agentSrc.evidence.openNotice).toContain('Source supplied by the assistant');
      expect(agentSrc.canApply).toBe(true);
      expect(agentSrc.fingerprint).toMatch(/^[a-f0-9]{16}$/);

      const refFlag = res.flags.find((f) => f.quote.includes('March 10'));
      expect(refFlag.basis).toBe('your-reference');
      expect(refFlag.canApply).toBe(true);

      const recallFlags = res.flags.filter((f) => f.basis === 'ai-recall');
      expect(recallFlags).toHaveLength(3);
      for (const rf of recallFlags) {
        expect(rf.suggestion).toBeNull();
        expect(rf.canApply).toBe(false);
      }
      expect(res.dropped.some((d) => d.why === 'ai-recall-cap')).toBe(true);
    });

    it('catches budget total errors in ID-column tables (col-1 STATE TOTAL) and injects landscape wide-table print CSS in Chromium PDF prep', () => {
      const { dom, doc } = makeDoc(`<!DOCTYPE html><html lang="en"><body><main>
        <table>
          <thead><tr><th>ORG ID</th><th>SAU Name</th><th>Total</th></tr></thead>
          <tbody>
            <tr><th>364</th><td>Portland Public Schools</td><td>$143,190,911.28</td></tr>
            <tr><th>448</th><td>South Portland</td><td>$64,250,000.00</td></tr>
          </tbody>
          <tfoot><tr><th>1</th><th>STATE TOTAL</th><td>$206,440,911.28</td></tr></tfoot>
        </table>
      </main></body></html>`);
      const flags = FactReview.runDeterministicFactChecks(doc);
      expect(flags.some((f) => f.basis === 'arithmetic-check' && /207440911\.28/.test(f.reason) && /206,440,911\.28/.test(f.reason))).toBe(true);
      dom.window.close();

      const PdfCore = requireCjs(resolve(ROOT, 'desktop/mcp/remediation_pdf_core.cjs'));
      const wideCols = Array.from({ length: 14 }, (_, i) => `<th>C${i + 1}</th>`).join('');
      const wideHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Wide</title></head><body><table><thead><tr>${wideCols}</tr></thead></table></body></html>`;
      const prepWide = PdfCore.prepareHtmlForChromiumPdf(wideHtml);
      expect(prepWide.html).toContain('data-allo-wide-table-print');
      expect(prepWide.html).toContain('size:letter landscape');

      const narrowHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Narrow</title></head><body><table><tr><th>A</th><th>B</th><th>C</th></tr></table></body></html>`;
      const prepNarrow = PdfCore.prepareHtmlForChromiumPdf(narrowHtml);
      expect(prepNarrow.html).not.toContain('data-allo-wide-table-print');
    });

    it('catches Accessibility Relay/TTY code typos (e.g. MAINE RELAY 771 vs standard 711) without flagging valid 711', () => {
      const { dom, doc } = makeDoc(`<!DOCTYPE html><html lang="en"><body><main>
        <p>Contact the Dispute Resolution Office at 207-624-6644 or Maine Relay 711.</p>
        <p>TTY: MAINE RELAY 771</p>
      </main></body></html>`);
      const flags = FactReview.runDeterministicFactChecks(doc);
      expect(flags.some((f) => f.basis === 'arithmetic-check' && /771/.test(f.quote) && /711/.test(f.reason))).toBe(true);
      expect(flags.some((f) => /207-624-6644/.test(f.quote))).toBe(false);
      dom.window.close();
    });

    it('applySuggestion preserves NBSPs/newlines, skips math/aria-hidden, and refuses multi-occurrence or cross-markup', () => {
      const { dom, doc } = makeDoc(`<!DOCTYPE html><html lang="en"><body><main>
        <p>\u00A0\u00A0Water boils at 90\u00A0degrees.\n  </p>
        <math><mtext>Water boils at 90 degrees.</mtext></math>
        <p aria-hidden="true">Water boils at 90 degrees.</p>
        <p>Dup token here.</p>
        <p>Dup token here.</p>
        <p>Crosses <strong>inline</strong> markup.</p>
      </main></body></html>`);
      try {
        const main = doc.querySelector('main');
        const ok = FactReview.applySuggestion(main, {
          id: 'ff1', quote: 'Water boils at 90 degrees.', suggestion: 'Water boils at 100 degrees.', basis: 'cited-source', canApply: true,
        });
        expect(ok.ok).toBe(true);
        const firstP = main.querySelector('p');
        expect(firstP.textContent).toBe('\u00A0\u00A0Water boils at 100 degrees.\n  ');
        expect(main.querySelector('math mtext').textContent).toBe('Water boils at 90 degrees.');

        const multi = FactReview.applySuggestion(main, {
          id: 'ff2', quote: 'Dup token here.', suggestion: 'Unique token.', basis: 'cited-source', canApply: true,
        });
        expect(multi.ok).toBe(false);
        expect(multi.reason).toBe('more-than-one-place');

        const cross = FactReview.applySuggestion(main, {
          id: 'ff3', quote: 'Crosses inline markup.', suggestion: 'No markup.', basis: 'cited-source', canApply: true,
        });
        expect(cross.ok).toBe(false);
        expect(cross.reason).toBe('crosses-formatting');
      } finally { dom.window.close(); }
    });

    it('markReviewed & checkReviewed bind prose + img[alt], preserve provenance recognizers, and never overclaim', () => {
      const { dom, doc } = makeDoc(`<!DOCTYPE html><html lang="en"><body>
        <main>
          <h1>Cell Biology</h1>
          <p>Mitochondria generate ATP.</p>
          <img src="data:image/png;base64,iVBORw0KGgo=" alt="Diagram of a mitochondrion">
        </main>
        <footer role="contentinfo"><p>Prepared with AlloFlow accessibility tools on December 10, 2026. This is not a certification of WCAG conformance. Original file: <code>cells.pdf</code>.</p></footer>
      </body></html>`);
      try {
        expect(FactReview.checkReviewed(doc)).toBe('not-reviewed');
        const marked = FactReview.markReviewed(doc, {
          reviewerName: 'Dr. Alvarez',
          correctionsApplied: 2,
          openItems: 1,
          reviewedDate: new Date(2026, 11, 13, 22, 0, 0),
        });
        expect(marked.ok).toBe(true);
        expect(marked.reviewedOn).toBe('2026-12-13');
        expect(marked.digest).toMatch(/^[a-f0-9]{64}$/);
        expect(FactReview.checkReviewed(doc)).toBe('current');

        const footerText = doc.querySelector('footer[role="contentinfo"]').textContent;
        expect(footerText).toMatch(/^Prepared with AlloFlow accessibility tools on December 10, 2026\./);
        expect(footerText).toContain('Reviewed by a person (Dr. Alvarez) on December 13, 2026.');
        expect(footerText).toContain('2 wording corrections were made during review.');
        expect(footerText).toContain('1 item was left open.');
        expect(footerText).toContain('This is not a certification of WCAG conformance.');
        expect(footerText).not.toMatch(FORBIDDEN_OVERCLAIM_RE);

        // Editing img[alt] invalidates the reviewed digest!
        doc.querySelector('img').setAttribute('alt', 'Different caption');
        expect(FactReview.checkReviewed(doc)).toBe('changed-since-review');

        // Restoring img[alt] restores 'current'
        doc.querySelector('img').setAttribute('alt', 'Diagram of a mitochondrion');
        expect(FactReview.checkReviewed(doc)).toBe('current');

        // Corrupting digest produces 'unbound'
        doc.querySelector('footer').setAttribute('data-allo-reviewed-digest', 'not-a-hash');
        expect(FactReview.checkReviewed(doc)).toBe('unbound');
      } finally { dom.window.close(); }
    });

    it('matches browser doc_pipeline_module.js FactReview, sanitizes review chrome, renders report blocks, and runs privacy-gated runFactCheckReview', async () => {
      const { dom, FR, pipeline } = loadBrowserFactReviewAndPipeline();
      try {
        expect(FR).toBeTruthy();
        expect(FR.sha256Hex('abc')).toBe(FactReview.sha256Hex('abc'));
        expect(FR.escapeJsonForHtmlScript('</script><img&>\u2028')).not.toContain('</script>');
        expect(FR.stripScriptHashesFromCsp('<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'sha256-abc123=\';">')).toContain("script-src 'none'");

        // Sanitizer strips review chrome
        const clean = pipeline.sanitizeRemediationHtml(
          '<!DOCTYPE html><html lang="en"><head><title>Doc</title></head><body><div data-allo-review-chrome="1">Review Bar</div><main><p>Keep me.</p></main></body></html>'
        );
        expect(clean).toContain('Keep me.');
        expect(clean).not.toContain('Review Bar');
        expect(clean).not.toContain('data-allo-review-chrome');

        // _neutralizeForAuditFrame replaces incoming script-src 'none' CSP so axe-core can audit reviewed/standalone HTML
        const dpSrc = readFileSync(resolve(ROOT, 'doc_pipeline_source.jsx'), 'utf8');
        const neutralize = new Function('DOMParser', sliceBetween(dpSrc, 'const _neutralizeForAuditFrame = (html) => {', '\n  };', { file: 'doc_pipeline_source.jsx' }) + '\n  };\nreturn _neutralizeForAuditFrame;')(dom.window.DOMParser);
        const reviewedWithCsp = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\';"><title>Reviewed</title></head><body><main><h1>Hello</h1></main></body></html>';
        const neutralized = neutralize(reviewedWithCsp);
        expect((neutralized.match(/http-equiv="Content-Security-Policy"/gi) || []).length).toBe(1);
        expect(neutralized).not.toContain("script-src 'none'");
        expect(neutralized).toContain("script-src 'unsafe-inline'");

        // Both report generators include wording corrections + human sign-off without overclaiming
        const rptData = {
          beforeScore: 60, afterScore: 95,
          humanEditsAdopted: 1,
          factCorrections: [{ before: '90 degrees', after: '100 degrees', evidence: 'cited-source', at: '2026-12-13T17:00:00Z' }],
          factReviewSummary: { applied: 1, kept: 2, dismissed: 0 },
          humanReviewSignOff: { reviewedAt: '2026-12-13T17:05:00Z', reviewedOn: '2026-12-13', reviewerName: 'Ms. Chen', correctionsApplied: 1, openItems: 0 },
          before: { score: 60, audit: { score: 60, critical: [], major: [], minor: [], passes: [] } },
          after: { score: 95, aiAudit: { score: 95, issues: [], passes: [] } },
        };
        const auditRpt = pipeline.generateAuditReportHtml(rptData, 'lesson.pdf', true);
        expect(auditRpt).toContain('Wording corrections made by a person');
        expect(auditRpt).toContain('90 degrees');
        expect(auditRpt).toContain('100 degrees');
        expect(auditRpt).toContain('Human review sign-off');
        expect(auditRpt).toContain('Ms. Chen');

        const a11yRpt = pipeline.generateAccessibilityReportHtml(rptData, { score: 60 }, null, { fileName: 'lesson.pdf' });
        expect(a11yRpt).toContain('Wording corrections made by a person');
        expect(a11yRpt).toContain('Human review sign-off');
        expect(a11yRpt).toContain('Ms. Chen');

        // runFactCheckReview enforces privacy gate on IEP and still runs deterministic checks
        const iepHtml = '<!DOCTYPE html><html lang="en"><body><main><h1>IEP Meeting</h1><p>Individualized Education Program (IEP) review scheduled on February 30, 2026 for Student Name: Alex Kim.</p></main></body></html>';
        const fcRes = await pipeline.runFactCheckReview(iepHtml, {});
        expect(fcRes.sensitivity.sensitive).toBe(true);
        expect(fcRes.webSearchStatus).toBe('disabled-privacy');
        expect(fcRes.flags.some((f) => f.basis === 'arithmetic-check' && /February 30/i.test(f.quote))).toBe(true);
      } finally { dom.window.close(); }
    });
  });

  describe('Hardened standalone REVIEW-COPY.html in real Chromium', () => {
    it('blocks XSS via hash-pinned CSP, applies flag, blocks Enter in Edit mode, guards empty heading, and saves clean bound student copy', async () => {
      const _wrapAsReviewCopyHtml = loadWrapAsReviewCopyHtml();
      const baseHtml = `<!DOCTYPE html><html lang="es" dir="ltr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'; object-src 'none';"><title>Ciencia 101</title></head><body><a href="#main-content" class="skip-link">Skip to content</a><main id="main-content"><h1>El Agua</h1><h2>Propiedades</h2><p>El agua hierve a 90 grados Celsius.</p><figure><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="Diagrama del ciclo del agua"><figcaption>Ciclo del agua</figcaption></figure><table aria-label="Puntos de cambio"><thead><tr><th>Estado</th><th>Temperatura</th></tr></thead><tbody><tr><td>Ebullición</td><td>100 C</td></tr></tbody></table><p>Hunch sentence here.</p></main><footer role="contentinfo"><p>Prepared with AlloFlow accessibility tools on December 10, 2026. This is not a certification of WCAG conformance. Original file: <code>agua.pdf</code>.</p></footer></body></html>`;
      const wrapped = _wrapAsReviewCopyHtml(baseHtml, {
        baseName: 'agua',
        title: 'Ciencia 101',
        openItems: 1,
        flags: [
          {
            id: 'ff1',
            fingerprint: '0123456789abcdef',
            basis: 'cited-source',
            label: 'Cited web source',
            quote: 'El agua hierve a 90 grados Celsius.',
            reason: 'Boiling point is 100 C </script><script>window.__xssRan=1</script>',
            suggestion: 'El agua hierve a 100 grados Celsius.',
            canApply: true,
            evidence: { sources: [{ title: 'NIST', url: 'https://nist.gov/water' }], openNotice: 'Open the source and read it.' },
          },
          {
            id: 'ff2',
            fingerprint: 'fedcba9876543210',
            basis: 'ai-recall',
            quote: 'Hunch sentence here.',
            reason: 'Unverified AI hunch to check.',
            suggestion: 'Should never be shown',
            canApply: true,
            evidence: null,
          },
        ],
      });

      expect(wrapped).toContain('[REVIEW COPY — DO NOT SHARE WITH STUDENTS]');
      expect(wrapped).toContain("script-src 'sha256-");
      expect(wrapped).not.toContain("script-src 'unsafe-inline'");
      expect(wrapped).not.toContain('</script><script>window.__xssRan=1');

      const reviewPath = join(tmpDir, 'agua-REVIEW-COPY.html');
      writeFileSync(reviewPath, wrapped, 'utf8');

      const { chromium } = requireCjs('playwright');
      const browser = await chromium.launch({ headless: true });
      try {
        const context = await browser.newContext({ acceptDownloads: true });
        const page = await context.newPage();
        await page.goto('file:///' + reviewPath.replace(/\\/g, '/'));

        // 1. Verify XSS did not execute and CSP blocks dynamically injected inline script
        const xssState = await page.evaluate(() => {
          const s = document.createElement('script');
          s.textContent = 'window.__inlineInjected = true;';
          document.body.appendChild(s);
          return { xssRan: !!window.__xssRan, inlineInjected: !!window.__inlineInjected };
        });
        expect(xssState.xssRan).toBe(false);
        expect(xssState.inlineInjected).toBe(false);

        // 2. Open flags drawer, verify ai-recall has no apply button, apply cited-source flag
        await page.click('#allo-rv-flags-btn');
        const recallButtons = await page.locator('#allo-review-flags-panel details button[data-act="apply"]').count();
        expect(recallButtons).toBe(0);
        await page.click('#allo-review-flags-panel button[data-act="apply"][data-key="0123456789abcdef"]');
        const updatedText = await page.locator('main p').first().textContent();
        expect(updatedText).toContain('100 grados Celsius');

        // 3. Toggle Edit text mode, verify Enter is blocked in words-only mode
        await page.click('#allo-rv-edit-btn');
        expect(await page.getAttribute('#allo-rv-edit-btn', 'aria-pressed')).toBe('true');
        const h2 = page.locator('main h2');
        await h2.click();
        await page.keyboard.press('Enter');
        expect(await page.locator('main h2 br, main h2 div, main h2 p').count()).toBe(0);

        // 4. Empty heading guard: clear <h2>, check confirm, try Save -> refused & focus moved to <h2>
        await page.evaluate(() => { document.querySelector('main h2').textContent = ''; });
        await page.check('#allo-rv-confirm');
        await page.fill('#allo-rv-name', 'Ms. Rivera');
        const blockedOut = await page.evaluate(() => window.__alloReviewCopyBuildStudentHtml());
        expect(blockedOut).toBeNull();
        const activeTag = await page.evaluate(() => ({
          tag: document.activeElement && document.activeElement.tagName,
          tabIndex: document.activeElement && document.activeElement.getAttribute('tabindex'),
          status: document.getElementById('allo-review-status').textContent,
        }));
        expect(activeTag.tag).toBe('H2');
        expect(activeTag.tabIndex).toBe('-1');
        expect(activeTag.status).toMatch(/empty/i);

        // 5. Restore <h2>, disable showSaveFilePicker so <a download> fires, capture real downloaded file!
        await page.evaluate(() => {
          document.querySelector('main h2').textContent = 'Propiedades del agua';
          window.showSaveFilePicker = undefined;
        });
        const [download] = await Promise.all([
          page.waitForEvent('download'),
          page.click('#allo-rv-save-btn'),
        ]);
        expect(download.suggestedFilename()).toBe('agua-accessible-reviewed.html');
        const savedPath = join(tmpDir, 'saved-student-copy.html');
        await download.saveAs(savedPath);
        const studentHtml = readFileSync(savedPath, 'utf8');

        // 6. Verify saved student copy is 100% stripped, script-src 'none', lang preserved, and checkReviewed === 'current'
        expect(studentHtml).not.toMatch(/<script\b/i);
        expect(studentHtml).not.toContain('data-allo-review-chrome');
        expect(studentHtml).not.toContain('contenteditable');
        expect(studentHtml).not.toContain('allo-editing');
        expect(studentHtml).not.toContain('REVIEW COPY');
        expect(studentHtml).toContain('<title>Ciencia 101</title>');
        expect(studentHtml).toMatch(/<html\b[^>]*lang="es"/i);
        expect(studentHtml).toContain("script-src 'none'");
        expect(studentHtml).not.toMatch(/script-src[^;]*'sha256-/i);

        const { dom: sDom, doc: sDoc } = makeDoc(studentHtml);
        try {
          expect(FactReview.checkReviewed(sDoc)).toBe('current');
          const fText = sDoc.querySelector('footer[role="contentinfo"]').textContent;
          expect(fText).toMatch(/^Prepared with AlloFlow accessibility tools on December 10, 2026\./);
          expect(fText).toContain('Reviewed by a person (Ms. Rivera)');
          expect(fText).toContain('This is not a certification of WCAG conformance.');
          expect(fText).not.toMatch(FORBIDDEN_OVERCLAIM_RE);
        } finally { sDom.window.close(); }
      } finally {
        await browser.close();
      }
    }, 60000);
  });

  describe('Live MCP stdio — check_document_facts, apply_text_correction, mark_reviewed & reviewStatus', () => {
    it('advertises 49 tools under 65 KB, enforces forced elicitation, blocks original_layout after wording edits, and verifies reviewStatus', async () => {
      const workDir = join(tmpDir, 'mcp-work');
      const stateDir = join(tmpDir, 'mcp-state');
      const pdfPath = join(workDir, 'lesson.pdf');
      const htmlPath = join(workDir, 'lesson-accessible.html');
      const iepPath = join(workDir, 'student-iep.html');
      const refPath = join(workDir, 'syllabus.txt');

      const { mkdirSync } = requireCjs('node:fs');
      mkdirSync(workDir, { recursive: true });
      mkdirSync(stateDir, { recursive: true });

      await createMinimalPdf(pdfPath, ['Science Lesson', 'Water boils at 90 degrees Celsius at sea level.']);
      writeFileSync(htmlPath, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Science Lesson</title></head><body><a href="#main-content" class="skip-link">Skip to main content</a><main id="main-content"><h1>Science Lesson</h1><p>Water boils at 90 degrees Celsius at sea level.</p><p>The lab is scheduled for February 30, 2026.</p></main><footer role="contentinfo"><p>Prepared with AlloFlow accessibility tools on December 10, 2026. This is not a certification of WCAG conformance. Original file: <code>lesson.pdf</code>.</p></footer></body></html>`, 'utf8');
      writeFileSync(iepPath, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>IEP Plan</title></head><body><main><h1>Individualized Education Program (IEP)</h1><p>Student Name: Jamie Patel. PLAAFP reading goal for Grade 5.</p></main></body></html>`, 'utf8');
      writeFileSync(refPath, 'Science reference: Water boils at 100 degrees Celsius at sea level.\n', 'utf8');

      let elicitationMode = 'decline';
      const srv = startMcpServer(
        { ALLOFLOW_MCP_ALLOWED_ROOTS: workDir, ALLOFLOW_MCP_STATE_DIR: stateDir },
        (req) => {
          if (req.method === 'elicitation/create') {
            if (elicitationMode === 'decline') return { action: 'decline' };
            return { action: 'accept', content: { confirmed_by: 'Prof. Jordan Lee', approved: true, note: 'Checked against lab manual' } };
          }
          return { action: 'decline' };
        },
      );

      try {
        await srv.rpc('initialize', {
          protocolVersion: '2025-06-18',
          capabilities: { elicitation: {} },
          clientInfo: { name: 'part5-mcp-test', version: '1.0' },
        });

        // 1. tools/list has 50 tools < 65,000 bytes
        const listed = await srv.rpc('tools/list', {});
        const tools = listed.result.tools;
        expect(tools).toHaveLength(50);
        expect(Buffer.byteLength(JSON.stringify(tools), 'utf8')).toBeLessThan(65000);
        expect(tools.some((t) => t.name === 'check_document_facts')).toBe(true);
        expect(tools.some((t) => t.name === 'apply_text_correction')).toBe(true);

        // 2. capabilities classifies both tools as keyless & offline
        const capRes = await srv.rpc('tools/call', { name: 'remediation_capabilities', arguments: {} });
        const cap = capRes.result.structuredContent;
        expect(cap.keylessToolNames).toContain('check_document_facts');
        expect(cap.keylessToolNames).toContain('apply_text_correction');
        expect(cap.dataHandling.offlineToolNames).toContain('check_document_facts');
        expect(cap.dataHandling.offlineToolNames).toContain('apply_text_correction');

        // 3. check_document_facts privacy gate on IEP
        const iepCheck = await srv.rpc('tools/call', { name: 'check_document_facts', arguments: { file_path: iepPath } });
        const iepSc = iepCheck.result.structuredContent;
        expect(iepSc.sensitivity.sensitive).toBe(true);
        expect(iepSc.instructions).toMatch(/PRIVACY GATE/i);

        // 4. check_document_facts without flags on lesson HTML -> deterministic February 30 flag
        const inspectRes = await srv.rpc('tools/call', { name: 'check_document_facts', arguments: { file_path: htmlPath, reference_path: refPath } });
        const insp = inspectRes.result.structuredContent;
        expect(insp.reviewStatus).toBe('not-reviewed');
        expect(insp.htmlSha256).toMatch(/^[a-f0-9]{64}$/);
        expect(insp.deterministicFlags.some((f) => /February 30/i.test(f.quote))).toBe(true);

        // 5. check_document_facts WITH candidate flags -> validates & writes -fact-flags.json
        const saveFlagsRes = await srv.rpc('tools/call', {
          name: 'check_document_facts',
          arguments: {
            file_path: htmlPath,
            reference_path: refPath,
            flags: [
              {
                quote: 'Water boils at 90 degrees Celsius at sea level.',
                basis: 'cited-source',
                reason: 'Water boils at 100 degrees Celsius at sea level.',
                suggestion: 'Water boils at 100 degrees Celsius at sea level.',
                sources: [{ url: 'https://nist.gov/water', title: 'NIST', fetched_quote: 'Boiling point is 100 C.' }],
              },
            ],
          },
        });
        const savedSc = saveFlagsRes.result.structuredContent;
        expect(existsSync(savedSc.flagsFile)).toBe(true);
        const waterFlag = savedSc.flags.find((f) => f.quote.includes('90 degrees'));
        expect(waterFlag.basis).toBe('agent-source');
        expect(waterFlag.evidence.openNotice).toContain('Source supplied by the assistant');

        // 6. apply_text_correction FORCED ELICITATION even when agent pre-fills confirmed_by
        elicitationMode = 'decline';
        const elicitCountBefore = srv.serverRequests.length;
        const declinedRes = await srv.rpc('tools/call', {
          name: 'apply_text_correction',
          arguments: {
            file_path: htmlPath,
            expect_sha256: insp.htmlSha256,
            quote: 'Water boils at 90 degrees Celsius at sea level.',
            replacement: 'Water boils at 100 degrees Celsius at sea level.',
            flag_fingerprint: waterFlag.fingerprint,
            confirmed_by: 'Agent Pretending To Be Human',
          },
        });
        expect(srv.serverRequests.length).toBeGreaterThan(elicitCountBefore);
        expect(declinedRes.error || (declinedRes.result && declinedRes.result.isError)).toBeTruthy();
        expect(JSON.stringify(declinedRes.error || declinedRes.result)).toMatch(/declined|cancelled/i);

        // 7. Accept elicitation -> writes -corrected.html + hash-bound -edits.json
        elicitationMode = 'accept';
        const appliedRes = await srv.rpc('tools/call', {
          name: 'apply_text_correction',
          arguments: {
            file_path: htmlPath,
            expect_sha256: insp.htmlSha256,
            quote: 'Water boils at 90 degrees Celsius at sea level.',
            replacement: 'Water boils at 100 degrees Celsius at sea level.',
            flag_fingerprint: waterFlag.fingerprint,
          },
        });
        expect(appliedRes.result.isError).not.toBe(true);
        const appSc = appliedRes.result.structuredContent;
        expect(existsSync(appSc.output)).toBe(true);
        expect(existsSync(appSc.editLog)).toBe(true);
        expect(appSc.confirmedBy).toBe('Prof. Jordan Lee');
        expect(readFileSync(appSc.output, 'utf8')).toContain('100 degrees Celsius');
        expect(appSc.next).toContain('clean_rebuild');

        // 8. pdf_finalize_edited_html REFUSES original_layout on HTML with wording corrections!
        const refusedOrig = await srv.rpc('tools/call', {
          name: 'pdf_finalize_edited_html',
          arguments: {
            file_path: pdfPath,
            edited_html_path: appSc.output,
            export_mode: 'original_layout',
            validate_ua: false,
            confirmed_by: 'Prof. Jordan Lee',
          },
        });
        expect(refusedOrig.error || (refusedOrig.result && refusedOrig.result.isError)).toBeTruthy();
        expect(JSON.stringify(refusedOrig.error || refusedOrig.result)).toMatch(/clean_rebuild/i);

        // 9. pdf_finalize_edited_html with clean_rebuild + mark_reviewed: true forces elicitation & stamps reviewed copy
        const elicitBeforeFin = srv.serverRequests.length;
        const finRes = await srv.rpc('tools/call', {
          name: 'pdf_finalize_edited_html',
          arguments: {
            file_path: pdfPath,
            edited_html_path: appSc.output,
            export_mode: 'clean_rebuild',
            validate_ua: false,
            mark_reviewed: true,
            confirmed_by: 'Agent Pre-Filled Name',
          },
        }, 90000);
        expect(srv.serverRequests.length).toBeGreaterThan(elicitBeforeFin);
        expect(finRes.result.isError).not.toBe(true);
        const finSc = finRes.result.structuredContent;
        expect(existsSync(finSc.files.accessibleHtml)).toBe(true);
        expect(existsSync(finSc.files.report)).toBe(true);
        const reportJson = JSON.parse(readFileSync(finSc.files.report, 'utf8'));
        expect(reportJson.personEdit.humanReviewSignOff.reviewerName).toBe('Prof. Jordan Lee');
        expect(reportJson.personEdit.wordingCorrections).toHaveLength(1);
        expect(reportJson.personEdit.wordingCorrections[0].after).toContain('100 degrees Celsius');

        // 10. check_document_structure reports reviewStatus: 'current' on reviewed HTML, then 'changed-since-review' after edit
        const structCur = await srv.rpc('tools/call', {
          name: 'check_document_structure',
          arguments: { file_path: finSc.files.accessibleHtml },
        }, 45000);
        expect(structCur.result.structuredContent.reviewStatus).toBe('current');

        const tamperedPath = join(workDir, 'lesson-tampered.html');
        writeFileSync(tamperedPath, readFileSync(finSc.files.accessibleHtml, 'utf8').replace('100 degrees', '99 degrees'), 'utf8');
        const structTampered = await srv.rpc('tools/call', {
          name: 'check_document_structure',
          arguments: { file_path: tamperedPath },
        }, 45000);
        expect(structTampered.result.structuredContent.reviewStatus).toBe('changed-since-review');
      } finally {
        await srv.close();
      }
    }, 120000);
  });
});

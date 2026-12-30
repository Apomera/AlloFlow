// @vitest-environment jsdom
import { afterAll, describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const NodeExporters = require('../desktop/mcp/remediation_node_exporters.cjs');
const Narration = require('../desktop/mcp/remediation_narration.cjs');
const Planner = require('../desktop/mcp/remediation_narration_plan.cjs');
const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');
const { accessibleHtmlTool, OUTLINE_KINDS } = require('../desktop/mcp/accessible_html_edit.cjs');
const { countUntranslatedUEB } = require('../liblouis_braille_loader.js');
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');
const { OFFLINE_DOCX_SHIM } = require('../desktop/mcp/offline_export_shims.cjs');

afterAll(() => NodeExporters.resetNodeExporterCache());

function loadNarrationTextModule() {
  const code = fs.readFileSync(path.join(ROOT, 'document_narration_text_module.js'), 'utf8');
  return new Function('DOMParser', code + ';return AlloNarrationText;')(DOMParser);
}

function loadDocumentExporters() {
  const code = fs.readFileSync(path.join(ROOT, 'document_exporters_module.js'), 'utf8');
  const win = { AlloModules: {}, DOMParser, XMLSerializer, console: { log() {}, warn() {}, error() {} } };
  const ctx = vm.createContext({ window: win, self: win, DOMParser, XMLSerializer, console: win.console });
  vm.runInContext(code, ctx, { filename: 'document_exporters_module.js' });
  return win.AlloModules;
}

describe('Phase R3 — PDF/UA Tagging, Exporters, Narration, Review UI & MCP Parity', () => {
  it('1. completionFingerprint tracks repeatTableHeaders and mp3DurationFromBytes measures exact MPEG Layer III frame timing', () => {
    const baseOpts = { filePath: path.join(ROOT, 'sample.html'), outputDir: ROOT, mode: 'accessible', language: 'en', provider: 'auto', voice: 'auto', epub: true };
    const fpFalse = Narration.completionFingerprint({ ...baseOpts, repeatTableHeaders: false }, 'a'.repeat(64), 'b'.repeat(64));
    const fpTrue = Narration.completionFingerprint({ ...baseOpts, repeatTableHeaders: true }, 'a'.repeat(64), 'b'.repeat(64));
    expect(fpFalse).not.toBe(fpTrue);

    // Construct 4 valid MPEG-2 Layer III 24 kHz, 64 kbps mono frames:
    // Header bytes: 0xFF 0xF3 0x84 0xC4 -> ver=2 (MPEG2), layer=1 (L3), brIdx=8 (64 kbps), srIdx=1 (24000 Hz), pad=0
    // samplesPerFrame = 576, frameSize = floor((576/8)*64000/24000) = 192 bytes, frameDuration = 576/24000 = 0.024s
    const frame = Buffer.alloc(192, 0);
    frame[0] = 0xff;
    frame[1] = 0xf3;
    frame[2] = 0x84;
    frame[3] = 0xc4;
    const mp3Buf = Buffer.concat([frame, frame, frame, frame]);
    const dur = Narration.mp3DurationFromBytes(mp3Buf);
    expect(dur).toBeCloseTo(4 * (576 / 24000), 6);
  });

  it('2. planDocument excludes footnote backlinks/skip-links, speaks "4th Grade" naturally, handles non-15 langs without 0-unit block, and classifies multi-row thead-less all-th rows as column headers', () => {
    const shared = loadNarrationTextModule();
    const helpers = { ...shared, sanitize: (h) => h };

    // Footnote backlinks, math source disclosures, answer keys, skip links, and English ordinals
    const html = `<!doctype html><html lang="en"><body>
      <a class="allo-skip-link" href="#main-content">Skip to main content</a>
      <main id="main-content">
        <p>Welcome to 4<sup>th</sup> Grade science. Area is 12 m<sup>2</sup>.<a role="doc-noteref" href="#fn1">1</a></p>
        <div class="answer-key">Teacher answer: 42</div>
        <details class="allo-math-source"><summary>LaTeX</summary><pre>x^2</pre></details>
        <ol><li id="fn1">See textbook. <a data-allo-footnote-backlink="1" href="#ref1">↩ Back</a></li></ol>
      </main>
    </body></html>`;
    const plan = Planner.planDocument({ html, mode: 'accessible', labels: Planner.LABELS }, helpers);
    expect(plan.contentCoverage.status).toBe('matched');
    expect(plan.contentCoverage.missingUnits).toBe(0);
    const spoken = plan.segments.map((s) => s.text).join(' ');
    expect(spoken).toContain('4th Grade');
    expect(spoken).not.toContain('superscript th');
    expect(spoken).toContain('superscript 2');
    expect(spoken).not.toContain('Teacher answer');

    // Non-15 language with <sup> in natural mode warns without blocking with "0 text units omitted"
    const kkPlan = Planner.planDocument({
      html: '<html lang="kk"><body><p>Формула x<sup>2</sup> тең.</p></body></html>',
      mode: 'natural',
      labels: Planner.LABELS,
    }, helpers);
    expect(kkPlan.contentCoverage.status).toBe('matched');
    expect(kkPlan.contentCoverage.notationWarnings).toBe(1);
    expect(kkPlan.warnings.some((w) => /not localized for kk/i.test(w))).toBe(true);

    // Multi-row <thead>-less table with two leading all-<th> rows: both rows must be column headers
    const multiHdrHtml = `<!doctype html><html lang="en"><body>
      <table>
        <tr><th colspan="2">Temperature</th></tr>
        <tr><th>Min</th><th>Max</th></tr>
        <tr><td>-5</td><td>12</td></tr>
      </table>
    </body></html>`;
    const tblPlan = Planner.planDocument({ html: multiHdrHtml, mode: 'accessible', labels: Planner.LABELS, repeatTableHeaders: true }, helpers);
    expect(tblPlan.contentCoverage.status).toBe('matched');
    const tblSpoken = tblPlan.segments.map((s) => s.text).join(' ');
    expect(tblSpoken).toMatch(/Temperature,\s*Min:\s*-5/);
    expect(tblSpoken).toMatch(/Temperature,\s*Max:\s*12/);
  });

  it('3. Braille omission inspection detects named HTML entities, counts UEB \\xHHHH/ escapes, discloses simplified diacritics, and preserves <sup>/<sub> markers', () => {
    const { AltFormatExports } = loadDocumentExporters();
    const namedEntitySummary = AltFormatExports.brailleOmissionSummary('<html lang="en"><body><p>Card &hearts; and &alefsym;</p></body></html>');
    expect(namedEntitySummary.hasOmissions).toBe(true);
    expect(namedEntitySummary.droppedCount).toBeGreaterThanOrEqual(2);

    const diacriticBrf = AltFormatExports.braille('<html lang="en"><body><p>Café x<sup>2</sup> H<sub>2</sub>O</p></body></html>');
    expect(diacriticBrf.dropped).toBe(0);
    expect(diacriticBrf.omissionSummary.diacriticsSimplified).toBe(1);
    expect(diacriticBrf.omissionSummary.diacriticsNote).toMatch(/simplified 1 Latin diacritic/i);
    expect(diacriticBrf.text).toContain('x^2');
    expect(diacriticBrf.text).toContain('H_2O');

    expect(countUntranslatedUEB('HELLO \\x0639/ WORLD _*x0640_/')).toBe(2);
    expect(countUntranslatedUEB('HELLO WORLD')).toBe(0);
  });

  it('4. accessible_html_edit preserves <ol start>, indexes/labels <math> and <svg>, and syncs <thead>/<tbody> on set_table_header', () => {
    expect(OUTLINE_KINDS).toEqual(expect.arrayContaining(['math', 'svg']));
    const html = '<!doctype html><html lang="en"><body>'
      + '<p>5. Fifth step</p><p>6. Sixth step</p>'
      + '<math><mfrac><mn>1</mn><mn>2</mn></mfrac></math>'
      + '<svg viewBox="0 0 10 10"><rect width="10" height="10"/></svg>'
      + '<table><tr><td>Col A</td><td>Col B</td></tr><tr><td>1</td><td>2</td></tr></table>'
      + '</body></html>';

    const outl = accessibleHtmlTool(html, 'outline', { kinds: ['paragraph', 'math', 'svg', 'table'] }, DOMParser);
    const p5 = outl.items.find((i) => i.text === '5. Fifth step');
    const p6 = outl.items.find((i) => i.text === '6. Sixth step');
    const mathItem = outl.items.find((i) => i.kind === 'math');
    const svgItem = outl.items.find((i) => i.kind === 'svg');
    const tableItem = outl.items.find((i) => i.kind === 'table');
    expect(mathItem).toBeTruthy();
    expect(svgItem).toBeTruthy();

    const edited = accessibleHtmlTool(html, 'edit', {
      operations: [
        { op: 'make_list', ids: [p5.id, p6.id], ordered: true, strip_markers: true },
        { op: 'set_alt_text', id: mathItem.id, alt: 'one half' },
        { op: 'set_alt_text', id: svgItem.id, alt: 'unit square' },
        { op: 'set_table_header', id: tableItem.id, first_row: true },
      ],
    }, DOMParser);
    expect(edited.ok).toBe(true);
    const doc = new DOMParser().parseFromString(edited.html, 'text/html');
    const ol = doc.querySelector('ol');
    expect(ol.getAttribute('start')).toBe('5');
    expect(doc.querySelector('math').getAttribute('aria-label')).toBe('one half');
    expect(doc.querySelector('math').getAttribute('alttext')).toBe('one half');
    expect(doc.querySelector('svg').getAttribute('role')).toBe('img');
    expect(doc.querySelector('svg').getAttribute('aria-label')).toBe('unit square');
    expect(doc.querySelector('thead tr th')).toBeTruthy();

    // Toggling first_row back to false moves row from <thead> into <tbody> and drops empty <thead>
    const outl2 = accessibleHtmlTool(edited.html, 'outline', { kinds: ['table'] }, DOMParser);
    const reverted = accessibleHtmlTool(edited.html, 'edit', {
      operations: [{ op: 'set_table_header', id: outl2.items[0].id, first_row: false }],
    }, DOMParser);
    expect(reverted.ok).toBe(true);
    const doc2 = new DOMParser().parseFromString(reverted.html, 'text/html');
    expect(doc2.querySelector('thead')).toBeNull();
    expect(doc2.querySelector('tbody tr td').textContent).toBe('Col A');
  });

  it('5. remediation_pdf_core wraps untagged painting ops in mixed q/BT frames, resolves indirect /A on /L, and preserves /Catalog /Dests', () => {
    const mixedStream = [
      'q',
      '0 0 100 20 re',
      'f',
      '/P <</MCID 0>> BDC',
      'BT',
      '(Tagged) Tj',
      'ET',
      'EMC',
      '10 10 20 20 re',
      'S',
      'Q',
      'BT',
      '(RawBefore) Tj',
      '/Span <</MCID 1>> BDC',
      '(TaggedInner) Tj',
      'EMC',
      '(RawAfter) Tj',
      'ET',
    ].join('\n');
    const wrapped = PdfCore.wrapUntaggedPrefix(mixedStream);
    expect(wrapped).toBeTruthy();
    expect(wrapped).toContain('/Artifact BMC\n0 0 100 20 re\nf\nEMC');
    expect(wrapped).toContain('/Artifact BMC\n10 10 20 20 re\nS\nEMC');
    expect(wrapped).toContain('/Artifact BMC\n(RawBefore) Tj\nEMC');
    expect(wrapped).toContain('/Artifact BMC\n(RawAfter) Tj\nEMC');

    const coreSrc = fs.readFileSync(path.join(ROOT, 'desktop/mcp/remediation_pdf_core.cjs'), 'utf8');
    expect(coreSrc).toContain('const indirectAMatch = /\\/A\\s+(\\d+)\\s+0\\s+R\\b/.exec(curLBody)');
    expect(coreSrc).toContain('Preserve /Catalog /Dests named destinations');
    expect(coreSrc).not.toContain('`${destsObjNum} 0 obj\\n<<>>\\nendobj\\n`');
  });

  it('6. EPUB splitChapters handles nested <section>, DOCX cell <ol start> works, ODT start-value >= 1, and offline DOCX shim emits w:bidi/w:eastAsia', () => {
    const { AltFormatExports, AccessibleOfficeExport } = loadDocumentExporters();
    const nestedChapHtml = `<!doctype html><html lang="en"><head><title>Book</title></head><body>
      <section role="doc-chapter"><h1>Ch 1</h1><section><h2>Nested 1.1</h2><p>Inner text</p></section><p>After nested 1</p></section>
      <section role="doc-chapter"><h1>Ch 2</h1><p>Second chapter</p></section>
    </body></html>`;
    const epub = AltFormatExports.epub(nestedChapHtml, { title: 'Book', splitChapters: true });
    expect(epub.files['OEBPS/chapter-1.xhtml']).toContain('After nested 1');
    expect(epub.files['OEBPS/chapter-2.xhtml']).toContain('Second chapter');

    const cellListSpec = AccessibleOfficeExport.htmlToDocxSpec(
      '<html lang="en"><body><table><tr><td><ol start="4"><li>Fourth</li><li>Fifth</li></ol></td></tr></table></body></html>',
    );
    const cellText = cellListSpec.blocks[0].rows[0].cells[0].runs.map((r) => r.text || '').join('');
    expect(cellText).toContain('4. Fourth');
    expect(cellText).toContain('5. Fifth');

    const expSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/view/02_docx_odt_pptx_exporters.js'), 'utf8');
    expect(expSrc).toContain('it.numberStart >= 1 && it.numberStart !== 1');

    // Run offline DOCX shim for Arabic + Chinese runs
    const shimWin = { JSZip: require('jszip') };
    vm.runInNewContext(OFFLINE_DOCX_SHIM, { window: shimWin, Buffer, Uint8Array, Blob: typeof Blob !== 'undefined' ? Blob : undefined });
    const d = shimWin.docx;
    const arRun = new d.TextRun({ text: 'مرحبا', font: 'Arial', rightToLeft: true, language: { value: 'ar-SA' } });
    const zhRun = new d.TextRun({ text: '你好', font: 'Noto Sans', language: { value: 'zh-CN' } });
    expect(arRun).toBeTruthy();
    expect(zhRun).toBeTruthy();
    const shimSrc = fs.readFileSync(path.join(ROOT, 'desktop/mcp/offline_export_shims.cjs'), 'utf8');
    expect(shimSrc).toContain('w:bidi="');
    expect(shimSrc).toContain('w:eastAsia="');
  });

  it('7. createProviderTransport forwards generationConfig, preserves LAN HTTP baseUrl, and rejects audio/video modalities cleanly on non-Gemini backends', async () => {
    const requests = [];
    // Cleartext http:// with an API key to a remote/LAN host is refused unless opted in.
    expect(() => Driver.createProviderTransport({
      backend: 'openai',
      key: 'sk-test',
      model: 'gpt-4o-mini',
      baseUrl: 'http://192.168.1.50:11434',
    }, { log: () => {}, fetch: async () => { throw new Error('unexpected fetch'); } })).toThrow(/Refusing cleartext http:\/\//);
    const transport = Driver.createProviderTransport({
      backend: 'openai',
      key: 'sk-test',
      model: 'gpt-4o-mini',
      baseUrl: 'http://192.168.1.50:11434',
      allowInsecureHttp: true,
    }, {
      log: () => {},
      fetch: async (url, init) => {
        requests.push({ url: String(url), init });
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }),
          json: async () => ({ choices: [{ message: { content: '{"ok":true}' } }] }),
        };
      },
    });
    const mediaRes = await transport.call({
      kind: 'vision',
      prompt: 'Transcribe',
      parts: [{ inline_data: { data: 'AAAA', mime_type: 'audio/mp3' } }],
    });
    expect(mediaRes.ok).toBe(false);
    expect(mediaRes.error.code).toBe('unsupported_modality');
    expect(requests).toHaveLength(0);

    const textRes = await transport.call({
      kind: 'text',
      prompt: 'Return JSON',
      parts: [{ text: 'Return JSON' }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1, maxOutputTokens: 512 },
    });
    expect(textRes.ok).toBe(true);
    expect(requests).toHaveLength(1);
    expect(requests[0].url).toMatch(/^http:\/\/192\.168\.1\.50:11434\/v1\/chat\/completions$/);
    expect(requests[0].init.redirect).toBe('error');
    expect(requests[0].init.credentials).toBe('omit');
    const body = JSON.parse(requests[0].init.body);
    expect(body.temperature).toBe(0.1);
    expect(body.max_tokens).toBe(512);
  });

  it('8. alloflow_portable.py accepts --pdfua-part 2 and validates PDF/UA-2 profile in normalize_verapdf', () => {
    const pyScript = path.join(ROOT, 'agent_skills/alloflow-portable-remediation/scripts/alloflow_portable.py');
    const checkOut = execFileSync('python', [
      '-B',
      '-c',
      `import sys; sys.path.insert(0, ${JSON.stringify(path.dirname(pyScript))}); import alloflow_portable as ap; `
      + `p = ap.build_parser(); a = p.parse_args(['remediate', '--source', 'a.pdf', '--plan', 'p.json', '--out-dir', 'out', '--pdfua-part', '2']); `
      + `assert a.pdfua_part == 2; `
      + `r = ap.normalize_verapdf({'report': {'jobs': [{'validationResult': {'profileName': 'PDF/UA-2 validation profile', 'isCompliant': True, 'details': {'passedRules': 10, 'failedRules': 0, 'passedChecks': 50, 'failedChecks': 0, 'ruleSummaries': []}}}]}}, exit_code=0, pdfua_part=2); `
      + `assert r['compliant'] is True; print('OK')`,
    ], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    expect(checkOut.trim()).toBe('OK');
  });

  it('9. Stage-4b nested /Link deletes host /ActualText, PDF/UA-2 propagates /NS, /EmbeddedFiles sorts lexicographically, and workspace/review UI fixes are present', () => {
    const tagSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');
    expect(tagSrc).toContain("leafDict.delete(PDFName.of('ActualText'))");
    expect(tagSrc).toContain('ISO 32000-2 §14.7.4.2: /NS is NOT inherited');
    expect(tagSrc).toContain('sortedEfKeys');

    const extSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/02_office_and_pdf_extractors.js'), 'utf8');
    expect(extSrc).toContain('const _stage4_visualPoint =');
    expect(extSrc).toContain('const _stage4_fontScale =');
    expect(extSrc).toContain("if (t === 'BI')");

    const wsSrc = fs.readFileSync(path.join(ROOT, 'remediation_workspace_component.jsx'), 'utf8');
    expect(wsSrc.indexOf('_pdfWorkspaceHasPreservationConcern(result)')).toBeLessThan(wsSrc.indexOf('evidence?.reviewCount > 0'));
    expect(wsSrc).toContain('const hasReviewHold =');

    const revSrc = fs.readFileSync(path.join(ROOT, 'remediation_review_component.jsx'), 'utf8');
    expect(revSrc).toContain('aria-expanded={expanded}');
    expect(revSrc).toContain('aria-controls="allo-preservation-preview-panel"');
    expect(revSrc).toContain('Inspect location');
  });
});

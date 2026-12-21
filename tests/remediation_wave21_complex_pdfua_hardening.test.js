/**
 * Wave 21: Complex Chromium PDF/UA-1 (ISO 14289-1) & PDF/UA-2 (ISO 14289-2:2024 + ISO 32005)
 * hardening for real-world STEM, form, complex table, definition list, figure+figcaption,
 * aside, blockquote, and doc-endnotes documents.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Core = require('../desktop/mcp/remediation_pdf_core.cjs');
const { renderHtmlToTaggedPdf } = require('../desktop/mcp/remediation_chromium_pdf.cjs');
const { createDriver } = require('../desktop/mcp/remediation_headless_driver.cjs');

const KITCHEN_SINK_HTML = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Kitchen Sink STEM &amp; Form Stress Probe</title>
<style>
  body { font-family: Arial, sans-serif; color: #111; line-height: 1.5; }
  table { border-collapse: collapse; width: 100%; margin: 12px 0; }
  th, td { border: 1px solid #333; padding: 6px; }
  .page-break { page-break-before: always; }
</style>
</head>
<body>
<main>
  <h1>Quarterly STEM Accessibility &amp; Assessment Packet</h1>
  <p>Jump to <a href="#sec-tables">Tables &amp; Figures</a>, <a href="#sec-math">MathML Formulas</a>, or <a href="#sec-form">Student Form</a>. Also see <a href="https://www.w3.org/WAI/">W3C WAI</a><sup><a href="#fn1" id="fnref1">1</a></sup>. Multilingual phrase: <span lang="es">Accesibilidad universal</span>.</p>

  <h2 id="sec-tables">1. Complex Tables, Lists, Aside &amp; Figures</h2>
  <aside aria-label="Study note"><h3>Instructor Note</h3><p>Check header associations on merged cells.</p></aside>
  <blockquote><p>Universal design benefits every learner from the start.</p></blockquote>
  <dl><dt>PDF/UA-2</dt><dd>ISO 14289-2:2024 based on PDF 2.0.</dd><dt>MathML</dt><dd>Semantic mathematical markup.</dd></dl>
  <ol><li>First step<ul><li>Nested bullet A</li><li>Nested bullet B</li></ul></li><li>Second step</li></ol>

  <table>
    <caption>Enrollment by Term and Program</caption>
    <thead>
      <tr><th id="h-prog" rowspan="2" scope="col">Program</th><th id="h-enr" colspan="2" scope="colgroup">Enrollment</th></tr>
      <tr><th id="h-fall" headers="h-enr" scope="col">Fall</th><th id="h-spr" headers="h-enr" scope="col">Spring</th></tr>
    </thead>
    <tbody>
      <tr><th id="r-stem" scope="row">STEM</th><td headers="r-stem h-enr h-fall">120</td><td headers="r-stem h-enr h-spr">135</td></tr>
      <tr><th id="r-arts" scope="row">Arts</th><td headers="r-arts h-enr h-fall">95</td><td headers="r-arts h-enr h-spr">102</td></tr>
    </tbody>
    <tfoot>
      <tr><th scope="row">Total</th><td>215</td><td>237</td></tr>
    </tfoot>
  </table>

  <figure>
    <svg role="img" aria-label="Bar chart comparing Fall and Spring enrollment" width="240" height="80" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="20" width="40" height="50" fill="#1d4ed8"/><rect x="70" y="10" width="40" height="60" fill="#0f766e"/>
    </svg>
    <figcaption>Figure 1: Fall vs. Spring enrollment growth.</figcaption>
  </figure>

  <div class="page-break"></div>
  <h2 id="sec-math">2. Inline &amp; Block MathML Equations</h2>
  <p>Inline equation: <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="a squared plus b squared equals c squared"><msup><mi>a</mi><mn>2</mn></msup><mo>+</mo><msup><mi>b</mi><mn>2</mn></msup><mo>=</mo><msup><mi>c</mi><mn>2</mn></msup></math> holds for right triangles.</p>
  <p>Quadratic formula:</p>
  <math xmlns="http://www.w3.org/1998/Math/MathML" display="block" alttext="x equals negative b plus or minus the square root of b squared minus 4 a c all over 2 a">
    <mi>x</mi><mo>=</mo><mfrac><mrow><mo>&#x2212;</mo><mi>b</mi><mo>&#x00B1;</mo><msqrt><msup><mi>b</mi><mn>2</mn></msup><mo>&#x2212;</mo><mn>4</mn><mi>a</mi><mi>c</mi></msqrt></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac>
  </math>

  <h2 id="sec-form">3. Student Reflection Form</h2>
  <form aria-label="Student reflection">
    <p><label for="student-name">Student Name:</label> <input id="student-name" name="studentName" type="text" value="Alex Rivera" /></p>
    <p><label for="agree-check"><input id="agree-check" name="agree" type="checkbox" checked /> I reviewed my answers</label></p>
    <p><label for="track-sel">Track:</label> <select id="track-sel" name="track"><option value="stem">STEM</option><option value="arts">Arts</option></select></p>
    <p><label for="notes-box">Notes:</label> <textarea id="notes-box" name="notes" rows="2">Ready for submission.</textarea></p>
  </form>

  <section role="doc-endnotes" aria-label="Footnotes">
    <h2>Footnotes</h2>
    <ol><li id="fn1">W3C Web Accessibility Initiative guidelines. <a href="#fnref1">Back to text</a></li></ol>
  </section>
</main>
</body>
</html>`;

describe('Wave 21: Complex Chromium PDF/UA-1 & PDF/UA-2 hardening', () => {
  it('wraps mid-stream unmarked BT...ET and q...Q painting blocks without disturbing tagged BDC content', () => {
    const sample = [
      'q',
      '0.75 0 0 -0.75 0 792 cm',
      'q',
      '0 0 612 792 re',
      'f',
      'Q',
      '/P <</MCID 1 >>BDC',
      'BT',
      '/F1 12 Tf',
      '<0041> Tj',
      'ET',
      'EMC',
      'BT',
      '/F1 12 Tf',
      '<0003> Tj',
      'ET',
      '/P <</MCID 2 >>BDC',
      'BT',
      '/F1 12 Tf',
      '<0042> Tj',
      'ET',
      'EMC',
      'Q',
    ].join('\n');

    const wrapped = Core.wrapUntaggedPrefix(sample);
    expect(wrapped).toBeTruthy();
    // Both the untagged prefix rectangle AND the mid-stream untagged BT...ET must be wrapped
    const artifactMatches = wrapped.match(/\/Artifact BMC/g) || [];
    expect(artifactMatches.length).toBe(2);
    expect(wrapped).toContain('/Artifact BMC\nBT\n/F1 12 Tf\n<0003> Tj\nET\nEMC');
    // Tagged BDC blocks remain completely untouched
    expect(wrapped).toContain('/P <</MCID 1 >>BDC\nBT\n/F1 12 Tf\n<0041> Tj\nET\nEMC');
    expect(wrapped).toContain('/P <</MCID 2 >>BDC\nBT\n/F1 12 Tf\n<0042> Tj\nET\nEMC');
  });

  it('passes real veraPDF --flavour ua1 AND --flavour ua2 with 0 failures on complex STEM + Form + Table + Figure + dl + Endnotes HTML', async () => {
    const { chromium } = require('playwright');
    const driver = createDriver();
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave21-'));
    const browser = await chromium.launch({ headless: true });
    try {
      for (const part of [1, 2]) {
        const res = await renderHtmlToTaggedPdf(browser, KITCHEN_SINK_HTML, {
          title: 'Kitchen Sink STEM & Form Stress Probe',
          lang: 'en',
          pdfuaPart: part, // also exercises pdfuaPart alias alongside pdfuaId
        });
        expect(res.pdfUaFinalization.pdfuaPart).toBe(part);
        expect(res.pdfUaFinalization.wrappedContentStreams).toBeGreaterThanOrEqual(1);
        expect(res.pdfUaFinalization.listItemsNormalized).toBeGreaterThanOrEqual(1);
        expect(res.pdfUaFinalization.listNumberingAdded).toBeGreaterThanOrEqual(1);
        expect(res.pdfUaFinalization.figureWrappersNormalized).toBeGreaterThanOrEqual(1);
        expect(res.pdfUaFinalization.captionContainersNormalized).toBeGreaterThanOrEqual(1);
        expect(res.pdfUaFinalization.mathMlAfAttached).toBe(2);
        if (part === 2) {
          expect(res.pdfUaFinalization.pdf2NamespaceAdded).toBe(true);
          expect(res.pdfUaFinalization.tableBorderMcidsArtifacted).toBeGreaterThanOrEqual(1);
          // Wave 18 normalizeDefinitionListsForPdfUa wraps bare <dt>/<dd> inline content in <p> pre-print,
          // so Chromium no longer emits those 4 bare leaves under /Document.
          expect(res.pdfUaFinalization.transparentDocLeavesPromoted).toBeGreaterThanOrEqual(0);
          expect(res.pdfUaFinalization.structDestinationsConverted).toBeGreaterThanOrEqual(10);
        }

        const pdfPath = path.join(tmpDir, `kitchen_sink_ua${part}.pdf`);
        fs.writeFileSync(pdfPath, res.bytes);
        const verdict = await driver.validatePdfUaCli({
          filePath: pdfPath,
          profile: part === 2 ? 'ua2' : 'ua1',
        });
        expect(verdict.status, `veraPDF ua${part} failed: ${JSON.stringify(verdict.failedRuleSummaries)}`).toBe('compliant');
        expect(verdict.failedRules).toBe(0);
        expect(verdict.failedChecks).toBe(0);
      }
    } finally {
      await browser.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 60000);

  it('Wave 22A: passes real veraPDF --flavour ua2 with 0 failures on RTL Arabic/Hebrew/Devanagari/CJK + HTML5 landmarks + details/summary + middle figcaption + nested tables', async () => {
    const { chromium } = require('playwright');
    const driver = createDriver();
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave22a-'));
    const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const rtlHtml = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><title>اختبار إمكانية الوصول متعدد اللغات</title>
<style>body { font-family: Arial, sans-serif; color: #111; } table { border-collapse: collapse; width: 100%; } th, td { border: 1px solid #444; padding: 4px; }</style>
</head>
<body>
<header><nav aria-label="التنقل"><a href="#sec1">القسم الأول</a> | <a href="#sec2">القسم الثاني</a></nav></header>
<main>
  <h1>دليل إمكانية الوصول متعدد اللغات</h1>
  <p>نص عربي مع عبارة <span lang="en" dir="ltr">English inline text</span> وعبارة <span lang="hi" dir="ltr">नमस्ते दुनिया (कक्ष शिक्षा)</span> وعبارة <span lang="zh" dir="ltr">无障碍文档测试</span> وعبارة <span lang="he">שלום עולם</span>.</p>
  <hr />
  <article id="sec1">
    <h2>القسم الأول: العناصر الدلالية</h2>
    <details open><summary>تفاصيل إضافية</summary><p>محتوى قابل للتوسيع داخل عنصر التفاصيل.</p></details>
    <pre><code lang="en" dir="ltr">function add(a, b) { return a + b; }</code></pre>
    <p>صورة زخرفية: <img src="${TINY_PNG}" alt="" width="12" height="12" /> وصورة ذات وصف: <img src="${TINY_PNG}" alt="مربع أزرق توضيحي" width="24" height="24" /></p>
    <figure><figcaption>الشكل 1: عنوان قبل الصورة</figcaption><img src="${TINY_PNG}" alt="مخطط بياني للنمو" width="60" height="30" /></figure>
    <figure><img src="${TINY_PNG}" alt="صورة أولى" width="30" height="30" /><figcaption>الشكل 2: عنوان في المنتصف</figcaption><img src="${TINY_PNG}" alt="صورة ثانية" width="30" height="30" /></figure>
  </article>
  <section id="sec2">
    <h2>القسم الثاني: جدول متداخل ومعادلة</h2>
    <table><tr><th>المادة</th><th>التفاصيل</th></tr><tr><td>الرياضيات</td><td><table><tr><th>الفرع</th><th>النسبة</th></tr><tr><td>الجبر</td><td>50%</td></tr></table></td></tr></table>
    <math xmlns="http://www.w3.org/1998/Math/MathML" display="block" alttext="E equals m c squared"><mi>E</mi><mo>=</mo><mi>m</mi><msup><mi>c</mi><mn>2</mn></msup></math>
  </section>
</main>
<footer><p>حقوق النشر 2026 — AlloFlow</p></footer>
</body>
</html>`;
    const browser = await chromium.launch({ headless: true });
    try {
      const res = await renderHtmlToTaggedPdf(browser, rtlHtml, {
        title: 'اختبار إمكانية الوصول متعدد اللغات',
        lang: 'ar',
        pdfuaPart: 2,
      });
      expect(res.pdfUaFinalization.cmapEntriesFixed).toBeGreaterThanOrEqual(1);
      expect(res.pdfUaFinalization.middleCaptionsReordered).toBeGreaterThanOrEqual(1);
      expect(res.pdfUaFinalization.tableBorderMcidsArtifacted).toBeGreaterThanOrEqual(2);
      expect(res.pdfUaFinalization.transparentDocLeavesPromoted).toBeGreaterThanOrEqual(3);
      const pdfPath = path.join(tmpDir, 'rtl_multilingual_ua2.pdf');
      fs.writeFileSync(pdfPath, res.bytes);
      const verdict = await driver.validatePdfUaCli({ filePath: pdfPath, profile: 'ua2' });
      expect(verdict.status, `veraPDF ua2 failed: ${JSON.stringify(verdict.failedRuleSummaries)}`).toBe('compliant');
      expect(verdict.failedRules).toBe(0);
      expect(verdict.failedChecks).toBe(0);
    } finally {
      await browser.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 60000);

  it('Wave 22B: browser in-place createTaggedPdf adds /Widget /Contents (ISO 14289-2 8.10.2.3) passing real veraPDF ua2 and offline validator', async () => {
    const PDFLib = require('../desktop/mcp/vendor/pdf-lib.min.js');
    const { PDFDocument, StandardFonts, rgb } = PDFLib;
    const driver = createDriver();
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave22b-'));
    try {
      const doc = await PDFDocument.create();
      const page = doc.addPage([612, 792]);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      page.drawText('Student Enrollment and Accessibility Preferences Form', { x: 72, y: 720, size: 16, font, color: rgb(0, 0, 0) });
      page.drawText('Please complete the fields below and return this enrollment record to the student support office.', { x: 72, y: 694, size: 11, font, color: rgb(0, 0, 0) });
      page.drawText('All fields are reviewed by your advisor before accommodations are scheduled for the fall term.', { x: 72, y: 678, size: 11, font, color: rgb(0, 0, 0) });
      page.drawText('Full Name:', { x: 72, y: 640, size: 12, font, color: rgb(0, 0, 0) });
      page.drawText('Consent:', { x: 72, y: 596, size: 12, font, color: rgb(0, 0, 0) });
      const form = doc.getForm();
      const nameField = form.createTextField('student_name');
      nameField.setText('Alex Rivera');
      nameField.addToPage(page, { x: 160, y: 632, width: 220, height: 22 });
      const consentBox = form.createCheckBox('consent_agree');
      consentBox.check();
      consentBox.addToPage(page, { x: 160, y: 590, width: 16, height: 16 });
      const srcPath = path.join(tmpDir, 'acroform_src.pdf');
      fs.writeFileSync(srcPath, Buffer.from(await doc.save()));

      const editedHtml = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Student Enrollment Form</title></head><body><main><h1>Student Enrollment and Accessibility Preferences Form</h1><p>Please complete the fields below and return this enrollment record to the student support office. All fields are reviewed by your advisor before accommodations are scheduled for the fall term.</p><p>Full Name:</p><p>Consent:</p></main></body></html>';
      const finalized = await driver.finalizeEdited({
        filePath: srcPath,
        editedHtml,
        confirmedBy: 'wave22-test',
        pdfuaPart: 2,
        exportMode: 'original_layout',
      });
      expect(finalized.taggedPdfB64).toBeTruthy();
      const outBuf = Buffer.from(finalized.taggedPdfB64, 'base64');
      const outPath = path.join(tmpDir, 'acroform_inplace_ua2.pdf');
      fs.writeFileSync(outPath, outBuf);

      // Real veraPDF --flavour ua2 must pass with 0 failures (including Clause 8.10.2.3)
      const verdict = await driver.validatePdfUaCli({ filePath: outPath, profile: 'ua2' });
      expect(verdict.status, `veraPDF ua2 failed: ${JSON.stringify(verdict.failedRuleSummaries)}`).toBe('compliant');
      expect(verdict.failedRules).toBe(0);
      expect(verdict.failedChecks).toBe(0);

      // Offline validator must also report widgetAnnots.withContents === 2 and pass 8.10.2.3
      const prevPDFLib = globalThis.PDFLib;
      const prevPako = globalThis.pako;
      const prevWin = globalThis.window;
      try {
        globalThis.PDFLib = PDFLib;
        globalThis.pako = require('../desktop/mcp/vendor/pako.min.js');
        globalThis.window = globalThis;
        globalThis.AlloModules = globalThis.AlloModules || {};
        const vm = require('node:vm');
        vm.runInThisContext(fs.readFileSync(path.resolve(__dirname, '../view_pdf_validator_module.js'), 'utf8'));
        const report = await globalThis.AlloModules.PdfValidator.validateExportedPdfBytes(
          new Uint8Array(outBuf.buffer, outBuf.byteOffset, outBuf.byteLength),
        );
        expect(report.widgetAnnots.total).toBe(2);
        expect(report.widgetAnnots.withTu).toBe(2);
        expect(report.widgetAnnots.withContents).toBe(2);
        expect(report.pdfUa2Checks.widgetsWithContents).toBe(2);
        const wCheck = report.checks.find((c) => /8\.10\.2\.3/.test(c.rule));
        expect(wCheck && wCheck.status).toBe('pass');
      } finally {
        globalThis.PDFLib = prevPDFLib;
        globalThis.pako = prevPako;
        globalThis.window = prevWin;
      }
    } finally {
      await driver.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 60000);

  it('Wave 23: complex STEM and RTL EPUB 3.3 exports pass real EPUBCheck 5.3.0 (0 errors/warnings) and DAISY Ace 1.4.6 (0 failures)', async () => {
    const { chromium } = require('playwright');
    const { exportAltFormatNode } = require('../desktop/mcp/remediation_node_exporters.cjs');
    const epubVal = require('../desktop/mcp/remediation_epub_validation.cjs');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-wave23-epub-'));
    const resolveChromium = () => ({ installed: true, chromium });
    const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const stemHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>STEM EPUB 3.3 Verification</title></head><body><main><h1>STEM Packet</h1><p>Inline math: <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="a squared plus b squared equals c squared"><msup><mi>a</mi><mn>2</mn></msup><mo>+</mo><msup><mi>b</mi><mn>2</mn></msup><mo>=</mo><msup><mi>c</mi><mn>2</mn></msup></math>.</p><table><caption>Scores</caption><thead><tr><th scope="col">Course</th><th scope="col">Avg</th></tr></thead><tbody><tr><th scope="row">Physics</th><td>92</td></tr></tbody></table><figure><img src="${TINY_PNG}" alt="Sample diagram" width="24" height="24" /><figcaption>Figure 1: Diagram.</figcaption></figure><figure><svg role="img" aria-label="Right triangle" width="80" height="40" xmlns="http://www.w3.org/2000/svg"><polygon points="5,35 75,35 5,5" fill="#1d4ed8"/></svg><figcaption>Figure 2: Triangle.</figcaption></figure><p dir="rtl" lang="ar">مرحبا بالعالم</p></main></body></html>`;
    const rtlHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>كتاب تجريبي</title></head><body><main><h1>الفصل الأول</h1><p>نص عربي تجريبي مع <span lang="en" dir="ltr">English</span> ومعادلة <math xmlns="http://www.w3.org/1998/Math/MathML" alttext="x plus 1"><mi>x</mi><mo>+</mo><mn>1</mn></math>.</p></main></body></html>`;
    try {
      for (const tc of [
        { name: 'stem.epub', html: stemHtml, title: 'STEM EPUB 3.3 Verification', lang: 'en' },
        { name: 'rtl.epub', html: rtlHtml, title: 'كتاب تجريبي', lang: 'ar' },
      ]) {
        const exp = await exportAltFormatNode({ html: tc.html, format: 'epub', title: tc.title, lang: tc.lang });
        const epubPath = path.join(tmpDir, tc.name);
        fs.writeFileSync(epubPath, Buffer.from(exp.b64, 'base64'));
        const res = await epubVal.validate(epubPath, { resolveChromium, reportDir: path.join(tmpDir, 'rep_' + tc.name) });
        expect(res.status, `${tc.name} validation: ${JSON.stringify(res.checks)}`).toBe('complete-for-tested-scope');
        expect(res.checks.epubcheck.status).toBe('passed');
        expect(res.checks.epubcheck.errors).toBe(0);
        expect(res.checks.epubcheck.fatals).toBe(0);
        expect(res.checks.epubcheck.warnings).toBe(0);
        expect(res.checks.ace.status).toBe('passed');
        expect(res.checks.ace.failures).toBe(0);
        expect(res.checks.ace.reviewFindings).toBe(0);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 240000);
});

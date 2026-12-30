// Round 14 Arabic RTL verification, NFKC presentation-form repair, reversed-Arabic
// token coverage matching, and default <figure>/<figcaption> alignment polish.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const NarrationPlanner = require('../desktop/mcp/remediation_narration_plan.cjs');
const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');

let factory;
let pipeline;

beforeAll(() => {
  loadAlloModule('doc_pipeline_module.js');
  factory = window.AlloModules.createDocPipeline;
  const stub = async () => '{}';
  pipeline = factory({
    callGemini: stub,
    callGeminiVision: stub,
    callImagen: async () => null,
    addToast: () => {},
    t: (k) => k,
    isRtlLang: (l) => /^(?:ar|he|iw|fa|ur|ps|yi|dv|syr|ckb)(?:-|$)/i.test(String(l || '').trim()),
    updateExportPreview: () => {},
    getDefaultTitle: () => 'Document',
    state: {},
  });
});

// Realistic PPS CEP French/English household form prose (~520 Latin letters) with a short Arabic footer (~38 Arabic letters).
const FRENCH_CEP_BODY =
  'Formulaire sur le revenu des menages pour la disposition d eligibilite communautaire (CEP). ' +
  'Veuillez remplir un formulaire par foyer pour aider les ecoles publiques de Portland a maintenir le financement ' +
  'des programmes scolaires, des repas gratuits pour tous les eleves et des services de soutien familial. ' +
  'Indiquez le nom de chaque eleve, son ecole, sa classe et le revenu total du foyer avant impots. ' +
  'Les renseignements fournis sur ce formulaire demeurent strictement confidentiels et servent uniquement a ' +
  'determiner l admissibilite de notre district aux fonds federaux et de l Etat du Maine.';
const SHORT_ARABIC_FOOTER = 'للحصول على المساعدة باللغة العربية اتصل بمدارس بورتلاند.';
const FULL_ARABIC_DOC =
  'عائلات بورتلاند الأعزاء، نكتب إليكم بخصوص برامج رعاية الأطفال والتسجيل المدرسي للعام الدراسي الجديد. ' +
  'يرجى مراجعة المعلومات التالية بعناية وتعبئة النموذج المرفق قبل الموعد النهائي المحدد من قبل المدرسة. ' +
  'تتوفر خدمات الترجمة المجانية لجميع العائلات في مدارس بورتلاند العامة عند الطلب.';
const FULL_HEBREW_DOC = 'כל בני האדם נולדו בני חורין ושווים בערכם ובזכויותיהם. כולם חוננו בתבונה ובמצפון.';

describe('1. _alloAuditRtlHtml deterministic HTML inspection helper', () => {
  it('is exported on window.AlloModules.createDocPipeline next to detectRtlText', () => {
    expect(typeof factory.detectRtlText).toBe('function');
    expect(typeof factory.auditRtlHtml).toBe('function');
    expect(typeof factory.rtlReviewNotice).toBe('function');
    expect(typeof factory.rtlReviewNoticeHtml).toBe('function');
    expect(typeof factory.normalizeArabicRtlHtml).toBe('function');
  });

  it('classifies a brief Arabic footer inside a French/English CEP form as an embedded snippet', () => {
    const html =
      '<!DOCTYPE html><html lang="fr"><head><title>Formulaire CEP العربية</title>' +
      '<style>body { font-family: sans-serif; } /* العربية */</style>' +
      '<script>var x = "العربية العربية العربية";</script></head>' +
      '<body><main><p>' + FRENCH_CEP_BODY + '</p>' +
      '<p lang="ar" dir="rtl" style="unicode-bidi:isolate">' + SHORT_ARABIC_FOOTER + '</p>' +
      '</main></body></html>';
    const audit = factory.auditRtlHtml(html, { status: 'pass', pagesInspected: 2 });
    expect(audit.detected).toBe(true);
    expect(audit.scripts).toEqual(['Arabic']);
    expect(audit.rtlLetters).toBeGreaterThan(20);
    expect(audit.rtlLetters).toBeLessThan(150);
    expect(audit.totalLetters).toBeGreaterThan(400);
    expect(audit.rtlRatio).toBeLessThan(0.15);
    expect(audit.presentationFormCount).toBe(0);
    expect(audit.hasRtlDir).toBe(true);
    expect(audit.hasRtlLang).toBe(true);
    expect(audit.hasUnicodeBidi).toBe(true);
    expect(audit.hasEmbeddedRtlWrapper).toBe(true);
    expect(audit.isEmbeddedSnippet).toBe(true);
    expect(audit.visualQaChecked).toBe(true);
    expect(audit.visualQaPagesInspected).toBe(2);
  });

  it('also classifies a 3-line multilingual Arabic/Dari/Pashto phone footer (~297 letters, <5%) in a 9,000-letter CEP form as an embedded snippet', () => {
    const longForm = Array(18).fill(FRENCH_CEP_BODY).join(' ');
    const threeLineFooter =
      '<p lang="ar" dir="rtl">أذا كنت بحاجة الى المساعدة في ترجمة هذه المعلومات الى لغة أخرى يرجى الاتصال بدائرة برامج اللغات والثقافات المتعددة في التربية على الرقم</p>' +
      '<p lang="fa" dir="rtl">اگر شما آرزو دارید ترجمه این معلومات را به زبان های دیگر بدانید لطفاً به دفتر کلتور و ترجمه به این شماره به تماس شوید</p>' +
      '<p lang="ps" dir="rtl">که تاسو د دې معلوماتو په ژباړه کې ژبې ته مرستې ته اړتیا لرئ مهرباني وکړئ د څو ژبوالي او ګڼ کلتور مرکز ته زنګ ووهئ</p>';
    const html = '<html lang="en"><body><main><p>' + longForm + '</p>' + threeLineFooter + '</main></body></html>';
    const audit = factory.auditRtlHtml(html, { status: 'pass', pagesInspected: 4 });
    expect(audit.rtlLetters).toBeGreaterThan(200);
    expect(audit.rtlLetters).toBeLessThan(400);
    expect(audit.rtlRatio).toBeLessThan(0.05);
    expect(audit.isEmbeddedSnippet).toBe(true);
  });

  it('detects leftover Arabic Presentation Forms-A/B and missing RTL markup accurately', () => {
    // Presentation forms for "العربية" (\uFE8D\uFEDF\uFECC\uFEAE\uFE91\uFEF4\uFE94) + lam-alef (\uFEFB)
    const legacy = '\uFE8D\uFEDF\uFECC\uFEAE\uFE91\uFEF4\uFE94 \uFEFB';
    const html = '<html lang="en"><body><p>' + FRENCH_CEP_BODY + '</p><p>' + legacy + '</p></body></html>';
    const audit = factory.auditRtlHtml(html, { status: 'fail', pagesInspected: 1 });
    expect(audit.presentationFormCount).toBe(8);
    expect(audit.hasRtlDir).toBe(false);
    expect(audit.hasRtlLang).toBe(false);
    expect(audit.isEmbeddedSnippet).toBe(true);
    expect(audit.visualQaChecked).toBe(false);
  });

  it('classifies a full Arabic document as NOT an embedded snippet and handles pass-with-notes Visual QA', () => {
    const html = '<html lang="ar-SA" dir="rtl"><body><main><p>' + FULL_ARABIC_DOC + '</p></main></body></html>';
    const audit = factory.auditRtlHtml(html, { status: 'pass-with-notes', pagesInspected: 3 });
    expect(audit.isEmbeddedSnippet).toBe(false);
    expect(audit.hasRtlDir).toBe(true);
    expect(audit.hasRtlLang).toBe(true);
    expect(audit.presentationFormCount).toBe(0);
    expect(audit.visualQaChecked).toBe(true);
    expect(audit.visualQaPagesInspected).toBe(3);
  });
});

describe('2. _alloRtlReviewNotice / _alloRtlReviewNoticeHtml & report call sites', () => {
  it('preserves exact backwards-compatible legacy notice when called without opts.html', () => {
    const ar = factory.rtlReviewNotice(FULL_ARABIC_DOC);
    expect(ar.title).toBe('Right-to-left text: a person needs to check reading order and letter shaping.');
    expect(ar.body).toContain('AlloFlow cannot yet check reading order or letter shaping');
    expect(ar.body).toContain('lam-alef');
    expect(ar.body).toContain('ask someone who reads Arabic to compare the output with the original, line by line.');
  });

  it('renders a calm blue/slate info notice for a clean embedded Arabic snippet in both reports', () => {
    const htmlDoc =
      '<!DOCTYPE html><html lang="fr"><body><main><p>' + FRENCH_CEP_BODY + '</p>' +
      '<p lang="ar" dir="rtl">' + SHORT_ARABIC_FOOTER + '</p></main></body></html>';
    const vqa = { status: 'pass', pagesInspected: 2 };

    const notice = factory.rtlReviewNotice(FRENCH_CEP_BODY + '\n' + SHORT_ARABIC_FOOTER, { html: htmlDoc, aiVisualQa: vqa });
    expect(notice.isEmbeddedSnippet).toBe(true);
    expect(notice.severity).toBe('info');
    expect(notice.title).toMatch(/^Embedded Arabic snippet detected \(\d+ letters in a primarily left-to-right document\)$/);
    expect(notice.body).toContain('Automated RTL checks:');
    expect(notice.body).toContain('0 presentation-form glyphs');
    expect(notice.body).toContain('dir="rtl" & lang="ar"');
    expect(notice.body).toContain('rendered-PDF Visual QA inspected 2 pages');
    expect(notice.body).toContain('10-second check');

    const boxHtml = factory.rtlReviewNoticeHtml(FRENCH_CEP_BODY + '\n' + SHORT_ARABIC_FOOTER, { html: htmlDoc, aiVisualQa: vqa });
    expect(boxHtml).toContain('data-allo-rtl-review="1"');
    expect(boxHtml).toContain('role="note"');
    expect(boxHtml).toContain('background:#eff6ff');
    expect(boxHtml).not.toContain('background:#fffbeb');

    // Report call site 1: generateAccessibilityReportHtml
    const reportB = pipeline.generateAccessibilityReportHtml(
      { sourceText: FRENCH_CEP_BODY + '\n' + SHORT_ARABIC_FOOTER, accessibleHtml: htmlDoc, aiVisualQa: vqa },
      {},
      null,
      { fileName: 'cep-fr.pdf' }
    );
    expect(reportB).toContain('data-allo-rtl-review="1"');
    expect(reportB).toContain('Embedded Arabic snippet detected');
    expect(reportB).toContain('background:#eff6ff');
    expect(reportB).toContain('rendered-PDF Visual QA inspected 2 pages');

    // Report call site 2: generateAuditReportHtml (before/after)
    const reportA = pipeline.generateAuditReportHtml(
      {
        before: { score: 40, audit: { score: 40 } },
        after: { score: 94, aiAudit: { score: 94 }, axeCoreAudit: { score: 100 }, accessibleHtml: htmlDoc, aiVisualQa: vqa },
        sourceText: FRENCH_CEP_BODY + '\n' + SHORT_ARABIC_FOOTER,
        beforeScore: 40,
        afterScore: 94,
      },
      'cep-fr.pdf',
      true
    );
    expect(reportA).toContain('data-allo-rtl-review="1"');
    expect(reportA).toContain('Embedded Arabic snippet detected');
    expect(reportA).toContain('background:#eff6ff');
  });

  it('uses amber warning styling for an embedded snippet when dir="rtl" is missing or presentation forms remain', () => {
    const legacy = '\uFE8D\uFEDF\uFECC\uFEAE\uFE91\uFEF4\uFE94';
    const htmlDoc = '<html lang="en"><body><p>' + FRENCH_CEP_BODY + '</p><p>' + legacy + '</p></body></html>';
    const boxHtml = factory.rtlReviewNoticeHtml(FRENCH_CEP_BODY + '\n' + legacy, { html: htmlDoc });
    expect(boxHtml).toContain('data-allo-rtl-review="1"');
    expect(boxHtml).toContain('Embedded Arabic snippet detected');
    expect(boxHtml).toContain('background:#fffbeb');
    expect(boxHtml).toContain('7 legacy Arabic presentation-form glyphs');
  });

  it('upgrades full RTL document notices with concrete Automated RTL checks while keeping the expected title and Hebrew non-lam-alef boundary', () => {
    const arHtml = '<html lang="ar" dir="rtl"><body><main><p>' + FULL_ARABIC_DOC + '</p></main></body></html>';
    const vqa = { status: 'pass', pagesInspected: 4 };
    const arNotice = factory.rtlReviewNotice(FULL_ARABIC_DOC, { html: arHtml, aiVisualQa: vqa });
    expect(arNotice.isEmbeddedSnippet).toBe(false);
    expect(arNotice.title).toBe('Right-to-left text: a person needs to check reading order and letter shaping.');
    expect(arNotice.body).toContain('This document contains Arabic text.');
    expect(arNotice.body).toContain('Automated RTL checks:');
    expect(arNotice.body).toContain('0 presentation-form glyphs');
    expect(arNotice.body).toContain('dir="rtl" & lang="ar"');
    expect(arNotice.body).toContain('rendered-PDF Visual QA inspected 4 pages');
    expect(arNotice.body).toContain('lam-alef');
    expect(arNotice.body).not.toContain('AlloFlow cannot yet check reading order or letter shaping');

    const heHtml = '<html lang="he" dir="rtl"><body><main><p>' + FULL_HEBREW_DOC + '</p></main></body></html>';
    const heNotice = factory.rtlReviewNotice(FULL_HEBREW_DOC, { html: heHtml });
    expect(heNotice.title).toBe('Right-to-left text: a person needs to check reading order and letter shaping.');
    expect(heNotice.body).toContain('This document contains Hebrew text.');
    expect(heNotice.body).toContain('Automated RTL checks:');
    expect(heNotice.body).not.toContain('lam-alef');
  });
});

describe('3. Deterministic Arabic Presentation-Form NFKC repair + RTL attribute tagging', () => {
  it('normalizes Presentation Forms-A/B in visible text while leaving tags, attributes, style, script, and non-Arabic symbols untouched', () => {
    // "العربية" + "لا" in Arabic Presentation Forms-B
    const presAr = '\uFE8D\uFEDF\uFECC\uFEAE\uFE91\uFEF4\uFE94 \uFEFB';
    const input =
      '<html lang="en"><head><style>/* ' + presAr + ' */</style><script>var s="' + presAr + '";</script></head>' +
      '<body><p data-raw="' + presAr + '">Area 12 m² ™</p>' +
      '<p>' + presAr + '</p>' +
      '<code>' + presAr + '</code></body></html>';
    const res = factory.normalizeArabicRtlHtml(input);
    expect(res.nfkcFixed).toBeGreaterThanOrEqual(2);
    expect(res.rtlTagged).toBe(1);
    expect(res.html).toContain('<p lang="ar" dir="rtl">العربية لا</p>');
    // Attributes, style, script, code, and unrelated symbols (m², ™) stay untouched
    expect(res.html).toContain('data-raw="' + presAr + '"');
    expect(res.html).toContain('/* ' + presAr + ' */');
    expect(res.html).toContain('var s="' + presAr + '";');
    expect(res.html).toContain('<code>' + presAr + '</code>');
    expect(res.html).toContain('Area 12 m² ™');
  });

  it('tags <p>, <div>, <span>, <li>, <td>, <th> with lang="ar" dir="rtl" and adds unicode-bidi:isolate on inline <span> inside LTR docs', () => {
    const input =
      '<html lang="en"><body>' +
      '<div class="wrapper">' +
      '  <p>English introduction paragraph stays LTR.</p>' +
      '  <p>مرحبا بكم في مدارس بورتلاند</p>' +
      '  <div class="ar-box">الترجمة العربية متوفرة</div>' +
      '  <p>For help: <span class="ar-inline" style="color:#0f172a">اللغة العربية</span> and <span>مساعدة فورية</span></p>' +
      '  <ul><li>التعليمات الهامة</li></ul>' +
      '  <table><tr><th>العنوان</th><td>بورتلاند مين</td></tr></table>' +
      '</div></body></html>';
    const res = factory.normalizeArabicRtlHtml(input);
    // Outer wrapper <div> must NOT be flipped to RTL because Arabic lives inside child elements!
    expect(res.html).toContain('<div class="wrapper">');
    expect(res.html).toContain('<p>English introduction paragraph stays LTR.</p>');
    expect(res.html).toContain('<p lang="ar" dir="rtl">مرحبا بكم في مدارس بورتلاند</p>');
    expect(res.html).toContain('<div class="ar-box" lang="ar" dir="rtl">الترجمة العربية متوفرة</div>');
    expect(res.html).toContain('<span class="ar-inline" style="color:#0f172a;unicode-bidi:isolate" lang="ar" dir="rtl">اللغة العربية</span>');
    expect(res.html).toContain('<span lang="ar" dir="rtl" style="unicode-bidi:isolate">مساعدة فورية</span>');
    expect(res.html).toContain('<li lang="ar" dir="rtl">التعليمات الهامة</li>');
    expect(res.html).toContain('<th lang="ar" dir="rtl">العنوان</th>');
    expect(res.html).toContain('<td lang="ar" dir="rtl">بورتلاند مين</td>');

    // Idempotent on a second pass
    const pass2 = factory.normalizeArabicRtlHtml(res.html);
    expect(pass2.html).toBe(res.html);
    expect(pass2.fixCount).toBe(0);
  });

  it('skips elements already under an ancestor dir="rtl" and respects Persian lang="fa"', () => {
    const rtlDoc = '<html lang="ar" dir="rtl"><body><p>مرحبا بكم في المدرسة</p><span>العربية</span></body></html>';
    const r1 = factory.normalizeArabicRtlHtml(rtlDoc);
    expect(r1.rtlTagged).toBe(0);
    expect(r1.html).toBe(rtlDoc);

    const faFrag = '<div lang="fa"><p>پدر و مادر عزیز</p></div>';
    const r2 = factory.normalizeArabicRtlHtml(faFrag);
    expect(r2.html).toContain('<p dir="rtl">پدر و مادر عزیز</p>');
    expect(r2.html).not.toContain('lang="ar"');
  });

  it('is wired into runDeterministicWcagFixes in doc_pipeline_source.jsx', () => {
    const src = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
    const orchStart = indexOfOrThrow(src, 'const runDeterministicWcagFixes = (html) => {');
    const orchEnd = indexOfOrThrow(src, 'return result;\n  };', { from: orchStart });
    const orch = src.slice(orchStart, orchEnd);
    expect(orch).toContain('_alloNormalizeArabicRtlHtml(result).html');
    expect(orch.indexOf('_alloNormalizeArabicRtlHtml')).toBeLessThan(orch.indexOf('fixLangSpans'));
  });
});

describe('4. Reversed-Arabic & Presentation-Form token matching in sourceCoverageFn (assessSourceCoverage)', () => {
  // Exercise the exact serialized (0, eval)('(' + sourceCoverageFn + ')') path used by remediation_headless_driver.cjs!
  const runAsDriver = (args) => (0, eval)('(' + NarrationPlanner.assessSourceCoverage.toString() + ')')(args);

  it('matches reversed Arabic words, presentation-form glyphs, and lam-alef order swaps with 100% recall', () => {
    // Simulated raw visual-order PDF text layer (like PAYSA 8-language flyer):
    // - "العربية" reversed with Presentation Forms-B + isolated Fatha (\uFE76)
    // - "بورتلاند" reversed with presentation-form lam-alef (\uFEFC -> "لا" before reversal!)
    // - "الطلاب" reversed with definite article "ال" + presentation-form lam-alef (\uFEFC)
    // - "الأطفال" reversed with presentation-form lam-alef-hamza (\uFEF7 -> "لأ" before reversal!)
    // - "عائلات" in logical order with pdf.js-reversed lam-alef ("عائالت")
    // - "السلام" reversed with presentation-form lam-alef (\uFEFC)
    const rawVisualPdf = [
      'PAYSA 2026',
      '\uFE94\uFEF4\uFE91\uFEAE\uFE76\uFECC\uFEDF\uFE8D', // العربية (reversed presentation forms + U+FE76)
      'دن\uFEFCتروب',                                     // بورتلاند (reversed + lam-alef ligature)
      'ب\uFEFCطلا',                                       // الطلاب (definite article ال + mid-word lam-alef)
      'لافط\uFEF7ا',                                      // الأطفال (reversed + lam-alef-hamza ligature)
      'عائالت',                                           // عائلات (logical order, swapped lam-alef)
      'م\uFEFCسلا',                                       // السلام (definite article ال + mid-word lam-alef)
      'ةسردملا',                                          // المدرسة (plain reversed Arabic)
    ].join(' ');
    const repairedHtml =
      '<!DOCTYPE html><html lang="ar" dir="rtl"><body><main>' +
      '<p>PAYSA 2026 العربية بورتلاند الطلاب الأطفال عائلات السلام المدرسة</p>' +
      '</main></body></html>';

    const cov = runAsDriver({ sourceText: rawVisualPdf, outputHtml: repairedHtml, method: 'pdf-text-layer' });
    expect(cov.status).toBe('matched');
    expect(cov.reviewRequired).toBe(false);
    expect(cov.missingTokens).toBe(0);
    expect(cov.tokenRecall).toBe(1);
    expect(cov.arabicVisualOrderCredited).toBe(7);
  });

  it('stays tamper-proof: catches genuine dropped Arabic words and enforces 1-to-1 multiplicity', () => {
    // 2 reversed copies of "العربية" plus 1 genuinely missing word "جامعة"
    const src = 'ةيبرعلا ةيبرعلا ةعماج';
    const out = '<html lang="ar" dir="rtl"><body><p>العربية</p></body></html>';
    const cov = runAsDriver({ sourceText: src, outputHtml: out, method: 'pdf-text-layer' });
    expect(cov.status).toBe('review_required');
    expect(cov.reviewRequired).toBe(true);
    expect(cov.missingTokens).toBe(2); // 1 dropped copy of العربية + 1 dropped جامعة
    expect(cov.arabicVisualOrderCredited).toBe(1);
  });

  it('does not falsely match 1-letter Arabic tokens', () => {
    const src = 'و ب';
    const out = '<html lang="ar" dir="rtl"><body><p>ل</p></body></html>';
    const cov = runAsDriver({ sourceText: src, outputHtml: out, method: 'pdf-text-layer' });
    expect(cov.missingTokens).toBe(2);
    expect(cov.arabicVisualOrderCredited).toBeUndefined();
  });
});

describe('5. Default <figure>/<figcaption> centering polish (doc_pipeline_source.jsx & remediation_pdf_core.cjs)', () => {
  it('centers figure images and captions in default remediated HTML CSS with zero-specificity :where() and start-align exceptions', () => {
    const src = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
    expect(src).toContain(':where(figure img) { display: block; margin-inline: auto; }');
    expect(src).toContain(':where(figcaption) { font-size: 0.875rem; color: #475569; font-style: italic; margin-top: 0.35rem; margin-inline: auto; max-width: 62ch; text-align: center; }');
    expect(src).toContain('figure[style*="text-align: left" i] figcaption');
    expect(src).toContain('figure:has(table) figcaption');
  });

  it('injects zero-specificity figcaption centering fallback in prepareHtmlForChromiumPdf only when doc did not set figcaption text-align', () => {
    const unaligned =
      '<!DOCTYPE html><html lang="en"><head><style>figure img { margin: 0 auto; } figcaption { font-size: 0.9rem; }</style></head>' +
      '<body><main><figure><img src="data:image/png;base64,AA==" alt="Seal"><figcaption>Portland seal</figcaption></figure></main></body></html>';
    const prepDefault = PdfCore.prepareHtmlForChromiumPdf(unaligned, { title: 'Test', lang: 'en' });
    expect(prepDefault.html).toContain('data-allo-figcaption-align="1"');
    expect(prepDefault.html).toContain(':where(figure) :where(figcaption){text-align:center;margin-inline:auto;max-width:62ch;}');

    const explicitLeft =
      '<!DOCTYPE html><html lang="en"><head><style>figure img { margin: 0 auto; } figcaption { text-align: left; font-size: 0.9rem; }</style></head>' +
      '<body><main><figure><img src="data:image/png;base64,AA==" alt="Chart"><figcaption>Left-aligned caption</figcaption></figure></main></body></html>';
    const prepExplicit = PdfCore.prepareHtmlForChromiumPdf(explicitLeft, { title: 'Test', lang: 'en' });
    expect(prepExplicit.html).not.toContain('data-allo-figcaption-align="1"');
  });
});

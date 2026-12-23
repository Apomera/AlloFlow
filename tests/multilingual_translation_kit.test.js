// Unit tests for AlloFlow Multilingual Translation Kit
// (`desktop/mcp/multilingual_translation_kit.cjs`)

import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const {
  PPS_MAJOR_LANGUAGES,
  getLanguageInfo,
  normalizeLocalizedDigits,
  checkTranslationAccuracy,
  verifyBackTranslationEquivalence,
  injectLanguageSwitcherBar,
  injectBilingualReviewEditor,
} = require('../desktop/mcp/multilingual_translation_kit.cjs');

describe('Multilingual Translation Accuracy Checker & Language Switcher Kit', () => {
  const srcHtml = [
    '<!DOCTYPE html><html lang="en"><head><title>Family Notice</title><style>.box{border-inline-start:4px solid #1e3a8a;}</style></head><body>',
    '<a class="skip-link" href="#main">Skip to main content</a>',
    '<main id="main"><h1>Family Enrollment Notice</h1>',
    '<p>Please submit the form by April 26, 2027. The program fee is $40 and must not be paid in cash. Call 207-842-4658 or email info@portlandschools.org.</p>',
    '<p>Visit <a href="https://www.portlandschools.org/enroll">Portland Public Schools enrollment</a>.</p>',
    '<table><thead><tr><th>Item</th><th>Amount</th></tr></thead><tbody><tr><td>Fee</td><td>$40</td></tr></tbody></table>',
    '</main></body></html>',
  ].join('\n');

  it('normalizes Arabic-Indic and Khmer localized numerals cleanly', () => {
    expect(normalizeLocalizedDigits('٢٠٢٧ / ៤០')).toBe('2027 / 40');
    expect(getLanguageInfo('ar').dir).toBe('rtl');
    expect(getLanguageInfo('km').reviewTier).toBe('community_review_priority');
    expect(PPS_MAJOR_LANGUAGES.some((l) => l.code === 'so' && l.nativeName === 'Soomaali')).toBe(true);
  });

  it('passes an accurate Arabic RTL translation using localized numerals and logical CSS', () => {
    const arHtml = [
      '<!DOCTYPE html><html lang="ar" dir="rtl"><head><title>إشعار العائلة</title><style>.box{border-inline-start:4px solid #1e3a8a;}</style></head><body>',
      '<a class="skip-link" href="#main">انتقل إلى المحتوى الرئيسي</a>',
      '<main id="main"><h1>إشعار تسجيل العائلة</h1>',
      '<p>يرجى تقديم النموذج بحلول ٢٦ أبريل ٢٠٢٧. رسوم البرنامج ٤٠ دولارًا ويجب عدم دفعها نقدًا. اتصل بالرقم 207-842-4658 أو راسل info@portlandschools.org.</p>',
      '<p>قم بزيارة <a href="https://www.portlandschools.org/enroll">التسجيل في مدارس بورتلاند العامة</a>.</p>',
      '<table><thead><tr><th>البند</th><th>المبلغ</th></tr></thead><tbody><tr><td>الرسوم</td><td>$40</td></tr></tbody></table>',
      '</main></body></html>',
    ].join('\n');
    const rep = checkTranslationAccuracy(srcHtml, arHtml, 'ar');
    expect(rep.status).toBe('passed');
    expect(rep.failCount).toBe(0);
    expect(rep.metrics.missingNumberCount).toBe(0);
    expect(rep.metrics.scriptCoveragePct).toBeGreaterThanOrEqual(45);
    expect(rep.reviewRequired).toBe(true);
    expect(rep.scope).toContain('do not certify');
  });

  it('catches dropped numbers, missing RTL dir, altered URLs, structure mismatches, and flipped negations', () => {
    const brokenAr = [
      '<!DOCTYPE html><html lang="en"><head><title>Broken</title><style>.box{border-left:4px solid red;}</style></head><body>',
      '<main id="main"><h1>Family Enrollment Notice</h1>',
      '<p>Please submit the form. Visit <a href="https://example.org/wrong">link</a>.</p>',
      '</main></body></html>',
    ].join('\n');
    const rep = checkTranslationAccuracy(srcHtml, brokenAr, 'ar', {
      backTranslatedText: 'Submit the form by April 26, 2027. The fee is $40 and can be paid in cash.',
    });
    expect(rep.status).toBe('failed');
    const codes = rep.findings.map((f) => f.code);
    expect(codes).toContain('lang-attr-mismatch');
    expect(codes).toContain('rtl-dir-missing');
    expect(codes).toContain('rtl-physical-css');
    expect(codes).toContain('numeric-fidelity-loss');
    expect(codes).toContain('url-href-altered');
    expect(codes).toContain('structure-parity-mismatch');
    expect(codes).toContain('target-script-low');
  });

  it('flags community-review priority on Khmer/Somali and checks back-translation negation shifts', () => {
    const bt = verifyBackTranslationEquivalence(
      'Students must not bring devices and should never share passwords without permission.',
      'Students may bring devices and can share passwords.'
    );
    expect(bt.negationDelta).toBeGreaterThanOrEqual(3);
  });

  it('injects an idempotent, print-hidden, zero-JS <details> Language Switcher without onchange or nested <nav>', () => {
    const langs = [
      { code: 'en', href: 'doc_en.html' },
      { code: 'es', href: 'doc_es.html' },
      { code: 'ar', href: 'doc_ar.html' },
      { code: 'km', href: 'doc_km.html' },
    ];
    const once = injectLanguageSwitcherBar(srcHtml, {
      currentLang: 'ar',
      availableLangs: langs,
      pdfHref: 'doc_ar.pdf',
    });
    const twice = injectLanguageSwitcherBar(once, {
      currentLang: 'ar',
      availableLangs: langs,
      pdfHref: 'doc_ar.pdf',
    });
    expect(once).toBe(twice);
    expect(once).toContain('data-allo-lang-switcher="1"');
    expect(once).toContain('<details class="allo-lang-menu">');
    expect(once).not.toContain('allo-lang-select');
    expect(once).not.toMatch(/\bonchange\s*=/i);
    expect(once).not.toMatch(/<script\b/i);
    expect(once).toContain('<span lang="ar" dir="rtl">العربية (Arabic)</span> <span class="allo-lang-menu-count">(4)</span>');
    expect(once).toContain('href="doc_ar.html" hreflang="ar" lang="ar" dir="rtl" aria-current="page">العربية (Arabic)</a>');
    expect(once).toContain('href="doc_km.html" hreflang="km" lang="km">ខ្មែរ (Khmer)</a>');
    expect(once).toContain('Accessible PDF/UA-2 (العربية)');
    expect(once).toContain('Unsigned Translation Draft (Arabic / العربية)');
    expect(once).toContain('@media print{.allo-lang-switcher,.allo-translation-draft-banner{display:none!important;}}');
    expect(once).toContain('min-height:36px');

    // Strict CSP script-src 'none' page with <nav class="skip-nav"> wrapper must NOT nest <nav>
    const cspSkipNavHtml = srcHtml
      .replace('<head>', '<head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\';">')
      .replace(
        '<a class="skip-link" href="#main">Skip to main content</a>',
        '<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main">Skip to main content</a></nav>'
      );
    const wrappedOut = injectLanguageSwitcherBar(cspSkipNavHtml, {
      currentLang: 'km',
      availableLangs: langs,
      pdfHref: 'doc_km.pdf',
    });
    expect(wrappedOut).toMatch(/<\/nav>\s*<nav class="allo-lang-switcher"/i);
    const skipNavBlock = wrappedOut.match(/<nav class="skip-nav"[^>]*>[\s\S]*?<\/nav>/i);
    expect(skipNavBlock).toBeTruthy();
    expect(skipNavBlock[0]).not.toMatch(/data-allo-lang-switcher|<nav\b[\s\S]*?<nav\b/i);
    expect((wrappedOut.match(/<nav\b/gi) || []).length).toBe(2);
    expect((wrappedOut.match(/<\/nav>/gi) || []).length).toBe(2);
    expect(wrappedOut).not.toMatch(/\bon[a-z]+\s*=/i);
    expect(wrappedOut).not.toMatch(/<script\b/i);
  });

  it('injects an idempotent, print-hidden Bilingual Review & Sign-Off editor on non-English pages only', () => {
    const langs = [
      { code: 'en', href: 'accessible_en.html' },
      { code: 'ar', href: 'accessible_ar.html' },
    ];
    const arWithBar = injectLanguageSwitcherBar(srcHtml, {
      currentLang: 'ar',
      availableLangs: langs,
      pdfHref: 'tagged_pdf_ua2_ar.pdf',
    });
    const once = injectBilingualReviewEditor(arWithBar, {
      currentLang: 'ar',
      sourceEnglishHref: 'accessible_en.html',
      docSlug: '426_jlcd',
    });
    const twice = injectBilingualReviewEditor(once, {
      currentLang: 'ar',
      sourceEnglishHref: 'accessible_en.html',
      docSlug: '426_jlcd',
    });
    expect(once).toBe(twice);
    expect(once).toContain('data-allo-bilingual-review="1"');
    expect(once).toContain('id="allo-bi-toggle"');
    expect(once).toContain('id="allo-bi-en-btn"');
    expect(once).toContain('id="allo-bi-dl-html"');
    expect(once).toContain('id="allo-bi-dl-diff"');
    expect(once).toContain('@media print{[data-allo-bilingual-review],[data-allo-bi-en-pane]{display:none!important;}}');
    // English source stays untouched
    expect(injectBilingualReviewEditor(srcHtml, { currentLang: 'en' })).toBe(srcHtml);
  });

  it('recognizes Hebrew and Cyrillic scripts accurately and blocks XSS/script-breakout in switcher & bilingual editor', () => {
    expect(getLanguageInfo('he')).toMatchObject({ dir: 'rtl', script: 'hebrew' });
    expect(getLanguageInfo('uk')).toMatchObject({ dir: 'ltr', script: 'cyrillic' });

    const heHtml = [
      "<!DOCTYPE html><html lang='he' dir='rtl'><head><title>הודעה למשפחות</title></head><body>",
      "<a class='skip-link' href='#main'>דלג לתוכן הראשי</a>",
      "<main id='main'><h1>הודעת רישום למשפחות</h1>",
      "<p>אנא הגישו את הטופס עד 26 באפריל 2027. דמי התוכנית הם $40 ואין לשלם במזומן. התקשרו 207-842-4658 או כתבו ל-info@portlandschools.org.</p>",
      "<p>בקרו באתר <a href='https://www.portlandschools.org/enroll'>רישום לבתי הספר הציבוריים בפורטלנד</a>.</p>",
      "<table><thead><tr><th>פריט</th><th>סכום</th></tr></thead><tbody><tr><td>דמי תוכנית</td><td>$40</td></tr></tbody></table>",
      '</main></body></html>',
    ].join('\n');
    const heRep = checkTranslationAccuracy(srcHtml, heHtml, 'he');
    expect(heRep.status).toBe('passed');
    expect(heRep.failCount).toBe(0);
    expect(heRep.metrics.scriptCoveragePct).toBeGreaterThanOrEqual(45);

    // Unsafe switcher URLs and </script> breakout attempts must be blocked / escaped
    const switched = injectLanguageSwitcherBar(srcHtml, {
      currentLang: 'es',
      availableLangs: [
        { code: 'en', href: 'doc_en.html' },
        { code: 'es', href: 'javascript:alert(1)' },
        { code: 'ar', href: '../../etc/passwd' },
      ],
      pdfHref: 'data:text/html,<script>alert(1)</script>',
    });
    expect(switched).not.toContain('javascript:alert');
    expect(switched).not.toContain('etc/passwd');
    expect(switched).not.toContain('data:text/html');
    expect(switched).toContain('href="doc_en.html"');

    const editorHtml = injectBilingualReviewEditor(srcHtml, {
      currentLang: 'fa',
      sourceEnglishHref: 'javascript:alert(1)</script><script>evil()</script>',
      docSlug: 'notice',
    });
    expect(editorHtml).not.toContain('javascript:alert(1)');
    expect(editorHtml).not.toContain('<script>evil()</script>');
    expect(editorHtml).toContain('accessible_en.html');
    expect(editorHtml).toContain('math');
    expect(editorHtml).toContain('\\u06F0-\\u06F9');
  });

  it('decodes numeric HTML entities safely without leaking codepoint digits and strips nested AlloFlow chrome', () => {
    const srcWithChrome = [
      '<!DOCTYPE html><html lang="en"><head><title>Notice</title></head><body>',
      '<div data-allo-audio-bar="1"><div class="inner"><span>&#128266; Listen (1.2 MB)</span><a href="doc.epub">&#128214; EPUB 3</a><a href="doc.brf">&#10247; Braille</a></div></div>',
      '<div id="allo-reader-bar"><button>Play 99</button></div>',
      '<nav id="allo-lv-bar" data-allo-low-vision-bar="1"><button>150%</button></nav>',
      '<main id="main"><h1>Family Notice</h1><p>&#128266; Call 207-842-4658 by April 26, 2027. &#10247; &#x1F4D6; &#xD800; &#0; &#99999999; &#x110000; Fee $40.</p></main>',
      '</body></html>',
    ].join('\n');
    const arClean = [
      '<!DOCTYPE html><html lang="ar" dir="rtl"><head><title>إشعار</title></head><body>',
      '<div data-allo-retranslate-flag="1" role="note" dir="ltr" style="border-left:4px solid red;">Draft warning 2099</div>',
      '<section data-allo-bilingual-review="1"><div><button>Edit 777</button></div></section>',
      '<aside data-allo-bi-en-pane="1"><div>English ref 888</div></aside>',
      '<main id="main"><h1>إشعار العائلة</h1><p>اتصل بالرقم 207-842-4658 بحلول ٢٦ أبريل ٢٠٢٧. الرسوم ٤٠ دولارًا.</p></main>',
      '</body></html>',
    ].join('\n');
    const rep = checkTranslationAccuracy(srcWithChrome, arClean, 'ar');
    expect(rep.status).toBe('passed');
    expect(rep.failCount).toBe(0);
    expect(rep.warnCount).toBe(0);
    expect(rep.metrics.missingNumberCount).toBe(0);
    expect(rep.findings.some((f) => f.code === 'rtl-physical-css')).toBe(false);
    expect(rep.findings.some((f) => f.code === 'structure-parity-mismatch')).toBe(false);
  });

  it('flags physical *-right, border-*-width/color/style, and text-align:left|right in RTL styles and inline styles', () => {
    const baseMain = '<main id="main"><h1>إشعار تسجيل العائلة</h1><p>يرجى تقديم النموذج بحلول ٢٦ أبريل ٢٠٢٧. رسوم البرنامج ٤٠ دولارًا. اتصل بالرقم 207-842-4658 أو راسل info@portlandschools.org.</p><p>قم بزيارة <a href="https://www.portlandschools.org/enroll">التسجيل</a>.</p><table><thead><tr><th>البند</th><th>المبلغ</th></tr></thead><tbody><tr><td>الرسوم</td><td>$40</td></tr></tbody></table></main>';
    for (const cssSnippet of [
      'border-right:4px solid #0f766e;',
      'border-right-color:#0f766e;',
      'border-left-width:2px;',
      'padding-right:12px;',
      'margin-right:8px;',
      'text-align:right;',
      'text-align:left;',
    ]) {
      const styleHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><style>.c{${cssSnippet}}</style></head><body>${baseMain}</body></html>`;
      const styleRep = checkTranslationAccuracy(srcHtml, styleHtml, 'ar');
      expect(styleRep.findings.some((f) => f.code === 'rtl-physical-css'), cssSnippet).toBe(true);

      const inlineHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head></head><body>${baseMain.replace('<p>', `<p style="${cssSnippet}">`)}</body></html>`;
      const inlineRep = checkTranslationAccuracy(srcHtml, inlineHtml, 'ar');
      expect(inlineRep.findings.some((f) => f.code === 'rtl-physical-css'), `inline ${cssSnippet}`).toBe(true);
    }
  });

  it('ignores spaced separator hyphens in phones/codes/ranges while strictly preserving real negatives', () => {
    const sepSrc = [
      '<!DOCTYPE html><html lang="en"><head><title>Contacts</title></head><body><main>',
      '<h1>District Policy</h1>',
      '<p>Call (877) 362 - 3500 or 207 - 842 - 5266. Reference § 071 - 101 - VII for 2024 - 25. Adjustment is -5% (-$12.50) at temperature -4.</p>',
      '</main></body></html>',
    ].join('\n');
    const sepDstOk = [
      '<!DOCTYPE html><html lang="es"><head><title>Contactos</title></head><body><main>',
      '<h1>Política del Distrito</h1>',
      '<p>Llame al (877) 362-3500 o 207-842-5266. Consulte § 071-101-VII para 2024-25. El ajuste es -5% (-$12.50) a temperatura -4.</p>',
      '</main></body></html>',
    ].join('\n');
    const okRep = checkTranslationAccuracy(sepSrc, sepDstOk, 'es');
    expect(okRep.failCount).toBe(0);
    expect(okRep.metrics.missingNumberCount).toBe(0);

    const sepDstDroppedNeg = sepDstOk.replace('-5%', '5%').replace('-$12.50', '$12.50');
    const badRep = checkTranslationAccuracy(sepSrc, sepDstDroppedNeg, 'es');
    expect(badRep.status).toBe('failed');
    const numLoss = badRep.findings.find((f) => f.code === 'numeric-fidelity-loss');
    expect(numLoss).toBeTruthy();
    expect(numLoss.sample).toContain('-5%');
    expect(numLoss.sample).toContain('-$12.50');
  });
});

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

  it('injects an idempotent, print-hidden, native-script Language Switcher with zero-JS fallback and draft banner', () => {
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
    expect(once).toContain('lang="ar" selected>العربية (Arabic)</option>');
    expect(once).toContain('hreflang="km" lang="km">ខ្មែរ</a>');
    expect(once).toContain('Accessible PDF/UA-2 (العربية)');
    expect(once).toContain('Unsigned Translation Draft (Arabic / العربية)');
    expect(once).toContain('@media print{.allo-lang-switcher,.allo-translation-draft-banner{display:none!important;}}');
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
});

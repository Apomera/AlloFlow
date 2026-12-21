/**
 * Wave 23 — Bar 1 Real-World Regression Lock-In Suite.
 *
 * Locks in verified bugs caught across PPS v9 and Portfolio Showcases:
 *   1. desktop/mcp/multilingual_translation_kit.cjs
 *      - Spaced separator hyphens do not emit bogus negative tokens
 *      - Real negative numbers (-5%, -$12.50, temperature -4) are preserved and flagged if dropped
 *      - Numeric HTML entities and invalid/surrogate entities do not leak digits
 *      - data-allo-audio-bar and #allo-reader-bar are stripped symmetrically
 *      - rtl-physical-css catches physical properties in <style> and inline style=""
 *        while ignoring AlloFlow's own injected chrome
 *   2. desktop/mcp/remediation_bundle_export.cjs
 *      - Wave 21 BRF typographic normalization and honest Spanish diacritic simplification
 *        while keeping © and non-Latin Arabic characters honestly dropped
 *      - Exact skip-link vs low-vision toolbar behavior in htmlToPlainTextForBraille
 *   3. desktop/mcp/messy_pdf_heuristics.cjs
 *      - Faux-bold stacked runs and spaced kerning repaired cleanly
 *      - Calendar weekday headers and Snellen eye-chart lines preserved without false positives
 *      - Empty decorative table removal, empty <td></td> -> <td>&#160;</td>, single-page <figure> CSS
 *      - Broken /ToUnicode CMap CID control-byte detection and scan classification
 *   4. Read-only contract checks on docs/pps-showcase-v9-drafts/finalize_mmc_batch.cjs
 *      - 3-letter {2,3} language regex (ach), loadPlaywrightFromMcp, escapeHtml,
 *        slug path-traversal guard, and fail-closed fidelityFails > 0 hold logic
 *
 * Read-only against all source modules and showcase drafts; zero Chromium launches.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');

const TranslationKit = require('../desktop/mcp/multilingual_translation_kit.cjs');
const BundleExport = require('../desktop/mcp/remediation_bundle_export.cjs');
const Heuristics = require('../desktop/mcp/messy_pdf_heuristics.cjs');

const FINALIZE_BATCH_PATH = path.join(REPO_ROOT, 'docs/pps-showcase-v9-drafts/finalize_mmc_batch.cjs');

function htmlDoc({ lang = 'en', dir, headExtra = '', body = '' } = {}) {
  const dirAttr = dir ? ` dir="${dir}"` : '';
  return `<!DOCTYPE html><html lang="${lang}"${dirAttr}><head><meta charset="utf-8"><title>Doc</title>${headExtra}</head><body><main>${body}</main></body></html>`;
}

describe('Bar 1 Regression 1: multilingual_translation_kit.cjs', () => {
  it('does not turn spaced separator hyphens into bogus negative tokens', () => {
    const src = htmlDoc({
      lang: 'en',
      body: '<p>Call (877) 362 - 3500 about policy § 071 - 101 - VII for school year 2024 - 25 and room-4.</p>',
    });
    // Target normalizes separators to en-dashes / spaces without ASCII hyphens
    const dst = htmlDoc({
      lang: 'es',
      body: '<p>Llame al (877) 362–3500 sobre la política § 071–101–VII para el año escolar 2024–25 y sala 4.</p>',
    });

    const res = TranslationKit.checkTranslationAccuracy(src, dst, 'es');
    const numFail = res.findings.find((f) => f.code === 'numeric-fidelity-loss');
    expect(numFail).toBeUndefined();
    expect(res.metrics.missingNumberCount).toBe(0);

    // Dropping 3500 must report positive "3500", never "-3500"
    const dropped = htmlDoc({
      lang: 'es',
      body: '<p>Llame al (877) 362 sobre la política § 071–101–VII para el año escolar 2024–25 y sala 4.</p>',
    });
    const dropRes = TranslationKit.checkTranslationAccuracy(src, dropped, 'es');
    const dropFail = dropRes.findings.find((f) => f.code === 'numeric-fidelity-loss');
    expect(dropFail).toBeDefined();
    expect(dropFail.sample).toContain('3500');
    expect(dropFail.sample).not.toContain('-3500');
    expect(dropFail.sample).not.toContain('-101');
    expect(dropFail.sample).not.toContain('-25');
  });

  it('preserves real negative numbers (-5%, -$12.50, temperature -4) and flags them if dropped or sign-stripped', () => {
    const src = htmlDoc({
      lang: 'en',
      body: '<p>Enrollment changed -5%, balance is -$12.50, and morning temperature -4 degrees.</p>',
    });

    // Preserved identically (plus Unicode minus and $-12.50 sign placement)
    const dstOk = htmlDoc({
      lang: 'es',
      body: '<p>La matrícula cambió −5%, el saldo es $-12.50 y la temperatura matutina -4 grados.</p>',
    });
    const okRes = TranslationKit.checkTranslationAccuracy(src, dstOk, 'es');
    expect(okRes.findings.find((f) => f.code === 'numeric-fidelity-loss')).toBeUndefined();
    expect(okRes.metrics.missingNumberCount).toBe(0);

    // Sign stripped on all three -> must fail with the exact negative tokens
    const dstSignLost = htmlDoc({
      lang: 'es',
      body: '<p>La matrícula cambió 5%, el saldo es $12.50 y la temperatura matutina 4 grados.</p>',
    });
    const signRes = TranslationKit.checkTranslationAccuracy(src, dstSignLost, 'es');
    const signFail = signRes.findings.find((f) => f.code === 'numeric-fidelity-loss');
    expect(signFail).toBeDefined();
    expect(signFail.sample).toContain('-5%');
    expect(signFail.sample).toContain('-$12.50');
    expect(signFail.sample).toContain('-4');

    // Completely dropped -> must fail
    const dstDropped = htmlDoc({
      lang: 'es',
      body: '<p>La matrícula cambió significativamente, el saldo se actualizó y la temperatura bajó.</p>',
    });
    const dropRes = TranslationKit.checkTranslationAccuracy(src, dstDropped, 'es');
    const dropFail = dropRes.findings.find((f) => f.code === 'numeric-fidelity-loss');
    expect(dropFail).toBeDefined();
    expect(dropFail.sample).toEqual(expect.arrayContaining(['-5%', '-$12.50', '-4']));
  });

  it('does not leak digits from valid, hex, surrogate, or out-of-range numeric HTML entities', () => {
    const src = htmlDoc({
      lang: 'en',
      body: '<p>Audio cue &#128266; braille &#10247; speaker &#x1F50A; invalid &#55296; &#99999999; notice.</p>',
    });
    const dst = htmlDoc({
      lang: 'es',
      body: '<p>Aviso de audio con señal accesible y descripción verificada.</p>',
    });

    const res = TranslationKit.checkTranslationAccuracy(src, dst, 'es');
    expect(res.metrics.sourceNumbersChecked).toBe(0);
    expect(res.metrics.missingNumberCount).toBe(0);
    expect(res.findings.find((f) => f.code === 'numeric-fidelity-loss')).toBeUndefined();
  });

  it('strips data-allo-audio-bar (including nested elements) and #allo-reader-bar symmetrically', () => {
    const audioBar =
      '<div data-allo-audio-bar="1"><div><span>Read aloud 128266 00:45</span><a href="https://example.org/audio.mp3">MP3</a></div></div>';
    const readerBar =
      '<section id="allo-reader-bar" aria-label="Reader"><div><button type="button">150%</button><a href="https://example.org/help">Help 99</a></div></section>';

    const src = htmlDoc({
      lang: 'en',
      body: `${readerBar}${audioBar}<h1>Attendance Notice</h1><p>Bring form 104 by May 12.</p>`,
    });
    const dstClean = htmlDoc({
      lang: 'es',
      body: '<h1>Aviso de asistencia</h1><p>Traiga el formulario 104 antes del 12 de mayo.</p>',
    });

    const res1 = TranslationKit.checkTranslationAccuracy(src, dstClean, 'es');
    expect(res1.failCount).toBe(0);
    expect(res1.metrics.missingNumberCount).toBe(0);
    expect(res1.metrics.urlsTotal).toBe(0);
    expect(res1.metrics.structure.source.headings).toBe(1);
    expect(res1.metrics.structure.translated.headings).toBe(1);

    // Reverse asymmetry: chrome present only on translated side (single-quoted #allo-reader-bar)
    const dstWithChrome = htmlDoc({
      lang: 'es',
      body: `<div id='allo-reader-bar'><span>200%</span></div><section data-allo-audio-bar="1"><div><img src="play.png" alt="Play"><h2>Audio 77</h2></div></section><h1>Aviso de asistencia</h1><p>Traiga el formulario 104 antes del 12 de mayo.</p>`,
    });
    const res2 = TranslationKit.checkTranslationAccuracy(
      htmlDoc({ lang: 'en', body: '<h1>Attendance Notice</h1><p>Bring form 104 by May 12.</p>' }),
      dstWithChrome,
      'es'
    );
    expect(res2.failCount).toBe(0);
    expect(res2.metrics.structure.translated.headings).toBe(1);
    expect(res2.metrics.structure.translated.images).toBe(0);
  });

  it('catches physical RTL CSS properties in both <style> and inline style="" while ignoring AlloFlow chrome', () => {
    const arBody = '<p>هذا إشعار رسمي باللغة العربية لمدارس بورتلاند العامة.</p>';
    const enSrc = htmlDoc({ lang: 'en', body: '<p>This is an official notice for Portland Public Schools families.</p>' });

    const cases = [
      'border-right: 2px solid #000;',
      'padding-right: 12px;',
      'margin-right: 8px;',
      'border-left-color: #333;',
      'text-align: left;',
      'text-align: right;',
    ];

    for (const decl of cases) {
      const styleDoc = htmlDoc({
        lang: 'ar',
        dir: 'rtl',
        headExtra: `<style>.card { ${decl} }</style>`,
        body: arBody,
      });
      const styleRes = TranslationKit.checkTranslationAccuracy(enSrc, styleDoc, 'ar');
      expect(
        styleRes.findings.some((f) => f.severity === 'warn' && f.code === 'rtl-physical-css'),
        `expected <style> ${decl} to trigger rtl-physical-css`
      ).toBe(true);

      const inlineDoc = htmlDoc({
        lang: 'ar',
        dir: 'rtl',
        body: `<p style="${decl}">هذا إشعار رسمي باللغة العربية لمدارس بورتلاند العامة.</p>`,
      });
      const inlineRes = TranslationKit.checkTranslationAccuracy(enSrc, inlineDoc, 'ar');
      expect(
        inlineRes.findings.some((f) => f.severity === 'warn' && f.code === 'rtl-physical-css'),
        `expected inline ${decl} to trigger rtl-physical-css`
      ).toBe(true);
    }

    // Logical CSS + AlloFlow's own injected switcher/bilingual chrome + audio/reader chrome MUST NOT warn
    let cleanRtl = htmlDoc({
      lang: 'ar',
      dir: 'rtl',
      headExtra:
        '<style>.card{border-inline-end:2px solid #000;padding-inline-end:12px;margin-inline-end:8px;border-inline-start-color:#333;text-align:start;}</style>' +
        '<style data-allo-low-vision-css="1">.allo-lv-bar{text-align:left;margin-right:4px;}</style>',
      body:
        '<div id="allo-reader-bar" style="text-align:left;padding-right:6px;"><span>Reader</span></div>' +
        '<div data-allo-audio-bar="1" style="margin-right:6px;border-left-color:#111;"><span>Audio</span></div>' +
        arBody,
    });
    cleanRtl = TranslationKit.injectLanguageSwitcherBar(cleanRtl, {
      currentLang: 'ar',
      availableLangs: [
        { code: 'en', href: 'accessible_en.html' },
        { code: 'ar', href: 'accessible_ar.html' },
      ],
      pdfHref: 'tagged_pdf_ua2_ar.pdf',
    });
    cleanRtl = TranslationKit.injectBilingualReviewEditor(cleanRtl, {
      currentLang: 'ar',
      sourceEnglishHref: 'accessible_en.html',
      docSlug: 'notice',
    });

    const cleanRes = TranslationKit.checkTranslationAccuracy(enSrc, cleanRtl, 'ar');
    expect(cleanRes.findings.find((f) => f.code === 'rtl-physical-css')).toBeUndefined();
    expect(cleanRes.failCount).toBe(0);
  });
});

describe('Bar 1 Regression 2: remediation_bundle_export.cjs', () => {
  it('normalizes Wave 21 BRF typography (“ ” ’ — – … ½) with 0 drops', () => {
    const res = BundleExport.fallbackTextToBrfWithStats('“Hello,” it’s 2024–2025—wait… ½ cup.');
    expect(res.droppedCharacters).toBe(0);
    expect(res.diacriticsSimplified).toBe(0);
    expect(res.brf).toContain('8,hello10');
    expect(res.brf).toContain("it's");
    expect(res.brf).toContain('#bjbd-#bjbe--wait444');
    expect(res.brf).toContain('#a_/#b');
  });

  it('honestly simplifies Spanish diacritics (0 dropped, 3 diacriticsSimplified + warning) while keeping © and Arabic مرحبا dropped', async () => {
    const esOnly = BundleExport.fallbackTextToBrfWithStats('Artículo educación niño');
    expect(esOnly.droppedCharacters).toBe(0);
    expect(esOnly.diacriticsSimplified).toBe(3); // í, ó, ñ
    expect(esOnly.brf).toContain(',articulo');
    expect(esOnly.brf).toContain('educacion');
    expect(esOnly.brf).toContain('nino');

    const mixed = BundleExport.fallbackTextToBrfWithStats('Artículo educación niño © مرحبا');
    expect(mixed.diacriticsSimplified).toBe(3);
    expect(mixed.droppedCharacters).toBe(6); // © + 5 Arabic letters
    expect(mixed.droppedSample).toEqual(expect.arrayContaining(['©', 'م', 'ر', 'ح', 'ب', 'ا']));

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wave23-bar1-brf-'));
    try {
      const htmlPath = path.join(tmpDir, 'es.html');
      fs.writeFileSync(
        htmlPath,
        htmlDoc({
          lang: 'es',
          body: '<p>Artículo educación niño — “2026–2027”… ½.</p>',
        }),
        'utf8'
      );
      const { manifest } = await BundleExport.exportAccessibleBundle({
        htmlPath,
        outputDir: tmpDir,
        formats: ['brf'],
      });
      expect(manifest.artifacts.brf.droppedCharacters).toBe(0);
      expect(manifest.artifacts.brf.diacriticsSimplified).toBe(3);
      expect(manifest.artifacts.brf.reviewRequired).toBe(true);
      expect(
        manifest.artifacts.brf.warnings.some((w) => /simplified 3 Latin diacritic/i.test(w))
      ).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('verifies exact htmlToPlainTextForBraille behavior for skip-link chrome vs low-vision toolbar', () => {
    const htmlWithLv = BundleExport.injectLowVisionToolbar(
      '<!DOCTYPE html><html lang="en"><head><title>T</title></head><body>' +
        '<a class="skip-link" href="#main">Skip to main content</a>' +
        '<main id="main"><p>School notice &#55296;&#99999999; ready.</p></main>' +
        '</body></html>'
    );
    const plain = BundleExport.htmlToPlainTextForBraille(htmlWithLv);
    // Low-vision toolbar chrome MUST be stripped
    expect(plain).not.toMatch(/Low-Vision Controls|Yellow on Black|Wide Spacing/i);
    // Current contract: skip-link text is preserved as clean link text (not dropped or garbled)
    expect(plain).toContain('Skip to main content');
    expect(plain).toContain('School notice');
    expect(plain).toContain('ready.');

    const brf = BundleExport.fallbackTextToBrfWithStats(plain);
    expect(brf.droppedCharacters).toBe(0);
  });
});

describe('Bar 1 Regression 3: messy_pdf_heuristics.cjs', () => {
  it('repairs faux-bold stacked runs and spaced kerning (D E E R I N G, N S B A C o d e)', () => {
    expect(Heuristics.repairKerningAndFauxBold('BBBB EEEE LLLL')).toBe('B E L');
    expect(Heuristics.repairKerningAndFauxBold('BBBBELLLL')).toBe('BEL');
    expect(Heuristics.repairKerningAndFauxBold('D E E R I N G')).toBe('DEERING');
    expect(Heuristics.repairKerningAndFauxBold('N S B A C o d e')).toBe('NSBA Code');
    expect(Heuristics.repairKerningAndFauxBold('N S B A C o d e: IIJ')).toBe('NSBA Code: IIJ');
  });

  it('preserves calendar weekday headers and Snellen eye-chart lines without false positives', () => {
    expect(Heuristics.isCalendarWeekdayRun('M T W T F')).toBe(true);
    expect(Heuristics.repairKerningAndFauxBold('M T W T F')).toBe('M T W T F');
    expect(Heuristics.repairKerningAndFauxBold('S M T W T F S')).toBe('S M T W T F S');

    for (const row of ['L P E D', 'P E C F D', 'E D F C Z P']) {
      expect(Heuristics.isSnellenEyeChartLine(row)).toBe(true);
      expect(Heuristics.repairKerningAndFauxBold(row)).toBe(row);
    }

    const combined = ['M T W T F', 'S M T W T F S', 'L P E D', 'P E C F D', 'E D F C Z P'].join('\n');
    expect(Heuristics.repairKerningAndFauxBold(combined)).toBe(combined);

    // Each standalone calendar/Snellen line must NOT produce spaced-run false positives.
    // (Note: multi-line strings currently merge across '\n' because SPACED_RUN_RE uses '\s' instead of '[ \t]'.)
    for (const row of ['M T W T F', 'S M T W T F S', 'L P E D', 'P E C F D', 'E D F C Z P']) {
      const scanCheck = Heuristics.detectGarbledOrScannedPdf(row, 0, 1);
      expect(scanCheck.kind, `row "${row}"`).toBe('born_digital_text');
      expect(scanCheck.spacedHits, `row "${row}"`).toBe(0);
      expect(scanCheck.needsDeKerning, `row "${row}"`).toBe(false);
    }
  });

  it('normalizes empty <td></td> to <td>&#160;</td>, drops empty decorative tables, and injects single-page <figure> CSS idempotently', () => {
    const raw =
      '<html><head><title>T</title></head><body>' +
      '<table><tr><td></td><td>&#160;</td></tr></table>' +
      '<table><tr><th scope="col">Item</th><th scope="col">Qty</th></tr><tr><td>Milk</td><td></td></tr><tr><td class="num">   </td><td>2</td></tr></table>' +
      '</body></html>';
    const norm = Heuristics.normalizeTableForPdfUa(raw);
    expect(norm.removedEmptyTables).toBe(1);
    expect(norm.filledEmptyCells).toBe(2);
    expect(norm.html).toContain('<td>&#160;</td>');
    expect(norm.html).toContain('<td class="num">&#160;</td>');
    expect(norm.html).not.toMatch(/<td[^>]*>\s*<\/td>/i);

    const cssHtml = Heuristics.ensureFigureSinglePageCss(norm.html);
    expect(cssHtml).toContain('figure{break-inside:avoid;page-break-inside:avoid}');
    expect(cssHtml).toContain('figure img{max-height:7.2in;width:auto;max-width:100%;display:block;margin:0 auto}');
    expect(Heuristics.ensureFigureSinglePageCss(cssHtml)).toBe(cssHtml);
  });

  it('detects broken /ToUnicode CMap CID control bytes and pure-image scans', () => {
    const cidRes = Heuristics.detectGarbledOrScannedPdf('\x00\x02\x01\x03\x04\x05\x00\x02\x01hebrew', 0, 4);
    expect(cidRes.kind).toBe('broken_cmap_cid');
    expect(cidRes.needsOcr).toBe(true);
    expect(cidRes.recommendedRoute).toBe('ocr_or_vision');
    expect(cidRes.controlRatio).toBeGreaterThan(0.05);
    expect(cidRes.nullBytes).toBe(2);

    const scanRes = Heuristics.detectGarbledOrScannedPdf('', 6, 6);
    expect(scanRes.kind).toBe('scanned_image_pdf');
    expect(scanRes.needsOcr).toBe(true);
  });
});

describe('Bar 1 Regression 4: finalize_mmc_batch.cjs read-only contract checks', () => {
  const exists = fs.existsSync(FINALIZE_BATCH_PATH);

  it.skipIf(!exists)('parses cleanly as valid CommonJS and satisfies v9 hardening contracts', () => {
    const src = fs.readFileSync(FINALIZE_BATCH_PATH, 'utf8');

    // Valid JS syntax (strip shebang only in memory; never executes main)
    expect(() => new vm.Script(src.replace(/^#![^\r\n]*/, ''), { filename: FINALIZE_BATCH_PATH })).not.toThrow();

    // 1. 3-letter {2,3} language regex supporting Acholi (`ach`)
    const fnRegexMatch = src.match(/filename\.match\(\s*(\/\^.+?\$\/i)\s*\)/);
    expect(fnRegexMatch).not.toBeNull();
    expect(fnRegexMatch[1]).toContain('{2,3}');
    const fnRe = new RegExp(fnRegexMatch[1].slice(1, fnRegexMatch[1].lastIndexOf('/')), 'i');
    const achHit = 'pps_school_notice_ach_BILINGUAL_REVIEWED.html'.match(fnRe);
    expect(achHit).not.toBeNull();
    expect(achHit[1]).toBe('pps_school_notice');
    expect(achHit[2]).toBe('ach');
    expect(src).toMatch(/\\blang="\(\[a-z\]\{2,3\}/);

    // 2. loadPlaywrightFromMcp helper present and used instead of bare require('playwright')
    expect(src).toMatch(/function\s+loadPlaywrightFromMcp\s*\(\s*mcpDir\s*,\s*chromPdf\s*\)/);
    expect(src).toMatch(/const\s+pw\s*=\s*loadPlaywrightFromMcp\(\s*mcpDir\s*,\s*chromPdf\s*\)/);
    expect(src).toContain("path.join(mcpDir, 'runtime', 'node_modules', 'playwright-core')");
    expect(src).toContain("throw new Error(`Could not locate playwright-core or playwright");

    // 3. escapeHtml helper escapes all 5 characters and protects dynamic log/banner fields
    expect(src).toMatch(/function\s+escapeHtml\s*\(\s*value\s*\)/);
    for (const pair of ["'&': '&amp;'", "'<': '&lt;'", "'>': '&gt;'", '\'"\': \'&quot;\'', "\"'\": '&#39;'"]) {
      expect(src).toContain(pair);
    }
    expect(src).toContain('escapeHtml(e.file)');
    expect(src).toContain('escapeHtml(e.slug');
    expect(src).toContain('escapeHtml(e.lang');
    expect(src).toContain('escapeHtml(e.reviewer');
    expect(src).toContain('escapeHtml(e.detail');
    expect(src).toContain('escapeHtml(reviewer)');
    expect(src).toContain('escapeHtml(reviewedAt)');
    expect(src).toContain("content=\"default-src 'none'; style-src 'unsafe-inline';\"");

    // 4. Slug path-traversal check enforces allow-list regex AND resolved containment
    expect(src).toMatch(/function\s+isSafeDocSlug\s*\(\s*slug\s*\)/);
    expect(src).toContain('/^[a-z0-9][a-z0-9_-]*$/i.test(slug)');
    expect(src).toContain('resolvedDoc.startsWith(resolvedRoot + path.sep)');
    expect(src).toMatch(/if\s*\(\s*!isSafeDocSlug\(meta\.slug\)\s*\)\s*\{[\s\S]*?status:\s*'HELD'/);

    // 5. Fail-closed fidelityFails > 0 hold gate + symmetric audio bar stripping
    expect(src).toContain("f.severity === 'error' || f.severity === 'fail'");
    expect(src).toMatch(/if\s*\(\s*fidelityFails\s*>\s*0\s*&&\s*!ALLOW_FIDELITY_OVERRIDE\s*\)\s*\{[\s\S]*?status:\s*'HELD'[\s\S]*?continue;/);
    expect(src).toContain('stripInteractiveAndAudioChrome(rawEnHtml)');
    expect(src).toContain('stripInteractiveAndAudioChrome(rawHtml)');
    expect(src).toContain('data-allo-audio-bar');
    expect(src).toContain('HOLD_FOR_CHECK.pdf');
    expect(src).toMatch(/if\s*\(\s*failedChecks\s*>\s*0\s*\)\s*\{[\s\S]*?status:\s*'HELD'[\s\S]*?continue;/);
  });
});

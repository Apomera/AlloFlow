/**
 * Wave 24 — Additive Finalize Dry-Run & Structure-Parity Regression Tests.
 *
 * Strictly additive (does NOT modify deep_dive_wave23_bar1_regressions_2026_12_20.test.js).
 * Zero Chromium launches; all finalize_mmc_batch.cjs runs execute inside an isolated
 * os.tmpdir() workspace and clean up afterwards.
 *
 * Covers:
 *   1. End-to-end `finalize_mmc_batch.cjs --dry-run` in a temp workspace:
 *      - 3-letter `ach` (Acholi) filename-fallback draft -> DRY_RUN_PASS
 *      - `km` (Khmer Unicode) valid draft with symmetric audio-bar stripping -> DRY_RUN_PASS
 *      - Tampered `ar` (Arabic RTL) draft dropping a required number -> HELD (numeric-fidelity-loss)
 *      - Path-traversal `data-allo-doc-slug="../escape"` -> HELD (path traversal guard)
 *      - HTML escaping inside BATCH_FINALIZATION_LOG.html + CSP default-src 'none'
 *   2. Flattened-English vs richer-translation heading/table/structure parity detection
 *      (mirrors PPS v9 Board policies 415/462 where a flattened EN PDF produced fewer
 *       headings/tables than its structured translation).
 */
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const MCP_DIR = path.join(REPO_ROOT, 'desktop', 'mcp');
const FINALIZE_SRC = path.join(REPO_ROOT, 'docs', 'pps-showcase-v9-drafts', 'finalize_mmc_batch.cjs');
const TranslationKit = require(path.join(MCP_DIR, 'multilingual_translation_kit.cjs'));

function makeHtml({ lang = 'en', dir, extraAttrs = '', body = '', headExtra = '' } = {}) {
  const dirAttr = dir ? ` dir="${dir}"` : '';
  return (
    `<!DOCTYPE html><html lang="${lang}"${dirAttr}${extraAttrs ? ' ' + extraAttrs : ''}>` +
    `<head><meta charset="utf-8"><title>Notice</title>${headExtra}</head>` +
    `<body><main>${body}</main></body></html>`
  );
}

describe('Wave 24 Regression 1: finalize_mmc_batch.cjs --dry-run end-to-end', () => {
  const hasFinalizer = fs.existsSync(FINALIZE_SRC);

  it.skipIf(!hasFinalizer)('passes valid ach/km drafts, holds tampered ar and traversal slugs, and escapes log HTML', () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wave24-finalize-'));
    try {
      const scriptPath = path.join(tmpRoot, 'finalize_mmc_batch.cjs');
      const docDir = path.join(tmpRoot, 'notice_314');
      const dropDir = path.join(tmpRoot, 'mmc_reviewed_drop');
      fs.mkdirSync(docDir, { recursive: true });
      fs.mkdirSync(dropDir, { recursive: true });
      fs.copyFileSync(FINALIZE_SRC, scriptPath);

      // Source EN HTML includes an audio bar with extra digits (must strip symmetrically)
      const enHtml = makeHtml({
        lang: 'en',
        body:
          '<section data-allo-audio-bar="1"><audio src="audio_en.mp3"></audio><span>03:45 &#128266;</span></section>' +
          '<h1>Bus Schedule Notice 2026</h1>' +
          '<p>Route 45 departs at 8:20 AM. Submit feedback at <a href="https://example.org/bus">example.org/bus</a>.</p>',
      });
      fs.writeFileSync(path.join(docDir, 'accessible_en.html'), enHtml, 'utf8');

      // 1) Valid 3-letter Acholi (`ach`) draft using filename fallback (no data-allo-doc-slug)
      const achHtml = makeHtml({
        lang: 'ach',
        extraAttrs: 'data-allo-reviewer="Reviewer Acholi" data-allo-reviewed-at="2026-12-20"',
        body:
          '<section data-allo-audio-bar="1"><span>Audio 09:99</span></section>' +
          '<h1>Yub me Cawa Bas 2026</h1>' +
          '<p>Yo 45 cako i cawa 8:20 AM. Cwal tam i <a href="https://example.org/bus">example.org/bus</a>.</p>',
      });
      fs.writeFileSync(path.join(dropDir, 'notice_314_ach_BILINGUAL_REVIEWED.html'), achHtml, 'utf8');

      // 2) Valid Khmer (`km`) draft with >= 45% Khmer script coverage and preserved tokens
      const kmHtml = makeHtml({
        lang: 'km',
        extraAttrs: 'data-allo-doc-slug="notice_314" data-allo-reviewer="Reviewer <KM>" data-allo-reviewed-at="2026-12-20"',
        body:
          '<h1>សេចក្តីជូនដំណឹងកាលវិភាគរថយន្តក្រុង 2026</h1>' +
          '<p>ផ្លូវលេខ 45 ចេញដំណើរម៉ោង 8:20 AM។ សូមផ្ញើមតិយោបល់តាម <a href="https://example.org/bus">example.org/bus</a>។</p>',
      });
      fs.writeFileSync(path.join(dropDir, 'notice_314_km_BILINGUAL_REVIEWED.html'), kmHtml, 'utf8');

      // 3) Tampered Arabic (`ar`) RTL draft dropping required number `45` and altering link
      const arTampered = makeHtml({
        lang: 'ar',
        dir: 'rtl',
        extraAttrs: 'data-allo-doc-slug="notice_314" data-allo-reviewer="Reviewer AR" data-allo-reviewed-at="2026-12-20"',
        body:
          '<h1>إشعار جدول الحافلات للعام 2026</h1>' +
          '<p>تغادر الحافلة الساعة 8:20 AM. أرسل الملاحظات عبر <a href="https://example.org/other">الرابط</a>.</p>',
      });
      fs.writeFileSync(path.join(dropDir, 'notice_314_ar_BILINGUAL_REVIEWED.html'), arTampered, 'utf8');

      // 4) Path traversal slug attempt must be HELD
      const traversalHtml = makeHtml({
        lang: 'es',
        extraAttrs: 'data-allo-doc-slug="../escape" data-allo-reviewer="Evil <script>alert(1)</script>"',
        body: '<h1>Intento 2026</h1><p>Ruta 45 a las 8:20 AM.</p>',
      });
      fs.writeFileSync(path.join(dropDir, 'evil_es_BILINGUAL_REVIEWED.html'), traversalHtml, 'utf8');

      const out = execFileSync(
        process.execPath,
        [scriptPath, '--dry-run', '--alloflow-dir', MCP_DIR],
        { cwd: tmpRoot, encoding: 'utf8' }
      );
      expect(out).toContain('Processed 4 file(s)');

      const logHtml = fs.readFileSync(path.join(dropDir, 'BATCH_FINALIZATION_LOG.html'), 'utf8');
      expect(logHtml).toContain("default-src 'none'");

      // Parse each <tr> row strictly from the generated log
      const rows = logHtml.match(/<tr><td>[\s\S]*?<\/tr>/g) || [];
      expect(rows).toHaveLength(4);
      const rowFor = (file) => rows.find((r) => r.includes(file)) || '';

      expect(rowFor('notice_314_ach_BILINGUAL_REVIEWED.html')).toContain('DRY RUN PASS');
      expect(rowFor('notice_314_ach_BILINGUAL_REVIEWED.html')).toContain('<td>ach</td>');
      expect(rowFor('notice_314_ach_BILINGUAL_REVIEWED.html')).toContain('Audio bar would be marked pending regeneration');

      expect(rowFor('notice_314_km_BILINGUAL_REVIEWED.html')).toContain('DRY RUN PASS');
      expect(rowFor('notice_314_km_BILINGUAL_REVIEWED.html')).toContain('<td>km</td>');
      expect(rowFor('notice_314_km_BILINGUAL_REVIEWED.html')).toContain('Reviewer &lt;KM&gt;');

      const arRow = rowFor('notice_314_ar_BILINGUAL_REVIEWED.html');
      expect(arRow).toContain('HELD');
      expect(arRow).toContain('numeric-fidelity-loss');
      expect(arRow).toContain('url-href-altered');

      const evilRow = rowFor('evil_es_BILINGUAL_REVIEWED.html');
      expect(evilRow).toContain('HELD');
      expect(evilRow).toContain('path traversal guard');
      expect(evilRow).not.toContain('<script>alert(1)</script>');
      expect(evilRow).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});

describe('Wave 24 Regression 2: flattened-English vs richer-translation structure parity', () => {
  it('flags heading and table parity mismatches when English source is flattened prose (like policies 415/462)', () => {
    const flattenedEn = makeHtml({
      lang: 'en',
      body:
        '<h1>Policy KFD Community Use of School Facilities</h1>' +
        '<p>Purpose. The Board permits community use of facilities under section 2026 rules. Fees. Standard rate is $50 per hour.</p>',
    });

    const structuredEs = makeHtml({
      lang: 'es',
      body:
        '<h1>Política KFD Uso Comunitario de Instalaciones Escolares</h1>' +
        '<h2>Propósito</h2>' +
        '<p>La Junta permite el uso comunitario de las instalaciones según las normas de 2026.</p>' +
        '<h2>Tarifas</h2>' +
        '<table><thead><tr><th scope="col">Tipo</th><th scope="col">Tarifa</th></tr></thead>' +
        '<tbody><tr><td>Tarifa estándar</td><td>$50 por hora</td></tr></tbody></table>',
    });

    const res = TranslationKit.checkTranslationAccuracy(flattenedEn, structuredEs, 'es');
    expect(res.status).toBe('failed');
    const structFail = res.findings.find((f) => f.severity === 'fail' && f.code === 'structure-parity-mismatch');
    expect(structFail).toBeDefined();
    expect(structFail.sample).toEqual(
      expect.arrayContaining([
        'headings: source=1 vs translated=3',
        'tables: source=0 vs translated=1',
        'rows: source=0 vs translated=2',
      ])
    );

    // Matching heading + table structure clears structure-parity-mismatch cleanly
    const structuredEn = makeHtml({
      lang: 'en',
      body:
        '<h1>Policy KFD Community Use of School Facilities</h1>' +
        '<h2>Purpose</h2>' +
        '<p>The Board permits community use of facilities under section 2026 rules.</p>' +
        '<h2>Fees</h2>' +
        '<table><thead><tr><th scope="col">Type</th><th scope="col">Rate</th></tr></thead>' +
        '<tbody><tr><td>Standard rate</td><td>$50 per hour</td></tr></tbody></table>',
    });
    const fixedRes = TranslationKit.checkTranslationAccuracy(structuredEn, structuredEs, 'es');
    expect(fixedRes.findings.find((f) => f.code === 'structure-parity-mismatch')).toBeUndefined();
    expect(fixedRes.status).toBe('passed');
    expect(fixedRes.failCount).toBe(0);
  });
});

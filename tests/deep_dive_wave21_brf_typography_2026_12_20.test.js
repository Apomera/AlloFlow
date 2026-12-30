/**
 * Wave 21: Fallback UEB Grade 1 NABCC BRF typographic normalization and
 * honest NFD Latin diacritic simplification (matching document_exporters_module.js).
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(__dirname, '..');
const BundleExport = require('../desktop/mcp/remediation_bundle_export.cjs');

describe('Wave 21: Fallback BRF typography and diacritic honesty', () => {
  it('normalizes smart quotes, dashes, ellipsis, NBSP, bullets, and fractions without dropping them', () => {
    const res = BundleExport.fallbackTextToBrfWithStats(
      '“Hello,” she said—it’s 2026–2027…\u00A0•\u00A0½ cup\u00AD.'
    );
    expect(res.droppedCharacters).toBe(0);
    expect(res.diacriticsSimplified).toBe(0);
    expect(res.brf).toContain('8,hello10');
    expect(res.brf).toContain("it's");
    expect(res.brf).toContain('#bjbf-#bjbg444');
    expect(res.brf).toContain('#a_/#b');
  });

  it('simplifies Spanish accented letters to readable base letters while honestly reporting diacriticsSimplified and keeping ©/non-Latin dropped', async () => {
    const res = BundleExport.fallbackTextToBrfWithStats('Artículo educación niño © مرحبا');
    expect(res.diacriticsSimplified).toBe(3); // í, ó, ñ
    expect(res.brf).toContain(',articulo');
    expect(res.brf).toContain('educacion');
    expect(res.brf).toContain('nino');
    expect(res.droppedSample).toContain('©');
    expect(res.droppedCharacters).toBe(6); // © + 5 Arabic letters

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wave21-brf-'));
    try {
      const htmlPath = path.join(tmpDir, 'es.html');
      fs.writeFileSync(
        htmlPath,
        '<!DOCTYPE html><html lang="es"><head><title>ES</title></head><body><main><p>Artículo educación niño — “2026”.</p></main></body></html>',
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

  it('dramatically reduces dropped characters on real federal-corpus Spanish UDHR and USGS Water Cycle HTML', () => {
    const esHtml = fs.readFileSync(
      path.join(
        REPO_ROOT,
        'review_kits/federal-corpus-2026-12/remediated_documents/02_ohchr_udhr_spanish/01_ACCESSIBLE_HTML_PREFERRED.html'
      ),
      'utf8'
    );
    const usgsHtml = fs.readFileSync(
      path.join(
        REPO_ROOT,
        'review_kits/federal-corpus-2026-12/remediated_documents/13_usgs_water_cycle/01_ACCESSIBLE_HTML_PREFERRED.html'
      ),
      'utf8'
    );
    const esStats = BundleExport.fallbackTextToBrfWithStats(BundleExport.htmlToPlainTextForBraille(esHtml));
    const usgsStats = BundleExport.fallbackTextToBrfWithStats(BundleExport.htmlToPlainTextForBraille(usgsHtml));
    // Was 208 dropped on Spanish UDHR and 702 on USGS Water Cycle before Wave 21
    expect(esStats.diacriticsSimplified).toBe(208);
    expect(esStats.droppedCharacters).toBe(0);
    expect(usgsStats.droppedCharacters).toBeLessThan(400);
  });
});

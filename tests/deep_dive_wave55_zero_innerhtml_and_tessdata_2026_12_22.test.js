// Wave 55 tests: zero-innerHTML bilingual review editor + fail-closed offline tessdata manager.

import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const { injectBilingualReviewEditor, injectLanguageSwitcherBar } = require('../desktop/mcp/multilingual_translation_kit.cjs');
const {
  ALLOWED_TESSDATA_LANGS,
  TESSDATA_FAST_BASE_URL,
  MAX_PACK_BYTES,
  normalizeTessdataCode,
  validateTraineddataBuffer,
  listAvailableOcrPacks,
  resolveOcrTessdataPack,
} = require('../desktop/mcp/ocr_tessdata_manager.cjs');
const ocrRouting = require('../desktop/mcp/ocr_routing_policy.cjs');

function makeSyntheticTraineddata(totalBytes = 1024) {
  const buf = Buffer.alloc(totalBytes, 0);
  const entryCount = 4;
  const headerEnd = 4 + entryCount * 8;
  buf.writeInt32LE(entryCount, 0);
  buf.writeBigInt64LE(-1n, 4);
  buf.writeBigInt64LE(BigInt(headerEnd), 12);
  buf.writeBigInt64LE(-1n, 20);
  buf.writeBigInt64LE(BigInt(headerEnd + 64), 28);
  buf.write('ALLOFLOW_TEST_TESSDATA', headerEnd, 'ascii');
  return buf;
}

describe('Wave 55: Zero-innerHTML multilingual_translation_kit.cjs', () => {
  const srcHtml = [
    '<!DOCTYPE html><html lang="ar" dir="rtl"><head><title>Notice</title></head><body>',
    '<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main">Skip</a></nav>',
    '<main id="main"><h1>Notice</h1><p>Original paragraph.</p></main>',
    '</body></html>',
  ].join('\n');

  it('has zero .innerHTML occurrences anywhere in multilingual_translation_kit.cjs and parses cleanly in vm.Script', () => {
    const kitSrc = fs.readFileSync(path.resolve('desktop/mcp/multilingual_translation_kit.cjs'), 'utf8');
    expect(kitSrc).not.toMatch(/\.innerHTML\b/);

    const switched = injectLanguageSwitcherBar(srcHtml, {
      currentLang: 'ar',
      availableLangs: [
        { code: 'en', href: 'accessible_en.html' },
        { code: 'ar', href: 'accessible_ar.html' },
      ],
      pdfHref: 'tagged_ar.pdf',
    });
    const out = injectBilingualReviewEditor(switched, {
      currentLang: 'ar',
      sourceEnglishHref: 'accessible_en.html',
      docSlug: 'w55_test',
    });
    expect(out).not.toMatch(/\.innerHTML\b/);
    expect(out).toContain('document.importNode');
    expect(out).toContain('replaceChildren');
    expect(out).toContain('document.createElement');
    expect(out).toContain('textContent');

    const scMatch = out.match(/<script\b[^>]*data-allo-bi-js="1"[^>]*>([\s\S]*?)<\/script>/i);
    expect(scMatch).toBeTruthy();
    expect(() => new vm.Script(scMatch[1], { filename: 'bi-editor.js' })).not.toThrow();
  });

  it('executes scroll-sync compare pane, fallback, and attestation download safely via pure DOM (no XSS sinks)', async () => {
    const { JSDOM } = require('jsdom');
    const switched = injectLanguageSwitcherBar(srcHtml, {
      currentLang: 'ar',
      availableLangs: [
        { code: 'en', href: 'accessible_en.html' },
        { code: 'ar', href: 'accessible_ar.html' },
      ],
      pdfHref: 'tagged_ar.pdf',
    });
    const out = injectBilingualReviewEditor(switched, {
      currentLang: 'ar',
      sourceEnglishHref: 'accessible_en.html',
      docSlug: 'w55_test',
    });

    let capturedBlobText = '';
    const dom = new JSDOM(out, { runScripts: 'dangerously', url: 'https://example.local/accessible_ar.html' });
    const win = dom.window;
    // Stub fetch returning English HTML containing hostile script + onerror attribute + javascript: link
    win.fetch = async () => ({
      ok: true,
      text: async () => '<!DOCTYPE html><html><body><main><h1>English Ref</h1><p onclick="evil()">Safe text</p><script>window.__xss=1</script><a href="javascript:alert(1)">Link</a><img src="x" onerror="window.__xss=2" alt="ok"></main></body></html>',
    });
    win.URL.createObjectURL = () => 'blob:mock';
    win.URL.revokeObjectURL = () => {};
    const origBlob = win.Blob;
    win.Blob = class MockBlob extends origBlob {
      constructor(parts, opts) {
        super(parts, opts);
        capturedBlobText = parts.map(String).join('');
      }
    };
    win.HTMLAnchorElement.prototype.click = () => {};

    // Trigger Compare with English
    win.document.getElementById('allo-bi-en-btn').click();
    await new Promise((r) => setTimeout(r, 30));
    const enBody = win.document.getElementById('allo-bi-en-body');
    expect(enBody.textContent).toContain('English Ref');
    expect(enBody.querySelector('script')).toBeNull();
    expect(enBody.querySelector('[onclick]')).toBeNull();
    expect(enBody.querySelector('[onerror]')).toBeNull();
    expect(enBody.querySelector('a').hasAttribute('href')).toBe(false);
    expect(win.__xss).toBeUndefined();

    // Trigger edit + signed HTML download with hostile reviewer name/notes
    win.document.getElementById('allo-bi-toggle').click();
    const p = win.document.querySelector('main p');
    p.textContent = 'Edited paragraph <img src=x onerror=alert(1)>';
    win.document.getElementById('allo-bi-name').value = '<script>alert(1)</script>Tester';
    win.document.getElementById('allo-bi-notes').value = 'Checked <b>all</b>';
    win.document.getElementById('allo-bi-dl-html').click();

    expect(capturedBlobText).toContain('Bilingual Review Record');
    expect(capturedBlobText).not.toContain('<script>alert(1)</script>');
    expect(capturedBlobText).toContain('&lt;script&gt;alert(1)&lt;/script&gt;Tester');
    expect(capturedBlobText).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(capturedBlobText).toContain('Exact Wording Changes (1)');
    dom.window.close();
  });

  it('renders pure-DOM fallback link cleanly when fetch fails', async () => {
    const { JSDOM } = require('jsdom');
    const out = injectBilingualReviewEditor(srcHtml, {
      currentLang: 'es',
      sourceEnglishHref: 'accessible_en.html',
      docSlug: 'w55_fb',
    });
    const dom = new JSDOM(out, { runScripts: 'dangerously', url: 'https://example.local/accessible_es.html' });
    dom.window.fetch = async () => { throw new Error('offline'); };
    dom.window.document.getElementById('allo-bi-en-btn').click();
    await new Promise((r) => setTimeout(r, 20));
    const link = dom.window.document.querySelector('#allo-bi-en-body a');
    expect(link).toBeTruthy();
    expect(link.getAttribute('href')).toBe('accessible_en.html');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    dom.window.close();
  });
});

describe('Wave 55: Offline allowlisted tessdata_fast manager', () => {
  it('re-exports helpers through ocr_routing_policy.cjs and pins the 12 allowlisted languages', () => {
    expect(ocrRouting.resolveOcrTessdataPack).toBe(resolveOcrTessdataPack);
    expect(ocrRouting.listAvailableOcrPacks).toBe(listAvailableOcrPacks);
    expect(ALLOWED_TESSDATA_LANGS).toEqual([
      'eng', 'ara', 'khm', 'fas', 'urd', 'vie', 'spa', 'fra', 'por', 'som', 'heb', 'chi_sim',
    ]);
    expect(TESSDATA_FAST_BASE_URL).toBe('https://github.com/tesseract-ocr/tessdata_fast/raw/main');
    expect(MAX_PACK_BYTES).toBe(20 * 1024 * 1024);
    expect(normalizeTessdataCode('../etc/passwd')).toBeNull();
    expect(normalizeTessdataCode('eng/../../evil')).toBeNull();
    expect(normalizeTessdataCode('jpn')).toBeNull();
    expect(normalizeTessdataCode('km')).toBe('khm');
    expect(normalizeTessdataCode('zh-Hans')).toBe('chi_sim');
  });

  it('resolves env > bundled > cache offline and never downloads by default', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-tess-w55-'));
    const envDir = path.join(tmp, 'env');
    const bundledDir = path.join(tmp, 'bundled');
    const cacheDir = path.join(tmp, 'cache');
    fs.mkdirSync(envDir);
    fs.mkdirSync(bundledDir);
    fs.mkdirSync(cacheDir);

    try {
      const envPack = makeSyntheticTraineddata(1024);
      const bundledPack = makeSyntheticTraineddata(1200);
      const cachePack = makeSyntheticTraineddata(1400);
      fs.writeFileSync(path.join(envDir, 'ara.traineddata'), envPack);
      fs.writeFileSync(path.join(bundledDir, 'ara.traineddata'), bundledPack);
      fs.writeFileSync(path.join(cacheDir, 'ara.traineddata'), cachePack);
      fs.writeFileSync(path.join(bundledDir, 'fas.traineddata'), bundledPack);
      fs.writeFileSync(path.join(cacheDir, 'khm.traineddata'), cachePack);

      // Priority 1: env beats bundled & cache
      const rEnv = await resolveOcrTessdataPack('ara', { envDir, bundledDir, cacheDir });
      expect(rEnv).toMatchObject({ ok: true, found: true, lang: 'ara', source: 'env', bytes: 1024, networkUsed: false });

      // Priority 2: bundled
      const rBun = await resolveOcrTessdataPack('fa', { envDir, bundledDir, cacheDir });
      expect(rBun).toMatchObject({ ok: true, found: true, lang: 'fas', source: 'bundled', bytes: 1200, networkUsed: false });

      // Priority 3: cache
      const rCache = await resolveOcrTessdataPack('khm', { envDir, bundledDir, cacheDir });
      expect(rCache).toMatchObject({ ok: true, found: true, lang: 'khm', source: 'cache', bytes: 1400, networkUsed: false });

      // Offline fail-closed (default allowDownload: false) — never calls fetch
      let fetchCalled = false;
      const rMiss = await resolveOcrTessdataPack('urd', {
        envDir,
        bundledDir,
        cacheDir,
        fetchImpl: async () => { fetchCalled = true; throw new Error('should not fetch'); },
      });
      expect(rMiss).toMatchObject({ ok: false, found: false, reason: 'PACK_NOT_FOUND_OFFLINE', networkUsed: false });
      expect(fetchCalled).toBe(false);

      // Real bundled vendor eng.traineddata.gz resolves cleanly
      const rRealEng = await resolveOcrTessdataPack('eng', { envDir, cacheDir });
      expect(rRealEng).toMatchObject({ ok: true, found: true, lang: 'eng', source: 'bundled', format: 'traineddata.gz', networkUsed: false });

      // listAvailableOcrPacks returns exact local set without network
      const listing = listAvailableOcrPacks({ envDir, bundledDir, cacheDir });
      expect(listing.availableLocalTesseractLangs).toEqual(['ara', 'khm', 'fas']);
      expect(listing.networkUsed).toBe(false);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('fetches atomically ONLY when allowDownload: true, enforces size/magic/student-record guards', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-tess-dl-w55-'));
    const emptyDir = path.join(tmp, 'empty');
    const cacheDir = path.join(tmp, 'cache');
    fs.mkdirSync(emptyDir);
    fs.mkdirSync(cacheDir);

    try {
      // Student records hard-block downloads even with allowDownload: true
      const rFerpa = await resolveOcrTessdataPack('khm', {
        envDir: emptyDir,
        bundledDir: emptyDir,
        cacheDir,
        allowDownload: true,
        containsStudentRecords: true,
        fetchImpl: async () => { throw new Error('must not fetch'); },
      });
      expect(rFerpa).toMatchObject({ ok: false, reason: 'DOWNLOAD_BLOCKED_STUDENT_RECORDS', networkUsed: false });

      // Reject HTML error body disguised as 200 OK
      const rBadMagic = await resolveOcrTessdataPack('khm', {
        envDir: emptyDir,
        bundledDir: emptyDir,
        cacheDir,
        allowDownload: true,
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          url: `${TESSDATA_FAST_BASE_URL}/khm.traineddata`,
          headers: new Map(),
          arrayBuffer: async () => Buffer.from('<html>Not Found</html>'.repeat(30)),
        }),
      });
      expect(rBadMagic).toMatchObject({ ok: false, reason: 'INVALID_TRAINEDDATA_HEADER' });
      expect(fs.readdirSync(cacheDir)).toEqual([]);

      // Reject disallowed redirect host
      const rBadHost = await resolveOcrTessdataPack('khm', {
        envDir: emptyDir,
        bundledDir: emptyDir,
        cacheDir,
        allowDownload: true,
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          url: 'https://evil.example/khm.traineddata',
          headers: new Map(),
          arrayBuffer: async () => makeSyntheticTraineddata(1024),
        }),
      });
      expect(rBadHost).toMatchObject({ ok: false, reason: 'DISALLOWED_DOWNLOAD_HOST' });

      // Reject oversized content-length
      const rBig = await resolveOcrTessdataPack('khm', {
        envDir: emptyDir,
        bundledDir: emptyDir,
        cacheDir,
        allowDownload: true,
        maxBytes: 2048,
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          url: `${TESSDATA_FAST_BASE_URL}/khm.traineddata`,
          headers: { get: (k) => (k.toLowerCase() === 'content-length' ? '4096' : null) },
          arrayBuffer: async () => makeSyntheticTraineddata(4096),
        }),
      });
      expect(rBig).toMatchObject({ ok: false, reason: 'PACK_EXCEEDS_MAX_BYTES' });

      // Successful atomic write + subsequent cache hit offline
      const validBuf = makeSyntheticTraineddata(1536);
      expect(validateTraineddataBuffer(validBuf).valid).toBe(true);
      let seenUrl = '';
      const rDl = await resolveOcrTessdataPack('khm', {
        envDir: emptyDir,
        bundledDir: emptyDir,
        cacheDir,
        allowDownload: true,
        fetchImpl: async (url) => {
          seenUrl = url;
          return {
            ok: true,
            status: 200,
            url: 'https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/main/khm.traineddata',
            headers: { get: () => String(validBuf.length) },
            arrayBuffer: async () => validBuf,
          };
        },
      });
      expect(seenUrl).toBe(`${TESSDATA_FAST_BASE_URL}/khm.traineddata`);
      expect(rDl).toMatchObject({ ok: true, found: true, lang: 'khm', source: 'downloaded', bytes: 1536, networkUsed: true });
      expect(fs.readdirSync(cacheDir)).toEqual(['khm.traineddata']);

      const rCached = await resolveOcrTessdataPack('khm', { envDir: emptyDir, bundledDir: emptyDir, cacheDir });
      expect(rCached).toMatchObject({ ok: true, found: true, source: 'cache', networkUsed: false, sha256: rDl.sha256 });
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

// @vitest-environment jsdom
// Wave 116 (2026-12-03):
// - Starter Pack Library card bundled language/RTL badges ([data-pack-langs-cue]) + Vocabulary quick-print worked-example parity
// - 100% (17/17) maker & screener Copy summary Check-integrity parity (packets-cat.js & packets-sound-check.js)
// - Humanized Practice supports & worked-example visibility in Collect by Sealed QR (packets-qr.js) with zero localStorage writes
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

async function until(fn, timeoutMs = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function mountPage(htmlFile, { serveLocalJson = false } = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  const copied = [];
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.URL.createObjectURL = () => 'blob:w116-preview';
  w.URL.revokeObjectURL = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = (url) => {
    const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.\//, '');
    if (serveLocalJson && rel && existsSync(path.join(ROOT, rel))) {
      const txt = read(rel);
      return Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(txt), json: () => Promise.resolve(JSON.parse(txt)) });
    }
    return Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
  };
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: (txt) => { copied.push(String(txt)); return Promise.resolve(); } },
  });
  for (const s of scripts) {
    if (!s || /^https?:/.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, copied };
}

describe('Wave 116: Packs RTL Badges & Vocab Quick-Print, 17/17 Copy Summary Parity, and Sealed QR Supports', () => {
  it('renders bundled language & RTL cues on Starter Pack cards and includes Practice worked examples on Vocabulary quick-print worksheets', () => {
    const { w, d } = mountPage('packets-packs.html');

    // ES + AR (RTL) kit card shows both exact glossary cue and ES + AR (RTL) badge
    const aacCard = d.querySelector('[data-pack-id="oer_aac_core_16"]');
    expect(aacCard.querySelector('[data-pack-glossary-cue="6"]').textContent).toBe('6-term glossary');
    const aacLangCue = aacCard.querySelector('[data-pack-langs-cue="es,ar"]');
    expect(aacLangCue).not.toBeNull();
    expect(aacLangCue.textContent).toBe('ES + AR (RTL)');
    expect(aacLangCue.getAttribute('data-pack-rtl')).toBe('1');

    // 10-language kit card shows compact multi-language RTL badge
    const multiLangCue = d.querySelector('[data-pack-id="oer_multilingual_family_kit"] [data-pack-langs-cue]');
    expect(multiLangCue).not.toBeNull();
    expect(multiLangCue.textContent).toBe('10 home languages (RTL)');
    expect(multiLangCue.getAttribute('data-pack-rtl')).toBe('1');

    // Pinned Spanish-only kit shows ES without RTL attribute
    const esOnlyCue = d.querySelector('[data-pack-id="oer_manip_fractions_g45"] [data-pack-langs-cue="es"]');
    expect(esOnlyCue).not.toBeNull();
    expect(esOnlyCue.textContent).toBe('ES');
    expect(esOnlyCue.getAttribute('data-pack-rtl')).toBeNull();

    // English-only kit has no language cue
    expect(d.querySelector('[data-pack-id="oer_math_facts_make10_k2"] [data-pack-langs-cue]')).toBeNull();

    // All 3 Vocabulary Starter Pack quick-print worksheets include Practice Worked Example Reference + bilingual glossary
    for (const id of ['oer_vocab_tier2_g35', 'oer_vocab_el_school_g612', 'oer_vocab_el_life_work_g912']) {
      const ws = w.AlloPacketPacks.buildPackWorksheetHtml(id);
      expect(ws, `${id} worked example`).toContain('data-paper-examples="1"');
      expect(ws, `${id} heading`).toContain('Worked Example Reference (Practice)');
      expect(ws, `${id} glossary`).toContain('data-bilingual-glossary="1"');
    }
  });

  it('achieves 100% (17/17) maker & screener Copy summary Check-integrity/scaffold parity including live Sound Check and Word Reading CAT', async () => {
    const makerFiles = readdirSync(ROOT).filter((f) => /^packets-[a-z-]+\.js$/.test(f));
    const withCopy = makerFiles.filter((f) => /copy-summary/.test(read(f)));
    expect(withCopy.length).toBeGreaterThanOrEqual(17);
    const missing = withCopy.filter((f) => !/worked[- ]example|How-to-Use|Check integrity/i.test(read(f)));
    expect(missing).toEqual([]);

    // 1. Live Sound Skills Check
    const sc = mountPage('packets-sound-check.html');
    sc.d.getElementById('sc-adj').value = 'Alpine';
    sc.d.getElementById('sc-animal').value = 'Badger';
    sc.d.getElementById('sc-begin').click();
    await until(() => !sc.d.getElementById('sc-run').hidden);
    sc.d.getElementById('sc-btn-quick').click();
    sc.d.getElementById('sc-stop').click();
    await until(() => !sc.d.getElementById('sc-done').hidden);
    sc.d.getElementById('sc-copy-summary').click();
    await until(() => sc.copied.length === 1);
    expect(sc.copied[0]).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted during adaptive screening.');

    // 2. Live Word Reading CAT
    const cat = mountPage('packets-cat.html', { serveLocalJson: true });
    await until(() => !cat.d.getElementById('cat-begin').disabled);
    const adultRadio = cat.d.querySelector('input[name="cat-mode"][value="adult"]');
    adultRadio.checked = true;
    adultRadio.dispatchEvent(new cat.w.Event('change', { bubbles: true }));
    cat.d.getElementById('cat-adj').value = 'Calm';
    cat.d.getElementById('cat-animal').value = 'Fox';
    cat.d.getElementById('cat-begin').click();
    await until(() => !cat.d.getElementById('cat-run').hidden);
    cat.d.getElementById('cat-btn-quick').click();
    cat.d.getElementById('cat-stop').click();
    await until(() => !cat.d.getElementById('cat-done').hidden);
    cat.d.getElementById('cat-copy-summary').click();
    await until(() => cat.copied.length === 1);
    expect(cat.copied[0]).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted during adaptive screening.');
  });

  it('displays humanized Practice supports & worked-example counts in Collect by Sealed QR table, details, and Copy scan summary with zero localStorage writes', async () => {
    const { w, d, copied } = mountPage('packets-qr.html');

    // Generate ephemeral teacher key in tab and read public key
    const makeBtn = d.getElementById('make-key');
    expect(makeBtn).toBeTruthy();
    makeBtn.click();
    await until(() => ((d.getElementById('key-pub') && d.getElementById('key-pub').value) || '').startsWith('AFPK'));
    const pubKeyEl = d.getElementById('key-pub');
    const pubKey = String(pubKeyEl.value || '').trim();
    expect(pubKey).toMatch(/^AFPK/);

    // Seal a real Practice result carrying workedExample, hints, and bilingualBridge supports
    const resultPayload = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'w116-qr-prac',
      revision: '1',
      lessonTitle: 'Fraction Practice',
      learnerName: 'CobaltHawk5',
      sessionId: 'w116-qr-s1',
      packet: { mode: 'practice' },
      activityTitles: { manip_fractions: 'Fractions' },
      startedLocal: '2026-12-03T13:00:00-05:00',
      finishedLocal: '2026-12-03T13:04:00-05:00',
      durationMs: 240000,
      summary: { items: 2, done: 2, firstTry: 2, afterRetry: 0, missed: 0, practised: 0 },
      items: [
        { n: 1, itemId: 'f1', activity: 'manip_fractions', word: '1/2 vs 1/3', target: '1/2', responses: ['1/2'], attempts: 1, correct: true, firstTry: true, done: true, ms: 5000, supports: { workedExample: 2, hints: 1, bilingualBridge: 1 } },
        { n: 2, itemId: 'f2', activity: 'manip_fractions', word: '2/3 vs 1/4', target: '2/3', responses: ['2/3'], attempts: 1, correct: true, firstTry: true, done: true, ms: 4000, supports: {} },
      ],
    };
    const sealed = w.AlloPacketQrCrypto.sealResult(resultPayload, pubKey);
    expect(sealed && sealed.code).toMatch(/^AFQR/);

    d.getElementById('code-input').value = sealed.code;
    d.getElementById('code-add').click();
    expect(await until(() => !d.getElementById('collected-wrap').hidden && !!d.querySelector('[data-qr-row-supports="1"]'))).toBe(true);

    const rowSup = d.querySelector('[data-qr-row-supports="1"]').textContent;
    expect(rowSup).toContain('Worked example (2)');
    expect(rowSup).toContain('Worked hint (1)');
    expect(rowSup).toContain('Bilingual bridge (1)');
    expect(rowSup).not.toContain('workedExample');

    const detailTxt = [...d.querySelectorAll('.qr-row-detail-list li')].map((li) => li.textContent).join('\n');
    expect(detailTxt).toContain('Supports used: Worked example (2), Worked hint (1), Bilingual bridge (1)');

    d.getElementById('copy-collected-summary').click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('CobaltHawk5');
    expect(copied[0]).toContain('Supports: Worked example (2), Worked hint (1), Bilingual bridge (1)');

    // Zero localStorage persistence of scanned results
    expect(w.localStorage.length).toBe(0);
  });
});

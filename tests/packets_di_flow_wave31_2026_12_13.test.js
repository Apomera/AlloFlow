// Wave 31 Direct Instruction flow enhancements (2026-12-13):
// Live On-Screen Literacy Teach-Studio bridges across Literacy Screeners, CBM, and Word Cards:
// 1) Adaptive Word Reading Screener (packets-cat.js): teacher-only Teach spelling live &
//    Word-chaining live on missed words + Teach fluency live when all checked steps are solid,
//    carrying learner code name and strictly hidden in Student mode.
// 2) Sound Skills Check (packets-sound-check.js): teacher-only Teach spelling live &
//    Word-chaining live on missed words + Teach fluency live when all checked levels are solid,
//    carrying learner code name and strictly hidden in Student mode.
// 3) Literacy CBM (packets-literacy-cbm.js): ORF mounts Teach fluency live (+ Teach vocab live
//    & Teach spelling live on missed words); NWF mounts Teach spelling live & Word-chaining live
//    on missed words; LNF/RAN keep all word/fluency live links hidden; all carry learner code.
// 4) Word Cards & Projector (packets-present-export.js): mounts #pe-open-vocab-live and
//    #pe-open-spelling-live filtered strictly to single words, blocked in Check mode.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, timeout = 8000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const v = fn();
    if (v) return v;
    await wait(25);
  }
  return fn();
}

describe('Wave 31 Screener, CBM & Word-Card Live Teach-Studio Bridges (2026-12-13)', () => {
  it('mounts teacher-only live Teach-Studio bridges in Adaptive Word Reading Screener (packets-cat.js) and hides them in Student mode', async () => {
    const dom = new JSDOM(read('packets-cat.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-cat.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.requestAnimationFrame = (cb) => { cb(); return 0; };
    const indexJson = read('packets_cat_pools/index.json');
    const poolRaw = JSON.parse(read('packets_cat_pools/pool-01.json'));
    poolRaw.items.forEach((it) => { it.audio = ''; });
    const poolJson = JSON.stringify(poolRaw);
    w.fetch = async (url) => {
      const u = String(url || '');
      const body = u.includes('index.json') ? indexJson : poolJson;
      return { ok: true, status: 200, json: async () => JSON.parse(body), text: async () => body };
    };
    w.Audio = class MockAudio { play() { return Promise.resolve(); } pause() {} addEventListener() {} removeEventListener() {} };
    w.URL.createObjectURL = () => 'blob:cat-w31';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await waitUntil(() => d.getElementById('cat-begin') && !d.getElementById('cat-begin').disabled);

    d.getElementById('cat-adj').value = 'Alpine';
    d.getElementById('cat-animal').value = 'Fox';
    const adultRadio = d.querySelector('input[name="cat-mode"][value="adult"]');
    adultRadio.checked = true;
    adultRadio.dispatchEvent(new w.Event('change', { bubbles: true }));

    // A) Teacher mode with 2+ missed words -> Teach spelling live + Word-chaining live with learner code
    d.getElementById('cat-begin').click();
    await waitUntil(() => !d.getElementById('cat-run').hidden);
    for (let i = 0; i < 6; i++) {
      if (!d.getElementById('cat-done').hidden) break;
      d.getElementById('cat-btn-missed').click();
    }
    if (d.getElementById('cat-done').hidden) d.getElementById('cat-stop').click();
    await waitUntil(() => !d.getElementById('cat-done').hidden);

    const spLink = d.querySelector('[data-cat-spelling-live="1"]');
    const chLink = d.querySelector('[data-cat-chain-live="1"]');
    expect(spLink).not.toBeNull();
    expect(spLink.getAttribute('href')).toContain('packets-spelling-teach.html#words=');
    expect(spLink.getAttribute('href')).toContain('&learners=Alpine%20Fox');
    expect(chLink).not.toBeNull();
    expect(chLink.getAttribute('href')).toContain('packets-chain-teach.html#words=');
    expect(chLink.getAttribute('href')).toContain('&learners=Alpine%20Fox');

    // B) Teacher mode all solid & quick from Step 8 -> Teach fluency live with learner code
    d.getElementById('cat-restart').click();
    if (!d.getElementById('cat-done').hidden) d.getElementById('cat-restart').click();
    await waitUntil(() => !d.getElementById('cat-setup').hidden);
    d.getElementById('cat-adj').value = 'Bold';
    d.getElementById('cat-animal').value = 'Owl';
    d.getElementById('cat-start').value = '8';
    adultRadio.checked = true;
    d.getElementById('cat-begin').click();
    await waitUntil(() => !d.getElementById('cat-run').hidden);
    for (let i = 0; i < 20; i++) {
      if (!d.getElementById('cat-done').hidden) break;
      d.getElementById('cat-btn-quick').click();
    }
    if (d.getElementById('cat-done').hidden) d.getElementById('cat-stop').click();
    await waitUntil(() => !d.getElementById('cat-done').hidden);

    const flLink = d.querySelector('[data-cat-fluency-live="1"]');
    expect(flLink).not.toBeNull();
    expect(flLink.getAttribute('href')).toBe('packets-fluency-teach.html#learners=Bold%20Owl');

    // C) Student mode -> zero live Teach-Studio links shown
    d.getElementById('cat-restart').click();
    if (!d.getElementById('cat-done').hidden) d.getElementById('cat-restart').click();
    await waitUntil(() => !d.getElementById('cat-setup').hidden);
    d.getElementById('cat-adj').value = 'Calm';
    d.getElementById('cat-animal').value = 'Deer';
    const stuRadio = d.querySelector('input[name="cat-mode"][value="student"]');
    stuRadio.checked = true;
    stuRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('cat-begin').click();
    await waitUntil(() => !d.getElementById('cat-run').hidden);
    d.getElementById('cat-stop').click();
    await wait(750);
    d.getElementById('cat-stop').click();
    await waitUntil(() => !d.getElementById('cat-done').hidden);
    expect(d.querySelector('[data-cat-spelling-live="1"]')).toBeNull();
    expect(d.querySelector('[data-cat-chain-live="1"]')).toBeNull();
    expect(d.querySelector('[data-cat-fluency-live="1"]')).toBeNull();
  });

  it('mounts teacher-only live Teach-Studio bridges in Sound Skills Check (packets-sound-check.js) and hides them in Student mode', async () => {
    const dom = new JSDOM(read('packets-sound-check.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-sound-check.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.Audio = class MockAudio { play() { return Promise.resolve(); } pause() {} addEventListener() {} removeEventListener() {} };
    w.URL.createObjectURL = () => 'blob:sc-w31';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    d.getElementById('sc-adj').value = 'Alpine';
    d.getElementById('sc-animal').value = 'Fox';
    const adultRadio = d.querySelector('input[name="sc-mode"][value="adult"]');
    adultRadio.checked = true;
    adultRadio.dispatchEvent(new w.Event('change', { bubbles: true }));

    // A) Missed words in adult mode -> #sc-spelling-live and #sc-chain-live visible with learner code
    d.getElementById('sc-begin').click();
    await waitUntil(() => !d.getElementById('sc-run').hidden);
    for (let i = 0; i < 6; i++) {
      if (!d.getElementById('sc-done').hidden) break;
      d.getElementById('sc-btn-missed').click();
    }
    if (d.getElementById('sc-done').hidden) d.getElementById('sc-stop').click();
    await waitUntil(() => !d.getElementById('sc-done').hidden);

    const spLink = d.getElementById('sc-spelling-live');
    const chLink = d.getElementById('sc-chain-live');
    expect(spLink && !spLink.hidden).toBe(true);
    expect(spLink.getAttribute('href')).toContain('packets-spelling-teach.html#words=');
    expect(spLink.getAttribute('href')).toContain('&learners=Alpine%20Fox');
    expect(chLink && !chLink.hidden).toBe(true);
    expect(chLink.getAttribute('href')).toContain('packets-chain-teach.html#words=');
    expect(chLink.getAttribute('href')).toContain('&learners=Alpine%20Fox');

    // B) All solid & quick from Level 7 -> Teach fluency live visible
    d.getElementById('sc-restart').click();
    if (!d.getElementById('sc-done').hidden) d.getElementById('sc-restart').click();
    await waitUntil(() => !d.getElementById('sc-setup').hidden);
    d.getElementById('sc-adj').value = 'Bold';
    d.getElementById('sc-animal').value = 'Owl';
    d.getElementById('sc-start').value = '7';
    adultRadio.checked = true;
    d.getElementById('sc-begin').click();
    await waitUntil(() => !d.getElementById('sc-run').hidden);
    for (let i = 0; i < 20; i++) {
      if (!d.getElementById('sc-done').hidden) break;
      d.getElementById('sc-btn-quick').click();
    }
    if (d.getElementById('sc-done').hidden) d.getElementById('sc-stop').click();
    await waitUntil(() => !d.getElementById('sc-done').hidden);

    const flLink = d.querySelector('[data-sc-fluency-live="1"]');
    expect(flLink).not.toBeNull();
    expect(flLink.getAttribute('href')).toBe('packets-fluency-teach.html#learners=Bold%20Owl');

    // C) Student mode -> strictly hidden
    d.getElementById('sc-restart').click();
    if (!d.getElementById('sc-done').hidden) d.getElementById('sc-restart').click();
    await waitUntil(() => !d.getElementById('sc-setup').hidden);
    d.getElementById('sc-adj').value = 'Calm';
    d.getElementById('sc-animal').value = 'Deer';
    const stuRadio = d.querySelector('input[name="sc-mode"][value="student"]');
    stuRadio.checked = true;
    stuRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('sc-begin').click();
    await waitUntil(() => !d.getElementById('sc-run').hidden);
    d.getElementById('sc-stop').click();
    await wait(750);
    d.getElementById('sc-stop').click();
    await waitUntil(() => !d.getElementById('sc-done').hidden);
    expect(d.getElementById('sc-spelling-live').hidden).toBe(true);
    expect(d.getElementById('sc-chain-live').hidden).toBe(true);
    expect(d.querySelector('[data-sc-fluency-live="1"]')).toBeNull();
  });

  it('mounts measure-aware live Teach-Studio links with learner code in Literacy CBM (packets-literacy-cbm.js)', async () => {
    const dom = new JSDOM(read('packets-literacy-cbm.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-literacy-cbm.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:cbm-w31';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    await wait(40);

    const learnerIn = d.getElementById('f-lit-learner');
    learnerIn.value = 'Blue Jay';
    learnerIn.dispatchEvent(new w.Event('input', { bubbles: true }));

    // A) ORF with 2 missed words -> Teach fluency live + Teach vocab live + Teach spelling live (no Word-chaining)
    const kindSel = d.getElementById('f-lit-kind');
    kindSel.value = 'ORF';
    kindSel.dispatchEvent(new w.Event('change'));
    await wait(30);
    const orfBtns = [...d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]')];
    expect(orfBtns.length).toBeGreaterThan(4);
    orfBtns[0].click();
    orfBtns[1].click();
    await wait(25);

    expect(d.getElementById('lit-cbm-fluency-live').hidden).toBe(false);
    expect(d.getElementById('lit-cbm-fluency-live').getAttribute('href')).toBe('packets-fluency-teach.html#learners=Blue%20Jay');
    expect(d.getElementById('lit-cbm-vocab-live').hidden).toBe(false);
    expect(d.getElementById('lit-cbm-vocab-live').getAttribute('href')).toContain('packets-vocab-teach.html#words=');
    expect(d.getElementById('lit-cbm-vocab-live').getAttribute('href')).toContain('&learners=Blue%20Jay');
    expect(d.getElementById('lit-cbm-spelling-live').hidden).toBe(false);
    expect(!d.getElementById('lit-cbm-chain-live') || d.getElementById('lit-cbm-chain-live').hidden).toBe(true);

    // B) NWF with 2 missed words -> Teach spelling live + Word-chaining live (fluency & vocab hidden)
    kindSel.value = 'NWF';
    kindSel.dispatchEvent(new w.Event('change'));
    await wait(30);
    const nwfBtns = [...d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]')];
    nwfBtns[0].click();
    nwfBtns[1].click();
    await wait(25);

    expect(d.getElementById('lit-cbm-spelling-live').hidden).toBe(false);
    expect(d.getElementById('lit-cbm-spelling-live').getAttribute('href')).toContain('packets-spelling-teach.html#words=');
    expect(d.getElementById('lit-cbm-chain-live').hidden).toBe(false);
    expect(d.getElementById('lit-cbm-chain-live').getAttribute('href')).toContain('packets-chain-teach.html#words=');
    expect(d.getElementById('lit-cbm-chain-live').getAttribute('href')).toContain('&learners=Blue%20Jay');
    expect(d.getElementById('lit-cbm-fluency-live').hidden).toBe(true);
    expect(d.getElementById('lit-cbm-vocab-live').hidden).toBe(true);

    // C) LNF -> all 4 word/fluency live links hidden
    kindSel.value = 'LNF';
    kindSel.dispatchEvent(new w.Event('change'));
    await wait(30);
    expect(d.getElementById('lit-cbm-fluency-live').hidden).toBe(true);
    expect(d.getElementById('lit-cbm-vocab-live').hidden).toBe(true);
    expect(d.getElementById('lit-cbm-spelling-live').hidden).toBe(true);
    expect(d.getElementById('lit-cbm-chain-live').hidden).toBe(true);
  });

  it('mounts Check-safe single-word Teach vocab live & Teach spelling live buttons in Word Cards (packets-present-export.js)', async () => {
    async function bootPresent(hash) {
      const dom = new JSDOM(read('packets-present-export.html'), {
        runScripts: 'outside-only',
        pretendToBeVisual: true,
        url: 'https://packets.test/packets-present-export.html' + hash,
      });
      const w = dom.window, d = w.document;
      opened.push(w);
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      w.URL.createObjectURL = () => 'blob:pe-w31';
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = function () {};
      w.HTMLElement.prototype.scrollIntoView = function () {};
      for (const s of [...d.querySelectorAll('script[src]')]) {
        const src = s.getAttribute('src');
        if (src) w.eval(read(src));
      }
      await wait(40);
      return { w, d, api: w.AlloPacketsPresentExport };
    }

    // Practice deck with mixed single + multi-word terms -> single-word filtered hrefs & buttons mounted
    const prac = await bootPresent('#words=habitat,water%20cycle,predator');
    expect(prac.d.getElementById('pe-open-vocab-live')).not.toBeNull();
    expect(prac.d.getElementById('pe-open-spelling-live')).not.toBeNull();
    expect(prac.api.buildVocabLiveHref()).toBe('packets-vocab-teach.html#words=habitat%2Cpredator');
    expect(prac.api.buildSpellingLiveHref()).toBe('packets-spelling-teach.html#words=habitat%2Cpredator');
    expect(prac.api.openInVocabLive()).toBe('packets-vocab-teach.html#words=habitat%2Cpredator');
    expect(prac.api.openInSpellingLive()).toBe('packets-spelling-teach.html#words=habitat%2Cpredator');

    // Check mode -> strictly blocked
    const chk = await bootPresent('#words=habitat,predator&check-mode');
    expect(chk.api.openInVocabLive()).toBe(false);
    expect(chk.api.openInSpellingLive()).toBe(false);
  });

  it('preserves browser-safe regex invariants across Wave 31 files', () => {
    for (const rel of ['packets-cat.js', 'packets-sound-check.js', 'packets-literacy-cbm.js', 'packets-present-export.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
  });
});

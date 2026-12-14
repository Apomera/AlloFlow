// Wave 30 Direct Instruction flow enhancements (2026-12-13):
// Live On-Screen Literacy Teach-Studio DI bridges across Phonics, Choice/Sort/Write, Maze,
// Read-Along live Teacher DI script, Activity Compiler, and Picture Manager:
// 1) Phonics Maker (packets-make.js): Practice-only Teach spelling live (#words=...) and
//    Word-chaining live (#words=..., >=2 single words) in #ws-preteach-links, hidden in Check mode.
// 2) Choice, Sort & Write (packets-choice.js) + Maze (packets-maze.js): Practice-only Teach vocab
//    live, Teach sentences live (Tiered Writing / Choice Board with writing), and Teach fluency
//    live (Maze), strictly hidden in Check/probe mode.
// 3) Read-Along live Teacher DI script (packets-read-along.js): missed single words mount
//    Teach vocab live and Teach spelling live follow-up links alongside Blend missed words.
// 4) Activity Compiler (packets-compile.js) + Picture Manager (packets-pictures.js): Practice-only
//    Teach vocab live, Teach sentences live (writing), and saved-word live Vocab/Spelling bridges
//    filtering strictly to single words so multi-word phrases are never space-mangled.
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

describe('Wave 30 Live Teach-Studio DI Bridges (2026-12-13)', () => {
  it('mounts Practice-only Teach spelling live & Word-chaining live in Phonics (packets-make.js) and hides them in Check mode', async () => {
    const dom = new JSDOM(read('packets-make.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-make.html#rehearse=ship,chat,thin,shop',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:w30-make';
    w.URL.revokeObjectURL = () => {};
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.fetch = async () => ({ ok: false, status: 404, headers: { get: () => null }, text: async () => '' });
    const scripts = [...d.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
    for (const src of scripts.filter((s) => s !== 'packets-make.js')) w.eval(read(src));
    w.eval(read('packets-make.js'));

    await waitUntil(() => d.getElementById('loading') && d.getElementById('loading').hidden, 10000);
    const bar = await waitUntil(() => {
      const el = d.getElementById('ws-preteach-links');
      return el && !el.hidden ? el : null;
    }, 6000);
    expect(bar).not.toBeNull();
    expect(bar.querySelector('[data-ws-preteach-spelling="1"]').getAttribute('href')).toBe('packets-spelling-teach.html#words=ship%2Cchat%2Cthin%2Cshop');
    expect(bar.querySelector('[data-ws-preteach-chain="1"]').getAttribute('href')).toBe('packets-chain-teach.html#words=ship%2Cchat%2Cthin%2Cshop');

    // Switch to Check mode -> strictly hidden
    const checkRadio = d.querySelector('input[name="help-mode"][value="check"]');
    checkRadio.checked = true;
    checkRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(40);
    expect(d.getElementById('ws-preteach-links').hidden).toBe(true);
  });

  it('mounts Practice-only live Teach-Studio links in Choice/Write (packets-choice.js) and Maze (packets-maze.js) and hides in Check mode', async () => {
    async function bootChoice(hash) {
      const dom = new JSDOM(read('packets-choice.html'), {
        runScripts: 'outside-only',
        pretendToBeVisual: true,
        url: 'https://packets.test/packets-choice.html' + hash,
      });
      const w = dom.window, d = w.document;
      opened.push(w);
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
      w.HTMLElement.prototype.scrollIntoView = function () {};
      for (const s of [...d.querySelectorAll('script[src]')]) {
        const src = s.getAttribute('src');
        if (src) w.eval(read(src));
      }
      d.getElementById('next-1').click();
      await wait(30);
      d.getElementById('next-2').click();
      await waitUntil(() => d.getElementById('paper-choice-sheet') && d.getElementById('paper-choice-sheet').getAttribute('data-ready') === '1', 6000);
      return { w, d };
    }

    // Practice Tiered Writing -> Teach vocab live + Teach sentences live
    const tw = await bootChoice('#activity=tiered_writing&practice-mode');
    const twBar = tw.d.getElementById('choice-preteach-links');
    expect(twBar).not.toBeNull();
    expect(twBar.hidden).toBe(false);
    expect(twBar.querySelector('[data-choice-preteach-sentence="1"]').getAttribute('href')).toBe('packets-sentence-teach.html');
    const twVocLive = twBar.querySelector('[data-choice-preteach-vocab-live="1"]');
    expect(twVocLive).not.toBeNull();
    expect(twVocLive.getAttribute('href')).toContain('packets-vocab-teach.html#words=');

    // Check Concept Sort -> strictly hidden
    const chk = await bootChoice('#activity=concept_sort&check-mode');
    const chkBar = chk.d.getElementById('choice-preteach-links');
    expect(!chkBar || chkBar.hidden).toBe(true);

    // Practice Maze -> Teach vocab live + Teach fluency live, then Check hides
    const mDom = new JSDOM(read('packets-maze.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-maze.html#practice-mode',
    });
    const mw = mDom.window, md = mw.document;
    opened.push(mw);
    mw.TextEncoder = TextEncoder;
    mw.TextDecoder = TextDecoder;
    Object.defineProperty(mw.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    mw.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...md.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) mw.eval(read(src));
    }
    md.getElementById('next-1').click();
    await wait(30);
    md.getElementById('next-2').click();
    const mBar = await waitUntil(() => {
      const el = md.getElementById('maze-preteach-links');
      return el && !el.hidden ? el : null;
    }, 6000);
    expect(mBar.querySelector('[data-maze-preteach-vocab-live="1"]').getAttribute('href')).toContain('packets-vocab-teach.html#words=');
    expect(mBar.querySelector('[data-maze-preteach-fluency="1"]').getAttribute('href')).toBe('packets-fluency-teach.html');

    const probe = md.querySelector('input[name="mode"][value="probe"]');
    probe.checked = true;
    probe.dispatchEvent(new mw.Event('change', { bubbles: true }));
    await wait(30);
    expect(md.getElementById('maze-preteach-links').hidden).toBe(true);
  });

  it('mounts Teach vocab live & Teach spelling live for missed single words in Read-Along live Teacher DI script', async () => {
    const dom = new JSDOM(read('packets-read-along.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-read-along.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.scrollTo = () => {};
    w.URL.createObjectURL = () => 'blob:w30-ra';
    w.URL.revokeObjectURL = () => {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else w.eval(read(src));
    }
    w.eval(read('packets-print-cards.js'));
    await wait(25);

    w.AlloPacketReadAlongPage.importDraft({
      kind: 'read_along',
      title: 'Pond Life',
      text: 'A green frog lives in a cool wetland habitat.',
      customSupports: [
        { line: 0, quote: 'habitat', text: 'natural home of an animal or plant' },
        { line: 0, quote: 'wetland', text: 'land covered with shallow water' },
      ],
      mode: 'practice',
      openScript: true,
    });
    const modal = await waitUntil(() => {
      const m = d.getElementById('preview-ra-script-view');
      return m && !m.hidden ? m : null;
    }, 4000);
    expect(modal).not.toBeNull();

    const missBtns = [...modal.querySelectorAll('[data-di-mark="miss"]')];
    expect(missBtns.length).toBeGreaterThanOrEqual(2);
    missBtns[0].click();
    missBtns[1].click();
    await wait(20);

    const bar = modal.querySelector('[data-di-missed-bar="1"]');
    expect(bar).not.toBeNull();
    expect(bar.querySelector('[data-di-followup-drill="vocab-live"]').getAttribute('href')).toContain('packets-vocab-teach.html#words=');
    expect(bar.querySelector('[data-di-followup-drill="spelling-live"]').getAttribute('href')).toContain('packets-spelling-teach.html#words=');
  });

  it('mounts Practice-only live Teach-Studio bridges in Activity Compiler (packets-compile.js) and Picture Manager (packets-pictures.js)', async () => {
    // 1. Activity Compiler: DBQ Writing sample -> Teach sentences live; Concept Sort -> Teach vocab live (single words) + hidden in Check
    const cDom = new JSDOM(read('packets-compile.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-compile.html#practice-mode',
    });
    const cw = cDom.window, cd = cw.document;
    opened.push(cw);
    cw.TextEncoder = TextEncoder;
    cw.TextDecoder = TextDecoder;
    cw.URL.createObjectURL = () => 'blob:w30-cmp';
    cw.URL.revokeObjectURL = () => {};
    Object.defineProperty(cw.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    cw.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...cd.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) cw.eval(read(src));
    }
    cd.dispatchEvent(new cw.Event('DOMContentLoaded'));

    const writeBtn = cd.querySelector('#sample-list button[data-sample-id="sample_dbq_writing"]');
    expect(writeBtn).toBeTruthy();
    writeBtn.click();
    await wait(40);
    cd.getElementById('next-1').click();
    await wait(30);
    cd.getElementById('next-2').click();
    const wBar = await waitUntil(() => {
      const el = cd.getElementById('compile-preteach-links');
      return el && !el.hidden ? el : null;
    }, 6000);
    expect(wBar.querySelector('[data-compile-preteach-sentence="1"]').getAttribute('href')).toBe('packets-sentence-teach.html');

    // Switch to Concept Sort -> Teach vocab live with Rainwater (single word, not "Ice cube" mangled)
    cd.querySelector('.step-tab[data-go="1"]').click();
    await wait(30);
    cd.querySelector('#sample-list button[data-sample-id="sample_concept_sort"]').click();
    await wait(40);
    cd.getElementById('next-1').click();
    await wait(30);
    cd.getElementById('next-2').click();
    const sBar = await waitUntil(() => {
      const el = cd.getElementById('compile-preteach-links');
      return el && !el.hidden && el.querySelector('[data-compile-preteach-vocab-live="1"]') ? el : null;
    }, 6000);
    expect(sBar.querySelector('[data-compile-preteach-vocab-live="1"]').getAttribute('href')).toBe('packets-vocab-teach.html#words=Rainwater');

    // 2. Picture Manager: single saved words get Teach vocab live + Teach spelling live (excluding multi-word phrases)
    const pDom = new JSDOM(read('packets-pictures.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-pictures.html',
    });
    const pw = pDom.window, pd = pw.document;
    opened.push(pw);
    pw.TextEncoder = TextEncoder;
    pw.TextDecoder = TextDecoder;
    pw.HTMLElement.prototype.scrollIntoView = function () {};
    const savedRows = [
      { word: 'habitat', picture: { dataUri: 'data:image/png;base64,iVBORw0KGgo=', credit: { own: true } } },
      { word: 'water cycle', picture: { dataUri: 'data:image/png;base64,iVBORw0KGgo=', credit: { own: true } } },
    ];
    const mockStore = {
      available: () => Promise.resolve(true),
      list: () => Promise.resolve(savedRows.map((r) => ({ word: r.word, picture: true }))),
      get: (word) => Promise.resolve(savedRows.find((r) => r.word === word) || null),
      getMany: (words) => {
        const out = {};
        words.forEach((wd) => { const hit = savedRows.find((r) => r.word === wd); if (hit) out[wd] = hit; });
        return Promise.resolve(out);
      },
      put: () => Promise.resolve({ ok: true }),
      onChange: () => {},
      creditLine: () => 'Your own picture',
      limits: { imageBytes: 1000000 },
    };
    for (const s of [...pd.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_my_words.js') pw.AlloPacketMyWords = mockStore;
      else pw.eval(read(src));
    }
    const pBar = await waitUntil(() => {
      const el = pd.getElementById('pictures-di-actions');
      return el && !el.hidden ? el : null;
    }, 5000);
    expect(pBar.querySelector('[data-pictures-di-vocab-live="1"]').getAttribute('href')).toBe('packets-vocab-teach.html#words=habitat');
    expect(pBar.querySelector('[data-pictures-di-spelling-live="1"]').getAttribute('href')).toBe('packets-spelling-teach.html#words=habitat');
  });

  it('preserves browser-safe regex and no duplicate live-studio link guards across Wave 30 files', () => {
    for (const rel of ['packets-make.js', 'packets-vocab.js', 'packets-read-along.js', 'packets-choice.js', 'packets-maze.js', 'packets-compile.js', 'packets-pictures.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
    const vocabLiveMatches = read('packets-vocab.js').match(/data-vocab-preteach-live/g) || [];
    expect(vocabLiveMatches.length).toBe(1);
  });
});

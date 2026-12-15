// @vitest-environment jsdom
// Wave 36 (2026-12-13):
// 1. Offline Choice Board Cloze Short & Sentence Frames: multilingual accent/Arabic harakat folding in Practice + Check scoring & Enter blank progression/submission (packet_sort_write_adapters.js)
// 2. Class Materials Step 2 student picker (#pick-search): accent/Arabic harakat folding & IME/repeat-guarded Escape clear (packets_class_materials.js)
// 3. Computer Voice page (packets-voice.js): clean audio release on end/error + Escape guard & playback stop feedback
// 4. 4-copy SHA-256 mirror parity across all Wave 36 deliverables
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (p) => crypto.createHash('sha256').update(readFileSync(p)).digest('hex');

require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const ADAPTERS = require('../packet_sort_write_adapters.js');
const CHOICE = require('../packet_choice_builder.js');
const VERIFY = require('../packets_verify_core.js');

function bootPacket(html) {
  const dom = new JSDOM(html, {
    url: 'https://packets.test/offline-choice.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  return {
    dom, w, d,
    q: (s) => d.querySelector(s),
    qa: (s) => Array.from(d.querySelectorAll(s)),
    start(name = 'Lark7') {
      const inp = d.getElementById('learner-name');
      if (inp) inp.value = name;
      const btn = Array.from(d.querySelectorAll('button')).find((b) => /\bstart\b/i.test(b.textContent || ''));
      if (btn) btn.click();
    },
  };
}

function mountPage(htmlFile, extraInit, skipScripts = []) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  w.URL.createObjectURL = () => 'blob:w36-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) });
  if (typeof extraInit === 'function') extraInit(w, d);
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src) || skipScripts.includes(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d };
}

describe('Wave 36: Cloze Accent Folding & Enter Flow, Class Materials Search Parity & Voice Playback Lifecycle', () => {
  it('1. Offline Cloze Short & Sentence Frames fold accents/Arabic harakat in Practice & Check scoring and advance/submit on Enter with IME/repeat guards', async () => {
    const customItem = {
      id: 'cb-w36',
      word: 'Bilingual Science',
      goal: 'Use key terms accurately',
      pathways: [
        {
          id: 'p_cloze',
          kind: 'cloze_short',
          title: 'Complete Statements',
          summary: 'Fill in key terms',
          data: {
            prompt: 'Fill in each blank.',
            questions: [
              { id: 'q1', text: 'Plants make food using ___.', answers: ['fotosíntesis'] },
              { id: 'q2', text: 'The river animal is called ___.', answers: ['القُنْدُس'] },
            ],
          },
        },
        {
          id: 'p_write',
          kind: 'tiered_writing',
          title: 'Write Explanation',
          summary: 'Use sentence frames',
          data: {
            prompt: 'Explain the habitat.',
            defaultLevel: 'frames',
            frames: ['First, ___ lives near water. Next, ___ builds a dam.'],
            minWords: 6,
          },
        },
      ],
    };

    // A. Practice mode packet
    const built = CHOICE.buildChoicePacket({
      title: 'Bilingual Cloze Practice',
      activity: 'choice_board',
      items: [customItem],
      adapters: ADAPTERS,
      loader: TH,
    });
    const rep = await VERIFY.verifyPacket(built.html);
    expect(rep.result).toBe('closed');

    const app = bootPacket(built.html);
    app.start('Lark7');
    app.q('[data-cb-pick="cloze_short"]').click();

    const inp0 = app.q('[data-cz-input="0"]');
    const inp1 = app.q('[data-cz-input="1"]');
    expect(inp0 && inp1).toBeTruthy();

    // IME and repeat Enter on Blank 0 must NOT advance focus
    inp0.focus();
    inp0.value = 'fotosintesis';
    inp0.dispatchEvent(new app.w.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }));
    expect(app.d.activeElement).toBe(inp0);
    inp0.dispatchEvent(new app.w.KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }));
    expect(app.d.activeElement).toBe(inp0);

    // Genuine Enter on Blank 0 advances focus to Blank 1
    inp0.dispatchEvent(new app.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(app.d.activeElement).toBe(inp1);

    // Type unvowelled Arabic in Blank 1 and press Enter -> submits & marks BOTH right!
    inp1.value = 'القندس';
    inp1.dispatchEvent(new app.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    const badges = app.qa('.cz-row .sw-badge');
    expect(badges.length).toBe(2);
    expect(badges.every((b) => b.classList.contains('is-right'))).toBe(true);
    expect(app.q('[data-cz-check]').disabled).toBe(true);

    // B. Tiered Writing Frames Enter progression
    const wBuilt = CHOICE.buildChoicePacket({
      title: 'Frames Writing',
      activity: 'tiered_writing',
      items: [customItem.pathways[1].data],
      adapters: ADAPTERS,
      loader: TH,
    });
    const wApp = bootPacket(wBuilt.html);
    wApp.start('Lark7');
    const b0 = wApp.q('[data-tw-blank="0"]');
    const b1 = wApp.q('[data-tw-blank="1"]');
    expect(b0 && b1).toBeTruthy();
    b0.focus();
    b0.dispatchEvent(new wApp.w.KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }));
    expect(wApp.d.activeElement).toBe(b0);
    b0.dispatchEvent(new wApp.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(wApp.d.activeElement).toBe(b1);

    // C. Check mode scorer (plain JSON + long b: FNV-6 hashed payload + legacy accented hash)
    const scorer = ADAPTERS.ADAPTERS.choice_board.score;
    const keyJson = JSON.stringify({ cloze_short: [['fotosíntesis'], ['القُنْدُس']] });
    const plainRes = scorer({}, keyJson, 'mod:cloze_short | ' + JSON.stringify(['fotosintesis', 'القندس']));
    expect(plainRes.correct).toBe(true);

    const fnv6 = (s) => {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      return ('00000000' + h.toString(16)).slice(-6);
    };
    const hashedFolded = scorer({}, keyJson, 'mod:cloze_short | b:' + fnv6('fotosintesis') + ',' + fnv6('القندس'));
    expect(hashedFolded.correct).toBe(true);
    const hashedLegacyRaw = scorer({}, keyJson, 'mod:cloze_short | b:' + fnv6('fotosíntesis') + ',' + fnv6('القُنْدُس'));
    expect(hashedLegacyRaw.correct).toBe(true);
    const wrongRes = scorer({}, keyJson, 'mod:cloze_short | ' + JSON.stringify(['respiracion', 'القندس']));
    expect(wrongRes.correct).toBe(false);
  });

  it('2. packets_class_materials.js folds Latin accents & Arabic harakat in Step 2 #pick-search and supports IME/repeat-guarded Escape clear', () => {
    const { w, d } = mountPage('packets-class.html');
    d.getElementById('codes').value = ['JoséFox', 'أَحْمَد', 'BlueBear', 'RedHawk', 'GreenOwl', 'GoldElk', 'SilverJay', 'PineWolf'].join('\n');
    d.getElementById('use').click();
    d.getElementById('next').click();

    const pickSearch = d.getElementById('pick-search');
    expect(pickSearch).toBeTruthy();

    // Unaccented Latin query matches JoséFox
    pickSearch.value = 'jose';
    pickSearch.dispatchEvent(new w.Event('input', { bubbles: true }));
    const visibleLatin = Array.from(d.querySelectorAll('#pick-list > *')).filter((el) => !el.hidden);
    expect(visibleLatin.length).toBe(1);
    expect(visibleLatin[0].textContent).toContain('JoséFox');

    // Unvowelled Arabic query without hamza matches أَحْمَد
    pickSearch.value = 'احمد';
    pickSearch.dispatchEvent(new w.Event('input', { bubbles: true }));
    const visibleAr = Array.from(d.querySelectorAll('#pick-list > *')).filter((el) => !el.hidden);
    expect(visibleAr.length).toBe(1);
    expect(visibleAr[0].textContent).toContain('أَحْمَد');

    // IME Escape & repeat Escape must NOT clear #pick-search
    pickSearch.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true }));
    expect(pickSearch.value).toBe('احمد');
    pickSearch.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true }));
    expect(pickSearch.value).toBe('احمد');

    // Genuine Escape clears #pick-search and restores all 8 rows
    pickSearch.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(pickSearch.value).toBe('');
    const restored = Array.from(d.querySelectorAll('#pick-list > *')).filter((el) => !el.hidden);
    expect(restored.length).toBe(8);
  });

  it('3. packets-voice.js releases audio refs on end/error and guards Escape playback stop against repeat/IME with status feedback', async () => {
    const audios = [];
    const { w, d } = mountPage('packets-voice.html', (win) => {
      win.AlloPacketMyWords = {
        available: () => Promise.resolve(true),
        getMany: () => Promise.resolve({
          apple: { clip: { source: 'computer-voice', ms: 600, dataUri: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=' } },
        }),
        put: () => Promise.resolve(),
      };
      win.Audio = function MockVoiceAudio(src) {
        const a = {
          src,
          paused: false,
          onended: null,
          onerror: null,
          pause() { this.paused = true; },
          play() { this.paused = false; return Promise.resolve(); },
        };
        audios.push(a);
        return a;
      };
    }, ['packets_my_words.js']);
    const fWords = d.getElementById('f-words');
    fWords.value = 'apple';
    fWords.dispatchEvent(new w.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 320));

    const playBtn = d.querySelector('[data-play="apple"]');
    expect(playBtn).toBeTruthy();
    playBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(audios.length).toBe(1);
    expect(audios[0].paused).toBe(false);

    // Repeat Escape and IME Escape must NOT pause active clip
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true }));
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true }));
    expect(audios[0].paused).toBe(false);

    // Genuine Escape stops playback, calls preventDefault, and reports status
    const escEv = new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    d.dispatchEvent(escEv);
    expect(escEv.defaultPrevented).toBe(true);
    expect(audios[0].paused).toBe(true);
    expect(d.getElementById('rows-said').textContent).toBe('Playback stopped.');

    // Re-play and verify natural onended clears handlers cleanly
    playBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(audios.length).toBe(2);
    expect(typeof audios[1].onended).toBe('function');
    audios[1].onended();
    expect(audios[1].onended).toBeNull();
  });

  it('4. All 3 Wave 36 modified files maintain strict 4-copy SHA-256 mirror parity', () => {
    const files = [
      'packet_sort_write_adapters.js',
      'packets_class_materials.js',
      'packets-voice.js',
    ];
    const dirs = presentCopies([
      '',
      path.join('desktop', 'web-app', 'public'),
      path.join('desktop', 'web-app', 'build'),
      path.join('desktop', 'app-build'),
    ]);
    for (const file of files) {
      const hashes = dirs.map((dir) => sha256(path.join(ROOT, dir, file)));
      expect(new Set(hashes).size, `Mirror hash mismatch for ${file}`).toBe(1);
    }
  });
});

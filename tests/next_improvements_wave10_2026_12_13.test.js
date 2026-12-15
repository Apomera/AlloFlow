import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

describe('Wave 10 Enhancements — Touch Tap-Next & Practiced Checkmarks, Teacher Script Blend-Missed, Present T-Key Parity & Bilingual Reasoning Cues', () => {
  it('1. Sound Teaching Sequences provides touch Tap next sound -> Blend it! button and practiced word checkmarks (live + offline HTML)', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const studio = w.AlloSoundTeachStudio;
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    studio.open({
      words: ['ship', 'bus'],
      dictionary: dict,
      initialMode: 'words',
      loadTeachClips: async () => ({}),
      loadPhonemeClip: async () => '',
      loadWordClip: async () => '',
    });

    const tapBtn = w.document.getElementById('sts-tap-next');
    expect(tapBtn).toBeTruthy();
    expect(tapBtn.textContent).toBe('Tap next sound');
    expect(w.document.querySelector('[data-sts-word="ship"]').getAttribute('data-sts-word-done')).toBe('false');

    // Click Tap next sound 3 times -> switches to Blend it!
    tapBtn.click();
    tapBtn.click();
    expect(tapBtn.textContent).toBe('Tap next sound');
    tapBtn.click();
    expect(tapBtn.textContent).toBe('Blend it!');
    expect(tapBtn.getAttribute('data-sts-blend-ready')).toBe('true');

    // 4th click blends & marks "ship" practiced with checkmark pill + readout
    tapBtn.click();
    const shipPill = w.document.querySelector('[data-sts-word="ship"]');
    expect(shipPill.getAttribute('data-sts-word-done')).toBe('true');
    expect(shipPill.textContent).toBe('✓ ship');
    expect(w.document.getElementById('sts-pos-note').textContent).toContain('1 practiced');

    // Offline HTML export also has #off-tap-next and practiced checkmarks
    const offlineHtml = await studio.buildBundleTeachHtml({ title: 'Wave 10 Offline', words: ['ship', 'bus'], dictionary: dict });
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/deck.html', runScripts: 'dangerously' });
    doms.push(offDom);
    const od = offDom.window.document;
    od.getElementById('off-mode-words').click();
    const offTap = od.getElementById('off-tap-next');
    expect(offTap).toBeTruthy();
    offTap.click();
    offTap.click();
    offTap.click();
    expect(offTap.textContent).toBe('Blend it!');
    offTap.click();
    const offShip = od.querySelector('[data-off-word="ship"]');
    expect(offShip.getAttribute('data-off-word-done')).toBe('true');
    expect(offShip.textContent).toBe('✓ ship');
  });

  it('2. Teacher Script live missed-items bar launches Sound Teaching Sequences in-page on only the missed words', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_sounds_core.js'));
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    w.eval(read('packets-print-cards.js'));
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    w.AlloPacketPrintCards.openDirectInstructionScript({
      title: 'Missed Words Blend Test',
      words: ['ship', 'bus'],
      activities: ['blending'],
      dictionary: dict,
      core: w.AlloWordSoundsCore,
    });

    // Mark "bus" as missed (-)
    const busRow = w.document.querySelector('[data-di-teach-word="bus"]').closest('li');
    busRow.querySelector('[data-di-mark="miss"]').click();

    const blendMissedBtn = w.document.querySelector('[data-di-blend-missed="1"]');
    expect(blendMissedBtn).toBeTruthy();
    expect(blendMissedBtn.textContent).toBe('Blend missed words (1)');

    // Clicking launches Sound Teaching Sequences in-page with ONLY the missed word ("bus")
    blendMissedBtn.click();
    expect(w.document.getElementById('sound-teach-studio-view').hidden).toBe(false);
    expect(w.document.getElementById('sts-mode-words').getAttribute('aria-selected')).toBe('true');
    const pills = [...w.document.querySelectorAll('.sts-queue-pill')];
    expect(pills.map((p) => p.getAttribute('data-sts-word'))).toEqual(['bus']);

    // Closing returns cleanly to Teacher Script
    w.document.getElementById('sts-close').click();
    expect(w.document.getElementById('sound-teach-studio-view').hidden).toBe(true);
    expect(w.document.querySelector('[data-di-blend-missed="1"]')).toBeNull(); // fresh reopen clears old marks cleanly
    expect(w.document.querySelector('[data-di-teach-word="bus"]')).toBeTruthy();
  });

  it('3. Present Cards T-key taps through each phoneme and reveals + blends on final tap, and documents T/1–9', async () => {
    const wavWord = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    const wavB = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQBAAA==';
    const wavU = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQBAAQ==';
    const wavS = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQBAQg==';

    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/present.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    const realSetTimeout = w.setTimeout.bind(w);
    const playedSrcs = [];
    w.setTimeout = (fn, ms) => realSetTimeout(fn, ms > 30 ? 2 : ms);
    w.Audio = class FakeAudio {
      constructor(src) { this.src = src || ''; this.playbackRate = 1; }
      load() {}
      pause() {}
      removeAttribute() {}
      play() {
        playedSrcs.push(this.src);
        realSetTimeout(() => { if (this.onended) this.onended(); }, 2);
        return Promise.resolve();
      }
    };

    w.eval(read('word_practice_core.js'));
    w.eval(read('word_practice_ui.js'));
    w.AlloModules.WordPractice.open({
      words: [{ word: 'bus', wordAudio: wavWord, phonemes: [{ label: 'b', audio: wavB }, { label: 'u', audio: wavU }, { label: 's', audio: wavS }] }],
      options: { mode: 'blend', repetitions: 1, shuffle: false, includeAudio: true },
    });

    const btn = (label) => [...w.document.querySelectorAll('button')].find((b) => b.textContent === label && !b.parentElement.closest('[hidden]'));
    btn('Present').click();
    await new Promise((r) => realSetTimeout(r, 15));

    expect(w.document.querySelector('.awp-key-help').textContent).toContain('T/1–9: tap sound');

    // In hidden Blend prompt, press T 3 times to tap each sound -> 4th T reveals word & triggers Blend -> word!
    const player = w.document.querySelector('.awp-player');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    expect([...w.document.querySelectorAll('.awp-phoneme-btn')].every((t) => t.dataset.awpTapped === 'true')).toBe(true);
    expect(w.document.querySelector('.awp-word')).toBeNull(); // still hidden before 4th T

    playedSrcs.length = 0;
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    for (let i = 0; i < 40 && playedSrcs.length < 4; i++) {
      await new Promise((r) => realSetTimeout(r, 10));
    }
    expect(w.document.querySelector('.awp-word').textContent).toBe('bus');
    expect(playedSrcs).toEqual([wavB, wavU, wavS, wavWord]);
  });

  it('4. Adventure Mode live Explains why readiness chips recognize English, Spanish, and French reasoning connectors', () => {
    const jsx = read('view_adventure_source.jsx');
    const built = read('view_adventure_module.js');
    for (const src of [jsx, built]) {
      expect(src).toContain('hasAdventureReasoningCue');
      expect(src).toContain('porque');
      expect(src).toContain('por lo tanto');
      expect(src).toContain('parce que');
      expect(src).toContain('en consequence');
    }
  });

  it('5. Keeps all 6 Wave-10 deliverables SHA-256 identical across root and all 3 desktop/ mirrors', () => {
    const deliverables = [
      'packets_sound_teach_studio.js',
      'packets-print-cards.css',
      'packets-print-cards.js',
      'word_practice_ui.js',
      'word_practice_module.js',
      'view_adventure_module.js',
    ];
    for (const file of deliverables) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'])) {
        expect(sha256(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
  });
});

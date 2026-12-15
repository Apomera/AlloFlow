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

describe('Wave 7 Enhancements — Word-Level Home-Language Bridge, Present Phoneme Tap Readiness & Shortcuts, Clickable Adventure Citation Chip', () => {
  it('1. Sound Teaching Sequences renders Word-Level Home-Language Sound Bridge in live Lesson words mode and offline HTML exports', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_l1_phonology.js'));
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const studio = w.AlloSoundTeachStudio;
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    // Open in Lesson words mode with Spanish (es) home-language bridge
    studio.open({
      words: ['ship', 'bus'],
      dictionary: dict,
      initialMode: 'words',
      l1Lang: 'es',
      loadTeachClips: async () => ({}),
      loadPhonemeClip: async () => '',
      loadWordClip: async () => '',
    });

    // Home-language selector remains accessible in Lesson words mode while sound/contrast selectors hide
    const l1Sel = w.document.getElementById('sts-l1-select');
    expect(l1Sel).toBeTruthy();
    expect(l1Sel.value).toBe('es');
    expect(l1Sel.closest('#sts-picker-grid').hidden).toBe(false);
    expect(w.document.getElementById('sts-sound-select').parentElement.hidden).toBe(true);

    // Word-level Home-language sound bridge box lists Spanish transfer notes for sounds in "ship"
    const l1Box = w.document.querySelector('[data-sts-word-l1="1"]');
    expect(l1Box).toBeTruthy();
    expect(l1Box.textContent).toContain('Spanish');
    expect(l1Box.textContent).toContain('/sh/');

    // Clicking "Teach /sh/" inside the word L1 box jumps into Single sounds on /sh/ with return-to-word button
    const drillBtn = l1Box.querySelector('[data-sts-l1-drill="sh"]');
    expect(drillBtn).toBeTruthy();
    drillBtn.click();
    expect(w.document.getElementById('sts-mode-sounds').getAttribute('aria-selected')).toBe('true');
    expect(w.document.getElementById('sts-return-word').hidden).toBe(false);
    expect(w.document.getElementById('sts-return-word').textContent).toContain('Back to word "ship"');
    expect(w.document.getElementById('sts-sound-select').parentElement.hidden).toBe(false);

    // Return to Lesson words and clear home language -> L1 word box disappears
    w.document.getElementById('sts-return-word').click();
    l1Sel.value = '';
    l1Sel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(w.document.querySelector('[data-sts-word-l1="1"]')).toBeNull();

    // Standalone offline bundle export embeds word-level L1 notes and interactive drill button
    const offlineHtml = await studio.buildBundleTeachHtml({
      title: 'Spanish Bridge Deck',
      words: ['ship', 'bus'],
      dictionary: dict,
      l1Lang: 'es',
    });
    const offDom = new JSDOM(offlineHtml, {
      url: 'file:///offline/10-Sound-Teaching-Sequences.html',
      runScripts: 'dangerously',
    });
    doms.push(offDom);
    const od = offDom.window.document;
    od.getElementById('off-mode-words').click();
    const offL1Box = od.querySelector('[data-off-word-l1="1"]');
    expect(offL1Box).toBeTruthy();
    expect(offL1Box.textContent).toContain('Spanish');
    expect(offL1Box.textContent).toContain('/sh/');
    const offDrill = offL1Box.querySelector('[data-off-l1-drill="sh"]');
    expect(offDrill).toBeTruthy();
    offDrill.click();
    expect(od.getElementById('off-mode-sounds').getAttribute('aria-selected')).toBe('true');
    expect(od.getElementById('off-return-word')).toBeTruthy();
  });

  it('2. Present Cards tracks single-phoneme taps to activate Blend -> word readiness, resets on Next card, and documents H/S/B & 1–9 keys', async () => {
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
    w.Audio = class FakeAudio {
      constructor(src) { this.src = src || ''; this.playbackRate = 1; }
      load() {}
      pause() {}
      removeAttribute() {}
      play() { setTimeout(() => { if (this.onended) this.onended(); }, 1); return Promise.resolve(); }
    };

    w.eval(read('word_practice_core.js'));
    w.eval(read('word_practice_ui.js'));
    w.AlloModules.WordPractice.open({
      words: [
        { word: 'bus', wordAudio: wavWord, phonemes: [{ label: 'b', audio: wavB }, { label: 'u', audio: wavU }, { label: 's', audio: wavS }] },
        { word: 'sub', wordAudio: wavWord, phonemes: [{ label: 's', audio: wavS }, { label: 'u', audio: wavU }, { label: 'b', audio: wavB }] },
      ],
      options: { mode: 'blend', repetitions: 1, shuffle: false, includeAudio: true },
    });

    const btn = (label) => [...w.document.querySelectorAll('button')].find((b) => b.textContent === label && !b.parentElement.closest('[hidden]'));
    btn('Present').click();
    await new Promise((r) => setTimeout(r, 15));

    // Keyboard shortcuts panel mentions H/S/B and 1–9 single sound
    const keyHelpText = w.document.querySelector('.awp-key-help').textContent;
    expect(keyHelpText).toContain('H/S/B');
    expect(keyHelpText).toContain('1–9');

    // Reveal word so Blend -> word button is visible alongside tappable phoneme tiles
    btn('Show word').click();
    await new Promise((r) => setTimeout(r, 15));

    const tiles = [...w.document.querySelectorAll('.awp-phoneme-btn')];
    const blendBtn = btn('Blend → word');
    expect(tiles).toHaveLength(3);
    expect(blendBtn.getAttribute('data-awp-blend-ready')).toBeNull();

    // Tap phonemes 1 and 2 via click & keyboard shortcut -> not yet blend-ready
    tiles[0].click();
    expect(tiles[0].dataset.awpTapped).toBe('true');
    expect(tiles[1].dataset.awpTapped).toBe('false');
    expect(blendBtn.getAttribute('data-awp-blend-ready')).toBeNull();

    const player = w.document.querySelector('.awp-player');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '2', bubbles: true }));
    expect(tiles[1].dataset.awpTapped).toBe('true');
    expect(blendBtn.getAttribute('data-awp-blend-ready')).toBeNull();

    // Tap 3rd phoneme -> Blend -> word highlights as ready!
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '3', bubbles: true }));
    expect(tiles[2].dataset.awpTapped).toBe('true');
    expect(blendBtn.getAttribute('data-awp-blend-ready')).toBe('true');

    // Moving to Next card clears tapped progress & blend readiness
    btn('Next').click();
    await new Promise((r) => setTimeout(r, 15));
    btn('Show word').click();
    await new Promise((r) => setTimeout(r, 15));
    const nextTiles = [...w.document.querySelectorAll('.awp-phoneme-btn')];
    expect(nextTiles.every((t) => t.dataset.awpTapped === 'false')).toBe(true);
    expect(btn('Blend → word').getAttribute('data-awp-blend-ready')).toBeNull();
  });

  it('3. Adventure Mode makes live citation readiness chip a clickable Source Reading trigger and expands elementary reasoning cues', () => {
    const jsx = read('view_adventure_source.jsx');
    const built = read('view_adventure_module.js');
    for (const src of [jsx, built]) {
      expect(src).toContain('Open Source Reading to cite a paragraph');
      expect(src).toContain('[data-adventure-source-drawer]');
      expect(src).toContain('that is why');
      expect(src).toContain('in order to');
    }
  });

  it('4. Keeps all 5 Wave-7 deliverables SHA-256 identical across root and all 3 desktop/ mirrors', () => {
    const deliverables = [
      'packets_sound_teach_studio.js',
      'packets-print-cards.css',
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

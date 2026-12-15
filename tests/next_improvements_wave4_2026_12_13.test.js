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

describe('Wave 4 Enhancements — Results/Sound-Check Teach-Words Links, Present Blend-to-Word (B key), and Adventure Choice Citation Parity', () => {
  it('1. packets-results.js adds Teach & blend missed words links for both Group and Individual Student panels', () => {
    const resJs = read('packets-results.js');
    expect(resJs).toContain('Teach & blend group missed words');
    expect(resJs).toContain("grpTeachWords.setAttribute('data-group-teach-words', '1')");
    expect(resJs).toContain('Teach & blend missed words');
    expect(resJs).toContain("lrnTeachWords.setAttribute('data-learner-teach-words', '1')");
    expect(resJs).toContain("encodeURIComponent(wsList.join(',')) + '&teach=words'");
    expect(resJs).toContain("encodeURIComponent(wsMissed.join(',')) + '&teach=words'");
  });

  it('2. packets-sound-check.js propagates selected home language (&l1=) and switches to &teach=words for blending/segmentation levels', () => {
    const scJs = read('packets-sound-check.js');
    expect(scJs).toContain("scL1Param = /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(scLangVal) ? ('&l1=' + encodeURIComponent(scLangVal)) : ''");
    expect(scJs).toContain("a === 'blending' || a === 'segmentation' || a === 'decoding' || a === 'word_families'");
    expect(scJs).toContain("wantsWordsTeach ? '&teach=words' : '&teach=1'");
  });

  it('3. Present Cards renders Blend -> word button, plays phonemes then blended whole word with all-tile highlight, and binds B key', async () => {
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
    const activeSnapshots = [];
    const waits = [];

    w.setTimeout = (fn, ms) => {
      if (ms >= 100 && ms <= 1500) {
        waits.push(ms);
        return realSetTimeout(fn, 2);
      }
      return realSetTimeout(fn, ms);
    };
    w.Audio = class FakeAudio {
      constructor(src) {
        this.src = src || '';
        this.duration = 0.25;
        this.currentTime = 0;
        this.playbackRate = 1;
      }
      load() {}
      pause() {}
      play() {
        playedSrcs.push(this.src);
        const actives = [...w.document.querySelectorAll('.awp-phoneme')].map((el) => el.getAttribute('data-awp-active') === 'true');
        activeSnapshots.push(actives);
        realSetTimeout(() => { if (this.onended) this.onended(); }, 2);
        return Promise.resolve();
      }
    };

    w.eval(read('word_practice_core.js'));
    w.eval(read('word_practice_ui.js'));
    w.AlloModules.WordPractice.open({
      words: [{
        word: 'bus',
        wordAudio: wavWord,
        phonemes: [
          { label: 'b', audio: wavB },
          { label: 'u', audio: wavU },
          { label: 's', audio: wavS },
        ],
      }],
      options: { mode: 'blend', repetitions: 1, shuffle: false, includeAudio: true },
    });
    const btn = (label) => [...w.document.querySelectorAll('button')].find((b) => b.textContent === label && !b.parentElement.closest('[hidden]'));
    btn('Present').click();
    await new Promise((r) => realSetTimeout(r, 15));

    // Before Show word in blend mode, Blend -> word stays hidden so it does not spoil the word!
    expect(btn('Blend → word').hidden).toBe(true);
    btn('Show word').click();
    await new Promise((r) => realSetTimeout(r, 15));

    const blendBtn = btn('Blend → word');
    expect(blendBtn).toBeTruthy();
    expect(blendBtn.hidden).toBe(false);
    expect(blendBtn.disabled).toBe(false);

    // Trigger via 'b' keyboard shortcut!
    const player = w.document.querySelector('.awp-player');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    for (let t = 0; t < 40 && playedSrcs.length < 4; t++) {
      await new Promise((r) => realSetTimeout(r, 15));
    }
    await new Promise((r) => realSetTimeout(r, 20));

    // Played all 3 phonemes + the whole blended word (4 clips total)
    expect(playedSrcs).toEqual([wavB, wavU, wavS, wavWord]);
    // Final whole-word clip highlights ALL 3 phoneme tiles together!
    expect(activeSnapshots).toEqual([
      [true, false, false],
      [false, true, false],
      [false, false, true],
      [true, true, true],
    ]);
    // Pause before final blended word is at least 460ms
    expect(waits[waits.length - 1]).toBeGreaterThanOrEqual(460);
  });

  it('4. Adventure Mode choice rationale drawer includes live Cited summary badges and inline out-of-range citation guard', () => {
    const jsx = read('view_adventure_source.jsx');
    const built = read('view_adventure_module.js');
    for (const src of [jsx, built]) {
      expect(src).toContain('data-adventure-choice-cited-summary');
      expect(src).toContain('data-adventure-choice-invalid-citation');
    }
  });

  it('5. Keeps all 5 Wave-4 deliverables SHA-256 identical across root and all 3 desktop/ mirrors', () => {
    const deliverables = [
      'packets-results.js',
      'packets-sound-check.js',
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

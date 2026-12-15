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

describe('Wave 15 Enhancements — Multilingual Scene-Echo Fairness, Present Cards Blend Tap Guidance, and Offline Sound Deck Progress Parity', () => {
  it('1. Adventure Rubric detectSceneEchoOverlap avoids false positives on Spanish function words while detecting genuine Chinese scene-echo and crediting Chinese source evidence', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));

    // Spanish student uses normal Spanish grammar/function words shared with the scene, plus original source facts -> MUST NOT trigger isSceneEcho!
    const esScene = 'Los estudiantes miran el río con sus maestros para decidir cómo proteger a los animales que viven cerca del agua.';
    const esPrompt = 'Explica qué decisión elegir para ayudar a los animales del río.';
    const esSource = 'Los castores construyen presas de barro y ramas que crean estanques tranquilos donde sobreviven ranas y aves migratorias.';
    const esGoodDraft = 'Para proteger a los animales que viven en el río, los castores construyen presas de barro y ramas que crean estanques tranquilos para las ranas.';
    const esRes = rubric.detectSceneEchoOverlap(esGoodDraft, esScene, esPrompt, esSource);
    expect(esRes.isSceneEcho).toBe(false);
    expect(esRes.sourceOnlyHits).toBeGreaterThanOrEqual(3);

    // Chinese student merely echoes the Chinese scene with zero source evidence -> IS caught (previously dropped all 2-char CJK tokens!)
    const zhScene = '森林向导询问小队应该如何穿过暴风雨前的峡谷桥梁，并提醒大家检查装备。';
    const zhPrompt = '说明小队应该如何穿过峡谷桥梁。';
    const zhSource = '气象记录表明气压骤降意味着强风即将来临，加固绳索和寻找低洼避难所可以降低风险。';
    const zhEcho = '小队应该穿过暴风雨前的峡谷桥梁，森林向导提醒大家检查装备。';
    const zhEchoRes = rubric.detectSceneEchoOverlap(zhEcho, zhScene, zhPrompt, zhSource);
    expect(zhEchoRes.contentWordCount).toBeGreaterThanOrEqual(4);
    expect(zhEchoRes.isSceneEcho).toBe(true);

    // Chinese student applies 2-char CJK concepts from the source reading -> NOT flagged as scene echo!
    const zhGrounded = '根据阅读材料，气压骤降说明强风即将来临，所以小队应当加固绳索并前往低洼避难所，而不是冒险穿过峡谷桥梁。';
    const zhGoodRes = rubric.detectSceneEchoOverlap(zhGrounded, zhScene, zhPrompt, zhSource);
    expect(zhGoodRes.isSceneEcho).toBe(false);
    expect(zhGoodRes.sourceOnlyHits).toBeGreaterThanOrEqual(2);
  });

  it('2. Present Cards Blend mode guides phoneme tap progress (1 of 3 -> All 3 sounds tapped) and highlights Show word when ready', async () => {
    const wav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.Audio = class QuietAudio {
      constructor() { this.duration = 0.2; }
      load() {}
      removeAttribute() {}
      pause() {}
      play() { setTimeout(() => { if (this.onended) this.onended(); }, 1); return Promise.resolve(); }
    };
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Blend Progress Deck',
      words: [{
        word: 'ship',
        wordAudio: wav,
        phonemes: [
          { label: 'sh', audio: wav },
          { label: 'i', audio: wav },
          { label: 'p', audio: wav },
        ],
      }],
      options: { mode: 'blend', repetitions: 1, shuffle: false, includeAudio: true, cardTheme: 'sage' },
    });

    [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await new Promise((r) => setTimeout(r, 20));

    const note = w.document.querySelector('.awp-stage .awp-note');
    const revealBtn = w.document.querySelector('.awp-reveal');
    const tiles = [...w.document.querySelectorAll('.awp-phoneme-btn')];
    expect(note.textContent).toBe('Say the sounds, then blend the word.');
    expect(revealBtn.hasAttribute('data-awp-blend-ready')).toBe(false);

    // Tap tile 1 -> "1 of 3 sounds tapped"
    tiles[0].click();
    expect(note.textContent).toBe('1 of 3 sounds tapped');
    expect(revealBtn.hasAttribute('data-awp-blend-ready')).toBe(false);

    // Tap tile 2 -> "2 of 3 sounds tapped"
    tiles[1].click();
    expect(note.textContent).toBe('2 of 3 sounds tapped');

    // Tap tile 3 -> "All 3 sounds tapped..." + Show word button lights up blend-ready!
    tiles[2].click();
    expect(note.textContent).toContain('All 3 sounds tapped');
    expect(note.dataset.awpBlendReady).toBe('true');
    expect(revealBtn.dataset.awpBlendReady).toBe('true');

    // Standalone offline HTML export carries localized labels for Calm sage & Projector dark
    const offlineHtml = w.AlloModules.WordPractice.buildHtml({
      title: 'Offline Style Deck',
      words: [{ word: 'ship', phonemes: [{ label: 'sh' }, { label: 'i' }, { label: 'p' }] }],
      options: { mode: 'blend', repetitions: 1, cardTheme: 'sage' },
    });
    expect(offlineHtml).toContain('Calm sage');
    expect(offlineHtml).toContain('Projector dark');
  });

  it('3. Standalone offline Sound Teaching Deck renders <progress id="off-progress">, #off-next-unpracticed, and 3D phoneme tiles in both modes', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    const offlineHtml = await w.AlloSoundTeachStudio.buildBundleTeachHtml({
      title: 'Wave 15 Offline Deck',
      words: ['ship', 'bus'],
      dictionary: dict,
    });
    expect(offlineHtml).toContain('box-shadow:0 4px 0 var(--accent)');

    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/deck.html', runScripts: 'dangerously' });
    doms.push(offDom);
    const od = offDom.window.document;

    // Single sounds mode has <progress> + Next unpracticed sound
    const sProg = od.getElementById('off-progress');
    expect(sProg).toBeTruthy();
    expect(sProg.value).toBe(0);
    expect(od.getElementById('off-next-unpracticed')).toBeTruthy();
    od.querySelector('[data-off-correct="1"]').click();
    expect(od.getElementById('off-progress').value).toBe(1);

    // Switch to Lesson words mode -> <progress max=2 value=0> + Next unpracticed word jump + All 2 practiced
    od.getElementById('off-mode-words').click();
    expect(od.getElementById('off-progress').max).toBe(2);
    expect(od.getElementById('off-progress').value).toBe(0);
    od.querySelector('[data-off-count-choice="3"]').click();
    expect(od.getElementById('off-progress').value).toBe(1);
    expect(od.getElementById('off-progress-note').textContent).toBe('1 of 2 practiced');

    od.getElementById('off-next-unpracticed').click();
    expect(od.querySelector('.tile').textContent).toBe('bus');
    expect(od.getElementById('off-next-unpracticed').hidden).toBe(true);

    od.querySelector('[data-off-count-choice="3"]').click();
    expect(od.getElementById('off-progress').value).toBe(2);
    expect(od.getElementById('off-progress-note').textContent).toBe('All 2 practiced');
  });

  it('4. All 4 Wave 15 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'adventure_rubric_module.js',
      'word_practice_ui.js',
      'word_practice_module.js',
      'packets_sound_teach_studio.js',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of files) {
      const rootHash = sha256(f);
      for (const m of mirrors) {
        expect(sha256(path.join(m, f)), `${f} mirror drift in ${m}`).toBe(rootHash);
      }
    }
  });
});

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

describe('Wave 9 Enhancements — T-Key Choral Blending & focusWord, Teacher Script Per-Word Blend Buttons, Spanish/French Citations', () => {
  it('1. Sound Teaching Sequences supports focusWord launch and T-key tap-through choral blending (live + offline HTML)', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    const realSetTimeout = w.setTimeout.bind(w);
    w.setTimeout = (fn, ms) => realSetTimeout(fn, ms > 20 ? 2 : ms);
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const studio = w.AlloSoundTeachStudio;
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    // focusWord jumps straight to "bus" (index 1) inside ['ship', 'bus']
    studio.open({
      words: ['ship', 'bus'],
      dictionary: dict,
      initialMode: 'words',
      focusWord: 'bus',
      loadTeachClips: async () => ({}),
      loadPhonemeClip: async () => '',
      loadWordClip: async () => '',
    });
    expect(w.document.querySelector('[data-sts-word-tile="bus"]')).toBeTruthy();

    // Hide word (H), then press T 3 times to step through /b/, /u/, /s/ -> Blend ready!
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'h', bubbles: true }));
    expect(w.document.querySelector('[data-sts-word-tile="bus"]').textContent).toBe('?');

    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    expect(w.document.querySelector('[data-sts-dot-index="0"]').getAttribute('data-sts-tapped')).toBe('true');
    expect(w.document.querySelector('[data-sts-dot-index="1"]').getAttribute('data-sts-tapped')).toBe('false');

    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    expect(w.document.querySelector('[data-sts-dot-index="1"]').getAttribute('data-sts-tapped')).toBe('true');
    expect(w.document.getElementById('sts-hear-word').getAttribute('data-sts-blend-ready')).toBe('false');

    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    expect(w.document.querySelector('[data-sts-dot-index="2"]').getAttribute('data-sts-tapped')).toBe('true');
    expect(w.document.getElementById('sts-hear-word').getAttribute('data-sts-blend-ready')).toBe('true');

    // 4th press of T blends the word, reveals "bus", and resets taps for the next choral round
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    await new Promise((r) => realSetTimeout(r, 40));
    expect(w.document.querySelector('[data-sts-word-tile="bus"]').textContent).toBe('bus');
    expect(w.document.getElementById('sts-hear-word').getAttribute('data-sts-blend-ready')).toBe('false');

    // Offline HTML export also supports T-key tap-through blending
    const offlineHtml = await studio.buildBundleTeachHtml({ title: 'T-Key Offline', words: ['ship'], dictionary: dict });
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/deck.html', runScripts: 'dangerously' });
    doms.push(offDom);
    const ow = offDom.window;
    const od = ow.document;
    od.getElementById('off-mode-words').click();
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    expect(od.getElementById('off-hear-word').getAttribute('data-blend-ready')).toBe('true');
  });

  it('2. Teacher Script (packets-print-cards.js) renders per-word Blend buttons jumping directly to focusWord and returning on Close', () => {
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
      title: 'Phonics Blend Lesson',
      words: ['ship', 'bus'],
      activities: ['blending'],
      dictionary: dict,
      core: w.AlloWordSoundsCore,
    });

    const busBlendBtn = w.document.querySelector('[data-di-teach-word="bus"]');
    expect(busBlendBtn).toBeTruthy();
    expect(busBlendBtn.textContent).toBe('Blend');

    // Clicking "Blend" on "bus" opens Sound Teaching Sequences in Lesson words mode focused directly on "bus"
    busBlendBtn.click();
    expect(w.document.getElementById('sound-teach-studio-view').hidden).toBe(false);
    expect(w.document.getElementById('sts-mode-words').getAttribute('aria-selected')).toBe('true');
    expect(w.document.querySelector('[data-sts-word-tile="bus"]')).toBeTruthy();

    // Closing returns cleanly to the Teacher Script view
    w.document.getElementById('sts-close').click();
    expect(w.document.getElementById('sound-teach-studio-view').hidden).toBe(true);
    expect(w.document.querySelector('[data-di-teach-word="bus"]')).toBeTruthy();
  });

  it('3. adventure_rubric_module.js parses Spanish and French paragraph citations (digits, ordinals, ranges, final) without false positives', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://alloflow.test/adventure.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    dom.window.eval(read('adventure_rubric_module.js'));
    const rubric = dom.window.AlloModules.AdventureRubric;

    // Spanish citations (accented and unaccented)
    expect(rubric.extractParagraphCitations('En el párrafo 1, el autor describe el río.', 4))
      .toMatchObject({ validRefs: [1], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('En los párrafos 1 y 2 se explica la causa.', 4))
      .toMatchObject({ validRefs: [1, 2], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('Según los párrafos 2 al 4, el clima cambió.', 4))
      .toMatchObject({ validRefs: [2, 3, 4], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('En el primer y segundo párrafos vemos la prueba.', 4))
      .toMatchObject({ validRefs: [1, 2], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('En el último párrafo el autor concluye.', 4))
      .toMatchObject({ validRefs: [4], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('En el párrafo final se resume el tema.', 5))
      .toMatchObject({ validRefs: [5], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('En el párrafo uno hay una pista.', 4))
      .toMatchObject({ validRefs: [1], outOfRangeRefs: [] });

    // French citations
    expect(rubric.extractParagraphCitations('Dans le paragraphe 1, la plante pousse.', 5))
      .toMatchObject({ validRefs: [1], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('Les paragraphes 1 et 2 montrent la différence.', 5))
      .toMatchObject({ validRefs: [1, 2], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('Dans le premier paragraphe et le dernier paragraphe.', 5))
      .toMatchObject({ validRefs: [1, 5], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('Les deuxième au quatrième paragraphes expliquent le cycle.', 5))
      .toMatchObject({ validRefs: [2, 3, 4], outOfRangeRefs: [] });

    // Anti-false-positive guards across English, Spanish, and French
    expect(rubric.extractParagraphCitations('En el párrafo 2, 100 personas llegaron al puente.', 5))
      .toMatchObject({ validRefs: [2], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('El primer día y el segundo mes llovió mucho.', 5))
      .toMatchObject({ validRefs: [], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('Le premier jour, deux amis sont partis.', 5))
      .toMatchObject({ validRefs: [], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('In paragraph 1 a two-year study began.', 5))
      .toMatchObject({ validRefs: [1], outOfRangeRefs: [] });
  });

  it('4. Keeps all 3 Wave-9 deliverables SHA-256 identical across root and all 3 desktop/ mirrors', () => {
    const deliverables = [
      'packets_sound_teach_studio.js',
      'packets-print-cards.js',
      'adventure_rubric_module.js',
    ];
    for (const file of deliverables) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'])) {
        expect(sha256(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
  });
});

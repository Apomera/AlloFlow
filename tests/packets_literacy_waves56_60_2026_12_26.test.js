import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function loadTakeHomeLoader() {
  const src = read('word_sounds_take_home_loader.js');
  const g = { crypto: webcrypto };
  g.window = g;
  new Function('window', src).call(g, g);
  return g.AlloWordSoundsTakeHome;
}

const CognateBridge = require(path.join(ROOT, 'packets_cognate_bridge.js'));
const SoundWall = require(path.join(ROOT, 'packets_sound_wall_card.js'));
const HeartWords = require(path.join(ROOT, 'packets_heart_words_en.js'));
const DeskCards = require(path.join(ROOT, 'packets_literacy_desk_cards.js'));
const FamilyNote = require(path.join(ROOT, 'packets_family_note.js'));
const ZipApi = require(path.join(ROOT, 'packets_zip.js'));

async function mountPacketDom(html) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.local/student.html' });
  const doc = dom.window.document;
  const until = async (fn, ms = 1500) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const val = fn();
      if (val) return val;
      await new Promise((r) => setTimeout(r, 15));
    }
    return fn();
  };
  const startBtn = await until(() => doc.querySelector('#app button.primary'));
  const nameIn = doc.querySelector('#learner-name');
  if (nameIn) nameIn.value = 'Alex';
  if (startBtn) startBtn.click();
  return { dom, doc, until };
}

describe('AlloFlow Packets — Deep Literacy Enhancements Waves 56–60', () => {
  it('Wave 56: Cognate Bridge adapter visualizes shared-root overlap letters with clean aria-label & false-friend alerts', async () => {
    const loader = loadTakeHomeLoader();
    const built = CognateBridge.buildCognateBridgePacket({
      loader,
      words: ['energy', 'analyze', 'observe', 'ecosystem'],
      homeLang: 'es',
      includeFalseFriends: true,
    });
    const { doc, until } = await mountPacketDom(built.html);
    const overlap = await until(() => doc.querySelector('[data-cm-overlap]'));
    expect(overlap).toBeTruthy();
    expect(overlap.textContent).toContain('[SHARED ROOT]');
    expect(overlap.getAttribute('aria-label')).toContain('Shared root letters');
  });

  it('Wave 57: Deep Academic Vocabulary adapters expose consistent Practice-mode audio buttons & non-color-only check marks', async () => {
    const loader = loadTakeHomeLoader();
    const mkLessonHtml = (act, rawItem) => {
      const prep = loader.CHECK_ADAPTERS[act].prepare(rawItem);
      return loader.buildHtml({
        schema: 'alloflow-take-home-lesson/v2',
        player: 'alloflow-word-sounds-take-home/2',
        lessonId: 'v57-' + act,
        revision: 'r1',
        language: 'en',
        title: 'Deep Vocab Audio Parity',
        mode: 'practice',
        deviceVoice: true,
        blocks: [{ activity: act, items: [Object.assign({ id: 'i1' }, prep.item, { target: prep.item.answer })] }],
        audio: {},
        images: {},
        submit: null,
      }, { readAloud: true, core: { soundAnswerMatches: (a, b) => String(a) === String(b) } });
    };

    const h1 = mkLessonHtml('vocab_example_sort', {
      word: 'adapt',
      meaning: 'change to fit a new place',
      cards: [
        { text: 'Camels store fat to survive in the hot desert.', fits: true, reason: 'Shows changing to fit the environment.' },
        { text: 'A rock stays the exact same shape forever.', fits: false, reason: 'Does not show adapting.' },
      ],
    });
    const d1 = await mountPacketDom(h1);
    expect(await d1.until(() => d1.doc.querySelector('[data-ves-hear]'))).toBeTruthy();
    // Pick one right and one wrong to trigger non-color-only ✓ / ✗ retry feedback
    d1.doc.querySelector('[data-ves-pick="c1:yes"]').click();
    d1.doc.querySelector('[data-ves-pick="c2:yes"]').click();
    d1.doc.querySelector('[data-ves-check]').click();
    expect(d1.doc.querySelector('[data-ves-reason="c1"]').textContent).toContain('\u2713');
    expect(d1.doc.querySelector('[data-ves-reason="c2"]').textContent).toContain('\u2717');

    const h2 = mkLessonHtml('vocab_context_clue', {
      word: 'observe',
      sentence: 'Scientists observe the stars carefully with a telescope to record new details.',
      cluePhrase: 'record new details',
      choices: ['watch closely to learn facts', 'forget something quickly', 'run across a field'],
      answer: 'watch closely to learn facts',
    });
    const d2 = await mountPacketDom(h2);
    expect(await d2.until(() => d2.doc.querySelector('[data-vcc-hear]'))).toBeTruthy();

    const h3 = mkLessonHtml('vocab_word_parts', {
      word: 'predict',
      focusPart: 'pre-',
      focusRole: 'prefix',
      partsExpr: 'pre- + dict',
      choices: ['before', 'after', 'without'],
      answer: 'before',
    });
    const d3 = await mountPacketDom(h3);
    expect(await d3.until(() => d3.doc.querySelector('[data-vwp-hear]'))).toBeTruthy();
  });

  it('Wave 58: Minimal-Pair Listening Warm-Up highlights contrasting graphemes and runs optional Quick Ear Check', async () => {
    const loader = loadTakeHomeLoader();
    const prep = loader.CHECK_ADAPTERS.contrast_warmup.prepare({
      wordA: 'sheep',
      wordB: 'ship',
      label: 'Long /ee/ vs. Short /i/',
      tip: 'Stretch long /ee/ in sheep; keep short /i/ quick in ship.',
    });
    const html = loader.buildHtml({
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: 'l1-ear-test',
      revision: 'r1',
      language: 'en',
      title: 'Minimal-Pair Ear Warm-Up',
      mode: 'practice',
      deviceVoice: true,
      blocks: [{ activity: 'contrast_warmup', items: [Object.assign({ id: 'cw-1' }, prep.item)] }],
      audio: {},
      images: {},
      submit: null,
    }, { readAloud: true, core: { soundAnswerMatches: (a, b) => String(a) === String(b) } });

    const { doc, until } = await mountPacketDom(html);
    const diffs = await until(() => doc.querySelectorAll('[data-l1-diff]').length === 2);
    expect(diffs).toBe(true);
    const quizBtn = doc.querySelector('[data-l1-quiz-btn]');
    expect(quizBtn).toBeTruthy();
    quizBtn.click();
    doc.querySelector('[data-l1-quiz-pick="a"]').click();
    expect(doc.querySelector('[data-l1-quiz-status]').textContent).toContain('Good ear');
  });

  it('Wave 59: Guided Reading Pathway exposes 1-click Printable Cut-and-Staple Paper Mini-Book export hidden in Zen mode', () => {
    const pwJs = read('packets-pathway.js');
    expect(pwJs).toContain("dlPaperBtn.id = 'pw-print-paper-minibook'");
    expect(pwJs).toContain("if ($('pw-print-paper-minibook')) $('pw-print-paper-minibook').hidden = state.zenMode;");
    expect(pwJs).toContain('buildPrintableMiniBookHtml');
  });

  it('Wave 60: Printable Bilingual Cognate & False-Friend Anchor Chart wired into Vocab Maker & 11-file K–12 Desk Kit ZIP', () => {
    const poster = DeskCards.buildCognateAnchorPosterHtml({ cognateBridge: CognateBridge });
    expect(poster.html).toContain("script-src 'none'");
    expect(poster.html).toContain("connect-src 'none'");
    expect(poster.html).not.toContain('<script');
    expect(poster.cognateCount).toBe(24);
    expect(poster.falseFriendCount).toBe(8);
    expect(poster.html).toContain('[WATCH OUT]');
    expect(poster.html).toContain('Five High-Utility Cognate Ending Shortcuts');

    const kit = DeskCards.buildCompleteLiteracyDeskKitZip({
      zipApi: ZipApi,
      soundWallCard: SoundWall,
      heartWords: HeartWords,
      cognateBridge: CognateBridge,
      familyNote: FamilyNote,
      homeLang: 'es',
      font: 'atkinson',
    });
    expect(kit.files.length).toBeGreaterThanOrEqual(11);
    expect(kit.files).toContain('10-Bilingual-Cognate-and-False-Friend-Anchor.html');

    expect(read('packets-vocab.html')).toContain('id="btn-vocab-cognate-poster"');
    expect(read('packets-vocab.js')).toContain('buildCognateAnchorPosterHtml');
    expect(read('packets-packs.js')).toContain("'packets_cognate_bridge.js'");
  });
});

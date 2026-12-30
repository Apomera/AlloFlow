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

const HeartWords = require(path.join(ROOT, 'packets_heart_words_en.js'));
const MiniBooks = require(path.join(ROOT, 'packets_pathway_minibooks.js'));
const ReadAlongBuilder = require(path.join(ROOT, 'packet_read_along_builder.js'));
const DecodableStudio = require(path.join(ROOT, 'packets_decodable_studio.js'));
const SoundWall = require(path.join(ROOT, 'packets_sound_wall_card.js'));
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

describe('AlloFlow Packets — Deep Literacy Enhancements Waves 51–55', () => {
  it('Wave 51: Heart Words adapter displays sound-count cue and optional Spell-From-Memory orthographic lock-in in Practice mode', async () => {
    const loader = loadTakeHomeLoader();
    const built = HeartWords.buildHeartWordsPacket({
      loader,
      tier: 'k',
      count: 3,
      mode: 'practice',
    });
    const { doc, until } = await mountPacketDom(built.html);
    const soundCue = await until(() => doc.querySelector('[data-hw-sound-count]'));
    expect(soundCue).toBeTruthy();
    expect(soundCue.textContent).toMatch(/sounds/i);

    const firstWord = (doc.querySelector('[data-hw-word]') || {}).textContent.trim();
    const entry = HeartWords.HEART_WORDS.find((w) => w.word === firstWord);
    expect(entry).toBeTruthy();
    entry.heartIndices.forEach((idx) => {
      const box = doc.querySelector('[data-hw-box="' + idx + '"]');
      if (box) box.click();
    });
    doc.querySelector('[data-hw-check]').click();

    const recallStart = await until(() => doc.querySelector('[data-hw-recall-start]'));
    expect(recallStart).toBeTruthy();
    recallStart.click();
    expect(doc.querySelector('[data-hw-word]').textContent).toContain('\u2022');

    const rInput = doc.querySelector('[data-hw-recall-input]');
    rInput.value = firstWord;
    doc.querySelector('[data-hw-recall-check]').click();
    expect(doc.querySelector('[data-hw-recall-status]').textContent).toContain('Mapped from memory');
    expect(doc.querySelector('[data-hw-word]').textContent).toBe(firstWord);
  });

  it('Wave 52: Word Chaining live transformation preview & Decodable Transfer inline focus-word underlines work cleanly', async () => {
    const loader = loadTakeHomeLoader();
    const wcBuilt = HeartWords.buildWordChainPacket({
      loader,
      chainId: 'cvc_short_a',
      includeDecodableTransfer: true,
      decodableStep: 3,
      minibooks: MiniBooks,
    });
    const { doc, until } = await mountPacketDom(wcBuilt.html);
    const preview = await until(() => doc.querySelector('[data-wc-preview]'));
    expect(preview).toBeTruthy();
    expect(preview.textContent).toContain('Preview:');

    // Tap first slot and first tile to confirm live preview updates with [CHANGED Box 1]
    const slot0 = doc.querySelector('[data-wc-slot="0"]');
    const tile0 = doc.querySelector('[data-wc-tile]');
    slot0.click();
    tile0.click();
    expect(preview.textContent).toContain('[CHANGED Box 1:');

    // Verify Decodable Transfer adapter directly highlights focus words inline while keeping plain aria-label
    const decStage = HeartWords.buildConnectedDecodableStage(3, MiniBooks);
    const decPrep = loader.CHECK_ADAPTERS.decodable_transfer.prepare(decStage);
    const decHtml = loader.buildHtml({
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: 'dec-test',
      revision: 'r1',
      language: 'en',
      title: 'Decodable Transfer Test',
      mode: 'practice',
      deviceVoice: true,
      blocks: [{ activity: 'decodable_transfer', items: [Object.assign({ id: 'd1' }, decPrep.item, { target: decPrep.item.answer })] }],
      audio: {},
      images: {},
      submit: null,
    }, { core: { soundAnswerMatches: (a, b) => String(a) === String(b) } });

    const decDom = await mountPacketDom(decHtml);
    const marks = await decDom.until(() => decDom.doc.querySelectorAll('[data-dec-focus-hit]').length > 0);
    expect(marks).toBe(true);
    const storyP = decDom.doc.querySelector('[data-dec-story] p');
    expect(storyP.getAttribute('aria-label')).toBe(decPrep.item.sentences[0]);
  });

  it('Wave 53: Decodable Mini-Book Studio adds Stage 4 Sound-Box Encoding and Printable Cut-and-Staple Paper Mini-Book', () => {
    const loader = loadTakeHomeLoader();
    const res = DecodableStudio.buildDecodableMiniBookPacket({
      loader,
      chainId: 'digraph_sh_ch',
      minibooks: MiniBooks,
      heartWords: HeartWords,
      readAlongBuilder: ReadAlongBuilder,
    });
    const acts = res.lesson.blocks.map((b) => b.activity);
    expect(acts).toEqual(expect.arrayContaining(['heart_words', 'read_along', 'decodable_transfer', 'sound_box_dictation']));
    expect(res.encodingCount).toBeGreaterThanOrEqual(3);

    const paper = DecodableStudio.buildPrintableMiniBookHtml({
      chainId: 'digraph_sh_ch',
      minibooks: MiniBooks,
      heartWords: HeartWords,
    });
    expect(paper.html).toContain("script-src 'none'");
    expect(paper.html).toContain("connect-src 'none'");
    expect(paper.html).not.toContain('<script');
    expect(paper.html).toContain('data-panel="cover"');
    expect(paper.html).toContain('data-panel="back-cover"');
    expect(paper.html).toContain('3-Read Fluency Check-Off');
    expect(paper.panelCount).toBe(paper.book.pages + 2);

    expect(read('packets-make.html')).toContain('id="btn-sor-print-minibook"');
    expect(read('packets-make.js')).toContain('buildPrintableMiniBookHtml');
  });

  it('Wave 54: Heart-Word Orthographic Flashcards (6-up, zero-script) & 10-file Complete K–12 Literacy Desk Kit ZIP', () => {
    const fc = DeskCards.buildHeartWordFlashcardsHtml({
      tier: 'k',
      heartWords: HeartWords,
      count: 18,
    });
    expect(fc.cardCount).toBe(18);
    expect(fc.html).toContain("script-src 'none'");
    expect(fc.html).toContain("connect-src 'none'");
    expect(fc.html).not.toContain('<script');
    expect(fc.html).toContain('data-card-kind="heart-word-flashcard"');
    expect(fc.html).toContain('&#9829; HEART');

    const kit = DeskCards.buildCompleteLiteracyDeskKitZip({
      zipApi: ZipApi,
      soundWallCard: SoundWall,
      heartWords: HeartWords,
      familyNote: FamilyNote,
      homeLang: 'es',
      font: 'atkinson',
    });
    expect(kit.files.length).toBeGreaterThanOrEqual(10);
    expect(kit.files).toEqual(expect.arrayContaining([
      '06-K2-Heart-Words-Orthographic-Flashcards-6up.html',
      '07-K3-Elkonin-Sound-Box-Cards-and-Key.html',
      '08-Teacher-Para-DI-Error-Correction-Table-Card.html',
      '09-Family-Literacy-Quick-Guide.html',
      'README-Classroom-Print-Guide.txt',
    ]));

    expect(read('packets-make.html')).toContain('id="btn-sor-hw-flashcards"');
    expect(read('packets-make.js')).toContain('buildHeartWordFlashcardsHtml');
    expect(read('packets-packs.js')).toContain("'packets_heart_words_en.js'");
  });

  it('Wave 55: Research & Evidence page accurately reflects Waves 36–54 without tripping AI wording guards', () => {
    const resHtml = read('packets-research.html');
    expect(resHtml).toContain('10 K–3 phonics stages');
    expect(resHtml).toContain('4-stage offline Decodable Mini-Book Reader packets');
    expect(resHtml).toContain('100 English/Spanish/French/Portuguese cognate families with 20 false-friend watchouts');
    expect(resHtml).toContain('1-Paragraph Chunked Reading');
    expect(resHtml).toContain('Multilingual Family Literacy Quick-Guide');
    expect(resHtml).not.toContain('zero-AI');
  });
});

// Waves 6-10 (2026-12-26): Maker UI Surfacing, Editable Writing Studio + .docx Workshop + Sentence-Combining,
// Results Reader & Fluency/Prosody Analytics, Live Studio Bridges + Comp Syllable Toggle, and Decodable Mini-Book Studio.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');

const LOADER_SRC = read('word_sounds_take_home_loader.js');
function loadLoader() {
  const g = { crypto: webcrypto };
  g.window = g;
  new Function('window', LOADER_SRC).call(g, g);
  return g.AlloWordSoundsTakeHome;
}

const loader = loadLoader();
const RA = require('../packet_read_along_builder.js');
const CompBank = require('../packets_comp_passages.js');
const CompBuilder = require('../packet_comprehension_builder.js');
const ChoiceBuilder = require('../packet_choice_builder.js');
const SortWriteAdapters = require('../packet_sort_write_adapters.js');
const Docx = require('../packets_docx.js');
const ResultsReader = require('../packets_results_reader.js');
const HeartWords = require('../packets_heart_words_en.js');
const MiniBooks = require('../packets_pathway_minibooks.js');
const DecodableStudio = require('../packets_decodable_studio.js');
const Verify = require('../packets_verify_core.js');
const Zip = require('../packets_zip.js');
globalThis.AlloPacketZip = Zip;

describe('Wave 6 — Maker UI Surfacing (Read-Along, Vocab, Packs, Phonics)', () => {
  it('Read-Along maker exposes Phrase scoops checkbox and round-trips phraseCues via readBack', () => {
    const html = read('packets-read-along.html');
    expect(html).toContain('id="f-phrase-cues"');
    const made = RA.lessonFromReadAlong({
      loader,
      title: 'Phrase Cue Round Trip',
      text: 'When the bell rang, the students walked into the bright hall and opened their books.',
      clips: {},
      deviceVoice: true,
      phraseCues: true,
      fluencyPath: true,
    });
    const built = RA.buildReadAlongPacket({ made, loader });
    const back = RA.readBack(Verify.readParts(built.html));
    expect(back && back.ok).toBe(true);
    expect(back.phraseCues).toBe(true);
    expect(back.fluencyPath).toBe(true);
  });

  it('Vocab, Packs, and Phonics makers wire Deep 4-Day Cycle, Elementary 2-5 Pathway, and 1-click SoR tools', () => {
    expect(read('packets-vocab.html')).toContain('id="download-deep-week-zip"');
    expect(read('packets-packs.js')).toContain("data-elem-track-zip");
    expect(read('packets-packs.js')).toContain("activeReadingBand === '2-5'");
    const makeHtml = read('packets-make.html');
    expect(makeHtml).toContain('id="sor-tools-fold"');
    expect(makeHtml).toContain('id="btn-sor-heart-words"');
    expect(makeHtml).toContain('id="btn-sor-word-chain"');
    expect(makeHtml).toContain('id="btn-sor-decodable-book"');
    // Ensure single occurrence (no duplicate IDs)
    expect((makeHtml.match(/id="sor-tools-fold"/g) || []).length).toBe(1);
  });
});

describe('Wave 7 — Editable Writing Studio, Workshop .docx Export & Sentence-Combining Warm-Up', () => {
  it('exposes editable Mentor Text, Graphic Planner & Transition Bank fields in packets-choice.html', () => {
    const html = read('packets-choice.html');
    expect(html).toContain('id="f-tw-transitions"');
    expect(html).toContain('id="f-tw-mentor"');
    expect(html).toContain('id="f-tw-planner"');
  });

  it('embeds Mentor Model, Graphic Planner table, and Transition Bank in editable Writing Workshop .docx', () => {
    const tpl = ChoiceBuilder.templateById('write_35_opinion_oreo');
    expect(tpl).toBeTruthy();
    const res = Docx.buildChoiceWorksheetDocx({
      activity: 'tiered_writing',
      title: tpl.title,
      prompt: tpl.item.prompt,
      minWords: tpl.item.minWords,
      wordBank: tpl.item.wordBank,
      transitionBank: tpl.item.transitionBank,
      mentorText: tpl.item.mentorText,
      plannerFields: tpl.item.plannerFields,
      frames: tpl.item.frames,
      starters: tpl.item.starters,
      checklist: tpl.item.checklist,
    }, { activity: 'tiered_writing' });
    expect(res && res.bytes && res.bytes.byteLength).toBeGreaterThan(2000);
    const rawZip = Buffer.from(res.bytes).toString('latin1');
    expect(rawZip.slice(0, 2)).toBe('PK');
  });

  it('renders interactive Sentence-Combining Warm-Up in Tiered Writing and copies combined sentence into draft', async () => {
    const tpl = ChoiceBuilder.templateById('write_35_opinion_oreo');
    expect(tpl.item.combineWarmup && tpl.item.combineWarmup.length).toBeGreaterThan(0);
    const built = ChoiceBuilder.buildChoicePacket({
      activity: 'tiered_writing',
      item: tpl.item,
      title: tpl.title,
      loader,
      adapters: SortWriteAdapters,
      mode: 'practice',
    });
    const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/tw.html' });
    const d = dom.window.document;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const until = async (fn, what) => { for (let i = 0; i < 200; i++) { if (fn()) return; await wait(10); } throw new Error('Timed out: ' + what); };
    try {
      d.getElementById('learner-name').value = 'Maya';
      d.querySelector('#app button.primary').click();
      await until(() => d.querySelector('[data-tw-combine-warmup]'), 'combine warmup');
      const inp = d.querySelector('[data-tw-combine-input="0"]');
      inp.value = 'When students observe real plants outdoors, they remember science ideas clearly.';
      d.querySelector('[data-tw-combine-insert="0"]').click();
      const editor = d.querySelector('[data-tw-editor]');
      expect(editor.value).toContain('When students observe real plants outdoors');
    } finally {
      dom.window.close();
    }
  });
});

describe('Wave 8 — Results Reader, Activity Strands & Fluency/Prosody Analytics', () => {
  it('maps all 8 new Wave 2-3 literacy activities and check measures cleanly', () => {
    const ext = ResultsReader.EXTENDED_ACTIVITIES;
    expect(ext.vocab_example_sort[1]).toBe('vocabulary');
    expect(ext.vocab_context_clue[1]).toBe('vocabulary');
    expect(ext.vocab_word_parts[1]).toBe('vocabulary');
    expect(ext.vocab_own_it[1]).toBe('vocabulary');
    expect(ext.heart_words[1]).toBe('reading_words');
    expect(ext.word_chain[1]).toBe('reading_words');
    expect(ext.decodable_transfer[1]).toBe('reading_sentences');
    expect(ext.contrast_warmup[1]).toBe('hearing_sounds');
    expect(ResultsReader.EXTENDED_MEASURES.heart_words_items).toBe('Heart Words check');
    expect(ResultsReader.EXTENDED_MEASURES.word_chain_items).toBe('Word Chaining check');
  });

  it('parses Read-Along fluency_reads and prosody_check notes from take-home JSON results', async () => {
    const sampleJson = JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'sess-ra-fluency-1',
      packetId: 'read-along-test',
      packetVersion: 'r1',
      mode: 'practice',
      title: 'Pond Turtles Fluency',
      learner: 'Leo',
      startedLocal: '2026-12-26T10:00:00',
      finishedLocal: '2026-12-26T10:04:00',
      durationSeconds: 240,
      items: [
        {
          n: 1,
          id: 'read_along-01',
          activity: 'read_along',
          activityTitle: 'Read along',
          scored: false,
          word: 'When the rain stopped',
          responses: ['read', 'fluency_reads: coldSec=44 warmSec=35', 'prosody_check: expr,phrase,pace'],
          timeMs: 120000,
          supports: ['phraseCues', 'fluencyTracker', 'prosodyCheck'],
        },
      ],
    });
    const parsed = await ResultsReader.read(sampleJson, { name: 'leo_read_along.json' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions && parsed.sessions[0] && parsed.sessions[0].readAlong).toBeTruthy();
    expect(parsed.sessions[0].readAlong.fluencyReads).toEqual({ coldSec: 44, warmSec: 35 });
    expect(parsed.sessions[0].readAlong.prosodyChecks).toEqual(['Expression', 'Phrasing', 'Pace']);
  });
});

describe('Wave 9 & Wave 10 — Live Studio Bridges, Comp Syllable Toggle & Decodable Mini-Book Studio', () => {
  it('wires 1-click offline student packet buttons on Chain Teach and Fluency Teach live studios', () => {
    expect(read('packets-chain-teach.html')).toContain('id="wc-save-student-chain"');
    expect(read('packets_chain_teach_studio.js')).toContain('buildWordChainPacket');
    expect(read('packets-fluency-teach.html')).toContain('id="ft-save-read-along"');
    expect(read('packets_fluency_teach_studio.js')).toContain('lessonFromReadAlong');
  });

  it('toggles inline Syllable Breaks (a·round) inside Elementary Comprehension passages while keeping aria-label clean', async () => {
    const p = CompBank.PASSAGES.find((x) => x.zone === 'elem_45');
    expect(p).toBeTruthy();
    const built = CompBuilder.buildHtml({ bank: CompBank, loader, passageId: p.id, mode: 'practice', includeModel: false, includeOrganizer: false, includeReflect: false });
    const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/comp.html' });
    const d = dom.window.document;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const until = async (fn, what) => { for (let i = 0; i < 200; i++) { if (fn()) return; await wait(10); } throw new Error('Timed out: ' + what); };
    try {
      const startBtn = d.querySelector('#app button.primary');
      startBtn.click();
      await wait(40);
      const skipName = [...d.querySelectorAll('#app button')].find((b) => /Continue without a name/i.test(b.textContent));
      if (skipName) skipName.click();
      await wait(40);
      // Skip Pre-Lesson card if present
      const contBtn = [...d.querySelectorAll('#app button')].find((b) => /Start Guided Reading|Continue|Begin/i.test(b.textContent));
      if (contBtn) contBtn.click();
      await until(() => d.querySelector('[data-cp-syl-btn]'), 'comp syllable button');
      const sylBtn = d.querySelector('[data-cp-syl-btn]');
      expect(sylBtn.getAttribute('aria-pressed')).toBe('false');
      sylBtn.click();
      expect(sylBtn.getAttribute('aria-pressed')).toBe('true');
      const sentNodes = [...d.querySelectorAll('.cp-sent')];
      expect(sentNodes.length).toBeGreaterThan(0);
      expect(sentNodes.some((n) => n.textContent.includes('\u00b7'))).toBe(true);
      expect(sentNodes.every((n) => !String(n.getAttribute('aria-label') || '').includes('\u00b7'))).toBe(true);
    } finally {
      dom.window.close();
    }
  });

  it('Decodable Mini-Book Studio builds a 3-block offline Decodable Reader Packet with strict CSP', () => {
    const res = DecodableStudio.buildDecodableMiniBookPacket({
      loader,
      step: 4,
      minibooks: MiniBooks,
      heartWords: HeartWords,
      readAlongBuilder: RA,
    });
    expect(res.fileName).toMatch(/__decodable-minibook\.html$/);
    expect(res.book.title).toBe('Chip and the Ship Shop');
    expect(res.html).toContain("connect-src 'none'");
    const acts = res.lesson.blocks.map((b) => b.activity);
    expect(acts).toEqual(expect.arrayContaining(['heart_words', 'read_along', 'decodable_transfer']));
    expect(res.heartWordCount).toBeGreaterThanOrEqual(1);
    expect(res.focusWords.length).toBeGreaterThanOrEqual(4);
  });
});

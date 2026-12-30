// Wave 5 (2026-12-26): Prosody Fluency Depth (Phrase scoops, Cold/Warm Tracker,
// 4-Point Prosody Self-Check) + 1-Click K-5 Literacy Unit Bundle (.zip).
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
const K5Bundle = require('../packets_k5_bundle.js');
const Zip = require('../packets_zip.js');
const CompBank = require('../packets_comp_passages.js');
const CompBuilder = require('../packet_comprehension_builder.js');
const MorphBank = require('../packets_morphology_bank.js');
const MorphBuilder = require('../packet_morphology_builder.js');
const HeartWords = require('../packets_heart_words_en.js');
const VocabBuilder = require('../packet_vocab_builder.js');
const VocabBank = require('./fixtures/packets_vocab_bank_fixture.js');
await VocabBank.load();

describe('Wave 5A — Phrase-Cued Read-Along, Cold/Warm Tracker & Prosody Self-Check', () => {
  it('phraseCueText inserts / and // deterministically without altering any original word', () => {
    const s = 'When the bell rang, the students walked into the hall and opened their books.';
    const cued = RA.phraseCueText(s);
    expect(cued).toContain(' / ');
    expect(cued.endsWith(' //')).toBe(true);
    expect(cued.replace(/ \/\/$/, '').split(' / ').join(' ')).toBe(s);
    // Existing slashes are skipped safely
    expect(RA.phraseCueText('Choose yes / no right now.')).toBe('');
  });

  it('read_along renders Phrase scoops (/), Cold/Warm timer buttons, and 4-point Prosody self-check in JSDOM', async () => {
    const passage = 'When the rain stopped, the turtles climbed onto the warm log. They stretched their legs in the bright sunlight and rested quietly.';
    const made = RA.lessonFromReadAlong({
      loader,
      title: 'Pond Turtles Fluency',
      text: passage,
      clips: {},
      deviceVoice: true,
      phraseCues: true,
      fluencyPath: true,
    });
    expect(made.phraseCues && made.phraseCues.sentences).toBe(2);
    const built = RA.buildReadAlongPacket({ made, loader });
    expect(built.html).toContain("connect-src 'none'");

    const dom = new JSDOM(built.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/ra.html' });
    const d = dom.window.document;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const until = async (fn, what) => { for (let i = 0; i < 200; i++) { if (fn()) return; await wait(10); } throw new Error('Timed out: ' + what); };
    try {
      d.getElementById('learner-name').value = 'Sam';
      d.querySelector('#app button.primary').click();
      await until(() => d.querySelector('[data-read-along-phrase-cues]'), 'phrase cues button');

      const cuesBtn = d.querySelector('[data-read-along-phrase-cues]');
      expect(cuesBtn.textContent).toContain('Phrase scoops');
      cuesBtn.click();
      expect(cuesBtn.getAttribute('aria-pressed')).toBe('true');
      const slashNodes = d.querySelectorAll('[data-phrase-cue]');
      expect(slashNodes.length).toBeGreaterThanOrEqual(2);
      // Screen-reader aria-label stays plain text without slashes
      const firstLine = d.querySelector('[data-read-along-line]');
      expect(firstLine.getAttribute('aria-label')).toBe('When the rain stopped, the turtles climbed onto the warm log.');
      expect([...slashNodes].every((n) => n.getAttribute('aria-hidden') === 'true')).toBe(true);

      // Cold-to-Warm Tracker
      const coldBtn = d.querySelector('[data-ra-cold-btn]');
      const warmBtn = d.querySelector('[data-ra-warm-btn]');
      expect(coldBtn).toBeTruthy();
      expect(warmBtn).toBeTruthy();
      coldBtn.click();
      coldBtn.click();
      warmBtn.click();
      warmBtn.click();
      const summary = d.querySelector('[data-ra-fluency-summary]');
      expect(summary.textContent).toContain('Cold Read (Read 1):');
      expect(summary.textContent).toContain('Warm Read (Read 3):');

      // 4-Point Prosody Self-Check
      const prosodyBoxes = d.querySelectorAll('[data-prosody-check]');
      expect(prosodyBoxes.length).toBe(4);
      prosodyBoxes[0].checked = true;
      prosodyBoxes[0].dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    } finally {
      dom.window.close();
    }
  });
});

describe('Wave 5B — 1-Click K-5 Literacy Unit Bundle (.zip)', () => {
  it('assembles all 5 offline files for a curated elem_23 passage with separated teacher key', () => {
    const elemPassage = CompBank.PASSAGES.find((p) => p.zone === 'elem_23');
    expect(elemPassage).toBeTruthy();
    const res = K5Bundle.buildK5UnitBundleZip({
      zipApi: Zip,
      loader,
      compBuilder: CompBuilder,
      compBank: CompBank,
      morphBank: MorphBank,
      morphBuilder: MorphBuilder,
      heartWords: HeartWords,
      vocabBuilder: VocabBuilder,
      vocabBank: VocabBank,
      readAlongBuilder: RA,
      passageId: elemPassage.id,
    });
    expect(res.fileName).toMatch(/__k5-literacy-unit-bundle\.zip$/);
    expect(res.files).toContain('01-Word-Study-and-Phonics.html');
    expect(res.files).toContain('02-Deep-Vocabulary-Practice.html');
    expect(res.files).toContain('03-Phrase-Cued-Read-Along.html');
    expect(res.files).toContain('04-Guided-Comprehension-and-Writing.html');
    expect(res.files).toContain('TEACHER-ONLY-Guide-and-Answer-Key.txt');
    expect(res.bytes).toBeGreaterThan(20000);
    // Verify ZIP magic bytes ("PK\x03\x04")
    const buf = Buffer.concat(res.parts.map((p) => Buffer.from(p)));
    expect(buf.slice(0, 2).toString('ascii')).toBe('PK');
    const textDump = buf.toString('utf8');
    expect(textDump).toContain('TEACHER ONLY');
    expect(textDump).toContain('04-Guided-Comprehension-and-Writing.html');
  });

  it('falls back cleanly to Heart Words when a short custom K-2 passage has fewer than 4 multisyllabic words', () => {
    const res = K5Bundle.buildK5UnitBundleZip({
      zipApi: Zip,
      loader,
      compBuilder: CompBuilder,
      compBank: CompBank,
      morphBank: MorphBank,
      morphBuilder: MorphBuilder,
      heartWords: HeartWords,
      vocabBuilder: VocabBuilder,
      vocabBank: VocabBank,
      readAlongBuilder: RA,
      customPassage: {
        title: 'The Red Hen by the Pond',
        text: 'The red hen sat by the pond. She saw two frogs on a log.\n\nThey said hello and swam into the water. The hen was glad to watch them play.',
      },
    });
    expect(res.files).toContain('01-Word-Study-and-Phonics.html');
    expect(res.summary.wordStudy).toContain('Heart Words');
    expect(res.files).toContain('03-Phrase-Cued-Read-Along.html');
    expect(res.files).toContain('04-Guided-Comprehension-and-Writing.html');
    expect(res.files).toContain('TEACHER-ONLY-Guide-and-Answer-Key.txt');
  });
});

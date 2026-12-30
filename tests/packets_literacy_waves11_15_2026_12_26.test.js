// Waves 11-15 (2026-12-26): Sound-Box Dictation (Elkonin encoding), Complete Live-Studio Student Bridges,
// Comprehension Partner Discussion & Reading Notes, Bilingual Cognate Detective & False-Friend Watchouts,
// Student Progress Portfolio expansion & CBM Error-Pattern Next-Step Prescriptions.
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
const HeartWords = require('../packets_heart_words_en.js');
const CompBank = require('../packets_comp_passages.js');
const CompBuilder = require('../packet_comprehension_builder.js');
const CognateBridge = require('../packets_cognate_bridge.js');
const ResultsReader = require('../packets_results_reader.js');
const MyProgress = require('../packets-my-progress.js');

describe('Wave 11 — Interactive Orthographic Sound-Box Dictation & Spelling Studio Bridge', () => {
  it('registers sound_box_dictation in loader, splits graphemes cleanly, and gives box-by-box diagnostic cues in JSDOM', async () => {
    expect(loader.CHECK_ADAPTERS.sound_box_dictation).toBeTruthy();
    expect(HeartWords.splitSoundBoxes('ship')).toEqual(['sh', 'i', 'p']);
    const pkt = HeartWords.buildSoundBoxDictationPacket({
      loader,
      entries: [{ word: 'ship', boxes: ['sh', 'i', 'p'], sentence: 'The red ship sailed into the bay.' }],
      mode: 'practice',
    });
    expect(pkt.wordCount).toBe(1);
    expect(pkt.html).toContain("connect-src 'none'");

    const dom = new JSDOM(pkt.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/sbd.html' });
    const d = dom.window.document;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const until = async (fn, what) => { for (let i = 0; i < 200; i++) { if (fn()) return; await wait(10); } throw new Error('Timed out: ' + what); };
    try {
      d.getElementById('learner-name').value = 'Noah';
      d.querySelector('#app button.primary').click();
      await until(() => d.querySelector('[data-sbd-box="0"]'), 'sound boxes');
      // Miss box 0 ("s" instead of "sh") -> diagnostic cue points to Sound Box 1
      d.querySelector('[data-sbd-box="0"]').value = 's';
      d.querySelector('[data-sbd-box="1"]').value = 'i';
      d.querySelector('[data-sbd-box="2"]').value = 'p';
      d.querySelector('[data-sbd-check]').click();
      expect(d.querySelector('[data-sbd-badge="0"]').textContent).toContain('\u2717');
      expect(d.querySelector('[data-sbd-badge="1"]').textContent).toContain('\u2713');
      expect(d.querySelector('[data-sbd-diag]').textContent).toContain('Sound Box 1');

      // Correct on retry
      d.querySelector('[data-sbd-box="0"]').value = 'sh';
      d.querySelector('[data-sbd-check]').click();
      expect(d.querySelector('[data-sbd-diag]').textContent).toContain('[sh] [i] [p]');
    } finally {
      dom.window.close();
    }
  });

  it('wires 1-click Sound-Box Dictation, Sentence Combining & Deep Vocabulary bridges on live teaching studios', () => {
    expect(read('packets-spelling-teach.html')).toContain('id="st-save-dictation-packet"');
    expect(read('packets_spelling_teach_studio.js')).toContain('buildSoundBoxDictationPacket');
    expect(read('packets-sentence-teach.html')).toContain('id="se-save-writing-packet"');
    expect(read('packets_sentence_teach_studio.js')).toContain('buildChoicePacket');
    expect(read('packets-vocab-teach.html')).toContain('id="vt-save-deep-vocab"');
    expect(read('packets_vocab_teach_studio.js')).toContain('example_sort');
  });
});

describe('Wave 13 — Comprehension Partner Discussion & Reading Notes + Extended Discussion .docx', () => {
  it('renders Partner Discussion & Reading Notes card on reflection save and includes Partner Talk Stems in docx model', () => {
    const p = CompBank.PASSAGES.find((x) => x.zone === 'elem_23');
    const docxModel = CompBuilder.buildDocxModel({ bank: CompBank, passageId: p.id, includeReflect: true });
    const discSection = docxModel.sections[docxModel.sections.length - 1];
    expect(discSection.heading).toContain('Partner Talk Stems');
    expect(discSection.directions).toContain('In Paragraph ___');

    // Direct render check of renderCompReflect discussion notes card
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>');
    const doc = dom.window.document;
    const root = doc.getElementById('root');
    const el = (tag, attrs, children) => {
      const n = doc.createElement(tag);
      Object.entries(attrs || {}).forEach(([k, v]) => {
        if (v == null || v === false) return;
        if (k === 'text') n.textContent = String(v);
        else if (k === 'on') Object.entries(v).forEach(([ev, fn]) => n.addEventListener(ev, fn));
        else if (k === 'hidden') n.hidden = !!v;
        else n.setAttribute(k, v === true ? '' : String(v));
      });
      (children || []).forEach((c) => { if (c) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
      return n;
    };
    const resolved = CompBank.resolvePassage(p.id);
    CompBuilder.ADAPTERS.comp_reflect.render({
      passageTitle: resolved.title,
      paragraphs: resolved.paragraphs,
      prompt: 'Explain the main idea with evidence from the text.',
      writingMode: resolved.writingMode || 'race',
    }, {
      root,
      el,
      check: false,
      isDone: () => false,
      support: () => {},
      answer: () => 'correct',
      sessionCache: { compMarks: { '0:0': 'key' } },
    });
    const ta = root.querySelector('textarea');
    ta.value = 'In Paragraph 1, the passage explains how living things share the pond habitat carefully.';
    root.querySelector('[data-comp-reflect-save]').click();
    const notesCard = root.querySelector('[data-cp-discussion-notes]');
    expect(notesCard).toBeTruthy();
    expect(notesCard.hidden).toBe(false);
    expect(notesCard.textContent).toContain('[KEY IDEA] (P1)');
    expect(notesCard.textContent).toContain('PARTNER DISCUSSION STEMS:');
    expect(root.querySelector('[data-cp-copy-notes]')).toBeTruthy();
  });
});

describe('Wave 14 — Bilingual Academic Cognate Bridge & False-Friend Watchouts', () => {
  it('provides 60+ curated academic cognates, 15+ false friends, text scanner, and offline Cognate Detective packet', async () => {
    expect(CognateBridge.COGNATES.length).toBeGreaterThanOrEqual(60);
    expect(CognateBridge.FALSE_FRIENDS.length).toBeGreaterThanOrEqual(15);
    expect(loader.CHECK_ADAPTERS.cognate_match).toBeTruthy();

    const scan = CognateBridge.findCognatesInText('Scientists analyze how the ecosystem and atmosphere respond to actual climate shifts near the library.', 'es');
    expect(scan.cognates.map((c) => c.en)).toEqual(expect.arrayContaining(['analyze', 'ecosystem', 'atmosphere', 'climate']));
    expect(scan.falseFriends.map((f) => f.en)).toEqual(expect.arrayContaining(['actual', 'library']));

    const pkt = CognateBridge.buildCognateBridgePacket({ loader, lang: 'es', domain: 'Science', count: 4 });
    expect(pkt.fileName).toBe('bilingual-cognate-detective-es.html');
    expect(pkt.itemCount).toBe(6); // 4 cognates + 2 false friends
    expect(pkt.html).toContain("connect-src 'none'");

    const dom = new JSDOM(pkt.html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/cog.html' });
    const d = dom.window.document;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const until = async (fn, what) => { for (let i = 0; i < 200; i++) { if (fn()) return; await wait(10); } throw new Error('Timed out: ' + what); };
    try {
      d.getElementById('learner-name').value = 'Sofia';
      d.querySelector('#app button.primary').click();
      await until(() => d.querySelector('[data-cm-badge]'), 'cognate badge');
      expect(d.querySelector('[data-cm-badge]').textContent).toContain('COGNATE BRIDGE');
      expect(d.querySelectorAll('[data-choice]').length).toBe(4);
    } finally {
      dom.window.close();
    }
    expect(read('packets-vocab.html')).toContain('id="btn-cognate-detective"');
  });
});

describe('Wave 15 — Results Reader, My Reading Progress Portfolio & CBM Prescriptions', () => {
  it('registers sound_box_dictation and cognate_match in ResultsReader and classifies new strands in MyProgress', () => {
    expect(ResultsReader.EXTENDED_ACTIVITIES.sound_box_dictation[1]).toBe('spelling');
    expect(ResultsReader.EXTENDED_ACTIVITIES.cognate_match[1]).toBe('vocabulary');
    expect(ResultsReader.EXTENDED_MEASURES.sound_box_dictation_items).toBe('Sound-Box Dictation check');
    expect(ResultsReader.EXTENDED_MEASURES.cognate_match_items).toBe('Bilingual Cognate check');

    const sum = MyProgress.summarizeSessions([
      { sessionId: 's1', date: '2026-12-26', mode: 'practice', items: [{ activity: 'heart_words', scored: true, attempted: true, correct: true, firstTry: true }] },
      { sessionId: 's2', date: '2026-12-26', mode: 'practice', items: [{ activity: 'sound_box_dictation', scored: true, attempted: true, correct: true, firstTry: true }] },
      { sessionId: 's3', date: '2026-12-26', mode: 'practice', items: [{ activity: 'cognate_match', scored: true, attempted: true, correct: true, firstTry: true }] },
      { sessionId: 's4', date: '2026-12-26', mode: 'practice', title: 'OREO Opinion Writing', items: [{ activity: 'tiered_writing', responses: ['In my opinion, daily outdoor science helps students observe real plants closely.'] }] },
      { sessionId: 's5', date: '2026-12-26', mode: 'practice', items: [{ activity: 'decodable_transfer', scored: true, attempted: true, correct: true, firstTry: true }] },
      { sessionId: 's6', date: '2026-12-26', mode: 'practice', items: [{ activity: 'read_along', scored: false, attempted: true, responses: ['read'] }] },
    ]);
    expect(sum.byStrand.word_study_morphology.sessions).toBe(3);
    expect(sum.byStrand.grammar_syntax.sessions).toBe(1);
    expect(sum.byStrand.maze_fluency.sessions).toBe(2);
    expect(sum.writtenPortfolio.length).toBe(1);
    expect(sum.writtenPortfolio[0].text).toContain('daily outdoor science');
    expect(read('packets-literacy-cbm.js')).toContain('data-cbm-next-step');
  });
});

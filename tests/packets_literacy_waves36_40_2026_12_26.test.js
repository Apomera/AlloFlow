import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const DeskCards = require(path.join(ROOT, 'packets_literacy_desk_cards.js'));

describe('Literacy Enhancements Waves 36-40 (2026-12-26)', () => {
  it('Wave 36: Present & Print adds Heart Words + Academic Cognates decks and strict zero-script Elkonin Sound-Box cards', () => {
    expect(DeskCards.splitWordForBoxes('ship')).toEqual(['sh', 'i', 'p']);
    expect(DeskCards.splitWordForBoxes('train')).toEqual(['t', 'r', 'ai', 'n']);
    expect(DeskCards.splitWordForBoxes('cake')).toEqual(['c', 'a', 'ke']);

    const elk = DeskCards.buildElkoninCardsHtml({
      title: 'Digraphs & Vowel Teams',
      words: ['ship', 'chat', 'train', 'boat']
    });
    expect(elk.wordCount).toBe(4);
    expect(elk.html).toContain("script-src 'none'");
    expect(elk.html).toContain("connect-src 'none'");
    expect(elk.html).not.toContain('<script');
    expect(elk.html).toContain('Teacher Only — Dictation &amp; Sound-Box Key');
    expect((elk.html.match(/class="elk-card"/g) || []).length).toBe(4);

    const peHtml = read('packets-present-export.html');
    const peJs = read('packets-present-export.js');
    expect(peHtml).toContain('value="starter:heart-words"');
    expect(peHtml).toContain('value="starter:academic-cognates"');
    expect(peHtml).toContain('value="elkonin-boxes"');
    expect(peJs).toContain("'heart-words'");
    expect(peJs).toContain("'academic-cognates'");
    expect(peJs).toContain("'packets_literacy_desk_cards.js'");
  });

  it('Wave 37 & 38: Literacy CBM (ORF & NWF) builds 1-click Phrase-Cued Read-Along and missed-word Sound-Box Dictation packets', () => {
    const cbmJs = read('packets-literacy-cbm.js');
    expect(cbmJs).toContain("data-cbm-build-read-along");
    expect(cbmJs).toContain("'packet_read_along_builder.js'");
    expect(cbmJs).toContain('phraseCues: true');
    expect(cbmJs).toContain("data-cbm-build-dictation");
    expect(cbmJs).toContain("'packets_heart_words_en.js'");
    expect(cbmJs).toContain('buildSoundBoxDictationPacket');
  });

  it('Wave 39: Unit Playlists exposes 1-click 2-up Family Unit Note export', () => {
    const plHtml = read('packets-playlist.html');
    const plJs = read('packets-playlist.js');
    expect(plHtml).toContain('id="btn-pl-family-note"');
    expect(plJs).toContain("'packets_family_note.js'");
    expect(plJs).toContain("literacySkill: 'comprehension_talk'");
  });

  it('Wave 40: Direct Instruction Error-Correction Table Card enforces strict script-src none CSP and wires into Lesson Block Runner', () => {
    const di = DeskCards.buildDiErrorCorrectionCardHtml({});
    expect(di.copies).toBe(2);
    expect(di.routineCount).toBe(6);
    expect(di.html).toContain("script-src 'none'");
    expect(di.html).toContain("connect-src 'none'");
    expect(di.html).not.toContain('<script');
    expect(di.html).toContain('1. Sound / Decoding Miss');
    expect(di.html).toContain('2. Heart Word Miss');
    expect(di.html).toContain('6. Comprehension / Writing');
    expect((di.html.match(/class="desk-card"/g) || []).length).toBe(2);

    expect(read('packets-lesson-block.html')).toContain('id="lb-di-pocket-card"');
    expect(read('packets_lesson_block.js')).toContain("'packets_literacy_desk_cards.js'");
    expect(read('packets_lesson_block.js')).toContain('buildDiErrorCorrectionCardHtml');
  });
});

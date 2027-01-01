import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const QuizExport = require(path.join(ROOT, 'packets_quiz_export.js'));
const DeskCards = require(path.join(ROOT, 'packets_literacy_desk_cards.js'));

describe('Literacy Enhancements Waves 26-30 (2026-12-26)', () => {
  it('Wave 26: Offline Quiz & Paper Exit Ticket includes 5 new Structured Literacy starter templates', () => {
    const ids = QuizExport.STARTER_TEMPLATES.map((t) => t.id);
    for (const id of ['k2_heart_words', 'g25_context_vocab', 'g25_comp_evidence', 'g38_sentence_combining', 'g312_cognates_bridge']) {
      expect(ids).toContain(id);
      const tpl = QuizExport.STARTER_TEMPLATES.find((t) => t.id === id);
      const lines = tpl.text.split('\n').filter(Boolean);
      expect(lines.length).toBeGreaterThanOrEqual(4);
      // First 3 items are auto-graded MC with a marked *correct answer
      expect(lines.slice(0, 3).every((ln) => ln.includes('*'))).toBe(true);
    }
  });

  it('Wave 27: Read-Along Maker exposes 1-click Family Echo-Reading Slip with phrase cues and phrase_fluency tip', () => {
    const raHtml = read('packets-read-along.html');
    const raJs = read('packets-read-along.js');
    expect(raHtml).toContain('id="download-family-echo-slip"');
    expect(raJs).toContain("'packets_family_note.js'");
    expect(raJs).toContain("literacySkill: 'phrase_fluency'");
    expect(raJs).toContain('builder.phraseCueText(raw)');
  });

  it('Wave 28: Sound Skills Check and Word Reading Check (CAT) expose orthographic next-step links and Sound-Wall Desk Card download', () => {
    const scHtml = read('packets-sound-check.html');
    const scJs = read('packets-sound-check.js');
    expect(scHtml).toContain('id="sc-download-sound-wall"');
    expect(scJs).toContain("'sc-download-sound-wall'");
    expect(scJs).toContain("'packets_sound_wall_card.js'");

    const catHtml = read('packets-cat.html');
    const catJs = read('packets-cat.js');
    expect(catHtml).toContain('id="cat-open-chain"');
    expect(catHtml).toContain('id="cat-open-spelling"');
    expect(catHtml).toContain('id="cat-download-sound-wall"');
    expect(catJs).toContain("'cat-open-chain'");
    expect(catJs).toContain("'cat-open-spelling'");
    expect(catJs).toContain("'cat-download-sound-wall'");
    expect(catJs).toContain("'packets_sound_wall_card.js'");
  });

  it('Wave 29: Add Up Results connects missed literacy data directly to Word Chaining, Sound-Box Dictation, Fluency Studio, and Writing Studio', () => {
    const resJs = read('packets-results.js');
    expect(resJs).toContain("Teach group 1-sound-swap chain");
    expect(resJs).toContain("Teach group Elkonin sound-box dictation");
    expect(resJs).toContain("Teach 1-sound-swap word chain");
    expect(resJs).toContain("Teach Elkonin sound-box dictation");
    expect(resJs).toContain("packets-choice.html#mode=writing");
    expect(resJs).toContain("Teach Fluency & Echo Reading live");
  });

  it('Wave 30: Printable 3-Up Fluency & Prosody Reading Bookmarks enforce strict script-src none CSP and wire into Read-Along and Fluency Teach', () => {
    const bm = DeskCards.buildFluencyProsodyBookmarkHtml({ focusPassage: 'Pond Turtles' });
    expect(bm.copies).toBe(3);
    expect(bm.prosodyDimensions).toBe(4);
    expect(bm.html).toContain("script-src 'none'");
    expect(bm.html).toContain("connect-src 'none'");
    expect(bm.html).not.toContain('<script');
    expect(bm.html).toContain('4-Point Prosody Self-Check');
    expect(bm.html).toContain('Tricky Word Fix-Up Ladder');
    expect(bm.html).toContain('Partner Talk Stems');
    expect(bm.html).toContain('Pond Turtles');
    expect((bm.html.match(/class="bm-card"/g) || []).length).toBe(3);

    expect(read('packets-read-along.html')).toContain('id="download-fluency-bookmark"');
    expect(read('packets-read-along.js')).toContain("'packets_literacy_desk_cards.js'");
    expect(read('packets-fluency-teach.html')).toContain('id="ft-download-bookmark"');
    expect(read('packets_fluency_teach_studio.js')).toContain("'packets_literacy_desk_cards.js'");
  });
});

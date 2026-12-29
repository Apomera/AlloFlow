import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const DeskCards = require(path.join(ROOT, 'packets_literacy_desk_cards.js'));
const WeekPlanner = require(path.join(ROOT, 'packets_week_planner.js'));
const LessonBlock = require(path.join(ROOT, 'packets_lesson_block.js'));

describe('Literacy Enhancements Waves 21-25 (2026-12-26)', () => {
  it('Wave 21: Morphology Teach Studio completes 100% live-to-offline student packet bridges and skill-tailored family notes', () => {
    const mtHtml = read('packets-morphology-teach.html');
    const mtJs = read('packets_morphology_teach_studio.js');
    expect(mtHtml).toContain('id="mt-save-student-packet"');
    expect(mtHtml).toContain('id="mt-save-student-packet-setup"');
    expect(mtJs).toContain("'word_sounds_take_home_loader.js'");
    expect(mtJs).toContain("'packet_morphology_builder.js'");
    expect(mtJs).toContain('morphBuilder.buildHtml');

    expect(read('packets_chain_teach_studio.js')).toContain("literacySkill: 'word_chain'");
    expect(read('packets_spelling_teach_studio.js')).toContain("literacySkill: 'sound_box_dictation'");
    expect(read('packets_fluency_teach_studio.js')).toContain("literacySkill: 'phrase_fluency'");
    expect(read('packets_vocab_teach_studio.js')).toContain("literacySkill: 'deep_vocab'");
  });

  it('Wave 22: packets_literacy_desk_cards.js builds strict zero-script 2-up Syllable/Morpheme and Writing/Grammar Desk Cards', () => {
    const morphCard = DeskCards.buildMorphologySyllableDeskCardHtml({
      title: '6 Syllable Types & Morpheme Desk Reference',
      unitWords: ['unpredictable', 'transportation', 'biology']
    });
    expect(morphCard.copies).toBe(2);
    expect(morphCard.syllableCount).toBe(6);
    expect(morphCard.morphemeCount).toBe(36);
    expect(morphCard.html).toContain("script-src 'none'");
    expect(morphCard.html).toContain("connect-src 'none'");
    expect(morphCard.html).not.toContain('<script');
    expect(morphCard.html).toContain('Closed (CVC)');
    expect(morphCard.html).toContain('Consonant-le');
    expect(morphCard.html).toContain('VC/CV');
    expect(morphCard.html).toContain('unpredictable');
    expect((morphCard.html.match(/class="desk-card"/g) || []).length).toBe(2);

    const writeCard = DeskCards.buildWritingGrammarDeskCardHtml({
      title: 'Academic Writing, Transitions & Revision Desk Card',
      focusRule: 'Complex Sentences & Subordinating Conjunctions'
    });
    expect(writeCard.copies).toBe(2);
    expect(writeCard.transitionGroupCount).toBe(5);
    expect(writeCard.patternCount).toBe(4);
    expect(writeCard.html).toContain("script-src 'none'");
    expect(writeCard.html).toContain("connect-src 'none'");
    expect(writeCard.html).not.toContain('<script');
    expect(writeCard.html).toContain('RACE (Evidence)');
    expect(writeCard.html).toContain('ARMS (Revise)');
    expect(writeCard.html).toContain('CUPS (Edit)');
    expect(writeCard.html).toContain('Complex Sentences &amp; Subordinating Conjunctions');
    expect((writeCard.html.match(/class="desk-card"/g) || []).length).toBe(2);

    expect(read('packets-morphology.html')).toContain('id="btn-morph-desk-card"');
    expect(read('packets-morphology.js')).toContain("loadScriptOnce('packets_literacy_desk_cards.js')");
    expect(read('packets-grammar.html')).toContain('id="btn-grammar-desk-card"');
    expect(read('packets-grammar.js')).toContain("loadScriptOnce('packets_literacy_desk_cards.js')");
    expect(read('packets-choice.html')).toContain('id="btn-writing-desk-card"');
    expect(read('packets-choice.js')).toContain("'packets_literacy_desk_cards.js'");
  });

  it('Wave 23: Grammar Maker exposes 1-click Writing Transfer Packet bridge with combineWarmup and Mentor Models', () => {
    const gramHtml = read('packets-grammar.html');
    const gramJs = read('packets-grammar.js');
    expect(gramHtml).toContain('id="btn-grammar-to-writing"');
    expect(gramJs).toContain("loadScriptOnce('packet_sort_write_adapters.js')");
    expect(gramJs).toContain("loadScriptOnce('packet_choice_builder.js')");
    expect(gramJs).toContain('combineWarmup');
    expect(gramJs).toContain('mentorText: modelSents');
    expect(gramJs).toContain("activity: 'tiered_writing'");
  });

  it('Wave 24: Weekly Rotation Planner adds 3 complete literacy rotation presets with valid studio & block keys', () => {
    expect(WeekPlanner.STUDIO_MAP.comprehension).toBeTruthy();
    expect(WeekPlanner.STUDIO_MAP.writing_studio).toBeTruthy();
    const ids = WeekPlanner.PRESETS.map((p) => p.id);
    expect(ids).toContain('k2_sor_week');
    expect(ids).toContain('g25_elem_bridge_week');
    expect(ids).toContain('g312_multilingual_lit_week');

    const blockIds = new Set(LessonBlock.PRESETS.map((p) => p.id));
    for (const id of ['k2_sor_week', 'g25_elem_bridge_week', 'g312_multilingual_lit_week']) {
      const preset = WeekPlanner.PRESETS.find((p) => p.id === id);
      expect(preset.rows.length).toBeGreaterThanOrEqual(2);
      for (const row of preset.rows) {
        const cols = row.split('|').map((s) => s.trim());
        expect(cols.length).toBe(9);
        const daySlots = cols.slice(4);
        for (const slot of daySlots) {
          if (slot.startsWith('block:')) {
            expect(blockIds.has(slot.slice(6)), `${id} block ${slot}`).toBe(true);
          } else {
            expect(WeekPlanner.STUDIO_MAP[slot], `${id} studio ${slot}`).toBeTruthy();
          }
        }
      }
    }
  });

  it('Wave 25: Guided Comprehension exposes 1-click Family Reading Conversation Slip export cleanly without duplicating listeners', () => {
    const compHtml = read('packets-comprehension.html');
    const compJs = read('packets-comprehension.js');
    expect(compHtml).toContain('id="btn-comp-family-slip"');
    expect((compJs.match(/btn-comp-family-slip'\)\)\.addEventListener/g) || []).length).toBe(0);
    expect((compJs.match(/if \(\$\('btn-comp-family-slip'\)\)/g) || []).length).toBe(1);
    expect(compJs).toContain("literacySkill: 'comprehension_talk'");
    expect(compJs).toContain("loadScriptOnce('packets_family_note.js')");
  });
});

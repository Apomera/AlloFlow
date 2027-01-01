import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const page = readFileSync('packets-reading-plan.html', 'utf8');
for (const [, src] of page.matchAll(/<script defer src="([^"]+)"/g)) {
  if (src !== 'packets-page.js' && src !== 'packets-reading-plan.js') require('../' + src);
}
// Opening staff review loads the starter, weekly and pathway question builders.
for (const file of require('../dev-tools/build_packets_reading_kit.cjs').PLANNER_SCRIPTS) require('../' + file);
const review = require('../packets_reading_review.js');
const lessons = require('../packets_reading_lessons.js');
const catalog = require('../packets_starter_packs.js');
const planner = require('../packets_reading_plan.js');
const playlist = require('../packet_playlist_builder.js');
const morph = require('../packet_morphology_builder.js');
const words = require('../packets_morphology_bank.js');
const grammar = require('../packet_grammar_builder.js');
const syntax = require('../packets_grammar_bank.js');
const comp = require('../packet_comprehension_builder.js');
const passages = require('../packets_comp_passages.js');
const weeks = [...catalog.MS_READING_UNITS, ...catalog.HS_READING_UNITS];
const plan = { group: 'RIVER7', codes: ['FALCON8', 'FOX3'], set: 1, week: 1, band: 'ms', language: 'en',
  levels: { word: 'bridge', sentence: 'builder', meaning: 'advanced' } };

function response(set, role) {
  return { kind: review.format, id: set.id, stamp: set.stamp, role,
    rows: set.rows.map((q, index) => ({ index, pick: q.accepted[0] ?? null, note: 'Independent explanation', flag: false })) };
}

describe('Independent staff reviews', () => {
  it('loads from the teacher page and prepares current starters, steps and passages without staff answers or group data', () => {
    expect(page).toContain('src="packets_reading_review.js"');
    expect(page.indexOf('packets_reading_review.js')).toBeLessThan(page.indexOf('packets-reading-plan.js'));
    const stamps = new Set();
    let library = 0, steps = 0, starters = 0;
    for (const id of Object.keys(review.list(plan))) {
      const set = review.reviewSet(id, plan);
      expect(stamps.has(set.stamp)).toBe(false);
      stamps.add(set.stamp);
      if (id.startsWith('comp_')) library += set.rows.length;
      if (id.startsWith('starter-')) starters += set.rows.length;
      if (id.startsWith('step-')) {
        steps++;
        expect(set.rows.filter(q => q.skill === 'Warm-up · practice')).toHaveLength(10);
        expect(set.rows.filter(q => q.skill.startsWith('Story Check')).length).toBeGreaterThanOrEqual(6);
      }
      const html = review.formHtml(set, 1);
      expect(html).not.toMatch(/RIVER7|FALCON8|FOX3|answerIndex|correctId|targetId|"accepted"|"expected"|evidenceAnchors|ruleTip|workedExplanation|localStorage|\[object Object\]/);
      expect(html).not.toContain('https://');
      const count = set.rows.length;
      expect(review.compare(set, [response(set, 1)]).counts.missing).toBe(count);
      const { agree, manual } = review.compare(set, [response(set, 1), response(set, 2)]).counts;
      expect(agree + manual).toBe(count);
    }
    expect([starters, steps, library]).toEqual([48, 16, passages.PASSAGES.length * 5]);
    expect(review.reviewSet('quick').rows).toHaveLength(20);
    expect(() => review.reviewSet('week')).toThrow();
    expect(() => review.reviewSet('__proto__')).toThrow();
  });

  it('keeps fresh reading pages, editing and sound prompts separate from practice and from their staff keys', () => {
    const seen = new Set();
    for (const set of [1,2,3,4]) for (const phase of lessons.phases) {
      const l = lessons.lesson({ ...plan, set }, phase).learner;
      seen.add(l.passage); seen.add(l.second);
    }
    expect(lessons.transferIds).toHaveLength(14);
    for (const id of lessons.transferIds) {
      const sample = lessons.transferCheck(id);
      expect(seen.has(sample.text)).toBe(false);
      seen.add(sample.text);
      expect(sample.words).toBe(sample.text.trim().split(/\s+/).length);
      const set = review.reviewSet('listen-' + id);
      const form = review.formHtml(set, 1);
      expect(form).not.toContain(sample.key);
      expect(set.rows[0].display.text).toContain(sample.text);
      expect(set.rows.every(row => row.expected && !row.accepted.length)).toBe(true);
      expect(review.compare(set, [response(set, 1), response(set, 2)]).counts.manual).toBe(set.rows.length);
      if (sample.sound) {
        expect(set.rows.map(row => row.key)).toEqual(['retell', 'sound', 'read', 'dictate']);
        expect(sample.read.trim().split(/\s+/)).toHaveLength(2);
        expect(sample.patterns).toBeTruthy();
        expect(sample.text.toLowerCase().match(/[a-z]+/g)).not.toContain(sample.dictate);
        expect(form).not.toContain(sample.soundKey);
        if (id[0] === '3') {
          const common = sample.exception.split(', ');
          for (const word of sample.text.toLowerCase().match(/[a-z]+/g)) {
            if (!common.includes(word)) expect(word).toMatch(/^[bcdfghjklmnpqrstvwxyz]?[aeiou][bcdfghjklmnpqrstvwxyz]$/);
          }
        }
      } else {
        expect(lessons.topics[Number(id[1]) - 1]).toBe(sample.area);
        expect(set.rows.map(row => row.key)).toEqual(['retell','edit','word']);
        expect(sample.edit).not.toEqual(sample.example);
        expect(form).not.toContain(sample.example);
        expect(sample.apply).toContain(sample.term);
        expect(sample.words).toBeGreaterThan(85);
        if (id.endsWith('B')) {
          expect(sample.meaning).toBeUndefined();
          const a = lessons.transferCheck(id.slice(0, -1) + 'A');
          expect(sample.term).toBe(a.term);
          expect(a.meaning).toBeTruthy();
        }
      }
    }
  });

  it('rejects malformed, duplicate, cross-set and superseded files and leaves incomplete answers outstanding', () => {
    const set = review.reviewSet('comp_lit_hilo_night_bus');
    const first = response(set, 1), second = response(set, 2);
    expect(() => review.compare(set, [first, first])).toThrow(/Duplicate/);
    expect(() => review.compare(set, [first, { ...second, stamp: 'old' }])).toThrow(/version/);
    expect(() => review.compare(set, [response(review.reviewSet('quick'), 2)])).toThrow(/set/);
    expect(() => review.compare(set, [{ ...first, rows: first.rows.slice(1) }])).toThrow();
    second.rows[0].pick = 900;
    expect(() => review.compare(set, [second])).toThrow(/Invalid response/);
    second.rows[0].pick = (first.rows[0].pick + 1) % 4;
    second.rows[1].flag = true;
    second.rows[2].note = '  ';
    first.rows[3].pick = second.rows[3].pick = (first.rows[3].pick + 1) % 4;
    const report = review.compare(set, [second, first]);
    expect(report.counts).toEqual({ agree: 1, missing: 1, flagged: 1, discuss: 2, manual: 0 });
    expect(report.entries[2].expected).toBe('');
    expect(report.entries[1].expected).toContain('forty-five minutes');
    expect(report.entries[1].responses[1].flag).toBe(true);
  });

  it('keeps responses and rationales as text and the dictated word on the teacher side', () => {
    const set = review.reviewSet('sample-apply', plan);
    const full = lessons.lesson(plan, 'apply');
    const dom = new JSDOM(review.formHtml(set, 2), { runScripts: 'dangerously' });
    const doc = dom.window.document;
    expect(doc.querySelectorAll('fieldset')).toHaveLength(4);
    expect(doc.body.textContent.toLowerCase()).not.toContain(full.keys.spell.toLowerCase());
    expect(doc.getElementById('status').textContent).toContain('0 of 4');
    doc.querySelector('textarea').value = 'A reason';
    doc.querySelector('textarea').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    expect(doc.getElementById('status').textContent).toContain('1 of 4');
    dom.window.close();
    const report = review.compare(set, [response(set, 1), response(set, 2)]);
    expect(report.counts.manual).toBe(4);
    expect(report.entries[1].expected).toBe(full.keys.spell);
    const changed = review.reviewSet('sample-apply', { ...plan, set: 2 });
    expect(changed.stamp).not.toBe(set.stamp);
  });

  it('rebuilds the real weekly practice without roster dependence in either grade band', () => {
    const stamp = review.reviewSet('week', plan).stamp;
    expect(review.reviewSet('week', { ...plan, group: 'OWL2', codes: ['R5'] }).stamp).toBe(stamp);
    expect(review.reviewSet('week', { ...plan, week: 2 }).stamp).not.toBe(stamp);
    for (const unit of weeks) {
      const [, band, track, week] = unit.id.match(/oer_(ms|hs)_t(\d)_w(\d+)/);
      const level = ['', 'bridge', 'builder', 'advanced'][track];
      const pg = { ...plan, band, week: +week, levels: { word: level, sentence: level, meaning: level } };
      const set = review.reviewSet('week', pg);
      const built = playlist.lessonFromPlaylist(planner.unitConfig(pg, catalog));
      const ids = built.blocks.filter(b => !/roadmap|_model|_reflect|_organizer/.test(b.activity)).flatMap(b => b.items.map(q => q.id));
      const extra = Object.values(built.stretchItems || {}).flat();
      expect(extra, unit.id).toHaveLength(2);
      for (const q of extra) {
        expect(ids).not.toContain(q.id);
        expect(built.blocks[q.blockIndex].activity).toBe(q.activity);
        expect(q.activity).not.toMatch(/_model/);
      }
      const keys = ids.concat(extra.map(q => q.id));
      expect(set.rows.map(q => q.key), unit.id).toEqual(expect.arrayContaining(keys));
      expect(set.source).toContain(unit.id);
    }
  }, 20000);
});

function countGuesses(items) {
  const positions = [0, 0, 0, 0];
  let longest = 0, shortest = 0;
  for (const { choices, target } of items) {
    const lengths = choices.map(c => c.length);
    const key = choices.indexOf(target);
    if (key < 0 || new Set(choices).size !== 4) throw new Error('Invalid choices for ' + target);
    positions[key]++;
    if (lengths.indexOf(Math.max(...lengths)) === key) longest++;
    if (lengths.indexOf(Math.min(...lengths)) === key) shortest++;
  }
  return { positions, longest, shortest };
}

describe('Word and syntax materials in print and on screen', () => {
  it('retains the original response but holds older revisions and sentence previews apart from current evidence', async () => {
    const reader = require('../packets_results_reader.js');
    const items = ['mod_13', 's2-pv_9', 'rt_5', 'ac_1', 's3-sub_7', 'sva_1', 'custom-1', 'mp-mean-1-bus'].map((id, i) => ({
      itemId: id, activity: i === 7 ? 'morph_meaning' : i < 3 || i === 6 ? 'gram_choice' : 'gram_spot',
      responses: [i ? 'saved answer' : 'Both B and C'], done: true, correct: true, firstTry: true, attempts: 1
    }));
    for (const version of ['2', 'r2-bbd960e1', '3', 'r3-29fbcdfa']) {
      const raw = JSON.stringify({ kind: 'alloflow-take-home-result', schemaVersion: 3,
        packet: { id: 'reading', version }, learner: 'K2', sessionId: 'grammar-K2',
        startedLocal: '2026-01-10T09:00:00', finishedLocal: '2026-01-10T09:12:00', items });
      const session = (await reader.read(raw)).sessions[0];
      expect(session.items[0]).toMatchObject({ correct: true, responses: ['Both B and C'] });
      if (/^(2|r2-)/.test(version)) {
        expect(session.items.map(q => q.practice)).toEqual([true, true, true, true, true, false, false, false]);
        expect(session.readingReview).toMatchObject({ earlierGrammar: 3, earlierEdits: ['ac_1', 's3-sub_7'] });
        const note = reader.readingNotices([session])[0].note;
        expect(note).toContain('mod_13, pv_9');
        expect(note).toContain('entire sentence');
      } else {
        expect(session.items.filter(q => q.practice)).toHaveLength(0);
        expect(reader.readingNotices([session])).toHaveLength(0);
      }
    }
  });

  it('keeps taught examples visible as practice and removes them from fresh checks', () => {
    for (const set of words.WORD_SETS) {
      const opts = { setId: set.id, wordCount: 6, includeModel: true };
      const lesson = morph.buildLesson(opts);
      const model = lesson.blocks[0].items[0];
      const rest = lesson.blocks.slice(1).flatMap(b => b.items);
      const shown = rest.filter(q => q.word === model.word);
      expect(shown.length).toBeGreaterThan(0);
      expect(shown.every(q => q.modeledInLesson && q.practice)).toBe(true);
      const related = model.wordFamily.members.filter(m => m.word !== model.word);
      expect(related.length).toBeGreaterThan(0);
      expect(related.some(m => rest.some(q => q.word === m.word))).toBe(false);
      expect(morph.buildLesson({ ...opts, mode: 'check' }).blocks.some(b => b.activity === 'morph_model')).toBe(false);
    }
    for (const unit of syntax.UNITS) {
      const opts = { unitId: unit.id, itemCount: 15 };
      const built = grammar.buildLesson(opts);
      expect(built.revision).toBe(3);
      const example = built.blocks[0].items[0];
      expect(example).toMatchObject({ sourceId: unit.items[0].id, practice: true });
      const questions = built.blocks.slice(1).flatMap(b => b.items);
      expect(new Set(questions.map(q => q.id)).size).toBe(15);
      expect(questions.some(q => q.id === example.sourceId || q.practice || q.modeledInLesson)).toBe(false);
      expect(questions[0].ruleTitle).toBe(example.ruleTitle);
      expect(questions[0].itemAudioKey).toBeUndefined();
      const only = grammar.buildLesson({ ...opts, formats: ['gram_choice'] });
      expect(only.blocks[0].items[0]).toMatchObject({ sourceId: example.sourceId, beforeText: example.beforeText, afterText: example.afterText });
      expect(only.blocks.slice(1).every(b => b.activity === 'gram_choice')).toBe(true);
      const check = grammar.buildLesson({ ...opts, mode: 'check' });
      expect(check.blocks[0].items[0].id).toBe(unit.items[0].id);
      expect(check.blocks.flatMap(b => b.items).some(q => q.practice || q.modeledInLesson)).toBe(false);
    }
  });

  it('keeps weekly revisions independent of answer length and option letters, with optional turns tied to the correct stage', () => {
    const choices = [];
    for (const unit of weeks) {
      const lesson = playlist.lessonFromPlaylist(unit.buildConfig);
      for (const b of lesson.blocks) if (b.activity === 'gram_choice') choices.push(...b.items);
      for (const kind of Object.keys(lesson.stretchItems || {})) {
        for (const q of lesson.stretchItems[kind]) {
          expect(lesson.blocks[q.blockIndex].activity, q.id).toBe(kind);
          expect(q.modeledInLesson || q.practice || q.isTransferSlot).toBeFalsy();
          expect(lesson.blocks.flatMap(b => b.items).some(it => it.id === q.id)).toBe(false);
        }
      }
    }
    expect(choices.length).toBe(79);
    const t = countGuesses(choices);
    expect(Math.max(t.longest, t.shortest)).toBeLessThan(choices.length * 0.33);
    expect(Math.max(...t.positions)).toBeLessThan(choices.length * 0.32);
    for (const unit of syntax.UNITS) for (const q of unit.items) {
      expect(JSON.stringify(q)).not.toMatch(/Both [A-D] and [A-D]|Option [ABCD]\b/);
    }
    const [w, v] = weeks;
    const stages = [w, v].flatMap(u => u.buildConfig.stages.filter(s => /^gram_|^morph_/.test(s.activity)));
    const lesson = playlist.lessonFromPlaylist({ title: 'Two groups', stages, adaptiveScaffold: true });
    const extras = Object.values(lesson.stretchItems).flat();
    expect(extras).toHaveLength(4);
    expect(new Set(extras.map(q => q.id)).size).toBe(4);
    expect(new Set(extras.map(q => q.blockIndex)).size).toBe(4);
    const checks = playlist.lessonFromPlaylist({ title: 'Check', stages: stages.map(s => ({ ...s, mode: 'check' })), adaptiveScaffold: true });
    expect(checks.stretchItems).toBeUndefined();
    expect(checks.blocks.some(b => /_model/.test(b.activity))).toBe(false);
  }, 20000);

  it('repairs the weekly definition clue and keeps each published correction matched to its actual revision', () => {
    const weekly = [], notes = readFileSync('docs/packets-reading-errata.md', 'utf8');
    let versions = 0;
    const builders = { morphology: morph, grammar, comprehension: comp, maze: require('../packet_maze_builder.js') };
    for (const week of weeks) {
      const lesson = playlist.lessonFromPlaylist({ ...week.buildConfig, builders });
      const rows = lesson.blocks.filter(b => b.activity === 'morph_meaning').flatMap(b => b.items);
      const tally = countGuesses(rows);
      expect(tally.longest, week.id).toBeLessThan(rows.length);
      expect(tally.shortest, week.id).toBeLessThan(rows.length);
      expect(Math.max(...tally.positions), week.id).toBe(1);
      weekly.push(...rows);
      const correction = notes.split('\n').find(line => line.includes(week.id + ' · '));
      if (correction) {
        versions++;
        expect(correction).toContain(lesson.revision);
      }
    }
    expect(versions).toBe(4);
    expect(weekly).toHaveLength(216);
    const tally = countGuesses(weekly);
    expect(Math.max(tally.longest, tally.shortest, ...tally.positions)).toBeLessThan(0.33 * weekly.length);
  }, 20000);

  it('balances sets, keeps help on the missed word and reserves a separate follow-up with stable content', () => {
    const items = [], checks = [], anchors = [];
    for (const set of words.WORD_SETS) {
      const args = { setId: set.id, activities: ['morph_model', 'morph_peel', 'morph_meaning', 'morph_context'], mode: 'practice' };
      const lesson = morph.buildLesson(args);
      expect(lesson.revision).toBe(3);
      const mean = lesson.blocks.find(b => b.activity === 'morph_meaning').items;
      const delayed = mean.at(-1);
      expect(delayed).toMatchObject({ isTransferSlot: true, practice: true });
      const seen = lesson.blocks.slice(0, 2).flatMap(b => b.items.flatMap(q => [q.word, ...(q.wordFamily?.members || []).map(m => m.word)]));
      expect(seen).not.toContain(delayed.word);
      for (const item of mean.slice(0, -1)) {
        expect(item.word).not.toBe(delayed.word);
        expect(item.transferItem.word).toBe(delayed.word);
        expect(item.transferItem.target).toBe(delayed.target);
        expect(item.transferItem.choices).toEqual(delayed.choices);
        expect(item.rescueAnchor.word).toBe(item.word);
        const guided = item.rescueAnchor.guidedCheck;
        expect(guided.choices[guided.answerIndex]).toBe(item.target);
        anchors.push(guided.answerIndex);
        items.push(item);
      }
      const probe = morph.buildLesson({ ...args, activities: ['morph_meaning'], mode: 'probe' }).blocks[0].items;
      expect(probe.map(q => q.choices)).toEqual(mean.slice(0, -1).map(q => q.choices));
      expect(probe.some(q => q.transferItem || q.isTransferSlot || q.rescueAnchor)).toBe(false);
      checks.push(delayed);
    }
    expect(new Set(anchors).size).toBe(2);
    expect(countGuesses(items).positions).toEqual([45, 45, 45, 45]);
    expect(countGuesses(checks.slice(0, 24)).positions).toEqual([6, 6, 6, 6]);
    const allCheckPos = countGuesses(checks).positions;
    expect(Math.max(...allCheckPos) - Math.min(...allCheckPos)).toBeLessThanOrEqual(1);
    for (const w of words.allWords()) {
      expect(new Set([w.meaning, ...w.distractors]).size, w.word).toBe(4);
      expect(w.sentence.toLowerCase().split(/[^a-z]+/), w.word).toContain(w.word);
    }
  });

  it('embeds matching sentence recordings and declines stale clips even when the word matches', () => {
    const audio = require('../packets_morph_context_audio.js');
    let n = 0;
    for (const set of words.WORD_SETS) {
      const rec = audio.sets[set.id];
      const get = contextAudio => morph.buildLesson({ setId: set.id, activities: ['morph_context'], contextAudio }).blocks[0].items;
      const rows = get(rec);
      n += rows.length;
      for (const item of rows) {
        expect(item.contextAudio).toBe('ctx_' + item.word);
        expect(rec.texts[item.word]).toBe(item.sentenceBlank.replace(/_{3,}/g, 'blank'));
      }
      const stale = get({ ...rec, texts: { ...rec.texts, [rows[0].word]: 'Different recording' } });
      expect(stale[0].contextAudio).toBeUndefined();
      expect(stale[1].contextAudio).toBeDefined();
    }
    expect(n).toBe(120);
  });

  it('uses the selected formats and digital option order on the printed grammar copy and the same key after help', () => {
    const all = [];
    for (const unit of syntax.UNITS) {
      const options = { unitId: unit.id, itemCount: 15 };
      const rows = grammar.buildLesson(options).blocks.filter(b => b.activity !== 'gram_model').flatMap(b => b.items);
      const paper = grammar.buildDocxModel(options).sections[0].items;
      expect(paper).toHaveLength(rows.length);
      expect(new Set(rows.map(q => q.rescueBridge.answerIndex)).size).toBe(2);
      expect(new Set(rows.map(q => q.rescueBridge.choices[q.rescueBridge.answerIndex])).size).toBe(1);
      for (const [i, q] of rows.entries()) {
        const choices = q.choices || q.fixChoices || q.options;
        if (!choices) continue;
        const target = q.targetFix || q.target;
        expect(paper[i].answer).toContain(target);
        if (q.choices) expect(paper[i].prompt).toContain(q.choices.map((c, j) => 'ABCD'[j] + ') ' + c).join('\n   '));
        if (q.options) expect(paper[i].prompt).toContain(q.options.join(' | '));
        all.push({ choices, target });
      }
      const selected = grammar.buildDocxModel({ ...options, formats: ['gram_choice'] });
      expect(selected.sections[0].items.every(q => q.prompt.includes('[Revise]'))).toBe(true);
    }
    expect(Math.max(...countGuesses(all).positions)).toBeLessThan(0.3 * all.length);
  });
});


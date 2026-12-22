// Packets round 4, results track (2026-12-07): for each taught sound, a before-and-after line, and a count of which
// help came before a right answer. Every number is computed by fixed rules from the rows of the saved results.
// Files: packets_results_reader.js, packets-results.js, packets_docx.js.
//
// Each test can fail. To see it fail against the copies from before this round, point PACKETS_ROUND4_SRC at a
// folder that holds the old copies of those files (a file that is not there is read from the repo):
//   PACKETS_ROUND4_SRC=C:/tmp/packets_di_review_1207/round4/results/backup node node_modules/vitest/vitest.mjs run <this file> --maxWorkers=1
import { describe, it, expect, afterAll } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const SRC = process.env.PACKETS_ROUND4_SRC || ROOT;
const at = (name) => (existsSync(path.join(SRC, name)) ? path.join(SRC, name) : path.join(ROOT, name));
const read = (name) => readFileSync(at(name), 'utf8');
const R = require(at('packets_results_reader.js'));
const DOCX = require(at('packets_docx.js'));
const ZIP = require(path.join(ROOT, 'packets_zip.js'));
const docXml = (res) => new TextDecoder('utf-8').decode(ZIP.readZip(res.bytes).find((e) => e.name === 'word/document.xml').bytes);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));

// ---- small results files, as a student file saves them ------------------------------------------------------
const FULL = ['again', 'slower', 'cue', 'model'];
const SUP = ['contrast_pair', 'mouth_tip', 'key_word', 'say_with_me', 'your_turn'];
// One answered row. level 0 = right alone, 1-4 = right after that many help steps, 5 = not right.
function core(word, target, o = {}) {
  const level = o.level == null ? 0 : o.level;
  const steps = o.steps || (level === 0 ? [] : (level === 5 ? FULL : FULL.slice(0, level)));
  const correct = level !== 5;
  const act = o.activity || 'isolation';
  const row = { itemId: act + '-' + word, activity: act, word, target,
    responses: o.responses || (correct ? (level === 0 ? [target] : ['x', target]) : ['x']),
    correct, firstTry: correct && level === 0, attempts: o.attempts || (level === 0 ? 1 : Math.max(2, steps.length + 1)),
    done: true, practice: null, ms: 3000, helpMode: o.helpMode || 'dynamic', helpLevel: level, stepsSeen: steps, modeledFirst: false, soundSource: 'teacher',
    part: o.part === undefined ? 'pretest' : o.part };
  if (o.part === null) delete row.part;
  if (o.teach) { row.teach = { sound: o.teach[0], picked: o.teach[1], at: 0, supports: SUP.slice() }; row.taughtSound = o.teach[0]; row.pickedSound = o.teach[1]; }
  for (const k of ['taughtSound', 'transferType', 'taughtFrom', 'missedSound', 'pickedSound']) if (o[k]) row[k] = o[k];
  if (o.iat != null) row.itemsAfterTeaching = o.iat;
  // The sounds of the word, as the student file saves them for a whole-word question.
  if (o.phonemes) row.phonemes = o.phonemes;
  return row;
}
function teachRow(word, sound, picked, o = {}) {
  const act = o.activity || 'isolation';
  const row = { itemId: act + '-' + word + '-teach-' + sound, activity: act, word, target: sound, responses: [], attempts: 0, firstTry: false, correct: false,
    done: true, ms: 0, practice: 'teaching', helpMode: 'dynamic', part: 'teaching', taughtSound: sound, pickedSound: picked || '',
    supportsUsed: SUP.slice(), teach: { sound, picked: picked || null, at: 0, supports: SUP.slice() } };
  if (o.kind) row.teachKind = o.kind;
  return row;
}
function doc(id, date, items, extra = {}) {
  items.forEach((it, i) => { it.n = i + 1; });
  const d = { kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: id,
    packet: { id: 'ws-' + id, version: 'A', mode: 'practice', helpMode: 'dynamic' }, lessonTitle: 'Find the Sound', learner: 'Owl', durationMs: 480000,
    activityTitles: { isolation: 'Find Sounds', blending: 'Blend Sounds', segmentation: 'Break it Down' }, items, ...extra };
  if (date) { d.startedLocal = date + 'T09:00:00-05:00'; d.finishedLocal = date + 'T09:08:00-05:00'; }
  return d;
}
// Try, teach, try again: no help is offered on the first pass, so a row is right alone or missed.
const sw = (word, target, right, o = {}) => core(word, target, { level: right ? 0 : 5, steps: [], attempts: 1, responses: [right ? target : 'e'], ...o });
const post = (word, sound, tt, iat, right, o = {}) => sw(word, o.target || sound, right, { part: 'posttest', taughtSound: sound, transferType: tt, iat, taughtFrom: o.from || 'isolation', ...(o.activity ? { activity: o.activity } : {}) });
const transfer = (word, sound, tt, iat, level, o = {}) => core(word, o.target || sound, { part: 'transfer', taughtSound: sound, transferType: tt, iat, level, taughtFrom: o.from || 'isolation', ...(o.activity ? { activity: o.activity } : {}), ...(o.teach ? { teach: o.teach } : {}) });

const session = async (d) => { const got = await R.read(JSON.stringify(d), { name: d.sessionId + '.json' }); expect(got.ok, d.sessionId).toBe(true); return got.sessions[0]; };
const report = async (...docs) => R.dynamicResponsivenessReport(await Promise.all(docs.map(session)));
const rowOf = (rep, sound) => rep.taughtRows.find((r) => r.sound === sound);

// /sh/ is asked twice in Find Sounds and missed both times, then taught, then checked with three new words.
const twoMissed = () => doc('sh-two-missed', '2026-12-03', [
  sw('sun', 's', true), sw('ship', 'sh', false, { missedSound: 'sh', pickedSound: 'ch' }), sw('map', 'm', true),
  sw('shop', 'sh', false, { missedSound: 'sh', pickedSound: 's' }), sw('top', 't', true),
  teachRow('ship', 'sh', 'ch', { kind: 'full' }),
  post('shed', 'sh', 'near', 1, true), post('dish', 'sh', 'farther', 2, true), post('shub', 'sh', 'made-up', 3, false),
]);
// /sh/ is missed in Blend Sounds (the student picked "sip" for "ship"). "fish" was blended right: it holds /sh/ too.
const blendMissed = () => doc('sh-blend', '2026-12-03', [
  sw('ship', 'ship', false, { activity: 'blending', missedSound: 'sh', pickedSound: 's', responses: ['sip'], phonemes: ['sh', 'i', 'p'] }),
  sw('map', 'map', true, { activity: 'blending', phonemes: ['m', 'a', 'p'] }), sw('fish', 'fish', true, { activity: 'blending', phonemes: ['f', 'i', 'sh'] }),
  teachRow('ship', 'sh', 's', { kind: 'full', activity: 'blending' }),
  post('shop', 'sh', 'near', 1, true, { target: 'shop', activity: 'blending', from: 'blending' }),
  post('dash', 'sh', 'farther', 2, false, { target: 'dash', activity: 'blending', from: 'blending' }),
]);

describe('A. before and after, for each taught sound', () => {
  it('a sound taught after two missed Find Sounds questions: 0 of 2 before, 2 of 3 new words after', async () => {
    const rep = await report(twoMissed());
    const row = rowOf(rep, 'sh');
    expect(row.before).toEqual({ askedRight: 0, askedTotal: 2, missed: [], missedTotal: 0 });
    expect(row.beforeText).toBe('Before teaching: 0 of 2 Find Sounds questions on /sh/ right alone.');
    expect(row.afterText).toBe('After teaching: 2 of 3 new words right alone.');
    expect(row.beforeAfterText).toBe('Before teaching: 0 of 2 Find Sounds questions on /sh/ right alone. After teaching: 2 of 3 new words right alone.');
    expect(row.sessions[0].beforeAfterText).toBe(row.beforeAfterText);
    // Two counts side by side. Never one score that moved, never a percentage.
    expect(row.beforeAfterText + ' ' + rep.beforeAfterNote).not.toMatch(/%|percent|gain|growth|improv/i);
    expect(rep.beforeAfterNote).toContain('the two counts are not one score');
    // What was there before is still there, word for word.
    expect(row.lineText).toBe('/sh/: Taught once. Follow-up items right alone: 2 of 3. shed (a close word) right alone; dish (a different word) right alone; shub (made-up word) not yet.');
    expect(rep.summaryLine).toBe('Before teaching: 3 of 5 right alone. After teaching, on new words for the taught sounds: 2 of 3 right alone. These are different words, so the two counts are not one score.');
    expect(rep.description).toBe('Partly: /sh/.');
    expect(rep.disclaimer).toBe(R.DYNAMIC_DISCLAIMER);
  });

  it('one of the two was right alone: 1 of 2; a follow-up word that was already asked is not called a new word', async () => {
    const d = twoMissed();
    d.items[3] = sw('shop', 'sh', true);
    const row = rowOf(await report(d), 'sh');
    expect(row.before).toMatchObject({ askedRight: 1, askedTotal: 2 });
    expect(row.beforeText).toBe('Before teaching: 1 of 2 Find Sounds questions on /sh/ right alone.');
    // The first follow-up item now uses "shop", a word of the first pass.
    const again = twoMissed();
    again.items[6] = post('shop', 'sh', 'near', 1, true);
    expect(rowOf(await report(again), 'sh').afterText).toBe('After teaching: 2 of 3 follow-up items right alone.');
    // One question, one follow-up item: the singular.
    const one = doc('one', '2026-12-03', [sw('ship', 'sh', false, { missedSound: 'sh' }), teachRow('ship', 'sh', '', { kind: 'full' }), post('shed', 'sh', 'near', 1, true)]);
    expect(rowOf(await report(one), 'sh').beforeAfterText).toBe('Before teaching: 0 of 1 Find Sounds question on /sh/ right alone. After teaching: 1 of 1 new word right alone.');
  });

  it('a sound missed in Blend Sounds: only the miss is counted, a word blended right is not counted for the sound', async () => {
    const rep = await report(blendMissed());
    const row = rowOf(rep, 'sh');
    expect(row.before).toEqual({ askedRight: 0, askedTotal: 0, missed: [{ activity: 'blending', name: 'Blend Sounds', times: 1 }], missedTotal: 1 });
    expect(row.beforeAfterText).toBe('Before teaching: 1 Blend Sounds question missed on /sh/. After teaching: 1 of 2 new words right alone.');
    expect(row.beforeAfterText).not.toMatch(/of \d+ Blend Sounds/);
    expect(rep.beforeAfterNote).toContain('A question that asks for a whole word');
    // Missed in both activities: the Find Sounds count and the Blend Sounds miss, each said for what it is.
    const both = blendMissed();
    both.items.splice(3, 0, sw('wish', 'sh', false, { missedSound: 'sh' }), sw('shell', 'sh', true), sw('shin', 'shin', false, { activity: 'blending', missedSound: 'sh', responses: ['sin'] }));
    expect(rowOf(await report(both), 'sh').beforeText).toBe('Before teaching: 1 of 2 Find Sounds questions on /sh/ right alone; 2 Blend Sounds questions missed on /sh/.');
    // Help as they go: the question whose miss led to the teaching moment is the one counted.
    const graduated = doc('sh-blend-graduated', '2026-12-03', [
      core('map', 'map', { activity: 'blending' }), core('ship', 'ship', { activity: 'blending', level: 4, teach: ['sh', 's'] }), teachRow('ship', 'sh', 's', { kind: 'full', activity: 'blending' }),
      transfer('shop', 'sh', 'near', 2, 0, { target: 'shop', activity: 'blending', from: 'blending' }),
    ]);
    expect(rowOf(await report(graduated), 'sh').beforeAfterText).toBe('Before teaching: 1 Blend Sounds question missed on /sh/. After teaching: 1 of 1 new word right alone.');
    // No whole-word miss anywhere: the note does not talk about whole words.
    expect((await report(twoMissed())).beforeAfterNote).not.toContain('whole word');
  });

  it('only what was answered before the first teaching moment counts: a follow-up item before a later packet question', async () => {
    // Help as they go. /sh/ is missed and taught on the 2nd row. After that come a follow-up item, a packet question
    // on /sh/ that the file calls "pretest", and a Blend Sounds miss on /sh/: none of them is "before".
    const d = doc('sh-order', '2026-12-03', [
      core('sun', 's'), core('ship', 'sh', { level: 4, teach: ['sh', 'ch'] }), teachRow('ship', 'sh', 'ch', { kind: 'full' }),
      core('map', 'm'), transfer('shop', 'sh', 'near', 2, 0),
      core('shed', 'sh'), transfer('fish', 'sh', 'farther', 4, 0),
      core('wish', 'wish', { activity: 'blending', level: 5, missedSound: 'sh' }),
    ]);
    const row = rowOf(await report(d), 'sh');
    expect(row.before).toEqual({ askedRight: 0, askedTotal: 1, missed: [], missedTotal: 0 });
    expect(row.beforeAfterText).toBe('Before teaching: 0 of 1 Find Sounds question on /sh/ right alone. After teaching: 2 of 2 new words right alone.');
    // An older Try, teach, try again file saved the teaching row beside the first miss. There every first-pass
    // question was still answered before teaching, so all of them count: pig no, lip yes, fin no, sit yes.
    const old = doc('i-old-order', '2026-12-03', [
      sw('sun', 's', true), sw('pig', 'i', false), teachRow('pig', 'i', 'e'),
      sw('lip', 'i', true), sw('fin', 'i', false), sw('sit', 'i', true),
      post('him', 'i', 'near', 1, false), post('milk', 'i', 'farther', 2, false),
    ]);
    expect(rowOf(await report(old), 'i').beforeAfterText).toBe('Before teaching: 2 of 4 Find Sounds questions on /i/ right alone. After teaching: 0 of 2 new words right alone.');
  });

  it('nothing is known about the sound before teaching: no before-and-after line at all', async () => {
    // The only question before teaching is a Blend Sounds miss with no saved sound.
    const d = doc('unknown-before', '2026-12-03', [
      sw('ship', 'ship', false, { activity: 'blending', responses: ['sip'] }), teachRow('ship', 'sh', 's', { kind: 'full', activity: 'blending' }),
      post('shop', 'sh', 'near', 1, true, { target: 'shop', activity: 'blending', from: 'blending' }),
    ]);
    const rep = await report(d);
    const row = rowOf(rep, 'sh');
    expect(row.before).toEqual({ askedRight: 0, askedTotal: 0, missed: [], missedTotal: 0 });
    expect(row.beforeText).toBe('');
    expect(row.beforeAfterText).toBe('');
    expect(rep.beforeAfterNote).toBe('');
    expect(row.lineText).toBe('/sh/: Taught once. Follow-up items right alone: 1 of 1. shop (a close word) right alone.');
  });

  it('two sessions: each session keeps its own two counts, and nothing is added up across them', async () => {
    const dec3 = doc('i-dec3', '2026-12-03', [core('pig', 'i', { level: 4, teach: ['i', 'e'] }), teachRow('pig', 'i', 'e', { kind: 'full' }),
      transfer('him', 'i', 'near', 1, 5), transfer('milk', 'i', 'farther', 2, 5), transfer('zib', 'i', 'made-up', 3, 5), core('sun', 's')]);
    const dec5 = doc('i-dec5', '2026-12-05', [core('lip', 'i'), core('pin', 'i', { level: 4, teach: ['i', 'e'] }), teachRow('pin', 'i', 'e', { kind: 'full' }),
      transfer('fin', 'i', 'near', 1, 0), transfer('kid', 'i', 'farther', 2, 0), core('sun', 's')]);
    const dec8 = doc('i-dec8', '2026-12-08', [core('sit', 'i'), core('bib', 'i'), core('sun', 's')]);
    // Loaded out of date order.
    const rep = await report(dec8, dec5, dec3);
    const row = rowOf(rep, 'i');
    expect(row.sessions.map((e) => [e.date, e.beforeAfterText])).toEqual([
      ['2026-12-03', 'Before teaching: 0 of 1 Find Sounds question on /i/ right alone. After teaching: 0 of 3 new words right alone.'],
      ['2026-12-05', 'Before teaching: 1 of 2 Find Sounds questions on /i/ right alone. After teaching: 2 of 2 new words right alone.'],
      ['2026-12-08', ''],
    ]);
    // The row itself speaks for its latest session with teaching, as its verdict does.
    expect(row.outcome).toBe('held');
    expect(row.before).toEqual({ askedRight: 1, askedTotal: 2, missed: [], missedTotal: 0 });
    expect(row.beforeAfterText).toBe(row.sessions[1].beforeAfterText);
    // The history that was there before is unchanged.
    expect(row.sessions.map((e) => [e.whenText, e.taughtHow, e.rightText, e.resultLabel])).toEqual([
      ['Dec 3', 'in full', '0 of 3 follow-up items', 'Not yet'],
      ['Dec 5', 'in full', '2 of 2 follow-up items', 'Held'],
      ['Dec 8', 'not taught', '2 of 2 Find Sounds items for this sound', 'Not taught'],
    ]);
    expect(row.sinceText).toBe('Since then (Dec 8), with no teaching: 2 of 2 Find Sounds items for this sound right alone.');
  });
});

// Help as they go, no teaching in the file's last step: four questions that needed help.
//   sun: Listen again, then right.            map: Listen again, Slower, then right.
//   top: Listen again, Slower, then right.    net: all four helps, then missed again.
const helped = () => doc('helped', '2026-12-04', [
  core('sun', 's', { level: 1 }), core('map', 'm', { level: 2 }), core('top', 't', { level: 2 }), core('net', 'n', { level: 5 }), core('dog', 'd'),
]);
// /i/ gets the whole teaching, is missed on its first follow-up item, gets a short reminder, then two more items.
const kinds = () => doc('kinds', '2026-12-04', [
  core('pig', 'i', { level: 4, teach: ['i', 'e'] }), teachRow('pig', 'i', 'e', { kind: 'full' }),
  transfer('him', 'i', 'near', 1, 5, { teach: ['i', 'e'] }), teachRow('him', 'i', 'e', { kind: 'short' }),
  transfer('milk', 'i', 'farther', 2, 0), transfer('zib', 'i', 'made-up', 3, 1),
]);

describe('B. which help came before a right answer', () => {
  it('each help: how many times it was shown and how many times the very next try was right', async () => {
    const rep = await report(helped());
    expect(rep.helpSteps.map((h) => [h.id, h.label, h.shown, h.nextRight])).toEqual([
      ['again', 'Listen again', 4, 1], ['slower', 'Slower', 3, 2], ['cue', 'Here is the first sound', 1, 0], ['model', 'Watch and listen', 1, 0],
    ]);
    expect(rep.helpSteps.map((h) => h.text)).toEqual([
      'Listen again: shown 4 times, the next try was right 1 time. That is fewer than half of the times it was shown.',
      'Slower: shown 3 times, the next try was right 2 times. That is more than half of the times it was shown.',
      'Here is the first sound: shown 1 time, the next try was right 0 times.',
      'Watch and listen: shown 1 time, the next try was right 0 times.',
    ]);
    expect(rep.teachingKinds).toEqual([]);
    expect(rep.helpBlock.title).toBe('Which help came before a right answer');
    expect(rep.helpBlockLines[0]).toBe('Which help came before a right answer.');
    expect(rep.helpBlockLines.slice(1, 5)).toEqual(rep.helpSteps.map((h) => h.text));
    expect(rep.helpBlockLines[rep.helpBlockLines.length - 1]).toBe(rep.helpBlock.note);
    // Counts and plain statements: no percentage, and no claim that a help works.
    const all = rep.helpBlockLines.join(' ');
    expect(all).not.toMatch(/%|percent|works|worked|effective|helps? (him|her|them|this student)/i);
    expect(rep.helpBlock.note).toContain('They do not show that a help caused a right answer');
  });

  it('fewer than 3 showings of a help: the counts, and no comment', async () => {
    const rep = await report(helped());
    expect(rep.helpSteps.map((h) => [h.id, h.comment])).toEqual([
      ['again', 'That is fewer than half of the times it was shown.'], ['slower', 'That is more than half of the times it was shown.'], ['cue', ''], ['model', ''],
    ]);
    // Shown twice and right both times: still no comment.
    const twice = await report(doc('twice', '2026-12-04', [core('sun', 's', { level: 1 }), core('map', 'm', { level: 1 }), core('dog', 'd')]));
    expect(twice.helpSteps).toEqual([{ id: 'again', label: 'Listen again', shown: 2, nextRight: 2, comment: '', text: 'Listen again: shown 2 times, the next try was right 2 times.' }]);
    // A third showing brings the plain statement.
    const three = await report(doc('three', '2026-12-04', [core('sun', 's', { level: 1 }), core('map', 'm', { level: 1 }), core('top', 't', { level: 1 }), core('dog', 'd')]));
    expect(three.helpSteps[0].text).toBe('Listen again: shown 3 times, the next try was right 3 times. That is every time it was shown.');
    const none = await report(doc('none', '2026-12-04', [core('sun', 's', { level: 5, steps: ['again'] }), core('map', 'm', { level: 5, steps: ['again'] }), core('top', 't', { level: 5, steps: ['again'] })]));
    expect(none.helpSteps[0].text).toBe('Listen again: shown 3 times, the next try was right 0 times. That is none of the times it was shown.');
    const half = await report(doc('half', '2026-12-04', [core('sun', 's', { level: 1 }), core('map', 'm', { level: 1 }), core('top', 't', { level: 5, steps: ['again'] }), core('net', 'n', { level: 5, steps: ['again'] })]));
    expect(half.helpSteps[0].text).toBe('Listen again: shown 4 times, the next try was right 2 times. That is half of the times it was shown.');
  });

  it('teaching moments by kind: the next try on the same question, and the follow-up items after each kind', async () => {
    const rep = await report(kinds());
    // The last step of pig and of him was a teaching moment, so neither is counted as "Watch and listen".
    expect(rep.helpSteps.map((h) => [h.id, h.shown, h.nextRight, h.comment])).toEqual([
      ['again', 3, 1, 'That is fewer than half of the times it was shown.'], ['slower', 2, 0, ''], ['cue', 2, 0, ''],
    ]);
    expect(rep.teachingKinds).toEqual([
      { kind: 'full', label: 'Full teaching', given: 1, onItemShown: 1, onItemNextRight: 1, followRight: 0, followTotal: 1,
        text: 'Full teaching: given 1 time. The next try on the same question was right 1 of 1 time. Follow-up items after it: 0 of 1 right alone.' },
      { kind: 'short', label: 'Short reminder', given: 1, onItemShown: 1, onItemNextRight: 0, followRight: 1, followTotal: 2,
        text: 'Short reminder: given 1 time. The next try on the same question was right 0 of 1 time. Follow-up items after it: 1 of 2 right alone.' },
    ]);
    expect(rep.helpBlock.note).toContain('A follow-up item is counted under the latest teaching of its sound that came before it.');
    expect(rowOf(rep, 'i').beforeAfterText).toBe('Before teaching: 0 of 1 Find Sounds question on /i/ right alone. After teaching: 1 of 3 new words right alone.');
    // Try, teach, try again: no help on a question, so only the teaching line, with no "next try".
    const sandwich = await report(twoMissed());
    expect(sandwich.helpSteps).toEqual([]);
    expect(sandwich.teachingKinds.map((k) => k.text)).toEqual(['Full teaching: given 1 time. Follow-up items after it: 2 of 3 right alone.']);
  });

  it('two sessions are added up, and the block says so', async () => {
    const rep = await report(helped(), doc('helped-2', '2026-12-06', [core('fan', 'f', { level: 1 }), core('dog', 'd')]));
    expect(rep.helpSteps[0]).toMatchObject({ id: 'again', shown: 5, nextRight: 2 });
    expect(rep.helpBlock.lead).toBe('The 2 sessions with help are added up.');
    expect(rep.helpBlockLines[0]).toBe('Which help came before a right answer. The 2 sessions with help are added up.');
    expect((await report(helped())).helpBlock.lead).toBe('');
  });
});

describe('D. a session with no teaching, and the fields that were there before', () => {
  it('no teaching and no help: no new line, nothing crashes', async () => {
    const rep = await report(doc('all-right', '2026-12-04', [core('sun', 's'), core('map', 'm'), core('top', 't')]));
    expect(rep.description).toBe('No teaching was needed: all 3 items were right alone.');
    expect(rep.taughtRows).toEqual([]);
    expect(rep.beforeAfterNote).toBe('');
    expect(rep.helpSteps).toEqual([]);
    expect(rep.teachingKinds).toEqual([]);
    expect(rep.helpBlock).toBeNull();
    expect(rep.helpBlockLines).toEqual([]);
    // Try, teach, try again with nothing missed: the same.
    const clean = await report(doc('sw-clean', '2026-12-04', [sw('sun', 's', true), sw('map', 'm', true)]));
    expect(clean.taughtRows).toEqual([]);
    expect(clean.helpBlock).toBeNull();
    // Nothing to read at all.
    expect(R.dynamicResponsivenessReport([])).toBeNull();
    expect(R.dynamicResponsivenessReport(null)).toBeNull();
    expect(() => R.dynamicResponsivenessReport([null, {}, { items: [null, {}, { helpMode: 'dynamic', stepsSeen: 'again' }] }])).not.toThrow();
  });

  it('every field of the report from before this round is still there', async () => {
    const rep = await report(kinds());
    for (const key of ['disclaimer', 'description', 'summaryLine', 'firstThirdHelps', 'lastThirdHelps', 'pretestRight', 'pretestTotal', 'posttestRight', 'posttestTotal',
      'afterTeachingRightAlone', 'afterTeachingTotal', 'parts', 'teachingRecords', 'transferRecords', 'taughtRows', 'soundsToWorkOn', 'outcomeGroups', 'outcomeLegend', 'helpsLine',
      'helpModes', 'modeLine', 'missedNotTaught', 'alsoMissedLine', 'adultFlags', 'sessionCount', 'latestNote', 'historyNote', 'undatedSessions', 'wordsNote', 'followupRight',
      'followupTotal', 'testTeachRetest']) expect(rep, key).toHaveProperty(key);
    for (const key of ['sound', 'times', 'picked', 'supportsUsed', 'supportKeys', 'transfers', 'transferSpeed', 'rowText', 'fullTimes', 'shortTimes', 'adultFlags', 'outcome',
      'outcomeLabel', 'needsAdult', 'followupRight', 'followupTotal', 'format', 'fromActivities', 'checkedActivities', 'latestPicked', 'lineText', 'sessions', 'taughtSessions',
      'sinceRight', 'sinceTotal', 'sinceText', 'historyText']) expect(rep.taughtRows[0], key).toHaveProperty(key);
    expect(rep.taughtRows[0].lineText).toBe('/i/: Taught 2 times (the second was a short reminder). Follow-up items right alone: 1 of 3. him (a close word) not yet; milk (a different word) right alone; zib (made-up word) needed 1 help.');
    expect(rep.pretestTotal).toBe(1);
    expect(rep.parts).toEqual({ pretest: 1, teaching: 2, posttest: 0, transfer: 3 });
  });
});

describe('C. the card, and the same lines in the Word report', () => {
  const opened = [];
  afterAll(() => { opened.forEach((w) => { try { w.close(); } catch (_) { /* closed */ } }); });
  async function page(docs, learnerStartsWith) {
    const dom = new JSDOM(read('packets-results.html'), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/site/packets-results.html' });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const script of d.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
    const $ = (id) => d.getElementById(id);
    const event = new w.Event('drop', { bubbles: true, cancelable: true });
    event.dataTransfer = { types: ['Files'], files: docs.map((one) => new w.File([JSON.stringify(one)], one.sessionId + '.json', { type: 'application/json', lastModified: new Date(2026, 11, 7, 9).getTime() })) };
    $('main').dispatchEvent(event);
    for (let i = 0; i < 1500 && !/\bread[,.]/.test($('said').textContent); i++) await sleep(10);
    if (!$('state-check').hidden) $('show-results').click();
    const radio = d.querySelector('input[name="view"][value="learner"]');
    radio.checked = true; radio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const select = $('pick-learner');
    select.value = [...select.options].find((o) => o.textContent.startsWith(learnerStartsWith + ' (')).value;
    select.dispatchEvent(new w.Event('change', { bubbles: true }));
    return { w, d, body: $('learner-body') };
  }
  const flat = (node) => node.textContent.replace(/\s+/g, ' ').trim();

  it('one session: the two counts on the row of the sound, the help block as a heading and lists, the same lines in Word', async () => {
    const { w, body } = await page([kinds()], 'Owl');
    const rep = await report(kinds());
    const row = body.querySelector('li.dynamic-transfer-row[data-taught-sound="i"]');
    expect(flat(row.querySelector('[data-before-after]'))).toBe('Before teaching: 0 of 1 Find Sounds question on /i/ right alone. After teaching: 1 of 3 new words right alone.');
    // The line that was there before is still there, and the verdict mark.
    expect(flat(row)).toContain('Taught 2 times (the second was a short reminder). Follow-up items right alone: 1 of 3.');
    expect(row.getAttribute('data-outcome')).toBe('partly');
    expect(flat(body.querySelector('[data-before-after-note]'))).toBe(rep.beforeAfterNote);
    // The help block: a heading, a list of helps, a list of teaching kinds, and the note. Text only, no color.
    const block = body.querySelector('[data-help-block]');
    expect(block.querySelector('h5').textContent).toBe('Which help came before a right answer');
    expect(block.getAttribute('aria-labelledby')).toBe(block.querySelector('h5').id);
    expect([...block.querySelectorAll('ul[data-help-steps] > li')].map(flat)).toEqual(rep.helpSteps.map((h) => h.text));
    expect([...block.querySelectorAll('ul[data-teaching-kinds] > li')].map(flat)).toEqual(rep.teachingKinds.map((k) => k.text));
    expect(flat(block.querySelector('[data-help-note]'))).toBe(rep.helpBlock.note);
    expect(flat(block)).not.toMatch(/%/);
    // The disclaimer, the legend and the verdict headline are as before.
    expect(flat(body.querySelector('[data-dynamic-disclaimer]'))).toBe(R.DYNAMIC_DISCLAIMER);
    expect(flat(body.querySelector('[data-dynamic-desc]'))).toBe('Partly: /i/.');
    // The Word report: the same lines, in the same words, and the disclaimer still last.
    const model = clone(w.AlloPacketResultsUi.buildProgressReportModel());
    const teaching = model.studentFocus.find((sf) => sf.learner === 'Owl').teaching;
    expect(teaching).toEqual([
      'Help used: Dynamic check (Help as they go).', // 2026-12-09: Dynamic check name (owner)
      'Partly: /i/.',
      'Follow-up items right alone: 1 of 3.',
      rep.taughtRows[0].lineText,
      '/i/ before and after: Before teaching: 0 of 1 Find Sounds question on /i/ right alone. After teaching: 1 of 3 new words right alone.',
      rep.beforeAfterNote,
      ...rep.helpBlockLines,
      rep.disclaimer,
    ]);
    const xml = docXml(DOCX.buildProgressReportDocx(model, {}));
    for (const line of teaching) expect(xml, line).toContain(line.replace(/&/g, '&amp;').replace(/'/g, '&apos;').replace(/"/g, '&quot;'));
  }, 60000);

  it('two sessions: the table keeps its four columns, and each taught session says its own two counts', async () => {
    const dec3 = doc('i-dec3', '2026-12-03', [core('pig', 'i', { level: 4, teach: ['i', 'e'] }), teachRow('pig', 'i', 'e', { kind: 'full' }),
      transfer('him', 'i', 'near', 1, 5), transfer('milk', 'i', 'farther', 2, 5), core('sun', 's')]);
    const dec5 = doc('i-dec5', '2026-12-05', [core('lip', 'i'), core('pin', 'i', { level: 4, teach: ['i', 'e'] }), teachRow('pin', 'i', 'e', { kind: 'full' }),
      transfer('fin', 'i', 'near', 1, 0), transfer('kid', 'i', 'farther', 2, 0), core('sun', 's')]);
    const { w, body } = await page([dec5, dec3], 'Owl');
    const table = body.querySelector('[data-sound-history="i"]');
    expect([...table.querySelectorAll('thead th')].map((th) => th.textContent.trim())).toEqual(['Date', 'How it was taught', 'Right alone', 'Result']);
    const rows = [...table.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map(flat));
    expect(rows.map((r) => r.slice(0, 3))).toEqual([['Dec 3', 'in full', '0 of 2 follow-up items'], ['Dec 5', 'in full', '2 of 2 follow-up items']]);
    expect(rows[0][3]).toMatch(/^Not yet/);
    expect(rows[0][3]).toContain('Before teaching: 0 of 1 Find Sounds question on /i/ right alone. After teaching: 0 of 2 new words right alone.');
    expect(rows[1][3]).toMatch(/^Held/);
    expect(rows[1][3]).toContain('Before teaching: 1 of 2 Find Sounds questions on /i/ right alone. After teaching: 2 of 2 new words right alone.');
    // No pooled pair for the sound outside the table.
    expect(body.querySelector('li.dynamic-transfer-row[data-taught-sound="i"] [data-before-after]')).toBeNull();
    const teaching = clone(w.AlloPacketResultsUi.buildProgressReportModel()).studentFocus.find((sf) => sf.learner === 'Owl').teaching;
    expect(teaching.filter((l) => l.indexOf('/i/ before and after') === 0)).toEqual([
      '/i/ before and after, Dec 3: Before teaching: 0 of 1 Find Sounds question on /i/ right alone. After teaching: 0 of 2 new words right alone.',
      '/i/ before and after, Dec 5: Before teaching: 1 of 2 Find Sounds questions on /i/ right alone. After teaching: 2 of 2 new words right alone.',
    ]);
    expect(teaching[teaching.length - 1]).toBe(R.DYNAMIC_DISCLAIMER);
  }, 60000);

  it('no teaching and no help: the card has no before-and-after line and no help block', async () => {
    const { w, body } = await page([doc('all-right', '2026-12-04', [core('sun', 's'), core('map', 'm'), core('top', 't')])], 'Owl');
    expect(flat(body)).toContain('No teaching was needed: all 3 items were right alone.');
    expect(body.querySelector('[data-before-after]')).toBeNull();
    expect(body.querySelector('[data-before-after-note]')).toBeNull();
    expect(body.querySelector('[data-help-block]')).toBeNull();
    const focus = clone(w.AlloPacketResultsUi.buildProgressReportModel()).studentFocus.find((sf) => sf.learner === 'Owl');
    expect((focus && focus.teaching) || []).toEqual([]);
  }, 60000);

  it('many sessions: the Word lines stop at the limit with a pointer to the page, and the disclaimer is still the last line', async () => {
    const docs = [];
    for (let day = 1; day <= 9; day++) {
      const date = '2026-11-' + (day < 10 ? '0' : '') + day;
      docs.push(doc('many-' + day, date, [
        core('pig', 'i', { level: 4, teach: ['i', 'e'] }), teachRow('pig', 'i', 'e', { kind: 'full' }), transfer('him' + day, 'i', 'near', 1, 5),
        core('ship', 'sh', { level: 4, teach: ['sh', 'ch'] }), teachRow('ship', 'sh', 'ch', { kind: 'full' }), transfer('shop' + day, 'sh', 'near', 1, 0),
        core('fan', 'f', { level: 4, teach: ['f', 'v'] }), teachRow('fan', 'f', 'v', { kind: 'full' }), transfer('fog' + day, 'f', 'near', 1, 0),
      ]));
    }
    const { w } = await page(docs, 'Owl');
    const model = clone(w.AlloPacketResultsUi.buildProgressReportModel());
    const teaching = model.studentFocus.find((sf) => sf.learner === 'Owl').teaching;
    expect(teaching.length).toBe(40);
    expect(teaching[39]).toBe(R.DYNAMIC_DISCLAIMER);
    expect(teaching[38]).toBe('More lines are on the results page, on this student\'s Response to teaching card.');
    const xml = docXml(DOCX.buildProgressReportDocx(model, {}));
    expect(xml).toContain('It is not a standardized dynamic assessment');
    expect(xml).toContain('More lines are on the results page');
  }, 90000);

  // Round 5 (2026-12-07): the two copy buttons of the student's view.
  async function copied(w, d, id) {
    let text = null;
    Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { text = t; return Promise.resolve(); } } });
    d.getElementById(id).click();
    for (let i = 0; i < 100 && text === null; i++) await sleep(5);
    return text;
  }

  it('round 5: "Copy student note" carries the Response to teaching lines, the before-and-after line among them', async () => {
    const { w, d } = await page([twoMissed()], 'Owl');
    const rep = await report(twoMissed());
    const note = await copied(w, d, 'copy-learner-summary');
    const lines = note.split('\n');
    const from = lines.indexOf('Response to teaching:'); // allow-raw-slice: array index lookup
    expect(from).toBeGreaterThan(0);
    expect(lines).toContain('- ' + rep.taughtRows[0].lineText);
    expect(lines).toContain('- /sh/ before and after: Before teaching: 0 of 2 Find Sounds questions on /sh/ right alone. After teaching: 2 of 3 new words right alone.');
    // The disclaimer closes the block, and the block stays a note: 14 lines at most.
    const block = lines.slice(from + 1).filter((l) => l.startsWith('- '));
    expect(block[block.length - 1]).toBe('- ' + R.DYNAMIC_DISCLAIMER);
    expect(block.length).toBeLessThanOrEqual(14);
    // The note's own measures line may carry a percent; the teaching block never does.
    expect(block.join(' ')).not.toMatch(/\d\s?%|\bgain|growth/i);
  }, 60000);

  it('round 5: the family message names the taught sound, with no count and no verdict; a translated message is left as it is', async () => {
    const { w, d } = await page([twoMissed()], 'Owl');
    const family = await copied(w, d, 'copy-family-note');
    expect(family).toContain('A sound we practiced with a short teaching moment: /sh/. You can listen for this sound in words together at home.');
    expect(family).not.toMatch(/\d of \d|Held|Partly|Not yet|right alone/);
    const lang = d.getElementById('f-report-lang');
    if (lang && [...lang.options].some((o) => o.value === 'es')) {
      lang.value = 'es';
      lang.dispatchEvent(new w.Event('change', { bubbles: true }));
      const spanish = await copied(w, d, 'copy-family-note');
      expect(spanish).not.toContain('short teaching moment');
    }
  }, 60000);

  it('round 5: no teaching, so neither note gains a line', async () => {
    const { w, d } = await page([doc('all-right', '2026-12-04', [core('sun', 's'), core('map', 'm'), core('top', 't')])], 'Owl');
    expect(await copied(w, d, 'copy-learner-summary')).not.toContain('Response to teaching:');
    expect(await copied(w, d, 'copy-family-note')).not.toContain('teaching moment');
  }, 60000);
});

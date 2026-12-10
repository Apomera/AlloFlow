// Results side of the direct-instruction flow build (2026-12-07): what the results page says about a file that
// taught sounds. The verdict comes from the follow-up items of each taught sound, never from where in the list the
// hard items fell. Files: packets_results_reader.js, packets-results.js, packets_followup.js, packets_qr_crypto.js,
// packets_docx.js.
import { describe, it, expect, afterAll } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const R = require(path.join(ROOT, 'packets_results_reader.js'));
const QR = require(path.join(ROOT, 'packets_qr_crypto.js'));
const F = require(path.join(ROOT, 'packets_followup.js'));
const DOCX = require(path.join(ROOT, 'packets_docx.js'));
const ZIP = require(path.join(ROOT, 'packets_zip.js'));
// The first line of a CSV, without the byte order mark and the quotes.
const headOf = (csv) => (csv.charCodeAt(0) === 0xFEFF ? csv.slice(1) : csv).split(/\r?\n/)[0].replace(/"/g, '');
const docXml = (res) => new TextDecoder('utf-8').decode(ZIP.readZip(res.bytes).find((e) => e.name === 'word/document.xml').bytes);
const read = (name) => readFileSync(path.join(ROOT, name), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
  return row;
}
function teachRow(word, sound, picked, o = {}) {
  const row = { itemId: 'isolation-' + word + '-teach-1', activity: o.activity || 'isolation', word, target: sound, responses: [], attempts: 0, firstTry: false, correct: false,
    done: true, ms: 0, practice: 'teaching', helpMode: o.helpMode || 'dynamic', part: 'teaching', taughtSound: sound, pickedSound: picked || '',
    supportsUsed: SUP.slice(), teach: { sound, picked: picked || null, at: 0, supports: SUP.slice() } };
  if (o.kind) row.teachKind = o.kind;
  return row;
}
function doc(id, date, items, extra = {}) {
  items.forEach((it, i) => { it.n = i + 1; });
  return { kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: id,
    packet: { id: 'ws-' + id, version: 'A', mode: 'practice', helpMode: 'dynamic' }, lessonTitle: 'Find the Sound', learner: 'Owl',
    startedLocal: date + 'T09:00:00-05:00', finishedLocal: date + 'T09:08:00-05:00', durationMs: 480000,
    activityTitles: { isolation: 'Find Sounds', blending: 'Blend Sounds' }, items, ...extra };
}
// Try, teach, try again: no help is offered on the first pass, so a row is right alone or missed.
const sw = (word, target, right, o = {}) => core(word, target, { level: right ? 0 : 5, steps: [], attempts: 1, responses: [right ? target : 'e'], ...o });
const follow3 = (sound, words, levels, o = {}) => ['near', 'farther', 'made-up'].map((tt, i) =>
  core(words[i], sound, { part: o.part || 'transfer', taughtSound: sound, transferType: tt, iat: i + 1, level: levels[i], ...(o.from ? { taughtFrom: o.from } : {}) }));

// A1 as the loader saved it before this build: the teaching row sits beside the first missed item, and more items
// of the first pass come after it. /i/ is missed twice, taught, then 0 of 3 on the new words.
const a1Old = () => doc('a1-old-order', '2026-12-03', [
  sw('sun', 's', true), sw('pig', 'i', false), teachRow('pig', 'i', 'e'),
  sw('map', 'm', true), sw('lip', 'i', true), sw('fin', 'i', false), sw('sit', 'i', true), sw('kid', 'i', true),
  sw('top', 't', true), sw('net', 'n', true), sw('dog', 'd', true), sw('fan', 'f', true), sw('cup', 'k', false, { responses: ['g'] }),
  sw('bed', 'b', true), sw('jam', 'j', true), sw('web', 'w', true), sw('van', 'v', true),
  ...['near', 'farther', 'made-up'].map((tt, i) => sw(['him', 'milk', 'zib'][i], 'i', false, { part: 'posttest', taughtSound: 'i', transferType: tt, iat: i + 1 })),
]);
// The same answers as the loader saves them now: time order, teachKind, taughtFrom, missedSound.
const a1New = () => doc('a1-new-order', '2026-12-03', [
  sw('sun', 's', true), sw('pig', 'i', false, { missedSound: 'i', pickedSound: 'e' }),
  sw('map', 'm', true), sw('lip', 'i', true), sw('fin', 'i', false, { missedSound: 'i', pickedSound: 'e' }), sw('sit', 'i', true), sw('kid', 'i', true),
  sw('top', 't', true), sw('net', 'n', true), sw('dog', 'd', true), sw('fan', 'f', true), sw('cup', 'k', false, { responses: ['g'], missedSound: 'k', pickedSound: 'g' }),
  sw('bed', 'b', true), sw('jam', 'j', true), sw('web', 'w', true), sw('van', 'v', true),
  teachRow('pig', 'i', 'e', { kind: 'full' }),
  ...['near', 'farther', 'made-up'].map((tt, i) => sw(['him', 'milk', 'zib'][i], 'i', false, { part: 'posttest', taughtSound: 'i', transferType: tt, iat: i + 1, taughtFrom: 'isolation' })),
]);
// A2: Help as they go, the same 0 of 3, the miss early in the list and late in the list.
const a2Early = () => doc('a2-early', '2026-12-02', [
  core('sun', 's'), core('ship', 'sh', { level: 4, teach: ['sh', 'ch'] }), teachRow('ship', 'sh', 'ch'),
  core('shop', 'sh', { part: 'transfer', taughtSound: 'sh', transferType: 'near', iat: 1, level: 5 }), core('map', 'm'),
  core('fish', 'sh', { part: 'transfer', taughtSound: 'sh', transferType: 'farther', iat: 3, level: 5 }), core('top', 't'),
  core('shib', 'sh', { part: 'transfer', taughtSound: 'sh', transferType: 'made-up', iat: 5, level: 5 }), core('chin', 'ch'), core('net', 'n'), core('dog', 'd'),
]);
const a2Late = () => doc('a2-late', '2026-12-02', [
  core('sun', 's'), core('map', 'm'), core('top', 't'), core('chin', 'ch'), core('net', 'n'), core('dog', 'd'),
  core('ship', 'sh', { level: 4, teach: ['sh', 'ch'] }), teachRow('ship', 'sh', 'ch'),
  ...follow3('sh', ['shop', 'fish', 'shib'], [5, 5, 5]),
]);
// Four taught sounds with four outcomes; /k/ was missed in Blend Sounds; /i/ got a short reminder, then the adult flag.
const mixed = () => doc('b5-mixed', '2026-12-04', [
  core('ship', 'sh', { level: 4, teach: ['sh', 'ch'] }), teachRow('ship', 'sh', 'ch', { kind: 'full' }),
  ...follow3('sh', ['shop', 'fish', 'shib'], [0, 0, 0], { from: 'isolation' }),
  core('kit', 'k', { level: 4, teach: ['k', 'g'], activity: 'blending' }), teachRow('kit', 'k', 'g', { kind: 'full', activity: 'blending' }),
  ...follow3('k', ['cat', 'duck', 'kib'], [0, 0, 0], { from: 'blending' }),
  core('pig', 'i', { level: 4, teach: ['i', 'e'] }), teachRow('pig', 'i', 'e', { kind: 'full' }),
  core('him', 'i', { part: 'transfer', taughtSound: 'i', transferType: 'near', iat: 1, level: 5, teach: ['i', 'e'], taughtFrom: 'isolation' }), teachRow('him', 'i', 'e', { kind: 'short' }),
  core('milk', 'i', { part: 'transfer', taughtSound: 'i', transferType: 'farther', iat: 2, level: 5, taughtFrom: 'isolation' }), teachRow('milk', 'i', 'e', { kind: 'adult' }),
  core('fan', 'f', { level: 4, teach: ['f', 'v'] }), teachRow('fan', 'f', 'v', { kind: 'full' }),
  ...follow3('f', ['fog', 'leaf', 'fub'], [2, 0, 5], { from: 'isolation' }),
  core('map', 'm'), core('net', 'n'),
]);
const twiceThenRight = () => doc('a3-twice-right', '2026-12-04', [
  core('ship', 'sh', { level: 4, teach: ['sh', 'ch'] }), teachRow('ship', 'sh', 'ch'),
  core('shed', 'sh', { level: 4, teach: ['sh', 's'] }), teachRow('shed', 'sh', 's', { kind: 'short' }),
  ...follow3('sh', ['shop', 'fish', 'shib'], [0, 0, 0]),
]);
const day5 = () => doc('i-day5', '2026-12-05', [
  core('pin', 'i', { level: 4, teach: ['i', 'e'] }), teachRow('pin', 'i', 'e', { kind: 'full' }),
  ...follow3('i', ['him', 'milk', 'zib'], [0, 0, 0]), core('sun', 's'),
]);
const day8 = () => doc('i-day8', '2026-12-08', [core('pig', 'i'), core('lip', 'i'), core('sit', 'i', { level: 1 }), core('sun', 's')]);

const session = async (d) => { const got = await R.read(JSON.stringify(d), { name: d.sessionId + '.json' }); expect(got.ok, d.sessionId).toBe(true); return got.sessions[0]; };
const report = async (...docs) => R.dynamicResponsivenessReport(await Promise.all(docs.map(session)));

describe('1. the verdict comes from the follow-up items of each taught sound', () => {
  it('0 of 3 never reads "Learned", in the old row order and in the new one (A1)', async () => {
    for (const d of [a1Old(), a1New()]) {
      const r = await report(d);
      expect(r.description, d.sessionId).toBe('Not yet: /i/.');
      expect(r.summaryLine, d.sessionId).toBe('Before teaching: 13 of 16 right alone. After teaching, on new words for the taught sounds: 0 of 3 right alone. These are different words, so the two counts are not one score.');
      expect(r.description + ' ' + r.summaryLine + ' ' + r.taughtRows[0].lineText).not.toMatch(/learned|→/i);
      expect(r.afterTeachingRightAlone, d.sessionId).toBe(0);
      expect(r.afterTeachingTotal, d.sessionId).toBe(3);
      expect(r.taughtRows[0]).toMatchObject({ sound: 'i', outcome: 'not_yet', followupRight: 0, followupTotal: 3, format: 'sandwich' });
      expect(r.taughtRows[0].lineText).toBe('/i/: Taught once. Follow-up items right alone: 0 of 3. him (a close word) not yet; milk (a different word) not yet; zib (made-up word) not yet.');
      // Try, teach, try again now lists the sound to work on, and names the sound that was missed but not taught.
      expect(r.soundsToWorkOn.map((w) => w.sound), d.sessionId).toEqual(['i']);
      expect(r.soundsToWorkOn[0].text).toBe('/i/: 0 of 3 follow-up items right alone.');
      expect(r.alsoMissedLine, d.sessionId).toBe('Also missed, not taught this time: /k/.');
      expect(r.modeLine).toBe('Help used: Dynamic check (Try, teach, try again).'); // 2026-12-09: Dynamic check name (owner)
    }
  });

  it('the same answers give the same verdict wherever the missed item sat in the list (A2)', async () => {
    const early = await report(a2Early()), late = await report(a2Late());
    expect(early.description).toBe('Not yet: /sh/.');
    expect(late.description).toBe(early.description);
    expect(late.summaryLine).toBe(early.summaryLine);
    expect(early.summaryLine).toBe('Follow-up items right alone: 0 of 3.');
    // The first-third and last-third numbers stay as a plain information line; they move with the list order, the verdict does not.
    expect(early.helpsLine).toMatch(/^For information only: /);
    expect(early.helpsLine).toContain('it does not show learning');
    expect(late.helpsLine).not.toBe(early.helpsLine);
    expect(early.firstThirdHelps).toBeGreaterThan(early.lastThirdHelps);
    expect(late.firstThirdHelps).toBeLessThan(late.lastThirdHelps);
  });

  it('a mixed result names the sounds in each group, and lists not_yet before partly (B5)', async () => {
    const r = await report(mixed());
    expect(r.description).toBe('Held: /sh/, /k/. Partly: /f/. Not yet: /i/. Teach with an adult: /i/.');
    expect(r.summaryLine).toBe('Follow-up items right alone: 7 of 11.');
    expect(r.taughtRows.map((t) => [t.sound, t.outcome, t.needsAdult])).toEqual([['sh', 'held', false], ['k', 'held', false], ['i', 'not_yet', true], ['f', 'partly', false]]);
    expect(r.soundsToWorkOn.map((w) => [w.sound, w.outcome])).toEqual([['i', 'not_yet'], ['f', 'partly']]);
    expect(r.soundsToWorkOn[0].text).toBe('/i/: 0 of 2 follow-up items right alone. Teach this one with an adult.');
    const byS = Object.fromEntries(r.taughtRows.map((t) => [t.sound, t]));
    // teachKind: a short reminder is said, an adult flag is not counted as a time taught.
    expect(byS.i).toMatchObject({ times: 2, fullTimes: 1, shortTimes: 1, adultFlags: 1 });
    expect(byS.i.lineText).toBe('/i/: Taught 2 times (the second was a short reminder). Follow-up items right alone: 0 of 2. him (a close word) not yet; milk (a different word) not yet. Teach this one with an adult.');
    // taughtFrom: the miss was in Blend Sounds, the follow-up items checked with Find Sounds.
    expect(byS.k.lineText).toContain('Missed in Blend Sounds, checked with Find Sounds. Blend Sounds was not checked again.');
    expect(byS.f.lineText).toContain('fog (a close word) needed 2 helps; leaf (a different word) right alone; fub (made-up word) not yet.');
    expect(r.adultFlags).toBe(1);
  });

  it('a sound taught twice whose follow-up items were then all right is not listed to work on (A3)', async () => {
    const r = await report(twiceThenRight());
    expect(r.description).toBe('Held: /sh/.');
    expect(r.taughtRows[0]).toMatchObject({ times: 2, outcome: 'held', followupRight: 3, followupTotal: 3 });
    expect(r.soundsToWorkOn).toEqual([]);
  });

  it('nothing missed: no teaching, and no verdict about learning', async () => {
    const r = await report(doc('clean', '2026-12-04', [core('sun', 's'), core('ship', 'sh'), core('map', 'm')]));
    expect(r.description).toBe('No teaching was needed: all 3 items were right alone.');
    expect(r.taughtRows).toEqual([]);
    expect(r.soundsToWorkOn).toEqual([]);
  });

  it('every field the report gave before is still there', async () => {
    const r = await report(mixed());
    for (const k of ['disclaimer', 'description', 'summaryLine', 'firstThirdHelps', 'lastThirdHelps', 'pretestRight', 'pretestTotal', 'posttestRight', 'posttestTotal',
      'afterTeachingRightAlone', 'afterTeachingTotal', 'parts', 'teachingRecords', 'transferRecords', 'taughtRows', 'soundsToWorkOn']) expect(r, k).toHaveProperty(k);
    for (const k of ['sound', 'times', 'picked', 'supportsUsed', 'supportKeys', 'transfers', 'transferSpeed', 'rowText']) expect(r.taughtRows[0], k).toHaveProperty(k);
  });
});

describe('8. one sound over several sessions, in date order', () => {
  it('the latest session that taught the sound gives the outcome; earlier and later sessions are listed', async () => {
    // Given out of date order on purpose.
    const r = await report(day8(), a1New(), day5());
    const i = r.taughtRows.find((t) => t.sound === 'i');
    expect(i.outcome).toBe('held');
    expect(i.historyText).toBe('/i/: taught Dec 3: 0 of 3; taught Dec 5: 3 of 3; Dec 8, not taught: 2 of 3');
    expect(i.sessions.map((e) => e.date)).toEqual(['2026-12-03', '2026-12-05', '2026-12-08']);
    expect(i.sinceText).toBe('Since then (Dec 8), with no teaching: 2 of 3 Find Sounds items for this sound right alone.');
    expect(r.soundsToWorkOn).toEqual([]);
    expect(r.sessionCount).toBe(3);
  });
});

describe('3. next-step links follow the link contract and are never built from raw text', () => {
  it('sound, help, format, confused, activity, and script=1 for the Teacher script', async () => {
    const r = await report(a1New());
    const w = r.soundsToWorkOn[0];
    expect(R.dynamicMakerLink(w)).toBe('packets-make.html#sound=i&help=dynamic&format=sandwich&confused=e&activity=isolation');
    expect(R.dynamicMakerLink(w, { script: true })).toBe('packets-make.html#sound=i&help=dynamic&format=sandwich&confused=e&activity=isolation&script=1');
  });
  it('a value that is not a plain sound or a known activity is left out', () => {
    expect(R.dynamicMakerLink({ sound: '"><script>' })).toBe('');
    expect(R.dynamicMakerLink({ sound: '__proto__' })).toBe('');
    expect(R.dynamicMakerLink({ sound: 'SH', format: 'evil&x=1', confused: 'c h', activities: ['blending', 'isolation', 'x&y=1', '__proto__', 'blending'] }, { script: 1 }))
      .toBe('packets-make.html#sound=sh&help=dynamic&activity=blending,isolation&script=1');
  });
});

describe('old files and malformed values', () => {
  it('a file with none of the new fields reads as before', async () => {
    const s = await session(a1Old());
    expect(s.items.some((it) => it.teachKind || it.taughtFrom || it.missedSound)).toBe(false);
    expect(s.integrity).not.toBe('changed');
  });
  it('a follow-up word that a QR code left out is said by its kind alone', async () => {
    const d = a2Late();
    d.items.forEach((it) => { if (it.part === 'transfer') it.word = ''; });
    const r = await report(d);
    expect(r.taughtRows[0].lineText).toBe('/sh/: Taught once. Follow-up items right alone: 0 of 3. a close word not yet; a different word not yet; made-up word not yet.');
  });
  it('a value that is not one of the known ones is dropped, never shown', async () => {
    const s = await session(doc('bad', '2026-12-04', [
      Object.assign(core('pig', 'i', { level: 5 }), { missedSound: '<img src=x onerror=1>', taughtFrom: '__proto__' }),
      Object.assign(teachRow('pig', 'i', 'e'), { teachKind: { a: 1 } }),
      Object.assign(teachRow('pig', 'i', 'e'), { teachKind: 'everything' }),
      Object.assign(core('him', 'i', { part: 'transfer', taughtSound: 'i', transferType: 'bogus' }), { taughtFrom: 'javascript:alert(1)' }),
      Object.assign(core('sun', 's'), { missedSound: 's', teachKind: 'full', taughtFrom: 'isolation' }),
    ]));
    expect(s.items.map((it) => [it.teachKind, it.taughtFrom, it.missedSound, it.transferType].map((v) => v || ''))).toEqual([
      ['', '', '', ''], ['', '', '', ''], ['', '', '', ''], ['', '', '', ''],
      // A right answer has no missed sound; teachKind belongs to a teaching row and taughtFrom to a follow-up row.
      ['', '', '', ''],
    ]);
    const r = R.dynamicResponsivenessReport([s]);
    expect(JSON.stringify(r)).not.toMatch(/<img|javascript:|onerror/);
  });
});

describe('the score is the packet\'s own questions; added follow-up items are counted apart', () => {
  it('summary counts the 16 own questions, and followUp holds the 3 added items', async () => {
    const s = await session(a1New());
    expect(s.summary).toMatchObject({ itemsInFile: 20, given: 16, attempted: 16, firstTry: 13, correct: 13, firstTryPct: 81 });
    expect(s.summary.followUp).toEqual({ items: 3, attempted: 3, correct: 0, firstTry: 0 });
    expect(s.byActivity.map((a) => [a.name, a.items, a.firstTry])).toEqual([['Find Sounds', 16, 13]]);
    // A wrong answer on a follow-up word is still listed, and a made-up word is marked.
    expect(s.wrong.find((w) => w.word === 'zib')).toMatchObject({ answer: 'e', madeUp: true });
  });
  it('a file with no follow-up items has no followUp, and counts as before', async () => {
    const s = await session(day8());
    expect(s.summary.followUp).toBeUndefined();
    expect(s.summary).toMatchObject({ given: 4, attempted: 4, firstTry: 3 });
  });
  it('a later word of the packet\'s own list (posttest, no kind of word) stays in the score', async () => {
    const s = await session(doc('later-word', '2026-12-04', [
      core('ship', 'sh', { level: 4, teach: ['sh', 'ch'] }), teachRow('ship', 'sh', 'ch'),
      core('shop', 'sh', { part: 'transfer', taughtSound: 'sh', transferType: 'near', iat: 1 }),
      core('shed', 'sh', { part: 'posttest', taughtSound: 'sh', iat: 2 }), core('map', 'm'),
    ]));
    expect(s.summary).toMatchObject({ given: 3, attempted: 3, firstTry: 2 });
    expect(s.summary.followUp).toEqual({ items: 1, attempted: 1, correct: 1, firstTry: 1 });
  });
});

describe('4 and 7. tables and exports say what kind of item a row was', () => {
  it('Help needed rows and CSV carry the kind of follow-up word and the taught sound', async () => {
    const s = await session(mixed());
    const rep = R.helpNeededReport([s]);
    const rows = rep.skills.flatMap((sk) => sk.words || []);
    const fub = rows.find((w) => w.word === 'fub');
    expect(fub).toMatchObject({ part: 'transfer', taughtSound: 'f', followupKind: 'made-up word' });
    const csv = R.helpNeededCsv([s], 'Owl');
    expect(headOf(csv)).toMatch(/item_kind,taught_sound,word_kind,missed_in$/);
    expect(csv).toMatch(/fub.*made-up word/);
  });

  it('the teaching CSV has one row per taught sound, the missed-not-taught sounds and the adult observation', async () => {
    const s = await session(a1New());
    const csv = R.dynamicTeachingCsv([s], 'Owl', { responsiveness: 'some', effort: 'high', carryover: 'bogus<script>' });
    const lines = csv.trim().split(/\r?\n/);
    expect(headOf(csv)).toBe('student,date,help_used,sound,taught,times_taught,short_reminders,teach_with_adult,follow_up_right_alone,follow_up_items,result,follow_up_words,missed_in,checked_with,picked_instead,line,taught_how');
    expect(lines.length).toBe(4);
    expect(lines[1]).toBe('"Owl","2026-12-03","Try, teach, try again","i","1","1","0","0","0","3","Not yet","him (a close word) not yet; milk (a different word) not yet; zib (made-up word) not yet","Find Sounds","Find Sounds","e x1","/i/: Taught once. Follow-up items right alone: 0 of 3. him (a close word) not yet; milk (a different word) not yet; zib (made-up word) not yet.","in full"');
    expect(lines[2]).toBe('"Owl","","","k","0","0","0","0","","","Missed, not taught","","Find Sounds","","g x1","Missed once, not taught.","not taught"');
    // Only an answer the page offers is written: the two made-up answers are left out.
    expect(lines[3]).toBe('"Owl","","","","","","","","","","Adult observation","","","","","How much teaching effort did it take? High effort",""');
    expect(csv).not.toContain('<script>');
    expect(R.adultRatingLines({ responsiveness: 'quick', effort: 'nope', carryover: 'not_yet' }).map((l) => [l.field, l.answer])).toEqual([['responsiveness', 'Quick to respond'], ['carryover', 'Not yet']]);
  });

  it('the Word report prints the Response to teaching lines it is given, as text', () => {
    const lines = ['Help used: Dynamic check (Try, teach, try again).', 'Not yet: /i/.', '/i/: Taught once. Follow-up items right alone: 0 of 3. <b>zib</b> (made-up word) not yet.', 'Adult observation. How much effort did the student show? High.']; // 2026-12-09: Dynamic check name (owner)
    const base = { generatedDate: 'Dec 7, 2026', rows: [{ learner: 'Owl', title: 'Find the Sound', activity: 'Find Sounds', date: 'Dec 3, 2026', scoreText: '81% (13/16)', notes: [] }] };
    const cls = DOCX.buildProgressReportDocx({ ...base, title: 'Class & Student Progress Report', studentFocus: [{ learner: 'Owl', teaching: lines }] }, {});
    const one = DOCX.buildProgressReportDocx({ ...base, title: 'Owl', singleStudent: true, studentName: 'Owl', learner: 'Owl', studentFocus: [{ learner: 'Owl', teaching: lines }] }, {});
    for (const res of [cls, one]) {
      const xml = docXml(res);
      expect(xml).toContain('Response to teaching');
      expect(xml).toContain('Not yet: /i/.');
      expect(xml).toContain('Adult observation. How much effort did the student show? High.');
      expect(xml).toContain('&lt;b&gt;zib&lt;/b&gt;');
      expect(xml).not.toContain('<b>zib</b>');
    }
    // A report with no teaching lines has no such section.
    const none = DOCX.buildProgressReportDocx({ ...base, title: 'Class & Student Progress Report', studentFocus: [{ learner: 'Owl', notes: 'x' }] }, {});
    expect(docXml(none)).not.toContain('Response to teaching');
  });
});

describe('5. follow-up packet drafts', () => {
  it('a made-up follow-up word is never a practice word, and a sound that did not hold asks for Dynamic check', async () => { // 2026-12-09: Dynamic check name (owner)
    const s = await session(a1New());
    const out = F.analyzeFollowup({ scope: 'student', learner: { key: 'owl', label: 'Owl', sessions: [s] } }, { reader: R });
    const ws = out.targets.word_sounds;
    expect(ws).toBeTruthy();
    const words = [].concat(ws.items, ws.missedItems, ws.reviewItems, ws.draft.words).map((w) => String(w).toLowerCase());
    expect(words).not.toContain('zib');
    expect(words).toContain('him');
    expect(ws.helpMode).toBe('dynamic');
    expect(ws.targetSound).toBe('i');
    expect(ws.draft).toMatchObject({ helpMode: 'dynamic', sound: 'i', confused: 'e', dynamicFormat: 'sandwich' });
    expect(ws.teachingNote).toBe('Target sound /i/ (picked /e/ instead). It was taught and 0 of 3 follow-up items were right alone. Help: Dynamic check'); // 2026-12-09: Dynamic check name (owner)
  });
  it('a file whose teaching held asks for nothing extra', async () => {
    const s = await session(doc('held-miss', '2026-12-04', [
      core('ship', 'sh', { level: 4, teach: ['sh', 'ch'] }), teachRow('ship', 'sh', 'ch'), ...follow3('sh', ['shop', 'fish', 'shib'], [0, 0, 0]), core('map', 'm', { level: 5 }),
    ]));
    const ws = F.analyzeFollowup({ scope: 'student', learner: { key: 'owl', label: 'Owl', sessions: [s] } }, { reader: R }).targets.word_sounds;
    expect(ws).toBeTruthy();
    expect(ws.helpMode).toBeUndefined();
    expect(ws.draft.helpMode).toBeUndefined();
    expect(ws.draft.sound).toBeUndefined();
  });
});

describe('6. the sealed QR code keeps the parts and the new row fields', () => {
  const kp = QR.generateKeyPair();
  const roundTrip = (d) => { const sealed = QR.sealResult(d, kp.publicKey); const opened = QR.unsealResult(sealed.code, kp.secretKey); expect(opened.ok).toBe(true); return { sealed, opened }; };
  const FIELDS = ['itemId', 'part', 'teachKind', 'taughtFrom', 'missedSound', 'pickedSound', 'taughtSound', 'transferType', 'itemsAfterTeaching', 'helpLevel', 'correct', 'firstTry', 'soundSource', 'supportsUsed'];
  const same = (a, b) => JSON.stringify(a == null || a === '' ? null : a) === JSON.stringify(b == null || b === '' ? null : b);

  it('a 20-row Try, teach, try again result: every part, every new field and every missed word comes back', async () => {
    const d = a1New();
    const { sealed, opened } = roundTrip(d);
    expect(JSON.stringify(opened.compact).length).toBeLessThanOrEqual(QR.MAX_QR_PLAINTEXT);
    expect(sealed.level).toBeLessThanOrEqual(2);
    d.items.forEach((orig, i) => {
      const got = opened.result.items[i];
      for (const f of FIELDS) expect(same(orig[f], got[f]), '#' + (i + 1) + ' ' + f + ': ' + JSON.stringify(orig[f]) + ' -> ' + JSON.stringify(got[f])).toBe(true);
      // No missed first-pass word and no follow-up word is blank.
      if (orig.part !== 'teaching' && (!orig.correct || orig.part === 'posttest')) expect(got.word, '#' + (i + 1)).toBe(orig.word);
    });
    expect(opened.result.items.filter((it) => it.part === 'pretest').length).toBe(16);
    // The teacher page says the same from the code as from the file.
    const viaQr = await R.read(JSON.stringify(opened.result), { name: 'qr.json' });
    expect(viaQr.ok).toBe(true);
    const a = R.dynamicResponsivenessReport([await session(d)]), b = R.dynamicResponsivenessReport([viaQr.sessions[0]]);
    expect(b.description).toBe(a.description);
    expect(b.summaryLine).toBe(a.summaryLine);
    expect(b.taughtRows.map((t) => t.lineText)).toEqual(a.taughtRows.map((t) => t.lineText));
    expect(b.alsoMissedLine).toBe(a.alsoMissedLine);
    const help = (s) => JSON.stringify(R.helpNeededReport([s]).skills.map((sk) => sk.summaryLine));
    expect(help(viaQr.sessions[0])).toBe(help(await session(d)));
  });

  it('Help as they go with a short reminder, an adult flag and a miss in another activity', () => {
    // Two of the four taught sounds of the mixed result (all four are too long for one code, see the next test).
    const d = mixed();
    d.items = d.items.filter((it) => /^(kit|cat|duck|kib|pig|him|milk|map|net)$/.test(it.word));
    const { opened } = roundTrip(d);
    d.items.forEach((orig, i) => {
      const got = opened.result.items[i];
      for (const f of FIELDS.filter((k) => k !== 'itemId')) expect(same(orig[f], got[f]), '#' + (i + 1) + ' ' + f + ': ' + JSON.stringify(orig[f]) + ' -> ' + JSON.stringify(got[f])).toBe(true);
      if (orig.teach) expect(got.teach, '#' + (i + 1)).toMatchObject({ sound: orig.teach.sound, picked: orig.teach.picked, at: orig.teach.at });
    });
    expect(opened.result.items.filter((it) => it.part === 'teaching').map((it) => it.teachKind)).toEqual(['full', 'full', 'short', 'adult']);
    expect(opened.result.items.filter((it) => it.taughtSound === 'k' && it.part === 'transfer').map((it) => it.taughtFrom)).toEqual(['blending', 'blending', 'blending']);
  });

  it('a result too long for one code is refused in words (the student saves the file), never cut short without saying so', () => {
    let err = null;
    try { QR.sealResult(mixed(), kp.publicKey); } catch (e) { err = e; }
    // Four taught sounds, six teaching rows and eleven follow-up items do not fit; fewer do (the test above).
    if (err) expect(err.code).toBe('too_long');
    else expect(QR.sealResult(mixed(), kp.publicKey).level).toBe(3);
  });

  it('the ids of real follow-up items ("tr-sh-near-shed-post", "...-i3") come back exactly', () => {
    const d = a1New();
    d.items.forEach((it) => { if (it.part === 'posttest') it.itemId = 'tr-' + it.taughtSound + '-' + it.transferType + '-' + it.word + '-post'; });
    const g = a2Late();
    g.items.forEach((it, i) => { if (it.part === 'transfer') it.itemId = 'tr-' + it.taughtSound + '-' + it.transferType + '-' + it.word + '-i' + i; });
    for (const one of [d, g]) {
      const { opened } = roundTrip(one);
      const follow = one.items.map((it, i) => [it, opened.result.items[i]]).filter(([it]) => it.part === 'posttest' || it.part === 'transfer');
      expect(follow.length).toBe(3);
      follow.forEach(([orig, got]) => expect(got.itemId).toBe(orig.itemId));
    }
  });

  it('a payload sealed before this build (no dp, so, tk, h5, fu; lists for steps and supports) still opens', () => {
    const old = { v: 2, sid: 'old-1', pid: 'ws-old', rev: 'A', t: 'Find the Sound', l: 'Owl', s: '2026-11-30T09:00:00-05:00', e: '09:08:00', du: 480, sum: [3, 3, 1, 1, 1, 0],
      A: ['isolation'], K: 'X2MX', hm: 'dynamic',
      X: { 0: { so: 't', pt: 'pr' }, 1: { hl: 4, ss: ['a', 's', 'c', 'm'], so: 't', pt: 'pr', t: 1, ts: 'sh', ps: 'ch', ta: 0 },
        2: { pt: 'te', t: 1, ts: 'sh', ps: 'ch', ta: 0, su: ['cp', 'mt', 'kw'] }, 3: { so: 't', pt: 'tr', ts: 'sh', tt: 'made-up', ia: 1 } },
      R: [['sun', 'sun', 's', 1, 3000], ['ship', 'ship', 'sh', ['x', 'sh'], 3000], ['ship-teach-1', 'ship', 'sh', 0, 0], ['shib', 'shib', 'sh', 1, 3000]] };
    const res = QR.expandResult(old);
    expect(res).toBeTruthy();
    const items = res.items;
    expect(items.map((it) => it.part)).toEqual(['pretest', 'pretest', 'teaching', 'transfer']);
    expect(items[1]).toMatchObject({ helpLevel: 4, stepsSeen: ['again', 'slower', 'cue', 'model'], taughtSound: 'sh', pickedSound: 'ch', soundSource: 'teacher' });
    expect(items[2]).toMatchObject({ taughtSound: 'sh', supportsUsed: ['contrast_pair', 'mouth_tip', 'key_word'] });
    expect(items[2].teachKind).toBeUndefined();
    expect(items[3]).toMatchObject({ taughtSound: 'sh', transferType: 'made-up', itemsAfterTeaching: 1 });
    expect(items[3].taughtFrom).toBeUndefined();
  });

  it('a follow-up code that is not well formed gives no part, sound or kind', () => {
    const p = { v: 2, sid: 'bad-fu', pid: 'ws', rev: 'A', t: 'T', l: 'Owl', s: '2026-12-07T09:00:00-05:00', e: '09:01:00', du: 60, sum: [2, 2, 2, 0, 0, 0], A: ['isolation'], K: 'XX', hm: 'dynamic',
      X: { 0: { fu: 'zz<script>:sh' }, 1: { fu: { a: 1 }, tk: 'q', ms: '<img>' } }, R: [['a', 'a', 's', 1, 1], ['b', 'b', 's', 1, 1]] };
    const items = QR.expandResult(p).items;
    for (const it of items) {
      expect(it.part).toBeUndefined();
      expect(it.taughtSound).toBeUndefined();
      expect(it.transferType).toBeUndefined();
      expect(it.teachKind).toBeUndefined();
      expect(it.missedSound).toBeUndefined();
    }
  });
});

describe('2, 3 and 4. the page: the "Response to teaching" card', () => {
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

  it('one line per taught sound, the adult flag, both next-step links, and the score as the student saw it', async () => {
    const { w, body } = await page([mixed()], 'Owl');
    const text = body.textContent.replace(/\s+/g, ' ');
    expect(text).toContain('Response to teaching');
    expect(text).toContain('Help used: Dynamic check (Help as they go).'); // 2026-12-09: Dynamic check name (owner)
    expect(text).toContain('Held: /sh/, /k/. Partly: /f/. Not yet: /i/. Teach with an adult: /i/.');
    expect(text).not.toMatch(/Learned with teaching|Dynamic Practice|teaching check|[Tt]ransfer checks|Core \/ pretest/);
    const rows = [...body.querySelectorAll('li.dynamic-transfer-row')];
    expect(rows.map((li) => [li.getAttribute('data-taught-sound'), li.getAttribute('data-outcome')])).toEqual([['sh', 'held'], ['k', 'held'], ['i', 'not_yet'], ['f', 'partly']]);
    const iRow = rows[2];
    expect(iRow.querySelector('[data-needs-adult]').textContent).toBe('Teach this one with an adult');
    expect(iRow.textContent).toContain('Taught 2 times (the second was a short reminder). Follow-up items right alone: 0 of 2.');
    expect(rows[1].textContent).toContain('Missed in Blend Sounds, checked with Find Sounds.');
    expect(rows[3].textContent).toContain('fub (made-up word) not yet');
    // Sounds to work on: not_yet first, each with a practice link and a Teacher script link.
    const work = [...body.querySelectorAll('li[data-work-sound]')];
    expect(work.map((li) => li.getAttribute('data-work-sound'))).toEqual(['i', 'f']);
    const practice = work[0].querySelector('.dynamic-practice-link'), script = work[0].querySelector('.dynamic-script-link');
    expect(practice.textContent).toBe('Practice /i/ (Dynamic check) (opens in a new tab)'); // 2026-12-09: Dynamic check name (owner)
    expect(practice.getAttribute('href')).toBe('packets-make.html#sound=i&help=dynamic&format=graduated&confused=e&activity=isolation');
    expect(script.textContent).toBe('Teacher script for /i/ (opens in a new tab)');
    expect(script.getAttribute('href')).toBe('packets-make.html#sound=i&help=dynamic&format=graduated&confused=e&activity=isolation&script=1');
    expect(text).toContain('The Teacher script is a Direct Instruction script: I do, we do, you do.');
    expect(body.querySelector('[data-teaching-csv]')).toBeTruthy();
    // The Help needed table says what kind of item a follow-up row was.
    expect(text).toContain('Follow-up item: made-up word, for /f/');
    // The score is the packet's own questions (6 rows; 2 right on the first try); the 11 added items have their own line.
    expect(text).toContain('33% on the first try');
    expect(text).toContain('Follow-up items added after teaching: 7 of 11 right on the first try. They are counted apart: the score is the packet\'s own questions.');

    // 7. The Word report gets the same lines, and the adult observation once it is saved.
    body.querySelector('[data-mod-field="effort"] [data-mod-val="high"]').click();
    const model = JSON.parse(JSON.stringify(w.AlloPacketResultsUi.buildProgressReportModel()));
    const focus = model.studentFocus.find((sf) => sf.learner === 'Owl');
    // Round 4 (2026-12-07): each taught sound's line is followed by its before-and-after line, then come the note
    // that says what the two counts are and the "Which help came before a right answer" lines. The 9 lines that
    // were here before are all still here, word for word and in the same order (22 lines now).
    expect(focus.teaching.length).toBe(22);
    expect(focus.teaching[21]).toBe((await report(mixed())).disclaimer);
    expect(focus.teaching.slice(0, 21)).toEqual([
      'Help used: Dynamic check (Help as they go).', // 2026-12-09: Dynamic check name (owner)
      'Held: /sh/, /k/. Partly: /f/. Not yet: /i/. Teach with an adult: /i/.',
      'Follow-up items right alone: 7 of 11.',
      '/sh/: Taught once. Follow-up items right alone: 3 of 3. shop (a close word) right alone; fish (a different word) right alone; shib (made-up word) right alone.',
      '/sh/ before and after: Before teaching: 0 of 1 Find Sounds question on /sh/ right alone. After teaching: 3 of 3 new words right alone.',
      '/k/: Taught once. Follow-up items right alone: 3 of 3. cat (a close word) right alone; duck (a different word) right alone; kib (made-up word) right alone. Missed in Blend Sounds, checked with Find Sounds. Blend Sounds was not checked again.',
      '/k/ before and after: Before teaching: 1 Blend Sounds question missed on /k/. After teaching: 3 of 3 new words right alone.',
      '/i/: Taught 2 times (the second was a short reminder). Follow-up items right alone: 0 of 2. him (a close word) not yet; milk (a different word) not yet. Teach this one with an adult.',
      '/i/ before and after: Before teaching: 0 of 1 Find Sounds question on /i/ right alone. After teaching: 0 of 2 new words right alone.',
      '/f/: Taught once. Follow-up items right alone: 1 of 3. fog (a close word) needed 2 helps; leaf (a different word) right alone; fub (made-up word) not yet.',
      '/f/ before and after: Before teaching: 0 of 1 Find Sounds question on /f/ right alone. After teaching: 1 of 3 new words right alone.',
      'Before teaching counts the packet\'s own questions answered before the sound was first taught in that session. Find Sounds questions ask for one sound, so the count is how many were right alone. A question that asks for a whole word (such as Blend Sounds or Break it Down) is counted only when it was missed and the miss pointed to the sound: a right answer there is not about one sound. After teaching counts the follow-up items. They are different questions and a different number of them, so the two counts are not one score.',
      'Which help came before a right answer.',
      'Listen again: shown 8 times, the next try was right 0 times. That is none of the times it was shown.',
      'Slower: shown 8 times, the next try was right 1 time. That is fewer than half of the times it was shown.',
      'Here is the first sound: shown 7 times, the next try was right 0 times. That is none of the times it was shown.',
      'Watch and listen: shown 2 times, the next try was right 0 times.',
      'Full teaching: given 4 times. The next try on the same question was right 4 of 4 times. Follow-up items after it: 7 of 10 right alone.',
      'Short reminder: given 1 time. The next try on the same question was right 0 of 1 time. Follow-up items after it: 0 of 1 right alone.',
      'These counts say what happened. They do not show that a help caused a right answer. The helps come in a fixed order, and a later help is shown only after the earlier ones were not enough. A try that was missed again, or never made, is not counted as right. When the last help on a question was a teaching moment, it is listed under the kind of teaching, not under Watch and listen. A follow-up item is counted under the latest teaching of its sound that came before it.',
      'Adult observation. How much teaching effort did it take? High effort.',
    ]);
    expect(model.rows[0].scoreText).toBe('33% (2/6)');
    expect(model.rows[0].notes.join(' ')).toContain('Follow-up items added after teaching: 7 of 11 right on the first try.');
    const xml = docXml(DOCX.buildProgressReportDocx(model, {}));
    expect(xml).toContain('Response to teaching');
    expect(xml).toContain('/i/: Taught 2 times (the second was a short reminder). Follow-up items right alone: 0 of 2.');
    expect(xml).toContain('Adult observation. How much teaching effort did it take? High effort.');
  }, 60000);

  it('Try, teach, try again with 0 of 3: "Not yet", the counts said for what they are, the sound that was missed but not taught', async () => {
    const { body } = await page([a1New()], 'Owl');
    const text = body.textContent.replace(/\s+/g, ' ');
    expect(text).toContain('Not yet: /i/.');
    expect(text).toContain('Before teaching: 13 of 16 right alone. After teaching, on new words for the taught sounds: 0 of 3 right alone.');
    expect(text).not.toMatch(/Learned/);
    expect(body.querySelector('[data-also-missed]').textContent).toBe('Also missed, not taught this time: /k/.');
    expect([...body.querySelectorAll('li[data-work-sound]')].map((li) => li.getAttribute('data-work-sound'))).toEqual(['i']);
    expect(body.querySelector('.dynamic-practice-link').getAttribute('href')).toContain('format=sandwich');
    expect(text).toContain('81% on the first try');
    expect(text).toContain('Follow-up items added after teaching: 0 of 3 right on the first try.');
  }, 60000);
});

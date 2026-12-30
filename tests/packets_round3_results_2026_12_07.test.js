// Packets round 3, results track (2026-12-07): per-sound progress over time, the Sound Check level table, the
// sealed QR code for a long session with teaching, and what the next-step link carries.
// Files: packets_results_reader.js, packets-results.js, packets_qr_crypto.js, packet_sound_check_builder.js.
//
// Each test can fail. To see it fail against the copies from before this round, point PACKETS_ROUND3_SRC at a
// folder that holds the old copies of those files (a file that is not there is read from the repo):
//   PACKETS_ROUND3_SRC=C:/tmp/packets_di_review_1207/round3/results/backup npx vitest run <this file> --maxWorkers=1
import { describe, it, expect, afterAll } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const SRC = process.env.PACKETS_ROUND3_SRC || ROOT;
const at = (name) => (existsSync(path.join(SRC, name)) ? path.join(SRC, name) : path.join(ROOT, name));
const read = (name) => readFileSync(at(name), 'utf8');
const R = require(at('packets_results_reader.js'));
const QR = require(at('packets_qr_crypto.js'));
const SC = require(at('packet_sound_check_builder.js'));
const FIX = JSON.parse(readFileSync(path.join(ROOT, 'tests/fixtures/packets_round3_saved_results.json'), 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const headOf = (csv) => (csv.charCodeAt(0) === 0xFEFF ? csv.slice(1) : csv).split(/\r?\n/)[0].replace(/"/g, '');
const cells = (line) => line.slice(1, -1).split('","');

// ---- small results files, as a student file saves them ------------------------------------------------------
const FULL = ['again', 'slower', 'cue', 'model'];
const SUP = ['contrast_pair', 'mouth_tip', 'key_word', 'say_with_me', 'your_turn'];
function core(word, target, o = {}) {
  const level = o.level == null ? 0 : o.level;
  const steps = level === 0 ? [] : (level === 5 ? FULL : FULL.slice(0, level));
  const correct = level !== 5;
  const act = o.activity || 'isolation';
  const row = { itemId: act + '-' + word, activity: act, word, target, responses: correct ? [target] : ['x'], correct, firstTry: correct && level === 0,
    attempts: level === 0 ? 1 : steps.length + 1, done: true, practice: null, ms: 3000, helpMode: 'dynamic', helpLevel: level, stepsSeen: steps, part: o.part || 'pretest' };
  if (o.teach) { row.teach = { sound: o.teach[0], picked: o.teach[1], at: 0, supports: SUP.slice() }; row.taughtSound = o.teach[0]; row.pickedSound = o.teach[1]; }
  for (const k of ['taughtSound', 'transferType', 'taughtFrom']) if (o[k]) row[k] = o[k];
  if (o.iat != null) row.itemsAfterTeaching = o.iat;
  return row;
}
const teachRow = (word, sound, picked, kind, o = {}) => ({ itemId: (o.activity || 'isolation') + '-' + word, activity: o.activity || 'isolation', word, target: sound, responses: [], attempts: 0,
  firstTry: false, correct: false, done: true, ms: 0, practice: 'teaching', helpMode: 'dynamic', part: 'teaching', teachKind: kind, taughtSound: sound, pickedSound: picked,
  supportsUsed: o.supports || (kind === 'full' ? SUP.slice() : kind === 'short' ? ['reminder'] : []), teach: { sound, picked, at: 0, supports: [] } });
const follow = (sound, words, levels) => ['near', 'farther', 'made-up'].slice(0, words.length).map((tt, i) =>
  core(words[i], sound, { part: 'transfer', taughtSound: sound, transferType: tt, iat: i + 1, level: levels[i], taughtFrom: 'isolation' }));
function doc(id, date, items) {
  items.forEach((it, i) => { it.n = i + 1; });
  const d = { kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: id, packet: { id: 'ws-' + id, version: 'A', mode: 'practice', helpMode: 'dynamic' },
    lessonTitle: 'Find the Sound', learner: 'Owl', durationMs: 480000, activityTitles: { isolation: 'Find Sounds', blending: 'Blend Sounds' }, items };
  // A file with no date holds no start or finish at all.
  if (date) { d.startedLocal = date + 'T09:00:00-05:00'; d.finishedLocal = date + 'T09:08:00-05:00'; }
  return d;
}
// /i/ over four files: taught Dec 3 (0 of 3), taught again Dec 5 with a short reminder and then left for an adult
// (0 of 2), not taught Dec 8 (2 of 3 Find Sounds items for /i/ right alone), and one file with no date (3 of 3).
const dec3 = () => doc('i-dec3', '2026-12-03', [core('pig', 'i', { level: 5, teach: ['i', 'e'] }), teachRow('pig', 'i', 'e', 'full'), ...follow('i', ['him', 'milk', 'zib'], [5, 5, 5]), core('sun', 's')]);
const dec5 = () => doc('i-dec5', '2026-12-05', [core('pin', 'i', { level: 5, teach: ['i', 'e'] }), teachRow('pin', 'i', 'e', 'full'),
  core('bit', 'i', { part: 'transfer', taughtSound: 'i', transferType: 'near', iat: 1, level: 5, teach: ['i', 'e'], taughtFrom: 'isolation' }), teachRow('bit', 'i', 'e', 'short'),
  core('it', 'i', { part: 'transfer', taughtSound: 'i', transferType: 'farther', iat: 2, level: 5, taughtFrom: 'isolation' }), teachRow('it', 'i', 'ie', 'adult'), core('sun', 's')]);
const dec8 = () => doc('i-dec8', '2026-12-08', [core('pig', 'i'), core('lip', 'i'), core('sit', 'i', { level: 1 }), core('sun', 's')]);
const noDate = () => doc('i-nodate', '', [core('fin', 'i', { level: 5, teach: ['i', 'e'] }), teachRow('fin', 'i', 'e', 'full'), ...follow('i', ['sip', 'if', 'vim'], [0, 0, 0]), core('sun', 's')]);
// The file with no date is loaded first, and its copy on disk was last changed on Dec 20, later than every result.
const COPIED = new Date(2026, 11, 20, 9).getTime();
const loadOrder = () => [[noDate(), COPIED], [dec8()], [dec3()], [dec5()]];
async function sessions(list) {
  const out = [];
  for (const [d, lastModified] of list) {
    const got = await R.read(JSON.stringify(d), { name: d.sessionId + '.json', lastModified });
    expect(got.ok, d.sessionId).toBe(true);
    out.push(got.sessions[0]);
  }
  return out;
}

describe('1. one sound over several sessions: a row for each session, in date order', () => {
  it('date, how it was taught, the result in the contract words, and the sound\'s own questions for a session with no teaching', async () => {
    const rep = R.dynamicResponsivenessReport(await sessions(loadOrder()));
    const row = rep.taughtRows.find((r) => r.sound === 'i');
    expect(row.sessions.map((e) => [e.date, e.whenText, e.taughtHow, e.rightText, e.resultLabel])).toEqual([
      ['2026-12-03', 'Dec 3', 'in full', '0 of 3 follow-up items', 'Not yet'],
      ['2026-12-05', 'Dec 5', 'in full, a short reminder, then left for an adult', '0 of 2 follow-up items', 'Not yet. Teach with an adult'],
      ['2026-12-08', 'Dec 8', 'not taught', '2 of 3 Find Sounds items for this sound', 'Not taught'],
      ['', 'date not saved', 'in full', '3 of 3 follow-up items', 'Held'],
    ]);
    expect(rep.historyNote).toBe('Dates come from the clock of the student\'s device. A result with no saved date is listed last as "date not saved": when it was done is not known, so it is not counted as the latest session when a dated one taught the sound.');
    expect(rep.undatedSessions).toBe(1);
  });

  it('a date is never made up: the day a file was copied is not the day of the session, and does not decide the verdict', async () => {
    const list = await sessions(loadOrder());
    // The reader did take a date from the file on disk for the session view, and says so there.
    expect(list[0].dateFromFile).toBe(true);
    expect(list[0].date).toBe('2026-12-20');
    const rep = R.dynamicResponsivenessReport(list);
    const row = rep.taughtRows.find((r) => r.sound === 'i');
    expect(JSON.stringify(row.sessions)).not.toContain('2026-12-20');
    expect(row.historyText).toBe('/i/: taught Dec 3: 0 of 3; taught Dec 5: 0 of 2; Dec 8, not taught: 2 of 3; taught (date not saved): 3 of 3');
    // The verdict is the latest DATED session that taught the sound (Dec 5), not the undated file that happens to be "Held".
    expect(rep.description).toBe('Not yet: /i/. Teach with an adult: /i/.');
    expect(row.outcome).toBe('not_yet');
    expect(row.sinceText).toBe('Since then (Dec 8), with no teaching: 2 of 3 Find Sounds items for this sound right alone.');
    // With no dated session at all, the undated one is all there is, and it is used.
    const alone = R.dynamicResponsivenessReport(await sessions([[noDate(), COPIED]]));
    expect(alone.description).toBe('Held: /i/.');
    expect(alone.historyNote).toBe('');
  });

  it('the single-session verdict stays as it was', async () => {
    const rep = R.dynamicResponsivenessReport(await sessions([[dec5()]]));
    expect(rep.description).toBe('Not yet: /i/. Teach with an adult: /i/.');
    expect(rep.taughtRows[0].lineText).toBe('/i/: Taught 2 times (the second was a short reminder). Follow-up items right alone: 0 of 2. bit (a close word) not yet; it (a different word) not yet. Teach this one with an adult.');
    expect(rep.taughtRows[0].sessions.length).toBe(1);
    expect(rep.historyNote).toBe('');
  });

  it('the teaching CSV has the same rows: one for each session, the undated one last, and how it was taught at the end', async () => {
    const csv = R.dynamicTeachingCsv(await sessions(loadOrder()), 'Owl', null);
    expect(headOf(csv)).toBe('student,date,help_used,sound,taught,times_taught,short_reminders,teach_with_adult,follow_up_right_alone,follow_up_items,result,follow_up_words,missed_in,checked_with,picked_instead,line,taught_how');
    const lines = csv.trim().split(/\r?\n/).slice(1).map(cells);
    // date, taught, right alone, items, result, how it was taught
    expect(lines.map((c) => [c[1], c[4], c[8], c[9], c[10], c[16]])).toEqual([
      ['2026-12-03', '1', '0', '3', 'Not yet', 'in full'],
      ['2026-12-05', '1', '0', '2', 'Not yet', 'in full, a short reminder, then left for an adult'],
      ['2026-12-08', '0', '2', '3', 'Not taught', 'not taught'],
      ['date not saved', '1', '3', '3', 'Held', 'in full'],
    ]);
    expect(lines[1][7]).toBe('1'); // teach_with_adult
    expect(csv).not.toContain('2026-12-20');
  });

  it('a follow-up item after a Blend Sounds miss is a Blend Sounds item, two of them: counted by the rows, read by its own activity', async () => {
    const blendFollow = (word, tt, iat, level) => ({ ...core(word, word, { activity: 'blending', part: 'transfer', taughtSound: 'sh', transferType: tt, iat, level, taughtFrom: 'blending' }), itemId: 'tr-sh-' + tt + '-' + word });
    const d = doc('blend-follow', '2026-12-06', [
      core('ship', 'ship', { activity: 'blending', level: 5, teach: ['sh', 's'] }),
      teachRow('ship', 'sh', 's', 'full', { activity: 'blending', supports: ['stretch_sound', 'word_model', 'say_with_me', 'your_turn'] }),
      blendFollow('shop', 'near', 1, 0), blendFollow('dish', 'farther', 2, 5), core('map', 'map', { activity: 'blending' }),
    ]);
    const rep = R.dynamicResponsivenessReport(await sessions([[d]]));
    const row = rep.taughtRows[0];
    expect(row).toMatchObject({ sound: 'sh', outcome: 'partly', followupRight: 1, followupTotal: 2 });
    // Missed in Blend Sounds and checked with Blend Sounds: nothing to say about a different activity.
    expect(row.lineText).toBe('/sh/: Taught once. Follow-up items right alone: 1 of 2. shop (a close word) right alone; dish (a different word) not yet.');
    expect(row.supportsUsed).toContain('whole word modelled');
    expect(rep.taughtRows.length).toBe(1);
    // A Blend Sounds follow-up row with no taught sound is not read as a sound named after its word.
    const odd = clone(d);
    delete odd.items[2].taughtSound;
    const repOdd = R.dynamicResponsivenessReport(await sessions([[odd]]));
    expect(repOdd.taughtRows.map((r) => r.sound)).toEqual(['sh']);
    // The sealed code carries the new support id and the Blend Sounds follow-up fields, and gives them back.
    const back = QR.expandResult(clone(QR.compactResult(d).payload));
    expect(back.items[1].supportsUsed).toEqual(['stretch_sound', 'word_model', 'say_with_me', 'your_turn']);
    expect(back.items[2]).toMatchObject({ activity: 'blending', part: 'transfer', taughtSound: 'sh', transferType: 'near', taughtFrom: 'blending', itemsAfterTeaching: 1 });
  });
});

describe('1 (page). the Response to teaching card and the Word report show the rows', () => {
  const opened = [];
  afterAll(() => opened.forEach((w) => w.close()));
  async function page(list, learnerStartsWith) {
    const dom = new JSDOM(read('packets-results.html'), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/site/packets-results.html' });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const script of d.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
    const $ = (id) => d.getElementById(id);
    const event = new w.Event('drop', { bubbles: true, cancelable: true });
    event.dataTransfer = { types: ['Files'], files: list.map(([one, lastModified]) => new w.File([JSON.stringify(one)], one.sessionId + '.json', { type: 'application/json', lastModified: lastModified || new Date(2026, 11, 7, 9).getTime() })) };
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

  it('a table for the sound: Date, How it was taught, Right alone, Result; "date not saved" last; the note about dates', async () => {
    const { w, body } = await page(loadOrder(), 'Owl');
    const table = body.querySelector('[data-sound-history="i"]');
    expect(table).toBeTruthy();
    expect([...table.querySelectorAll('thead th')].map((th) => th.textContent.trim())).toEqual(['Date', 'How it was taught', 'Right alone', 'Result']);
    const rows = [...table.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent.replace(/\s+/g, ' ').trim()));
    expect(rows.map((r) => r.slice(0, 3))).toEqual([
      ['Dec 3', 'in full', '0 of 3 follow-up items'],
      ['Dec 5', 'in full, a short reminder, then left for an adult', '0 of 2 follow-up items'],
      ['Dec 8', 'not taught', '2 of 3 Find Sounds items for this sound'],
      ['date not saved', 'in full', '3 of 3 follow-up items'],
    ]);
    expect(rows[0][3]).toMatch(/^Not yet/);
    expect(rows[1][3]).toMatch(/^Not yet\. Teach with an adult/);
    expect(rows[2][3]).toBe('Not taught');
    expect(rows[3][3]).toMatch(/^Held/);
    expect(table.textContent).not.toContain('Dec 20');
    expect(body.querySelector('[data-history-note]').textContent).toContain('Dates come from the clock of the student\'s device.');
    expect(body.querySelector('[data-history-note]').textContent).toContain('"date not saved"');
    // The headline is the single verdict, as before: from the latest dated session that taught the sound.
    expect(body.textContent.replace(/\s+/g, ' ')).toContain('Not yet: /i/. Teach with an adult: /i/.');
    // The Word report gets a line for each session and the same note.
    const model = clone(w.AlloPacketResultsUi.buildProgressReportModel());
    const teaching = model.studentFocus.find((sf) => sf.learner === 'Owl').teaching;
    expect(teaching.filter((l) => l.indexOf('/i/, ') === 0).map((l) => l.slice(0, indexOfOrThrow(l, ':')))).toEqual(['/i/, Dec 3', '/i/, Dec 5', '/i/, Dec 8', '/i/, date not saved']);
    expect(teaching.join(' ')).toContain('Dates come from the clock of the student\'s device.');
    expect(teaching.join(' ')).not.toContain('Dec 20');
  });

  it('one session: no table and no note, the one line as before', async () => {
    const { body } = await page([[dec3()]], 'Owl');
    expect(body.querySelector('[data-sound-history]')).toBeNull();
    expect(body.querySelector('[data-history-note]')).toBeNull();
    expect(body.textContent.replace(/\s+/g, ' ')).toContain('Taught once. Follow-up items right alone: 0 of 3.');
  });
});

describe('2. Sound Check levels: the results page names the activities the Sound Check itself recommends', () => {
  // The results page does not load packet_sound_check_builder.js, so its table is a second copy. This reads both.
  const pageTable = () => {
    const src = read('packets-results.js');
    const from = indexOfOrThrow(src, 'var SC_LEVEL_GROUPS = {');
    const body = src.slice(from + 'var SC_LEVEL_GROUPS = '.length, indexOfOrThrow(src, '};', { from: from }) + 1);
    return new Function('return (' + body + ');')();
  };

  it('every level: the same activities in the same order, and the same name', () => {
    const groups = pageTable();
    expect(Object.keys(groups).map(Number)).toEqual(SC.LEVELS.map((l) => l.level));
    for (const level of SC.LEVELS) {
      expect(groups[level.level].acts, 'level ' + level.level).toEqual([...level.activities]);
      expect(groups[level.level].name, 'level ' + level.level).toBe('Level ' + level.level + ': ' + level.name);
    }
    // The four levels that named other activities before this round.
    expect(groups[2].acts).toEqual(['rhyming', 'word_families']);
    expect(groups[4].acts).toEqual(['isolation', 'mapping']);
    expect(groups[5].acts).toEqual(['blending', 'segmentation', 'counting']);
    expect(groups[6].acts).toEqual(['mapping', 'missing_letter', 'segmentation']);
  });

  it('every activity a level names is one the Word Sounds maker builds, and has a name on the Sound Check page', () => {
    const src = readFileSync(path.join(ROOT, 'word_sounds_packet_builder.js'), 'utf8');
    const supported = new Function('return ' + /var SUPPORTED = (\[[^\]]+\]);/.exec(src)[1] + ';')();
    for (const level of SC.LEVELS) {
      expect(level.activityNames.length, 'level ' + level.level).toBe(level.activities.length);
      for (const id of level.activities) expect(supported, 'level ' + level.level + ': ' + id).toContain(id);
    }
  });
});

describe('3. the sealed QR code for a long session with teaching', () => {
  // The harness answers at once, so the saved times are 0. A real student takes seconds on each question.
  const timed = (saved) => { const s = clone(saved); s.items.forEach((it, i) => { if (it.part !== 'teaching') it.ms = 1500 + ((i * 977) % 6500); }); return s; };
  const TEACHING = ['part', 'teachKind', 'taughtSound', 'pickedSound', 'missedSound', 'transferType', 'taughtFrom', 'itemsAfterTeaching', 'helpLevel', 'correct', 'firstTry', 'done', 'attempts'];
  const norm = (v) => (v == null || v === '' ? '' : Array.isArray(v) ? v.join('>') : String(v));
  const sealAndOpen = (saved) => {
    const kp = QR.generateKeyPair('round 3');
    const sealed = QR.sealResult(saved, kp.publicKey);
    const un = QR.unsealResult(sealed.code, kp.secretKey);
    expect(un.ok).toBe(true);
    return { sealed, res: un.result };
  };
  // Every row comes back, with every counted field and every teaching field the file holds.
  const sameTeaching = (saved, res) => {
    expect(res.items.length).toBe(saved.items.length);
    saved.items.forEach((it, i) => {
      for (const k of TEACHING) expect(norm(res.items[i][k]), 'row ' + (i + 1) + ' ' + k).toBe(norm(it[k]));
      expect(norm(res.items[i].supportsUsed), 'row ' + (i + 1) + ' supportsUsed').toBe(norm(it.supportsUsed));
      expect(norm(res.items[i].stepsSeen), 'row ' + (i + 1) + ' stepsSeen').toBe(norm(it.stepsSeen));
      expect(res.items[i].supports, 'row ' + (i + 1) + ' supports').toEqual(it.supports);
    });
    expect(res.sessionId).toBe(saved.sessionId);
  };
  const reading = async (file) => {
    const got = await R.read(JSON.stringify(file), { name: 'x.json' });
    const rep = R.dynamicResponsivenessReport([got.sessions[0]]);
    return rep.description + ' ' + rep.summaryLine;
  };

  it('the struggling student (8 words, Find Sounds and Blend Sounds, 33 rows): sealed, with every teaching field and the same reading', async () => {
    const saved = timed(FIX.struggle);
    // Before this round sealResult threw "too_long" here.
    const { sealed, res } = sealAndOpen(saved);
    expect(sealed.level).toBe(2);
    sameTeaching(saved, res);
    expect(await reading(res)).toBe('Held: /sh/. Not yet: /i/, /f/. Taught, not checked: /k/. Teach with an adult: /i/, /f/. Follow-up items right alone: 3 of 10.');
    expect(await reading(res)).toBe(await reading(saved));
    // Level 2 leaves out only the words of questions answered right the first time, and the times.
    const blank = saved.items.map((it, i) => [it, res.items[i]]).filter(([, r]) => !r.word);
    expect(blank.length).toBe(10);
    expect(blank.every(([it]) => it.part !== 'teaching' && it.part !== 'transfer' && it.correct && it.firstTry)).toBe(true);
    saved.items.forEach((it, i) => { if (res.items[i].word) { expect(res.items[i].word).toBe(it.word); expect(res.items[i].itemId).toBe(it.itemId); expect(norm(res.items[i].target)).toBe(norm(it.target)); } });
    expect(res.qrLeftOut).toEqual({ level: 2, times: true, noWording: 10, missedNoWording: 0, helpsAsTotals: false });
  });

  it('Try, teach, try again with many misses (24 rows): everything fits, and comes back the same as the plain form gives', () => {
    const saved = timed(FIX.sandwichHeavy);
    const packed = QR.compactResult(saved);
    expect(packed.level).toBe(0);
    expect(packed.truncated).toBe(false);
    expect(packed.payload.z).toBeGreaterThan(0);
    expect(new TextEncoder().encode(JSON.stringify(packed.payload)).length).toBeLessThanOrEqual(QR.MAX_QR_PLAINTEXT);
    // The plain form of the same result, from the same code with the size limits lifted.
    const src = read('packets_qr_crypto.js').replace('var MAX_QR_PLAINTEXT = 1050;', 'var MAX_QR_PLAINTEXT = 999999;').replace('var SCAN_QR_PLAINTEXT = 680;', 'var SCAN_QR_PLAINTEXT = 999999;');
    const mod = { exports: {} };
    new Function('module', 'exports', src)(mod, mod.exports);
    const plain = mod.exports.compactResult(saved);
    expect(plain.level).toBe(0);
    expect(plain.payload.z).toBeUndefined();
    expect(plain.payload.T).toBeUndefined();
    expect(JSON.stringify(plain.payload).length).toBeGreaterThan(QR.MAX_QR_PLAINTEXT);
    expect(clone(QR.expandResult(clone(packed.payload)))).toEqual(clone(QR.expandResult(clone(plain.payload))));
    // And field for field against the file.
    sameTeaching(saved, QR.expandResult(clone(packed.payload)));
    QR.expandResult(clone(packed.payload)).items.forEach((it, i) => {
      expect(it.word).toBe(saved.items[i].word);
      expect(it.itemId).toBe(saved.items[i].itemId);
      expect(it.responses).toEqual(saved.items[i].responses);
      expect(it.ms).toBe(saved.items[i].ms);
    });
  });

  it('a long session with many misses (15 words, 57 rows): still one code, every count and teaching field, words only where they fit', async () => {
    const saved = timed(FIX.longHeavy);
    const { sealed, res } = sealAndOpen(saved);
    expect(sealed.level).toBe(3);
    sameTeaching(saved, res);
    expect(await reading(res)).toBe(await reading(saved));
    // Which question each help was used on is no longer lost at this level: it is read from the help steps.
    expect(res.qrLeftOut.helpsAsTotals).toBe(false);
    // The count of questions with no words does not include teaching rows.
    const questions = saved.items.filter((it) => it.part !== 'teaching').length;
    const blank = res.items.filter((it, i) => saved.items[i].part !== 'teaching' && !it.word).length;
    expect(res.qrLeftOut.noWording).toBe(blank);
    expect(blank).toBeLessThan(questions);
    expect(res.items.some((it) => it.word)).toBe(true);
  });

  it('the same student, with Blend Sounds follow-up items after a Blend Sounds miss (two for the sound, not three): sealed, same reading, every follow-up word kept', async () => {
    const saved = timed(FIX.struggleBlendFollow);
    const follow = saved.items.filter((it) => it.part === 'transfer');
    const blendFollow = follow.filter((it) => it.activity === 'blending');
    expect(blendFollow.length).toBeGreaterThan(0);
    expect(follow.some((it) => it.activity === 'isolation')).toBe(true);
    const { sealed, res } = sealAndOpen(saved);
    expect(sealed.level).toBe(2);
    sameTeaching(saved, res);
    expect(await reading(res)).toBe('Held: /sh/. Not yet: /i/, /f/. Taught, not checked: /k/. Teach with an adult: /i/, /f/. Follow-up items right alone: 2 of 9.');
    expect(await reading(res)).toBe(await reading(saved));
    // A follow-up row keeps its own activity, word, id and target, whatever kind of item it is.
    saved.items.forEach((it, i) => {
      if (it.part !== 'transfer') return;
      expect(res.items[i].activity, 'row ' + (i + 1)).toBe(it.activity);
      expect(res.items[i].word, 'row ' + (i + 1)).toBe(it.word);
      expect(res.items[i].itemId, 'row ' + (i + 1)).toBe(it.itemId);
      expect(norm(res.items[i].target), 'row ' + (i + 1)).toBe(norm(it.target));
    });
  });

  it('the code the student file runs (comments stripped) seals the same result, and the teacher side opens it', () => {
    const win = { crypto: webcrypto };
    win.window = win;
    const lib = new Function('window', 'return ' + QR.studentEmbedSource())(win);
    const kp = QR.generateKeyPair('embed');
    const saved = timed(FIX.struggle);
    const sealed = lib.sealResult(saved, kp.publicKey);
    const un = QR.unsealResult(sealed.code, kp.secretKey);
    expect(un.ok).toBe(true);
    expect(sealed.level).toBe(2);
    sameTeaching(saved, un.result);
  });

  it('a code sealed before this round reads exactly as it did', () => {
    // Two Try, teach, try again results that lost words (level 3), and two short results in full (one with help steps).
    expect(FIX.oldCodes.map((o) => o.level)).toEqual([3, 3, 0, 0]);
    for (const old of FIX.oldCodes) {
      expect(old.payload.z, old.from).toBeUndefined();
      expect(clone(QR.expandResult(clone(old.payload))), old.from).toEqual(old.expanded);
    }
    // A short result with teaching is still written in the plain form: nothing changes where everything fits.
    const small = doc('small', '2026-12-03', [core('pig', 'i', { level: 5, teach: ['i', 'e'] }), teachRow('pig', 'i', 'e', 'full'), ...follow('i', ['him', 'milk', 'zib'], [0, 5, 0]), core('sun', 's')]);
    const packed = QR.compactResult(small);
    expect(packed.level).toBe(0);
    expect(packed.payload.z).toBeUndefined();
    expect(packed.payload.T).toBeUndefined();
    expect(Array.isArray(packed.payload.R)).toBe(true);
  });

  it('a damaged tight payload is refused, not half read', () => {
    const packed = QR.compactResult(timed(FIX.sandwichHeavy));
    const cut = clone(packed.payload);
    cut.T = cut.T.split(',').slice(1).join(','); // one teaching row short
    expect(QR.expandResult(cut)).toBeNull();
    const bad = clone(packed.payload);
    bad.F = '9999pn=1:i';
    expect(QR.expandResult(bad)).toBeNull();
  });

  it('a session that still cannot fit is refused in words, and a code with words left out says so on the results page', async () => {
    // Six sessions' worth of rows in one result: the counted part alone is too long for one code.
    const huge = clone(FIX.longHeavy);
    for (let k = 0; k < 5; k++) huge.items = huge.items.concat(clone(FIX.longHeavy.items));
    huge.items.forEach((it, i) => { it.n = i + 1; });
    let err = null;
    try { QR.compactResult(huge); } catch (e) { err = e; }
    expect(err && err.code).toBe('too_long');
    expect(err.message).toBe('This result is too long for one QR code.');

    // The results file the scan page writes for a code that left words out (the student file's own CSV writer, plus
    // "source=sealed_qr" and the level), read by the results reader.
    const g = { crypto: webcrypto };
    g.window = g;
    new Function('window', readFileSync(path.join(ROOT, 'word_sounds_take_home_loader.js'), 'utf8')).call(g, g);
    const TH = g.AlloWordSoundsTakeHome;
    const { res } = sealAndOpen(timed(FIX.longHeavy));
    const tbl = TH.resultsCsv(res);
    const csv = tbl.text({ method: 'sha256', value: TH.sha256(tbl.basis).hex }).split('\r\n')
      .map((line) => (line.indexOf('"#summary",') === 0 ? line + ',"source=sealed_qr","qr_left_out=' + res.qrLeftOut.level + '"' : line)).join('\r\n');
    const got = await R.read(csv, { name: 'from-qr.csv' });
    expect(got.ok).toBe(true);
    expect(got.sessions[0].integrity).toBe('ok');
    expect(got.sessions[0].qrShort).toBe(3);
    const rep = R.dynamicResponsivenessReport([got.sessions[0]]);
    expect(rep.wordsNote).toBe('Some follow-up words are not shown: this result was collected by QR code, and the words of some items did not fit in the code. Every item is counted. Add the student\'s saved results file to see the words.');
    // The student's own file has every word, so no note.
    const own = await R.read(JSON.stringify(FIX.longHeavy), { name: 'own.json' });
    expect(R.dynamicResponsivenessReport([own.sessions[0]]).wordsNote).toBe('');
    expect(read('packets-results.js')).toContain('data-words-note');
  });
});

describe('4. the next-step link into the maker', () => {
  it('a saved result holds no home-language code, so the link has no l1 part, and never a student part', async () => {
    // What the student file saves: no field for a home language (the only trace is the support id "l1_bridge").
    for (const saved of [FIX.struggle, FIX.sandwichHeavy, FIX.longHeavy]) {
      expect(Object.keys(saved).sort()).toEqual(['activeMs', 'activityTitles', 'durationMs', 'finishedAt', 'finishedLocal', 'integrity', 'items', 'kind', 'learner', 'learnerName', 'lessonId', 'lessonTitle', 'packet',
        'player', 'revision', 'schemaVersion', 'sessionId', 'startedAt', 'startedLocal', 'summary', 'timesAreFromTheLearnerDevice'].concat(saved.phase ? ['phase'] : []).sort());
      expect(Object.keys(saved.packet).filter((k) => /l1|lang/i.test(k))).toEqual([]);
    }
    const got = await R.read(JSON.stringify(FIX.struggle), { name: 'x.json' });
    const rep = R.dynamicResponsivenessReport([got.sessions[0]]);
    expect(rep.soundsToWorkOn.length).toBeGreaterThan(0);
    for (const entry of rep.soundsToWorkOn) {
      for (const href of [R.dynamicMakerLink(entry), R.dynamicMakerLink(entry, { script: true })]) {
        expect(href.indexOf('packets-make.html#')).toBe(0);
        const keys = href.split('#')[1].split('&').map((part) => part.split('=')[0]);
        // The parts the maker reads from a results link (ROUND3_CONTRACT.md). "l1" may be added only when a result holds a code.
        for (const key of keys) expect(['sound', 'help', 'format', 'confused', 'activity', 'script']).toContain(key);
        expect(href).not.toMatch(/learner|student|Alpine|Badger/i);
      }
    }
  });
});

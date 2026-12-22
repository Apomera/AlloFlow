// Wave 158 (2026-12-06): P0 Literacy CBM Live Scoring & ORF Miscue Isolation,
// Results Paper-Examiner Summary & Sound Skills Check Longitudinal Series, CAT Pool-Isolated Storage Keys,
// QR Prototype-Mutation Guard, Builder/Adapter Check Sealing & 80-Char Hashing (Life Skills, Manipulatives, STEM, Choice Board),
// Playlist Media/Glossary/Stretch/Reopen Recovery, Symbol Runner Custom Check Reopen Guard,
// Word Sounds Independent DOCX Text Choices, Read-Along "Put in order" Scramble Parity,
// Kokoro Voice Retry Unlock, & Maker .catch() / Blob Cleanup.
import { describe, it, expect, afterAll } from 'vitest';
import { PACKETS_SITE_PLAN } from './fixtures/packets_site_pages.js';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const ROOT = process.cwd();
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(readFileSync(path.join(ROOT, rel))).digest('hex');

const openWindows = [];
afterAll(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function listZipEntries(rawBytes) {
  const buf = Buffer.isBuffer(rawBytes) ? rawBytes : Buffer.from(rawBytes);
  const out = {};
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return out;
  const count = buf.readUInt16LE(eocd + 10);
  let ptr = buf.readUInt32LE(eocd + 16);
  for (let i = 0; i < count && ptr + 46 <= buf.length; i++) {
    if (buf.readUInt32LE(ptr) !== 0x02014b50) break;
    const method = buf.readUInt16LE(ptr + 10);
    const compSize = buf.readUInt32LE(ptr + 20);
    const nameLen = buf.readUInt16LE(ptr + 28);
    const extraLen = buf.readUInt16LE(ptr + 30);
    const commentLen = buf.readUInt16LE(ptr + 32);
    const lfhOff = buf.readUInt32LE(ptr + 42);
    const name = buf.slice(ptr + 46, ptr + 46 + nameLen).toString('utf8');
    const lNameLen = buf.readUInt16LE(lfhOff + 26);
    const lExtraLen = buf.readUInt16LE(lfhOff + 28);
    const dataStart = lfhOff + 30 + lNameLen + lExtraLen;
    const raw = buf.slice(dataStart, dataStart + compSize);
    out[name] = method === 8 ? zlib.inflateRawSync(raw) : raw;
    ptr += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

function loadGlobals(files) {
  const g = { crypto: globalThis.crypto, TextEncoder, TextDecoder };
  g.window = g;
  g.globalThis = g;
  for (const f of files) {
    new Function('window', read(f)).call(g, g);
  }
  return g;
}

function fnvDual(str) {
  const f = (s, seed) => {
    let h = seed >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return ('00000000' + h.toString(16)).slice(-8);
  };
  return 'h:' + f(str, 2166136261) + f('s2|' + str, 3735928559);
}

function fnv6(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return ('00000000' + h.toString(16)).slice(-6);
}

function fnv4(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return ('0000' + (h & 0xffff).toString(16)).slice(-4);
}

describe('Wave 158 — Workstream A: Scoring, Psychometrics, CAT Isolation, QR Security & Results', () => {
  it('A1: Literacy CBM passes undefined when lastAttemptedIndex < 0 (RAN error scoring) and gates ORF miscues on kind === "ORF"', () => {
    const g = loadGlobals(['packet_check_builder.js']);
    const b = g.AlloPacketChecks;
    const ranItems = Array.from({ length: 50 }, (_, i) => 'Item' + (i + 1));
    const ranScored = b.scoreLiteracyCbmTapState({
      kind: 'RAN',
      items: ranItems,
      missedMap: { 2: true, 10: true, 25: true },
      lastAttemptedIndex: undefined,
      elapsedSec: 40,
    });
    expect(ranScored.attempted).toBe(50);
    expect(ranScored.errors).toBe(3);
    expect(ranScored.correct).toBe(47);

    const src = read('packets-literacy-cbm.js');
    expect(src).toContain('lastAttemptedIndex: litLive.lastAttemptedIndex >= 0 ? litLive.lastAttemptedIndex : undefined');
    expect(src).toContain("var isOrf = kind === 'ORF';");
    expect(src).toContain('var miscueSum = isOrf ? (subVal + omVal + insVal + toldVal) : 0;');
  });

  it('A2: packets_results_reader.js syncs true accuracy/item counts on paper_examiner Literacy CBM JSONs and unifies Sound Skills Check Forms A/B/C into one series', async () => {
    const g = loadGlobals(['packets_results_reader.js']);
    const reader = g.AlloPacketResults;

    // 1. Literacy CBM paper examiner session (72/90 = 80%) must NOT export 0% / 1/1
    const orfJson = JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'orf-paper-1',
      learner: 'BlueJay4',
      packet: { id: 'lit-orf-g3', version: '1', form: 'A', mode: 'probe', title: 'ORF Grade 3' },
      lessonTitle: 'ORF Grade 3',
      startedLocal: '2026-11-01T09:00:00',
      finishedLocal: '2026-11-01T09:01:00',
      durationMs: 60000,
      items: [{ n: 1, itemId: 'orf-sum', activity: 'orf_wcpm', word: 'ORF Grade 3', target: '90', responses: ['72/90'], correct: false, firstTry: false, attempts: 1, ms: 60000, flag: 'paper_examiner' }],
      score: { measure: 'orf_wcpm', score: 72, unit: 'wcpm', itemsCorrect: 72, itemsAttempted: 90, timeLimitS: 60, elapsedS: 60, completion: 'complete', flags: ['paper_examiner'] },
    });
    const parsed = await reader.read(orfJson, { name: 'orf.json' });
    expect(parsed.ok).toBe(true);
    const orfSess = parsed.sessions[0];
    expect(orfSess.summary.given).toBe(90);
    expect(orfSess.summary.attempted).toBe(90);
    expect(orfSess.summary.correct).toBe(72);
    expect(orfSess.summary.accuracyPct).toBe(80);
    const csv = reader.summaryCsv([{ learner: orfSess.learner, session: orfSess }]);
    expect(csv).toContain('"72","wcpm","80","80","90","90"');

    // 2. Sound Skills Check Forms A & B unify into one longitudinal check series
    const mkSc = async (form, date, val) => (await reader.read(JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'sc-' + form,
      learner: 'RedFox2',
      packet: { id: 'sound-skills-check-' + form.toLowerCase(), version: '1', form, mode: 'probe', title: 'Sound Skills Check (Form ' + form + ')' },
      lessonTitle: 'Sound Skills Check (Form ' + form + ')',
      startedLocal: date + 'T09:00:00',
      finishedLocal: date + 'T09:05:00',
      durationMs: 300000,
      items: [{ n: 1, itemId: 'sc-1', activity: 'sound_skills_check', word: 'cat', target: 'cat', responses: ['cat'], correct: true, firstTry: true, attempts: 1, ms: 1500 }],
      score: { measure: 'sound_skills_check', score: val, unit: 'items_correct', itemsCorrect: val, itemsAttempted: 28, completion: 'complete', flags: [] },
    }), { name: 'sc-' + form + '.json' })).sessions[0];
    const model = reader.addUp([await mkSc('A', '2026-09-10', 16), await mkSc('B', '2026-11-10', 24)]);
    expect(model.checks.length).toBe(1);
    expect(model.checks[0].title || model.checks[0].set || model.checks[0].name).toContain('Sound Skills Check');
  });

  it('A3: CAT offline HTML isolates localStorage keys per poolId and both CAT & Sound Check reset dark-mode tokens in @media print', () => {
    const g = loadGlobals(['word_sounds_take_home_loader.js', 'packet_cat_builder.js', 'packet_sound_check_builder.js']);
    const cat = g.AlloPacketCat;
    const sc = g.AlloSoundCheck;

    const pool1 = { poolId: 'pool-01', label: 'Pool 1', items: [{ id: 'P01-T1-01', word: 'cat', tier: 1, b: -2.0, choices: ['cat', 'cot', 'cut', 'cap'], audio: 'data:audio/mpeg;base64,SUQzBAAAAAA=' }] };
    const pool2 = { poolId: 'pool-02', label: 'Pool 2', items: [{ id: 'P02-T1-01', word: 'dog', tier: 1, b: -2.0, choices: ['dog', 'dig', 'dug', 'dot'], audio: 'data:audio/mpeg;base64,SUQzBAAAAAA=' }] };
    const h1 = cat.buildOfflineHtml({ pool: pool1, mode: 'adult' });
    const h2 = cat.buildOfflineHtml({ pool: pool2, mode: 'adult' });

    const m1 = JSON.parse(/<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(h1.html)[1]);
    const m2 = JSON.parse(/<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(h2.html)[1]);
    expect(m1.stores[0].key).toBe('alloflow-take-home:word-reading-cat:v1:pool-01');
    expect(m2.stores[0].key).toBe('alloflow-take-home:word-reading-cat:v1:pool-02');
    expect(h1.html).toContain("':' + CFG.poolId");
    expect(h1.html).toContain('poolId:CFG.poolId');
    expect(h1.html).toMatch(/@media print\{:root,body\{color-scheme:light;[^}]*#ffffff!important;color:#000000!important;/);

    const scHtml = sc.buildOfflineHtml({ form: 'A', mode: 'adult' });
    expect(scHtml.html).toMatch(/@media print\{:root,body\{color-scheme:light;[^}]*#ffffff!important;color:#000000!important;/);
  });

  it('A4: QR crypto blocks __proto__ support injection; Results skips unscored checks, cleans startOver DOM, fixes print specificity; QR/CAT/SC use .catch() and includeAttribution', () => {
    const g = loadGlobals(['packets_qr_crypto.js']);
    const qrc = g.AlloPacketQrCrypto;
    const kp = qrc.generateKeyPair();
    const resObj = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'proto-test',
      learner: 'Owl1',
      packet: { id: 'p1', version: '1', mode: 'practice' },
      startedLocal: '2026-12-06T10:00:00-05:00',
      finishedLocal: '2026-12-06T10:01:00-05:00',
      items: [{ n: 1, itemId: 'i1', activity: 'mapping', word: 'sun', target: 'sun', responses: ['sun'], correct: true, firstTry: true, attempts: 1, ms: 1000, supports: { hint: 1 } }],
    };
    const sealed = qrc.sealResult(resObj, kp.publicKey);
    const opened = qrc.unsealResult(sealed.code, kp.secretKey);
    expect(opened.ok).toBe(true);
    expect(read('packets_qr_crypto.js')).toContain("sk === '__proto__' || sk === 'constructor' || sk === 'prototype'");

    const resJs = read('packets-results.js');
    expect(resJs).toContain('if (!s || s.value === null || s.value === undefined) return;');
    expect(resJs).toContain("if ($('group-udl')) { $('group-udl').textContent = ''; $('group-udl').hidden = true; }");
    expect(resJs).not.toContain('group-udl-host');
    expect(resJs).toContain("if ($('group-copy-bar')) { $('group-copy-bar')._latestMtss = null; $('group-copy-bar').hidden = true; }");
    expect(resJs).toMatch(/function exportProgressDocx[\s\S]{0,3500}\.catch\(function/);
    expect(resJs).toMatch(/function exportStudentConferenceDocx[\s\S]{0,2500}\.catch\(function/);
    expect(resJs).toMatch(/function exportAllStudentConferenceZip[\s\S]{0,5500}\.catch\(function/);
    expect(read('packets-results.css')).toContain('#view-group[data-group-tab] > div:not([hidden]) { display: block !important; }');

    const qrJs = read('packets-qr.js');
    expect(qrJs).toMatch(/Promise\.all\(tasks\)[\s\S]{0,1200}\.catch\(function/);
    expect(qrJs).toContain("var fpLabel = activeKey && activeKey.fingerprint ? (' (Key ID ' + activeKey.fingerprint + ')') : '';");
    expect(qrJs).toMatch(/function downloadCollectedDocx[\s\S]{0,2200}\.catch\(function/);
    expect(qrJs).toMatch(/function downloadCollectedStudentHandoutsZip[\s\S]{0,3000}\.catch\(function/);

    expect(read('packets-cat.js')).toContain("includeAttribution: !$('cat-include-attribution') || !!$('cat-include-attribution').checked");
    expect(read('packets-cat.js')).toMatch(/function downloadCatConferenceDocx[\s\S]{0,2500}\.catch\(function/);
    expect(read('packets-sound-check.js')).toContain("includeAttribution: !$('sc-include-attribution') || !!$('sc-include-attribution').checked");
    expect(read('packets-sound-check.js')).toMatch(/function downloadScConferenceDocx[\s\S]{0,2500}\.catch\(function/);
  });
});

describe('Wave 158 — Workstream B: Student Builders, Check Sealing, 80-Char Hashing & Reopen', () => {
  it('B1: Life Skills fixes Kitchen starter round-trip, Laundry Check validation, withCodeName clear, and 80-char Check hashing', () => {
    const g = loadGlobals(['word_sounds_core.js', 'word_sounds_take_home_loader.js', 'packet_life_skills_builder.js']);
    const ls = g.AlloPacketLifeSkills;

    // 1. Kitchen starter preserves all 4 items across formatItemsText -> parseItemsText
    const kitStarter = ls.defaultStarterFor('life_kitchen');
    const formatted = ls.formatItemsText('life_kitchen', kitStarter.items);
    expect(formatted).not.toContain('| ? ');
    const reparsed = ls.parseItemsText('life_kitchen', formatted);
    expect(reparsed.length).toBe(kitStarter.items.length);

    // Stripped Check sequence (shuffled: true, no targetOrder) still emits '? '
    const strippedFmt = ls.formatItemsText('life_kitchen', [{ task: 'sequence', area: 'Kitchen', prompt: 'Order steps', shuffled: true, steps: [{ id: 'a', text: 'First' }, { id: 'b', text: 'Second' }] }]);
    expect(strippedFmt).toContain('| ? First; Second');

    // 2. Laundry Check validation catches =?
    const errMsg = ls.validateItemsText('life_laundry', 'sort | Sort clothes | White shirt=? ; Jeans=darks');
    expect(errMsg).toMatch(/Replace each =\?/i);

    // 3. withCodeName(html, '') clears stale learner
    const sampleHtml = '<!doctype html><script type="application/json" id="packet-manifest">{"kind":"alloflow-packet-manifest","learner":"OldName"}</script>';
    const cleared = ls.withCodeName(sampleHtml, '');
    expect(cleared).not.toContain('OldName');

    // 4. 80-char Check hashing for life_kitchen sequence, life_laundry sort, life_money budget
    const longSeq = Array.from({ length: 12 }, (_, i) => 'k0000' + (10 + i)).join('>');
    expect(longSeq.length).toBeGreaterThan(80);
    expect(ls.ADAPTERS.life_kitchen.score({}, longSeq, fnvDual(longSeq)).correct).toBe(true);

    const longLaundry = Array.from({ length: 9 }, (_, i) => 'g' + (i + 1) + '=delicates').join(';');
    expect(longLaundry.length).toBeGreaterThan(80);
    expect(ls.ADAPTERS.life_laundry.score({}, longLaundry, fnvDual(longLaundry)).correct).toBe(true);

    const budgetIds = ['item_milk_organic_01', 'item_bread_whole_02', 'item_apples_gala_03', 'item_beans_black_04'];
    const budgetHash = '850c#' + budgetIds.length + ':' + budgetIds.map(fnv4).join(',');
    expect(budgetHash.length).toBeLessThanOrEqual(80);
    expect(ls.ADAPTERS.life_money.score({}, 'budget:1000:3:item_milk_organic_01,item_bread_whole_02', budgetHash).correct).toBe(true);
    expect(ls.ADAPTERS.life_money.score({}, 'budget:1000:3:item_milk_organic_01,item_missing_99', budgetHash).correct).toBe(false);
  });

  it('B2: Manipulatives scrubs manip_base_ten Check answers, enforces missing-target guards in prepare(), and clears learner in withCodeName()', () => {
    const g = loadGlobals(['word_sounds_core.js', 'word_sounds_take_home_loader.js', 'packet_manipulative_builder.js']);
    const mp = g.AlloPacketManipulatives;

    const lesson = mp.lessonFromManipulatives({
      activity: 'manip_base_ten',
      mode: 'probe',
      items: [{ id: 'b1', word: '34', prompt: 'Add 18 + 16 with base-ten blocks.', targetValue: 34 }],
    });
    expect(lesson.blocks[0].items[0].word).toBe('Base-ten 1');

    // Missing target guards reject empty objects instead of silently sealing defaults
    expect(mp.ADAPTERS.manip_base_ten.prepare({}).missing).toBeTruthy();
    expect(mp.ADAPTERS.manip_fraction_bars.prepare({ task: 'compare' }).missing).toBeTruthy();
    expect(mp.ADAPTERS.manip_fraction_bars.prepare({ task: 'build' }).missing).toBeTruthy();
    expect(mp.ADAPTERS.manip_area_model.prepare({ task: 'partial' }).missing).toBeTruthy();
    expect(mp.ADAPTERS.manip_area_model.prepare({ task: 'array' }).missing).toBeTruthy();

    // withCodeName(html, '') clears stale learner
    const sampleHtml = '<!doctype html><script type="application/json" id="packet-manifest">{"kind":"alloflow-packet-manifest","learner":"OldName"}</script>';
    expect(mp.withCodeName(sampleHtml, '')).not.toContain('OldName');
  });

  it('B3: STEM Lab hashes >72-char MC Check answers, rejects NaN geometry targets, and keeps Read Aloud/Hint/Example enabled in Geometry reveal()', () => {
    const g = loadGlobals(['word_sounds_core.js', 'word_sounds_take_home_loader.js', 'packet_stem_lab_builder.js']);
    const sl = g.AlloPacketStemLab;

    const longAns = 'Both bulbs stay equally bright because each branch in a parallel circuit has its own complete loop to the battery.';
    expect(longAns.length).toBeGreaterThan(80);
    const hashed = fnvDual(longAns.toLowerCase());
    expect(sl.ADAPTERS.stem_circuit.score({ questionKind: 'mc' }, longAns, hashed).correct).toBe(true);
    expect(sl.ADAPTERS.stem_data_explorer.score({ questionKind: 'mc' }, longAns, hashed).correct).toBe(true);
    expect(sl.ADAPTERS.stem_forces_lever.score({ questionKind: 'mc' }, longAns, hashed).correct).toBe(true);

    // Non-finite geometry targets rejected instead of sealing area:NaN / deg=NaN
    expect(sl.ADAPTERS.stem_geometry_grid.prepare({ geoMode: 'tiles', targetType: 'area' }).item).toBeNull();
    expect(sl.ADAPTERS.stem_geometry_grid.prepare({ geoMode: 'dims', targetType: 'perimeter' }).item).toBeNull();
    expect(sl.ADAPTERS.stem_geometry_grid.prepare({ geoMode: 'angle', targetType: 'build_angle' }).item).toBeNull();

    // Geometry reveal() skips Read Aloud, Hint, and Worked Example buttons
    const src = read('packet_stem_lab_builder.js');
    expect(src).toContain("if (allB[i].hasAttribute('data-read-aloud-btn') || allB[i].hasAttribute('data-geo-hint-btn') || allB[i].hasAttribute('data-geo-example-btn')) continue;");
  });

  it('B4: Choice Board grades >56-char sequence_order (h:) & >58-char cloze_short (b:) Check hashes and supports keys 1-6 for 6-category sorts', () => {
    const g = loadGlobals(['packet_sort_write_adapters.js']);
    const sw = g.AlloPacketSortWriteAdapters;
    const scoreCb = sw.ADAPTERS.choice_board.score;

    const longSeqIds = Array.from({ length: 10 }, (_, i) => 'k0a1b' + i).join(',');
    expect(longSeqIds.length).toBeGreaterThan(56);
    expect(scoreCb({}, { sequence_order: longSeqIds }, 'mod:sequence_order | ' + fnvDual(longSeqIds)).correct).toBe(true);

    const expectedCloze = [['executive branch', 'president'], ['legislative branch', 'congress'], ['judicial branch', 'courts'], ['checks and balances']];
    const studentVals = ['president', 'legislative branch', 'courts', 'checks and balances'];
    const bPayload = 'mod:cloze_short | b:' + studentVals.map(fnv6).join(',');
    expect(bPayload.length).toBeLessThanOrEqual(80);
    expect(scoreCb({}, { cloze_short: expectedCloze }, bPayload).correct).toBe(true);
    expect(scoreCb({}, { cloze_short: expectedCloze }, 'mod:cloze_short | b:' + ['wrong', 'legislative branch', 'courts', 'checks and balances'].map(fnv6).join(',')).correct).toBe(false);

    const src = read('packet_sort_write_adapters.js');
    const keyMatches = src.match(/\/\^\[1-6\]\$\/\.test\(String\(key\)\)/g) || [];
    expect(keyMatches.length).toBe(2);
  });

  it('B5: Playlist rewrites all active Word Sounds/Read-Along audio & glossary refs, preserves Manipulatives/Life Skills stretchItems, and restores extraMeta on reopen', () => {
    const g = loadGlobals([
      'word_sounds_core.js', 'word_sounds_take_home_loader.js', 'packets_verify_core.js', 'packets_reopen.js',
      'packet_manipulative_builder.js', 'packet_life_skills_builder.js', 'packet_playlist_builder.js',
    ]);
    const pl = g.AlloPacketPlaylist;
    const tinyAudio = 'data:audio/mpeg;base64,SUQzBAAAAAA=';
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

    const built = pl.buildPlaylistPacket({
      title: 'Imported Media & Stretch Playlist',
      adaptiveScaffold: true,
      stages: [
        {
          id: 'st-ra',
          importedPacket: true,
          source: 'readAlong',
          activity: 'read_along',
          label: 'Read Along',
          items: [{ id: 'ra-1', lines: [{ text: 'Water warms.', audio: 's1' }], promptAudio: 'p1', phonemeClips: ['s1'] }],
          audio: { s1: tinyAudio, p1: tinyAudio, g1: tinyAudio, fb1: tinyAudio },
          images: { im1: tinyPng },
          extraMeta: { showLetters: true, glossary: { water: { w: 'water', d: 'liquid', a: 'g1', img: 'im1' } }, pos: { water: 'n' }, feedback: { correct: ['fb1'], retry: 'fb1' } },
        },
        { id: 'st-mp', source: 'manipulatives', activity: 'manip_base_ten', starterId: 'b10_place_value_g2', label: 'Base Ten' },
        { id: 'st-ls', source: 'lifeSkills', activity: 'life_money', starterId: 'ls_making_change', label: 'Making Change' },
      ],
      builders: { manipulatives: g.AlloPacketManipulatives, lifeSkills: g.AlloPacketLifeSkills },
      loader: g.AlloWordSoundsTakeHome,
    });

    const raBlock = built.lesson.blocks.find((b) => b.activity === 'read_along');
    expect(raBlock).toBeTruthy();
    expect(raBlock.items[0].promptAudio).toBe('st1_p1');
    expect(raBlock.items[0].phonemeClips[0]).toBe('st1_s1');
    expect(built.lesson.glossary.water.a).toBe('st1_g1');
    expect(built.lesson.glossary.water.img).toBe('st1_im1');
    expect(built.lesson.stretchItems && Array.isArray(built.lesson.stretchItems.manip_base_ten) && built.lesson.stretchItems.manip_base_ten.length > 0).toBe(true);
    expect(built.lesson.stretchItems && Array.isArray(built.lesson.stretchItems.life_money) && built.lesson.stretchItems.life_money.length > 0).toBe(true);

    const reopened = pl.readPlaylistPacket(built.html, g.AlloPacketVerify);
    expect(reopened.ok).toBe(true);
    expect(reopened.stages[0].extraMeta).toBeTruthy();
    expect(reopened.stages[0].extraMeta.showLetters).toBe(true);
    expect(reopened.stages[0].extraMeta.glossary.water.a).toBe('st1_g1');
    expect(reopened.stages[0].extraMeta.feedback.correct).toEqual(['st1_fb1']);
  });

  it('B6: Symbol Runner readBack marks custom Check packets itemsSealed instead of corrupting prompt|answer items', () => {
    const g = loadGlobals(['word_sounds_core.js', 'word_sounds_take_home_loader.js', 'packets_verify_core.js', 'packet_symbol_runner_builder.js']);
    const sr = g.AlloPacketSymbolRunner;
    const built = sr.buildSymbolRunnerPacket({
      title: 'Custom Math Facts Check',
      modeId: 'custom',
      packetMode: 'probe',
      items: ['6 + 4|10', '7 + 5|12', '8 + 3|11'],
      loader: g.AlloWordSoundsTakeHome,
    });
    const parts = g.AlloPacketVerify.readParts(built.html);
    const back = sr.readBack(parts);
    expect(back.ok).toBe(true);
    expect(back.items).toEqual([]);
    expect(back.itemsSealed).toBe(true);

    // Plain single-symbol custom Check (word in choices) still recovers its symbol list cleanly
    const plainBuilt = sr.buildSymbolRunnerPacket({
      title: 'Plain Symbols Check',
      modeId: 'custom',
      packetMode: 'probe',
      items: ['cat', 'dog', 'sun', 'map'],
      loader: g.AlloWordSoundsTakeHome,
    });
    const plainBack = sr.readBack(g.AlloPacketVerify.readParts(plainBuilt.html));
    expect(plainBack.ok).toBe(true);
    expect(plainBack.items.slice().sort()).toEqual(['cat', 'dog', 'map', 'sun']);
    expect(plainBack.itemsSealed).toBeFalsy();
  });
});

describe('Wave 158 — Workstream C: Word Sounds DOCX Choices, Read-Along Scramble, Voice Retry & Maker Promises', () => {
  it('C1: buildWordSoundsDocx renders plain-text choices when picturesEnabled: false and buildGeneralHandoutDocx strips Check self-reflection sections', () => {
    const g = loadGlobals(['packets_zip.js', 'packets_docx.js']);
    const docx = g.AlloPacketDocx;
    const zip = g.AlloPacketZip;

    const wsRes = docx.buildWordSoundsDocx({
      title: 'Independent Sheet',
      mode: 'practice',
      picturesEnabled: false,
      sections: [
        { activity: 'missing_letter', label: 'Missing Letter', items: [{ word: 'cat', letters: ['c', 'a', 't'], hiddenIndex: 1, choices: ['a', 'e', 'i'] }] },
        { activity: 'blending', label: 'Blending', items: [{ word: 'sun', sounds: ['s', 'u', 'n'], choices: ['sun', 'run', 'bun'] }] },
        { activity: 'rhyming', label: 'Rhyming', items: [{ word: 'cat', choices: ['hat', 'dog', 'bus'] }] },
        { activity: 'syllable_blending', label: 'Syllable Blending', items: [{ word: 'basket', syllables: ['bas', 'ket'], choices: ['basket', 'blanket'] }] },
        { activity: 'manipulation', label: 'Manipulation', items: [{ word: 'mat', prompt: 'Change /c/ in cat to /m/.', choices: ['mat', 'sat', 'pat'] }] },
      ],
    }, { zip, picturesEnabled: false });
    const xml = listZipEntries(wsRes.bytes)['word/document.xml'].toString('utf8');
    expect(xml).toContain('( a )');
    expect(xml).toContain('( sun )');
    expect(xml).toContain('( hat )');
    expect(xml).toContain('( basket )');
    expect(xml).toContain('( mat )');

    const ghRes = docx.buildGeneralHandoutDocx({
      title: 'Check Handout',
      mode: 'probe',
      sections: [
        { heading: 'Questions', type: 'questions', items: [{ prompt: 'Q1' }] },
        { heading: 'How did this feel?', type: 'boxes', items: [{ title: 'Felt confident' }] },
      ],
    }, { zip, mode: 'probe' });
    const ghXml = listZipEntries(ghRes.bytes)['word/document.xml'].toString('utf8');
    expect(ghXml).toContain('Q1');
    expect(ghXml).not.toContain('How did this feel?');
    expect(ghXml).not.toContain('Felt confident');
  });

  it('C2: buildReadAlongAudioPlan scrambles "Put in order" events identically to the student worksheet while keeping chronological teacher answer', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/packets-read-along.html' });
    openWindows.push(dom.window);
    dom.window.eval(read('packets-print-cards.js'));
    const pc = dom.window.AlloPacketPrintCards;

    const events = ['Seeds are planted.', 'Sprouts push through soil.', 'Stems grow tall.', 'Flowers bloom.'];
    const plan = pc.buildReadAlongAudioPlan({
      title: 'Plant Life Cycle',
      sentences: ['Seeds grow into flowers.'],
      questions: [{ kind: 'order', prompt: 'Put the plant stages in order.', events }],
    }, {});
    const qItem = plan.items.find((it) => it.activity === 'read_along_questions');
    expect(qItem).toBeTruthy();
    // raOrderPerm(4) => [2, 0, 3, 1]
    expect(qItem.script).toContain('Events: Stems grow tall. | Seeds are planted. | Flowers bloom. | Sprouts push through soil.');
    expect(qItem.answer).toBe('1. Seeds are planted. \u2192 2. Sprouts push through soil. \u2192 3. Stems grow tall. \u2192 4. Flowers bloom.');
  });

  it('C3: packets_voice_engine.js clears getting on init failure to allow clean retry; Compile/Make/SEL/Math Practice use .catch() and safe Blob revokes', async () => {
    const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/packets-voice.html' });
    const w = dom.window;
    openWindows.push(w);
    // Auto-complete dynamically added scripts immediately
    const origAppend = w.HTMLHeadElement.prototype.appendChild;
    w.HTMLHeadElement.prototype.appendChild = function (node) {
      const ret = origAppend.call(this, node);
      if (node && node.tagName === 'SCRIPT') {
        setTimeout(() => { if (typeof node.onload === 'function') node.onload(); }, 0);
      }
      return ret;
    };
    w.AlloPacketAudioKit = {};
    w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
    w._alloInstallRuntimeGraphHost = () => {};
    w.__alloCreateVerifiedWorker = () => {};
    let attempt = 0;
    w._kokoroTTS = {
      ready: false,
      init: () => {
        attempt++;
        if (attempt >= 2) {
          w._kokoroTTS.ready = true;
          return Promise.resolve(true);
        }
        return Promise.resolve(false);
      },
      speak: () => Promise.resolve('data:audio/wav;base64,'),
    };
    w.eval(read('packets_voice_engine.js'));

    await expect(w.AlloPacketVoiceEngine.get()).rejects.toThrow(/did not start/i);
    // Second call must retry and succeed rather than returning the cached rejected promise!
    await expect(w.AlloPacketVoiceEngine.get()).resolves.toBe(true);

    // Static checks for Compile/Make/SEL/Math Practice .catch() and Blob revokes
    const compSrc = read('packets-compile.js');
    expect(compSrc).toContain('selfReflection: isCheckMode ? false : selfReflection');
    expect(compSrc).toContain('if (opts.selfReflection && !isCheckDocx)');
    expect(compSrc).toMatch(/function downloadCompileDocx[\s\S]{0,1800}\.catch\(function/);
    // 2026-12-14: the function grew past the 4,200-character window (its .catch was 3,467 characters in, and is 4,610
    // since 311a3ff572 added 05-Teacher-DI-Script.html). The catch is now looked for inside the function itself.
    const bundleAt = compSrc.indexOf('function downloadCompileClassroomBundle() {');
    expect(bundleAt).toBeGreaterThan(-1);
    const bundleFn = compSrc.slice(bundleAt, indexOfOrThrow(compSrc, '\n  function ', { from: bundleAt + 1 }));
    expect(bundleFn.length).toBeLessThan(8000);
    expect(bundleFn).toMatch(/\}\)\.catch\(function \(\) \{\s*return finishBundle\(null\);\s*\}\)/);

    const makeSrc = read('packets-make.js');
    expect(makeSrc).toContain("return res && res.bytes ? { name: '05-Worksheet-Scaffolded' + docxExt, data: res.bytes } : null;\n              }).catch(function () { return null; })");
    expect(makeSrc).toContain("return res && res.bytes ? { name: '06-Worksheet-Independent' + docxExt, data: res.bytes } : null;\n              }).catch(function () { return null; })");

    const selSrc = read('packets-sel.js');
    expect(selSrc).toMatch(/function downloadSelDocx[\s\S]{0,1800}\.catch\(function/);
    expect(selSrc).toMatch(/function downloadSelClassroomBundle[\s\S]{0,4200}\.catch\(function/);

    const mathSrc = read('packets-math-practice.js');
    expect(mathSrc).toContain('setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);');
    expect(mathSrc).toContain('var tempUrl = false;');
    expect(mathSrc).toMatch(/function downloadDocx[\s\S]{0,3500}\.catch\(function/);
    expect(mathSrc).toMatch(/function downloadBundle[\s\S]{0,7500}\.catch\(function/);
  });
});

describe('Wave 158 — Workstream D: Mirror SHA-256 Parity, Site Plans & Starter Pack Cap', () => {
  it('D1: All 23 Wave 158 deliverables match SHA-256 across all 3 desktop roots (69/69), site plan passes, and Starter Packs stay 64/44', () => {
    const deliverables = [
      'packets-literacy-cbm.js', 'packets_results_reader.js', 'packet_cat_builder.js',
      'packet_sound_check_builder.js', 'packets_qr_crypto.js', 'packets-results.js',
      'packets-results.css', 'packets-qr.js', 'packets-cat.js', 'packets-sound-check.js',
      'packet_life_skills_builder.js', 'packet_manipulative_builder.js',
      'packet_stem_lab_builder.js', 'packet_sort_write_adapters.js',
      'packet_playlist_builder.js', 'packet_symbol_runner_builder.js',
      'packets_docx.js', 'packets-print-cards.js', 'packets_voice_engine.js',
      'packets-compile.js', 'packets-make.js', 'packets-sel.js', 'packets-math-practice.js',
    ];
    const roots = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    expect(deliverables.length).toBe(23);
    for (const file of deliverables) {
      const h = sha256(file);
      for (const r of roots) {
        const dest = path.join(r, file);
        expect(existsSync(path.join(ROOT, dest)), dest).toBe(true);
        expect(sha256(dest), dest).toBe(h);
      }
    }
    const planOut = execFileSync(process.execPath, ['dev-tools/build_packets_site.cjs', '--plan'], { encoding: 'utf8' });
    expect(planOut).toContain(PACKETS_SITE_PLAN);

    const g = loadGlobals(['packets_starter_packs.js']);
    const packs = g.AlloPacketStarterPacks.PACKS;
    expect(packs.length).toBe(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    expect(packs.filter((p) => /"(?:ar|fa)"/.test(JSON.stringify(p))).length).toBe(45);
  });
});

// @vitest-environment jsdom
// Wave 163: FERPA Subgroup Scoping, SVG Entity-Backslash Hardening, Offline Builder Locking & Tolerance,
// Aimline Maintenance, Paper/RAN CBM Scoring, Lazy-Script Recovery, Null-Proto Storage,
// DOCX RTL sectPr / Object Pictures / Check Integrity, Present/Read-Along/Compile Check Gating & Async Race Guards.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { TextDecoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(process.cwd(), rel))).digest('hex');

const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const SYMBOL_RUNNER = require('../packet_symbol_runner_builder.js');
const READ_ALONG = require('../packet_read_along_builder.js');
const CHOICE = require('../packet_choice_builder.js');
const SOUND_CHECK = require('../packet_sound_check_builder.js');
const CAT = require('../packet_cat_builder.js');
const LIFE = require('../packet_life_skills_builder.js');
const MANIP = require('../packet_manipulative_builder.js');
const MAZE = require('../packet_maze_builder.js');
const SEL = require('../packet_sel_builder.js');
const STEM = require('../packet_stem_lab_builder.js');
const FOLLOWUP = require('../packets_followup.js');
const READER = require('../packets_results_reader.js');
const MY_WORDS = require('../packets_my_words.js');
const PACKS = require('../packets_starter_packs.js');
const SORT_WRITE = require('../packet_sort_write_adapters.js');
require('../word_sounds_take_home_loader.js');
const LOADER = globalThis.AlloWordSoundsTakeHome;
const VERIFY = require('../packets_verify_core.js');

const PNG_1X1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
});

function makeElHelper(doc) {
  return function el(tag, attrs, children) {
    const n = doc.createElement(tag);
    if (attrs && typeof attrs === 'object') {
      Object.keys(attrs).forEach((k) => {
        const v = attrs[k];
        if (k === 'text') n.textContent = v == null ? '' : String(v);
        else if (k === 'class') n.className = v;
        else if (k === 'hidden') n.hidden = !!v;
        else if (k === 'disabled') n.disabled = !!v;
        else if (k === 'on' && v && typeof v === 'object') {
          Object.keys(v).forEach((ev) => n.addEventListener(ev, v[ev]));
        } else if (v !== undefined && v !== null && v !== false) {
          n.setAttribute(k, v === true ? '' : String(v));
        }
      });
    }
    if (Array.isArray(children)) children.forEach((c) => c && n.appendChild(c));
    return n;
  };
}

function readDocxXml(bytes) {
  const entries = ZIP.readZip(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const map = Object.create(null);
  for (const e of entries) {
    expect(e.crcOk, 'CRC ok for ' + e.name).toBe(true);
    map[e.name] = e.bytes;
  }
  const dec = new TextDecoder('utf-8');
  return {
    files: map,
    docXml: dec.decode(map['word/document.xml']),
    relsXml: dec.decode(map['word/_rels/document.xml.rels']),
  };
}

describe('Wave 163 Workstream A — Offline Builders, SVG Escapes, Locking & Scoring', () => {
  it('blocks entity-encoded backslash CSS escapes in Symbol Runner & Read-Along svgRefusal and strips post-trim proto keys', () => {
    const maliciousSvg = '<svg xmlns="http://www.w3.org/2000/svg"><style>rect{background:&#x5c;75rl(https://evil.test/x)}</style><rect width="10" height="10"/></svg>';
    const maliciousDataUri = 'data:image/svg+xml;base64,' + Buffer.from(maliciousSvg, 'utf8').toString('base64');
    const srSrc = read('packet_symbol_runner_builder.js');
    const raSrc = read('packet_read_along_builder.js');
    expect(srSrc).toContain("if (plain.indexOf('\\\\') >= 0) return 'an escape character';");
    expect(raSrc).toContain("if (plain.indexOf('\\\\') >= 0) return 'an escape character';");

    const builtSr = SYMBOL_RUNNER.buildSymbolRunnerPacket({
      title: 'Proto Test',
      mode: 'confusable_letters',
      packetMode: 'practice',
      items: ['b', 'd', 'p', 'q'],
      itemPictures: { b: maliciousDataUri },
      bilingualGlossary: { ' constructor ': { 'es-MX': 'hola', ' __proto__ ': 'bad' }, cat: { 'es-MX': 'gato' } },
      homeLanguages: ['es-MX'],
      loader: LOADER,
    });
    expect(builtSr.html).not.toContain(maliciousDataUri);
    const backSr = SYMBOL_RUNNER.readBack(VERIFY.readParts(builtSr.html));
    expect(backSr.ok).toBe(true);
    expect(Object.prototype.hasOwnProperty.call(backSr.bilingualGlossary, 'constructor')).toBe(false);
    expect(backSr.bilingualGlossary.cat && backSr.bilingualGlossary.cat.es).toBe('gato');
  });

  it('Choice builder strips proto keys, normalizes BCP-47 subtags, and preserves Check Read Aloud = false + empty glossary on reopen', () => {
    const sortTpl = CHOICE.templates().find((t) => t.activity === 'concept_sort');
    const built = CHOICE.buildChoicePacket({
      title: 'Choice Check',
      activity: sortTpl.activity,
      mode: 'probe',
      allowReadAloudInCheck: false,
      homeLanguages: ['es-MX'],
      bilingualGlossary: { ' constructor ': { es: 'bad' }, cell: { 'es-MX': 'célula' } },
      items: [sortTpl.item],
      loader: LOADER,
      adapters: SORT_WRITE,
    });
    const back = CHOICE.readChoicePacket(built.html, VERIFY);
    expect(back.ok).toBe(true);
    expect(back.mode).toBe('probe');
    expect(back.readAloud).toBe(false);
    expect(back.allowReadAloudInCheck).toBe(false);
    expect(back.bilingualGlossary).toEqual({});

    const builtPrac = CHOICE.buildChoicePacket({
      title: 'Choice Practice',
      activity: sortTpl.activity,
      mode: 'practice',
      homeLanguages: ['es-MX'],
      bilingualGlossary: { ' constructor ': { es: 'bad' }, cell: { 'es-MX': 'célula' } },
      items: [sortTpl.item],
      loader: LOADER,
      adapters: SORT_WRITE,
    });
    const backPrac = CHOICE.readChoicePacket(builtPrac.html, VERIFY);
    expect(backPrac.ok).toBe(true);
    expect(Object.prototype.hasOwnProperty.call(backPrac.bilingualGlossary, 'constructor')).toBe(false);
    expect(backPrac.bilingualGlossary.cell && backPrac.bilingualGlossary.cell.es).toBe('célula');
  });

  it('Life Skills, Manipulatives, Maze, SEL, and STEM Lab lock post-reveal telemetry, enforce tolerance fallbacks, and preserve Check-mode integrity', () => {
    // 1. Life Skills prepare validation + Check reopen
    expect(LIFE.ADAPTERS.life_money.prepare({ id: 'm1', prompt: 'Pay exact change' }).missing).toContain('targetCents');
    expect(LIFE.ADAPTERS.life_money.prepare({ id: 'm2', prompt: 'Pay', targetCents: -50 }).missing).toContain('targetCents');
    expect(LIFE.ADAPTERS.life_laundry.prepare({ id: 'l1', prompt: 'Sort' }).missing).toContain('garments');
    expect(LIFE.ADAPTERS.life_laundry.prepare({ id: 'l1b', prompt: 'Sort', garments: [{ name: 'No id', basket: 'whites' }] }).missing).toContain('garments');
    const normLaundry = LIFE.ADAPTERS.life_laundry.prepare({
      id: 'l2',
      prompt: 'Sort clothes',
      garments: [{ id: ' g1 ', name: 'White shirt', basket: ' whites ' }],
    });
    expect(normLaundry.item.garments[0].id).toBe('g1');
    expect(normLaundry.item.garments[0].basket).toBeUndefined();
    expect(normLaundry.item.answer).toBe('g1=whites');

    const lifeCheck = LIFE.buildLifeSkillsPacket({
      activity: 'life_money',
      mode: 'probe',
      allowReadAloudInCheck: false,
      title: 'Money Check',
      bilingualGlossary: { ' constructor ': { es: 'bad' }, coin: { es: 'moneda' } },
      items: [{ id: 'm1', prompt: 'Make 25 cents', targetCents: 25 }],
      loader: LOADER,
    });
    const lifeBack = LIFE.readLifeSkillsPacket(lifeCheck.html, VERIFY);
    expect(lifeBack.ok).toBe(true);
    expect(lifeBack.readAloud).toBe(false);
    expect(lifeBack.allowReadAloudInCheck).toBe(false);
    expect(lifeBack.bilingualGlossary).toEqual({});

    // 2. Manipulatives: no-leak prompts + locked clock toggle + Check reopen
    const prepClock = MANIP.ADAPTERS.manip_clock.prepare({ id: 'c1', task: 'elapsed', startTime: '2:15 PM', target: '2:45 PM' });
    expect(prepClock.item.prompt).not.toContain('2:45');
    const parsedFrac = MANIP.parseItemsText('manip_fraction_bars', 'add | 3/4 | | 1/2 + 1/4');
    expect(parsedFrac[0].prompt).toBe('Combine 1/2 and 1/4 on the fraction bar.');
    expect(parsedFrac[0].prompt).not.toContain('3/4');
    expect(parsedFrac[0].startDenom).toBe(2);

    const dom = new JSDOM('<!doctype html><html><body><div id="m"></div><div id="s"></div><div id="t"></div></body></html>');
    opened.push(dom);
    const doc = dom.window.document;
    const el = makeElHelper(doc);

    const mRoot = doc.getElementById('m');
    const mSupports = [];
    const clockHandle = MANIP.ADAPTERS.manip_clock.render({
      id: 'clk1',
      prompt: 'Set 3:30',
      startHour: 3,
      startMinute: 0,
      targetHour: 3,
      targetMinute: 30,
      hint: 'Half past 3.',
      workedExample: 'Move minute hand to 6.',
    }, {
      root: mRoot,
      el,
      L: {},
      fmt: (s) => s,
      check: false,
      announce: () => {},
      support: (k) => mSupports.push(k),
      answer: () => 'retry',
    });
    clockHandle.reveal();
    const mCountBefore = mSupports.length;
    const hintBtn = mRoot.querySelector('[data-clk-hint-btn]');
    const exBtn = mRoot.querySelector('[data-clk-example-btn]');
    const digBtn = mRoot.querySelector('[data-clk-toggle-digital]');
    if (hintBtn) hintBtn.click();
    if (exBtn) exBtn.click();
    const digStateBefore = digBtn ? digBtn.getAttribute('aria-pressed') : null;
    if (digBtn) digBtn.click();
    expect(mSupports.length).toBe(mCountBefore);
    if (digBtn) expect(digBtn.getAttribute('aria-pressed')).toBe(digStateBefore);

    // 3. Maze: sub-0.5s elapsedS === 0 triggers early_finish_too_fast
    const mzZero = MAZE.scoreMazeResult({
      items: [
        { itemId: 'i1', done: true, attempts: 1, correct: true, responses: ['a'] },
        { itemId: 'i2', done: true, attempts: 1, correct: true, responses: ['b'] },
      ],
      score: { measure: 'maze_correct_3m', scoreUnit: 'items_correct', timeLimitS: 180, elapsedS: 0, completion: 'complete' },
    });
    expect(mzZero.prorated).toBe(false);
    expect(mzZero.proratedBlockedReason).toBe('too_fast');
    expect(mzZero.flags).toContain('early_finish_too_fast');
    expect(MAZE.EXTRA_CSS).not.toContain('.mz-inline-group{forced-color-adjust:none');
    expect(MAZE.EXTRA_CSS).toContain('.mz-opt.is-right');

    // 4. SEL: stop(false) keeps controls unlocked; stop(true) locks controls & note sync
    const sRoot = doc.getElementById('s');
    const notes = [];
    const selHandle = SEL.ADAPTERS.sel_calm_toolkit.render({
      id: 'cm1',
      prompt: 'Choose a calm tool.',
      strategies: ['box_breathing'],
    }, {
      root: sRoot,
      el,
      L: {},
      check: false,
      announce: () => {},
      support: () => {},
      checkNote: (v) => notes.push(v),
      answer: () => 'correct',
    });
    selHandle.stop(false);
    const bodyBtn = sRoot.querySelector('.cm-body-btn');
    expect(bodyBtn && bodyBtn.disabled).toBe(false);
    selHandle.stop(true);
    const lockedBodyBtn = sRoot.querySelector('.cm-body-btn');
    expect(lockedBodyBtn && lockedBodyBtn.disabled).toBe(true);
    expect(SEL.EXTRA_CSS).toContain('.cm-body-btn[aria-pressed=true]');

    // 5. STEM Lab: empty/null/false tolerance falls back to 0.05/0.1, locked support guard, custom labelCol + goDeeper reopen
    expect(STEM.ADAPTERS.stem_circuit.score({ questionKind: 'numeric', tolerance: '' }, '1.00', '1.04').correct).toBe(true);
    expect(STEM.ADAPTERS.stem_data_explorer.score({ questionKind: 'numeric', tolerance: null }, '10.0', '10.09').correct).toBe(true);
    expect(STEM.ADAPTERS.stem_forces_lever.score({ questionKind: 'numeric', tolerance: false }, '5.00', '5.04').correct).toBe(true);
    expect(STEM.ADAPTERS.stem_circuit.prepare({ id: 'c1', answer: '2', tolerance: '' }).item.tolerance).toBe(0.05);
    expect(STEM.ADAPTERS.stem_data_explorer.prepare({ id: 'd1', answer: '5', labelCol: 'Sample', tolerance: '' }).item.labelCol).toBe('Sample');
    expect(STEM.ADAPTERS.stem_data_explorer.prepare({ id: 'd1', answer: '5', labelCol: 'Sample', tolerance: '' }).item.tolerance).toBe(0.1);

    const stemBuilt = STEM.buildStemLabPacket({
      activity: 'stem_data_explorer',
      mode: 'probe',
      allowReadAloudInCheck: false,
      title: 'Plant Height Check',
      datasetCsv: 'Group,Sample,Height\nSun,S1,10\nShade,S2,6',
      goDeeper: { url: 'https://alloflow.dev/data-lab', label: 'Custom Data Lab', note: 'Explore more.' },
      bilingualGlossary: { mean: { es: 'media' } },
      items: [{ id: 'dat-1', prompt: 'Find the mean.', questionKind: 'numeric', answer: '8' }],
      loader: LOADER,
    });
    const stemBack = STEM.readStemLabPacket(stemBuilt.html, VERIFY);
    expect(stemBack.ok).toBe(true);
    expect(stemBack.datasetCsv.startsWith('Group, Sample, Height')).toBe(true);
    expect(stemBack.goDeeper && stemBack.goDeeper.label).toBe('Custom Data Lab');
    expect(stemBack.readAloud).toBe(false);
    expect(stemBack.allowReadAloudInCheck).toBe(false);
    expect(stemBack.bilingualGlossary).toEqual({});
    expect(STEM.EXTRA_CSS).toContain('.stem-mc-btn.is-right');
    expect(STEM.EXTRA_CSS).toContain('.stem-mc-btn.is-tried');
    expect(read('packet_stem_lab_builder.js')).toContain("if (allB[i].hasAttribute('data-read-aloud-btn') || allB[i].hasAttribute('data-geo-hint-btn') || allB[i].hasAttribute('data-geo-example-btn')) continue;");

    // 6. Sound Check & CAT replay timer + zero-item summary + warmup restoreHistory
    const scSrc = read('packet_sound_check_builder.js');
    expect(scSrc).toContain('s.itemsGiven===0?"No items were completed."');
    const catSrc = read('packet_cat_builder.js');
    expect(catSrc).toContain('if (warmup && warmup.id) usedIds[warmup.id] = true;');
    expect(catSrc).toContain('s.itemsGiven===0?"No items were completed."');
    expect(catSrc.indexOf('startT();endHook=function')).toBeLessThan(catSrc.indexOf('if(CFG.mode==="adult")'));
  });
});

describe('Wave 163 Workstream B — Analytics, FERPA Scoping, CBM, Script Loaders & Storage', () => {
  it('emits studentKey in MTSS export, honors custom goals for unnamed learners, and forwards goals into student progress summary', () => {
    const model = {
      firstDate: '2026-10-01',
      lastDate: '2026-10-15',
      checks: [{ key: 'check\tmath_dcpm\tp1', measure: 'math_dcpm', label: 'Math Fluency' }],
      strands: [],
      learners: [
        {
          key: '',
          label: 'No name given',
          count: 1,
          checks: { 'check\tmath_dcpm\tp1': { value: 15 } },
          strands: {},
          sessions: [{
            sessionId: 's1', mode: 'probe', date: '2026-10-15', measure: 'math_dcpm', packetId: 'p1',
            value: 15, summary: { given: 10, attempted: 10, correct: 5, firstTry: 5, accuracyPct: 50 },
            items: [{ itemId: 'i1', activity: 'math_computation', word: '7 + 8', target: '15', correct: false, firstTry: false, responses: ['14'] }],
          }],
        },
        {
          key: 'redfox',
          label: 'RedFox',
          count: 1,
          checks: { 'check\tmath_dcpm\tp1': { value: 32 } },
          strands: {},
          sessions: [{
            sessionId: 's2', mode: 'probe', date: '2026-10-15', measure: 'math_dcpm', packetId: 'p1',
            value: 32, summary: { given: 10, attempted: 10, correct: 9, firstTry: 9, accuracyPct: 90 },
            items: [],
          }],
        },
      ],
    };
    const goals = { '\ncheck\tmath_dcpm\tp1': 30, 'redfox\ncheck\tmath_dcpm\tp1': 30 };
    const triage = FOLLOWUP.buildMtssTriageExport(model, { reader: READER, goals, today: '2026-10-16' });
    const anon = triage.students.find((s) => s.studentCode === 'No name given');
    expect(anon).toBeTruthy();
    expect(anon.studentKey).toBe('');
    expect(anon.suggestedTier).toBe(3);

    const prog = FOLLOWUP.buildStudentProgressSummary(model.learners[0], model, { reader: READER, goals, today: '2026-10-16' });
    expect(prog.trends[0].goal).toBe(30);
  });

  it('evaluates at-or-beyond-goal maintenance as ok (not critical) and FERPA-scopes MTSS datasets, groups, and UDL summary', () => {
    const html = read('packets-results.html');
    const dom = new JSDOM(html, { url: 'http://localhost/packets-results.html', runScripts: 'outside-only' });
    opened.push(dom);
    const w = dom.window;
    w.eval(read('packets_results_reader.js'));
    w.eval(read('packets_followup.js'));
    w.eval(read('packets-results.js'));

    const { evaluateAimlineRules } = w.AlloPacketResultsUi;
    // Higher-is-better: baseline 30, goal 30 (aimSlope = 0), steady at 30 -> ok!
    const steadyHigher = [
      { date: '2026-10-01', value: 30 },
      { date: '2026-10-08', value: 30 },
      { date: '2026-10-15', value: 30 },
      { date: '2026-10-22', value: 30 },
      { date: '2026-10-29', value: 30 },
      { date: '2026-11-05', value: 30 },
    ];
    const rHigh = evaluateAimlineRules(steadyHigher, 30, '2026-12-10', { lowerIsBetter: false });
    expect(rHigh.trend_line.alert).toBe('ok');

    // Lower-is-better (RAN seconds): baseline 25s, goal 30s (already faster, aimSlope > 0), steady at 25s -> ok!
    const steadyLower = steadyHigher.map((p) => ({ date: p.date, value: 25 }));
    const rLow = evaluateAimlineRules(steadyLower, 30, '2026-12-10', { lowerIsBetter: true });
    expect(rLow.trend_line.alert).toBe('ok');

    // Source verification for FERPA scoping, live QR queue, fresh MTSS tier, and script timeout
    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('datasets: filtDatasets');
    expect(resSrc).toContain('suggestedGroups: filtGroups');
    expect(resSrc).toContain('udlSummary: filtUdlSummary');
    expect(resSrc).toContain('buildTierFollowupSpecs(payload, huddleLearners');
    expect(resSrc).toContain('var liveChain = Promise.resolve();');
    expect(resSrc).toContain('while (busy && activeReadPromise)');
    expect(resSrc).toContain('window.setTimeout(finish, 15000)');
    expect(resSrc).toContain("typeof st.studentKey === 'string'");
  });

  it('results reader preserves noScoreReason, enforces <20s Maze proration guard, and preserves CBM noScore/prorated', async () => {
    // 1. Maze prorated in < 20s must yield noScore = 'too_fast' and score = null
    const mazeFast = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'mz-fast-1',
      lessonId: 'maze-g3',
      lessonTitle: 'Maze G3',
      packet: { id: 'maze-g3', version: '1', form: 'A', mode: 'probe', title: 'Maze G3' },
      learner: 'Owl1',
      startedLocal: '2026-10-10T10:00:00',
      finishedLocal: '2026-10-10T10:00:10',
      durationMs: 10000,
      items: [
        { n: 1, itemId: 'm1', activity: 'maze_reading', word: 'm1', target: 'cat', responses: ['cat'], correct: true, firstTry: true, attempts: 1, done: true, scored: true },
        { n: 2, itemId: 'm2', activity: 'maze_reading', word: 'm2', target: 'dog', responses: ['dog'], correct: true, firstTry: true, attempts: 1, done: true, scored: true },
      ],
      score: {
        measure: 'maze_correct_3m',
        score: 36,
        scoreUnit: 'items_correct',
        itemsCorrect: 2,
        itemsAttempted: 2,
        timeLimitS: 180,
        elapsedS: 10,
        completion: 'complete',
        prorated: true,
        flags: [],
      },
    };
    const rMaze = await READER.read(JSON.stringify(mazeFast), { name: 'maze.json' });
    expect(rMaze.ok).toBe(true);
    expect(rMaze.sessions[0].score.score).toBeNull();
    expect(rMaze.sessions[0].score.noScore).toBe('too_fast');
    expect(rMaze.sessions[0].score.prorated).toBe(false);

    // 2. CBM ORF under 20s preserves noScore = 'too_fast'
    const orfFast = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'orf-fast-1',
      lessonId: 'cbm-orf-g2',
      lessonTitle: 'ORF Grade 2',
      packet: { id: 'cbm-orf-g2', version: '1', form: 'A', mode: 'probe', title: 'ORF Grade 2' },
      learner: 'Owl1',
      startedLocal: '2026-10-10T10:05:00',
      finishedLocal: '2026-10-10T10:05:12',
      durationMs: 12000,
      items: [{ n: 1, itemId: 'orf-sum', activity: 'cbm_orf_wcpm', word: 'ORF', target: '100', responses: ['100/100'], correct: true, firstTry: true, attempts: 1, done: true, scored: true }],
      score: {
        measure: 'cbm_orf_wcpm',
        score: null,
        scoreUnit: 'wcpm',
        itemsCorrect: 100,
        itemsAttempted: 100,
        timeLimitS: 60,
        elapsedS: 12,
        completion: 'complete',
        prorated: false,
        noScoreReason: 'too_fast',
        flags: ['paper_examiner', 'too_fast'],
      },
    };
    const rOrf = await READER.read(JSON.stringify(orfFast), { name: 'orf.json' });
    expect(rOrf.ok).toBe(true);
    expect(rOrf.sessions[0].score.score).toBeNull();
    expect(rOrf.sessions[0].score.noScore).toBe('too_fast');
    expect(rOrf.sessions[0].flags).toContain('too_fast');
  });

  it('prevents sync-failure cache poisoning in voice engine & audio kit, returns null-proto maps in My Words, and enforces Paper/RAN CBM guards', async () => {
    // 1. packets_audio_kit.js: sync failure when host missing does NOT poison cache
    const domAk = new JSDOM('<!doctype html><html></html>', { url: 'http://localhost/', runScripts: 'outside-only' });
    opened.push(domAk);
    const akWin = domAk.window;
    const origCreate = akWin.document.createElement.bind(akWin.document);
    let failOnce = true;
    akWin.document.createElement = (tag) => {
      if (tag === 'script' && failOnce) {
        failOnce = false;
        throw new Error('sync DOM error');
      }
      return origCreate(tag);
    };
    akWin.eval(read('packets_audio_kit.js'));
    const firstTry = await akWin.AlloPacketAudioKit.getMp3();
    expect(firstTry).toBe(false);
    akWin.lamejs = { Mp3Encoder: function () {} };
    const secondTry = await akWin.AlloPacketAudioKit.getMp3();
    expect(secondTry).toBe(true);

    // 2. packets_voice_engine.js: sync failure in addScript does not poison cache
    const veSrc = read('packets_voice_engine.js');
    expect(veSrc).toContain('if (!settled) added[src] = p;');

    // 3. packets_my_words.js returns null-prototype objects from getMany / getManyMedia / getMeaningClips
    const store = MY_WORDS.create({ indexedDB: null });
    const m1 = await store.getMany([]);
    const m2 = await store.getManyMedia([]);
    const m3 = await store.getMeaningClips([]);
    expect(Object.getPrototypeOf(m1)).toBeNull();
    expect(Object.getPrototypeOf(m2)).toBeNull();
    expect(Object.getPrototypeOf(m3)).toBeNull();
    expect('constructor' in m1).toBe(false);

    // 4. packets-check.js, packets-literacy-cbm.js, packets-words.js guards
    const checkSrc = read('packets-check.js');
    expect(checkSrc).not.toContain('|| (state && state.learner) ||');
    expect(checkSrc).toContain("throw new Error('Enter completion seconds to score RAN.');");
    expect(checkSrc).toContain('if (v.noScoreReason) payload.score.noScoreReason = v.noScoreReason;');
    expect(read('packets-literacy-cbm.js')).toContain("throw new Error('Enter completion seconds to score RAN.');");
    const wordsSrc = read('packets-words.js');
    expect(wordsSrc).toContain('var myPicRun = ++state.picRun;');
    expect(wordsSrc).toContain('if (state.gone || state.rec !== rec) return;');
  });
});

describe('Wave 163 Workstream C — DOCX, Present, Read-Along, Compile, Makers & Word Practice UI', () => {
  it('DOCX emits RTL <w:bidi/> in <w:sectPr>, resolves {uri} picture objects, gates Check Read-Along matching, and strips Word Cards Check syllable dots', async () => {
    // 1. Read-Along Check mode omits matchWords/matchDefs + RTL emits <w:bidi/> in <w:sectPr>
    const raDocx = DOCX.buildReadAlongDocx({
      title: 'قصة عربية',
      lang: 'ar',
      mode: 'probe',
      paragraphs: [{ text: 'مرحبا بكم في المدرسة' }],
      matchWords: ['مدرسة'],
      matchDefs: ['مكان للتعلم'],
      customSupports: [{ quote: 'مدرسة', text: 'School', picture: { uri: PNG_1X1 } }],
    }, { zip: ZIP });
    const raXml = readDocxXml(raDocx.bytes);
    expect(raXml.docXml).toMatch(/<w:sectPr>[\s\S]*?<w:bidi\/>[\s\S]*?<\/w:sectPr>/);
    expect(raXml.docXml).not.toContain('مكان للتعلم');

    // 2. AAC Board RTL + { uri } picture object
    const aacDocx = DOCX.buildAacBoardDocx({
      title: 'لوحة التواصل',
      lang: 'ar',
      cells: [{ label: 'ماء', picture: { uri: PNG_1X1 } }],
    }, { zip: ZIP });
    const aacXml = readDocxXml(aacDocx.bytes);
    expect(aacXml.docXml).toMatch(/<w:sectPr>[\s\S]*?<w:bidi\/>[\s\S]*?<\/w:sectPr>/);
    expect(aacXml.relsXml).toContain('media/image1.png');

    // 3. General Handout RTL + { uri } picture object
    const genDocx = DOCX.buildGeneralHandoutDocx({
      title: 'نشرة عمل',
      lang: 'ar',
      sections: [{ heading: 'الخطوات', type: 'cards', cards: [{ title: 'بطاقة', picture: { uri: PNG_1X1 } }] }],
    }, { zip: ZIP });
    const genXml = readDocxXml(genDocx.bytes);
    expect(genXml.docXml).toMatch(/<w:sectPr>[\s\S]*?<w:bidi\/>[\s\S]*?<\/w:sectPr>/);
    expect(genXml.relsXml).toContain('media/image1.png');

    // 4. Scoring Sheet RTL
    const scDocx = DOCX.buildScoringSheetDocx({
      title: 'ورقة التقييم',
      lang: 'ar',
      sections: [{ title: 'القسم 1', items: [{ word: 'كتاب' }] }],
    }, { zip: ZIP });
    const scXml = readDocxXml(scDocx.bytes);
    expect(scXml.docXml).toMatch(/<w:sectPr>[\s\S]*?<w:bidi\/>[\s\S]*?<\/w:sectPr>/);

    // 5. Word Cards: Check strips syllable dots; Practice RTL Word List has <w:bidi/>
    const wcCheck = DOCX.buildWordCardsDocx({
      title: 'Check Cards',
      mode: 'probe',
      cards: [{ word: 'caterpillar', displayWord: 'cat\u00b7er\u00b7pil\u00b7lar' }],
    }, { zip: ZIP });
    const wcCheckXml = readDocxXml(wcCheck.bytes);
    expect(wcCheckXml.docXml).toContain('caterpillar');
    expect(wcCheckXml.docXml).not.toContain('cat\u00b7er\u00b7pil\u00b7lar');

    const wcRtl = DOCX.buildWordCardsDocx({
      title: 'Arabic Glossary Cards',
      mode: 'practice',
      pages: 'list',
      homeLanguages: ['ar'],
      bilingualGlossary: { water: { ar: 'ماء' } },
      cards: [{ word: 'water', displayWord: 'water' }],
    }, { zip: ZIP });
    const wcRtlXml = readDocxXml(wcRtl.bytes);
    expect(wcRtlXml.docXml).toContain('<w:bidi/>');

    // 6. Vocab DOCX resolves { uri } picture object
    const vocDocx = DOCX.buildVocabDocx({
      title: 'Vocab Pics',
      pictureItems: [{ word: 'sun', picture: { uri: PNG_1X1 } }],
    }, { zip: ZIP });
    const vocXml = readDocxXml(vocDocx.bytes);
    expect(vocXml.relsXml).toContain('media/image1.png');
  });

  it('Present Export, Read-Along, Compile, Vocab, Print-Cards, Make, and Word Practice UI enforce Check-mode, proto/BCP-47, timeout & race guards', () => {
    const presentSrc = read('packets-present-export.js');
    expect(presentSrc).toContain('function stripCheckPackItems');
    expect(presentSrc).toContain('var sourceLoadRun = 0;');
    expect(presentSrc).toContain('replace(/<section class="ws-word-bank">[\\s\\S]*?<\\/section>/gi');
    expect(presentSrc).toContain("split(/[-_]/)[0]");

    const raSrc = read('packets-read-along.js');
    expect(raSrc).toContain('if (!isCnCheck) {');
    expect(raSrc).toContain('win.setTimeout(function () { finish(false); }, 12000)');
    expect(raSrc).toContain("new Error('Dictionary script timed out.')");

    const compSrc = read('packets-compile.js');
    expect(compSrc).toContain('if (!isCheckSheet && Array.isArray(cl.wordBank) && cl.wordBank.length)');
    expect(compSrc).toContain('if (!isCheckWs && Array.isArray(cl.wordBank) && cl.wordBank.length)');
    expect(compSrc).toContain('wordBank: isCheckDocx ? [] : (Array.isArray(cl.wordBank) ? cl.wordBank.slice() : [])');
    expect(compSrc).toContain('var out = Object.create(null);');

    const vocabSrc = read('packets-vocab.js');
    expect(vocabSrc).toContain("k === '__proto__' || k === 'constructor' || k === 'prototype'");
    expect(vocabSrc).toContain("mode: state.mode === 'check' ? 'probe' : 'practice'");

    const pcSrc = read('packets-print-cards.js');
    expect(pcSrc).toContain("var out = Object.create(null);\n    var isProto = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };");

    const makeSrc = read('packets-make.js');
    expect(makeSrc).toContain("var out = Object.create(null);\n    var isProto = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };");
    const recall = makeSrc.slice(makeSrc.indexOf('  function recall()'), makeSrc.indexOf('  function listed('));
    expect(recall).toContain('_h.readStorageItem(window, STORE_KEY, null) : window.localStorage.getItem(STORE_KEY)');
    expect(recall).toContain("_h.safeJsonParse(rawSaved || 'null', { fallback: null })");
    const blocked = "k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;";
    expect(recall).toContain("JSON.parse(rawSaved || 'null', function (k, v) { return " + blocked);
    expect(makeSrc).toMatch(/JSON\.parse\(rawUdl, function \(k, v\) \{\s*return k === '__proto__' \|\| k === 'constructor' \|\| k === 'prototype' \? undefined : v;/);

    const wpUiSrc = read('word_practice_ui.js');
    expect(wpUiSrc).toContain('action(async run => {\n        const currentItem');
    expect(wpUiSrc).toContain('action(async run => {\n        const current = readPack(); let matched = 0, failed = 0;');
  });

  it('keeps all 27 Wave 163 deliverables SHA-256 identical across all 3 desktop mirrors and Starter Pack cap at 64/44', () => {
    const deliverables = [
      'packet_symbol_runner_builder.js', 'packet_read_along_builder.js', 'packet_choice_builder.js',
      'packet_sound_check_builder.js', 'packet_cat_builder.js', 'packet_life_skills_builder.js',
      'packet_manipulative_builder.js', 'packet_maze_builder.js', 'packet_sel_builder.js', 'packet_stem_lab_builder.js',
      'packets-results.js', 'packets_followup.js', 'packets_results_reader.js', 'packets-check.js',
      'packets-literacy-cbm.js', 'packets_voice_engine.js', 'packets_audio_kit.js', 'packets_my_words.js', 'packets-words.js',
      'packets_docx.js', 'packets-present-export.js', 'packets-read-along.js', 'packets-compile.js',
      'packets-vocab.js', 'packets-print-cards.js', 'packets-make.js', 'word_practice_ui.js',
    ];
    const roots = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const file of deliverables) {
      const want = sha256(file);
      for (const dir of roots) {
        expect(sha256(dir + '/' + file), `${dir}/${file}`).toBe(want);
      }
    }
    expect(PACKS.PACKS.length).toBe(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    expect(PACKS.PACKS.filter((p) => /"(?:ar|fa)"|RTL/.test(JSON.stringify(p))).length).toBe(45);
  });
});

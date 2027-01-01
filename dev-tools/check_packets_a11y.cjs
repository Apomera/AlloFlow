#!/usr/bin/env node
'use strict';
// The accessibility gate for AlloFlow Packets (2026-11-12): the site pages (packets*.html) in their main states and
// the practice files and checks they make, in a real browser (Playwright Chromium), with axe-core (WCAG 2.0/2.1/2.2
// A + AA rules) and the checks axe does not make:
//   keyboard   every visible control is reached by Tab from the top of the page; in a file, also by Tab forward
//              from where the file puts the focus on each screen (no Shift+Tab, no wrapping round)
//   focus      each control reached by Tab looks different when it has the focus (outline, shadow, border, color)
//   reflow     no sideways scroll at 640 and 320 CSS px wide (1280 px at 200% and 400% zoom)
//   motion     with prefers-reduced-motion: reduce, nothing animates or has a transition longer than 0.01 s
//   live       right and wrong feedback in a file reaches a live region (role status/alert or aria-live)
//   names      every button has a name with a word in it (an audio button that is only a symbol fails)
// axe runs at 1280 and 375 px wide, and again in OS dark mode (prefers-color-scheme: dark) for the files and
// representative states across all 17 site pages.
// Landmark and heading rules (axe best practice) run at 1280 px too. axe is first run on a page with three known faults:
// if it does not find them, the run stops (a gate that cannot fail is worse than none).
// "Skipped is not passed": every state that could not be reached, and every check that could not run, is listed and
// counted, and makes the run fail.
//
//   node dev-tools/check_packets_a11y.cjs                    everything (about 140 states, 9 to 22 minutes; one browser)
//   node dev-tools/check_packets_a11y.cjs --only check       the states whose name contains "check"
//   node dev-tools/check_packets_a11y.cjs --json out.json    also write every finding as JSON
//   npm run check:packets-a11y
// Heavy: it is not part of the default test run. tests/packets_a11y_static.test.js holds the fast checks.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const ROOT = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const args = process.argv.slice(2);
const argOf = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const ONLY = argOf('--only');
const JSON_OUT = argOf('--json');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];

// ---------------------------------------------------------------------------
// The files, made in node by the same builders the maker pages call.
// ---------------------------------------------------------------------------
async function makeFiles(dir) {
  const g = { crypto: require('node:crypto').webcrypto };
  g.window = g;
  new Function('window', read('word_sounds_take_home_loader.js')).call(g, g);
  const loader = g.AlloWordSoundsTakeHome;
  const checks = require(path.join(ROOT, 'packet_check_builder.js'));
  const facts = require(path.join(ROOT, 'packet_math_practice_builder.js'));
  const vocab = require(path.join(ROOT, 'packet_vocab_builder.js'));
  const sr = require(path.join(ROOT, 'packet_symbol_runner_builder.js'));
  const ra = require(path.join(ROOT, 'packet_read_along_builder.js'));
  const tool = require(path.join(ROOT, 'dev-tools/make_word_sounds_packet.cjs'));
  const symbolsTool = require(path.join(ROOT, 'dev-tools/build_word_sounds_symbols.cjs'));
  const parts = tool.loadParts();
  // Stand-in sounds: every key has a short clip. The page the file draws depends on the code, not the sound banks.
  const clip = (tag) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(String(tag))]).toString('base64');
  const bank = (name) => new Proxy({}, {
    get: (_, key) => (typeof key === 'string' ? clip(name + '/' + key) : undefined),
    getOwnPropertyDescriptor: (_, key) => (typeof key === 'string' ? { value: clip(name + '/' + key), enumerable: true, configurable: true, writable: false } : undefined),
  });
  const BANKS = { words: bank('words'), phonemes: bank('phonemes'), isolation: bank('isolation'), instructions: bank('instructions') };
  const CVC = ['cat', 'dog', 'sun', 'pig', 'bed', 'hat', 'map', 'cup', 'pen', 'top'];
  const KNOWN = ['cat', 'dog', 'sun', 'pig', 'bed', 'hat', 'map', 'cup', 'pen', 'top', 'sit', 'fan', 'hop', 'red', 'run', 'mug', 'bat', 'rat', 'man', 'log', 'hen', 'net', 'lip', 'bug', 'rug'];
  const ws = (over) => parts.builder.buildPacket({ words: CVC.slice(0, 4), activities: parts.builder.SUPPORTED_ACTIVITIES, title: 'Short a words', seed: 7, core: parts.core,
    dictionary: parts.dictionary, banks: BANKS, loader, wordlist: parts.wordlist, knownWords: KNOWN, length: 2, createdAt: '2026-11-12T00:00:00.000Z', ...over });
  const BANKJSON = JSON.parse(read('psychometric_math_probes.json').replace(/^﻿/, ''));
  const form = (measure, grade, extra) => checks.lessonFromMathForm({ bank: BANKJSON, measure, grade, form: 'A', ...extra });
  // 2026-11-17: made as the check maker makes them, with the recordings of the directions (packets_check_directions.js):
  // the Get ready screen of a check for the youngest students then has its Hear the directions button.
  const directions = require(path.join(ROOT, 'packets_check_directions.js'));
  const check = (lesson, extra) => checks.buildCheckPacket({ lesson, loader, directions, ...extra });
  const vbank = require(path.join(ROOT, 'tests/fixtures/packets_vocab_bank_fixture.js'));
  await vbank.load();
  const rows = vocab.draftRows({ words: vocab.parseWords('habitat, predator, prey, cell, bat, adapt, camouflage').words, bank: vbank });
  const vfile = (mode, types) => { const lesson = vocab.lessonFromVocab({ loader, rows, types, mode }); return vocab.buildVocabPacket({ lesson, loader, rows, bank: vbank }); };
  const mfile = (mode) => facts.buildMathPracticePacket({ lesson: facts.lessonFromMathPractice({ loader, mode, factSet: 'mul-7' }), loader });
  const out = {};
  const put = (name, made, about) => {
    const html = made && made.html;
    if (!html) throw new Error('Could not make ' + name);
    fs.writeFileSync(path.join(dir, name + '.html'), html);
    out[name] = { file: name + '.html', about, lesson: JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]) };
  };
  put('ws', await ws({}), 'Word Sounds practice, every activity, no pictures');
  put('ws-pictures', await ws({ pictures: true, symbols: symbolsTool.loadSymbols(), activities: ['isolation', 'blending', 'rhyming'] }), 'Word Sounds practice with pictures');
  put('check-qd', check(form('quantity_discrimination', 'K')), 'Quantity Discrimination check');
  put('check-mn', check(form('missing_number', '1')), 'Missing Number check');
  put('check-mc', check(form('math_computation', '3'), { teacherCode: 'tulip-47' }), 'Math Fluency check with a teacher code');
  put('check-qd-untimed', check(form('quantity_discrimination', 'K', { untimed: true })), 'Quantity Discrimination check, untimed (an accommodation)');
  put('check-own', check(checks.lessonFromMathProblems({ title: 'Facts to 20', problems: checks.parseProblems('7+8,12-5,6x4,20/4'), practice: [{ a: 1, b: 1, op: 'add' }], timeLimitS: 90 })), 'A check of the teacher\'s own problems');
  put('facts-ccc', mfile('ccc'), 'Math fact practice: cover, copy, compare');
  put('facts-rehearsal', mfile('rehearsal'), 'Math fact practice: rehearsal with known facts');
  put('vocab', vfile('practice', ['meaning', 'word', 'blank']), 'Vocabulary practice');
  put('vocab-check', vfile('check', ['meaning', 'word']), 'Vocabulary check');
  put('sr-practice', sr.buildSymbolRunnerPacket({ loader, symbolMode: 'confusable_letters', packetMode: 'practice', control: 'direct', count: 8, title: 'Confusable letters practice' }), 'Symbol Runner practice');
  put('sr-check', sr.buildSymbolRunnerPacket({ loader, symbolMode: 'confusable_letters', packetMode: 'check', control: 'direct', count: 8, timeLimitS: 60, title: 'Confusable letters check' }), 'Symbol Runner check');
  const raSentences = ra.splitPassage(
    'The bright kite sailed over the tall trees. Mia watched it climb into the morning wind. '
    + 'Her brother held the wooden spool tightly. The red ribbon danced in the sunlight. '
    + 'A yellow bird glided past the silver clouds. The breeze pushed the kite toward the meadow. '
    + 'Mia walked carefully across the green grass. The string hummed softly in the steady wind. '
    + 'Soon the afternoon shadows grew long. Together they reeled the kite safely back down.'
  );
  const mp3Clip = 'data:audio/mpeg;base64,' + Buffer.from([0xff, 0xf3, 0x44, 0xc4]).toString('base64');
  const raSyllables = (w) => (w.length >= 6 ? [w.slice(0, Math.ceil(w.length / 2)), w.slice(Math.ceil(w.length / 2))] : null);
  put('read-along', ra.buildReadAlongPacket({ made: ra.lessonFromReadAlong({ loader, title: 'The kite', sentences: raSentences, clips: Object.fromEntries(raSentences.map((s) => [ra.clipKey(s.text), mp3Clip])), syllables: raSyllables }), loader }), 'Read-along practice with recordings and syllables');
  put('read-along-silent', ra.buildReadAlongPacket({ made: ra.lessonFromReadAlong({ loader, title: 'The kite (silent)', sentences: raSentences, clips: {}, syllables: raSyllables }), loader }), 'Read-along practice in silent syllable-only mode');
  // 2026-11-24: Wave 2-5 zero-AI builders registered so permanent a11y gate covers every student packet format.
  const swa = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
  const chB = require(path.join(ROOT, 'packet_choice_builder.js'));
  const chT = chB.templates();
  put('choice-board', chB.buildChoicePacket({ loader, adapters: swa, lesson: chB.lessonFromChoice({ loader, adapters: swa, title: 'Ecosystems Choice Board', mode: 'practice', choiceBoard: true, items: [chT[0].item, chT[1].item, chT[2].item] }) }), 'UDL Choice Board (Sort, Sequence, Tiered Writing)');
  const mzB = require(path.join(ROOT, 'packet_maze_builder.js'));
  const mzP = mzB.passages().find((p) => p.bandKey === '4-5' && p.form === 'A') || mzB.passages()[0];
  put('maze-check', mzB.buildMazePacket({ loader, lesson: mzB.lessonFromMaze({ loader, passage: mzP.passage, title: mzP.title, mode: 'check', grade: mzP.bandKey, form: mzP.form, passageId: mzP.id }) }), 'CBM-Maze Reading Check');
  const mpB = require(path.join(ROOT, 'packet_manipulative_builder.js'));
  const mpS = mpB.defaultStarterFor('manip_base_ten');
  put('manip-baseten', mpB.buildManipulativePacket({ loader, lesson: mpB.lessonFromManipulatives({ loader, title: mpS.title, activity: 'manip_base_ten', items: mpS.items.slice(0, 2) }) }), 'Visual Math Manipulatives: Base-Ten Blocks');
  const stB = require(path.join(ROOT, 'packet_stem_lab_builder.js'));
  const stData = stB.starters().find((s) => s.activity === 'stem_data_explorer') || stB.starters()[0];
  put('stem-data', stB.buildStemLabPacket({ loader, lesson: stB.lessonFromStemLab(Object.assign({}, stData, { loader, title: stData.title, activity: stData.activity, items: stData.items.slice(0, 2) })) }), 'STEM Lab: Data & Graph Explorer');
  const lsB = require(path.join(ROOT, 'packet_life_skills_builder.js'));
  put('life-skills', lsB.buildLifeSkillsPacket({ loader, lesson: lsB.lessonFromLifeSkills({ loader, title: 'Daily Independence Practice', blocks: lsB.mixedDefaultBlocks() }) }), 'Life Skills & Transition Practice');
  // 2026-11-29: the timetable and the calendar are keyboard grids (one tab stop, arrow keys). A file that opens on each.
  for (const [key, act, label] of [['life-timetable', 'life_transit', 'timetable'], ['life-calendar', 'life_calendar', 'calendar']]) {
    const st = lsB.defaultStarterFor(act);
    put(key, lsB.buildLifeSkillsPacket({ loader, lesson: lsB.lessonFromLifeSkills({ loader, title: st.title, blocks: [{ activity: act, items: st.items.slice(0, 2) }] }) }), 'Life Skills: ' + label + ' grid');
  }
  const aacB = require(path.join(ROOT, 'packet_aac_builder.js'));
  const aacS = aacB.starters()[0];
  put('aac-board', aacB.buildAacPacket({ loader, title: aacS.title, folders: aacS.folders, grid: aacS.gridLayout || '4x3' }), 'Offline AAC Communication Board');
  const selB = require(path.join(ROOT, 'packet_sel_builder.js'));
  put('sel-toolkit', selB.buildSelPacket({ loader, lesson: selB.lessonFromSel({ loader, title: 'Start Routine', blocks: selB.mixedDefaultBlocks() }) }), 'SEL & Executive Function Toolkit');
  const mcB = require(path.join(ROOT, 'packets_main_app_compiler.js'));
  put('compiled-quiz', mcB.compileActivityPacket({ loader, artifact: mcB.samples()[0].artifact }), 'Main-App Compiled Offline Packet');
  // 2026-11-29: the Adaptive Word Reading Check file. Until now only its maker page was opened, never the file.
  const catB = require(path.join(ROOT, 'packet_cat_builder.js'));
  put('cat-file', catB.buildOfflineHtml({ pool: JSON.parse(read('packets_cat_pools/pool-01.json')), startTier: 3, mode: 'student', studentCode: 'Amber Otter', homeLang: 'es' }), 'Adaptive Word Reading Check file (student, Spanish notes)');
  // 2026-11-29: the Sound Skills Check file. Never built here before, and its script did not even parse
  // (a regular expression lost its backslashes on the way into the file), so the file opened blank.
  const scB = require(path.join(ROOT, 'packet_sound_check_builder.js'));
  put('sound-check-file', scB.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'student', studentCode: 'Amber Otter', homeLang: 'es' }), 'Sound Skills Check file (student, Spanish notes)');
  // 2026-12-30 (Wave 4): Cover the 6 remaining offline student packet builders in the permanent browser gate.
  const mr = require(path.join(ROOT, 'packets_math_render.js'));
  const compBank = require(path.join(ROOT, 'packets_comp_passages.js'));
  const gramBank = require(path.join(ROOT, 'packets_grammar_bank.js'));
  const morphBank = require(path.join(ROOT, 'packets_morphology_bank.js'));
  const compB = require(path.join(ROOT, 'packet_comprehension_builder.js'));
  const gramB = require(path.join(ROOT, 'packet_grammar_builder.js'));
  const morphB = require(path.join(ROOT, 'packet_morphology_builder.js'));
  const hsB = require(path.join(ROOT, 'packet_hs_placement_builder.js'));
  const mpPlaceB = require(path.join(ROOT, 'packet_math_placement_builder.js'));
  const msB = require(path.join(ROOT, 'packet_math_secondary_builder.js'));
  const p0 = (compBank.passages ? compBank.passages() : compBank.PASSAGES || [])[0];
  const g0 = (gramBank.units ? gramBank.units() : gramBank.UNITS || [])[0];
  const m0 = (morphBank.sets ? morphBank.sets() : morphBank.SETS || [])[0];
  put('comp-file', compB.buildHtml({ loader, passage: p0, bank: compBank }), 'Guided Comprehension offline student packet');
  put('grammar-file', gramB.buildHtml({ loader, unit: g0, unitId: g0 && g0.id, bank: gramBank }), 'Grammar & Syntax offline student packet');
  put('morph-file', morphB.buildHtml({ loader, set: m0, setId: m0 && m0.id, bank: morphBank }), 'Morphology offline student packet');
  put('hs-place-file', hsB.buildHtml({ loader }), 'Reading Practice-Track Check offline student packet');
  put('math-place-file', mpPlaceB.buildHtml({ loader, mathRender: mr }), 'Math Practice-Track Check offline student packet');
  put('math-sec-file', msB.buildHtml({ loader, unitId: 'ms_alg_u1', mathRender: mr }), 'Secondary Math (G6-8) offline student packet');
  put('math-sec-hs-file', msB.buildHtml({ loader, unitId: 'ms_geo_u9', mathRender: mr }), 'Secondary Math (HS Visual) offline student packet');
  // 2026-12-30 (Wave 5): Cover the final 2 offline builders (Unit Playlist + Guided Reading Pathway window) for 22/22 builder coverage.
  const plB = require(path.join(ROOT, 'packet_playlist_builder.js'));
  const plArc = plB.STARTER_ARCS[0];
  const plLesson = plB.lessonFromPlaylist({ loader, title: plArc.title, stages: plArc.stages, adapters: swa, choice: chB, manipulatives: mpB, stemLab: stB, lifeSkills: lsB, sel: selB, maze: mzB });
  put('playlist-file', plB.buildPlaylistPacket({ loader, lesson: plLesson, adapters: swa, choice: chB, manipulatives: mpB, stemLab: stB, lifeSkills: lsB, sel: selB, maze: mzB }), 'Unit Playlist offline student packet');
  const pwPrev = {
    window: global.window,
    AlloReadingPathwayBank: global.AlloReadingPathwayBank,
    AlloReadingPathwayDeepBanks: global.AlloReadingPathwayDeepBanks,
    AlloReadingPathwayMiniBooks: global.AlloReadingPathwayMiniBooks,
    AlloReadingPathwayPowerUp: global.AlloReadingPathwayPowerUp,
  };
  try {
    global.window = global;
    global.AlloReadingPathwayBank = require(path.join(ROOT, 'packets_pathway_bank.js'));
    global.AlloReadingPathwayDeepBanks = require(path.join(ROOT, 'packets_pathway_deep_banks.js'));
    global.AlloReadingPathwayMiniBooks = require(path.join(ROOT, 'packets_pathway_minibooks.js'));
    global.AlloReadingPathwayPowerUp = require(path.join(ROOT, 'packets_pathway_powerup.js'));
    const pwB = require(path.join(ROOT, 'packet_pathway_builder.js'));
    const pwHtml = pwB.buildOfflineWindowHtml({ currentStep: 1, radius: 1, learner: 'Amber Otter' });
    fs.writeFileSync(path.join(dir, 'pathway-file.html'), pwHtml);
    out['pathway-file'] = { file: 'pathway-file.html', about: 'Guided Reading Pathway offline window' };
  } finally {
    Object.keys(pwPrev).forEach((k) => { if (pwPrev[k] === undefined) delete global[k]; else global[k] = pwPrev[k]; });
  }
  // 2026-12-30 (Wave 6): Also cover standalone offline student exporters outside packet_*_builder.js
  // (Offline Quiz with visual SVG models + Visual Math Practice offline HTML).
  const qExp = require(path.join(ROOT, 'packets_quiz_export.js'));
  const vcCore = require(path.join(ROOT, 'packets_verify_core.js'));
  const qBank = require(path.join(ROOT, 'packets_quiz_bank.js'));
  const qVisualItems = qExp.parseFormLines([
    'Look at the fraction strip divided into 4 equal parts with 3 parts shaded. What fraction is shaded? | 1/4 | *3/4 | 3/1 | 4/3',
    'The number line from 0 to 1 is partitioned into 4 equal intervals. What fraction is marked by the dot? | 1/4 | *3/4 | 2/4 | 3/3',
  ].join('\n'));
  const qHtml = qExp.buildOfflineStudentQuizHtml('Visual Fraction Quick Check', qVisualItems, {
    verifyCore: vcCore, quizBank: qBank, mode: 'practice', readAloud: true, learnerCode: 'Amber Otter',
  });
  fs.writeFileSync(path.join(dir, 'quiz-offline-file.html'), qHtml);
  out['quiz-offline-file'] = { file: 'quiz-offline-file.html', about: 'Standalone Offline Student Quiz with visuals' };
  const vpExp = require(path.join(ROOT, 'packets_math_visual_practice.js'));
  const vpHtml = vpExp.buildHtml({
    mode: 'practice',
    prefix: 'frac',
    title: 'Visual Fractions Practice',
    learner: 'Amber Otter',
    mathRender: mr,
    items: [
      {
        prompt: 'What fraction of the bar is shaded?',
        target: '3/4',
        answerKind: 'fraction',
        inputMode: 'mc',
        choices: ['1/4', '2/4', '3/4', '4/4'],
        svgPrompt: '<svg viewBox="0 0 240 60" width="240" height="60" role="img" focusable="false" aria-label="Fraction bar split into 4 equal parts with 3 shaded"><rect x="10" y="10" width="220" height="40" fill="#fff" stroke="#124e45" stroke-width="2"/><rect x="10" y="10" width="165" height="40" fill="#124e45"/><text x="120" y="36" text-anchor="middle" fill="#111" font-size="14">3 of 4 parts shaded</text></svg>',
      },
    ],
  });
  fs.writeFileSync(path.join(dir, 'visual-math-file.html'), vpHtml);
  out['visual-math-file'] = { file: 'visual-math-file.html', about: 'Standalone Offline Visual Math Practice' };
  // 2026-12-30 (Wave 9): Permanent Arabic RTL offline student files (verifying RTL-safe clip-path skip links + RTL reflow/contrast).
  const stBi = require(path.join(ROOT, 'packets_station_bilingual.js'));
  const qArHtml = qExp.buildOfflineStudentQuizHtml('Visual Fraction Quick Check (Arabic)', qVisualItems, {
    verifyCore: vcCore, quizBank: qBank, mode: 'practice', readAloud: true, learnerCode: 'Amber Otter',
    homeLang: 'ar', stationBilingual: stBi,
  });
  fs.writeFileSync(path.join(dir, 'quiz-offline-arabic.html'), qArHtml);
  out['quiz-offline-arabic'] = { file: 'quiz-offline-arabic.html', about: 'Standalone Offline Student Quiz with Arabic RTL banner' };
  const vpArHtml = vpExp.buildHtml({
    mode: 'practice',
    prefix: 'frac',
    title: 'Visual Fractions Practice (Arabic)',
    learner: 'Amber Otter',
    homeLang: 'ar',
    stationBilingual: stBi,
    mathRender: mr,
    items: [
      {
        prompt: 'What fraction of the bar is shaded?',
        target: '3/4',
        answerKind: 'fraction',
        inputMode: 'mc',
        choices: ['1/4', '2/4', '3/4', '4/4'],
        svgPrompt: '<svg viewBox="0 0 240 60" width="240" height="60" role="img" focusable="false" aria-label="Fraction bar split into 4 equal parts with 3 shaded"><rect x="10" y="10" width="220" height="40" fill="#fff" stroke="#124e45" stroke-width="2"/><rect x="10" y="10" width="165" height="40" fill="#124e45"/><text x="120" y="36" text-anchor="middle" fill="#111" font-size="14">3 of 4 parts shaded</text></svg>',
      },
    ],
  });
  fs.writeFileSync(path.join(dir, 'visual-math-arabic.html'), vpArHtml);
  out['visual-math-arabic'] = { file: 'visual-math-arabic.html', about: 'Standalone Offline Visual Math Practice with Arabic RTL banner' };
  return out;
}

// ---------------------------------------------------------------------------
// A static server for the repo, and the made files under /__gen/.
// ---------------------------------------------------------------------------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.csv': 'text/csv; charset=utf-8', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8' };
function serve(genDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let url = decodeURIComponent(String(req.url).split('?')[0].split('#')[0]);
      const base = url.startsWith('/__gen/') ? genDir : ROOT;
      if (url.startsWith('/__gen/')) url = url.slice(6);
      const file = path.normalize(path.join(base, url));
      if (!file.startsWith(base) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

// ---------------------------------------------------------------------------
// In-page probes (run with page.evaluate; they use only their arguments)
// ---------------------------------------------------------------------------
const FOCUSABLE = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex]:not([tabindex="-1"]), [contenteditable=""], [contenteditable=true]';
function probeControls(selector) {
  // Visible, enabled controls a keyboard user should be able to Tab to. Each gets a data-a11y-n.
  const visible = (el) => {
    if (el.closest('[inert],[aria-hidden=true]')) return false;
    if (el.disabled) return false;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden') return false; if (n.tagName === 'DETAILS' && !n.open && n !== el && !(el.closest('summary') && el.closest('summary').parentElement === n)) return false; }
    return true;
  };
  let n = 0;
  const list = [];
  document.querySelectorAll(selector).forEach((el) => {
    if (el.tagName === 'INPUT' && el.type === 'radio' && !el.checked && document.querySelector('input[type=radio][name="' + el.name + '"]:checked')) return; // a radio group is one tab stop
    if (el.tagName === 'INPUT' && el.type === 'radio' && !el.checked && [...document.querySelectorAll('input[type=radio][name="' + el.name + '"]')][0] !== el) return;
    // 2026-11-27: WAI-ARIA APG roving-tabindex tablist is one tab stop (ArrowLeft/ArrowRight moves between tabs).
    if (el.getAttribute('role') === 'tab' && el.getAttribute('tabindex') === '-1' && el.closest('[role="tablist"]') && el.closest('[role="tablist"]').querySelector('[role="tab"][aria-selected="true"]')) return;
    // 2026-12-30: WAI-ARIA APG roving-tabindex radiogroup is one tab stop (Arrow keys move between radios).
    if (el.getAttribute('role') === 'radio' && el.getAttribute('tabindex') === '-1' && el.closest('[role="radiogroup"]') && el.closest('[role="radiogroup"]').querySelector('[role="radio"][tabindex="0"]')) return;
    // An input the page keeps off screen and opens with its own button (input type=file hidden) does not count.
    if (!visible(el) && !(el.tagName === 'INPUT' && !el.disabled && /^(radio|checkbox)$/.test(el.type) && el.closest('label') && visible(el.closest('label')))) return;
    el.setAttribute('data-a11y-n', String(++n));
    const name = (el.getAttribute('aria-label') || el.textContent || el.value || el.getAttribute('title') || el.id || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 50);
    list.push({ n, tag: el.tagName.toLowerCase(), name, id: el.id || '' });
  });
  return list;
}
function probeStyleOf(n) {
  const el = n > 0 ? document.querySelector('[data-a11y-n="' + n + '"]') : null;
  if (!el) return null;
  const pick = (node) => { const s = getComputedStyle(node); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.borderTopColor, s.borderBottomColor, s.borderTopWidth, s.backgroundColor, s.color, s.textDecorationLine].join('|'); };
  // The ring may be on the control or on a box around it (:focus-within on a label or a card): 4 levels up.
  const out = [pick(el)];
  for (let p = el.parentElement, i = 0; p && i < 4; p = p.parentElement, i++) out.push(pick(p));
  return out.join('#');
}
function probeActive() {
  const a = document.activeElement;
  if (!a || a === document.body || a === document.documentElement) return { n: 0, tag: a ? a.tagName.toLowerCase() : '' };
  if (a.tagName === 'IFRAME') return { n: -1, tag: 'iframe' };
  // -2: a stop this probe did not list (the walk goes on past it).
  return { n: Number(a.getAttribute('data-a11y-n')) || -2, id: a.id || '', tag: a.tagName.toLowerCase(), name: (a.getAttribute('aria-label') || a.textContent || a.id || '').replace(/\s+/g, ' ').trim().slice(0, 40) };
}
function probeReflow() {
  const width = document.documentElement.clientWidth;
  const scroll = Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0);
  const wide = [];
  if (scroll > width + 1) {
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.right > width + 1 && r.width > 0 && wide.length < 400) {
        for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return; }
        wide.push((el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '')).slice(0, 80) + ' (' + Math.round(r.right) + 'px)');
      }
    });
  }
  return { width, scroll, wide: wide.slice(-4) };
}
function probeMotion() {
  const secs = (v) => String(v).split(',').map((x) => parseFloat(x) * (/ms/.test(x) ? 0.001 : 1) || 0);
  const found = [];
  document.querySelectorAll('*').forEach((el) => {
    const s = getComputedStyle(el);
    const moving = (s.animationName !== 'none' && Math.max(...secs(s.animationDuration)) > 0.01 && s.animationPlayState !== 'paused')
      || (s.transitionProperty !== 'none' && Math.max(...secs(s.transitionDuration)) > 0.01);
    if (moving && found.length < 6) found.push((el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : '')) + ' ' + (s.animationName !== 'none' ? 'animation ' + s.animationName : 'transition ' + s.transitionProperty + ' ' + s.transitionDuration));
  });
  if (getComputedStyle(document.documentElement).scrollBehavior === 'smooth') found.push('html scroll-behavior: smooth');
  return found;
}
function probeNames() {
  // Buttons whose name has no letter or digit in it (an icon alone). A name from aria-labelledby is read too.
  const bad = [];
  document.querySelectorAll('button, [role=button], a[href]').forEach((el) => {
    if (el.closest('[inert],[aria-hidden=true]')) return;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const by = (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean).map((id) => { const t = document.getElementById(id); return t ? t.textContent : ''; }).join(' ');
    const name = (by || el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
    if (!/[\p{L}\p{N}]/u.test(name)) bad.push((el.outerHTML || '').slice(0, 100));
  });
  return bad;
}
function probeLiveStart() {
  window.__a11yLive = [];
  const isLive = (n) => n && n.nodeType === 1 && n.closest('[aria-live]:not([aria-live=off]),[role=status],[role=alert],[role=log]');
  const ob = new MutationObserver((list) => {
    list.forEach((m) => {
      const target = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      const live = isLive(target);
      if (!live) {
        // A node ADDED that is itself a live region with text counts only if it was added empty and then filled; a
        // status line drawn with its text already in it is often not read. Recorded apart.
        m.addedNodes && m.addedNodes.forEach((a) => { if (a.nodeType === 1 && a.matches('[aria-live],[role=status],[role=alert]') && a.textContent.trim()) window.__a11yLive.push({ text: a.textContent.trim().slice(0, 80), inserted: true }); });
        return;
      }
      const text = live.textContent.trim();
      if (text) window.__a11yLive.push({ text: text.slice(0, 80), inserted: false });
    });
  });
  ob.observe(document.body, { subtree: true, childList: true, characterData: true });
  window.__a11yLiveStop = () => ob.disconnect();
}

// ---------------------------------------------------------------------------
// The audit of one state
// ---------------------------------------------------------------------------
const findings = [];   // { state, check, rule, impact, count, detail }
const skipped = [];    // { state, what, why }
const passes = {};     // state -> list of checks run
function add(state, check, rule, count, detail, impact) { findings.push({ state, check, rule, impact: impact || '', count, detail: detail || '' }); }
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

// Landmarks and headings: axe files these under best practice, not under a WCAG number. Run them too (1280 px).
const STRUCTURE = { type: 'rule', values: ['landmark-one-main', 'region', 'page-has-heading-one', 'heading-order', 'landmark-unique', 'landmark-no-duplicate-main',
  'landmark-banner-is-top-level', 'landmark-contentinfo-is-top-level', 'landmark-main-is-top-level', 'landmark-complementary-is-top-level', 'empty-heading', 'empty-table-header'] };
async function axeRun(page, state, label, only) {
  const frames = page.frames();
  let total = 0;
  for (const frame of frames) {
    let result;
    try {
      const has = await frame.evaluate(() => typeof window.axe === 'object').catch(() => false);
      if (!has) await frame.evaluate(AXE);
      result = await frame.evaluate((runOnly) => window.axe.run(document, { runOnly, iframes: false, resultTypes: ['violations'] })
        .then((r) => ({ violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target.join(' ') + ' :: ' + (n.failureSummary || '').split('\n').slice(1, 2).join(' ').trim()) })), incomplete: r.incomplete.length })), only || { type: 'tag', values: TAGS });
    } catch (error) {
      if (frame === page.mainFrame()) { skipped.push({ state, what: 'axe ' + label, why: String(error.message || error).split('\n')[0] }); return; }
      skipped.push({ state, what: 'axe ' + label + ' in a frame (' + frame.url().slice(0, 60) + ')', why: String(error.message || error).split('\n')[0] });
      continue;
    }
    const where = frame === page.mainFrame() ? '' : ' [frame]';
    result.violations.forEach((v) => { total += v.nodes.length; add(state, 'axe ' + label + where, v.id, v.nodes.length, v.nodes.slice(0, 3).join(' || '), v.impact); });
  }
  (passes[state] = passes[state] || []).push('axe ' + label);
  return total;
}

async function keyboard(page, state, isFile) {
  const controls = await page.evaluate(probeControls, FOCUSABLE);
  if (!controls.length) { skipped.push({ state, what: 'keyboard', why: 'no visible controls' }); return; }
  // The look of each control without the focus: take the focus away first (a file puts it in the answer box).
  await page.evaluate(() => { const a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); });
  const styles = await page.evaluate(([fn, list]) => { const style = new Function('return (' + fn + ')')(); const o = {}; list.forEach((n) => { o[n] = style(n); }); return o; }, [probeStyleOf.toString(), controls.map((c) => c.n)]);
  const walk = async (fromTop) => {
    // From the top: focus a stand-in at the start of <body> and take it away; Tab then starts there.
    if (fromTop) await page.evaluate(() => { const m = document.createElement('div'); m.tabIndex = -1; document.body.insertBefore(m, document.body.firstChild); m.focus(); m.remove(); });
    const seen = [], order = [];
    for (let i = 0; i < controls.length * 2 + 12; i++) {
      await page.keyboard.press('Tab');
      const a = await page.evaluate(([fa, fs]) => { const a = new Function('return (' + fa + ')')()(); a.style = new Function('return (' + fs + ')')()(a.n); return a; }, [probeActive.toString(), probeStyleOf.toString()]);
      // 2026-11-17: a page may draw a box again during the walk (Add up results draws a student's tables again when a goal
      // box is left). The new box has no number: it is the listed control of the same kind and name, reached after all.
      if (a.n === -2) {
        const again = controls.find((c) => !seen.includes(c.n) && c.tag === a.tag && c.name.slice(0, 40) === a.name);
        // Only when the numbered box itself is gone from the page: a second control with the same name is not it.
        if (again && !(await page.evaluate((n) => !!document.querySelector('[data-a11y-n="' + n + '"]'), again.n))) a.n = again.n;
      }
      if (a.n === -1 || a.n === -2) { order.push(a.tag); if (order.length > controls.length * 2 + 8) break; continue; }
      if (a.n === 0) { if (order.length) break; else continue; }
      // 2026-11-17: a date box takes one press for each of its parts (month, day, year, the calendar button): the same
      // control again right away is not a trip round the page. Before this, the walk stopped at the first date box.
      if (seen.length && a.n === seen[seen.length - 1]) continue;
      if (seen.includes(a.n)) break;
      seen.push(a.n); order.push(a.n);
      if (fromTop) {
        if (a.style === styles[a.n]) { const c = controls.find((x) => x.n === a.n); add(state, 'focus', 'no-visible-focus', 1, c.tag + ' "' + c.name + '"'); }
      }
    }
    return seen;
  };
  const top = await walk(true);
  const missed = controls.filter((c) => !top.includes(c.n));
  if (missed.length) add(state, 'keyboard', 'not-reached-by-tab', missed.length, missed.slice(0, 6).map((c) => c.tag + (c.id ? '#' + c.id : '') + ' "' + c.name + '"').join(', '));
  if (isFile) {
    // From the top of the screen (its heading, where the file puts the focus when a screen opens), forward only:
    // every control of the file, the reading tools too, must come after it. No Shift+Tab, no wrapping round.
    const at = await page.evaluate(() => { const h = document.querySelector('#app h2[tabindex="-1"]'); if (h) h.focus(); return !!h && document.activeElement === h; });
    if (!at) skipped.push({ state, what: 'keyboard from the screen heading', why: 'no screen heading to start from' });
    else {
      const fwd = [];
      for (let i = 0; i < controls.length + 6; i++) {
        await page.keyboard.press('Tab');
        const a = await page.evaluate(probeActive);
        if (a.n === -1 || a.n === -2) continue;
        if (a.n <= 0 || fwd.includes(a.n)) break;
        fwd.push(a.n);
      }
      const back = controls.filter((c) => !fwd.includes(c.n));
      if (back.length) add(state, 'keyboard', 'needs-shift-tab', back.length, 'From the screen heading, Tab forward never reaches: ' + back.slice(0, 6).map((c) => c.tag + (c.id ? '#' + c.id : '') + ' "' + c.name + '"').join(', '));
    }
  }
  (passes[state] = passes[state] || []).push('keyboard', 'focus');
}

const DEBUG = !!process.env.A11Y_DEBUG;
const lap = (label, t) => { if (DEBUG) console.log('  ' + label + ' ' + (Date.now() - t) + ' ms'); return Date.now(); };
async function audit(page, state, { isFile, dark }) {
  let t = Date.now();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(80);
  await axeRun(page, state, '1280');
  await axeRun(page, state, 'structure', STRUCTURE);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.waitForTimeout(80);
  await axeRun(page, state, '375');
  t = lap('axe x2', t);
  for (const width of [640, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForTimeout(80);
    const r = await page.evaluate(probeReflow);
    if (r.scroll > r.width + 1) add(state, 'reflow', 'horizontal-scroll-' + width, 1, 'content ' + r.scroll + ' px wide in ' + r.width + ' px: ' + r.wide.join(', '));
  }
  (passes[state] = passes[state] || []).push('reflow 640', 'reflow 320');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(60);
  const motion = await page.evaluate(probeMotion);
  if (motion.length) add(state, 'motion', 'moves-with-reduced-motion', motion.length, motion.join('; '));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  passes[state].push('motion');
  const names = await page.evaluate(probeNames);
  if (names.length) add(state, 'names', 'button-name-without-a-word', names.length, names.slice(0, 3).join(' || '));
  passes[state].push('names');
  t = lap('reflow motion names', t);
  if (dark) {
    // Suppress CSS color transitions before flipping color-scheme so axe always measures steady-state dark contrast.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForTimeout(200);
    await axeRun(page, state, 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForTimeout(40);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
  t = lap('dark', t);
  await keyboard(page, state, isFile);
  lap('keyboard', t);
}

// ---------------------------------------------------------------------------
// Getting to each state
// ---------------------------------------------------------------------------
const wait = (page, ms) => page.waitForTimeout(ms);
async function clickVisible(page, selector) {
  const loc = page.locator(selector).filter({ visible: true }).first();
  await loc.click({ timeout: 4000 });
}
// The first choice of a group of radios/checkboxes inside a container (clicked through its label).
async function pickFirst(page, container) {
  // 2026-11-17: the maker's activities sit in closed groups since 2026-11-16 (and inside #activity-choices since 2026-12); open enclosing and first inner details, as a teacher does.
  await page.evaluate((sel) => {
    const root = document.querySelector(sel);
    for (let p = root && root.closest('details'); p; p = p.parentElement && p.parentElement.closest('details')) p.open = true;
    const d = document.querySelector(sel + ' details:not([open])');
    if (d && d.querySelector('input')) d.open = true;
  }, container);
  const input = page.locator(container + ' input[type=radio], ' + container + ' input[type=checkbox]').first();
  const label = page.locator(container + ' label').filter({ has: input }).first();
  if (await label.count()) await label.click({ timeout: 4000 }); else await input.check({ timeout: 4000, force: true });
}

// In a file: the reading tools, the start screen, answering.
const file = {
  start: async (page, name = 'Robin4') => {
    await page.waitForSelector('#app h2', { timeout: 8000 });
    const adj = page.locator('#learner-adj');
    const ani = page.locator('#learner-animal');
    if (await adj.count() && await ani.count() && await adj.isVisible() && await ani.isVisible()) {
      await adj.selectOption({ index: 1 });
      await ani.selectOption({ index: 1 });
    } else {
      const input = page.locator('#learner-name');
      if (await input.count() && await input.isVisible()) await input.fill(name);
    }
    await page.locator('#app button.primary').first().click();
    await wait(page, 350);
  },
  // Answers the item on screen with the first thing to press. Returns true once a Next button shows.
  answerOnce: async (page) => {
    // Cover, copy, compare and rehearsal (math facts + Symbol Runner): a new item is shown first, with a button that covers it.
    const cover = page.locator('[data-cover], [data-sr-cover]').filter({ visible: true }).first();
    if (await cover.count()) { await cover.click(); await wait(page, 350); }
    const readDone = page.locator('#app [data-read-along-done]:not([disabled])').filter({ visible: true }).first();
    if (await readDone.count()) { await readDone.click(); await wait(page, 350); return; }
    const pad = page.locator('[data-pad-input]').filter({ visible: true }).first();
    if (await pad.count()) {
      await pad.focus(); await page.keyboard.type('1'); await wait(page, 100);
      const next = page.locator('#app [data-key="next"]').filter({ visible: true }).first();
      if (await next.count()) await next.click(); else await page.keyboard.press('Enter');
      await wait(page, 350); return;
    }
    const choice = page.locator('#app [data-choice]:not([disabled]):not([aria-disabled=true]), #app [data-sr-choice]:not([disabled]):not([aria-disabled=true]), #app [data-key]:not([disabled])').filter({ visible: true }).first();
    if (await choice.count()) { await choice.click(); await wait(page, 350); return; }
    const any = page.locator('#app .card button:not([disabled]):not([data-say]):not([data-read-aloud]):not([data-sr-hear]):not([data-check-hear]):not([data-read-along-play]):not([data-read-along-syllables]):not([data-read-along-line])').filter({ visible: true }).first();
    if (await any.count()) { await any.click(); await wait(page, 350); }
  },
};

function siteStates() {
  const S = [];
  // Pass dark=true on 1-2 representative rich states per site page (covering all 17 packets*.html pages)
  // to verify @media (prefers-color-scheme: dark) contrast without doubling runtime on intermediate steps.
  const site = (name, url, steps, dark = false) => S.push({ name, url, steps, isFile: false, dark });
  site('hub', '/packets.html', async () => {});
  site('class practice: choose class', '/packets-class.html', async () => {}, true);
  site('class practice: start with code names', '/packets-class.html', async p => {
    await p.getByText('Start with code names',{exact:true}).click();
    await p.fill('#codes','Brook\nRidge\nSun');
    await p.click('#use');
    await p.selectOption('#first-practice select','math_ccc');
  }, true);
  site('class practice: student settings', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#personal > summary');
    await p.locator('#individuals > details > summary').first().click();
    await p.locator('#individuals details[open] details > summary').first().click();
  }, true);
  site('class practice: review unsaved settings', '/packets-class.html', async p => {
    await p.click('#sample');
    await p.click('#personal > summary');
    const last = p.locator('#individuals > details').last();
    await last.locator('summary').first().click();
    await last.locator('[data-setting=difficulty]').selectOption('easy');
    await p.click('#defaults > summary');
    await p.locator('#common [data-setting=language]').selectOption('es');
    await p.click('#setting-edits-title');
  }, true);
  site('class practice: progress review', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#progress-open');
    const row = p.locator('article.progress-card').first();
    await row.locator('.work-samples > summary').click();
    await row.getByRole('button', {name: /Adjust practice/}).click();
    await row.locator('.pathways > summary').click();
  }, true);
  site('class practice: weekly group', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#progress-open');
    await p.click('#weekly-overview');
    await p.locator('.practice-group > summary').first().click();
  }, true);
  site('class practice: include regular practice with retries', '/packets-class.html', async p => {
    await p.click('#sample');
    await p.click('#progress-open');
    await p.click('#weekly-overview');
    await p.check('#weekly-include-class');
  }, true);
  site('class practice: blocked new tab', '/packets-class.html', async p => {
    await p.click('#sample');
    await p.click('#progress-open');
    await p.click('#weekly-overview');
    await p.evaluate(()=>{window.open=()=>null;});
    await p.click('#weekly-lists');
    await p.waitForSelector('#practice-backup[open]');
  }, true);
  site('class practice: individual vocabulary list', '/packets-class.html', async p => {
    await p.evaluate(() => {
      const students = Array.from({length:10}, (_,i) => ({code:'Leaf' + i,profile:{focus:'vocab_meaning'}}));
      const roster = {kind:'alloflow-packets-class', version:1, students};
      const personal = students.map(({code},i)=>({code,focus:'vocab_meaning',items:['sun'],
        choices:i === 9 ? ['unreadable1'] : ['cat','dog','hat']}));
      sessionStorage.setItem('packets-class-followup/2',JSON.stringify({roster,personal,inputs:{},at:Date.now()}));
      history.replaceState(null,'','#follow-up');
    });
    await p.reload();
    await p.click('#make');
    await p.waitForSelector('.personal-list[open] textarea[aria-invalid=true]');
  }, true);
  site('class practice: one student at a time', '/packets-class.html', async p => {
    const [pick] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await pick.setFiles(require('./packets_class_examples.cjs').classFiles(10));
    await p.getByRole('button',{name:/Select suggestion/}).first().click();
    await p.click('#review-next');
    await p.locator('.progress-card:visible .work-samples > summary').click();
  }, true);
  site('class practice: revisit a choice after new results', '/packets-class.html', async p => {
    const files = require('./packets_class_examples.cjs').classFiles(2,true);
    const [pick] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await pick.setFiles(files.filter(f=>!f.name.endsWith('-1.csv')));
    await p.getByRole('button',{name:'Select suggestion for Cedar01'}).click();
    await p.getByRole('button',{name:'Keep current practice for Cedar02'}).click();
    const [more] = await Promise.all([p.waitForEvent('filechooser'),p.click('#progress-import')]);
    await more.setFiles(files.filter(f=>f.name === 'Cedar01-1.csv'));
    await p.locator('#review-update button').click();
    await p.getByRole('button',{name:'Review earlier choice for Cedar01'}).click();
  }, true);
  site('class practice: compare a returned trial', '/packets-class.html', async p => {
    const [pick] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await pick.setFiles(require('./packets_class_examples.cjs').classFiles(6,true));
    await p.getByRole('button',{name:'Review trial settings for Cedar01'}).click();
    await p.locator('.progress-card:visible .work-samples > summary').click();
  }, true);
  site('class practice: keep one student’s practice and change another', '/packets-class.html', async p => {
    await p.click('#sample');
    await p.click('#progress-open');
    await p.getByRole('button',{name:'Keep current practice for BlueFox'}).click();
    await p.getByRole('button',{name:'Select suggestion for RedPanda'}).click();
    await p.click('#review-selected');
  }, true);
  site('class practice: check a change', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#progress-open');
    await p.locator('[data-code="GoldFinch"] > summary').click();
    await p.locator('[data-code="GoldFinch"] .work-samples > summary').click();
  }, true);
  site('class practice: other activity for review', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#progress-open');
    await p.click('.other-students > summary');
    const card = p.locator('[data-code="GreenOwl"]');
    await card.locator('summary').first().click();
    await card.locator('.work-samples > summary').click();
    await card.getByRole('button', {name:'Review these settings'}).click();
  }, true);
  site('class practice: confirm changes', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#progress-open');
    await p.getByRole('button', {name: /Select suggestion/}).first().click();
    await p.click('#review-selected');
  }, true);
  site('class practice: prepare the next lesson', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#progress-open');
    await p.getByRole('button', {name: /Select suggestion/}).first().click();
    await p.click('#review-selected');
    await p.click('#apply-changes');
    await p.waitForSelector('#prepare-next');
  }, true);
  site('class practice: materials', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#next');
  });
  const savedLesson = () => {
    const group = {kind:'alloflow-packets-class',version:1,students:[{code:'Lake'},{code:'Oak'}]};
    const people = group.students.map(({code},i)=>({code,included:!i,profile:{}}));
    const draft = {kind:'alloflow-packets-lesson-draft',version:1,saved:Date.now(),sample:false,
      title:'Short vowels',group,lesson:{mode:'regular',people,today:'blending'},
      input:{words:'cat, bat, mat, hat',lang:'en',passage:'',facts:''}};
    return {name:'lesson.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(draft))};
  };
  site('class practice: retry lists and shared materials', '/packets-class.html', async p => {
    const file = savedLesson(), data = JSON.parse(file.buffer);
    data.lesson.people[1].included = true;
    data.lesson.mode = 'mixed';
    data.lesson.today = '';
    data.lesson.lists = [{code:'Lake',focus:'isolation',words:'rain, lake',facts:'',choices:'',useClass:false}];
    const [pick] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await pick.setFiles({...file,buffer:Buffer.from(JSON.stringify(data))});
    await p.click('#weekly-retry-heading');
    await p.click('.personal-list > summary');
  }, true);
  site('class practice: regular and retry versions by student', '/packets-class.html', async p => {
    const file = savedLesson(), data = JSON.parse(file.buffer);
    data.group.students = [{code:'Lake',profile:{focus:'vocab_meaning',difficulty:'guided'}},
      {code:'Valley',profile:{focus:'vocab_meaning',difficulty:'medium'}}];
    data.lesson = {mode:'mixed',today:'',people:data.group.students.map(s=>({code:s.code,profile:{},included:true})),
      lists:[{code:'Lake',focus:'vocab_meaning',words:'cat',facts:'',choices:'',useClass:false}]};
    data.input = {words:'fish, dog, cat, sun',facts:'',passage:'',lang:'en'};
    const [pick] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await pick.setFiles({...file,buffer:Buffer.from(JSON.stringify(data))});
    await p.click('#make');
    await p.locator('#versions .retry-kind').click();
    await p.getByText('Check answer choices',{exact:true}).first().click();
    await p.waitForSelector('#approve:visible');
  }, true);
  site('class practice: resume a private draft', '/packets-class.html', async p => {
    const [pick] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await pick.setFiles(savedLesson());
    await p.waitForSelector('#draft-resumed');
    await p.click('#draft-summary');
  }, true);
  site('class practice: inspect materials before reuse', '/packets-class.html', async p => {
    await p.click('#sample');
    await p.click('#next');
    await p.click('#draft-summary');
    await p.setInputFiles('#draft-file',savedLesson());
    await p.waitForSelector('#reuse-preview label');
    await p.check('#reuse-preview input');
  }, true);
  site('class practice: recording choices', '/packets-class.html', async p => {
    await p.click('#sample');
    await p.click('#next');
    await p.selectOption('#today', 'read_along');
    await p.selectOption('#lang', 'es');
    await p.fill('#passage', 'Una casa. La casa es azul.');
    await p.click('#recording-label');
  }, true);
  for (const mic of [false, true]) {
    site('class practice: recording with ' + (mic ? 'my voice' : 'Piper'), '/packets-class.html', async p => {
      await p.evaluate(() => sessionStorage.setItem('packets-class-passage/1',JSON.stringify({
        lang:'es',text:'Una casa. La casa es azul.',at:Date.now(),token:'1'.repeat(32)
      })));
      await p.goto(new URL('packets-read-along.html#class-passage',p.url()).href);
      await p.click('#class-passage-title');
      if (mic) await p.click('#class-mic');
    }, !mic);
  }
  site('class practice: choose students for a lesson', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#next');
    await p.click('#lesson-summary');
    await p.selectOption('#pick-group', 'isolation');
    const row = p.locator('.lesson-person').filter({hasText:'RedPanda'});
    await row.locator('summary').first().click();
    await row.locator('details details > summary').click();
  }, true);
  site('class practice: fix one student’s list', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#next');
    await p.selectOption('#today','math_ccc');
    await p.fill('#facts','2 + 3, 8 - 5');
    await p.click('#lesson-summary');
    const row = p.locator('.lesson-person').filter({hasText:'RedPanda'});
    await row.locator('summary').first().click();
    await row.getByRole('checkbox',{name:'Use different math facts for RedPanda'}).check();
    await row.locator('.lesson-targets').fill('2 + 2, 4 / 0');
    await p.click('#pick-done');
    await p.click('#make');
    await row.locator('textarea[aria-invalid=true]').waitFor();
  }, true);
  site('class practice: one vocabulary word with optional answers', '/packets-class.html', async p => {
    await p.click('#sample');
    await p.click('#next');
    await p.selectOption('#today','vocab_meaning');
    await p.fill('#words','sun');
    await p.click('#class-choice-tools summary');
    await p.fill('#class-choices','fish, hat');
  }, true);
  site('class practice: separate vocabulary choices', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#next');
    await p.selectOption('#today','vocab_meaning');
    await p.fill('#words','cat, dog, fish, sun');
    await p.click('#lesson-summary');
    const row = p.locator('.lesson-person').filter({hasText:'RedPanda'});
    await row.locator('summary').first().click();
    await row.getByRole('checkbox',{name:'Use different words for RedPanda'}).check();
    await row.locator('.lesson-targets').fill('cat, dog');
    await row.getByRole('button',{name:'Use 2 words from the class list'}).waitFor();
  }, true);
  site('class practice: fix a fact', '/packets-class.html', async (p) => {
    await p.click('#sample');
    await p.click('#next');
    await p.selectOption('#today','math_ccc');
    await p.fill('#facts','2 + 3, 7 / 0');
    await p.click('#make');
    await p.waitForSelector('#facts[aria-invalid=true]');
  }, true);
  const checkClassLessons = async p => {
    await p.click('#sample');
    await p.click('#next');
    await p.selectOption('#today','math_ccc');
    await p.fill('#facts','2 + 3, 9 - 6');
    await p.click('#make');
    await p.waitForSelector('#review:not([hidden])');
  };
  site('class practice: review versions', '/packets-class.html', async p => {
    await checkClassLessons(p);
    await p.locator('#versions > details > summary').first().click();
  }, true);
  site('class practice: save one student file', '/packets-class.html', async p => {
    await checkClassLessons(p);
    await p.click('#share');
    await p.click('#one-file > summary');
    await p.selectOption('#one-code','BlueFox');
  }, true);
  site('class practice: private QR for one student', '/packets-class.html', async p => {
    await checkClassLessons(p);
    await p.click('#share');
    await p.evaluate(() => {
      let id=0;
      window.AlloPacketClassMailbox.connect = async () => ({
        publish:async (lesson,expiresAt)=>({packId:'example-'+(++id),fragment:'#practice=demo'+id,expiresAt}),
        collect:async () => []
      });
    });
    await p.click('#connected > summary');
    await p.fill('#endpoint','https://example.test/mock');
    await p.fill('#owner','fictional');
    await p.click('#connect');
    await p.click('#publish');
    await p.getByRole('button',{name:'Show QR for BlueFox'}).click();
    await p.waitForSelector('#scan canvas');
  }, true);
  site('class practice: check connected returns during review', '/packets-class.html', async p => {
    const endpoint = 'https://example.test/mock';
    const mailboxHash = await p.evaluate(url => {
      window.AlloPacketClassMailbox.connect = async () => ({collect:async()=>[]});
      return window.AlloWordSoundsTakeHome.sha256(url).hex;
    },endpoint);
    const tracking = {kind:'alloflow-packets-assignment',version:1,mailboxHash,rows:[
      {packId:'PK-'+'a'.repeat(36),code:'Cedar01',focus:'isolation',total:4,expiresAt:new Date(Date.now()+86400000).toISOString()}
    ]};
    const [pick] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await pick.setFiles([...require('./packets_class_examples.cjs').classFiles(2),
      {name:'tracking.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(tracking))}]);
    await p.fill('#endpoint',endpoint);
    await p.fill('#owner','fictional');
    await p.click('#connect');
    await p.click('#progress-returns');
    await p.getByRole('button',{name:'Select suggestion for Cedar01'}).click();
    await p.click('#review-check-returns');
    await p.waitForSelector('#review-receipt:visible');
  }, true);
  site('class practice: save smaller ZIPs', '/packets-class.html', async p => {
    await checkClassLessons(p);
    await p.evaluate(() => {
      const kit = window.AlloPacketClassBuild, original = kit.downloads;
      kit.downloads = versions => original(versions, 1);
    });
    await p.click('#share');
    await p.click('#zip-groups > summary');
  }, true);
  site('class practice: only one recipient', '/packets-class.html', async p => {
    await p.click('#sample');
    await p.click('#next');
    await p.click('#lesson-summary');
    await p.selectOption('#pick-group', 'blending');
    await p.click('#pick-done');
    await p.selectOption('#today', 'math_ccc');
    await p.fill('#facts', '8 - 5');
    await p.click('#make');
    await p.click('#share');
    await p.waitForSelector('#download-one:visible');
  }, true);
  site('class practice: missing results', '/packets-class.html', async p => {
    await checkClassLessons(p);
    await p.click('#share');
    await p.click('#file-tracking > summary');
    await p.click('#file-dashboard');
    await p.click('#view-received');
    await p.waitForSelector('#no-returns:visible');
  }, true);
  site('class practice: saved return checklist', '/packets-class.html', async p => {
    const students = Array.from({length:10}, (_,i) => ({code:'Leaf' + i,profile:{focus:'math_ccc'}}));
    const saved = {kind:'alloflow-packets-class', version:1, defaults:{}, students,
      fileReturns:{version:1, created:Date.now(), rows:students.map(({code},i)=>({
        code, focus:'math_ccc', total:5, packetId:'pf-' + '1'.repeat(32), revision:'v1-p11111111', received:i < 4
      }))}};
    const [choose] = await Promise.all([p.waitForEvent('filechooser'),p.click('#reopen')]);
    await choose.setFiles({name:'teacher.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
    await p.waitForSelector('#returns .returned:visible');
  }, true);
  site('class practice: return to an incomplete link', '/packets-lesson.html', async (p) => {
    await p.waitForSelector('#again:not([hidden])');
  }, true);
  site('hub: proof open', '/packets.html', async (p) => { await p.locator('details.proof > summary').first().click(); }, true);
  site('about', '/packets-about.html', async () => {});
  site('about: proof open', '/packets-about.html', async (p) => { await p.locator('details.proof > summary').first().click(); }, true);
  site('it', '/packets-it.html', async () => {}, true);
  // Word Sounds maker
  const make1 = async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); };
  site('make: step 1', '/packets-make.html', make1, true);
  const make2 = async (p) => { await make1(p); await pickFirst(p, '#strands'); await p.click('#next-1'); await p.waitForSelector('#step-2:not([hidden])', { timeout: 8000 }); };
  site('make: step 2', '/packets-make.html', make2);
  site('make: step 2, word list open', '/packets-make.html', async (p) => { await make2(p); await p.evaluate(() => document.querySelectorAll('#step-2 details:not([hidden])').forEach((d) => { d.open = true; })); });
  site('make: step 2, phoneme bank open', '/packets-make.html', async (p) => {
    await make2(p);
    await p.waitForSelector('#pick-chips button.chip-edit', { timeout: 8000 });
    await p.locator('#pick-chips button.chip-edit').first().click();
    await p.waitForSelector('[data-wp="change-sounds"]:not([disabled])', { timeout: 8000 });
    await p.locator('[data-wp="change-sounds"]').first().click();
    await p.waitForSelector('[data-wp="add-sound-toggle"]', { timeout: 8000 });
    await p.locator('[data-wp="add-sound-toggle"]').first().click();
    await p.waitForSelector('[data-wp="phoneme-bank"]:not([hidden])', { timeout: 8000 });
  }, true);
  const make3 = async (p) => { await make2(p); await wait(p, 600); await p.click('#next-2'); await p.waitForSelector('#step-3:not([hidden])', { timeout: 8000 }); await p.waitForSelector('#save:not([hidden])', { timeout: 60000 }); };
  site('make: step 3, file ready', '/packets-make.html', make3);
  site('make: step 3, options open', '/packets-make.html', async (p) => { await make3(p); await p.evaluate(() => document.querySelectorAll('#step-3 details:not([hidden]), #about-page').forEach((d) => { d.open = true; })); }, true);
  // Check maker
  const check1 = async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); };
  site('check: step 1', '/packets-check.html', check1);
  const check2 = async (p) => { await check1(p); await p.locator('#checks label').first().click(); await p.click('#next-1'); await p.waitForSelector('#step-2:not([hidden])', { timeout: 8000 }); await p.locator('#grades label').first().click(); await wait(p, 200); };
  site('check: step 2', '/packets-check.html', check2);
  site('check: step 2, options open', '/packets-check.html', async (p) => { await check2(p); await p.evaluate(() => document.querySelectorAll('#step-2 details:not([hidden]), #about-page').forEach((d) => { d.open = true; })); }, true);
  site('check: step 2, untimed chosen', '/packets-check.html', async (p) => { await check2(p); await p.click('#untimed-box > summary'); await p.locator('label').filter({ has: p.locator('#f-untimed') }).click(); await wait(p, 200); });
  site('check: step 2, own problems', '/packets-check.html', async (p) => { await check1(p); await p.locator('#checks label').last().click(); await p.click('#next-1'); await p.waitForSelector('#step-2:not([hidden])'); await p.fill('#f-problems', '7+8, 12-5, 6x4, 20/0'); await wait(p, 500); });
  const check3 = async (p) => { await check2(p); await p.click('#next-2'); await p.waitForSelector('#save:not([hidden])', { timeout: 30000 }); };
  site('check: step 3, file ready', '/packets-check.html', check3);
  site('check: step 3, saved', '/packets-check.html', async (p) => { await check3(p); await p.evaluate(() => { const a = document.getElementById('after-save'); if (a) a.hidden = false; document.querySelectorAll('#step-3 details').forEach((d) => { d.open = true; }); }); }, true);
  // Math fact practice maker
  const mp1 = async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); };
  site('math practice: step 1', '/packets-math-practice.html', mp1);
  const mp2 = async (p) => { await mp1(p); await pickFirst(p, '#kinds'); await wait(p, 200); if (await p.locator('#sets input').count()) await pickFirst(p, '#sets'); await p.click('#next-1'); await p.waitForSelector('#step-2:not([hidden])', { timeout: 8000 }); };
  site('math practice: step 2', '/packets-math-practice.html', mp2);
  site('math practice: step 3, file ready', '/packets-math-practice.html', async (p) => { await mp2(p); await pickFirst(p, '#methods'); await p.click('#next-2'); await p.waitForSelector('#save:not([hidden])', { timeout: 30000 }); await p.evaluate(() => document.querySelectorAll('#step-3 details, #about-page').forEach((d) => { d.open = true; })); }, true);
  // Vocabulary maker
  const v1 = async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 30000 }); };
  site('vocab: step 1', '/packets-vocab.html', v1);
  const v2 = async (p) => { await v1(p); await p.fill('#f-words', 'habitat, predator, prey, cell, adapt'); await wait(p, 300); await p.click('#next-1'); await p.waitForSelector('#step-2:not([hidden])', { timeout: 30000 }); await wait(p, 500); };
  site('vocab: step 2, meanings', '/packets-vocab.html', v2, true);
  const v3 = async (p) => { await v2(p); await p.click('#next-2'); await p.waitForSelector('#step-3:not([hidden])', { timeout: 8000 }); await wait(p, 500); };
  site('vocab: step 3', '/packets-vocab.html', v3);
  site('vocab: step 3, check chosen, options open', '/packets-vocab.html', async (p) => { await v3(p); await p.evaluate(() => { const d = document.getElementById('mode-choices'); if (d) d.open = true; }); const radios = p.locator('#modes label'); if (await radios.count() > 1) await radios.nth(1).click(); await wait(p, 600); await p.evaluate(() => document.querySelectorAll('#step-3 details, #about-page').forEach((d) => { d.open = true; })); }, true);
  // Results
  site('RTI: study setup', '/packets-rti.html', async p => {
    await p.waitForSelector('#measure option[value="maze"]', { state: 'attached' });
  }, true);
  site('RTI: sample local norms', '/packets-rti.html', async p => {
    await p.click('#demo');
    await p.click('#rti-tab-norms');
    await p.waitForSelector('#summary table');
  }, true);
  site('RTI: intervention review', '/packets-rti.html', async p => {
    await p.click('#demo');
    await p.click('#rti-tab-interventions');
    await p.waitForSelector('#progress .chart');
  }, true);
  site('RTI: evidence summary', '/packets-rti.html', async p => {
    await p.click('#demo');
    await p.click('#rti-tab-exports');
    await p.click('#analyze');
    await p.waitForSelector('#research .chart');
  }, true);
  site('results: empty', '/packets-results.html', async (p) => { await p.waitForSelector('#state-empty'); });
  const r1 = async (p) => { await p.click('#samples'); await p.waitForSelector('#state-check:not([hidden]), #state-results:not([hidden])', { timeout: 15000 }); };
  site('results: samples read', '/packets-results.html', r1);
  const r2 = async (p) => { await r1(p); if (await p.locator('#show-results').filter({ visible: true }).count()) await p.click('#show-results'); await p.waitForSelector('#state-results:not([hidden])', { timeout: 15000 }); await wait(p, 300); };
  site('results: group', '/packets-results.html', r2, true);
  site('results: one student', '/packets-results.html', async (p) => { await r2(p); await p.locator('#group-table .name-link').first().click(); await p.waitForSelector('#view-learner:not([hidden])', { timeout: 8000 }); await wait(p, 300); }, true);
  site('results: private class review', '/packets-results.html', async (p) => {
    await r2(p);
    if (await p.locator('#triage-tab-exports').filter({ visible: true }).count()) await p.click('#triage-tab-exports');
    await p.click('#class-review-fold > summary');
    await p.waitForSelector('[data-cr-action="sync"]', { timeout: 8000 });
    await p.click('[data-cr-action="sync"]');
    await wait(p, 300);
  }, true);
  site('teacher-kit: start here', '/teacher-kit/index.html', async (p) => {
    await p.waitForSelector('#status', { timeout: 8000 });
    await wait(p, 200);
  }, true);
  // Verify, open, pictures
  site('verify: empty', '/packets-verify.html', async () => {});
  site('verify: a check file', '/packets-verify.html', async (p, gen) => { await p.setInputFiles('#files', path.join(gen.dir, 'check-mc.html')); await p.waitForSelector('#reports:not([hidden])', { timeout: 15000 }); await wait(p, 800); await p.evaluate(() => document.querySelectorAll('#reports details').forEach((d, i) => { if (i < 3) d.open = true; })); }, true);
  site('verify: a practice file', '/packets-verify.html', async (p, gen) => { await p.setInputFiles('#files', path.join(gen.dir, 'ws-pictures.html')); await p.waitForSelector('#reports:not([hidden])', { timeout: 15000 }); await wait(p, 800); });
  site('open: empty', '/packets-open.html', async () => {});
  const o1 = async (p, gen) => { await p.setInputFiles('#file', path.join(gen.dir, 'vocab.html')); await p.waitForSelector('#found:not([hidden])', { timeout: 15000 }); await wait(p, 300); };
  site('open: a file loaded', '/packets-open.html', o1, true);
  site('open: the file running', '/packets-open.html', async (p, gen) => { await o1(p, gen); await p.click('#start'); await p.waitForSelector('#run:not([hidden])', { timeout: 8000 }); await wait(p, 1500); });
  site('pictures: start', '/packets-pictures.html', async () => {});
  site('pictures: a picture chosen', '/packets-pictures.html', async (p) => {
    await p.fill('#word', 'cat');
    const png = path.join(os.tmpdir(), 'a11y-cat.png');
    fs.writeFileSync(png, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64'));
    await p.setInputFiles('#file', png); await wait(p, 1200);
  }, true);
  // Symbol Runner maker
  const sr1 = async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); };
  site('symbol runner: step 1', '/packets-symbol-runner.html', sr1);
  const sr2 = async (p) => { await sr1(p); await p.click('#sr-next-1'); await p.waitForSelector('#step-2:not([hidden])', { timeout: 8000 }); };
  site('symbol runner: step 2', '/packets-symbol-runner.html', sr2);
  site('symbol runner: step 2, options open', '/packets-symbol-runner.html', async (p) => { await sr2(p); await p.evaluate(() => document.querySelectorAll('#step-2 details:not([hidden])').forEach((d) => { d.open = true; })); });
  const sr3 = async (p) => { await sr2(p); await p.click('#sr-next-2'); await p.waitForSelector('#step-3:not([hidden])', { timeout: 8000 }); await p.waitForSelector('#sr-save-html:not([disabled])', { timeout: 30000 }); };
  site('symbol runner: step 3, file ready', '/packets-symbol-runner.html', sr3);
  site('symbol runner: step 3, options open', '/packets-symbol-runner.html', async (p) => { await sr3(p); await p.evaluate(() => document.querySelectorAll('#step-3 details:not([hidden]), #about-page').forEach((d) => { d.open = true; })); }, true);
  // Read-along maker
  const ra1 = async (p) => { await p.waitForSelector('#f-text', { timeout: 15000 }); };
  site('read along: empty', '/packets-read-along.html', ra1);
  const ra2 = async (p) => { await ra1(p); await p.fill('#f-title', 'The kite'); await p.fill('#f-text', 'The kite sailed over the trees. Mia looked for it all afternoon.'); await p.waitForSelector('#save:not([hidden])', { timeout: 15000 }); await wait(p, 300); };
  site('read along: passage entered, silent ready', '/packets-read-along.html', ra2);
  site('read along: options open', '/packets-read-along.html', async (p) => { await ra2(p); await p.evaluate(() => document.querySelectorAll('main details:not([hidden]), footer details:not([hidden]), #about-page').forEach((d) => { d.open = true; })); }, true);
  // Present & print word cards
  site('present export: start', '/packets-present-export.html', async (p) => { await p.waitForSelector('#pe-word-source', { timeout: 15000 }); await wait(p, 300); });
  site('present export: options open', '/packets-present-export.html', async (p) => { await p.waitForSelector('#pe-word-source', { timeout: 15000 }); await p.evaluate(() => document.querySelectorAll('main details:not([hidden]), footer details:not([hidden]), #about-page').forEach((d) => { d.open = true; })); }, true);
  // Voice recorder / studio
  site('voice: empty', '/packets-voice.html', async (p) => { await p.waitForSelector('#f-words', { timeout: 15000 }); });
  site('voice: words entered', '/packets-voice.html', async (p) => { await p.waitForSelector('#f-words', { timeout: 15000 }); await p.fill('#f-words', 'cat, habitat, sun'); await wait(p, 400); }, true);
// 2026-11-23: meanings handed over by the vocabulary maker (packets_voice_meanings.js): the word steps hidden, the list shown.
site('voice: meanings handed over', '/packets-voice.html#meanings=' + encodeURIComponent(JSON.stringify(['The natural place where a living thing gets what it needs', 'If something is ___, it is on fire'])), async (p) => { await p.waitForSelector('.voice-row-meaning', { timeout: 15000 }); await wait(p, 300); }, true);
  // Vocab lookup
  site('vocab lookup: start', '/packets-vocab-lookup.html', async (p) => { await p.waitForSelector('#word', { timeout: 15000 }); });
  site('vocab lookup: proof open', '/packets-vocab-lookup.html', async (p) => { await p.waitForSelector('#word', { timeout: 15000 }); await p.locator('details.proof > summary').first().click(); }, true);
  // Send feedback (2026-11-23): the empty page, and a message cleaned in the box "What will be sent". Not named "feedback": a state with that
  // word in its name is taken for an answer-feedback screen and must announce one (see the live check in main()).
  site('send a note: start', '/packets-feedback.html', async (p) => { await p.waitForSelector('#fb-message', { timeout: 15000 }); });
  site('send a note: a message cleaned, ready to send', '/packets-feedback.html#from=packets-make', async (p) => {
    await p.waitForSelector('#fb-message', { timeout: 15000 });
    await p.check('input[name="fb-kind"][value="broken"]');
    await p.fill('#fb-message', 'Jordan could not hear the sounds on our Chromebook. Call me at 207-555-0134.');
    await p.check('#fb-read');
    await wait(p, 300);
  }, true);
  // Collect by sealed QR (2026-11-23: this page had no state, so it passed by being absent).
  site('qr: start', '/packets-qr.html', async (p) => { await p.waitForSelector('#unlock-password', { timeout: 15000 }); });
  site('qr: proof open', '/packets-qr.html', async (p) => { await p.waitForSelector('#unlock-password', { timeout: 15000 }); await p.locator('details.proof > summary').first().click(); });
  site('qr: sample key, three sample results collected', '/packets-qr.html', async (p) => {
    await p.waitForSelector('#demo-start', { timeout: 15000 });
    await p.click('#demo-start'); await p.click('#demo-unlock');
    await p.waitForSelector('#collected-body tr', { timeout: 8000 });
    await p.evaluate(() => document.querySelectorAll('#collected-body details').forEach((d) => { d.open = true; }));
  }, true);
  site('qr: own key, a file attached, a warning shown', '/packets-qr.html', async (p, gen) => {
    await p.waitForSelector('#qr-keyfile-fold > summary', { timeout: 15000 });
    await p.click('#qr-keyfile-fold > summary');
    await p.waitForSelector('#make-key', { timeout: 15000 });
    await p.click('#make-key');
    await p.setInputFiles('#seal-files', path.join(gen.dir, 'check-mc.html'));
    await p.waitForSelector('#seal-results:not([hidden])', { timeout: 15000 });
    await p.click('#clear-key');
    await wait(p, 300);
  }, true);
  // Try / Preview page
  site('try: no preview', '/packets-try.html', async (p) => { await p.waitForSelector('#try-problem:not([hidden])', { timeout: 8000 }); }, true);
  site('try: a file running', '/packets-about.html', async (p, gen) => {
    const html = fs.readFileSync(path.join(gen.dir, 'vocab.html'), 'utf8');
    const holder = await p.context().newPage();
    await holder.goto(p.url(), { waitUntil: 'load' });
    const blobUrl = await holder.evaluate((text) => URL.createObjectURL(new Blob([text], { type: 'text/html' })), html);
    await p.goto(new URL('/packets-try.html#' + blobUrl, p.url()).href, { waitUntil: 'load' });
    await p.waitForSelector('iframe', { timeout: 15000 });
    await wait(p, 1500);
  });
  // 2026-11-24: Wave 2-5 zero-AI makers and libraries (covers all 10 new packets*.html pages, Light + Dark).
  site('choice: step 1', '/packets-choice.html', async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); }, true);
  site('maze: step 1, bands', '/packets-maze.html', async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); }, true);
  site('maze: step 2, blank editor', '/packets-maze.html', async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); await p.click('#next-1'); await p.waitForSelector('#step-2:not([hidden])', { timeout: 8000 }); });
  site('manipulatives: step 1', '/packets-manipulatives.html', async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); }, true);
  site('stem lab: step 1', '/packets-stem-lab.html', async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); }, true);
  // 2026-11-29: the screens the day's changes are on, which no state opened: step 1 with Check chosen (the Read aloud
  // box, on by default for non-reading skills) and the last step (the Show QR code at end switch).
  for (const [label, url] of [['life skills', '/packets-life-skills.html'], ['manipulatives', '/packets-manipulatives.html'], ['stem lab', '/packets-stem-lab.html'], ['choice', '/packets-choice.html']]) {
    // (Choice shows its Practice or check switch only for some activity kinds, so only its last step is opened.)
    if (label !== 'choice') site(label + ': maker check chosen', url, async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); if (label === 'stem lab') { const drawer = p.locator('#stem-teacher-drawer'); if (await drawer.count() && !(await drawer.evaluate((el) => el.open))) await p.click('#stem-teacher-drawer > summary'); } await p.check('input[name="mode"][value="probe"]'); await p.waitForSelector('#f-check-read-aloud', { state: 'visible', timeout: 8000 }); }, true);
    site(label + ': maker last step', url, async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); await p.click('#next-1'); await p.waitForSelector('#step-2:not([hidden])', { timeout: 8000 }); await p.click('#next-2'); await p.waitForSelector('#step-3:not([hidden])', { timeout: 15000 }); await wait(p, 600); }, true);
  }
  site('life skills: step 1', '/packets-life-skills.html', async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); }, true);
  site('aac: step 1', '/packets-aac.html', async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); });
  site('aac: step 2, tile editor', '/packets-aac.html', async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); await p.click('#next-1'); await p.waitForSelector('#step-2:not([hidden])', { timeout: 8000 }); }, true);
  site('sel: step 1', '/packets-sel.html', async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); }, true);
  site('playlist: step 1', '/packets-playlist.html', async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); }, true);
  site('packs: pathways open', '/packets-packs.html', async (p) => { await p.waitForSelector('#packs-grid .pack-card', { timeout: 15000 }); await p.click('#scope-pathways > summary'); await wait(p, 150); }, true);
  site('compile: sample compiled', '/packets-compile.html', async (p) => { await p.waitForSelector('#step-1:not([hidden])', { timeout: 15000 }); const s = p.locator('[data-sample]').first(); if (await s.count()) { await s.click(); await wait(p, 250); } }, true);
  // 2026-11-27 (Item 2.9): Adaptive Sound Skills Check and How sound skills grow guide (Light + Dark).
  site('sound check: setup', '/packets-sound-check.html', async (p) => { await p.waitForSelector('#sc-begin', { timeout: 15000 }); }, true);
  site('sound check: active question', '/packets-sound-check.html', async (p) => { await p.waitForSelector('#sc-begin', { timeout: 15000 }); await p.selectOption('#sc-adj', 'Alpine'); await p.selectOption('#sc-animal', 'Otter'); await p.click('#sc-begin'); await p.waitForSelector('#sc-run:not([hidden])', { timeout: 8000 }); }, true);
  site('sound skills guide: main', '/packets-sound-skills-guide.html', async (p) => { await p.waitForSelector('#main h1', { timeout: 15000 }); }, true);
  // 2026-11-28: Adaptive Word Reading Check (CAT) (Light + Dark).
  site('cat: setup', '/packets-cat.html', async (p) => { await p.waitForSelector('#cat-begin:not([disabled])', { timeout: 15000 }); }, true);
  site('cat: active question', '/packets-cat.html', async (p) => { await p.waitForSelector('#cat-begin:not([disabled])', { timeout: 15000 }); await p.selectOption('#cat-adj', 'Alpine'); await p.selectOption('#cat-animal', 'Otter'); await p.click('#cat-begin'); await p.waitForSelector('#cat-run:not([hidden])', { timeout: 8000 }); }, true);
  // 2026-12-07 (Wave 164): Literacy CBM check maker (Light + Dark).
  site('literacy cbm: main', '/packets-literacy-cbm.html', async (p) => { await p.waitForSelector('#main h1', { timeout: 15000 }); }, true);
  // 2026-12-13 (Wave 6): Cover remaining Packets pages (District Setup, Drive, Math Studio, Math Teach, Research).
  site('district setup: default', '/packets-district-setup.html', async (p) => { await p.waitForSelector('#ds-download-config', { timeout: 15000 }); }, true);
  site('district setup: oauth and preview open', '/packets-district-setup.html', async (p) => {
    await p.waitForSelector('#ds-mode-c', { timeout: 15000 });
    await p.locator('label').filter({ has: p.locator('#ds-mode-c') }).click();
    await p.waitForSelector('#ds-oauth-wrap:not([hidden])', { timeout: 8000 });
    await p.click('#ds-json-fold > summary');
    await wait(p, 150);
  }, true);
  site('drive: start', '/packets-drive.html', async (p) => { await p.waitForSelector('#drive-connect', { timeout: 15000 }); }, true);
  site('drive: portal and readiness open', '/packets-drive.html', async (p) => {
    await p.waitForSelector('#domain-portal-wizard > summary', { timeout: 15000 });
    await p.click('#domain-portal-wizard > summary');
    await p.click('#readiness-panel > summary');
    await wait(p, 150);
  }, true);
  site('math studio: main', '/packets-math-studio.html', async (p) => { await p.waitForSelector('#main h1', { timeout: 15000 }); }, true);
  site('math teach: setup', '/packets-math-teach.html', async (p) => { await p.waitForSelector('#mt-start', { timeout: 15000 }); }, true);
  site('math teach: live teaching', '/packets-math-teach.html', async (p) => {
    await p.waitForSelector('#mt-start', { timeout: 15000 });
    await p.click('#mt-start');
    await p.waitForSelector('#mt-live:not([hidden])', { timeout: 8000 });
    await wait(p, 150);
  }, true);
  site('math teach: session complete', '/packets-math-teach.html', async (p) => {
    await p.waitForSelector('#mt-start', { timeout: 15000 });
    await p.click('#mt-start');
    await p.waitForSelector('#mt-live:not([hidden])', { timeout: 8000 });
    await p.click('#mt-finish-early');
    await p.waitForSelector('#mt-done:not([hidden])', { timeout: 8000 });
    await wait(p, 150);
  }, true);
  site('research: main', '/packets-research.html', async (p) => { await p.waitForSelector('#main h1', { timeout: 15000 }); }, true);
  site('vocab teach: setup', '/packets-vocab-teach.html', async (p) => { await p.waitForSelector('#vt-start', { timeout: 15000 }); }, true);
  // 2026-12-13 (Pilot Readiness): Cover all 15 live-teaching, planning, and quiz-export pages (Light + Dark).
  for (const [label, url, startSel, liveSel] of [
    ['area model teach', '/packets-area-model-teach.html', '#am-start', '#am-live'],
    ['balance teach', '/packets-balance-teach.html', '#bs-start', '#bs-live'],
    ['chain teach', '/packets-chain-teach.html', '#wc-start', '#wc-live'],
    ['fluency teach', '/packets-fluency-teach.html', '#ft-start', '#ft-live'],
    ['fraction teach', '/packets-fraction-teach.html', '#fr-start', '#fr-live'],
    ['lesson block', '/packets-lesson-block.html', '#lb-start', '#lb-live'],
    ['morphology teach', '/packets-morphology-teach.html', '#mt-start', '#mt-live'],
    ['number line teach', '/packets-number-line-teach.html', '#nl-start', '#nl-live'],
    ['place value teach', '/packets-place-value-teach.html', '#pv-start', '#pv-live'],
    ['sentence teach', '/packets-sentence-teach.html', '#se-start', '#se-live'],
    ['spelling teach', '/packets-spelling-teach.html', '#st-start', '#st-live'],
    ['time teach', '/packets-time-teach.html', '#tm-start', '#tm-live'],
    ['word problem teach', '/packets-word-problem-teach.html', '#wp-start', '#wp-live'],
  ]) {
    site('pilot ' + label + ': setup', url, async (p) => { await p.waitForSelector(startSel, { timeout: 15000 }); }, true);
    site('pilot ' + label + ': live', url, async (p) => {
      await p.waitForSelector(startSel, { timeout: 15000 });
      await p.click(startSel);
      await p.waitForSelector(liveSel + ':not([hidden])', { timeout: 8000 });
      await wait(p, 150);
    }, true);
  }
  site('pilot quiz export: main', '/packets-quiz-export.html', async (p) => { await p.waitForSelector('#main h1', { timeout: 15000 }); }, true);
  site('pilot week planner: main', '/packets-week-planner.html', async (p) => { await p.waitForSelector('#main h1', { timeout: 15000 }); }, true);
  site('pilot week planner: add group open', '/packets-week-planner.html', async (p) => {
    await p.waitForSelector('#wk-add-fold > summary', { timeout: 15000 });
    await p.click('#wk-add-fold > summary');
    await p.waitForSelector('#wk-add-btn', { state: 'visible', timeout: 8000 });
  }, true);
  site('math routines: main', '/packets-math-routines.html', async (p) => {
    await p.waitForSelector('#mr-start', { timeout: 15000 });
  }, true);
  site('math routines: mix open', '/packets-math-routines.html', async (p) => {
    await p.waitForSelector('#mr-mix > summary', { timeout: 15000 });
    await p.click('#mr-mix > summary');
    await p.waitForSelector('#mr-mix-start', { state: 'visible', timeout: 8000 });
  }, true);
  site('math routines: live lesson', '/packets-math-routines.html', async (p) => {
    await p.waitForSelector('#mr-start', { timeout: 15000 });
    await p.click('#mr-start');
    await p.waitForSelector('#mr-board:not([hidden])', { timeout: 8000 });
    await wait(p, 150);
  }, true);
  site('story trail: main', '/packets-story-trail.html', async (p) => {
    await p.waitForSelector('#main', { timeout: 15000 });
    await wait(p, 150);
  }, true);
  for (const [name, url, selector] of [
    ['math hub', '/packets-math.html', '#mh-title'],
    ['literacy hub', '/packets-literacy.html', '#lh-title'],
    ['comprehension', '/packets-comprehension.html', '#main h1'],
    ['grammar', '/packets-grammar.html', '#main h1'],
    ['morphology', '/packets-morphology.html', '#main h1'],
    ['guided reading', '/packets-pathway.html', '#pw-title'],
    ['guided math', '/packets-math-pathway.html', '#mpw-title'],
    ['reading plans', '/packets-reading-plan.html', '#main h1'],
    ['my progress', '/packets-my-progress.html', '#main h1'],
    ['district console', '/packets-district-console.html', '#dc-title'],
    ['typing', '/packets-typing.html', '#typing-host-bar'],
    ['adult study', '/pae-study.html', '#stage h1'],
    ['adult library', '/pae-library.html', '#title'],
    ['AlloPedia', '/allopedia-k3.html', '#allopedia-standalone .ap-title'],
  ]) {
    site('learning tools: ' + name, url, async (p) => {
      await p.waitForSelector(selector, { timeout: 15000 });
    }, true);
  }
  site('learning tools: adult study dashboard', '/pae-study.html', async (p) => {
    await p.click('#foot a.library');
    await p.waitForSelector('#title');
    await p.hover('.pae-gp-path-card.is-selected');
  }, true);
  site('learning tools: adult study in Arabic', '/pae-study.html', async (p) => {
    await p.click('[data-do="language:ar"]');
    await p.click('[data-do="goal:english"]');
    await p.waitForSelector('html[dir="rtl"] .learning');
    await p.click('#gr-launch-btn');
    await p.waitForSelector('#step-line[lang="ar"]');
  }, true);
  site('learning tools: adult library current day', '/pae-library.html?theme=contrast', async (p) => {
    await p.click('.pae-gp-cta-btn');
    await p.waitForSelector('.pae-gp-runner-title:focus');
    await p.hover('.pae-gp-day-btn.is-current');
  });
  site('learning tools: adult library answer feedback', '/pae-library.html?theme=night', async (p) => {
    await p.locator('.pae-gp-step-dot').nth(2).click();
    await p.waitForSelector('.pae-gp-step-title:focus[aria-describedby]');
    await p.evaluate(probeLiveStart);
    await p.locator('.pae-gp-choice-btn').first().press('Space');
    await p.waitForSelector('.pae-gp-choice-btn:focus[aria-pressed="true"]');
    await p.waitForSelector('.pae-gp-quiz-feedback:not(:empty)');
  });
  site('learning tools: adult library expanded practice', '/pae-library.html?theme=night', async (p) => {
    await p.locator('.pae-gp-path-card').nth(1).click();
    await p.waitForSelector('.pae-gp-path-card.is-selected:focus');
    await p.locator('.pae-gp-details > summary').first().click();
    await p.waitForSelector('.pae-gp-details[open]');
  });
  site('learning tools: typing correction', '/packets-typing.html', async (p) => {
    await p.click('#typing-app-root [data-tp-primary]');
    const capture = p.locator('#tp-typing-capture');
    await capture.waitFor({ state: 'attached' });
    const target = await p.locator('#tp-target-transcript span').first().textContent();
    await capture.press(target.charAt(0).toLowerCase() === 's' ? 'a' : 's');
    await p.waitForSelector('#tp-typing-capture[aria-invalid="true"][aria-errormessage="tp-mistake-feedback"]', { state: 'attached' });
    await p.waitForSelector('#tp-mistake-feedback');
  }, true);
  site('learning tools: typing keyboard reader', '/packets-typing.html', async (p) => {
    await p.focus('#tp-host-zen-btn');
    // Follow actual Tab order, including options revealed by the host.
    for (const id of ['udl-comfort-bar', 'gr-launch-btn']) {
      const selector = id === 'udl-comfort-bar' ? '#udl-comfort-bar > summary:focus' : '#gr-launch-btn:focus';
      for (let i = 0; i < 24 && !await p.locator(selector).count(); i++) await p.keyboard.press('Tab');
      if (!await p.locator(selector).count()) throw new Error('Tab did not reach ' + id);
      await p.keyboard.press('Enter');
    }
    await p.waitForSelector('#gr-category-select:focus');
  }, true);
  site('learning tools: selected STEM subject', '/packets-stem-suite.html', async (p) => {
    await p.setViewportSize({ width: 320, height: 760 });
    const filter = p.locator('.suite-filter-btn[data-subject="math"]');
    await filter.click();
    await p.waitForSelector('.suite-filter-btn[data-subject="math"][aria-pressed="true"]');
    await filter.hover();
  }, true);
  site('learning tools: reduced motion contrast', '/packets-calculus.html', async (p) => {
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.waitForSelector('#stem-standalone-root > *');
    await p.evaluate(() => {
      const header = document.querySelector('header.top');
      const link = header.querySelector('.top-link');
      // Read both color pairs in the same frame as the preference change.
      const previous = getComputedStyle(header).backgroundColor;
      window.AlloPacketUdl.setPref('hc', true);
      const colors = [getComputedStyle(header).backgroundColor, getComputedStyle(link).color];
      if ([header, link].some(el => el.getAnimations().some(a => /^(background-)?color$/.test(a.transitionProperty)))) {
        throw new Error('Color transition during reduced motion from ' + previous + ' to ' + colors.join(', '));
      }
    });
  });
  site('learning tools: selected pilot role', '/packets-pilot-kit.html', async (p) => {
    await p.hover('.pilot-role-btn[aria-pressed="true"]');
  });
  site('learning tools: selected pilot comparison in high contrast', '/packets-pilot-kit.html', async (p) => {
    await p.evaluate(() => window.AlloPacketUdl.setPref('hc', true));
    await p.hover('.pilot-tab-btn[aria-pressed="true"]');
  });
  site('learning tools: AlloPedia in Arabic', '/allopedia-k3.html', async (p) => {
    await p.waitForSelector('select[data-setting="lang"]', { timeout: 15000 });
    await p.selectOption('select[data-setting="lang"]', 'ar');
    await p.waitForSelector('#allopedia-standalone [dir="rtl"]', { timeout: 8000 });
  }, true);
  site('learning tools: typing teacher setup', '/packets-typing.html', async (p) => {
    await p.waitForSelector('#tp-teacher-link-builder > summary', { timeout: 15000 });
    await p.click('#tp-teacher-link-builder > summary');
    await p.waitForSelector('#tp-b-student', { state: 'visible', timeout: 8000 });
  }, true);
  // 2026-12-30 (90-page parity + Wave 2 blind a11y): cover all restored secondary math, studios, projector, desk cards, STEM suite, pilot kit & VPATs.
  site('parity 90: secondary math setup', '/packets-math-secondary.html', async (p) => {
    await p.waitForSelector('#ms-present-board', { timeout: 15000 });
  }, true);
  site('parity 90: secondary math classroom board', '/packets-math-secondary.html', async (p) => {
    await p.waitForSelector('#ms-present-board', { timeout: 15000 });
    await p.click('#ms-present-board');
    await p.waitForSelector('#ms-board-panel:not([hidden])', { timeout: 8000 });
    await p.evaluate(() => { const d = document.querySelector('#ms-board-visual details.math-model-table-disclosure'); if (d) d.open = true; });
  }, true);
  site('parity 90: math placement setup', '/packets-math-placement.html', async (p) => {
    await p.waitForSelector('#mp-start-live', { timeout: 15000 });
  }, true);
  site('parity 90: math placement live check', '/packets-math-placement.html', async (p) => {
    await p.waitForSelector('#mp-start-live', { timeout: 15000 });
    await p.click('#mp-start-live');
    await p.waitForSelector('#mp-run:not([hidden])', { timeout: 8000 });
    await p.evaluate(() => { const d = document.querySelector('#mp-run-visual details.math-model-table-disclosure'); if (d) d.open = true; });
  }, true);
  for (const [label, url, startSel, liveSel] of [
    ['geom teach', '/packets-geom-teach.html', '#gm-start', '#gm-live'],
    ['data teach', '/packets-data-teach.html', '#dt-start', '#dt-live'],
    ['coord teach', '/packets-coord-teach.html', '#cp-start', '#cp-live'],
    ['ratio teach', '/packets-ratio-teach.html', '#rt-start', '#rt-live'],
  ]) {
    site('parity 90: ' + label + ' setup', url, async (p) => { await p.waitForSelector(startSel, { timeout: 15000 }); }, true);
    site('parity 90: ' + label + ' live', url, async (p) => {
      await p.waitForSelector(startSel, { timeout: 15000 });
      await p.click(startSel);
      await p.waitForSelector(liveSel + ':not([hidden])', { timeout: 8000 });
      await wait(p, 150);
    }, true);
  }
  for (const [label, url] of [
    ['projector', '/packets-projector.html'],
    ['desk cards', '/packets-desk-cards.html'],
    ['stem suite', '/packets-stem-suite.html'],
    ['pilot kit', '/packets-pilot-kit.html'],
    ['vpat', '/packets-vpat.html'],
    ['typing vpat', '/packets-typing-vpat.html'],
  ]) {
    site('parity 90: ' + label, url, async (p) => { await p.waitForSelector('#main h1', { timeout: 15000 }); }, true);
  }
  for (const [label, url] of [
    ['graphcalc', '/packets-graphcalc.html'],
    ['algebra', '/packets-algebra.html'],
    ['stats', '/packets-stats.html'],
    ['calculus', '/packets-calculus.html'],
    ['optics', '/packets-optics.html'],
    ['magnetism', '/packets-magnetism.html'],
    ['physics', '/packets-physics.html'],
    ['chemistry', '/packets-chemistry.html'],
    ['genetics', '/packets-genetics.html'],
    ['dna', '/packets-dna.html'],
  ]) {
    site('stem 90: ' + label, url, async (p) => {
      await p.waitForSelector('#stem-standalone-root > *', { timeout: 15000 });
      await wait(p, 250);
    }, true);
  }
  site('story trail: cave practice', '/packets-story-trail.html', async (p) => {
    await p.click('[data-st-setting="cave"]');
    await p.click('[data-st-action="start-trail"]');
    const stage = p.locator('.st-stage[data-st-world="cave"]');
    await stage.locator('[data-st-choice]').first().waitFor();
    // In a listening activity the first clue can start as audio only.
    const reveal = stage.locator('[data-st-toggle-prompt]');
    if (await stage.locator('.st-prompt[hidden]').count()) await reveal.click();
    await stage.locator('.st-prompt').waitFor();
  }, true);
  site('learning tools: quiz bank', '/packets-quiz-export.html', async (p) => {
    await p.click('#qe-bank > summary');
    await p.waitForSelector('#qe-bank-subject', { timeout: 10000 });
  }, true);
  site('learning tools: district evidence', '/packets-district-console.html', async (p) => {
    await p.click('#dc-load-demo');
    await p.locator('[data-inspect-student]').first().click();
    await p.click('#dc-student-drawer .af-iep details > summary');
    await p.waitForSelector('#dc-student-drawer .af-iep textarea');
  }, true);
  site('learning tools: district pilot export', '/packets-district-console.html', async (p) => {
    await p.click('#dc-load-demo');
    await p.focus('#dc-exec-tab-triage');
    await p.keyboard.press('End');
    await p.waitForSelector('#dc-exec-tab-rollup[aria-selected="true"]');
    await p.waitForSelector('#dc-panel-growth .af-pilot');
  }, true);
  return S;
}

function fileStates(gen) {
  const S = [];
  const f = (name, key, steps) => S.push({ name, url: '/__gen/' + gen.files[key].file, steps, isFile: true, dark: true, key });
  // Practice files: start, each activity's first question (the file's own "continue" from a kept place), a wrong and
  // a right answer, the end.
  const practice = (key, label) => {
    const lesson = gen.files[key].lesson;
    const storageKey = 'alloflow-take-home:' + lesson.lessonId + ':' + lesson.revision;
    const items = [];
    lesson.blocks.forEach((b) => b.items.forEach((it) => items.push({ activity: b.activity, id: it.id })));
    const at = (index) => async (p) => {
      await p.waitForSelector('#app h2', { timeout: 8000 });
      await p.evaluate(([k, idx, list]) => {
        const now = new Date().toISOString();
        localStorage.setItem(k, JSON.stringify({ name: 'Robin4', index: idx, startedAt: now, startedLocal: now, sessionId: 'a11y', items: list.map((e) => ({ itemId: e.id, activity: e.activity, responses: [], attempts: 0, firstTry: false, correct: false, done: false, supports: {} })) }));
      }, [storageKey, index, items]);
      await p.reload();
      await p.waitForSelector('#app h2', { timeout: 8000 });
      // 2026-11-17: the name box no longer fills itself from the kept place, and Start with no name asks for one first:
      // without a name here, every state below showed that question instead of the screen it is named for.
      const adj = p.locator('#learner-adj');
      const ani = p.locator('#learner-animal');
      const who = p.locator('#learner-name');
      if (await adj.count() && await ani.count() && await adj.isVisible() && await ani.isVisible()) {
        if (!(await who.count() && await who.inputValue())) {
          await adj.selectOption({ index: 1 });
          await ani.selectOption({ index: 1 });
        }
      } else if (await who.count() && await who.isVisible() && !(await who.inputValue())) {
        await who.fill('Robin4');
      }
      await p.locator('#app button.primary').first().click();
      await wait(p, 350);
    };
    f(label + ': start', key, async (p) => { await p.waitForSelector('#app h2', { timeout: 8000 }); });
    f(label + ': start, reading tools open', key, async (p) => { await p.waitForSelector('#app h2'); await p.click('[data-tools-open]'); await wait(p, 100); });
    f(label + ': start, about this file open', key, async (p) => { await p.waitForSelector('#app h2'); const b = p.locator('[data-about-open]'); if (await b.count()) await b.first().click(); await wait(p, 100); });
    f(label + ': high contrast colors', key, async (p) => { await file.start(p); await p.click('[data-tools-open]'); await p.click('[data-tool="colors-1"]'); await p.locator('[data-tools-close-top], [data-tools-close]').first().click(); await wait(p, 100); });
    f(label + ': soft colors, larger text', key, async (p) => { await file.start(p); await p.click('[data-tools-open]'); await p.click('[data-tool="colors-2"]'); await p.click('[data-tool="size-2"]'); await p.locator('[data-tools-close-top], [data-tools-close]').first().click(); await wait(p, 100); });
    const firsts = [];
    items.forEach((it, i) => { if (!firsts.some((x) => x.activity === it.activity)) firsts.push({ activity: it.activity, index: i }); });
    firsts.forEach((x) => f(label + ': question, ' + x.activity, key, at(x.index)));
    f(label + ': feedback after an answer', key, async (p) => { await at(0)(p); await p.evaluate(probeLiveStart); await file.answerOnce(p); await wait(p, 300); });
    f(label + ': the end (results)', key, at(items.length));
  };
  practice('ws', 'ws');
  practice('ws-pictures', 'ws pictures');
  practice('facts-ccc', 'facts ccc');
  practice('facts-rehearsal', 'facts rehearsal');
  practice('vocab', 'vocab');
  practice('sr-practice', 'symbol runner');
  practice('read-along', 'read along');
  practice('read-along-silent', 'read along silent');
  f('read along: syllables on', 'read-along', async (p) => { await file.start(p); await p.click('[data-read-along-syllables]'); await wait(p, 150); });
  // Checks: start, a practice item and its feedback, get ready, a question, the stop box, the end, the teacher screen.
  const checkFlow = (key, label, code) => {
    const toPractice = async (p) => { await file.start(p); };
    const toReady = async (p) => {
      await toPractice(p);
      for (let i = 0; i < 6 && !(await p.locator('[data-check-begin]').count()); i++) {
        await file.answerOnce(p);
        if (await p.locator('[data-check-begin]').count()) break;
        const practiceNext = p.locator('[data-practice-next]').filter({ visible: true }).first();
        if (await practiceNext.count()) { await practiceNext.click().catch(() => {}); await wait(p, 350); continue; }
        const next = p.locator('#app button.primary').filter({ visible: true }).filter({ hasNotText: /^$/ });
        if (await next.count()) { await next.last().click().catch(() => {}); await wait(p, 350); }
      }
      await p.waitForSelector('[data-check-begin]', { timeout: 4000 });
    };
    const toItem = async (p) => { await toReady(p); await p.click('[data-check-begin]'); await wait(p, 350); };
    const toEnd = async (p) => { await toItem(p); await file.answerOnce(p); await p.click('[data-stop]'); await p.click('[data-stop-yes]'); await wait(p, 300); };
    f(label + ': start', key, async (p) => { await p.waitForSelector('#app h2', { timeout: 8000 }); });
    f(label + ': practice item', key, toPractice);
    f(label + ': practice feedback', key, async (p) => { await toPractice(p); await p.evaluate(probeLiveStart); await file.answerOnce(p); await wait(p, 300); });
    f(label + ': get ready', key, toReady);
    f(label + ': a question', key, toItem);
    f(label + ': a question, reading tools open', key, async (p) => { await toItem(p); await p.click('[data-tools-open]'); await wait(p, 100); });
    f(label + ': stop box', key, async (p) => { await toItem(p); await p.click('[data-stop]'); await wait(p, 100); });
    f(label + ': the end', key, toEnd);
    f(label + ': teacher screen', key, async (p) => {
      await toEnd(p);
      // With a teacher code the screen asks for it at once; without one, a button opens it.
      if (code) { await p.fill('#teacher-code', code); await p.click('[data-teacher-show]'); await p.waitForSelector('[data-review]', { timeout: 15000 }); }
      else { await p.click('[data-teacher-open]'); await wait(p, 150); }
      await wait(p, 200);
    });
  };
  checkFlow('check-qd', 'check QD');
  checkFlow('check-mn', 'check MN');
  checkFlow('check-mc', 'check MC (code)', 'tulip-47');
  checkFlow('check-own', 'check own');
  checkFlow('check-qd-untimed', 'check QD untimed');
  // A vocabulary check opens with a sample question (2026-11-13, packet_vocab_builder.js sampleFor), as a math check
  // does: the same states, through it. (Before, it had no practice item: start, a question, the end, teacher screen.)
  checkFlow('vocab-check', 'vocab check');
  checkFlow('sr-check', 'symbol runner check');
  // 2026-11-24: Wave 2-5 student packet runtimes (start, active screen, high contrast).
  const simpleFile = (key, label) => {
    f(label + ': start', key, async (p) => { await p.waitForSelector('#app h2', { timeout: 8000 }); });
    f(label + ': active screen', key, async (p) => { await file.start(p); });
    f(label + ': high contrast colors', key, async (p) => {
      await file.start(p);
      await p.click('[data-tools-open]');
      await p.click('[data-tool="colors-1"]');
      await p.locator('[data-tools-close-top], [data-tools-close]').first().click();
      await wait(p, 100);
    });
  };
  simpleFile('choice-board', 'choice board');
  simpleFile('maze-check', 'maze check');
  simpleFile('manip-baseten', 'manipulatives base-ten');
  simpleFile('stem-data', 'stem data explorer');
  simpleFile('life-skills', 'life skills');
  simpleFile('life-timetable', 'life grid timetable');
  simpleFile('life-calendar', 'life grid calendar');
  simpleFile('aac-board', 'aac board');
  simpleFile('sel-toolkit', 'sel toolkit');
  simpleFile('compiled-quiz', 'compiled quiz');
  // 2026-12-30 (Wave 4): Offline student packets from all 6 remaining builders (start, active, high contrast, visual disclosure open).
  simpleFile('comp-file', 'offline 90: comprehension');
  simpleFile('grammar-file', 'offline 90: grammar');
  simpleFile('morph-file', 'offline 90: morphology');
  simpleFile('hs-place-file', 'offline 90: hs reading placement');
  simpleFile('math-place-file', 'offline 90: math placement');
  f('offline 90: math placement visual table open', 'math-place-file', async (p) => {
    await file.start(p);
    await p.evaluate(() => { const d = document.querySelector('details.math-model-table-disclosure'); if (d) d.open = true; });
    await wait(p, 100);
  });
  simpleFile('math-sec-file', 'offline 90: secondary math g6-8');
  simpleFile('math-sec-hs-file', 'offline 90: secondary math hs visual');
  f('offline 90: secondary math hs visual table open', 'math-sec-hs-file', async (p) => {
    await file.start(p);
    await p.evaluate(() => { const d = document.querySelector('details.math-model-table-disclosure'); if (d) d.open = true; });
    await wait(p, 100);
  });
  simpleFile('playlist-file', 'offline 90: unit playlist');
  const pwFile = (name, steps) => S.push({ name, url: '/__gen/' + gen.files['pathway-file'].file, steps, isFile: false, dark: true });
  pwFile('offline 90: guided reading pathway window', async (p) => { await p.waitForSelector('#pw-stage', { timeout: 8000 }); });
  pwFile('offline 90: guided reading pathway high contrast', async (p) => {
    await p.waitForSelector('#pw-tools > summary', { timeout: 8000 });
    await p.click('#pw-tools > summary');
    await p.click('#pw-hc');
    await wait(p, 120);
  });
  const quizFile = (name, steps) => S.push({ name, url: '/__gen/' + gen.files['quiz-offline-file'].file, steps, isFile: false, dark: true });
  quizFile('offline 90: standalone quiz visual table open', async (p) => {
    await p.waitForSelector('details.math-model-table-disclosure', { timeout: 8000 });
    await p.evaluate(() => { const d = document.querySelector('details.math-model-table-disclosure'); if (d) d.open = true; });
    await wait(p, 100);
  });
  quizFile('offline 90: standalone quiz high contrast', async (p) => {
    await p.waitForSelector('#q-contrast', { timeout: 8000 });
    await p.click('#q-contrast');
    await p.evaluate(() => { const d = document.querySelector('details.math-model-table-disclosure'); if (d) d.open = true; });
    await wait(p, 100);
  });
  const vpFile = (name, steps) => S.push({ name, url: '/__gen/' + gen.files['visual-math-file'].file, steps, isFile: false, dark: true });
  vpFile('offline 90: visual math practice active + table open', async (p) => {
    await p.waitForSelector('#vp-start', { timeout: 8000 });
    await p.click('#vp-start');
    await p.waitForSelector('#vp-svg-prompt details.math-model-table-disclosure', { timeout: 8000 });
    await p.evaluate(() => { const d = document.querySelector('#vp-svg-prompt details.math-model-table-disclosure'); if (d) d.open = true; });
    await wait(p, 100);
  });
  vpFile('offline 90: visual math practice high contrast', async (p) => {
    await p.waitForSelector('#vp-start', { timeout: 8000 });
    await p.click('#vp-contrast');
    await p.click('#vp-start');
    await p.waitForSelector('#vp-svg-prompt details.math-model-table-disclosure', { timeout: 8000 });
    await p.evaluate(() => { const d = document.querySelector('#vp-svg-prompt details.math-model-table-disclosure'); if (d) d.open = true; });
    await wait(p, 100);
  });
  const quizArFile = (name, steps) => S.push({ name, url: '/__gen/' + gen.files['quiz-offline-arabic'].file, steps, isFile: false, dark: true });
  quizArFile('offline 90: arabic rtl standalone quiz', async (p) => {
    await p.waitForSelector('#q-home-banner[dir="rtl"]', { timeout: 8000 });
    await p.evaluate(() => { const d = document.querySelector('details.math-model-table-disclosure'); if (d) d.open = true; });
    await wait(p, 100);
  });
  const vpArFile = (name, steps) => S.push({ name, url: '/__gen/' + gen.files['visual-math-arabic'].file, steps, isFile: false, dark: true });
  vpArFile('offline 90: arabic rtl visual math practice', async (p) => {
    await p.waitForSelector('#vp-home-banner[dir="rtl"]', { timeout: 8000 });
    await p.click('#vp-start');
    await p.waitForSelector('#vp-svg-prompt details.math-model-table-disclosure', { timeout: 8000 });
    await p.evaluate(() => { const d = document.querySelector('#vp-svg-prompt details.math-model-table-disclosure'); if (d) d.open = true; });
    await wait(p, 100);
  });
  // 2026-11-29: the Adaptive Word Reading Check file has its own small player (no screen heading that takes the
  // focus, no reading tools), so it is walked the way a page is: its start, a question, and its end with the
  // teacher summary open.
  const catFile = (name, steps) => S.push({ name, url: '/__gen/' + gen.files['cat-file'].file, steps, isFile: false, dark: true });
  const catQuestion = async (p) => { await p.waitForSelector('#b-start', { timeout: 8000 }); await p.click('#b-start'); await p.click('#b-skip-warm'); await p.waitForSelector('#r-choices button', { timeout: 8000 }); };
  catFile('cat file: start', async (p) => { await p.waitForSelector('#b-start', { timeout: 8000 }); });
  catFile('cat file: question', catQuestion);
  const scFile = (name, steps) => S.push({ name, url: '/__gen/' + gen.files['sound-check-file'].file, steps, isFile: false, dark: true });
  const scQuestion = async (p) => { await p.waitForSelector('#b-start', { timeout: 8000 }); await p.click('#b-start'); await p.waitForSelector('#r-choices button', { timeout: 8000 }); };
  scFile('sound check file: start', async (p) => { await p.waitForSelector('#b-start', { timeout: 8000 }); });
  scFile('sound check file: question', scQuestion);
  scFile('sound check file: end', async (p) => { await scQuestion(p); await p.click('#b-stop'); await wait(p, 800); await p.click('#b-stop'); await p.waitForSelector('#s-done:not([hidden])', { timeout: 8000 }); await p.evaluate(() => { document.getElementById('d-teacher-wrap').open = true; }); });
  catFile('cat file: end', async (p) => { await catQuestion(p); await p.click('#b-stop'); await wait(p, 800); await p.click('#b-stop'); await p.waitForSelector('#s-done:not([hidden])', { timeout: 8000 }); await p.evaluate(() => { document.getElementById('d-teacher-wrap').open = true; }); });
  return S;
}

// ---------------------------------------------------------------------------
async function main() {
  const { chromium } = require('playwright');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'packets-a11y-'));
  const t0 = Date.now();
  const files = await makeFiles(dir);
  const gen = { dir, files };
  const server = await serve(dir);
  const origin = 'http://127.0.0.1:' + server.address().port;
  const allStates = siteStates().concat(fileStates(gen));
  // 2026-11-23: a Packets page that no state opens is a failure, not a pass. (The QR page went unaudited this way.)
  const ROOT_DIR = path.resolve(__dirname, '..');
  const unvisited = fs.readdirSync(ROOT_DIR).filter((f) => /^packets[\w-]*\.html$/.test(f)).filter((f) => !allStates.some((s) => !s.isFile && String(s.url).split(/[?#]/)[0] === '/' + f));
  const states = allStates.filter((s) => !ONLY || s.name.toLowerCase().includes(ONLY.toLowerCase()));
  if (!ONLY) unvisited.forEach((f) => skipped.push({ state: f, what: 'the whole page', why: 'no state in this gate opens it: add one to siteStates()' }));
  let tm = lap('files and server', t0);
  const browser = await chromium.launch();
  tm = lap('launch', tm);
  let reached = 0;
  {
    const context = await browser.newContext({ bypassCSP: true });
    const page = await context.newPage();
    await page.setContent('<!doctype html><html><head><title>t</title></head><body><main><img src="x.png"><button></button><p style="color:#bbb;background:#fff">low contrast</p></main></body></html>');
    const before = findings.length;
    await axeRun(page, '(self-test)', 'self-test');
    const rules = findings.slice(before).map((x) => x.rule).sort();
    findings.length = before;
    delete passes['(self-test)'];
    await context.close();
    if (!['button-name', 'color-contrast', 'image-alt'].every((r) => rules.includes(r))) { console.error('axe self-test failed: found ' + (rules.join(', ') || 'nothing') + ' on a page with three known faults'); process.exit(2); }
  }
  for (const s of states) {
    const began = Date.now();
    const context = await browser.newContext({ bypassCSP: true, viewport: { width: 1280, height: 900 }, reducedMotion: 'no-preference', colorScheme: 'light' });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message || e).slice(0, 160)));
    try {
      await page.goto(origin + s.url, { waitUntil: 'load', timeout: 30000 });
      tm = lap('load', tm);
      await s.steps(page, gen);
      tm = lap('steps', tm);
      await wait(page, 150);
      reached++;
    } catch (error) {
      skipped.push({ state: s.name, what: 'the whole state', why: 'could not get there: ' + String(error.message || error).split('\n')[0].slice(0, 200) });
      await context.close();
      continue;
    }
    if (s.name.includes('feedback')) {
      const live = await page.evaluate(() => { const l = window.__a11yLive || []; if (window.__a11yLiveStop) window.__a11yLiveStop(); return l; });
      const said = live.filter((x) => !x.inserted);
      if (!said.length) add(s.name, 'live', 'feedback-not-announced', 1, live.length ? 'only inserted with its text already in it: ' + live.map((x) => x.text).join(' / ') : 'no live region changed after the answer');
      (passes[s.name] = passes[s.name] || []).push('live');
    }
    try { await audit(page, s.name, s); } catch (error) { skipped.push({ state: s.name, what: 'part of the audit', why: String(error.message || error).split('\n')[0].slice(0, 200) }); }
    if (errors.length) add(s.name, 'page', 'script-error', errors.length, errors.slice(0, 2).join(' || '));
    await context.close();
    process.stderr.write(s.name + ' ' + Math.round((Date.now() - began) / 100) / 10 + ' s' + String.fromCharCode(10));
  }
  tm = lap('states', tm);
  // On this laptop Chromium can take most of a minute to shut down: wait 5 s, then end it.
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]);
  if (server.closeAllConnections) server.closeAllConnections();
  server.close();
  tm = lap('close', tm);
  fs.rmSync(dir, { recursive: true, force: true });
  tm = lap('rm', tm);
  process.stdout.write('\n');

  // Report: per state, then the totals by rule.
  const byState = {};
  findings.forEach((x) => { (byState[x.state] = byState[x.state] || []).push(x); });
  const lines = [];
  for (const s of states) {
    const list = byState[s.name] || [];
    const skip = skipped.filter((x) => x.state === s.name);
    lines.push((list.length || skip.length ? 'FAIL ' : 'ok   ') + s.name + (list.length ? '  (' + list.length + ' finding' + (list.length > 1 ? 's' : '') + ')' : ''));
    list.forEach((x) => lines.push('       ' + x.check + '  ' + x.rule + (x.impact ? ' [' + x.impact + ']' : '') + ' x' + x.count + '  ' + x.detail.slice(0, 300)));
    skip.forEach((x) => lines.push('       SKIPPED ' + x.what + ': ' + x.why));
  }
  const byRule = {};
  findings.forEach((x) => { const k = x.check.replace(/ \[frame\]$/, '').replace(/^axe .*/, 'axe') + ' ' + x.rule; byRule[k] = byRule[k] || { states: 0, nodes: 0 }; byRule[k].states++; byRule[k].nodes += x.count; });
  lines.push('', 'By rule (states, elements):');
  Object.keys(byRule).sort().forEach((k) => lines.push('  ' + k + ': ' + byRule[k].states + ' states, ' + byRule[k].nodes));
  lines.push('', 'States: ' + states.length + ' planned, ' + reached + ' reached. Findings: ' + findings.length + ' (' + findings.reduce((a, x) => a + x.count, 0) + ' elements). Skipped: ' + skipped.length + '. ' + Math.round((Date.now() - t0) / 1000) + ' s.');
  if (skipped.length) lines.push('Skipped is not passed: ' + skipped.map((x) => x.state + ' (' + x.what + ')').join('; '));
  console.log(lines.join('\n'));
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ when: new Date().toISOString(), states: states.map((s) => s.name), reached, findings, skipped, byRule, passes }, null, 1));
  process.exitCode = findings.length || skipped.length ? 1 : 0;
}

if (require.main === module) main().catch((error) => { console.error(error); process.exitCode = 2; });
module.exports = { makeFiles };

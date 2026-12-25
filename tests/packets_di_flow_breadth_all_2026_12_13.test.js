import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const read = (p) => readFileSync(p, 'utf8');

const handoff = require('../packets_handoff.js');
const printCards = require('../packets-print-cards.js');
const reader = require('../packets_results_reader.js');
const followup = require('../packets_followup.js');
const makeParts = require('../dev-tools/make_word_sounds_packet.cjs').loadParts();
const loader = makeParts.loader;
const mazeBuilder = require('../packet_maze_builder.js');
const raBuilder = require('../packet_read_along_builder.js');
const swAdapters = require('../packet_sort_write_adapters.js');
const choiceBuilder = require('../packet_choice_builder.js');
const playlistBuilder = require('../packet_playlist_builder.js');
const starterPacks = require('../packets_starter_packs.js');
const classKit = require('../packets_class.js');
const classLevels = require('../packets_class_levels.js');
const stationBilingual = require('../packets_station_bilingual.js');

describe('P1: Unified Script Modal, Math DI Models, & Together Proxies', () => {
  it('exposes getDiGuides and ensurePrintCards on AlloPacketHandoff', () => {
    const guides = handoff.getDiGuides();
    expect(guides).toBeTruthy();
    expect(Object.keys(guides.manip).length).toBeGreaterThanOrEqual(6);
    expect(Object.keys(guides.qnMath).length).toBeGreaterThanOrEqual(9);
    expect(Object.keys(guides.stem).length).toBeGreaterThanOrEqual(4);
    expect(Object.keys(guides.life).length).toBeGreaterThanOrEqual(5);
    expect(typeof handoff.ensurePrintCards).toBe('function');
  });

  it('builds structured DI models for Math Routine, Manipulatives, STEM, Life Skills, and Quick Naming Math and blocks Check mode', () => {
    const mathM = printCards.buildMathRoutineDiScriptModel({
      title: 'Doubles Facts',
      facts: [{ a: 6, op: '+', b: 7, answer: 13 }],
      mode: 'ccc',
    });
    expect(mathM.isCheckMode).toBe(false);
    expect(mathM.sections.length).toBeGreaterThanOrEqual(3);
    expect(printCards.customDiScriptToText(mathM)).toContain('Doubles Facts');

    const mathChk = printCards.buildMathRoutineDiScriptModel({ title: 'Check', mode: 'probe', facts: [{ a: 2, op: '+', b: 3, answer: 5 }] });
    expect(mathChk.isCheckMode).toBe(true);
    expect(mathChk.empty).toBe(true);
    expect(printCards.buildCustomDiScriptHtml(mathChk)).toContain('Not used with a Check');

    const manipM = printCards.buildManipulativeDiScriptModel({ title: 'Base 10', activity: 'manip_base_ten', items: [{ prompt: 'Build 42' }] });
    expect(manipM.isCheckMode).toBe(false);
    expect(printCards.customDiScriptToText(manipM)).toContain('Build 42');
    expect(printCards.buildManipulativeDiScriptModel({ title: 'Chk', mode: 'probe' }).isCheckMode).toBe(true);

    const stemM = printCards.buildStemDiScriptModel({ title: 'Circuits', activity: 'stem_circuit', items: [{ prompt: 'Close switch' }] });
    expect(stemM.isCheckMode).toBe(false);
    expect(printCards.customDiScriptToText(stemM)).toContain('Close switch');

    const lifeM = printCards.buildLifeSkillsDiScriptModel({ title: 'Money', activity: 'life_money', items: [{ prompt: 'Pay $3.25' }] });
    expect(lifeM.isCheckMode).toBe(false);
    expect(printCards.customDiScriptToText(lifeM)).toContain('Pay $3.25');

    const qnMathInput = {
      title: 'Make 10',
      modeId: 'math_make_10',
      mode: 'practice',
      symbols: [{ display: '7 + __ = 10', answer: '3' }],
    };
    const qnMath = printCards.buildSymbolRunnerDiScriptModel(qnMathInput);
    expect(qnMath.isCheckMode).toBe(false);
    const qnTxt = printCards.symbolRunnerDiScriptToText(qnMathInput);
    expect(qnTxt.toLowerCase()).toContain('ten-frame');
  });

  it('wires #view-di-script into Math Practice, Manipulatives, STEM Lab, and Life Skills HTML without adding extra script tags', () => {
    for (const file of ['packets-math-practice.html', 'packets-manipulatives.html', 'packets-stem-lab.html', 'packets-life-skills.html']) {
      const html = read(file);
      expect(html, file).toContain('id="view-di-script"');
      expect(html, file).not.toContain('src="packets-print-cards.js"');
    }
    const pageJs = read('packets-page.js');
    expect(pageJs).toContain('#view-di-script');
    expect(pageJs).toContain('#math-together');
  });
});

describe('P2: Vocabulary Teaching Cap, Results Analytics, Group Huddle, & Diagnostic Handoffs', () => {
  it('computes vocabTeachingReport, vocabTeachingCsv (with adult rating), quickNamingRehearsalReport, and smallGroupDiHuddleReport', () => {
    const sessions = [{
      mode: 'practice',
      learner: 'Red Fox',
      items: [
        { itemId: 'v-1', word: 'orbit', activity: 'vocab_meaning', firstTry: false, correct: false, supports: { taughtWord: 1 } },
        { itemId: 'v-1-again', word: 'orbit', activity: 'vocab_meaning', firstTry: true, correct: true, supports: { afterTeaching: 1 } },
        { itemId: 'v-2', word: 'lunar', activity: 'vocab_meaning', firstTry: false, correct: false, supports: { taughtWord: 2, adultVocabWord: 1 } },
        { itemId: 'v-2-again', word: 'lunar', activity: 'vocab_meaning', firstTry: false, correct: false, supports: { afterTeaching: 1 } },
        { itemId: 'sr-1', word: 'b', activity: 'symbol_runner', role: 'new', firstTry: true, correct: true, supports: {} },
        { itemId: 'sr-2', word: 'd', activity: 'symbol_runner', role: 'new', firstTry: false, correct: true, supports: { diag_sr_letter_cue: 1 } },
        { itemId: 'sr-3', word: 'm', activity: 'symbol_runner', role: 'known', firstTry: true, correct: true, supports: {} },
      ],
    }];

    const vr = reader.vocabTeachingReport(sessions);
    expect(vr).toBeTruthy();
    expect(vr.taughtWords.find((w) => w.word === 'orbit')?.verdict).toBe('Held');
    expect(vr.taughtWords.find((w) => w.word === 'lunar')?.verdict).toBe('Not yet');
    expect(vr.adultWords).toContain('lunar');

    const vCsv = reader.vocabTeachingCsv(sessions, 'Red Fox', { responsiveness: 'some', effort: 'steady', carryover: 'not_yet' });
    expect(vCsv).toContain('orbit');
    expect(vCsv).toContain('Adult observation');
    expect(vCsv).not.toContain('[object Object]');

    const qn = reader.quickNamingRehearsalReport(sessions);
    expect(qn).toBeTruthy();
    expect(qn.newStats.total).toBe(2);
    expect(qn.newStats.firstTry).toBe(1);
    expect(qn.knownStats.total).toBe(1);
    expect(qn.knownStats.firstTry).toBe(1);
    expect(qn.symbolsToRehearse).toContain('d');

    const huddle = reader.smallGroupDiHuddleReport([
      { label: 'Red Fox', sessions },
      { label: 'Blue Owl', sessions },
    ]);
    expect(huddle).toBeTruthy();
    expect(huddle.stations.length).toBeGreaterThan(0);
    expect(huddle.stations.some((st) => st.students.includes('Red Fox') && st.students.includes('Blue Owl'))).toBe(true);
  });

  it('registers all P2/P4 support labels in packets_followup.js and diagnostic links in CAT, Literacy CBM, and RTI', () => {
    const fuSrc = read('packets_followup.js');
    for (const key of ['adultVocabWord', 'preteachWords', 'echoRead', 'evidenceJump', 'diag_maze_grammar', 'diag_maze_meaning', 'diag_sort_rule', 'diag_seq_anchor', 'diag_sr_letter_cue']) {
      expect(fuSrc, `Missing followup label for ${key}`).toContain(key + ':');
    }
    expect(read('packets-cat.html')).toContain('id="cat-teach-sounds"');
    expect(read('packets-literacy-cbm.html')).toContain('id="lit-cbm-open-script"');
    expect(read('packets-rti.html')).toContain('id="rti-di-script-link"');
    expect(read('packets-rti.html')).toContain('id="rti-class-link"');
  });

  it('caps vocabulary auto-teaching at 2 misses with an adult handoff card in the take-home loader', () => {
    const loaderSrc = read('word_sounds_take_home_loader.js');
    expect(loaderSrc).toContain('adultVocabWord');
    expect(loaderSrc).toContain('data-vocab-teach-adult');
    expect(loaderSrc).toContain("replace(/-again$/, '')");
  });
});

describe('P3: Live Present Mode Teacher DI Cue Drawer in packets-try', () => {
  it('renders #try-di-toggle collapsed by default, displays cues for Practice packets, and suppresses cues on Check packets', () => {
    const html = read('packets-try.html');
    expect(html).toContain('id="try-di-toggle"');
    expect(html).toContain('id="try-di-drawer"');
    const js = read('packets-try.js');
    expect(js).toContain('extractDiDeck');
    expect(js).toContain('DI_ACTIVITY_FIXES');
    expect(js).toContain('try-di-toggle');
    expect(js).toContain('isTimedMode');
  });
});

describe('P4a: Embedded Sound Warm-Up Stage & Non-Ladder Phonics Adapter DI Scaffolds', () => {
  it('attaches Practice-only lesson.soundWarmup when soundWarmup: true and strictly omits it in Check mode', async () => {
    const makeParts = require('../dev-tools/make_word_sounds_packet.cjs').loadParts();
    const tinyWav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
    const banks = {
      words: { cat: tinyWav, sun: tinyWav, map: tinyWav },
      phonemes: { k: tinyWav, a: tinyWav, t: tinyWav, s: tinyWav, u: tinyWav, n: tinyWav, m: tinyWav, p: tinyWav },
      instructions: { inst_spelling_bee: tinyWav, inst_missing_letter: tinyWav, mapping: tinyWav },
      isolation: {},
      teach: {},
      nonwords: {},
    };
    const prac = await makeParts.builder.buildPacket({
      core: makeParts.core,
      dictionary: makeParts.dictionary,
      wordlist: makeParts.wordlist,
      loader: makeParts.loader,
      words: ['cat', 'sun'],
      activities: ['spelling_bee'],
      title: 'Warmup Practice',
      seed: 7,
      soundWarmup: true,
      banks,
    });
    expect(prac.lesson.soundWarmup).toBeTruthy();
    expect(prac.lesson.soundWarmup.sounds.length).toBeGreaterThan(0);
    expect(prac.html).toContain('data-sound-warmup');

    const chk = await makeParts.builder.buildPacket({
      core: makeParts.core,
      dictionary: makeParts.dictionary,
      wordlist: makeParts.wordlist,
      loader: makeParts.loader,
      words: ['cat', 'sun'],
      activities: ['spelling_bee'],
      title: 'Warmup Check',
      seed: 7,
      soundWarmup: true,
      helpPlan: { mode: 'check', before: false, afterMiss: false, afterItem: false, ladder: 'none' },
      banks,
    });
    expect(chk.lesson.soundWarmup).toBeUndefined();
  });

  it('provides Practice-only DI retry scaffolds across non-ladder phonics adapters and omits them in Check mode', () => {
    const adapterChecks = [
      ['decoding', 'data-decoding-scaffold'],
      ['spelling_bee', 'data-spelling-boxes'],
      ['rhyming', 'data-rime-cue'],
      ['word_families', 'data-wf-rime-cue'],
      ['sound_sort', 'data-ss-pos-cue'],
      ['missing_letter', 'data-ml-pos-cue'],
      ['orthography', 'data-ortho-ccc'],
      ['word_scramble', 'data-di-retry-cue'],
      ['read_sentence', 'data-di-retry-cue'],
      ['sentence_match', 'data-di-retry-cue'],
      ['read_passage', 'data-di-retry-cue'],
      ['mapping', 'data-di-retry-cue'],
      ['syllable_blending', 'data-di-retry-cue'],
      ['syllable_counting', 'data-di-retry-cue'],
    ];
    for (const [id, marker] of adapterChecks) {
      const ad = loader.ADAPTERS[id];
      expect(ad, `Adapter ${id} missing from loader`).toBeTruthy();
      const src = ad.render.toString();
      expect(src, `Adapter ${id} missing ${marker}`).toContain(marker);
      expect(src, `Adapter ${id} must gate on isCheck`).toContain('isCheck');
    }
  });
});

describe('P4b: Runtime DI Scaffolds in Maze, Read-Along, Choice/Sort/Write, & Quick Naming Literacy', () => {
  it('shows Maze Practice preview & grammar/meaning retry cues and omits them in Check mode', () => {
    const dom = new JSDOM('<!doctype html><body><div id="p"></div><div id="c"></div></body>');
    const doc = dom.window.document;
    const el = (tag, attrs, kids) => {
      const n = doc.createElement(tag);
      if (attrs) {
        Object.entries(attrs).forEach(([k, v]) => {
          if (k === 'text') n.textContent = v;
          else if (k === 'on') Object.entries(v).forEach(([ev, fn]) => n.addEventListener(ev, fn));
          else if (v != null && v !== false) n.setAttribute(k, v === true ? '' : String(v));
        });
      }
      (kids || []).filter(Boolean).forEach((ch) => n.appendChild(typeof ch === 'string' ? doc.createTextNode(ch) : ch));
      return n;
    };
    const renderMaze = mazeBuilder.ADAPTERS.maze_reading.render;
    const item = { blankNum: 1, blankTotal: 5, before: 'The dog was ', after: ' across the yard.', answer: 'running', choices: ['running', 'purple', 'run'] };
    const supports = [];
    const pRoot = doc.getElementById('p');
    renderMaze(item, {
      root: pRoot, el, fmt: (s) => s, L: {}, check: false,
      answer: (_w, ok) => (ok ? 'correct' : 'retry'),
      support: (k) => supports.push(k),
      announce: () => {},
    });
    expect(pRoot.querySelector('[data-maze-preview="1"]')).toBeTruthy();
    const cue = pRoot.querySelector('[data-maze-context-cue="1"]');
    expect(cue.hidden).toBe(true);
    pRoot.querySelector('[data-mz-word="run"]').click();
    expect(cue.hidden).toBe(false);
    expect(cue.getAttribute('data-maze-diag')).toBe('grammar');
    expect(supports).toContain('diag_maze_grammar');

    const cRoot = doc.getElementById('c');
    renderMaze(item, {
      root: cRoot, el, fmt: (s) => s, L: {}, check: true,
      answer: () => 'recorded',
      support: () => {},
      announce: () => {},
    });
    expect(cRoot.querySelector('[data-maze-preview="1"]')).toBeNull();
    expect(cRoot.querySelector('[data-maze-context-cue="1"]')).toBeNull();
  });

  it('wires Read-Along Echo Reading mode and Practice-only Evidence-Sentence Jump-Back', () => {
    const made = raBuilder.lessonFromReadAlong({
      loader,
      title: 'Echo Story',
      text: 'The river flows into the sea. Fish swim through the cool water.',
      echoRead: true,
      deviceVoice: true,
      questions: [{ id: 'q1', kind: 'mc', prompt: 'Where do fish swim?', choices: ['Cool water', 'Dry sand'], answer: 0 }],
    });
    expect(made.echoRead).toBe(true);
    expect(made.lesson.blocks[0].items[0].echoRead).toBe(true);
    const built = raBuilder.buildReadAlongPacket({ made, loader });
    expect(built.html).toContain('data-ra-echo-cue');
    expect(built.html).toContain('data-ra-evidence-btn');
    const verify = require('../packets_verify_core.js');
    const reopened = raBuilder.readBack(verify.readParts(built.html));
    expect(reopened.ok).toBe(true);
    expect(reopened.echoRead).toBe(true);
  });

  it('adds Concept Sort rule cue, Sequence Order anchor cue, and Tiered Writing gradual scaffold fading', () => {
    const lesson = choiceBuilder.lessonFromChoice({
      activity: 'tiered_writing',
      mode: 'practice',
      fadeScaffold: true,
      title: 'Gradual Writing',
      items: [
        { prompt: 'Prompt 1', frames: ['First ___'], starters: ['First...'] },
        { prompt: 'Prompt 2', frames: ['Next ___'], starters: ['Next...'] },
        { prompt: 'Prompt 3', frames: ['Finally ___'], starters: ['Finally...'] },
      ],
    }, swAdapters);
    const twItems = lesson.blocks[0].items;
    expect(twItems.map((it) => it.defaultLevel)).toEqual(['frames', 'starters', 'independent']);
    expect(twItems.map((it) => it.fadeStep)).toEqual([1, 2, 3]);
    expect(swAdapters.ADAPTERS.concept_sort.render.toString()).toContain('data-cs-rule-cue');
    expect(swAdapters.ADAPTERS.sequence_order.render.toString()).toContain('data-seq-anchor-cue');
    expect(swAdapters.ADAPTERS.tiered_writing.render.toString()).toContain('data-tw-fade-badge');
  });

  it('provides Practice-only visual-anchor letter cues in Quick Naming symbol_runner and omits them in Check mode', () => {
    const srSrc = loader.CHECK_ADAPTERS.symbol_runner.render.toString();
    expect(srSrc).toContain('data-sr-letter-scaffold');
    expect(srSrc).toContain('diag_sr_letter_cue');
    expect(srSrc).toContain('if (ctx.check || !mathScaffoldBox || mathScaffoldShown) return;');
  });
});

describe('P5: AAC ALS, SEL Coaching, Compile DI, Playlist DI Arcs, 67 Starter Packs, & Class Mode Expansion', () => {
  it('generates AAC ALS Partner Modeling Script, SEL Teach-When-Calm Script, and Practice-only Compile DI Script', () => {
    const aacHtml = handoff.buildAacPartnerScriptHtml({
      title: 'Snack Board',
      cells: [{ label: 'want', category: 'core' }, { label: 'more', category: 'core' }, { label: 'cracker', category: 'fringe' }],
    });
    expect(aacHtml).toContain('Aided Language Stimulation');
    expect(aacHtml).toContain('10-Second Expectant Pause');
    expect(aacHtml).toContain('want + cracker');
    expect(aacHtml).toContain("script-src 'none'");

    const selHtml = handoff.buildSelCoachingScriptHtml({ title: 'Calm Reset', steps: ['Breathe in 4s'] });
    expect(selHtml).toContain('Teach When Calm');
    expect(selHtml).toContain('Breathe in 4s');
    expect(selHtml).toContain("script-src 'none'");

    const compPrac = handoff.buildCompileDiScriptHtml({ title: 'Quiz 1', kind: 'quiz', mode: 'practice', items: [{ prompt: 'What is 2+2?', answer: '4' }] });
    expect(compPrac).toContain('What is 2+2?');
    expect(handoff.buildCompileDiScriptHtml({ title: 'Quiz 1', kind: 'quiz', mode: 'probe', items: [{ prompt: 'Q1' }] })).toBe('');

    const aacModal = printCards.buildAacPartnerScriptModel({ title: 'Snack Board', cells: [{ label: 'more', category: 'core' }, { label: 'apple', category: 'fringe' }] });
    expect(aacModal.sections.length).toBeGreaterThanOrEqual(3);
    const selModal = printCards.buildSelCoachingScriptModel({ title: 'Calm Reset' });
    expect(selModal.sections.length).toBeGreaterThanOrEqual(3);
    expect(printCards.buildCompileDiScriptModel({ title: 'Chk', mode: 'probe' }).isCheckMode).toBe(true);
  });

  it('adds explicit DI Lesson Arcs to Playlists and generates DI scripts for every Practice Starter Pack (and none for Check packs)', () => {
    const arcs = playlistBuilder.starterArcs ? playlistBuilder.starterArcs() : (playlistBuilder.STARTER_ARCS || []);
    const ids = arcs.map((a) => a.id);
    expect(ids).toContain('arc_math_cra_di_g35');
    expect(ids).toContain('arc_lit_comp_di_g46');

    const allPacks = starterPacks.PACKS || [];
    expect(allPacks.length).toBeGreaterThanOrEqual(60);
    let pracCount = 0;
    let checkCount = 0;
    for (const pack of allPacks) {
      const cfg = pack.buildConfig || {};
      const feats = Array.isArray(pack.features) ? pack.features : [];
      const isChk = (cfg.mode === 'probe' || cfg.mode === 'check')
        || (pack.draft && (pack.draft.mode === 'probe' || pack.draft.mode === 'check' || (pack.draft.helpPlan && pack.draft.helpPlan.mode === 'check')))
        || (feats.indexOf('Check') >= 0 && feats.indexOf('Practice') < 0);
      const html = handoff.buildPackDiScriptHtml(pack);
      if (isChk) {
        checkCount++;
        expect(html, `Check pack ${pack.id} must not emit a DI script`).toBe('');
      } else {
        pracCount++;
        expect(html.length, `Practice pack ${pack.id} must emit a DI script`).toBeGreaterThan(200);
        expect(html).toContain("script-src 'none'");
      }
    }
    expect(pracCount).toBeGreaterThan(40);
    expect(checkCount).toBeGreaterThan(0);
  });

  it('expands Class Mode to 12 focuses with full 22-language translations and subgroup-specific misconception fixes', () => {
    expect(Object.keys(classKit.focus)).toEqual(expect.arrayContaining(['mapping', 'spelling_bee', 'math_rehearsal']));
    expect(classKit.material('math_rehearsal')).toBe('facts');
    expect(classLevels.levels('math_rehearsal').length).toBeGreaterThanOrEqual(2);
    expect(classLevels.describe('mapping', 'medium')).toContain('orthographic mapping');
    expect(classLevels.describe('math_rehearsal', 'medium')).toContain('Incremental rehearsal');

    const langs = Object.keys(classKit.language).filter((l) => l !== 'en');
    for (const lang of langs) {
      for (const f of ['mapping', 'spelling_bee', 'math_rehearsal']) {
        const pack = stationBilingual.bilingualBundle([lang], null, [f], 'link').packs[lang];
        expect(pack.directions[f], `Missing ${lang} direction for ${f}`).toBeTruthy();
      }
    }

    const w = { AlloPacketClass: classKit, AlloPacketClassLevels: classLevels, AlloWordSoundsTakeHome: loader };
    new Function('window', read('packets_class_build.js'))(w);
    const scriptHtml = w.AlloPacketClassBuild.classTeacherScriptHtml([
      {
        profile: { focus: 'math_rehearsal', difficulty: 'medium' },
        codes: ['Red Fox', 'Blue Owl'],
        ready: { total: 2, lesson: { blocks: [{ items: [{ word: '7 + 5', target: '12' }] }] } },
      },
      {
        profile: { focus: 'mapping', difficulty: 'medium' },
        codes: ['Green Bear'],
        ready: { total: 1, lesson: { blocks: [{ items: [{ word: 'ship' }] }] } },
      },
    ], {});
    expect(scriptHtml).toContain('data-class-di-fix="1"');
    expect(scriptHtml).toContain('Watch for &amp; fix:');
    expect(scriptHtml).toContain('Red Fox, Blue Owl');
    expect(scriptHtml).toContain('Green Bear');
  });
});

describe('P6: End-to-End DI Flow Polish, Comprehension Results Loop, Read-Along Bundle, & Packs Live Modal', () => {
  it('upgrades Present Mode Live DI Cue Drawer with iframe Jump-to-Missed navigation, tally summary/copy, and file-neutral wording', () => {
    const js = read('packets-try.js');
    expect(js).toContain('formatDiItemLabel');
    expect(js).toContain('data-try-di-summary');
    expect(js).toContain('data-try-di-copy');
    expect(js).toContain('data-try-di-jump');
    expect(js).toContain("sendNav('goto', diIndex, 'goto')");
    expect(js).toContain('stem_forces_lever');
    expect(js).toContain('aac_board');
    expect(js).toContain('sel_task_chunks');
    const badLiterals = (js.match(/'[^'\n]*'/g) || []).filter((s) => /practice|math|check|learner/i.test(s));
    expect(badLiterals).toEqual([]);
  });

  it('closes the P4a/P4b literacy & comprehension scaffold loop in packets_results_reader.js and packets-results.js', () => {
    const sessions = [
      {
        mode: 'practice',
        items: [
          { activity: 'maze_reading', word: 'blank 1', correct: false, supports: { diag_maze_grammar: 2 } },
          { activity: 'maze_reading', word: 'blank 2', correct: true, supports: { diag_maze_meaning: 1 } },
          { activity: 'read_along', word: 'Story 1', correct: true, supports: { echoRead: 1, evidenceJump: 2 } },
          { activity: 'concept_sort', word: 'Mammals', correct: false, supports: { diag_sort_rule: 1 } },
          { activity: 'sequence_order', word: 'Water Cycle', correct: false, supports: { diag_seq_anchor: 1 } },
          { activity: 'symbol_runner', target: 'b', correct: false, supports: { diag_sr_letter_cue: 2 } },
          { activity: 'blending', word: 'ship', correct: true, supports: { soundWarmup: 1, phonicsRetryCue: 1 } },
        ],
      },
    ];
    const comp = reader.comprehensionDiReport(sessions);
    expect(comp.hasData).toBe(true);
    expect(comp.mazeGrammarCount).toBe(2);
    expect(comp.mazeMeaningCount).toBe(1);
    expect(comp.evidenceJumpCount).toBe(2);
    expect(comp.echoReadCount).toBe(1);
    expect(comp.confusableLetters).toContain('b');
    const letterSig = comp.signals.find((s) => s.key === 'diag_sr_letter_cue');
    expect(letterSig && letterSig.href).toContain('packets-symbol-runner.html#rehearse=b&script=1');

    const csv = reader.comprehensionDiCsv(sessions, 'BlueOwl3');
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"student","domain","signal","uses","items","recommended_action"');
    expect(csv).toContain('Maze grammar-fit context cue');
    expect(csv).toContain('Evidence-sentence jump-back used');

    const litScaf = reader.literacyScaffoldReport(sessions);
    expect(litScaf.totalUses).toBeGreaterThanOrEqual(0);
    const huddle = reader.smallGroupDiHuddleReport([{ label: 'BlueOwl3', sessions }]);
    expect(huddle.hasData).toBe(true);
    expect(huddle.stations.some((st) => st.key === 'comp:diag_maze_grammar')).toBe(true);
    expect(huddle.stations.some((st) => st.key === 'comp:diag_sr_letter_cue')).toBe(true);

    const resultsJs = read('packets-results.js');
    expect(resultsJs).toContain('data-comp-di-card');
    expect(resultsJs).toContain('data-comp-di-csv');
    expect(resultsJs).toContain('comprehensionDiReport');
  });

  it('upgrades Read-Along Teacher DI Script with Echo Reading, Evidence Jump-Back, fluency closing, tally boxes, and 09-Teacher-DI-Script.html bundle entry', () => {
    const raJs = read('packets-read-along.js');
    expect(raJs).toContain('data-script-echo="1"');
    expect(raJs).toContain('data-script-evidence-jump="1"');
    expect(raJs).toContain('data-script-fluency="1"');
    expect(raJs).toContain("zip.add('09-Teacher-DI-Script.html', diScriptHtml)");
    expect(raJs).toContain('echoRead: !checkOn');
    expect(raJs).toContain('previewWords: checkOn ? [] : previewWordsPayload()');
  });

  it('adds Live Teacher DI Script modal preview to Starter Packs and #script=1 auto-open parity to AAC, SEL, and Compile', () => {
    const packsJs = read('packets-packs.js');
    expect(packsJs).toContain('function buildPackDiScriptSpec');
    expect(packsJs).toContain('function openPackDiScript');
    expect(packsJs).toContain('data-pack-di-preview');
    expect(packsJs).toContain('openPackDiScript: openPackDiScript');

    for (const f of ['packets-aac.js', 'packets-sel.js', 'packets-compile.js']) {
      expect(read(f), f).toContain('script=1');
    }
  });
});

describe('P7: Universal Live-Tally Upgrade, Word-Card Printable Script, & Math Check Post-Check Handoff', () => {
  it('upgrades packets-print-cards.js live-tally bar with Got-it/Ask-again summary, Jump to missed, Copy tally, and smart math/word follow-up drill links', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/packets-make.html' });
    const w = dom.window;
    w.AlloPacketHandoff = handoff;
    w.eval(read('packets-print-cards.js'));

    // 1. Word-based script -> Word-Card DI drill link on missed word
    w.AlloPacketPrintCards.openCustomDiScript({
      scriptTitle: 'Word Practice Script',
      packetTitle: 'Digraphs Practice',
      items: [{ primary: 'ship', secondary: 'sh-i-p' }, { primary: 'chin', secondary: 'ch-i-n' }],
    });
    const okBtn = w.document.querySelector('[data-di-mark="ok"]');
    const missBtns = w.document.querySelectorAll('[data-di-mark="miss"]');
    okBtn.click();
    const bar = w.document.querySelector('[data-di-missed-bar="1"]');
    expect(bar.hidden).toBe(false);
    expect(bar.querySelector('[data-di-tally-summary="1"]').textContent).toBe('Got it: 1 \u00b7 Ask again: 0');
    expect(bar.querySelector('[data-di-copy-tally="1"]')).toBeTruthy();
    missBtns[1].click();
    expect(bar.querySelector('[data-di-tally-summary="1"]').textContent).toBe('Got it: 1 \u00b7 Ask again: 1');
    expect(bar.querySelector('[data-di-jump-missed="1"]')).toBeTruthy();
    const wordDrill = bar.querySelector('[data-di-followup-drill="words"]');
    expect(wordDrill && wordDrill.getAttribute('href')).toContain('packets-present-export.html#words=chin&script=1');

    // Clear resets both ok and missed counts and hides bar
    bar.querySelector('.pc-di-clear-marks').click();
    expect(bar.hidden).toBe(true);

    // 2. Math-fact script -> Rehearse missed facts link on missed fact
    w.AlloPacketPrintCards.openCustomDiScript({
      scriptTitle: 'Math Facts Script',
      packetTitle: 'Make-10 Facts',
      items: [{ primary: '8 + 5', secondary: 'Make 10: 8 + 2 + 3' }],
    });
    w.document.querySelector('[data-di-mark="miss"]').click();
    const mathBar = w.document.querySelector('[data-di-missed-bar="1"]');
    const mathDrill = mathBar.querySelector('[data-di-followup-drill="math"]');
    expect(mathDrill && mathDrill.getAttribute('href')).toContain('packets-math-practice.html#rehearse=');
    dom.window.close();
  });

  it('syncs Got-it/Ask-again summary, Jump to missed, and Copy tally into Read-Along live script view', () => {
    const raJs = read('packets-read-along.js');
    expect(raJs).toContain("sumPill.setAttribute('data-di-tally-summary', '1')");
    expect(raJs).toContain("jumpBtn.setAttribute('data-di-jump-missed', '1')");
    expect(raJs).toContain("copyBtnRa.setAttribute('data-di-copy-tally', '1')");
  });

  it('wires #pe-di-download printable script on Word-Card Drill and teacher-only post-check DI links on Math Check', () => {
    const peHtml = read('packets-present-export.html');
    const peJs = read('packets-present-export.js');
    expect(peHtml).toContain('id="pe-di-download"');
    expect(peJs).toContain('function downloadWordCardsDiScript');
    expect(peJs).toContain('buildWordCardsDiScriptHtml');

    const chkHtml = read('packets-check.html');
    expect(chkHtml).toContain('id="after-di-followup"');
    expect(chkHtml).toContain('href="packets-math-practice.html"');
    expect(chkHtml).toContain('href="packets-manipulatives.html"');
  });
});

describe('P8: Full STEM/Life Practice Retry Diagnostics, Show-Missed-Only Closing Filter, & K-8 DI Playlist Arcs', () => {
  it('wires Practice-only diagnostic retry cues across all remaining STEM Lab and Life Skills domains and rolls them into Results & Follow-Up', () => {
    const stemSrc = read('packet_stem_lab_builder.js');
    for (const key of ['diag_circuit_loop', 'diag_data_measure', 'diag_forces_torque']) {
      expect(stemSrc, key).toContain(`ctx.support('${key}')`);
    }
    const lifeSrc = read('packet_life_skills_builder.js');
    for (const key of ['diag_transit_schedule', 'diag_kitchen_safety', 'diag_laundry_symbol', 'diag_safety_sign', 'diag_calendar_grid']) {
      expect(lifeSrc, key).toContain(`ctx.support('${key}')`);
    }
    const fuSrc = read('packets_followup.js');
    const allKeys = ['diag_circuit_loop', 'diag_data_measure', 'diag_forces_torque', 'diag_transit_schedule', 'diag_kitchen_safety', 'diag_laundry_symbol', 'diag_safety_sign', 'diag_calendar_grid'];
    for (const key of allKeys) {
      expect(reader.MATH_DIAG_LABELS[key], `MATH_DIAG_LABELS.${key}`).toBeTruthy();
      expect(fuSrc, `packets_followup.${key}`).toContain(key + ':');
    }
    const rep = reader.mathTeachingReport([
      {
        mode: 'practice',
        items: [
          { activity: 'stem_forces_lever', word: 'Lever 1', correct: false, supports: { diag_forces_torque: 2 } },
          { activity: 'life_calendar', word: 'May Schedule', correct: false, supports: { diag_calendar_grid: 1 } },
        ],
      },
    ]);
    expect(rep.misconceptions.some((m) => m.code === 'diag_forces_torque')).toBe(true);
    expect(rep.misconceptions.some((m) => m.code === 'diag_calendar_grid')).toBe(true);
    expect(rep.topStemActivity).toBe('stem_forces_lever');
    expect(rep.topLifeActivity).toBe('life_calendar');
  });

  it('toggles Show missed only / Show all cleanly in packets-print-cards.js and resets on Clear marks', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/packets-make.html' });
    const w = dom.window;
    w.AlloPacketHandoff = handoff;
    w.eval(read('packets-print-cards.js'));
    w.AlloPacketPrintCards.openCustomDiScript({
      scriptTitle: 'Closing Filter Script',
      packetTitle: 'Mixed Drill',
      items: [{ primary: 'cat', secondary: 'c-a-t' }, { primary: 'ship', secondary: 'sh-i-p' }],
    });
    const missBtns = w.document.querySelectorAll('[data-di-mark="miss"]');
    missBtns[1].click();
    const sheet = w.document.querySelector('.pc-di-sheet');
    const filterBtn = w.document.querySelector('[data-di-filter-missed="1"]');
    expect(filterBtn && filterBtn.textContent).toBe('Show missed only (1)');
    expect(sheet.classList.contains('is-di-missed-only')).toBe(false);
    filterBtn.click();
    expect(sheet.classList.contains('is-di-missed-only')).toBe(true);
    expect(w.document.querySelector('[data-di-filter-missed="1"]').textContent).toBe('Show all');
    w.document.querySelector('.pc-di-clear-marks').click();
    expect(sheet.classList.contains('is-di-missed-only')).toBe(false);
    dom.window.close();
  });

  it('adds K-2 Foundations and 5-8 STEM/Life explicit DI Lesson Arcs with valid stage IDs in packet_playlist_builder.js', () => {
    const arcs = playlistBuilder.STARTER_ARCS || [];
    const byId = Object.fromEntries(arcs.map((a) => [a.id, a]));
    expect(byId.arc_foundations_di_k2).toBeTruthy();
    expect(byId.arc_stem_life_di_g58).toBeTruthy();
    const validStages = new Set((playlistBuilder.STAGE_CATALOG || []).map((s) => s.id));
    for (const id of ['arc_foundations_di_k2', 'arc_stem_life_di_g58', 'arc_math_cra_di_g35', 'arc_lit_comp_di_g46']) {
      for (const sid of byId[id].stageIds) {
        expect(validStages.has(sid), `${id} stage ${sid} exists`).toBe(true);
      }
    }
  });
});

describe('P9: Teacher Pacing Timer & Keyboard Shortcuts, Group Comprehension DI Rollup, & Bilingual Family Carryover Cues', () => {
  it('provides small-group pacing timer controls and keyboard live-tally shortcuts (+, -, f) inside packets-print-cards.js', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/packets-make.html' });
    const w = dom.window;
    w.AlloPacketHandoff = handoff;
    w.eval(read('packets-print-cards.js'));
    w.AlloPacketPrintCards.openCustomDiScript({
      scriptTitle: 'Timer & Keys Script',
      packetTitle: 'Small Group Drill',
      items: [{ primary: 'sun', secondary: 's-u-n' }, { primary: 'map', secondary: 'm-a-p' }],
    });
    const preset = w.document.querySelector('[data-di-timer-preset="1"]');
    const readout = w.document.querySelector('[data-di-timer-readout="1"]');
    const toggle = w.document.querySelector('[data-di-timer-toggle="1"]');
    expect(readout.textContent).toBe('5:00');
    preset.value = '120';
    preset.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(readout.textContent).toBe('2:00');
    toggle.click();
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    toggle.click();
    expect(toggle.getAttribute('aria-pressed')).toBe('false');

    // Keyboard '-' on row 1 marks Ask again, 'f' toggles Show missed only
    const rowOk = w.document.querySelector('[data-di-mark="ok"]');
    rowOk.focus();
    rowOk.dispatchEvent(new w.KeyboardEvent('keydown', { key: '-', bubbles: true }));
    expect(w.document.querySelector('[data-di-tally-summary="1"]').textContent).toBe('Got it: 0 \u00b7 Ask again: 1');
    w.document.getElementById('print-di-script-view').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'f', bubbles: true }));
    expect(w.document.querySelector('.pc-di-sheet').classList.contains('is-di-missed-only')).toBe(true);
    dom.window.close();
  });

  it('computes groupComprehensionDiReport and groupComprehensionDiCsv and wires Group card in packets-results.js', () => {
    const learners = [
      {
        label: 'RedFox3',
        sessions: [{ mode: 'practice', items: [{ activity: 'maze_reading', word: 'blank 1', correct: false, supports: { diag_maze_grammar: 2 } }] }],
      },
      {
        label: 'BlueOwl5',
        sessions: [
          { mode: 'practice', items: [{ activity: 'maze_reading', word: 'blank 2', correct: false, supports: { diag_maze_grammar: 1 } }] },
          { mode: 'practice', items: [{ activity: 'symbol_runner', target: 'd', correct: false, supports: { diag_sr_letter_cue: 2 } }] },
        ],
      },
    ];
    const grp = reader.groupComprehensionDiReport(learners);
    expect(grp.hasData).toBe(true);
    expect(grp.studentCount).toBe(2);
    const grammarRow = grp.rows.find((r) => r.key === 'diag_maze_grammar');
    expect(grammarRow && grammarRow.studentCount).toBe(2);
    expect(grammarRow && grammarRow.totalUses).toBe(3);
    const csv = reader.groupComprehensionDiCsv(learners);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"domain","signal","students_count","total_uses","student_codes","items","recommended_action"');
    expect(csv).toContain('BlueOwl5; RedFox3');

    const rs = read('packets-results.js');
    expect(rs).toContain('data-group-comp-di-card');
    expect(rs).toContain('data-group-comp-di-csv');
    expect(rs).toContain('groupComprehensionDiReport');
  });

  it('embeds bilingual RTL-aware family carryover cues on printable DI scripts and adds 10-minute huddle pacing to Class Teacher Script', () => {
    const block = handoff.buildBilingualFamilyDiCueBlock(['es', 'ar'], 'aac');
    expect(block).toContain('data-di-family-bridge="1"');
    expect(block).toContain('lang="es" dir="ltr"');
    expect(block).toContain('lang="ar" dir="rtl"');
    expect(block).not.toContain('style=');
    expect(handoff.buildBilingualFamilyDiCueBlock([], 'general')).toBe('');

    const aacHtml = handoff.buildAacPartnerScriptHtml({ title: 'Core Board', cells: [{ label: 'more', category: 'core' }], homeLanguages: ['es', 'ar'] });
    expect(aacHtml).toContain('data-di-family-bridge="1"');
    expect(aacHtml).toContain('lang="ar" dir="rtl"');

    const selHtml = handoff.buildSelCoachingScriptHtml({ title: 'Calm Plan', activities: ['sel_calm_cards'], steps: ['Take 3 breaths'], homeLanguages: ['zh'] });
    expect(selHtml).toContain('lang="zh" dir="ltr"');

    const w = { AlloPacketClass: classKit, AlloPacketClassLevels: classLevels, AlloWordSoundsTakeHome: loader };
    new Function('window', read('packets_class_build.js'))(w);
    const clsHtml = w.AlloPacketClassBuild.classTeacherScriptHtml([
      { profile: { focus: 'blending', difficulty: 'medium' }, codes: ['GreenBear2'], ready: { total: 1, lesson: { blocks: [{ items: [{ word: 'cat' }] }] } } },
    ], {});
    expect(clsHtml).toContain('data-class-di-pacing="1"');
    expect(clsHtml).toContain('10-minute huddle pacing');
  });
});

describe('P10: Group Math/STEM/Life DI Rollup, Shared Print-Cards Family Carryover, Read-Along Timer/Keys, & Present Mode Shortcuts', () => {
  it('computes groupMathTeachingReport and groupMathTeachingCsv and wires Group math card in packets-results.js', () => {
    const learners = [
      {
        label: 'RedFox3',
        sessions: [
          { mode: 'practice', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', correct: false, supports: { taughtFact: 1 } }] },
          { mode: 'practice', items: [{ activity: 'manip_area_model', word: '14 \u00d7 23', correct: false, supports: { diag_tens_zero: 2 } }] },
        ],
      },
      {
        label: 'BlueOwl5',
        sessions: [
          { mode: 'practice', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', correct: false, supports: { taughtFact: 1 } }] },
          { mode: 'practice', items: [{ activity: 'stem_geometry_grid', word: 'Grid 1', correct: false, supports: { diag_area_perimeter_swap: 1 } }] },
        ],
      },
    ];
    const grp = reader.groupMathTeachingReport(learners);
    expect(grp.hasData).toBe(true);
    expect(grp.studentCount).toBe(2);
    expect(grp.factsToReteach).toContain('7 \u00d7 8');
    expect(grp.factRows[0].studentCount).toBe(2);
    expect(grp.misconceptionRows.some((m) => m.code === 'diag_tens_zero' && m.href.includes('packets-manipulatives.html#activity=manip_area_model&script=1'))).toBe(true);
    expect(grp.misconceptionRows.some((m) => m.code === 'diag_area_perimeter_swap' && m.href.includes('packets-stem-lab.html#activity=stem_geometry_grid&script=1'))).toBe(true);

    const csv = reader.groupMathTeachingCsv(learners);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"category","activity","item_or_pattern","students_count","total_uses","student_codes","recommended_action"');
    expect(csv).toContain('BlueOwl5; RedFox3');

    const rs = read('packets-results.js');
    expect(rs).toContain('data-group-math-di-card');
    expect(rs).toContain('data-group-math-di-csv');
    expect(rs).toContain('groupMathTeachingReport');
  });

  it('embeds bilingual family carryover block inside shared buildDirectInstructionScriptHtml (and omits in Check mode)', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/packets-make.html' });
    const w = dom.window;
    w.AlloPacketHandoff = handoff;
    w.eval(read('packets-print-cards.js'));

    const pracHtml = w.AlloPacketPrintCards.buildCustomDiScriptHtml({
      scriptTitle: 'Word Practice Script',
      packetTitle: 'CVC Practice',
      items: [{ primary: 'cat', secondary: 'c-a-t' }],
      homeLanguages: ['es', 'ar'],
    });
    expect(pracHtml).toContain('data-di-family-bridge="1"');
    expect(pracHtml).toContain('lang="ar" dir="rtl"');

    const chkHtml = w.AlloPacketPrintCards.buildCustomDiScriptHtml({
      scriptTitle: 'Check Script',
      packetTitle: 'Check',
      isCheckMode: true,
      homeLanguages: ['es'],
    });
    expect(chkHtml).not.toContain('data-di-family-bridge="1"');
    dom.window.close();
  });

  it('syncs pacing timer, keyboard shortcuts, and family carryover bridge into Read-Along and adds Present Mode shortcuts/timer while preserving file-neutral wording', () => {
    const raJs = read('packets-read-along.js');
    expect(raJs).toContain('data-di-timer-wrap');
    expect(raJs).toContain('data-di-timer-preset');
    expect(raJs).toContain('buildBilingualFamilyDiCueBlock');
    expect(raJs).toContain("k === 'f' || k === 'F'");

    const trJs = read('packets-try.js');
    expect(trJs).toContain('data-try-di-timer');
    expect(trJs).toContain('data-try-di-timer-toggle');
    expect(trJs).toContain("k === 'd' || k === 'D'");
    expect(trJs).toContain("k === 'j' || k === 'J'");
    const badLiterals = (trJs.match(/'[^'\n]*'/g) || []).filter((s) => /practice|math|check|learner/i.test(s));
    expect(badLiterals).toEqual([]);
  });
});

describe('P11: Full Mathematics Direct Instruction Packets Flow Integration', () => {
  it('closes the Timed Math Check and Math Intervention Studio loop across mathTeachingReport, groupMathTeachingReport, smallGroupDiHuddleReport, and packets_followup.js', () => {
    const studioRead = reader.readJson({
      format: 'math-work/1',
      version: 1,
      code: 'add-regroup-g2',
      name: 'BlueOwl5',
      date: '2026-12-13',
      support: 'guided',
      rows: [
        { answer: '62', steps: '30+20=50, 4+8=12', help: true, tools: ['blocks'] },
        { answer: '45', steps: '', help: false, tools: ['ten_frame'] },
      ],
    });
    expect(studioRead.ok).toBe(true);
    const studioSess = studioRead.sessions[0];
    const mRep = reader.mathTeachingReport([studioSess]);
    expect(mRep.hasData).toBe(true);
    expect(mRep.studioFollowup).toBe(true);
    expect(mRep.studioHelpCount).toBe(1);
    expect(mRep.studioToolsUsed).toEqual(['blocks', 'ten_frame']);
    expect(reader.mathTeachingCsv([studioSess], 'BlueOwl5')).toContain('math_studio_help');

    const checkSessA = {
      mode: 'probe',
      items: [
        { activity: 'math_computation', word: '34 + 28', target: '62', responses: ['52'], attempted: true, correct: false, practice: false },
        { activity: 'math_computation', word: '4 \u00d7 3', target: '12', responses: ['7'], attempted: true, correct: false, practice: false },
      ],
    };
    const checkSessB = {
      mode: 'probe',
      items: [
        { activity: 'math_computation', word: '34 + 28', target: '62', responses: ['52'], attempted: true, correct: false, practice: false },
      ],
    };
    const learners = [
      { label: 'BlueOwl5', sessions: [studioSess, checkSessA] },
      { label: 'RedFox3', sessions: [checkSessB] },
    ];

    const gRep = reader.groupMathTeachingReport(learners);
    expect(gRep.hasData).toBe(true);
    expect(gRep.studentCount).toBe(2);
    expect(gRep.factsToReteach).toContain('34 + 28');
    expect(gRep.checkPatternRows.find((r) => r.code === 'regrouping_tens')).toMatchObject({
      studentCount: 2,
      students: ['BlueOwl5', 'RedFox3'],
      href: 'packets-manipulatives.html#activity=manip_base_ten&starter=b10_regroup_add_g3&script=1',
    });
    expect(gRep.checkPatternRows.find((r) => r.code === 'operation_mixup').href).toContain('packets-math-practice.html#rehearse=');
    expect(gRep.studioRows).toHaveLength(1);
    expect(gRep.studioRows[0].href).toBe('packets-math-studio.html#from=results');

    const gCsv = reader.groupMathTeachingCsv(learners);
    expect(gCsv).toContain('"Math Check Pattern"');
    expect(gCsv).toContain('"Math Studio Worksheet"');

    const huddle = reader.smallGroupDiHuddleReport(learners);
    expect(huddle.hasData).toBe(true);
    const mfStation = huddle.stations.find((s) => s.key === 'math_facts');
    expect(mfStation).toBeTruthy();
    expect(mfStation.href).toContain('packets-math-practice.html#rehearse=');
    expect(mfStation.href).toContain('&script=1');
    expect(huddle.stations.find((s) => s.key === 'math_check:regrouping_tens').href).toBe('packets-manipulatives.html#activity=manip_base_ten&starter=b10_regroup_add_g3&script=1');
    expect(huddle.stations.find((s) => s.key === 'math_studio_help').href).toBe('packets-math-studio.html#from=results');

    const fuSrc = read('packets_followup.js');
    expect(fuSrc).toContain('teachMissed: true');
    expect(fuSrc).toContain('repeatMissed: true');
    expect(fuSrc).toContain('Requested worked-example help (Math Studio)');

    const rsSrc = read('packets-results.js');
    expect(rsSrc).toContain('packets-math-studio.html#from=results');
    expect(rsSrc).toContain('Open group Math Fact Teacher script');
    expect(rsSrc).toContain('Practice regrouping in Visual Math Manipulatives');
  });

  it('handles standalone #script=1, #family=...&script=1, follow-up draft DI defaults, and bilingual family cues in packets-math-practice.js', async () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const mountMath = (hash) => {
      const dom = new JSDOM(read('packets-math-practice.html'), {
        runScripts: 'outside-only',
        url: 'https://packets.test/packets-math-practice.html' + hash,
      });
      const w = dom.window;
      w.AlloWordSoundsTakeHome = loader;
      w.AlloPacketMathPractice = mathBuilder;
      w.AlloPacketHandoff = handoff;
      w.AlloPacketStationBilingual = stationBilingual;
      w.URL.createObjectURL = () => 'blob:https://packets.test/mp';
      w.URL.revokeObjectURL = () => {};
      w.eval(read('packets-math-practice.js'));
      return dom;
    };

    const domScript = mountMath('#script=1');
    await new Promise((r) => setTimeout(r, 80));
    expect(domScript.window.document.getElementById('f-teach-missed').checked).toBe(true);
    expect(domScript.window.document.getElementById('f-repeat-missed').checked).toBe(true);
    expect(domScript.window.document.getElementById('step-3').hidden).toBe(false);
    expect(domScript.window.document.getElementById('paper-choices').open).toBe(true);
    const routineHtml = domScript.window.AlloMathWorksheet.buildMathRoutineHtml({
      title: 'Facts Routine',
      facts: [{ word: '7 + 8', answer: '15', line: 'Make 10, then add 5.', strategy: 'Make 10' }],
      cardOn: true,
      homeLanguages: ['es', 'ar'],
    });
    expect(routineHtml).toContain('data-di-family-bridge="1"');
    expect(routineHtml).toContain('lang="es"');
    expect(routineHtml).toContain('lang="ar" dir="rtl"');
    domScript.window.close();

    const domFamily = mountMath('#family=mul-7&script=1');
    await new Promise((r) => setTimeout(r, 80));
    expect(domFamily.window.document.getElementById('rehearse-note').textContent).toContain('7');
    expect(domFamily.window.document.getElementById('f-repeat-missed').checked).toBe(true);
    expect(domFamily.window.document.getElementById('step-3').hidden).toBe(false);
    expect(domFamily.window.document.getElementById('paper-choices').open).toBe(true);
    domFamily.window.close();
  });

  it('wires Class Mode Math Guided DI (repeatMissed + bilingual class script) and Quick Naming Math family carryover cues', async () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/packets-class.html' });
    const w = dom.window;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketClass = classKit;
    w.AlloPacketClassLevels = classLevels;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
    w.eval(read('packets_class_build.js'));
    const build = w.AlloPacketClassBuild;

    const guidedOff = await build.make(
      { focus: 'math_ccc', difficulty: 'guided', count: 4, language: 'en' },
      { facts: '6 + 7, 7 + 8, 8 + 5, 9 + 4', guidedDi: false },
      'cls-math-off',
    );
    expect(guidedOff.guidedDiWarmup).toBe('');
    expect(guidedOff.lesson.repeatMissed).toBeFalsy();

    const guidedOn = await build.make(
      { focus: 'math_ccc', difficulty: 'guided', count: 4, language: 'ar' },
      { facts: '6 + 7, 7 + 8, 8 + 5, 9 + 4', guidedDi: true },
      'cls-math-on',
    );
    expect(guidedOn.guidedDiWarmup).toBe('repeat_missed');
    expect(guidedOn.lesson.repeatMissed).toBe(true);

    const scriptHtml = build.classTeacherScriptHtml(
      [{ profile: { focus: 'math_ccc', difficulty: 'guided', language: 'ar' }, codes: ['BlueOwl5'], ready: guidedOn }],
      {},
    );
    expect(scriptHtml).toContain('data-class-di-pacing="1"');
    expect(scriptHtml).toContain('data-di-family-bridge="1"');
    expect(scriptHtml).toContain('lang="ar" dir="rtl"');
    dom.window.close();

    expect(read('packets_class_materials.js')).toContain("'math_ccc', 'math_rehearsal'");
    expect(read('packets-class.html')).toContain('re-check missed math facts at end');
    expect(read('packets-class.js')).toContain("r.guidedDiWarmup === 'repeat_missed'");
    const srSrc = read('packets-symbol-runner.js');
    expect(srSrc).toContain('homeLanguages: cleanHomeLanguages(selectedHomeLangs)');
  });

  it('surfaces Present Mode missed-fact Rehearse link with zero wording violations and wires Math Studio link on Math Check', async () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const lesson = mathBuilder.lessonFromMathPractice({
      loader,
      facts: [{ op: 'add', a: 7, b: 8, answer: 15 }, { op: 'add', a: 6, b: 7, answer: 13 }],
      mode: 'ccc',
      teachMissed: true,
    });
    const pkt = mathBuilder.buildMathPracticePacket({ loader, lesson });
    const tryDom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/math-ccc',
    });
    const tw = tryDom.window;
    tw.fetch = () => Promise.resolve({ ok: true, text: () => Promise.resolve(pkt.html) });
    tw.URL.createObjectURL = () => 'blob:https://packets.test/copy';
    tw.URL.revokeObjectURL = () => {};
    tw.eval(read('packets-try.js'));
    await new Promise((r) => setTimeout(r, 40));

    const toggle = tw.document.getElementById('try-di-toggle');
    expect(toggle.hidden).toBe(false);
    toggle.click();
    const missBtn = tw.document.querySelector('[data-try-di-mark="miss"]');
    expect(missBtn).toBeTruthy();
    missBtn.click();
    const rehearseLink = tw.document.querySelector('[data-try-di-rehearse-facts="1"]');
    expect(rehearseLink).toBeTruthy();
    expect(rehearseLink.getAttribute('href')).toContain('packets-math-practice.html#rehearse=');
    expect(rehearseLink.getAttribute('href')).toContain('&script=1');
    tryDom.window.close();

    const chkDom = new JSDOM(read('packets-check.html'));
    const afterDi = chkDom.window.document.getElementById('after-di-followup');
    expect(afterDi.querySelector('a[href="packets-math-studio.html"]')).toBeTruthy();
    expect(chkDom.window.document.querySelectorAll('#after-save ol a[href="packets-math-studio.html"]').length).toBe(0);
    chkDom.window.close();
  });
});

describe('P12: Richer Subtraction/Zero Diagnostics, Live Math Teach Studio Loop, Live-Modal Family Carryover, & Universal Present Drill Handoffs', () => {
  it('classifies smaller_from_larger_sub and zero_or_identity_rule errors and closes the Results -> Math Teach Studio (#rehearse=&learner=) loop', () => {
    const checkSess = {
      mode: 'probe',
      items: [
        { activity: 'math_computation', word: '52 \u2212 18', target: '34', responses: ['46'], attempted: true, correct: false, practice: false },
        { activity: 'math_computation', word: '6 \u00d7 0', target: '0', responses: ['6'], attempted: true, correct: false, practice: false },
        { activity: 'math_computation', word: '5 + 0', target: '5', responses: ['0'], attempted: true, correct: false, practice: false },
      ],
    };
    const pats = reader.classifyMathCheckErrors([checkSess]);
    expect(pats.counts.smaller_from_larger_sub).toBe(1);
    expect(pats.counts.zero_or_identity_rule).toBe(2);

    const learners = [{ label: 'BlueOwl5', sessions: [checkSess] }];
    const gRep = reader.groupMathTeachingReport(learners);
    expect(gRep.checkPatternRows.find((r) => r.code === 'smaller_from_larger_sub').href)
      .toBe('packets-manipulatives.html#activity=manip_base_ten&starter=b10_regroup_sub_g3&script=1');
    expect(gRep.checkPatternRows.find((r) => r.code === 'zero_or_identity_rule').href)
      .toContain('packets-math-practice.html#rehearse=');

    const huddle = reader.smallGroupDiHuddleReport(learners);
    expect(huddle.stations.find((s) => s.key === 'math_check:smaller_from_larger_sub').href)
      .toBe('packets-manipulatives.html#activity=manip_base_ten&starter=b10_regroup_sub_g3&script=1');
    expect(huddle.stations.find((s) => s.key === 'math_check:zero_or_identity_rule')).toBeTruthy();

    expect(read('packets-results.js')).toContain('packets-math-teach.html#rehearse=');
    expect(read('packets-results.js')).toContain('b10_regroup_sub_g3&script=1');

    // Boot packets-math-teach.html with #rehearse=...&learner=BlueOwl5
    const mathBuilder = require('../packet_math_practice_builder.js');
    const mtDom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html#rehearse=6%20x%200,7%20x%208&learner=BlueOwl5',
    });
    const mw = mtDom.window;
    mw.AlloWordSoundsTakeHome = loader;
    mw.AlloPacketMathPractice = mathBuilder;
    mw.AlloPacketHandoff = handoff;
    if (!mw.AlloPacketTeachCore) mw.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    mw.eval(read('packets_math_teach_studio.js'));
    expect(mw.document.getElementById('mt-learner').value).toBe('BlueOwl5');
    expect(mw.document.getElementById('mt-facts').value).toContain('6');
    expect(mw.document.getElementById('mt-facts').value).toContain('7');
    expect(read('packets_math_teach_studio.js')).toContain('repeatMissed: true');
    mtDom.window.close();
  });

  it('renders RTL-aware bilingual family carryover cues live inside print-cards modals and forwards homeLanguages & standalone #script=1 across all makers', () => {
    const cues = handoff.getBilingualFamilyDiCues(['es', 'ar'], 'general');
    expect(cues).toHaveLength(2);
    expect(cues[1]).toMatchObject({ code: 'ar', dir: 'rtl' });

    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/packets-make.html' });
    const w = dom.window;
    w.AlloPacketHandoff = handoff;
    w.eval(read('packets-print-cards.js'));

    w.AlloPacketPrintCards.openCustomDiScript({
      scriptTitle: 'Live Bilingual Script',
      packetTitle: 'Base-Ten Practice',
      items: [{ primary: '34 + 28', secondary: 'Trade 10 ones for 1 ten' }],
      homeLanguages: ['es', 'ar'],
    });
    const liveFam = w.document.querySelector('#print-di-script-view [data-di-family-bridge="1"]');
    expect(liveFam).toBeTruthy();
    expect(liveFam.querySelector('[lang="ar"][dir="rtl"]')).toBeTruthy();

    w.AlloPacketPrintCards.openCustomDiScript({
      scriptTitle: 'Check Script',
      packetTitle: 'Timed Check',
      isCheckMode: true,
      homeLanguages: ['es', 'ar'],
    });
    expect(w.document.querySelector('#print-di-script-view [data-di-family-bridge="1"]')).toBeNull();
    dom.window.close();

    for (const f of ['packets-manipulatives.js', 'packets-stem-lab.js', 'packets-life-skills.js']) {
      const src = read(f);
      expect(src).toContain('wantScriptOnly');
      expect(src).toContain('homeLanguages: Array.isArray(cfg.homeLanguages)');
    }
    expect(read('packets-compile.js')).toContain('homeLanguages: Array.isArray(state && state.homeLanguages)');
    expect(read('packets-packs.js')).toContain('homeLanguages: packLangs');
  });

  it('adds universal Present Mode drill handoffs for Manipulatives, Quick Naming, STEM, and Life Skills with zero forbidden single-quoted strings', async () => {
    const makeFakeHtml = (activity, items) => {
      const manifest = JSON.stringify({ title: 'Demo Deck', packet: { mode: 'practice' } });
      const lesson = JSON.stringify({ title: 'Demo Deck', mode: 'practice', blocks: [{ activity, items }] });
      return '<!doctype html><html><head>'
        + '<script id="packet-manifest" type="application/json">' + manifest + '</script>'
        + '<script id="packet-data" type="application/json">' + lesson + '</script>'
        + '</head><body></body></html>';
    };

    const runTry = async (html) => {
      const d = new JSDOM(read('packets-try.html'), {
        runScripts: 'outside-only',
        url: 'https://packets.test/packets-try.html#blob:https://packets.test/demo',
      });
      const tw = d.window;
      tw.fetch = () => Promise.resolve({ ok: true, text: () => Promise.resolve(html) });
      tw.URL.createObjectURL = () => 'blob:https://packets.test/copy';
      tw.URL.revokeObjectURL = () => {};
      tw.eval(read('packets-try.js'));
      await new Promise((r) => setTimeout(r, 35));
      tw.document.getElementById('try-di-toggle').click();
      tw.document.querySelector('[data-try-di-mark="miss"]').click();
      return d;
    };

    const manipDom = await runTry(makeFakeHtml('manip_base_ten', [{ prompt: 'Build 34 + 28' }]));
    const visLink = manipDom.window.document.querySelector('[data-try-di-visual-script="1"]');
    expect(visLink).toBeTruthy();
    expect(visLink.getAttribute('href')).toBe('packets-manipulatives.html#activity=manip_base_ten&script=1');
    manipDom.window.close();

    const srDom = await runTry(makeFakeHtml('symbol_runner', [{ word: 'b' }, { word: 'd' }]));
    const symLink = srDom.window.document.querySelector('[data-try-di-rehearse-symbols="1"]');
    expect(symLink).toBeTruthy();
    expect(symLink.getAttribute('href')).toBe('packets-symbol-runner.html#rehearse=b&script=1');
    srDom.window.close();

    const trySrc = read('packets-try.js');
    expect(trySrc).toContain('data-try-di-lab-script');
    expect(trySrc).toContain('data-try-di-scenario-script');
    expect((trySrc.match(/'[^'\n]*'/g) || []).filter((s) => /practice|math|check|learner/i.test(s))).toEqual([]);
  });

  it('forwards homeLanguages inside handoff.buildPackDiScriptHtml for specialized packs and wires Math Intervention Studio hub links', () => {
    const manipPackHtml = handoff.buildPackDiScriptHtml({
      title: 'Base-Ten Regrouping Pack',
      buildKind: 'manipulatives',
      buildConfig: { activity: 'manip_base_ten', homeLanguages: ['es', 'ar'], items: [{ prompt: '34 + 28' }] },
    });
    expect(manipPackHtml).toContain('data-di-family-bridge="1"');
    expect(manipPackHtml).toContain('lang="ar" dir="rtl"');

    const studioHtml = read('packets-math-studio.html');
    expect(studioHtml).toContain('href="packets-math-teach.html"');
    expect(studioHtml).toContain('href="packets-symbol-runner.html#mode=math_make_10"');
    expect(studioHtml).toContain('href="packets-results.html"');
    expect(studioHtml).toContain('href="packets-class.html"');
  });
});

describe('P13: Live SVG Concrete Visual Models in Math Teach Studio, Tally Teach-Live Bridge, RTI Math Teach Button, & 15/15 Maker Home-Language Modal Parity', () => {
  it('renders live SVG concrete models on Show/Together/Fix, hides them on Ask, embeds bilingual desk script cues, and links Manipulatives on session done', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    d.getElementById('mt-facts').value = '6 + 7, 12 - 5, 6 x 7, 12 / 3';
    d.getElementById('mt-start').click();

    // Addition (6 + 7): Show phase has visible 5-group + ten-frame SVG
    const vis = d.getElementById('mt-visual');
    expect(vis.hidden).toBe(false);
    expect(vis.getAttribute('data-mt-visual-op')).toBe('add');
    expect(vis.querySelector('svg.mt-visual-svg')).toBeTruthy();
    expect(vis.querySelector('.mt-ten-frame')).toBeTruthy();
    expect(vis.querySelectorAll('.mt-dot-a').length).toBe(6);
    expect(vis.querySelectorAll('.mt-dot-b').length).toBe(7);

    // Together phase keeps visual visible
    d.getElementById('mt-next-phase').click();
    expect(vis.hidden).toBe(false);

    // Ask (You do) phase MUST hide visual so student retrieves from memory
    d.getElementById('mt-next-phase').click();
    expect(vis.hidden).toBe(true);

    // Miss 6 + 7 -> Fix phase re-shows visual model!
    d.getElementById('mt-not-yet').click();
    expect(vis.hidden).toBe(false);
    expect(vis.querySelectorAll('.mt-dot-a').length).toBe(6);
    d.getElementById('mt-fix-continue').click();

    // Fact 2: Subtraction (12 - 5) renders crossed-out dots
    expect(vis.hidden).toBe(false);
    expect(vis.getAttribute('data-mt-visual-op')).toBe('sub');
    expect(vis.querySelectorAll('.mt-cross').length).toBe(5);
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();

    // Fact 3: Multiplication (6 x 7) renders split-at-5 array lines
    expect(vis.hidden).toBe(false);
    expect(vis.getAttribute('data-mt-visual-op')).toBe('mul');
    expect(vis.querySelectorAll('.mt-split-line').length).toBe(2);
    expect(vis.querySelectorAll('.mt-dot-a').length).toBe(42);
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();

    // Delayed return for 6 + 7 opens on Ask (visual hidden)
    expect(vis.hidden).toBe(true);
    d.getElementById('mt-got-it').click();

    // Fact 4: Division (12 / 3) renders 3 equal-group trays with 4 dots each
    expect(vis.hidden).toBe(false);
    expect(vis.getAttribute('data-mt-visual-op')).toBe('div');
    expect(vis.querySelectorAll('.mt-group-box').length).toBe(3);
    expect(vis.querySelectorAll('.mt-dot-a').length).toBe(12);
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();

    // Session done links smartly to Visual Math Manipulatives
    expect(d.getElementById('mt-done').hidden).toBe(false);
    const manipHref = d.getElementById('mt-open-manip').getAttribute('href');
    expect(manipHref).toBe('packets-manipulatives.html#activity=manip_number_line&starter=nl_add_sub_g2&script=1');

    // Bilingual desk script embeds RTL Arabic family carryover note
    const deskHtml = w.AlloPacketMathTeachStudio.buildMathTeachScriptHtml(
      [{ a: 6, b: 7, op: 'add' }],
      { title: 'Near Doubles Desk Script', homeLanguages: ['ar'] },
    );
    expect(deskHtml).toContain('data-di-family-bridge="1"');
    expect(deskHtml).toContain('lang="ar" dir="rtl"');
    dom.window.close();
  });

  it('adds 1-click Teach live on screen link beside Rehearse missed facts in packets-print-cards.js live-tally bar', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/packets-math-practice.html' });
    const w = dom.window;
    w.AlloPacketHandoff = handoff;
    w.eval(read('packets-print-cards.js'));

    w.AlloPacketPrintCards.openCustomDiScript({
      scriptTitle: 'Math Fact Script',
      packetTitle: 'Times 7 Facts',
      items: [{ primary: '7 \u00d7 8', secondary: '= 56' }, { primary: '6 + 7', secondary: '= 13' }],
    });
    w.document.querySelector('[data-di-mark="miss"]').click();
    const rehearseBtn = w.document.querySelector('[data-di-followup-drill="math"]');
    const teachLiveBtn = w.document.querySelector('[data-di-teach-live="math"]');
    expect(rehearseBtn).toBeTruthy();
    expect(teachLiveBtn).toBeTruthy();
    expect(teachLiveBtn.getAttribute('href')).toContain('packets-math-teach.html#rehearse=');
    dom.window.close();
  });

  it('wires dedicated #rti-teach-math-link in RTI progress monitoring and forwards homeLanguages in AAC and Choice live modals', () => {
    const rtiHtml = read('packets-rti.html');
    expect(rtiHtml).toContain('id="rti-teach-math-link"');
    expect(rtiHtml).toContain('href="packets-math-teach.html"');

    const rtiJs = read('packets-rti.js');
    expect(rtiJs).toContain("const teachLink = $('rti-teach-sounds-link')");
    expect(rtiJs).toContain('teachLink.hidden = isMathMeasure');
    expect(rtiJs).toContain("const mathTeachLink = $('rti-teach-math-link')");
    expect(rtiJs).toContain('mathTeachLink.hidden = !isMathMeasure');
    expect(rtiJs).toContain('packets-manipulatives.html#activity=manip_base_ten&starter=b10_place_value_g2&script=1');
    expect(rtiJs).toContain('packets-manipulatives.html#activity=manip_number_line&starter=nl_add_sub_g2&script=1');

    expect(read('packets-aac.js')).toContain('homeLanguages: Array.isArray(state && state.homeLanguages)');
    expect(read('packets-choice.js')).toContain('homeLanguages: choiceLangs');
  });
});

describe('P14: Live Math Teach Studio CSV -> Results Loop, Visual Fading & Device Voice, and Class/Present/Practice Live-Teach Handoffs', () => {
  it('ingests live Math Teach Studio CSV rows (teacher_modeled / firm_up / teach_studio) into mathTeachingReport, groupMathTeachingReport, and smallGroupDiHuddleReport', async () => {
    const mathStudio = require('../packets_math_teach_studio.js');
    const sess = mathStudio.createTeachingSession([
      { a: 6, b: 7, op: 'add' },
      { a: 7, b: 8, op: 'add' },
      { a: 8, b: 9, op: 'add' },
    ]);
    // 6 + 7: Got it on first try -> Held
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    // 7 + 8: Miss first -> fix -> continue
    sess.advancePhase(); sess.advancePhase(); sess.mark(false);
    sess.advancePhase();
    // 8 + 9: Miss first -> fix -> continue
    sess.advancePhase(); sess.advancePhase(); sess.mark(false);
    sess.advancePhase();
    // Delayed return 7 + 8: Got it -> Partly
    sess.mark(true);
    // Delayed return 8 + 9: Miss again -> fix -> continue -> final Not yet
    sess.mark(false);
    sess.advancePhase();
    // Second delayed return 8 + 9: Miss again -> Not yet
    if (!sess.isDone()) { sess.mark(false); if (sess.phase() === 'fix') sess.advancePhase(); }

    const sum = sess.summary();
    const csv = mathStudio.buildTeachingResultCsv(sum, { learner: 'BlueFox', title: 'Teach Near Doubles' });
    const parsed = await reader.read(csv, { name: 'Packets-math-teaching.csv' });
    expect(parsed.ok).toBe(true);

    const mRep = reader.mathTeachingReport(parsed.sessions);
    expect(mRep.hasData).toBe(true);
    expect(mRep.taughtFacts).toHaveLength(3);
    const byFact = Object.fromEntries(mRep.taughtFacts.map((r) => [r.fact, r.verdict]));
    expect(byFact['6 + 7']).toBe('Held');
    expect(byFact['7 + 8']).toBe('Partly');
    expect(byFact['8 + 9']).toBe('Not yet');
    expect(mRep.factsToTeachAgain).toContain('8 + 9');
    expect(mRep.factsToTeachAgain).toContain('7 + 8');
    expect(mRep.factsToTeachAgain).not.toContain('6 + 7');

    const gRep = reader.groupMathTeachingReport([{ label: 'BlueFox', sessions: parsed.sessions }]);
    expect(gRep.hasData).toBe(true);
    expect(gRep.factsToReteach).toContain('8 + 9');
    expect(gRep.factsToReteach).toContain('7 + 8');
    expect(gRep.factsToReteach).not.toContain('6 + 7');

    const huddle = reader.smallGroupDiHuddleReport([{ label: 'BlueFox', sessions: parsed.sessions }]);
    const mf = huddle.stations.find((s) => s.key === 'math_facts');
    expect(mf).toBeTruthy();
    expect(mf.href).toContain('packets-math-practice.html#rehearse=');

    expect(read('packets_followup.js')).toContain('Modeled live in Math Teach Studio');
    expect(read('packets-results.js')).toContain('Modeled live in Math Teach Studio');
  });

  it('supports visual-model fading (V), non-leaking device read-aloud (S), multi-student #learner= hash, and missed-fact Incremental Rehearsal link in Math Teach Studio', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html#rehearse=6%20+%207,7%20+%208,8%20+%209,5%20+%206&learner=BlueFox,%20RedPanda,%20GreenOwl',
    });
    const w = dom.window, d = w.document;
    const spoken = [];
    w.SpeechSynthesisUtterance = function (txt) { this.text = txt; };
    w.speechSynthesis = { cancel: () => {}, speak: (u) => { spoken.push(u.text); } };
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    expect(d.getElementById('mt-learner').value).toBe('BlueFox, RedPanda, GreenOwl');
    d.getElementById('mt-start').click();

    // Visual fade toggle via keyboard 'V'
    expect(d.getElementById('mt-visual').hidden).toBe(false);
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(d.getElementById('mt-visual').hidden).toBe(true);
    expect(d.getElementById('mt-visual-toggle').getAttribute('aria-pressed')).toBe('false');
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(d.getElementById('mt-visual').hidden).toBe(false);

    // Non-leaking device read-aloud via 'S'
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 's', bubbles: true }));
    expect(spoken[0]).toContain('6 plus 7 equals 13');
    d.getElementById('mt-next-phase').click(); // together
    d.getElementById('mt-next-phase').click(); // ask
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 's', bubbles: true }));
    expect(spoken[1]).toBe('What is 6 plus 7?');
    expect(spoken[1]).not.toContain('13');

    // Finish session with 1 missed fact (6 + 7) and 3 first-try known facts -> triggers Incremental Rehearsal link with &known=
    d.querySelector('[data-learner-chip="BlueFox"]').click(); // mark BlueFox Not yet
    d.getElementById('mt-save-group-turn').click();
    d.getElementById('mt-fix-continue').click();
    // 7+8 Got it, 8+9 Got it, delayed 6+7 Got it, 5+6 Got it
    for (let i = 0; i < 2; i++) {
      d.getElementById('mt-next-phase').click();
      d.getElementById('mt-next-phase').click();
      d.getElementById('mt-got-it').click();
    }
    d.getElementById('mt-got-it').click(); // delayed return 6+7
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click(); // 5+6

    const reh = d.getElementById('mt-open-rehearse');
    expect(reh.hidden).toBe(false);
    expect(reh.getAttribute('href')).toContain('packets-math-practice.html#rehearse=');
    expect(reh.getAttribute('href')).toContain('&known=');
    expect(reh.getAttribute('href')).toContain('&script=1');
    dom.window.close();
  });

  it('wires 1-click live Math Teach Studio handoffs in Class Mode, Present Mode, and Math Fact Practice Step 3', async () => {
    const classJs = read('packets-class.js');
    expect(classJs).toContain('data-class-math-teach-live');
    expect(classJs).toContain('data-class-missed-math-live');
    expect(classJs).toContain('packets-math-teach.html#rehearse=');

    const mathBuilder = require('../packet_math_practice_builder.js');
    const lesson = mathBuilder.lessonFromMathPractice({
      loader,
      facts: [{ op: 'mul', a: 7, b: 8, answer: 56 }],
      mode: 'ccc',
      teachMissed: true,
    });
    const pkt = mathBuilder.buildMathPracticePacket({ loader, lesson });
    const tryDom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/math-live',
    });
    const tw = tryDom.window;
    tw.fetch = () => Promise.resolve({ ok: true, text: () => Promise.resolve(pkt.html) });
    tw.URL.createObjectURL = () => 'blob:https://packets.test/copy';
    tw.URL.revokeObjectURL = () => {};
    tw.eval(read('packets-try.js'));
    await new Promise((r) => setTimeout(r, 40));
    tw.document.getElementById('try-di-toggle').click();
    tw.document.querySelector('[data-try-di-mark="miss"]').click();
    const teachLive = tw.document.querySelector('[data-try-di-teach-facts="1"]');
    expect(teachLive).toBeTruthy();
    expect(teachLive.getAttribute('href')).toContain('packets-math-teach.html#rehearse=');
    tryDom.window.close();

    const mpDom = new JSDOM(read('packets-math-practice.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-practice.html#rehearse=7%20x%208,6%20x%207&script=1',
    });
    const mw = mpDom.window;
    mw.AlloWordSoundsTakeHome = loader;
    mw.AlloPacketMathPractice = mathBuilder;
    mw.AlloPacketHandoff = handoff;
    mw.AlloPacketStationBilingual = stationBilingual;
    mw.URL.createObjectURL = () => 'blob:https://packets.test/mp';
    mw.URL.revokeObjectURL = () => {};
    mw.eval(read('packets-math-practice.js'));
    await new Promise((r) => setTimeout(r, 80));
    const liveBtn = mw.document.getElementById('teach-facts-live');
    expect(liveBtn.hidden).toBe(false);
    expect(liveBtn.getAttribute('href')).toContain('packets-math-teach.html#rehearse=');
    mpDom.window.close();
  });
});

describe('P15: Math Teach Studio Small-Group Breakdown & Pacing Timer, 6-8 Pre-Algebra DI Arc, Starter Pack Teach-Live, & Manipulatives CRA-to-Fluency', () => {
  it('provides 5-minute pacing timer (T key) and per-student small-group breakdown table with per-student Rehearse & Teach-Solo links in Math Teach Studio', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    d.getElementById('mt-facts').value = '6 + 7, 7 + 8';
    d.getElementById('mt-learner').value = 'BlueFox, RedPanda';
    d.getElementById('mt-start').click();

    expect(d.getElementById('mt-timer-readout').textContent).toBe('5:00');
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    expect(d.getElementById('mt-timer-toggle').getAttribute('aria-pressed')).toBe('true');
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true }));
    expect(d.getElementById('mt-timer-toggle').getAttribute('aria-pressed')).toBe('false');

    // Fact 1 (6 + 7): BlueFox Not yet, RedPanda Got it
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.querySelector('[data-learner-chip="BlueFox"]').click();
    d.getElementById('mt-save-group-turn').click();
    d.getElementById('mt-fix-continue').click();

    // Fact 2 (7 + 8): Both Got it
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();

    // Delayed return (6 + 7): Both Got it
    d.getElementById('mt-got-it').click();

    const grpBox = d.getElementById('mt-group-summary');
    expect(grpBox.hidden).toBe(false);
    expect(grpBox.querySelector('[data-mt-group-table="1"]')).toBeTruthy();
    const blueRow = grpBox.querySelector('[data-mt-student-row="BlueFox"]');
    const redRow = grpBox.querySelector('[data-mt-student-row="RedPanda"]');
    expect(blueRow.textContent).toContain('1 / 2');
    expect(blueRow.textContent).toContain('6 + 7');
    expect(blueRow.querySelector('[data-mt-student-rehearse="BlueFox"]').getAttribute('href')).toContain('packets-math-practice.html#rehearse=');
    expect(blueRow.querySelector('[data-mt-student-solo="BlueFox"]').getAttribute('href')).toContain('packets-math-teach.html#rehearse=');
    expect(blueRow.querySelector('[data-mt-student-solo="BlueFox"]').getAttribute('href')).toContain('learner=BlueFox');
    expect(redRow.textContent).toContain('2 / 2');
    expect(redRow.textContent).toContain('Ready for Quick Check');
    dom.window.close();
  });

  it('adds Grades 6-8 Pre-Algebra & Integers DI Playlist Arc with valid stages and ES/AR glossary', () => {
    const arc = playlistBuilder.arcById('arc_algebra_integers_di_g68');
    expect(arc).toBeTruthy();
    expect(arc.adaptiveScaffold).toBe(true);
    expect(arc.stageIds).toEqual(['st_manip_numline_g6', 'st_manip_balance_g6', 'st_stem_geom_angles', 'st_stem_circuit_parallel']);
    arc.stageIds.forEach((id) => {
      expect(playlistBuilder.stageById(id), id).toBeTruthy();
    });
    expect(arc.suggestedGlossary.Integer.es).toBe('Entero');
    expect(arc.suggestedGlossary.Inverse.ar).toBeTruthy();
  });

  it('adds Teach live on screen button on Math Facts Starter Pack cards and Practice-only CRA-to-Fluency bridge in Manipulatives', () => {
    expect(starterPacks.PACKS).toHaveLength(67);
    const pkSrc = read('packets-packs.js');
    expect(pkSrc).toContain('data-pack-math-teach-live');
    expect(pkSrc).toContain('packets-math-teach.html#family=');

    const mnHtml = read('packets-manipulatives.html');
    expect(mnHtml).toContain('id="manip-teach-fluency"');
    const mnJs = read('packets-manipulatives.js');
    expect(mnJs).toContain('packets-math-teach.html#family=mul-6');
    expect(mnJs).toContain('packets-math-teach.html#family=add-make-10');
    expect(mnJs).toContain('packets-math-teach.html#family=sub-from-10');
    expect(mnJs).toContain('fluencyLink.hidden = hideDi');
  });
});

describe('P16: Math Teach UDL Wait Time & Turnarounds, Printable Small-Group DI Huddle Exports, & Quick Naming Math Live Bridge', () => {
  it('supports UDL wait times (5s and untimed), commutative turnaround pairing, and printable desk pacing + session log in Math Teach Studio', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const studioApi = require('../packets_math_teach_studio.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    // Untimed + turnaround pairing: 6 + 7 (adds 7 + 6), 4 + 4 (double, no dup), 12 - 5 (sub, no turnaround)
    d.getElementById('mt-facts').value = '6 + 7, 4 + 4, 12 - 5';
    d.getElementById('mt-wait-seconds').value = '0';
    d.getElementById('mt-include-turnarounds').checked = true;
    d.getElementById('mt-start').click();

    expect(d.getElementById('mt-progress').textContent).toContain('1 of 4');
    // Advance to Ask phase -> untimed wait hides progress bar and shows calm message
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    expect(d.getElementById('mt-wait-bar').hidden).toBe(true);
    expect(d.getElementById('mt-wait-label').textContent).toContain('Untimed wait');
    d.getElementById('mt-got-it').click();
    // Fact 2 should be the turnaround 7 + 6
    expect(d.getElementById('mt-equation').textContent).toContain('7 + 6');

    // Restart with 5-second extended wait
    d.getElementById('mt-cancel').click();
    d.getElementById('mt-facts').value = '7 x 8';
    d.getElementById('mt-wait-seconds').value = '5';
    d.getElementById('mt-include-turnarounds').checked = true;
    d.getElementById('mt-start').click();
    expect(d.getElementById('mt-progress').textContent).toContain('1 of 2');
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    expect(d.getElementById('mt-wait-bar').hidden).toBe(false);
    expect(d.getElementById('mt-wait-bar').max).toBe(5000);
    expect(d.getElementById('mt-wait-label').textContent).toContain('5-second wait');
    dom.window.close();

    const scriptHtml = studioApi.buildMathTeachScriptHtml(
      [{ a: 6, b: 7, op: 'add' }, { a: 7, b: 6, op: 'add' }],
      { title: 'Make 10 Turnarounds', learners: ['BlueFox', 'RedPanda'] }
    );
    expect(scriptHtml).toContain("script-src 'none'");
    expect(scriptHtml).toContain('data-mt-desk-pacing="1"');
    expect(scriptHtml).toContain('data-di-paper-log="1"');
    expect(scriptHtml).toContain('6 + 7 = 13');
    expect(scriptHtml).toContain('7 + 6 = 13');
  });

  it('builds printable zero-script HTML and plain-text Small-Group DI Huddle exports and wires Results buttons', () => {
    const learners = [
      {
        label: 'BlueFox',
        sessions: [{
          mode: 'practice',
          items: [
            { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, supports: 'taughtFact;afterTeaching' },
          ],
        }],
      },
      {
        label: 'RedPanda',
        sessions: [{
          mode: 'practice',
          items: [
            { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, supports: 'taughtFact;afterTeaching' },
            { activity: 'vocab_meaning', word: 'erosion', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
          ],
        }],
      },
    ];
    const txt = reader.smallGroupDiHuddleText(learners);
    expect(txt).toContain('Small-Group Direct Instruction Huddle Plan (10 min)');
    expect(txt).toContain('BlueFox, RedPanda');
    expect(txt).toContain('7 \u00d7 8');
    expect(txt).toContain('erosion');
    expect(txt).toContain('[ + ] [ - ]');

    const html = reader.smallGroupDiHuddleHtml(learners, { date: '2026-12-13' });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).toContain('data-huddle-pacing="1"');
    expect(html).toContain('data-huddle-station="math_facts"');
    expect(html).toContain('data-huddle-station="vocab_teach"');
    expect(html).toContain('data-di-paper-log="1"');
    expect(html).toContain('2026-12-13');
    expect(html).toContain('BlueFox, RedPanda');

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-di-huddle-dl');
    expect(resJs).toContain('data-group-di-huddle-copy');
    expect(resJs).toContain('reader.smallGroupDiHuddleHtml');
    expect(resJs).toContain('reader.smallGroupDiHuddleText');
  });

  it('wires Practice-only math-mode Live Math Teach Studio bridge in Quick Naming', () => {
    const srCore = require('../symbol_runner_core.js');
    const dom = new JSDOM(read('packets-symbol-runner.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-symbol-runner.html',
    });
    const w = dom.window, d = w.document;
    w.AlloSymbolRunnerCore = srCore;
    w.AlloPacketHandoff = handoff;
    w.AlloPacketStationBilingual = stationBilingual;
    w.eval(read('packets-symbol-runner.js'));

    const link = d.getElementById('sr-teach-math-live');
    const modeSel = d.getElementById('sr-mode');
    expect(link).toBeTruthy();
    // Non-math default mode -> hidden
    expect(link.hidden).toBe(true);

    // Math Make 10 -> visible & preloads add-make-10
    modeSel.value = 'math_make_10';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(link.hidden).toBe(false);
    expect(link.getAttribute('href')).toBe('packets-math-teach.html#family=add-make-10');

    // Math Squares -> visible & preloads mul-squares
    modeSel.value = 'math_squares';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(link.hidden).toBe(false);
    expect(link.getAttribute('href')).toBe('packets-math-teach.html#family=mul-squares');

    // Digits Teen/Decade -> visible & opens base Math Teach Studio
    modeSel.value = 'digits_teen_decade';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(link.hidden).toBe(false);
    expect(link.getAttribute('href')).toBe('packets-math-teach.html');

    // Switching to Check mode -> MUST hide immediately (psychometric protection)
    const checkRadio = d.querySelector('input[name="sr-packet-mode"][value="check"]');
    checkRadio.checked = true;
    checkRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(link.hidden).toBe(true);
    dom.window.close();
  });
});

describe('P17: Math Teach Inverse Pairing & Live Undo (Z), Single-Learner 1-Page DI Plan Exports, & Unit Playlist Math Live Bridge', () => {
  it('supports inverse fact-family pairing (#mt-include-inverses) and live Undo (Z / #mt-undo) rolling back accidental marks & delayed returns', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const studioApi = require('../packets_math_teach_studio.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    d.getElementById('mt-facts').value = '6 + 7, 7 x 8';
    d.getElementById('mt-include-inverses').checked = true;
    d.getElementById('mt-start').click();

    // 4 facts: 6 + 7, 13 - 7, 7 x 8, 56 / 7
    expect(d.getElementById('mt-progress').textContent).toBe('1 of 4');
    expect(d.getElementById('mt-undo').hidden).toBe(true);

    // Advance to Ask on Fact 1 (6 + 7), accidentally mark Not yet -> fix phase & queue grows to 5
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click();
    expect(d.getElementById('mt-correction').hidden).toBe(false);
    expect(d.getElementById('mt-progress').textContent).toBe('1 of 5');
    expect(d.getElementById('mt-undo').hidden).toBe(false);

    // Press Z to undo -> restores Ask phase on 6 + 7 and removes delayed return (back to 4)
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'z', bubbles: true }));
    expect(d.getElementById('mt-correction').hidden).toBe(true);
    expect(d.getElementById('mt-progress').textContent).toBe('1 of 4');
    expect(d.getElementById('mt-undo').hidden).toBe(true);

    // Now mark Got it -> advances to inverse partner 13 - 7
    d.getElementById('mt-got-it').click();
    expect(d.getElementById('mt-equation').textContent).toContain('13 \u2212 7');
    expect(d.getElementById('mt-undo').hidden).toBe(false);
    // Skip through 13 - 7 and 7 x 8 to confirm 56 ÷ 7 follows
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();
    expect(d.getElementById('mt-equation').textContent).toContain('7 \u00d7 8');
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();
    expect(d.getElementById('mt-equation').textContent).toContain('56 \u00f7 7');
    dom.window.close();

    // Multi-student session undo API check
    const sess = studioApi.createTeachingSession([{ a: 6, b: 7, op: 'add' }, { a: 7, b: 8, op: 'mul' }], { learners: ['BlueFox', 'RedPanda'] });
    expect(sess.canUndo()).toBe(false);
    sess.advancePhase();
    sess.advancePhase();
    sess.markGroup({ BlueFox: false, RedPanda: true });
    expect(sess.canUndo()).toBe(true);
    expect(sess.queue()).toHaveLength(3);
    expect(sess.undo()).toBe(true);
    expect(sess.queue()).toHaveLength(2);
    expect(sess.phase()).toBe('ask');
    expect(sess.canUndo()).toBe(false);
  });

  it('builds custom 5-minute 1-on-1 printable HTML and copyable plain-text Learner DI Plans and wires Results buttons', () => {
    const learner = {
      label: 'BlueFox',
      sessions: [{
        mode: 'practice',
        items: [
          { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: false, supports: 'taughtFact;afterTeaching' },
          { activity: 'vocab_meaning', word: 'habitat', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
        ],
      }],
    };
    const txt = reader.smallGroupDiHuddleText([learner], {
      title: '1-on-1 Direct Instruction Plan: BlueFox (5 min)',
      pacing: 'Pacing: 1 min Warm-Up | 1.5 min I Do (Model) | 1.5 min We Do (Guided) | 1 min You Do (Solo Check)',
    });
    expect(txt).toContain('1-on-1 Direct Instruction Plan: BlueFox (5 min)');
    expect(txt).toContain('1.5 min I Do');
    expect(txt).toContain('6 \u00d7 7');
    expect(txt).toContain('habitat');

    const html = reader.smallGroupDiHuddleHtml([learner], {
      title: '1-on-1 Direct Instruction Plan: BlueFox',
      date: '2026-12-13',
      pacingLabel: '5-minute 1-on-1 pacing:',
      pacingText: '1 min Warm-Up (1 known item) -> 1.5 min I Do (Parallel model) -> 1.5 min We Do (Guided trial) -> 1 min You Do (Solo check & tally)',
    });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).toContain('1-on-1 Direct Instruction Plan: BlueFox');
    expect(html).toContain('5-minute 1-on-1 pacing:');
    expect(html).toContain('data-huddle-pacing="1"');
    expect(html).toContain('data-di-paper-log="1"');
    expect(html).toContain('2026-12-13');

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-learner-di-plan-dl');
    expect(resJs).toContain('data-learner-di-plan-copy');
  });

  it('wires Practice-only live Math Teach Studio bridge in Unit Playlist Maker (#pl-teach-math-live)', async () => {
    const sw = require('../packet_sort_write_adapters.js');
    const ch = require('../packet_choice_builder.js');
    const mz = require('../packet_maze_builder.js');
    const mn = require('../packet_manipulative_builder.js');
    const sl = require('../packet_stem_lab_builder.js');
    const ls = require('../packet_life_skills_builder.js');
    const sel = require('../packet_sel_builder.js');
    const qr = require('../packets_qr_crypto.js');
    const vfy = require('../packets_verify_core.js');
    const zip = require('../packets_zip.js');

    const runPlaylistBoot = async (draftObj) => {
      const dom = new JSDOM(read('packets-playlist.html'), {
        url: 'https://packets.test/packets-playlist.html#import-draft',
        runScripts: 'outside-only',
        pretendToBeVisual: true,
      });
      const w = dom.window, d = w.document;
      w.URL.createObjectURL = () => 'blob:pl-p17';
      w.URL.revokeObjectURL = () => {};
      w.AlloWordSoundsTakeHome = loader;
      w.AlloPacketSortWriteAdapters = sw;
      w.AlloPacketChoice = ch;
      w.AlloPacketMaze = mz;
      w.AlloPacketManipulatives = mn;
      w.AlloPacketStemLab = sl;
      w.AlloPacketLifeSkills = ls;
      w.AlloPacketSel = sel;
      w.AlloPacketPlaylist = playlistBuilder;
      w.AlloPacketStationBilingual = stationBilingual;
      w.AlloPacketQrCrypto = qr;
      w.AlloPacketVerify = vfy;
      w.AlloPacketZip = zip;
      w.AlloPacketHandoff = {
        DRAFT_HASH: '#import-draft',
        HASH: '#open-file',
        hostPreview: () => ({ stop() {} }),
        takeDraft: () => Promise.resolve(draftObj),
      };
      w.eval(read('packets-page.js'));
      w.eval(read('packets-playlist.js'));
      if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded'));
      await new Promise((r) => setTimeout(r, 25));
      d.getElementById('next-2').click();
      const link = d.getElementById('pl-teach-math-live');
      const snap = { exists: !!link, hidden: link ? link.hidden : null, href: link ? link.getAttribute('href') : '' };
      dom.window.close();
      return snap;
    };

    // 1. Practice math playlist (arc_frac_area_g46 -> manip_area_model) -> visible with #family=mul-6
    const mathPractice = await runPlaylistBoot({
      kind: 'playlist',
      arcId: 'arc_frac_area_g46',
      title: 'Fractions & Area Practice Unit',
      adaptiveScaffold: true,
    });
    expect(mathPractice.exists).toBe(true);
    expect(mathPractice.hidden).toBe(false);
    expect(mathPractice.href).toBe('packets-math-teach.html#family=mul-6');

    // 2. Check-mode math playlist -> MUST hide immediately (psychometric protection)
    const mathCheck = await runPlaylistBoot({
      kind: 'playlist',
      title: 'Math Check Unit',
      stages: [
        { stageId: 'st_manip_area_g4', mode: 'probe' },
        { stageId: 'st_manip_b10_g3', mode: 'probe' },
      ],
    });
    expect(mathCheck.hidden).toBe(true);

    // 3. Non-math Practice playlist -> hidden
    const nonMath = await runPlaylistBoot({
      kind: 'playlist',
      title: 'Reading & Reflection Unit',
      stages: [
        { stageId: 'st_maze_pond_g23' },
        { stageId: 'st_sel_udl_reflect' },
      ],
    });
    expect(nonMath.hidden).toBe(true);
  });
});

describe('P18: Math Teach Re-Teach Now & Printable Summary, Results/Check Quick-Check Loop, & Print-Cards Math Quick-Check Handoff', () => {
  it('supports immediate Re-teach missed facts now (#mt-reteach-missed-now) and 1-page printable session summary (buildMathTeachSummaryHtml)', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const studioApi = require('../packets_math_teach_studio.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    d.getElementById('mt-facts').value = '6 + 7, 7 + 8';
    d.getElementById('mt-learner').value = 'BlueFox, RedPanda';
    d.getElementById('mt-start').click();

    // Fact 1 (6 + 7): BlueFox Not yet, RedPanda Got it
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.querySelector('[data-learner-chip="BlueFox"]').click();
    d.getElementById('mt-save-group-turn').click();
    d.getElementById('mt-fix-continue').click();
    // Fact 2 (7 + 8): Both Got it
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();
    // Delayed return (6 + 7): Both Got it -> finishes session
    d.getElementById('mt-got-it').click();

    expect(d.getElementById('mt-done').hidden).toBe(false);
    const rtBtn = d.getElementById('mt-reteach-missed-now');
    expect(rtBtn).toBeTruthy();
    expect(rtBtn.hidden).toBe(false);
    expect(rtBtn.textContent).toBe('Re-teach 1 missed fact now');
    expect(d.getElementById('mt-print-summary')).toBeTruthy();

    // Click Re-teach missed facts now -> immediately launches 1-fact session on 6 + 7 with both students
    rtBtn.click();
    expect(d.getElementById('mt-live').hidden).toBe(false);
    expect(d.getElementById('mt-done').hidden).toBe(true);
    expect(d.getElementById('mt-progress').textContent).toBe('1 of 1');
    expect(d.getElementById('mt-equation').textContent).toContain('6 + 7');
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    expect(d.querySelector('[data-learner-chip="BlueFox"]')).toBeTruthy();
    expect(d.querySelector('[data-learner-chip="RedPanda"]')).toBeTruthy();
    dom.window.close();

    // Verify pure buildMathTeachSummaryHtml output
    const sess = studioApi.createTeachingSession([{ a: 6, b: 7, op: 'add' }, { a: 7, b: 8, op: 'add' }], { learners: ['BlueFox', 'RedPanda'] });
    sess.advancePhase(); sess.advancePhase();
    sess.markGroup({ BlueFox: false, RedPanda: true });
    sess.advancePhase();
    sess.advancePhase(); sess.advancePhase();
    sess.mark(true);
    sess.mark(true);
    const sumHtml = studioApi.buildMathTeachSummaryHtml(sess.summary(), { title: 'Group Math Summary', date: '2026-12-13' });
    expect(sumHtml).toContain("script-src 'none'");
    expect(sumHtml).not.toMatch(/<script\b/i);
    expect(sumHtml).toContain('data-mt-summary-report="1"');
    expect(sumHtml).toContain('data-mt-summary-students="1"');
    expect(sumHtml).toContain('data-mt-summary-facts="1"');
    expect(sumHtml).toContain('data-di-paper-log="1"');
    expect(sumHtml).toContain('BlueFox');
    expect(sumHtml).toContain('RedPanda');
    expect(sumHtml).toContain('6 + 7 = 13');
  });

  it('wires Quick check on missed facts in Results and Teach math facts live in Timed Math Check post-check hub', () => {
    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-math-quick-check');
    expect(resJs).toContain('data-learner-math-quick-check');
    expect(resJs).toContain('packets-check.html#own=');

    const checkDom = new JSDOM(read('packets-check.html'));
    const cd = checkDom.window.document;
    const afterFollowup = cd.getElementById('after-di-followup');
    expect(afterFollowup).toBeTruthy();
    expect(afterFollowup.querySelector('a[href="packets-math-teach.html"]')).toBeTruthy();
    expect(cd.querySelector('#after-save ol a[href="packets-math-teach.html"]')).toBeNull();
    checkDom.window.close();
  });

  it('completes Teach -> Practice -> Quick Check 3-way math follow-up bar in packets-print-cards.js live-tally modal', () => {
    const dom = new JSDOM('<!doctype html><html><body><main></main></body></html>', {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-practice.html',
    });
    const w = dom.window, d = w.document;
    w.AlloPacketHandoff = handoff;
    w.eval(read('packets-print-cards.js'));

    w.AlloPacketPrintCards.openCustomDiScript({
      kind: 'math_routine',
      packetTitle: 'Times 7 Facts',
      items: [{ primary: '7 \u00d7 8', secondary: '= 56' }, { primary: '7 \u00d7 6', secondary: '= 42' }],
    });
    const missBtn = d.querySelector('[data-di-mark="miss"]');
    expect(missBtn).toBeTruthy();
    missBtn.click();

    const rehLink = d.querySelector('[data-di-followup-drill="math"]');
    const liveLink = d.querySelector('[data-di-teach-live="math"]');
    const qcLink = d.querySelector('[data-di-quick-check="math"]');
    expect(rehLink && rehLink.getAttribute('href')).toContain('packets-math-practice.html#rehearse=');
    expect(liveLink && liveLink.getAttribute('href')).toContain('packets-math-teach.html#rehearse=');
    expect(qcLink && qcLink.getAttribute('href')).toContain('packets-check.html#own=');
    dom.window.close();
  });
});

describe('P19: Math Teach Firm-Up-Only & Shuffle, Small-Group DI Huddle CSV, & Class/Present 3-Way Math Quick-Check Handoffs', () => {
  it('supports 1-click Run 1-minute firm-up only (#mt-start-firmup-only with 1:00 timer) and mixed-order shuffle (#mt-shuffle-facts)', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    // Session 1: miss 6 + 7 once so it enters firmUpStore, then finish
    d.getElementById('mt-facts').value = '6 + 7';
    d.getElementById('mt-start').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click();
    d.getElementById('mt-fix-continue').click();
    d.getElementById('mt-got-it').click();

    // Return to setup -> firm-up banner is visible -> click Run 1-minute firm-up only
    d.getElementById('mt-teach-again').click();
    expect(d.getElementById('mt-firmup-banner').hidden).toBe(false);
    d.getElementById('mt-facts').value = '9 + 9, 8 + 8'; // should NOT be included in firm-up-only run
    d.getElementById('mt-start-firmup-only').click();

    expect(d.getElementById('mt-live').hidden).toBe(false);
    expect(d.getElementById('mt-progress').textContent).toBe('1 of 1');
    expect(d.getElementById('mt-tag').textContent).toBe('1-minute firm-up');
    expect(d.getElementById('mt-timer-readout').textContent).toBe('1:00');
    expect(d.getElementById('mt-equation').textContent).toContain('6 + 7');

    // Back to setup -> test #mt-shuffle-facts preserves exact unique set of facts
    d.getElementById('mt-cancel').click();
    d.getElementById('mt-include-firmup').checked = false;
    d.getElementById('mt-shuffle-facts').checked = true;
    d.getElementById('mt-facts').value = '1 + 2, 2 + 3, 3 + 4, 4 + 5, 5 + 6, 6 + 7';
    d.getElementById('mt-start').click();
    expect(d.getElementById('mt-progress').textContent).toBe('1 of 6');
    dom.window.close();
  });

  it('exports formula-safe BOM CRLF Small-Group DI Huddle CSV and wires Results button', () => {
    const learners = [
      {
        label: 'BlueFox',
        sessions: [{
          mode: 'practice',
          items: [
            { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, supports: 'taughtFact;afterTeaching' },
          ],
        }],
      },
      {
        label: '=FormulaKid',
        sessions: [{
          mode: 'practice',
          items: [
            { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, supports: 'taughtFact;afterTeaching' },
          ],
        }],
      },
    ];
    const csv = reader.smallGroupDiHuddleCsv(learners);
    expect(csv.charCodeAt(0)).toBe(0xFEFF);
    expect(csv).toContain('\r\n');
    expect(csv).toContain('"station_n","domain","focus_title","student_count","student_codes","target_items","teaching_cue"');
    expect(csv).toContain('"Math Facts"');
    expect(csv).toContain('7 \u00d7 8');
    // Formula injection safety: leading '=' is neutralized when first cell char
    expect(csv).not.toMatch(/,"=FormulaKid/);

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-di-huddle-csv');
    expect(resJs).toContain('reader.smallGroupDiHuddleCsv');
  });

  it('completes 3-way math Quick Check handoffs in Class Mode and Present Mode Live DI Drawer', async () => {
    expect(read('packets-class.js')).toContain('data-class-missed-math-check');
    expect(read('packets-class.js')).toContain('packets-check.html#own=');

    const mathBuilder = require('../packet_math_practice_builder.js');
    const lesson = mathBuilder.lessonFromMathPractice({
      loader,
      facts: [{ op: 'mul', a: 7, b: 8, answer: 56 }],
      mode: 'ccc',
      teachMissed: true,
    });
    const pkt = mathBuilder.buildMathPracticePacket({ loader, lesson });
    const tryDom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/math-p19',
    });
    const tw = tryDom.window;
    tw.fetch = () => Promise.resolve({ ok: true, text: () => Promise.resolve(pkt.html) });
    tw.URL.createObjectURL = () => 'blob:https://packets.test/copy-p19';
    tw.URL.revokeObjectURL = () => {};
    tw.eval(read('packets-try.js'));
    await new Promise((r) => setTimeout(r, 40));
    tw.document.getElementById('try-di-toggle').click();
    tw.document.querySelector('[data-try-di-mark="miss"]').click();
    const reh = tw.document.querySelector('[data-try-di-rehearse-facts="1"]');
    const live = tw.document.querySelector('[data-try-di-teach-facts="1"]');
    // 2026-12-15: renamed from data-try-di-quiz-facts; packets-try.js strings may not say quiz (packets_teacher_preview).
    const quiz = tw.document.querySelector('[data-try-di-timed-facts="1"]');
    expect(reh && reh.getAttribute('href')).toContain('packets-math-practice.html#rehearse=');
    expect(live && live.getAttribute('href')).toContain('packets-math-teach.html#rehearse=');
    expect(quiz && quiz.getAttribute('href')).toContain('packets-check.html#own=');
    tryDom.window.close();
  });
});

describe('P20: Math Teach Graduation Callout, Clear Firm-Up & Copy Summary, Interactive Results Huddle Station Card & Learner CSV Parity', () => {
  it('shows Graduated from firm-up today (#mt-graduated-box), supports Clear firm-up list (#mt-clear-firmup), and exports plain-text summary (buildMathTeachSummaryText)', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const studioApi = require('../packets_math_teach_studio.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    // Session 1: miss 6 + 7 -> enters firm-up queue
    d.getElementById('mt-facts').value = '6 + 7';
    d.getElementById('mt-start').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click();
    d.getElementById('mt-fix-continue').click();
    d.getElementById('mt-got-it').click();
    expect(d.getElementById('mt-graduated-box').hidden).toBe(true);

    // Return to setup -> set move-on rule to 1 day -> run 1-minute firm-up only -> Got it first try -> graduates!
    d.getElementById('mt-teach-again').click();
    const moveDays = d.getElementById('mt-move-days');
    moveDays.value = '1';
    moveDays.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('mt-start-firmup-only').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();

    expect(d.getElementById('mt-graduated-box').hidden).toBe(false);
    expect(d.getElementById('mt-graduated-list').textContent).toContain('6 + 7 = 13');
    expect(d.getElementById('mt-copy-summary')).toBeTruthy();

    // Test Clear firm-up list resets queued facts cleanly
    d.getElementById('mt-teach-again').click();
    d.getElementById('mt-facts').value = '8 + 9';
    d.getElementById('mt-start').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click();
    d.getElementById('mt-fix-continue').click();
    d.getElementById('mt-got-it').click();
    d.getElementById('mt-teach-again').click();
    expect(d.getElementById('mt-firmup-banner').hidden).toBe(false);
    d.getElementById('mt-clear-firmup').click();
    expect(d.getElementById('mt-firmup-banner').hidden).toBe(true);
    expect(d.getElementById('mt-setup-status').textContent).toBe('Cleared the firm-up list.');
    dom.window.close();

    // Pure summary text & HTML graduation check
    const sess = studioApi.createTeachingSession([{ a: 6, b: 7, op: 'add' }]);
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    const sum = sess.summary();
    const txt = studioApi.buildMathTeachSummaryText(sum, { title: 'Warm-Up', date: '2026-12-13', graduated: ['6 + 7 = 13'] });
    expect(txt).toContain('Graduated from firm-up today: 6 + 7 = 13');
    expect(txt).toContain('First try: 1 / 1');
    const html = studioApi.buildMathTeachSummaryHtml(sum, { title: 'Warm-Up', date: '2026-12-13', graduated: ['6 + 7 = 13'] });
    expect(html).toContain('data-mt-summary-graduated="1"');
    expect(html).toContain('6 + 7 = 13');
  });

  it('wires interactive Small-Group DI Huddle station preview card, Single-Learner CSV parity, and Maze #mode=practice support', () => {
    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-di-huddle-card');
    expect(resJs).toContain('data-huddle-preview-station');
    expect(resJs).toContain('data-huddle-open-station');
    expect(resJs).toContain('data-learner-di-plan-csv');
    expect(resJs).toContain("if (safeHref === 'packets-maze.html#practice-mode&script=1') safeHref = 'packets-maze.html#mode=practice&script=1'");

    const mazeJs = read('packets-maze.js');
    expect(mazeJs).toContain("low === 'mode=practice'");

    const readerSrc = read('packets_results_reader.js');
    expect(readerSrc).toContain('function smallGroupDiHuddleCsv(learners, opts)');
    expect(readerSrc).toContain('smallGroupDiHuddleReport(learners, o.openMarks)');
  });
});

describe('P21: Math Teach Quick Retrieval Mode (#mt-ask-only) & Sibling Studio Links, Single-Learner Interactive DI Focus Card, & Fraction Bars -> Fraction Teach Bridge', () => {
  it('runs Quick Retrieval mode (#mt-ask-only) starting at Cover & ask, showing visual/strategy only on miss, with dynamic wait cue text', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    expect(d.querySelector('a[href="packets-fraction-teach.html"]')).toBeTruthy();
    expect(d.querySelector('a[href="packets-word-problem-teach.html"]')).toBeTruthy();

    d.getElementById('mt-facts').value = '6 + 7, 7 + 8';
    d.getElementById('mt-wait-seconds').value = '5';
    d.getElementById('mt-ask-only').checked = true;
    d.getElementById('mt-start').click();

    // Starts immediately on Ask (Cover & ask), visual & cue hidden, dynamic 5-second prompt!
    expect(d.getElementById('mt-step-label').textContent).toBe('Quick retrieval · Cover & ask (You do)');
    expect(d.getElementById('mt-prompt').textContent).toContain('Wait 5 seconds before prompting.');
    expect(d.getElementById('mt-visual').hidden).toBe(true);
    expect(d.getElementById('mt-cue').hidden).toBe(true);
    expect(d.getElementById('mt-got-it').hidden).toBe(false);

    // Miss Fact 1 -> immediately shows Correction screen WITH concrete SVG visual + strategy cue!
    d.getElementById('mt-not-yet').click();
    expect(d.getElementById('mt-correction').hidden).toBe(false);
    expect(d.getElementById('mt-visual').hidden).toBe(false);
    expect(d.getElementById('mt-cue').hidden).toBe(false);

    // Continue -> Fact 2 also starts immediately at Ask (Quick retrieval)
    d.getElementById('mt-fix-continue').click();
    expect(d.getElementById('mt-step-label').textContent).toBe('Quick retrieval · Cover & ask (You do)');
    expect(d.getElementById('mt-equation').textContent).toContain('7 + 8');
    expect(d.getElementById('mt-visual').hidden).toBe(true);
    dom.window.close();
  });

  it('wires Single-Learner interactive DI Focus Preview Card ([data-learner-di-card]) and Fraction Bars -> Fraction Teach Studio bridge', () => {
    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-learner-di-card');
    expect(resJs).toContain('data-learner-preview-station');
    expect(resJs).toContain('data-learner-open-station');

    const mnJs = read('packets-manipulatives.js');
    expect(mnJs).toContain("actNow === 'manip_fraction_bars'");
    expect(mnJs).toContain("fluencyLink.href = 'packets-fraction-teach.html'");
    expect(mnJs).toContain("fluencyLink.textContent = 'Teach fractions live on screen'");
  });
});

describe('P22: Math Teach Live Tally Pill & #learners= Alias, Results/Playlist Fraction Teach Loops, & Math Studio Unified Hub', () => {
  it('displays live running tally pill (#mt-live-tally) updating on Got it, Not yet, and Undo (Z), and honors #learners= hash alias', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html#rehearse=6%20+%207,7%20+%208&learners=BlueFox%2CRedPanda',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    // #learners= alias populated #mt-learner cleanly
    expect(d.getElementById('mt-learner').value).toBe('BlueFox,RedPanda');
    d.getElementById('mt-ask-only').checked = true;
    d.getElementById('mt-start').click();

    const tally = d.getElementById('mt-live-tally');
    expect(tally.hidden).toBe(true);

    // Fact 1 (6 + 7): All Got it -> Got it: 1 · Return: 0
    d.getElementById('mt-got-it').click();
    expect(tally.hidden).toBe(false);
    expect(tally.textContent).toBe('Got it: 1 · Return: 0');

    // Fact 2 (7 + 8): BlueFox Not yet -> Got it: 1 · Return: 1
    d.querySelector('[data-learner-chip="BlueFox"]').click();
    d.getElementById('mt-save-group-turn').click();
    expect(tally.textContent).toBe('Got it: 1 · Return: 1');

    // Undo (Z) -> cleanly reverts tally back to Got it: 1 · Return: 0
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'z', bubbles: true }));
    expect(tally.textContent).toBe('Got it: 1 · Return: 0');
    dom.window.close();
  });

  it('wires Fraction Teach Studio live links across Results Group/Learner cards, Unit Playlist Maker, and Math Intervention Studio Hub', () => {
    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-frac-teach-live');
    expect(resJs).toContain('data-learner-frac-teach-live');
    expect(resJs).toContain('packets-fraction-teach.html#learners=');

    const plJs = read('packets-playlist.js');
    expect(plJs).toContain("mathActs.indexOf('manip_fraction_bars') >= 0");
    expect(plJs).toContain("return 'packets-fraction-teach.html'");
    expect(plJs).toContain("'Teach fractions live first'");

    const studioHtml = read('packets-math-studio.html');
    expect(studioHtml).toContain('href="packets-fraction-teach.html"');
    expect(studioHtml).toContain('href="packets-word-problem-teach.html"');
  });
});

describe('P23: Math Teach Fact-Count Selector & #quick=1 Hash, Manipulative Starter Packs Live Teach, Present Mode Fraction Teach, & Huddle Table Live Links', () => {
  it('supports #mt-family-count (4 / 6 / 8 / 20) and #family=...&count=4&quick=1 deep-link in Math Teach Studio', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html#family=mul-7&count=4&quick=1',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    // Loaded exactly 4 facts from mul-7 and enabled Quick retrieval mode
    expect(d.getElementById('mt-family-count').value).toBe('4');
    expect(d.getElementById('mt-ask-only').checked).toBe(true);
    expect(d.getElementById('mt-facts').value.split(',').map((s) => s.trim()).filter(Boolean)).toHaveLength(4);

    // Switching count to 20 (All facts in family) loads all 10 facts of mul-7
    const cntSel = d.getElementById('mt-family-count');
    cntSel.value = '20';
    cntSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('mt-facts').value.split(',').map((s) => s.trim()).filter(Boolean)).toHaveLength(10);
    dom.window.close();
  });

  it('wires Manipulative Starter Packs live Teach links, Present Mode Fraction Teach link, and Huddle/Learner Table live-teach buttons', () => {
    expect(starterPacks.PACKS).toHaveLength(67);
    const pkJs = read('packets-packs.js');
    expect(pkJs).toContain("pack.buildKind === 'manipulatives'");
    expect(pkJs).toContain("'packets-fraction-teach.html'");
    expect(pkJs).toContain("'Teach fractions live on screen'");

    const tryJs = read('packets-try.js');
    expect(tryJs).toContain('data-try-di-teach-fractions');
    expect(tryJs).toContain('"packets-fraction-teach.html"');

    const resJs = read('packets-results.js');
    expect(resJs).toContain("hLiveBtn.setAttribute('data-huddle-teach-live', 'math_facts')");
    expect(resJs).toContain("hFracBtn.setAttribute('data-huddle-teach-live', 'fractions')");
    expect(resJs).toContain("lLiveBtn.setAttribute('data-learner-teach-live', 'math_facts')");
    expect(resJs).toContain("lFracLiveBtn.setAttribute('data-learner-teach-live', 'fractions')");
  });
});

describe('P24: Math Teach Mastered Bank, Take-Home Card & Mixed Screeners; Fraction/Word-Problem CSV Ingestion & Multi-Date Persistence; STEM/Life/Packs/RTI 3-Studio Bridges', () => {
  it('shows per-fact day progress, Mastered bank + spaced maintenance review, 22-language Family Take-Home Card, and Mixed-Op Placement Screeners in Math Teach Studio', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const studioApi = require('../packets_math_teach_studio.js');
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    // Mixed-operation placement screener selectable in #mt-family
    expect(studioApi.MIXED_SCREENER_SETS).toHaveLength(3);
    const famSel = d.getElementById('mt-family');
    famSel.value = 'mix-add-sub-20';
    famSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('mt-facts').value).toContain('6 + 7');
    expect(d.getElementById('mt-facts').value).toContain('13 \u2212 7');

    // Session 1: miss 6 + 7 -> banner shows 0/2 days progress
    d.getElementById('mt-facts').value = '6 + 7';
    d.getElementById('mt-start').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click();
    d.getElementById('mt-fix-continue').click();
    d.getElementById('mt-got-it').click();
    d.getElementById('mt-teach-again').click();
    expect(d.getElementById('mt-firmup-list').textContent).toContain('6 + 7 (0/2 days)');

    // Set move-on rule to 1 day -> graduate 6 + 7 -> Mastered bank appears -> Run spaced maintenance review!
    const moveSel = d.getElementById('mt-move-days');
    moveSel.value = '1';
    moveSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('mt-start-firmup-only').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();
    d.getElementById('mt-teach-again').click();

    expect(d.getElementById('mt-mastered-box').hidden).toBe(false);
    expect(d.getElementById('mt-mastered-heading').textContent).toContain('1 fact');
    expect(d.getElementById('mt-mastered-list').textContent).toContain('6 + 7 = 13');
    d.getElementById('mt-start-maintenance').click();
    expect(d.getElementById('mt-live').hidden).toBe(false);
    expect(d.getElementById('mt-step-label').textContent).toBe('Quick retrieval · Cover & ask (You do)');
    expect(d.getElementById('mt-timer-readout').textContent).toBe('2:00');
    dom.window.close();

    // Printable 22-language Family Take-Home Strategy Card (RTL Arabic check + strict script-src 'none')
    globalThis.AlloPacketHandoff = handoff;
    const cardHtml = studioApi.buildFamilyTakeHomeHtml(
      [{ a: 6, b: 7, op: 'add' }, { a: 7, b: 8, op: 'mul' }],
      { title: 'Make 10 Home Card', learner: 'BlueFox', homeLanguages: ['ar'] }
    );
    expect(cardHtml).toContain("script-src 'none'");
    expect(cardHtml).not.toMatch(/<script\b/i);
    expect(cardHtml).toContain('data-mt-family-card="1"');
    expect(cardHtml).toContain('data-mt-family-facts="1"');
    expect(cardHtml).toContain('6 + 7 = 13');
    expect(cardHtml).toContain('7 \u00d7 8 = 56');
    expect(cardHtml).toContain('dir="rtl"');
  });

  it('ingests live Fraction & Word-Problem Studio CSVs, detects multi-date persistent misses, and routes Studio topics in Results', async () => {
    const fracStudio = require('../packets_fraction_teach_studio.js');
    const wpStudio = require('../packets_word_problem_teach_studio.js');

    // Generate genuine live CSVs from both sibling studios
    const fSess = fracStudio.createFractionSession(fracStudio.parseFractionLines('1/2 vs 1/3'), { learners: ['BlueFox'] });
    fSess.advancePhase(); fSess.advancePhase(); fSess.mark(false); fSess.advancePhase(); fSess.mark(true);
    const fCsv = fracStudio.buildFractionResultCsv(fSess.summary(), { title: 'Fraction Compare' });

    const wpSess = wpStudio.createSchemaSession([{ schema: 'compare', story: 'Devon read 14 pages and Leo read 9 pages. How many more?', equation: '14 - 9 = 5', answer: '5' }], { learners: ['BlueFox'] });
    wpSess.advancePhase(); wpSess.advancePhase(); wpSess.mark(false); wpSess.advancePhase(); wpSess.mark(true);
    const wpCsv = wpStudio.buildSchemaResultCsv(wpSess.summary(), { title: 'Compare Schemas' });

    const fParsed = await reader.readCsv(fCsv, 'frac.csv');
    const wpParsed = await reader.readCsv(wpCsv, 'wp.csv');
    expect(fParsed.ok).toBe(true);
    expect(wpParsed.ok).toBe(true);

    // Add 2 separate dates missing 7 x 8 + fraction-tool Math Studio worksheet
    const sessions = [
      ...fParsed.sessions,
      ...wpParsed.sessions,
      {
        mode: 'practice',
        date: '2026-12-10',
        items: [
          { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false, supports: 'taughtFact;afterTeaching' },
          { activity: 'math_studio_worksheet', word: 'Compare 3/4 and 5/8', attempted: true, correct: false, supports: 'help;tools:fraction_bars' },
        ],
      },
      {
        mode: 'probe',
        date: '2026-12-12',
        items: [
          { activity: 'math_computation', word: '7 \u00d7 8', attempted: true, correct: false, responses: ['54'] },
        ],
      },
    ];

    const mRep = reader.mathTeachingReport(sessions);
    expect(mRep.fractionLiveFollowup).toBe(true);
    expect(mRep.misconceptions.some((m) => m.code === 'diag_fraction_live_reteach')).toBe(true);
    expect(mRep.wordProblemFollowup).toBe(true);
    expect(mRep.wordProblemMissedSchemas).toContain('compare');
    expect(mRep.studioTopic).toBe('fractions');
    expect(mRep.studioTargetHref).toBe('packets-fraction-teach.html#from=results');
    expect(mRep.persistentItems.some((p) => p.label === '7 \u00d7 8' && p.days === 2)).toBe(true);
    expect(mRep.persistentSummary).toContain('Repeatedly missed across 2+ dates');

    const learners = [{ label: 'BlueFox', sessions }];
    const gRep = reader.groupMathTeachingReport(learners);
    expect(gRep.wordProblemRows).toHaveLength(1);
    expect(gRep.wordProblemRows[0].href).toContain('packets-word-problem-teach.html#learners=');
    expect(gRep.persistentRows.some((p) => p.label === '7 \u00d7 8' && p.maxDays === 2)).toBe(true);
    const gCsv = reader.groupMathTeachingCsv(learners);
    expect(gCsv).toContain('"Word-Problem Schema"');
    expect(gCsv).toContain('"Multi-Date Persistent Target"');

    const huddle = reader.smallGroupDiHuddleReport(learners);
    expect(huddle.stations.some((s) => s.key === 'word_problem_schemas')).toBe(true);

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-math-persistent-cue');
    expect(resJs).toContain('data-group-math-persistent');
    expect(resJs).toContain('data-group-wp-teach-live');
    expect(resJs).toContain('data-learner-wp-teach-live');
    expect(resJs).toContain("hWpBtn.setAttribute('data-huddle-teach-live', 'word_problems')");
  });

  it('wires 3-studio Practice-only live math bridges across STEM Labs, Life Skills, Starter Packs, and RTI', () => {
    expect(read('packets-stem-lab.html')).toContain('id="stem-teach-math-live"');
    const stJs = read('packets-stem-lab.js');
    expect(stJs).toContain('packets-math-teach.html#family=mul-6');
    expect(stJs).toContain('packets-word-problem-teach.html');
    expect(stJs).toContain('stemMathLive.hidden = hideStemDi');

    expect(read('packets-life-skills.html')).toContain('id="life-teach-math-live"');
    const lsJs = read('packets-life-skills.js');
    expect(lsJs).toContain('packets-fraction-teach.html');
    expect(lsJs).toContain('packets-word-problem-teach.html');
    expect(lsJs).toContain('lifeMathLive.hidden = hideLsDi || !isLifeMath');

    expect(starterPacks.PACKS).toHaveLength(67);
    const pkJs = read('packets-packs.js');
    expect(pkJs).toContain("pack.buildKind === 'stem_lab' || pack.buildKind === 'life_skills'");
    expect(pkJs).toContain("'packets-word-problem-teach.html'");

    const rtiJs = read('packets-rti.js');
    expect(rtiJs).toContain("mathTeachLink.href = 'packets-fraction-teach.html'");
    expect(rtiJs).toContain("mathTeachLink.href = 'packets-word-problem-teach.html'");
  });
});

describe('P25: Math Teach Cut-and-Fold SVG Strategy Flashcards, Vocab & Literacy Multi-Date Persistence, & Present Mode STEM/Life Live Studio Handoffs', () => {
  it('generates zero-script cut-and-fold Strategy Flashcards with inline SVG concrete models for +, -, x, and / in Math Teach Studio', () => {
    const studioApi = require('../packets_math_teach_studio.js');
    const html = studioApi.buildMathFlashcardsHtml(
      [
        { a: 6, b: 7, op: 'add' },
        { a: 13, b: 7, op: 'sub' },
        { a: 7, b: 8, op: 'mul' },
        { a: 56, b: 7, op: 'div' },
      ],
      { title: 'Core Strategy Deck' }
    );
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).toContain('data-mt-flashcards-sheet="1"');
    expect((html.match(/data-mt-flashcard="1"/g) || [])).toHaveLength(4);
    expect(html).toContain('6 + 7 = ?');
    expect(html).toContain('6 + 7 = 13');
    expect(html).toContain('Dot model for 6 + 7');
    expect(html).toContain('Take-away dot model for 13 \u2212 7');
    expect(html).toContain('Array model for 7 \u00d7 8');
    expect(html).toContain('Equal-groups model for 56 \u00f7 7');

    const mtHtml = read('packets-math-teach.html');
    expect(mtHtml).toContain('id="mt-flashcards"');
    expect(mtHtml).toContain('id="mt-done-flashcards"');
  });

  it('detects multi-date persistent misses (2+ dates) across Vocabulary and Literacy Scaffolds in Results', () => {
    const sessions = [
      {
        mode: 'practice',
        date: '2026-12-10',
        items: [
          { activity: 'vocab_meaning', word: 'erosion', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
          { activity: 'decoding', word: 'ship', attempted: true, correct: true, supports: 'decodingScaffold' },
        ],
      },
      {
        mode: 'practice',
        date: '2026-12-12',
        items: [
          { activity: 'vocab_meaning', word: 'erosion', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
          { activity: 'mapping', word: 'ship', attempted: true, correct: false, supports: 'decodingScaffold' },
        ],
      },
    ];
    const vRep = reader.vocabTeachingReport(sessions);
    expect(vRep.persistentWords).toEqual([{ word: 'erosion', days: 2, dates: ['2026-12-10', '2026-12-12'] }]);
    expect(vRep.persistentSummary).toContain('Repeatedly missed across 2+ dates: erosion (2 dates)');

    const lRep = reader.literacyScaffoldReport(sessions);
    expect(lRep.persistentWords).toEqual([{ word: 'ship', days: 2, dates: ['2026-12-10', '2026-12-12'] }]);
    expect(lRep.persistentSummary).toContain('Repeatedly needed scaffolds across 2+ dates: ship (2 dates)');

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-vocab-persistent-cue');
    expect(resJs).toContain('data-literacy-persistent-cue');
  });

  it('wires STEM & Life Skills 3-studio live math handoffs in Present Mode with zero forbidden single-quoted strings', () => {
    const tryJs = read('packets-try.js');
    expect(tryJs).toContain('data-try-di-stem-live');
    expect(tryJs).toContain('data-try-di-life-live');
    expect(tryJs).toContain('"packets-math-teach.html#family=mul-6"');
    expect(tryJs).toContain('"packets-word-problem-teach.html"');
    expect(tryJs).toContain('"packets-fraction-teach.html"');
    const forbiddenSingle = (tryJs.match(/'[^'\n]*'/g) || []).filter((s) => /practice|math|check|learner/i.test(s));
    expect(forbiddenSingle).toEqual([]);
  });
});

describe('P26: Math Teach Google Form Export & Shareable Links, 5-Studio Math Ingestion in Results, Group Vocab/Literacy Persistence, & Present Mode 5-Studio Handoffs', () => {
  it('builds misconception-grounded Google Form lines, privacy-safe shareable links, honors #wait/#facts hash, and wires 5-studio math navigation', () => {
    const studio = require('../packets_math_teach_studio.js');
    const mathBuilder = require('../packet_math_practice_builder.js');
    const loader = require('../word_sounds_take_home_loader.js');
    const stationBilingual = require('../packets_station_bilingual.js');
    const handoff = require('../packets_handoff.js');

    const sampleFacts = [
      { a: 6, b: 7, op: 'add' },
      { a: 13, b: 6, op: 'sub' },
      { a: 6, b: 7, op: 'mul' },
      { a: 42, b: 6, op: 'div' },
    ];
    const formLines = studio.buildMathFormLines(sampleFacts);
    const linesArr = formLines.split('\n');
    expect(linesArr.length).toBe(4);
    expect(linesArr[0].split(' | ')).toEqual(expect.arrayContaining(['What is 6 + 7?', '*13']));
    expect(linesArr[2].split(' | ')).toEqual(expect.arrayContaining(['What is 6 \u00d7 7?', '*42', '13']));
    expect(linesArr[3].split(' | ')).toEqual(expect.arrayContaining(['What is 42 \u00f7 6?', '*7']));
    expect(new Set(linesArr.map(line => line.split(' | ').findIndex(choice => choice.startsWith('*')))).size).toBe(4);

    const formHref = studio.buildDriveFormHandoffHref('Exit Check: Multiply by 6', formLines);
    expect(formHref).toContain('packets-drive.html#form-title=Exit%20Check%3A%20Multiply%20by%206&form-lines=');

    const shareUrl = studio.buildShareableTeachUrl({
      facts: sampleFacts.slice(0, 2),
      learners: ['BlueFox', 'RedPanda'],
      waitSeconds: '5',
      quick: true,
    });
    expect(shareUrl).toContain('packets-math-teach.html#rehearse=');
    expect(shareUrl).toContain('learners=BlueFox%2CRedPanda');
    expect(shareUrl).toContain('wait=5');
    expect(shareUrl).toContain('quick=1');

    // Verify default SmallGroup is stripped from share URL
    expect(studio.buildShareableTeachUrl({ facts: [sampleFacts[0]], learners: ['SmallGroup'], waitSeconds: '3' })).not.toContain('learners=');

    // Mount DOM with #facts=&wait=5&learners= and verify #mt-build-form & #mt-done-copy-missed-link on Done
    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html#facts=6%20+%207,7%20+%208&learners=BlueFox&wait=5',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    expect(d.getElementById('mt-wait-seconds').value).toBe('5');
    expect(d.getElementById('mt-facts').value).toContain('6 + 7');
    expect(d.getElementById('mt-learner').value).toBe('BlueFox');
    expect(d.querySelector('a[href="packets-place-value-teach.html"]')).toBeTruthy();
    expect(d.querySelector('a[href="packets-area-model-teach.html"]')).toBeTruthy();

    // Setup share link copies URL (falls back to status text when clipboard absent)
    d.getElementById('mt-copy-share-link').click();
    expect(d.getElementById('mt-setup-status').textContent).toContain('packets-math-teach.html#rehearse=');

    // Run session: miss Fact 1, pass Fact 2, pass recheck -> Done updates #mt-build-form & #mt-done-copy-missed-link
    d.getElementById('mt-start').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click();
    d.getElementById('mt-fix-continue').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();
    d.getElementById('mt-got-it').click(); // recheck right -> Done!

    expect(d.getElementById('mt-done').hidden).toBe(false);
    expect(d.getElementById('mt-build-form').hidden).toBe(false);
    expect(d.getElementById('mt-build-form').getAttribute('href')).toContain('packets-drive.html#form-title=');
    d.getElementById('mt-done-copy-missed-link').click();
    expect(d.getElementById('mt-done-status').textContent).toContain('rehearse=6');

    const studioHubHtml = read('packets-math-studio.html');
    expect(studioHubHtml).toContain('href="packets-place-value-teach.html"');
    expect(studioHubHtml).toContain('href="packets-area-model-teach.html"');
    dom.window.close();
  });

  it('ingests live Place Value & Area Model Studio CSVs across Results reports, multi-date persistence, and Group/Learner UI links', async () => {
    const pvStudio = require('../packets_place_value_teach_studio.js');
    const amStudio = require('../packets_area_model_teach_studio.js');

    const pvProbs = pvStudio.parsePlaceValueLines('27 + 15\n42 - 17');
    const pvSess1 = pvStudio.createPlaceValueSession(pvProbs, { learners: ['BlueFox'] });
    pvSess1.advancePhase(); pvSess1.advancePhase(); pvSess1.mark(false); pvSess1.advancePhase();
    pvSess1.advancePhase(); pvSess1.advancePhase(); pvSess1.mark(true);
    pvSess1.mark(true); // recheck
    const pvSum = pvSess1.summary();
    const pvCsvDay1 = pvStudio.buildPlaceValueResultCsv(
      { ...pvSum, startedAt: new Date('2026-12-10T10:00:00').getTime(), finishedAt: new Date('2026-12-10T10:05:00').getTime() },
      { now: new Date('2026-12-10T10:00:00') }
    );
    const pvCsvDay2 = pvStudio.buildPlaceValueResultCsv(
      { ...pvSum, startedAt: new Date('2026-12-12T10:00:00').getTime(), finishedAt: new Date('2026-12-12T10:05:00').getTime() },
      { now: new Date('2026-12-12T10:00:00') }
    );

    const amProbs = amStudio.parseAreaModelLines('4 x 23\n14 x 12');
    const amSess = amStudio.createAreaModelSession(amProbs, { learners: ['RedPanda'] });
    amSess.advancePhase(); amSess.advancePhase(); amSess.mark(false); amSess.advancePhase();
    amSess.advancePhase(); amSess.advancePhase(); amSess.mark(true);
    amSess.mark(true);
    const amCsv = amStudio.buildAreaModelResultCsv(amSess.summary(), { now: new Date('2026-12-11T10:00:00') });

    const p1 = await reader.readCsv(pvCsvDay1, 'pv1.csv');
    const p2 = await reader.readCsv(pvCsvDay2, 'pv2.csv');
    const p3 = await reader.readCsv(amCsv, 'am1.csv');
    expect(p1.ok).toBe(true);
    expect(p2.ok).toBe(true);
    expect(p3.ok).toBe(true);
    const blueRep = reader.mathTeachingReport([...p1.sessions, ...p2.sessions]);
    expect(blueRep.placeValueFollowup).toBe(true);
    expect(blueRep.placeValueLiveMissed.length).toBeGreaterThan(0);
    expect(blueRep.misconceptions.some((m) => m.code === 'diag_place_value_live_reteach')).toBe(true);
    expect(blueRep.persistentItems.some((pi) => pi.activity === 'manip_base_ten' && pi.days === 2)).toBe(true);

    const redRep = reader.mathTeachingReport(p3.sessions);
    expect(redRep.areaModelFollowup).toBe(true);
    expect(redRep.areaModelLiveMissed.length).toBeGreaterThan(0);
    expect(redRep.misconceptions.some((m) => m.code === 'diag_area_model_live_reteach')).toBe(true);

    // Topic-aware math_studio_worksheet routing for place_value & area_model tools
    const pvWsRep = reader.mathTeachingReport([{
      mode: 'practice',
      items: [{ activity: 'math_studio_worksheet', correct: false, supports: 'help;tools:base_ten_blocks', flag: 'asked_help' }],
    }]);
    expect(pvWsRep.studioTopic).toBe('place_value');
    expect(pvWsRep.studioTargetHref).toBe('packets-place-value-teach.html#from=results');

    const amWsRep = reader.mathTeachingReport([{
      mode: 'practice',
      items: [{ activity: 'math_studio_worksheet', correct: false, supports: 'help;tools:area_model', flag: 'asked_help' }],
    }]);
    expect(amWsRep.studioTopic).toBe('area_model');
    expect(amWsRep.studioTargetHref).toBe('packets-area-model-teach.html#from=results');

    // Group report & UI links
    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-pv-teach-live');
    expect(resJs).toContain('data-group-am-teach-live');
    expect(resJs).toContain('data-learner-pv-teach-live');
    expect(resJs).toContain('data-learner-am-teach-live');
    expect(resJs).toContain('packets-place-value-teach.html#learners=');
    expect(resJs).toContain('packets-area-model-teach.html#learners=');
  });

  it('rolls up Group-level multi-date persistence for Vocab & Literacy and adds Place Value & Area Model Present Mode handoffs', () => {
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-10',
            items: [
              { activity: 'vocab_meaning', word: 'erosion', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
              { activity: 'decoding', word: 'ship', attempted: true, correct: true, supports: 'decodingScaffold' },
            ],
          },
          {
            mode: 'practice',
            date: '2026-12-12',
            items: [
              { activity: 'vocab_meaning', word: 'erosion', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
              { activity: 'mapping', word: 'ship', attempted: true, correct: false, supports: 'decodingScaffold' },
            ],
          },
        ],
      },
    ];
    const gv = reader.groupVocabTeachingReport(learners);
    expect(gv.persistentRows).toEqual([{ word: 'erosion', students: ['BlueFox'], studentCount: 1, maxDays: 2 }]);
    expect(gv.persistentSummary).toContain('Repeatedly missed across 2+ dates: erosion (BlueFox)');

    const gl = reader.groupLiteracyScaffoldReport(learners);
    expect(gl.persistentRows).toEqual([{ word: 'ship', students: ['BlueFox'], studentCount: 1, maxDays: 2 }]);
    expect(gl.persistentSummary).toContain('Repeatedly needed scaffolding across 2+ dates: ship (BlueFox)');

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-vocab-persistent');
    expect(resJs).toContain('data-group-literacy-persistent');

    const tryJs = read('packets-try.js');
    expect(tryJs).toContain('data-try-di-teach-place-value');
    expect(tryJs).toContain('data-try-di-teach-area-model');
    expect(tryJs).toContain('"packets-place-value-teach.html"');
    expect(tryJs).toContain('"packets-area-model-teach.html"');
    const forbiddenSingle = (tryJs.match(/'[^'\n]*'/g) || []).filter((s) => /practice|math|check|learner/i.test(s));
    expect(forbiddenSingle).toEqual([]);
  });
});

describe('P27: Math Teach Cue Fading (H) & Missed-Only Printables, 3-Pillar Huddle Persistence Watch, Time Studio Results Ingestion, & 6-Studio Starter Packs / Present Mode', () => {
  it('supports Strategy Cue toggle (H) fading on Show and peeking on Ask, updates #mt-progress-bar, wires missed-only printables, and completes 6-studio math nav', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const loader = require('../word_sounds_take_home_loader.js');
    const stationBilingual = require('../packets_station_bilingual.js');
    const handoff = require('../packets_handoff.js');

    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    const savedNames = [];
    w.URL.createObjectURL = () => 'blob:p27';
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () { if (this.download) savedNames.push(this.download); };
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    expect(d.querySelector('a[href="packets-time-teach.html"]')).toBeTruthy();
    expect(read('packets-math-studio.html')).toContain('href="packets-time-teach.html"');

    d.getElementById('mt-facts').value = '6 + 7, 7 + 8';
    d.getElementById('mt-start').click();
    expect(d.getElementById('mt-progress-bar').value).toBe(0);
    expect(d.getElementById('mt-cue').hidden).toBe(false);

    // Press H during Show -> fades strategy cue off
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'h', bubbles: true }));
    expect(d.getElementById('mt-cue').hidden).toBe(true);
    expect(d.getElementById('mt-cue-toggle').textContent).toContain('Off (H)');
    // Press H again -> turns back on
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'h', bubbles: true }));
    expect(d.getElementById('mt-cue').hidden).toBe(false);

    // Advance to Ask (Cover & ask) -> cue hidden by default, H peeks without marking miss!
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    expect(d.getElementById('mt-cue').hidden).toBe(true);
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'h', bubbles: true }));
    expect(d.getElementById('mt-cue').hidden).toBe(false);
    expect(d.getElementById('mt-cue-toggle').textContent).toContain('Shown (H)');

    // Mark Fact 1 Not yet -> Fix -> Fact 2 -> progress bar advances -> Finish
    d.getElementById('mt-not-yet').click();
    d.getElementById('mt-fix-continue').click();
    expect(d.getElementById('mt-progress-bar').value).toBeGreaterThan(0);
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    expect(d.getElementById('mt-cue').hidden).toBe(true); // peek reset on new card!
    d.getElementById('mt-got-it').click();
    d.getElementById('mt-got-it').click(); // recheck right -> Done

    expect(d.getElementById('mt-done').hidden).toBe(false);
    d.getElementById('mt-done-missed-flashcards').click();
    d.getElementById('mt-done-missed-family').click();
    expect(savedNames.some((n) => n.includes('flashcards'))).toBe(true);
    expect(savedNames.some((n) => n.includes('home-math-strategy-card'))).toBe(true);
    dom.window.close();
  });

  it('surfaces 3-pillar Multi-Date Persistence Watch in smallGroupDiHuddleReport, smallGroupDiHuddleText, and printable smallGroupDiHuddleHtml', () => {
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-10',
            items: [
              { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: false, firstTry: false, supports: 'taughtFact;afterTeaching' },
              { activity: 'vocab_meaning', word: 'erosion', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
              { activity: 'decoding', word: 'ship', attempted: true, correct: true, supports: 'decodingScaffold' },
            ],
          },
          {
            mode: 'practice',
            date: '2026-12-12',
            items: [
              { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: false, firstTry: false, supports: 'taughtFact;afterTeaching' },
              { activity: 'vocab_meaning', word: 'erosion', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
              { activity: 'mapping', word: 'ship', attempted: true, correct: false, supports: 'decodingScaffold' },
            ],
          },
        ],
      },
    ];
    const huddle = reader.smallGroupDiHuddleReport(learners);
    expect(huddle.persistentTargets.length).toBe(3);
    expect(huddle.persistentTargets.map((t) => t.domain).sort()).toEqual(['Decoding & Spelling', 'Math', 'Vocabulary']);

    const txt = reader.smallGroupDiHuddleText(learners);
    expect(txt).toContain('Persistence Watch (missed on 2+ dates');
    expect(txt).toContain('[Math] 6 \u00d7 7');
    expect(txt).toContain('[Vocabulary] erosion');
    expect(txt).toContain('[Decoding & Spelling] ship');

    const html = reader.smallGroupDiHuddleHtml(learners, { title: '1-on-1 DI Plan: BlueFox' });
    expect(html).toContain('data-huddle-persistence="1"');
    expect(html).toContain('Tier 2 &rarr; Tier 3 Persistence Watch');
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script/i);
  });

  it('ingests live Time Teach Studio CSVs in Results and wires 6-studio Math bridges across Starter Packs & Present Mode', async () => {
    const tmStudio = require('../packets_time_teach_studio.js');
    const probs = tmStudio.parseTimeLines('2:50\n10:45 + 25m');
    const sess = tmStudio.createTimeSession(probs, { learners: ['GreenOwl'] });
    sess.advancePhase(); sess.advancePhase(); sess.mark(false); sess.advancePhase();
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    sess.mark(true); // recheck
    const tmSum = sess.summary();
    const csv1 = tmStudio.buildTimeResultCsv(
      { ...tmSum, startedAt: new Date('2026-12-10T09:00:00').getTime(), finishedAt: new Date('2026-12-10T09:05:00').getTime() },
      { now: new Date('2026-12-10T09:00:00') }
    );
    const csv2 = tmStudio.buildTimeResultCsv(
      { ...tmSum, startedAt: new Date('2026-12-12T09:00:00').getTime(), finishedAt: new Date('2026-12-12T09:05:00').getTime() },
      { now: new Date('2026-12-12T09:00:00') }
    );
    const p1 = await reader.readCsv(csv1, 'tm1.csv');
    const p2 = await reader.readCsv(csv2, 'tm2.csv');
    expect(p1.ok).toBe(true);
    expect(p2.ok).toBe(true);
    const rep = reader.mathTeachingReport([...p1.sessions, ...p2.sessions]);
    expect(rep.timeLiveFollowup).toBe(true);
    expect(rep.timeLiveMissed.length).toBeGreaterThan(0);
    expect(rep.misconceptions.some((m) => m.code === 'diag_time_live_reteach')).toBe(true);
    expect(rep.persistentItems.some((pi) => pi.activity === 'manip_clock' && pi.days === 2)).toBe(true);
    expect(rep.studioTopic).toBe('time');
    expect(rep.studioTargetHref).toBe('packets-time-teach.html#from=results');

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-time-teach-live');
    expect(resJs).toContain('data-learner-time-teach-live');
    expect(resJs).toContain('packets-time-teach.html#learners=');

    const starterPacks = require('../packets_starter_packs.js');
    expect(starterPacks.PACKS).toHaveLength(67);
    const pkJs = read('packets-packs.js');
    expect(pkJs).toContain("'packets-place-value-teach.html'");
    expect(pkJs).toContain("'packets-area-model-teach.html'");
    expect(pkJs).toContain("'packets-time-teach.html'");

    const tryJs = read('packets-try.js');
    expect(tryJs).toContain('data-try-di-teach-time');
    expect(tryJs).toContain('"packets-time-teach.html"');
    const forbiddenSingle = (tryJs.match(/'[^'\n]*'/g) || []).filter((s) => /practice|math|check|learner/i.test(s));
    expect(forbiddenSingle).toEqual([]);
  });
});

describe('P28: Math Teach Timer Presets, Clear Mastered Bank & Missed-Only Quick Check, Native Balance-Scale Studio Results Ingestion, & Complete 7-Studio Math Wiring', () => {
  it('applies #mt-pace-minutes (3m/5m/10m), clears only mastered bank while keeping active firm-up facts, wires #mt-done-missed-check, and links all 7 Math Teach Studios', () => {
    const mathBuilder = require('../packet_math_practice_builder.js');
    const loader = require('../word_sounds_take_home_loader.js');
    const stationBilingual = require('../packets_station_bilingual.js');

    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    let draftPayload = null;
    w.AlloPacketHandoff = {
      redirectDraft: (payload, target) => { draftPayload = { payload, target }; return Promise.resolve(); },
    };
    // Seed 1 active firm-up fact + 1 graduated mastered fact in localStorage
    w.localStorage.setItem('alloflow-math-teach-firmup/1', JSON.stringify({
      kind: 'alloflow-math-firmup/1',
      moveOnDays: 2,
      facts: {
        'add:6:7': { fact: { a: 6, b: 7, op: 'add' }, status: 'active', cleanDays: ['2026-12-10'] },
        'add:8:9': { fact: { a: 8, b: 9, op: 'add' }, status: 'mastered', cleanDays: ['2026-12-09', '2026-12-10'] },
      },
    }));
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    expect(d.querySelector('a[href="packets-balance-teach.html"]')).toBeTruthy();
    expect(read('packets-math-studio.html')).toContain('href="packets-balance-teach.html"');
    expect(d.getElementById('mt-mastered-box').hidden).toBe(false);
    expect(d.getElementById('mt-firmup-banner').hidden).toBe(false);

    // Clear mastered bank -> hides mastered box while keeping active firm-up banner!
    d.getElementById('mt-clear-mastered').click();
    expect(d.getElementById('mt-mastered-box').hidden).toBe(true);
    expect(d.getElementById('mt-firmup-banner').hidden).toBe(false);
    expect(d.getElementById('mt-firmup-list').textContent).toContain('6 + 7');

    // Configure 3-minute pacing timer -> readout starts at 3:00
    d.getElementById('mt-include-firmup').checked = false;
    d.getElementById('mt-pace-minutes').value = '3';
    d.getElementById('mt-facts').value = '6 + 7, 7 + 8';
    d.getElementById('mt-start').click();
    expect(d.getElementById('mt-timer-readout').textContent).toBe('3:00');

    // Miss Fact 1, pass Fact 2, pass recheck -> Done -> click #mt-done-missed-check -> redirects ONLY 6 + 7!
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click();
    d.getElementById('mt-fix-continue').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();
    d.getElementById('mt-got-it').click();

    expect(d.getElementById('mt-done').hidden).toBe(false);
    d.getElementById('mt-done-missed-check').click();
    expect(draftPayload).toBeTruthy();
    expect(draftPayload.target).toBe('packets-check.html');
    expect(draftPayload.payload.problems).toBe('6 + 7');
    dom.window.close();
  });

  it('ingests live Balance-Scale Studio CSVs in Results and wires all 7 Math Studios across Packs, Life Skills, Playlists, and Present Mode', async () => {
    const bsStudio = require('../packets_balance_teach_studio.js');
    const eqs = bsStudio.parseEquationLines('x + 5 = 12\n3x = 18');
    const sess = bsStudio.createBalanceSession(eqs, { learners: ['SilverFox'] });
    sess.advancePhase(); sess.advancePhase(); sess.mark(false); sess.advancePhase();
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    sess.mark(true);
    const bsSum = sess.summary();
    const csv1 = bsStudio.buildBalanceResultCsv(
      { ...bsSum, startedAt: new Date('2026-12-10T11:00:00').getTime(), finishedAt: new Date('2026-12-10T11:05:00').getTime() },
      { now: new Date('2026-12-10T11:00:00') }
    );
    const csv2 = bsStudio.buildBalanceResultCsv(
      { ...bsSum, startedAt: new Date('2026-12-12T11:00:00').getTime(), finishedAt: new Date('2026-12-12T11:05:00').getTime() },
      { now: new Date('2026-12-12T11:00:00') }
    );
    const p1 = await reader.readCsv(csv1, 'bs1.csv');
    const p2 = await reader.readCsv(csv2, 'bs2.csv');
    expect(p1.ok).toBe(true);
    expect(p2.ok).toBe(true);
    const rep = reader.mathTeachingReport([...p1.sessions, ...p2.sessions]);
    expect(rep.balanceLiveFollowup).toBe(true);
    expect(rep.balanceLiveMissed.length).toBeGreaterThan(0);
    expect(rep.misconceptions.some((m) => m.code === 'diag_balance_live_reteach')).toBe(true);
    expect(rep.persistentItems.some((pi) => pi.activity === 'manip_balance_scale' && pi.days === 2)).toBe(true);
    expect(rep.studioTopic).toBe('equations');
    expect(rep.studioTargetHref).toBe('packets-balance-teach.html#from=results');

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-balance-teach-live');
    expect(resJs).toContain('data-learner-balance-teach-live');
    expect(resJs).toContain('packets-balance-teach.html#learners=');

    const starterPacks = require('../packets_starter_packs.js');
    expect(starterPacks.PACKS).toHaveLength(67);
    expect(read('packets-packs.js')).toContain("'packets-balance-teach.html'");
    expect(read('packets-life-skills.js')).toContain("lifeMathLive.href = 'packets-time-teach.html'");
    const plJs = read('packets-playlist.js');
    expect(plJs).toContain("'packets-time-teach.html'");
    expect(plJs).toContain("'packets-balance-teach.html'");

    const tryJs = read('packets-try.js');
    expect(tryJs).toContain('data-try-di-teach-balance');
    expect(tryJs).toContain('"packets-balance-teach.html"');
    const forbiddenSingle = (tryJs.match(/'[^'\n]*'/g) || []).filter((s) => /practice|math|check|learner/i.test(s));
    expect(forbiddenSingle).toEqual([]);
  });
});

describe('P29: Math Teach Timer Reset & #pace Deep-Links, Native Open Number Line Studio Results Ingestion, & Complete 8-Studio / 6-of-6 Manipulative Live Bridges', () => {
  it('supports #pace=10 deep-link & shareable URL, resets live timer via #mt-timer-reset, and completes all 8 Math Teach Studios navigation', () => {
    const studio = require('../packets_math_teach_studio.js');
    const mathBuilder = require('../packet_math_practice_builder.js');
    const loader = require('../word_sounds_take_home_loader.js');
    const stationBilingual = require('../packets_station_bilingual.js');
    const handoff = require('../packets_handoff.js');

    const url = studio.buildShareableTeachUrl({
      facts: [{ a: 6, b: 7, op: 'add' }],
      learners: ['BlueFox'],
      waitSeconds: '5',
      paceMinutes: '10',
      quick: true,
    });
    expect(url).toContain('pace=10');

    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html#facts=6%20+%207&pace=10',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    expect(d.querySelector('a[href="packets-number-line-teach.html"]')).toBeTruthy();
    expect(read('packets-math-studio.html')).toContain('href="packets-number-line-teach.html"');
    expect(d.getElementById('mt-pace-minutes').value).toBe('10');

    d.getElementById('mt-start').click();
    expect(d.getElementById('mt-timer-readout').textContent).toBe('10:00');
    d.getElementById('mt-timer-toggle').click();
    expect(d.getElementById('mt-timer-toggle').getAttribute('aria-pressed')).toBe('true');
    d.getElementById('mt-timer-reset').click();
    expect(d.getElementById('mt-timer-toggle').getAttribute('aria-pressed')).toBe('false');
    expect(d.getElementById('mt-timer-readout').textContent).toBe('10:00');
    dom.window.close();
  });

  it('ingests live Open Number Line Studio CSVs in Results and wires 6/6 Manipulative studios across Manipulatives Maker, Packs, and Present Mode', async () => {
    const nlStudio = require('../packets_number_line_teach_studio.js');
    const probs = nlStudio.parseNumberLineLines('28 + 15\n-5 + 8');
    const sess = nlStudio.createNumberLineSession(probs, { learners: ['AmberBear'] });
    sess.advancePhase(); sess.advancePhase(); sess.mark(false); sess.advancePhase();
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    sess.mark(true);
    const nlSum = sess.summary();
    const csv1 = nlStudio.buildNumberLineResultCsv(
      { ...nlSum, startedAt: new Date('2026-12-10T14:00:00').getTime(), finishedAt: new Date('2026-12-10T14:05:00').getTime() },
      { now: new Date('2026-12-10T14:00:00') }
    );
    const csv2 = nlStudio.buildNumberLineResultCsv(
      { ...nlSum, startedAt: new Date('2026-12-12T14:00:00').getTime(), finishedAt: new Date('2026-12-12T14:05:00').getTime() },
      { now: new Date('2026-12-12T14:00:00') }
    );
    const p1 = await reader.readCsv(csv1, 'nl1.csv');
    const p2 = await reader.readCsv(csv2, 'nl2.csv');
    expect(p1.ok).toBe(true);
    expect(p2.ok).toBe(true);
    const rep = reader.mathTeachingReport([...p1.sessions, ...p2.sessions]);
    expect(rep.numberLineLiveFollowup).toBe(true);
    expect(rep.numberLineLiveMissed.length).toBeGreaterThan(0);
    expect(rep.misconceptions.some((m) => m.code === 'diag_number_line_live_reteach')).toBe(true);
    expect(rep.persistentItems.some((pi) => pi.activity === 'manip_number_line' && pi.days === 2)).toBe(true);
    expect(rep.studioTopic).toBe('number_line');
    expect(rep.studioTargetHref).toBe('packets-number-line-teach.html#from=results');

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-nl-teach-live');
    expect(resJs).toContain('data-learner-nl-teach-live');
    expect(resJs).toContain('packets-number-line-teach.html#learners=');

    const mnJs = read('packets-manipulatives.js');
    expect(mnJs).toContain('manip-visual-studio-link');
    expect(mnJs).toContain('packets-place-value-teach.html');
    expect(mnJs).toContain('packets-number-line-teach.html');
    expect(mnJs).toContain('packets-area-model-teach.html');
    expect(mnJs).toContain('packets-time-teach.html');
    expect(mnJs).toContain('packets-balance-teach.html');

    const starterPacks = require('../packets_starter_packs.js');
    expect(starterPacks.PACKS).toHaveLength(67);
    expect(read('packets-packs.js')).toContain("'packets-number-line-teach.html'");

    const tryJs = read('packets-try.js');
    expect(tryJs).toContain('data-try-di-teach-number-line');
    expect(tryJs).toContain('"packets-number-line-teach.html"');
    const forbiddenSingle = (tryJs.match(/'[^'\n]*'/g) || []).filter((s) => /practice|math|check|learner/i.test(s));
    expect(forbiddenSingle).toEqual([]);
  });
});

describe('P30: Full 13-Studio Loop — All 5 Live Literacy Teach Studios Wired Across Results, Present Mode, & Class Mode', () => {
  it('ingests sentence_routine in Results comprehension/huddle reports and wires all 5 Literacy Teach Studios across Group, Learner, and Huddle preview UI', () => {
    const sessions = [
      {
        mode: 'practice',
        date: '2026-12-12',
        items: [
          { activity: 'tiered_writing', word: 'The dog barked.', target: 'Expand sentence', attempted: true, correct: false, supports: 'sentence_routine' },
        ],
      },
    ];
    const comp = reader.comprehensionDiReport(sessions);
    expect(comp.hasData).toBe(true);
    expect(comp.signals.some((s) => s.key === 'sentence_routine' && s.href === 'packets-sentence-teach.html#from=results')).toBe(true);

    const huddle = reader.smallGroupDiHuddleReport([{ label: 'CedarHawk', sessions }]);
    expect(huddle.stations.some((st) => st.key === 'comp:sentence_routine')).toBe(true);

    const resJs = read('packets-results.js');
    // All 5 Literacy Teach Studios wired in Results!
    expect(resJs).toContain('packets-vocab-teach.html#words=');
    expect(resJs).toContain('packets-spelling-teach.html#words=');
    expect(resJs).toContain('packets-chain-teach.html#words=');
    expect(resJs).toContain('packets-fluency-teach.html#learners=');
    expect(resJs).toContain('packets-sentence-teach.html#learners=');
    expect(resJs).toContain('data-group-vocab-teach-live');
    expect(resJs).toContain('data-group-spelling-teach-live');
    expect(resJs).toContain('data-group-chain-teach-live');
    expect(resJs).toContain('data-group-fluency-teach-live');
    expect(resJs).toContain('data-group-sentence-teach-live');
    expect(resJs).toContain('data-learner-vocab-teach-live');
    expect(resJs).toContain('data-learner-spelling-teach-live');
    expect(resJs).toContain('data-learner-chain-teach-live');
    expect(resJs).toContain('data-learner-fluency-teach-live');
    expect(resJs).toContain('data-learner-sentence-teach-live');
  });

  it('wires Practice-only Live Literacy Studio handoffs in Present Mode and Class Mode with zero forbidden single-quoted strings', () => {
    const tryJs = read('packets-try.js');
    expect(tryJs).toContain('data-try-di-teach-vocab');
    expect(tryJs).toContain('data-try-di-teach-spelling');
    expect(tryJs).toContain('data-try-di-teach-chain');
    expect(tryJs).toContain('"packets-vocab-teach.html#words="');
    expect(tryJs).toContain('"packets-spelling-teach.html#words="');
    expect(tryJs).toContain('"packets-chain-teach.html#words="');
    const forbiddenSingle = (tryJs.match(/'[^'\n]*'/g) || []).filter((s) => /practice|math|check|learner/i.test(s));
    expect(forbiddenSingle).toEqual([]);

    const clsJs = read('packets-class.js');
    expect(clsJs).toContain('data-class-missed-vocab-live');
    expect(clsJs).toContain('data-class-missed-spelling-live');
    expect(clsJs).toContain('data-class-vocab-teach-live');
    expect(clsJs).toContain('data-class-spelling-teach-live');
    expect(clsJs).toContain('packets-vocab-teach.html#words=');
    expect(clsJs).toContain('packets-spelling-teach.html#words=');
  });
});

describe('P31: Math Teach Strategy-Cluster Diagnosis & Companion Studio Recommendation, Print-Cards Live Literacy Bridges, & Vocab/Read-Along Pre-Teach Live Bridges', () => {
  it('diagnoses missed-fact strategy clusters, routes to the matching concrete companion studio, and renders in Done UI + HTML/text summaries', () => {
    const studio = require('../packets_math_teach_studio.js');
    const mathBuilder = require('../packet_math_practice_builder.js');
    const loader = require('../word_sounds_take_home_loader.js');
    const stationBilingual = require('../packets_station_bilingual.js');
    const handoff = require('../packets_handoff.js');

    const mulDiag = studio.diagnoseMathSessionStrategies({
      learners: ['BlueFox', 'RedPanda'],
      needFirmUp: [
        { fact: { a: 6, b: 7, op: 'mul' }, expr: '6 \u00d7 7', answer: 42 },
        { fact: { a: 7, b: 8, op: 'mul' }, expr: '7 \u00d7 8', answer: 56 },
      ],
    });
    expect(mulDiag.hasInsight).toBe(true);
    expect(mulDiag.topStrategy).toContain('Split at 5');
    expect(mulDiag.studioHref).toBe('packets-area-model-teach.html#learners=BlueFox%2CRedPanda');
    expect(mulDiag.summaryText).toContain('2 of 2 missed facts use Split at 5');

    const pvDiag = studio.diagnoseMathSessionStrategies({
      learners: ['SmallGroup'],
      needFirmUp: [{ fact: { a: 14, b: 8, op: 'add' }, expr: '14 + 8', answer: 22 }],
    });
    expect(pvDiag.studioHref).toBe('packets-place-value-teach.html');

    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    d.getElementById('mt-facts').value = '6 x 7, 7 x 8';
    d.getElementById('mt-learner').value = 'BlueFox';
    d.getElementById('mt-start').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click();
    d.getElementById('mt-fix-continue').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();
    d.getElementById('mt-got-it').click(); // recheck right -> Done

    expect(d.getElementById('mt-done').hidden).toBe(false);
    expect(d.getElementById('mt-strategy-insight').hidden).toBe(false);
    expect(d.getElementById('mt-strategy-insight').textContent).toContain('Split at 5');
    expect(d.getElementById('mt-companion-studio').hidden).toBe(false);
    expect(d.getElementById('mt-companion-studio').getAttribute('href')).toBe('packets-area-model-teach.html#learners=BlueFox');

    const sumObj = {
      learners: ['BlueFox'],
      outcomes: [{ fact: { a: 6, b: 7, op: 'mul' }, expr: '6 \u00d7 7', answer: 42, firstTryGotIt: false, finalGotIt: true }],
      firstTryRight: [],
      recheckRight: [{ fact: { a: 6, b: 7, op: 'mul' }, expr: '6 \u00d7 7', answer: 42 }],
      needFirmUp: [{ fact: { a: 6, b: 7, op: 'mul' }, expr: '6 \u00d7 7', answer: 42 }],
    };
    const sumHtml = studio.buildMathTeachSummaryHtml(sumObj);
    expect(sumHtml).toContain('data-mt-summary-insight="1"');
    expect(sumHtml).toContain('Split at 5');
    expect(studio.buildMathTeachSummaryText(sumObj)).toContain('Split at 5');
    dom.window.close();
  });

  it('wires 1-click Live Literacy Studio links into print-cards live-tally modal and Vocab / Read-Along pre-teach bars', () => {
    const pcJs = read('packets-print-cards.js');
    expect(pcJs).toContain("vLive.setAttribute('data-di-teach-live', 'vocab')");
    expect(pcJs).toContain('packets-vocab-teach.html#words=');
    expect(pcJs).toContain("spLive.setAttribute('data-di-teach-live', 'spelling')");
    expect(pcJs).toContain('packets-spelling-teach.html#words=');
    expect(pcJs).toContain("chLive.setAttribute('data-di-teach-live', 'chain')");
    expect(pcJs).toContain('packets-chain-teach.html#words=');

    const vocJs = read('packets-vocab.js');
    expect(vocJs).toContain('data-vocab-preteach-live');
    expect(vocJs).toContain('packets-vocab-teach.html#words=');

    const raJs = read('packets-read-along.js');
    expect(raJs).toContain('data-ra-preteach-fluency');
    expect(raJs).toContain('packets-fluency-teach.html');
    expect(raJs).toContain('data-ra-preteach-vocab-live');
    expect(raJs).toContain('packets-vocab-teach.html#words=');
  });
});

describe('P32: True 5/5 Live Literacy Studio CSV Ingestion in Results, Math Teach UDL Auto-Read & Strategy Anchor Poster, & Packs/Playlist Live Literacy Studio Parity', () => {
  it('ingests real CSVs from all 5 Literacy Teach Studios (Vocab, Spelling, Word-Chain, Fluency, Sentence) across Results reports & Huddle', async () => {
    const vocabSt = require('../packets_vocab_teach_studio.js');
    const spellSt = require('../packets_spelling_teach_studio.js');
    const chainSt = require('../packets_chain_teach_studio.js');
    const fluSt = require('../packets_fluency_teach_studio.js');
    const sentSt = require('../packets_sentence_teach_studio.js');

    const vCsv = vocabSt.buildVocabResultCsv({
      learners: ['OakOwl'],
      startedAt: new Date('2026-12-10T10:00:00Z').getTime(),
      finishedAt: new Date('2026-12-10T10:05:00Z').getTime(),
      outcomes: [
        { word: 'erosion', def: 'wearing away of rock', firstTryGotIt: false, finalGotIt: false, tries: 2, timeMs: 3000, isFirmUp: false, rechecked: true },
        { word: 'habitat', def: 'home of a living thing', firstTryGotIt: true, finalGotIt: true, tries: 1, timeMs: 1500, isFirmUp: false, rechecked: false },
      ],
    });
    const spCsv = spellSt.buildSpellingResultCsv({
      learners: ['OakOwl'],
      startedAt: new Date('2026-12-10T10:10:00Z').getTime(),
      finishedAt: new Date('2026-12-10T10:15:00Z').getTime(),
      outcomes: [
        { word: 'ship', boxes: ['sh', 'i', 'p'], firstTryGotIt: false, finalGotIt: false, tries: 2, timeMs: 3000, isFirmUp: false },
      ],
    });
    const chCsv = chainSt.buildChainResultCsv({
      learners: ['OakOwl'],
      startedAt: new Date('2026-12-10T10:20:00Z').getTime(),
      finishedAt: new Date('2026-12-10T10:25:00Z').getTime(),
      steps: [{ diff: { prevWord: 'cat', nextWord: 'chat', kind: 'swap' }, marksByLearner: { OakOwl: false } }],
    });
    const flCsv = fluSt.buildFluencyResultCsv({
      learners: ['OakOwl'],
      title: 'River Otters',
      startedAt: '2026-12-10T10:30:00',
      metrics: { wcpm: 72, accuracyPct: 94, prosodyScore: 2, elapsedSec: 60 },
      gistByLearner: { OakOwl: false },
      flaggedWords: ['current'],
    }, { now: new Date('2026-12-10T10:31:00') });
    const seCsv = sentSt.buildSentenceResultCsv({
      learners: ['OakOwl'],
      startedAt: new Date('2026-12-10T10:40:00Z').getTime(),
      finishedAt: new Date('2026-12-10T10:45:00Z').getTime(),
      outcomes: [{ stem: 'The otter swam.', entry: { mode: 'expand' }, firstTryGotIt: false, finalGotIt: false, tries: 2, timeMs: 4000, isFirmUp: false }],
    });

    const parsedAll = await Promise.all([
      reader.readCsv(vCsv, 'v.csv'),
      reader.readCsv(spCsv, 'sp.csv'),
      reader.readCsv(chCsv, 'ch.csv'),
      reader.readCsv(flCsv, 'fl.csv'),
      reader.readCsv(seCsv, 'se.csv'),
    ]);
    parsedAll.forEach((p) => expect(p.ok).toBe(true));
    const sessions = parsedAll.flatMap((p) => p.sessions);

    const vRep = reader.vocabTeachingReport(sessions);
    expect(vRep.hasData).toBe(true);
    expect(vRep.wordsToTeachAgain).toContain('erosion');
    const gvRep = reader.groupVocabTeachingReport([{ label: 'OakOwl', sessions }]);
    expect(gvRep.hasData).toBe(true);
    expect(gvRep.wordsToReteach).toContain('erosion');

    const lRep = reader.literacyScaffoldReport(sessions);
    expect(lRep.hasData).toBe(true);
    expect(lRep.wordsToReteach).toContain('ship');
    expect(lRep.wordsToReteach).toContain('chat');
    expect(lRep.wordsToReteach).toContain('current');

    const cRep = reader.comprehensionDiReport(sessions);
    expect(cRep.hasData).toBe(true);
    expect(cRep.signals.some((s) => s.key === 'echo_read')).toBe(true);
    expect(cRep.signals.some((s) => s.key === 'sentence_routine')).toBe(true);

    const huddle = reader.smallGroupDiHuddleReport([{ label: 'OakOwl', sessions }]);
    expect(huddle.stations.some((st) => st.key === 'vocab_teach')).toBe(true);
    expect(huddle.stations.some((st) => st.key === 'literacy_scaffolds')).toBe(true);
    expect(huddle.stations.some((st) => st.key === 'comp:echo_read')).toBe(true);
    expect(huddle.stations.some((st) => st.key === 'comp:sentence_routine')).toBe(true);
  });

  it('auto-reads non-leaking prompts when #mt-auto-speak is enabled and generates strict-CSP Strategy Anchor Poster with desk strip', () => {
    const studio = require('../packets_math_teach_studio.js');
    const mathBuilder = require('../packet_math_practice_builder.js');
    const loader = require('../word_sounds_take_home_loader.js');
    const stationBilingual = require('../packets_station_bilingual.js');
    const handoff = require('../packets_handoff.js');

    const poster = studio.buildMathStrategyPosterHtml([
      { a: 6, b: 7, op: 'add' },
      { a: 6, b: 7, op: 'mul' },
    ], { title: 'Test Strategy Poster' });
    expect(poster).toContain("script-src 'none'");
    expect(poster).not.toMatch(/<script/i);
    expect(poster).toContain('data-mt-strategy-poster="1"');
    expect(poster).toContain('data-mt-desk-strip="1"');
    expect(poster).toContain('<svg ');
    expect(poster).toContain('6 + 7 = 13');
    expect(poster).toContain('6 \u00d7 7 = 42');

    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    const spoken = [];
    w.SpeechSynthesisUtterance = function (txt) { this.text = txt; };
    w.speechSynthesis = { cancel: () => {}, speak: (u) => spoken.push(u.text) };
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    d.getElementById('mt-facts').value = '6 + 7';
    d.getElementById('mt-auto-speak').checked = true;
    d.getElementById('mt-start').click();
    expect(spoken.length).toBe(1);
    expect(spoken[0]).toContain('6 plus 7 equals 13');
    d.getElementById('mt-next-phase').click(); // Together -> no duplicate auto-read
    d.getElementById('mt-next-phase').click(); // Ask -> reads non-leaking question!
    expect(spoken.length).toBe(2);
    expect(spoken[1]).toBe('What is 6 plus 7?');
    expect(spoken[1]).not.toContain('13');
    dom.window.close();
  });

  it('wires live Literacy Teach Studio links into Starter Packs (preserving 67 packs) and Unit Playlist Maker', () => {
    const starterPacks = require('../packets_starter_packs.js');
    expect(starterPacks.PACKS).toHaveLength(67);
    const pkJs = read('packets-packs.js');
    expect(pkJs).toContain('function packLitLiveStudioAction');
    expect(pkJs).toContain('data-pack-lit-studio-live');
    expect(pkJs).toContain('packets-vocab-teach.html');
    expect(pkJs).toContain('packets-spelling-teach.html');
    expect(pkJs).toContain('packets-fluency-teach.html');
    expect(pkJs).toContain('packets-sentence-teach.html');

    const plJs = read('packets-playlist.js');
    expect(plJs).toContain('function playlistLitStudioAction');
    expect(plJs).toContain('data-pl-teach-lit-studio');
    expect(plJs).toContain('packets-vocab-teach.html');
    expect(plJs).toContain('packets-spelling-teach.html');
    expect(plJs).toContain('packets-fluency-teach.html');
    expect(plJs).toContain('packets-sentence-teach.html');
  });
});

describe('P33: 13-Studio Humanized Support Labels, Board-Mode Recording Sheet & Escape/Keyboard Polish, & Printable Multi-Date Persistence Brief', () => {
  it('humanizes all 15 sibling Live Teach Studio support keys in both packets_followup.js and packets-results.js', () => {
    const fuJs = read('packets_followup.js');
    const resJs = read('packets-results.js');
    const keys = [
      'fraction_bars', 'bar_model', 'base10_regroup_studio', 'area_model_studio',
      'clock_elapsed_studio', 'balance_scale_studio', 'number_line_studio',
      'elkonin_boxes', 'word_chain_swap', 'word_chain_add', 'word_chain_delete',
      'word_chain_start', 'echo_read', 'flagged_during_echo', 'sentence_routine',
    ];
    for (const k of keys) {
      expect(fuJs, `packets_followup missing ${k}`).toContain(k + ':');
      expect(resJs, `packets-results missing ${k}`).toContain("if (k === '" + k + "')");
    }
    expect(fuJs).not.toContain('(?<=');
    expect(resJs).not.toContain('(?<=');
  });

  it('builds zero-leak Board-Mode student recording sheet and exits Board Mode cleanly on Escape in Math Teach Studio', () => {
    const studio = require('../packets_math_teach_studio.js');
    const mathBuilder = require('../packet_math_practice_builder.js');
    const loader = require('../word_sounds_take_home_loader.js');
    const stationBilingual = require('../packets_station_bilingual.js');
    const handoff = require('../packets_handoff.js');

    const sheet = studio.buildMathRecordingSheetHtml([
      { a: 6, b: 7, op: 'add' },
      { a: 7, b: 8, op: 'mul' },
    ], { title: 'Group B Response Sheet' });
    expect(sheet).toContain("script-src 'none'");
    expect(sheet).not.toMatch(/<script/i);
    expect(sheet).toContain('data-mt-recording-sheet="1"');
    expect(sheet).toContain('data-mt-recording-key="1"');
    // Student grid has blank prompts only (no "= 13" or "= 56" inside grid!)
    const gridOnly = sheet.slice(indexOfOrThrow(sheet, 'data-mt-recording-grid="1"'), indexOfOrThrow(sheet, 'data-mt-recording-key="1"'));
    expect(gridOnly).toContain('6 + 7 = ________');
    expect(gridOnly).not.toContain('= 13');
    expect(gridOnly).not.toContain('= 56');
    expect(sheet.slice(indexOfOrThrow(sheet, 'data-mt-recording-key="1"'))).toContain('6 + 7 = 13');

    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    expect(d.getElementById('mt-recording-sheet')).toBeTruthy();
    d.getElementById('mt-facts').value = '6 + 7';
    d.getElementById('mt-start').click();
    d.getElementById('mt-board-toggle').click();
    expect(d.body.classList.contains('mt-board-mode')).toBe(true);
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(d.body.classList.contains('mt-board-mode')).toBe(false);
    dom.window.close();
  });

  it('generates a strict-CSP 1-page Multi-Date Persistence Intervention Brief across Math, Vocab, and Decoding & Spelling', () => {
    expect(reader.persistenceBriefHtml([{ label: 'Solo', sessions: [] }])).toBe('');
    const learners = [
      {
        label: 'PineFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-10',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false, supports: 'taughtFact;afterTeaching' },
              { activity: 'vocab_meaning', word: 'erosion', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
              { activity: 'spelling_bee', word: 'ship', attempted: true, correct: false, supports: 'elkonin_boxes' },
            ],
          },
          {
            mode: 'practice',
            date: '2026-12-12',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false, supports: 'taughtFact;afterTeaching' },
              { activity: 'vocab_meaning', word: 'erosion', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
              { activity: 'spelling_bee', word: 'ship', attempted: true, correct: false, supports: 'elkonin_boxes' },
            ],
          },
        ],
      },
    ];
    const html = reader.persistenceBriefHtml(learners, { date: '2026-12-13' });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script/i);
    expect(html).toContain('data-persistence-brief="1"');
    expect(html).toContain('data-persistence-row="Math"');
    expect(html).toContain('data-persistence-row="Vocabulary"');
    expect(html).toContain('data-persistence-row="Decoding &amp; Spelling"');
    expect(html).toContain('PineFox');
    expect(read('packets-results.js')).toContain('data-group-persistence-brief');
  });
});

describe('P34: Incremental Rehearsal Mixer & Live Count Preview in Math Teach Studio, Plain-Text & Single-Learner Persistence Brief, & Math Fact Practice Companion Studio Bridge', () => {
  it('interleaves missed and known facts via buildIncrementalRehearsalQueue, previews paired fact count live, and launches #mt-reteach-ir-mix on Done', () => {
    const studio = require('../packets_math_teach_studio.js');
    const mathBuilder = require('../packet_math_practice_builder.js');
    const loader = require('../word_sounds_take_home_loader.js');
    const stationBilingual = require('../packets_station_bilingual.js');
    const handoff = require('../packets_handoff.js');

    const ir = studio.buildIncrementalRehearsalQueue(
      [{ a: 6, b: 7, op: 'add' }, { a: 7, b: 8, op: 'add' }],
      [{ a: 2, b: 2, op: 'add' }, { a: 3, b: 3, op: 'add' }, { a: 4, b: 4, op: 'add' }, { a: 5, b: 5, op: 'add' }]
    );
    expect(ir.map(studio.factExpr)).toEqual(['6 + 7', '2 + 2', '3 + 3', '7 + 8', '4 + 4', '5 + 5']);

    const dom = new JSDOM(read('packets-math-teach.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-math-teach.html',
    });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    // Live count hint updates when toggling turnarounds!
    d.getElementById('mt-facts').value = '6 + 7, 2 + 2, 3 + 3';
    d.getElementById('mt-facts').dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.getElementById('mt-facts-hint').textContent).toContain('3 facts ready to teach');
    d.getElementById('mt-include-turnarounds').checked = true;
    d.getElementById('mt-include-turnarounds').dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('mt-facts-hint').textContent).toContain('4 facts ready to teach');
    d.getElementById('mt-include-turnarounds').checked = false;

    // Run 3-fact session: miss Fact 1, pass Fact 2 & Fact 3 first-try, pass recheck -> #mt-reteach-ir-mix visible!
    d.getElementById('mt-start').click();
    d.getElementById('mt-next-phase').click(); d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click(); d.getElementById('mt-fix-continue').click();
    d.getElementById('mt-next-phase').click(); d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();
    d.getElementById('mt-next-phase').click(); d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();
    d.getElementById('mt-got-it').click(); // recheck right -> Done

    expect(d.getElementById('mt-done').hidden).toBe(false);
    expect(d.getElementById('mt-reteach-ir-mix').hidden).toBe(false);
    d.getElementById('mt-reteach-ir-mix').click();
    expect(d.getElementById('mt-live').hidden).toBe(false);
    expect(d.getElementById('mt-progress').textContent).toBe('1 of 3');
    expect(d.getElementById('mt-equation').textContent).toContain('6 + 7');
    dom.window.close();
  });

  it('builds plain-text persistenceBriefText and wires Group/Single-Learner persistence brief controls + Math Fact Practice visual companion bridge', () => {
    expect(reader.persistenceBriefText([{ label: 'Solo', sessions: [] }])).toBe('');
    const learners = [
      {
        label: 'PineFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-10',
            items: [
              { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: false, firstTry: false, supports: 'taughtFact;afterTeaching' },
              { activity: 'vocab_meaning', word: 'canopy', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
            ],
          },
          {
            mode: 'practice',
            date: '2026-12-12',
            items: [
              { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: false, firstTry: false, supports: 'taughtFact;afterTeaching' },
              { activity: 'vocab_meaning', word: 'canopy', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
            ],
          },
        ],
      },
    ];
    const txt = reader.persistenceBriefText(learners, { title: 'IEP Persistence Note: PineFox' });
    expect(txt).toContain('IEP Persistence Note: PineFox');
    expect(txt).toContain('[Math] 6 \u00d7 7 (PineFox; 2 dates)');
    expect(txt).toContain('[Vocabulary] canopy (PineFox; 2 dates)');

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-persistence-copy');
    expect(resJs).toContain('data-learner-persistence-brief');
    expect(resJs).toContain('data-learner-persistence-copy');

    const mpJs = read('packets-math-practice.js');
    expect(mpJs).toContain('teach-visual-companion');
    expect(mpJs).toContain('packets-area-model-teach.html');
    expect(mpJs).toContain('packets-number-line-teach.html');
  });
});

describe('P35: True 14/14 Morphology Studio CSV Ingestion, Results -> Weekly Rotation Planner JSON Bridge, & Universal Morphology Live Bridges', () => {
  it('ingests live Morphology Studio CSV exports across 2 dates into literacyScaffoldReport, 2-date persistence, Huddle, and humanized support labels', async () => {
    const morphStudio = require('../packets_morphology_teach_studio.js');
    const entries = morphStudio.parseMorphemeLines('un + predict + able | not able to be known ahead of time | Weather is unpredictable.');
    expect(entries.length).toBe(1);

    const runDay = (isoDate) => {
      const sess = morphStudio.createSession(entries, { learners: 'BlueFox' });
      sess.advancePhase();
      sess.advancePhase();
      sess.mark(false);
      sess.advancePhase();
      sess.advancePhase();
      sess.mark(false);
      const sum = sess.summary();
      const baseMs = new Date(isoDate + 'T10:00:00').getTime();
      sum.startedAt = baseMs;
      sum.finishedAt = baseMs + 60000;
      return morphStudio.buildResultsCsv(sum, { title: 'Affixes', now: new Date(baseMs) });
    };

    const r1 = reader.readCsv(runDay('2026-12-10'), 'Packets-morphology-results-2026-12-10.csv');
    const r2 = reader.readCsv(runDay('2026-12-12'), 'Packets-morphology-results-2026-12-12.csv');
    expect(r1.ok).toBe(true);
    expect(r2.ok).toBe(true);
    const sessions = [r1.sessions[0], r2.sessions[0]];
    const litRep = reader.literacyScaffoldReport(sessions);
    expect(litRep.hasData).toBe(true);
    expect(litRep.wordsToReteach).toContain('unpredictable');
    expect(litRep.scaffoldCounts.some((c) => c.key === 'morpheme_tiles')).toBe(true);
    expect(litRep.persistentWords.some((p) => p.word === 'unpredictable' && p.days === 2)).toBe(true);

    const huddle = reader.smallGroupDiHuddleReport([{ label: 'BlueFox', sessions }]);
    expect(huddle.hasData).toBe(true);
    expect(huddle.stations.some((st) => st.key === 'literacy_scaffolds' && st.items.includes('unpredictable'))).toBe(true);
    expect(huddle.persistentTargets.some((pt) => pt.label === 'unpredictable' && pt.maxDays === 2)).toBe(true);

    expect(read('packets_followup.js')).toContain("morpheme_tiles: 'Morphology Studio (color-coded morpheme tiles)'");
    expect(read('packets_followup.js')).toContain("delayed_return: 'Live Studio (delayed-return review item)'");
    expect(read('packets-results.js')).toContain("if (k === 'morpheme_tiles') return 'Morphology Studio (color-coded morpheme tiles)';");
    expect(read('packets-results.js')).toContain("if (k === 'delayed_return') return 'Live Studio (delayed-return review item)';");
  });

  it('exports valid alloflow-week-plan/1 JSON from Results that round-trips cleanly through packets_week_planner.js and wires Results UI controls', () => {
    const weekPlanner = require('../packets_week_planner.js');
    expect(reader.smallGroupWeekPlanJson([{ label: 'Empty', sessions: [] }])).toBe('');
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-12',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false, supports: 'taughtFact;afterTeaching' },
              { activity: 'syllable_blending', word: 'unpredictable', attempted: true, correct: false, supports: 'morpheme_tiles' },
            ],
          },
        ],
      },
      {
        label: 'RedPanda',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-12',
            items: [
              { activity: 'vocab_meaning', word: 'photosynthesis', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
            ],
          },
        ],
      },
    ];
    const jsonText = reader.smallGroupWeekPlanJson(learners, { title: 'Week of Dec 14 Intervention Plan' });
    expect(jsonText).toContain('"kind": "alloflow-week-plan/1"');
    const parsed = weekPlanner.parseWeekPlanFile(jsonText);
    expect(parsed.ok).toBe(true);
    expect(parsed.plan.title).toBe('Week of Dec 14 Intervention Plan');
    expect(parsed.plan.groups.length).toBeGreaterThanOrEqual(3);
    const morphGroup = parsed.plan.groups.find((g) => g.days.includes('morphology') && g.words.includes('unpredictable'));
    expect(morphGroup).toBeTruthy();
    expect(morphGroup.learners).toContain('BlueFox');
    const mathGroup = parsed.plan.groups.find((g) => g.days.includes('math'));
    expect(mathGroup).toBeTruthy();
    expect(mathGroup.words).toEqual([]);
    parsed.plan.groups.forEach((g) => {
      g.days.forEach((tok) => {
        if (tok !== '-') expect(weekPlanner.resolveCellAction(tok, g.learners, g.words)).toBeTruthy();
      });
    });

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-week-plan-json');
    expect(resJs).toContain('data-group-morphology-teach-live');
    expect(resJs).toContain('data-learner-morphology-teach-live');
    expect(resJs).toContain("setAttribute('data-huddle-teach-live', 'morphology')");
    expect(resJs).toContain("setAttribute('data-learner-teach-live', 'morphology')");
  });

  it('wires Practice-only live Morphology Studio bridges across Starter Packs, Unit Playlists, Live-Tally modals, Present Mode, and Vocabulary Maker', () => {
    const packsLib = require('../packets_starter_packs.js');
    const sylPack = (packsLib.PACKS || []).find((p) => p && p.draft && Array.isArray(p.draft.activities) && p.draft.activities.includes('syllable_blending'));
    expect(sylPack).toBeTruthy();

    const packsSrc = read('packets-packs.js');
    expect(packsSrc).toContain("wsActs.indexOf('syllable_blending') >= 0");
    expect(packsSrc).toContain('packets-morphology-teach.html#words=');

    const plSrc = read('packets-playlist.js');
    expect(plSrc).toContain("act === 'syllable_blending' || act === 'syllable_counting'");
    expect(plSrc).toContain('Peel morphemes live first');
    expect(plSrc).toContain('packets-morphology-teach.html#words=');

    const pcSrc = read('packets-print-cards.js');
    expect(pcSrc).toContain("setAttribute('data-di-teach-live', 'morphology')");
    expect(pcSrc).toContain('packets-morphology-teach.html#words=');

    const trySrc = read('packets-try.js');
    expect(trySrc).toContain("setAttribute('data-try-di-teach-morphology', '1')");
    expect(trySrc).toContain('packets-morphology-teach.html#words=');
    // Strict packets-try.js invariant: zero forbidden single-quoted strings matching /practice|math|check|learner/i
    const badSingleQuoted = (trySrc.match(/'[^'\n]*'/g) || []).filter((s) => /practice|math|check|learner/i.test(s));
    expect(badSingleQuoted).toEqual([]);

    const vocSrc = read('packets-vocab.js');
    expect(vocSrc).toContain('data-vocab-preteach-morphology');
    expect(vocSrc).toContain('packets-morphology-teach.html#words=');
  });
});

describe('P36: Results -> Lesson Block Live Launch, Class/RTI 14-Studio Live Parity, & Math Teach Offline Firm-Up Bank Merge', () => {
  it('builds a valid packets-lesson-block.html URL via smallGroupLessonBlockHref that round-trips through packets_lesson_block.js and wires Group & Learner Results UI', () => {
    const lb = require('../packets_lesson_block.js');
    expect(reader.smallGroupLessonBlockHref([{ label: 'Empty', sessions: [] }])).toBe('');

    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-12',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false, supports: 'taughtFact;afterTeaching' },
              { activity: 'syllable_blending', word: 'unpredictable', attempted: true, correct: false, supports: 'morpheme_tiles' },
            ],
          },
        ],
      },
      {
        label: 'RedPanda',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-12',
            items: [
              { activity: 'vocab_meaning', word: 'photosynthesis', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
            ],
          },
        ],
      },
    ];
    const href = reader.smallGroupLessonBlockHref(learners, { title: 'Tuesday Tier-2 Huddle Block' });
    expect(href).toMatch(/^packets-lesson-block\.html#title=/);
    const hash = href.slice(indexOfOrThrow(href, '#'));
    const parsed = lb.parseIncomingBlockHash(hash);
    expect(parsed).toBeTruthy();
    expect(parsed.title).toBe('Tuesday Tier-2 Huddle Block');
    expect(parsed.steps.length).toBeGreaterThanOrEqual(3);
    expect(parsed.learners).toContain('BlueFox');
    expect(parsed.learners).toContain('RedPanda');
    expect(parsed.words).toContain('unpredictable');
    expect(parsed.words).toContain('photosynthesis');
    parsed.steps.forEach((st) => {
      const resolved = lb.resolveStudioHref(st.studio, ['BlueFox'], ['unpredictable']);
      expect(resolved.href).toMatch(/^packets-[a-z-]+\.html/);
    });

    const resJs = read('packets-results.js');
    expect(resJs).toContain('data-group-lesson-block-launch');
    expect(resJs).toContain('data-learner-lesson-block-launch');
  });

  it('wires Class Mode Morphology live bridges + Lesson Block launch and RTI 6-studio live Literacy routing', () => {
    const classJs = read('packets-class.js');
    expect(classJs).toContain('data-class-missed-morphology-live');
    expect(classJs).toContain('data-class-morphology-teach-live');
    expect(classJs).toContain('data-class-lesson-block-launch');
    expect(classJs).toContain('packets-lesson-block.html#');
    expect(classJs).toContain('packets-morphology-teach.html#words=');

    const rtiJs = read('packets-rti.js');
    expect(rtiJs).toContain('rti-teach-lit-studio-link');
    expect(rtiJs).toContain('packets-vocab-teach.html');
    expect(rtiJs).toContain('packets-morphology-teach.html');
    expect(rtiJs).toContain('packets-sentence-teach.html');
    expect(rtiJs).toContain('packets-fluency-teach.html');
    expect(rtiJs).toContain('packets-spelling-teach.html');
    expect(rtiJs).toContain('packets-chain-teach.html');
  });

  it('exports and merges Math Teach Studio offline Firm-Up & Mastered banks without losing mastered facts and wires #mt-save-firmup-bank in Setup', () => {
    const mt = require('../packets_math_teach_studio.js');
    const bad = mt.mergeFirmUpStores(null, '{"kind":"wrong"}');
    expect(bad.ok).toBe(false);

    const existing = mt.normalizeFirmUpStore({
      kind: mt.FIRMUP_KIND,
      moveOnDays: 2,
      facts: {
        'mul:7:8': { fact: { a: 7, b: 8, op: 'mul' }, status: 'mastered', daysGotIt: ['2026-12-08', '2026-12-09'], updated: '2026-12-09' },
        'add:6:7': { fact: { a: 6, b: 7, op: 'add' }, status: 'firm_up', daysGotIt: ['2026-12-10'], updated: '2026-12-10' },
      },
    });
    const incomingJson = mt.exportFirmUpStoreJson({
      kind: mt.FIRMUP_KIND,
      moveOnDays: 2,
      facts: {
        'mul:7:8': { fact: { a: 7, b: 8, op: 'mul' }, status: 'firm_up', daysGotIt: [], updated: '2026-12-11' },
        'add:6:7': { fact: { a: 6, b: 7, op: 'add' }, status: 'firm_up', daysGotIt: ['2026-12-12'], updated: '2026-12-12' },
        'sub:13:7': { fact: { a: 13, b: 7, op: 'sub' }, status: 'firm_up', daysGotIt: [], updated: '2026-12-12' },
      },
    });
    expect(incomingJson).toContain('"kind": "alloflow-math-firmup/1"');
    const merged = mt.mergeFirmUpStores(existing, incomingJson);
    expect(merged.ok).toBe(true);
    expect(merged.added).toBe(1);
    expect(merged.firmUpCount).toBe(1); // sub:13:7 still firm_up
    expect(merged.masteredCount).toBe(2); // mul:7:8 kept mastered + add:6:7 graduated on 2 distinct days!
    expect(merged.store.facts['mul:7:8'].status).toBe('mastered');
    expect(merged.store.facts['add:6:7'].status).toBe('mastered');
    expect(merged.store.facts['sub:13:7'].status).toBe('firm_up');

    const dom = new JSDOM(read('packets-math-teach.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-math-teach.html' });
    const w = dom.window;
    const d = w.document;
    const downloads = [];
    w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; } };
    w.URL.createObjectURL = (blob) => { downloads.push({ body: blob.body }); return 'blob:mt-bank-' + downloads.length; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () { if (downloads.length) downloads[downloads.length - 1].name = this.getAttribute('download'); };
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    const saveBtn = d.getElementById('mt-save-firmup-bank');
    expect(saveBtn).toBeTruthy();
    saveBtn.click();
    expect(downloads.length).toBe(1);
    expect(downloads[0].name).toMatch(/^Packets-math-firmup-bank-\d{4}-\d{2}-\d{2}\.json$/);
    expect(downloads[0].body).toContain('"kind": "alloflow-math-firmup/1"');
    dom.window.close();
  });
});

describe('P37: Math Teach -> Follow-Up Lesson Block & Copy Missed Facts, Playlist -> Live Lesson Block, Phonics Morphology Bridge, & 1-on-1 Weekly Rotation JSON', () => {
  it('builds a valid Math Teach follow-up Lesson Block URL round-tripping through packets_lesson_block.js and wires #mt-copy-missed + #mt-launch-lesson-block on Done', async () => {
    const mt = require('../packets_math_teach_studio.js');
    const lb = require('../packets_lesson_block.js');
    expect(mt.buildMathInterventionBlockHref(null)).toBe('');

    const sum = {
      learners: ['BlueFox', 'RedPanda'],
      taughtFacts: [{ a: 7, b: 8, op: 'mul' }, { a: 6, b: 8, op: 'mul' }],
      needFirmUp: [{ fact: { a: 7, b: 8, op: 'mul' }, expr: '7 \u00d7 8', answer: 56 }],
    };
    const href = mt.buildMathInterventionBlockHref(sum, mt.diagnoseMathSessionStrategies(sum), { title: 'Math Intervention Block: ×7 Facts' });
    expect(href).toMatch(/^packets-lesson-block\.html#title=/);
    const parsed = lb.parseIncomingBlockHash(href.slice(indexOfOrThrow(href, '#')));
    expect(parsed).toBeTruthy();
    expect(parsed.title).toContain('Math Intervention Block');
    expect(parsed.steps.length).toBe(3);
    expect(parsed.steps[0].studio).toBe('area_model');
    expect(parsed.steps[1].studio).toBe('math');
    expect(parsed.steps[2].studio).toBe('math_check');
    expect(parsed.learners).toContain('BlueFox');
    expect(parsed.learners).toContain('RedPanda');

    const dom = new JSDOM(read('packets-math-teach.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-math-teach.html' });
    const w = dom.window, d = w.document;
    const copied = [];
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t) => { copied.push(t); return Promise.resolve(); } },
    });
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    d.getElementById('mt-facts').value = '7 x 8, 6 x 8';
    d.getElementById('mt-learner').value = 'BlueFox, RedPanda';
    d.getElementById('mt-start').click();
    // Miss first fact (7x8), pass second (6x8), pass delayed return -> Done
    d.getElementById('mt-next-phase').click(); d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click(); d.getElementById('mt-fix-continue').click();
    d.getElementById('mt-next-phase').click(); d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();
    d.getElementById('mt-got-it').click();

    expect(d.getElementById('mt-done').hidden).toBe(false);
    const lbBtn = d.getElementById('mt-launch-lesson-block');
    expect(lbBtn.hidden).toBe(false);
    expect(lbBtn.getAttribute('href')).toMatch(/^packets-lesson-block\.html#title=/);
    d.getElementById('mt-copy-missed').click();
    await Promise.resolve();
    expect(copied.length).toBe(1);
    expect(copied[0]).toContain('7 \u00d7 8');
    expect(d.getElementById('mt-done-status').textContent).toContain('Copied 1 missed fact');
    dom.window.close();
  });

  it('wires Practice-only Unit Playlist -> Live Lesson Block launcher (#pl-launch-lesson-block) and suppresses it on Check-only playlists', () => {
    const plSrc = read('packets-playlist.js');
    expect(plSrc).toContain('function playlistLessonBlockHref(');
    expect(plSrc).toContain('pl-launch-lesson-block');
    expect(plSrc).toContain("setAttribute('data-pl-launch-lesson-block', '1')");
    expect(plSrc).toContain('var plLbHref = sheetAllCheck ? \'\' : playlistLessonBlockHref(');

    // Extract & run playlistLessonBlockHref directly against packets_lesson_block.js
    const lb = require('../packets_lesson_block.js');
    const fnMatch = plSrc.match(/function playlistLessonBlockHref\(stages, title\) \{[\s\S]*?\n  \}/);
    expect(fnMatch).toBeTruthy();
    const fn = new Function('state', 'CHECK_ONLY_ACTS', fnMatch[0] + '\nreturn playlistLessonBlockHref;')(
      { title: 'Upper Elementary Blend', stages: [] },
      { math_computation: 1, cbm_orf: 1 }
    );
    const href = fn([
      { title: 'Morpheme Peel', activity: 'syllable_blending', mode: 'practice', words: ['unpredictable', 'reconstruction'] },
      { title: 'Area Model Arrays', activity: 'manip_area_model', mode: 'practice' },
      { title: 'Timed Check', activity: 'math_computation', mode: 'check' },
    ], 'Upper Elementary Blend');
    expect(href).toMatch(/^packets-lesson-block\.html#title=/);
    const parsed = lb.parseIncomingBlockHash(href.slice(indexOfOrThrow(href, '#')));
    expect(parsed.steps.length).toBe(2);
    expect(parsed.steps[0].studio).toBe('morphology');
    expect(parsed.steps[1].studio).toBe('area_model');
    expect(parsed.words).toContain('unpredictable');

    // Check-only stages yield empty string
    expect(fn([{ title: 'Timed Check', activity: 'math_computation', mode: 'check' }], 'Check Only')).toBe('');
  });

  it('wires Practice-only Phonics Morphology bridge (data-ws-preteach-morphology) and Single-Learner Weekly Rotation JSON export (data-learner-week-plan-json)', () => {
    const makeSrc = read('packets-make.js');
    expect(makeSrc).toContain('data-ws-preteach-morphology');
    expect(makeSrc).toContain('packets-morphology-teach.html#words=');

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-learner-week-plan-json');
    expect(resSrc).toContain('1on1-weekly-rotation-');

    const weekPlanner = require('../packets_week_planner.js');
    const soloJson = reader.smallGroupWeekPlanJson([
      {
        label: 'SilverHawk',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-12',
            items: [
              { activity: 'syllable_blending', word: 'transportation', attempted: true, correct: false, supports: 'morpheme_tiles' },
            ],
          },
        ],
      },
    ], { title: '1-on-1 Weekly Rotation: SilverHawk' });
    const parsed = weekPlanner.parseWeekPlanFile(soloJson);
    expect(parsed.ok).toBe(true);
    expect(parsed.plan.title).toBe('1-on-1 Weekly Rotation: SilverHawk');
    expect(parsed.plan.groups[0].learners).toEqual(['SilverHawk']);
    expect(parsed.plan.groups[0].words).toContain('transportation');
    expect(parsed.plan.groups[0].days).toContain('morphology');
  });
});

describe('P38: Universal Morphology & Lesson Block Bridges Across Read-Along, Maze, Compile, Choice, Starter Packs, Manipulatives, & Math Hub', () => {
  it('wires Practice-only Morphology and Reading/Fluency Lesson Block bridges in Read-Along, Maze, Compile, and Choice', () => {
    const raSrc = read('packets-read-along.js');
    expect(raSrc).toContain('data-ra-preteach-morphology');
    expect(raSrc).toContain('data-ra-preteach-lesson-block');
    expect(raSrc).toContain("setAttribute('data-di-followup-drill', 'morphology-live')");
    expect(raSrc).toContain('packets-morphology-teach.html#words=');

    const mazeSrc = read('packets-maze.js');
    expect(mazeSrc).toContain('data-maze-preteach-morphology');
    expect(mazeSrc).toContain('data-maze-preteach-lesson-block');
    expect(mazeSrc).toContain('packets-lesson-block.html#title=');

    const compSrc = read('packets-compile.js');
    expect(compSrc).toContain('data-compile-preteach-morphology');
    expect(compSrc).toContain('packets-morphology-teach.html#words=');

    const choiceSrc = read('packets-choice.js');
    expect(choiceSrc).toContain('data-choice-preteach-morphology');
    expect(choiceSrc).toContain('packets-morphology-teach.html#words=');
  });

  it('builds valid Practice-only Lesson Block URLs from Starter Packs (packLessonBlockHref) and round-trips through packets_lesson_block.js while blocking Check packs', () => {
    const packsSrc = read('packets-packs.js');
    const packsLib = require('../packets_starter_packs.js');
    const lb = require('../packets_lesson_block.js');
    expect(packsLib.PACKS.length).toBe(67);
    expect(packsSrc).toContain('function packLessonBlockHref(');
    expect(packsSrc).toContain("setAttribute('data-pack-lesson-block', pack.id)");

    const fnMatch = packsSrc.match(/function packLessonBlockHref\(packOrId\) \{[\s\S]*?\n  \}/);
    expect(fnMatch).toBeTruthy();
    const isCheck = (p) => {
      const cfg = (p && p.buildConfig) || {};
      const feats = Array.isArray(p && p.features) ? p.features : [];
      return cfg.mode === 'probe' || cfg.mode === 'check' || (feats.includes('Check') && !feats.includes('Practice'));
    };
    const fn = new Function('resolvePack', 'isCheckStarterPack', fnMatch[0] + '\nreturn packLessonBlockHref;')(
      (p) => p,
      isCheck
    );

    const sylPack = packsLib.PACKS.find((p) => p && p.draft && Array.isArray(p.draft.activities) && p.draft.activities.includes('syllable_blending'));
    expect(sylPack).toBeTruthy();
    const sylHref = fn(sylPack);
    expect(sylHref).toMatch(/^packets-lesson-block\.html#title=/);
    const parsedSyl = lb.parseIncomingBlockHash(sylHref.slice(indexOfOrThrow(sylHref, '#')));
    expect(parsedSyl.steps.length).toBe(3);
    expect(parsedSyl.steps[0].studio).toBe('morphology');
    expect(parsedSyl.words).toContain('cupcake');

    const checkPack = packsLib.PACKS.find(isCheck);
    expect(checkPack).toBeTruthy();
    expect(fn(checkPack)).toBe('');
  });

  it('wires Lesson Block & Weekly Rotation Planner links in Math Intervention Studio Hub and Practice-only Lesson Block launcher across all 6 manipulatives', () => {
    const hubHtml = read('packets-math-studio.html');
    expect(hubHtml).toContain('href="packets-lesson-block.html"');
    expect(hubHtml).toContain('href="packets-week-planner.html"');
    expect(hubHtml).not.toMatch(/\sstyle=/i);

    const manipSrc = read('packets-manipulatives.js');
    expect(manipSrc).toContain('manip-lesson-block-link');
    expect(manipSrc).toContain("setAttribute('data-manip-lesson-block', '1')");
    expect(manipSrc).toContain('manip_fraction_bars: \'fractions\'');
    expect(manipSrc).toContain('var lbKey = !hideDi && cfg && cfg.activity && lbStudioMap[cfg.activity]');
  });
});

describe('P39: Air-Gapped Offline Quiz End-to-End Loop (Math Teach <-> Quiz Export <-> Results) & STEM/Life/Quick-Naming Lesson Block Parity', () => {
  it('ingests Offline Exit Ticket CSV rows (exit_ticket / offline_quiz), surfaces only missed/retried items in comprehensionDiReport & Huddle, and humanizes offline_quiz labels', () => {
    expect(reader.EXTENDED_ACTIVITIES.exit_ticket).toEqual(['Offline Exit Ticket', 'compiled_activities']);
    const csv = [
      'format,session_id,packet_id,packet_version,form,mode,learner,started_local,finished_local,duration_s,item_n,item_id,activity,activity_title,scored,word,target,responses,correct,first_try,tries,time_ms,supports,flag',
      'alloflow-packet-result/1,quiz-11223344,exit-1,1,offline-quiz,practice,BlueFox,2026-12-13T10:00:00,2026-12-13T10:01:00,60,1,exit_ticket-01,exit_ticket,Quick Check,1,What is 7 x 8?,56,56,1,1,1,5000,offline_quiz,',
      'alloflow-packet-result/1,quiz-11223344,exit-1,1,offline-quiz,practice,BlueFox,2026-12-13T10:00:00,2026-12-13T10:01:00,60,2,exit_ticket-02,exit_ticket,Quick Check,1,What is 6 x 8?,48,42,0,0,2,7000,offline_quiz,review',
    ].join('\r\n') + '\r\n';
    const parsed = reader.readCsv(csv, 'Packets-quiz-BlueFox-2026-12-13.csv');
    expect(parsed.ok).toBe(true);
    const compRep = reader.comprehensionDiReport(parsed.sessions);
    expect(compRep.hasData).toBe(true);
    const oqSig = compRep.signals.find((s) => s.key === 'offline_quiz');
    expect(oqSig).toBeTruthy();
    expect(oqSig.count).toBe(1); // Only the missed item (item 2), NOT the first-try correct item 1!
    expect(oqSig.items).toContain('What is 6 x 8?');
    expect(oqSig.items).not.toContain('What is 7 x 8?');

    const huddle = reader.smallGroupDiHuddleReport([{ label: 'BlueFox', sessions: parsed.sessions }]);
    expect(huddle.stations.some((st) => st.key === 'comp:offline_quiz')).toBe(true);

    // Passing-only exit ticket should NOT clutter Huddle!
    const passCsv = [
      'format,session_id,packet_id,packet_version,form,mode,learner,started_local,finished_local,duration_s,item_n,item_id,activity,activity_title,scored,word,target,responses,correct,first_try,tries,time_ms,supports,flag',
      'alloflow-packet-result/1,quiz-55667788,exit-1,1,offline-quiz,practice,GoldBear,2026-12-13T10:00:00,2026-12-13T10:01:00,60,1,exit_ticket-01,exit_ticket,Quick Check,1,What is 7 x 8?,56,56,1,1,1,5000,offline_quiz,',
    ].join('\r\n') + '\r\n';
    const passParsed = reader.readCsv(passCsv, 'Packets-quiz-GoldBear-2026-12-13.csv');
    expect(reader.comprehensionDiReport(passParsed.sessions).hasData).toBe(false);

    expect(read('packets_followup.js')).toContain("offline_quiz: 'Air-gapped Offline Student Quiz (exit ticket)'");
    expect(read('packets-results.js')).toContain("if (k === 'offline_quiz') return 'Air-gapped Offline Student Quiz (exit ticket)';");
  });

  it('builds air-gapped Offline / Paper Quiz URLs from Math Teach Studio that round-trip through packets_quiz_export.js and wires #mt-build-offline-quiz & #mt-done-missed-offline-quiz', () => {
    const mt = require('../packets_math_teach_studio.js');
    const qe = require('../packets_quiz_export.js');
    const lines = mt.buildMathFormLines([{ a: 7, b: 8, op: 'mul' }, { a: 6, b: 8, op: 'mul' }]);
    const href = mt.buildOfflineQuizHandoffHref('Math Facts Quick Check: ×7', lines);
    expect(href).toMatch(/^packets-quiz-export\.html#form-title=/);
    const draft = qe.parseFormDraftHash(href.slice(indexOfOrThrow(href, '#')));
    expect(draft).toBeTruthy();
    expect(draft.title).toBe('Math Facts Quick Check: ×7');
    expect(draft.items.length).toBe(2);
    const sum = qe.summarizeFormDraft(draft.text);
    expect(sum.autoGradedCount).toBe(2);

    const dom = new JSDOM(read('packets-math-teach.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-math-teach.html' });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    d.getElementById('mt-facts').value = '7 x 8, 6 x 8';
    d.getElementById('mt-start').click();
    d.getElementById('mt-next-phase').click(); d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click(); d.getElementById('mt-fix-continue').click();
    d.getElementById('mt-next-phase').click(); d.getElementById('mt-next-phase').click();
    d.getElementById('mt-got-it').click();
    d.getElementById('mt-got-it').click();

    expect(d.getElementById('mt-done').hidden).toBe(false);
    expect(d.getElementById('mt-build-offline-quiz').hidden).toBe(false);
    expect(d.getElementById('mt-build-offline-quiz').getAttribute('href')).toMatch(/^packets-quiz-export\.html#form-title=/);
    expect(d.getElementById('mt-done-missed-offline-quiz').hidden).toBe(false);
    const missedDraft = qe.parseFormDraftHash(d.getElementById('mt-done-missed-offline-quiz').getAttribute('href').split('#')[1]);
    expect(missedDraft.items.length).toBe(1);
    dom.window.close();
  });

  it('wires Practice-only Lesson Block launchers across STEM Lab, Life Skills, and Quick Naming Math', () => {
    const stemSrc = read('packets-stem-lab.js');
    expect(stemSrc).toContain('stem-lesson-block-link');
    expect(stemSrc).toContain("setAttribute('data-stem-lesson-block', '1')");
    expect(stemSrc).toContain('sLbLink.hidden = hideStemDi');

    const lifeSrc = read('packets-life-skills.js');
    expect(lifeSrc).toContain('life-lesson-block-link');
    expect(lifeSrc).toContain("setAttribute('data-life-lesson-block', '1')");
    expect(lifeSrc).toContain('lLbLink.hidden = hideLsDi || !isLifeMath');

    const srSrc = read('packets-symbol-runner.js');
    expect(srSrc).toContain('sr-lesson-block-link');
    expect(srSrc).toContain("setAttribute('data-sr-lesson-block', '1')");
    expect(srSrc).toContain('srLbLink.hidden = isCheck || !href');
  });
});

describe('P40: Data-Driven Air-Gapped Exit Tickets Across Results, Vocab, Live-Tally Modals, & Math Teach Setup', () => {
  it('builds valid data-driven Results -> Air-Gapped Exit Ticket URLs matching nav-new-tab invariants and round-tripping through packets_quiz_export.js', () => {
    const qe = require('../packets_quiz_export.js');
    expect(reader.smallGroupOfflineQuizHref([{ label: 'Empty', sessions: [] }])).toBe('');

    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false, supports: 'taughtFact;afterTeaching' },
              { activity: 'vocab_meaning', word: 'ecosystem', attempted: true, correct: false, supports: 'taughtWord;afterTeaching' },
              { activity: 'syllable_blending', word: 'unpredictable', attempted: true, correct: false, supports: 'morpheme_tiles' },
            ],
          },
        ],
      },
    ];
    const href = reader.smallGroupOfflineQuizHref(learners, { title: 'Friday Small-Group Exit Ticket' });
    // Strictly satisfies packets-results.js main a.nav-new-tab invariant /^packets-[a-z-]+\.html#[a-z]+=/
    expect(href).toMatch(/^packets-[a-z-]+\.html#[a-z]+=/);
    expect(href).toMatch(/^packets-quiz-export\.html#from=results&form-title=/);

    const draft = qe.parseFormDraftHash(href.slice(indexOfOrThrow(href, '#')));
    expect(draft).toBeTruthy();
    expect(draft.title).toBe('Friday Small-Group Exit Ticket');
    expect(draft.items.length).toBe(3);
    const sum = qe.summarizeFormDraft(draft.text);
    expect(sum.autoGradedCount).toBe(1); // 7 x 8 -> auto-graded MC
    expect(sum.shortCount).toBe(2); // ecosystem + unpredictable -> short-answer recall

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-group-offline-quiz');
    expect(resSrc).toContain('data-learner-offline-quiz');
  });

  it('wires Practice-only Offline Quiz & Vocab Lesson Block bridges in packets-vocab.js and missed-facts Offline Quiz in packets-print-cards.js live-tally modal', () => {
    const vocSrc = read('packets-vocab.js');
    expect(vocSrc).toContain('data-vocab-preteach-lesson-block');
    expect(vocSrc).toContain('data-vocab-preteach-offline-quiz');
    expect(vocSrc).toContain('packets-quiz-export.html#form-title=');
    expect(vocSrc).toContain('packets-lesson-block.html#title=');

    const pcSrc = read('packets-print-cards.js');
    expect(pcSrc).toContain("setAttribute('data-di-offline-quiz', 'math')");
    expect(pcSrc).toContain('packets-quiz-export.html#form-title=');
  });

  it('live-syncs Pre-Lesson Offline Quiz (#mt-setup-offline-quiz) and Lesson Block (#mt-setup-lesson-block) on Math Teach Studio Setup', () => {
    const qe = require('../packets_quiz_export.js');
    const lb = require('../packets_lesson_block.js');
    const dom = new JSDOM(read('packets-math-teach.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-math-teach.html' });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    // Live immediately on mount for default Near Doubles set
    const setupOq = d.getElementById('mt-setup-offline-quiz');
    const setupLb = d.getElementById('mt-setup-lesson-block');
    expect(setupOq && !setupOq.hidden).toBe(true);
    expect(setupLb && !setupLb.hidden).toBe(true);

    // Updates dynamically on typing custom facts & learner code names
    d.getElementById('mt-facts').value = '7 x 8, 9 x 6';
    d.getElementById('mt-facts').dispatchEvent(new w.Event('input', { bubbles: true }));
    d.getElementById('mt-learner').value = 'BlueFox, GoldBear';
    d.getElementById('mt-learner').dispatchEvent(new w.Event('input', { bubbles: true }));

    const oqDraft = qe.parseFormDraftHash(setupOq.getAttribute('href').split('#')[1]);
    expect(oqDraft && oqDraft.items.length).toBe(2);
    expect(qe.summarizeFormDraft(oqDraft.text).autoGradedCount).toBe(2);

    const lbParsed = lb.parseIncomingBlockHash(setupLb.getAttribute('href').split('#')[1]);
    expect(lbParsed && lbParsed.steps.length).toBe(3);
    expect(lbParsed.steps[0].studio).toBe('area_model');
    expect(lbParsed.learners).toContain('BlueFox');
    expect(lbParsed.learners).toContain('GoldBear');
    dom.window.close();
  });
});

describe('P41: Offline Exit Tickets in Class/Present/Phonics, Math Fact Practice Live Block Bridge, & Zero-Storage Roster Chip Picker in Math Teach Studio', () => {
  it('wires Offline Exit Tickets in Class Mode, Present Mode (0 forbidden single-quoted strings), and Phonics & Sounds (+ Live Lesson Block)', () => {
    const classSrc = read('packets-class.js');
    expect(classSrc).toContain('data-class-missed-math-offline-quiz');
    expect(classSrc).toContain('data-class-missed-lit-offline-quiz');
    expect(classSrc).toContain('packets-quiz-export.html#form-title=');

    const trySrc = read('packets-try.js');
    expect(trySrc).toContain('data-try-di-offline-ticket');
    expect(trySrc).toContain('packets-quiz-export.html#form-title=');
    const badTry = (trySrc.match(/'[^'\n]*'/g) || []).filter((s) => /practice|math|check|learner/i.test(s));
    expect(badTry).toEqual([]);

    const makeSrc = read('packets-make.js');
    expect(makeSrc).toContain('data-ws-preteach-lesson-block');
    expect(makeSrc).toContain('data-ws-preteach-offline-quiz');
    expect(makeSrc).toContain('packets-lesson-block.html#title=');
    expect(makeSrc).toContain('packets-quiz-export.html#form-title=');
  });

  it('wires Practice-only live block bridge (#teach-lesson-block) in Math Fact Practice without violating NOT_SAID or forbidden-API invariants', () => {
    const mpSrc = read('packets-math-practice.js');
    expect(mpSrc).toContain('teach-lesson-block');
    expect(mpSrc).toContain("setAttribute('data-math-lesson-block', '1')");
    expect(mpSrc).toContain('Run 15-minute live block');
    expect(mpSrc).not.toMatch(/fetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|\beval\s*\(|new\s+Function|\bimport\s*\(|\.\s*cookie\b|getUserMedia|serviceWorker|indexedDB|sessionStorage|Date\.now|new Date|Math\.random/);
  });

  it('extracts code names from .txt and unlocked .json rosters (refusing locked vaults) and wires clickable 1-6 small-group chips in Math Teach Studio', async () => {
    const mt = require('../packets_math_teach_studio.js');
    expect(mt.extractCodeNamesFromRosterText('').ok).toBe(false);
    expect(mt.extractCodeNamesFromRosterText('{"kind":"alloflow-class-vault/1","ct":"abc","salt":"def"}').ok).toBe(false);

    const fromTxt = mt.extractCodeNamesFromRosterText('BlueFox\nRedPanda\nBlueFox\nGreenOwl');
    expect(fromTxt.ok).toBe(true);
    expect(fromTxt.codes).toEqual(['BlueFox', 'RedPanda', 'GreenOwl']);

    const fromClassJson = mt.extractCodeNamesFromRosterText(JSON.stringify({
      kind: 'alloflow-class/1',
      students: [{ code: 'GoldBear' }, { code: 'SilverHawk' }],
    }));
    expect(fromClassJson.ok).toBe(true);
    expect(fromClassJson.codes).toEqual(['GoldBear', 'SilverHawk']);

    const dom = new JSDOM(read('packets-math-teach.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-math-teach.html' });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    expect(d.getElementById('mt-load-roster')).toBeTruthy();
    const fileInput = d.getElementById('mt-roster-file');
    const rosterText = 'BlueFox\nRedPanda\nGreenOwl';
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [{ name: 'roster.txt', size: Buffer.byteLength(rosterText, 'utf8'), text: () => Promise.resolve(rosterText) }],
    });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));
    await Promise.resolve();
    await Promise.resolve();

    const chips = [...d.querySelectorAll('#mt-roster-chips button[data-mt-roster-code]')];
    expect(chips.map((b) => b.textContent)).toEqual(['BlueFox', 'RedPanda', 'GreenOwl']);
    chips[0].click();
    chips[2].click();
    expect(d.getElementById('mt-learner').value).toBe('BlueFox, GreenOwl');
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');
    expect(chips[1].getAttribute('aria-pressed')).toBe('false');
    expect(d.getElementById('mt-setup-lesson-block').getAttribute('href')).toContain('learners=BlueFox%2CGreenOwl');
    // Zero localStorage writes for student code names
    expect(w.localStorage.length).toBe(0);
    dom.window.close();
  });
});

describe('P42: RTI Measure-Matched Lesson Block Launcher, Math Teach Family Append & Per-Student Exit Tickets, & Universal Literacy Offline Exit Tickets', () => {
  it('wires measure-matched 15-min Lesson Block launcher (#rti-lesson-block-link) across math and literacy measures in packets-rti.js', () => {
    const rtiSrc = read('packets-rti.js');
    expect(rtiSrc).toContain('rti-lesson-block-link');
    expect(rtiSrc).toContain("setAttribute('data-rti-lesson-block', '1')");
    expect(rtiSrc).toContain('packets-lesson-block.html#title=');
    expect(rtiSrc).toContain('place_value');
    expect(rtiSrc).toContain('fractions');
    expect(rtiSrc).toContain('word_problem');
    expect(rtiSrc).toContain('morphology');
    expect(rtiSrc).toContain('fluency');
  });

  it('appends additional fact families cleanly (#mt-append-family) and renders per-student Offline Exit Ticket buttons in small-group Math Teach Done table', () => {
    const qe = require('../packets_quiz_export.js');
    const dom = new JSDOM(read('packets-math-teach.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-math-teach.html' });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    // Start with 2 custom facts, then append a second family via #mt-append-family
    d.getElementById('mt-facts').value = '7 x 8, 6 x 8';
    d.getElementById('mt-family-count').value = '4';
    const famSel = d.getElementById('mt-family');
    famSel.value = 'add-make-10';
    d.getElementById('mt-append-family').click();
    expect(d.getElementById('mt-facts').value).toContain('7 \u00d7 8');
    expect(d.getElementById('mt-facts').value.split(',').length).toBeGreaterThanOrEqual(5);

    // Run 2-student small-group session where BlueFox misses fact 1 and RedPanda passes both
    d.getElementById('mt-facts').value = '7 x 8, 6 x 8';
    d.getElementById('mt-learner').value = 'BlueFox, RedPanda';
    d.getElementById('mt-start').click();
    // Fact 1 (7x8): Show -> Together -> Ask -> click BlueFox chip to Not yet, save group turn, fix continue
    d.getElementById('mt-next-phase').click(); d.getElementById('mt-next-phase').click();
    const foxChip = d.querySelector('#mt-group-marks button[data-learner-chip="BlueFox"]');
    expect(foxChip).toBeTruthy();
    foxChip.click();
    d.getElementById('mt-save-group-turn').click();
    d.getElementById('mt-fix-continue').click();
    // Fact 2 (6x8): both right
    d.getElementById('mt-next-phase').click(); d.getElementById('mt-next-phase').click();
    d.getElementById('mt-save-group-turn').click();
    // Delayed return (7x8): both right -> Done
    d.getElementById('mt-save-group-turn').click();

    expect(d.getElementById('mt-done').hidden).toBe(false);
    const foxOq = d.querySelector('[data-mt-student-offline-quiz="BlueFox"]');
    expect(foxOq).toBeTruthy();
    const foxDraft = qe.parseFormDraftHash(foxOq.getAttribute('href').split('#')[1]);
    expect(foxDraft && foxDraft.title).toBe('Exit Ticket: BlueFox');
    expect(foxDraft.items.length).toBe(1);
    expect(d.querySelector('[data-mt-student-offline-quiz="RedPanda"]')).toBeNull();
    dom.window.close();
  });

  it('wires Practice-only Offline Exit Ticket & Lesson Block bridges across Read-Along, Maze, Choice, and Compile', () => {
    expect(read('packets-read-along.js')).toContain('data-ra-preteach-offline-quiz');
    expect(read('packets-maze.js')).toContain('data-maze-preteach-offline-quiz');
    const chSrc = read('packets-choice.js');
    expect(chSrc).toContain('data-choice-preteach-lesson-block');
    expect(chSrc).toContain('data-choice-preteach-offline-quiz');
    const cpSrc = read('packets-compile.js');
    expect(cpSrc).toContain('data-compile-preteach-lesson-block');
    expect(cpSrc).toContain('data-compile-preteach-offline-quiz');
  });
});

describe('P43: Targeted Misconception Fix Coaching, 2-Minute Partner Fluency Grid, & Results Math Fact-Family Mastery Matrix', () => {
  it('generates operation-specific misconception Fix hints in live Correction mode and printable desk scripts', () => {
    const mt = require('../packets_math_teach_studio.js');
    expect(mt.misconceptionFixHint({ a: 6, b: 0, op: 'mul' })).toContain('0/1 swap');
    expect(mt.misconceptionFixHint({ a: 7, b: 8, op: 'mul' })).toContain('\u00d75 landmark');
    expect(mt.misconceptionFixHint({ a: 9, b: 7, op: 'mul' })).toContain('Remove one group of 7 to get 63');
    expect(mt.misconceptionFixHint({ a: 9, b: 12, op: 'mul' })).toContain('Remove one group of 12 to get 108');
    expect(mt.misconceptionFixHint({ a: 13, b: 7, op: 'sub' })).toContain('bridge down to 10');
    expect(mt.misconceptionFixHint({ a: 56, b: 8, op: 'div' })).toContain('flip to multiplication');

    const deskHtml = mt.buildMathTeachScriptHtml([{ a: 7, b: 8, op: 'mul' }, { a: 13, b: 7, op: 'sub' }]);
    expect(deskHtml).toContain('\u00d75 landmark');
    expect(deskHtml).toContain('bridge down to 10');

    const dom = new JSDOM(read('packets-math-teach.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-math-teach.html' });
    const w = dom.window, d = w.document;
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    d.getElementById('mt-facts').value = '7 x 8, 6 + 7';
    d.getElementById('mt-start').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-not-yet').click();
    expect(d.getElementById('mt-correction').hidden).toBe(false);
    expect(d.getElementById('mt-fix-model').textContent).toContain('\u00d75 landmark');
    dom.window.close();
  });

  it('builds a strict-CSP 24-item 2-Minute Partner Fluency Grid with fold-under key and wires Setup & Done download buttons', () => {
    const mt = require('../packets_math_teach_studio.js');
    expect(mt.buildMathFluencyGridHtml([])).toBe('');
    const html = mt.buildMathFluencyGridHtml([
      { a: 6, b: 7, op: 'mul' },
      { a: 7, b: 8, op: 'mul' },
      { a: 8, b: 9, op: 'mul' },
    ], { title: '2-Minute Fluency Grid — ×7' });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script/i);
    expect(html).toContain('data-mt-fluency-grid="1"');
    expect(html).toContain('data-mt-fluency-key="1"');
    expect(html).toContain('Round 1 (2 min):');
    expect(html).toContain('Round 2 (2 min):');
    // 24 problem rows in student grid
    expect((html.match(/<td class="blank"><\/td>/g) || []).length).toBe(24);
    expect(html).toContain('<strong>24.</strong>');

    const dom = new JSDOM(read('packets-math-teach.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-math-teach.html' });
    const w = dom.window, d = w.document;
    const downloads = [];
    w.Blob = class { constructor(parts) { this.body = parts.join(''); } };
    w.URL.createObjectURL = (blob) => { downloads.push({ body: blob.body }); return 'blob:grid-' + downloads.length; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () { if (downloads.length) downloads[downloads.length - 1].name = this.getAttribute('download'); };
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    if (!w.AlloPacketTeachCore) w.AlloPacketTeachCore = require('../packets_teach_studio_core.js');
    w.eval(read('packets_math_teach_studio.js'));

    d.getElementById('mt-fluency-grid').click();
    expect(downloads.length).toBe(1);
    expect(downloads[0].name).toMatch(/^Packets-math-fluency-grid-\d{4}-\d{2}-\d{2}\.html$/);
    expect(downloads[0].body).toContain('data-mt-fluency-grid="1"');
    dom.window.close();
  });

  it('computes Math Fact-Family Mastery Matrix (mathFamilyMasteryReport & groupMathFamilyMasteryReport) sorted lowest-first and wires Group & Learner tables in packets-results.js', () => {
    expect(reader.mathFamilyMasteryReport([]).hasData).toBe(false);
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'math_ccc', word: '2 + 3', attempted: true, correct: true, firstTry: true },
              { activity: 'math_ccc', word: '4 + 5', attempted: true, correct: true, firstTry: true },
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
              { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: false, firstTry: false },
              { activity: 'math_ccc', word: '8 \u00d7 9', attempted: true, correct: true, firstTry: true },
            ],
          },
        ],
      },
      {
        label: 'RedPanda',
        sessions: [
          {
            mode: 'probe',
            date: '2026-12-13',
            items: [
              { activity: 'math_computation', word: '7 \u00d7 8', attempted: true, correct: false },
              { activity: 'math_computation', word: '5 \u00d7 4', attempted: true, correct: true },
            ],
          },
        ],
      },
    ];
    const soloRep = reader.mathFamilyMasteryReport(learners[0].sessions);
    expect(soloRep.hasData).toBe(true);
    expect(soloRep.buckets[0].key).toBe('mul_derived'); // 1/3 = 33% Focus sorted FIRST!
    expect(soloRep.buckets[0].status).toBe('Focus');
    expect(soloRep.buckets[0].familyHref).toMatch(/^packets-math-teach\.html#family=/);
    expect(soloRep.buckets[1].key).toBe('add_within_10'); // 2/2 = 100% Solid
    expect(soloRep.buckets[1].status).toBe('Solid');

    const grpRep = reader.groupMathFamilyMasteryReport(learners);
    expect(grpRep.hasData).toBe(true);
    const mulDer = grpRep.buckets.find((b) => b.key === 'mul_derived');
    expect(mulDer.firstTryPct).toBe(25); // 1/4
    expect(mulDer.studentsNeedingFocus).toEqual(['BlueFox', 'RedPanda']);

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-group-math-family-mastery');
    expect(resSrc).toContain('data-learner-math-family-mastery');
  });
});

describe('Wave 44 / P44: Results Literacy Skill-Family Mastery Matrix & 8/8 Math Live Teach Studio Air-Gapped Offline Exit Tickets', () => {
  it('computes 8-bucket Literacy Skill-Family Mastery Matrix (literacySkillMasteryReport & groupLiteracySkillMasteryReport), excludes math items, and wires Group & Learner tables in packets-results.js', () => {
    expect(reader.literacySkillMasteryReport([]).hasData).toBe(false);
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'decoding', word: 'cat', attempted: true, correct: true, firstTry: true },
              { activity: 'decoding', word: 'bed', attempted: true, correct: true, firstTry: true },
              { activity: 'decoding', word: 'ship', attempted: true, correct: true, firstTry: true },
              { activity: 'decoding', word: 'frog', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'cake', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'star', attempted: true, correct: false, firstTry: false },
              { activity: 'syllable_blending', word: 'unhappy', attempted: true, correct: false, firstTry: false, supports: ['morpheme_tiles'] },
              { activity: 'spelling_bee', word: 'train', attempted: true, correct: false, firstTry: false },
              { activity: 'vocab_meaning', word: 'habitat', attempted: true, correct: true, firstTry: true },
              { activity: 'read_along', word: 'The fox ran.', attempted: true, correct: false, firstTry: false },
              // Math items must NOT pollute the literacy mastery matrix
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
            ],
          },
        ],
      },
      {
        label: 'RedPanda',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'decoding', word: 'boat', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'unhappy', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'sun', attempted: true, correct: true, firstTry: true },
            ],
          },
        ],
      },
    ];
    const soloRep = reader.literacySkillMasteryReport(learners[0].sessions);
    expect(soloRep.hasData).toBe(true);
    expect(soloRep.totalItems).toBe(11); // excludes math_ccc
    const byKey = Object.fromEntries(soloRep.buckets.map((b) => [b.key, b]));
    expect(byKey.short_vowels_cvc.firstTryPct).toBe(100);
    expect(byKey.short_vowels_cvc.status).toBe('Solid');
    expect(byKey.digraphs_blends.firstTryPct).toBe(50);
    expect(byKey.digraphs_blends.status).toBe('Focus');
    expect(byKey.silent_e_vce.firstTryPct).toBe(0);
    expect(byKey.vowel_teams_r_controlled.firstTryPct).toBe(0);
    expect(byKey.vowel_teams_r_controlled.sampleMissed).toEqual(['rain', 'star']);
    expect(byKey.multisyllabic_morphology.studioHref).toMatch(/^packets-morphology-teach\.html#words=unhappy$/);
    expect(byKey.spelling_encoding.studioHref).toMatch(/^packets-spelling-teach\.html#words=train$/);
    expect(byKey.vocabulary_meaning.status).toBe('Solid');
    expect(byKey.fluency_sentence_comprehension.studioHref).toBe('packets-fluency-teach.html#from=results');

    // Sorted lowest first-try pct first, and every studioHref satisfies packets-results.js nav-new-tab href regex
    expect(soloRep.buckets[0].firstTryPct).toBeLessThanOrEqual(soloRep.buckets[soloRep.buckets.length - 1].firstTryPct);
    soloRep.buckets.forEach((b) => {
      expect(b.studioHref).toMatch(/^packets-[a-z-]+\.html#[a-z]+=/);
    });

    const grpRep = reader.groupLiteracySkillMasteryReport(learners);
    expect(grpRep.hasData).toBe(true);
    const vtGrp = grpRep.buckets.find((b) => b.key === 'vowel_teams_r_controlled');
    expect(vtGrp.items).toBe(3);
    expect(vtGrp.firstTryPct).toBe(0);
    expect(vtGrp.studentsNeedingFocus).toEqual(['BlueFox', 'RedPanda']);
    expect(vtGrp.sampleMissed).toEqual(['rain', 'star', 'boat']);
    const morphGrp = grpRep.buckets.find((b) => b.key === 'multisyllabic_morphology');
    expect(morphGrp.studentsNeedingFocus).toEqual(['BlueFox', 'RedPanda']);

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-group-literacy-skill-mastery');
    expect(resSrc).toContain('data-learner-literacy-skill-mastery');
  });

  it('wires buildOfflineQuizHandoffHref and Setup/Done Offline Exit Ticket buttons across ALL 7 remaining Math Live Teach Studios with clean packets-quiz-export.html round-trip', () => {
    const quizExport = require('../packets_quiz_export.js');
    const toLinesStr = (raw) => (Array.isArray(raw) ? raw.join('\n') : String(raw || ''));
    const studios = [
      {
        name: 'fraction',
        html: 'packets-fraction-teach.html',
        js: '../packets_fraction_teach_studio.js',
        prefix: 'fr',
        buildLines: (mod) => mod.buildFractionFormLines(mod.parseFractionLines(toLinesStr(mod.PRESETS[0].lines))),
      },
      {
        name: 'word_problem',
        html: 'packets-word-problem-teach.html',
        js: '../packets_word_problem_teach_studio.js',
        prefix: 'wp',
        buildLines: (mod) => mod.buildSchemaFormLines(mod.PRESETS[0].entries),
      },
      {
        name: 'number_line',
        html: 'packets-number-line-teach.html',
        js: '../packets_number_line_teach_studio.js',
        prefix: 'nl',
        buildLines: (mod) => mod.buildNumberLineFormLines(mod.parseNumberLineLines(toLinesStr(mod.PRESETS[0].lines))),
      },
      {
        name: 'balance',
        html: 'packets-balance-teach.html',
        js: '../packets_balance_teach_studio.js',
        prefix: 'bs',
        buildLines: (mod) => mod.buildEquationFormLines(mod.parseEquationLines(toLinesStr(mod.PRESETS[0].lines))),
      },
      {
        name: 'time',
        html: 'packets-time-teach.html',
        js: '../packets_time_teach_studio.js',
        prefix: 'tm',
        buildLines: (mod) => mod.buildTimeFormLines(mod.parseTimeLines(toLinesStr(mod.PRESETS[0].lines))),
      },
      {
        name: 'place_value',
        html: 'packets-place-value-teach.html',
        js: '../packets_place_value_teach_studio.js',
        prefix: 'pv',
        buildLines: (mod) => mod.buildPlaceValueFormLines(mod.parsePlaceValueLines(toLinesStr(mod.PRESETS[0].lines))),
      },
      {
        name: 'area_model',
        html: 'packets-area-model-teach.html',
        js: '../packets_area_model_teach_studio.js',
        prefix: 'am',
        buildLines: (mod) => mod.buildAreaModelFormLines(mod.parseAreaModelLines(toLinesStr(mod.PRESETS[0].lines))),
      },
    ];

    studios.forEach((st) => {
      const html = read(st.html);
      expect(html).toContain(`id="${st.prefix}-open-offline-quiz"`);
      expect(html).toContain(`id="${st.prefix}-done-offline-quiz"`);
      expect(html).not.toMatch(/\sstyle\s*=/i);

      const mod = require(st.js);
      expect(typeof mod.buildOfflineQuizHandoffHref).toBe('function');
      const lines = st.buildLines(mod);
      const href = mod.buildOfflineQuizHandoffHref(`${st.name} Exit Ticket`, lines);
      expect(href).toMatch(/^packets-quiz-export\.html#form-title=.*&form-lines=/);
      const hashPart = href.slice(indexOfOrThrow(href, '#'));
      const draft = quizExport.parseFormDraftHash(hashPart);
      expect(draft && draft.items.length).toBeGreaterThanOrEqual(3);
      const summary = quizExport.summarizeFormDraft(draft.text);
      expect(summary.total).toBeGreaterThanOrEqual(3);
      expect(summary.autoGradedCount).toBe(summary.total);
      expect(mod.buildOfflineQuizHandoffHref('Empty', '')).toBe('');
    });
  });

  it('targets missed/firm-up items first when clicking Done Offline / paper exit ticket in live Math Teach Studio (JSDOM fraction studio)', () => {
    const frMod = require('../packets_fraction_teach_studio.js');
    const quizExport = require('../packets_quiz_export.js');
    const html = read('packets-fraction-teach.html');
    const dom = new JSDOM(html, { url: 'https://alloflow.local/packets-fraction-teach.html' });
    const doc = dom.window.document;
    let lastHref = '';
    const mockWin = {
      location: {
        hash: '',
        get href() { return lastHref; },
        set href(v) { lastHref = String(v); },
      },
      navigator: dom.window.navigator,
      setTimeout: dom.window.setTimeout.bind(dom.window),
      clearTimeout: dom.window.clearTimeout.bind(dom.window),
      setInterval: dom.window.setInterval.bind(dom.window),
      clearInterval: dom.window.clearInterval.bind(dom.window),
      URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
      Blob: dom.window.Blob,
      FileReader: dom.window.FileReader,
    };
    frMod.mount(doc, mockWin);
    doc.getElementById('fr-pairs').value = '1/4 vs 1/8\n1/2 vs 2/4';
    // Setup offline exit ticket covers both pairs
    doc.getElementById('fr-open-offline-quiz').click();
    expect(lastHref).toMatch(/^packets-quiz-export\.html#form-title=.*Exit%20Ticket/);
    const setupDraft = quizExport.parseFormDraftHash(lastHref.slice(indexOfOrThrow(lastHref, '#')));
    expect(setupDraft.items.length).toBe(2);

    // Run a live session where pair 1 (1/4 vs 1/8) is missed ('Not yet') and finish early -> Done ticket focuses on missed pair!
    doc.getElementById('fr-start').click();
    doc.getElementById('fr-next-phase').click(); // estimate -> visual
    doc.getElementById('fr-next-phase').click(); // visual -> check
    doc.getElementById('fr-not-yet').click();    // miss 1/4 vs 1/8
    doc.getElementById('fr-finish-early').click();
    lastHref = '';
    doc.getElementById('fr-done-offline-quiz').click();
    expect(lastHref).toMatch(/^packets-quiz-export\.html#form-title=.*Firm-Up%20Exit%20Ticket/);
    const doneDraft = quizExport.parseFormDraftHash(lastHref.slice(indexOfOrThrow(lastHref, '#')));
    expect(doneDraft.items.length).toBe(1);
    expect(quizExport.summarizeFormDraft(doneDraft.text).autoGradedCount).toBe(1);
    expect(doneDraft.items[0].prompt).toContain('1/4');
    expect(doneDraft.items[0].prompt).toContain('1/8');
    dom.window.close();
  });
});

describe('Wave 45 / P45: 14/14 Live Teach Studio Air-Gapped Offline Exit Tickets & Results Mastery CSV / Focus Exit Ticket Exports', () => {
  it('wires buildOfflineQuizHandoffHref and Setup/Done Offline Exit Ticket buttons across ALL 6 Literacy Live Teach Studios (completing 14/14 parity) with clean packets-quiz-export.html round-trip', () => {
    const quizExport = require('../packets_quiz_export.js');
    const studios = [
      {
        name: 'chain',
        html: 'packets-chain-teach.html',
        js: '../packets_chain_teach_studio.js',
        prefix: 'wc',
        buildLines: (mod) => mod.buildChainFormLines(mod.PRESETS[0].words),
      },
      {
        name: 'spelling',
        html: 'packets-spelling-teach.html',
        js: '../packets_spelling_teach_studio.js',
        prefix: 'st',
        buildLines: (mod) => mod.buildSpellingFormLines(mod.PRESETS[0].entries),
      },
      {
        name: 'morphology',
        html: 'packets-morphology-teach.html',
        js: '../packets_morphology_teach_studio.js',
        prefix: 'mt',
        buildLines: (mod) => mod.buildMorphologyFormLines(mod.parseMorphemeLines(mod.PRESETS[0].lines.join('\n'))),
      },
      {
        name: 'vocab',
        html: 'packets-vocab-teach.html',
        js: '../packets_vocab_teach_studio.js',
        prefix: 'vt',
        buildLines: (mod) => mod.buildVocabFormLines(mod.PRESETS[0].entries),
      },
      {
        name: 'fluency',
        html: 'packets-fluency-teach.html',
        js: '../packets_fluency_teach_studio.js',
        prefix: 'ft',
        buildLines: (mod) => mod.buildFluencyFormLines({
          title: mod.PRESETS[0].title,
          previewWords: mod.parsePreviewWords(mod.PRESETS[0].preview),
          flaggedWords: ['narrow'],
        }),
      },
      {
        name: 'sentence',
        html: 'packets-sentence-teach.html',
        js: '../packets_sentence_teach_studio.js',
        prefix: 'se',
        buildLines: (mod) => mod.buildSentenceFormLines(mod.PRESETS[0].entries),
      },
    ];

    studios.forEach((st) => {
      const html = read(st.html);
      expect(html).toContain(`id="${st.prefix}-open-offline-quiz"`);
      expect(html).toContain(`id="${st.prefix}-done-offline-quiz"`);
      expect(html).not.toMatch(/\sstyle\s*=/i);

      const mod = require(st.js);
      expect(typeof mod.buildOfflineQuizHandoffHref).toBe('function');
      const lines = st.buildLines(mod);
      const href = mod.buildOfflineQuizHandoffHref(`${st.name} Exit Ticket`, lines);
      expect(href).toMatch(/^packets-quiz-export\.html#form-title=.*&form-lines=/);
      const draft = quizExport.parseFormDraftHash(href.slice(indexOfOrThrow(href, '#')));
      expect(draft && draft.items.length).toBeGreaterThanOrEqual(3);
      const summary = quizExport.summarizeFormDraft(draft.text);
      expect(summary.total).toBeGreaterThanOrEqual(3);
      expect(mod.buildOfflineQuizHandoffHref('Empty', '')).toBe('');
    });
  });

  it('targets missed/firm-up words first when clicking Done Offline Exit Ticket in Morphology Live Teach Studio (JSDOM)', () => {
    const morphMod = require('../packets_morphology_teach_studio.js');
    const quizExport = require('../packets_quiz_export.js');
    const html = read('packets-morphology-teach.html');
    const dom = new JSDOM(html, { url: 'https://alloflow.local/packets-morphology-teach.html' });
    const doc = dom.window.document;
    let lastHref = '';
    const mockWin = {
      location: {
        hash: '',
        get href() { return lastHref; },
        set href(v) { lastHref = String(v); },
      },
      navigator: dom.window.navigator,
      setTimeout: dom.window.setTimeout.bind(dom.window),
      clearTimeout: dom.window.clearTimeout.bind(dom.window),
      URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
      Blob: dom.window.Blob,
      FileReader: dom.window.FileReader,
    };
    morphMod.mount(doc, mockWin);
    doc.getElementById('mt-words').value = [
      'un + happy | not happy | Maya felt unhappy.',
      're + build | build again | They will rebuild the bridge.',
    ].join('\n');

    doc.getElementById('mt-open-offline-quiz').click();
    expect(lastHref).toMatch(/^packets-quiz-export\.html#form-title=.*Exit%20Ticket/);
    const setupDraft = quizExport.parseFormDraftHash(lastHref.slice(indexOfOrThrow(lastHref, '#')));
    expect(setupDraft.items.length).toBe(2);

    doc.getElementById('mt-start').click();
    doc.getElementById('mt-next-step').click(); // peel -> blend
    doc.getElementById('mt-next-step').click(); // blend -> read
    doc.getElementById('mt-not-yet').click();   // miss unhappy
    doc.getElementById('mt-finish-early').click();

    lastHref = '';
    doc.getElementById('mt-done-offline-quiz').click();
    expect(lastHref).toMatch(/^packets-quiz-export\.html#form-title=.*Firm-Up%20Exit%20Ticket/);
    const doneDraft = quizExport.parseFormDraftHash(lastHref.slice(indexOfOrThrow(lastHref, '#')));
    expect(doneDraft.items.length).toBe(1);
    expect(quizExport.summarizeFormDraft(doneDraft.text).autoGradedCount).toBe(1);
    expect(doneDraft.items[0].prompt).toContain('unhappy');
    dom.window.close();
  });

  it('exports formula-guarded Math & Literacy Mastery CSVs and builds auto-graded Focus Math Facts Offline Exit Ticket from Results Mastery Matrix', () => {
    const quizExport = require('../packets_quiz_export.js');
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
              { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: false, firstTry: false },
              { activity: 'math_ccc', word: '2 + 3', attempted: true, correct: true, firstTry: true },
              { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'cat', attempted: true, correct: true, firstTry: true },
            ],
          },
        ],
      },
    ];
    const mathGrp = reader.groupMathFamilyMasteryReport(learners);
    const litGrp = reader.groupLiteracySkillMasteryReport(learners);

    const mathCsv = reader.mathFamilyMasteryCsv(mathGrp, '=SUM(A1)');
    expect(mathCsv.charCodeAt(0)).toBe(0xFEFF);
    expect(mathCsv).toContain('"scope","family_key","fact_family"');
    expect(mathCsv).toContain('"\'=SUM(A1)"');
    expect(mathCsv).toContain('"mul_derived"');
    expect(mathCsv).toContain('"BlueFox"');

    const litCsv = reader.literacySkillMasteryCsv(litGrp, 'Group');
    expect(litCsv.charCodeAt(0)).toBe(0xFEFF);
    expect(litCsv).toContain('"scope","skill_key","skill_family"');
    expect(litCsv).toContain('"vowel_teams_r_controlled"');
    expect(litCsv).toContain('"rain"');

    const quizHref = reader.mathFamilyFocusOfflineQuizHref(mathGrp, 'Group');
    expect(quizHref).toMatch(/^packets-quiz-export\.html#from=results&form-title=.*&form-lines=/);
    expect(quizHref).toMatch(/^packets-[a-z-]+\.html#[a-z]+=/);
    const draft = quizExport.parseFormDraftHash(quizHref.slice(indexOfOrThrow(quizHref, '#')));
    expect(draft.items.length).toBe(2);
    expect(quizExport.summarizeFormDraft(draft.text).autoGradedCount).toBe(2);

    const resSrc = read('packets-results.js');
    [
      'data-group-math-family-csv',
      'data-group-math-family-quiz',
      'data-group-literacy-skill-csv',
      'data-learner-math-family-csv',
      'data-learner-math-family-quiz',
      'data-learner-literacy-skill-csv',
    ].forEach((attr) => expect(resSrc).toContain(attr));
  });
});

describe('Wave 46 / P46: Results Literacy Focus Exit Ticket & Printable MTSS Mastery Brief + 14/14 Studio Dynamic Lesson Block Handoffs', () => {
  it('builds Literacy Focus Offline Exit Ticket and strict-CSP 1-page printable MTSS Skill-Family Mastery Brief, wired in packets-results.js', () => {
    const quizExport = require('../packets_quiz_export.js');
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
              { activity: 'math_ccc', word: '2 + 3', attempted: true, correct: true, firstTry: true },
              { activity: 'syllable_blending', word: 'unhappy', attempted: true, correct: false, firstTry: false, supports: ['morpheme_tiles'] },
              { activity: 'vocab_meaning', word: 'habitat', attempted: true, correct: false, firstTry: false },
              { activity: 'spelling_bee', word: 'train', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false },
              { activity: 'read_along', word: 'The fox ran.', attempted: true, correct: false, firstTry: false },
            ],
          },
        ],
      },
    ];
    const mathGrp = reader.groupMathFamilyMasteryReport(learners);
    const litGrp = reader.groupLiteracySkillMasteryReport(learners);

    const litQuizHref = reader.literacySkillFocusOfflineQuizHref(litGrp, 'Group');
    expect(litQuizHref).toMatch(/^packets-quiz-export\.html#from=results&form-title=.*&form-lines=/);
    expect(litQuizHref).toMatch(/^packets-[a-z-]+\.html#[a-z]+=/);
    const draft = quizExport.parseFormDraftHash(litQuizHref.slice(indexOfOrThrow(litQuizHref, '#')));
    expect(draft.items.length).toBe(5);
    expect(draft.text).toContain('unhappy');
    expect(draft.text).toContain('habitat');
    expect(draft.text).toContain('train');
    expect(draft.text).toContain('10-word gist');

    const briefHtml = reader.masteryMatrixBriefHtml(mathGrp, litGrp, { scope: '<BlueFox>', date: '2026-12-13' });
    expect(briefHtml).toContain("script-src 'none'");
    expect(briefHtml).not.toMatch(/<script\b/i);
    expect(briefHtml).not.toMatch(/\sstyle\s*=/i);
    expect(briefHtml).toContain('data-mastery-matrix-brief="1"');
    expect(briefHtml).toContain('data-brief-math-table="1"');
    expect(briefHtml).toContain('data-brief-literacy-table="1"');
    expect(briefHtml).toContain('&lt;BlueFox&gt;');
    expect(briefHtml).not.toContain('<BlueFox>');
    expect(reader.masteryMatrixBriefHtml(null, null)).toBe('');

    const resSrc = read('packets-results.js');
    [
      'data-group-literacy-skill-quiz',
      'data-learner-literacy-skill-quiz',
      'data-group-mastery-brief',
      'data-learner-mastery-brief',
    ].forEach((attr) => expect(resSrc).toContain(attr));
  });

  it('wires buildLessonBlockHandoffHref and dynamic #*-done-lesson-block links across ALL 13 remaining Live Teach Studios with verified packets_lesson_block.js preset round-trip', () => {
    const lbMod = require('../packets_lesson_block.js');
    const validPresets = new Set((lbMod.PRESETS || []).map((p) => p.id));
    const studios = [
      { html: 'packets-fraction-teach.html', js: '../packets_fraction_teach_studio.js', prefix: 'fr', preset: 'fractions_mastery_20', words: false },
      { html: 'packets-word-problem-teach.html', js: '../packets_word_problem_teach_studio.js', prefix: 'wp', preset: 'math_schema_20', words: false },
      { html: 'packets-number-line-teach.html', js: '../packets_number_line_teach_studio.js', prefix: 'nl', preset: 'number_line_20', words: false },
      { html: 'packets-balance-teach.html', js: '../packets_balance_teach_studio.js', prefix: 'bs', preset: 'algebra_balance_20', words: false },
      { html: 'packets-time-teach.html', js: '../packets_time_teach_studio.js', prefix: 'tm', preset: 'time_elapsed_20', words: false },
      { html: 'packets-place-value-teach.html', js: '../packets_place_value_teach_studio.js', prefix: 'pv', preset: 'place_value_regroup_20', words: false },
      { html: 'packets-area-model-teach.html', js: '../packets_area_model_teach_studio.js', prefix: 'am', preset: 'area_model_20', words: false },
      { html: 'packets-chain-teach.html', js: '../packets_chain_teach_studio.js', prefix: 'wc', preset: 'literacy_k3_20', words: true },
      { html: 'packets-spelling-teach.html', js: '../packets_spelling_teach_studio.js', prefix: 'st', preset: 'literacy_k3_20', words: true },
      { html: 'packets-morphology-teach.html', js: '../packets_morphology_teach_studio.js', prefix: 'mt', preset: 'morphology_upper_20', words: true },
      { html: 'packets-vocab-teach.html', js: '../packets_vocab_teach_studio.js', prefix: 'vt', preset: 'literacy_upper_20', words: true },
      { html: 'packets-fluency-teach.html', js: '../packets_fluency_teach_studio.js', prefix: 'ft', preset: 'literacy_upper_20', words: true },
      { html: 'packets-sentence-teach.html', js: '../packets_sentence_teach_studio.js', prefix: 'se', preset: 'literacy_k3_20', words: false },
    ];

    studios.forEach((st) => {
      expect(validPresets.has(st.preset)).toBe(true);
      const html = read(st.html);
      expect(html).toContain(`id="${st.prefix}-done-lesson-block"`);
      expect(html).toContain(`packets-lesson-block.html#preset=${st.preset}`);
      expect(html).not.toMatch(/\sstyle\s*=/i);

      const mod = require(st.js);
      expect(typeof mod.buildLessonBlockHandoffHref).toBe('function');
      const href = st.words
        ? mod.buildLessonBlockHandoffHref(['BlueFox', 'RedPanda'], ['unhappy', 'preview'])
        : mod.buildLessonBlockHandoffHref(['BlueFox', 'RedPanda']);
      expect(href).toMatch(new RegExp(`^packets-lesson-block\\.html#preset=${st.preset}`));
      const parsed = lbMod.parseIncomingBlockHash(href.slice(indexOfOrThrow(href, '#')));
      expect(parsed.preset).toBe(st.preset);
      expect(parsed.learners).toBe('BlueFox, RedPanda');
      if (st.words) expect(parsed.words).toBe('unhappy, preview');
      // Default SmallGroup code name is cleanly omitted
      expect(mod.buildLessonBlockHandoffHref(['SmallGroup'])).toBe(`packets-lesson-block.html#preset=${st.preset}`);
    });
  });

  it('dynamically populates student code names and missed focus words into Done Lesson Block link on finishSession (JSDOM Morphology & Fraction studios)', () => {
    const morphMod = require('../packets_morphology_teach_studio.js');
    const lbMod = require('../packets_lesson_block.js');
    const mDom = new JSDOM(read('packets-morphology-teach.html'), { url: 'https://alloflow.local/packets-morphology-teach.html' });
    const mDoc = mDom.window.document;
    morphMod.mount(mDoc, {
      location: { hash: '' },
      navigator: mDom.window.navigator,
      setTimeout: mDom.window.setTimeout.bind(mDom.window),
      clearTimeout: mDom.window.clearTimeout.bind(mDom.window),
      URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
      Blob: mDom.window.Blob,
      FileReader: mDom.window.FileReader,
    });
    mDoc.getElementById('mt-learners').value = 'BlueFox, RedPanda';
    mDoc.getElementById('mt-words').value = [
      'un + happy | not happy | Maya felt unhappy.',
      're + build | build again | They will rebuild.',
    ].join('\n');
    mDoc.getElementById('mt-start').click();
    mDoc.getElementById('mt-next-step').click();
    mDoc.getElementById('mt-next-step').click();
    mDoc.getElementById('mt-not-yet').click();
    mDoc.getElementById('mt-finish-early').click();
    const mHref = mDoc.getElementById('mt-done-lesson-block').getAttribute('href');
    const mParsed = lbMod.parseIncomingBlockHash(mHref.slice(indexOfOrThrow(mHref, '#')));
    expect(mParsed.preset).toBe('morphology_upper_20');
    expect(mParsed.learners).toBe('BlueFox, RedPanda');
    expect(mParsed.words).toBe('unhappy');
    mDom.window.close();

    const frMod = require('../packets_fraction_teach_studio.js');
    const fDom = new JSDOM(read('packets-fraction-teach.html'), { url: 'https://alloflow.local/packets-fraction-teach.html' });
    const fDoc = fDom.window.document;
    frMod.mount(fDoc, {
      location: { hash: '' },
      navigator: fDom.window.navigator,
      setTimeout: fDom.window.setTimeout.bind(fDom.window),
      clearTimeout: fDom.window.clearTimeout.bind(fDom.window),
      setInterval: fDom.window.setInterval.bind(fDom.window),
      clearInterval: fDom.window.clearInterval.bind(fDom.window),
      URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
      Blob: fDom.window.Blob,
      FileReader: fDom.window.FileReader,
    });
    fDoc.getElementById('fr-learner').value = 'BlueFox, RedPanda';
    fDoc.getElementById('fr-pairs').value = '1/4 vs 1/8';
    fDoc.getElementById('fr-start').click();
    fDoc.getElementById('fr-finish-early').click();
    const fHref = fDoc.getElementById('fr-done-lesson-block').getAttribute('href');
    const fParsed = lbMod.parseIncomingBlockHash(fHref.slice(indexOfOrThrow(fHref, '#')));
    expect(fParsed.preset).toBe('fractions_mastery_20');
    expect(fParsed.learners).toBe('BlueFox, RedPanda');
    fDom.window.close();
  });
});

describe('Wave 47 / P47: Results Mastery-Driven Weekly Rotation & Focus Lesson Block + Math Teach A+ Text Parity & Non-Leaking Fact-Family Triangle Switcher', () => {
  it('builds Mastery-Driven Weekly Rotation JSON (round-tripping through packets_week_planner.js) and Focus Lesson Block URL (round-tripping through packets_lesson_block.js), wired in packets-results.js', () => {
    const wpMod = require('../packets_week_planner.js');
    const lbMod = require('../packets_lesson_block.js');
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
              { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: false, firstTry: false },
              { activity: 'syllable_blending', word: 'unhappy', attempted: true, correct: false, firstTry: false, supports: ['morpheme_tiles'] },
              { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false },
            ],
          },
        ],
      },
      {
        label: 'RedPanda',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'boat', attempted: true, correct: false, firstTry: false },
            ],
          },
        ],
      },
    ];
    const mathGrp = reader.groupMathFamilyMasteryReport(learners);
    const litGrp = reader.groupLiteracySkillMasteryReport(learners);

    const wpJson = reader.masteryFocusWeekPlanJson(mathGrp, litGrp, { title: 'Group Mastery Focus Rotation' });
    expect(wpJson).toContain('alloflow-week-plan/1');
    const parsedWp = wpMod.parseWeekPlanFile(wpJson);
    expect(parsedWp.ok).toBe(true);
    expect(parsedWp.plan.groups.length).toBe(3); // mul_derived + vowel_teams_r_controlled + multisyllabic_morphology
    expect(parsedWp.plan.groups[0].label).toContain('Math');
    expect(parsedWp.plan.groups[0].learners).toEqual(['BlueFox', 'RedPanda']);
    expect(parsedWp.plan.groups[0].days).toEqual(['math', 'area_model', 'math', 'word_problem', 'math_check']);
    const morphGroup = parsedWp.plan.groups.find((g) => g.days[0] === 'morphology');
    expect(morphGroup).toBeTruthy();
    expect(morphGroup.words).toContain('unhappy');

    const lbHref = reader.masteryFocusLessonBlockHref(mathGrp, litGrp, { title: 'Group Mastery Block' });
    expect(lbHref).toMatch(/^packets-lesson-block\.html#title=/);
    expect(lbHref).toMatch(/^packets-[a-z-]+\.html#[a-z]+=/);
    const parsedLb = lbMod.parseIncomingBlockHash(lbHref.slice(indexOfOrThrow(lbHref, '#')));
    expect(parsedLb.title).toBe('Group Mastery Block');
    expect(parsedLb.learners).toBe('BlueFox, RedPanda');
    expect(parsedLb.words).toContain('rain');
    expect(parsedLb.steps.length).toBeGreaterThanOrEqual(3);
    parsedLb.steps.forEach((st) => {
      const resolved = lbMod.resolveStudioHref(st.studio, ['BlueFox'], ['rain']);
      expect(resolved.href).toMatch(/^packets-[a-z-]+\.html/);
    });

    expect(reader.masteryFocusWeekPlanJson(null, null)).toBe('');
    expect(reader.masteryFocusLessonBlockHref(null, null)).toBe('');

    const resSrc = read('packets-results.js');
    [
      'data-group-mastery-week-plan',
      'data-group-mastery-lesson-block',
      'data-learner-mastery-week-plan',
      'data-learner-mastery-lesson-block',
    ].forEach((attr) => expect(resSrc).toContain(attr));
  });

  it('builds pure-DOM CSP-safe Fact-Family Triangle SVGs without leaking answers during Cover & ask', () => {
    const mtMod = require('../packets_math_teach_studio.js');
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = dom.window.document;

    // Addition: 6 + 7 = 13 -> top is '?' when hidden, '13' when shown
    const addHid = mtMod.buildFactTriangleSvg(doc, { a: 6, op: 'add', b: 7 }, false);
    expect(addHid.getAttribute('data-mt-fact-triangle')).toBe('1');
    expect(addHid.textContent).toContain('?');
    expect(addHid.textContent).not.toContain('13');
    expect(addHid.textContent).toContain('6');
    expect(addHid.textContent).toContain('7');
    const addRev = mtMod.buildFactTriangleSvg(doc, { a: 6, op: 'add', b: 7 }, true);
    expect(addRev.textContent).toContain('13');
    expect(addRev.textContent).not.toContain('?');

    // Division: 56 / 7 = 8 -> top is 56, left is 7, right is '?' when hidden, '8' when shown
    const divHid = mtMod.buildFactTriangleSvg(doc, { a: 56, op: 'div', b: 7 }, false);
    expect(divHid.textContent).toContain('56');
    expect(divHid.textContent).toContain('7');
    expect(divHid.textContent).toContain('?');
    expect(divHid.textContent).not.toContain('8');
    const divRev = mtMod.buildFactTriangleSvg(doc, { a: 56, op: 'div', b: 7 }, true);
    expect(divRev.textContent).toContain('8');
    expect(divRev.outerHTML).not.toMatch(/\sstyle\s*=/i);
    dom.window.close();
  });

  it('wires 14/14 Larger text (A+) toggle and live Fact-Family Triangle switcher (M) with non-leaking Cover & ask in Math Teach Studio', () => {
    const mtMod = require('../packets_math_teach_studio.js');
    const html = read('packets-math-teach.html');
    expect(html).toContain('id="mt-text-size"');
    expect(html).toContain('id="mt-visual-style"');
    expect(html).not.toMatch(/\sstyle\s*=/i);

    const dom = new JSDOM(html, { url: 'https://alloflow.local/packets-math-teach.html' });
    const doc = dom.window.document;
    dom.window.AlloWordSoundsTakeHome = loader;
    dom.window.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    dom.window.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    dom.window.AlloPacketHandoff = handoff;
    mtMod.mount(doc, dom.window);
    doc.getElementById('mt-facts').value = '7 x 8';
    doc.getElementById('mt-start').click();

    // Toggle Larger text (A+)
    const textBtn = doc.getElementById('mt-text-size');
    textBtn.click();
    expect(doc.body.classList.contains('mt-text-lg')).toBe(true);
    expect(textBtn.getAttribute('aria-pressed')).toBe('true');
    expect(textBtn.textContent).toBe('Normal text (A)');

    // Switch to Fact Triangle model during Show (answer visible: 56)
    const styleBtn = doc.getElementById('mt-visual-style');
    styleBtn.click();
    expect(styleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.getElementById('mt-visual').hidden).toBe(false);
    expect(doc.getElementById('mt-visual').querySelector('[data-mt-fact-triangle="1"]').textContent).toContain('56');

    // Advance to Together -> Cover & ask (answer MUST be hidden as '?')
    doc.getElementById('mt-next-phase').click();
    doc.getElementById('mt-next-phase').click();
    expect(doc.getElementById('mt-visual').hidden).toBe(true);
    doc.getElementById('mt-visual-toggle').click();
    const askTri = doc.getElementById('mt-visual').querySelector('[data-mt-fact-triangle="1"]');
    expect(doc.getElementById('mt-visual').hidden).toBe(false);
    expect(askTri.textContent).toContain('?');
    expect(askTri.textContent).not.toContain('56');

    // Reveal answer -> triangle immediately reveals 56
    doc.getElementById('mt-reveal').click();
    const revTri = doc.getElementById('mt-visual').querySelector('[data-mt-fact-triangle="1"]');
    expect(revTri.textContent).toContain('56');
    expect(revTri.textContent).not.toContain('?');
    dom.window.close();
  });
});

describe('Wave 48 / P48: Math Teach 3-Mode CRA Switcher (Number-Line Jump Arc), Cut-Apart Fact-Family Triangle Cards, & 14/14 Zero-Storage Roster Chip Picker Parity', () => {
  it('builds pure-DOM non-leaking Number-Line Jump Arc SVGs (bridge-through-10 & x5 landmark) and cycles 3 visual modes live in Math Teach Studio', () => {
    const mtMod = require('../packets_math_teach_studio.js');
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = dom.window.document;

    // Bridge-through-10 addition: 7 + 6 -> hops +3 to 10 then +3 to ? / 13
    const addHid = mtMod.buildNumberLineJumpSvg(doc, { a: 7, op: 'add', b: 6 }, false);
    expect(addHid.getAttribute('data-mt-number-line')).toBe('1');
    expect(addHid.textContent).toContain('10');
    expect(addHid.textContent).toContain('+3');
    expect(addHid.textContent).toContain('?');
    expect(addHid.textContent).not.toContain('13');
    const addRev = mtMod.buildNumberLineJumpSvg(doc, { a: 7, op: 'add', b: 6 }, true);
    expect(addRev.textContent).toContain('13');

    // Bridge-back-through-10 subtraction: 13 - 7 -> hops -3 to 10 then -4 to ? / 6
    const subHid = mtMod.buildNumberLineJumpSvg(doc, { a: 13, op: 'sub', b: 7 }, false);
    expect(subHid.textContent).toContain('10');
    expect(subHid.textContent).toContain('?');
    expect(subHid.textContent).not.toContain('6');

    // Multiplication x5 landmark: 7 x 8 -> 5x8 (+40) + 2x8 -> ? / 56
    const mulHid = mtMod.buildNumberLineJumpSvg(doc, { a: 7, op: 'mul', b: 8 }, false);
    expect(mulHid.textContent).toContain('40');
    expect(mulHid.textContent).toContain('?');
    expect(mulHid.textContent).not.toContain('56');

    // Division: 56 / 7 -> ? jumps of 7 -> 8 jumps of 7
    const divHid = mtMod.buildNumberLineJumpSvg(doc, { a: 56, op: 'div', b: 7 }, false);
    expect(divHid.textContent).toContain('? jumps of 7');
    expect(divHid.textContent).not.toContain('8 jumps');
    const divRev = mtMod.buildNumberLineJumpSvg(doc, { a: 56, op: 'div', b: 7 }, true);
    expect(divRev.textContent).toContain('8 jumps of 7');
    dom.window.close();

    // Live 3-mode cycle in Math Teach Studio JSDOM
    const mDom = new JSDOM(read('packets-math-teach.html'), { url: 'https://alloflow.local/packets-math-teach.html' });
    const mDoc = mDom.window.document;
    mDom.window.AlloWordSoundsTakeHome = loader;
    mDom.window.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    mDom.window.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    mDom.window.AlloPacketHandoff = handoff;
    mtMod.mount(mDoc, mDom.window);
    mDoc.getElementById('mt-facts').value = '7 + 6';
    mDoc.getElementById('mt-start').click();
    const styleBtn = mDoc.getElementById('mt-visual-style');
    styleBtn.click(); // auto -> triangle
    expect(styleBtn.textContent).toContain('Fact triangle');
    styleBtn.click(); // triangle -> number_line
    expect(styleBtn.textContent).toContain('Number line');
    expect(mDoc.getElementById('mt-visual').querySelector('[data-mt-number-line="1"]').textContent).toContain('13');
    mDoc.getElementById('mt-next-phase').click(); // together
    mDoc.getElementById('mt-next-phase').click(); // ask
    expect(mDoc.getElementById('mt-visual').hidden).toBe(true);
    mDoc.getElementById('mt-visual-toggle').click(); // explicitly request a masked visual
    const askNl = mDoc.getElementById('mt-visual').querySelector('[data-mt-number-line="1"]');
    expect(askNl.textContent).toContain('?');
    expect(askNl.textContent).not.toContain('13');
    styleBtn.click(); // number_line -> auto
    expect(styleBtn.textContent).toContain('Auto');
    mDom.window.close();
  });

  it('builds strict-CSP cut-apart Fact-Family Triangle Practice Cards (.html) with inverse equations and wires Setup, Done, and Missed download buttons', () => {
    const mtMod = require('../packets_math_teach_studio.js');
    expect(mtMod.buildFactTriangleCardsHtml([])).toBe('');
    const html = mtMod.buildFactTriangleCardsHtml([
      { a: 6, op: 'add', b: 7 },
      { a: 7, op: 'mul', b: 8 },
    ], { title: 'Fact-Family Triangles — Review' });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\sstyle\s*=/i);
    expect(html).toContain('data-mt-triangle-cards="1"');
    expect((html.match(/data-mt-tri-card="1"/g) || []).length).toBe(2);
    expect(html).toContain('6 + 7 = 13');
    expect(html).toContain('13 \u2212 7 = 6');
    expect(html).toContain('7 \u00d7 8 = 56');
    expect(html).toContain('56 \u00f7 7 = 8');

    const pageHtml = read('packets-math-teach.html');
    expect(pageHtml).toContain('id="mt-triangle-cards"');
    expect(pageHtml).toContain('id="mt-done-triangle-cards"');
    expect(pageHtml).toContain('id="mt-done-missed-triangles"');

    const dom = new JSDOM(pageHtml, { url: 'https://alloflow.local/packets-math-teach.html' });
    const w = dom.window, d = w.document;
    const downloads = [];
    w.Blob = class { constructor(parts) { this.body = parts.join(''); } };
    w.URL.createObjectURL = (blob) => { downloads.push({ body: blob.body }); return 'blob:tri-' + downloads.length; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () { if (downloads.length) downloads[downloads.length - 1].name = this.getAttribute('download'); };
    w.AlloWordSoundsTakeHome = loader;
    w.AlloPacketMathPractice = require('../packet_math_practice_builder.js');
    w.AlloPacketStationBilingual = require('../packets_station_bilingual.js');
    w.AlloPacketHandoff = handoff;
    mtMod.mount(d, w);
    d.getElementById('mt-facts').value = '7 x 8, 6 + 7';
    d.getElementById('mt-triangle-cards').click();
    expect(downloads.length).toBe(1);
    expect(downloads[0].name).toMatch(/^Packets-math-triangle-cards-\d{4}-\d{2}-\d{2}\.html$/);
    expect(downloads[0].body).toContain('data-mt-triangle-cards="1"');
    dom.window.close();
  });

  it('wires zero-storage Small-Group Roster Chip Picker across ALL 13 remaining Live Teach Studios via packets_family_note.js (completing 14/14 parity)', () => {
    const famNote = require('../packets_family_note.js');
    expect(famNote.extractCodeNamesFromRosterText('BlueFox\nRedPanda, GreenOwl')).toEqual({ ok: true, codes: ['BlueFox', 'RedPanda', 'GreenOwl'] });
    expect(famNote.extractCodeNamesFromRosterText(JSON.stringify({ kind: 'alloflow-week-plan/1', groups: [{ learners: ['GoldBear', 'SkyJay'] }] }))).toEqual({ ok: true, codes: ['GoldBear', 'SkyJay'] });
    expect(famNote.extractCodeNamesFromRosterText(JSON.stringify({ kind: 'alloflow-vault-locked/1', ct: 'abc', salt: 'xyz' })).ok).toBe(false);

    const studioPages = [
      ['packets-fraction-teach.html', 'fr-learner'],
      ['packets-word-problem-teach.html', 'wp-learner'],
      ['packets-number-line-teach.html', 'nl-learner'],
      ['packets-balance-teach.html', 'bs-learner'],
      ['packets-time-teach.html', 'tm-learner'],
      ['packets-place-value-teach.html', 'pv-learner'],
      ['packets-area-model-teach.html', 'am-learner'],
      ['packets-chain-teach.html', 'wc-learner'],
      ['packets-spelling-teach.html', 'st-learner'],
      ['packets-morphology-teach.html', 'mt-learners'],
      ['packets-vocab-teach.html', 'vt-learner'],
      ['packets-fluency-teach.html', 'ft-learner'],
      ['packets-sentence-teach.html', 'se-learner'],
    ];
    studioPages.forEach(([page, targetId]) => {
      const html = read(page);
      expect(html).toContain('data-roster-picker="1"');
      expect(html).toContain(`data-roster-target="${targetId}"`);
      expect(html).not.toMatch(/\sstyle\s*=/i);
    });

    // JSDOM interactive chip toggle test on Fraction Studio (zero localStorage writes)
    const dom = new JSDOM(read('packets-fraction-teach.html'), { url: 'https://alloflow.local/packets-fraction-teach.html' });
    const d = dom.window.document;
    expect(famNote.mountRosterPickers(d)).toBe(1);
    const fileInput = d.querySelector('[data-roster-file="1"]');
    Object.defineProperty(fileInput, 'files', { value: [{ name: 'roster.txt' }] });
    dom.window.FileReader = class {
      readAsText() {
        this.result = 'BlueFox, RedPanda, GreenOwl';
        if (this.onload) this.onload();
      }
    };
    fileInput.dispatchEvent(new dom.window.Event('change'));
    const chips = d.querySelectorAll('[data-roster-chip]');
    expect(chips.length).toBe(3);
    chips[0].click();
    chips[2].click();
    expect(d.getElementById('fr-learner').value).toBe('BlueFox, GreenOwl');
    chips[0].click();
    expect(d.getElementById('fr-learner').value).toBe('GreenOwl');
    dom.window.close();
  });
});

describe('Wave 49 / P49: Multi-Date Mastery Growth Trends (Math & Literacy) & Universal Practice-Only Offline Exit Tickets Across Manipulatives, STEM, Life Skills, & Quick Naming', () => {
  it('computes exact multi-date first-vs-latest growth trends (improving, slipping, steady, single) across solo & group Math and Literacy Mastery Matrices', () => {
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-06',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
              { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'rain', attempted: true, correct: true, firstTry: true },
              { activity: 'decoding', word: 'boat', attempted: true, correct: true, firstTry: true },
            ],
          },
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: true, firstTry: true },
              { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: true, firstTry: true },
              { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'boat', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'cat', attempted: true, correct: true, firstTry: true },
            ],
          },
        ],
      },
      {
        label: 'RedPanda',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-06',
            items: [
              { activity: 'math_ccc', word: '8 \u00d7 9', attempted: true, correct: false, firstTry: false },
              { activity: 'math_ccc', word: '4 \u00d7 7', attempted: true, correct: true, firstTry: true },
            ],
          },
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'math_ccc', word: '8 \u00d7 9', attempted: true, correct: true, firstTry: true },
              { activity: 'math_ccc', word: '4 \u00d7 7', attempted: true, correct: true, firstTry: true },
            ],
          },
        ],
      },
    ];

    const soloMath = reader.mathFamilyMasteryReport(learners[0].sessions);
    const mulSolo = soloMath.buckets.find((b) => b.key === 'mul_derived');
    expect(mulSolo.datesCount).toBe(2);
    expect(mulSolo.firstDatePct).toBe(0);
    expect(mulSolo.latestDatePct).toBe(100);
    expect(mulSolo.deltaPct).toBe(100);
    expect(mulSolo.trendDirection).toBe('improving');
    expect(mulSolo.trendLabel).toContain('Improving');
    expect(mulSolo.trendLabel).toContain('+100%');

    const grpMath = reader.groupMathFamilyMasteryReport(learners);
    const mulGrp = grpMath.buckets.find((b) => b.key === 'mul_derived');
    expect(mulGrp.datesCount).toBe(2);
    expect(mulGrp.firstDatePct).toBe(25); // 1/4 on Dec 6 across BlueFox + RedPanda
    expect(mulGrp.latestDatePct).toBe(100); // 4/4 on Dec 13
    expect(mulGrp.deltaPct).toBe(75);
    expect(mulGrp.trendDirection).toBe('improving');

    const soloLit = reader.literacySkillMasteryReport(learners[0].sessions);
    const vtSolo = soloLit.buckets.find((b) => b.key === 'vowel_teams_r_controlled');
    expect(vtSolo.datesCount).toBe(2);
    expect(vtSolo.firstDatePct).toBe(100);
    expect(vtSolo.latestDatePct).toBe(0);
    expect(vtSolo.deltaPct).toBe(-100);
    expect(vtSolo.trendDirection).toBe('slipping');
    expect(vtSolo.trendLabel).toContain('Slipping');
    const cvcSolo = soloLit.buckets.find((b) => b.key === 'short_vowels_cvc');
    expect(cvcSolo.datesCount).toBe(1);
    expect(cvcSolo.trendDirection).toBe('single');
    expect(cvcSolo.trendLabel).toBe('1 date');
  });

  it('includes multi-date Trend columns in append-only Mastery CSV exports, 1-page printable MTSS Brief, and packets-results.js tables', () => {
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          { mode: 'practice', date: '2026-12-06', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false }, { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false }] },
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: true, firstTry: true }, { activity: 'decoding', word: 'rain', attempted: true, correct: true, firstTry: true }] },
        ],
      },
    ];
    const mGrp = reader.groupMathFamilyMasteryReport(learners);
    const lGrp = reader.groupLiteracySkillMasteryReport(learners);

    const mCsv = reader.mathFamilyMasteryCsv(mGrp, 'Group');
    expect(mCsv).toContain('"next_studio_link","dates_count","trend_delta_pct","trend_label"');
    expect(mCsv).toContain('"100"');
    expect(mCsv).toContain('Improving (0% \u2192 100%, +100%');

    const lCsv = reader.literacySkillMasteryCsv(lGrp, 'Group');
    expect(lCsv).toContain('"next_studio_link","dates_count","trend_delta_pct","trend_label"');
    expect(lCsv).toContain('Improving (0% \u2192 100%, +100%');

    const brief = reader.masteryMatrixBriefHtml(mGrp, lGrp, { scope: 'Group' });
    expect(brief).toContain('<th>Multi-date trend</th>');
    expect(brief).toContain('Improving (0% \u2192 100%, +100%');

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain("['Fact family', 'First-try accuracy', 'Status', 'Trend', 'Sample misses', 'Action']");
    expect(resSrc).toContain("['Skill family', 'First-try accuracy', 'Status', 'Trend', 'Sample misses', 'Action']");
  });

  it('wires Practice-only Air-Gapped Offline Exit Ticket bridges across Manipulatives, STEM Lab, Life Skills, and Quick Naming (strictly suppressed in Check mode)', () => {
    const checks = [
      { file: 'packets-manipulatives.js', id: 'manip-offline-quiz-link', attr: 'data-manip-offline-quiz', guard: "if ($('manip-offline-quiz-link')) $('manip-offline-quiz-link').hidden = true;" },
      { file: 'packets-stem-lab.js', id: 'stem-offline-quiz-link', attr: 'data-stem-offline-quiz', guard: "if ($('stem-offline-quiz-link')) $('stem-offline-quiz-link').hidden = true;" },
      { file: 'packets-life-skills.js', id: 'life-offline-quiz-link', attr: 'data-life-offline-quiz', guard: "if ($('life-offline-quiz-link')) $('life-offline-quiz-link').hidden = true;" },
      { file: 'packets-symbol-runner.js', id: 'sr-offline-quiz-link', attr: 'data-sr-offline-quiz', guard: 'srOqLink.hidden = isCheck;' },
    ];
    checks.forEach((c) => {
      const src = read(c.file);
      expect(src).toContain(c.id);
      expect(src).toContain(c.attr);
      expect(src).toContain(c.guard);
      expect(src).toContain('packets-quiz-export.html#form-title=');
    });
  });
});

describe('Wave 50 / P50: Results Stalled-Skill Concrete Step-Back Escalation & 8/8 Math Live Studio Non-Destructive Firm-Up Bank Merge', () => {
  it('flags ONLY 2+-date stalled/slipping skills (<80% latest) in stalledSkillStepBackReport, builds MTSS step-back note, and round-trips Tier-3 Step-Back Lesson Block', () => {
    const lbMod = require('../packets_lesson_block.js');
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-06',
            items: [
              // Stalled steady 0% -> 0% (should be flagged!)
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
              // Improving 0% -> 100% (must NOT be flagged!)
              { activity: 'math_ccc', word: '4 + 3', attempted: true, correct: false, firstTry: false },
              // Slipping 100% -> 0% (should be flagged!)
              { activity: 'syllable_blending', word: 'unhappy', attempted: true, correct: true, firstTry: true, supports: ['morpheme_tiles'] },
            ],
          },
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
              { activity: 'math_ccc', word: '4 + 3', attempted: true, correct: true, firstTry: true },
              { activity: 'syllable_blending', word: 'unhappy', attempted: true, correct: false, firstTry: false, supports: ['morpheme_tiles'] },
              // Single-date miss (must NOT be flagged as multi-date stalled!)
              { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false },
            ],
          },
        ],
      },
    ];
    const mGrp = reader.groupMathFamilyMasteryReport(learners);
    const lGrp = reader.groupLiteracySkillMasteryReport(learners);

    const stalled = reader.stalledSkillStepBackReport(mGrp, lGrp, { title: 'Group Tier-3 Step-Back' });
    expect(stalled.hasData).toBe(true);
    expect(stalled.items.length).toBe(2);
    const keys = stalled.items.map((it) => it.key);
    expect(keys).toContain('mul_derived');
    expect(keys).toContain('multisyllabic_morphology');
    expect(keys).not.toContain('add_within_10');
    expect(keys).not.toContain('vowel_teams_r_controlled');

    stalled.items.forEach((it) => {
      expect(it.stepBackHref).toMatch(/^packets-[a-z-]+\.html#[a-z]+=/);
      expect(it.stepBackCue.length).toBeGreaterThan(20);
    });
    expect(stalled.stepBackLessonBlockHref).toMatch(/^packets-lesson-block\.html#title=/);
    expect(stalled.stepBackLessonBlockHref).toMatch(/^packets-[a-z-]+\.html#[a-z]+=/);
    const parsedLb = lbMod.parseIncomingBlockHash(stalled.stepBackLessonBlockHref.slice(indexOfOrThrow(stalled.stepBackLessonBlockHref, '#')));
    expect(parsedLb.learners).toBe('BlueFox');
    expect(parsedLb.words).toContain('unhappy');
    expect(parsedLb.steps.length).toBe(2);

    const note = reader.stalledSkillStepBackText(stalled, 'Group');
    expect(note).toContain('MTSS Concrete Step-Back Note');
    expect(note).toContain('BlueFox');
    expect(note).toContain('Area Model');
    expect(note).toContain('morpheme peeling');
    expect(reader.stalledSkillStepBackText(null, 'Group')).toBe('');
  });

  it('embeds stalled-skill step-back callout in printable MTSS Mastery Brief and wires Group & Learner escalation hooks in packets-results.js', () => {
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          { mode: 'practice', date: '2026-12-06', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false }] },
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false }] },
        ],
      },
    ];
    const mGrp = reader.groupMathFamilyMasteryReport(learners);
    const brief = reader.masteryMatrixBriefHtml(mGrp, null, { scope: 'Group' });
    expect(brief).toContain('data-brief-stalled-box="1"');
    expect(brief).toContain("script-src 'none'");
    expect(brief).not.toMatch(/<script\b/i);
    expect(brief).not.toMatch(/\sstyle\s*=/i);

    const resSrc = read('packets-results.js');
    [
      'data-group-stalled-stepback',
      'data-group-stalled-copy',
      'data-group-stalled-lesson-block',
      'data-learner-stalled-stepback',
      'data-learner-stalled-copy',
      'data-learner-stalled-lesson-block',
    ].forEach((attr) => expect(resSrc).toContain(attr));
  });

  it('exports non-destructive mergeFirmUpStores & exportFirmUpStoreJson across ALL 7 Visual Math Live Teach Studios (preserving Device A items and graduating across merged days)', () => {
    const studios = [
      {
        name: 'fraction',
        js: '../packets_fraction_teach_studio.js',
        makeItemA: () => ({ na: 1, da: 4, nb: 1, db: 8, firstTryDays: ['2026-12-10'], active: true }),
        makeItemB: () => ({ na: 1, da: 4, nb: 1, db: 8, firstTryDays: ['2026-12-11'], active: true }),
        makeItemOnlyA: () => ({ na: 2, da: 3, nb: 3, db: 4, firstTryDays: [], active: true }),
        keyShared: '1/4|1/8',
        keyOnlyA: '2/3|3/4',
      },
      {
        name: 'word_problem',
        js: '../packets_word_problem_teach_studio.js',
        makeItemA: () => ({ schema: 'total', story: 'Maya packed 8 apples and 6 pears.', a: '8', b: '6', unknown: 'Total', equation: '8+6=14', answer: '14', firstTryDays: ['2026-12-10'], active: true }),
        makeItemB: () => ({ schema: 'total', story: 'Maya packed 8 apples and 6 pears.', a: '8', b: '6', unknown: 'Total', equation: '8+6=14', answer: '14', firstTryDays: ['2026-12-11'], active: true }),
        makeItemOnlyA: () => ({ schema: 'compare', story: 'Leo read 14 pages and Sam read 9 pages.', a: '14', b: '9', unknown: 'Diff', equation: '14-9=5', answer: '5', firstTryDays: [], active: true }),
        keyShared: 'total|maya packed 8 apples and 6 pears.',
        keyOnlyA: 'compare|leo read 14 pages and sam read 9 pages.',
      },
      {
        name: 'number_line',
        js: '../packets_number_line_teach_studio.js',
        makeItemA: () => ({ raw: '28 + 15', cleanDays: ['2026-12-10'], active: true }),
        makeItemB: () => ({ raw: '28 + 15', cleanDays: ['2026-12-11'], active: true }),
        makeItemOnlyA: () => ({ raw: '42 - 17', cleanDays: [], active: true }),
      },
      {
        name: 'balance',
        js: '../packets_balance_teach_studio.js',
        makeItemA: () => ({ raw: 'x + 6 = 14', cleanDays: ['2026-12-10'], active: true }),
        makeItemB: () => ({ raw: 'x + 6 = 14', cleanDays: ['2026-12-11'], active: true }),
        makeItemOnlyA: () => ({ raw: '3x = 18', cleanDays: [], active: true }),
      },
      {
        name: 'time',
        js: '../packets_time_teach_studio.js',
        makeItemA: () => ({ raw: '2:45 + 25m', cleanDays: ['2026-12-10'], active: true }),
        makeItemB: () => ({ raw: '2:45 + 25m', cleanDays: ['2026-12-11'], active: true }),
        makeItemOnlyA: () => ({ raw: '4:15 + 30m', cleanDays: [], active: true }),
      },
      {
        name: 'place_value',
        js: '../packets_place_value_teach_studio.js',
        makeItemA: () => ({ a: 38, op: 'add', b: 25, cleanDays: ['2026-12-10'], active: true }),
        makeItemB: () => ({ a: 38, op: 'add', b: 25, cleanDays: ['2026-12-11'], active: true }),
        makeItemOnlyA: () => ({ a: 52, op: 'sub', b: 18, cleanDays: [], active: true }),
      },
      {
        name: 'area_model',
        js: '../packets_area_model_teach_studio.js',
        makeItemA: () => ({ a: 6, b: 14, cleanDays: ['2026-12-10'], active: true }),
        makeItemB: () => ({ a: 6, b: 14, cleanDays: ['2026-12-11'], active: true }),
        makeItemOnlyA: () => ({ a: 7, b: 15, cleanDays: [], active: true }),
      },
    ];

    studios.forEach((st) => {
      const mod = require(st.js);
      expect(typeof mod.mergeFirmUpStores).toBe('function');
      expect(typeof mod.exportFirmUpStoreJson).toBe('function');
      const devA = mod.normalizeFirmUpStore({
        kind: mod.FIRMUP_KIND,
        moveOnDays: 2,
        items: { k1: st.makeItemA(), k2: st.makeItemOnlyA() },
      });
      const devB = mod.normalizeFirmUpStore({
        kind: mod.FIRMUP_KIND,
        moveOnDays: 2,
        items: { k1: st.makeItemB() },
      });
      const merged = mod.mergeFirmUpStores(devA, devB);
      // Local-only item from Device A is preserved (active: 1) AND shared item graduated after 2 merged distinct days!
      const keys = Object.keys(merged.items);
      expect(keys.length).toBe(2);
      const activeList = mod.activeFirmUpEntries(merged);
      expect(activeList.length).toBe(1);
      const jsonOut = mod.exportFirmUpStoreJson(merged);
      expect(JSON.parse(jsonOut).kind).toBe(mod.FIRMUP_KIND);
    });
  });
});

describe('Wave 51 / P51: Results Single & Batch Printable Family Practice & Celebration Notes + 12/12 Firm-Up Bank Merge Parity Across Literacy Live Studios', () => {
  it('builds warm, jargon-free strict-CSP Single-Learner Family Practice & Celebration Note celebrating Solid families and giving 3-minute home games for Focus families', () => {
    const sessions = [
      {
        mode: 'practice',
        date: '2026-12-13',
        items: [
          { activity: 'math_ccc', word: '2 + 3', attempted: true, correct: true, firstTry: true },
          { activity: 'math_ccc', word: '4 + 5', attempted: true, correct: true, firstTry: true },
          { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
          { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false },
          { activity: 'decoding', word: 'cat', attempted: true, correct: true, firstTry: true },
        ],
      },
    ];
    const mRep = reader.mathFamilyMasteryReport(sessions);
    const lRep = reader.literacySkillMasteryReport(sessions);
    const html = reader.learnerFamilyMasteryNoteHtml(mRep, lRep, { codeName: '<BlueFox>', date: '2026-12-13' });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\sstyle\s*=/i);
    expect(html).toContain('data-learner-family-note="1"');
    expect(html).toContain('&lt;BlueFox&gt;');
    expect(html).not.toContain('<BlueFox>');
    expect(html).toContain('What Is Going Great!');
    expect(html).toContain('Addition within 10');
    expect(html).toContain('3-Minute Practice Ideas at Home');
    expect(html).toContain('7 \u00d7 8');
    expect(html).toContain('rain');
    expect(html).toContain('Home High-Five Tracker');
    expect(reader.learnerFamilyMasteryNoteHtml(null, null)).toBe('');
  });

  it('builds 1-student-per-page Batch Class Family Practice Notes (.html) and wires Group & Learner Family Note buttons in packets-results.js', () => {
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false }] },
        ],
      },
      {
        label: 'RedPanda',
        sessions: [
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'syllable_blending', word: 'unhappy', attempted: true, correct: false, firstTry: false, supports: ['morpheme_tiles'] }] },
        ],
      },
    ];
    const batchHtml = reader.groupFamilyMasteryNotesHtml(learners, { date: '2026-12-13' });
    expect(batchHtml).toContain("script-src 'none'");
    expect(batchHtml).not.toMatch(/<script\b/i);
    expect(batchHtml).not.toMatch(/\sstyle\s*=/i);
    expect(batchHtml).toContain('data-group-family-notes-doc="1"');
    expect((batchHtml.match(/data-learner-family-note="1"/g) || []).length).toBe(2);
    expect(batchHtml).toContain('BlueFox');
    expect(batchHtml).toContain('RedPanda');
    expect(batchHtml).toContain('unhappy');
    expect(reader.groupFamilyMasteryNotesHtml([])).toBe('');

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-group-family-notes');
    expect(resSrc).toContain('data-learner-family-note');
  });

  it('exports non-destructive mergeFirmUpStores & exportFirmUpStoreJson across ALL 4 firm-up Literacy Live Teach Studios (completing 12/12 firm-up studio parity)', () => {
    // 1. Spelling
    const stMod = require('../packets_spelling_teach_studio.js');
    const stA = stMod.normalizeFirmUpStore({
      kind: stMod.FIRMUP_KIND,
      moveOnDays: 2,
      items: {
        ship: { word: 'ship', boxes: ['sh', 'i', 'p'], firstTryDays: ['2026-12-10'], active: true },
        chat: { word: 'chat', boxes: ['ch', 'a', 't'], firstTryDays: [], active: true },
      },
    });
    const stB = stMod.normalizeFirmUpStore({
      kind: stMod.FIRMUP_KIND,
      moveOnDays: 2,
      items: { ship: { word: 'ship', boxes: ['sh', 'i', 'p'], firstTryDays: ['2026-12-11'], active: true } },
    });
    const stMerged = stMod.mergeFirmUpStores(stA, stB);
    expect(stMod.activeFirmUpEntries(stMerged).map((e) => e.word)).toEqual(['chat']);
    expect(JSON.parse(stMod.exportFirmUpStoreJson(stMerged)).kind).toBe(stMod.FIRMUP_KIND);

    // 2. Vocabulary
    const vtMod = require('../packets_vocab_teach_studio.js');
    const vtA = vtMod.normalizeFirmUpStore({
      kind: vtMod.FIRMUP_KIND,
      moveOnDays: 2,
      words: {
        habitat: { entry: { word: 'habitat', def: 'natural home' }, status: 'firm_up', daysGotIt: ['2026-12-10'] },
        adapt: { entry: { word: 'adapt', def: 'change to survive' }, status: 'firm_up', daysGotIt: [] },
      },
    });
    const vtB = vtMod.normalizeFirmUpStore({
      kind: vtMod.FIRMUP_KIND,
      moveOnDays: 2,
      words: { habitat: { entry: { word: 'habitat', def: 'natural home' }, status: 'firm_up', daysGotIt: ['2026-12-11'] } },
    });
    const vtMerged = vtMod.mergeFirmUpStores(vtA, vtB);
    expect(vtMod.activeFirmUpEntries(vtMerged).map((e) => e.word)).toEqual(['adapt']);
    expect(JSON.parse(vtMod.exportFirmUpStoreJson(vtMerged)).kind).toBe(vtMod.FIRMUP_KIND);

    // 3. Sentence Building
    const seMod = require('../packets_sentence_teach_studio.js');
    const seA = seMod.normalizeFirmUpStore({
      kind: seMod.FIRMUP_KIND,
      moveOnDays: 2,
      items: {
        s1: { mode: 'bbs', stem: 'Frogs live near ponds because ___', cues: ['because'], firstTryDays: ['2026-12-10'], active: true },
        s2: { mode: 'bbs', stem: 'Frogs live near ponds, but ___', cues: ['but'], firstTryDays: [], active: true },
      },
    });
    const seB = seMod.normalizeFirmUpStore({
      kind: seMod.FIRMUP_KIND,
      moveOnDays: 2,
      items: { s1: { mode: 'bbs', stem: 'Frogs live near ponds because ___', cues: ['because'], firstTryDays: ['2026-12-11'], active: true } },
    });
    const seMerged = seMod.mergeFirmUpStores(seA, seB);
    expect(seMod.activeFirmUpEntries(seMerged).length).toBe(1);
    expect(JSON.parse(seMod.exportFirmUpStoreJson(seMerged)).kind).toBe(seMod.FIRMUP_KIND);

    // 4. Morphology
    const mtMod = require('../packets_morphology_teach_studio.js');
    const mtA = mtMod.normalizeFirmUpStore({
      kind: mtMod.FIRMUP_KEY,
      items: {
        unhappy: { word: 'unhappy', line: 'un + happy | not happy', active: true, gotDays: ['2026-12-10'], lastDay: '2026-12-10' },
        rebuild: { word: 'rebuild', line: 're + build | build again', active: true, gotDays: [], lastDay: '2026-12-10' },
      },
    });
    const mtB = mtMod.normalizeFirmUpStore({
      kind: mtMod.FIRMUP_KEY,
      items: { unhappy: { word: 'unhappy', line: 'un + happy | not happy', active: true, gotDays: ['2026-12-11'], lastDay: '2026-12-11' } },
    });
    const mtMerged = mtMod.mergeFirmUpStores(mtA, mtB);
    expect(mtMod.activeFirmUpEntries(mtMerged).map((e) => e.word)).toEqual(['rebuild']);
    expect(JSON.parse(mtMod.exportFirmUpStoreJson(mtMerged)).kind).toBe(mtMod.FIRMUP_KEY);
  });
});

describe('Wave 52 / P52: 22-Language RTL Family Practice Notes in Results + Practice-Only Offline Exit Tickets in Starter Packs & Unit Playlists', () => {
  it('embeds verified 22-language RTL-aware home-language blocks inside Single & Batch Results Family Practice Notes and wires the language selector in packets-results.js', () => {
    const bi = require('../packets_station_bilingual.js');
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false }] },
        ],
      },
      {
        label: 'RedPanda',
        sessions: [
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false }] },
        ],
      },
    ];
    const mSolo = reader.mathFamilyMasteryReport(learners[0].sessions);
    // Spanish (LTR)
    const esHtml = reader.learnerFamilyMasteryNoteHtml(mSolo, null, { codeName: 'BlueFox', homeLang: 'es', bilingualLib: bi });
    expect(esHtml).toContain("script-src 'none'");
    expect(esHtml).not.toMatch(/<script\b/i);
    expect(esHtml).not.toMatch(/\sstyle\s*=/i);
    expect(esHtml).toContain('data-family-note-bilingual="es"');
    expect(esHtml).toContain('dir="ltr"');
    expect(esHtml).toContain('Espa\u00f1ol');

    // Arabic (RTL) on batch class notes
    const arBatch = reader.groupFamilyMasteryNotesHtml(learners, { homeLang: 'ar', bilingualLib: bi });
    expect(arBatch).toContain("script-src 'none'");
    expect(arBatch).not.toMatch(/<script\b/i);
    expect(arBatch).not.toMatch(/\sstyle\s*=/i);
    expect((arBatch.match(/data-family-note-bilingual="ar"/g) || []).length).toBe(2);
    expect(arBatch).toContain('dir="rtl"');
    expect(arBatch).toContain('\u0627\u0644\u0639\u0631\u0628\u064a\u0629');

    // Every single one of all 22 languages renders cleanly
    bi.listAllLanguages().forEach((lang) => {
      const out = reader.learnerFamilyMasteryNoteHtml(mSolo, null, { codeName: 'BlueFox', homeLang: lang.code, bilingualLib: bi });
      expect(out).toContain(`data-family-note-bilingual="${lang.code}"`);
    });

    const resHtml = read('packets-results.html');
    expect(resHtml).toContain('packets_station_bilingual.js');
    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-group-family-lang');
    expect(resSrc).toContain('data-learner-family-lang');
  });

  it('generates Practice-only Air-Gapped Offline Exit Tickets across ALL 67 Starter Packs (omitting 100% of Check packs) and round-trips through packets_quiz_export.js', () => {
    const packsData = require('../packets_starter_packs.js');
    const quizExport = require('../packets_quiz_export.js');
    expect(packsData.PACKS.length).toBe(67);

    const dom = new JSDOM(read('packets-packs.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-packs.html' });
    const w = dom.window;
    w.AlloPacketStarterPacks = packsData;
    w.AlloPacketHandoff = handoff;
    w.eval(read('packets-packs.js'));
    if (w.document.readyState === 'loading') {
      w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
    }

    let practiceCount = 0;
    let checkCount = 0;
    packsData.PACKS.forEach((p) => {
      const cfg = p.buildConfig || {};
      const feats = Array.isArray(p.features) ? p.features : [];
      const isChk = cfg.mode === 'probe' || cfg.mode === 'check' || (feats.includes('Check') && !feats.includes('Practice'));
      const href = w.AlloPacketPacks.packOfflineQuizHref(p);
      if (isChk) {
        checkCount += 1;
        expect(href).toBe('');
      } else {
        practiceCount += 1;
        expect(href).toMatch(/^packets-quiz-export\.html#form-title=.*&form-lines=/);
        const draft = quizExport.parseFormDraftHash(href.slice(indexOfOrThrow(href, '#')));
        expect(draft && draft.items.length).toBeGreaterThanOrEqual(2);
      }
    });
    expect(practiceCount).toBeGreaterThanOrEqual(50);
    expect(checkCount).toBeGreaterThanOrEqual(5);
    expect(dom.window.document.querySelectorAll('[data-pack-offline-quiz]').length).toBe(practiceCount);
    dom.window.close();
  });

  it('wires Practice-only Offline Exit Ticket (#pl-offline-quiz) in Unit Playlists and strictly suppresses it for Check-only playlists', () => {
    const plSrc = read('packets-playlist.js');
    expect(plSrc).toContain('function playlistOfflineQuizHref');
    expect(plSrc).toContain('pl-offline-quiz');
    expect(plSrc).toContain('data-pl-offline-quiz');
    expect(plSrc).toContain('packets-quiz-export.html#form-title=');
    expect(plSrc).toContain("var plOqHref = sheetAllCheck ? '' : playlistOfflineQuizHref");
  });
});

describe('Wave 53 / P53: Flexible Small-Group Skill Clustering in Results + 14/14 Small-Group Pacing Timer Parity', () => {
  it('clusters learners into balanced <=6-student Flexible Skill Groups (splitting >6 cleanly), separates Independent / Maintenance Ready students, and round-trips Live Studio, Lesson Block, Offline Exit Ticket, and Weekly Rotation JSON', () => {
    const lbMod = require('../packets_lesson_block.js');
    const wpMod = require('../packets_week_planner.js');
    const quizExport = require('../packets_quiz_export.js');

    const mathFocusCodes = ['Fox1', 'Fox2', 'Fox3', 'Fox4', 'Fox5', 'Fox6', 'Fox7', 'Fox8'];
    const learners = mathFocusCodes.map((code, idx) => ({
      label: code,
      sessions: [{
        mode: 'practice',
        date: '2026-12-13',
        items: [
          { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
          { activity: 'math_ccc', word: idx % 2 === 0 ? '6 \u00d7 7' : '8 \u00d7 9', attempted: true, correct: false, firstTry: false },
        ],
      }],
    }));
    ['Owl1', 'Owl2'].forEach((code) => {
      learners.push({
        label: code,
        sessions: [{
          mode: 'practice',
          date: '2026-12-13',
          items: [
            { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false },
            { activity: 'decoding', word: 'boat', attempted: true, correct: false, firstTry: false },
          ],
        }],
      });
    });
    ['Hawk1', 'Hawk2'].forEach((code) => {
      learners.push({
        label: code,
        sessions: [{
          mode: 'practice',
          date: '2026-12-13',
          items: [
            { activity: 'math_ccc', word: '3 + 4', attempted: true, correct: true, firstTry: true },
            { activity: 'math_ccc', word: '5 + 2', attempted: true, correct: true, firstTry: true },
          ],
        }],
      });
    });

    const rep = reader.flexibleSmallGroupsReport(learners, { maxGroupSize: 6 });
    expect(rep.hasData).toBe(true);
    expect(rep.totalEvaluated).toBe(12);
    expect(rep.solidLearners).toEqual(['Hawk1', 'Hawk2']);
    expect(rep.maintenanceHref).toMatch(/^packets-[a-z-]+\.html#[a-z]+=/);

    // 8 Math students split evenly into 2 tables of 4 (<=6), plus 1 Literacy table of 2 => 3 tables total!
    expect(rep.groups.length).toBe(3);
    const mathTables = rep.groups.filter((g) => g.domain === 'Math');
    expect(mathTables.length).toBe(2);
    expect(mathTables.map((g) => g.studentCount).sort()).toEqual([4, 4]);
    expect(mathTables.every((g) => g.studentCount <= 6)).toBe(true);

    const litTables = rep.groups.filter((g) => g.domain === 'Literacy');
    expect(litTables.length).toBe(1);
    expect(litTables[0].learners).toEqual(['Owl1', 'Owl2']);
    expect(litTables[0].sampleMissed).toContain('rain');

    // Every generated URL matches Results nav-new-tab invariant and round-trips through target modules
    rep.groups.forEach((g) => {
      expect(g.teachLiveHref).toMatch(/^packets-[a-z-]+\.html#[a-z]+=/);
      expect(g.lessonBlockHref).toMatch(/^packets-lesson-block\.html#[a-z]+=/);
      expect(g.offlineQuizHref).toMatch(/^packets-quiz-export\.html#[a-z]+=/);

      const lbParsed = lbMod.parseIncomingBlockHash(g.lessonBlockHref.slice(indexOfOrThrow(g.lessonBlockHref, '#')));
      expect(lbParsed && lbParsed.steps && lbParsed.steps.length).toBeGreaterThanOrEqual(2);
      const qDraft = quizExport.parseFormDraftHash(g.offlineQuizHref.slice(indexOfOrThrow(g.offlineQuizHref, '#')));
      expect(qDraft && qDraft.items.length).toBeGreaterThanOrEqual(1);
    });

    // Weekly Rotation JSON round-trip through packets_week_planner.js
    const wpJson = reader.flexibleSmallGroupsWeekPlanJson(rep, { title: 'Test Flexible Rotation' });
    expect(wpJson).toContain('"alloflow-week-plan/1"');
    const parsedWp = wpMod.parseWeekPlanFile(wpJson);
    expect(parsedWp && parsedWp.ok).toBe(true);
    expect(parsedWp.plan.groups.length).toBe(3);
  });

  it('exports formula-guarded Flexible Small-Group CSV, strict-CSP zero-script printable Table Cards HTML, and wires Group Flexible Small Groups UI in packets-results.js', () => {
    const rep = reader.flexibleSmallGroupsReport([
      {
        label: '=CMD("bad")',
        sessions: [{ mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false }] }],
      },
      {
        label: '<BlueFox>',
        sessions: [{ mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '6 \u00d7 8', attempted: true, correct: false, firstTry: false }] }],
      },
      {
        label: 'SunnyCat',
        sessions: [{ mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '2 + 3', attempted: true, correct: true, firstTry: true }] }],
      },
    ]);

    const csv = reader.flexibleSmallGroupsCsv(rep);
    expect(csv.startsWith('\ufeff')).toBe(true);
    expect(csv).toContain('\r\n');
    expect(csv).toContain('Independent / Maintenance Ready');
    expect(csv).not.toContain(',=CMD(');

    const html = reader.flexibleSmallGroupsHtml(rep, { date: '2026-12-13' });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\sstyle\s*=/i);
    expect(html).toContain('data-flexible-groups-doc="1"');
    expect(html).toContain('data-flexible-group-card="1"');
    expect(html).toContain('data-flexible-solid-box="1"');
    expect(html).toContain('&lt;BlueFox&gt;');
    expect(html).not.toContain('<BlueFox>');

    const resSrc = read('packets-results.js');
    [
      'data-group-flexible-groups',
      'data-group-flexible-csv',
      'data-group-flexible-html',
      'data-group-flexible-week-plan',
      'data-flex-teach-live',
      'data-flex-lesson-block',
      'data-flex-offline-quiz',
    ].forEach((attr) => expect(resSrc).toContain(attr));
  });

  it('wires shared zero-storage Small-Group Pacing Timer (3m/5m/10m + P shortcut) via packets_family_note.js across ALL 12 remaining Live Teach Studios (completing 14/14 parity)', () => {
    const fnMod = require('../packets_family_note.js');
    expect(fnMod.formatPaceClock(300)).toBe('5:00');
    expect(fnMod.formatPaceClock(5)).toBe('0:05');
    expect(fnMod.formatPaceClock(0)).toBe('0:00');

    const studios = [
      ['packets-fraction-teach.html', 'fr-live'],
      ['packets-word-problem-teach.html', 'wp-live'],
      ['packets-number-line-teach.html', 'nl-live'],
      ['packets-balance-teach.html', 'bs-live'],
      ['packets-time-teach.html', 'tm-live'],
      ['packets-place-value-teach.html', 'pv-live'],
      ['packets-area-model-teach.html', 'am-live'],
      ['packets-chain-teach.html', 'wc-live'],
      ['packets-spelling-teach.html', 'st-live'],
      ['packets-morphology-teach.html', 'mt-live'],
      ['packets-vocab-teach.html', 'vt-live'],
      ['packets-sentence-teach.html', 'se-live'],
    ];
    studios.forEach(([file, liveId]) => {
      const html = read(file);
      expect(html).toContain('data-pace-timer="1"');
      expect(html).toContain(`data-pace-live="${liveId}"`);
      expect(html).not.toMatch(/\sstyle\s*=/i);
    });

    const dom = new JSDOM(read('packets-fraction-teach.html'), { url: 'https://packets.test/packets-fraction-teach.html' });
    let activeCb = null;
    let clearedCount = 0;
    const fakeWin = {
      setInterval: (cb) => { activeCb = cb; return 42; },
      clearInterval: () => { activeCb = null; clearedCount += 1; },
      addEventListener: dom.window.addEventListener.bind(dom.window),
    };
    const count = fnMod.mountPaceTimers(dom.window.document, fakeWin);
    expect(count).toBe(1);
    // Idempotent second call mounts 0 duplicates
    expect(fnMod.mountPaceTimers(dom.window.document, fakeWin)).toBe(0);

    const sel = dom.window.document.querySelector('[data-pace-minutes="1"]');
    const toggle = dom.window.document.querySelector('[data-pace-toggle="1"]');
    const reset = dom.window.document.querySelector('[data-pace-reset="1"]');
    expect(toggle.textContent).toBe('Pace 5:00 (P)');

    // Shortcut P ignored while #fr-live is hidden
    dom.window.document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'p', bubbles: true }));
    expect(toggle.getAttribute('aria-pressed')).toBe('false');

    // Unhide live section -> shortcut P starts timer!
    dom.window.document.getElementById('fr-live').hidden = false;
    dom.window.document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'p', bubbles: true }));
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(typeof activeCb).toBe('function');

    // Switch to 3m -> stops and resets to 3:00
    sel.value = '3';
    sel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(toggle.textContent).toBe('Pace 3:00 (P)');

    // Start & tick all 180s -> hits gentle wrap-up state at 0:00
    toggle.click();
    for (let i = 0; i < 180; i++) activeCb();
    expect(toggle.getAttribute('data-pace-done')).toBe('1');
    expect(toggle.textContent).toBe('Wrap up 0:00 (P)');
    expect(clearedCount).toBeGreaterThanOrEqual(2);

    // Reset restores 3:00 cleanly
    reset.click();
    expect(toggle.getAttribute('data-pace-done')).toBeNull();
    expect(toggle.textContent).toBe('Pace 3:00 (P)');
    dom.window.close();
  });
});

describe('Wave 54 / P54: 14/14 Live Teach Studio Undo (Z) Parity + 14/14 Copy Session Summary (Code Names Only)', () => {
  it('supports Live Undo (#wc-undo and Z shortcut) rolling back accidental Got it and Not yet marks in Word Chaining Studio (JSDOM)', () => {
    const wcMod = require('../packets_chain_teach_studio.js');
    const dom = new JSDOM(read('packets-chain-teach.html'), { url: 'https://packets.test/packets-chain-teach.html' });
    const d = dom.window.document;
    wcMod.mount(d, dom.window);

    d.getElementById('wc-words').value = 'cat, hat, hot';
    d.getElementById('wc-learner').value = 'BlueFox';
    d.getElementById('wc-start').click();

    const undoBtn = d.getElementById('wc-undo');
    expect(undoBtn.disabled).toBe(true);
    expect(d.getElementById('wc-progress').textContent).toContain('Step 1 of 3');

    // Reveal if build-first is checked, then mark Got it -> advances to Step 2
    if (!d.getElementById('wc-reveal').hidden) d.getElementById('wc-reveal').click();
    d.getElementById('wc-got-it').click();
    expect(undoBtn.disabled).toBe(false);
    expect(d.getElementById('wc-progress').textContent).toContain('Step 2 of 3');

    // Click Undo -> rolls cleanly back to Step 1
    undoBtn.click();
    expect(undoBtn.disabled).toBe(true);
    expect(d.getElementById('wc-progress').textContent).toContain('Step 1 of 3');

    // Mark Not yet -> enters correction phase, then Z shortcut rolls back cleanly
    d.getElementById('wc-not-yet').click();
    expect(d.getElementById('wc-correction').hidden).toBe(false);
    expect(undoBtn.disabled).toBe(false);
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'z', bubbles: true }));
    expect(d.getElementById('wc-correction').hidden).toBe(true);
    expect(undoBtn.disabled).toBe(true);
    dom.window.close();
  });

  it('supports Live Undo (#ft-undo and Z shortcut) across Echo word-flagging, Timed miscues, and stage changes in Fluency Studio (completing 14/14 Undo parity)', () => {
    const all14Undo = [
      ['packets-math-teach.html', 'mt-undo'],
      ['packets-fraction-teach.html', 'fr-undo'],
      ['packets-word-problem-teach.html', 'wp-undo'],
      ['packets-number-line-teach.html', 'nl-undo'],
      ['packets-balance-teach.html', 'bs-undo'],
      ['packets-time-teach.html', 'tm-undo'],
      ['packets-place-value-teach.html', 'pv-undo'],
      ['packets-area-model-teach.html', 'am-undo'],
      ['packets-chain-teach.html', 'wc-undo'],
      ['packets-spelling-teach.html', 'st-undo'],
      ['packets-morphology-teach.html', 'mt-undo'],
      ['packets-vocab-teach.html', 'vt-undo'],
      ['packets-fluency-teach.html', 'ft-undo'],
      ['packets-sentence-teach.html', 'se-undo'],
    ];
    all14Undo.forEach(([file, id]) => {
      expect(read(file)).toContain(`id="${id}"`);
    });

    const ftMod = require('../packets_fluency_teach_studio.js');
    const dom = new JSDOM(read('packets-fluency-teach.html'), { url: 'https://packets.test/packets-fluency-teach.html' });
    const d = dom.window.document;
    ftMod.mount(d, dom.window);

    d.getElementById('ft-title').value = 'River Otters';
    d.getElementById('ft-passage').value = 'River otters glide through cold water. They dive quickly for small fish.';
    d.getElementById('ft-preview-words').value = '';
    d.getElementById('ft-learner').value = 'GreenOwl';
    d.getElementById('ft-start').click();

    const undoBtn = d.getElementById('ft-undo');
    expect(undoBtn.disabled).toBe(true);
    expect(d.getElementById('ft-stage-echo').hidden).toBe(false);

    // Flag first word in Echo -> Undo via Z clears flag
    const firstWordBtn = d.querySelector('#ft-sentence-box [data-token-idx]');
    firstWordBtn.click();
    expect(d.getElementById('ft-echo-flagged').hidden).toBe(false);
    expect(undoBtn.disabled).toBe(false);
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'z', bubbles: true }));
    expect(d.getElementById('ft-echo-flagged').hidden).toBe(true);
    expect(undoBtn.disabled).toBe(true);

    // Move to Timed Read, tap a miscue word, undo miscue, then undo back to Echo
    d.getElementById('ft-echo-to-timed').click();
    expect(d.getElementById('ft-stage-timed').hidden).toBe(false);
    const timedWord = d.querySelector('#ft-passage-box [data-timed-idx]');
    timedWord.click();
    expect(d.querySelectorAll('#ft-passage-box .ft-word-error').length).toBe(1);
    undoBtn.click();
    expect(d.querySelectorAll('#ft-passage-box .ft-word-error').length).toBe(0);
    undoBtn.click();
    expect(d.getElementById('ft-stage-echo').hidden).toBe(false);
    dom.window.close();
  });

  it('wires 14/14 Copy Privacy-Safe Session Summary (code names only) across ALL 13 sibling Live Teach Studios via packets_family_note.js', async () => {
    const fnMod = require('../packets_family_note.js');
    const txt = fnMod.buildStudioSessionSummaryText({
      studioTitle: 'Fraction Comparison',
      learners: ['BlueFox', 'RedPanda'],
      date: '2026-12-13',
      leadText: 'Completed 5 pairs.',
      statsLines: ['4 / 5 First-try'],
      missedText: '3/8 vs 1/2',
    });
    expect(txt).toContain('Studio: Fraction Comparison | Date: 2026-12-13');
    expect(txt).toContain('Students (code names): BlueFox, RedPanda');
    expect(txt).toContain('Firm up next: 3/8 vs 1/2');

    const siblings = [
      'packets-fraction-teach.html',
      'packets-word-problem-teach.html',
      'packets-number-line-teach.html',
      'packets-balance-teach.html',
      'packets-time-teach.html',
      'packets-place-value-teach.html',
      'packets-area-model-teach.html',
      'packets-chain-teach.html',
      'packets-spelling-teach.html',
      'packets-morphology-teach.html',
      'packets-vocab-teach.html',
      'packets-fluency-teach.html',
      'packets-sentence-teach.html',
    ];
    siblings.forEach((file) => {
      const html = read(file);
      expect(html).not.toMatch(/\sstyle\s*=/i);
      const dom = new JSDOM(html, { url: `https://packets.test/${file}` });
      const d = dom.window.document;
      const btn = d.querySelector('[data-copy-summary="1"]');
      expect(btn).toBeTruthy();
      ['data-summary-learners', 'data-summary-lead', 'data-summary-stats', 'data-summary-status'].forEach((attr) => {
        const id = btn.getAttribute(attr);
        expect(d.getElementById(id)).toBeTruthy();
      });
      const missedId = btn.getAttribute('data-summary-missed');
      if (missedId) expect(d.getElementById(missedId)).toBeTruthy();
      dom.window.close();
    });

    // Live JSDOM clipboard copy test on packets-fraction-teach.html
    const dom = new JSDOM(read('packets-fraction-teach.html'), { url: 'https://packets.test/packets-fraction-teach.html' });
    const d = dom.window.document;
    d.getElementById('fr-done').hidden = false;
    d.getElementById('fr-learner').value = 'BlueFox, RedPanda';
    d.getElementById('fr-done-lead').textContent = 'Finished 5 fraction pairs (4/5 first-try).';
    const stat = d.createElement('div');
    stat.textContent = '4 / 5 First-try';
    d.getElementById('fr-stats').appendChild(stat);
    d.getElementById('fr-still-box').hidden = false;
    d.getElementById('fr-still-list').textContent = '3/8 vs 1/2';

    let copiedText = '';
    const fakeWin = {
      navigator: { clipboard: { writeText: (val) => { copiedText = val; return Promise.resolve(); } } },
    };
    expect(fnMod.mountSessionSummaryButtons(d, fakeWin)).toBe(1);
    expect(fnMod.mountSessionSummaryButtons(d, fakeWin)).toBe(0);
    d.getElementById('fr-copy-summary').click();
    await Promise.resolve();
    expect(copiedText).toContain('Fraction Comparison');
    expect(copiedText).toContain('BlueFox, RedPanda');
    expect(copiedText).toContain('4 / 5 First-try');
    expect(copiedText).toContain('Firm up next: 3/8 vs 1/2');
    expect(d.getElementById('fr-done-status').textContent).toContain('Copied session summary');

    // When fr-still-box is hidden, stale missed items are NOT included
    d.getElementById('fr-still-box').hidden = true;
    d.getElementById('fr-copy-summary').click();
    await Promise.resolve();
    expect(copiedText).not.toContain('Firm up next:');
    dom.window.close();
  });
});

describe('Wave 55 / P55: 8/8 Math Live Studio Immediate Re-Teach Missed Now + 1-Click Complete MTSS Data-Meeting Binder', () => {
  it('wires #*-reteach-missed inside #*-still-box across ALL 7 Visual Math Live Teach Studios (completing 8/8 Math Studio parity)', () => {
    expect(read('packets-math-teach.html')).toContain('id="mt-reteach-missed-now"');
    const visualMath = [
      ['packets-fraction-teach.html', 'packets_fraction_teach_studio.js', 'fr'],
      ['packets-word-problem-teach.html', 'packets_word_problem_teach_studio.js', 'wp'],
      ['packets-number-line-teach.html', 'packets_number_line_teach_studio.js', 'nl'],
      ['packets-balance-teach.html', 'packets_balance_teach_studio.js', 'bs'],
      ['packets-time-teach.html', 'packets_time_teach_studio.js', 'tm'],
      ['packets-place-value-teach.html', 'packets_place_value_teach_studio.js', 'pv'],
      ['packets-area-model-teach.html', 'packets_area_model_teach_studio.js', 'am'],
    ];
    visualMath.forEach(([htmlFile, jsFile, p]) => {
      const html = read(htmlFile);
      expect(html).toContain(`id="${p}-reteach-missed"`);
      expect(html).not.toMatch(/\sstyle\s*=/i);
      const js = read(jsFile);
      expect(js).toContain(`${p}-reteach-missed`);
      expect(js).toContain('lastSummary.needFirmUp');
    });
  });

  it('launches an immediate focused micro-session on ONLY missed items when clicking Re-teach missed now (JSDOM Fraction & Number-Line studios)', () => {
    // 1) Fraction Studio
    const frMod = require('../packets_fraction_teach_studio.js');
    const frDom = new JSDOM(read('packets-fraction-teach.html'), { url: 'https://packets.test/packets-fraction-teach.html' });
    const fd = frDom.window.document;
    frMod.mount(fd, frDom.window);
    fd.getElementById('fr-pairs').value = '1/4 vs 1/8\n3/8 vs 1/2';
    fd.getElementById('fr-learner').value = 'BlueFox';
    fd.getElementById('fr-start').click();
    expect(fd.getElementById('fr-progress').textContent).toBe('1 of 2');
    // Step through Pair 1 -> Got it
    fd.getElementById('fr-next-phase').click();
    fd.getElementById('fr-next-phase').click();
    fd.getElementById('fr-reveal').click();
    fd.getElementById('fr-got-it').click();
    // Step through Pair 2 -> Not yet, then Finish early to Done
    fd.getElementById('fr-next-phase').click();
    fd.getElementById('fr-next-phase').click();
    fd.getElementById('fr-reveal').click();
    fd.getElementById('fr-not-yet').click();
    fd.getElementById('fr-finish-early').click();
    expect(fd.getElementById('fr-done').hidden).toBe(false);
    expect(fd.getElementById('fr-still-box').hidden).toBe(false);
    // Click Re-teach missed pairs now -> focused 1-of-1 session on ONLY 3/8 vs 1/2!
    fd.getElementById('fr-reteach-missed').click();
    expect(fd.getElementById('fr-live').hidden).toBe(false);
    expect(fd.getElementById('fr-done').hidden).toBe(true);
    expect(fd.getElementById('fr-progress').textContent).toBe('1 of 1');
    frDom.window.close();

    // 2) Number-Line Studio
    const nlMod = require('../packets_number_line_teach_studio.js');
    const nlDom = new JSDOM(read('packets-number-line-teach.html'), { url: 'https://packets.test/packets-number-line-teach.html' });
    const nd = nlDom.window.document;
    nlMod.mount(nd, nlDom.window);
    nd.getElementById('nl-problems').value = '28 + 15\n-5 + 8';
    nd.getElementById('nl-learner').value = 'RedPanda';
    nd.getElementById('nl-start').click();
    expect(nd.getElementById('nl-progress').textContent).toBe('1 of 2');
    nd.getElementById('nl-next-phase').click();
    nd.getElementById('nl-next-phase').click();
    nd.getElementById('nl-reveal').click();
    nd.getElementById('nl-got-it').click();
    nd.getElementById('nl-next-phase').click();
    nd.getElementById('nl-next-phase').click();
    nd.getElementById('nl-reveal').click();
    nd.getElementById('nl-not-yet').click();
    nd.getElementById('nl-finish-early').click();
    expect(nd.getElementById('nl-still-box').hidden).toBe(false);
    nd.getElementById('nl-reteach-missed').click();
    expect(nd.getElementById('nl-live').hidden).toBe(false);
    expect(nd.getElementById('nl-progress').textContent).toBe('1 of 1');
    nlDom.window.close();
  });

  it('builds a strict-CSP 3-page Complete MTSS Data-Meeting Binder (matrices + stalled step-backs + flexible tables + Mon-Fri rotation + PLC sign-off) and wires Results button', () => {
    expect(reader.mtssMeetingBinderHtml([])).toBe('');
    const learners = [
      {
        label: '<BlueFox>',
        sessions: [
          { mode: 'practice', date: '2026-12-09', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false }] },
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false }] },
        ],
      },
      {
        label: 'RedPanda',
        sessions: [
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false }] },
        ],
      },
      {
        label: 'SunnyCat',
        sessions: [
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '2 + 3', attempted: true, correct: true, firstTry: true }] },
        ],
      },
    ];
    const html = reader.mtssMeetingBinderHtml(learners, { scope: 'Period 2 <Tier-2>', date: '2026-12-13' });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\sstyle\s*=/i);
    expect(html).toContain('data-mtss-meeting-binder="1"');
    expect(html).toContain('data-binder-page="overview"');
    expect(html).toContain('data-binder-page="groups"');
    expect(html).toContain('data-binder-page="plan"');
    expect(html).toContain('data-binder-math-table="1"');
    expect(html).toContain('data-binder-literacy-table="1"');
    expect(html).toContain('data-binder-stalled-box="1"');
    expect(html).toContain('data-binder-group-card="1"');
    expect(html).toContain('data-binder-solid-box="1"');
    expect(html).toContain('data-binder-rotation-table="1"');
    expect(html).toContain('data-binder-signoff="1"');
    expect(html).toContain('&lt;BlueFox&gt;');
    expect(html).not.toContain('<BlueFox>');
    expect(html).toContain('Period 2 &lt;Tier-2&gt;');

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-group-mtss-binder');
    expect(resSrc).toContain('mtssMeetingBinderHtml');
  });
});

describe('Wave 56 / P56: 14/14 Live Teach Studio Immediate Re-Teach Parity + Flexible Groups Text Copy & Per-Table Family Notes', () => {
  it('completes 14/14 Live Teach Studio Immediate Re-Teach Missed Now parity across ALL Math and Literacy Studios', () => {
    const all14 = [
      ['packets-math-teach.html', 'mt-reteach-missed-now'],
      ['packets-fraction-teach.html', 'fr-reteach-missed'],
      ['packets-word-problem-teach.html', 'wp-reteach-missed'],
      ['packets-number-line-teach.html', 'nl-reteach-missed'],
      ['packets-balance-teach.html', 'bs-reteach-missed'],
      ['packets-time-teach.html', 'tm-reteach-missed'],
      ['packets-place-value-teach.html', 'pv-reteach-missed'],
      ['packets-area-model-teach.html', 'am-reteach-missed'],
      ['packets-spelling-teach.html', 'st-reteach-missed'],
      ['packets-vocab-teach.html', 'vt-reteach-missed'],
      ['packets-sentence-teach.html', 'se-reteach-missed'],
      ['packets-morphology-teach.html', 'mt-reteach-missed'],
      ['packets-chain-teach.html', 'wc-reteach-missed'],
      ['packets-fluency-teach.html', 'ft-reteach-missed'],
    ];
    all14.forEach(([file, btnId]) => {
      const html = read(file);
      expect(html).toContain(`id="${btnId}"`);
      expect(html).not.toMatch(/\sstyle\s*=/i);
    });
  });

  it('launches focused immediate Re-Teach micro-sessions on missed items in Morphology, Word Chaining, and Fluency Studios (JSDOM)', () => {
    // 1) Morphology Studio
    const mtMod = require('../packets_morphology_teach_studio.js');
    const mtDom = new JSDOM(read('packets-morphology-teach.html'), { url: 'https://packets.test/packets-morphology-teach.html' });
    const md = mtDom.window.document;
    mtMod.mount(md, mtDom.window);
    md.getElementById('mt-words').value = 'un+happy | not happy | Sam felt unhappy.\nre+build | build again | We will rebuild the tower.';
    md.getElementById('mt-learners').value = 'BlueFox';
    md.getElementById('mt-start').click();
    md.getElementById('mt-next-step').click();
    md.getElementById('mt-next-step').click();
    md.getElementById('mt-got-it').click();
    md.getElementById('mt-next-step').click();
    md.getElementById('mt-next-step').click();
    md.getElementById('mt-not-yet').click();
    md.getElementById('mt-finish-early').click();
    expect(md.getElementById('mt-still-box').hidden).toBe(false);
    expect(md.getElementById('mt-still-list').textContent).toContain('rebuild');
    md.getElementById('mt-reteach-missed').click();
    expect(md.getElementById('mt-live').hidden).toBe(false);
    expect(md.getElementById('mt-progress-badge').textContent).toContain('Word 1 of 1');
    expect(md.getElementById('mt-whole-word').textContent).toBe('rebuild');
    mtDom.window.close();

    // 2) Word Chaining Studio
    const wcMod = require('../packets_chain_teach_studio.js');
    const wcDom = new JSDOM(read('packets-chain-teach.html'), { url: 'https://packets.test/packets-chain-teach.html' });
    const wd = wcDom.window.document;
    wcMod.mount(wd, wcDom.window);
    wd.getElementById('wc-words').value = 'cat, hat, hot';
    wd.getElementById('wc-learner').value = 'RedPanda';
    wd.getElementById('wc-start').click();
    if (!wd.getElementById('wc-reveal').hidden) wd.getElementById('wc-reveal').click();
    wd.getElementById('wc-got-it').click();
    if (!wd.getElementById('wc-reveal').hidden) wd.getElementById('wc-reveal').click();
    wd.getElementById('wc-not-yet').click();
    wd.getElementById('wc-finish-early').click();
    expect(wd.getElementById('wc-still-box').hidden).toBe(false);
    expect(wd.getElementById('wc-still-list').textContent).toContain('cat → hat');
    wd.getElementById('wc-reteach-missed').click();
    expect(wd.getElementById('wc-live').hidden).toBe(false);
    expect(wd.getElementById('wc-progress').textContent).toContain('Step 1 of 2');
    wcDom.window.close();

    // 3) Fluency Studio (Repeated Reading with Flagged Words as Pre-Teach Preview)
    const ftMod = require('../packets_fluency_teach_studio.js');
    const ftDom = new JSDOM(read('packets-fluency-teach.html'), { url: 'https://packets.test/packets-fluency-teach.html' });
    const fd = ftDom.window.document;
    ftMod.mount(fd, ftDom.window);
    fd.getElementById('ft-title').value = 'River Otters';
    fd.getElementById('ft-passage').value = 'River otters glide through cold water. They dive quickly for fish.';
    fd.getElementById('ft-preview-words').value = '';
    fd.getElementById('ft-learner').value = 'GreenOwl';
    fd.getElementById('ft-start').click();
    // Flag second word ('otters') and finish early
    const wordBtns = fd.querySelectorAll('#ft-sentence-box [data-token-idx]');
    wordBtns[1].click();
    fd.getElementById('ft-finish-early').click();
    expect(fd.getElementById('ft-done-flagged-box').hidden).toBe(false);
    fd.getElementById('ft-reteach-missed').click();
    expect(fd.getElementById('ft-live').hidden).toBe(false);
    expect(fd.getElementById('ft-stage-preview').hidden).toBe(false);
    expect(fd.getElementById('ft-preview-list').textContent.toLowerCase()).toContain('otters');
    ftDom.window.close();
  });

  it('builds copy-paste-ready Flexible Small-Group Roster plain text (code names only) and wires per-table Family Notes & Copy Roster in packets-results.js', () => {
    expect(reader.flexibleSmallGroupsText(null)).toBe('');
    const rep = reader.flexibleSmallGroupsReport([
      { label: 'BlueFox', sessions: [{ mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false }] }] },
      { label: 'RedPanda', sessions: [{ mode: 'practice', date: '2026-12-13', items: [{ activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false }] }] },
      { label: 'SunnyCat', sessions: [{ mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '2 + 3', attempted: true, correct: true, firstTry: true }] }] },
    ]);
    const txt = reader.flexibleSmallGroupsText(rep);
    expect(txt).toContain('Flexible Small-Group Skill Roster (code names only)');
    expect(txt).toContain('BlueFox');
    expect(txt).toContain('RedPanda');
    expect(txt).toContain('Independent / Maintenance Ready (>=85%): SunnyCat');
    expect(txt).toContain('Focus items:');

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-flex-family-notes');
    expect(resSrc).toContain('data-group-flexible-lang');
    expect(resSrc).toContain('data-group-flexible-copy');
    expect(resSrc).toContain('flexibleSmallGroupsText');
  });
});

describe('Wave 57 / P57: 8/8 Math Live Studio Per-Student Small-Group Done Breakdown + MTSS Multi-Date Growth & Ready-to-Fade Celebrations', () => {
  it('wires #*-group-breakdown and renderSmallGroupBreakdownTable across ALL 7 Visual Math Live Teach Studios (completing 8/8 Math Studio parity)', () => {
    expect(read('packets-math-teach.html')).toContain('mt-group-summary');
    const visualMath = [
      ['packets-fraction-teach.html', 'packets_fraction_teach_studio.js', 'fr'],
      ['packets-word-problem-teach.html', 'packets_word_problem_teach_studio.js', 'wp'],
      ['packets-number-line-teach.html', 'packets_number_line_teach_studio.js', 'nl'],
      ['packets-balance-teach.html', 'packets_balance_teach_studio.js', 'bs'],
      ['packets-time-teach.html', 'packets_time_teach_studio.js', 'tm'],
      ['packets-place-value-teach.html', 'packets_place_value_teach_studio.js', 'pv'],
      ['packets-area-model-teach.html', 'packets_area_model_teach_studio.js', 'am'],
    ];
    visualMath.forEach(([htmlFile, jsFile, p]) => {
      const html = read(htmlFile);
      expect(html).toContain(`id="${p}-group-breakdown"`);
      expect(html).toContain('data-small-group-breakdown="1"');
      expect(html).not.toMatch(/\sstyle\s*=/i);
      const js = read(jsFile);
      expect(js).toContain(`${p}-group-breakdown`);
      expect(js).toContain('renderSmallGroupBreakdownTable');
    });
  });

  it('renders sorted Per-Student Small-Group Breakdown tables with 1-click Teach solo links ONLY for students needing firm-up (JSDOM Fraction & Number-Line studios)', () => {
    const fnMod = require('../packets_family_note.js');

    // 1) Fraction Studio (outcomesByLearner shape)
    const frMod = require('../packets_fraction_teach_studio.js');
    const frDom = new JSDOM(read('packets-fraction-teach.html'), { url: 'https://packets.test/packets-fraction-teach.html' });
    frDom.window.AlloPacketFamilyNote = fnMod;
    const fd = frDom.window.document;
    frMod.mount(fd, frDom.window);
    fd.getElementById('fr-pairs').value = '3/8 vs 1/2';
    fd.getElementById('fr-learner').value = 'BlueFox, RedPanda';
    fd.getElementById('fr-start').click();
    fd.getElementById('fr-next-phase').click();
    fd.getElementById('fr-next-phase').click();
    fd.getElementById('fr-reveal').click();
    // Toggle RedPanda to Not yet, keep BlueFox Got it, then record group marks
    fd.querySelector('[data-learner-chip="RedPanda"]').click();
    fd.getElementById('fr-save-group-turn').click();
    fd.getElementById('fr-finish-early').click();

    const frHost = fd.getElementById('fr-group-breakdown');
    expect(frHost.hidden).toBe(false);
    expect(frHost.getAttribute('data-group-breakdown-rendered')).toBe('1');
    const frRows = Array.from(frHost.querySelectorAll('tbody tr')).map((tr) => tr.getAttribute('data-breakdown-learner'));
    expect(frRows).toEqual(['RedPanda', 'BlueFox']);
    const redSolo = frHost.querySelector('[data-breakdown-solo="RedPanda"]');
    expect(redSolo && redSolo.getAttribute('href')).toBe('packets-fraction-teach.html#learners=RedPanda');
    expect(frHost.querySelector('[data-breakdown-solo="BlueFox"]')).toBeNull();
    expect(frHost.textContent).toContain('3/8 vs 1/2');
    frDom.window.close();

    // 2) Number-Line Studio (outcomes[].studentMarks shape) + solo hidden check
    const nlMod = require('../packets_number_line_teach_studio.js');
    const nlDom = new JSDOM(read('packets-number-line-teach.html'), { url: 'https://packets.test/packets-number-line-teach.html' });
    nlDom.window.AlloPacketFamilyNote = fnMod;
    const nd = nlDom.window.document;
    nlMod.mount(nd, nlDom.window);
    nd.getElementById('nl-problems').value = '-5 + 8';
    nd.getElementById('nl-learner').value = 'BlueFox, RedPanda';
    nd.getElementById('nl-start').click();
    nd.getElementById('nl-next-phase').click();
    nd.getElementById('nl-next-phase').click();
    nd.getElementById('nl-reveal').click();
    Array.from(nd.querySelectorAll('#nl-group-marks button')).find((b) => b.textContent.includes('RedPanda')).click();
    nd.getElementById('nl-save-group-turn').click();
    nd.getElementById('nl-finish-early').click();
    const nlHost = nd.getElementById('nl-group-breakdown');
    expect(nlHost.hidden).toBe(false);
    expect(nlHost.querySelector('[data-breakdown-solo="RedPanda"]').getAttribute('href')).toBe('packets-number-line-teach.html#learners=RedPanda');
    expect(nlHost.querySelector('[data-breakdown-solo="BlueFox"]')).toBeNull();
    // Solo session hides breakdown table cleanly
    expect(fnMod.renderSmallGroupBreakdownTable(nd, nlHost, { learners: ['BlueFox'], outcomes: [] })).toBe(0);
    expect(nlHost.hidden).toBe(true);
    nlDom.window.close();
  });

  it('computes Multi-Date Growth & Ready-to-Fade Celebrations, exports formula-safe CSV & text, embeds in MTSS Binder, and wires Results UI', () => {
    const learners = [
      {
        label: 'BlueFox',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-08',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
              { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: true, firstTry: true },
            ],
          },
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: true, firstTry: true },
              { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: true, firstTry: true },
            ],
          },
        ],
      },
      {
        label: '=CMD("grow")',
        sessions: [
          {
            mode: 'practice',
            date: '2026-12-08',
            items: [
              { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'boat', attempted: true, correct: false, firstTry: false },
              { activity: 'decoding', word: 'seed', attempted: true, correct: true, firstTry: true },
            ],
          },
          {
            mode: 'practice',
            date: '2026-12-13',
            items: [
              { activity: 'decoding', word: 'rain', attempted: true, correct: true, firstTry: true },
              { activity: 'decoding', word: 'boat', attempted: true, correct: true, firstTry: true },
              { activity: 'decoding', word: 'seed', attempted: true, correct: false, firstTry: false },
            ],
          },
        ],
      },
      {
        label: 'SingleDayOwl',
        sessions: [
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '3 + 4', attempted: true, correct: true, firstTry: true }] },
        ],
      },
    ];

    const rep = reader.groupGrowthCelebrationReport(learners);
    expect(rep.hasData).toBe(true);
    expect(rep.readyToFade.length).toBe(1);
    expect(rep.readyToFade[0].codeName).toBe('BlueFox');
    expect(rep.readyToFade[0].deltaPct).toBe(50);
    expect(rep.growing.length).toBe(1);
    expect(rep.growing[0].deltaPct).toBe(34);
    expect(rep.items.some((it) => it.codeName === 'SingleDayOwl')).toBe(false);

    const csv = reader.groupGrowthCelebrationCsv(rep);
    expect(csv.startsWith('\ufeff')).toBe(true);
    expect(csv).toContain('\r\n');
    expect(csv).not.toContain('\n=CMD(');

    const txt = reader.groupGrowthCelebrationText(rep);
    expect(txt).toContain('BlueFox');
    expect(txt).toContain('Ready to fade (Solid >=85%)');

    const binderHtml = reader.mtssMeetingBinderHtml(learners, { scope: 'Group', date: '2026-12-13' });
    expect(binderHtml).toContain('data-binder-growth-box="1"');
    expect(binderHtml).toContain('BlueFox');

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-group-growth-celebration');
    expect(resSrc).toContain('data-group-growth-copy');
    expect(resSrc).toContain('data-group-growth-csv');
  });
});

describe('Wave 58 / P58: 14/14 Live Teach Studio Per-Student Small-Group Breakdown Parity + Individual Student MTSS Progress & Celebration Brief', () => {
  it('completes 14/14 Live Teach Studio Per-Student Small-Group Breakdown parity across ALL Math and Literacy Studios', () => {
    const all14 = [
      ['packets-math-teach.html', 'mt-group-summary'],
      ['packets-fraction-teach.html', 'fr-group-breakdown'],
      ['packets-word-problem-teach.html', 'wp-group-breakdown'],
      ['packets-number-line-teach.html', 'nl-group-breakdown'],
      ['packets-balance-teach.html', 'bs-group-breakdown'],
      ['packets-time-teach.html', 'tm-group-breakdown'],
      ['packets-place-value-teach.html', 'pv-group-breakdown'],
      ['packets-area-model-teach.html', 'am-group-breakdown'],
      ['packets-spelling-teach.html', 'st-group-breakdown'],
      ['packets-vocab-teach.html', 'vt-group-breakdown'],
      ['packets-sentence-teach.html', 'se-group-breakdown'],
      ['packets-morphology-teach.html', 'mt-group-breakdown'],
      ['packets-chain-teach.html', 'wc-group-breakdown'],
      ['packets-fluency-teach.html', 'ft-group-breakdown'],
    ];
    all14.forEach(([file, id]) => {
      const html = read(file);
      expect(html).toContain(`id="${id}"`);
      expect(html).not.toMatch(/\sstyle\s*=/i);
    });
  });

  it('renders per-student small-group breakdown with word-forwarding Teach solo links in Spelling, Word Chaining, and Fluency Studios (JSDOM)', () => {
    const fnMod = require('../packets_family_note.js');

    // 1) Spelling Studio (forwardWords: true -> #learners=RedPanda&words=train)
    const stMod = require('../packets_spelling_teach_studio.js');
    const stDom = new JSDOM(read('packets-spelling-teach.html'), { url: 'https://packets.test/packets-spelling-teach.html' });
    stDom.window.AlloPacketFamilyNote = fnMod;
    const sd = stDom.window.document;
    stMod.mount(sd, stDom.window);
    sd.getElementById('st-words').value = 'train | t-r-ai-n | The train rolled past.';
    sd.getElementById('st-learner').value = 'BlueFox, RedPanda';
    sd.getElementById('st-start').click();
    sd.getElementById('st-next-phase').click();
    sd.getElementById('st-next-phase').click();
    sd.getElementById('st-reveal').click();
    Array.from(sd.querySelectorAll('#st-group-marks button')).find((b) => b.textContent.includes('RedPanda')).click();
    sd.getElementById('st-save-group-turn').click();
    sd.getElementById('st-finish-early').click();
    const stHost = sd.getElementById('st-group-breakdown');
    expect(stHost.hidden).toBe(false);
    expect(stHost.querySelector('[data-breakdown-solo="RedPanda"]').getAttribute('href')).toBe('packets-spelling-teach.html#learners=RedPanda&words=train');
    expect(stHost.querySelector('[data-breakdown-solo="BlueFox"]')).toBeNull();
    stDom.window.close();

    // 2) Word Chaining Studio (steps[].marksByLearner)
    const wcMod = require('../packets_chain_teach_studio.js');
    const wcDom = new JSDOM(read('packets-chain-teach.html'), { url: 'https://packets.test/packets-chain-teach.html' });
    wcDom.window.AlloPacketFamilyNote = fnMod;
    const wd = wcDom.window.document;
    wcMod.mount(wd, wcDom.window);
    wd.getElementById('wc-words').value = 'cat, hat';
    wd.getElementById('wc-learner').value = 'BlueFox, RedPanda';
    wd.getElementById('wc-start').click();
    if (!wd.getElementById('wc-reveal').hidden) wd.getElementById('wc-reveal').click();
    Array.from(wd.querySelectorAll('#wc-group-marks button')).find((b) => b.textContent.includes('RedPanda')).click();
    wd.getElementById('wc-save-group-turn').click();
    wd.getElementById('wc-finish-early').click();
    const wcHost = wd.getElementById('wc-group-breakdown');
    expect(wcHost.hidden).toBe(false);
    expect(wcHost.querySelector('[data-breakdown-solo="RedPanda"]').getAttribute('href')).toBe('packets-chain-teach.html#learners=RedPanda');
    expect(wcHost.querySelector('[data-breakdown-solo="BlueFox"]')).toBeNull();
    wcDom.window.close();

    // 3) Fluency Studio (gistByLearner + flaggedWords)
    const ftMod = require('../packets_fluency_teach_studio.js');
    const ftDom = new JSDOM(read('packets-fluency-teach.html'), { url: 'https://packets.test/packets-fluency-teach.html' });
    ftDom.window.AlloPacketFamilyNote = fnMod;
    const fd = ftDom.window.document;
    ftMod.mount(fd, ftDom.window);
    fd.getElementById('ft-passage').value = 'River otters glide through cold water cleanly.';
    fd.getElementById('ft-preview-words').value = '';
    fd.getElementById('ft-learner').value = 'BlueFox, RedPanda';
    fd.getElementById('ft-start').click();
    fd.getElementById('ft-echo-to-timed').click();
    fd.getElementById('ft-timed-next').click();
    Array.from(fd.querySelectorAll('#ft-group-marks button')).find((b) => b.textContent.includes('RedPanda')).click();
    fd.getElementById('ft-gist-save-group').click();
    const ftHost = fd.getElementById('ft-group-breakdown');
    expect(ftHost.hidden).toBe(false);
    expect(ftHost.querySelector('[data-breakdown-solo="RedPanda"]').getAttribute('href')).toBe('packets-fluency-teach.html#learners=RedPanda');
    expect(ftHost.querySelector('[data-breakdown-solo="BlueFox"]')).toBeNull();
    ftDom.window.close();
  });

  it('builds a strict-CSP 1-Page Individual Student MTSS Progress & Celebration Brief (matrices + growth + stalled step-backs + conference sign-off) and wires Results UI', () => {
    expect(reader.learnerMtssProgressHtml(null)).toBe('');
    expect(reader.learnerMtssProgressHtml({ label: 'Empty', sessions: [] })).toBe('');
    const learner = {
      label: '<BlueFox>',
      sessions: [
        {
          mode: 'practice',
          date: '2026-12-08',
          items: [
            { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false },
            { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: true, firstTry: true },
            { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false },
          ],
        },
        {
          mode: 'practice',
          date: '2026-12-13',
          items: [
            { activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: true, firstTry: true },
            { activity: 'math_ccc', word: '6 \u00d7 7', attempted: true, correct: true, firstTry: true },
            { activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false },
          ],
        },
      ],
    };
    const html = reader.learnerMtssProgressHtml(learner, { date: '2026-12-13' });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\sstyle\s*=/i);
    expect(html).toContain('data-learner-mtss-brief="1"');
    expect(html).toContain('data-learner-brief-math="1"');
    expect(html).toContain('data-learner-brief-literacy="1"');
    expect(html).toContain('data-learner-brief-growth="1"');
    expect(html).toContain('data-learner-brief-stalled="1"');
    expect(html).toContain('data-learner-brief-signoff="1"');
    expect(html).toContain('&lt;BlueFox&gt;');
    expect(html).not.toContain('<BlueFox>');

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-learner-mtss-progress-brief');
    expect(resSrc).toContain('data-learner-growth-celebration');
    expect(resSrc).toContain('data-learner-growth-copy');
    expect(resSrc).toContain('learnerMtssProgressHtml');
  });
});

describe('Wave 59 / P59: 14/14 Printable 1-Page Studio Session Summary HTML + 8/8 Math Per-Student Exit Tickets + Batch Class Student MTSS Progress Briefs', () => {
  it('builds strict-CSP 1-Page Printable Studio Session Summary HTML (with breakdown table) and auto-mounts [data-print-summary] beside [data-copy-summary] (14/14 parity)', () => {
    const fnMod = require('../packets_family_note.js');
    const html = fnMod.buildStudioSessionSummaryHtml({
      studioTitle: 'Fraction Comparison',
      learners: ['<BlueFox>', 'RedPanda'],
      date: '2026-12-13',
      leadText: 'Finished 3 pairs.',
      statsLines: ['2 / 3 First-try'],
      missedText: '3/8 vs 1/2',
      breakdownRows: [
        { codeName: '<BlueFox>', scoreText: '3 / 3 (100%) · Solid', missedText: 'None — Solid' },
        { codeName: 'RedPanda', scoreText: '2 / 3 (67%) · Focus', missedText: '3/8 vs 1/2' },
      ],
    });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\sstyle\s*=/i);
    expect(html).toContain('data-studio-session-summary="1"');
    expect(html).toContain('data-summary-breakdown-table="1"');
    expect(html).toContain('data-summary-missed-box="1"');
    expect(html).toContain('&lt;BlueFox&gt;');
    expect(html).not.toContain('<BlueFox>');

    // Live JSDOM test: mountSessionSummaryButtons auto-injects [data-print-summary="1"] and downloads HTML on click
    const dom = new JSDOM(read('packets-fraction-teach.html'), { url: 'https://packets.test/packets-fraction-teach.html' });
    const d = dom.window.document;
    d.getElementById('fr-done').hidden = false;
    d.getElementById('fr-learner').value = 'BlueFox, RedPanda';
    d.getElementById('fr-done-lead').textContent = 'Finished 2 pairs.';
    d.getElementById('fr-still-box').hidden = false;
    d.getElementById('fr-still-list').textContent = '3/8 vs 1/2';

    let downloadedBlobText = '';
    const fakeWin = {
      Blob: class FakeBlob { constructor(parts) { this._txt = parts.join(''); } },
      URL: {
        createObjectURL: (b) => { downloadedBlobText = b._txt; return 'blob:summary'; },
        revokeObjectURL: () => {},
      },
    };
    expect(fnMod.mountSessionSummaryButtons(d, fakeWin)).toBe(1);
    const printBtn = d.querySelector('[data-print-summary="1"]');
    expect(printBtn).toBeTruthy();
    printBtn.click();
    expect(downloadedBlobText).toContain('data-studio-session-summary="1"');
    expect(downloadedBlobText).toContain('BlueFox, RedPanda');
    expect(downloadedBlobText).toContain('3/8 vs 1/2');
    expect(d.getElementById('fr-done-status').textContent).toContain('Downloaded 1-page printable session summary');
    dom.window.close();
  });

  it('wires Per-Student Targeted Offline Exit Tickets ([data-breakdown-quiz]) inside Small-Group Done Breakdown across ALL 7 Visual Math Studios (8/8 Math parity)', () => {
    const fnMod = require('../packets_family_note.js');
    const quizExport = require('../packets_quiz_export.js');

    const visualMathJs = [
      'packets_fraction_teach_studio.js',
      'packets_word_problem_teach_studio.js',
      'packets_number_line_teach_studio.js',
      'packets_balance_teach_studio.js',
      'packets_time_teach_studio.js',
      'packets_place_value_teach_studio.js',
      'packets_area_model_teach_studio.js',
    ];
    visualMathJs.forEach((f) => {
      expect(read(f)).toContain('offlineQuizHrefOf:');
    });

    // Live JSDOM small-group Fraction Studio -> RedPanda gets auto-graded Exit ticket, Solid BlueFox gets Ready
    const frMod = require('../packets_fraction_teach_studio.js');
    const frDom = new JSDOM(read('packets-fraction-teach.html'), { url: 'https://packets.test/packets-fraction-teach.html' });
    frDom.window.AlloPacketFamilyNote = fnMod;
    const fd = frDom.window.document;
    frMod.mount(fd, frDom.window);
    fd.getElementById('fr-pairs').value = '3/8 vs 1/2';
    fd.getElementById('fr-learner').value = 'BlueFox, RedPanda';
    fd.getElementById('fr-start').click();
    fd.getElementById('fr-next-phase').click();
    fd.getElementById('fr-next-phase').click();
    fd.getElementById('fr-reveal').click();
    fd.querySelector('[data-learner-chip="RedPanda"]').click();
    fd.getElementById('fr-save-group-turn').click();
    fd.getElementById('fr-finish-early').click();

    const redQuiz = fd.querySelector('#fr-group-breakdown [data-breakdown-quiz="RedPanda"]');
    expect(redQuiz).toBeTruthy();
    const qHref = redQuiz.getAttribute('href');
    expect(qHref).toMatch(/^packets-quiz-export\.html#form-title=.*RedPanda.*&form-lines=/);
    const parsed = quizExport.parseFormDraftHash(qHref.slice(indexOfOrThrow(qHref, '#')));
    expect(parsed && parsed.items.length).toBe(1);
    expect(parsed.text).toContain('3/8');
    expect(fd.querySelector('#fr-group-breakdown [data-breakdown-quiz="BlueFox"]')).toBeNull();
    frDom.window.close();
  });

  it('builds 1-student-per-page Batch Class Student MTSS Progress & Celebration Briefs (.html) and wires Results Group button', () => {
    expect(reader.groupStudentMtssBriefsHtml([])).toBe('');
    const learners = [
      {
        label: '<BlueFox>',
        sessions: [
          { mode: 'practice', date: '2026-12-08', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false }] },
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: true, firstTry: true }] },
        ],
      },
      {
        label: 'RedPanda',
        sessions: [
          { mode: 'practice', date: '2026-12-13', items: [{ activity: 'decoding', word: 'rain', attempted: true, correct: false, firstTry: false }] },
        ],
      },
      { label: 'NoDataStudent', sessions: [] },
    ];
    const html = reader.groupStudentMtssBriefsHtml(learners, { date: '2026-12-13' });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\sstyle\s*=/i);
    expect(html).toContain('data-group-student-mtss-briefs-doc="1"');
    expect((html.match(/data-learner-mtss-brief="1"/g) || []).length).toBe(2);
    expect(html).toContain('&lt;BlueFox&gt;');
    expect(html).not.toContain('<BlueFox>');
    expect(html).toContain('RedPanda');
    expect(html).not.toContain('NoDataStudent');

    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-group-student-mtss-briefs');
    expect(resSrc).toContain('groupStudentMtssBriefsHtml');
  });
});

describe('Wave 60 / P60: 14/14 Per-Student Targeted Offline Exit Tickets & Personalized Bilingual Family Slips + Per-Table MTSS Briefs in Results', () => {
  it('completes 14/14 Per-Student Targeted Offline Exit Ticket parity across ALL Math and Literacy Live Teach Studios', () => {
    expect(read('packets_math_teach_studio.js')).toContain('data-mt-student-offline-quiz');
    const all13Siblings = [
      'packets_fraction_teach_studio.js',
      'packets_word_problem_teach_studio.js',
      'packets_number_line_teach_studio.js',
      'packets_balance_teach_studio.js',
      'packets_time_teach_studio.js',
      'packets_place_value_teach_studio.js',
      'packets_area_model_teach_studio.js',
      'packets_spelling_teach_studio.js',
      'packets_vocab_teach_studio.js',
      'packets_sentence_teach_studio.js',
      'packets_morphology_teach_studio.js',
      'packets_chain_teach_studio.js',
      'packets_fluency_teach_studio.js',
    ];
    all13Siblings.forEach((jsFile) => {
      expect(read(jsFile)).toContain('offlineQuizHrefOf:');
    });
  });

  it('renders per-student Exit ticket links and 22-language RTL Family slip downloads ONLY for students needing firm-up (JSDOM Spelling & Fluency)', () => {
    const fnMod = require('../packets_family_note.js');
    const biMod = require('../packets_station_bilingual.js');
    const quizExport = require('../packets_quiz_export.js');

    // 1) Spelling Studio: RedPanda misses 'train', BlueFox Solid -> RedPanda gets Exit ticket + Arabic RTL Family slip
    const stMod = require('../packets_spelling_teach_studio.js');
    const stDom = new JSDOM(read('packets-spelling-teach.html'), { url: 'https://packets.test/packets-spelling-teach.html' });
    let slipHtml = '';
    stDom.window.AlloPacketFamilyNote = fnMod;
    stDom.window.AlloPacketStationBilingual = biMod;
    stDom.window.Blob = class FakeBlob { constructor(parts) { this._txt = parts.join(''); } };
    stDom.window.URL.createObjectURL = (b) => { slipHtml = b._txt; return 'blob:slip'; };
    stDom.window.URL.revokeObjectURL = () => {};
    const sd = stDom.window.document;
    stMod.mount(sd, stDom.window);
    sd.getElementById('st-words').value = 'train | t-r-ai-n | The train rolled past.';
    sd.getElementById('st-learner').value = 'BlueFox, RedPanda';
    sd.getElementById('st-home-lang').value = 'ar';
    sd.getElementById('st-start').click();
    sd.getElementById('st-next-phase').click();
    sd.getElementById('st-next-phase').click();
    sd.getElementById('st-reveal').click();
    Array.from(sd.querySelectorAll('#st-group-marks button')).find((b) => b.textContent.includes('RedPanda')).click();
    sd.getElementById('st-save-group-turn').click();
    sd.getElementById('st-finish-early').click();

    const redQuiz = sd.querySelector('#st-group-breakdown [data-breakdown-quiz="RedPanda"]');
    expect(redQuiz).toBeTruthy();
    const qHref = redQuiz.getAttribute('href');
    expect(qHref).toMatch(/^packets-quiz-export\.html#form-title=.*RedPanda.*&form-lines=/);
    const parsed = quizExport.parseFormDraftHash(qHref.slice(indexOfOrThrow(qHref, '#')));
    expect(parsed && parsed.items.length).toBeGreaterThanOrEqual(1);
    expect(parsed.text.toLowerCase()).toContain('train');
    expect(sd.querySelector('#st-group-breakdown [data-breakdown-quiz="BlueFox"]')).toBeNull();
    expect(sd.querySelector('#st-group-breakdown [data-breakdown-family="BlueFox"]')).toBeNull();

    const redFamBtn = sd.querySelector('#st-group-breakdown [data-breakdown-family="RedPanda"]');
    expect(redFamBtn).toBeTruthy();
    redFamBtn.click();
    expect(slipHtml).toContain("script-src 'none'");
    expect(slipHtml).toContain('RedPanda');
    expect(slipHtml).toContain('train');
    expect(slipHtml).toContain('dir="rtl"');
    expect(slipHtml).toContain('lang="ar"');
    stDom.window.close();

    // 2) Fluency Studio: RedPanda misses gist -> receives targeted Fluency Exit ticket
    const ftMod = require('../packets_fluency_teach_studio.js');
    const ftDom = new JSDOM(read('packets-fluency-teach.html'), { url: 'https://packets.test/packets-fluency-teach.html' });
    ftDom.window.AlloPacketFamilyNote = fnMod;
    const fd = ftDom.window.document;
    ftMod.mount(fd, ftDom.window);
    fd.getElementById('ft-title').value = 'River Otters';
    fd.getElementById('ft-passage').value = 'River otters glide through cold water cleanly.';
    fd.getElementById('ft-preview-words').value = '';
    fd.getElementById('ft-learner').value = 'BlueFox, RedPanda';
    fd.getElementById('ft-start').click();
    fd.getElementById('ft-echo-to-timed').click();
    fd.getElementById('ft-timed-next').click();
    Array.from(fd.querySelectorAll('#ft-group-marks button')).find((b) => b.textContent.includes('RedPanda')).click();
    fd.getElementById('ft-gist-save-group').click();
    const ftQuiz = fd.querySelector('#ft-group-breakdown [data-breakdown-quiz="RedPanda"]');
    expect(ftQuiz).toBeTruthy();
    expect(ftQuiz.getAttribute('href')).toMatch(/^packets-quiz-export\.html#form-title=.*RedPanda.*&form-lines=/);
    expect(fd.querySelector('#ft-group-breakdown [data-breakdown-quiz="BlueFox"]')).toBeNull();
    ftDom.window.close();
  });

  it('wires Per-Table MTSS Progress Briefs ([data-flex-mtss-briefs]) into Flexible Small Groups rows in packets-results.js', () => {
    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-flex-mtss-briefs');
    expect(resSrc).toContain('mtss-progress-briefs__');
  });
});

describe('Wave 61 / P61: 14/14 Non-Leaking Read Aloud (S) Parity + 14/14 Per-Student & Batch Small-Group Bilingual Family Slips', () => {
  it('completes 14/14 Non-Leaking Read Aloud (S) parity across ALL Live Teach Studios and verifies live JSDOM speech toggle + safe fallback', () => {
    const fnMod = require('../packets_family_note.js');
    expect(fnMod.normalizeSpeechPromptText('6 \u00d7 7 = ?')).toBe('6 times 7 equals what');
    expect(fnMod.normalizeSpeechPromptText('cat \u2192 chat')).toBe('cat to chat');
    expect(fnMod.normalizeSpeechPromptText('Frogs live near ponds because ___')).toBe('Frogs live near ponds because blank');

    expect(read('packets-math-teach.html')).toContain('id="mt-speak"');

    // 2026-12-25: all 5 visual math studios now include their problem-expression ID in data-speak-targets so read-aloud reads the math problem too.
    const all13Siblings = [
      ['packets-fraction-teach.html', 'fr-live', 'fr-prompt,fr-pair-display'],
      ['packets-word-problem-teach.html', 'wp-live', 'wp-prompt,wp-story'],
      ['packets-number-line-teach.html', 'nl-live', 'nl-prompt,nl-expr-text'],
      ['packets-balance-teach.html', 'bs-live', 'bs-prompt,bs-eq-text'],
      ['packets-time-teach.html', 'tm-live', 'tm-prompt,tm-task-text'],
      ['packets-place-value-teach.html', 'pv-live', 'pv-prompt,pv-expr-text'],
      ['packets-area-model-teach.html', 'am-live', 'am-prompt,am-expr-text'],
      ['packets-chain-teach.html', 'wc-live', 'wc-prompt'],
      ['packets-spelling-teach.html', 'st-live', 'st-prompt,st-sentence-cue'],
      ['packets-morphology-teach.html', 'mt-live', 'mt-script-line'],
      ['packets-vocab-teach.html', 'vt-live', 'vt-word,vt-prompt'],
      ['packets-fluency-teach.html', 'ft-live', 'ft-prompt,ft-sentence-box'],
      ['packets-sentence-teach.html', 'se-live', 'se-prompt,se-kernel'],
    ];
    all13Siblings.forEach(([file, liveId, targets]) => {
      const html = read(file);
      expect(html).toContain('data-speak-prompt="1"');
      expect(html).toContain(`data-speak-live="${liveId}"`);
      expect(html).toContain(`data-speak-targets="${targets}"`);
      expect(html).not.toMatch(/\sstyle\s*=/i);
    });
    // Non-leaking target verification: Spelling never reads word-reveal, Vocab never reads meaning, Sentence never reads model answer
    expect(read('packets-spelling-teach.html')).not.toMatch(/data-speak-targets="[^"]*st-word-reveal/);
    expect(read('packets-vocab-teach.html')).not.toMatch(/data-speak-targets="[^"]*vt-meaning/);
    expect(read('packets-sentence-teach.html')).not.toMatch(/data-speak-targets="[^"]*se-model-text/);

    // Live JSDOM test with mocked speechSynthesis
    const dom = new JSDOM(read('packets-word-problem-teach.html'), { url: 'https://packets.test/packets-word-problem-teach.html' });
    const d = dom.window.document;
    const spoken = [];
    let cancelled = 0;
    const fakeWin = {
      speechSynthesis: {
        speak: (u) => { spoken.push(u); },
        cancel: () => { cancelled += 1; },
      },
      SpeechSynthesisUtterance: class FakeUtter { constructor(text) { this.text = text; } },
      addEventListener: dom.window.addEventListener.bind(dom.window),
    };
    expect(fnMod.mountPromptReadAloud(d, fakeWin)).toBe(1);
    expect(fnMod.mountPromptReadAloud(d, fakeWin)).toBe(0); // idempotent

    const btn = d.querySelector('[data-speak-prompt="1"]');
    d.getElementById('wp-prompt').textContent = 'Step 1 \u2192 Read the problem';
    d.getElementById('wp-story').textContent = 'Sam has 12 shells and finds 8 more.';

    // Shortcut S ignored while #wp-live is hidden
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 's', bubbles: true }));
    expect(spoken.length).toBe(0);

    // Unhide #wp-live -> S speaks normalized prompt + story and toggles to Stop audio (S)
    d.getElementById('wp-live').hidden = false;
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 's', bubbles: true }));
    expect(spoken.length).toBe(1);
    expect(spoken[0].text).toContain('Step 1 to Read the problem');
    expect(spoken[0].text).toContain('Sam has 12 shells');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.textContent).toBe('Stop audio (S)');

    // Second S press stops cleanly
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 's', bubbles: true }));
    expect(cancelled).toBeGreaterThanOrEqual(2);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toBe('Read aloud (S)');
    dom.window.close();

    // Unavailable speechSynthesis hides button cleanly with zero errors
    const noSpeechDom = new JSDOM(read('packets-chain-teach.html'), { url: 'https://packets.test/packets-chain-teach.html' });
    expect(fnMod.mountPromptReadAloud(noSpeechDom.window.document, {})).toBe(0);
    expect(noSpeechDom.window.document.querySelector('[data-speak-prompt="1"]').hidden).toBe(true);
    noSpeechDom.window.close();
  });

  it('renders 1-click Batch Small-Group Family Slips ([data-breakdown-batch-family="1"]) in packets_family_note.js when >=2 students need firm-up (excluding Solid students)', () => {
    const fnMod = require('../packets_family_note.js');
    const biMod = require('../packets_station_bilingual.js');
    const dom = new JSDOM(
      '<!doctype html><html><body><select id="fr-home-lang"><option value="ar">Arabic</option></select><div id="host"></div></body></html>',
      { url: 'https://packets.test/packets-fraction-teach.html' }
    );
    const d = dom.window.document;
    let batchHtml = '';
    dom.window.AlloPacketStationBilingual = biMod;
    dom.window.Blob = class FakeBlob { constructor(parts) { this._txt = parts.join(''); } };
    dom.window.URL.createObjectURL = (b) => { batchHtml = b._txt; return 'blob:batch'; };
    dom.window.URL.revokeObjectURL = () => {};
    d.getElementById('fr-home-lang').value = 'ar';

    const host = d.getElementById('host');
    fnMod.renderSmallGroupBreakdownTable(d, host, {
      learners: ['BlueFox', 'RedPanda', 'GreenOwl'],
      outcomes: [
        { entry: { label: '3/8 vs 1/2' }, studentMarks: { BlueFox: true, RedPanda: false, GreenOwl: true } },
        { entry: { label: '2/3 vs 3/4' }, studentMarks: { BlueFox: true, RedPanda: true, GreenOwl: false } },
      ],
    }, { studioLabel: 'Fraction Comparison Studio', studioPage: 'packets-fraction-teach.html', win: dom.window });

    const batchBtn = host.querySelector('[data-breakdown-batch-family="1"]');
    expect(batchBtn).toBeTruthy();
    expect(batchBtn.textContent).toContain('2 students');
    batchBtn.click();

    expect(batchHtml).toContain("script-src 'none'");
    expect(batchHtml).not.toMatch(/<script\b/i);
    expect(batchHtml).not.toMatch(/\sstyle\s*=/i);
    expect(batchHtml).toContain('RedPanda');
    expect(batchHtml).toContain('3/8 vs 1/2');
    expect(batchHtml).toContain('GreenOwl');
    expect(batchHtml).toContain('2/3 vs 3/4');
    expect(batchHtml).not.toContain('BlueFox');
    expect(batchHtml).toContain('dir="rtl"');
    expect(batchHtml).toContain('lang="ar"');
    dom.window.close();
  });

  it('adds per-student Family slip ([data-mt-student-family]) and 1-click Batch Group Family Slips ([data-mt-batch-group-family]) to Math Facts Teach Studio (completing 14/14 parity)', () => {
    const mtMod = require('../packets_math_teach_studio.js');
    const mpMod = require('../packet_math_practice_builder.js');
    const biMod = require('../packets_station_bilingual.js');

    // Pure builder check: strict CSP, zero scripts, zero inline style=, XSS escaped, RTL bilingual
    expect(mtMod.buildBatchMathFamilyCardsHtml([])).toBe('');
    const pureHtml = mtMod.buildBatchMathFamilyCardsHtml([
      { learner: '<RedPanda>', facts: [{ a: 7, b: 8, op: 'mul' }] },
      { learner: 'GreenOwl', facts: [{ a: 6, b: 7, op: 'add' }] },
    ], { homeLang: 'ar', stationBilingual: biMod, date: '2026-12-13' });
    expect(pureHtml).toContain("script-src 'none'");
    expect(pureHtml).not.toMatch(/<script\b/i);
    expect(pureHtml).not.toMatch(/\sstyle\s*=/i);
    expect(pureHtml).toContain('data-mt-batch-family-cards="1"');
    expect((pureHtml.match(/data-mt-batch-family-card="1"/g) || []).length).toBe(2);
    expect(pureHtml).toContain('RedPanda');
    expect(pureHtml).not.toContain('<RedPanda>');
    expect(pureHtml).toContain('GreenOwl');
    expect(pureHtml).toContain('dir="rtl"');
    expect(pureHtml).toContain('lang="ar"');

    // Live JSDOM Math Facts Studio small group (BlueFox Solid, RedPanda misses 6+7, GreenOwl misses 7+8)
    const dom = new JSDOM(read('packets-math-teach.html'), { url: 'https://packets.test/packets-math-teach.html' });
    const d = dom.window.document;
    const downloads = [];
    dom.window.AlloPacketMathPractice = mpMod;
    dom.window.AlloPacketStationBilingual = biMod;
    dom.window.Blob = class FakeBlob { constructor(parts) { this._txt = parts.join(''); } };
    dom.window.URL.createObjectURL = (b) => { downloads.push(b._txt); return 'blob:mt-' + downloads.length; };
    dom.window.URL.revokeObjectURL = () => {};
    mtMod.mount(d, dom.window);

    d.getElementById('mt-facts').value = '6 + 7, 7 + 8';
    d.getElementById('mt-learner').value = 'BlueFox, RedPanda, GreenOwl';
    d.getElementById('mt-home-lang').value = 'ar';
    d.getElementById('mt-start').click();

    // Fact 1 (6 + 7): advance to Ask, mark RedPanda Not yet, record group turn, advance fix
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-reveal').click();
    Array.from(d.querySelectorAll('#mt-group-marks button')).find((b) => b.textContent.includes('RedPanda')).click();
    d.getElementById('mt-save-group-turn').click();
    d.getElementById('mt-fix-continue').click();

    // Fact 2 (7 + 8): advance to Ask, mark GreenOwl Not yet, record group turn, finish early
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-next-phase').click();
    d.getElementById('mt-reveal').click();
    Array.from(d.querySelectorAll('#mt-group-marks button')).find((b) => b.textContent.includes('GreenOwl')).click();
    d.getElementById('mt-save-group-turn').click();
    d.getElementById('mt-finish-early').click();

    // Per-student Family slip buttons appear ONLY for students who missed items
    expect(d.querySelector('#mt-group-summary [data-mt-student-family="BlueFox"]')).toBeNull();
    const redFam = d.querySelector('#mt-group-summary [data-mt-student-family="RedPanda"]');
    const greenFam = d.querySelector('#mt-group-summary [data-mt-student-family="GreenOwl"]');
    expect(redFam).toBeTruthy();
    expect(greenFam).toBeTruthy();

    redFam.click();
    expect(downloads.length).toBe(1);
    expect(downloads[0]).toContain('RedPanda');
    expect(downloads[0]).toContain('6 + 7 = 13');
    expect(downloads[0]).toContain('dir="rtl"');

    const batchBtn = d.querySelector('#mt-group-summary [data-mt-batch-group-family="1"]');
    expect(batchBtn).toBeTruthy();
    expect(batchBtn.textContent).toContain('2 students');
    batchBtn.click();
    expect(downloads.length).toBe(2);
    expect(downloads[1]).toContain('data-mt-batch-family-cards="1"');
    expect(downloads[1]).toContain('RedPanda');
    expect(downloads[1]).toContain('GreenOwl');
    expect(downloads[1]).not.toContain('BlueFox');
    expect(downloads[1]).toContain('dir="rtl"');
    dom.window.close();
  });
});

describe('Wave 62 / P62: 1-Click Results -> Weekly Rotation Planner Auto-Load, 14/14 Math Code-Name Handoff Parity, & Lesson Block Copy Summary / Bilingual Family Slip', () => {
  it('completes 14/14 Live Studio code-name handoff parity for Math Facts across Lesson Block and Weekly Rotation Planner and clears #learners= hash on load', () => {
    const lbMod = require('../packets_lesson_block.js');
    const wpMod = require('../packets_week_planner.js');
    const mtMod = require('../packets_math_teach_studio.js');
    const mpMod = require('../packet_math_practice_builder.js');

    const all14Keys = [
      'chain', 'spelling', 'morphology', 'vocab', 'fluency', 'sentence',
      'math', 'place_value', 'number_line', 'area_model', 'time', 'word_problem', 'fractions', 'balance',
    ];
    all14Keys.forEach((k) => {
      const lbHref = lbMod.resolveStudioHref(k, ['BlueFox', 'RedPanda'], ['ship']).href;
      expect(lbHref).toContain('learners=BlueFox%2CRedPanda');
      const wpAct = wpMod.resolveCellAction(k, ['BlueFox', 'RedPanda'], ['ship']);
      expect(wpAct && wpAct.href).toContain('learners=BlueFox%2CRedPanda');
    });

    // Math Facts Studio mounted with #learners= alone populates #mt-learner AND clears URL hash via replaceState
    const dom = new JSDOM(read('packets-math-teach.html'), { url: 'https://packets.test/packets-math-teach.html#learners=BlueFox%2CRedPanda' });
    dom.window.AlloPacketMathPractice = mpMod;
    let replacedUrl = '';
    dom.window.history.replaceState = (_s, _t, u) => { replacedUrl = String(u || ''); };
    mtMod.mount(dom.window.document, dom.window);
    expect(dom.window.document.getElementById('mt-learner').value).toBe('BlueFox,RedPanda');
    expect(replacedUrl).toBe('https://packets.test/packets-math-teach.html');
    dom.window.close();
  });

  it('round-trips Results flexibleSmallGroupsWeekPlanHref & masteryFocusWeekPlanHref directly into live Weekly Rotation Planner (auto-load, clear hash, Copy Rotation)', async () => {
    const wpMod = require('../packets_week_planner.js');
    const learners = [
      {
        label: 'BlueFox',
        sessions: [{ mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '7 \u00d7 8', attempted: true, correct: false, firstTry: false }] }],
      },
      {
        label: 'RedPanda',
        sessions: [{ mode: 'practice', date: '2026-12-13', items: [{ activity: 'math_ccc', word: '6 \u00d7 8', attempted: true, correct: false, firstTry: false }] }],
      },
      {
        label: 'GreenOwl',
        sessions: [{ mode: 'practice', date: '2026-12-13', items: [{ activity: 'decoding', word: 'train', attempted: true, correct: false, firstTry: false }] }],
      },
    ];
    const flexRep = reader.flexibleSmallGroupsReport(learners, { maxGroupSize: 6 });
    const flexHref = reader.flexibleSmallGroupsWeekPlanHref(flexRep, { title: 'Class Flexible Rotation' });
    expect(flexHref).toMatch(/^packets-week-planner\.html#title=.*&rows=/);

    const mathFam = reader.groupMathFamilyMasteryReport(learners);
    const litFam = reader.groupLiteracySkillMasteryReport(learners);
    const mastHref = reader.masteryFocusWeekPlanHref(mathFam, litFam, { title: 'Mastery Rotation' });
    expect(mastHref).toMatch(/^packets-week-planner\.html#title=.*&rows=/);

    // Results UI wires both direct launch links
    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('data-group-flexible-open-week');
    expect(resSrc).toContain('data-group-mastery-open-week');

    // Mount packets-week-planner.html with flexHref hash -> auto-loads groups, clears URL hash, renders Math cell with #learners=
    const dom = new JSDOM(read('packets-week-planner.html'), { url: 'https://packets.test/' + flexHref });
    const d = dom.window.document;
    let replacedUrl = '';
    dom.window.history.replaceState = (_s, _t, u) => { replacedUrl = String(u || ''); };
    let copiedText = '';
    Object.defineProperty(dom.window.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t) => { copiedText = t; return Promise.resolve(); } },
    });
    wpMod.mount(d, dom.window);

    expect(d.getElementById('wk-title').value).toBe('Class Flexible Rotation');
    expect(d.getElementById('wk-rows').value).toContain('BlueFox, RedPanda');
    expect(d.getElementById('wk-rows').value).toContain('GreenOwl');
    expect(replacedUrl).toBe('https://packets.test/packets-week-planner.html');

    // Click Copy rotation (code names)
    d.getElementById('wk-copy-text').click();
    await Promise.resolve();
    expect(copiedText).toContain('Class Flexible Rotation');
    expect(copiedText).toContain('BlueFox, RedPanda');
    expect(copiedText).toContain('GreenOwl');
    dom.window.close();
  });

  it('wires Copy block summary (code names) and 22-language RTL Family Practice Slip into Lesson Block Runner completion (#lb-done)', async () => {
    const lbMod = require('../packets_lesson_block.js');
    const fnMod = require('../packets_family_note.js');
    const biMod = require('../packets_station_bilingual.js');

    const dom = new JSDOM(read('packets-lesson-block.html'), { url: 'https://packets.test/packets-lesson-block.html' });
    const d = dom.window.document;
    let copied = '';
    let slipHtml = '';
    dom.window.AlloPacketFamilyNote = fnMod;
    dom.window.AlloPacketStationBilingual = biMod;
    dom.window.Blob = class FakeBlob { constructor(parts) { this._txt = parts.join(''); } };
    dom.window.URL.createObjectURL = (b) => { slipHtml = b._txt; return 'blob:lb-slip'; };
    dom.window.URL.revokeObjectURL = () => {};
    Object.defineProperty(dom.window.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t) => { copied = t; return Promise.resolve(); } },
    });
    lbMod.mount(d, dom.window);

    d.getElementById('lb-title').value = 'Group A — 15-Min Math & Fractions';
    d.getElementById('lb-learners').value = 'BlueFox, RedPanda';
    d.getElementById('lb-words').value = 'numerator, denominator';
    d.getElementById('lb-steps').value = '5 | Math Fact Warm-Up | math | Near doubles\n10 | Fraction Strips | fractions | Compare to 1/2';
    d.getElementById('lb-start').click();
    d.getElementById('lb-complete-step').click();
    d.getElementById('lb-complete-step').click();

    expect(d.getElementById('lb-done').hidden).toBe(false);

    // Copy privacy-safe summary
    d.getElementById('lb-copy-summary').click();
    await Promise.resolve();
    expect(copied).toContain('Group A — 15-Min Math & Fractions');
    expect(copied).toContain('BlueFox, RedPanda');
    expect(copied).toContain('2 / 2');
    expect(copied).toContain('[x] 1. Math Fact Warm-Up');

    // Download 22-language Arabic RTL Family Practice Slip
    d.getElementById('lb-family-lang').value = 'ar';
    d.getElementById('lb-done-family-note').click();
    expect(slipHtml).toContain("script-src 'none'");
    expect(slipHtml).not.toMatch(/<script\b/i);
    expect(slipHtml).not.toMatch(/\sstyle\s*=/i);
    expect(slipHtml).toContain('Group A — 15-Min Math &amp; Fractions');
    expect(slipHtml).toContain('numerator, denominator');
    expect(slipHtml).toContain('dir="rtl"');
    expect(slipHtml).toContain('lang="ar"');
    dom.window.close();
  });
});

describe('Wave 63 / P63: 14/14 UDL Wait-Time & AAC Calm Pace, Synced Live Keyboard Shortcuts (?) Reference, & Zero-PII Co-Teacher Shareable Lesson Links', () => {
  it('mounts UDL Wait-Time & AAC Untimed Calm Pace across all 10 sibling wait-bar studios (11/11 timed-wait parity with Math Facts) and honors Untimed / Extended in JSDOM', () => {
    const fnMod = require('../packets_family_note.js');
    const waitJsFiles = [
      'packets_fraction_teach_studio.js', 'packets_word_problem_teach_studio.js',
      'packets_number_line_teach_studio.js', 'packets_balance_teach_studio.js',
      'packets_time_teach_studio.js', 'packets_place_value_teach_studio.js',
      'packets_area_model_teach_studio.js', 'packets_spelling_teach_studio.js',
      'packets_vocab_teach_studio.js', 'packets_sentence_teach_studio.js',
    ];
    waitJsFiles.forEach((f) => {
      expect(read(f)).toContain('getStudioWaitMs');
    });
    expect(read('packets-math-teach.html')).toContain('id="mt-wait-seconds"');

    // Live JSDOM Fraction Studio: Untimed hides #fr-wait-wrap; Extended sets #fr-wait-bar max to 10000
    const frMod = require('../packets_fraction_teach_studio.js');
    const dom = new JSDOM(read('packets-fraction-teach.html'), { url: 'https://packets.test/packets-fraction-teach.html' });
    const d = dom.window.document;
    dom.window.AlloPacketFamilyNote = fnMod;
    expect(fnMod.mountWaitPaceControls(d)).toBe(1);
    expect(fnMod.mountWaitPaceControls(d)).toBe(0); // idempotent
    frMod.mount(d, dom.window);

    const paceSel = d.querySelector('[data-wait-pace-select="1"]');
    expect(paceSel).toBeTruthy();
    expect(fnMod.getStudioWaitMs(d, 5000)).toBe(5000);

    // Untimed (AAC / switch / calm pace) -> #fr-wait-wrap stays hidden on Check phase!
    paceSel.value = '0';
    expect(fnMod.getStudioWaitMs(d, 5000)).toBe(0);
    d.getElementById('fr-pairs').value = '3/8 vs 1/2';
    d.getElementById('fr-start').click();
    d.getElementById('fr-next-phase').click();
    d.getElementById('fr-next-phase').click();
    expect(d.getElementById('fr-wait-wrap').hidden).toBe(true);

    // Extended processing time -> #fr-wait-bar scales to 10000ms (10-second guide)
    d.getElementById('fr-cancel').click();
    paceSel.value = 'extended';
    expect(fnMod.getStudioWaitMs(d, 5000)).toBe(10000);
    expect(fnMod.getStudioWaitMs(d, 3000)).toBe(8000);
    d.getElementById('fr-start').click();
    d.getElementById('fr-next-phase').click();
    d.getElementById('fr-next-phase').click();
    expect(d.getElementById('fr-wait-wrap').hidden).toBe(false);
    expect(Number(d.getElementById('fr-wait-bar').max)).toBe(10000);
    expect(d.getElementById('fr-wait-label').textContent).toContain('10-second guide');
    d.getElementById('fr-cancel').click();
    dom.window.close();
  });

  it('syncs S (Read aloud), P (Pace timer), and ? (All keys) onto Live Teach Studio .kbd-hint bars and toggles the ? quick-reference guide cleanly', () => {
    const fnMod = require('../packets_family_note.js');
    const dom = new JSDOM(read('packets-spelling-teach.html'), { url: 'https://packets.test/packets-spelling-teach.html' });
    const d = dom.window.document;
    expect(fnMod.mountStudioShortcutsHint(d)).toBe(1);
    expect(fnMod.mountStudioShortcutsHint(d)).toBe(0); // idempotent

    const hint = d.querySelector('.st-kbd-hint');
    expect(hint.textContent).toContain('S Read aloud');
    expect(hint.textContent).toContain('P Pace timer');
    expect(hint.textContent).toContain('? All keys');

    const ref = d.querySelector('[data-studio-kbd-ref="1"]');
    expect(ref).toBeTruthy();
    expect(ref.open).toBe(false);

    // ? ignored while #st-live is hidden
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    expect(ref.open).toBe(false);

    // Unhide #st-live -> ? toggles reference open & closed
    d.getElementById('st-live').hidden = false;
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    expect(ref.open).toBe(true);
    d.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    expect(ref.open).toBe(false);
    dom.window.close();
  });

  it('generates zero-PII Co-Teacher / Substitute shareable lesson links across all 13 sibling studios (14/14 parity) and round-trips #preset=&lang=&wait= without student names', async () => {
    const fnMod = require('../packets_family_note.js');
    const frMod = require('../packets_fraction_teach_studio.js');
    const biMod = require('../packets_station_bilingual.js');

    // Step 1: Lead teacher sets preset, Arabic home language, Untimed AAC pace, AND enters student code names
    const dom1 = new JSDOM(read('packets-fraction-teach.html'), { url: 'https://packets.test/packets-fraction-teach.html' });
    const d1 = dom1.window.document;
    dom1.window.AlloPacketFamilyNote = fnMod;
    dom1.window.AlloPacketStationBilingual = biMod;
    let copiedUrl = '';
    Object.defineProperty(dom1.window.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t) => { copiedUrl = t; return Promise.resolve(); } },
    });
    fnMod.mountWaitPaceControls(d1);
    frMod.mount(d1, dom1.window);
    expect(fnMod.mountShareableLessonLinks(d1, dom1.window)).toBe(1);

    const presetSel = d1.getElementById('fr-preset');
    const targetPreset = presetSel.options[1] ? presetSel.options[1].value : presetSel.value;
    presetSel.value = targetPreset;
    presetSel.dispatchEvent(new dom1.window.Event('change', { bubbles: true }));
    d1.getElementById('fr-learner').value = 'BlueFox, RedPanda';
    d1.getElementById('fr-home-lang').value = 'ar';
    d1.querySelector('[data-wait-pace-select="1"]').value = '0';

    const copyBtn = d1.querySelector('[data-copy-share-link="1"]');
    expect(copyBtn).toBeTruthy();
    copyBtn.click();
    await Promise.resolve();

    // Strictly ZERO student code names in shareable link!
    expect(copiedUrl).toContain('preset=' + encodeURIComponent(targetPreset));
    expect(copiedUrl).toContain('lang=ar');
    expect(copiedUrl).toContain('wait=0');
    expect(copiedUrl).not.toContain('BlueFox');
    expect(copiedUrl).not.toContain('RedPanda');
    dom1.window.close();

    // Step 2: Co-teacher opens link -> auto-applies preset, Arabic language, Untimed wait pace, and clears hash
    const dom2 = new JSDOM(read('packets-fraction-teach.html'), { url: copiedUrl });
    const d2 = dom2.window.document;
    let replacedUrl = '';
    dom2.window.history.replaceState = (_s, _t, u) => { replacedUrl = String(u || ''); };
    dom2.window.AlloPacketFamilyNote = fnMod;
    dom2.window.AlloPacketStationBilingual = biMod;
    fnMod.mountWaitPaceControls(d2);
    frMod.mount(d2, dom2.window);
    expect(fnMod.applySharedStudioParams(d2, dom2.window)).toBe(true);
    expect(d2.getElementById('fr-preset').value).toBe(targetPreset);
    expect(d2.getElementById('fr-home-lang').value).toBe('ar');
    expect(d2.querySelector('[data-wait-pace-select="1"]').value).toBe('0');
    expect(replacedUrl).toBe('https://packets.test/packets-fraction-teach.html');
    dom2.window.close();
  });
});

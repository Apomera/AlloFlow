import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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
    const quiz = tw.document.querySelector('[data-try-di-quiz-facts="1"]');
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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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
    w.AlloPacketMathPractice = mathBuilder;
    w.AlloPacketStationBilingual = stationBilingual;
    w.AlloPacketHandoff = handoff;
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

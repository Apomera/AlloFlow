import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
const UNSAFE_SINKS = new RegExp(
  '\\b(' + ['inner' + 'HTML', 'outer' + 'HTML', 'insertAdjacent' + 'HTML', 'document\\.write', 'eval\\s*\\(', 'new\\s+Function'].join('|') + ')\\b',
);

require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const morphBank = require('../packets_morphology_bank.js');
globalThis.AlloMorphologyBank = morphBank;
const morphBuilder = require('../packet_morphology_builder.js');
const mazeBuilder = require('../packet_maze_builder.js');
globalThis.AlloPacketMaze = mazeBuilder;
const compBank = require('../packets_comp_passages.js');
globalThis.AlloCompPassages = compBank;
const compBuilder = require('../packet_comprehension_builder.js');
const gramBank = require('../packets_grammar_bank.js');
globalThis.AlloGrammarBank = gramBank;
const gramBuilder = require('../packet_grammar_builder.js');
const reader = require('../packets_results_reader.js');

function makeDomHelper() {
  const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
  const doc = dom.window.document;
  const el = (tag, attrs, children) => {
    const n = doc.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'text') n.textContent = v;
        else if (k === 'class') n.className = v;
        else if (k === 'on') { for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn); }
        else if (k === 'disabled' || k === 'hidden') n[k] = !!v;
        else if (v !== undefined && v !== null) n.setAttribute(k, String(v));
      }
    }
    if (Array.isArray(children)) {
      children.forEach((c) => {
        if (c) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
      });
    }
    return n;
  };
  const makeCtx = ({ withPractice = true, withVoice = true, withPlay = false } = {}) => {
    const host = doc.getElementById('host');
    host.textContent = '';
    const practiced = [];
    const answers = [];
    const supports = {};
    const spoken = [];
    const played = [];
    const announced = [];
    let done = false;
    const ctx = {
      root: host,
      el,
      check: false,
      isDone: () => done,
      support: (k) => { supports[k] = (supports[k] || 0) + 1; },
      announce: (msg) => { announced.push(msg); },
      answer: (val, ok) => {
        answers.push({ val, ok });
        if (ok) done = true;
        return ok ? 'correct' : 'retry';
      },
      _practiced: practiced,
      _answers: answers,
      _supports: supports,
      _spoken: spoken,
      _played: played,
      _announced: announced,
    };
    if (withPractice) {
      ctx.practice = (status, text, options) => {
        done = true;
        practiced.push({ status, text, options });
      };
    }
    if (withVoice) {
      ctx.deviceVoice = () => ({ speak: (t) => { spoken.push(t); } });
    }
    if (withPlay) {
      ctx.play = (id) => { played.push(id); };
    }
    return ctx;
  };
  return { dom, makeCtx };
}

describe('Pre-Lesson Rule & Worked Model Intro Cards (morph_model, comp_model, gram_model)', () => {
  it('prepends morph_model in Practice mode, requires interactive Step 1 -> Step 2 in JSDOM, and omits it in Check mode', () => {
    const lesson = morphBuilder.buildLesson({ setId: 'morph_z2_prefixes', wordCount: 6, mode: 'practice' });
    expect(lesson.blocks[0].activity).toBe('morph_model');
    expect(lesson.blocks[0].items).toHaveLength(1);
    const modelItem = lesson.blocks[0].items[0];
    expect(modelItem.practice).toBe(true);
    expect(modelItem.word).toBe(morphBank.getSet('morph_z2_prefixes').words[0].word);
    expect(modelItem.patternRule).toBeTruthy();
    expect(modelItem.parts.length).toBeGreaterThanOrEqual(2);
    expect(modelItem.syllables.length).toBeGreaterThanOrEqual(2);

    // Explicit activities without includeModel preserves legacy block list; includeModel: true prepends it
    const explicitOnly = morphBuilder.buildLesson({
      setId: 'morph_z2_prefixes',
      activities: ['morph_peel', 'morph_meaning'],
      mode: 'practice',
    });
    expect(explicitOnly.blocks.map((b) => b.activity)).toEqual(['morph_peel', 'morph_meaning']);
    const explicitWithModel = morphBuilder.buildLesson({
      setId: 'morph_z2_prefixes',
      activities: ['morph_peel', 'morph_meaning'],
      includeModel: true,
      mode: 'practice',
    });
    expect(explicitWithModel.blocks[0].activity).toBe('morph_model');

    // buildHtml enables morph_model by default in Practice mode (even with explicit activities), respects includeModel: false
    const p1 = morphBuilder.buildHtml({ setId: 'morph_z2_prefixes', activities: ['morph_peel', 'morph_meaning'], wordCount: 6, mode: 'practice', loader });
    const p2 = morphBuilder.buildHtml({ setId: 'morph_z2_prefixes', activities: ['morph_peel', 'morph_meaning'], wordCount: 6, mode: 'practice', loader });
    expect(p1.lesson.blocks[0].activity).toBe('morph_model');
    expect(p1.html).toBe(p2.html);
    expect(p1.html).toContain("connect-src 'none'");
    expect(p1.html).not.toMatch(/\bGrade\s*[0-9]/i);

    const disabledHtml = morphBuilder.buildHtml({ setId: 'morph_z2_prefixes', includeModel: false, mode: 'practice', loader });
    expect(disabledHtml.lesson.blocks.some((b) => b.activity === 'morph_model')).toBe(false);

    // Check / probe mode NEVER includes morph_model (even if includeModel: true)
    for (const checkMode of ['probe', 'check']) {
      const chk = morphBuilder.buildHtml({ setId: 'morph_z2_prefixes', mode: checkMode, includeModel: true, loader });
      expect(chk.lesson.blocks.some((b) => b.activity === 'morph_model')).toBe(false);
      expect(chk.html).toContain("connect-src 'none'");
    }

    // JSDOM interactive step-through with ctx.practice and audio/deviceVoice
    const { dom, makeCtx } = makeDomHelper();
    const ctx = makeCtx({ withPractice: true, withVoice: true });
    morphBuilder.ADAPTERS.morph_model.render(modelItem, ctx);

    const step1Btn = ctx.root.querySelector('[data-morph-model-step1]');
    const startBtn = ctx.root.querySelector('[data-morph-model-start]');
    const revealSlot = ctx.root.querySelector('[data-morph-model-reveal]');
    const hearBtn = ctx.root.querySelector('[data-morph-model-hear]');
    expect(step1Btn && startBtn && revealSlot && hearBtn).toBeTruthy();
    expect(revealSlot.hidden).toBe(true);
    expect(startBtn.disabled).toBe(true);

    // Step 2 cannot advance before Step 1
    startBtn.click();
    expect(ctx._practiced).toHaveLength(0);
    expect(ctx._answers).toHaveLength(0);

    // Audio playback triggers deviceVoice cleanly
    hearBtn.click();
    expect(ctx._spoken).toEqual([modelItem.word]);
    expect(ctx._supports.wordReplays).toBe(1);

    // Step 1 reveals parts + syllables and unlocks Step 2
    step1Btn.click();
    expect(revealSlot.hidden).toBe(false);
    expect(ctx.root.querySelector('[data-morph-model-chips]')).toBeTruthy();
    expect(revealSlot.textContent).toContain('Syllables:');
    expect(ctx._supports.model_viewed).toBe(1);
    expect(startBtn.disabled).toBe(false);

    // Step 2 records non-scored practice and advances
    startBtn.click();
    expect(ctx._practiced).toHaveLength(1);
    expect(ctx._practiced[0].status).toBe('read');
    expect(ctx._practiced[0].options).toEqual({ advance: true });

    // Fallback when only ctx.answer is supplied (unit test mock without ctx.practice)
    const ctxAns = makeCtx({ withPractice: false, withVoice: false });
    morphBuilder.ADAPTERS.morph_model.render(modelItem, ctxAns);
    ctxAns.root.querySelector('[data-morph-model-step1]').click();
    ctxAns.root.querySelector('[data-morph-model-start]').click();
    expect(ctxAns._answers).toEqual([{ val: 'modeled', ok: true }]);

    dom.window.close();
  });

  it('prepends comp_model in Practice mode across genres, requires Reveal Text Evidence -> Start Passage in JSDOM, and omits it in Check mode or 1-item customPassage', () => {
    for (const passageId of ['comp_hs_urban_canopy', 'comp_hilo_first_shift', 'comp_arg_hs_ai_royalties']) {
      const lesson = compBuilder.buildLesson({ passageId, mode: 'practice' });
      expect(lesson.blocks[0].activity, passageId).toBe('comp_model');
      expect(lesson.blocks[0].items).toHaveLength(1);
      expect(lesson.blocks[0].items[0].practice).toBe(true);
      expect(lesson.blocks[0].items[0].sentences).toHaveLength(2);
    }

    const p1 = compBuilder.buildHtml({ passageId: 'comp_hs_urban_canopy', mode: 'practice', loader });
    const p2 = compBuilder.buildHtml({ passageId: 'comp_hs_urban_canopy', mode: 'practice', loader });
    expect(p1.html).toBe(p2.html);
    expect(p1.html).toContain("connect-src 'none'");
    expect(p1.html).not.toMatch(/\bGrade\s*[0-9]/i);

    const disabled = compBuilder.buildHtml({ passageId: 'comp_hs_urban_canopy', includeModel: false, mode: 'practice', loader });
    expect(disabled.lesson.blocks.some((b) => b.activity === 'comp_model')).toBe(false);

    // Check / probe mode NEVER includes comp_model
    for (const checkMode of ['probe', 'check']) {
      const chk = compBuilder.buildHtml({ passageId: 'comp_hs_urban_canopy', mode: checkMode, includeModel: true, loader });
      expect(chk.lesson.blocks.some((b) => b.activity === 'comp_model')).toBe(false);
    }

    // 1-item customPassage omits comp_model by default (preserving itemCount === 1)
    const custom1 = compBuilder.buildHtml({
      customPassage: {
        title: 'Quick Clip',
        text: 'Transit vans cut local emissions. Riders save commute time.',
        items: [{
          skill: 'comp_main_idea',
          kind: 'mc',
          prompt: 'What is the main benefit?',
          choices: ['Lower emissions and time savings', 'Higher fares'],
          answerIndex: 0,
          evidenceParagraph: 0,
          evidenceSentence: 0,
        }],
      },
      loader,
    });
    expect(custom1.itemCount).toBe(1);
    expect(custom1.lesson.blocks.some((b) => b.activity === 'comp_model')).toBe(false);

    // JSDOM interactive step-through
    const { dom, makeCtx } = makeDomHelper();
    const modelItem = p1.lesson.blocks[0].items[0];
    const ctx = makeCtx({ withPractice: true, withVoice: true });
    compBuilder.ADAPTERS.comp_model.render(modelItem, ctx);

    expect(ctx.root.textContent).toContain('Strategy Mini-Lesson: Read, Spot, Prove');
    const step1Btn = ctx.root.querySelector('[data-comp-model-step1]');
    const startBtn = ctx.root.querySelector('[data-comp-model-start]');
    const revealSlot = ctx.root.querySelector('[data-comp-model-reveal]');
    expect(step1Btn && startBtn && revealSlot).toBeTruthy();
    expect(revealSlot.hidden).toBe(true);
    expect(startBtn.disabled).toBe(true);

    // Cannot advance before revealing text evidence
    startBtn.click();
    expect(ctx._practiced).toHaveLength(0);

    // Step 1 highlights text evidence and unlocks Start Passage
    step1Btn.click();
    expect(revealSlot.hidden).toBe(false);
    expect(ctx.root.querySelector('.is-spotlight')).toBeTruthy();
    expect(ctx.root.querySelector('.is-evidence-hit')).toBeTruthy();
    expect(ctx._supports.model_viewed).toBe(1);
    expect(startBtn.disabled).toBe(false);

    startBtn.click();
    expect(ctx._practiced).toHaveLength(1);
    expect(ctx._practiced[0].status).toBe('read');
    expect(ctx._practiced[0].options).toEqual({ advance: true });

    dom.window.close();
  });

  it('keeps the two parts of Spot & Fix reachable by arrow keys without answering on focus', () => {
    const { dom, makeCtx } = makeDomHelper();
    const { window } = dom;
    const ctx = makeCtx();
    const q = gramBuilder.buildLesson({ unitId: 'gram_z1_pos' }).blocks[1].items[0];
    gramBuilder.ADAPTERS.gram_spot.render(q, ctx);
    const tokens = [...ctx.root.querySelectorAll('[data-gram-tok]')];
    const fixes = [...ctx.root.querySelectorAll('[data-gram-fix]')];
    const submit = ctx.root.querySelector('[data-gram-submit]');
    const move = key => window.document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true }));
    expect(tokens.filter(b => b.tabIndex === 0)).toHaveLength(1);
    expect(fixes.filter(b => b.tabIndex === 0)).toHaveLength(1);
    tokens[0].focus();
    move('End');
    expect(window.document.activeElement).toBe(tokens.at(-1));
    move('Home');
    for (let i = 0; i < q.errorIndex; i++) move('ArrowRight');
    expect(window.document.activeElement).toBe(tokens[q.errorIndex]);
    expect(ctx.root.querySelector('[aria-pressed="true"]')).toBeNull();
    tokens[q.errorIndex].click();
    expect(ctx.root.querySelector('[data-gram-fix-prompt]').textContent).toContain(q.segments[q.errorIndex]);
    expect(submit.disabled).toBe(true);
    fixes[0].focus();
    move('ArrowLeft');
    expect(window.document.activeElement).toBe(fixes.at(-1));
    fixes[q.fixChoices.indexOf(q.targetFix)].click();
    expect(ctx._answers).toHaveLength(0);
    expect(submit.disabled).toBe(false);
    submit.click();
    expect(ctx._answers).toEqual([{ val: q.target, ok: true }]);
    expect(submit.hidden).toBe(true);
    dom.window.close();
  });

  it('prepends gram_model across all grammar units, toggles Before -> After interactively in JSDOM, and omits it in Check mode', () => {
    for (const u of gramBank.UNITS) {
      const les = gramBuilder.buildLesson({ unitId: u.id, itemCount: 6, mode: 'practice' });
      expect(les.blocks[0].activity, u.id).toBe('gram_model');
      const m = les.blocks[0].items[0];
      expect(m.practice, u.id).toBe(true);
      expect(m.ruleTitle, u.id).toBe(u.items[0].ruleTitle);
      expect(m.ruleBody, u.id).toBe(u.items[0].ruleBody);
      expect(m.beforeAfter, u.id).toBeTruthy();
      expect(m.beforeText, u.id).toBeTruthy();
      expect(m.afterText, u.id).toBeTruthy();
    }

    const p1 = gramBuilder.buildHtml({ unitId: 'gram_z1_pos', itemCount: 6, mode: 'practice', loader });
    const p2 = gramBuilder.buildHtml({ unitId: 'gram_z1_pos', itemCount: 6, mode: 'practice', loader });
    expect(p1.html).toBe(p2.html);
    expect(p1.html).toContain("connect-src 'none'");
    expect(p1.html).not.toMatch(/\bGrade\s*[0-9]/i);

    const disabled = gramBuilder.buildHtml({ unitId: 'gram_z1_pos', includeModel: false, mode: 'practice', loader });
    expect(disabled.lesson.blocks.some((b) => b.activity === 'gram_model')).toBe(false);

    for (const checkMode of ['probe', 'check']) {
      const chk = gramBuilder.buildHtml({ unitId: 'gram_z1_pos', mode: checkMode, includeModel: true, loader });
      expect(chk.lesson.blocks.some((b) => b.activity === 'gram_model')).toBe(false);
    }

    // JSDOM interactive Before -> After toggle + Start Practice
    const { dom, makeCtx } = makeDomHelper();
    const modelItem = p1.lesson.blocks[0].items[0];
    const ctx = makeCtx({ withPractice: true, withVoice: true });
    gramBuilder.ADAPTERS.gram_model.render(modelItem, ctx);

    const toggleBtn = ctx.root.querySelector('[data-gram-model-toggle]');
    const startBtn = ctx.root.querySelector('[data-gram-model-start]');
    const beforeBox = ctx.root.querySelector('[data-gram-model-before]');
    const afterBox = ctx.root.querySelector('[data-gram-model-after]');
    expect(toggleBtn && startBtn && beforeBox && afterBox).toBeTruthy();
    expect(beforeBox.hidden).toBe(false);
    expect(afterBox.hidden).toBe(true);
    expect(startBtn.disabled).toBe(true);

    // Cannot advance before toggling Before -> After
    startBtn.click();
    expect(ctx._practiced).toHaveLength(0);

    // First toggle reveals After (Fixed) and unlocks Start Practice
    toggleBtn.click();
    expect(beforeBox.hidden).toBe(true);
    expect(afterBox.hidden).toBe(false);
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(ctx._supports.model_viewed).toBe(1);
    expect(afterBox.querySelector('.gr-model-draft').textContent).toBe(modelItem.beforeText);
    expect(afterBox.querySelector('.gr-model-text').textContent).toBe(modelItem.afterText);
    expect(afterBox.querySelector('mark').textContent).toBe('quickly');
    expect(startBtn.hidden).toBe(false);
    expect(startBtn.disabled).toBe(false);

    // Second toggle switches back to Before (Draft) while Start Practice remains unlocked
    toggleBtn.click();
    expect(beforeBox.hidden).toBe(false);
    expect(afterBox.hidden).toBe(true);
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(startBtn.disabled).toBe(false);

    startBtn.click();
    expect(ctx._practiced).toHaveLength(1);
    expect(ctx._practiced[0].status).toBe('read');
    expect(ctx._practiced[0].options).toEqual({ advance: true });

    dom.window.close();
  });

  it('runs compiled standalone HTML packets end-to-end in JSDOM and advances from model card to Question 1 cleanly', () => {
    const packets = [
      {
        name: 'morphology',
        built: morphBuilder.buildHtml({ setId: 'morph_z2_prefixes', wordCount: 4, mode: 'practice', loader }),
        step1Sel: '[data-morph-model-step1]',
        startSel: '[data-morph-model-start]',
        q1Sel: '[data-morph-peel]',
      },
      {
        name: 'comprehension',
        built: compBuilder.buildHtml({ passageId: 'comp_hs_urban_canopy', maxItems: 2, mode: 'practice', loader }),
        step1Sel: '[data-comp-model-step1]',
        startSel: '[data-comp-model-start]',
        q1Sel: '[data-comp-item]',
      },
      {
        name: 'grammar',
        built: gramBuilder.buildHtml({ unitId: 'gram_z1_pos', itemCount: 3, mode: 'practice', loader }),
        step1Sel: '[data-gram-model-toggle]',
        startSel: '[data-gram-model-start]',
        q1Sel: '[data-gram-spot]',
      },
    ];

    for (const p of packets) {
      const dom = new JSDOM(p.built.html, { runScripts: 'dangerously', url: 'https://packets.test/' + p.built.fileName });
      const doc = dom.window.document;
      // Set a learner name and start the packet
      const adj = doc.getElementById('learner-adj');
      const ani = doc.getElementById('learner-animal');
      if (adj && ani) {
        adj.value = 'Bold';
        adj.dispatchEvent(new dom.window.Event('change'));
        ani.value = 'Falcon';
        ani.dispatchEvent(new dom.window.Event('change'));
      }
      const beginBtn = doc.querySelector('main button.primary');
      expect(beginBtn, p.name + ' start button').toBeTruthy();
      beginBtn.click();

      // Model card renders before Question 1
      const step1 = doc.querySelector(p.step1Sel);
      const start = doc.querySelector(p.startSel);
      expect(step1, p.name + ' step 1').toBeTruthy();
      expect(start, p.name + ' step 2').toBeTruthy();
      expect(start.disabled, p.name + ' disabled before step 1').toBe(true);
      expect(doc.querySelector(p.q1Sel), p.name + ' q1 not rendered yet').toBeNull();

      // Step through model -> automatically advances to Question 1
      step1.click();
      expect(start.disabled, p.name + ' enabled after step 1').toBe(false);
      start.click();
      expect(doc.querySelector(p.q1Sel), p.name + ' q1 rendered after model').toBeTruthy();

      dom.window.close();
    }
  });

  it('registers all 3 model adapters in packets_results_reader EXTENDED_ACTIVITIES and keeps them non-scored in CSV and JSON results', async () => {
    expect(reader.EXTENDED_ACTIVITIES.morph_model).toEqual(['Morphology Worked Model', 'word_study_morphology']);
    expect(reader.EXTENDED_ACTIVITIES.comp_model).toEqual(['Comprehension Strategy Model', 'comprehension_strategy']);
    expect(reader.EXTENDED_ACTIVITIES.gram_model).toEqual(['Grammar Rule Model', 'grammar_syntax']);

    const cases = [
      {
        modelAct: 'morph_model',
        modelName: 'Morphology Worked Model',
        scoredAct: 'morph_peel',
        strand: 'word_study_morphology',
      },
      {
        modelAct: 'comp_model',
        modelName: 'Comprehension Strategy Model',
        scoredAct: 'comp_passage_item',
        strand: 'comprehension_strategy',
      },
      {
        modelAct: 'gram_model',
        modelName: 'Grammar Rule Model',
        scoredAct: 'gram_spot',
        strand: 'grammar_syntax',
      },
    ];

    for (const c of cases) {
      const result = {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        player: 'alloflow-word-sounds-take-home/2',
        sessionId: 'model-test-' + c.modelAct,
        packet: { id: 'pkt-' + c.modelAct, version: '1', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
        lessonId: 'pkt-' + c.modelAct,
        revision: 1,
        lessonTitle: 'Model Scoring Test ' + c.modelAct,
        activityTitles: {},
        learner: 'CalmOtter3',
        learnerName: 'CalmOtter3',
        startedLocal: '2026-12-22T12:00:00-05:00',
        finishedLocal: '2026-12-22T12:06:00-05:00',
        durationMs: 360000,
        items: [
          { n: 1, itemId: c.modelAct + '-1', activity: c.modelAct, word: 'model', target: null, responses: ['read'], attempts: 1, firstTry: false, correct: false, done: true, ms: 18000, supports: { model_viewed: 1 }, practice: 'read', flag: '' },
          { n: 2, itemId: 'q-1', activity: c.scoredAct, word: 'item1', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
          { n: 3, itemId: 'q-2', activity: c.scoredAct, word: 'item2', target: 'B', responses: ['C', 'B'], attempts: 2, firstTry: false, correct: true, done: true, ms: 8000, supports: { hint: 1 }, practice: null, flag: '' },
        ],
      };

      const csvTable = loader.resultsCsv(result);
      // CSV row 0 (model item) MUST have scored = 0
      const scoredIdx = csvTable.header.indexOf('scored');
      expect(csvTable.rows[0][scoredIdx], c.modelAct + ' csv scored=0').toBe(0);
      expect(csvTable.rows[1][scoredIdx], c.scoredAct + ' csv scored=1').toBe(1);

      const integrity = { method: 'sha256', value: loader.sha256(csvTable.basis).hex };
      const csvText = csvTable.text(integrity);
      const jsonText = JSON.stringify({ ...result, integrity });

      for (const [label, payload] of [['csv', csvText], ['json', jsonText]]) {
        const parsed = await reader.read(payload, { name: c.modelAct + '.' + label });
        expect(parsed.ok, c.modelAct + '/' + label).toBe(true);
        const s = parsed.sessions[0];
        // Model row never distorts given/graded/firstTryPct/accuracyPct (2 scored items: 2/2 correct = 100%, 1/2 first-try = 50%)
        expect(s.summary.given, c.modelAct + '/' + label).toBe(2);
        expect(s.summary.attempted, c.modelAct + '/' + label).toBe(2);
        expect(s.summary.correct, c.modelAct + '/' + label).toBe(2);
        expect(s.summary.firstTry, c.modelAct + '/' + label).toBe(1);
        expect(s.summary.accuracyPct, c.modelAct + '/' + label).toBe(100);
        expect(s.summary.firstTryPct, c.modelAct + '/' + label).toBe(50);

        const modelRow = s.items[0];
        expect(modelRow.practice, c.modelAct + '/' + label).toBe(true);

        const actEntry = s.byActivity.find((a) => a.activity === c.modelAct);
        expect(actEntry, c.modelAct + '/' + label).toEqual({
          activity: c.modelAct,
          name: c.modelName,
          strand: c.strand,
          items: 1,
          graded: 0,
          correct: 0,
          firstTry: 0,
        });

        const strandEntry = s.byStrand.find((st) => st.strand === c.strand);
        expect(strandEntry, c.modelAct + '/' + label).toBeTruthy();
        expect(strandEntry.graded, c.modelAct + '/' + label).toBe(2);
        expect(strandEntry.firstTryPct, c.modelAct + '/' + label).toBe(50);
      }
    }
  });

  it('passes zero raw markup sinks, US English hygiene, and WCAG 2.2 AA CSS gates across all owned files', () => {
    const ownedFiles = [
      'packet_morphology_builder.js',
      'packet_comprehension_builder.js',
      'packet_grammar_builder.js',
    ];
    for (const file of ownedFiles) {
      const src = read(file);
      expect(src, `${file} British spelling`).not.toMatch(BRITISH);
      expect(src, `${file} unsafe sink`).not.toMatch(UNSAFE_SINKS);
    }
    expect(read('packets_results_reader.js'), 'packets_results_reader.js unsafe sink').not.toMatch(UNSAFE_SINKS);
    expect(read('tests/packets_rule_models.test.js'), 'test file unsafe sink').not.toMatch(UNSAFE_SINKS);

    for (const [name, css] of [
      ['morphology', morphBuilder.EXTRA_CSS],
      ['comprehension', compBuilder.EXTRA_CSS],
      ['grammar', gramBuilder.EXTRA_CSS],
    ]) {
      expect(css, `${name} 44px+ button height`).toContain('min-height:46px');
      expect(css, `${name} focus-visible`).toContain(':focus-visible');
      expect(css, `${name} forced-colors`).toContain('@media (forced-colors:active)');
      expect(css, `${name} reduced-motion`).toContain('@media (prefers-reduced-motion:reduce)');
      expect(css, `${name} print CSS`).toContain('@media print');
    }
  });
});

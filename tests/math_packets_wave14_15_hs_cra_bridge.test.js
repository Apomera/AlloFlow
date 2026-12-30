// @vitest-environment jsdom
// Comprehensive regression suite for Milestone 3 (Waves 14A, 14C, 15B):
// Grades 9-12 Secondary Math Depth + Adaptive MST Placement (#43),
// Interactive Studio SVGs + 17-Step Secondary Pathway (#42), and
// Decoupled DI Scripts, Fluency Bridge, Unified 9-Schema Manipulative Grader & MST/HS Results/Followup (#44).
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');

const MR = require('../packets_math_render.js');
const SB = require('../packets_station_bilingual.js');
const MI = require('../packets_math_instruction.js');
const VerifyCore = require('../packets_verify_core.js');
const Loader = require('../word_sounds_take_home_loader.js');
const MS = require('../packet_math_secondary_builder.js');
const PL = require('../packet_math_placement_builder.js');
const BS = require('../packets_balance_teach_studio.js');
const FR = require('../packets_fraction_teach_studio.js');
const NL = require('../packets_number_line_teach_studio.js');
const WP = require('../packets_word_problem_teach_studio.js');
const PathwayBank = require('../packets_math_pathway_bank.js');
const PathwayEngine = require('../packets_math_pathway_engine.js');
const MG = require('../math_manipulative_grader_module.js');

const openedDoms = [];
afterEach(async () => {
  if (openedDoms.length) await new Promise((r) => setTimeout(r, 0));
  while (openedDoms.length) {
    try { openedDoms.pop().close(); } catch (_) {}
  }
});

function loadIife(relPath, globals = {}) {
  const src = read(relPath);
  const ctx = Object.assign({
    console, Math, JSON, Date, Array, Object, String, Number, Boolean, RegExp, Error,
    Set, Map, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent
  }, globals);
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  vm.runInNewContext(src, ctx, { filename: relPath });
  return ctx;
}

// =============================================================================
// 1. Wave 14A: Grades 9-12 Secondary Depth + Adaptive MST Placement (#43)
// =============================================================================
describe('Milestone 3 — 1. Wave 14A: Grades 9-12 Secondary Depth & Adaptive MST Placement (#43)', () => {
  it('secondary builder ships 33 units (11/11/11) with 9 HS units, disjoint Form B, parametric Fresh Numbers, canonical diagChecks, and 33 unique error-analysis cards', () => {
    expect(MS.UNITS.length).toBe(33);
    const byStrand = { rational: 0, algebra: 0, geometry: 0 };
    MS.UNITS.forEach((u) => { byStrand[u.strand] = (byStrand[u.strand] || 0) + 1; });
    expect(byStrand).toEqual({ rational: 11, algebra: 11, geometry: 11 });

    const hsIds = ['ms_rat_u9', 'ms_rat_u10', 'ms_alg_u9', 'ms_alg_u10', 'ms_geo_u9', 'ms_geo_u10'];
    hsIds.forEach((id) => {
      const u = MS.UNITS.find((x) => x.id === id);
      expect(u, `Missing HS unit ${id}`).toBeTruthy();
      expect(u.hsLevel).toBe(true);
      expect(Array.isArray(u.items) && u.items.length).toBe(3);

      const fb = MS.getUnitItems(id, 'B');
      expect(Array.isArray(fb) && fb.length).toBe(3);
      const aPrompts = new Set(u.items.map((it) => String(it.prompt || '').trim()));
      fb.forEach((it) => {
        expect(aPrompts.has(String(it.prompt || '').trim())).toBe(false);
      });

      // Parametric Fresh Numbers generator produces valid transfer items distinct from originals across unit items & seeds
      expect(typeof u.transferTemplate).toBe('string');
      const generatedPrompts = new Set();
      u.items.forEach((orig, iIdx) => {
        ['v1', 'v99'].forEach((salt) => {
          const gen = MS.generateTransferProblem(u.transferTemplate, orig, `${salt}_${iIdx}_${id}`);
          expect(gen && gen.prompt && gen.target != null).toBeTruthy();
          expect(gen.prompt).not.toBe(orig.prompt);
          generatedPrompts.add(gen.prompt);
        });
      });
      expect(generatedPrompts.size).toBeGreaterThanOrEqual(2);

      // Canonical diagChecks on HS unit items
      const allChecks = u.items.concat(fb).flatMap((it) => Array.isArray(it.diagChecks) ? it.diagChecks : []);
      expect(allChecks.length).toBeGreaterThan(0);
      allChecks.forEach((dc) => {
        expect(String(dc.code || '')).toMatch(/^diag_/);
        expect(MI.resolveDiagCoaching(dc.code)).toBeTruthy();
      });
    });

    // 33/33 unique unit-specific error-analysis cards
    const eaTitles = new Set();
    MS.UNITS.forEach((u) => {
      const card = MS.errorAnalysisForUnit(u.id, u.strand);
      expect(card && card.title && card.sampleWork && card.correction).toBeTruthy();
      eaTitles.add(card.title);
    });
    expect(eaTitles.size).toBe(33);
  });

  it('placement builder preserves 24 core items, adds 6 HS ceiling items (18/18 canonical distractors), routes bridge/builder/stretch panels, and passes VerifyCore closed + live JSDOM Stretch & Bridge routing', () => {
    expect(PL.PLACEMENT_ITEMS.length).toBe(24);
    expect(PL.HS_CEILING_ITEMS.length).toBe(6);
    expect(PL.ALL_PLACEMENT_ITEMS.length).toBe(30);

    let canonicalDistractorCount = 0;
    PL.HS_CEILING_ITEMS.forEach((it) => {
      expect(it.hsCeiling).toBe(true);
      const distractors = it.choices.filter((c) => c !== it.target);
      expect(distractors.length).toBe(3);
      distractors.forEach((d) => {
        const code = it.distractorDiags && it.distractorDiags[d];
        expect(String(code || '')).toMatch(/^diag_/);
        expect(MI.resolveDiagCoaching(code)).toBeTruthy();
        canonicalDistractorCount += 1;
      });
    });
    expect(canonicalDistractorCount).toBe(18);

    // Pure panel routing checks (selectAdaptivePanel returns { panelKey: 'bridge' | 'builder' | 'stretch', itemIds, items })
    expect(PL.selectAdaptivePanel('rational_ops', [
      { id: 'ms_rat_1', strand: 'rational_ops', correct: false },
      { id: 'ms_rat_4', strand: 'rational_ops', correct: false },
      { id: 'ms_rat_7', strand: 'rational_ops', correct: false }
    ]).panelKey).toBe('bridge');
    expect(PL.selectAdaptivePanel('rational_ops', [
      { id: 'ms_rat_1', strand: 'rational_ops', correct: true },
      { id: 'ms_rat_4', strand: 'rational_ops', correct: true },
      { id: 'ms_rat_7', strand: 'rational_ops', correct: false }
    ]).panelKey).toBe('builder');
    expect(PL.selectAdaptivePanel('rational_ops', [
      { id: 'ms_rat_1', strand: 'rational_ops', correct: true },
      { id: 'ms_rat_4', strand: 'rational_ops', correct: true },
      { id: 'ms_rat_7', strand: 'rational_ops', correct: true }
    ]).panelKey).toBe('stretch');

    // Offline adaptive 15-item HTML passes VerifyCore closed with 0 fail and 0 look
    const built = PL.buildHtml({
      title: 'Adaptive HS Math Placement',
      adaptive: true,
      loader: Loader,
      mathRender: MR,
      stationBilingual: SB
    });
    expect(built.itemCount).toBe(15);
    const report = VerifyCore.verifyPacket(built.html);
    expect(report.result).toBe('closed');
    expect((report.fail || []).length).toBe(0);
    expect((report.look || []).length).toBe(0);

    function makeElHelper(doc) {
      return (tag, props, kids) => {
        const n = doc.createElement(tag);
        if (props) {
          Object.keys(props).forEach((k) => {
            if (k === 'text') n.textContent = props[k];
            else if (k === 'on') Object.keys(props[k]).forEach((ev) => n.addEventListener(ev, props[k][ev]));
            else n.setAttribute(k, props[k]);
          });
        }
        (kids || []).forEach((c) => n.appendChild(c));
        return n;
      };
    }

    // Helper to execute adaptive 15-item MST placement live in JSDOM
    function runAdaptiveDom(answerCorrectly) {
      const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
      openedDoms.push(dom.window);
      const doc = dom.window.document;
      const rootEl = doc.getElementById('r');
      const el = makeElHelper(doc);
      const cache = {};
      const seenIds = [];
      for (const blk of built.lesson.blocks) {
        if (blk.activity === 'math_placement_item') {
          for (const slot of (blk.items || [])) {
            rootEl.textContent = '';
            PL.ADAPTERS.math_placement_item.render(slot, {
              root: rootEl,
              el,
              isDone: () => false,
              sessionCache: cache,
              support: () => {},
              answer: () => 'recorded'
            });
            let activeItem = slot;
            if (slot.mstPanels) {
              const sel = PL.selectAdaptivePanel(slot.strand, cache.mathPlacementScores || []);
              activeItem = slot.mstPanels[sel.panelKey] || slot;
            }
            const correctIdx = activeItem.choices.indexOf(activeItem.target);
            const pickIdx = answerCorrectly ? correctIdx : ((correctIdx + 1) % activeItem.choices.length);
            const choiceBtn = rootEl.querySelector(`[data-mp-choice="${pickIdx}"]`);
            expect(choiceBtn).toBeTruthy();
            choiceBtn.click();
            seenIds.push(cache.mathPlacementScores[cache.mathPlacementScores.length - 1].id);
          }
        } else if (blk.activity === 'math_placement_summary') {
          rootEl.textContent = '';
          PL.ADAPTERS.math_placement_summary.render((blk.items || [])[0] || { id: 'ms_pl_summary' }, {
            root: rootEl,
            el,
            isDone: () => false,
            sessionCache: cache,
            practice: () => {}
          });
        }
      }
      return {
        seenIds,
        hsReadyEl: !!rootEl.querySelector('[data-math-hs-ready="1"]'),
        comp: PL.computePlacement(cache.mathPlacementScores)
      };
    }

    // Stretch route: all correct -> 15 items advancing into HS ceiling items (ms_rat_9/10, ms_alg_9/10, ms_geo_9/10) + hsReady badge
    const stretchRun = runAdaptiveDom(true);
    expect(stretchRun.seenIds.length).toBe(15);
    expect(stretchRun.seenIds).toContain('ms_rat_9');
    expect(stretchRun.seenIds).toContain('ms_alg_10');
    expect(stretchRun.seenIds).toContain('ms_geo_10');
    expect(stretchRun.comp.hsReady).toBe(true);
    expect(stretchRun.hsReadyEl).toBe(true);

    // Bridge route: all wrong -> 15 items routing down to Bridge items (ms_rat_2/3, ms_alg_2/3, ms_geo_2/3)
    const bridgeRun = runAdaptiveDom(false);
    expect(bridgeRun.seenIds.length).toBe(15);
    expect(bridgeRun.seenIds).toContain('ms_rat_2');
    expect(bridgeRun.seenIds).toContain('ms_alg_2');
    expect(bridgeRun.seenIds).toContain('ms_geo_2');
    expect(bridgeRun.comp.hsReady).toBe(false);
    expect(bridgeRun.hsReadyEl).toBe(false);
  });
});

// =============================================================================
// 2. Wave 14C: Interactive Studio SVGs + 17-Step Secondary Pathway (#42)
// =============================================================================
describe('Milestone 3 — 2. Wave 14C: Interactive Studio SVGs & 17-Step Secondary Pathway (#42)', () => {
  it('Balance, Fraction, Number Line, and Word Problem Studios render interactive CRA SVG controls and two-state check wiring', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openedDoms.push(dom);
    const doc = dom.window.document;

    // 1) Balance Studio: data-bs-action buttons + twoStateCheck in createBalanceSession
    const eq = BS.analyzeEquation('2x + 3 = 11');
    expect(eq && eq.x).toBe(4);
    const bsSvg = BS.buildBalanceScaleSvg(doc, eq, 'inverse', { interactive: true });
    expect(bsSvg.querySelectorAll('[data-bs-action]').length).toBeGreaterThanOrEqual(1);
    const bsSrc = read('packets_balance_teach_studio.js');
    expect(bsSrc).toMatch(/twoStateCheck\s*:\s*true/);
    const bsSess = BS.createBalanceSession([eq]);
    expect(bsSess && typeof bsSess).toBe('object');

    // 2) Fraction Studio: 1/2 + 1/4, 3/4 - 1/8 + comparison + clickable data-fr-seg & data-fr-op-result
    const frParsed = FR.parseFractionLines('1/2 + 1/4\n3/4 - 1/8\n1/2 vs 1/4');
    expect(frParsed.length).toBe(3);
    expect(frParsed[0].resultLabel).toBe('3/4');
    expect(frParsed[1].resultLabel).toBe('5/8');
    expect(frParsed[2].rel).toBe('>');
    const frSvg = FR.buildFractionCompareSvg(doc, frParsed[0], { interactive: true });
    expect(frSvg.querySelectorAll('[data-fr-seg]').length).toBeGreaterThanOrEqual(4);
    expect(frSvg.querySelectorAll('[data-fr-op-result]').length).toBeGreaterThanOrEqual(1);

    // 3) Number Line Studio: steppable data-nl-jump + buildZeroPairChipsSvg for -4 + 7
    const nlParsed = NL.parseNumberLineLines('-4 + 7');
    expect(nlParsed.length).toBe(1);
    expect(nlParsed[0].crossesZero).toBe(true);
    expect(nlParsed[0].answerAscii).toBe('3');
    const nlSvg = NL.buildNumberLineSvg(doc, nlParsed[0], 'jumps', { revealAnswer: false });
    expect(nlSvg.querySelectorAll('[data-nl-jump]').length).toBe(2);
    const zpSvg = NL.buildZeroPairChipsSvg(doc, nlParsed[0]);
    expect(zpSvg && zpSvg.tagName.toLowerCase()).toBe('svg');
    expect(zpSvg.outerHTML.length).toBeGreaterThan(200);

    // 4) Word Problem Studio: ratio Double Number Line (data-wp-dnl="1") + clickable data-wp-segment
    expect(WP.SCHEMA_INFO && WP.SCHEMA_INFO.ratio).toBeTruthy();
    const ratioPreset = WP.EXTENDED_PRESETS.find((p) => p.id === 'ratio_double_number_line');
    expect(ratioPreset && Array.isArray(ratioPreset.entries) && ratioPreset.entries.length).toBeGreaterThanOrEqual(3);
    const wpSvg = WP.buildTapeDiagramSvg(doc, ratioPreset.entries[0], 'model', { interactive: true });
    expect(wpSvg.getAttribute('data-wp-dnl')).toBe('1');
    expect(wpSvg.querySelectorAll('[data-wp-segment]').length).toBeGreaterThanOrEqual(2);
  });

  it('Math Pathway expands to 17 milestones (Steps 14-17 with 4 items, 4 fresh, 2 capstones, DAG prereqs) and 12 placement items (4 right -> Step 7, 12 right -> Step 17)', () => {
    expect(PathwayBank.MILESTONES.length).toBe(17);
    expect(PathwayBank.PLACEMENT_ITEMS.length).toBeGreaterThanOrEqual(12);

    const expectedPrereqs = { 14: [6, 8], 15: [11, 14], 16: [6, 12], 17: [8, 12] };
    [14, 15, 16, 17].forEach((step) => {
      const m = PathwayBank.getMilestone(step);
      expect(m).toBeTruthy();
      expect(Array.isArray(m.items) && m.items.length).toBe(4);
      const fresh = PathwayBank.generateFreshItemsForStep(step, 4);
      expect(Array.isArray(fresh) && fresh.length).toBe(4);
      const cap = PathwayBank.getCapstoneForStep(step);
      expect(Array.isArray(cap) && cap.length).toBe(2);
      expect(PathwayBank.getMilestonePrereqs(step)).toEqual(expectedPrereqs[step]);
    });

    function runPathwayPlacement(rightCount) {
      let st = PathwayEngine.startPlacement();
      for (let i = 0; i < PathwayBank.PLACEMENT_ITEMS.length; i++) {
        const it = PathwayBank.PLACEMENT_ITEMS[i];
        st = PathwayEngine.recordPlacementAnswer(st, i < rightCount ? it.answer : '__wrong__');
      }
      return st;
    }

    const r4 = runPathwayPlacement(4);
    expect(r4.done).toBe(true);
    expect(r4.recommendedStep).toBe(7);

    const rAll = runPathwayPlacement(PathwayBank.PLACEMENT_ITEMS.length);
    expect(rAll.done).toBe(true);
    expect(rAll.recommendedStep).toBe(17);
  });
});

// =============================================================================
// 3. Wave 15B: DI Scripts Decouple, Fluency Bridge, Unified 9-Schema Grader & MST/HS Results (#44)
// =============================================================================
describe('Milestone 3 — 3. Wave 15B: Decoupled DI Scripts, Fluency Bridge, 9-Schema Grader & MST/HS Results (#44)', () => {
  it('packets_print_di_scripts.js loads standalone as AlloPacketMathDiScripts and builds DI script models & HTML decoupled from packets-print-cards.js', () => {
    const diSize = statSync('packets_print_di_scripts.js').size;
    expect(diSize).toBeGreaterThan(20000);
    expect(diSize).toBeLessThan(150000);

    const diCtx = loadIife('packets_print_di_scripts.js');
    const DI = diCtx.AlloPacketMathDiScripts;
    expect(DI).toBeTruthy();
    expect(typeof DI.buildMathRoutineDiScriptModel).toBe('function');
    expect(typeof DI.buildManipulativeDiScriptModel).toBe('function');
    expect(typeof DI.buildDiScriptHtml).toBe('function');

    const model = DI.buildCustomDiScriptModel({
      title: 'Fraction Comparison DI',
      objective: 'Compare fractions using benchmark halves',
      sayLines: ['Point to 1/2 on the fraction strip.']
    });
    expect(model && (model.packetTitle || model.title)).toContain('Fraction Comparison');
    const html = DI.buildDiScriptHtml(model);
    expect(typeof html).toBe('string');
    expect(html.length).toBeGreaterThan(50);

    // packets-print-cards.js delegates to AlloPacketMathDiScripts instead of duplicating it
    const printCardsSrc = read('packets-print-cards.js');
    expect(printCardsSrc).toContain('AlloPacketMathDiScripts');
  });

  it('math_fluency_module.js exportFluencyToMathPacket routes K-5 to practice and 6-12 to secondary locally without network calls', () => {
    const flCtx = loadIife('math_fluency_module.js');
    const MF = flCtx.AlloModules && flCtx.AlloModules.MathFluency;
    expect(MF && typeof MF.exportFluencyToMathPacket).toBe('function');

    const k5 = MF.exportFluencyToMathPacket({
      grade: '3',
      operation: 'multiplication',
      items: [{ prompt: '6 × 7 = ?', answer: '42' }]
    });
    expect(k5.ok).toBe(true);
    expect(k5.route).toBe('practice');
    expect(k5.targetPage).toBe('packets-math-practice.html');
    expect(k5.url).toContain('packets-math-practice.html');
    expect(k5.url).toContain('from=alloflow');
    expect(k5.itemCount).toBe(1);

    const sec = MF.exportFluencyToMathPacket({
      grade: '8',
      operation: 'linear',
      strand: 'algebra',
      items: [{ prompt: '2x + 3 = 11', answer: '4' }]
    });
    expect(sec.ok).toBe(true);
    expect(sec.route).toBe('secondary');
    expect(sec.targetPage).toBe('packets-math-secondary.html');
    expect(sec.strand).toBe('proportions_algebra');
    expect(sec.url).toContain('packets-math-secondary.html');
    expect(sec.url).toContain('strand=proportions_algebra');
  });

  it('math_manipulative_grader_module.js preserves 17 MathView tools and grades all 9 packet+secondary schemas', () => {
    expect(Array.isArray(MG.supportedTools) && MG.supportedTools.length).toBe(17);
    expect(Array.isArray(MG.packetSchemas) && MG.packetSchemas.length).toBe(9);

    const cases = [
      [
        { schema: 'manip_base_ten', targetValue: 123 },
        { hundreds: 1, tens: 2, ones: 3 },
        { hundreds: 1, tens: 1, ones: 3 }
      ],
      [
        { schema: 'manip_fraction_bars', task: 'build', targetNum: 3, targetDen: 4 },
        { num: 3, den: 4 },
        { num: 1, den: 4 }
      ],
      [
        { schema: 'manip_number_line', targetValue: 6 },
        { markers: [6] },
        { markers: [4] }
      ],
      [
        { schema: 'manip_balance_scale', a: 2, b: 3, c: 11 },
        { x: 4 },
        { x: 7 }
      ],
      [
        { schema: 'manip_clock', targetTime: '3:30' },
        { hour: 3, minute: 30 },
        { hour: 3, minute: 15 }
      ],
      [
        { schema: 'manip_area_model', factorA: 3, factorB: 4, targetProduct: 12 },
        { rows: 3, cols: 4, product: 12 },
        { rows: 2, cols: 4, product: 8 }
      ],
      [
        { schema: 'coordinate_grid', points: [{ x: 2, y: -3 }] },
        { points: [{ x: 2, y: -3 }] },
        { points: [{ x: -3, y: 2 }] }
      ],
      [
        { schema: 'angle_protractor', targetAngle: 60 },
        { angle: 60 },
        { angle: 120 }
      ],
      [
        { schema: 'volume_prism', length: 3, width: 4, height: 2, targetVolume: 24 },
        { length: 3, width: 4, height: 2, volume: 24 },
        { length: 3, width: 4, height: 1, volume: 12 }
      ]
    ];

    cases.forEach(([item, goodState, badState]) => {
      const pass = MG.gradePacketManipulativeItem(item, goodState);
      expect(pass.supported, `${item.schema} should be supported`).toBe(true);
      expect(pass.schema).toBe(item.schema);
      expect(pass.correct, `${item.schema} good state should grade correct (reason=${pass.reason})`).toBe(true);

      const fail = MG.gradePacketManipulativeItem(item, badState);
      expect(fail.supported).toBe(true);
      expect(fail.correct, `${item.schema} bad state should grade incorrect`).toBe(false);
    });
  });

  it('packets_results_reader.js and packets_followup.js handle 15-item adaptive MST placement (adaptive, hsReady, CRA coaching cards) and ms_alg_u10 secondary units', () => {
    const instrCtx = loadIife('packets_math_instruction.js');
    const rrCtx = loadIife('packets_results_reader.js', { AlloPacketMathInstruction: instrCtx.AlloPacketMathInstruction });
    const fuCtx = loadIife('packets_followup.js', {
      AlloPacketMathInstruction: instrCtx.AlloPacketMathInstruction,
      AlloPacketResults: rrCtx.AlloPacketResults
    });
    const RR = rrCtx.AlloPacketResults;
    const FU = fuCtx.AlloPacketFollowup;

    const mst15Session = {
      id: 'mst15',
      date: '2026-12-26',
      start: 1000,
      form: 'MST_ADAPTIVE',
      measure: 'hs_math_placement',
      learner: 'Jordan',
      items: [
        // Rational ops (3 Stage-1 + 2 HS Stretch, 1 missed with diag_sign_error)
        { itemId: 'ms_rat_4', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_rat_5', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_rat_6', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_rat_9', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1;hs_ceiling_item:1;hs_ready:1' },
        { itemId: 'ms_rat_10', activity: 'math_placement_item', attempted: true, correct: false, supports: 'mst_adaptive:1;hs_ceiling_item:1;diag_sign_error:1' },
        // Proportions & Algebra (3 Stage-1 + 2 HS Stretch, all right)
        { itemId: 'ms_alg_4', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_5', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_6', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_9', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1;hs_ceiling_item:1;hs_ready:1' },
        { itemId: 'ms_alg_10', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1;hs_ceiling_item:1;hs_ready:1' },
        // Geometry & Data (3 Stage-1 + 2 HS Stretch, all right)
        { itemId: 'ms_geo_4', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_5', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_6', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_9', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1;hs_ceiling_item:1;hs_ready:1' },
        { itemId: 'ms_geo_10', activity: 'math_placement_item', attempted: true, correct: true, supports: 'mst_adaptive:1;hs_ceiling_item:1;hs_ready:1' },
        { itemId: 'ms_pl_summary', activity: 'math_placement_summary', attempted: true, correct: true, supports: 'mst_adaptive:1;hs_ready:1;diag_sign_error:1' }
      ]
    };

    const pRep = RR.mathPlacementReport([mst15Session], 'Jordan');
    expect(pRep.hasData).toBe(true);
    expect(pRep.totalItems).toBe(15);
    expect(pRep.adaptive).toBe(true);
    expect(pRep.hsReady).toBe(true);
    expect(pRep.hsTotal).toBe(6);
    expect(pRep.hsCorrect).toBe(5);
    expect(Array.isArray(pRep.coachingCards) && pRep.coachingCards.length).toBeGreaterThanOrEqual(1);
    const signCard = pRep.coachingCards.find((c) => c.code === 'diag_sign_error');
    expect(signCard && signCard.concrete && signCard.representational && signCard.abstract).toBeTruthy();

    // Secondary Math Report recognizes 2-digit HS unit ms_alg_u10
    const secSession = {
      id: 'sec_u10',
      date: '2026-12-26',
      start: 2000,
      form: 'A',
      measure: 'secondary_math_check',
      learner: 'Jordan',
      items: [
        { itemId: 'ms_alg_u10_1', word: 'ms_alg_u10_1', activity: 'math_sec_algebra', attempted: true, correct: true, firstTry: 1 },
        { itemId: 'ms_alg_u10_2', word: 'ms_alg_u10_2', activity: 'math_sec_algebra', attempted: true, correct: false, firstTry: 0, supports: 'diag_sign_error:1' }
      ]
    };
    const sRep = RR.secondaryMathReport([secSession], 'Jordan');
    expect(sRep.hasData).toBe(true);
    const algStrand = sRep.strands.find((st) => st.strand === 'proportions_algebra');
    expect(algStrand).toBeTruthy();
    expect(algStrand.latestUnit).toBe('ms_alg_u10');

    // Followup recognizes MST placement + HS readiness + CRA coaching cards
    const fu = FU.analyzeFollowup({ scope: 'student', learner: { label: 'Jordan', sessions: [mst15Session] } });
    expect(fu && fu.hasAny).toBe(true);
    const mpTarget = fu.targets && fu.targets.hs_math_placement;
    expect(mpTarget).toBeTruthy();
    expect(mpTarget.adaptive).toBe(true);
    expect(mpTarget.hsReady).toBe(true);
    expect(Array.isArray(mpTarget.coachingCards) && mpTarget.coachingCards.length).toBeGreaterThanOrEqual(1);
    expect(mpTarget.coachingCards[0].concrete).toBeTruthy();
  });
});

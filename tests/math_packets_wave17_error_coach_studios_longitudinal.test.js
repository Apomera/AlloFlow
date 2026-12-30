// @vitest-environment jsdom
// Comprehensive regression suite for Wave 17 (17A #64, 17B #66, 17C #65):
// Diagnostic Step-by-Step Equation Error Coach + Offline Scratch Canvas + 3 Alg 2/Stats/PreCalc Capstone Units,
// NEW Ratios/DNL & Geometry/Angles/Volume/Pythagorean Studios + Pathway Certificate & Live Studio Links,
// and Longitudinal Multi-Session Misconception Resolution + IEP Math Progress Report & 2-Week RTI Auto-Plan DOCXs.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');

const Models = require('../packets_math_models.js')();
const MS = require('../packet_math_secondary_builder.js');
const MSPage = require('../packets-math-secondary.js');
const VP = require('../packets_math_visual_practice.js');
const PL = require('../packet_math_placement_builder.js');
const MR = require('../packets_math_render.js');
const MI = require('../packets_math_instruction.js');
const SB = require('../packets_station_bilingual.js');
const Loader = require('../word_sounds_take_home_loader.js');
const VerifyCore = require('../packets_verify_core.js');
const Zip = require('../packets_zip.js');
const Docx = require('../packets_docx.js');
const RT = require('../packets_ratio_teach_studio.js');
const GM = require('../packets_geom_teach_studio.js');
const StudioHub = require('../packets-math-studio.js');
const RR = require('../packets_results_reader.js');
const RMU = require('../packets_results_math_ui.js');
const RTI = require('../packets_rti_study.js');
const Triage = require('../packets_di_triage.js');
const SiteBuilder = require('../dev-tools/build_packets_site.cjs');

const openedDoms = [];
afterEach(async () => {
  if (openedDoms.length) await new Promise((r) => setTimeout(r, 0));
  while (openedDoms.length) {
    try { openedDoms.pop().close(); } catch (_) {}
  }
});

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

// =============================================================================
// 1. Wave 17A (#64): Error Coach, Scratch Canvas, 3 Alg 2/Stats Capstones & Placement Routing
// =============================================================================
describe('Wave 17 — 1. Wave 17A: Diagnostic Step Error Coach, Scratch Canvas & 3 Alg 2/Stats Capstones (#64)', () => {
  it('models ship 25 kinds (9 HS kinds), Secondary Math diagnoses all 4 equation step error classes, provides 33 units (11/11/11) with 3 Alg 2/Stats u11 capstones & offline Scratch Canvas (VerifyCore closed 0/0)', () => {
    expect(Models.kinds.length).toBe(25);
    expect(Models.hsKinds.length).toBe(9);
    ['exp_growth_curve', 'rational_asymptote', 'normal_curve'].forEach((k) => {
      expect(Models.hsKinds).toContain(k);
      expect(Models.hsVisualSvg({ kind: k })).toContain('<svg');
      const mat = Models.matPage({ lessonId: 'math-' + k, number: 'C', title: 'Capstone ' + k, blocks: [{ items: [{ build: { kind: k } }] }] });
      expect(mat).toContain('<svg');
    });

    // Diagnostic Step-by-Step Equation Error Coach (all 4 error classes + equivalent pass)
    expect(MS.diagnoseEquationStepError('2(x + 4) = 18', '2x + 4 = 18').diag).toBe('diag_distribute_second_term');
    expect(MS.diagnoseEquationStepError('3x + 5 = 17', '3x = 17').diag).toBe('diag_one_side_only');
    expect(MS.diagnoseEquationStepError('3x + 5 = 17', '3x = 22').diag).toBe('diag_wrong_inverse');
    expect(MS.diagnoseEquationStepError('3x = 12', 'x = 36').diag).toBe('diag_wrong_inverse');
    expect(MS.diagnoseEquationStepError('-2x = 10', 'x = 5').diag).toBe('diag_sign_error');
    const eqOk = MS.diagnoseEquationStepError('3x + 5 = 17', '3x = 12');
    expect(eqOk.equivalent).toBe(true);
    expect(eqOk.diag).toBeNull();

    // 33 units (11/11/11) + 33/33 unique error-analysis cards + 3 u11 Capstone units
    expect(MS.UNITS.length).toBe(33);
    const byStrand = { rational: 0, algebra: 0, geometry: 0 };
    const eaTitles = new Set();
    MS.UNITS.forEach((u) => {
      byStrand[u.strand] = (byStrand[u.strand] || 0) + 1;
      eaTitles.add(MS.errorAnalysisForUnit(u.id, u.strand).title);
    });
    expect(byStrand).toEqual({ rational: 11, algebra: 11, geometry: 11 });
    expect(eaTitles.size).toBe(33);

    [
      ['ms_rat_u11', 'exp_growth_curve'],
      ['ms_alg_u11', 'rational_asymptote'],
      ['ms_geo_u11', 'normal_curve'],
    ].forEach(([uid, visKind]) => {
      const u = MS.unitById(uid);
      expect(u && u.capstone).toBe(true);
      expect(u.hsVisual && u.hsVisual.kind).toBe(visKind);
      expect(MS.buildHsVisualSvg(u.hsVisual)).toContain('<svg');
      expect(MSPage.buildSecondaryItemSvg(u.items[0]).svg).toContain('<svg');
      const fb = MS.getUnitItems(uid, 'B');
      expect(fb.length).toBe(3);
      const aPrompts = new Set(u.items.map((x) => x.prompt));
      fb.forEach((x) => expect(aPrompts.has(x.prompt)).toBe(false));
      const fresh = MS.generateTransferProblem(u.transferTemplate, u.items[0], 'seed17');
      expect(fresh && fresh.prompt && fresh.target).toBeTruthy();

      const built = MS.buildHtml({ unitId: uid, mode: 'practice', loader: Loader, mathRender: MR, stationBilingual: SB });
      const vp = VerifyCore.verifyPacket(built.html);
      expect(vp.result).toBe('closed');
      expect((vp.look || []).length).toBe(0);
    });

    // Live JSDOM: Secondary offline Scratch Canvas + 2-line error coach logging diag_one_side_only
    const algLes = MS.buildLesson({ unitId: 'ms_alg_u5', mode: 'practice' });
    const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
    openedDoms.push(dom.window);
    const doc = dom.window.document;
    const rootEl = doc.getElementById('r');
    const sups = [];
    MS.ADAPTERS.math_sec_algebra.render(algLes.blocks[0].items[0], {
      root: rootEl, el: makeElHelper(doc), isDone: () => false, lesson: algLes,
      support: (tok) => sups.push(tok), answer: () => 'recorded',
    });
    expect(rootEl.querySelector('[data-ms-sketch="1"] canvas[data-ms-sketch-canvas="1"]')).toBeTruthy();
    rootEl.querySelector('[data-ms-scratch-input="1"]').value = '2x + 5 = 13';
    rootEl.querySelector('[data-ms-scratch-check="1"]').click();
    rootEl.querySelector('[data-ms-scratch-add="1"]').click();
    rootEl.querySelector('[data-ms-scratch-input="2"]').value = '2x = 13';
    rootEl.querySelector('[data-ms-scratch-check="2"]').click();
    expect(sups).toContain('diag_one_side_only');
    expect(rootEl.querySelector('[data-ms-scratch-diag="diag_one_side_only"]')).toBeTruthy();
  });

  it('Visual Math Practice mounts offline [data-vp-sketch="1"] canvas (VerifyCore closed 0/0) and Placement routes 100% HS Ceiling to Alg 2/Stats Capstone units', () => {
    ['practice', 'check'].forEach((mode) => {
      const html = VP.buildHtml({ title: 'VP Sketch ' + mode, prefix: 'bs', mode, items: [{ id: 'i1', prompt: 'Solve 2x = 8', target: '4' }], mathRender: MR, stationBilingual: SB });
      const vp = VerifyCore.verifyPacket(html);
      expect(vp.result).toBe('closed');
      expect((vp.look || []).length).toBe(0);
      const vDom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/vp.html' });
      openedDoms.push(vDom.window);
      vDom.window.document.getElementById('vp-start').click();
      expect(vDom.window.document.querySelector('[data-vp-sketch="1"] canvas[data-vp-sketch-canvas="1"]')).toBeTruthy();
    });

    const perfectRows = [
      { id: 'ms_rat_1', strand: 'rational_ops', zone: 1, correct: true },
      { id: 'ms_rat_4', strand: 'rational_ops', zone: 2, correct: true },
      { id: 'ms_rat_7', strand: 'rational_ops', zone: 3, correct: true },
      { id: 'ms_rat_9', strand: 'rational_ops', zone: 3, hsCeiling: true, correct: true },
      { id: 'ms_rat_10', strand: 'rational_ops', zone: 3, hsCeiling: true, correct: true },
      { id: 'ms_alg_1', strand: 'proportions_algebra', zone: 1, correct: true },
      { id: 'ms_alg_4', strand: 'proportions_algebra', zone: 2, correct: true },
      { id: 'ms_alg_7', strand: 'proportions_algebra', zone: 3, correct: true },
      { id: 'ms_alg_9', strand: 'proportions_algebra', zone: 3, hsCeiling: true, correct: true },
      { id: 'ms_alg_10', strand: 'proportions_algebra', zone: 3, hsCeiling: true, correct: true },
      { id: 'ms_geo_1', strand: 'geometry_data', zone: 1, correct: true },
      { id: 'ms_geo_4', strand: 'geometry_data', zone: 2, correct: true },
      { id: 'ms_geo_7', strand: 'geometry_data', zone: 3, correct: true },
      { id: 'ms_geo_9', strand: 'geometry_data', zone: 3, hsCeiling: true, correct: true },
      { id: 'ms_geo_10', strand: 'geometry_data', zone: 3, hsCeiling: true, correct: true },
    ];
    const comp = PL.computePlacement(perfectRows);
    expect(comp.hsReady).toBe(true);
    expect(comp.capstoneReady).toBe(true);
    expect(comp.strands.rational_ops.nextStep.unitId).toBe('ms_rat_u11');
    expect(comp.strands.proportions_algebra.nextStep.unitId).toBe('ms_alg_u11');
    expect(comp.strands.geometry_data.nextStep.unitId).toBe('ms_geo_u11');

    const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
    openedDoms.push(dom.window);
    const rootEl = dom.window.document.getElementById('r');
    PL.ADAPTERS.math_placement_summary.render({ id: 'ms_pl_summary' }, {
      root: rootEl, el: makeElHelper(dom.window.document), isDone: () => false, sessionCache: { mathPlacementScores: perfectRows }, practice: () => {},
    });
    const capEl = rootEl.querySelector('[data-math-capstone="1"]');
    expect(capEl && capEl.textContent).toContain('ms_rat_u11');
    expect(capEl.textContent).toContain('ms_alg_u11');
    expect(capEl.textContent).toContain('ms_geo_u11');
  });
});

// =============================================================================
// 2. Wave 17B (#66): Ratios/DNL Studio, Geometry Studio, Studio Hub & Pathway Certificate/Links
// =============================================================================
describe('Wave 17 — 2. Wave 17B: Ratio & Geometry Live CRA Studios, Studio Hub & Pathway Certificate/Links (#66)', () => {
  it('Ratio Studio and Geometry Studio enforce strict CSP, parse all modes, render interactive SVGs, wire twoStateCheck, and build VerifyCore-closed Exit Checks', () => {
    // Ratio Studio
    const rtHtml = read('packets-ratio-teach.html');
    const rtCss = read('packets-ratio-teach.css');
    const rtSrc = read('packets_ratio_teach_studio.js');
    expect(rtHtml).toContain("connect-src 'none'");
    expect(rtHtml).toContain("style-src 'self'");
    expect(rtHtml).not.toMatch(/\sstyle\s*=\s*"/i);
    expect(rtCss.length).toBeGreaterThan(80);
    expect(rtSrc).toMatch(/twoStateCheck\s*:\s*true/);

    const rtItems = RT.parseRatioLines('3 cups : 2 batches -> 6 batches\n120 miles / 2 hours -> 5 hours\n40% of 80\nratio 2:3 total 25');
    expect(rtItems.length).toBe(4);
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openedDoms.push(dom.window);
    const doc = dom.window.document;
    const rtDnl = RT.buildRatioVisualSvg(doc, rtItems[0], { mode: 'dnl', interactive: true });
    expect(rtDnl.querySelectorAll('[data-rt-action]').length).toBeGreaterThanOrEqual(2);
    const rtTape = RT.buildRatioVisualSvg(doc, rtItems[3], { mode: 'tape', interactive: true });
    expect(rtTape.querySelectorAll('[data-rt-part]').length).toBeGreaterThanOrEqual(5);
    const rtExit = RT.buildRatioExitCheckHtml(rtItems, { title: 'Ratio Exit Check', mathRender: MR, stationBilingual: SB });
    const rtVp = VerifyCore.verifyPacket(rtExit);
    expect(rtVp.result).toBe('closed');
    expect((rtVp.look || []).length).toBe(0);

    // Geometry Studio
    const gmHtml = read('packets-geom-teach.html');
    const gmCss = read('packets-geom-teach.css');
    const gmSrc = read('packets_geom_teach_studio.js');
    expect(gmHtml).toContain("connect-src 'none'");
    expect(gmHtml).toContain("style-src 'self'");
    expect(gmHtml).not.toMatch(/\sstyle\s*=\s*"/i);
    expect(gmCss.length).toBeGreaterThan(80);
    expect(gmSrc).toMatch(/twoStateCheck\s*:\s*true/);

    const gmItems = GM.parseGeomLines('comp 35\nsupp 118\ntri 45, 65\nrect 8 x 5\ntri b=10 h=6\nprism 6 x 4 x 3\ncyl r=3 h=8\npyth a=6 b=8\npyth a=5 c=13');
    expect(gmItems.length).toBe(9);
    expect(GM.buildGeomVisualSvg(doc, gmItems[3], { interactive: true }).querySelectorAll('[data-gm-action]').length).toBeGreaterThanOrEqual(2);
    expect(GM.buildGeomVisualSvg(doc, gmItems[5], { interactive: true }).querySelectorAll('[data-gm-action]').length).toBeGreaterThanOrEqual(1);
    expect(GM.buildGeomVisualSvg(doc, gmItems[7], { interactive: true }).querySelectorAll('[data-gm-action]').length).toBeGreaterThanOrEqual(1);
    expect(GM.buildGeomVisualSvg(doc, gmItems[0], { interactive: true }).querySelectorAll('[data-gm-action]').length).toBeGreaterThanOrEqual(1);
    const gmExit = GM.buildGeomExitCheckHtml(gmItems.slice(0, 5), { title: 'Geom Exit Check', mathRender: MR, stationBilingual: SB });
    const gmVp = VerifyCore.verifyPacket(gmExit);
    expect(gmVp.result).toBe('closed');
    expect((gmVp.look || []).length).toBe(0);
  });

  it('Studio Hub lists 12 live studios, 9 HS bridges & 50 skills, and Pathway resolves Steps 14-17 studios & builds zero-PII calm mastery certificate', () => {
    expect(StudioHub.SKILL_CATALOG.length).toBe(50);
    expect(StudioHub.LIVE_TEACH_STUDIOS.length).toBe(12);
    expect(StudioHub.HS_SECONDARY_BRIDGES.length).toBe(9);
    expect(StudioHub.LIVE_TEACH_STUDIOS.some((s) => s.href === 'packets-ratio-teach.html')).toBe(true);
    expect(StudioHub.LIVE_TEACH_STUDIOS.some((s) => s.href === 'packets-geom-teach.html')).toBe(true);

    // Load packets-math-pathway.html + bank/engine/UI inside JSDOM to exercise window.AlloMathPathwayUi
    const pwDom = new JSDOM(read('packets-math-pathway.html'), { runScripts: 'outside-only', url: 'http://localhost/packets-math-pathway.html' });
    openedDoms.push(pwDom.window);
    const ctx = pwDom.getInternalVMContext();
    vm.runInContext(read('packets_math_pathway_bank.js'), ctx, { filename: 'packets_math_pathway_bank.js' });
    vm.runInContext(read('packets_math_pathway_engine.js'), ctx, { filename: 'packets_math_pathway_engine.js' });
    ctx.AlloPacketManipulatives = ctx.AlloPacketManipulatives || { mount: () => {} };
    vm.runInContext(read('packets-math-pathway.js'), ctx, { filename: 'packets-math-pathway.js' });
    if (pwDom.window.document.readyState === 'loading') {
      pwDom.window.document.dispatchEvent(new pwDom.window.Event('DOMContentLoaded'));
    }
    const ui = pwDom.window.AlloMathPathwayUi;
    expect(ui && typeof ui.resolveLiveStudioForStep === 'function').toBe(true);
    expect(typeof ui.buildPathwayCertificateHtml === 'function').toBe(true);
    expect(ui.resolveLiveStudioForStep({ step: 14 }).href).toContain('packets-ratio-teach.html');
    expect(ui.resolveLiveStudioForStep({ step: 15 }).href).toContain('packets-coord-teach.html');
    expect(ui.resolveLiveStudioForStep({ step: 16 }).href).toContain('packets-geom-teach.html');
    expect(ui.resolveLiveStudioForStep({ step: 17 }).href).toContain('packets-data-teach.html');

    const prof = pwDom.window.AlloMathPathway.createProfile('BlueFox');
    prof.learnerCode = 'BlueFox';
    prof.currentStep = 15;
    prof.milestones = Object.assign(prof.milestones || {}, { 1: { mastered: true }, 14: { mastered: true } });
    const certHtml = ui.buildPathwayCertificateHtml(prof);
    expect(certHtml).toContain('BlueFox');
    expect(certHtml).toContain('<svg');
    expect(certHtml).toContain("default-src 'none'");
  });
});

// =============================================================================
// 3. Wave 17C (#65): Longitudinal Math Growth, IEP/RTI DOCXs, Deep Studio Routing & Site Plan
// =============================================================================
describe('Wave 17 — 3. Wave 17C: Longitudinal Growth, IEP & 2-Week RTI DOCXs, Studio Deep-Routing & Manifest (#65)', () => {
  it('buildLongitudinalMathGrowth classifies resolved/improving/persistent misconceptions + u11 units, renders pure-DOM growth panel, and builds valid IEP & 2-Week RTI .docx files', () => {
    const sessions = [
      {
        id: 's1', date: '2026-12-01', start: 1000, learner: 'Sky',
        items: [
          { itemId: 'ms_rat_u11_1', activity: 'math_sec_rational', attempted: true, correct: false, supports: 'diag_sign_error:1;diag_ratio_scale:2;diag_slope_inverted_run_rise:1' },
          { itemId: 'ms_alg_u11_1', activity: 'math_sec_algebra', attempted: true, correct: true, supports: '' },
        ],
      },
      {
        id: 's2', date: '2026-12-10', start: 2000, learner: 'Sky',
        items: [
          { itemId: 'ms_rat_u11_2', activity: 'math_sec_rational', attempted: true, correct: true, supports: 'diag_ratio_scale:1' },
          { itemId: 'ms_geo_u11_1', activity: 'math_sec_geometry', attempted: true, correct: true, supports: 'diag_slope_inverted_run_rise:1' },
        ],
      },
    ];
    const growth = RR.buildLongitudinalMathGrowth(sessions, 'Sky');
    expect(growth.firstPct).toBe(50);
    expect(growth.latestPct).toBe(100);
    expect(growth.deltaPct).toBe(50);
    expect(growth.resolved.map((x) => x.code)).toContain('diag_sign_error');
    expect(growth.improving.map((x) => x.code)).toContain('diag_ratio_scale');
    expect(growth.persistent.map((x) => x.code)).toContain('diag_slope_inverted_run_rise');
    expect(growth.unitsSeen).toContain('ms_rat_u11');
    expect(growth.unitsSeen).toContain('ms_alg_u11');
    expect(growth.unitsSeen).toContain('ms_geo_u11');

    // Updated mathDiagStudioHref routes cleanly while preserving stem_geometry_grid backwards compat
    expect(RR.mathDiagStudioHref('diag_slope_inverted_run_rise')).toContain('packets-coord-teach.html');
    expect(RR.mathDiagStudioHref('diag_ratio_scale')).toContain('packets-ratio-teach.html');
    expect(RR.mathDiagStudioHref('diag_area_perimeter_swap')).toContain('packets-geom-teach.html');
    expect(RR.mathDiagStudioHref('stem_geometry_grid')).toContain('packets-manipulatives.html');

    // Pure-DOM Longitudinal Growth Panel + IEP Math Progress Report .docx
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openedDoms.push(dom.window);
    const panel = RMU.renderLongitudinalMathGrowthPanel(dom.window.document, growth, {
      mathInstruction: MI,
      onDownloadIepDocx: () => {},
    });
    expect(panel && panel.querySelector('[data-growth-status="resolved"]')).toBeTruthy();
    expect(panel.querySelector('[data-growth-status="persistent"]')).toBeTruthy();
    expect(panel.querySelector('[data-download-iep-math-docx="1"]')).toBeTruthy();

    const iepModel = RMU.buildIepMathProgressDocxModel(growth, { mathInstruction: MI });
    const iepDocx = Docx.buildGeneralHandoutDocx(iepModel, { zip: Zip });
    const iepBytes = iepDocx && (iepDocx.bytes || iepDocx);
    expect(iepBytes && iepBytes.length).toBeGreaterThan(10000);

    // 2-Week Math RTI Auto-Plan .docx
    const rtiModel = RTI.buildTwoWeekMathRtiPlanModel({
      learner: 'Sky', skill: 'Ratios & Unit Rates', topDiag: 'diag_ratio_scale', status: 'adjust',
      points: [{ date: '2026-12-01', score: 6 }, { date: '2026-12-08', score: 7 }],
    }, { mathInstruction: MI });
    const rtiDocx = Docx.buildGeneralHandoutDocx(rtiModel, { zip: Zip });
    const rtiBytes = rtiDocx && (rtiDocx.bytes || rtiDocx);
    expect(rtiBytes && rtiBytes.length).toBeGreaterThan(10000);
  });

  it('MATH_DIAG_COACHING, packets_di_triage.js, and build_packets_site.cjs route and plan all 3 new live CRA studios', () => {
    expect(MI.resolveDiagCoaching('diag_slope_inverted_run_rise').studioHref).toContain('packets-coord-teach.html');
    expect(MI.resolveDiagCoaching('diag_ratio_scale').studioHref).toContain('packets-ratio-teach.html');
    expect(MI.resolveDiagCoaching('diag_area_perimeter_swap').studioHref).toContain('packets-geom-teach.html');

    expect(Triage.studioForMathDiag('diag_slope_inverted_run_rise').href).toBe('packets-coord-teach.html');
    expect(Triage.studioForMathDiag('diag_ratio_scale').href).toBe('packets-ratio-teach.html');
    expect(Triage.studioForMathDiag('diag_area_perimeter_swap').href).toBe('packets-geom-teach.html');

    const plan = SiteBuilder.plan('.');
    expect(plan.files.has('packets-ratio-teach.html')).toBe(true);
    expect(plan.files.has('packets-ratio-teach.css')).toBe(true);
    expect(plan.files.has('packets_ratio_teach_studio.js')).toBe(true);
    expect(plan.files.has('packets-geom-teach.html')).toBe(true);
    expect(plan.files.has('packets-geom-teach.css')).toBe(true);
    expect(plan.files.has('packets_geom_teach_studio.js')).toBe(true);
  });
});

// @vitest-environment jsdom
// Comprehensive regression suite for Wave 16 (16A #55, 16B #53, 16C #54):
// 6 HS 9-12 Visual Models + IES Worked-Example Fading + MST Visuals & Routing Key + APH Large Print UI,
// NEW Coordinate Plane & Linear Functions Studio + Direct Manipulation on Time/Math Studios + Pathway DAG/Spiral UI,
// and Results MST/HS/CRA Dashboard + 1-Click Differentiated Tiered Class ZIP + Full Math Reopen + HS OMML.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');

const Models = require('../packets_math_models.js')();
const MS = require('../packet_math_secondary_builder.js');
const MSPage = require('../packets-math-secondary.js');
const VP = require('../packets_math_visual_practice.js');
const PL = require('../packet_math_placement_builder.js');
const PLPage = require('../packets-math-placement.js');
const MR = require('../packets_math_render.js');
const MI = require('../packets_math_instruction.js');
const SB = require('../packets_station_bilingual.js');
const Loader = require('../word_sounds_take_home_loader.js');
const VerifyCore = require('../packets_verify_core.js');
const Zip = require('../packets_zip.js');
const Docx = require('../packets_docx.js');
const CP = require('../packets_coord_teach_studio.js');
const StudioHub = require('../packets-math-studio.js');
const RMU = require('../packets_results_math_ui.js');
const Reopen = require('../packets_reopen.js');
const SiteBuilder = require('../dev-tools/build_packets_site.cjs');
const RR = require('../packets_results_reader.js');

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
// 1. Wave 16A (#55): HS Visual Models, Worked-Example Fading, MST Visuals & APH UI
// =============================================================================
describe('Wave 16 — 1. Wave 16A: HS Visual Models, Worked-Example Fading, MST Visuals & APH Large Print (#55)', () => {
  it('packets_math_models.js ships all 6 HS visual kinds (hsVisualSvg + matPage) and Secondary Math renders pure-DOM HS visuals, Item-1 IES fadedExample (OFF on Items 2-3 & Check), VerifyCore closed 0/0, and APH/worked-steps UI', () => {
    const hsKinds = ['exp_scale', 'radical_square', 'systems_graph', 'quadratic_box', 'trig_triangle', 'solid_3d', 'exp_growth_curve', 'rational_asymptote', 'normal_curve'];
    expect(Models.hsKinds).toEqual(hsKinds);
    hsKinds.forEach((k) => {
      expect(Models.kinds).toContain(k);
      expect(Models.secondaryKinds).toContain(k);
      const svg = Models.hsVisualSvg({ kind: k });
      expect(svg.startsWith('<svg') && svg.includes('</svg>')).toBe(true);
      const mat = Models.matPage({ lessonId: 'math-' + k, number: 'HS', title: 'HS ' + k, blocks: [{ items: [{ build: { kind: k } }] }] });
      expect(mat).toContain('<svg');
    });

    const hsUnits = [
      ['ms_rat_u9', 'exp_scale'],
      ['ms_rat_u10', 'radical_square'],
      ['ms_alg_u9', 'systems_graph'],
      ['ms_alg_u10', 'quadratic_box'],
      ['ms_geo_u9', 'trig_triangle'],
      ['ms_geo_u10', 'solid_3d'],
    ];

    hsUnits.forEach(([uid, expectedKind]) => {
      const u = MS.unitById(uid);
      expect(u && u.hsVisual && u.hsVisual.kind).toBe(expectedKind);
      expect(MS.buildHsVisualSvg(u.hsVisual)).toContain('<svg');
      expect(MSPage.buildSecondaryItemSvg(u.items[0]).svg).toContain('<svg');

      const prac = MS.buildHtml({ unitId: uid, mode: 'practice', loader: Loader, mathRender: MR, stationBilingual: SB });
      const vpPrac = VerifyCore.verifyPacket(prac.html);
      expect(vpPrac.result).toBe('closed');
      expect((vpPrac.look || []).length).toBe(0);

      const pItems = prac.lesson.blocks[0].items;
      expect(pItems[0].fadedExample && pItems[0].fadedExample.workedSteps.length).toBeGreaterThanOrEqual(1);
      expect(pItems[1].fadedExample).toBeUndefined();
      expect(pItems[2].fadedExample).toBeUndefined();

      const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
      openedDoms.push(dom.window);
      const doc = dom.window.document;
      const rootEl = doc.getElementById('r');
      const supports = [];
      MS.ADAPTERS[u.activity].render(pItems[0], {
        root: rootEl, el: makeElHelper(doc), isDone: () => false, lesson: prac.lesson,
        support: (tok) => supports.push(tok), answer: () => 'recorded',
      });
      if (pItems[0].kind !== 'geometry_visual') {
        expect(rootEl.querySelector(`[data-ms-hs-visual="${expectedKind}"] svg`)).toBeTruthy();
      } else {
        expect(rootEl.querySelector('svg')).toBeTruthy();
      }
      const feEl = rootEl.querySelector('[data-ms-faded-example="1"]');
      expect(feEl).toBeTruthy();
      const feInp = feEl.querySelector('[data-ms-faded-input="1"]');
      if (feInp && pItems[0].fadedExample.lastStepAnswer) feInp.value = pItems[0].fadedExample.lastStepAnswer;
      feEl.querySelector('[data-ms-faded-check="1"]').click();
      expect(supports).toContain('faded_example_pass');

      // Check mode strictly strips fadedExample and still passes VerifyCore closed 0/0
      const chk = MS.buildHtml({ unitId: uid, mode: 'check', loader: Loader, mathRender: MR, stationBilingual: SB });
      const vpChk = VerifyCore.verifyPacket(chk.html);
      expect(vpChk.result).toBe('closed');
      expect((vpChk.look || []).length).toBe(0);
      expect(chk.lesson.blocks[0].items[0].fadedExample).toBeUndefined();
      rootEl.textContent = '';
      MS.ADAPTERS[u.activity].render(chk.lesson.blocks[0].items[0], {
        root: rootEl, el: makeElHelper(doc), isDone: () => false, lesson: chk.lesson,
        support: () => {}, answer: () => 'recorded',
      });
      expect(rootEl.querySelector('[data-ms-faded-example="1"]')).toBeNull();
    });

    const secHtml = read('packets-math-secondary.html');
    expect(secHtml).toContain('id="ms-docx-large-print"');
    expect(secHtml).toContain('id="ms-docx-worked-steps"');
    expect(secHtml).not.toMatch(/\sstyle\s*=\s*"/i);
    const u9Les = MS.buildLesson({ unitId: 'ms_alg_u9', mode: 'practice' });
    const docxModel = MS.buildVisualMathDocxModel([u9Les], u9Les.title, [], SB, { density: 'large_print', includeWorkedSteps: true });
    expect(docxModel.density).toBe('large_print');
    expect(docxModel.workedSolutions).toBe(true);
    expect(docxModel.items[0].diagramSvg).toContain('<svg');
  });

  it('packets_math_visual_practice.js renders Item-1 #vp-faded-example (absent on Item 2 & Check) and Placement adds ms_alg_9/10 SVGs, MST Routing Key, and APH Large Print', () => {
    const vpItems = [
      { id: 'vp1', prompt: 'Solve 2x + 3 = 13', target: '5', answerKind: 'equation' },
      { id: 'vp2', prompt: 'Solve 3x - 2 = 10', target: '4', answerKind: 'equation' },
    ];
    const vpPrac = VP.buildHtml({ title: 'VP Faded', prefix: 'bs', mode: 'practice', items: vpItems, mathRender: MR, stationBilingual: SB });
    const vpRep = VerifyCore.verifyPacket(vpPrac);
    expect(vpRep.result).toBe('closed');
    expect((vpRep.look || []).length).toBe(0);

    const vpDom = new JSDOM(vpPrac, { runScripts: 'dangerously', url: 'http://localhost/vp.html' });
    openedDoms.push(vpDom.window);
    const vdoc = vpDom.window.document;
    vdoc.getElementById('vp-start').click();
    expect(vdoc.getElementById('vp-faded-example')).toBeTruthy();
    vdoc.getElementById('vp-faded-input').value = '4';
    vdoc.getElementById('vp-faded-check').click();
    expect(vdoc.getElementById('vp-faded-fb').textContent).toContain('Nice');
    vdoc.getElementById('vp-input').value = '5';
    vdoc.getElementById('vp-check').click();
    vdoc.getElementById('vp-next').click();
    expect(vdoc.getElementById('vp-faded-example')).toBeNull();

    const vpChk = VP.buildHtml({ title: 'VP Check', prefix: 'bs', mode: 'check', items: vpItems, mathRender: MR, stationBilingual: SB });
    const vpChkRep = VerifyCore.verifyPacket(vpChk);
    expect(vpChkRep.result).toBe('closed');
    expect((vpChkRep.look || []).length).toBe(0);
    expect(vpChk).not.toContain('vp-faded-example');
    expect(vpChk).not.toContain('fadedExample');

    // Placement: ms_alg_9 & ms_alg_10 SVGs + MST Routing Key + APH Large Print
    const alg9 = PL.HS_CEILING_ITEMS.find((x) => x.id === 'ms_alg_9');
    const alg10 = PL.HS_CEILING_ITEMS.find((x) => x.id === 'ms_alg_10');
    expect(PL.buildPlacementItemSvg(alg9)).toContain('x + y = 10');
    expect(PL.buildPlacementItemSvg(alg10)).toContain('<path');

    const plBuilt = PL.buildHtml({ adaptive: true, loader: Loader, mathRender: MR, stationBilingual: SB });
    const plRep = VerifyCore.verifyPacket(plBuilt.html);
    expect(plRep.result).toBe('closed');
    expect((plRep.look || []).length).toBe(0);

    const plDocx = PL.buildPlacementDocxModel({ adaptive: true, density: 'large_print' });
    expect(plDocx.adaptive).toBe(true);
    expect(plDocx.density).toBe('large_print');
    expect(plDocx.sections[0].columns).toBe(1);
    expect(plDocx.mstRoutingKey && plDocx.mstRoutingKey.hsCeilingSummary).toContain('ms_alg_9');
    expect(plDocx.sections[1].items.find((x) => x.id === 'ms_alg_10').diagramSvg).toContain('<path');

    const paperMst = PLPage.buildPaperPlacementHtml(PL, { adaptive: true, largePrint: true, mathRender: MR });
    expect(paperMst).toContain('data-mp-mst-key="1"');
    expect(paperMst).toContain('ms_alg_9, ms_alg_10');
    expect(paperMst).toContain('font-size:18pt');

    const plHtml = read('packets-math-placement.html');
    expect(plHtml).toContain('id="mp-docx-large-print"');
    expect(plHtml).not.toMatch(/\sstyle\s*=\s*"/i);
  });
});

// =============================================================================
// 2. Wave 16B (#53): Coordinate Studio, Time/Math Direct Manipulation, Hub & Pathway DAG/Spiral UI
// =============================================================================
describe('Wave 16 — 2. Wave 16B: Coordinate Plane Studio, Time/Math Studios, Studio Hub & Pathway DAG/Spiral UI (#53)', () => {
  it('Coordinate Plane Studio ships strict CSP HTML/CSS, 4 parsers, interactive SVG grid/slope/intersection, x|y table, twoStateCheck, Exit Check, and canonical DIAG_CODES', () => {
    const coordHtml = read('packets-coord-teach.html');
    const coordCss = read('packets-coord-teach.css');
    expect(coordHtml).toContain("connect-src 'none'");
    expect(coordHtml).toContain("style-src 'self'");
    expect(coordHtml).toContain("img-src 'self' data:");
    expect(coordHtml).not.toMatch(/\sstyle\s*=\s*"/i);
    expect(coordCss.length).toBeGreaterThan(100);

    const parsed = CP.parseCoordLines('y = 2x - 1\n(1, 2) -> (4, 8)\nplot (-3, 4)\ny = x + 1 ; y = -x + 5');
    expect(parsed.length).toBe(4);
    expect(parsed[0].kind).toBe('linear');
    expect(parsed[1].kind).toBe('two_points');
    expect(parsed[2].kind).toBe('point');
    expect(parsed[3].kind).toBe('system');
    expect(parsed[3].intersection).toEqual({ x: 2, y: 3 });

    const rows = CP.buildXyTableRows(parsed[0]);
    expect(rows.length).toBeGreaterThanOrEqual(5);
    expect(rows.some((r) => r.x === 0 && r.y === -1)).toBe(true);

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openedDoms.push(dom.window);
    const doc = dom.window.document;
    const svgLin = CP.buildCoordPlaneSvg(doc, parsed[0], { showTarget: true, showSlopeTriangle: true, interactive: true });
    expect(svgLin.querySelectorAll('[data-cp-point]').length).toBeGreaterThanOrEqual(25);
    expect(svgLin.querySelector('[data-cp-slope-triangle]')).toBeTruthy();

    const svgSys = CP.buildCoordPlaneSvg(doc, parsed[3], { showTarget: true, interactive: true });
    expect(svgSys.querySelector('[data-cp-intersection]')).toBeTruthy();

    expect(CP.DIAG_CODES.length).toBeGreaterThanOrEqual(4);
    CP.DIAG_CODES.forEach((code) => {
      expect(MI.resolveDiagCoaching(code)).toBeTruthy();
    });
    const cpSrc = read('packets_coord_teach_studio.js');
    expect(cpSrc).toMatch(/twoStateCheck\s*:\s*true/);
    const exitHtml = CP.buildCoordExitCheckHtml(parsed, { title: 'Coord Exit Check', mathRender: MR, stationBilingual: SB });
    expect(typeof exitHtml).toBe('string');
    expect(exitHtml.length).toBeGreaterThan(500);
  });

  it('Time & Math Teach Studios wire direct manipulation + twoStateCheck, Studio Hub keeps 50 skills + Coord Studio + 6 HS bridges, and Pathway UI surfaces DAG/Spiral/Decay/Secondary Bridge', () => {
    const tmSrc = read('packets_time_teach_studio.js');
    expect(tmSrc).toContain('data-tm-action');
    expect(tmSrc).toMatch(/twoStateCheck\s*:\s*true/);

    const mtSrc = read('packets_math_teach_studio.js');
    expect(mtSrc).toContain('data-mt-action');
    expect(mtSrc).toContain('twoStateCheck');

    expect(StudioHub.SKILL_CATALOG.length).toBe(50);
    expect(StudioHub.HS_SECONDARY_BRIDGES.length).toBe(9);
    expect(StudioHub.LIVE_TEACH_STUDIOS.some((s) => s.href === 'packets-coord-teach.html')).toBe(true);
    const hubHtml = read('packets-math-studio.html');
    expect(hubHtml).toContain('packets-coord-teach.html');

    const pwSrc = read('packets-math-pathway.js');
    expect(pwSrc).toContain('data-mpw-spiral-due');
    expect(pwSrc).toContain('data-mpw-start-spiral');
    expect(pwSrc).toContain('data-mpw-bridge-heading');
    expect(pwSrc).toContain('data-mpw-prereqs');
    expect(pwSrc).toContain('data-mpw-decay-badge');
  });
});

// =============================================================================
// 3. Wave 16C (#54): Results MST/CRA UI + Tiered Class ZIP + Math Reopen + HS OMML + Site Plan
// =============================================================================
describe('Wave 16 — 3. Wave 16C: Results MST/CRA Dashboard, Tiered Class ZIP, Full Math Reopen, HS OMML & Manifest (#54)', () => {
  it('packets_results_math_ui.js renders MST/HS/CRA cards, appends CRA rows to Small-Group Brief, and builds a 3-tier Differentiated Class ZIP with VerifyCore-closed offline HTML packets', () => {
    const mkLearner = (label, mode) => {
      const stretchItems = [
        { itemId: 'ms_rat_1', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_rat_4', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_rat_7', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_rat_9', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1;hs_ceiling_item:1;hs_ready:1' },
        { itemId: 'ms_rat_10', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1;hs_ceiling_item:1;diag_sign_error:1' },
        { itemId: 'ms_alg_1', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_4', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_7', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_9', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1;hs_ceiling_item:1;hs_ready:1' },
        { itemId: 'ms_alg_10', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1;hs_ceiling_item:1;hs_ready:1' },
        { itemId: 'ms_geo_1', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_4', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_7', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_9', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1;hs_ceiling_item:1;hs_ready:1' },
        { itemId: 'ms_geo_10', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1;hs_ceiling_item:1;hs_ready:1' },
      ];
      const builderItems = [
        { itemId: 'ms_rat_1', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_rat_4', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_rat_7', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1;diag_sign_error:1' },
        { itemId: 'ms_rat_5', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_rat_6', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_1', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_4', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_7', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1;diag_eq_inverse:1' },
        { itemId: 'ms_alg_5', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_6', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_1', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_4', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_7', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_5', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_6', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
      ];
      const bridgeItems = [
        { itemId: 'ms_rat_1', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1;diag_sign_error:1' },
        { itemId: 'ms_rat_4', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
        { itemId: 'ms_rat_7', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
        { itemId: 'ms_rat_2', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1;diag_sign_error:1' },
        { itemId: 'ms_rat_3', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_1', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1;diag_eq_inverse:1' },
        { itemId: 'ms_alg_4', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_7', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_2', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
        { itemId: 'ms_alg_3', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_1', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_4', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_7', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_2', activity: 'math_placement_item', correct: false, supports: 'mst_adaptive:1' },
        { itemId: 'ms_geo_3', activity: 'math_placement_item', correct: true, supports: 'mst_adaptive:1' },
      ];
      return {
        label,
        sessions: [{
          id: 's-' + label, date: '2026-12-26', start: 1000, form: 'MST_ADAPTIVE', measure: 'hs_math_placement',
          learner: label,
          items: mode === 'stretch' ? stretchItems : (mode === 'builder' ? builderItems : bridgeItems),
        }],
      };
    };

    const learners = [mkLearner('Maya', 'stretch'), mkLearner('Leo', 'builder'), mkLearner('Sam', 'bridge')];
    const groupReport = RR.groupMathPlacementReport(learners);

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openedDoms.push(dom.window);
    const sec = RMU.renderPlacementMstAndDiagSection(dom.window.document, groupReport, {
      learners,
      reader: RR,
      mathInstruction: MI,
    });
    expect(sec).toBeTruthy();
    expect(sec.querySelector('[data-placement-mode="adaptive"]')).toBeTruthy();
    expect(sec.querySelector('[data-placement-hs-ready="1"]')).toBeTruthy();
    expect(sec.querySelectorAll('[data-placement-cra-code]').length).toBeGreaterThanOrEqual(1);

    const briefRows = [];
    RMU.appendPlacementCraRowsToBrief(briefRows, groupReport, learners, { reader: RR, mathInstruction: MI });
    expect(briefRows.length).toBeGreaterThanOrEqual(2);

    // Capture generated tiered HTML packets as they are added to the ZIP
    const capturedHtmls = [];
    const spyZip = {
      create: () => {
        const real = Zip.create();
        return {
          add: (name, data) => {
            if (/\.html$/i.test(String(name || ''))) {
              const txt = typeof data === 'string' ? data : new TextDecoder().decode(data);
              capturedHtmls.push({ name, html: txt });
            }
            return real.add(name, data);
          },
          finish: () => real.finish(),
          toBytes: typeof real.toBytes === 'function' ? () => real.toBytes() : undefined,
        };
      },
    };

    const zipOut = RMU.buildTieredMathClassZip(groupReport, {
      learners,
      reader: RR,
      zip: spyZip,
      secBuilder: MS,
      loader: Loader,
      mathRender: MR,
      stationBilingual: SB,
      mathInstruction: MI,
    });
    expect(zipOut && zipOut.ok).toBe(true);
    expect(zipOut.tiers.length).toBe(3);
    expect(zipOut.manifestCsv).toContain('Maya');
    expect(zipOut.manifestCsv).toContain('Leo');
    expect(zipOut.manifestCsv).toContain('Sam');
    expect(capturedHtmls.length).toBe(3);
    capturedHtmls.forEach((pkt) => {
      const vp = VerifyCore.verifyPacket(pkt.html);
      expect(vp.result, `${pkt.name} VerifyCore`).toBe('closed');
      expect((vp.look || []).length).toBe(0);
    });
  });

  it('packets_reopen.js round-trips Secondary Math & Adaptive Placement HTML, packets_docx.js emits HS OMML + 18pt APH + worked steps, practice UI exposes toggles, and build_packets_site.cjs plans all new assets', () => {
    // Round-trip Reopen
    const secBuilt = MS.buildHtml({ unitId: 'ms_alg_u9', form: 'B', homeLanguages: ['es'], loader: Loader, mathRender: MR, stationBilingual: SB });
    const secId = Reopen.identify(secBuilt.html, { verify: VerifyCore });
    expect(secId && secId.reopens).toBe(true);
    expect(secId.makerHref).toContain('packets-math-secondary.html#');
    const secRead = Reopen.readMathSecondary(secBuilt.html, { verify: VerifyCore });
    expect(secRead && secRead.ok).toBe(true);
    expect(secRead.secondary.unitId).toBe('ms_alg_u9');
    expect(secRead.secondary.form).toBe('B');

    const plBuilt = PL.buildHtml({ adaptive: true, homeLanguages: ['es'], loader: Loader, mathRender: MR, stationBilingual: SB });
    const plId = Reopen.identify(plBuilt.html, { verify: VerifyCore });
    expect(plId && plId.reopens).toBe(true);
    expect(plId.makerHref).toContain('packets-math-placement.html#');
    const plRead = Reopen.readMathPlacement(plBuilt.html, { verify: VerifyCore });
    expect(plRead && plRead.ok).toBe(true);
    expect(plRead.placement.adaptive).toBe(true);

    // HS OMML in packets_docx.js
    expect(Docx.formatMathRunsXml('sin(\u03b8)').join('')).toContain('<m:func>');
    expect(Docx.formatMathRunsXml('f(x) = 2x^2 - 3').join('')).toContain('<m:oMath>');
    expect(Docx.formatMathRunsXml('x = \u00b15').join('')).toContain('\u00b1');
    expect(Docx.formatMathRunsXml('3.2 \u00d7 10^5').join('')).toContain('<m:sSup>');
    expect(Docx.formatMathRunsXml('on 12/25').join('')).not.toContain('<m:f>');

    // Practice HTML APH Large Print & Worked Steps toggles
    const pracHtml = read('packets-math-practice.html');
    expect(pracHtml).toContain('id="f-ws-density"');
    expect(pracHtml).toContain('value="large_print"');
    expect(pracHtml).toContain('id="f-ws-worked-steps"');

    // Site build manifest plan() includes all new Wave 16 assets
    const plan = SiteBuilder.plan('.');
    expect(plan.files.has('packets-coord-teach.html')).toBe(true);
    expect(plan.files.has('packets-coord-teach.css')).toBe(true);
    expect(plan.files.has('packets_coord_teach_studio.js')).toBe(true);
    expect(plan.files.has('packets_results_math_ui.js')).toBe(true);
  });
});

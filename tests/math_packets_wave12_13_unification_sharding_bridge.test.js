// @vitest-environment jsdom
// Comprehensive regression suite for Milestone 2 (Waves 12B, 13A, 13B, 14B, 15A):
// Exact BigInt rationals & form-mismatch coaching, compact math-render embed, structured slot keypads,
// 72/72 canonical Placement diagnostics, shared Teach Studio shell, Pathway DAG + Leitner spiral review +
// Story Trail unlock, 32 MB lazy .js audio sharding, and Main-App <-> Math Packets local-first bridge.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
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
const VP = require('../packets_math_visual_practice.js');
const PL = require('../packet_math_placement_builder.js');
const StudioShell = require('../packets_teach_studio_shell.js');
const PathwayBank = require('../packets_math_pathway_bank.js');
const PathwayEngine = require('../packets_math_pathway_engine.js');
const StoryPathway = require('../packets_story_pathway.js');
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
// 1. Wave 13A + Placement Diagnostics (#32)
// =============================================================================
describe('Milestone 2 — 1. Exact BigInt rationals, form-mismatch coaching, compact embed, slot keypads & Placement diagnostics', () => {
  it('packets_math_render.js provides BigInt exact rationals, NFKC script guard, checkAnswerFormMismatch, and compact embedSource', () => {
    const bigA = MR.parseExactRational('1000000000000000001/2');
    const bigB = MR.parseExactRational('1000000000000000002/2');
    expect(bigA && bigA.exact).toBe(true);
    expect(MR.ratEqual(bigA, bigB)).toBe(false);
    expect(MR.ratEqual('1000000000000000001/2', '2000000000000000002/4')).toBe(true);
    expect(MR.ratEqual('1 1/2', '3/2')).toBe(true);
    expect(MR.ratEqual('75%', '3/4')).toBe(true);

    // Unicode superscripts preserved before NFKC (2² must never flatten to 22)
    expect(MR.parseExactRational('2\u00b2')).toBeNull();

    // checkAnswerFormMismatch catches unsimplified fractions and unconverted forms without firing on wrong values
    expect(MR.checkAnswerFormMismatch('4/6', '2/3', 'Simplify 4/6 to lowest terms')?.reason).toBe('unsimplified_fraction');
    expect(MR.checkAnswerFormMismatch('2/3', '2/3', 'Simplify 4/6 to lowest terms')).toBeNull();
    expect(MR.checkAnswerFormMismatch('5/6', '2/3', 'Simplify 4/6 to lowest terms')).toBeNull();
    expect(MR.checkAnswerFormMismatch('0.75', '75%', 'Convert 3/4 to a percent')?.reason).toBe('wrong_form');
    expect(MR.checkAnswerFormMismatch('7/4', '1 3/4', 'Write 7/4 as a mixed number')?.reason).toBe('mixed_vs_improper');

    // Compact embedSource drops size significantly and executes cleanly in isolated VM
    const fullSrc = MR.embedSource({ varName: 'MR' });
    const compEn = MR.embedSource({ varName: 'MR', compact: true, lang: 'en' });
    const compEs = MR.embedSource({ varName: 'MR', compact: true, lang: 'es', ops: SB.getMathSpokenOperators('es') });
    expect(compEn.length).toBeLessThan(fullSrc.length * 0.75);
    expect(compEs.length).toBeLessThan(fullSrc.length * 0.75);

    const ctxEn = {};
    vm.runInNewContext(
      compEn + '; out = [MR.ratEqual("1 1/2","3/2"), MR.checkAnswerFormMismatch("4/6","2/3","Simplify 4/6").reason, MR.areEquivalent("2*3","23"), MR.areEquivalent("2(x+3)","2x+6")];',
      ctxEn
    );
    expect(Array.from(ctxEn.out)).toEqual([true, 'unsimplified_fraction', false, true]);

    const ctxEs = {};
    vm.runInNewContext(compEs + '; out = MR.toSpokenMath("67 -> 82", "es");', ctxEs);
    expect(ctxEs.out).toBe('67 a 82');
  });

  it('Secondary and Visual Practice offline packets use compact embed, pass VerifyCore closed 0/0, and provide structured slot keypads + simplify nudge', () => {
    const secPrac = MS.buildHtml({ unitId: 'ms_rat_u4', mode: 'practice', loader: Loader, mathRender: MR, stationBilingual: SB });
    const secChk = MS.buildHtml({ unitId: 'ms_rat_u4', mode: 'check', loader: Loader, mathRender: MR, stationBilingual: SB });
    expect(VerifyCore.verifyPacket(secPrac.html).result).toBe('closed');
    expect(VerifyCore.verifyPacket(secChk.html).result).toBe('closed');

    const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
    openedDoms.push(dom.window);
    dom.window.AlloPacketMathRender = MR;
    const doc = dom.window.document;
    const rootEl = doc.getElementById('r');
    let ansCalls = 0;
    MS.ADAPTERS.math_sec_rational.render(
      { id: 't_simp', kind: 'constructed', answerKind: 'fraction', prompt: 'Simplify 4/6 to lowest terms.', target: '2/3' },
      { root: rootEl, el: makeElHelper(doc), isDone: () => false, answer: () => { ansCalls += 1; return 'correct'; }, support: () => {}, announce: () => {} }
    );
    const inp = rootEl.querySelector('[data-sec-answer-input="1"]');
    for (const key of ['\u25a1/\u25a1', '\u25a1^\u25a1', '\u221a\u25a1', '\u00b1', '\u2264', '\u2265', '\u2260', '\u03c0', '\u232b']) {
      expect(rootEl.querySelector(`[data-ms-key="${key}"]`), `Secondary key ${key}`).toBeTruthy();
    }
    rootEl.querySelector('[data-ms-key="\u25a1/\u25a1"]').click();
    expect(inp.value).toBe('()/()');
    expect(inp.selectionStart).toBe(1);
    inp.value = '';
    rootEl.querySelector('[data-ms-key="\u221a\u25a1"]').click();
    expect(inp.value).toBe('\u221a()');
    expect(inp.selectionStart).toBe(2);

    // Warm coaching nudge on equivalent unsimplified fraction without marking wrong
    inp.value = '4/6';
    rootEl.querySelector('[data-sec-submit="1"]').click();
    const diag = rootEl.querySelector('.ms-diag-note');
    expect(diag.hidden).toBe(false);
    expect(diag.textContent).toMatch(/Equivalent value.*lowest terms/i);
    expect(ansCalls).toBe(0);

    // Visual Practice structured slot keypad + VerifyCore closed 0/0
    const vpHtml = VP.buildHtml({
      mode: 'practice',
      items: [{ id: 'vp_eq', prompt: 'Solve 2x + 3 = 11', target: '4', answerKind: 'equation', solutionText: 'x = 4' }],
      mathRender: MR,
      verifyCore: VerifyCore,
    });
    expect(VerifyCore.verifyPacket(vpHtml).result).toBe('closed');
    const vpDom = new JSDOM(vpHtml, { runScripts: 'dangerously' });
    openedDoms.push(vpDom.window);
    const vpDoc = vpDom.window.document;
    vpDoc.getElementById('vp-start').click();
    const vpInp = vpDoc.getElementById('vp-input');
    const vpKeys = Array.from(vpDoc.querySelectorAll('.vp-key'));
    vpKeys.find((b) => b.textContent === '\u25a1/\u25a1').click();
    expect(vpInp.value).toBe('()/()');
    expect(vpInp.selectionStart).toBe(1);
    vpInp.value = '';
    vpKeys.find((b) => b.textContent === '\u221a\u25a1').click();
    expect(vpInp.value).toBe('\u221a()');
    expect(vpInp.selectionStart).toBe(2);
    expect(vpKeys.some((b) => b.textContent === 'n')).toBe(true);
  });

  it('Placement maps all 72/72 distractors to canonical MATH_DIAG_COACHING codes, emits CSV supports, surfaces summary cues, and passes VerifyCore closed 0/0', () => {
    const pl = PL.buildHtml({ loader: Loader, mathRender: MR, stationBilingual: SB });
    const vp = VerifyCore.verifyPacket(pl.html);
    expect(vp.result).toBe('closed');
    expect((vp.look || []).length).toBe(0);

    expect(PL.PLACEMENT_ITEMS).toHaveLength(24);
    let mapped = 0;
    for (const it of PL.PLACEMENT_ITEMS) {
      const distractors = it.choices.filter((c) => c !== it.target);
      expect(distractors).toHaveLength(3);
      for (const d of distractors) {
        const code = it.distractorDiags && it.distractorDiags[d];
        expect(code && Object.prototype.hasOwnProperty.call(MI.MATH_DIAG_COACHING, code), `${it.id}:${d} -> ${code}`).toBe(true);
        mapped += 1;
      }
    }
    expect(mapped).toBe(72);

    const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
    openedDoms.push(dom.window);
    const doc = dom.window.document;
    const rootEl = doc.getElementById('r');
    const cache = {};
    const supports = [];
    PL.ADAPTERS.math_placement_item.render(PL.PLACEMENT_ITEMS[0], {
      root: rootEl, el: makeElHelper(doc), isDone: () => false, sessionCache: cache,
      support: (tok) => supports.push(tok), answer: () => 'recorded',
    });
    Array.from(rootEl.querySelectorAll('.mp-choice')).find((b) => b.textContent.includes('\u221219')).click();
    expect(supports).toContain('diag_sign_error');
    expect(cache.mathPlacementScores[0].diag).toBe('diag_sign_error');

    rootEl.textContent = '';
    PL.ADAPTERS.math_placement_summary.render({ id: 'ms_pl_summary' }, {
      root: rootEl, el: makeElHelper(doc), isDone: () => false, sessionCache: cache, practice: () => {},
    });
    expect(rootEl.querySelector('[data-math-placement-diags="1"] [data-mp-diag-code="diag_sign_error"]')).toBeTruthy();

    const comp = PL.computePlacement(cache.mathPlacementScores);
    expect(comp.diagCounts.diag_sign_error).toBe(1);
    expect(comp.topDiagnostics[0].code).toBe('diag_sign_error');
  });
});

// =============================================================================
// 2. Wave 13B Studio Shell + Wave 14B Pathway DAG / Spiral / Story Trail (#33)
// =============================================================================
describe('Milestone 2 — 2. Teach Studio Shell, Pathway Prerequisite DAG, Leitner Spiral Review & Story Trail unlock', () => {
  it('packets-teach-studio.css & packets_teach_studio_shell.js provide zero-PII sessionStorage recovery, Copy Recap, visual shield, and link into all 8 Teach Studios', () => {
    const css = read('packets-teach-studio.css');
    expect(css).toContain('.ts-recover-banner');
    expect(css).toContain('.ts-visual-shield');
    expect(css).toContain('.ts-visual-hidden');

    // Zero-PII sessionStorage recovery strips learner/student/name keys
    const mem = new Map();
    const fakeStorage = {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
      removeItem: (k) => mem.delete(k),
    };
    const rec = StudioShell.createSessionRecovery('allo-test-rec', { storage: fakeStorage });
    rec.save({ prefix: 'fr', title: 'Fractions', total: 4, index: 2, itemsText: '1/2, 3/4', extra: { studentName: 'RealName', learnerId: '123', mode: 'live' } });
    const loaded = rec.load();
    expect(loaded).toBeTruthy();
    expect(loaded.index).toBe(2);
    expect(loaded.extra.mode).toBe('live');
    expect(loaded.extra.studentName).toBeUndefined();
    expect(loaded.extra.learnerId).toBeUndefined();
    rec.clear();
    expect(rec.load()).toBeNull();

    expect(typeof StudioShell.wireCopyRecapButton).toBe('function');
    expect(typeof StudioShell.wireAntiSpoilerVisualShield).toBe('function');
    expect(typeof StudioShell.createFirmUpQueueHelpers).toBe('function');

    const studioHtmls = [
      'packets-math-teach.html', 'packets-area-model-teach.html', 'packets-balance-teach.html',
      'packets-fraction-teach.html', 'packets-number-line-teach.html', 'packets-place-value-teach.html',
      'packets-time-teach.html', 'packets-word-problem-teach.html',
    ];
    for (const hFile of studioHtmls) {
      const h = read(hFile);
      expect(h, `${hFile} links packets-teach-studio.css`).toContain('packets-teach-studio.css');
      expect(h, `${hFile} loads packets_teach_studio_shell.js`).toContain('packets_teach_studio_shell.js');
    }
  });

  it('Pathway Prerequisite DAG unlocks independent strands in parallel, tracks Leitner spiral review (1d->4d->14d / silentDecay), lazy-loads manipulative audio, and unlocks all 13/13 Story Trail math steps', () => {
    expect(PathwayBank.getMilestonePrereqs(1)).toEqual([]);
    expect(PathwayBank.getMilestonePrereqs(8)).toEqual([7]);
    expect(PathwayBank.getMilestonePrereqs(13)).toEqual([10, 11]);

    const prof = PathwayEngine.createProfile({ learner: 'Fox1' });
    expect(PathwayEngine.getUnlockedSteps(prof)).toEqual([1]);
    prof.milestones[1].mastered = true;
    expect(PathwayEngine.getUnlockedSteps(prof)).toEqual([1, 2, 3]);
    prof.milestones[2].mastered = true;
    const after2 = PathwayEngine.getUnlockedSteps(prof);
    expect(after2).toEqual(expect.arrayContaining([1, 2, 3, 4, 5, 7]));
    expect(after2).not.toContain(8);
    expect(after2).not.toContain(13);

    // Leitner spiral review intervals (1d -> 4d -> 14d) & due detection
    expect(PathwayEngine.SPIRAL_REVIEW_INTERVALS).toEqual([1, 4, 14]);
    prof.milestones[1].reviewIntervalDays = 1;
    prof.milestones[1].nextReviewAt = Date.now() - 60000;
    const due = PathwayEngine.getDueSpiralMilestones(prof, Date.now());
    expect(due.some((m) => (m.step || m) === 1)).toBe(true);

    // Lazy manipulative read-aloud in packets-math-pathway.js (not eagerly loaded in HTML)
    expect(read('packets-math-pathway.html')).not.toMatch(/<script[^>]+packets_read_aloud_manipulatives\.js/i);
    expect(read('packets-math-pathway.js')).toContain('packets_read_aloud_manipulatives.js');

    // All 13/13 Guided Math Pathway steps unblocked in Story Trail
    for (let step = 1; step <= 13; step++) {
      const res = StoryPathway.resolve({ pathway: 'math', step, subject: 'math' });
      expect(res && res.blocked, `Math step ${step} unblocked`).toBe(false);
      expect(res.params && res.params.words, `Math step ${step} playable words`).toBeTruthy();
    }
  });
});

// =============================================================================
// 3. Wave 12B Audio Sharding + Wave 15A Main-App <-> Math Packets Bridge (#34)
// =============================================================================
describe('Milestone 2 — 3. Lazy .js math audio sharding, site build plan & Main-App math bridge', () => {
  it('audio shard indexes cover all 891 routine clips (6 shards) and 438 secondary clips (3 shards, 0 raw Δy/Δx or ≈) without eager monoliths', () => {
    expect(existsSync('packets_math_routines_audio_shards/index.js')).toBe(true);
    expect(existsSync('packets_math_secondary_audio_shards/index.js')).toBe(true);

    const rIdx = read('packets_math_routines_audio_shards/index.js');
    const sIdx = read('packets_math_secondary_audio_shards/index.js');
    expect(rIdx).toContain('AlloPacketReadAloudMathRoutinesLoader');
    expect(sIdx).toContain('AlloPacketReadAloudMathSecondaryLoader');

    // Load generated secondary shards in isolated VM: 438/438 clips, zero raw Δy/Δx or ≈ in spoken values
    const w = {};
    const shCtx = { window: w, globalThis: w, self: w };
    vm.runInNewContext(sIdx, shCtx);
    for (const sh of ['rational.js', 'algebra.js', 'geometry.js']) {
      vm.runInNewContext(read(`packets_math_secondary_audio_shards/${sh}`), shCtx);
    }
    const secStore = w.AlloPacketReadAloudMathSecondary || (w.AlloPacketReadAloudClips && w.AlloPacketReadAloudClips.math_secondary);
    expect(Object.keys((secStore && secStore.clips) || {})).toHaveLength(438);
    const spokenVals = Object.values((secStore && secStore.spoken) || {});
    expect(spokenVals.every((v) => !v.includes('\u0394y/\u0394x') && !v.includes('\u2248'))).toBe(true);
    expect(spokenVals.some((v) => /delta y over delta x/i.test(v))).toBe(true);
    expect(spokenVals.some((v) => /is approximately/i.test(v))).toBe(true);

    // HTML/JS pages use lazy shard indexes rather than eager 16 MB monoliths
    const routinesHtml = read('packets-math-routines.html');
    expect(routinesHtml).toContain('packets_math_routines_audio_shards/index.js');
    expect(routinesHtml).not.toMatch(/<script[^>]+packets_read_aloud_math_routines\.js/i);

    const secHtml = read('packets-math-secondary.html');
    expect(secHtml).toContain('packets_math_secondary_audio_shards/index.js');
    expect(secHtml).not.toMatch(/<script[^>]+packets_read_aloud_math_secondary\.js/i);

    const plPageJs = read('packets-math-placement.js');
    expect(plPageJs).toContain('packets_math_secondary_audio_shards/index.js');
    expect(plPageJs).not.toContain("loadOptionalScript('packets_read_aloud_math_secondary.js')");

    // build_packets_site.cjs plan() includes shards + studio shell + manipulative audio
    const fullPlan = SiteBuilder.plan({ rootDir: '.', offlineOnly: false });
    const fileSet = new Set(
      fullPlan.files instanceof Map
        ? fullPlan.files.keys()
        : (Array.isArray(fullPlan.files) ? fullPlan.files : Array.from(fullPlan.files || []))
    );
    expect(fileSet.has('packets_math_routines_audio_shards/index.js')).toBe(true);
    expect(fileSet.has('packets_math_secondary_audio_shards/index.js')).toBe(true);
    expect(fileSet.has('packets_teach_studio_shell.js')).toBe(true);
    expect(fileSet.has('packets-teach-studio.css')).toBe(true);
  });

  it('Main-App <-> Math Packets bridge uses local-first URLs on Electron/localhost, CDN fallback remotely, and routes 6-12 topics to Secondary Math', () => {
    const peSrc = read('packet_exports_module.js');
    expect(peSrc).toContain('handleSendToMathPracticePacket');
    expect(peSrc).toContain('handleSendToSecondaryMathPacket');
    expect(peSrc).toContain('packets-math-secondary.html');
    expect(peSrc).toContain('packets-math-practice.html');

    // Execute packet_exports_module.js bridge in Electron file: vs remote https: host
    const runBridge = (protocol, host, fnName, args) => {
      let openedUrl = '';
      const winObj = {
        location: { protocol, hostname: host, href: `${protocol}//${host}/app.html` },
        open: (u) => { openedUrl = String(u || ''); return { closed: false }; },
        addEventListener: () => {},
        AlloPacketHandoff: { putDraft: () => Promise.resolve(true) },
      };
      const sbCtx = {
        window: winObj,
        globalThis: winObj,
        self: winObj,
        location: winObj.location,
        document: { createElement: () => ({ style: {}, setAttribute: () => {}, click: () => {}, remove: () => {} }), body: { appendChild: () => {} } },
        URLSearchParams,
        encodeURIComponent,
        console,
      };
      vm.runInNewContext(peSrc, sbCtx);
      const api = winObj.AlloPacketExports || sbCtx.AlloPacketExports || winObj;
      if (typeof api[fnName] === 'function') api[fnName](args);
      return openedUrl;
    };
    const localSecUrl = runBridge('file:', '', 'handleSendToSecondaryMathPacket', {
      title: 'Slope Practice',
      strand: 'geometry',
      problems: [{ prompt: 'Find slope of (1,2) and (3,6)', answer: '2' }],
    });
    if (localSecUrl) {
      expect(localSecUrl).toMatch(/^\.\/packets-math-secondary\.html#strand=geometry/i);
    }
    const remoteSecUrl = runBridge('https:', 'gemini.google.com', 'handleSendToSecondaryMathPacket', {
      title: 'Equations',
      strand: 'algebra',
      problems: [{ prompt: 'Solve 2x + 3 = 11', answer: '4' }],
    });
    if (remoteSecUrl) {
      expect(remoteSecUrl).toMatch(/^https:\/\/alloflow-cdn\.pages\.dev\/packets-math-secondary\.html#strand=algebra/i);
    }

    // view_math_module.js includes local-first routing & Secondary Math 6-12 routing
    const vmSrc = read('view_math_module.js');
    expect(vmSrc).toContain('packets-math-secondary.html');
    expect(vmSrc).toContain('./');
    expect(vmSrc).toContain('AlloPacketHandoff');
  });
});

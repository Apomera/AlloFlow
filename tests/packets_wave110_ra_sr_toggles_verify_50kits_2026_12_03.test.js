// Wave 110 verification (2026-12-03):
// - 100% Interactive Student-Runtime Worked-Example Parity: Practice-only "See worked example" toggles
//   in Read-Along (read_along.js) and Symbol Runner (symbol_runner.js), logging workedExample once and omitted in Check mode
// - packets_verify_core.js countWorkedExamples visibility for Maze Reading, Read-Along, and Symbol Runner Practice packets
//   while strictly omitting in Check mode and preserving Verify/Open invariants
// - 50/64 In-Place Bilingual Family Kits — 100% of all eligible Practice Starter Packs (still 64 packs total)
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

function loadModules(files) {
  const ctx = vm.createContext({
    console,
    TextEncoder,
    TextDecoder,
    URL,
    Blob,
    crypto: webcrypto,
    btoa,
    atob,
    setTimeout,
    clearTimeout,
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  for (const f of files) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  return ctx;
}

function bootStudentFile(html) {
  const dom = new JSDOM(html, {
    url: 'https://packets.local/w110-student.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      w.Audio = class {
        constructor() { this.playbackRate = 1; this.preservesPitch = true; }
        play() { return Promise.resolve(); }
        pause() {}
      };
      w.URL.createObjectURL = () => 'blob:w110-student';
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = function () {};
    },
  });
  openWindows.push(dom.window);
  const w = dom.window;
  const d = w.document;
  const readState = () => {
    for (let i = 0; i < w.localStorage.length; i++) {
      const k = w.localStorage.key(i);
      if (/^alloflow-take-home:/.test(k)) return JSON.parse(w.localStorage.getItem(k));
    }
    return null;
  };
  return {
    w,
    d,
    readState,
    start(name = 'Jay3') {
      const inp = d.getElementById('learner-name');
      if (inp) inp.value = name;
      const btn = d.querySelector('#app button.primary') || d.querySelector('button.primary');
      if (btn) btn.click();
      const begin = d.querySelector('[data-check-begin]');
      if (begin) begin.click();
    },
  };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 110 Task 1 & 2: Read-Along & Symbol Runner Practice Toggles + Verify Core Visibility', () => {
  it('renders Practice-only See worked example toggle in Read-Along, logs workedExample once, omits in Check mode, and surfaces in verifyPacket', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packet_read_along_builder.js',
      'packets_verify_core.js',
    ]);
    const TH = ctx.AlloWordSoundsTakeHome;
    const RA = ctx.AlloPacketReadAlong;
    const VERIFY = ctx.AlloPacketVerify;

    const raMade = RA.lessonFromReadAlong({
      loader: TH,
      title: 'Why Seasons Change',
      text: 'Earth tilts on its axis as it moves around the Sun. That steady tilt gives us spring, summer, fall, and winter.',
      questions: [{ id: 'q1', kind: 'mc', prompt: 'What causes the seasons?', choices: ['Earth\'s tilt', 'Ocean tides'], answer: 0 }],
    });
    const built = RA.buildReadAlongPacket({ loader: TH, made: raMade });
    const rep = VERIFY.verifyPacket(built.html);
    expect([rep.ok, rep.result]).toEqual([true, 'closed']);
    expect(rep.counts).toMatchObject({ notExpected: 0, look: 0 });
    expect(rep.about.workedExampleCount).toBeGreaterThanOrEqual(1);
    expect(rep.plain.about.some((l) => /Practice worked examples:/i.test(l))).toBe(true);

    const app = bootStudentFile(built.html);
    app.start('Jay3');
    const btn = app.d.querySelector('[data-ra-example-btn]');
    const box = app.d.querySelector('[data-ra-example]');
    expect(btn).toBeTruthy();
    expect(box).toBeTruthy();
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(box.hidden).toBe(true);

    btn.click();
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(btn.textContent).toBe('Hide worked example');
    expect(box.hidden).toBe(false);
    expect(box.textContent).toContain('Parallel example:');
    expect(box.textContent).toContain('The text explains that');

    btn.click();
    btn.click();
    const st = app.readState();
    expect(st && st.items && st.items[0] && st.items[0].supports && st.items[0].supports.workedExample).toBe(1);

    // Help-ladder Check mode strictly omits worked-example toggle & Verify count
    const raCheckMade = RA.lessonFromReadAlong({
      loader: TH,
      title: 'Why Seasons Change',
      text: 'Earth tilts on its axis as it moves around the Sun. That steady tilt gives us spring, summer, fall, and winter.',
      questions: [{ id: 'q1', kind: 'mc', prompt: 'What causes the seasons?', choices: ['Earth\'s tilt', 'Ocean tides'], answer: 0 }],
      helpPlan: { mode: 'check', steps: [], before: false, afterItem: false },
    });
    const checkHtml = RA.buildReadAlongPacket({ loader: TH, made: raCheckMade }).html;
    const checkRep = VERIFY.verifyPacket(checkHtml);
    expect(checkRep.about.workedExampleCount).toBeUndefined();
    const checkApp = bootStudentFile(checkHtml);
    checkApp.start('Jay4');
    expect(checkApp.d.querySelector('[data-ra-example-btn]')).toBeNull();
    expect(checkApp.d.querySelector('[data-ra-example]')).toBeNull();
  });

  it('renders Practice-only See worked example toggle in Symbol Runner, omits in Check mode, and surfaces in verifyPacket for Symbol Runner & Maze', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packet_symbol_runner_builder.js',
      'packet_maze_builder.js',
      'packets_verify_core.js',
    ]);
    const TH = ctx.AlloWordSoundsTakeHome;
    const SRB = ctx.AlloPacketSymbolRunner;
    const MAZE = ctx.AlloPacketMaze;
    const VERIFY = ctx.AlloPacketVerify;
    const SR = TH.CHECK_ADAPTERS.symbol_runner;

    // 1. Direct Symbol Runner adapter render in Practice (standard, dots, stroop) vs Check
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);
    const d = dom.window.document;
    const makeEl = (tag, attrs, kids) => {
      const n = d.createElement(tag);
      for (const [k, v] of Object.entries(attrs || {})) {
        if (k === 'on') for (const [ek, fn] of Object.entries(v)) n.addEventListener(ek, fn);
        else if (k === 'text') n.textContent = v;
        else if (k === 'hidden') n.hidden = !!v;
        else n.setAttribute(k, v);
      }
      for (const kid of kids || []) {
        if (kid == null) continue;
        n.appendChild(typeof kid === 'string' ? d.createTextNode(kid) : kid);
      }
      return n;
    };

    const modeCases = [
      { item: SR.prepare({ word: 'b', answer: 'b', choices: ['b', 'd', 'p', 'q'] }).item, expectText: 'b vs. d' },
      { item: SR.prepare({ word: '5', answer: '5', dots: 5, choices: ['3', '4', '5', '6'] }).item, expectText: 'Group the dots' },
      { item: SR.prepare({ word: 'RED', answer: 'blue', stroopInk: '#2563eb', choices: ['red', 'blue', 'green', 'gold'] }).item, expectText: 'ink color' },
    ];
    for (const mc of modeCases) {
      const supports = [];
      const rootP = d.createElement('div');
      d.body.appendChild(rootP);
      SR.render(mc.item, {
        root: rootP, check: false, L: SR.labels, el: makeEl,
        fmt: (s, m) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => m[k]),
        image: () => null, support: (name) => supports.push(name), announce: () => {},
        isDone: () => false, answer: () => 'correct', noFocus: true,
      });
      const btn = rootP.querySelector('[data-sr-example-btn]');
      const box = rootP.querySelector('[data-sr-example]');
      expect(btn).toBeTruthy();
      expect(box && box.hidden).toBe(true);
      btn.click();
      expect(box.hidden).toBe(false);
      expect(box.textContent).toContain(mc.expectText);
      btn.click();
      btn.click();
      expect(supports.filter((s) => s === 'workedExample')).toHaveLength(1);

      const rootC = d.createElement('div');
      d.body.appendChild(rootC);
      SR.render(mc.item, {
        root: rootC, check: true, L: SR.labels, el: makeEl,
        fmt: (s, m) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => m[k]),
        image: () => null, support: () => {}, announce: () => {},
        isDone: () => false, answer: () => 'recorded', noFocus: true,
      });
      expect(rootC.querySelector('[data-sr-example-btn]')).toBeNull();
      expect(rootC.querySelector('[data-sr-example]')).toBeNull();
    }

    // 2. End-to-end Symbol Runner Practice & Check builds verify closed and surface/omit workedExampleCount
    const srPracMade = SRB.lessonFromSymbolRunner({ loader: TH, modeId: 'confusable_letters', packetMode: 'practice', count: 6 });
    const srPracBuilt = SRB.buildSymbolRunnerPacket({ loader: TH, lesson: srPracMade.lesson });
    const srRep = VERIFY.verifyPacket(srPracBuilt.html);
    expect([srRep.ok, srRep.result]).toEqual([true, 'closed']);
    expect(srRep.about.workedExampleCount).toBeGreaterThanOrEqual(6);

    const srCheckMade = SRB.lessonFromSymbolRunner({ loader: TH, modeId: 'confusable_letters', packetMode: 'check', count: 6 });
    const srCheckBuilt = SRB.buildSymbolRunnerPacket({ loader: TH, lesson: srCheckMade.lesson });
    const srCheckRep = VERIFY.verifyPacket(srCheckBuilt.html);
    expect([srCheckRep.ok, srCheckRep.result]).toEqual([true, 'closed']);
    expect(srCheckRep.about.workedExampleCount).toBeUndefined();

    // 3. Maze Reading Practice surfaces workedExampleCount while Maze Check strictly omits it
    const psg = MAZE.passageById('g4_5_monarch_journey');
    const mzPrac = MAZE.buildMazePacket({ loader: TH, title: psg.title, passage: psg.passage, everyN: psg.everyN, mode: 'practice' });
    const mzPracRep = VERIFY.verifyPacket(mzPrac.html);
    expect([mzPracRep.ok, mzPracRep.result]).toEqual([true, 'closed']);
    expect(mzPracRep.about.workedExampleCount).toBeGreaterThanOrEqual(5);

    const mzCheck = MAZE.buildMazePacket({ loader: TH, title: psg.title, passage: psg.passage, everyN: psg.everyN, mode: 'probe', form: 'A' });
    const mzCheckRep = VERIFY.verifyPacket(mzCheck.html);
    expect([mzCheckRep.ok, mzCheckRep.result]).toEqual([true, 'closed']);
    expect(mzCheckRep.about.workedExampleCount).toBeUndefined();
    expect(mzCheckRep.plain.about.some((l) => /Check integrity: hints and worked examples omitted in Check mode\./.test(l))).toBe(true);
  });
});

describe('Wave 110 Task 3: 50/64 In-Place Bilingual Family Kits — 100% of Eligible Practice Starter Packs (Still 64 Packs)', () => {
  it('reaches 50/64 Bilingual Family Kits covering 100% of eligible Practice packs and builds closed offline files', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_station_bilingual.js',
      'packets_verify_core.js',
      'packet_stem_lab_builder.js',
      'packet_manipulative_builder.js',
      'packets_starter_packs.js',
    ]);
    const SP = ctx.AlloPacketStarterPacks;
    const VERIFY = ctx.AlloPacketVerify;
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)

    const kits = SP.filterPacks({ features: ['Bilingual Family Kit'] });
    expect(kits.length).toBeGreaterThanOrEqual(50);

    // Zero eligible Practice Starter Packs remain unbadged (outside intentional English-default regression pins)
    const remaining = SP.PACKS.filter((p) =>
      Array.isArray(p.features)
      && p.features.includes('Practice')
      && !p.features.includes('Bilingual Family Kit')
      && !['oer_math_facts_make10_k2', 'oer_stem_circuits_g46'].includes(p.id),
    );
    expect(remaining).toHaveLength(0);

    const wave110Ids = [
      'oer_stem_area_perimeter_g35',
      'oer_stem_torque_ramps_g68',
      'oer_manip_integers_line_g68',
      'oer_manip_two_step_balance_g68',
    ];
    for (const id of wave110Ids) {
      const p = SP.packById(id);
      expect(p, id).toBeTruthy();
      expect(p.features, id).toContain('Bilingual Family Kit');
      expect(p.buildConfig.homeLanguages, id).toEqual(['es', 'ar']);
      expect(Object.keys(p.buildConfig.bilingualGlossary || {}), id).toHaveLength(6);
      const built = SP.buildPackFile(p);
      const rep = VERIFY.verifyPacket(built.html);
      expect([rep.ok, rep.result], id).toEqual([true, 'closed']);
      expect(rep.counts, id).toMatchObject({ notExpected: 0, look: 0 });
    }

    // Preserve intentional English-default regression pins
    expect(SP.packById('oer_math_facts_make10_k2').buildConfig.bilingualGlossary).toBeUndefined();
    expect(SP.packById('oer_stem_circuits_g46').buildConfig.homeLanguages).toBeUndefined();
  });
});

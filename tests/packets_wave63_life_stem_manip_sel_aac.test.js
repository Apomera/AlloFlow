// Wave 63 Tests: P0 Bugs & P1 Refinements across Life Skills, STEM Lab, Math Manipulatives, SEL, and AAC.
import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { TextDecoder, TextEncoder } from 'node:util';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const life = require(path.join(ROOT, 'packet_life_skills_builder.js'));
const stem = require(path.join(ROOT, 'packet_stem_lab_builder.js'));
const manip = require(path.join(ROOT, 'packet_manipulative_builder.js'));
const sel = require(path.join(ROOT, 'packet_sel_builder.js'));
const aac = require(path.join(ROOT, 'packet_aac_builder.js'));
const verify = require(path.join(ROOT, 'packets_verify_core.js'));
const zipLib = require(path.join(ROOT, 'packets_zip.js'));
const docxLib = require(path.join(ROOT, 'packets_docx.js'));

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

function bootPacket(html, opts = {}) {
  let clock = 5000;
  const spoken = [];
  const dom = new JSDOM(html, {
    url: 'https://packets.local/student.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      Object.defineProperty(win, 'crypto', { value: webcrypto, configurable: true });
      Object.defineProperty(win, 'performance', { value: { now: () => clock }, configurable: true });
      win.Audio = class { play() { return Promise.resolve(); } pause() {} };
      win.HTMLElement.prototype.scrollIntoView = function () {};
      if (opts.voices !== undefined) {
        win.SpeechSynthesisUtterance = class {
          constructor(text) { this.text = text; this.voice = null; this.lang = ''; this.rate = 1; }
        };
        win.speechSynthesis = {
          getVoices: () => opts.voices,
          speak: (u) => { spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); },
          cancel: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
        };
      }
      if (typeof opts.beforeParse === 'function') opts.beforeParse(win);
    },
  });
  doms.push(dom);
  const d = dom.window.document;
  const q = (s) => d.querySelector(s);
  const qa = (s) => [...d.querySelectorAll(s)];
  return {
    dom,
    w: dom.window,
    d,
    q,
    qa,
    spoken,
    tick(ms) { clock += ms; },
    start(name = 'Alex') {
      const inp = d.getElementById('learner-name');
      if (inp) inp.value = name;
      const btn = qa('#app button').find((b) => !b.hidden && (b.classList.contains('primary') || b.textContent.trim() === 'Start'));
      if (btn) btn.click();
    },
  };
}

function bootMaker(htmlFile, extraScripts = []) {
  const dom = new JSDOM(read(htmlFile), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/' + htmlFile,
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  if (w.crypto) {
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  }
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.URL.createObjectURL = () => 'blob:mock-w63';
  w.URL.revokeObjectURL = () => {};
  for (const sc of d.querySelectorAll('script[src]')) {
    vm.runInContext(read(sc.getAttribute('src')), dom.getInternalVMContext(), { filename: sc.getAttribute('src') });
  }
  for (const extra of extraScripts) {
    vm.runInContext(read(extra), dom.getInternalVMContext(), { filename: extra });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d };
}

function readDocxXml(res) {
  const entries = zipLib.readZip(res.bytes instanceof Uint8Array ? res.bytes : new Uint8Array(res.bytes));
  const dec = new TextDecoder('utf-8');
  const map = {};
  for (const e of entries) map[e.name] = e.bytes;
  return {
    docXml: dec.decode(map['word/document.xml']),
    stylesXml: dec.decode(map['word/styles.xml']),
  };
}

// =============================================================================
// 1. Life Skills (P0 Hint/Context Preservation + P1 Refinements)
// =============================================================================
describe('Wave 63 — Life Skills P0 & P1 fixes', () => {
  it('P0: formatItemsText -> parseItemsText preserves hint, explain, scenario, serviceNote, and location across all 5 starter domains', () => {
    for (const act of life.ACTIVITIES) {
      const starter = life.defaultStarterFor(act);
      const formatted = life.formatItemsText(act, starter.items);
      const reparsed = life.parseItemsText(act, formatted);
      expect(reparsed.length, act).toBe(starter.items.length);
      starter.items.forEach((orig, idx) => {
        const got = reparsed[idx];
        if (orig.hint) expect(got.hint, `${act}[${idx}] hint`).toBe(orig.hint);
        if (orig.explain) expect(got.explain, `${act}[${idx}] explain`).toBe(orig.explain);
        if (orig.scenario) expect(got.scenario, `${act}[${idx}] scenario`).toBe(orig.scenario);
        if (orig.serviceNote) expect(got.serviceNote, `${act}[${idx}] serviceNote`).toBe(orig.serviceNote);
        if (orig.location) expect(got.location, `${act}[${idx}] location`).toBe(orig.location);
      });
    }

    // Round-tripped transit items still show "Show hint" button in student packet
    const trStarter = life.findStarter('ls_transit_routes');
    const trReparsed = life.parseItemsText('life_transit', life.formatItemsText('life_transit', trStarter.items));
    const built = life.buildLifeSkillsPacket({ loader, activity: 'life_transit', items: trReparsed });
    expect(verify.verifyPacket(built.html).result).toBe('closed');
    const app = bootPacket(built.html);
    app.start('Sam');
    const hintBtn = app.q('[data-ls-hint-btn]');
    expect(hintBtn).toBeTruthy();
    hintBtn.click();
    expect(app.q('[data-ls-hint]').hidden).toBe(false);
    expect(app.q('[data-ls-hint]').textContent).toContain('9:15 AM');
  });

  it('P1: rewords tr1 transit starter, highlights timetable row/col on click, reports Kitchen slot count + ArrowUp/Down reorder, and adds Budget running subtotal toggle', () => {
    // 1. Transit tr1 wording + row/column highlighting
    const trStarter = life.findStarter('ls_transit_routes');
    expect(trStarter.items[0].prompt).toContain('arrive closest to 9:15 AM without being late');
    const trBuilt = life.buildLifeSkillsPacket({ loader, starterId: 'ls_transit_routes' });
    const trApp = bootPacket(trBuilt.html);
    trApp.start('Devon');
    const cell = trApp.q('[data-lt-cell="1-2"]');
    expect(cell).toBeTruthy();
    cell.click();
    expect(cell.classList.contains('is-hi-cell')).toBe(true);
    expect(trApp.q('[data-lt-row="1"]').classList.contains('is-hi-row')).toBe(true);
    expect(trApp.q('[data-lt-col="2"]').classList.contains('is-hi-col')).toBe(true);
    expect(trApp.q('[data-lt-cell="1-0"]').classList.contains('is-hi-row')).toBe(true);
    expect(trApp.q('[data-lt-cell="0-2"]').classList.contains('is-hi-col')).toBe(true);
    // Clicking same cell clears highlight
    cell.click();
    expect(cell.classList.contains('is-hi-cell')).toBe(false);

    // 2. Kitchen sequence: "X of Y steps in the right slot" + ArrowUp/ArrowDown keyboard reorder
    const kStarter = life.findStarter('ls_kitchen_safety');
    const kBuilt = life.buildLifeSkillsPacket({ loader, activity: 'life_kitchen', items: [kStarter.items[1]] });
    const kApp = bootPacket(kBuilt.html);
    kApp.start('Avery');
    // Submit initial shuffled order -> retry feedback shows "X of 4 steps in the right slot"
    kApp.q('[data-ls-submit]').click();
    expect(kApp.q('[data-feedback]').textContent).toMatch(/\d+ of 4 steps in the right slot/);
    // ArrowUp on row 1 moves it to row 0
    const beforeIds = kApp.qa('[data-lk-step]').map((n) => n.getAttribute('data-lk-step'));
    const secondRow = kApp.qa('[data-lk-step]')[1];
    secondRow.focus();
    secondRow.dispatchEvent(new kApp.w.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    const afterIds = kApp.qa('[data-lk-step]').map((n) => n.getAttribute('data-lk-step'));
    expect(afterIds[0]).toBe(beforeIds[1]);
    expect(afterIds[1]).toBe(beforeIds[0]);

    // 3. Budget running subtotal toggle (Practice only; off by default, absent in Check)
    const mStarter = life.findStarter('ls_money_change');
    const budgetItem = mStarter.items[3];
    const bPrac = life.buildLifeSkillsPacket({ loader, activity: 'life_money', mode: 'practice', items: [budgetItem] });
    const bApp = bootPacket(bPrac.html);
    bApp.start('Jordan');
    bApp.q('[data-lm-item="bread"]').click();
    bApp.q('[data-lm-item="milk"]').click();
    expect(bApp.q('[data-lm-readout]').textContent).not.toContain('$6.75');
    const runBtn = bApp.q('[data-lm-running-total]');
    expect(runBtn).toBeTruthy();
    expect(runBtn.getAttribute('aria-pressed')).toBe('false');
    runBtn.click();
    expect(runBtn.getAttribute('aria-pressed')).toBe('true');
    expect(bApp.q('[data-lm-readout]').textContent).toContain('$6.75');

    const bCheck = life.buildLifeSkillsPacket({ loader, activity: 'life_money', mode: 'probe', items: [budgetItem] });
    const bcApp = bootPacket(bCheck.html);
    bcApp.start('Jordan');
    bcApp.q('[data-check-begin]').click();
    expect(bcApp.q('[data-lm-running-total]')).toBeNull();
  });
});

// =============================================================================
// 2. STEM Lab (P0 Check Leak + P0 Hint Preservation + P1 Refinements)
// =============================================================================
describe('Wave 63 — STEM Lab P0 & P1 fixes', () => {
  it('P0: hides Min, Max, Range, Median, Mean in Data Explorer Check mode while showing Count only', () => {
    const plant = stem.starterById('data_plant_growth');
    const chk = stem.buildStemLabPacket({
      title: plant.title,
      activity: 'stem_data_explorer',
      mode: 'probe',
      items: plant.items,
      datasetCsv: plant.datasetCsv,
      datasetTitle: plant.title,
      unit: plant.unit,
      loader,
    });
    expect(verify.verifyPacket(chk.html).result).toBe('closed');
    const app = bootPacket(chk.html);
    app.start('Cedar');
    app.q('[data-check-begin]').click();
    expect(app.q('[data-dat-stat="count"]')).toBeTruthy();
    expect(app.q('[data-dat-stat="min"]')).toBeNull();
    expect(app.q('[data-dat-stat="max"]')).toBeNull();
    expect(app.q('[data-dat-stat="range"]')).toBeNull();
    expect(app.q('[data-dat-stat="median"]')).toBeNull();
    expect(app.q('[data-dat-stat="mean"]')).toBeNull();
    // Dot plot in Check mode also hides Median axis label & marker
    app.q('[data-dat-chart="dot"]').click();
    expect(app.q('[data-dat-dots]').textContent).not.toContain('Median:');
    expect(app.q('.dat-med-mark')).toBeNull();
  });

  it('P0: preserves hints across all 3 STEM Lab maker formatters/parsers (Circuit, Data, Geometry)', () => {
    const { w, d } = bootMaker('packets-stem-lab.html');
    // Circuit starter already loaded -> Step 2 textarea contains hint=...
    d.getElementById('next-1').click();
    expect(d.getElementById('f-cir-qs').value).toContain('hint=');
    // Switch to Data Explorer
    d.getElementById('back-2').click();
    d.querySelector('[data-starter-id="data_plant_growth"]').click();
    d.getElementById('next-1').click();
    expect(d.getElementById('f-dat-qs').value).toContain('hint=');
    // Build Data packet from maker -> Practice packet includes Show hint button
    d.getElementById('next-2').click();
    const datLink = d.getElementById('summary-facts');
    expect(datLink.textContent).toBeTruthy();
    // Switch to Geometry
    d.getElementById('back-3').click();
    d.getElementById('back-2').click();
    d.querySelector('[data-starter-id="geom_area_perimeter"]').click();
    d.getElementById('next-1').click();
    expect(d.getElementById('f-geo-qs').value).toContain('hint=');
    // Verify maker-built packet actually exposes hint via buildGeometry round-trip
    const builtPacket = w.AlloPacketStemLab.buildStemLabPacket({
      activity: 'stem_geometry_grid',
      items: w.AlloPacketStemLab.starterById('geom_area_perimeter').items,
      loader: w.AlloWordSoundsTakeHome,
    });
    const gApp = bootPacket(builtPacket.html);
    gApp.start('Oak');
    expect(gApp.q('[data-geo-hint-btn]')).toBeTruthy();
  });

  it('P1: classifies 180 deg as straight with 90-deg ref & SR label, checks Tile Grid BFS contiguity, stacks duplicate Data Explorer dots, and renders series vs parallel wire traces', () => {
    // 1. Straight angle (180) + 90-deg reference square + SR description
    expect(stem.classifyAngleDeg(180)).toBe('straight');
    expect(stem.classifyAngleDeg(90)).toBe('right');
    expect(stem.classifyAngleDeg(45)).toBe('acute');
    expect(stem.classifyAngleDeg(120)).toBe('obtuse');

    const angBuilt = stem.buildStemLabPacket({
      title: 'Straight Angle Test',
      activity: 'stem_geometry_grid',
      mode: 'practice',
      items: [{
        id: 'ang-180',
        word: '180-deg Straight Angle',
        prompt: 'Classify the 180-degree angle.',
        geoMode: 'angle',
        targetType: 'classify_angle',
        angleDeg: 180,
        answer: 'straight',
      }],
      loader,
    });
    const aApp = bootPacket(angBuilt.html);
    aApp.start('Wren');
    expect(aApp.q('[data-geo-ref-90]')).toBeTruthy();
    const stage = aApp.q('[data-geo-angle-stage]');
    expect(stage.getAttribute('role')).toBe('img');
    expect(stage.getAttribute('aria-label')).toContain('90-degree reference');
    expect(stage.getAttribute('aria-label')).not.toContain('180');
    const straightBtn = aApp.q('[data-geo-angle-pick="straight"]');
    expect(straightBtn).toBeTruthy();
    expect(straightBtn.textContent).toContain('Straight (180');
    straightBtn.click();
    expect(aApp.q('[data-next]').hidden).toBe(false);

    // 2. Tile Grid BFS contiguity check
    expect(stem.evaluateTileGrid(4, 4, { '0,0': true, '0,1': true }).contiguous).toBe(true);
    expect(stem.evaluateTileGrid(4, 4, { '0,0': true, '2,2': true }).contiguous).toBe(false);
    const tileBuilt = stem.buildStemLabPacket({
      title: 'Tile Contiguity',
      activity: 'stem_geometry_grid',
      mode: 'practice',
      items: [{ id: 't1', word: 'Area 2', prompt: 'Build area 2.', geoMode: 'tiles', rows: 4, cols: 4, targetType: 'area', targetArea: 2 }],
      loader,
    });
    const tApp = bootPacket(tileBuilt.html);
    tApp.start('Pine');
    tApp.q('[data-geo-tile="0-0"]').click();
    tApp.q('[data-geo-tile="2-2"]').click();
    expect(tApp.q('[data-geo-contig-note]').hidden).toBe(false);
    tApp.q('[data-geo-submit]').click();
    expect(tApp.q('[data-next]').hidden).toBe(true);
    // Connect tiles -> contiguity warning clears and submit succeeds
    tApp.q('[data-geo-tile="2-2"]').click();
    tApp.q('[data-geo-tile="0-1"]').click();
    expect(tApp.q('[data-geo-contig-note]').hidden).toBe(true);
    tApp.q('[data-geo-submit]').click();
    expect(tApp.q('[data-next]').hidden).toBe(false);

    // 3. Data Explorer vertically stacked duplicate dots + SR accessible frequency summary
    const plant = stem.starterById('data_plant_growth');
    const dBuilt = stem.buildStemLabPacket({
      title: plant.title,
      activity: 'stem_data_explorer',
      mode: 'practice',
      items: plant.items,
      datasetCsv: plant.datasetCsv,
      datasetTitle: plant.title,
      unit: plant.unit,
      loader,
    });
    const dApp = bootPacket(dBuilt.html);
    dApp.start('Elm');
    dApp.q('[data-dat-filter="Full Sun"]').click();
    dApp.q('[data-dat-chart="dot"]').click();
    const dup16 = dApp.qa('.dat-dot[data-dot-val="16"]');
    expect(dup16.length).toBe(2);
    expect(dup16[0].style.left).toBe(dup16[1].style.left);
    expect(dup16[0].style.bottom).not.toBe(dup16[1].style.bottom);
    expect(dApp.q('[data-dat-dot-summary]').textContent).toContain('16 cm (2)');

    // 4. Circuit wire loop traces differentiating series vs parallel
    const ser = stem.starterById('circuit_series_basics');
    const serApp = bootPacket(stem.buildStemLabPacket({ title: ser.title, activity: 'stem_circuit', items: ser.items, loader }).html);
    serApp.start('Jay');
    expect(serApp.q('[data-cir-wires="series"]')).toBeTruthy();

    const par = stem.starterById('circuit_parallel_lab');
    const parApp = bootPacket(stem.buildStemLabPacket({ title: par.title, activity: 'stem_circuit', items: par.items, loader }).html);
    parApp.start('Jay');
    expect(parApp.q('[data-cir-wires="parallel"]')).toBeTruthy();
    expect(parApp.qa('[data-cir-branch-trace]').length).toBe(2);
  });
});

// =============================================================================
// 3. Math Manipulatives (P1 Refinements)
// =============================================================================
describe('Wave 63 — Math Manipulatives P1 fixes', () => {
  it('positions Number Line stops proportionally by pctOf(v) and renders visual jump arcs', () => {
    const made = manip.buildManipulativePacket({
      loader,
      activity: 'manip_number_line',
      items: [{
        id: 'nl-25',
        word: '0 to 25',
        prompt: 'Start at 4 and hop +6 on 0..25.',
        min: 0,
        max: 25,
        step: 1,
        denom: 1,
        start: 4,
        targetValue: 10,
        hops: [-5, -1, 1, 5],
      }],
    });
    expect(verify.verifyPacket(made.html).result).toBe('closed');
    const app = bootPacket(made.html);
    app.start('Noah');
    // For 0..25 (rawCount=25, stride=2): stops include 0, 2, ..., 24 (96%), 25 (100%)
    const stop24 = app.q('[data-nl-stop="24"]');
    const stop25 = app.q('[data-nl-stop="25"]');
    expect(Number(stop24.getAttribute('data-nl-pct'))).toBeCloseTo(96, 1);
    expect(Number(stop25.getAttribute('data-nl-pct'))).toBeCloseTo(100, 1);
    expect(stop24.style.left).toContain('96');
    // Hop +5 and +1 -> renders 2 visual jump arcs above the line
    app.q('[data-nl-hop="+5"]').click();
    app.q('[data-nl-hop="+1"]').click();
    expect(app.qa('[data-nl-arcs] [data-nl-arc]').length).toBe(2);
  });

  it('fixes Fraction Bars phone CSS overflow, renders Base-Ten workedExample & preserves it on round-trip, and updates Balance Scale (-5/+5 & Check div)', () => {
    // 1. Fraction Bars CSS fix
    expect(manip.EXTRA_CSS).toContain('.fb-part{flex:1 1 0;min-width:0;');
    expect(manip.EXTRA_CSS).not.toContain('min-width:34px');

    // 2. Base-Ten workedExample toggle in Practice + round-trip formatItemsText/parseItemsText
    const b10Starter = manip.findStarter('b10_place_value_g2');
    const b10Text = manip.formatItemsText('manip_base_ten', b10Starter.items);
    // 2026-12-14: fa4ff5a8f9 made every starter example a parallel one that does not give the item's own answer
    // (pinned by packets_math_di_refinements_2026_12_12.test.js); the 34 item now models 42.
    const b10Example = 'Parallel example (build 42): 42 = 40 + 2 -> place 4 tens rods and 2 ones cubes.';
    expect(b10Starter.items[0].targetValue).toBe(34);
    expect(b10Text).toContain('example=' + b10Example);
    const b10Reparsed = manip.parseItemsText('manip_base_ten', b10Text);
    expect(b10Reparsed[0].workedExample).toBe(b10Example);
    const b10Built = manip.buildManipulativePacket({ loader, activity: 'manip_base_ten', items: b10Reparsed });
    const bApp = bootPacket(b10Built.html);
    bApp.start('Leo');
    const exBtn = bApp.q('[data-b10-example-btn]');
    expect(exBtn).toBeTruthy();
    expect(bApp.q('[data-b10-example]').hidden).toBe(true);
    exBtn.click();
    expect(bApp.q('[data-b10-example]').hidden).toBe(false);
    expect(bApp.q('[data-b10-example]').textContent).toContain(b10Example);

    // 3. Balance Scale -5/+5 quick buttons + Check mode does not disable Divide as implicit hint
    const balBuilt = manip.buildManipulativePacket({
      loader,
      activity: 'manip_balance_scale',
      mode: 'practice',
      items: [{ id: 'b5', word: 'x + 5 = 12', a: 1, b: 5, c: 12, targetX: 7 }],
    });
    const balApp = bootPacket(balBuilt.html);
    balApp.start('Zoe');
    balApp.q('[data-bal-op="sub5"]').click();
    expect(balApp.q('[data-bal-eq]').textContent).toBe('x = 7');
    balApp.q('[data-bal-op="add5"]').click();
    expect(balApp.q('[data-bal-eq]').textContent).toBe('x + 5 = 12');

    const balCheck = manip.buildManipulativePacket({
      loader,
      activity: 'manip_balance_scale',
      mode: 'probe',
      items: [{ id: 'bc1', word: '2x + 4 = 14', a: 2, b: 4, c: 14, targetX: 5 }],
    });
    const bcApp = bootPacket(balCheck.html);
    bcApp.start('Samira');
    bcApp.q('[data-check-begin]').click();
    const divBtn = bcApp.q('[data-bal-op="div"]');
    expect(divBtn.hidden).toBe(false);
    expect(divBtn.disabled).toBe(false);
    divBtn.click();
    expect(bcApp.q('[data-bal-eq]').textContent).toBe('2x + 4 = 14');
  });
});

// =============================================================================
// 4. SEL & Executive Function (P0 Breathing Timer & SR + P1 Refinements)
// =============================================================================
describe('Wave 63 — SEL P0 & P1 fixes', () => {
  it('P0: schedules Paced Breathing at exact 4s/2s/4s/2s timeouts, announces phase changes on Auto pace, and unifies print timing', () => {
    const scheduled = [];
    const built = sel.buildSelPacket({ loader, starterId: 'sel_calm_reset_cards' });
    expect(verify.verifyPacket(built.html).result).toBe('closed');
    const app = bootPacket(built.html, {
      beforeParse(win) {
        let nextId = 1;
        win.setTimeout = (fn, ms) => {
          const id = nextId++;
          scheduled.push({ id, fn, ms, cleared: false });
          return id;
        };
        win.clearTimeout = (id) => {
          const hit = scheduled.find((s) => s.id === id);
          if (hit) hit.cleared = true;
        };
      },
    });
    app.start('Maya');
    const autoBtn = app.q('[data-cm-breath-auto]');
    autoBtn.click();
    // Phase 0: Breathe in slowly (4s) -> timeout scheduled for 4000ms
    const breathTimers = () => scheduled.filter((s) => !s.cleared && (s.ms === 4000 || s.ms === 2000));
    expect(breathTimers().length).toBe(1);
    expect(breathTimers()[0].ms).toBe(4000);
    expect(app.q('[data-cm-breath-cue]').textContent).toContain('(4s)');
    // Fire phase 0 -> advances to phase 1 (Hold gently 2s) and announces it
    breathTimers()[0].fn();
    expect(app.q('[data-cm-breath-cue]').textContent).toContain('Hold gently (2s)');
    expect(breathTimers()[1].ms).toBe(2000);
    // Fire phase 1 -> advances to phase 2 (Breathe out 4s)
    breathTimers()[1].fn();
    expect(app.q('[data-cm-breath-cue]').textContent).toContain('Breathe out slowly (4s)');
    expect(breathTimers()[2].ms).toBe(4000);
    // Fire phase 2 -> advances to phase 3 (Rest quietly 2s)
    breathTimers()[2].fn();
    expect(app.q('[data-cm-breath-cue]').textContent).toContain('Rest quietly (2s)');
    expect(breathTimers()[3].ms).toBe(2000);
    // Flush polite live-region announce timers (< 500ms) and verify announcement
    scheduled.filter((s) => !s.cleared && s.ms < 500).forEach((s) => { s.cleared = true; s.fn(); });
    const liveTexts = app.qa('[aria-live="polite"]').map((n) => n.textContent).join(' ');
    expect(liveTexts).toContain('Rest quietly (2s)');

    // Maker printable HTML & DOCX unify breathing labels to 4s/2s/4s/2s
    const { w } = bootMaker('packets-sel.html', ['packets_docx.js']);
    const printHtml = w.AlloPacketSelMaker.buildPrintableSelHtml();
    expect(printHtml).toContain('1. Breathe in (4s)');
    expect(printHtml).toContain('2. Hold (2s)');
    expect(printHtml).toContain('3. Breathe out (4s)');
    expect(printHtml).toContain('4. Rest (2s)');
    const docxPayload = w.AlloPacketSelMaker.buildSelDocxPayload();
    const { docXml } = readDocxXml(docxLib.buildGeneralHandoutDocx(docxPayload, { zip: zipLib }));
    expect(docXml).toContain('2. Hold (2s)');
    expect(docXml).toContain('4. Rest (2s)');
  });

  it('P1: supports First-Then custom step reorder/delete & THEN unlock celebration, Focus Timer +/-1 min & 60s/30s heads-ups, custom breakCardText reopen, and interactive Body Check', () => {
    // 1. First-Then custom step reorder, delete & THEN unlock celebration
    const ftBuilt = sel.buildSelPacket({
      loader,
      activity: 'sel_first_then',
      items: [{ id: 'ft1', firstLabel: 'Finish math', thenLabel: 'Draw comics', steps: ['Step A'] }],
    });
    const ftApp = bootPacket(ftBuilt.html);
    ftApp.start('Eli');
    ftApp.q('[data-ft-add-input]').value = 'Custom step 1';
    ftApp.q('[data-ft-add-btn]').click();
    expect(ftApp.qa('[data-ft-step]').length).toBe(2);
    // Move custom step up to index 0
    ftApp.q('[data-ft-up]').click();
    expect(ftApp.qa('[data-ft-step]')[0].textContent).toContain('Custom step 1');
    // Delete custom step
    ftApp.q('[data-ft-del]').click();
    expect(ftApp.qa('[data-ft-step]').length).toBe(1);
    // Check final remaining step -> THEN unlocks with celebration
    ftApp.q('[data-ft-step]').click();
    expect(ftApp.q('[data-ft-then]').getAttribute('data-ft-unlocked')).toBe('1');
    expect(ftApp.q('[data-ft-unlock-note]').hidden).toBe(false);
    expect(ftApp.q('[data-ft-unlock-note]').textContent).toContain('Unlocked');

    // 2. Focus Timer +/-1 min & 60s/30s transition heads-ups
    let timerTickFn = null;
    const tmBuilt = sel.buildSelPacket({
      loader,
      activity: 'sel_focus_timer',
      items: [{ id: 'tm1', focusMinutes: 2, breakMinutes: 1 }],
    });
    const tmApp = bootPacket(tmBuilt.html, {
      beforeParse(win) {
        win.setInterval = (fn) => { timerTickFn = fn; return 1; };
        win.clearInterval = () => {};
      },
    });
    tmApp.start('Eli');
    tmApp.q('[data-tm-adj="1"]').click();
    expect(tmApp.q('[data-tm-clock]').textContent).toBe('03:00');
    tmApp.q('[data-tm-adj="-1"]').click();
    expect(tmApp.q('[data-tm-clock]').textContent).toBe('02:00');
    tmApp.q('[data-tm-toggle]').click();
    for (let i = 0; i < 60; i++) timerTickFn();
    expect(tmApp.q('[data-tm-stage]').getAttribute('data-tm-heads-up')).toBe('60');
    expect(tmApp.q('[data-tm-readout]').textContent).toContain('1 minute left');
    for (let i = 0; i < 30; i++) timerTickFn();
    expect(tmApp.q('[data-tm-stage]').getAttribute('data-tm-heads-up')).toBe('30');
    expect(tmApp.q('[data-tm-readout]').textContent).toContain('30 seconds left');

    // 3. Preserves custom breakCardText across reopen in packets-sel.js
    const customBreakPacket = sel.buildSelPacket({
      loader,
      activity: 'sel_calm_toolkit',
      title: 'Custom Break Pass',
      items: [{
        id: 'cm-custom',
        prompt: 'Take a calm pause.',
        breakMinutes: 4,
        breakCardTitle: 'Hallway Reset',
        breakCardText: 'I will get a quick drink of water at the fountain and return in 4 minutes.',
      }],
    });
    const { w: selW, d: selD } = bootMaker('packets-sel.html');
    const reopened = sel.readSelPacket(customBreakPacket.html, verify);
    expect(reopened.ok).toBe(true);
    // Simulate file reopen via FileReader mock or handleReopenFile? Trigger via reopen-file input with custom HTML!
    const fileBytes = new TextEncoder().encode(customBreakPacket.html);
    selW.FileReader = class {
      readAsArrayBuffer() {
        this.result = fileBytes.buffer.slice(fileBytes.byteOffset, fileBytes.byteOffset + fileBytes.byteLength);
        if (typeof this.onload === 'function') this.onload();
      }
    };
    const rf = selD.getElementById('reopen-file');
    Object.defineProperty(rf, 'files', { value: [{ name: 'custom-break.html', size: fileBytes.length }], configurable: true });
    rf.dispatchEvent(new selW.Event('change', { bubbles: true }));
    const rebuiltHtml = selW.AlloPacketSelMaker.buildPrintableSelHtml();
    expect(rebuiltHtml).toContain('I will get a quick drink of water at the fountain and return in 4 minutes.');

    // 4. Interactive Body Check cue -> matching strategy
    const bodyBuilt = sel.buildSelPacket({
      loader,
      activity: 'sel_calm_toolkit',
      items: [{
        id: 'cm-bc',
        prompt: 'Notice your body cue.',
        bodyCues: [
          { cue: 'Fast heart', choice: 'Take 4 slow breaths' },
          { cue: 'Tight shoulders', choice: 'Roll and drop shoulders' },
        ],
      }],
    });
    const bcApp = bootPacket(bodyBuilt.html);
    bcApp.start('Kai');
    expect(bcApp.q('[data-cm-panel="body_check"]').hidden).toBe(false);
    bcApp.q('[data-cm-body-cue="1"]').click();
    expect(bcApp.q('[data-cm-body-match]').hidden).toBe(false);
    expect(bcApp.q('[data-cm-body-match-text]').textContent).toContain('Roll and drop shoulders');
    bcApp.q('[data-cm-body-go]').click();
    expect(bcApp.q('[data-cm-panel="stretch"]').hidden).toBe(false);
  });
});

// =============================================================================
// 5. AAC Boards (P0 Switch Scan & Motor-Plan Constancy + P1 Refinements)
// =============================================================================
describe('Wave 63 — AAC P0 & P1 fixes', () => {
  it('P0: switch scanning reaches sentence-strip controls and folder tabs, and narrow-screen CSS preserves column count with opt-in mobile reflow', () => {
    const base = aac.starterById('core_16_first_words'); // 4x4 Core (16 tiles = 4 rows) + Quick Needs tab
    const built = aac.buildAacPacket({
      title: 'Full Scan AAC',
      gridLayout: '4x4',
      folders: base.folders,
      defaultScanMode: 'two_switch',
      loader,
    });
    expect(verify.verifyPacket(built.html).result).toBe('closed');

    // Narrow-screen CSS keeps fixed column count unless .aac-mobile-reflow is opted in
    expect(aac.EXTRA_CSS).not.toMatch(/@media \(max-width:600px\)\{\.aac-cols-5/);
    expect(aac.EXTRA_CSS).toContain('.aac-grid.aac-mobile-reflow.aac-cols-4');

    const app = bootPacket(built.html, {
      voices: [{ name: 'Local EN', lang: 'en-US', localService: true }],
    });
    app.start('Maya');

    // Opt-in reflow toggle defaults OFF
    const reflowBtn = app.q('[data-aac-reflow]');
    expect(reflowBtn).toBeTruthy();
    expect(reflowBtn.getAttribute('aria-pressed')).toBe('false');
    expect(app.q('[data-aac-grid]').classList.contains('aac-mobile-reflow')).toBe(false);
    reflowBtn.click();
    expect(app.q('[data-aac-grid]').classList.contains('aac-mobile-reflow')).toBe(true);
    reflowBtn.click();

    // Tap "I" first so Speak sentence has text
    app.q('[data-aac-tile="c1"]').click();
    // Start 2-switch step-scan: rows 0..3 = grid rows, row 4 = Sentence strip, row 5 = Folders
    app.q('[data-aac-scan-toggle]').click();
    for (let i = 0; i < 4; i++) app.q('[data-aac-scan-next]').click();
    // Row 4 is Sentence strip -> Speak sentence has is-scan-row
    expect(app.q('[data-aac-speak]').classList.contains('is-scan-row')).toBe(true);
    // Select row 4 -> cell 0 is Speak sentence -> Select speaks "I"
    const beforeSpoken = app.spoken.length;
    app.q('[data-aac-scan-select]').click();
    expect(app.q('[data-aac-speak]').classList.contains('is-scan-cell')).toBe(true);
    app.q('[data-aac-scan-select]').click();
    expect(app.spoken.length).toBe(beforeSpoken + 1);
    expect(app.spoken[app.spoken.length - 1].text).toBe('I');

    // Advance 1 more row to Row 5 (Folders) -> select 2nd folder ("Quick Needs")
    app.q('[data-aac-scan-next]').click();
    expect(app.q('[data-aac-tab="needs"]').classList.contains('is-scan-row')).toBe(true);
    app.q('[data-aac-scan-select]').click(); // enter folder row
    app.q('[data-aac-scan-next]').click(); // move from Core tab to Quick Needs tab
    expect(app.q('[data-aac-tab="needs"]').classList.contains('is-scan-cell')).toBe(true);
    app.q('[data-aac-scan-select]').click(); // switch to Quick Needs folder!
    expect(app.q('[data-aac-tab="needs"]').getAttribute('aria-selected')).toBe('true');
    expect(app.q('[data-aac-tile="n1"]')).toBeTruthy();
  });

  it('P1: supports Repeat Last, Undo Clear, per-chip remove, multi-folder .docx export, and tokenTotal/tokenPrompt reopen', () => {
    // 1. Repeat Last, Undo Clear, per-chip remove
    const base = aac.starterById('core_16_first_words');
    const built = aac.buildAacPacket({ title: 'Strip Polish Board', gridLayout: '4x4', folders: base.folders, loader });
    const app = bootPacket(built.html, {
      voices: [{ name: 'Local EN', lang: 'en-US', localService: true }],
    });
    app.start('Sam');
    expect(app.q('[data-aac-repeat]').disabled).toBe(true);
    app.q('[data-aac-tile="c1"]').click(); // I
    app.q('[data-aac-tile="c5"]').click(); // want
    app.q('[data-aac-tile="c3"]').click(); // more
    // Per-chip remove middle chip ("want")
    app.q('[data-aac-chip-remove="1"]').click();
    expect(app.qa('[data-aac-chip]').map((c) => c.textContent)).toEqual(['\uD83D\uDC64I', '\u2795more']);
    // Speak -> Repeat Last enables and replays "I more"
    app.q('[data-aac-speak]').click();
    expect(app.q('[data-aac-repeat]').disabled).toBe(false);
    const cntAfterSpeak = app.spoken.length;
    app.q('[data-aac-repeat]').click();
    expect(app.spoken.length).toBe(cntAfterSpeak + 1);
    expect(app.spoken[app.spoken.length - 1].text).toBe('I more');
    // Clear -> Undo Clear appears -> click restores strip
    app.q('[data-aac-clear]').click();
    expect(app.qa('[data-aac-chip]').length).toBe(0);
    expect(app.q('[data-aac-undo-clear]').hidden).toBe(false);
    app.q('[data-aac-undo-clear]').click();
    expect(app.qa('[data-aac-chip]').length).toBe(2);
    expect(app.q('[data-aac-undo-clear]').hidden).toBe(true);

    // 2. Multi-folder .docx export includes ALL folders (Core Words + Quick Needs)
    const { w, d } = bootMaker('packets-aac.html', ['packets_docx.js']);
    const model = w.AlloPacketAacMaker.buildAacDocxModel();
    expect(model.folders.length).toBe(2);
    const { docXml } = readDocxXml(docxLib.buildAacBoardDocx(model, { zip: zipLib }));
    expect(docXml).toContain('Core Words');
    expect(docXml).toContain('Quick Needs');
    expect(docXml).toContain('bathroom'); // from folder 2!
    expect(docXml).toContain('please'); // from folder 1!

    // 3. tokenTotal & tokenPrompt preserved on reopen
    const tokenBuilt = aac.buildAacPacket({
      title: 'Custom Token Board',
      starterId: 'qb_token_economy',
      gridLayout: '4x4',
      tokenBoard: true,
      tokenTotal: 7,
      tokenPrompt: 'Earning 7 stars for Lego time:',
      folders: base.folders,
      loader,
    });
    const readBack = aac.readAacPacket(tokenBuilt.html, verify);
    expect(readBack.ok).toBe(true);
    expect(readBack.tokenBoard).toBe(true);
    expect(readBack.tokenTotal).toBe(7);
    expect(readBack.tokenPrompt).toBe('Earning 7 stars for Lego time:');

    // Reopen through packets-aac.js maker UI preserves custom tokenTotal & tokenPrompt
    w.FileReader = class {
      readAsText() {
        this.result = tokenBuilt.html;
        if (typeof this.onload === 'function') this.onload();
      }
    };
    const rInp = d.getElementById('reopen-file');
    Object.defineProperty(rInp, 'files', { value: [{ name: 'token.html', size: tokenBuilt.html.length }], configurable: true });
    rInp.dispatchEvent(new w.Event('change', { bubbles: true }));
    const st = w.AlloPacketAacMaker.getState();
    expect(st.tokenBoard).toBe(true);
    expect(st.tokenTotal).toBe(7);
    expect(st.tokenPrompt).toBe('Earning 7 stars for Lego time:');
  });
});

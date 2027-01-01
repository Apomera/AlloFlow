// Wave 101 verification (2026-12-03):
// - Life Skills: 30/30 workedExample coverage (24 main + 6 stretch), Practice-only "See worked example"
//   toggle across all 6 adapters (life_money, life_transit, life_kitchen, life_laundry, life_signs, life_calendar),
//   example= pipe-text round-trip, and Check-mode stripping & sealing
// - Choice, Sort & Write: Practice-only worked examples across all 4 standalone templates + 9/9 Choice Board
//   pathways + 3/3 Choice Board planning tips, Check-mode stripping, and packets-choice.html preservation
// - Add Up Results: accent-insensitive & activity/measure-aware Group Search, auto-disclosed One Student
//   session search (#session-search + #session-search-clear) at >= 6 sessions, unified `/` shortcut across
//   both Group and One Student views, and "Worked examples" telemetry in UDL group summary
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

function until(pred, ms = 5000, label = 'condition') {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function tick() {
      if (pred()) return resolve(true);
      if (Date.now() - start > ms) return reject(new Error('timeout waiting for ' + label));
      setTimeout(tick, 15);
    })();
  });
}

function localFetch(url) {
  const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.?\//, '').split('?')[0].split('#')[0];
  const full = path.join(ROOT, rel);
  if (rel && fs.existsSync(full) && fs.statSync(full).isFile()) {
    const buf = fs.readFileSync(full);
    const txt = buf.toString('utf8');
    return Promise.resolve({
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: () => Promise.resolve(txt),
      json: () => Promise.resolve(JSON.parse(txt)),
      arrayBuffer: () => Promise.resolve(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)),
    });
  }
  return Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
}

function makeAdapterCtx(doc, checkMode) {
  const root = doc.createElement('div');
  doc.body.appendChild(root);
  const supports = [];
  const el = (tag, attrs, children) => {
    const node = doc.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'text') node.textContent = v;
        else if (k === 'class') node.className = v;
        else if (k === 'hidden') node.hidden = !!v;
        else if (k === 'on' && v) {
          for (const [ev, fn] of Object.entries(v)) node.addEventListener(ev, fn);
        } else if (v != null) node.setAttribute(k, String(v));
      }
    }
    (children || []).forEach((ch) => { if (ch) node.appendChild(ch); });
    return node;
  };
  return {
    root,
    check: !!checkMode,
    L: {},
    el,
    fmt: (s, map) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => (map && map[k] != null ? String(map[k]) : '')),
    announce: () => {},
    feedback: () => {},
    support: (name) => supports.push(name),
    isDone: () => false,
    answer: () => 'correct',
    _supports: supports,
  };
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://alloflow.example/${htmlFile}${opts.hash || ''}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  openWindows.push(w);
  const blobs = [];
  w.URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return 'blob:w101-' + blobs.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = localFetch;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.HTMLAnchorElement.prototype.click = function () {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

  for (const src of scripts) {
    w.eval(read(src));
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document, blobs };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 101 Task 1: Life Skills 30/30 worked examples, Practice-only toggles, round-trip & Check sealing', () => {
  it('ships 24/24 main + 6/6 stretch worked examples, toggles Practice-only across all 6 adapters, round-trips example=, and strips in Check mode', async () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_verify_core.js',
      'packet_life_skills_builder.js',
    ]);
    const life = ctx.AlloPacketLifeSkills;
    const loader = ctx.AlloWordSoundsTakeHome;
    const verify = ctx.AlloPacketVerify;
    expect(life).toBeTruthy();

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);

    const domainSets = life.STARTER_SETS.filter((s) => s.activity !== 'mixed');
    expect(domainSets).toHaveLength(6);

    let mainCount = 0;
    let stretchCount = 0;
    for (const set of domainSets) {
      expect(set.items.length).toBe(4);
      for (const it of set.items) {
        mainCount++;
        expect(typeof it.workedExample).toBe('string');
        expect(it.workedExample.trim().length).toBeGreaterThan(25);
        expect(it.workedExample.length).toBeLessThanOrEqual(240);
      }
      for (const st of set.stretchItems || []) {
        stretchCount++;
        expect(typeof st.workedExample).toBe('string');
        expect(st.workedExample.trim().length).toBeGreaterThan(25);
      }

      // Pipe-text round-trip preserves workedExample via example=
      const formatted = life.formatItemsText(set.activity, set.items);
      expect(formatted).toContain('example=');
      const parsed = life.parseItemsText(set.activity, formatted);
      expect(parsed).toHaveLength(set.items.length);
      for (let i = 0; i < set.items.length; i++) {
        expect(parsed[i].workedExample).toBe(set.items[i].workedExample);
      }

      // Adapter Practice-mode renders toggle and logs ctx.support('workedExample')
      const adapter = life.ADAPTERS[set.activity];
      const pCtx = makeAdapterCtx(dom.window.document, false);
      adapter.render(set.items[0], pCtx);
      const exBtn = pCtx.root.querySelector('[data-ls-example-btn]');
      const exBox = pCtx.root.querySelector('[data-ls-example]');
      expect(exBtn && exBox).toBeTruthy();
      expect(exBox.hidden).toBe(true);
      expect(exBtn.getAttribute('aria-expanded')).toBe('false');
      exBtn.click();
      expect(exBox.hidden).toBe(false);
      expect(exBtn.getAttribute('aria-expanded')).toBe('true');
      expect(exBox.textContent).toContain(set.items[0].workedExample);
      expect(pCtx._supports).toContain('workedExample');
      exBtn.click();
      expect(exBox.hidden).toBe(true);

      // Adapter Check-mode omits workedExample button & box even if raw item had workedExample
      const cCtx = makeAdapterCtx(dom.window.document, true);
      adapter.render(set.items[0], cCtx);
      expect(cCtx.root.querySelector('[data-ls-example-btn]')).toBeNull();
      expect(cCtx.root.querySelector('[data-ls-example]')).toBeNull();

      // prepare() explicitly strips workedExample
      const prep = adapter.prepare(set.items[0]);
      expect(prep.item.workedExample).toBeUndefined();
      expect(prep.item.hint).toBeUndefined();
    }
    expect(mainCount).toBe(24);
    expect(stretchCount).toBe(6);

    // Sealed Check-mode Life Skills packet verifies closed and leaks zero workedExample strings
    const probeBuilt = await life.buildLifeSkillsPacket({
      starterId: 'ls_money_change',
      mode: 'probe',
      loader,
    });
    const probeBytes = new TextEncoder().encode(probeBuilt.html);
    const vRes = await verify.verifyPacket(probeBytes);
    expect(vRes.result).toBe('closed');
    expect(vRes.identity.mode).toBe('check');
    expect(probeBuilt.html).not.toContain('Parallel example ($1.60 fare)');
  });
});

describe('Wave 101 Task 2: Choice, Sort & Write Practice-only worked examples, Choice Board planning tips & Check stripping', () => {
  it('renders worked examples & planning tips in Practice mode, logs supports, strips in Check mode, and preserves through packets-choice.html', async () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_verify_core.js',
      'packet_sort_write_adapters.js',
      'packet_choice_builder.js',
    ]);
    const adapters = ctx.AlloPacketSortWriteAdapters;
    const choice = ctx.AlloPacketChoice;
    const loader = ctx.AlloWordSoundsTakeHome;
    const verify = ctx.AlloPacketVerify;

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);

    const tpls = choice.templates();
    expect(tpls).toHaveLength(25);
    expect(tpls.filter((t) => t.activity === 'tiered_writing')).toHaveLength(19);

    // 1. Standalone templates (concept_sort, sequence_order, tiered_writing)
    for (const tpl of tpls.filter((t) => t.activity !== 'choice_board')) {
      expect(tpl.item.workedExample.length).toBeGreaterThan(25);
      const spec = adapters.ADAPTERS[tpl.activity];
      const pCtx = makeAdapterCtx(dom.window.document, false);
      spec.render(tpl.item, pCtx);
      const exBtn = pCtx.root.querySelector('[data-cs-example-btn], [data-sq-example-btn], [data-tw-example-btn]');
      const exBox = pCtx.root.querySelector('[data-cs-example], [data-sq-example], [data-tw-example]');
      expect(exBtn && exBox).toBeTruthy();
      expect(exBox.hidden).toBe(true);
      exBtn.click();
      expect(exBox.hidden).toBe(false);
      expect(exBox.textContent).toContain(tpl.item.workedExample);
      expect(pCtx._supports).toContain('workedExample');

      // Check mode omits button & box and prepare() strips hint + workedExample
      const cCtx = makeAdapterCtx(dom.window.document, true);
      spec.render(tpl.item, cCtx);
      expect(cCtx.root.querySelector('[data-cs-example-btn], [data-sq-example-btn], [data-tw-example-btn]')).toBeNull();
      const prep = spec.prepare(tpl.item);
      expect(prep.item.workedExample).toBeUndefined();
      expect(prep.item.hint).toBeUndefined();
    }

    // 2. All 3 Choice Board templates: outer planning tip + all 9 nested pathway worked examples
    const boards = tpls.filter((t) => t.activity === 'choice_board');
    expect(boards).toHaveLength(3);
    let pathChecks = 0;
    for (const board of boards) {
      expect(board.item.hint.length).toBeGreaterThan(25);
      const pCtx = makeAdapterCtx(dom.window.document, false);
      adapters.ADAPTERS.choice_board.render(board.item, pCtx);
      const planBtn = pCtx.root.querySelector('[data-cb-plan-btn]');
      const planBox = pCtx.root.querySelector('[data-cb-plan]');
      expect(planBtn && planBox).toBeTruthy();
      expect(planBox.hidden).toBe(true);
      planBtn.click();
      expect(planBox.hidden).toBe(false);
      expect(planBox.textContent).toContain(board.item.hint);
      expect(pCtx._supports).toContain('hint_shown');

      // Enter each nested pathway and verify Practice-only worked example button works
      for (const pathObj of board.item.pathways) {
        pathChecks++;
        expect(pathObj.data.workedExample.length).toBeGreaterThan(25);
        const pickBtn = pCtx.root.querySelector(`[data-cb-pick="${pathObj.kind}"]`);
        expect(pickBtn).toBeTruthy();
        pickBtn.click();
        const subExBtn = pCtx.root.querySelector('[data-cb-example-btn]');
        const subExBox = pCtx.root.querySelector('[data-cb-example]');
        expect(subExBtn && subExBox).toBeTruthy();
        expect(subExBox.hidden).toBe(true);
        subExBtn.click();
        expect(subExBox.hidden).toBe(false);
        expect(subExBox.textContent).toContain(pathObj.data.workedExample);
        expect(pCtx._supports).toContain('workedExample');
        // Return to picker for next pathway
        const swBtn = pCtx.root.querySelector('[data-cb-switch]');
        if (swBtn) swBtn.click();
      }

      // Choice Board Check-mode omits outer planning tip & inner worked examples
      const cCtx = makeAdapterCtx(dom.window.document, true);
      const prepBoard = adapters.ADAPTERS.choice_board.prepare(board.item);
      expect(prepBoard.item.hint).toBeUndefined();
      expect(prepBoard.item.workedExample).toBeUndefined();
      prepBoard.item.pathways.forEach((p) => {
        expect(p.data.hint).toBeUndefined();
        expect(p.data.workedExample).toBeUndefined();
      });
      adapters.ADAPTERS.choice_board.render(board.item, cCtx);
      expect(cCtx.root.querySelector('[data-cb-plan-btn]')).toBeNull();
    }
    expect(pathChecks).toBe(9);

    // 3. Sealed Check-mode Concept Sort verifies closed and strips workedExample
    const sortCheck = await choice.buildChoicePacket({
      activity: 'concept_sort',
      mode: 'probe',
      title: 'States of Matter Check',
      items: [choice.templateById('sci_states_matter_sort').item],
      adapters,
      loader,
    });
    const vSort = await verify.verifyPacket(new TextEncoder().encode(sortCheck.html));
    expect(vSort.result).toBe('closed');
    expect(vSort.identity.mode).toBe('check');
    expect(sortCheck.html).not.toContain('A brick keeps its shape on a table');

    // 4. packets-choice.html preserves workedExample & planning hint through template build
    const page = mountPage('packets-choice.html');
    const builtPractice = await choice.buildChoicePacket(Object.assign({},
      choice.templateById('sci_ecosystems_choice'),
      { items: [choice.templateById('sci_ecosystems_choice').item], adapters: page.w.AlloPacketSortWriteAdapters, loader: page.w.AlloWordSoundsTakeHome }
    ));
    expect(builtPractice.html).toContain('Not sure which path fits best?');
    expect(builtPractice.html).toContain('Parallel pond chain:');
  });
});

describe('Wave 101 Task 3: Add Up Results accent/activity Group Search, One Student session search, unified `/` & Worked examples UDL summary', () => {
  function makeResultFile(w, { sid, learner, day, mode = 'practice', title = 'Math Practice', measure = null, form = '', supports = null }) {
    const isProbe = mode === 'probe';
    const base = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: sid,
      packet: {
        id: 'w101-' + sid,
        version: '2026-12-03',
        form: form || '',
        mode,
        title,
      },
      lessonId: 'w101-' + sid,
      revision: '2026-12-03',
      lessonTitle: title,
      mode,
      learner,
      startedLocal: `${day}T10:10:00-05:00`,
      finishedLocal: `${day}T10:15:00-05:00`,
      durationMs: 300000,
      activeMs: 120000,
      summary: { items: 2, done: 2, firstTry: 2, afterRetry: 0, missed: 0, practised: 0 },
      score: isProbe
        ? { measure: measure || 'cbm_maze', scoreUnit: 'net_correct', correct: 12, incorrect: 2, net: 11, attempted: 14, total: 14, items: 2, done: 2 }
        : { items: 2, done: 2, firstTry: 2, correct: 2 },
      items: [
        { n: 1, itemId: 'i1', activity: isProbe ? (measure || 'cbm_maze') : 'life_money', word: 'Exact fare', target: '$2.75', responses: ['$2.75'], attempts: 1, firstTry: true, correct: true, done: true, supports: supports || undefined },
        { n: 2, itemId: 'i2', activity: isProbe ? (measure || 'cbm_maze') : 'life_money', word: 'Change', target: '$3.65', responses: ['$3.65'], attempts: 1, firstTry: true, correct: true, done: true },
      ],
    };
    return new w.File([JSON.stringify(base)], `${sid}.json`, { type: 'application/json' });
  }

  async function dropFiles(page, files) {
    const picker = page.d.getElementById('files');
    Object.defineProperty(picker, 'files', { configurable: true, value: files });
    picker.dispatchEvent(new page.w.Event('change', { bubbles: true }));
    await until(() => !page.d.getElementById('state-results').hidden || !page.d.getElementById('state-check').hidden, 5000, 'results or check screen');
    if (!page.d.getElementById('state-check').hidden) {
      page.d.getElementById('show-results').click();
      await until(() => !page.d.getElementById('state-results').hidden, 5000, 'results screen');
    }
  }

  it('matches accented names and activities in Group Search, surfaces Worked examples in UDL card, and provides `/` + #session-search at >= 6 sessions', async () => {
    const page = mountPage('packets-results.html');
    const { w, d } = page;

    // 8 students (including accented name "Sofía", 1 with Maze Form B, 2 with workedExample support; Ana has 6 sessions)
    const files = [
      makeResultFile(w, { sid: 'r-sofia', learner: 'Sofía', day: '2026-11-10', title: 'Fractions Lab', supports: { workedExample: 2 } }),
      makeResultFile(w, { sid: 'r-jose', learner: 'José', day: '2026-11-10', mode: 'probe', title: 'Maze Check', measure: 'cbm_maze', form: 'Form B' }),
      makeResultFile(w, { sid: 'r-3', learner: 'Maple', day: '2026-11-10', title: 'Transit Practice', supports: { workedExample: 1 } }),
      makeResultFile(w, { sid: 'r-4', learner: 'Cedar', day: '2026-11-10', title: 'Kitchen Safety' }),
      makeResultFile(w, { sid: 'r-5', learner: 'Birch', day: '2026-11-10', title: 'Kitchen Safety' }),
      makeResultFile(w, { sid: 'r-6', learner: 'Willow', day: '2026-11-10', title: 'Kitchen Safety' }),
      makeResultFile(w, { sid: 'r-7', learner: 'Aspen', day: '2026-11-10', title: 'Kitchen Safety' }),
      // Ana has 6 sessions across varied activities/dates to trigger #session-search
      makeResultFile(w, { sid: 'ana-1', learner: 'Ana', day: '2026-11-01', title: 'Fractions Intro' }),
      makeResultFile(w, { sid: 'ana-2', learner: 'Ana', day: '2026-11-03', title: 'Transit Practice' }),
      makeResultFile(w, { sid: 'ana-3', learner: 'Ana', day: '2026-11-05', mode: 'probe', title: 'Maze Check', measure: 'cbm_maze', form: 'Form A' }),
      makeResultFile(w, { sid: 'ana-4', learner: 'Ana', day: '2026-11-07', title: 'Écosystems Sort' }),
      makeResultFile(w, { sid: 'ana-5', learner: 'Ana', day: '2026-11-09', mode: 'probe', title: 'Maze Check', measure: 'cbm_maze', form: 'Form B' }),
      makeResultFile(w, { sid: 'ana-6', learner: 'Ana', day: '2026-11-12', title: 'Laundry Care' }),
    ];
    await dropFiles(page, files);

    // 1. UDL group summary recognizes workedExample telemetry as "Worked examples"
    const udlText = d.getElementById('group-udl').textContent;
    expect(udlText).toContain('Worked examples');

    // 2. `/` shortcut focuses #group-search in Group view
    const gs = d.getElementById('group-search');
    expect(gs).toBeTruthy();
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: '/', bubbles: true }));
    expect(d.activeElement).toBe(gs);

    // 3. Accent-insensitive student name match: "sofia" finds "Sofía"
    gs.value = 'sofia';
    gs.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.getElementById('group-filter-count').textContent).toBe('Showing 1 of 8 students.');
    expect(d.getElementById('group-table').textContent).toContain('Sofía');

    // 4. Activity / Form match in Group Search: "Form B" finds José and Ana
    gs.value = 'Form B';
    gs.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.getElementById('group-filter-count').textContent).toBe('Showing 2 of 8 students.');
    expect(d.getElementById('group-table').textContent).toContain('José');
    expect(d.getElementById('group-table').textContent).toContain('Ana');
    d.getElementById('group-search-clear').click();
    expect(gs.value).toBe('');

    // 5. Switch to One Student view -> select Ana (6 sessions) -> #session-search appears
    const learnerRadio = d.querySelector('input[name="view"][value="learner"]');
    learnerRadio.checked = true;
    learnerRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const pick = d.getElementById('pick-learner');
    const anaOpt = [...pick.options].find((o) => o.textContent.includes('Ana'));
    expect(anaOpt).toBeTruthy();
    pick.value = anaOpt.value;
    pick.dispatchEvent(new w.Event('change', { bubbles: true }));

    const ss = d.getElementById('session-search');
    const ssClear = d.getElementById('session-search-clear');
    expect(ss && ssClear).toBeTruthy();
    expect(ssClear.hidden).toBe(true);

    // 6. `/` shortcut focuses #session-search in One Student view!
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: '/', bubbles: true }));
    expect(d.activeElement).toBe(ss);

    // 7. Accent-insensitive filtering in One Student session history ("ecosystems" matches "Écosystems Sort")
    ss.value = 'ecosystems';
    ss.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(ssClear.hidden).toBe(false);
    expect(d.getElementById('session-filter-count').textContent).toBe('Showing 1 of 6 results.');
    const lastTbl = [...d.getElementById('learner-body').querySelectorAll(':scope > .table-scroll table')].pop();
    expect(lastTbl.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(lastTbl.textContent).toContain('Écosystems Sort');

    // 8. Clear restores all 6 rows
    ssClear.click();
    expect(ss.value).toBe('');
    expect(ssClear.hidden).toBe(true);
    const restoredTbl = [...d.getElementById('learner-body').querySelectorAll(':scope > .table-scroll table')].pop();
    expect(restoredTbl.querySelectorAll('tbody tr')).toHaveLength(6);

    // 9. Switching to a student with < 6 sessions hides #session-search cleanly
    const sofiaOpt = [...pick.options].find((o) => o.textContent.includes('Sofía'));
    pick.value = sofiaOpt.value;
    pick.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('session-search')).toBeNull();
  });
});

// @vitest-environment jsdom
// Scale Explorer, the third set of activities: drawings put back to scale, how
// far away a thing can be seen, printable worksheets, and the record of what is
// finished. The logic first, against the ladder and outside facts; then the panels.
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let X, byId, kit;
beforeAll(() => {
  resetStemLab(); loadTool('stem_lab/stem_tool_scaleexplorer.js', 'scaleExplorer'); X = window.__ScaleExplorerPure;
  byId = Object.fromEntries(X.sizes.map((i) => [i.id, i]));
  kit = { S: (key, text, v) => text.replace(/\{(\w+)\}/g, (m, n) => (v && n in v ? v[n] : m)), byId, items: X.sizes, nameOf: (i) => i.name };
});
const find = (list, id) => list.find((x) => x.id === id);
const metres = (text) => { const m = text.match(/([\d.]+) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/); return Number(m[1]) * 10 ** Number([...m[2]].map((c) => (c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).join('')); };

describe('Fix the picture', () => {
  it('opens every picture out of scale, and the slider can reach the truth', () => {
    for (const p of X.pictures) {
      const truth = X.pictureTruth(p, byId), step = X.pictureStep(p, truth);
      expect(X.judgePicture(p.open, truth).band, p.id).toBe('far'); expect(step, p.id).toBeGreaterThan(5); expect(step, p.id).toBeLessThan(195);
      expect(X.judgePicture(X.pictureShare(p, step), truth).band, p.id).toBe('spot'); expect(X.pictureStep(p, X.pictureShare(p, 73))).toBe(73);
    }
  });
  it('agrees with the numbers its own facts quote', () => {
    const times = (id) => { const t = X.pictureTruth(find(X.pictures, id), byId); return t < 1 ? 1 / t : t; };
    expect(Math.floor(times('jupiter'))).toBe(11); expect(byId.sun.size / byId.jupiter.size).toBeLessThan(10); expect(byId.sun.size / byId.jupiter.size).toBeGreaterThan(9);
    expect(times('moon')).toBeGreaterThan(3); expect(times('moon')).toBeLessThan(4); expect(Math.round(times('gap'))).toBe(30); expect(Math.round(times('sun'))).toBe(109);
    expect(210 / times('sun')).toBeCloseTo(2, 0); expect(Math.round(times('virus'))).toBe(75); expect(Math.round(times('hair'))).toBe(35);
    expect(300 / times('everest')).toBeCloseTo(0.2, 1); expect(105000 / times('atom')).toBeLessThan(2);
  });
  it('judges too big and too small alike', () => {
    expect(X.judgePicture(0.5, 0.25)).toEqual({ off: 2, big: true, band: 'close' }); expect(X.judgePicture(0.125, 0.25)).toEqual({ off: 2, big: false, band: 'close' });
    expect(X.judgePicture(0.3, 0.25).band).toBe('spot'); expect(X.judgePicture(0.1, 0.25).band).toBe('far');
  });
});

describe('Could you see it?', () => {
  it('never offers the Sun, waves, bare distances or what we are inside', () => {
    const ids = X.seeThings(X.sizes).map((i) => i.id);
    for (const id of ['sun', 'light', 'xray', 'gamma', 'milkyway', 'solar-system', 'au', 'marathon', 'chicxulub', 'universe']) expect(ids).not.toContain(id);
    expect(ids.length).toBeGreaterThan(30); expect(X.seeThings(X.sizes.concat({ id: 'own-1', own: true, dim: 'long', size: 1 })).some((i) => i.own)).toBe(false);
  });
  it('matches what is known about eyes, horizons and the sky', () => {
    const plan = (id) => X.seePlan(byId[id]), yes = (id) => plan(id).tools.filter((t) => t.yes).map((t) => t.id);
    expect(plan('human').far / 1000).toBeCloseTo(5.8, 1); expect(plan('human').curve).toBeUndefined();
    expect(plan('eiffel').curve / 1000).toBeGreaterThan(65); expect(plan('eiffel').curve / 1000).toBeLessThan(75); expect(plan('everest').curve / 1000).toBeGreaterThan(330); expect(plan('everest').curve / 1000).toBeLessThan(350);
    expect(yes('moon')).toContain('eye'); expect(yes('jupiter')).toEqual(['binoculars', 'telescope', 'hubble']); expect(yes('betelgeuse')).toEqual(['hubble']);
    expect(plan('jupiter').angle * 206265).toBeGreaterThan(45); expect(plan('jupiter').angle * 206265).toBeLessThan(52);
    expect(yes('hair')).not.toContain('eye'); expect(plan('hair').edge).toBe(true); expect(yes('ecoli')).toEqual(['light', 'electron']); expect(yes('virus')).toEqual(['electron']); expect(yes('nucleus')).toEqual([]);
    expect(1.2742e7 / 3.844e8 / (3.475e6 / 3.844e8)).toBeCloseTo(3.67, 2);
  });
  it('gives three choices far apart, one right, in no fixed place', () => {
    const places = new Set();
    for (const it of X.seeThings(X.sizes)) {
      const p = X.seePlan(it); if (p.kind === 'sky') continue;
      for (const r of [0, 0.4, 0.9]) {
        const value = p.kind === 'close' ? p.times : p.far, c = X.seeChoices(value, () => r), sorted = c.map((x) => x.value).sort((a, b) => a - b);
        expect(c.filter((x) => x.right), it.id).toHaveLength(1); expect(Math.abs(Math.log10(c.find((x) => x.right).value / value)), it.id).toBeLessThan(0.2);
        expect(sorted[1] / sorted[0], it.id).toBeGreaterThan(15); expect(sorted[2] / sorted[1], it.id).toBeGreaterThan(15); if (p.kind === 'close') expect(sorted[0], it.id).toBeGreaterThan(1); places.add(c.findIndex((x) => x.right));
      }
    }
    expect(places.size).toBe(3);
  });
});

describe('Worksheets', () => {
  const each = (fn) => { for (const level of X.sheetLevels) for (const set of X.sortSets) for (const version of [1, 2, 3, 77, 999]) fn(X.buildSheet(X.sizes, { level: level.id, set: set.id, count: 15, version, kinds: [] }), level.id + '/' + set.id + '/' + version); };
  it('the same version is the same sheet, whatever height is set on the device', () => {
    const o = { level: 'core', set: 'all', count: 10, version: 42, kinds: ['order', 'times', 'line', 'model', 'power'] }, tall = X.sizes.map((i) => (i.id === 'human' ? { ...i, you: true, size: 1.52 } : i));
    const a = JSON.stringify(X.buildSheet(X.sizes, o)); expect(JSON.stringify(X.buildSheet(X.sizes, o))).toBe(a); expect(JSON.stringify(X.buildSheet(tall, o))).toBe(a);
    expect(JSON.stringify(X.buildSheet(X.sizes, { ...o, version: 43 }))).not.toBe(a);
  });
  it('fills every sheet, never repeats a question, and only uses the kinds asked for', () => {
    each((s, where) => { expect(s.questions, where).toHaveLength(15); const seen = s.questions.map((q) => q.kind + q.key); expect(new Set(seen).size, where).toBe(15); });
    expect(new Set(X.buildSheet(X.sizes, { kinds: ['line', 'times'], count: 10 }).questions.map((q) => q.kind))).toEqual(new Set(['line', 'times']));
    expect(X.buildSheet(X.sizes, { level: '<b>', set: 7, count: 1e9, version: -4, kinds: ['nope'] })).toMatchObject({ level: 'start', set: 'all', count: 5, version: 1 });
  });
  it('every answer is right, and can be worked out from the page', () => {
    each((s, where) => {
      const rows = X.sheetRows(kit, s);
      s.questions.forEach((q, i) => {
        const at = where + ' question ' + (i + 1), row = rows[i]; expect(JSON.stringify(row), at).not.toMatch(/undefined|NaN|Infinity|\{\w+\}|Earth–Sun distance|light year/); expect(row.answer, at).toBeTruthy();
        if (q.kind === 'order') { const sizes = q.answer.map((id) => byId[id].size); expect(sizes, at).toEqual([...sizes].sort((a, b) => a - b)); expect([...q.ids].sort(), at).toEqual([...q.answer].sort()); }
        if (q.kind === 'times') expect(Math.abs(q.ratio / (byId[q.big].size / byId[q.small].size) - 1), at).toBeLessThan(0.06);
        if (q.kind === 'model') expect(Math.abs(q.size / (byId[q.ask].size * byId[q.model].size / byId[q.real].size) - 1), at).toBeLessThan(0.06);
        if (q.kind === 'model') expect(Boolean(row.list), at).toBe(s.level === 'start');
        if (q.kind === 'line') row.line.marks.forEach((m, n) => { expect(10 ** m.e / byId[q.ids[n]].size, at).toBeCloseTo(1, 6); expect(m.e, at).toBeGreaterThanOrEqual(q.lo); expect(m.e, at).toBeLessThanOrEqual(q.hi); });
        if (q.kind === 'power' && q.q.level !== 'read') expect(Math.abs(metres(row.answer) / (q.q.other ? byId[q.q.id].size / byId[q.q.other].size : byId[q.q.id].size) - 1), at).toBeLessThan(0.1);
      });
    });
  });
  it('the first level keeps to familiar things', () => {
    const used = new Set(), hard = ['local-bubble', 'heliosphere', 'laniakea', 'virgo-sc', 'coma-dist', 'oort', 'chicxulub'];
    for (const id of hard) expect(byId[id], id).toBeTruthy();
    for (let version = 1; version <= 40; version++) for (const q of X.buildSheet(X.sizes, { level: 'start', count: 15, version }).questions) [...(q.ids || []), q.big, q.small, q.real, q.model, q.ask, q.q?.id, q.q?.other].forEach((id) => id && used.add(id));
    expect(used.size).toBeGreaterThan(20); expect(hard.filter((id) => used.has(id))).toEqual([]);
  });
  it('prints safely, with the answers only when asked for', () => {
    const rows = [{ ask: 'Is <img src=x onerror=alert(1)> & "big"?', list: ['<b>1</b>'], boxes: true, room: 2, answer: 'SECRET', why: 'BECAUSE', line: { lo: -3, hi: 2, label: 'line', marks: [{ e: 0, letter: 'Q' }] } }];
    const labels = { title: 'T <script>', meta: 'M', name: 'Name', date: 'Date', answers: 'Answers', units: 'U' }, bare = X.sheetHtml(rows, labels, false), full = X.sheetHtml(rows, labels, true);
    for (const html of [bare, full]) { expect(html).not.toMatch(/<(script|img|b)[ >]/); expect(html).toContain("default-src &#39;none&#39;"); }
    expect(bare).not.toMatch(/SECRET|BECAUSE|>Q</); expect(full).toMatch(/break-before:page/); expect(full.indexOf('SECRET')).toBeGreaterThan(full.indexOf('class="key"')); expect(full).toContain('>Q<');
  });
});

describe('What is finished', () => {
  it('counts only what this student finished, not what they only tried', () => {
    const ids = ['sort', 'fix', 'see', 'own'], locks = { 'p1::sort': 'awarded', 'p1::fix': 'attempted', 'p2::see': 'awarded' };
    expect(X.activitiesDone(ids, locks, 'p1', {})).toEqual(['sort']); expect(X.activitiesDone(ids, locks, 'p2', { own: true })).toEqual(['see', 'own']);
    for (const bad of [null, undefined, 7, 'x', []]) expect(X.activitiesDone(ids, bad, 'p1')).toEqual([]);
  });
});

// Mounting the whole tool takes seconds, and far longer on a busy computer.
describe('The three panels in the mounted tool', { timeout: 120000 }, () => {
  const roots = []; let copied, xp;
  beforeEach(() => { copied = []; xp = []; window.alloCopyText = (text) => { copied.push(text); return true; }; });
  afterEach(async () => {
    vi.restoreAllMocks(); delete window.alloCopyText; window.history.replaceState(null, '', '/');
    while (roots.length) { const { root, host } = roots.pop(); await React.act(async () => root.unmount()); host.remove(); }
  });
  async function mount(query = '', slice = {}) {
    window.history.replaceState(null, '', '/' + query);
    const host = document.createElement('div'); document.body.appendChild(host); let latest;
    function Host() {
      const [toolData, setToolData] = React.useState({ _scaleExplorer: slice }); latest = toolData;
      const set = React.useCallback((arg) => setToolData((prev) => (typeof arg === 'function' ? arg(prev) : arg)), []);
      return window.StemLab._registry.scaleExplorer.render(makeCtx({ toolData, setToolData: set, awardXP: (n, id) => xp.push([n, id]) }));
    }
    const root = ReactDOMClient.createRoot(host); roots.push({ root, host });
    const settle = () => React.act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    await React.act(async () => { root.render(React.createElement(Host)); }); await settle();
    const panel = (id) => host.querySelector('[data-sx-activity="' + id + '"]');
    const button = (within, name) => [...within.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent).trim().replace(/^🔗 /, '') === name);
    const click = (el) => React.act(async () => { el.click(); });
    const type = (el, value) => React.act(async () => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    });
    return { host, panel, settle, button, click, type, slice: () => latest._scaleExplorer };
  }

  it('a picture put right scores once, is marked done, and shows the true one', async () => {
    const t = await mount('?tool=scaleExplorer&do=fix&pic=sun'), box = t.panel('fix'), p = find(X.pictures, 'sun');
    expect(box.querySelectorAll('svg')).toHaveLength(1); expect(t.host.querySelector('.sx-launch h3').textContent).not.toMatch(/done/);
    await t.click(t.button(box, 'Check my picture')); expect(box.querySelector('.sx-act-result').textContent).toMatch(/too big/); expect(document.activeElement).toBe(box.querySelector('.sx-act-result')); expect(xp).toHaveLength(0);
    await t.click(t.button(box, 'Try this one again')); await t.type(box.querySelector('input[type=range]'), String(X.pictureStep(p, X.pictureTruth(p, byId))));
    expect(box.querySelector('input[type=range]').getAttribute('aria-valuetext')).toMatch(/The Sun is 1\d\d times as wide as the Earth/);
    await t.click(t.button(box, 'Check my picture')); expect(box.querySelector('.sx-act-result').textContent).toMatch(/Spot on/); expect(box.querySelectorAll('svg')).toHaveLength(2);
    expect(xp).toHaveLength(1); expect(t.slice().fixCount).toBe(1); expect(t.host.querySelector('[data-launch="fix"]').textContent).toMatch(/done/); expect(t.host.querySelector('.sx-launch h3').textContent).toMatch(/1 of 12 done/);
    await t.click(t.button(box, 'Next picture')); expect(box.querySelector('select').value).toBe('virus'); expect(box.querySelector('.sx-act-result')).toBeNull();
  });
  it('looking: far, close and in the sky each say what is true', async () => {
    const t = await mount('?tool=scaleExplorer&do=see&item=eiffel', { yourHeightCm: 150 }), box = t.panel('see'); expect(box.querySelector('select').value).toBe('eiffel');
    await t.click(t.button(box, 'Just show me')); expect(box.textContent).toMatch(/hides it completely after 69 km/); expect(xp).toHaveLength(0);
    await t.type(box.querySelector('input[type=range]'), '120'); expect(box.querySelector('input[type=range]').getAttribute('aria-valuetext')).toMatch(/too small to make out/);
    await t.type(box.querySelector('select'), 'virus'); await t.click(t.button(box, 'Just show me')); expect(box.textContent).toMatch(/Light waves are longer than this/);
    await t.type(box.querySelector('select'), 'nucleus'); await t.click(t.button(box, 'Just show me')); expect(box.textContent).toMatch(/No microscope can show this/); expect(box.querySelector('.sx-shrink-list')).toBeNull();
    await t.type(box.querySelector('select'), 'moon'); await t.click(t.button(box, 'A shape')); expect(box.textContent).toMatch(/Never look straight at the Sun/); expect(xp).toHaveLength(1);
    await t.type(box.querySelector('select'), 'human'); expect(box.querySelector('.sx-act-ask').textContent).toMatch(/A person: 1\.5 m/);
  });
  it('a worksheet can be made, previewed and shared by version', async () => {
    const t = await mount('?tool=scaleExplorer&do=sheet&level=core&count=5&version=12&kinds=times-model'), box = t.panel('sheet'); let blob = null, name = '';
    URL.createObjectURL = (b) => { blob = b; return 'blob:x'; }; URL.revokeObjectURL = () => {}; vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () { name = this.download; });
    const items = () => [...box.querySelectorAll('.sx-sheet > li')]; expect(items()).toHaveLength(5); expect(box.querySelector('.sx-sheet strong')).toBeNull();
    const before = box.querySelector('.sx-sheet').textContent; await t.click(t.button(box, 'Show answers here')); expect(box.querySelectorAll('.sx-sheet strong')).toHaveLength(5); await t.click(t.button(box, 'Hide the answers')); expect(box.querySelector('.sx-sheet strong')).toBeNull(); expect(box.querySelector('.sx-sheet-box').tabIndex).toBe(0);
    await t.click(t.button(box, 'Save the worksheet')); expect(name).toBe('scale-worksheet-core-12.html'); const html = await new Promise((done) => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsText(blob); });
    expect(html).toContain('class="key"'); expect(html).toMatch(/Version 12/); expect(html).toMatch(/1 nm = 10⁻⁹ m/); expect(box.textContent).toMatch(/Saved\. Open the file/);
    await t.click(t.button(box, 'Copy link to this activity')); expect(copied[0]).toMatch(/do=sheet&level=core&set=all&kinds=times-model&count=5&version=12$/);
    await t.click(t.button(box, 'Different questions')); expect(box.querySelector('.sx-sheet').textContent).not.toBe(before);
    const version = box.querySelector('input[inputmode=numeric]'); await t.type(version, '0'); expect(box.textContent).toMatch(/Type a whole number from 1 to 999/); expect(t.button(box, 'Save the worksheet').disabled).toBe(true);
    await t.type(version, '12'); expect(box.querySelector('.sx-sheet').textContent).toBe(before);
    const boxes = [...box.querySelectorAll('fieldset input')]; expect(boxes.filter((b) => b.checked)).toHaveLength(2); await t.click(boxes.find((b) => b.checked)); expect(boxes.find((b) => b.checked).disabled).toBe(true);
  });
  it('survives broken saved data and links', async () => {
    const t = await mount('?tool=scaleExplorer&do=sheet&level=%3Cb%3E&kinds=x-y&count=-1&version=9e9', { xpLocks: 'x', fixCount: {}, seeCount: NaN }); expect(t.panel('sheet').querySelectorAll('.sx-sheet > li')).toHaveLength(10);
  });
  it.each(['fix', 'see', 'sheet'])('%s has no accessibility faults', async (id) => {
    const t = await mount('?tool=scaleExplorer&do=' + id), show = t.button(t.panel(id), 'Just show me'); if (show) await t.click(show);
    const found = await axe.run(t.panel(id), { rules: { 'color-contrast': { enabled: false } } }); expect(found.violations.map((v) => v.id + ' ' + v.nodes[0].html)).toEqual([]);
  });
});

describe('The strings', () => {
  it('names, facts and tools chosen from a table are registered word for word', () => {
    const section = JSON.parse(readFileSync('i18n_src/en/stem/scaleexplorer.json', 'utf8')).scaleExplorer;
    for (const p of X.pictures) { expect(section['fix_name_' + p.id]).toBe(p.name); expect(section['fix_fact_' + p.id]).toBe(p.fact); }
    for (const x of X.skyTools) expect(section['see_tool_sky_' + x.id]).toBe(x.name); for (const x of X.closeTools) expect(section['see_tool_close_' + x.id]).toBe(x.name);
    for (const x of X.sheetLevels) expect(section['sheet_level_' + x.id]).toBe(x.name); for (const x of X.sheetKinds) expect(section['sheet_kind_' + x.id]).toBe(x.name);
  });
});

// The bone dig of stem_tool_geologyexplorer.js: fair skeletons, honest hints, a board that works with the keyboard.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });

function mount(saved) {
  data = { geologyExplorer: Object.assign({ scene: 'formations', challengeTab: 'bones' }, saved) };
  const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast() {}, setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
const square = (id) => $(`[data-geology-bone-square="${id}"]`), dig = (id) => click(`[data-geology-bone-square="${id}"]`), tool = (id) => click(`[data-geology-bone-tool="${id}"]`);
const left = () => Number($('[data-geology-bones-left]').dataset.geologyBonesLeft), found = () => Number($('[data-geology-bones-found]').dataset.geologyBonesFound);
const others = (c) => { const out = []; for (let r = 0; r < 6; r++) for (let q = 0; q < 10; q++) if (!c.cells.includes(q + '-' + r)) out.push(q + '-' + r); return out; };

describe('skeletons under the squares', () => {
  it('24 digs: all bones on the board, one connected skeleton, enough time, every animal in turn', () => {
    const animals = new Set(), turned = new Set();
    for (let n = 1; n <= 24; n++) {
      const c = P.boneCase(n), at = `dig ${n} ${c.animal.id}`; expect(P.boneCase(n)).toEqual(c); animals.add(c.animal.id); turned.add(c.animal.id + c.cells.join());
      c.bones.forEach((b) => b.p.forEach(([x, y]) => { expect(x, at).toBeGreaterThanOrEqual(0); expect(x, at).toBeLessThanOrEqual(400); expect(y, at).toBeGreaterThanOrEqual(0); expect(y, at).toBeLessThanOrEqual(240); }));
      expect(c.cells.length, at).toBeGreaterThan(14); expect(c.cells.length, at).toBeLessThan(31); expect(c.cells, at).toContain(c.start); expect(c.hours, at).toBe((c.cells.length - 1) * 3 + 15);
      const seen = new Set([c.start]), queue = [c.start];                                                    // following the bones from the first square reaches all of them
      while (queue.length) { const [x, y] = queue.pop().split('-').map(Number); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const id = (x + i) + '-' + (y + j); if (c.cells.includes(id) && !seen.has(id)) { seen.add(id); queue.push(id); } } }
      expect(seen.size, at).toBe(c.cells.length);
    }
    expect(animals.size).toBe(4); expect(turned.size).toBeGreaterThan(5);
  });

  it('the number on an empty square counts the bone squares around it', () => {
    const c = P.boneCase(1); expect(P.boneAround(c, 0, 0)).toBe(c.cells.filter((k) => ['1-0', '0-1', '1-1'].includes(k)).length);
    const [x, y] = c.start.split('-').map(Number); let k = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((i || j) && c.cells.includes((x + i) + '-' + (y + j))) k++; expect(P.boneAround(c, x, y)).toBe(k);
  });
});

describe('dig site', () => {
  it('brush and shovel do what they promise, and the clock counts the hours', () => {
    mount(); const c = P.boneCase(1), bone = c.cells.filter((k) => k !== c.start), rock = others(c);
    expect($$('[data-geology-bone-square]')).toHaveLength(60); expect(left()).toBe(c.hours); expect(found()).toBe(1); expect(square(c.start).dataset.state).toBe('bone');
    dig(bone[0]); expect(square(bone[0]).dataset.state).toBe('bone'); expect(left()).toBe(c.hours - 3); dig(bone[0]); expect(left()).toBe(c.hours - 3);   // a second click costs nothing
    dig(rock[0]); expect(square(rock[0]).dataset.state).toBe('empty'); expect($('[data-geology-bones-note]').textContent).toMatch(/No bone here/); expect(left()).toBe(c.hours - 6);
    tool('shovel'); dig(rock[1]); expect(left()).toBe(c.hours - 7); expect($('[data-geology-bones-note]')).toBeNull();
    expect(square(rock[1]).getAttribute('aria-label')).toBe(`Square ${'ABCDEFGHIJ'[rock[1].split('-')[0]]}${Number(rock[1].split('-')[1]) + 1}. No bone. Squares with bone around it: ${P.boneAround(c, ...rock[1].split('-').map(Number))}.`);
    dig(bone[1]); expect(square(bone[1]).dataset.state).toBe('broken'); expect($('[data-geology-bones-note]').textContent).toMatch(/broke a bone/); expect(found()).toBe(3);
  });

  it('the whole skeleton opens the question; a wrong answer gets a clue, the right one is saved', () => {
    mount({ boneDig: { n: 2 } }); const c = P.boneCase(2); expect($('[data-geology-bone-option]')).toBeNull(); c.cells.filter((k) => k !== c.start).forEach(dig);
    expect($('[data-geology-bones]').dataset.geologyBonesOver).toBe('all'); expect($$('[data-geology-bone-square]')).toHaveLength(0); expect($$('[data-geology-bone-option]')).toHaveLength(4);
    const no = P.DIG_ANIMALS.find((a) => a.id !== c.animal.id); click(`[data-geology-bone-option="${no.id}"]`); expect($('[data-geology-bone-result="wrong"]').textContent).toContain(c.animal.cue);
    click(`[data-geology-bone-option="${c.animal.id}"]`); expect($('[data-geology-bone-result="right"]').textContent).toContain(c.animal.outcome); expect($('[data-geology-bone-result="right"]').textContent).toContain('2 of 3 stars');
    expect(data.geologyExplorer.boneDig).toEqual({ n: 3, solved: 1 }); click('[data-geology-bone-next]'); expect($('[data-geology-bones]').dataset.geologyBones).toBe('3'); expect(found()).toBe(1); expect(square(P.boneCase(3).start).tabIndex).toBe(0);
  });

  it('when time runs out the rest stays faint and the question still comes', () => {
    mount(); const c = P.boneCase(1), rock = others(c), brushes = c.hours / 3 - 1; tool('shovel'); dig(rock[0]); tool('brush'); rock.slice(1, 1 + brushes).forEach(dig);
    expect(left()).toBe(2); dig(rock[1 + brushes]); expect(left()).toBe(2); expect(square(rock[1 + brushes]).dataset.state).toBe('covered'); expect($('[data-geology-bones-note]').textContent).toMatch(/not enough time left for the brush/);
    tool('shovel'); dig(rock[1 + brushes]); dig(rock[2 + brushes]); expect(left()).toBe(0); expect($('[data-geology-bones]').dataset.geologyBonesOver).toBe('time'); expect($('[data-geology-bones]').textContent).toMatch(/Time is up/); expect($$('[data-geology-bone-option]')).toHaveLength(4);
  });

  it('on paper: the digger sees one bone and no answer, the guide sees every bone and every number', () => {
    const t = (k, fb, vars) => Object.entries(vars || {}).reduce((out, [a, v]) => out.split('{' + a + '}').join(String(v)), fb);
    for (let n = 1; n <= 8; n++) {
      const c = P.boneCase(n), paper = P.geologyPaperDig(n, t), doc = new DOMParser().parseFromString(paper.body, 'text/html'), [digger, guide] = doc.querySelectorAll('section.sheet'); expect(doc.querySelectorAll('section.sheet')).toHaveLength(2);
      const esc = (s) => { const d = document.createElement('div'); d.innerHTML = s; return d.textContent; };
      expect(digger.textContent).not.toContain(c.animal.outcome); expect(digger.textContent).not.toContain(c.animal.cue); P.DIG_ANIMALS.forEach((a) => expect(digger.textContent).toContain(a.label));
      expect(esc(guide.textContent)).toContain(c.animal.outcome); expect(guide.textContent).toContain(c.animal.label);
      const [x, y] = c.start.split('-').map(Number); expect(digger.querySelector('clipPath path').getAttribute('d')).toBe(`M${x * 40} ${y * 40}h40v40h-40z`);                 // only the first square shows its bone
      expect(digger.querySelectorAll('svg')[1].querySelector('path').getAttribute('d').match(/M/g)).toHaveLength(c.hours);                                                      // one box for every hour
      const numbers = [...guide.querySelectorAll('svg text[font-size="16"]')].map((e) => [Math.floor(e.getAttribute('x') / 40), Math.floor(e.getAttribute('y') / 40), Number(e.textContent)]);
      expect(numbers).toHaveLength(60 - c.cells.length); numbers.forEach(([q, r, k]) => { expect(c.cells).not.toContain(q + '-' + r); expect(k).toBe(P.boneAround(c, q, r)); });
    }
  });

  it('the paper button opens the dig that is on the screen, and says so when printing is missing', () => {
    mount({ boneDig: { n: 3 } }); const lab = window.StemLab, keep = [lab.buildPrintableHtml, lab.openSafePopup]; let got = null;
    try {
      lab.buildPrintableHtml = lab.openSafePopup = undefined; click('[data-geology-bone-paper]'); expect($('[data-geology-bone-paper-note]').textContent).toMatch(/not available/);
      lab.buildPrintableHtml = (o) => `<title>${o.title}</title>${o.bodyHtml}`; lab.openSafePopup = (html, name) => { got = { html, name }; return { opened: true }; };
      click('[data-geology-bone-paper]'); expect(got.name).toBe('geology-bone-dig.html'); expect(got.html).toContain('<title>Bone dig for two, number 3</title>'); expect($('[data-geology-bone-paper-note]').textContent).toMatch(/new window/);
    } finally { [lab.buildPrintableHtml, lab.openSafePopup] = keep; }
  });

  it('is one tab stop, and the arrow keys walk over the squares', () => {
    mount(); const c = P.boneCase(1), stops = () => $$('[data-geology-bone-square]').filter((b) => b.tabIndex === 0).map((b) => b.dataset.geologyBoneSquare); expect(stops()).toEqual([c.start]);
    const [x, y] = c.start.split('-').map(Number), press = (k) => act(() => document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true })));
    act(() => square(c.start).focus()); press('ArrowRight'); expect(stops()).toEqual([`${x + 1}-${y}`]); expect(document.activeElement.dataset.geologyBoneSquare).toBe(`${x + 1}-${y}`);
    press('ArrowUp'); expect(stops()).toEqual([`${x + 1}-${y - 1}`]); for (let i = 0; i < 12; i++) press('ArrowLeft'); expect(stops()).toEqual([`0-${y - 1}`]);
  });
});

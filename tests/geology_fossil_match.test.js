// The fossil matching game of stem_tool_geologyexplorer.js: true cliffs, one right answer each time, a usable panel.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });

function mount(saved) {
  data = { geologyExplorer: Object.assign({ scene: 'formations', challengeTab: 'fossils' }, saved) };
  const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast() {}, setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
const pick = (c, i) => click(`[data-geology-fossil-pick="${c}-${i}"]`);
const told = () => $('[data-geology-fossil-told]').dataset.geologyFossilTold;
const ages = (cliff) => cliff.layers.map((l) => l.age);

describe('fossil cases', () => {
  it('lists the fossils from old to young, each inside its period', () => {
    const ma = P.INDEX_FOSSILS.map((f) => f.ma); expect(ma).toEqual([...ma].sort((a, b) => b - a));
    const span = { Cambrian: [539, 485], Ordovician: [487, 443], Devonian: [420, 359], Jurassic: [202, 143], Cretaceous: [145, 66], Paleogene: [66, 23] };
    P.INDEX_FOSSILS.forEach((f) => { expect(f.ma, f.id).toBeLessThan(span[f.label][0]); expect(f.ma, f.id).toBeGreaterThan(span[f.label][1]); });
  });

  it('60 cases: every cliff is in order and all three questions have exactly one answer', () => {
    const seen = new Set();
    for (let n = 1; n <= 60; n++) {
      const c = P.fossilCase(n), at = `case ${n}`; expect(P.fossilCase(n)).toEqual(c); seen.add(JSON.stringify(c.cliffs.map((x) => x.layers.map((l) => l.age + l.rock))));
      c.cliffs.forEach((cl) => {
        expect(cl.layers.length, at).toBeGreaterThanOrEqual(3); expect(cl.top, at).toBeGreaterThan(30);
        cl.layers.forEach((l, i) => { expect(P.INDEX_FOSSILS[l.age].rocks, at).toContain(l.rock); if (i) { expect(l.age, at).toBeGreaterThan(cl.layers[i - 1].age); expect(l.rock, at).not.toBe(cl.layers[i - 1].rock); expect(l.y1, at).toBe(cl.layers[i - 1].y0); } });
      });
      const from = c.cliffs[c.from].layers.find((l) => l.age === c.age), twins = c.cliffs[c.to].layers.filter((l) => l.age === c.age);
      expect(c.from, at).not.toBe(c.to); expect(twins, at).toHaveLength(1); expect(twins[0].rock, at).not.toBe(from.rock);
      expect(c.cliffs[c.to].layers.some((l) => l.rock === from.rock), at).toBe(true);                       // the same rock waits as a trap
      const all = c.cliffs.flatMap(ages); expect(all.filter((a) => a === Math.min(...all)), at).toHaveLength(1); expect(ages(c.cliffs[c.oldest])[0], at).toBe(Math.min(...all));
      expect(Math.max(...c.cliffs.map((x) => x.base)), at).toBeGreaterThan(c.cliffs[c.oldest].base);          // the oldest layer is not the lowest one
      const steps = c.cliffs.map((x) => ages(x).filter((a, i, l) => i && a - l[i - 1] > 1)); steps.forEach((s, i) => expect(s, `${at} cliff ${i + 1}`).toEqual(i === c.gapIn ? [c.gap + 1] : []));
      c.cliffs.forEach((x, i) => expect(ages(x).includes(c.gap), at).toBe(i !== c.gapIn));
    }
    expect(seen.size).toBeGreaterThan(55);
  });
});

describe('fossil panel', () => {
  it('goes through the three questions, explains every slip and saves', () => {
    mount(); const c = P.fossilCase(1), to = c.cliffs[c.to].layers, from = c.cliffs[c.from].layers.find((l) => l.age === c.age);
    expect($('[data-geology-fossil-mark]')).toBeTruthy(); expect($$('[data-geology-fossil-pick]')).toHaveLength(to.length);
    $$('[data-geology-fossil-pick]').forEach((b) => { expect(b.tagName).toBe('BUTTON'); expect(b.getAttribute('aria-label')).toMatch(/^Cliff \d\. Rock: .+\. Fossil: .+\.$/); });
    pick(c.to, to.findIndex((l) => l.rock === from.rock && l.age !== c.age)); expect(told()).toBe('wrong'); expect($('[data-geology-fossil-told]').textContent).toMatch(/same kind of rock/);
    pick(c.to, to.findIndex((l) => l.age === c.age)); expect(told()).toBe('right');
    const low = c.cliffs.findIndex((x) => x.base > c.cliffs[c.oldest].base); pick(low, 0); expect($('[data-geology-fossil-told]').textContent).toMatch(/different heights/);
    pick(c.oldest, 0); expect(told()).toBe('right');
    const gap = c.cliffs[c.gapIn].layers, at = gap.findIndex((l) => l.age === c.gap - 1); expect($$('[data-geology-fossil-pick]')).toHaveLength(gap.length - 1);
    pick(c.gapIn, at ? 0 : 1); expect(told()).toBe('wrong'); pick(c.gapIn, at);
    expect($('[data-geology-fossil-done]')).toBeTruthy(); expect($('[data-geology-fossil-gap]')).toBeTruthy(); expect($$('[data-geology-fossil-pick]')).toHaveLength(0);
    expect(data.geologyExplorer.fossilMatch).toEqual({ n: 2, solved: 1 });
    click('[data-geology-fossil-next]'); expect($('[data-geology-fossils]').dataset.geologyFossils).toBe('2'); expect($('[data-geology-fossils]').dataset.geologyFossilStep).toBe('0');
  });

  it('sliders that belong to a picture run left to right in every language', () => {
    mount(); expect($('[data-geology-slider="section-marker"]').style.direction).toBe('ltr');
    click('[data-geology-challenge-tab="clock"]'); expect($('[data-geology-slider="clock-age"]').style.direction).toBe('ltr');
  });
});

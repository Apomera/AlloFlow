// The picture dictionary of stem_tool_geologyexplorer.js: rings on the right rock, cover and guess, a way into the block and back, printed cards.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
afterEach(() => { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; });

const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
function mount(saved) {
  data = { geologyExplorer: Object.assign({ scene: 'formations' }, saved) };
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast() {}, setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
const later = () => act(async () => { await new Promise((r) => setTimeout(r, 20)); });

describe('picture dictionary', () => {
  it('every ring sits on the rock it names, well inside the picture', () => {
    P.setScene('formations'); P.setGrid('standard');
    expect(P.ROCK_WORDS).toHaveLength(20); expect(new Set(P.ROCK_WORDS.map((w) => w.title)).size).toBe(20);
    P.ROCK_WORDS.forEach((w) => P.withFormation({ id: w.f }, () => {
      const line = P.sectionLine(w.az === 0 ? 0 : 90, 0), [x, z] = P.sectionPoint(line, w.at * line.len); expect(P.sceneColumnAt(x, z)(w.D), w.id).toBe(w.rock);
      expect(w.at * 336, w.id).toBeGreaterThan(23); expect(w.at * 336, w.id).toBeLessThan(313); expect(w.D * 24, w.id).toBeGreaterThan(25); expect(w.D * 24, w.id).toBeLessThan(265);
    }));
  });

  it('draws nothing until it is opened, and can cover the words', async () => {
    mount(); expect($$('[data-geology-word]')).toHaveLength(0); click('[data-geology-words-toggle]'); expect($$('[data-geology-word]')).toHaveLength(20);
    const natural = $$('[data-geology-word]').map((e) => e.dataset.geologyWord); expect(natural).toEqual(P.ROCK_WORDS.map((w) => w.id));
    click('[data-geology-words-cover]'); expect($$('[data-shown="true"]')).toHaveLength(0); expect($$('[data-geology-word]').map((e) => e.dataset.geologyWord)).not.toEqual(natural);
    const dike = P.ROCK_WORDS.find((w) => w.id === 'dike'); expect($('[data-geology-word="dike"]').textContent).not.toContain(dike.title);
    click('[data-geology-word-uncover="dike"]'); await later(); expect($('[data-geology-word="dike"]').textContent).toContain(dike.body); expect(document.activeElement.id).toBe('geology-word-dike'); expect($$('[data-shown="true"]')).toHaveLength(1);
    click('[data-geology-words-cover]'); expect($$('[data-shown="true"]')).toHaveLength(20);
  });

  it('shows a word in the studio, on another formation too, and leads back to its card', async () => {
    mount({ formation: { id: 'folds' } }); click('[data-geology-words-toggle]'); click('[data-geology-word-show="sill"]'); await later();
    expect(data.geologyExplorer.formation.id).toBe('intrusions'); const sill = P.ROCK_WORDS.find((w) => w.id === 'sill');
    expect($('[data-geology-word-stop]').dataset.geologyWordStop).toBe('sill'); expect($('[data-geology-word-stop]').textContent).toContain(sill.body); expect(document.activeElement).toBe($('[data-geology-word-stop]'));
    expect($('[data-geology-tour-ring]').getAttribute('data-geology-tour-ring')).toBe('dolerite'); expect(Number($('[data-geology-slider="section-marker"]').value)).toBeCloseTo(0.35); expect($('[data-geology-tour]')).toBeNull();
    click('[data-geology-word-back]'); await later(); expect($('[data-geology-word-stop]')).toBeNull(); expect(document.activeElement.id).toBe('geology-word-sill');
    click('[data-geology-word-show="dike"]'); await later(); expect($('[data-geology-word-stop]').dataset.geologyWordStop).toBe('dike');       // the same block again
    click('[data-geology-tour-start]'); expect($('[data-geology-word-stop]')).toBeNull(); expect($('[data-geology-tour]').dataset.geologyTour).toBe('0');   // the guided tour takes over
  });

  it('prints fifteen pictures and fifteen words with a solution', () => {
    const paper = P.geologyPaperWords((k, fb, vars) => fill(fb, vars)), doc = new DOMParser().parseFromString(paper.body, 'text/html'), sheets = doc.querySelectorAll('section.sheet');
    expect(sheets).toHaveLength(2); expect(sheets[0].querySelectorAll('.card svg')).toHaveLength(20); expect(sheets[1].querySelectorAll('.card h2')).toHaveLength(20);
    P.ROCK_WORDS.forEach((w, i) => { expect(sheets[0].querySelector('.cards').textContent).not.toContain(w.title); expect(sheets[1].textContent).toContain(w.body); expect(sheets[1].querySelector('p').textContent).toContain((i + 1) + ' ' + w.title); });
  });
});

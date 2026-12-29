// Progress of stem_tool_geologyexplorer.js survives a reload: only numbers and choices, through the storage the lab hands out.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act, KEY = 'alloflow_geology_progress_v1';
let P, cfg, box, root, data, disk;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
function close() { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; }
afterEach(() => { close(); delete window.StemLab.studentStorage; });

const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
function store(text) { disk = text == null ? {} : { [KEY]: text }; window.StemLab.studentStorage = () => ({ getItem: (k) => (k in disk ? disk[k] : null), setItem: (k, v) => { disk[k] = String(v); } }); }
function mount(saved) {
  close(); data = { geologyExplorer: Object.assign({ scene: 'formations' }, saved) };
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast() {}, setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }); };
const done = () => $$('[data-geology-path-step][data-done="true"]').map((e) => e.dataset.geologyPathStep), kept = () => JSON.parse(disk[KEY] || '{}');

describe('progress after a reload', () => {
  it('brings back the path, the case numbers and the chosen challenge', () => {
    store(); mount(); expect(disk[KEY]).toBeUndefined();                                                                 // nothing done, nothing stored
    click('[data-geology-words-toggle]'); click('[data-geology-words-cover]'); for (let i = 0; i < 5; i++) click('[data-geology-word-uncover]');
    click('[data-geology-challenge-tab="bones"]'); expect(kept()).toMatchObject({ wordsPracticed: 1, challengeTab: 'bones' });
    disk[KEY] = JSON.stringify(Object.assign(kept(), { boneDig: { n: 3, solved: 2 }, geologyJobs: { well: 3 } }));
    mount(); expect(done()).toEqual(['words', 'jobs']); expect($('[data-geology-challenges]').dataset.geologyChallenges).toBe('bones'); expect($('[data-geology-bones]').dataset.geologyBones).toBe('3');
    click('[data-geology-challenge-tab="clock"]'); expect(kept()).toMatchObject({ challengeTab: 'clock', boneDig: { n: 3, solved: 2 }, geologyJobs: { well: 3 } });   // the old progress is still there
  });

  it('lets an opened project win over the device', () => {
    store(JSON.stringify({ detective: { n: 9, solved: 8 }, plannedDigs: 4 })); mount({ detective: { n: 2, solved: 0 } });
    expect(done()).toEqual(['dig']); expect(kept().detective).toEqual({ n: 2, solved: 0 });
  });

  it('never stores what a student wrote', () => {
    store(); mount({ plannedDigs: 1, fieldBook: { note: 'My name is on this' }, cer: { claim: 'secret' }, answer: 'typed text' });
    expect(Object.keys(kept())).toEqual(['plannedDigs']); expect(JSON.stringify(disk)).not.toMatch(/name|secret|typed/);
    expect(P.geologyProgress({ plannedDigs: 'many', detective: [1], customEvents: {}, formationTour: NaN, boneDig: null, other: 1 })).toEqual({});
  });

  it('works without storage and with damaged data', () => {
    mount({ plannedDigs: 1 }); expect(done()).toEqual(['dig']);
    ['not json', '[]', 'null', '{"detective":7,"customEvents":[{"e":"nonsense"},5],"boneDig":{"n":"x"},"challengeTab":"nowhere","formationsSeen":{"x":1}}'].forEach((text) => { store(text); mount(); expect($('[data-geology-path]')).toBeTruthy(); expect(done(), text).not.toContain('case'); });
    click('[data-geology-formation="custom"]'); expect($('[data-geology-event-lab]')).toBeTruthy(); click('[data-geology-challenge-tab="bones"]'); expect($('[data-geology-bones]').dataset.geologyBones).toBe('1');
    window.StemLab.studentStorage = () => { throw new Error('blocked'); }; mount(); expect($('[data-geology-path]')).toBeTruthy();
    window.StemLab.studentStorage = () => ({ getItem: () => null, setItem: () => { throw new Error('full'); } }); mount({ plannedDigs: 2 }); expect(done()).toEqual(['dig']);
  });
});

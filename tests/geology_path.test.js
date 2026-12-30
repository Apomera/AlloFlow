// The path strip of stem_tool_geologyexplorer.js: six steps that jump to the right place and check themselves off from what the student did.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const act = React.act;
let P, cfg, box, root, data, seen, scroll;
beforeAll(() => { resetStemLab(); cfg = loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer'); P = window.__alloGeologyPure; });
function close() { if (root) act(() => root.unmount()); if (box) box.remove(); root = box = null; }
afterEach(() => { close(); window.HTMLElement.prototype.scrollIntoView = scroll; });

const fill = (s, vars) => Object.entries(vars || {}).reduce((out, [k, v]) => out.split('{' + k + '}').join(String(v)), s);
function mount(saved) {
  close(); seen = []; scroll = window.HTMLElement.prototype.scrollIntoView; window.HTMLElement.prototype.scrollIntoView = function () { seen.push(this); };
  data = { geologyExplorer: Object.assign({ scene: 'formations' }, saved) };
  const Host = () => { const [, bump] = React.useState(0); return cfg.render({ React, isDark: false, toolData: data, t: (k, fb, vars) => fill(fb, vars), addToast() {}, setStemLabTool() {}, icons: {}, update(tool, key, v) { data = { ...data, [tool]: { ...data[tool], [key]: v } }; bump((n) => n + 1); } }); };
  box = document.createElement('div'); document.body.appendChild(box); root = ReactDOMClient.createRoot(box); act(() => root.render(React.createElement(Host)));
}
const $ = (sel) => box.querySelector(sel), $$ = (sel) => [...box.querySelectorAll(sel)];
const click = async (sel) => { const el = $(sel); expect(el, sel).toBeTruthy(); act(() => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }); await act(async () => { await new Promise((r) => setTimeout(r, 90)); }); };
const step = (id) => '[data-geology-path-step="' + id + '"]', done = () => $$('[data-geology-path-step][data-done="true"]').map((e) => e.dataset.geologyPathStep);

describe('a good way through', () => {
  it('appears in the formations world only and starts with the tour', () => {
    mount(); expect($$('[data-geology-path-step]').map((e) => e.dataset.geologyPathStep)).toEqual(['tour', 'dig', 'words', 'case', 'build', 'jobs']);
    expect(done()).toEqual([]); expect($$('[data-geology-path] [aria-current="step"]')).toHaveLength(1); expect($('[data-geology-path] [aria-current="step"]').dataset.geologyPathStep).toBe('tour');
    mount({ scene: 'layered' }); expect($('[data-geology-path]')).toBeNull();
  });

  it('jumps to each place, opens it, and puts the keyboard there', async () => {
    mount();
    await click(step('tour')); expect($('[data-geology-tour]').dataset.geologyTour).toBe('0'); expect(document.activeElement).toBe($('[data-geology-tour-next]')); expect(seen.pop()).toBe($('[data-geology-tour]'));
    await click(step('tour')); expect($('[data-geology-tour]')).toBeTruthy();                                           // a second press does not end the tour
    await click(step('dig')); expect($('[data-geology-plan-kind]')).toBeTruthy(); expect(document.activeElement).toBe($('[data-geology-open-plan]'));
    await click(step('words')); expect($$('[data-geology-word]')).toHaveLength(20); expect(document.activeElement).toBe($('[data-geology-words-cover]')); expect(seen.pop()).toBe($('[data-geology-words]'));
    await click(step('words')); expect($$('[data-geology-word]')).toHaveLength(20);
    await click(step('jobs')); expect($('[data-geology-challenges]').dataset.geologyChallenges).toBe('jobs'); expect(document.activeElement.dataset.geologyChallengeTab).toBe('jobs');
    await click(step('case')); expect($('[data-geology-challenges]').dataset.geologyChallenges).toBe('detective');
    await click(step('build')); expect(data.geologyExplorer.formation.id).toBe('custom'); expect($('[data-geology-event-lab]').contains(document.activeElement)).toBe(true);
    expect(done()).toEqual([]);                                                                                          // looking is not doing
  });

  it('checks off the tour after its last question and the words after five cards', async () => {
    mount(); await click(step('tour')); while ($('[data-geology-tour-next]')) await click('[data-geology-tour-next]');
    expect(done()).toEqual([]); await click('[data-geology-tour-tell]'); expect(done()).toEqual(['tour']); expect($('[data-geology-path] [aria-current="step"]').dataset.geologyPathStep).toBe('dig');
    await click(step('words')); await click('[data-geology-words-cover]');
    for (let i = 0; i < 4; i++) await click('[data-geology-word-uncover]'); expect(done()).toEqual(['tour']); await click('[data-geology-word-uncover]'); expect(done()).toEqual(['tour', 'words']);
  });

  it('reads the other steps from saved work', () => {
    const own = P.normalizeFormation({ id: 'custom' }).p; expect(own.length).toBeGreaterThan(1);
    mount({ plannedDigs: 1, detective: { n: 2, solved: 1 }, customEvents: own, geologyJobs: { well: 0 } }); expect(done()).toEqual(['dig', 'case']);   // an untouched layer cake and a job without a star do not count
    mount({ formationTour: 1, wordsPracticed: 1, plannedDigs: 1, detective: { n: 2, solved: 1 }, customEvents: own.slice(0, -1), geologyJobs: { well: 2 } });
    expect(done()).toHaveLength(6); expect($('[data-geology-path]').dataset.geologyPath).toBe('done'); expect($('[data-geology-path] [aria-current="step"]')).toBeNull();
  });
});

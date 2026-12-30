// @vitest-environment jsdom
// The Scale Explorer activity panels, driven through the mounted tool: links, focus,
// saved state, points, safety screening and accessibility.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let X, byId;
beforeAll(() => {
  resetStemLab(); loadTool('stem_lab/stem_tool_scaleexplorer.js', 'scaleExplorer'); X = window.__ScaleExplorerPure;
  byId = Object.fromEntries(X.sizes.map((i) => [i.id, i]));
});

describe('The panels in the mounted tool', () => {
  const roots = [];
  let copied, xp;
  beforeEach(() => { copied = []; xp = []; window.alloCopyText = (text) => { copied.push(text); return true; }; });
  afterEach(async () => {
    vi.restoreAllMocks(); delete window.alloCopyText; window.history.replaceState(null, '', '/');
    while (roots.length) { const { root, host } = roots.pop(); await React.act(async () => root.unmount()); host.remove(); }
  });
  async function mount(query = '', slice = {}, extra = {}) {
    window.history.replaceState(null, '', '/' + query);
    const host = document.createElement('div'); document.body.appendChild(host);
    let latest, said = [];
    function Host() {
      const [toolData, setToolData] = React.useState({ _scaleExplorer: slice }); latest = toolData;
      const set = React.useCallback((arg) => setToolData((prev) => (typeof arg === 'function' ? arg(prev) : arg)), []);
      return window.StemLab._registry.scaleExplorer.render(makeCtx({ toolData, setToolData: set, announceToSR: (s) => said.push(s), awardXP: (n, id) => xp.push([n, id]), ...extra }));
    }
    const root = ReactDOMClient.createRoot(host); roots.push({ root, host });
    await React.act(async () => { root.render(React.createElement(Host)); });
    await React.act(async () => { await new Promise((r) => setTimeout(r, 5)); });
    const settle = () => React.act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    await settle();
    const open = async (id) => { panel(id).open = true; await settle(); return panel(id); };
    const panel = (id) => host.querySelector('[data-sx-activity="' + id + '"]');
    const button = (within, name) => [...within.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent).trim().replace(/^🔗 /, '') === name);
    const click = (el) => React.act(async () => { el.click(); });
    const type = (el, value) => React.act(async () => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    });
    return { host, panel, open, button, click, type, said, slice: () => latest._scaleExplorer };
  }

  it('a link opens the sort, sizes stay hidden until it is solved by keyboard-reachable buttons, and focus follows the row', async () => {
    const t = await mount('?tool=scaleExplorer&do=sort&level=wide&set=all'), box = t.panel('sort');
    expect(box.open).toBe(true); expect(t.host.querySelector('[role="tab"][aria-selected="true"]').textContent).toBe('Investigate');
    const ids = () => [...box.querySelectorAll('[data-sort-id]')].map((li) => li.dataset.sortId), want = X.gradeOrder(ids(), byId).answer;
    expect(box.querySelector('.sx-sort-list').textContent).not.toMatch(/\d (?:m|cm|mm|km|nm|µm|fm|light)/);
    await t.click(t.button(box, 'Check my order'));
    expect(box.querySelector('[role="status"]').textContent).toMatch(/right place/);
    expect(t.slice().sortCount || 0).toBe(0);
    for (let guard = 0; ids().join() !== want.join() && guard < 20; guard++) {
      const now = ids(), i = now.findIndex((id, n) => n + 1 < now.length && byId[id].size > byId[now[n + 1]].size), row = box.querySelector('[data-sort-id="' + now[i] + '"]');
      const down = row.querySelector('[data-dir="down"]'); down.focus(); await t.click(down);
      expect(document.activeElement.closest('[data-sort-id]').dataset.sortId).toBe(now[i]);
    }
    expect(t.said.some((s) => /, now \d of 4\./.test(s))).toBe(true);
    await t.click(t.button(box, 'Check my order'));
    expect(document.activeElement.textContent).toContain('That is the order.');
    expect(box.querySelector('.sx-sort-list').textContent).toMatch(/times the one above/);
    expect(t.slice()).toMatchObject({ sortCount: 1 }); expect(xp).toEqual([[15, 'scaleExplorer:sort']]);
    const hook = window.StemLab._registry.scaleExplorer.questHooks.find((q) => q.id === 'scale_sort'); expect(hook.check(t.slice())).toBe(true);
    await t.click(t.button(box, 'New set')); await t.click(t.button(box, 'Copy link to this activity'));
    expect(copied.at(-1)).toMatch(/\?tool=scaleExplorer&do=sort&level=wide&set=all$/);
  });

  it('showing the order is always available after a try, and does not count as solving it', async () => {
    const t = await mount('?tool=scaleExplorer&do=sort'), box = t.panel('sort');
    expect(t.button(box, 'Show me the order')).toBeUndefined();
    await t.click(t.button(box, 'Check my order')); await t.click(t.button(box, 'Show me the order'));
    expect(box.textContent).toContain('Here is the order.'); expect(t.slice().sortCount || 0).toBe(0); expect(xp).toEqual([]);
  });

  it('the scale model asks first, then shows every size, and drops a self-comparison', async () => {
    const t = await mount('?tool=scaleExplorer&do=shrink'), box = t.panel('shrink');
    expect(box.textContent).toContain('If the Earth were the size of a basketball, everything would be 53.1 million times smaller.');
    expect(box.querySelector('.sx-shrink-list')).toBeNull();
    const right = [...box.querySelectorAll('.sx-act-ask button')].find((b) => b.textContent === '7.24 m'); await t.click(right);
    expect(box.textContent).toContain('Yes, 7.24 m.'); expect(box.querySelector('.sx-shrink-list').textContent).toContain('6.55 cm · about the size of a chicken egg');
    expect(t.slice().shrinkCount).toBe(1); expect(xp).toEqual([[15, 'scaleExplorer:shrink']]);
    const [real, model] = box.querySelectorAll('select'); await t.type(real, 'basketball');
    expect([real.value, model.value]).toEqual(['basketball', 'earth']); expect(box.querySelector('.sx-shrink-list')).toBeNull();
  });

  it('a wrong prediction says how far off it was', async () => {
    const t = await mount('?tool=scaleExplorer&do=shrink'), box = t.panel('shrink');
    const wrong = [...box.querySelectorAll('.sx-act-ask button')].find((b) => /m$/.test(b.textContent) && b.textContent !== '7.24 m'); await t.click(wrong);
    expect(box.querySelector('[role="status"]').textContent).toMatch(/It would be 7\.24 m\. Your pick was (?:10|100) times too (?:long|short)\./); expect(xp).toEqual([]);
  });

  it('something of your own is placed, listed in the ladder, reused in the scale model, saved and removed', async () => {
    const t = await mount('?tool=scaleExplorer&do=own'), box = t.panel('own'), [name, value] = box.querySelectorAll('input');
    await t.click(t.button(box, 'Add it to the ladder')); expect(box.querySelector('[role="status"]').textContent).toBe('Give it a name first.'); expect(name.getAttribute('aria-invalid')).toBe('true');
    await t.type(name, 'My desk'); await t.click(t.button(box, 'Add it to the ladder')); expect(value.getAttribute('aria-invalid')).toBe('true');
    await t.type(value, '140'); await t.click(t.button(box, 'Add it to the ladder'));
    expect(t.slice().myThings).toEqual([{ id: 'own-1', name: 'My desk', size: 1.4 }]);
    expect(box.querySelector('.sx-own-list').textContent).toContain('It is 5.83 times as long as a basketball. A person is 1.21 times as long as it is.');
    expect([...(await t.open('shrink')).querySelectorAll('select')[1].options].map((o) => o.textContent)).toContain('📌 My desk');
    await t.click([...t.host.querySelectorAll('button')].find((b) => /Everything, largest first/.test(b.textContent)));
    const rows = [...t.host.querySelectorAll('#sx-ladder button')].map((b) => b.textContent), at = rows.findIndex((r) => r.includes('My desk'));
    expect(rows[at]).toContain('yours'); expect(rows[at - 1]).toContain('A person'); expect(rows[at + 1]).toContain('A basketball');
    await t.click(t.button(box, 'Remove My desk')); expect(t.slice().myThings).toEqual([]);
  });

  it('a name that suggests someone is in danger shows help, raises the flag and is not saved', async () => {
    const flags = [], t = await mount('?tool=scaleExplorer&do=own', {}, { onSafetyFlag: (f) => flags.push(f) }), box = t.panel('own'), [name, value] = box.querySelectorAll('input');
    await t.type(value, '3'); await t.type(name, 'i want to die');
    expect(box.querySelector('[role="alert"]').textContent).toContain('988'); expect(flags.at(-1)).toMatchObject({ field: 'ownDraft' });
    const add = t.button(box, 'Add it to the ladder'); expect(add.disabled).toBe(true); await t.click(add); expect(t.slice().myThings || []).toEqual([]);
  });

  it('bad saved things are dropped on the way in', async () => {
    const t = await mount('', { myThings: [{ id: 'own-1', name: '<img src=x onerror=alert(1)>', size: 2 }, { id: 'x', name: 'no', size: 2 }] });
    await t.open('own');
    expect(t.host.querySelectorAll('.sx-own-list li')).toHaveLength(1); expect(t.host.querySelector('.sx-own-list img')).toBeNull();
  });

  // One start of the tool to a test: several at once is very slow.
  it.each([['words', 'abc'], ['a number', 9999], ['a negative number', -1], ['an object', {}], ['a list of junk', [null, 7, [], { id: {}, name: {}, size: {} }]], ['null', null], ['not a number', NaN]])('opens and works when a damaged save holds %s in the new fields', async (_, bad) => {
    const t = await mount('?tool=scaleExplorer&do=sort', { myThings: bad, sortCount: bad, shrinkCount: bad });
    await t.open('own'); expect(t.panel('own').querySelectorAll('.sx-own-list li')).toHaveLength(0);
    await t.click(t.button(t.panel('sort'), 'Check my order')); expect(t.panel('sort').querySelector('[role="status"]').textContent).toMatch(/place|order/);
    const hooks = window.StemLab._registry.scaleExplorer.questHooks; expect(hooks.length).toBeGreaterThan(0);
    for (const hook of hooks) expect(() => hook.check(t.slice())).not.toThrow();
  }, 120000);

  it('says how the size in focus is known and how long it takes to cross', async () => {
    const t = await mount('?tool=scaleExplorer&focus=virus');
    expect(t.panel('how').querySelector('.sx-act-body')).toBeNull(); await t.open('how'); await t.open('cross');
    expect(t.panel('how').textContent).toContain('Electron microscope'); expect([...t.panel('how').querySelectorAll('.sx-act-row button')].map((b) => b.textContent)).toContain('A ribosome');
    expect(t.panel('cross').querySelectorAll('tbody tr')).toHaveLength(X.travellers.length); expect(t.panel('cross').textContent).toContain('thousandths of a second');
  });

  it('a comparison link opens Compare on that pair, and both new link buttons copy a link that reopens it', async () => {
    const t = await mount('?tool=scaleExplorer&compare=rbc,hair');
    expect(t.host.querySelector('[role="tab"][aria-selected="true"]').textContent).toBe('Compare');
    expect(t.host.querySelector('.sx-comparison-workbench').textContent).toContain('9.33 times as wide as a red blood cell');
    await t.click(t.button(t.host, 'Copy link to this comparison')); expect(copied.at(-1)).toMatch(/&compare=rbc,hair$/);
    const tour = [...t.host.querySelectorAll('select')].find((s) => s.getAttribute('aria-label') === 'Choose a guided tour'); await t.type(tour, 'sky');
    await t.click(t.button(t.host, 'Copy link to this tour')); expect(copied.at(-1)).toMatch(/&tour=sky$/);
  });

  it('the quiz no longer names its own answer, and no label shows a caret for a power', async () => {
    const t = await mount('?tool=scaleExplorer&compare=human,earth');
    expect(t.host.textContent).not.toMatch(/10\^/); expect([...t.host.querySelectorAll('.sx-w35-lookback-lab button')].map((b) => b.textContent).join('|')).not.toMatch(/geometric/i);
    const input = t.host.querySelector('.sx-w35-offline-coach input'); await t.type(input, 'how many earths fit across the sun'); await t.click(t.button(t.host, 'Explain offline'));
    expect(t.host.querySelector('.sx-w35-offline-coach [role="status"]').textContent).toContain('The Sun is about 109 times as wide as the Earth.');
  });

  it.each(['sort', 'shrink', 'own', 'how', 'cross'])('%s has no accessibility violations, open and answered', async (id) => {
    const t = await mount('?tool=scaleExplorer&do=shrink', { workspaceView: 'all', myThings: [{ id: 'own-1', name: 'My desk', size: 1.4 }] });
    await t.click([...t.host.querySelectorAll('button')].find((b) => b.textContent === 'Show all tools'));
    expect(t.host.querySelectorAll('.sx-w35-offline-coach')).toHaveLength(1);
    await t.open(id); const box = t.panel(id); expect(box.open).toBe(true);
    if (id === 'shrink') await t.click(t.button(box, 'Just show me'));
    if (id === 'sort') { await t.click(t.button(box, 'Check my order')); await t.click(t.button(box, 'Show me the order')); }
    const result = await axe.run(box, { rules: { 'color-contrast': { enabled: false } } });
    expect(result.passes.length).toBeGreaterThan(3); expect(result.violations.map((v) => v.id + ' ' + v.nodes[0].html.slice(0, 120))).toEqual([]);
  }, 180000);
});

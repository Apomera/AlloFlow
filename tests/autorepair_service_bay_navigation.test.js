import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
let host, root, latest, plugin;
const find = selector => host.querySelector(selector);
const all = selector => [...host.querySelectorAll(selector)];
const click = selector => act(async () => { find(selector).click(); });
const results = () => all('[data-ar-module-card]').map(button => button.dataset.arModuleCard);

async function choose(selector, value) {
  await act(async () => {
    const field = find(selector);
    field.value = value;
    field.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

async function mount(seed = {}) {
  function Shop() {
    const [toolData, set] = React.useState({ autoRepair: seed });
    latest = toolData.autoRepair;
    const patch = (id, values) => set(prev => ({ ...prev, [id]: { ...prev[id], ...values } }));
    return plugin.render(makeCtx({
      hostOwnsBack: true, toolData, updateMulti: patch,
      update: (id, key, value) => patch(id, { [key]: value })
    }));
  }
  await act(async () => root.render(React.createElement(Shop)));
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  resetStemLab();
  plugin = loadTool('stem_lab/stem_tool_autorepair.js', 'autoRepair');
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

describe('Auto Repair Shop navigation and resume', () => {
  it('gives each diagram station a single button, with the directory initially out of the tab order', async () => {
    await mount();
    expect(find('h1').textContent).toBe('Choose a station');
    expect(find('#ar-menu-categories').hidden).toBe(true);
    expect(find('[data-ar-primary-action]').dataset.arPrimaryAction).toBe('path');
    expect(find('[data-ar-secondary]').dataset.arSecondary).toBe('workshop');
    const stations = all('[data-ar-menu-bay-target]');
    expect(stations.map(node => node.dataset.arMenuBayTarget)).toEqual(['underhood', 'tyre', 'repairbay']);
    stations.forEach((node, index) => {
      expect(node.tagName).toBe('BUTTON');
      expect(node.getAttribute('aria-label')).toContain((index + 1) + ' ' + node.querySelector('strong').textContent);
      expect(node.querySelector('.ar-menu-bay-hotspot-marker').textContent).toBe(String(index + 1));
    });
    await click('[data-ar-find-activity]');
    expect(document.activeElement).toBe(find('#ar-activity-search'));
  });

  it('opens a compact category list, links each panel and restores focus after a round trip', async () => {
    await mount();
    await click('[data-ar-directory-toggle]');
    expect(find('#ar-menu-categories').hidden).toBe(false);
    const toggles = all('[data-ar-category-toggle]');
    expect(toggles).toHaveLength(6);
    for (const toggle of toggles) {
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      expect(document.getElementById(toggle.getAttribute('aria-controls')).hidden).toBe(true);
    }
    await click('[data-ar-category-toggle="owning"]');
    const launcher = '[data-ar-module-card="firstcar"]';
    await click(launcher);
    expect(find('[data-ar-firstcar-shell]')).toBeTruthy();
    expect(document.activeElement).toBe(find('[data-ar-back]'));
    await click('[data-ar-back]');
    expect(document.activeElement).toBe(find(launcher));
    expect(find('[data-ar-category-toggle="owning"]').getAttribute('aria-expanded')).toBe('true');
    expect(find('[data-ar-category-toggle="fix-cat"]').getAttribute('aria-expanded')).toBe('false');
  });

  it('follows the skip link, expands matching results on Enter and keeps each jump inside this shop', async () => {
    const frames = [];
    vi.stubGlobal('requestAnimationFrame', callback => frames.push(callback));
    const flush = () => act(async () => { frames.splice(0).forEach(callback => callback(0)); });
    await mount();
    await click('a[href="#ar-menu-categories"]');
    await flush();
    expect(document.activeElement).toBe(find('#ar-menu-categories'));
    await choose('#ar-activity-scope', 'fix-cat');
    await click('[data-ar-category-toggle="fix-cat"]');
    expect(results()).toEqual([]);
    await act(async () => {
      find('[data-ar-activity-finder]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await flush();
    expect(results()).toEqual(['repair', 'tools', 'safety']);
    expect(document.activeElement).toBe(find('[data-ar-module-card="repair"]'));
    await click('[data-ar-search-clear]');
    expect(document.activeElement).toBe(find('#ar-activity-search'));
    expect(find('#ar-activity-scope').value).toBe('');
  });

  it('intersects a topic with a category and clears both with Escape without closing the lab', async () => {
    await mount({ menuSearch: 'oil change', menuDirectoryOpen: true, collapsedCats: { owning: true } });
    expect(results()).toEqual(['workshop', 'maint', 'log', 'repair']);
    await choose('#ar-activity-scope', 'fix-cat');
    expect(results()).toEqual(['repair']);
    expect(find('[data-ar-search-count]').textContent).toBe('1 matching activity');
    await choose('#ar-activity-scope', 'career-cat');
    expect(results()).toEqual([]);
    expect(find('[data-ar-search-empty]')).toBeTruthy();
    const search = find('#ar-activity-search');
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    await act(async () => { search.dispatchEvent(escape); });
    expect(escape.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(search);
    expect(search.value).toBe('');
    expect(find('#ar-activity-scope').value).toBe('');
    expect(find('[data-ar-category-toggle="owning"]').getAttribute('aria-expanded')).toBe('false');
  });

  it('continues the chosen active work without duplicating old first-car checklist entries', async () => {
    await mount({
      shop: { job: 'electrical', step: 2 },
      menuLastActivity: 'path',
      pathDone: { 'w1-firstcar': true, unknown: true },
      firstCarDone: { 'w1-0': true, 'firstcar-title-transfer': false, 'w1-1': true },
      roiLooming: '200'
    });
    expect(find('[data-ar-primary-action]').dataset.arPrimaryAction).toBe('path');
    expect(find('[data-ar-progress="path"]').getAttribute('aria-valuenow')).toBe('1');
    expect(find('[data-ar-progress="firstcar"]').getAttribute('aria-valuenow')).toBe('1');
    await choose('[data-ar-resume-picker]', 'roi');
    expect(find('[data-ar-resume]').textContent).toContain('0 of 3 preparation stages');
    await click('[data-ar-primary-action]');
    expect(latest.view).toBe('roi');
    expect(latest.shop).toEqual({ job: 'electrical', step: 2 });
    await click('[data-ar-back]');
    expect(find('[data-ar-resume-picker]').value).toBe('roi');
    expect(document.activeElement).toBe(find('[data-ar-primary-action]'));
  });

  it('keeps each engine map pin on a single keyboard path if the 3D viewer fails', async () => {
    const frames = [];
    vi.stubGlobal('requestAnimationFrame', callback => frames.push(callback));
    await mount({ view: 'underhood', uh3dStatus: 'failed' });
    expect(find('[data-ar-engine-map] svg').getAttribute('aria-hidden')).toBe('true');
    expect(find('[data-ar-bay-frame="underhood"]').hidden).toBe(true);
    const parts = all('button[data-ar-part]');
    expect(parts).toHaveLength(12);
    parts.forEach((part, index) => {
      expect(part.querySelector('.ar-uh-pin').textContent).toBe(String(index + 1));
      expect(part.querySelector('.ar-uh-tag').textContent).toBe(String(index + 1));
    });
    const battery = '[data-ar-part="battery"]';
    await click(battery + ' .ar-uh-pin');
    await act(async () => { frames.splice(0).forEach(callback => callback(0)); });
    expect(latest.uhSeen).toEqual({ battery: true });
    expect(find(battery).getAttribute('aria-pressed')).toBe('true');
    expect(document.activeElement).toBe(find('[data-ar-part-details="battery"]'));
    await click('[data-ar-part-return]');
    expect(document.activeElement).toBe(find(battery));
    await click('[data-ar-part="fusebox"]');
    await click('[data-ar-inspection-action="fusebox"]');
    expect(latest.uhOpenPart).toBe('fusebox');
    expect(latest.uhSeen).toEqual({ battery: true, fusebox: true });
  });

  it('keeps the live viewer available when 3D works', async () => {
    await mount({ view: 'underhood', uh3dStatus: 'ready' });
    expect(find('[data-ar-engine-map]')).toBeNull();
    expect(find('[data-ar-bay-frame="underhood"]').hidden).toBe(false);
    expect(find('.ar-bay-viewport').tabIndex).toBe(0);
    expect(all('button[data-ar-part]')).toHaveLength(12);
  });

  it('keeps a failed workshop in the accessible panels until a learner explicitly retries', async () => {
    resetStemLab();
    const viewers = [];
    window.StemLab.makeBayViewer = () => {
      let props, status = 'idle';
      const viewer = {
        sync(next) { props = next; },
        status() { return status; },
        attach: vi.fn(node => {
          if (!node) return;
          status = 'loading';
          props.onStatus(status);
        }),
        fail() { status = 'failed'; props.onStatus(status); }
      };
      viewers.push(viewer);
      return viewer;
    };
    plugin = loadTool('stem_lab/stem_tool_autorepair.js', 'autoRepair');
    await mount({ view: 'workshop', shop: { job: 'electrical', step: 2 } });
    const shop = viewers.find(viewer => viewer.status() === 'loading');
    const attempts = () => shop.attach.mock.calls.filter(([node]) => node).length;
    expect(attempts()).toBe(1);
    await act(async () => shop.fail());
    expect(attempts()).toBe(1);
    expect(find('[data-ar-shop-fallback]')).toBeTruthy();
    expect(all('[data-ar-shop-station]')).toHaveLength(7);
    await click('[data-ar-retry-shop]');
    expect(attempts()).toBe(2);
    await act(async () => shop.fail());
    expect(attempts()).toBe(2);
    expect(latest.shop).toMatchObject({ job: 'electrical', step: 2 });
    expect(find('[data-ar-shop-fallback]')).toBeTruthy();
  });

  it('opens the promised scanner and EV safety tabs, then restores the expanded shortcuts', async () => {
    await mount({ dxView: 'listen', evView: 'diffs' });
    const scanner = '[data-ar-launch="preset-diagnose"]';
    const safety = '[data-ar-launch="preset-ev"]';
    find(scanner).closest('details').open = true;
    await click(scanner);
    expect(latest.view).toBe('diagnose');
    expect(latest.dxView).toBe('obd');
    await click('[data-ar-back]');
    expect(find(scanner).closest('details').open).toBe(true);
    expect(document.activeElement).toBe(find(scanner));
    await click(safety);
    expect(find('[data-ar-ev-view="safety"]')).toBeTruthy();
    await click('[data-ar-back]');
    expect(document.activeElement).toBe(find(safety));
  });
});

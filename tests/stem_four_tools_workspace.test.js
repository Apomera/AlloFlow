import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('STEAM workspaces inside the lab shell', () => {
  let host, root, data;
  const find = selector => host.querySelector(selector);
  const click = selector => act(async () => find(selector).click());
  const key = (element, value) => act(async () => {
    element.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true }));
  });

  beforeEach(() => {
    resetStemLab();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  async function mount(id, initial = {}) {
    const tool = loadTool('stem_lab/stem_tool_' + id.toLowerCase() + '.js', id);
    function Plugin({ toolData, setToolData }) {
      return tool.render(makeCtx({ toolData, setToolData, hostOwnsBack: true, gradeLevel: '7th Grade' }));
    }
    function Lab() {
      const [toolData, setToolData] = React.useState(initial);
      data = toolData;
      // The real host keys the plugin by its active tab, remounting the
      // controls on a section switch in Bridge Lab and Art Studio.
      return React.createElement(Plugin, { key: toolData[id]?.tab || '', toolData, setToolData });
    }
    await act(async () => root.render(React.createElement(Lab)));
  }

  function checkTabTargets(selector) {
    const tabs = Array.from(host.querySelectorAll(selector));
    expect(tabs.length).toBeGreaterThan(1);
    for (const tab of tabs) {
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      expect(panel.getAttribute('aria-labelledby')).toBe(tab.id);
      expect(panel.hidden).toBe(tab.getAttribute('aria-selected') !== 'true');
    }
  }

  it('keeps the activity and keyboard focus in sync across Number Line groups', async () => {
    await mount('numberline', { _numberline: { tab: 'explore', muted: true } });
    checkTabTargets('.nl-navigation [role=tab]');
    const selected = () => find('.nl-navigation [aria-selected=true]');
    await key(selected(), 'ArrowDown');
    expect(document.activeElement).toBe(selected());
    expect(selected().id).toBe('numberline-tab-' + data._numberline.tab);
    checkTabTargets('.nl-navigation [role=tab]');
    await click('.nl-toggle-steps');
    expect(find('#nl-path-list').hidden).toBe(false);
    expect(find('#nl-path-list').children.length).toBeGreaterThan(1);
  });

  it('follows the available space while keeping keyboard focus on the chosen activity', async () => {
    let resize;
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback) { this.callback = callback; }
      observe(node) {
        if (node.matches('.nl-workspace')) resize = this.callback;
      }
      disconnect() {}
    });
    await mount('numberline', { _numberline: { tab: 'explore', muted: true } });
    const usePicker = on => act(async () => {
      find('.nl-workspace').style.setProperty('--nl-picker', on ? '1' : '0');
      resize();
    });
    find('#numberline-tab-explore').focus();
    await usePicker(true);
    expect(document.activeElement).toBe(find('.nl-activity-picker'));
    expect(document.activeElement.value).toBe('explore');
    await usePicker(false);
    expect(document.activeElement).toBe(find('#numberline-tab-explore'));
    await key(find('#numberline-panel-explore [role=slider]'), 'ArrowRight');
    find('[data-nl-probe-add]').focus();
    expect(document.activeElement).toBe(find('[data-nl-probe-add]'));
    await usePicker(true);
    expect(document.activeElement).toBe(find('[data-nl-probe-add]'));
  });

  it('keeps the phone activity picker and saved markers when following the learning path', async () => {
    vi.stubGlobal('matchMedia', query => ({ matches: query.includes('max-width'), addEventListener() {}, removeEventListener() {} }));
    const markers = [{ value: 4, label: 'A', color: '#2563eb' }];
    await mount('numberline', { _numberline: { tab: 'explore', muted: true, markers } });
    const picker = find('.nl-activity-picker');
    expect(picker.querySelectorAll('optgroup')).toHaveLength(2);
    expect(find('#nl-path-list').hidden).toBe(true);
    await click('.nl-toggle-steps');
    await click('#nl-path-list button');
    expect(picker.value).toBe(data._numberline.tab);
    expect(find('#' + picker.getAttribute('aria-controls')).getAttribute('role')).toBe('group');
    expect(data._numberline.markers).toEqual(markers);
  });

  it('gives the same relative position on the line and in its text equivalent', async () => {
    const line = { min: -50, max: 50, step: 5, labels: [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50], snap: 5, vertical: false };
    const item = { id: 'balance', kind: 'icPlace', band: 'b6', ctx: 'money', line, target: -25,
      answer: 'position', names: ['Ana', 'Ben'], tries: 0 };
    await mount('numberline', { _numberline: { tab: 'intctx', muted: true, ic: { item, pos: 0, status: 'open' } } });
    const slider = find('.nl-ic-practice [role=slider]');
    await key(slider, 'ArrowLeft');
    expect(slider.getAttribute('aria-valuenow')).toBe('-5');
    expect(find('.nl-ic-reading p[aria-hidden]').textContent).toContain(slider.getAttribute('aria-valuetext'));
    const ids = Array.from(host.querySelectorAll('svg defs [id]'), el => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('offers a cancellable bulb preview and leaves the circuit unwired after keyboard placement', async () => {
    await mount('circuit');
    await click('.cf-view-toggle');
    expect(find('.cf-view-toggle').getAttribute('aria-expanded')).toBe('true');
    await click('.cf-view-toggle');
    await click('.cf-start button');
    expect(find('[aria-label="Place Bulb"]').getAttribute('aria-pressed')).toBe('true');
    await key(find('.cf-board'), 'Escape');
    expect(data._circuitFree?.board?.parts || []).toHaveLength(0);
    await click('.cf-start button');
    await key(find('.cf-board'), 'ArrowUp');
    await key(find('.cf-board'), 'Enter');
    expect(data._circuitFree.board.parts.map(part => part.type)).toEqual(['bulb']);
    expect(data._circuitFree.board.wires).toHaveLength(0);
    expect(find('.cf-start')).toBeNull();
  });

  it('opens Pixel Art from a named preview and changes only its brush color', async () => {
    const paint = new Proxy({}, { get: () => () => paint });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(paint);
    await mount('artStudio');
    expect(host.querySelectorAll('.art-path-card svg[data-art-sample][aria-hidden=true]')).toHaveLength(6);
    expect(find('canvas')).toBeNull();
    await click('button[aria-label^="Make pixel art"]');
    expect(data.artStudio.tab).toBe('pixel');
    const brush = find('#artstudio-pixel-brush');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(brush, '#0000ff');
      brush.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(data.artStudio.pixelHue).toBe(240);
    expect(find('.art-pixel-brush output').textContent).toBe('#0000FF');
    expect(find('#pixelCanvas')).toBeTruthy();
  });

  it('keeps Focus view during a studio tool switch and exits on Escape', async () => {
    const paint = new Proxy({}, { get: () => () => paint });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(paint);
    await mount('artStudio', { artStudio: { tab: 'pixel', studioStarted: true, studioHome: false } });
    await click('#artstudio-focus-toggle');
    const picker = find('select[aria-label="Studio tool"]');
    await act(async () => {
      picker.value = 'gradient';
      picker.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(find('#artstudio-focus-toggle').getAttribute('aria-pressed')).toBe('true');
    await key(find('#artstudio-panel-gradient'), 'Escape');
    expect(find('[data-artstudio-grouped-nav]').hidden).toBe(false);
  });

  it('keeps Bridge Lab tab navigation working after the host remounts', async () => {
    await mount('bridgeLab', { bridgeLab: { tab: 'build', bridgeView: '2d' } });
    const tab = find('#stem-bridgelab-tab-build');
    tab.focus();
    await key(tab, 'ArrowRight');
    await act(async () => new Promise(resolve => requestAnimationFrame(resolve)));
    expect(document.activeElement).toBe(find('#stem-bridgelab-tab-types'));
    await key(document.activeElement, 'Home');
    await act(async () => new Promise(resolve => requestAnimationFrame(resolve)));
    expect(document.activeElement).toBe(find('#stem-bridgelab-tab-build'));
  });

  it('pairs the bridge result with the two force directions and keeps references reachable', async () => {
    await mount('bridgeLab', { bridgeLab: { tab: 'build', bridgeView: '2d' } });
    expect(find('.bl-reading').textContent).toContain('Safety factor');
    expect(find('.bl-reading').textContent).toContain('Buckling');
    expect(find('[data-bridge-member="TC1"] [data-bridge-force]').dataset.bridgeForce).toBe('compression');
    expect(find('[data-bridge-member="BC0"] [data-bridge-force]').dataset.bridgeForce).toBe('tension');
    await click('.bl-references');
    checkTabTargets('#bl-sections [role=tab]');
    await click('#stem-bridgelab-tab-cases');
    await click('.bl-references');
    expect(find('#bl-sections [aria-selected=true]').id).toBe('stem-bridgelab-tab-cases');
    checkTabTargets('#bl-sections [role=tab]');
  });
});

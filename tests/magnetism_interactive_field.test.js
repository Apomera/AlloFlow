import { afterEach, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('Magnetism Lab field controls and evidence', () => {
  let host, root, current;
  const find = selector => host.querySelector(selector);
  const click = selector => act(() => { find(selector).click(); });
  const key = (selector, value, options) => act(() => {
    find(selector).dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: value, ...options }));
  });
  const settle = () => act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });

  function mount(seed = {}) {
    resetStemLab();
    const tool = loadTool('stem_lab/stem_tool_magnetism.js', 'magnetism');
    host = document.createElement('main');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    function Lab() {
      const [toolData, setToolData] = React.useState({ magnetism: seed });
      current = toolData.magnetism;
      return tool.render({ React, toolData, setToolData, gradeLevel: '7th Grade', t: (key, fallback) => fallback || key });
    }
    act(() => root.render(React.createElement(Lab)));
  }
  afterEach(() => {
    if (root) act(() => root.unmount());
    if (host) host.remove();
  });

  it('links every station tab to a panel and keeps the compact picker synchronized without losing a pin', () => {
    mount();
    const tabs = Array.from(host.querySelectorAll('[role=tab]'));
    expect(tabs).toHaveLength(10);
    for (const tab of tabs) {
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      expect(panel.getAttribute('aria-labelledby')).toBe(tab.id);
      expect(panel.hidden).toBe(tab.getAttribute('aria-selected') === 'false');
    }
    click('.mag-pin-button');
    const snapshot = current.fieldPin;
    const picker = find('.mag-station-picker select');
    expect(picker.getAttribute('aria-label')).toBe('Station');
    expect(picker.options).toHaveLength(tabs.length);
    act(() => {
      picker.value = 'electro';
      picker.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(find('#mag-tab-electro').getAttribute('aria-selected')).toBe('true');
    expect(picker.getAttribute('aria-controls')).toBe('mag-panel-electro');
    key('#mag-tab-electro', 'Home');
    expect(picker.value).toBe('field');
    expect(find('[data-mag-pin]')).toBeTruthy();
    expect(current.fieldPin).toEqual(snapshot);
  });

  it('moves to the next task and returns focus to the correct opener when Escape closes support', async () => {
    mount();
    click('.mag-shell-next');
    await settle();
    expect(document.activeElement).toBe(find('.mag-compass-pad button'));
    key('.mag-compass-pad button', 'ArrowLeft');
    click('.mag-shell-next');
    await settle();
    expect(document.activeElement).toBe(find('#mag-add-source'));
    click('#mag-shell-menu-button');
    await settle();
    expect(document.activeElement).toBe(find('.mag-shell-menu-item'));
    key('.mag-shell-menu-item', 'Escape');
    await settle();
    expect(find('#mag-shell-menu')).toBeNull();
    expect(document.activeElement).toBe(find('#mag-shell-menu-button'));
    click('#mag-evidence-button');
    await settle();
    key('#mag-shell-panel-evidence button', 'Escape');
    await settle();
    expect(find('#mag-shell-panel-evidence').hidden).toBe(true);
    expect(document.activeElement).toBe(find('#mag-evidence-button'));
  });

  it('starts with the visible instrument and keeps a pinned magnet configuration when the poles change', () => {
    mount();
    const record = () => {
      click('#mag-evidence-button');
      const save = Array.from(host.querySelectorAll('#mag-shell-panel-evidence button'))
        .find(item => item.textContent.includes('Record current trial'));
      act(() => { save.click(); });
      click('#mag-evidence-button');
      return current.notebookTrials.at(-1);
    };
    const first = record();
    expect(first.metrics[0].model).toBe('field:compass');
    expect(first.setup).toContain('Compass at (90, 90)');
    expect(first.setup).toContain('Magnet 1 at (0, 0) · North pole Right · Strength 1');
    click('.mag-pin-button');
    click('.mag-field-group .mag-field-pair button:first-child');
    const flipped = record();
    expect(flipped.setup).toContain('North pole Left');
    expect(flipped.result).toContain('North pole Right');
    expect(flipped.metrics[0].value).toBeCloseTo(flipped.metrics[1].value);
  });

  it('compares actual readings, records the compass and switches evidence back to the force bench', () => {
    mount({ compass: { x: 100, y: 0 }, magnets: [{ x: 0, y: 0, polarity: 1, angle: 0 }] });
    click('.mag-pin-button');
    const pin = current.fieldPin;
    expect(pin.magnitude).toBeCloseTo(2);
    const pad = '.mag-compass-pad button';
    key(pad, 'ArrowLeft', { altKey: true });
    key(pad, 'ArrowLeft', { isComposing: true });
    expect(current.compass.x).toBe(100);
    key(pad, 'ArrowLeft');
    expect(current.compass.x).toBe(82);
    expect(find('#mag-field-reading').textContent).toContain('Stronger here');
    expect(current.fieldPin).toEqual(pin);
    click('#mag-evidence-button');
    const save = Array.from(host.querySelectorAll('#mag-shell-panel-evidence button'))
      .find(item => item.textContent.includes('Record current trial'));
    act(() => { save.click(); });
    const trial = current.notebookTrials[0];
    expect(trial.setup).toContain('82, 0');
    expect(trial.result).toContain('Pinned at (100, 0)');
    expect(trial.metrics[0].key).toBe('compass_rel');
    expect(trial.metrics[0].value).toBeCloseTo(2e6 / (82 ** 3), 6);
    expect(trial.metrics[1].value).toBeCloseTo(2);
    click('#mag-evidence-button');
    click('.mag-pin-button');
    expect(find('[data-mag-pin]')).toBeNull();
    const force = Array.from(host.querySelectorAll('.mag-force-shell button')).find(item => item.textContent.includes('Repel'));
    act(() => { force.click(); });
    expect(current.fieldCapture).toBe('force');
    expect(find('[data-magnetism-signal-story]')).toBeNull();
  });

  it('supports cancellation, a selected second source, and a visible zero on opposing equal fields', () => {
    mount({ compass: { x: 0, y: 0 } });
    click('#mag-add-source');
    click('.mag-pair-setups .mag-field-pair button:last-child');
    expect(find('#mag-field-reading').textContent).toContain('No direction');
    expect(find('#mag-field-reading .mag-strength-meter .is-on')).toBeNull();
    expect(find('[data-mag-vector="sum"]')).toBeNull();
    expect(host.querySelectorAll('[data-mag-vector]')).toHaveLength(2);
    expect(find('.mag-field-components').textContent).toContain('Magnet 1');
    expect(find('.mag-field-components').textContent).toContain('Magnet 2');
    click('.mag-pair-setups > button');
    expect(find('.mag-field-components')).toBeNull();
    expect(find('[data-mag-vector]')).toBeNull();
    click('.mag-pair-setups > button');
    const first = current.magnets[0];
    click('.mag-source-choice button:last-child');
    click('.mag-field-group .mag-field-pair button:first-child');
    expect(current.magnets[0]).toEqual(first);
    expect(current.magnets[1].polarity).toBe(-1);
    expect(find('[data-mag-vector="sum"]')).toBeTruthy();
    expect(find('#mag-field-reading').textContent).toContain('Right');
    key('[aria-label="Move selected magnet up"]', 'ArrowUp');
    expect(current.magnets[1].y).toBe(-18);
    expect(current.magnets[0]).toEqual(first);
  });

  it('separates a magnet drag and its synthesized click from a new click in open space', () => {
    mount({ compass: { x: 100, y: 0 }, magnets: [{ x: 0, y: 0, polarity: 1, angle: 0 }] });
    const svg = find('.mag-field-view');
    svg.getBoundingClientRect = () => ({ top: 10, left: 10, width: 380, height: 300 });
    const send = (node, type, x) => act(() => {
      node.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 160 }));
    });
    send(find('[data-mag-source]'), 'pointerdown', 209);
    send(svg, 'pointermove', 239);
    send(svg, 'pointerup', 239);
    send(svg, 'click', 239);
    expect(current.magnets[0].x).toBeCloseTo(30);
    expect(current.compass.x).toBe(100);
    send(svg, 'pointerdown', 320);
    send(svg, 'pointerup', 320);
    send(svg, 'click', 320);
    expect(current.compass.x).toBeCloseTo(120);
    expect(current.magnets[0].x).toBeCloseTo(30);
  });

  it('recovers a usable field after a malformed saved setup', () => {
    mount({ compass: { x: Infinity, y: 0 }, magnets: [null], fieldSelected: 99, fieldPin: { magnitude: 'bad' } });
    expect(find('[data-mag-source]')).toBeTruthy();
    expect(find('[data-mag-pin]')).toBeNull();
    expect(find('.mag-field-instrument').outerHTML).not.toMatch(/Infinity|NaN/);
    click('.mag-compass-pad button');
    expect(Number.isFinite(current.compass.x)).toBe(true);
  });
});

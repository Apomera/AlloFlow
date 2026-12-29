import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// The workbench: the task beside the specimen, pictures in the chooser, and the view choice always in sight.
const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const source = readFileSync('stem_lab/stem_tool_dissection.js', 'utf8');
const SPECIMENS = ['frog', 'earthworm', 'pig', 'perch', 'crayfish', 'sheepEye', 'sheepHeart'];

let root, host, current;
const settle = () => new Promise(resolve => setTimeout(resolve, 20));
const flush = async run => { await act(async () => run()); await act(async () => { await settle(); }); };
const $ = selector => host.querySelector(selector);
const click = selector => flush(() => $(selector).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })));
const before = (a, b) => !!($(a).compareDocumentPosition($(b)) & Node.DOCUMENT_POSITION_FOLLOWING);
async function mount(patch = {}) {
  const config = loadTool('stem_lab/stem_tool_dissection.js', 'dissection'), token = {};
  const initial = { specimen: 'frog', _dissLoadedSpec: 'frog', activeLayer: 'organs', anatomicalView: 'ventral', reducedMotion: true, revealedLayers: { skin: true, muscle: true } };
  function Lab() {
    const [data, setter] = React.useState({ dissection: { ...initial, ...patch } });
    current = data.dissection;
    return config.render(makeCtx({ toolData: data, setToolData: setter, pluginInstanceToken: token }));
  }
  host = document.createElement('div'); document.body.append(host); root = ReactDOMClient.createRoot(host);
  await flush(() => root.render(React.createElement(Lab)));
}
beforeEach(() => { resetStemLab(); vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(async () => { if (root) await flush(() => root.unmount()); root = null; host?.remove(); vi.restoreAllMocks(); });

describe('specimen chooser', () => {
  it('shows a small picture and both names for every specimen, and keeps the spoken name', async () => {
    await mount();
    for (const id of SPECIMENS) {
      const tab = $('#diss-specimen-tab-' + id), picture = tab.querySelector('img');
      expect(picture.getAttribute('src'), id).toMatch(/^data:image\/webp;base64,[A-Za-z0-9+/]{2000,}=*$/);
      expect(picture.getAttribute('alt'), id).toBe(''); expect(picture.closest('[aria-hidden="true"]'), id).not.toBeNull();
      expect(Number(picture.getAttribute('width')) * Number(picture.getAttribute('height')), id).toBeGreaterThan(5000);
      expect(tab.getAttribute('aria-label'), id).toContain(tab.querySelector('.diss-specimen-tab__name').textContent);
    }
    expect($('#diss-specimen-tab-frog b').textContent).toBe('Frog'); expect($('#diss-specimen-tab-frog i').textContent).toBe('(Rana)');
    expect($('#diss-specimen-tab-sheepEye i')).toBeNull();
    expect(new Set(SPECIMENS.map(id => $('#diss-specimen-tab-' + id + ' img').getAttribute('src'))).size).toBe(SPECIMENS.length);
  });

  it('lets the keyboard scroll the strip only while every specimen is locked', async () => {
    await mount(); expect($('.diss-specimen-rail').hasAttribute('tabindex')).toBe(false);
    await flush(() => root.unmount()); host.remove();
    await mount({ quizMode: true }); expect($('#diss-specimen-tab-frog').disabled).toBe(true); expect($('.diss-specimen-rail').getAttribute('tabindex')).toBe('0');
  });
});

describe('view switch', () => {
  it('turns the specimen with one press and marks the view in use', async () => {
    await mount(); const pressed = () => [...host.querySelectorAll('[data-view-switch][aria-pressed="true"]')].map(button => button.dataset.viewSwitch);
    expect([...host.querySelectorAll('[data-view-switch]')].map(button => button.textContent)).toEqual(['Back Dorsal', 'Belly Ventral', 'Side Lateral', 'Inside Internal']);
    expect(pressed()).toEqual(['ventral']);
    await click('[data-view-switch="lateral"]'); expect(current.anatomicalView).toBe('lateral'); expect(pressed()).toEqual(['lateral']);
    expect(before('.diss-view-switch', '#diss-canvas')).toBe(true);
  });

  it('uses only the study names for a single organ, which has no back or belly', async () => {
    await mount({ specimen: 'sheepHeart', _dissLoadedSpec: 'sheepHeart' });
    expect([...host.querySelectorAll('[data-view-switch]')].map(button => button.textContent)).toEqual(['Dorsal', 'Ventral', 'Lateral', 'Internal']);
  });

  it('is not offered during an assessment', async () => {
    await mount({ quizMode: true }); expect($('.diss-view-switch')).toBeNull();
  });
});

describe('order of the task and the specimen', () => {
  it('puts the technique checkpoint before the specimen when nothing else is open', async () => {
    await mount(); expect(host.querySelectorAll('#diss-learning-checkpoint')).toHaveLength(1);
    expect(before('#diss-learning-checkpoint', '.diss-stage')).toBe(true); expect($('#diss-workspace').hasAttribute('data-flow-wide')).toBe(false);
  });

  it('puts a path first, the specimen next, and the checkpoint after both', async () => {
    await mount(); await click('[data-flow-system="blood"]');
    expect(before('#diss-flow-card', '.diss-stage')).toBe(true); expect(before('.diss-stage', '#diss-learning-checkpoint')).toBe(true);
    expect(host.querySelectorAll('#diss-learning-checkpoint')).toHaveLength(1); expect($('#diss-workspace').hasAttribute('data-flow-wide')).toBe(false);
    await click('[data-flow-close]'); expect(before('#diss-learning-checkpoint', '.diss-stage')).toBe(true);
  });

  it.each([['[data-flow-work]', 'the working model'], ['[data-flow-micro]', 'the tissue drawings'], ['[data-flow-compare]', 'the comparison']])('gives %s the full width', async selector => {
    await mount(); await click(selector);
    expect($('#diss-workspace').getAttribute('data-flow-wide')).toBe('true'); expect($('#diss-flow-card').parentElement).toBe($('#diss-workspace'));
    expect(before('#diss-flow-card', '#diss-learning-checkpoint')).toBe(true); expect(before('#diss-learning-checkpoint', '.diss-stage')).toBe(true);
    expect(host.querySelectorAll('#diss-learning-checkpoint')).toHaveLength(1);
  });

  it('keeps the reference panels after the specimen', async () => {
    await mount(); for (const panel of ['.diss-spatial-guide', '.diss-field-monitor']) expect(before('#diss-canvas', panel), panel).toBe(true);
  });
});

describe('layout rules', () => {
  const css = source.slice(source.indexOf('/* ── Workbench ──'), source.indexOf('@media print {\n  [data-dissection-root] { color: #000 !important;'));
  it('follows the text size, so very large text gets one column', () => {
    expect(css).toContain('.diss-workspace { grid-template-columns: minmax(20rem, 24rem) minmax(0, 1fr);');
    expect([...css.matchAll(/@container dissection ([^{]+)\{/g)].map(match => match[1]).filter(rule => /\dpx/.test(rule))).toEqual([]);
  });
  it('keeps the lab standard: text of 14 px or more, controls of 48 px or more', () => {
    const sizes = [...css.matchAll(/([^{}]+)\{([^}]*font-size: (\.\d+)rem[^}]*)\}/g)].filter(match => !match[1].includes('glyph')).map(match => Number(match[3]));
    expect(sizes.length).toBeGreaterThan(10); expect(Math.min(...sizes)).toBeGreaterThanOrEqual(0.875);
    const heights = [...css.matchAll(/min-height: ([\d.]+)rem/g)].map(match => Number(match[1]));
    // The header sizes belong at the top level: inside the narrow-width block they would only reach phones.
    const header = css.indexOf('[data-dissection-root] :is(.diss-mission__copy, .diss-mission__context');
    expect(header).toBeGreaterThan(0); expect(header).toBeLessThan(css.indexOf('@container'));
    expect(heights.length).toBeGreaterThan(5); expect(Math.min(...heights)).toBeGreaterThanOrEqual(3);
  });
});

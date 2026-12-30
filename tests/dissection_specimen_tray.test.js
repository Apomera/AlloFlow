import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// The instrument tray at the specimen, the phone order of the page, and number badges that stay beside their structures.
// The first page of a run compiles the whole lab, which took three minutes on a very busy computer.
vi.setConfig({ testTimeout: 300000, hookTimeout: 300000 });
const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const source = readFileSync('stem_lab/stem_tool_dissection.js', 'utf8').replace(/\r\n/g, '\n');
const TOOLS = ['probe', 'forceps', 'scalpel', 'scissors', 'pin', 'dropper', 'wick'];
const wide = window.innerWidth;

let root, host, current;
const settle = () => new Promise(resolve => setTimeout(resolve, 20));
const flush = async run => { await act(async () => run()); await act(async () => { await settle(); }); };
const $ = selector => host.querySelector(selector);
const click = selector => flush(() => $(selector).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })));
const before = (a, b) => !!($(a).compareDocumentPosition($(b)) & Node.DOCUMENT_POSITION_FOLLOWING);
async function mount(patch = {}) {
  const config = loadTool('stem_lab/stem_tool_dissection.js', 'dissection'), token = {};
  const initial = { specimen: 'frog', _dissLoadedSpec: 'frog', activeLayer: 'skin', anatomicalView: 'ventral', reducedMotion: true };
  function Lab() {
    const [data, setter] = React.useState({ dissection: { ...initial, ...patch } });
    current = data.dissection;
    return config.render(makeCtx({ toolData: data, setToolData: setter, pluginInstanceToken: token }));
  }
  host = document.createElement('div'); document.body.append(host); root = ReactDOMClient.createRoot(host);
  await flush(() => root.render(React.createElement(Lab)));
}
beforeEach(() => { resetStemLab(); vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(async () => { if (root) await flush(() => root.unmount()); root = null; host?.remove(); window.innerWidth = wide; vi.restoreAllMocks(); });

describe('instrument tray at the specimen', () => {
  it('offers every instrument above the specimen and marks the one in hand', async () => {
    await mount(); expect([...host.querySelectorAll('.diss-tray [role="radio"]')].map(button => button.id)).toEqual(TOOLS.map(id => 'diss-tray-' + id));
    expect($('.diss-tray').getAttribute('role')).toBe('radiogroup'); expect($('.diss-tray').getAttribute('aria-label')).toBe('Pick up an instrument');
    expect([...host.querySelectorAll('.diss-tray [aria-checked="true"]')].map(button => button.id)).toEqual(['diss-tray-probe']); expect($('#diss-tray-probe').textContent).toContain('In hand');
    expect(host.querySelectorAll('.diss-tray [tabindex="0"]')).toHaveLength(1); expect(before('.diss-tray', '#diss-canvas')).toBe(true);
  });

  it('picks up a tool with one press and records nothing else', async () => {
    await mount(); const evidence = JSON.stringify([current.procedureByLayer, current.revealedLayers, current.anatomicalView]);
    await click('#diss-tray-scalpel'); expect(current.activeInstrument).toBe('scalpel');
    expect($('#diss-tray-scalpel').getAttribute('aria-checked')).toBe('true'); expect($('#diss-instrument-scalpel').getAttribute('aria-checked')).toBe('true');
    expect(JSON.stringify([current.procedureByLayer, current.revealedLayers, current.anatomicalView])).toBe(evidence);
  });

  it('keeps the arrow keys in the tray they were pressed in', async () => {
    await mount(); const press = (selector, key) => flush(() => $(selector).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })));
    $('#diss-tray-probe').focus(); await press('#diss-tray-probe', 'ArrowRight');
    expect(current.activeInstrument).toBe('forceps'); expect(document.activeElement.id).toBe('diss-tray-forceps');
    $('#diss-instrument-forceps').focus(); await press('#diss-instrument-forceps', 'ArrowRight');
    expect(current.activeInstrument).toBe('scalpel'); expect(document.activeElement.id).toBe('diss-instrument-scalpel');
  });

  it('locks the tools a restricted tray leaves out', async () => {
    await mount({ workspaceMode: 'advanced', procedureScenario: 'restricted-tray' });
    expect(TOOLS.filter(id => $('#diss-tray-' + id).disabled)).toEqual(['dropper', 'wick']);
  });

  it('stays away during an assessment and while a path is open', async () => {
    await mount({ quizMode: true }); expect($('.diss-tray')).toBeNull();
    await flush(() => root.unmount()); host.remove();
    await mount({ activeLayer: 'organs', revealedLayers: { skin: true, muscle: true } }); expect($('.diss-tray')).not.toBeNull();
    await click('[data-flow-system="blood"]'); expect($('.diss-tray')).toBeNull();
  });
});

describe('order of the page on a phone', () => {
  it('puts the specimen first, then the tray, then the planning question', async () => {
    window.innerWidth = 390; await mount();
    for (const [a, b] of [['#diss-canvas', '.diss-tray'], ['.diss-tray', '#diss-learning-checkpoint'], ['#diss-learning-checkpoint', '.diss-zoom-bar']]) expect(before(a, b), a + ' ' + b).toBe(true);
    expect(host.querySelectorAll('#diss-learning-checkpoint')).toHaveLength(1); expect(host.querySelectorAll('.diss-tray')).toHaveLength(1);
  });

  it('keeps one question while a path or a model is open on a phone', async () => {
    window.innerWidth = 390; await mount({ activeLayer: 'organs', revealedLayers: { skin: true, muscle: true } });
    for (const selector of ['[data-flow-system="blood"]', '[data-flow-work]']) {
      if ($(selector)) await click(selector);
      expect(host.querySelectorAll('#diss-learning-checkpoint')).toHaveLength(1); expect(before('#diss-canvas', '#diss-learning-checkpoint')).toBe(true);
      if ($('[data-flow-close]')) await click('[data-flow-close]');
    }
  });

  it('puts the specimen first on a tablet too, with the paths under the tray', async () => {
    window.innerWidth = 820; await mount();
    for (const [a, b] of [['.diss-layer-list', '#diss-canvas'], ['#diss-canvas', '.diss-tray'], ['.diss-tray', '#diss-learning-checkpoint']]) expect(before(a, b), a + ' ' + b).toBe(true);
    expect(host.querySelectorAll('#diss-learning-checkpoint')).toHaveLength(1);
  });

  it('keeps the question and the tray above the specimen on a wide screen', async () => {
    window.innerWidth = 1366; await mount();
    expect(before('#diss-learning-checkpoint', '#diss-canvas')).toBe(true); expect(before('.diss-tray', '#diss-canvas')).toBe(true);
    expect(host.querySelectorAll('#diss-learning-checkpoint')).toHaveLength(1);
  });
});

describe('number badges', () => {
  const cut = (start, end) => { const i = source.indexOf(start); expect(i, start).toBeGreaterThan(0); return source.slice(i, source.indexOf(end, i)); };
  const place = cut('              function placeDissectionCallout(card, viewport, obstacles) {', '\n              function clampDissectionCalloutCard(');
  const tuck = cut('              (function tuckNumberedBadges() {', '\n              })();') + '\n              })();';
  const run = (points, shape = 'frog') => {
    // Badges start stacked in one column, far below the body, which is what the column packing used to leave.
    const layout = points.map(([pointX, pointY], index) => ({ id: 's' + index, pointX, pointY, width: 18, height: 18, x: 330, y: 420 + index * 22, side: 'right', showCallout: true, fullLabel: false }));
    new Function('adaptiveHotspotLayout', 'labelAnchorPoints', 'spec', `var W = 500, H = 600, cx = 250, cy = 300, labelUiScale = 1, specimenTextScaleX = 1, specimenTextScaleY = 1, labelLeftBound = 16, labelRightBound = 484, labelScreenBottom = 555, activeLayer = 'organs';
      function labelColumnTop() { return 82; } function labelSpecimenY(y) { return y; }\n` + place + '\n' + tuck)(layout, layout.slice(), { bodyShape: shape });
    return layout;
  };
  const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

  it('sit close to their own structure and never cover a marker or each other', () => {
    const layout = run([[250, 200], [262, 208], [240, 260], [255, 270], [270, 262], [250, 300], [262, 318], [238, 330], [252, 350], [266, 344]]);
    for (const item of layout) {
      expect(Math.hypot(item.x + 9 - item.pointX, item.y + 9 - item.pointY), item.id).toBeLessThan(75);
      for (const other of layout) {
        expect(overlap(item, { x: other.pointX - 8, y: other.pointY - 8, width: 16, height: 16 }), item.id + ' over marker ' + other.id).toBe(false);
        if (other !== item) expect(overlap(item, other), item.id + ' over ' + other.id).toBe(false);
      }
      expect(item.side).toBe(item.x + 9 < item.pointX ? 'left' : 'right');
    }
  });

  it('leave the words on the opened heart readable', () => {
    const tricuspid = { x: 250 + 0.168 * 500 - 23, y: 300 - 0.024 * 600 - 9, width: 46, height: 11 };
    const [near] = run([[292, 284]], 'heart'), [free] = run([[292, 284]]);
    expect(overlap(free, tricuspid)).toBe(true); expect(overlap(near, tricuspid)).toBe(false);
  });
});

describe('panels in the contrast theme of the app', () => {
  // The app draws the lab straight on black in this theme and turns its text yellow, so a panel that stays white hides its own words.
  const LIGHT = /background(?:-color)?:\s*(?:#fff(?:fff)?|#f[0-9a-f]{5}|#e[0-9a-f]{5})\b/i, PANEL = /\.diss-(?:flow-launcher|flow-caption|view-switch|tray|guide__|flow__|work__)/;
  const block = source.slice(source.indexOf('/* App contrast theme'), source.indexOf('\n}', source.indexOf('/* App contrast theme')));

  it('repaints every light panel of the guide, the flows, the models, the tray and the view switch', () => {
    const missing = new Set(); let seen = 0;
    for (const [, selector, body] of source.matchAll(/^((?:\[data-dissection-root\] )?\.diss-[^{}\n]*?)\s*\{([^{}\n]*)\}/gm)) {
      if (!LIGHT.test(body) || !PANEL.test(selector)) continue;
      seen += 1; const name = selector.match(/\.diss-(?:flow-launcher|flow-caption|view-switch|tray|(?:guide|flow|work)__[a-z]+)/)[0];
      if (!block.includes(name)) missing.add(name);
    }
    expect(seen).toBeGreaterThan(12); expect([...missing]).toEqual([]);
    expect(block).toContain('@media screen');
  });

  it('marks the chosen item with solid yellow and black words', () => {
    const chosen = block.split('\n').filter(line => line.includes('background: #ffff00 !important'));
    expect(chosen).toHaveLength(1); expect(chosen[0]).toContain('color: #000 !important');
    for (const part of ['.diss-tray button[aria-checked="true"]', '.diss-view-switch button[aria-pressed="true"]', '.diss-flow-launcher button', '.diss-flow__primary']) expect(chosen[0]).toContain(part);
  });
});

describe('words in the narrow guide column', () => {
  it('pairs the saved values instead of squeezing four beside each other', () => {
    expect(source).toContain('[data-dissection-root] .diss-reflection-evidence__metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }');
  });

  it('ends the guided prompt in the status line with one period', async () => {
    await mount({ guidedMode: true }); const text = $('#diss-canvas-status').textContent;
    expect(text).toMatch(/step \d+ of \d+\. \S/); expect(text).not.toContain('..');
  });
});

describe('layer strip in the header', () => {
  it('says the same as the layer buttons, in text, and never calls a covered layer revealed', async () => {
    await mount({ activeLayer: 'organs', revealedLayers: { skin: true, muscle: true } });
    const strip = [...host.querySelectorAll('.diss-strata > li')].map(item => item.dataset.state), buttons = [...host.querySelectorAll('.diss-layer-list button[data-state]')].map(item => item.dataset.state);
    expect(strip).toEqual(['revealed', 'revealed', 'current', 'locked', 'locked']); expect(buttons).toEqual(strip);
    expect($('.diss-strata > li').textContent).toBe('1. SkinRevealed');
    await flush(() => root.unmount()); host.remove(); await mount();
    expect([...host.querySelectorAll('.diss-strata > li')].filter(item => item.dataset.state === 'revealed')).toHaveLength(0);
  });
});

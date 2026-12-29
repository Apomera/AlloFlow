import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// The layers beside the specimen, the order of the page on each screen, and planning questions that teach through every answer.
vi.setConfig({ testTimeout: 300000, hookTimeout: 300000 });
const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const source = readFileSync('stem_lab/stem_tool_dissection.js', 'utf8').replace(/\r\n/g, '\n');
const SHAPES = ['frog', 'worm', 'pig', 'fish', 'crayfish', 'eye', 'heart'], ACTIONS = ['inspect', 'scalpel', 'scissors', 'forceps', 'pin', 'probe'], PHASES = ['prediction', 'reflection'];
const planQuestion = new Function(source.slice(source.indexOf('var DISSECTION_PLAN_WORDS = {'), source.indexOf('function dissectionSentenceExcerpt')) + '; return dissectionPlanQuestion;')();
const wide = window.innerWidth;

let root, host, current;
const flush = async run => { await act(async () => run()); await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); }); };
const $ = selector => host.querySelector(selector);
const click = selector => flush(() => $(selector).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })));
const press = (node, key) => flush(() => node.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })));
const before = (a, b) => { expect($(a), a).not.toBeNull(); expect($(b), b).not.toBeNull(); return !!($(a).compareDocumentPosition($(b)) & Node.DOCUMENT_POSITION_FOLLOWING); };
const order = (...list) => list.slice(1).forEach((b, i) => expect(before(list[i], b), list[i] + ' before ' + b).toBe(true));
const turn = width => flush(() => { window.innerWidth = width; window.dispatchEvent(new Event('resize')); });
async function mount(patch = {}, width = 1366) {
  window.innerWidth = width;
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

describe('planning questions', () => {
  it('gives every choice its own reason, for every specimen and action', () => {
    for (const shape of SHAPES) for (const action of ACTIONS) for (const phase of PHASES) {
      const built = planQuestion(shape, action, 0), options = built[phase + 'Options'], reasons = built[phase + 'Reasons'], name = [shape, action, phase].join(' ');
      expect(options, name).toHaveLength(3); expect(options.map(option => option.id), name).toContain(built[phase + 'CorrectId']);
      expect(new Set(options.map(option => reasons[option.id])).size, name).toBe(3);
      for (const option of options) { expect(option.label.length, name).toBeGreaterThan(30); expect(reasons[option.id].length, name).toBeGreaterThan(30); expect(option.label + reasons[option.id], name).not.toMatch(/undefined|\bnull\b/); }
    }
  });

  it('does not give the answer away by length or place', () => {
    let longest = 0, all = 0; const places = [0, 0, 0];
    for (const shape of SHAPES) for (const action of ACTIONS) for (const phase of PHASES) {
      const built = planQuestion(shape, action, 0), lengths = built[phase + 'Options'].map(option => option.label.length), right = built[phase + 'Options'].findIndex(option => option.id === built[phase + 'CorrectId']);
      all += 1; places[right] += 1; if (lengths[right] === Math.max(...lengths)) longest += 1;
    }
    expect(longest).toBeLessThan(all / 3); expect(Math.min(...places)).toBeGreaterThan(all / 5);
  });

  it('moves the choices on the next layer and names the specimen on the table', () => {
    const ids = layer => planQuestion('frog', 'scalpel', layer).predictionOptions.map(option => option.id);
    expect(ids(1)).not.toEqual(ids(0)); expect([...ids(1)].sort()).toEqual([...ids(0)].sort());
    expect(planQuestion('worm', 'inspect', 0).predictionPrompt).toContain('earthworm'); expect(planQuestion('eye', 'scalpel', 0).predictionReasons['deep-shortcut']).toContain('retina');
    expect(planQuestion('frog', 'nothing', 0)).toBeNull(); expect(planQuestion('frog', 'constructor', 0)).toBeNull();
  });

  it('answers a wrong plan with the reason for that choice and a right plan with why it works', async () => {
    await mount(); const plan = planQuestion('frog', 'inspect', 0), options = () => [...host.querySelectorAll('.diss-learning-check__option')];
    expect($('.diss-learning-check__prompt').textContent).toBe(plan.predictionPrompt);
    const wrong = plan.predictionOptions.findIndex(option => option.id === 'tool-first'), right = plan.predictionOptions.findIndex(option => option.id === plan.predictionCorrectId);
    await flush(() => options()[wrong].click()); expect($('#diss-learning-check-feedback').textContent).toContain(plan.predictionReasons['tool-first']);
    await flush(() => options()[right].click()); expect($('#diss-learning-check-feedback').textContent).toContain(plan.predictionReasons[plan.predictionCorrectId]);
    expect(current.procedureByLayer.skin.learningChecks.inspect).toMatchObject({ predictionCorrect: true, predictionAttempts: 2 });
  });
});

describe('order of the page', () => {
  it('keeps the layers and the specimen together on a wide screen', async () => {
    await mount(); order('#diss-learning-checkpoint', '.diss-tray', '.diss-layer-list', '#diss-canvas', '.diss-flow-launcher');
    expect($('.diss-stage__body').contains($('.diss-layer-list'))).toBe(true); expect($('.diss-stage__body').contains($('#diss-canvas'))).toBe(true); expect(host.querySelectorAll('.diss-layer-list')).toHaveLength(1);
  });

  it('changes the order when a tablet is turned, without changing the work', async () => {
    await mount({}, 1180); const work = JSON.stringify(current), canvas = $('#diss-canvas'); order('.diss-tray', '#diss-canvas');
    await turn(820); order('.diss-layer-list', '#diss-canvas', '.diss-tray', '.diss-flow-launcher', '#diss-learning-checkpoint');
    await turn(390); order('#diss-canvas', '.diss-tray', '#diss-learning-checkpoint', '.diss-flow-launcher');
    await turn(1180); order('.diss-tray', '#diss-canvas');
    expect($('#diss-canvas')).toBe(canvas); expect(JSON.stringify(current)).toBe(work); expect(host.querySelectorAll('.diss-tray')).toHaveLength(1);
  });

  it('opens the display options beside the specimen on a wide screen and above it on a tablet', async () => {
    await mount({ toolbarViewOpen: true }); expect($('.diss-stage').contains($('#diss-view-tools'))).toBe(false); expect($('#diss-workspace').contains($('#diss-view-tools'))).toBe(true); order('#diss-view-tools', '#diss-canvas');
    await turn(820); expect($('.diss-stage').contains($('#diss-view-tools'))).toBe(true); expect(host.querySelectorAll('#diss-view-tools')).toHaveLength(1);
  });

  it.each([1366, 820, 390])('answers a stroke directly under the specimen at %i px', async width => {
    await mount({ procedureFeedback: { message: 'Answer the planning question first.', tone: 'caution', at: 1 } }, width); const echo = $('[data-diss-gesture-echo]');
    expect(echo.previousElementSibling.querySelector('[data-diss-canvas]')).not.toBeNull(); order('[data-diss-canvas]', '[data-diss-gesture-echo]', '.diss-flow-launcher'); if (width < 981) order('[data-diss-gesture-echo]', '.diss-tray');
  });

  it('starts with the header folded and keeps the save notice in it', async () => {
    for (const workspaceMode of ['essentials', 'advanced']) {
      await mount({ workspaceMode }); expect($('.diss-mission__overview').hasAttribute('open'), workspaceMode).toBe(false);
      expect($('[data-dissection-mission] .diss-save-status'), workspaceMode).not.toBeNull(); expect(host.querySelectorAll('.diss-save-status'), workspaceMode).toHaveLength(1);
      await flush(() => root.unmount()); host.remove();
    }
  });
});

describe('layers beside the specimen', () => {
  it('moves through the open layers with Up and Down as well as Left and Right', async () => {
    await mount({ activeLayer: 'organs', revealedLayers: { skin: true, muscle: true } }); const open = [...host.querySelectorAll('.diss-layer-list button:not([disabled])')];
    expect(open).toHaveLength(3); open.forEach(button => { button.scrollIntoView = () => {}; }); open[0].focus();
    for (const [key, index] of [['ArrowDown', 1], ['ArrowDown', 2], ['ArrowDown', 0], ['ArrowUp', 2], ['ArrowLeft', 1], ['ArrowRight', 2], ['Home', 0], ['End', 2]]) { await press(document.activeElement, key); expect(document.activeElement, key).toBe(open[index]); }
    expect(current.activeLayer).toBe('organs');
  });

  it('gives every layer of a specimen its own sign', () => {
    const start = source.indexOf("id: 'skin', name: 'Skin', icon: '\\uD83D\\uDFE0'"); expect(start).toBeGreaterThan(0);
    expect(source.slice(start, source.indexOf("id: 'skin'", start + 20)).match(/icon: '([^']+)', color/g).length).toBe(new Set(source.slice(start, source.indexOf("id: 'skin'", start + 20)).match(/icon: '([^']+)', color/g)).size);
  });
});

describe('guided investigation on a layer that is still covered', () => {
  const covered = { activeLayer: 'organs', revealedLayers: { skin: true, muscle: true } }, press = () => flush(() => [...host.querySelectorAll('.diss-mode-rail button')].find(button => button.textContent.includes('Guided')).click());
  const opened = { inspected: true, incisionStarted: true, incisionExtended: true, retracted: true, pins: [{ x: .3, y: .4 }, { x: .7, y: .6 }], probed: true, tissueState: { moisture: 80, tension: 20, exposure: 95, trauma: 0, clarity: 95, stability: 95, risk: 0 } };

  it('keeps the question first, names the next step and records nothing', async () => {
    await mount(covered); const work = () => JSON.stringify([current.procedureByLayer, current.exploredOrgans, current.revealedLayers, current.anatomicalView]), before_ = work(); expect($('#diss-guide-wait')).toBeNull();
    await press(); const card = $('#diss-guide-wait'); expect(card).not.toBeNull(); expect(current.guidedMode).toBe(false); expect(card.getAttribute('data-guide-ready')).toBe('false');
    order('#diss-guide-wait', '#diss-learning-checkpoint'); expect(card.querySelector('[role="status"]').textContent).toContain('still covered'); expect(card.textContent).toContain('Next step:'); expect($('[data-guide-wait-start]')).toBeNull();
    await click('[data-guide-wait-next]'); expect(document.activeElement.id).toBe('diss-learning-checkpoint'); expect(work()).toBe(before_);
    await click('[data-guide-wait-close]'); expect($('#diss-guide-wait')).toBeNull();
  });

  it('offers the start as soon as the parts can be seen, and starts the same walkthrough', async () => {
    await mount({ ...covered, procedureByLayer: { organs: opened }, _guidedWait: { specimen: 'frog', layer: 'organs' } });
    expect($('#diss-guide-wait').getAttribute('data-guide-ready')).toBe('true'); expect($('[data-guide-wait-next]')).toBeNull(); const question = $('#diss-guide-wait-title').textContent;
    await click('[data-guide-wait-start]'); expect(current.guidedMode).toBe(true); expect($('#diss-guide-wait')).toBeNull(); expect($('#diss-guide-title').textContent).toBe(question);
  });

  it('turns the specimen when only the view hides the parts', async () => {
    await mount({ anatomicalView: 'internal' }); await press(); expect($('[data-guide-wait-turn]')).not.toBeNull(); $('[data-guide-wait-turn]').focus();
    await click('[data-guide-wait-turn]'); expect(current.anatomicalView).not.toBe('internal'); expect($('#diss-guide-wait').getAttribute('data-guide-ready')).toBe('true'); expect(document.activeElement).toBe($('[data-guide-wait-start]'));
  });

  it('stays with its own layer and out of assessments', async () => {
    await mount({ ...covered, _guidedWait: { specimen: 'frog', layer: 'muscle' } }); expect($('#diss-guide-wait')).toBeNull(); await flush(() => root.unmount()); host.remove();
    await mount({ ...covered, quizMode: true, _guidedWait: { specimen: 'frog', layer: 'organs' } }); expect($('#diss-guide-wait')).toBeNull();
  });
});

describe('contrast theme', () => {
  it('repaints the see-through box and its chosen layer', () => {
    const block = source.slice(source.indexOf('/* App contrast theme'), source.indexOf('/* App contrast theme') + 6000).split('\n').filter(line => line.startsWith('.theme-contrast'));
    expect(block.find(line => line.includes('background: #000 !important; color: #ffff00 !important; box-shadow'))).toContain('.diss-see-through, .diss-see-through button');
    expect(block.find(line => line.includes('background: #ffff00 !important'))).toContain('.diss-see-through button[aria-pressed="true"]');
  });
});

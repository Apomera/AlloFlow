// Game Design Studio: offline Say dialogue, AI compatibility, import/export
// sanitization, advisor privacy boundary, and Suggest-a-line stale-reply guards.
import fs from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const toolPath = process.env.GS_FILE || 'stem_lab/stem_tool_gamestudio.js';
const publicPath = 'desktop/web-app/public/stem_lab/stem_tool_gamestudio.js';

function loadEngine() {
  const src = fs.readFileSync(toolPath, 'utf8');
  const s = src.indexOf('var GS_E = (function() {');
  const e = src.indexOf('// Small cache so the challenge list', s);
  expect(s).toBeGreaterThan(-1);
  expect(e).toBeGreaterThan(s);
  // eslint-disable-next-line no-new-func
  return new Function(src.slice(s, e) + '\nreturn GS_E;')();
}

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let host;
let root;
let latest;
let cfg;

async function mount(initial, ctxExtra, themeClass) {
  function Harness() {
    const [data, setData] = React.useState({ gameStudio: initial || {} });
    latest = data.gameStudio;
    const ctx = makeCtx(Object.assign({
      toolData: data,
      setToolData: setData,
      labToolData: data,
      setLabToolData: setData
    }, ctxExtra || {}));
    const el = cfg.render(ctx);
    return themeClass
      ? React.createElement('div', { className: themeClass }, React.createElement('div', { 'data-stem-tool-shell': 'gameStudio' }, el))
      : el;
  }
  await act(async () => {
    root.render(React.createElement(Harness));
    await Promise.resolve();
  });
}

const q = (sel) => host.querySelector(sel);
const btn = (re) => [...host.querySelectorAll('button')].find((b) => re.test(b.textContent.trim()) || re.test(b.getAttribute('aria-label') || ''));
async function click(el) {
  expect(el).toBeTruthy();
  await act(async () => {
    el.click();
    await Promise.resolve();
  });
}
async function setVal(el, v) {
  expect(el).toBeTruthy();
  const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  const evType = el.tagName === 'SELECT' ? 'change' : 'input';
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, String(v));
    el.dispatchEvent(new Event(evType, { bubbles: true }));
    await Promise.resolve();
  });
}
async function pressKey(el, key) {
  expect(el).toBeTruthy();
  await act(async () => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await Promise.resolve();
  });
}
function play(E, tiles, keys, o, W = 8, H = 6) {
  const s = E.settings(o || {});
  let w = E.init(tiles, W, H, o || {});
  for (const k of keys) w = E.step(w, k, s);
  return w;
}

beforeEach(() => {
  resetStemLab();
  vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  cfg = loadTool(toolPath, 'gameStudio');
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});

describe('compatibility with existing rules and AI NPC Talk', () => {
  it('offers working Say on new rules and preserves legacy aiTalk compilation', async () => {
    const E = loadEngine();
    const compiled = E.compileRules({ npc: [{ trigger: 'onTalk', param: '', action: 'aiTalk', actionParam: '' }] });
    expect(compiled.list[0]).toMatchObject({ runs: false, why: 'ai', action: 'aiTalk' });

    await mount({ tab: 'events', eventSprite: 'npc', events: {} });
    await click(btn(/Add Rule/));
    const actionSelect = q('select[aria-label="Action"]');
    const optionValues = [...actionSelect.options].map((o) => o.value);
    expect(optionValues).toContain('say');

    await setVal(actionSelect, 'say');
    expect(latest.events.npc[0].action).toBe('say');
  });

  it('round-trips legacy rules (including aiTalk) through share-code import without adding text', async () => {
    const legacyEvents = {
      player: [{ trigger: 'onStart', param: '', action: 'gravity', actionParam: 'on' }],
      npc: [{ trigger: 'onTalk', param: '', action: 'aiTalk', actionParam: '' }]
    };
    const payload = { version: 2, name: 'Legacy', gridW: 8, gridH: 6, gameType: 'topdown', tiles: { '1,1': 'player', '2,1': 'npc', '4,1': 'flag' }, events: legacyEvents };
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));

    await mount({ tab: 'projects' });
    const shareInput = q('#gs-share-import');
    shareInput.value = code;
    await click(btn(/^Load$/));

    expect(latest.events.player).toEqual(legacyEvents.player);
    expect(latest.events.npc).toEqual(legacyEvents.npc);
    expect('text' in latest.events.npc[0]).toBe(false);
    expect(JSON.stringify(latest.events)).toBe(JSON.stringify(legacyEvents));
  });

  it('preserves onStart -> gravity status, code preview, and runtime physics', async () => {
    const E = loadEngine();
    const o = { events: { player: [{ trigger: 'onStart', param: '', action: 'gravity', actionParam: 'on' }] } };
    expect(E.init({ '1,1': 'player' }, 8, 6, o).grav).toBe(true);

    await mount({ tab: 'events', eventSprite: 'player', advancedCode: true, events: o.events });
    expect(host.textContent).toContain('Runs in Play: when the game starts, gravity is on.');
    expect(q('pre').textContent).toContain('physics.gravity = true;');
  });
});

describe('offline Say action in the game engine', () => {
  it('fires onTalk once per interaction for both player and npc fixtures, then clears on the next move', () => {
    const E = loadEngine();
    const tiles = { '1,1': 'player', '2,1': 'npc', '5,1': 'flag' };
    const playerFixture = { events: { player: [{ trigger: 'onTalk', action: 'say', text: 'The key is by the gate.' }] } };
    const s1 = E.settings(playerFixture);
    expect(s1.rules.list[0]).toMatchObject({ runs: true, action: 'say', touch: 'npc', text: 'The key is by the gate.' });

    const w0 = E.init(tiles, 8, 6, playerFixture);
    expect(w0.said).toBeUndefined();
    const w1 = E.step(w0, 'ArrowRight', s1);
    expect([w1.px, w1.py]).toEqual([1, 1]);
    expect(w1.said).toEqual([{ t: 'npc', text: 'The key is by the gate.' }]);
    expect(w1.fired).toContain('player:0');

    const w2 = E.step(w1, 'ArrowLeft', s1);
    expect(w2.said).toBeUndefined();

    // Repeated interaction speaks again once.
    const w3 = E.step(E.step(w2, 'ArrowRight', s1), 'ArrowRight', s1);
    expect(w3.said).toEqual([{ t: 'npc', text: 'The key is by the gate.' }]);

    // NPC sprite rule normalizes extra whitespace.
    const npcFixture = { events: { npc: [{ trigger: 'onTalk', action: 'say', text: '  Find   the flag!  ' }] } };
    const wNpc = play(E, tiles, ['ArrowRight'], npcFixture, 8, 6);
    expect(wNpc.said).toEqual([{ t: 'npc', text: 'Find the flag!' }]);
  });

  it('supports onStart Say once at startup and clears on the first move without altering gravity or score', () => {
    const E = loadEngine();
    const tiles = { '1,1': 'player', '5,1': 'flag' };
    const opts = { events: { player: [{ trigger: 'onStart', param: '', action: 'say', actionParam: '', text: 'Welcome to the cavern!' }] } };
    const s = E.settings(opts);
    expect(s.rules.list[0]).toMatchObject({ runs: true, trigger: 'onStart', action: 'say', text: 'Welcome to the cavern!' });
    expect(s.gravity).toBe(false);

    const w0 = E.init(tiles, 8, 6, opts);
    expect(w0.said).toEqual([{ t: '', text: 'Welcome to the cavern!' }]);
    expect(w0.grav).toBe(false);
    expect(w0.score).toBe(0);

    const w1 = E.step(w0, 'ArrowRight', s);
    expect(w1.said).toBeUndefined();
    expect([w1.px, w1.py]).toEqual([2, 1]);
  });

  it('handles empty, whitespace, long (>120), special-char, and malformed Say lines safely', () => {
    const E = loadEngine();
    expect(E.SAY_MAX).toBe(120);
    const compiled = E.compileRules({
      player: [
        { trigger: 'onStart', action: 'say', text: '   ' },
        { trigger: 'onTalk', action: 'say', text: { bad: 1 } },
        { trigger: 'onTalk', action: 'say', text: '<b>A & B</b> ' + 'x'.repeat(150) }
      ]
    });
    expect(compiled.list[0]).toMatchObject({ runs: false, why: 'sayText', text: '' });
    expect(compiled.list[1]).toMatchObject({ runs: false, why: 'sayText', text: '' });
    expect(compiled.list[2]).toMatchObject({ runs: true, action: 'say' });
    expect(compiled.list[2].text).toHaveLength(120);
    expect(compiled.list[2].text.startsWith('<b>A & B</b> ')).toBe(true);
  });

  it('keeps solver results and explored state space invariant when Say rules are added', () => {
    const E = loadEngine();
    const tiles = { '1,1': 'player', '2,1': 'coin', '3,1': 'npc', '3,2': 'coin', '5,1': 'flag' };
    const plain = E.solve(tiles, 8, 4, {});
    const withSay = E.solve(tiles, 8, 4, {
      events: {
        player: [
          { trigger: 'onStart', action: 'say', text: 'Go!' },
          { trigger: 'onCollide', param: 'coin', action: 'say', text: 'Shiny!' }
        ],
        npc: [{ trigger: 'onTalk', action: 'say', text: 'Go around me.' }]
      }
    });
    expect([withSay.winnable, withSay.moves, withSay.livesLost, withSay.coinsReach])
      .toEqual([plain.winnable, plain.moves, plain.livesLost, plain.coinsReach]);
  });
});

describe('import/export sanitization and damaged save recovery', () => {
  it('preserves 41-char and 120-char Say lines, caps longer lines, and cleans malformed values via share-code and file import', async () => {
    const line41 = 'A'.repeat(41);
    const line120 = 'B'.repeat(120);
    const line160 = 'C'.repeat(160);
    const rawEvents = {
      player: [
        { trigger: 'onStart', param: '', action: 'say', actionParam: '', text: line41 },
        { trigger: 'onTalk', param: '', action: 'say', actionParam: '', text: line120 },
        { trigger: 'onTalk', param: '', action: 'say', actionParam: '', text: line160 },
        { trigger: 'onTalk', param: '', action: 'say', actionParam: '', text: { nope: true } },
        { trigger: 'onCollide', param: 'coin', action: 'collect', actionParam: '+key', text: 'should drop' }
      ]
    };
    const payload = { version: 2, name: 'Dialogue Import', gridW: 8, gridH: 6, gameType: 'topdown', tiles: { '1,1': 'player', '2,1': 'npc', '5,1': 'flag' }, events: rawEvents };

    // Share-code import
    await mount({ tab: 'projects' });
    q('#gs-share-import').value = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    await click(btn(/^Load$/));
    expect(latest.events.player[0].text).toBe(line41);
    expect(latest.events.player[1].text).toBe(line120);
    expect(latest.events.player[2].text).toHaveLength(120);
    expect(latest.events.player[3].text).toBe('');
    expect('text' in latest.events.player[4]).toBe(false);

    // File import (.allogame / .json)
    let fileInput;
    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      const el = origCreate(tag);
      if (tag === 'input') {
        fileInput = el;
        el.click = () => {};
      }
      return el;
    });
    const OrigFileReader = window.FileReader;
    window.FileReader = class {
      readAsText(file) {
        this.onload({ target: { result: file._content } });
      }
    };
    try {
      await click(btn(/Import$/));
      expect(fileInput).toBeTruthy();
      await act(async () => {
        fileInput.onchange({ target: { files: [{ size: 100, _content: JSON.stringify(payload) }] } });
        await Promise.resolve();
      });
      expect(latest.events.player[0].text).toBe(line41);
      expect(latest.events.player[1].text).toBe(line120);
      expect(latest.events.player[2].text).toHaveLength(120);
      expect(latest.events.player[3].text).toBe('');
      expect('text' in latest.events.player[4]).toBe(false);
    } finally {
      window.FileReader = OrigFileReader;
    }
  });

  it('recovers cleanly when a saved playWorld has a damaged said field', async () => {
    const E = loadEngine();
    const tiles = { '1,1': 'player', '2,1': 'npc', '5,1': 'flag' };
    const goodWorld = E.init(tiles, 8, 6, {});
    for (const badSaid of ['oops', [1], [{ t: 'npc' }], [{ t: 1, text: 'hi' }], {}]) {
      await mount({
        tab: 'play',
        gridW: 8,
        gridH: 6,
        tiles,
        isPlaying: true,
        playWorld: Object.assign({}, goodWorld, { said: badSaid })
      });
      expect(q('#gs-play-viewport')).toBeTruthy();
      expect(q('[data-gs-said="true"]')).toBeNull();
    }
  });
});

describe('Events editor, Play dialogue, accessibility, and themes', () => {
  it('edits Say offline, shows onStart dialogue status & code, clears text on action change, and displays literal text once in Play', async () => {
    const tiles = { '1,1': 'player', '2,1': 'npc', '5,1': 'flag' };
    await mount({
      tab: 'events',
      gridW: 8,
      gridH: 6,
      tiles,
      eventSprite: 'player',
      advancedCode: true,
      events: { player: [{ trigger: 'onStart', param: '', action: 'say', actionParam: '', text: '' }] }
    }, { aiAvailable: false, callGemini: vi.fn() });

    // Offline / AI disabled: no Suggest a line button
    expect(btn(/Suggest a line/i)).toBeUndefined();
    expect(host.textContent).toContain('Write the words to say, and this rule switches on.');

    const input = q('[data-gs-say="true"] input[type="text"]');
    expect(input).toBeTruthy();
    expect(input.maxLength).toBe(120);
    const label = host.querySelector(`label[for="${input.id}"]`);
    expect(label).toBeTruthy();
    expect(label.textContent).toContain('120');

    await setVal(input, '<Look & explore!>');
    expect(label.textContent).toContain(String(120 - '<Look & explore!>'.length));
    expect(host.textContent).toContain('Runs in Play: when the game starts, it will say');
    expect(host.textContent).toContain('<Look & explore!>');
    expect(host.textContent).not.toContain('gravity is');
    expect(q('pre').textContent).toContain('onGameStart(() => {');
    expect(q('pre').textContent).toContain('showDialog("<Look & explore!>")');

    // Add a second rule for Player Talks -> Say
    await click(btn(/Add Rule/));
    const selects = [...host.querySelectorAll('select[aria-label="When"]')];
    const actSelects = [...host.querySelectorAll('select[aria-label="Action"]')];
    await setVal(selects[1], 'onTalk');
    await setVal(actSelects[1], 'say');
    const sayInputs = [...host.querySelectorAll('[data-gs-say="true"] input[type="text"]')];
    await setVal(sayInputs[1], 'The key is by the gate.');

    // Enter Play: startup line is shown and announced once
    await click(btn(/Try these rules/));
    let bubble = q('[data-gs-said="true"]');
    expect(bubble).toBeTruthy();
    expect(bubble.getAttribute('role')).toBe('status');
    expect(bubble.getAttribute('aria-live')).toBe('polite');
    expect(bubble.textContent).toContain('<Look & explore!>');
    expect(bubble.querySelector('look')).toBeNull();

    // First move away clears startup line
    const vp = q('#gs-play-viewport');
    await pressKey(vp, 'ArrowLeft');
    expect(q('[data-gs-said="true"]')).toBeNull();

    // Walk back right then right into NPC triggers NPC dialogue once
    await pressKey(vp, 'ArrowRight');
    expect(q('[data-gs-said="true"]')).toBeNull();
    await pressKey(vp, 'ArrowRight');
    bubble = q('[data-gs-said="true"]');
    expect(bubble).toBeTruthy();
    expect(bubble.textContent).toContain('NPC: The key is by the gate.');

    // Repeated consecutive bump updates the live-region element key for re-announcement
    const firstKeyNode = bubble.querySelector('p');
    await pressKey(vp, 'ArrowRight');
    bubble = q('[data-gs-said="true"]');
    expect(bubble.textContent).toContain('NPC: The key is by the gate.');
    expect(bubble.querySelector('p')).not.toBe(firstKeyNode);

    // Restart re-triggers startup line and clears NPC line
    await click(btn(/Restart/));
    bubble = q('[data-gs-said="true"]');
    expect(bubble.textContent).toContain('<Look & explore!>');
    expect(bubble.textContent).not.toContain('The key is by the gate.');

    // Changing action removes obsolete text
    await click(q('#gs-tab-events'));
    const firstAction = host.querySelectorAll('select[aria-label="Action"]')[0];
    await setVal(firstAction, 'winGame');
    expect('text' in latest.events.player[0]).toBe(false);
  });

  it('renders cleanly across light, dark, and high-contrast themes', async () => {
    const tiles = { '1,1': 'player', '2,1': 'npc', '5,1': 'flag' };
    const events = { player: [{ trigger: 'onStart', param: '', action: 'say', actionParam: '', text: 'Theme check' }] };
    for (const theme of ['', 'theme-dark', 'theme-contrast']) {
      await mount({ tab: 'events', gridW: 8, gridH: 6, tiles, eventSprite: 'player', events }, { aiAvailable: false }, theme);
      expect(q('[data-gs-say="true"] input[type="text"]')).toBeTruthy();
      await click(btn(/Try these rules/));
      expect(q('[data-gs-said="true"]').textContent).toContain('Theme check');
    }
  });
});

describe('AI advisor privacy and Suggest-a-line guards', () => {
  it('never leaks learner Say dialogue to the existing AI Playtest Advisor and makes zero calls when editing, playing, or denied', async () => {
    const marker = 'CLASSROOM_MARKER_7';
    const tiles = { '1,1': 'player', '2,1': 'npc', '5,1': 'flag' };
    const events = {
      player: [{ trigger: 'onTalk', param: '', action: 'say', actionParam: '', text: 'Secret note ' + marker }]
    };

    // Denied session: zero outbound calls
    const deniedGemini = vi.fn(() => Promise.resolve('Should not be called'));
    await mount({ tab: 'events', gridW: 8, gridH: 6, tiles, projectName: marker, eventSprite: 'player', events }, { aiAvailable: false, callGemini: deniedGemini });
    await setVal(q('[data-gs-say="true"] input[type="text"]'), 'Edited ' + marker);
    await click(btn(/Try these rules/));
    await pressKey(q('#gs-play-viewport'), 'ArrowRight');
    expect(btn(/AI Review My Game/)).toBeUndefined();
    expect(deniedGemini).not.toHaveBeenCalled();

    // Permitted session: zero calls during editing & play; explicit advisor click excludes marker
    const allowedGemini = vi.fn(() => Promise.resolve('Add a puzzle gate near the flag.'));
    await mount({ tab: 'play', gridW: 8, gridH: 6, tiles, projectName: marker, events }, { aiAvailable: true, callGemini: allowedGemini });
    await click(btn(/Start Game/));
    await pressKey(q('#gs-play-viewport'), 'ArrowRight');
    expect(allowedGemini).not.toHaveBeenCalled();

    await click(btn(/AI Review My Game/));
    expect(allowedGemini).toHaveBeenCalledTimes(1);
    for (const call of allowedGemini.mock.calls) {
      for (const arg of call) {
        expect(JSON.stringify(arg)).not.toContain(marker);
      }
    }
    expect(host.textContent).toContain('Add a puzzle gate near the flag.');
  });

  it('Suggest a line sends minimal metadata and ignores stale replies after edits, deletion/replacement, Play, navigation, or unmount', async () => {
    const marker = 'CLASSROOM_MARKER_7';
    const tiles = { '1,1': 'player', '2,1': 'npc', '3,1': 'coin', '5,1': 'flag' };
    const makeRule = (text) => ({ trigger: 'onTalk', param: '', action: 'say', actionParam: '', text });

    // 1. Minimal metadata + sanitization + adding a second rule preserves both
    let resolveReq;
    const callGemini = vi.fn(() => new Promise((ok) => { resolveReq = ok; }));
    await mount({ tab: 'events', gridW: 8, gridH: 6, tiles, projectName: marker, eventSprite: 'npc', events: { npc: [makeRule('Draft ' + marker)] } }, { aiAvailable: true, callGemini });
    await click(btn(/Give me an idea|Suggest a line/i));
    expect(callGemini).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(callGemini.mock.calls[0])).not.toContain(marker);

    await click(btn(/Add Rule/));
    expect(latest.events.npc).toHaveLength(2);
    await act(async () => {
      resolveReq('"' + 'Watch out! '.repeat(20) + '"');
      await Promise.resolve();
    });
    expect(latest.events.npc).toHaveLength(2);
    expect(latest.events.npc[0].text.startsWith('Watch out!')).toBe(true);
    expect(latest.events.npc[0].text.length).toBeLessThanOrEqual(120);

    // 2. Manual edits while waiting win
    await click(btn(/Give me an idea|Suggest a line/i));
    await setVal(q('[data-gs-say="true"] input[type="text"]'), 'My own line');
    await act(async () => {
      resolveReq('Late AI line');
      await Promise.resolve();
    });
    expect(latest.events.npc[0].text).toBe('My own line');

    // 3. Delete rule 0 and add a different Say rule at index 0: delayed reply must NOT overwrite it
    await mount({ tab: 'events', gridW: 8, gridH: 6, tiles, eventSprite: 'npc', events: { npc: [makeRule('')] } }, { aiAvailable: true, callGemini });
    await click(btn(/Give me an idea|Suggest a line/i));
    await click(btn(/Remove rule 1/));
    await click(btn(/Add Rule/));
    await setVal(q('select[aria-label="Action"]'), 'say');
    const replacementText = latest.events.npc[0].text;
    await act(async () => {
      resolveReq('Stale line for deleted rule');
      await Promise.resolve();
    });
    expect(latest.events.npc[0].text).toBe(replacementText);

    // 4. Entering Play ignores delayed reply
    await mount({ tab: 'events', gridW: 8, gridH: 6, tiles, eventSprite: 'npc', events: { npc: [makeRule('')] } }, { aiAvailable: true, callGemini });
    await click(btn(/Give me an idea|Suggest a line/i));
    await click(btn(/Try these rules/));
    await act(async () => {
      resolveReq('Late during Play');
      await Promise.resolve();
    });
    expect(latest.events.npc[0].text).toBe('');

    // 4b. Navigating to another tab or changing the level ignores delayed reply
    await mount({ tab: 'events', gridW: 8, gridH: 6, tiles, eventSprite: 'npc', events: { npc: [makeRule('')] } }, { aiAvailable: true, callGemini });
    await click(btn(/Give me an idea|Suggest a line/i));
    await click(q('#gs-tab-map'));
    await act(async () => {
      resolveReq('Late after tab switch');
      await Promise.resolve();
    });
    expect(latest.events.npc[0].text).toBe('');

    // 4c. Changing the level (loading a starter) ignores delayed reply even if back on Events
    await mount({ tab: 'events', gridW: 8, gridH: 6, tiles, eventSprite: 'npc', events: { npc: [makeRule('')] } }, { aiAvailable: true, callGemini });
    await click(btn(/Give me an idea|Suggest a line/i));
    await click(q('#gs-tab-projects'));
    await click(btn(/Coin Collector/));
    await click(q('#gs-tab-events'));
    await act(async () => {
      resolveReq('Late after level change');
      await Promise.resolve();
    });
    expect(latest.events.npc[0].text).toBe('');

    // 5. Unmount ignores delayed reply without error; errors leave manual typing usable
    let rejectReq;
    const failingGemini = vi.fn(() => new Promise((_, bad) => { rejectReq = bad; }));
    await mount({ tab: 'events', gridW: 8, gridH: 6, tiles, eventSprite: 'npc', events: { npc: [makeRule('')] } }, { aiAvailable: true, callGemini: failingGemini });
    await click(btn(/Give me an idea|Suggest a line/i));
    await act(async () => {
      rejectReq(new Error('offline'));
      await Promise.resolve();
    });
    await setVal(q('[data-gs-say="true"] input[type="text"]'), 'Manual still works');
    expect(latest.events.npc[0].text).toBe('Manual still works');

    await click(btn(/Give me an idea|Suggest a line/i));
    await act(async () => { root.unmount(); });
    root = null;
    await act(async () => {
      rejectReq(new Error('unmounted'));
      await Promise.resolve();
    });
  });
});

describe('host loader & public mirror parity', () => {
  it('registers stem_tool_gamestudio.js in AlloFlowANTI.txt and keeps public mirror byte-identical', () => {
    const hostSrc = fs.readFileSync('AlloFlowANTI.txt', 'utf8');
    expect(hostSrc).toContain("'stem_lab/stem_tool_gamestudio.js'");
    expect(hostSrc).toContain('gameStudio');
    expect(fs.readFileSync(publicPath, 'utf8')).toBe(fs.readFileSync(toolPath, 'utf8'));
  });
});

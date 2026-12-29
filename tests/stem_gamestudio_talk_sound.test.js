// Game Design Studio: characters that talk (turn-based and real time), the Sound lab, and one build of the tool for
// all tabs, so Undo and keyboard focus survive a tab change.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const toolPath = process.env.GS_FILE || 'stem_lab/stem_tool_gamestudio.js';
const { act } = React;
let host; let root; let latest; let cfg; let E; let G; let RT; let S; let frames; let clock; let xp; let heard;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
vi.setConfig({ testTimeout: 60000 }); // whole-page tests: a busy machine must not decide the result

// Every sound that is started, with its wave, pitches and length.
function FakeAudio() {
  const ac = this; ac.currentTime = 1; ac.sampleRate = 8000; ac.state = 'running'; ac.destination = {}; ac.resume = () => Promise.resolve();
  const param = () => ({ value: 0, setValueAtTime(v) { this.value = this.first = v; }, linearRampToValueAtTime(v) { this.last = v; }, exponentialRampToValueAtTime(v) { this.last = v; } });
  const src = (o) => Object.assign({ connect() {}, start(t) { this.t0 = t; heard.push(this); }, stop(t) { this.t1 = t; } }, o);
  ac.createGain = () => ({ gain: param(), connect() {} });
  ac.createOscillator = () => src({ type: 'sine', frequency: param() });
  ac.createBufferSource = () => src({ type: 'noise' });
  ac.createBiquadFilter = () => ({ frequency: param(), Q: param(), connect() {} });
  ac.createBuffer = (c, n) => ({ getChannelData: () => new Float32Array(n) });
}
beforeEach(() => {
  resetStemLab(); heard = []; frames = []; clock = 0; xp = [];
  window.AudioContext = FakeAudio; delete window.__alloGlobalMuted;
  window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  const plain = { createLinearGradient: () => ({ addColorStop() {} }), globalAlpha: 1 };
  vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => new Proxy(plain, { get: (o, k) => (k in o ? o[k] : () => {}), set: () => true }));
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((f) => { frames.push(f); return frames.length; });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  host = document.createElement('div'); document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  cfg = loadTool(toolPath, 'gameStudio'); E = cfg._engine; G = cfg._game; RT = window.__alloGameStudioRealtime; S = cfg._sounds;
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); vi.restoreAllMocks(); delete window.AudioContext; });

// The lab gives a tool a new key when its saved tab changes, unless the tool asks for one build.
async function mount(initial, ctx) {
  function Tool(props) { return cfg.render(props.ctx); }
  function Lab() {
    const [data, setData] = React.useState({ gameStudio: initial || {} });
    latest = data.gameStudio;
    const mode = cfg.stableFiber === true ? '' : latest.subtool || latest.tab || latest.mode || '';
    return React.createElement(Tool, { key: 'plugin-gameStudio-' + mode, ctx: makeCtx(Object.assign({ toolData: data, setToolData: setData, labToolData: data, setLabToolData: setData, awardXP: (...a) => xp.push(a), awardStemXP: (...a) => xp.push(a) }, ctx || {})) });
  }
  await act(async () => { root.render(React.createElement(Lab)); await Promise.resolve(); });
}
const q = (s) => host.querySelector(s);
const button = (re) => [...host.querySelectorAll('button')].find((b) => re.test(b.textContent) || re.test(b.getAttribute('aria-label') || ''));
async function click(el) { expect(el).toBeTruthy(); await act(async () => { el.click(); await Promise.resolve(); }); }
async function type(el, v) { await act(async () => { Object.getOwnPropertyDescriptor((el.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement).prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); await Promise.resolve(); }); }
async function run(seconds, until) {
  for (let i = 0; i < seconds * 60; i++) {
    if (until && until()) return true;
    clock += 1000 / 60;
    await act(async () => { const now = frames.splice(0); now.forEach((f) => f(clock)); });
  }
  return !!(until && until());
}
const level = (rows, extra) => Object.assign({ tiles: G.fromRows(rows, rows[0].length, rows.length), gridW: rows[0].length, gridH: rows.length, gameType: 'topdown', events: {} }, extra || {});
const say = (trigger, text, more) => Object.assign({ trigger, param: '', action: 'say', actionParam: '', text }, more || {});
const start = (l) => { const o = G.optsOf(l.gameType, l.events, l.rules); return { set: E.settings(o), w: E.init(l.tiles, l.gridW, l.gridH, o), l }; };
const npcCh = () => G.toRows({ '0,0': 'npc' }, 1, 1)[0];
const HUNT = () => ['P' + npcCh() + 'c..F'].map((r) => r);

describe('characters that talk', () => {
  it('say their line when the player walks into them, once for each talk', () => {
    const g = start(level(HUNT(), { events: { npc: [say('onTalk', '  Find   the flag!  ')] } }));
    expect(g.set.rules.list[0]).toMatchObject({ runs: true, action: 'say', text: 'Find the flag!' });
    const w = E.step(g.w, 'ArrowRight', g.set);
    expect(w.said).toEqual([{ t: 'npc', text: 'Find the flag!' }]);
    const next = E.step(w, 'ArrowLeft', g.set);
    expect(next.said || null).toBeNull();
  });

  it('an empty line does not run and says why; a Game Starts line opens the game', () => {
    expect(start(level(HUNT(), { events: { npc: [say('onTalk', '   ')] } })).set.rules.list[0]).toMatchObject({ runs: false, why: 'sayText' });
    const g = start(level(HUNT(), { events: { player: [say('onStart', 'Once upon a time')] } }));
    expect(g.w.said).toEqual([{ t: '', text: 'Once upon a time' }]);
    expect(E.step(g.w, 'ArrowRight', g.set).said || null).toBeNull();
  });

  it('only words are kept, never more than 120 letters, and old rules keep their signature', () => {
    const long = 'x'.repeat(500);
    expect(G.cleanEvents({ npc: [say('onTalk', long)] }).npc[0].text).toHaveLength(120);
    expect(G.cleanEvents({ npc: [say('onTalk', { a: 1 })] }).npc[0].text).toBe('');
    expect('text' in G.cleanEvents({ npc: [{ trigger: 'onTalk', param: '', action: 'collect', actionParam: '+key', text: 'x' }] }).npc[0]).toBe(false);
    const l = level(HUNT(), { events: { npc: [say('onTalk', 'A')] } });
    expect(G.verSig(l)).not.toBe(G.verSig(level(HUNT(), { events: { npc: [say('onTalk', 'B')] } })));
  });

  it('talking never changes whether a level can be won', () => {
    const plain = level(['P.c.' + npcCh() + '.F']), chat = level(['P.c.' + npcCh() + '.F'], { events: { npc: [say('onTalk', 'Hi')], player: [say('onCollide', 'Shiny', { param: 'coin' })] } });
    const o = (l) => E.solve(l.tiles, l.gridW, l.gridH, G.optsOf(l.gameType, l.events, l.rules));
    const a = o(plain), b = o(chat);
    expect([b.winnable, b.moves, b.livesLost]).toEqual([a.winnable, a.moves, a.livesLost]);
  });

  it('the example quest: a different line before and after, and a win only when the job is done', async () => {
    await mount(level([npcCh() + 'P..c'], { tab: 'events' }));
    await click(q('[data-gs-quest-add]'));
    expect(latest.eventSprite).toBe('npc'); expect(latest.events.npc).toHaveLength(3);
    const g = start(Object.assign({}, latest, { rules: {} }));
    expect(g.set.rules.list.every((r) => r.runs)).toBe(true);
    let w = E.step(g.w, 'ArrowLeft', g.set);
    expect(w.said.map((s) => s.text)).toEqual(['Bring me every coin on this map, please.']); expect(w.won).toBeFalsy();
    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft']) { expect(w.won).toBeFalsy(); w = E.step(w, k, g.set); }
    if (!w.won) w = E.step(w, 'ArrowLeft', g.set);
    expect(w.won).toBe(true); expect(w.said.map((s) => s.text)).toContain('You found them all. Thank you!');
  });

  it('the rule editor: choose Say, write, and Play shows it in a bubble that is read out', async () => {
    await mount(level(['P' + npcCh() + '..F'], { tab: 'events', eventSprite: 'npc' }));
    await click(button(/Add Rule/));
    expect(latest.events.npc[0]).toMatchObject({ trigger: 'onTalk', action: 'say' });
    const box = q('[data-gs-say] input'); expect(box.maxLength).toBe(120);
    await type(box, 'Mind the gap'); expect(host.textContent).toMatch(/say “Mind the gap”/);
    await type(box, ''); expect(host.textContent).toMatch(/Write the words to say, and this rule switches on\./);
    await type(q('[data-gs-say] input'), 'Mind the gap');
    // AI NPC Talk never ran in Play, so it is no longer offered for a new rule.
    expect([...host.querySelectorAll('option')].some((o) => o.value === 'aiTalk')).toBe(false);
    expect(button(/Give me an idea/)).toBeUndefined(); // no AI, no AI button
    await click(button(/Try these rules/));
    await act(async () => { q('#gs-play-viewport').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    const bubble = q('[data-gs-said="true"]');
    expect(bubble.getAttribute('role')).toBe('status'); expect(bubble.textContent).toMatch(/: Mind the gap$/);
    // Changing the action takes the words away.
    await click(button(/Events/)); const act2 = [...host.querySelectorAll('select')].find((s) => [...s.options].some((o) => o.value === 'say'));
    await type(act2, 'winGame'); expect('text' in latest.events.npc[0]).toBe(false);
  });

  it('an idea from AI goes into the box, cut to size, for the student to change', async () => {
    const callGemini = vi.fn(() => Promise.resolve('"' + 'Go north! '.repeat(30) + '"'));
    await mount(level(['P' + npcCh() + '..F'], { tab: 'events', eventSprite: 'npc', events: { npc: [say('onTalk', '')] } }), { callGemini });
    await click(button(/Give me an idea/)); await act(async () => { await Promise.resolve(); });
    expect(latest.events.npc[0].text).toMatch(/^Go north! Go north!/); expect(latest.events.npc[0].text.length).toBeLessThanOrEqual(120);
  });

  it('an idea that comes back late never undoes what the student changed while waiting', async () => {
    let answer; const callGemini = vi.fn(() => new Promise((ok) => { answer = ok; }));
    await mount(level(['P' + npcCh() + '..F'], { tab: 'events', eventSprite: 'npc', events: { npc: [say('onTalk', '')] } }), { callGemini });
    // A second rule added while waiting stays, and the idea still goes into the first one.
    await click(button(/Give me an idea/)); await click(button(/Add Rule/)); expect(latest.events.npc).toHaveLength(2);
    await act(async () => { answer('Go north!'); await Promise.resolve(); });
    expect(latest.events.npc).toHaveLength(2); expect(latest.events.npc[0].text).toBe('Go north!');
    // Words typed while waiting win.
    await click(button(/Give me an idea/)); await type(q('[data-gs-say] input'), 'My own words');
    await act(async () => { answer('Go south!'); await Promise.resolve(); });
    expect(latest.events.npc[0].text).toBe('My own words');
  });

  it('real time: the line shows long enough to read and then goes away', async () => {
    await mount(level(['............', 'P..' + npcCh() + '.......F', '============'], { gameType: 'platformer', tab: 'play', playEngineMode: 'realtime', events: { npc: [say('onTalk', 'Hello there')] } }));
    const stage = q('[data-gs-realtime-stage]'), key = async (t) => act(async () => { stage.dispatchEvent(new KeyboardEvent(t, { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    await key('keydown');
    expect(await run(3, () => !!q('[data-gs-said="true"]'))).toBe(true);
    await key('keyup');
    expect(q('[data-gs-said="true"]').textContent).toMatch(/Hello there/);
    await run(1.5); expect(q('[data-gs-said="true"]')).toBeTruthy();
    await run(3); expect(q('[data-gs-said="true"]')).toBeNull();
  });

  it('a damaged line in a saved game is not played on', () => {
    const g = start(level(HUNT(), { events: { npc: [say('onTalk', 'Hi')] } })), w = E.step(g.w, 'ArrowRight', g.set);
    expect(G.liveWorld(w, 6, 1)).toBe(w);
    for (const said of ['x', [1], [{ t: 'npc' }], [{ t: 1, text: 'x' }], {}]) expect(G.liveWorld(Object.assign({}, w, { said }), 6, 1)).toBeNull();
  });
});

describe('one build for every tab', () => {
  it('Undo still works after looking at another tab, and focus stays on the tab button', async () => {
    await mount(level(['P..F']));
    const cells = () => Object.keys(latest.tiles).length, before = cells();
    await click(button(/^Fill the (whole )?map|Walls? around|Border/) || q('[data-gs-cell]'));
    const cell = q('[data-gs-cell]');
    if (cells() === before && cell) await act(async () => { ['pointerdown', 'mousedown'].forEach((t) => cell.dispatchEvent(new MouseEvent(t, { bubbles: true, button: 0, buttons: 1 }))); ['pointerup', 'mouseup'].forEach((t) => window.dispatchEvent(new MouseEvent(t, { bubbles: true }))); });
    expect(JSON.stringify(latest.tiles)).not.toBe(JSON.stringify(level(['P..F']).tiles));
    const events = button(/Events/); events.focus(); await click(events);
    expect(latest.tab).toBe('events'); expect(document.activeElement).toBe(events);
    await click(button(/Map/));
    const undo = button(/Undo/); expect(undo.disabled).toBe(false); await click(undo);
    expect(JSON.stringify(latest.tiles)).toBe(JSON.stringify(level(['P..F']).tiles));
  });
});

describe('Sound lab', () => {
  it('every sound is complete, damaged ones are repaired, and the pitch line is right', () => {
    expect(Object.keys(S.clean(null).set)).toEqual(S.ids); expect(S.clean(null).on).toBe(true);
    for (const bad of [7, 'x', [], { set: 5 }, { set: { collect: { w: 'gong', a: 1e9, b: 'x', ms: -5 } }, on: 'yes' }]) {
      const c = S.clean(bad);
      for (const id of S.ids) { const s = c.set[id]; expect([s.a, s.b, s.ms].every(Number.isFinite)).toBe(true); expect(s.a).toBeLessThanOrEqual(2400); expect(s.ms).toBeGreaterThanOrEqual(40); }
    }
    const s = { w: 'sine', a: 200, b: 800, ms: 1000 };
    expect(S.pitchAt(s, 0)).toBe(200); expect(S.pitchAt(s, 0.5)).toBeCloseTo(400, 6); expect(S.pitchAt(s, 1)).toBeCloseTo(800, 6);
    // Swings of the speaker: compare the formula with adding up the pitch in small steps.
    let sum = 0; for (let i = 0; i < 20000; i++) sum += S.pitchAt(s, (i + 0.5) / 20000) / 20000;
    expect(S.cycles(s)).toBeCloseTo(sum, 2); expect(S.cycles({ w: 'sine', a: 440, b: 440, ms: 500 })).toBe(220);
  });

  it('one move makes one sound, the most important one', () => {
    const w0 = { hurts: 0 }, w = (o) => Object.assign({ hurts: 0 }, o);
    expect(S.ofTurn(w({ hurts: 1, won: true, fx: { kind: 'key' } }), w0)).toBe('hurt');
    expect(S.ofTurn(w({ won: true, fx: { kind: 'goal' } }), w0)).toBe('win');
    expect(S.ofTurn(w({ fx: { kind: 'collect' }, said: [{}] }), w0)).toBe('collect');
    expect(S.ofTurn(w({ fx: { kind: 'step' }, said: [{}] }), w0)).toBe('talk');
    expect(S.ofTurn(w({ grav: true, fx: { kind: 'step', fy: 3, ty: 1 } }), w0)).toBe('jump');
    expect(S.ofTurn(w({ fx: { kind: 'step', fy: 1, ty: 1 } }), w0)).toBeNull();
  });

  it('a change is saved, heard, used in Play, and silent when switched off or muted', async () => {
    await mount(level(['Pc..F'], { tab: 'sprite' }));
    await click(q('[data-gs-snd="collect"]')); await click(q('[data-gs-wave="square"]'));
    await type(q('#gs-snd-a'), 500); await type(q('#gs-snd-b'), 1000); await type(q('#gs-snd-ms'), 300);
    expect(latest.sounds.set.collect).toEqual({ w: 'square', a: 500, b: 1000, ms: 300 });
    heard = []; await click(q('[data-gs-snd-play]'));
    expect(heard).toHaveLength(1); expect([heard[0].type, heard[0].frequency.first, heard[0].frequency.last]).toEqual(['square', 500, 1000]);
    expect(heard[0].t1 - heard[0].t0).toBeCloseTo(0.32, 3);
    expect(q('[data-gs-snd-line]').textContent).toMatch(/500 Hz means the speaker swings 500 times each second.*2 times its start pitch.*about 216 times/);
    const step = async () => { heard = []; await click(button(/Start|Play Again|Restart/)); heard = []; await act(async () => { q('#gs-play-viewport').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); }); return heard.map((s) => s.type + s.frequency.first); };
    await click(button(/^.{0,4}\s*Play$/));
    expect(await step()).toEqual(['square500']);
    await click(q('[data-gs-sound-toggle]')); expect(latest.sounds.on).toBe(false); expect(await step()).toEqual([]);
    await click(q('[data-gs-sound-toggle]')); window.__alloGlobalMuted = true; expect(await step()).toEqual([]);
  });

  it('goals: an octave, a drop, and the blindfold test pay 5 XP once each', async () => {
    await mount(level(['Pc..F'], { tab: 'sprite' }));
    const goal = (id) => q('[data-gs-snd-goal="' + id + '"]');
    await click(q('[data-gs-snd="key"]')); await click(goal('octave').querySelector('button'));
    expect(goal('octave').textContent).toMatch(/Not yet: it goes from 660 Hz to 990 Hz \(1\.5 times/); expect(xp).toHaveLength(0);
    await type(q('#gs-snd-a'), 600); await type(q('#gs-snd-b'), 1200); await click(goal('octave').querySelector('button')); await click(goal('octave').querySelector('button'));
    await type(q('#gs-snd-a'), 1600); await type(q('#gs-snd-b'), 400); await type(q('#gs-snd-ms'), 200); await click(goal('drop').querySelector('button'));
    expect(xp.map((x) => x[1])).toEqual([5, 5]);
    await click(q('[data-gs-snd-quiz]'));
    const set = latest.sounds.set, playing = () => { const s = heard[heard.length - 1]; return S.ids.find((id) => set[id].w === s.type && set[id].a === s.frequency.first && set[id].b === (s.frequency.last || s.frequency.first)); };
    await click(q('[data-gs-snd-answer="' + S.ids.find((id) => id !== playing()) + '"]')); expect(goal('blind').textContent).toMatch(/That was:.*In a row: 0 of 5/);
    for (let i = 0; i < 6; i++) await click(q('[data-gs-snd-answer="' + playing() + '"]'));
    expect(xp).toHaveLength(3); expect(latest.soundDone).toEqual({ octave: 1, drop: 1, blind: 1 });
  });

  it('sounds travel with the game file and share code, and a file without sounds has none', () => {
    const sounds = S.clean({ set: { win: { w: 'noise', a: 100, b: 2000, ms: 800 } } });
    const list = [Object.assign({ id: 'a', name: '', rules: {} }, level(['P..F']))];
    const file = JSON.parse(JSON.stringify(G.toFile({ name: 'x', list, looks: {}, sprites: {}, sounds })));
    expect(S.clean(G.fromFile(file).sounds)).toEqual(sounds);
    expect('sounds' in G.toFile({ name: 'x', list, looks: {}, sprites: {} })).toBe(false);
    expect(G.fromFile(Object.assign({}, file, { sounds: 'junk' })).sounds).toBeNull();
  });
});

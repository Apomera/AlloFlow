// The live apiary scene: one layout shared by the drawing and the click zones, a comb that reads
// the colony, and a painter that must survive every season, event and prop without a draw error.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
vi.setConfig({ testTimeout: 60000, hookTimeout: 60000 }); // many frames of a large tool on a busy machine
const TOOL = 'stem_lab/stem_tool_beehive.js';
const SRC = readFileSync(TOOL, 'utf8');
let BH, config, host, root;

beforeAll(() => {
  resetStemLab();
  window.__RR_TEST_EXPORTS__ = window.__RR_TEST_EXPORTS__ || {};
  config = loadTool(TOOL, 'beehive');
  BH = window.__RR_TEST_EXPORTS__.beehive;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  if (host) host.remove();
  root = null; host = null;
  vi.restoreAllMocks(); vi.unstubAllGlobals();
});

// A 2D context that checks what it is asked to draw: finite numbers, balanced save/restore, colours that parse.
function checkingContext(log, canvas) {
  const gradient = { addColorStop(offset, color) { if (!(offset >= 0 && offset <= 1)) log.push('gradient stop ' + offset); if (/NaN|undefined/.test(String(color))) log.push('colour ' + color); } };
  const state = { depth: 0, texts: [], fonts: [], scales: [], calls: 0, trail: 0, placed: [] };
  const size = () => parseFloat((String(target.font).match(/([\d.]+)px/) || [0, 10])[1]);
  let at = { x: 0, y: 0, k: 1, turned: false }; const kept = [], copied = new Map();
  const target = {
    measureText: text => ({ width: String(text).length * size() * 0.5 }), // about the average for system-ui
    setTransform(k, b, c, d, x, y) { at = { x: x || 0, y: y || 0, k: typeof k === 'number' ? k : 1, turned: false }; },
    translate(x, y) { numbers('translate', [x, y]); at = { ...at, x: at.x + x * at.k, y: at.y + y * at.k }; },
    rotate(a) { numbers('rotate', [a]); if (a) at = { ...at, turned: true }; },
    createLinearGradient: (...args) => { numbers('createLinearGradient', args); return gradient; },
    createRadialGradient: (...args) => { numbers('createRadialGradient', args); if (args[2] < 0 || args[5] < 0) log.push('negative radius in gradient'); return gradient; },
    createPattern: () => null,
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    save() { state.depth += 1; kept.push(at); },
    restore() { state.depth -= 1; at = kept.pop() || at; if (state.depth < 0) log.push('restore without save'); },
    scale(x, y) { numbers('scale', [x, y]); state.scales.push(x); at = { ...at, k: at.k * x, turned: at.turned || x !== y }; },
    fillText(text, x, y) { numbers('fillText', [x, y]); state.texts.push(String(text)); state.fonts.push(size()); place(String(text), x, y); if (/NaN|undefined|null/.test(String(text))) log.push('text ' + text); }
  };
  function place(text, x, y) {
    if (!canvas || at.turned || !text.trim()) return;
    const w = target.measureText(text).width, left = target.textAlign === 'center' ? x - w / 2 : target.textAlign === 'right' ? x - w : x, box = { text, k: at.k };
    box.x0 = at.x + left * at.k; box.x1 = box.x0 + w * at.k; box.y1 = at.y + y * at.k; box.y0 = box.y1 - size() * 0.72 * at.k; box.off = box.x0 < -1 || box.y0 < -1 || box.x1 > canvas.width + 1 || box.y1 > canvas.height + 1;
    state.placed.push(box);
  }
  function numbers(name, args) {
    state.calls += 1; // two different pictures never add up to the same trail: every length counts, and every ready-made picture that is copied in
    for (const a of args) { if (typeof a === 'number' && a) state.trail += Math.abs(a); else if (a && typeof a === 'object' && !Array.isArray(a)) { if (!copied.has(a)) copied.set(a, (copied.size + 1) / 7); state.trail += copied.get(a); } }
    if (args.some(a => typeof a === 'number' && !Number.isFinite(a))) log.push(name + '(' + args.join(', ') + ')');
    if ((name === 'arc' && args[2] < 0) || (name === 'ellipse' && (args[2] < 0 || args[3] < 0))) log.push('negative radius in ' + name);
  }
  const context = new Proxy(target, {
    get: (t, key) => key in t ? t[key] : (t[key] = (...args) => numbers(String(key), args)),
    set: (t, key, value) => { if (/Style$/.test(String(key)) && typeof value === 'string' && /NaN|undefined/.test(value)) log.push(String(key) + ' ' + value); t[key] = value; return true; }
  });
  return { context, state };
}

const colony = (patch = {}) => ({
  viewMode: 'beekeeper', beeView: 'scene', day: 40, tutorialDone: true, autoAdvance: false, soundOn: false,
  queenHealth: 88, workers: 28000, honey: 42, syrup: 0, pollen: 18, brood: 9000, morale: 78, varroaLevel: 6,
  habitat: 70, supersAdded: 1, actionPoints: 3, colonySurvived: true, ...patch
});

// Pairs of labels printed through each other, and labels cut off by the edge of the stage.
function clashes(boxes) {
  const out = boxes.filter(b => b.off).map(b => 'cut off: ' + b.text);
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => {
    if (a.text !== b.text && Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 3 * a.k && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1.5 * a.k) out.push(a.text + ' × ' + b.text);
  }));
  return out;
}

const START = 1.8e12;
// Mounts the tool with a hand-cranked frame loop, so a test sees every draw error the app would log.
async function drive(states, { width = 1000, height = 540, frames = 3, cannotPaint = '', themes = [], tick = 0 } = {}) { // themes and frames: one per state, so the look can change while the page stays open; tick: milliseconds the clocks move per frame
  const log = [], errors = [], stage = {}, { context, state } = checkingContext(log, stage), sprites = checkingContext(log);
  let queue = [], now = 0, clock = START, setData, setTheme;
  if (tick) { vi.spyOn(Date, 'now').mockImplementation(() => clock); vi.spyOn(performance, 'now').mockImplementation(() => clock - START); }
  vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(function() {
    if (cannotPaint && (this.getRootNode().host || this).matches(cannotPaint)) return null; // pictures paint inside a closed shadow root
    if (!this.matches('[data-beehive-canvas],[data-beehive-queen-canvas]')) return sprites.context;
    Object.defineProperties(stage, { width: { configurable: true, get: () => this.width }, height: { configurable: true, get: () => this.height } });
    return context;
  });
  vi.spyOn(window.HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);
  vi.spyOn(window.HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(height);
  vi.spyOn(console, 'error').mockImplementation((...args) => { if (String(args[0]).includes('draw error')) errors.push(String(args[1] && args[1].message || args[1])); });
  vi.stubGlobal('requestAnimationFrame', callback => { queue.push(callback); return queue.length; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host);
  function App() {
    const [data, set] = React.useState({ beehive: colony(states[0]) }), [theme, dress] = React.useState(themes[0] || {}); setData = set; setTheme = dress;
    return config.render(makeCtx({ toolData: data, setToolData: set, ...theme }));
  }
  await act(async () => { root.render(React.createElement(App)); await Promise.resolve(); });
  const seen = [], laid = [];
  for (const [turn, patch] of states.entries()) {
    await act(async () => { setData({ beehive: colony(patch) }); setTheme(themes[turn] || {}); await Promise.resolve(); });
    state.texts = []; sprites.state.texts = [];
    for (let i = 0; i < (frames[turn] || frames); i++) { state.placed = []; now += 16.7; clock += tick; const run = queue; queue = []; act(() => run.forEach(callback => callback(now))); }
    seen.push(state.texts.concat(sprites.state.texts)); // the hive's name plate is a sprite
    laid.push(state.placed.slice());
  }
  return { log, errors, state, seen, laid, sprites: sprites.state };
}

describe('scene layout and click zones', () => {
  const sizes = [[1027, 540], [949, 461], [700, 460], [500, 300], [347, 506], [1920, 1080]];
  it('keeps the hive, its supers and the beekeeper on the stage at every size', () => {
    for (const [w, h] of sizes) for (const supers of [0, 1, 2]) {
      const g = BH.bhSceneLayout(w, h, supers), at = w + 'x' + h + ' supers ' + supers;
      expect(g.hiveX, at).toBeGreaterThanOrEqual(0);
      expect(g.hiveY - g.superH - g.lidH, at).toBeGreaterThan(0);
      expect(g.ground, at).toBeLessThan(h);
      expect(g.keeperX, at).toBeLessThan(w);
      expect(g.hiveX + g.hiveW, at).toBeLessThan(g.meadowX0);
    }
  });
  it('names the thing that is drawn under the pointer', () => {
    for (const [w, h] of sizes) for (const supers of [0, 1, 2]) {
      const g = BH.bhSceneLayout(w, h, supers), at = w + 'x' + h + ' supers ' + supers;
      expect(BH.bhSceneZoneAt(w, h, supers, g.hiveX + g.hiveW / 2, g.hiveY + g.hiveH / 2), at).toBe('hive');
      if (supers) expect(BH.bhSceneZoneAt(w, h, supers, g.hiveX + g.hiveW / 2, g.hiveY - g.superH + 3), at + ' super').toBe('hive');
      expect(BH.bhSceneZoneAt(w, h, supers, g.keeperX, g.keeperGround - g.keeperH / 2), at).toBe('beekeeper');
      expect(BH.bhSceneZoneAt(w, h, supers, g.meadowX0 + (g.keeperX - g.meadowX0) * 0.4, h * 0.92), at).toBe('meadow');
      expect(BH.bhSceneZoneAt(w, h, supers, w * 0.6, 4), at + ' sky').toBe(null);
    }
  });
});

describe('the comb and the meadow read the colony', () => {
  it('fills with stores and brood, and empties without a queen', () => {
    const rich = BH.bhSceneCombState({ honey: 60, brood: 12000, pollen: 30, queenHealth: 100 });
    const poor = BH.bhSceneCombState({ honey: 6, brood: 800, pollen: 2, queenHealth: 0 });
    expect(rich.honeyFill).toBe(1); expect(rich.broodFill).toBe(1); expect(poor.layingRate).toBe(0);
    for (const key of ['honeyFill', 'broodFill', 'pollenLevel']) expect(poor[key], key).toBeLessThan(rich[key]);
    const broken = BH.bhSceneCombState({ honey: NaN, brood: undefined });
    for (const value of Object.values(broken)) expect(Number.isFinite(value)).toBe(true);
  });
  it('blooms more with better habitat, less in dearth, and not at all in winter', () => {
    const bloom = patch => BH.bhSceneBloom({ habitat: 70, gardenBonus: 0, season: 1, inDearth: false, ...patch });
    expect(bloom({ habitat: 90 })).toBeGreaterThan(bloom({ habitat: 20 }));
    expect(bloom({ inDearth: true })).toBeLessThan(bloom({}));
    expect(bloom({ season: 3 })).toBe(0);
  });
});

describe('the live scene draws without errors', () => {
  const seasons = [12, 44, 75, 105];
  it('in every season, with the homestead props off and on', async () => {
    const run = await drive(seasons.flatMap(day => [{ day }, { day, calmScene: false }]));
    expect(run.errors).toEqual([]);
    expect(run.log).toEqual([]);
    expect(run.state.depth).toBe(0);
    expect(run.state.calls).toBeGreaterThan(1000);
  });
  it('through weather, a swarm, a failing colony, a new queen and every yard addition', async () => {
    const event = id => ({ activeEvent: { id, name: id } });
    const run = await drive([
      event('flood'), event('late_frost'), event('heatwave'), event('swarm'),
      { inDearth: true, honey: 6, workers: 6000, brood: 900, varroaLevel: 60, queenHealth: 20, morale: 15 },
      { workers: 0, brood: 0, honey: 0, pollen: 0, queenHealth: 0 },
      { queenTransition: { kind: 'requeen', daysRemaining: 3, pendingHealth: 90 } },
      { queenTransition: { kind: 'supersedure', daysRemaining: 9, pendingHealth: 80 } },
      { waterStation: true, beeHotel: true, noSpraySign: true, syrup: 12, supersAdded: 2 },
      { day: 105, winterized: true }
    ]);
    expect(run.errors).toEqual([]);
    expect(run.log).toEqual([]);
    expect(run.state.depth).toBe(0);
  });
  it('for each beekeeper action, frozen at its clearest moment when motion is paused', async () => {
    const actions = ['inspect', 'treat', 'super', 'harvest', 'feed', 'requeen', 'smoke', 'hygiene', 'split', 'winterize', 'plant'];
    const run = await drive(actions.map(type => ({ motionPaused: true, bkAnim: { type, caption: type, emoji: '', startedAt: Date.now(), duration: 60000 } })), { frames: 1 });
    expect(run.errors).toEqual([]);
    expect(run.log).toEqual([]);
  });
  it('labels the stores, and warns in words when they fall below the reserve', async () => {
    const run = await drive([{ honey: 42 }, { honey: 5 }, { day: 105, honey: 60 }, { workers: 0, brood: 0 }]);
    expect(run.seen[0]).toContain('Honey 42 lb');
    expect(run.seen[0]).toContain('Waggle dance');
    expect(run.seen[1]).toContain('Honey 5 lb: below reserve');
    expect(run.seen[2]).toContain('Winter cluster, warm core');
    expect(run.seen[3]).not.toContain('Waggle dance');
  });
  it('keeps the reading box off phone stages, where the same readings sit just above', async () => {
    const wide = await drive([{}]); act(() => root.unmount()); host.remove(); root = null; vi.restoreAllMocks(); vi.unstubAllGlobals();
    const phone = await drive([{}], { width: 347, height: 506 });
    expect(wide.seen[0].some(text => text.includes('28,000 workers'))).toBe(true);
    expect(phone.seen[0].some(text => text.includes('28,000 workers'))).toBe(false);
    expect(phone.errors).toEqual([]);
    expect(phone.log).toEqual([]);
  });
});

describe('each beekeeping job is played as real work', () => {
  const jobs = ['smoke', 'inspect', 'treat oxalic', 'treat formic', 'treat thymol', 'treat sugar_dust', 'treat drone_trap', 'treat', 'hygiene', 'super', 'harvest', 'feed', 'requeen', 'split', 'winterize', 'install', 'plant'].map(name => name.split(' '));
  const play = ([type, detail], i, patch) => ({ ...patch, bkAnim: { type, detail, caption: 'Job ' + type, emoji: '', startedAt: START + i * 7000, duration: 5000, token: i + 1 } });
  it.each([['summer', { day: 40, supersAdded: 1 }], ['winter, two boxes', { day: 105, supersAdded: 2, calmScene: false }], ['rain on a phone', { day: 12, supersAdded: 0, activeEvent: { id: 'flood', name: 'flood' } }, { width: 347, height: 506 }]])('from the first step to the last, cleanly: %s', async (_name, patch, size) => {
    const run = await drive(jobs.map((job, i) => play(job, i, patch)), { ...size, frames: 20, tick: 350 });
    expect(run.errors).toEqual([]);
    expect(run.log).toEqual([]);
    expect(run.state.depth).toBe(0);
    jobs.forEach(([type], i) => expect(run.seen[i].join(' '), type).toContain('Job ' + type)); // says what is being done while it is done
  }, 90000);
  it('walks over, opens the hive only for work inside, closes it again and walks back', () => {
    const { job } = BH.bhCreateApiaryPainter(), at = (type, share, detail, still, winter) => job({ type, detail, startedAt: 1000, duration: 5000 }, 1000 + 6500 * share, still, winter);
    const inside = ['inspect', 'super', 'harvest', 'requeen', 'split'], outside = ['smoke', 'winterize', 'plant'];
    for (const type of inside.concat(outside)) {
      const steps = Array.from({ length: 100 }, (_, i) => at(type, i / 100));
      expect(steps[0].near, type).toBe(0); expect(steps[99].near, type).toBeLessThan(0.05); expect(at(type, 0.5).near, type).toBe(1);
      expect(steps[0].open, type).toBe(0); expect(steps[99].open, type).toBe(0); // never leaves an open hive behind
      expect(Math.max(...steps.map(step => step.open)) > 0.99, type + ' opens the hive').toBe(inside.includes(type));
      for (let i = 1; i < 100; i++) expect(Math.abs(steps[i].near - steps[i - 1].near), type + ' step ' + i).toBeLessThan(0.12); // no jump
    }
    expect(at('inspect', 1)).toBeNull(); expect(job(null, 1000)).toBeNull(); expect(job({ type: 'inspect' }, 1000)).toBeNull();
    expect(at('inspect', 0.02, null, true)).toMatchObject({ stage: 'perform', p: 0.5, near: 1 }); // a paused scene shows the job half done
    expect(at('inspect', 0.5).lift).toBeGreaterThan(0.9); expect(at('inspect', 0.5, null, false, true).lift).toBe(0); // no brood frame is lifted out in winter
  });
  it('waits for daylight: a job begun at night is done by day', async () => {
    const night = texts => texts.some(text => text.includes('Night: foragers are home'));
    const run = await drive([{ beeView: 'physics' }, {}, play(['inspect'], 0, {})].map((state, i) => i < 2 ? state : { ...state, bkAnim: { ...state.bkAnim, startedAt: START + 1162 * 350 } }), { frames: [1160, 2, 16], tick: 350 });
    expect(run.errors).toEqual([]);
    expect(night(run.seen[1]), 'night before the job').toBe(true);
    expect(run.seen[2].join(' ')).toContain('Job inspect');
    expect(night(run.laid[2].map(box => box.text)), 'night when the job is done').toBe(false);
  });
});

describe('a paused scene', () => {
  it('repaints when the worker route is switched off, and names a renamed hive', async () => {
    const still = { motionPaused: true }, run = await drive([{ ...still, day: 12 }, still, { ...still, discoveryRoutes: false }, still, { ...still, colonyName: 'Clover' }], { frames: 1 });
    const route = texts => texts.some(text => text.includes('worker route schematic'));
    expect(run.seen.map(texts => texts.length > 0)).toEqual([false, true, true, true, true]);
    expect(run.seen.map(route)).toEqual([false, true, false, true, true]);
    expect(run.seen[4]).toContain('Clover');
  });
});

describe('scene choices', () => {
  it('leads with the hive: homestead props are opt-in, and one click brings them back', () => {
    const toggle = state => renderTool('beehive', { beehive: colony(state) }).match(/<button[^>]*data-beehive-homestead-toggle="true"[^>]*>/)[0];
    expect(toggle({})).toContain('aria-pressed="false"');
    expect(toggle({ calmScene: false })).toContain('aria-pressed="true"');
  });
  it('draws the worker route from the hive itself, not from an overlay with fixed points', () => {
    expect(SRC).toContain('_painter.route(c, env');
    expect(SRC).not.toContain('bee-discovery-routes');
  });
});

describe('science diagrams', () => {
  const views = ['anatomy', 'physics', 'lifecycle', 'honey', 'waggle', 'thermo', 'castes', 'pheromones', 'threats', 'pollination', 'equipment', 'native', 'cognition', 'vision', 'propolis', 'stingers', 'buzz'];
  it.each([[1400, 900], [1027, 540], [860, 506]])('draw cleanly at %i by %i: no errors, no label through another or past the edge, and the stage handed back', async (width, height) => {
    const run = await drive(views.map(beeView => ({ beeView })).concat([{ beeView: 'scene' }]), { width, height, frames: 2 });
    expect(run.errors).toEqual([]);
    expect(run.log).toEqual([]);
    expect(run.state.depth).toBe(0);
    const laid = run.laid.slice(0, views.length);
    expect(laid.map((boxes, i) => [views[i], ...clashes(boxes)]).filter(row => row.length > 1).map(row => row.join(' | '))).toEqual([]);
    expect(Math.min(...laid.map(boxes => boxes.length))).toBeGreaterThan(8); // the check saw the labels
  }, 90000);
  it('leave the pollination diagram to its own phone layout, at full size', async () => {
    const run = await drive([{ beeView: 'pollination' }], { width: 347, height: 506, frames: 2 });
    expect(run.seen[0].join(' ')).toContain('Trace a flower visit');
    expect(Math.min(...run.state.fonts.slice(-run.seen[0].length))).toBeGreaterThanOrEqual(12);
    const others = run.state.scales.slice();
    act(() => root.unmount()); host.remove(); root = null; vi.restoreAllMocks(); vi.unstubAllGlobals();
    expect(others).not.toContain(0.75);
    expect((await drive([{ beeView: 'castes' }], { width: 347, height: 506, frames: 2 })).state.scales).toContain(0.75);
  });
  it('point the life cycle from egg to adult', () => {
    const arrow = SRC.match(/if \(si < 3\) dgArrow\(stX \+ sW \/ 2 - (\d+), stY, stX \+ sW \/ 2 \+ (\d+), stY/);
    expect(arrow, 'arrow between stages').toBeTruthy(); // from the left stage to the right one
    expect(SRC).toContain('function dgArrow(x0, y0, x1, y1, w, col) { var a = Math.atan2(y1 - y0, x1 - x0)');
  });
  it('draw the two flicker rates to one scale', () => {
    expect(SRC).toContain("[['You: 60 Hz', 60, '#60a5fa', -0.30], ['Bee: 200 Hz', 200, '#facc15', 0.36]]");
    expect(SRC).toContain('dgBox(bx0, y, bw * b[1] / 200, 9, 4.5)');
  });
  it('give the worker sting its measured length', async () => {
    const run = await drive([{ beeView: 'stingers' }], { width: 1027, height: 540, frames: 2 }), text = run.seen[0].join(' ');
    expect(text).toContain('about 2.5 mm');
    expect(text).not.toContain('0.6 mm');
  });
});

describe('the Colony Network board', () => {
  const comb = [['brood', .25, .5, 2], ['honey', .14, .35, 3], ['pollen', .38, .38, 1], ['guard', .42, .72, 2], ['nursery', .12, .74, 1]].map(([type, x, y, level]) => ({ type, x, y, level }));
  const rival = patch => ({ name: 'Thistle Crown', health: 80, strength: 50, stores: 40, structures: 5, pressure: 20, intel: 0, doctrine: 'balanced', posture: 'forage', ...patch });
  const threats = [{ type: 'wasp', icon: '🐝', label: 'Wasp Raid', strength: 40, hp: 38, maxHp: 40 }, { type: 'mouse', icon: '🐁', label: 'Mouse', strength: 30, hp: 9, maxHp: 30 }, { type: 'bear', icon: '🐻', label: 'Black Bear', strength: 80, hp: 60, maxHp: 80 }];
  const board = patch => ({ viewMode: 'queen', queen: { active: true, paused: false, day: 9, score: 140, phase: 'build', pheromones: { qmp: 82, alarm: 0, nasonov: 50, brood: 40 }, structures: comb, ...patch } });
  const states = [
    board({ day: 3 }), board({ day: 14, threats, phase: 'swarm', pheromones: { qmp: 20, alarm: 80, nasonov: 60, brood: 40 }, rival: rival({ pressure: 80, posture: 'assault', intel: 2 }) }),
    board({ day: 21, buildMode: 'honey', rival: rival({ posture: 'expand', structures: 8 }) }), board({ day: 33, rival: rival({ stores: 0, posture: 'cluster' }) }), board({ day: 33, paused: true })
  ];
  it('draws every season, threat and build state cleanly, on a laptop and on a phone', async () => {
    for (const size of [{ width: 862, height: 469 }, { width: 347, height: 379 }, { width: 278, height: 340 }]) {
      const run = await drive(states, { ...size, frames: 3 }), at = size.width + ' wide';
      expect(run.errors, at).toEqual([]);
      expect(run.log, at).toEqual([]);
      expect(run.state.depth, at).toBe(0);
      expect(run.laid.flatMap(boxes => boxes.filter(b => b.off).map(b => b.text)), at).toEqual([]);
      expect(run.seen[0].join(' '), at).toMatch(/QMP.*Alarm.*Nasonov.*Brood/);
      act(() => root.unmount()); host.remove(); root = null; vi.restoreAllMocks(); vi.unstubAllGlobals();
    }
  });
  it('names each threat and warns when the queen signal is low', async () => {
    const run = await drive([states[1], states[0]], { width: 862, height: 469 });
    const text = run.seen[0].join(' ');
    for (const th of threats) expect(text).toContain(th.label);
    expect(text).toContain('SWARM RISK');
    expect(run.seen[1].join(' ')).not.toContain('SWARM RISK');
  });
  it('keeps the paused board bright enough to plan on', () => {
    const dim = SRC.match(/\[data-rts-state="paused"\] canvas \{ filter:saturate\(([\d.]+)\) brightness\(([\d.]+)\)/);
    expect(Math.min(+dim[1], +dim[2])).toBeGreaterThanOrEqual(0.9);
  });
});

describe('the painted comb', () => {
  const roles = ['honey', 'pollen', 'open_brood', 'capped_brood', 'drone_brood', 'empty', 'foundation'], cells = [];
  for (let row = 0; row < 11; row++) for (let col = 0; col < 21; col++) cells.push({ row, col, role: roles[(row * 3 + col) % roles.length] });
  const whole = { x: 0, y: 0, w: 610, h: 325 }, close = { x: 210, y: 90, w: 120, h: 90 };
  const stages = () => [...host.querySelectorAll('.bee-comb-stage')];
  it('draws every kind of cell cleanly, for the whole frame and close up, with marks and without', () => {
    const log = [], { context, state } = checkingContext(log);
    vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => context);
    for (const [view, k] of [[whole, 1.9], [close, 6]]) for (const marks of [null, { dy: 0, s: 1 }]) BH.bhPaintStudyComb(context, view, k, cells, marks);
    expect(log).toEqual([]);
    expect(state.depth).toBe(0);
    expect(state.calls).toBeGreaterThan(5000);
  });
  it('lies under the drawn frame, which keeps the cells, names and clicks', async () => {
    const run = await drive([{ show3dHive: true, hive3dFrame: 2 }]);
    expect(stages().length).toBeGreaterThan(0);
    for (const stage of stages()) {
      const art = stage.previousElementSibling;
      expect(art.matches('[data-bee-comb-art][data-comb-painted="true"][aria-hidden="true"]')).toBe(true);
      expect(stage.tagName.toLowerCase()).toBe('svg');
    }
    expect(run.log).toEqual([]);
    expect(run.sprites.depth).toBe(0);
  });
  it('gives way to the flat drawing where it cannot paint', async () => {
    await drive([{ show3dHive: true, hive3dFrame: 2 }], { cannotPaint: '[data-bee-comb-art]' });
    expect(stages().length).toBeGreaterThan(0);
    expect(host.querySelector('[data-comb-painted]')).toBeNull();
    for (const stage of stages()) expect(stage.querySelectorAll('.bee-interior-cell polygon').length).toBeGreaterThan(6);
    expect(SRC).toContain('.bee-comb-art[data-comb-painted] + .bee-comb-stage .bee-interior-cell polygon { fill:transparent;'); // only after a painting do the flat cells hide
  });
  it('leaves the drawing a direct part of its figure, and takes no height itself, so both drawings of a pair stay level', async () => {
    await drive([{ show3dHive: true, hive3dFrame: 2 }]);
    for (const stage of stages()) expect(stage.parentNode.tagName).toBe('FIGURE');
    expect(SRC).toMatch(/\.bee-comb-art \{ display:none; flex:0 0 auto; height:0; /);
    expect(SRC).toContain('.bee-interior-figure > .bee-comb-art[data-comb-painted] + .bee-comb-stage { margin-top:0; background:none; }');
    // The close-up and its painting share one width; a different one would shift the cells under the marks
    const width = rule => SRC.split('.bee-interior-lens .bee-interior-figure > ' + rule + ' {')[1].match(/max-width:(\d+)px/)[1];
    expect(width('.bee-comb-art')).toBe(width('svg'));
  });
  it('can be read without its marks, and says so', async () => {
    await drive([{ show3dHive: true, hive3dFrame: 2 }]);
    const box = host.querySelector('[data-interior-marks-toggle]'), hint = () => host.querySelector('[data-interior-marks-hint]').textContent;
    expect(box.checked).toBe(true);
    expect(box.closest('label').textContent).toBe('Show marks and highlights');
    expect(stages().every(stage => stage.getAttribute('data-comb-marks') === 'on')).toBe(true);
    const marked = hint();
    await act(async () => { box.click(); });
    expect(stages().every(stage => stage.getAttribute('data-comb-marks') === 'off')).toBe(true);
    expect(hint()).not.toBe(marked);
    expect(SRC).toContain('.bee-comb-stage[data-comb-marks="off"] .bee-interior-mark { display:none; }');
  });
});

const named = (prefix, names) => names.split(' ').map(name => prefix + name);
const INSPECTOR = [].concat(
  named('job_', 'nurse builder guard forager scout undertaker fanner'), named('step_', 'collect enzyme transfer evaporate cap'), named('caste_', 'queen worker drone'), named('stage_', 'egg larva pupa pupa:queen pupa:worker pupa:drone'),
  named('insp_', 'lifepath days:queen days:worker days:drone dance:0 dance:75 dance:340 meadow:0 meadow:75 meadow:340 direction distance warm cluster:ok cluster:risk cold hot scent anatomy:0 anatomy:1'), named('pher_', 'queen alarm nasonov brood foot'),
  named('part_', 'eye ocelli antenna proboscis mandible wings muscle legs basket crop wax nasonov sting spiracle'), named('bee_', 'mason leafcutter bumble sweat squash miner carpenter'), named('nest_', 'ground stem buzz'),
  named('bloom_', 'maple crocus dandelion fruit clover blueberry locust lavender borage milkweed sunflower buckwheat goldenrod aster witchhazel'));
const STOCKS = 'italian carniolan russian buckfast saskatraz'.split(' '), SITES = 'meadow forest_edge urban coastal mountain'.split(' ');
const TREATMENTS = named('ipm_', 'oxalic formic thymol sugar_dust drone_trap');
const ACTIONS = named('act_', 'smoke_hive inspect varroa_treatment hive_hygiene add_super harvest_honey feed_bees requeen split_colony winterize').concat(named('eco_', 'plant_wildflowers reduce_mowing water_station ban_pesticides build_hotel report_ccd'));

describe('the pictures on the science cards', () => {
  const ids = ['scene', 'lifecycle', 'honey', 'thermo', 'castes', 'anatomy', 'cognition', 'vision', 'stingers', 'buzz', 'physics', 'waggle', 'pheromones', 'pollination', 'native', 'threats', 'propolis', 'equipment', 'role_beekeeper', 'role_queen', 'role_drone', 'flight_route', 'two_nests'].concat(ACTIONS, STOCKS.map(id => 'stock_' + id), SITES.map(id => 'site_' + id));
  it.each([[400, 104], [309, 104], [246, 84], [191, 84], [100, 166], [74, 190]])('paint cleanly at %i by %i, a different one for each view', (width, height) => {
    const log = [], { context, state } = checkingContext(log), looks = {};
    vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => context);
    BH.bhPaintViewThumb(context, 'scene', width, height, 2); // warms the shared sprites, so the counts below compare
    for (const id of ids) {
      const from = state.calls; BH.bhPaintViewThumb(context, id, width, height, 2); looks[id] = state.calls - from;
      expect(log, id).toEqual([]);
      expect(state.depth, id).toBe(0);
      expect(looks[id], id).toBeGreaterThan(12); // few calls, because a shared bee or flower is painted once and copied
      if (id !== 'scene') expect(looks[id], id + ' is not the stand-in').not.toBe(looks.scene);
    }
  });
  // A card that grew when its picture is painted would push the page away under the reader: after a jump down the page, a click landed beside its button.
  it.each([['comes near', waiting => waiting.forEach(watcher => watcher.callback([{ isIntersecting: true }]))], ['prints the page', () => window.dispatchEvent(new window.Event('beforeprint'))]])('wait until the reader %s when they are far down the page, but keep their place from the start', async (when, arrive) => {
    const watchers = [], place = { x: 0, y: 5000, left: 0, top: 5000, right: 100, bottom: 5100, width: 100, height: 100 }, count = state => host.querySelectorAll('[data-thumb-painted="' + state + '"]').length;
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    vi.stubGlobal('IntersectionObserver', class { constructor(callback) { this.callback = callback; this.seats = []; watchers.push(this); } observe(seat) { this.seats.push(seat); } unobserve() {} disconnect() { this.off = true; } });
    vi.spyOn(window.Element.prototype, 'getBoundingClientRect').mockReturnValue(place);
    await drive([{}]); const pictures = host.querySelectorAll('[data-bee-thumb]').length, waiting = watchers.filter(watcher => watcher.seats.some(seat => seat.matches('[data-bee-thumb]')));
    expect(waiting.length).toBe(pictures); expect(count('true')).toBe(0); expect(count('soon')).toBe(pictures);
    waiting.forEach(watcher => watcher.callback([{ isIntersecting: false }])); await Promise.resolve(); expect(count('true')).toBe(0);
    arrive(waiting); await Promise.resolve(); expect(count('true')).toBe(pictures); expect(count('soon')).toBe(0);
    expect(waiting.every(watcher => watcher.off)).toBe(true);
  });
  // Painted a moment later, each one pushed the words beside it aside while the reader was already looking.
  it('are ready before the page is shown: every size is read first, then all are painted', async () => {
    const order = [], { context } = checkingContext([]); let ready = null;
    vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
    const mark = window.Element.prototype.setAttribute; vi.spyOn(window.Element.prototype, 'setAttribute').mockImplementation(function(name, value) { if (name === 'data-thumb-painted' && value === 'true') order.push('paint'); return mark.call(this, name, value); });
    vi.spyOn(window.HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function() { if (this.matches('[data-bee-thumb],figure')) order.push('size'); return 640; });
    vi.spyOn(window.HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(110);
    host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host);
    function App() {
      React.useLayoutEffect(() => { Promise.resolve().then(() => { ready = [host.querySelectorAll('[data-bee-thumb]').length, host.querySelectorAll('[data-thumb-painted="true"]').length]; }); }, []); // no timer and no frame lies between: the browser has not shown the page yet
      return config.render(makeCtx({ toolData: { beehive: colony({ show3dHive: true, hive3dFrame: 2 }) } }));
    }
    await act(async () => { root.render(React.createElement(App)); });
    expect(ready[0]).toBeGreaterThanOrEqual(8); expect(ready[1]).toBe(ready[0]);
    const first = order.findIndex(step => step === 'paint'); expect(first).toBeGreaterThanOrEqual(ready[0]); // the pictures and the comb
    expect(order.slice(first, first + ready[0])).toEqual(Array(ready[0]).fill('paint'));
  });
  it('stay out of the way of screen readers and of the card’s own words', async () => {
    const run = await drive([{}]), pictures = [...host.querySelectorAll('[data-bee-thumb]')];
    expect(pictures.length).toBeGreaterThanOrEqual(8);
    for (const picture of pictures) {
      expect(picture.getAttribute('aria-hidden')).toBe('true');
      expect(ids).toContain(picture.getAttribute('data-bee-thumb'));
      expect(picture.parentNode.getAttribute('data-thumb-painted')).toBe('true');
    }
    expect(run.log).toEqual([]);
  });
  it('leave the earlier drawing in place where they cannot paint, and are not used in high contrast', async () => {
    await drive([{}], { cannotPaint: '[data-bee-thumb]' });
    expect(host.querySelectorAll('[data-thumb-painted]')).toHaveLength(0);
    expect(host.querySelectorAll('.bee-science-card-diagram').length).toBeGreaterThan(0);
    expect(renderTool('beehive', { beehive: colony() })).toContain('data-bee-thumb=');
    expect(renderTool('beehive', { beehive: colony() }, { isContrast: true })).not.toContain('data-bee-thumb=');
  });
  // The lab sends controller keys to the first canvas in the tool. A picture on a card would send them to the card.
  it('never stand in for the canvas a page lookup is after', async () => {
    await drive([{ show3dHive: true, hive3dFrame: 2 }]);
    expect(host.querySelectorAll('[data-thumb-painted],[data-comb-painted]').length).toBeGreaterThan(5);
    expect(host.querySelector('canvas').matches('[data-beehive-canvas]')).toBe(true);
    expect([...host.querySelectorAll('canvas')].every(canvas => !canvas.closest('button,.bee-comb-stage,.bee-thumb-stage'))).toBe(true);
    expect(host.querySelectorAll('[data-beehive-3d-bay="hive"] canvas').length).toBeLessThanOrEqual(1);
  });
  it('hand the place back when the theme changes to high contrast while the page is open', async () => {
    const start = { viewMode: 'queen' }, flags = () => host.querySelectorAll('[data-thumb-painted]').length;
    await drive([start], {}); const painted = flags(); expect(painted).toBeGreaterThan(3);
    act(() => root.unmount()); host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals();
    await drive([start, start], { themes: [{}, { isContrast: true }] });
    expect(flags()).toBe(0); // a flag left behind would hide the plain drawing
    expect(host.querySelector('.bee-start-art [data-bee-thumb]')).toBeNull(); expect(host.querySelector('.bee-start-art').textContent).toBe('\u{1F451}');
    act(() => root.unmount()); host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals();
    await drive([start, start], { themes: [{ isContrast: true }, {}] });
    expect(flags()).toBe(painted);
  });
});

describe('the pictures in the Hive Inspector and the treatment list', () => {
  const LAYERS = ['roles', 'honey_chem', 'lifecycle', 'waggle', 'temperature', 'pheromones', 'anatomy', 'native', 'bloom'], LESSON = ['insp_dance', 'insp_meadow', 'insp_anatomy'];
  const page = (patch, ctx) => { const el = document.createElement('div'); el.innerHTML = renderTool('beehive', { beehive: colony(patch) }, ctx); return el; };
  const layer = (inspectLayer, patch, ctx) => page({ showInspect: true, inspectLayer, ...patch }, ctx).querySelector('[data-beehive-inspector]');
  const shown = el => [...el.querySelectorAll('[data-bee-thumb]')].map(picture => picture.getAttribute('data-bee-thumb'));
  it.each([[320, 150], [96, 96], [44, 44], [30, 30], [150, 260], [620, 90]])('paint cleanly at %i by %i, each one its own', (width, height) => {
    const log = [], { context, state } = checkingContext(log), trails = new Map();
    vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => context);
    for (const round of [0, 1]) for (const id of ['scene'].concat(INSPECTOR, TREATMENTS)) { // the second round compares: by then the shared sprites are painted
      const from = state.trail; BH.bhPaintViewThumb(context, id, width, height, 2); if (round) trails.set(id, (state.trail - from).toFixed(1));
      expect(log, id).toEqual([]);
      expect(state.depth, id).toBe(0);
    }
    const twins = [...trails.keys()].filter(id => [...trails.keys()].some(other => other !== id && trails.get(other) === trails.get(id)));
    expect(twins.filter(id => !/^stage_pupa/.test(id))).toEqual([]); // a picture that is missing would be the stand-in scene
  });
  it('are all on their pages, and nothing else is', () => {
    const seen = new Set(LAYERS.flatMap(id => shown(layer(id))).concat(shown(layer('temperature', { day: 105, workers: 20000 })), shown(layer('temperature', { day: 105, workers: 3000 })), shown(layer('anatomy', { pollen: 0 })), shown(page({ showTreatModal: true }).querySelector('.bee-ipm-list'))));
    const plain = id => id.replace(/^(insp_dance|insp_meadow):.*/, '$1'), known = new Set(INSPECTOR.concat(TREATMENTS).map(plain));
    expect([...seen].map(plain).filter(id => !known.has(id))).toEqual([]);
    expect([...known].filter(id => ![...seen].map(plain).includes(id) && !['stage_pupa'].includes(id))).toEqual([]);
  });
  it('leave every word on the page as real text that keeps its size on a phone', () => {
    for (const id of LAYERS) for (const ctx of [{}, { isContrast: true }]) {
      const el = layer(id, {}, ctx); expect([...el.querySelectorAll('svg text')].map(text => text.textContent), id).toEqual([]);
      for (const plate of el.querySelectorAll('.bee-insp-plate')) { expect(plate.getAttribute('role'), id).toBe('img'); expect(plate.getAttribute('aria-label').length, id).toBeGreaterThan(20); }
      for (const picture of el.querySelectorAll('.bee-thumb-stage')) expect(picture.getAttribute('aria-hidden'), id).toBe('true');
    }
    expect(LAYERS.filter(id => layer(id).querySelector('.bee-insp-plate')).length).toBeGreaterThanOrEqual(8);
  });
  it('step back in high contrast, except where the picture is the lesson', () => {
    const seen = LAYERS.flatMap(id => shown(layer(id, {}, { isContrast: true }))).map(id => id.split(':')[0]);
    expect([...new Set(seen)].sort()).toEqual(LESSON.slice().sort());
    const list = page({ showTreatModal: true }, { isContrast: true }).querySelector('.bee-ipm-list'); expect(shown(list)).toEqual([]);
  });
  it('turn the dance and the meadow by the same angle as the words say', () => {
    for (const day of [40, 44, 75]) { const el = layer('waggle', { day }), angle = el.querySelector('[data-waggle-angle]').getAttribute('data-waggle-angle'); expect(shown(el)).toEqual(expect.arrayContaining(['insp_dance:' + angle, 'insp_meadow:' + angle])); expect(el.textContent).toContain(angle + '°'); }
  });
  it('put the nest temperature at its place on the scale', () => {
    for (const patch of [{ day: 40 }, { day: 105, workers: 20000 }, { day: 105, workers: 3000 }]) {
      const el = layer('temperature', patch).querySelector('[data-inspector-temp]'), now = Number(el.getAttribute('data-inspector-temp'));
      expect(now).toBeGreaterThan(20); expect(now).toBeLessThan(40); expect(parseFloat(el.querySelector('.bee-insp-temp-now').style.left)).toBeCloseTo((now - 20) * 5, 3);
    }
  });
  it('show each treatment beside its own words', () => {
    const rows = [...page({ showTreatModal: true }).querySelectorAll('.bee-ipm-row')]; expect(rows.map(row => shown(row)[0])).toEqual(TREATMENTS);
    ['Oxalic', 'Formic', 'Thymol', 'Sugar', 'Drone'].forEach((word, i) => expect(rows[i].textContent).toContain(word));
  });
});

describe('the first two choices of a colony', () => {
  const page = (patch, ctx) => { const el = document.createElement('div'); el.innerHTML = renderTool('beehive', { beehive: colony(patch) }, ctx); return el; };
  const shown = el => [...el.querySelectorAll('[data-bee-thumb]')].map(picture => picture.getAttribute('data-bee-thumb'));
  const start = (ctx, patch) => page({ day: 0, stockPickerOpen: true, ...patch }, ctx);
  const cards = (el, what) => [...el.querySelectorAll('[data-beehive-' + what + '-option]')];
  it('show every stock and every site as a picture beside its own words', () => {
    const el = start();
    expect(cards(el, 'stock').map(card => card.getAttribute('data-beehive-stock-option') + '>' + shown(card))).toEqual(STOCKS.map(id => id + '>stock_' + id));
    expect(cards(el, 'site').map(card => card.getAttribute('data-beehive-site-option') + '>' + shown(card))).toEqual(SITES.map(id => id + '>site_' + id));
    for (const card of [...cards(el, 'stock'), ...cards(el, 'site')]) {
      expect(card.querySelector('.bee-thumb-stage').getAttribute('aria-hidden')).toBe('true'); // the words say it all: nothing extra is read out
      expect(card.querySelector('.bee-insp-emoji').getAttribute('aria-hidden')).toBe('true');
    }
  });
  it('keep the plain symbols in high contrast', () => {
    const el = start({ isContrast: true }); const all = [...cards(el, 'stock'), ...cards(el, 'site')];
    expect(all).toHaveLength(10); for (const card of all) { expect(shown(card)).toEqual([]); expect(card.querySelector('.bee-insp-emoji').textContent.trim().length).toBeGreaterThan(0); }
  });
  it('give each stock its own coat, from gold to nearly black', () => {
    const open = "\n    [['italian', [", parts = SRC.split(open); expect(parts).toHaveLength(2);
    const coats = new Function('return ' + open.trim() + parts[1].split('\n    ].forEach(')[0] + ']')();
    expect(coats.map(coat => coat[0])).toEqual(STOCKS);
    const light = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255; };
    const plates = Object.fromEntries(coats.map(([id, plate, dark]) => [id, light(plate[0]) * (1 - (dark[1] + dark[2] + dark[3]) / 3)])); // how light the front of the abdomen looks
    expect(plates.italian).toBeGreaterThan(plates.buckfast); expect(plates.buckfast).toBeGreaterThan(plates.carniolan); expect(plates.carniolan).toBeGreaterThan(plates.russian);
    const [red, , blue] = [16, 8, 0].map(k => (parseInt(coats[1][1][0].slice(1), 16) >> k) & 255); expect(red - blue).toBeLessThan(40); // Carniolans are gray, not golden
  });
});

describe('3D views on a computer without a graphics card', () => {
  const kit = clock => { // the two helpers alone, with a clock that is set by hand
    const code = "  var BEE_3D_PACE = " + SRC.split("  var BEE_3D_PACE = ")[1].split("\n  function makeBeeViewer(")[0];
    return new Function('performance', code + '\nreturn { pace: bee3dPace, plainer: bee3dPlainer, state: BEE_3D_PACE };')({ now: () => clock.t });
  };
  const view = (ms, opts = {}) => {
    const clock = { t: 5 }, K = kit(clock), attr = function(array) { this.array = array; }, geo = () => ({ parameters: { widthSegments: 12, heightSegments: 8 }, index: { fine: true }, setIndex(ix) { this.index = ix; } });
    const mesh = (name, count) => ({ isInstancedMesh: true, name, count, geometry: geo() }), parts = [mesh('hive-grass', 640), mesh('country-hedges', 1), mesh('hive-trees', 120), mesh('hive-fence-posts', 40)];
    const scene = { traverse: fn => parts.forEach(fn) }, gl = { ratio: 1.5, getPixelRatio() { return this.ratio; }, setPixelRatio(r) { this.ratio = r; }, shadowMap: { autoUpdate: true, needsUpdate: false } }, drawn = [];
    const made = K.pace({ BufferAttribute: attr }, scene, { frame: (...a) => { drawn.push(a); return 'drawn'; } }); 
    const eye = { matrixWorld: { elements: Array(16).fill(0) } }, turn = by => { eye.matrixWorld.elements[12] += by; };
    const run = (count, step = ms, still = opts.still, by = 0) => { for (let n = 0; n < count; n++) { clock.t += step; turn(by); scene.onBeforeRender(gl, scene, eye); expect(made.frame(clock.t, { part: 1 }, still)).toBe('drawn'); } };
    return { K, parts, gl, drawn, run, counts: () => parts.map(p => p.count) };
  };
  it('leave the full picture alone when it is quick, or when nothing moves', () => {
    for (const v of [view(17), view(40), view(400, { still: true })]) { v.run(60); expect(v.counts()).toEqual([640, 1, 120, 40]); expect(v.gl.ratio).toBe(1.5); expect(v.gl.shadowMap.autoUpdate).toBe(true); expect(v.parts[2].geometry.index).toEqual({ fine: true }); expect(v.drawn).toHaveLength(60); }
  });
  it('thin out what is far off first, and only then the number of points', () => {
    const v = view(150); v.run(16); expect(v.K.state.level).toBe(1); expect(v.counts()).toEqual([214, 0, 120, 40]); expect(v.gl.ratio).toBe(1.5); expect(v.gl.shadowMap.autoUpdate).toBe(false);
    const faces = v.parts[2].geometry.index.array; expect(faces.length / 3).toBe(36); expect(Math.max(...faces)).toBeLessThan(13 * 9); // every tree stays, with rounder shapes made plainer
    v.run(30); expect(v.K.state.level).toBe(2); expect(v.gl.ratio).toBeCloseTo(1.08); expect(v.counts()).toEqual([214, 0, 120, 40]);
  });
  it('count a turning camera as movement, also when the scene itself stands still', () => {
    const v = view(150, { still: true }); v.run(40); expect(v.K.state.level).toBe(0); v.run(20, 150, true, 0.05); expect(v.K.state.level).toBe(1); v.run(60); expect(v.K.state.level).toBe(1); // and nothing changes again once it rests
  });
  it('bring everything back when the computer was only busy for a while, but not again and again', () => {
    const v = view(150); v.run(50); expect(v.K.state.level).toBe(2); v.run(600, 16); expect(v.K.state.level).toBe(0); expect(v.counts()).toEqual([640, 1, 120, 40]); expect(v.gl.ratio).toBeCloseTo(1.5); expect(v.parts[2].geometry.index).toEqual({ fine: true });
    v.run(50, 150); v.run(900, 16); expect(v.K.state.level).toBe(2);
  });
  it('keep the season in charge of how much grass there is', () => {
    const v = view(150); v.run(16); v.parts[0].count = 130; v.run(3); expect(v.parts[0].count).toBe(130); v.run(600, 16); expect(v.K.state.level).toBe(0); expect(v.parts[0].count).toBe(130); // winter came while the picture was light
  });
});

// The strength of a treatment is a number of the model; the note on its card says what it does in a real hive.
describe('powdered sugar dusting', () => {
  const cards = patch => { const el = document.createElement('div'); el.innerHTML = renderTool('beehive', { beehive: colony({ showTreatModal: true, ...patch }) }); return Object.fromEntries([...el.querySelectorAll('[data-treatment-id]')].map(card => [card.dataset.treatmentId, card])); };
  it('kills the small share of the mites that its own card names', () => {
    const card = cards({ varroaLevel: 30 }).sugar_dust, [, low, high] = card.textContent.match(/~(\d+)\D+(\d+)% of mites/).map(Number), kills = Number(card.textContent.match(/Kills ~(\d+)%/)[1]);
    expect(kills).toBeGreaterThanOrEqual(low); expect(kills).toBeLessThanOrEqual(high); expect(card.dataset.treatmentForecast).toBe('30-to-27');
  });
  it('only supports a treatment, so it is never marked as the best match', () => {
    const marked = [];
    for (const day of [10, 40, 70, 100]) for (const brood of [800, 2500, 9000]) {
      const all = cards({ day, brood, varroaLevel: 40 }), best = Object.keys(all).filter(id => all[id].querySelector('[data-treatment-recommended]'));
      expect(Object.keys(all)).toHaveLength(5); expect(best.length).toBeLessThanOrEqual(1); marked.push(day + '/' + brood + ' ' + (best[0] || 'none'));
    }
    expect(marked.filter(place => /sugar/.test(place))).toEqual([]); expect(marked).toContain('100/800 oxalic'); expect(marked).toContain('100/2500 none');
  });
});

describe('words that stay whole where room is short', () => {
  const page = patch => { const el = document.createElement('div'); el.innerHTML = renderTool('beehive', { beehive: colony(patch) }); return el; };
  it('let a name move away from its small label instead of being squeezed into single letters', () => {
    const start = page({ viewMode: 'queen', queen: { active: false } }), play = page({ viewMode: 'queen', queen: { active: true, paused: true, day: 7 } });
    const cards = [...start.querySelectorAll('[data-queen-opening],[data-queen-difficulty]'), ...play.querySelectorAll('.bee-name-row')].map(el => el.matches('.bee-name-row') ? el : el.querySelector('.bee-name-row'));
    expect(start.querySelectorAll('[data-queen-opening][aria-checked="true"] .bee-name-row > .rounded-full')).toHaveLength(1); expect(play.querySelectorAll('.bee-name-row').length).toBeGreaterThanOrEqual(14);
    for (const row of cards) { expect(row.querySelectorAll(':scope > .bee-name')).toHaveLength(1); expect(row.className).not.toMatch(/nowrap/); }
  });
  it('turn the three facts of a season report into lines on a narrow phone', () => {
    const report = page({ day: 30, seasonReviewsSeen: [] }).querySelector('#beehive-season-report'), row = report.querySelector('.bee-fact-row');
    expect(report.classList.contains('bee-fact-box')).toBe(true); expect([...row.children].map(fact => fact.children.length)).toEqual([2, 2, 2]);
    expect([...row.children].map(fact => fact.firstElementChild.textContent)).toEqual(['Workers', 'Honey', 'Mites']);
  });
  it('size the words over the construction board by the width of the board, not of the screen', () => {
    const rules = SRC.split('@container beefield (max-width:22rem)'); expect(rules).toHaveLength(2);
    const rule = rules[1].split('\n')[0]; expect(rule).toMatch(/font-size:min\(\.75rem,[\d.]+cqi\)/); expect(rule).toContain('white-space:nowrap');
    expect(SRC).not.toMatch(/@media \(max-width:359px\) \{ \[data-beehive-battlefield-overlay/); // forgot about very large text
    expect(SRC).toMatch(/#beehive-queen-playfield \{ container:beefield \/ inline-size; \}/);
  });
  it('give the title of the test planner a line of its own when it has too little room beside the count', () => {
    const planner = page({}).querySelector('[data-experiment-notebook-summary]'); expect(planner.classList.contains('flex-wrap')).toBe(true);
    expect(planner.children[1].style.flex).toBe('1 1 6rem'); expect(planner.children[2].textContent).toBe('0/10'); expect(planner.children[3].style.marginInlineStart || planner.children[3].getAttribute('style')).toMatch(/auto/);
  });
});

describe('meters as wide as their row', () => {
  const h = React.createElement, all = el => [].concat(el).flatMap(x => !x || !x.props ? [] : [x].concat(all(React.Children.toArray(x.props.children))));
  const meter = (...shapes) => all(BH.bhSpan(h, h('svg', { viewBox: '0 0 240 12', className: 'meter' }, ...shapes), 8, 232));
  it('run from edge to edge, with every length in step', () => {
    const [box, track, fill, rail] = meter(h('rect', { x: 8, y: 3, width: 224, height: 6 }), h('rect', { x: 8, y: 3, width: 56, height: 6 }), h('line', { x1: 120, x2: 120, y1: 0, y2: 12 }));
    expect(box.props.viewBox).toBeUndefined(); expect(box.props.width).toBe('100%'); expect(box.props.className).toBe('meter');
    expect([track.props.x, track.props.width]).toEqual(['0%', '100%']); expect([fill.props.x, fill.props.width]).toEqual(['0%', '25%']); expect([rail.props.x1, rail.props.x2]).toEqual(['50%', '50%']);
  });
  it('keep their round marks round, at the right place', () => {
    const [, seat, , dot] = meter(h('circle', { cx: 64, cy: 6, r: 4 })); // the dot sits in its own small drawing that is never stretched
    expect(seat.props.x).toBe('25%'); expect(seat.props.preserveAspectRatio).toMatch(/meet$/); expect(dot.props).toMatchObject({ cx: 64, r: 4 });
  });
  it('leave no low, wide drawing shrunk to a small picture in the middle of its row', () => {
    const shrunk = new Set();
    for (const patch of [{}, { focusLayout: false }, { viewMode: 'drone' }, { viewMode: 'drone', focusLayout: false }, { viewMode: 'queen', queen: { active: true, paused: true, day: 7 } }, { viewMode: 'queen', focusLayout: false, queen: { active: true, paused: true, day: 7 } }, { showInspect: true, inspectLayer: 'roles' }]) {
      const el = document.createElement('div'); el.innerHTML = renderTool('beehive', { beehive: colony(patch) });
      for (const svg of el.querySelectorAll('svg[viewBox]')) { const [, , w, height] = svg.getAttribute('viewBox').split(' ').map(Number); if (w / height >= 12 && svg.getAttribute('preserveAspectRatio') !== 'none') shrunk.add(svg.getAttribute('class')); }
    }
    expect([...shrunk].filter(name => name !== 'bee-food-partition-svg')).toEqual([]); // that one has its own height
  });
  it('and the wide Next Day button has its words in the middle', () => {
    const el = document.createElement('div'); el.innerHTML = renderTool('beehive', { beehive: colony() });
    expect([...el.querySelector('#beehive-next-day').classList]).toEqual(expect.arrayContaining(['flex', 'items-center', 'justify-center']));
  });
  it('start the drone’s range and height labels where their bars start', () => {
    const inset = parseFloat(SRC.match(/\.bee-plan-altitude-ticks,\.bee-plan-range-ticks \{[^}]*padding-inline:([\d.]+)%/)[1]);
    expect(inset).toBeCloseTo(100 * 16 / 300, 2);
  });
});

// Each kind of lit material is a program that the graphics driver builds when it is first drawn, and each solid or see-through use of it a variant:
// up to half a second apiece without a strong graphics card. A new kind belongs in this list only if nothing here can do its job.
const KINDS = ['Lambert front pictured colored copies tinted see-through', 'Lambert front pictured colored copies tinted solid', 'Phong front pictured colored see-through', 'Phong front pictured colored solid', 'Phong two-sided see-through'];
function litKinds(scene) {
  const kinds = new Set();
  scene.traverse(o => {
    const m = o.material; if (!o.isMesh || !m || !(m.isMeshPhongMaterial || m.isMeshLambertMaterial)) return;
    kinds.add([m.type.slice(4, -8), ['front', 'back', 'two-sided'][m.side], m.map && m.emissiveMap ? 'pictured' : '', m.vertexColors ? 'colored' : '', o.isInstancedMesh ? 'copies' : '', o.instanceColor ? 'tinted' : '', m.transparent ? 'see-through' : 'solid'].filter(Boolean).join(' '));
    if (m.map) expect(Object.keys(o.geometry.attributes).sort(), o.name).toEqual(['color', 'normal', 'position', 'uv']); // the same data for each point, or it is a variant again
  });
  return [...kinds].sort();
}

describe('the 3D hive in its meadow', () => {
  const THREE = {}, WORDS = { outer_cover: 'Outer cover', inner_cover: 'Inner cover', honey_super: 'Honey super', excluder: 'Queen excluder', brood_box: 'Brood box', brood_frames: 'Brood frames', entrance: 'Entrance & landing board', stand: 'Bottom board & stand', queen: 'The queen', foragers: 'Foragers in flight' };
  beforeAll(() => { new Function('exports', 'module', readFileSync('vendor/three-r128/three.min.js', 'utf8'))(THREE, { exports: THREE }); });
  function stand(options = {}, context = null) {
    vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => context);
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#dfe6ef'); scene.fog = new THREE.Fog('#dfe6ef', 5.2, 11);
    const model = BH.hive3dBuildScene(THREE, { scene, dark: false, contrast: false, wantShadow: false, ...options });
    return { scene, model, at: name => scene.getObjectByName(name) };
  }
  // The shared viewer's own camera and its opening view of this hive
  function look({ scene, model }, width, height, props) {
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100), yaw = -0.62, pitch = 0.24, far = 4.3;
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * far, Math.sin(pitch) * far, Math.cos(yaw) * Math.cos(pitch) * far); camera.lookAt(0, 0.30, 0); camera.updateMatrixWorld(true);
    for (let i = 0; i < 3; i++) { model.frame(4000 + i * 16, { season: 1, traffic: 0.6, honeyBoxes: 1, honeyFill: 0.5, broodFill: 0.6, layingRate: 0.8, ...props }, true); scene.updateMatrixWorld(true); scene.traverse(o => o.onBeforeRender({ domElement: { clientHeight: height } }, scene, camera)); }
    return camera;
  }
  function names(hive, width, height, props) {
    const camera = look(hive, width, height, props);
    return Object.keys(WORDS).map(id => {
      const mesh = hive.model.meshes[id], v = mesh.localToWorld(mesh.userData.labelAnchor.clone()).project(camera), w = WORDS[id].length * 5.2 + 14;
      return { id, hidden: v.z > 1, w, h: 19, x: Math.max(w / 2 + 2, Math.min(width - w / 2 - 2, (v.x * 0.5 + 0.5) * width)), y: (-v.y * 0.5 + 0.5) * height };
    });
  }
  it('has a fence, trees and flowers that nobody can pick, and keeps a plain disc in high contrast', () => {
    for (const dark of [false, true]) {
      const { model, at } = stand({ dark });
      for (const name of ['hive-sky', 'hive-field', 'hive-grass', 'hive-far-flowers', 'hive-fence-posts', 'hive-fence-rails', 'hive-trees']) expect(at(name), name).toBeTruthy();
      at('hive-meadow-setting').traverse(o => { expect(model.picks).not.toContain(o); expect(o.userData.partId).toBeUndefined(); });
      expect(at('hive-ground-disc').visible).toBe(false);
    }
    const plain = stand({ contrast: true });
    expect(plain.at('hive-meadow-setting')).toBeUndefined();
    expect(plain.at('hive-ground-disc').visible).toBe(true);
  });
  it('opens quickly: all land is one kind of material, all solid parts are another', () => {
    for (const dark of [false, true]) expect(litKinds(stand({ dark }).scene)).toEqual(KINDS);
  });
  it('keeps the fence and trees outside the widest orbit of the camera, so nothing hides the hive', () => {
    const { at } = stand(), matrix = new THREE.Matrix4(), place = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3();
    for (const name of ['hive-fence-posts', 'hive-fence-rails', 'hive-tree-trunks', 'hive-trees']) {
      const mesh = at(name); let nearest = Infinity;
      for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, matrix); matrix.decompose(place, turn, size); nearest = Math.min(nearest, Math.hypot(place.x, place.z) - (name === 'hive-trees' ? size.x : 0)); }
      expect(nearest, name).toBeGreaterThan(8.5);
    }
  });
  it('changes season by recoloring what is there, without building new shapes', () => {
    const { scene, model, at } = stand(), looks = [];
    const shapes = () => { const all = new Set(); scene.traverse(o => { if (o.geometry) all.add(o.geometry.uuid); }); return [...all].sort(); }, before = shapes();
    for (const season of [0, 1, 2, 3]) { model.frame(1000 + season, { season, traffic: 0.5 }, true); looks.push(at('hive-field').material.color.getHexString() + at('hive-grass').material.color.getHexString()); }
    expect(new Set(looks).size).toBe(4);
    expect(at('hive-far-flowers').visible).toBe(false);
    expect(at('hive-grass').count).toBeLessThan(200);
    model.frame(2000, { season: 1, traffic: 0.5 }, true);
    expect(at('hive-far-flowers').visible).toBe(true);
    expect(at('hive-grass').count).toBeGreaterThan(400);
    expect(shapes()).toEqual(before);
  });
  it('paints its sky, grass, wood and comb cleanly in every season, light and dark', () => {
    const log = [], { context, state } = checkingContext(log);
    for (const dark of [false, true]) {
      const { model, at } = stand({ dark }, context);
      for (const season of [0, 1, 2, 3]) model.frame(1000 + season, { season, traffic: 0.5 }, true);
      expect(at('hive-horizon')).toBeTruthy();
      expect(at('hive-trodden-earth').visible).toBe(false); // under the snow
    }
    expect(log).toEqual([]);
    expect(state.depth).toBe(0);
    expect(state.calls).toBeGreaterThan(5000);
  });
  it.each([[1181, 339, 1], [1181, 339, 3], [690, 300, 1], [690, 300, 3], [480, 280, 1], [307, 259, 1], [307, 259, 3]])('writes every name at the end of its own line at %i by %i with %i honey box(es)', (width, height, superCount) => {
    const shown = names(stand(), width, height, { exploded: true, superCount }).filter(name => !name.hidden), moved = [];
    expect(shown).toHaveLength(10);
    // The viewer pushes a name down when it meets another, and then the line would end at the wrong one
    shown.forEach((a, i) => { shown.slice(i + 1).forEach(b => { if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4 && Math.abs(a.y - b.y) < a.h + 3) moved.push(a.id + ' × ' + b.id); }); if (a.y < a.h / 2 || a.y > height - a.h / 2) moved.push(a.id + ' off the edge'); });
    expect(moved).toEqual([]);
  });
  it('names only what is there: no queen in the winter cluster, no foragers when none fly', () => {
    const hidden = props => names(stand(), 1181, 339, { exploded: true, ...props }).filter(name => name.hidden).map(name => name.id);
    expect(hidden({ season: 1 })).toEqual([]);
    expect(hidden({ season: 3, traffic: 0 })).toEqual(['queen', 'foragers']);
  });
  it('draws a line for the opened hive or the chosen part, and none otherwise', () => {
    const hive = stand(), lines = hive.at('hive-callout-lines');
    look(hive, 1181, 339, { exploded: false }); expect(lines.visible).toBe(false);
    look(hive, 1181, 339, { exploded: false, part: 'excluder' }); expect(lines.visible).toBe(true);
    look(hive, 1181, 339, { exploded: true }); expect(lines.visible).toBe(true);
  });
  it.each([[1], [2], [3]])('keeps the lid of the opened hive in view with %i honey box(es)', superCount => {
    const hive = stand(), camera = look(hive, 1181, 339, { exploded: true, superCount }), box = new THREE.Box3().setFromObject(hive.model.meshes.outer_cover);
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) expect(new THREE.Vector3(x, y, z).project(camera).y).toBeLessThan(1);
  });
});

describe('the queen’s map in its countryside', () => {
  const THREE = {}, NAMES = { home_hive: 'Your nest', rival_hive: 'Neighbor nest', forage_field: 'Shared flower patches', swarm: 'Both colonies’ foragers', comb_works: 'Game buildings', signals: 'Game signal overlay', raiders: 'Game raid overlay', guard_line: 'Shared patch focus', patch_a: 'Patch A', patch_b: 'Patch B', patch_c: 'Patch C', patch_d: 'Patch D', patch_e: 'Patch E', patch_f: 'Patch F' };
  const PATCHES = ['patch_a', 'patch_b', 'patch_c', 'patch_d', 'patch_e', 'patch_f'], ALL = { showGamePieces: true, showSignals: true, raidPressure: 0.6, structures: [{ type: 'brood', x: 0.25, y: 0.5, level: 2 }, { type: 'guard', x: 0.42, y: 0.72, level: 2 }] };
  const home = new Function('return ' + SRC.match(/makeBeeViewer\(QUEEN_3D_PARTS, queen3dBuildScene, (\{.*\})\);/)[1])();
  let bay = null;
  beforeAll(() => { new Function('exports', 'module', readFileSync('vendor/three-r128/three.min.js', 'utf8'))(THREE, { exports: THREE }); });
  afterEach(() => { if (bay) bay.remove(); bay = null; });
  function meadow(options = {}, context = null) {
    vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => context);
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#dfe6ef'); scene.fog = new THREE.Fog('#dfe6ef', 5.2, 11);
    const model = BH.queen3dBuildScene(THREE, { scene, dark: false, contrast: false, wantShadow: false, ...options });
    return { scene, model, at: name => scene.getObjectByName(name) };
  }
  // The shared viewer's own camera at the opening view of this map, on a stage of the given size
  function look({ scene, model }, width, height, props) {
    if (bay) bay.remove();
    bay = document.createElement('div'); bay.setAttribute('data-beehive-3d-bay', 'queen'); const canvas = bay.appendChild(document.createElement('canvas')); document.body.appendChild(bay);
    Object.defineProperties(canvas, { clientWidth: { value: width }, clientHeight: { value: height } });
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(Math.sin(home.yaw) * Math.cos(home.pitch) * home.dist, Math.sin(home.pitch) * home.dist, Math.cos(home.yaw) * Math.cos(home.pitch) * home.dist); camera.lookAt(home.target.x, home.target.y, home.target.z); camera.updateMatrixWorld(true);
    for (let i = 0; i < 2; i++) { model.frame(4000 + i * 16, { season: 1, qmp: 0.8, forageRate: 0.6, ...props }, true); scene.updateMatrixWorld(true); scene.traverse(o => o.onBeforeRender({ domElement: canvas }, scene, camera)); }
    return camera;
  }
  function names(map, width, height, props) {
    const camera = look(map, width, height, props);
    return Object.keys(NAMES).map(id => {
      const mesh = map.model.meshes[id], v = mesh.localToWorld(mesh.userData.labelAnchor.clone()).project(camera), w = NAMES[id].length * 5.2 + 14;
      return { id, hidden: v.z > 1, w, h: 19, x: (v.x * 0.5 + 0.5) * width, y: (-v.y * 0.5 + 0.5) * height };
    });
  }
  const points = mesh => { const p = mesh.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => ({ x: p.getX(i), z: p.getZ(i) })); };
  const nearest = (list, x, z) => Math.min(...list.map(p => Math.hypot(p.x - x, p.z - z)));

  it('has fields, hedges, trees, a stream and a fence that nobody can pick, and keeps its plain slab in high contrast', () => {
    const land = ['country-fields', 'country-hedges', 'country-trees', 'meadow-ground', 'meadow-trees', 'meadow-grass', 'meadow-timber', 'patch-flowers', 'stream-banks', 'stream-water', 'stream-reeds', 'stream-stones'];
    for (const dark of [false, true]) {
      const { model, at } = meadow({ dark });
      for (const name of land) expect(at(name), name).toBeTruthy();
      for (const group of ['forage-countryside', 'meadow-landscape']) at(group).traverse(o => { expect(model.picks).not.toContain(o); expect(o.userData.partId).toBeUndefined(); });
    }
    const plain = meadow({ contrast: true });
    expect(plain.at('forage-countryside')).toBeUndefined();
    expect(plain.at('stream-water')).toBeUndefined();
    expect(plain.at('meadow-landscape').children.length).toBeGreaterThan(5);
  });
  it('opens quickly: all land is one kind of material, all solid parts are another', () => {
    for (const dark of [false, true]) expect(litKinds(meadow({ dark }).scene)).toEqual(KINDS);
  });
  it('changes season by recoloring what is there, without building new shapes', () => {
    const { scene, model, at } = meadow(), fields = [], petals = [], grass = [], ink = new THREE.Color();
    const shapes = () => { const all = new Set(); scene.traverse(o => { if (o.geometry) all.add(o.geometry.uuid); }); return [...all].sort(); }, before = shapes();
    for (const season of [0, 1, 2, 3]) {
      model.frame(1000 + season, { season }, true);
      fields.push(Array.from(at('country-fields').geometry.attributes.color.array.slice(0, 180)).map(v => v.toFixed(2)).join());
      at('patch-flowers').getColorAt(1, ink); petals.push(ink.getHexString()); grass.push(at('meadow-grass').material.color.getHexString());
    }
    for (const looks of [fields, petals, grass]) expect(new Set(looks).size).toBe(4);
    expect(at('meadow-grass').count).toBeLessThan(200);
    const timber = at('meadow-timber').geometry.attributes, lightest = () => { let best = 0; for (let i = 0; i < timber.color.count; i++) if (timber.normal.getY(i) > 0.9) best = Math.max(best, timber.color.getZ(i)); return best; }, snowed = lightest();
    model.frame(2000, { season: 1 }, true);
    expect(at('meadow-grass').count).toBeGreaterThan(500);
    expect(lightest()).toBeLessThan(snowed); // the snow is off the rails again
    expect(shapes()).toEqual(before);
  });
  it('paints its ground, water and signs cleanly in every season, light and dark', () => {
    const log = [], { context, state } = checkingContext(log);
    for (const dark of [false, true]) {
      const { model, at } = meadow({ dark }, context);
      for (const season of [0, 1, 2, 3]) model.frame(1000 + season, { season }, true);
      for (const id of PATCHES) { const sign = at('patch-sign-' + id.slice(-1).toUpperCase()); expect(sign.position.x).toBeCloseTo(model.meshes[id].position.x); expect(model.picks).not.toContain(sign); }
    }
    expect(state.texts.join('')).toBe('ABCDEFABCDEF');
    expect(log).toEqual([]);
    expect(state.depth).toBe(0);
    expect(state.calls).toBeGreaterThan(5000);
  });
  it('lets the water carriers land at the stream, and keeps nests, patches and trees out of it', () => {
    const { model, at } = meadow(), water = points(at('stream-water')), place = new THREE.Vector3(), matrix = new THREE.Matrix4();
    for (const bee of at('water-bank-foragers').children) { const r = bee.userData.waterRoute; expect(nearest(water, r.bankX, r.bankZ), 'landing at ' + r.bankX.toFixed(2)).toBeLessThan(0.2); }
    for (const id of PATCHES.concat('home_hive', 'rival_hive')) { const p = model.meshes[id].position; expect(nearest(water, p.x, p.z), id).toBeGreaterThan(0.34); }
    const trunks = at('meadow-tree-trunks');
    for (let i = 0; i < trunks.count; i++) { trunks.getMatrixAt(i, matrix); place.setFromMatrixPosition(matrix); expect(nearest(water, place.x, place.z)).toBeGreaterThan(0.2); for (const id of PATCHES) expect(Math.hypot(place.x - model.meshes[id].position.x, place.z - model.meshes[id].position.z), id).toBeGreaterThan(0.7); }
  });
  it.each([[833, 619], [1280, 720], [311, 359]])('hides no nest or patch behind a tree, hedge or fence at the opening view, %i by %i', (width, height) => {
    const map = meadow(), camera = look(map, width, height), ray = new THREE.Raycaster(), to = new THREE.Vector3();
    const cover = ['country-trees', 'country-tree-trunks', 'country-hedges', 'meadow-trees', 'meadow-tree-trunks', 'meadow-timber'].map(map.at);
    for (const id of PATCHES.concat('home_hive', 'rival_hive')) {
      map.model.meshes[id].localToWorld(to.set(0, -0.40, id.startsWith('patch') ? -0.05 : 0.10));
      const seen = to.clone().project(camera); expect(Math.max(Math.abs(seen.x), Math.abs(seen.y)), id + ' in view').toBeLessThan(0.96);
      ray.set(camera.position, to.clone().sub(camera.position).normalize()); ray.far = camera.position.distanceTo(to) - 0.05;
      expect(ray.intersectObjects(cover).map(hit => hit.object.name), id).toEqual([]);
    }
  });
  it('lays a rod along every route: whole from your nest, in dashes from the neighbor, shown with its line', () => {
    const { model, at } = meadow(), lines = at('forage-routes').children, rods = at('forage-route-rods').children;
    expect(rods).toHaveLength(12);
    const shown = props => { model.frame(1, { season: 1, ...props }, true); expect(rods.map(r => r.visible)).toEqual(lines.map(l => l.visible)); return at('forage-route-rods').visible ? rods.filter(r => r.visible).length : 0; };
    expect(shown({})).toBe(12); expect(shown({ patchId: 'patch_c' })).toBe(2); expect(shown({ patchId: 'patch_c', colonyView: 'home' })).toBe(1); expect(shown({ showRoutes: false })).toBe(0); expect(shown({ season: 3 })).toBe(0);
    const longest = rod => { const p = rod.geometry.attributes.position, i = rod.geometry.index.array; let best = 0; for (let k = 0; k < i.length; k += 3) best = Math.max(best, Math.abs(p.getX(i[k]) - p.getX(i[k + 2]))); return best; };
    rods.forEach((rod, n) => { const p = rod.geometry.attributes.position, end = lines[n].geometry.attributes.position; expect(Math.abs(p.getX(0) - end.getX(0))).toBeLessThan(0.2); expect(Number.isFinite(longest(rod))).toBe(true); expect(p.count).toBe(n < 6 ? 132 : 264); model.picks.forEach(pick => expect(pick).not.toBe(rod)); });
    expect(rods[0].material.color.getHexString()).not.toBe(rods[6].material.color.getHexString());
    lines.forEach((line, n) => expect(line.userData).toEqual({ colony: n < 6 ? 0 : 1, patch: n % 6 })); // nothing but the pair: browser specs read it
  });
  it('writes each name beside its own thing, and none for what is not on the map', () => {
    const hidden = (...args) => names(meadow(), ...args).filter(name => name.hidden).map(name => name.id);
    expect(hidden(833, 619)).toEqual(['comb_works', 'signals', 'raiders']);
    expect(hidden(833, 619, ALL)).toEqual([]);
    expect(hidden(833, 619, { season: 3 })).toEqual(['swarm', 'comb_works', 'signals', 'raiders']);
    expect(hidden(833, 619, { patchId: 'patch_d' })).toContain('guard_line');
    expect(hidden(311, 359)).toEqual(['swarm', 'comb_works', 'signals', 'raiders', 'guard_line'].concat(PATCHES)); // no room: the letters stay
    expect(hidden(311, 359, { patchId: 'patch_e', part: 'patch_e' })).not.toContain('patch_e');
    const plain = names(meadow({ contrast: true }), 833, 619).filter(name => !name.hidden).map(name => name.id);
    for (const id of PATCHES) expect(plain).toContain(id); // high contrast draws its map smaller, on a stage of the same size
  });
  it.each([[833, 619, {}], [833, 619, ALL], [833, 619, { season: 3 }], [1280, 720, ALL], [1280, 720, { season: 3 }], [311, 359, {}], [311, 359, { season: 3 }], [311, 359, ALL], [833, 619, ALL, true], [833, 619, { season: 3 }, true]])('keeps the names apart at %i by %i, case %#', (width, height, props, contrast = false) => {
    const shown = names(meadow({ contrast }), width, height, props).filter(name => !name.hidden), moved = [];
    shown.forEach((a, i) => { shown.slice(i + 1).forEach(b => { if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4 && Math.abs(a.y - b.y) < a.h + 3) moved.push([a.id, Math.round(a.x), Math.round(a.y), b.id, Math.round(b.x), Math.round(b.y)].join(' ')); }); if (a.y < a.h / 2 || a.y > height - a.h / 2 || a.x < 0 || a.x > width) moved.push(a.id + ' off the edge'); });
    expect(moved).toEqual([]);
  });
  it('stacks a course of comb for each level, and frames only the buildings that stand', () => {
    const { model, at } = meadow(), slots = model.meshes.comb_works.children, built = [1, 2, 3, 4].map((level, i) => ({ type: ['brood', 'honey', 'guard', 'fan'][i], x: 0.12 + i * 0.09, y: 0.3 + i * 0.1, level }));
    expect(at('patch-flowers')).toBeTruthy();
    model.frame(1, { season: 1, structures: built, showGamePieces: true }, true);
    const courses = slot => slot.children.filter(o => o.isMesh && o.visible && o.geometry === slot.children[0].geometry).length;
    expect(slots.slice(0, 4).map(courses)).toEqual([1, 2, 3, 4]);
    const caps = slots.slice(0, 4).map(slot => slot.children[1]); // the top of each, in its type's own colour
    expect(new Set(caps.map(cap => cap.material.color.getHexString())).size).toBe(4);
    for (let i = 1; i < 4; i++) expect(caps[i].position.y).toBeGreaterThan(caps[i - 1].position.y);
    const width = structures => { model.frame(2, { season: 1, structures, showGamePieces: true }, true); const box = new THREE.Box3().setFromObject(model.meshes.comb_works); return box.max.x - box.min.x; };
    expect(width(built.slice(0, 1))).toBeLessThan(0.4); expect(width([])).toBeLessThan(0.4); expect(width(built)).toBeLessThan(0.9);
  });
  // The country runs past the frame; the nests, the patches and the buildings must not
  it('has the whole map in view at the opening view, in a tall, a wide and a phone-sized window', () => {
    for (const contrast of [false, true]) for (const [width, height] of [[833, 619], [1181, 619], [1280, 720], [311, 359], [270, 359]]) {
      const map = meadow({ contrast }), camera = look(map, width, height), area = map.at('meadow-landscape').children[0], shape = area.geometry; shape.computeBoundingBox();
      const { min, max } = shape.boundingBox, corners = [];
      for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) corners.push(area.localToWorld(new THREE.Vector3(x, y, z)).project(camera));
      expect(Math.max(...corners.flatMap(p => [Math.abs(p.x), Math.abs(p.y)])), width + ' x ' + height + (contrast ? ' high contrast' : '')).toBeLessThan(0.97);
      if (contrast) continue;
      expect(area.visible).toBe(false);
      for (const id of ['home_hive', 'rival_hive', 'patch_a', 'patch_b', 'patch_c', 'patch_d', 'patch_e', 'patch_f']) for (let a = 0; a < 12; a++) { // and that shape really holds them
        const spot = map.model.meshes[id].position.clone(), reach = id.endsWith('hive') ? 0.36 : 0.42;
        area.worldToLocal(map.model.anchor.localToWorld(spot.add(new THREE.Vector3(Math.cos(a * Math.PI / 6) * reach, 0, Math.sin(a * Math.PI / 6) * reach))));
        expect(Math.abs(spot.x), id).toBeLessThanOrEqual(max.x); expect(Math.abs(spot.z), id).toBeLessThanOrEqual(max.z);
      }
    }
  });
  it('lets the stream run while the game runs, and stand still when it is paused or motion is reduced', () => {
    const { model, at } = meadow({}, checkingContext([]).context), flow = () => at('stream-water').material.map.offset.x;
    const after = (props, reduced) => { model.frame(5000, { season: 1, ...props }, reduced); const from = flow(); for (let i = 1; i < 9; i++) model.frame(5000 + i * 50, { season: 1, ...props }, reduced); return Math.abs(flow() - from); };
    expect(after({}, false)).toBeGreaterThan(0.001);
    expect(after({ paused: true }, false)).toBe(0);
    expect(after({}, true)).toBe(0);
  });
  it('looks the same when only a few foragers are more or less', () => {
    const { model, at } = meadow(), motes = () => at('meadow-golden-pollen-motes').material.uniforms.uOpacity.value, after = rate => { model.frame(5000, { season: 1, forageRate: rate }, true); return motes(); };
    expect(after(0.503)).toBe(after(0.5)); expect(after(0.9)).toBeGreaterThan(after(0.5) + 0.1);
  });
  it('keeps both nests solid when another part is chosen', () => {
    const { model, at } = meadow(); expect(at('meadow-landscape')).toBeTruthy();
    for (const id of ['home_hive', 'rival_hive']) { const solid = []; model.meshes[id].userData.body.traverse(o => { if (o.isMesh) solid.push(o.material.userData._keepOpaqueOnRecede); }); expect(solid.length).toBeGreaterThan(1); expect(solid.every(Boolean), id).toBe(true); }
  });
  it('gives the small bees bands, from one shape per colour, and keeps the plain bee in high contrast', () => {
    const bee = opts => BH.build3dMiniBee(THREE, opts), one = bee({ body: 0xf5c542, dark: 0x241d16 }).children[0], two = bee({ body: 0xf5c542, dark: 0x241d16 }).children[0], red = bee({ body: 0xef5f78, dark: 0x2b1116 }).children[0];
    expect(one.geometry).toBe(two.geometry); expect(red.geometry).not.toBe(one.geometry);
    const p = one.geometry.attributes.position, c = one.geometry.attributes.color, rows = [];
    for (let i = 0; i < p.count; i += 3) { const z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3; if (z > 0.032) rows.push([z, c.getX(i) > 0.5 ? 'light' : 'dark']); }
    const along = rows.sort((x, y) => x[0] - y[0]).map(row => row[1]).filter((kind, i, all) => !i || all[i - 1] !== kind);
    expect(along.length).toBeGreaterThanOrEqual(5); expect(along[along.length - 1]).toBe('dark'); // light, dark, light … and a dark tip
    expect(bee({ body: 0xffffff, dark: 0x000000 }).children.filter(o => o.isMesh).every(o => !o.material.vertexColors)).toBe(true);
  });
});

describe('the top of the page', () => {
  const strip = () => host.querySelector('[data-beehive-telemetry-strip="true"]'), reading = id => strip().querySelector('[data-reading="' + id + '"]').textContent;
  it('gives the four readings in words, and one description for screen readers', async () => {
    await drive([{ day: 40, workers: 28000, honey: 42 }]);
    expect(reading('season')).toMatch(/Summer · Day 40$/); expect(reading('workers')).toBe('Workers: 28,000'); expect(reading('stores')).toBe('Stores: 42 lb');
    const percent = reading('stability').match(/^Stability: (\d+)%$/)[1];
    expect(strip().getAttribute('role')).toBe('img');
    expect(strip().getAttribute('aria-label')).toMatch(new RegExp('Day 40, 28,000 workers, 42 pounds food stores, ' + percent + ' percent colony stability$'));
    expect(strip().querySelector('.bee-reading-bar > span').style.width).toBe(percent + '%');
    for (const svg of strip().querySelectorAll('svg')) expect(svg.getAttribute('aria-hidden')).toBe('true');
  });
  it('never writes the names of the tools smaller than 14 pixels', () => {
    const sizes = [...SRC.matchAll(/\.bee-toolbox-button \{[^}]*font-size:([.\d]+)rem/g)].map(match => Number(match[1]));
    expect(sizes.length).toBeGreaterThan(1); expect(Math.min(...sizes)).toBeGreaterThanOrEqual(0.875);
  });
  it('colors the bar by the percentage it shows', async () => {
    const tones = new Set();
    for (const patch of [{}, { queenHealth: 40, varroaLevel: 45, honey: 8, morale: 35, workers: 9000 }, { queenHealth: 5, varroaLevel: 90, honey: 1, morale: 5, workers: 1500, brood: 0 }]) {
      const page = document.createElement('div'); page.innerHTML = renderTool('beehive', { beehive: colony(patch) });
      const band = page.querySelector('[data-beehive-telemetry-strip]'), percent = parseInt(band.querySelector('[data-reading="stability"] strong').textContent, 10);
      expect(band.getAttribute('data-tone')).toBe(percent >= 70 ? 'good' : percent >= 40 ? 'watch' : 'low'); tones.add(band.getAttribute('data-tone'));
    }
    expect(tones.size).toBeGreaterThan(1);
  });
  it('keeps its words readable on both papers, light and dark', () => {
    const light = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const ratio = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
    for (const start of ['      .bee-readings { ', '      [data-beehive-theme="dark"] .bee-readings { ']) {
      const parts = SRC.split(start); expect(parts, 'the rule' + start).toHaveLength(2);
      const rule = parts[1].split('}')[0], color = name => rule.match(new RegExp('--br-' + name + ':(#[0-9a-f]{6})'))[1], papers = rule.match(/--br-paper:linear-gradient\(180deg,(#[0-9a-f]{6}),(#[0-9a-f]{6})\)/).slice(1);
      for (const paper of papers) { expect(ratio(color('ink'), paper)).toBeGreaterThan(7); expect(ratio(color('label'), paper)).toBeGreaterThan(4.5); }
      expect(ratio(color('fill'), color('track'))).toBeGreaterThan(3);
    }
  });
  it('gives each perspective its own picture and a bar as wide as its card', async () => {
    const run = await drive([{}]), cards = [...host.querySelectorAll('[data-beehive-mode-tab]')];
    expect(cards.map(card => card.querySelector('[data-bee-thumb]').getAttribute('data-bee-thumb'))).toEqual(['role_beekeeper', 'role_queen', 'role_drone']);
    for (const card of cards) {
      expect(card.querySelector('.bee-perspective-art').getAttribute('aria-hidden')).toBe('true');
      expect(card.querySelector('[data-perspective-label]').textContent).not.toBe('');
      expect(card.querySelector('.bee-perspective-meter').getAttribute('preserveAspectRatio')).toBe('none');
    }
    expect(run.log).toEqual([]);
  });
  it('lays out the perspective cards the same way on the default page and on the full page', () => {
    // the full page has no discovery frame: a card rule tied to that frame left the pictures there without a height
    for (const focusLayout of [true, false]) expect(renderTool('beehive', { beehive: colony({ focusLayout }) }).match(/bee-perspective-art/g).length, 'layout ' + focusLayout).toBeGreaterThanOrEqual(3);
    const rules = [...SRC.matchAll(/([^{}\n]*\[data-beehive-mode-tab\]) \{([^}]*)\}/g)].filter(rule => /display:grid|grid-template/.test(rule[2]) && !/mode-switcher/.test(rule[1]));
    expect(rules.length, 'grid rules for the cards').toBeGreaterThanOrEqual(2);
    for (const rule of rules) { expect(rule[1]).toContain('[data-beehive-root]'); expect(rule[1]).not.toContain('discovery-shell'); }
  });
  it('opens both games with a painted scene over the earlier drawing, and says whose readings the band shows', () => {
    const page = (patch, ctx) => { const el = document.createElement('div'); el.innerHTML = renderTool('beehive', { beehive: colony(patch) }, ctx); return el; };
    for (const [viewMode, id, earlier] of [['queen', 'two_nests', 'div'], ['drone', 'flight_route', 'svg']]) {
      const game = page({ viewMode }), art = game.querySelector('.bee-start-art'), plain = page({ viewMode }, { isContrast: true }).querySelector('.bee-start-art');
      expect(art.getAttribute('aria-hidden')).toBe('true');
      expect(art.querySelector('[data-bee-thumb]').getAttribute('data-bee-thumb')).toBe(id); expect(art.querySelector(earlier), id).toBeTruthy();
      expect(plain.querySelector('[data-bee-thumb]')).toBeNull(); expect(plain.querySelector(earlier), id).toBeTruthy();
      expect(game.querySelector('[data-reading="owner"]').textContent).toBe('Beekeeper’s hive');
      expect(game.querySelector('.bee-readings').getAttribute('aria-label')).toMatch(/^Beekeeper’s hive\. Colony telemetry: /);
    }
    expect(page({}).querySelector('[data-reading="owner"]')).toBeNull();
  });
  it('writes the opening lesson in dark words on the white panel and light words on the dark one', () => {
    const box = ctx => { const el = document.createElement('div'); el.innerHTML = renderTool('beehive', { beehive: colony({ viewMode: 'queen', focusLayout: false, queen: { active: true, paused: true, day: 7 } }) }, ctx); return el.querySelector('[data-rts-opening-review]'); };
    for (const [dark, words] of [[false, /text-slate-[67]00/], [true, /text-slate-[23]00/]]) {
      const parts = [...box({ isDark: dark }).children]; expect(parts).toHaveLength(3); expect(parts[2].textContent).toMatch(/^Lesson: /);
      for (const part of parts) { expect(part.className).toMatch(words); expect(part.className).not.toContain('text-white'); }
    }
  });
  it('still shows the season report when the saved list of reports is damaged', () => {
    const report = seasonReviewsSeen => /data-beehive-season-report-continue/.test(renderTool('beehive', { beehive: colony({ day: 40, seasonReviewsSeen }) }));
    expect(report([]), 'a season not reviewed yet').toBe(true); expect(report([1]), 'a season already reviewed').toBe(false);
    for (const bad of [9999, 'abc', {}, null, 1.5]) expect(report(bad), JSON.stringify(bad)).toBe(true);
  });
  it('still opens the hive page when the saved question number is damaged', () => {
    const question = reflectionIdx => { const el = document.createElement('div'); el.innerHTML = renderTool('beehive', { beehive: colony({ reflectionIdx }) }); return el.querySelector('[data-reflection-prompt]')?.getAttribute('data-reflection-prompt'); };
    const first = question(0); expect(first).toBeTruthy();
    for (const bad of ['abc', -1, {}, null, 1e999]) expect(question(bad), String(bad)).toBe(first);
    expect(question(1), 'the next question').not.toBe(first); expect(question(1.5)).toBe(question(1)); expect(question(9999)).toBeTruthy();
  });
  it('stays plain in high contrast, and steps aside while the quiz is open', () => {
    const plain = renderTool('beehive', { beehive: colony() }, { isContrast: true });
    expect(plain).toMatch(/data-beehive-telemetry-strip="true"[^>]*data-hc="true"/); expect(plain).not.toContain('role_beekeeper');
    expect(renderTool('beehive', { beehive: colony({ quizOpen: true }) })).not.toContain('data-beehive-telemetry-strip');
  });
});

describe('the label box over the scene', () => {
  it('writes the whole day on a phone, and keeps the word for the pause for screen readers', async () => {
    await drive([{ motionPaused: true }]);
    const box = host.querySelector('[data-beehive-scene-hud]');
    expect(box.querySelector('[data-hud-day]').textContent).toMatch(/Day 40$/);
    expect(box.querySelector('[data-hud-paused]').textContent).toBe('Motion paused');
    expect(host.querySelector('[data-beehive-beekeeper-paused-overlay]')).toBeTruthy(); // the badge that phones show instead
    expect(SRC).toContain('[data-hud-day] { overflow:visible !important; white-space:normal !important; }');
    expect(SRC).toContain('[data-hud-paused] { position:absolute !important; width:1px !important;'); // out of sight, not removed
  });
});

describe('a click that lands in the middle of a redraw', () => {
  it('still moves the focus to what it opened', async () => {
    vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host);
    let setData, onceDrawn = null;
    function App() {
      const [data, set] = React.useState({ beehive: colony({ show3dHive: false }) }); setData = set;
      React.useLayoutEffect(() => { const then = onceDrawn; onceDrawn = null; if (then) then(); }); // the page is drawn, its later effects have not run yet
      return config.render(makeCtx({ toolData: data, setToolData: set }));
    }
    await act(async () => { root.render(React.createElement(App)); });
    const open = host.querySelector('[data-hive-interior-open]'); open.focus(); expect(document.activeElement).toBe(open);
    onceDrawn = () => open.click();
    await act(async () => { setData((kept) => ({ ...kept })); });
    expect(host.querySelector('#beehive-interior-title'), 'the hive is open').toBeTruthy();
    expect(document.activeElement.id).toBe('beehive-interior-title');
  });
});

describe('the bloom calendar', () => {
  it('marks a month of the season that the hive is in', () => {
    const month = (day) => { const el = document.createElement('div'); el.innerHTML = renderTool('beehive', { beehive: colony({ day, showInspect: true, inspectLayer: 'bloom', beeView: 'scene' }) }); return (el.textContent.match(/📍 ([A-Z][a-z]{2}) · Day/) || [])[1]; };
    expect([0, 29, 30, 40, 60, 89, 90, 95, 119].map(month)).toEqual(['Mar', 'May', 'Jun', 'Jul', 'Sep', 'Nov', 'Dec', 'Dec', 'Feb']);
    expect(month(160), 'the same summer day one year later').toBe('Jul');
  });
});

describe('the card grids', () => {
  it('never ask for a column wider than their own box, however large the text is', () => {
    const columns = [...SRC.matchAll(/repeat\(auto-fi(?:t|ll),\s*minmax\(([^;}'"]*)/g)].map((match) => match[1]);
    expect(columns.length).toBeGreaterThan(30);
    expect(columns.filter((column) => !/^(?:min\(100%|0)/.test(column))).toEqual([]);
  });
});

describe('a 3D hive that is ready before the tool listens', () => {
  it('is shown, not called unavailable', async () => { // in the dark theme the viewer never repeats its first "ready"
    const kept = config, registry = resetStemLab();
    registry.makeBayViewer = () => { let state = 'idle'; return { attach(node) { if (node) state = 'ready'; }, sync() {}, nudge() {}, zoom() {}, reset() {}, focus() {}, status: () => state }; };
    config = loadTool(TOOL, 'beehive');
    try {
      await drive([{ show3dHive: true }]);
      expect(host.querySelector('[data-beehive-3d-status]').getAttribute('data-beehive-3d-status')).toBe('ready');
      expect(host.textContent).not.toContain('3D is unavailable on this device');
    } finally { config = kept; }
  });
});

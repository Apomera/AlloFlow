// The mystery room: every room can really be mapped from its echoes, the comparison is fair, a saved game is input,
// and the finished picture never leaks before the map is checked. Also: the same echo has the same name and numbers
// in the strip, the table and the ear trainer. (Mounting helper as in echotrainer_deep_play.test.js.)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const SRC = fs.readFileSync('stem_lab/stem_tool_echotrainer.js', 'utf8');
const THREE_FILE = 'vendor/three-r128/three.min.js';
const HAS_THREE = fs.existsSync(THREE_FILE);
const req = createRequire(path.resolve('desktop/web-app/package.json'));

let React, createRoot, act, audio, apps;

function fakeAudio() {
  const log = { ctxs: [], nodes: [], clear() { this.nodes.length = 0; } };
  const param = (v) => ({ value: v, setValueAtTime(x) { this.value = x; }, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
  function node(kind, extra) {
    const n = Object.assign({ kind, outs: [], live: true, starts: [], stopped: false, connect(o) { n.outs.push(o); return o; }, disconnect() { n.live = false; }, start(at) { n.starts.push(at === undefined ? log.now() : at); }, stop() { n.stopped = true; } }, extra);
    log.nodes.push(n); return n;
  }
  log.now = () => performance.now() / 1000;
  log.Ctx = function () {
    const c = this; c.state = 'running'; c.sampleRate = 8000; c.destination = { kind: 'destination' };
    Object.defineProperty(c, 'currentTime', { get: log.now });
    c.listener = { positionX: param(0), positionY: param(0), positionZ: param(0), forwardX: param(0), forwardY: param(0), forwardZ: param(-1), upX: param(0), upY: param(1), upZ: param(0) };
    c.createBuffer = (ch, len, rate) => ({ duration: len / rate, length: len, getChannelData: () => new Float32Array(len) });
    c.createBufferSource = () => node('source', { buffer: null });
    c.createGain = () => node('gain', { gain: param(1) });
    c.createDelay = () => node('delay', { delayTime: param(0) });
    c.createBiquadFilter = () => node('filter', { frequency: param(0), gain: param(0), Q: param(0), type: '' });
    c.createPanner = () => node('panner', { positionX: param(0), positionY: param(0), positionZ: param(0) });
    c.createStereoPanner = () => node('stereo', { pan: param(0) });
    c.createOscillator = () => node('osc', { frequency: param(0), detune: param(0), type: '' });
    c.createDynamicsCompressor = () => node('comp', { threshold: param(0), knee: param(0), ratio: param(0), attack: param(0), release: param(0) });
    c.resume = () => Promise.resolve(); c.close = () => { c.state = 'closed'; return Promise.resolve(); };
    log.ctxs.push(c);
  };
  return log;
}
const gfx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (k === 'measureText' ? () => ({ width: 10 }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {})), set: (o, k, v) => { o[k] = v; return true; } });

function loadTool() {
  delete window.StemLab; delete window.__alloEchoNavModel; delete window.__alloEchoTrainerPure;
  const reg = {};
  window.StemLab = { _registry: reg, isRegistered: (id) => !!reg[id], registerTool: (id, cfg) => { reg[id] = cfg; } };
  (0, eval)(SRC);
  return reg.echoTrainer;
}
async function mount(state, opts = {}) {
  const tool = loadTool();
  const app = { state: { echoTrainer: state || {} }, sr: [], toasts: [], xp: [], model: window.__alloEchoNavModel, pure: window.__alloEchoTrainerPure, el: document.createElement('div') };
  document.body.appendChild(app.el);
  function Host() {
    const [td, setTd] = React.useState(app.state); app.state = td; app.set = setTd;
    const put = (id, o) => setTd((p) => ({ ...p, [id]: { ...(p[id] || {}), ...o } }));
    return tool.render({ React, toolData: td, setToolData: setTd, t: (k, fb) => fb ?? k, theme: 'light', isDark: false, isContrast: !!opts.contrast, reduceMotion: !!opts.reduceMotion, icons: {},
      update: (id, k, v) => put(id, { [k]: v }), updateMulti: put, announceToSR: (m) => app.sr.push(m), addToast: (m) => app.toasts.push(m), awardXP: (a, n, why) => app.xp.push([n, why]), setStemLabTool() {} });
  }
  app.root = createRoot(app.el);
  await act(async () => { app.root.render(React.createElement(Host)); });
  apps.push(app);
  app.d = () => app.state.echoTrainer;
  app.run = async (ms) => { for (let left = ms; left > 0; left -= 96) await act(async () => { await vi.advanceTimersByTimeAsync(Math.min(96, left)); }); };
  app.$ = (s) => app.el.querySelector(s);
  app.click = async (s) => { const e = typeof s === 'string' ? app.$(s) : s; if (!e) throw new Error('nothing matches ' + s); await act(async () => { e.click(); }); };
  app.btn = (re) => [...app.el.querySelectorAll('button')].find((b) => re.test(b.textContent));
  app.key = async (code, type = 'keydown', o = {}) => { await act(async () => { app.$('[role="application"]').dispatchEvent(new KeyboardEvent(type, { code, key: o.key || code, bubbles: true, cancelable: true, ...o })); }); };
  app.hold = async (code, ms) => { await app.key(code); await app.run(ms); await app.key(code, 'keyup'); };
  // The notice comes back on every visit: accept it the way a student does.
  if (!opts.leaveNotice) { await app.click('[data-echotrainer-safety-ok]'); await app.run(50); }
  app.unmount = async () => { await act(async () => { app.root.unmount(); }); };
  return app;
}
const READY = { tutStep: 4 };
vi.setConfig({ testTimeout: 60000 }); // whole-page tests: a busy machine must not decide the result

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'] });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  React = req('react'); createRoot = req('react-dom/client').createRoot; act = React.act || req('react-dom/test-utils').act;
  audio = fakeAudio(); window.AudioContext = audio.Ctx; window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  HTMLCanvasElement.prototype.getContext = () => gfx;
  localStorage.clear(); sessionStorage.clear(); delete window.THREE; apps = [];
});
afterEach(async () => { for (const a of apps) await a.unmount(); document.body.innerHTML = ''; delete window.THREE; vi.useRealTimers(); });

// The real three.js scene code runs; only the drawing is replaced.
function use3D() {
  if (!window.__three) { (0, eval)(fs.readFileSync(THREE_FILE, 'utf8')); window.__three = window.THREE; }
  const real = window.__three;
  const calls = { setSize: 0 };
  window.THREE = Object.assign(Object.create(real), { WebGLRenderer: function () {
    const canvas = document.createElement('canvas');
    Object.assign(this, { domElement: canvas, shadowMap: {}, capabilities: { getMaxAnisotropy: () => 1 }, info: { render: {}, memory: {} }, setPixelRatio() {}, setSize() { calls.setSize++; }, setClearColor() {}, render() {}, dispose() {}, forceContextLoss() {}, getContext: () => ({ getExtension: () => null, getParameter: () => '' }) });
  } });
  window.AlloPostFXEnabled = false;
  return calls;
}
const goalOf = (map) => map.objects.find((o) => o.isGoal);
// Walks the shortest way with the real keys: turn, then hold W. Returns when the run ends.
async function walkTo(app, map, from, target, reach, stop) {
  const way = app.model.route.shortest(map, from, target, reach).pts;
  let angle = -Math.PI / 2, at = from.slice();
  for (const leg of way.slice(1)) {
    const want = Math.atan2(leg[1] - at[1], leg[0] - at[0]), turn = Math.atan2(Math.sin(want - angle), Math.cos(want - angle));
    if (Math.abs(turn) > 0.02) await app.hold(turn > 0 ? 'ArrowRight' : 'ArrowLeft', Math.abs(turn) / 2 * 1000);
    angle = want;
    await app.hold('KeyW', Math.hypot(leg[0] - at[0], leg[1] - at[1]) / 180 * 1000);
    at = leg;
    if (stop && stop()) return;
  }
  for (let k = 0; k < 12 && !(stop && stop()); k++) await app.hold('KeyW', 160);
}
const START = [400, 700];
// A small open room, built the way a student would, so one walk is the same in both views.
function openRoom(model) { return model.room.encode({ start: 137, goal: 65, cells: new Array(144).fill(0) }); }


describe('mystery rooms', () => {
  let M, X, B;
  beforeEach(() => { loadTool(); M = window.__alloEchoNavModel; X = M.mystery; B = M.room; });

  it('follow their level, stay clear of the start, and survive a trip through a code', () => {
    for (let lv = 1; lv <= 3; lv++) {
      const seen = new Set();
      for (let s = 1; s <= 80; s++) {
        const room = X.make(lv, s * 7919), solid = X.solid(room);
        expect(B.validate(room).ok).toBe(true);
        expect(B.decode(B.encode(room))).toEqual({ room });
        expect(solid.filter((k) => room.cells[k] === 6)).toHaveLength(X.PLAN[lv - 1][1]);
        const walls = solid.filter((k) => room.cells[k] === 1).length;
        expect(walls).toBeGreaterThanOrEqual(3 * lv); expect(walls).toBeLessThanOrEqual(6 * lv);
        solid.forEach((k) => { expect(Math.floor(k / 12)).toBeGreaterThan(0); expect(k % 12).toBeGreaterThan(0); expect(k % 12).toBeLessThan(11); });
        seen.add(solid.join());
      }
      expect(seen.size).toBeGreaterThan(60);
      expect(X.make(lv, 12345)).toEqual(X.make(lv, 12345));
    }
  });

  // A robot that only gets distance and direction: it stands on open squares, clicks in six directions, and marks the
  // square each echo came from. If it can draw the room, the echoes hold everything a student needs.
  it('can be mapped completely from the echoes alone', () => {
    let worst = 100;
    for (let lv = 1; lv <= 3; lv++) for (let s = 1; s <= 12; s++) {
      const room = X.make(lv, s * 104729), map = B.toMap(room, 1), votes = {};
      map.objects = map.objects.filter((o) => !o.isGoal);
      for (let k = 0; k < 144; k++) {
        if (room.cells[k]) continue;
        const p = B.center(k);
        for (let q = 0; q < 6; q++) M.castFan(map, [], p.x, p.y, q * Math.PI / 3).forEach((hit) => {
          if (!(hit.px < 260)) return; // near echoes only, as a careful student would
          const x = p.x + Math.cos(hit.angle) * (hit.px + 1), y = p.y + Math.sin(hit.angle) * (hit.px + 1);
          if (x < 40 || y < 40 || x > 760 || y > 760) return; // the outer wall
          const c = X.cellAt(x, y); votes[c] = (votes[c] || 0) + 1;
        });
      }
      worst = Math.min(worst, X.score(room, Object.keys(votes).filter((c) => votes[c] >= 50).map(Number)).pct);
    }
    expect(worst).toBe(100);
  });

  it('compares fairly: hits, misses, extras and squares that are one off', () => {
    const room = B.empty(); [40, 41, 42].forEach((k) => { room.cells[k] = 1; });
    expect(X.score(room, [40, 41, 42])).toMatchObject({ hit: 3, miss: 0, extra: 0, pct: 100 });
    expect(X.score(room, [])).toMatchObject({ hit: 0, miss: 3, pct: 0 });
    const off = X.score(room, [52, 53, 54]);
    expect(off).toMatchObject({ hit: 0, miss: 3, extra: 3, near: 3, pct: 0 }); expect(X.tip(off)).toBe('near');
    expect(X.score(room, [40, 41, 42, 100])).toMatchObject({ pct: 75, near: 0 });
    // Marking everything is not a way to win.
    expect(X.score(room, [...Array(144).keys()]).pct).toBeLessThan(5);
    // Squares at the two ends of neighboring rows are not next to each other.
    const edge = B.empty(); edge.cells[23] = 1; expect(X.score(edge, [24]).near).toBe(0);
  });

  it('turns a wait into squares the way the lesson says', () => {
    for (let n = 1; n <= 8; n++) expect(X.squares(M.delaySec(3 * n) * 1000)).toBe(n);
  });

  it('a damaged save ends the game or is repaired, and never throws', () => {
    const code = B.encode(X.make(1, 5)), ok = { lv: 1, code, marks: [3, 4], tries: 1, said: true, shown: false };
    expect(X.clean(ok)).toEqual(ok);
    [null, 5, 'x', [], {}, { lv: 9, code }, { lv: 1, code: 'ECHO1-0000' }, { lv: '1', code }].forEach((v) => expect(X.clean(v)).toBeNull());
    expect(X.clean({ lv: 1, code, marks: [3, 3, -1, 200, 1.5, 'x', null], tries: 99, said: 'yes', shown: 1 })).toEqual({ lv: 1, code, marks: [3], tries: 3, said: false, shown: false });
    expect(X.cleanBest({ 1: 50, 2: 'x', 3: 900, 4: 5 })).toEqual({ 1: 50 });
    const P = window.__alloEchoTrainerPure;
    expect(P.cleanSavedField('mysteryBest', { 1: 80 }, {})).toEqual({ 1: 80 }); expect(P.cleanSavedField('mysteryBest', 'junk', {})).toBeUndefined();
  });
});

describe('playing a mystery room', () => {
  const start = async (lv, extra) => {
    const app = await mount({ tutStep: 4, moreOpen: true, fold_mystery: true, ...(extra || {}) });
    await app.click('[data-echotrainer-mys-start="' + lv + '"]'); await app.run(100);
    return app;
  };
  const cell = (app, k) => app.$('[data-echotrainer-mystery] [data-cell="' + k + '"]');

  it('has no beacon, no Reveal button, and shows nothing of the room before the check', async () => {
    const app = await start(1);
    expect(app.d().envType).toBe('custom');
    expect(app.$('[data-echotrainer-view="reveal"]')).toBeNull(); expect(app.$('[data-echotrainer-beacon]')).toBeNull();
    await app.key('Space'); await app.run(200);
    expect(app.$('[data-echotrainer-count]').textContent).toMatch(/In front: (no echo|\d+ ms, about \d+ squares?).*Left: (no echo|\d+ ms, about \d+ squares?).*Right: (no echo|\d+ ms, about \d+ squares?)/); // the room is random: in 1 of 8, no wall on the left is near enough
    expect(app.el.textContent).not.toContain(app.d().mystery.code);
    expect([...app.el.querySelectorAll('[data-echotrainer-mystery] [role="gridcell"]')].every((c) => /Empty/.test(c.getAttribute('aria-label')))).toBe(true);
    // Walking for a while never ends the run: there is nothing to find by walking.
    await app.hold('KeyW', 3000); expect(app.d().goalFoundThisRun).toBe(false);
  });

  it('a right map scores 100%, pays once, and shows the comparison', async () => {
    const app = await start(2), X = app.model.mystery, room = app.model.room.decode(app.d().mystery.code).room;
    for (const k of X.solid(room)) await app.click(cell(app, k));
    await app.click('[data-echotrainer-mys-check]'); await app.run(50);
    expect(app.$('[data-echotrainer-mystery]').dataset.echotrainerMystery).toBe('shown');
    expect(app.$('[data-echotrainer-mystery]').textContent).toMatch(/Match: 100%.*exactly right/);
    expect(app.sr.join(' ')).toMatch(/Match: 100%/);
    expect(app.xp).toEqual([[10, 'Mystery room level 2']]); expect(app.d().mysteryBest).toEqual({ 2: 100 });
    expect(app.$('[data-echotrainer-view="reveal"]')).toBeTruthy();
    await app.click('[data-echotrainer-mys-new]'); await app.run(50);
    const again = app.model.room.decode(app.d().mystery.code).room;
    for (const k of X.solid(again)) await app.click(cell(app, k));
    await app.click('[data-echotrainer-mys-check]');
    expect(app.xp).toHaveLength(1);
  });

  it('three checks, words that fit the mistake, and no second check of the same map', async () => {
    const app = await start(1), X = app.model.mystery, solid = X.solid(app.model.room.decode(app.d().mystery.code).room);
    const check = () => app.$('[data-echotrainer-mys-check]');
    expect(check().disabled).toBe(true);
    await app.click(cell(app, solid[0])); expect(check().textContent).toContain('3');
    await app.click(check()); expect(app.$('[data-echotrainer-mys-said]').textContent).toMatch(/still missing/); expect(check().disabled).toBe(true);
    const wrong = solid[0] % 12 > 1 && !solid.includes(solid[0] - 24) && solid[0] >= 24 ? solid[0] - 24 : [...Array(144).keys()].find((k) => solid.every((q) => Math.abs((q % 12) - (k % 12)) > 1 || Math.abs(Math.floor(q / 12) - Math.floor(k / 12)) > 1));
    await app.click(cell(app, wrong)); expect(app.$('[data-echotrainer-mys-said]')).toBeNull();
    await app.click(check()); expect(app.$('[data-echotrainer-mys-said]').textContent).toMatch(/second place/);
    await app.click(cell(app, wrong)); await app.click(check());
    expect(app.d().mystery).toMatchObject({ tries: 3, shown: true });
    expect(cell(app, solid[0]).getAttribute('aria-label')).toMatch(/you marked it/); expect(cell(app, solid[1]).getAttribute('aria-label')).toMatch(/you missed it/);
    await app.click(cell(app, 5)); expect(app.d().mystery.marks).toEqual([solid[0]]); // a finished map cannot be changed
  });

  it('giving up shows the room without points, and leaving goes back to a room with a beacon', async () => {
    const app = await start(3);
    await app.click('[data-echotrainer-mys-show]');
    expect(app.d().mystery.shown).toBe(true); expect(app.xp).toHaveLength(0); expect(app.d().mysteryBest).toBeUndefined();
    await app.click(app.btn(/Back to the Simple Room/)); await app.run(50);
    expect(app.d()).toMatchObject({ envType: 'simple_room', mystery: null }); expect(app.$('[data-echotrainer-beacon]')).toBeTruthy(); expect(app.$('[data-echotrainer-mystery]')).toBeNull();
  });

  it('the map works by keyboard and does not walk the student around', async () => {
    const app = await start(1); const at = app.d().mystery, grid = app.$('[data-echotrainer-mystery] [role="grid"]');
    const press = async (key) => { await act(async () => { (document.activeElement && grid.contains(document.activeElement) ? document.activeElement : grid.querySelector('[tabindex="0"]')).dispatchEvent(new KeyboardEvent('keydown', { key, code: key, bubbles: true, cancelable: true })); }); };
    const from = Number(grid.querySelector('[tabindex="0"]').dataset.cell);
    await press('ArrowUp'); await press('ArrowLeft'); await press('Enter');
    expect(app.d().mystery.marks).toEqual([from - 13]); expect(document.activeElement.dataset.cell).toBe(String(from - 13));
    await press('Enter'); expect(app.d().mystery.marks).toEqual([]); expect(app.d().mystery.code).toBe(at.code);
    expect(app.d().clicks).toBe(0);
  });

  it('level 1 counts squares for you, higher levels and Audio Only do not', async () => {
    const two = await start(2); await two.key('Space'); await two.run(100); expect(two.$('[data-echotrainer-count]')).toBeNull(); await two.unmount();
    const one = await start(1, { viewMode: 'audio' }); await one.key('Space'); await one.run(100); expect(one.$('[data-echotrainer-count]')).toBeNull();
  });
});

describe('one echo, one name, one number', () => {
  it('the ear trainer says what its own table shows', async () => {
    const app = await mount({ tutStep: 4, moreOpen: true });
    const left = app.btn(/Left or right\?/) || app.$('[data-echotrainer-ear-start="side"]');
    expect(left).toBeTruthy(); await app.click(left); await app.run(2500);
    for (let i = 0; i < 3; i++) {
      await app.click([...app.el.querySelectorAll('[data-echotrainer-ear] button')].find((b) => /^Left$/.test(b.textContent.trim()))); await app.run(100);
      const text = app.$('[data-echotrainer-ear]').textContent, said = /about (\d+) degrees to the (left|right), ([\d.]+) m away\. Its echo came back after ([\d.]+) ms/.exec(text);
      expect(said, text.slice(0, 300)).toBeTruthy();
      const row = [...app.el.querySelectorAll('[data-echotrainer-ear] table tr')].map((r) => r.textContent).find((r) => r.includes('°'));
      expect(row).toContain(said[1] + '° ' + said[2]); expect(row).toContain(said[4]); expect(row).toContain(said[3]);
      await app.click(app.btn(/^Next/)); await app.run(2500);
    }
  });

  it('the strip says "In front" and explains how wide that is', async () => {
    const app = await mount({ tutStep: 4, traceOpen: true });
    await app.key('Space'); await app.run(100);
    expect(app.$('[data-echotrainer-readout] svg').getAttribute('aria-label')).toMatch(/^In front: /);
    expect(app.$('[data-echotrainer-readout]').textContent).toMatch(/"In front" means up to 20° to either side/);
  });
});

describe('the click and its echoes', () => {
  // The 3D filter holds sound back about 6 ms. If only the echoes pass through it, every wall sounds 1 m too far away.
  const ends = (node, hops = 0) => node.kind === 'destination' ? [hops] : node.outs.flatMap((o) => ends(o, hops + (node.kind === 'panner' ? 1 : 0)));
  it('all pass through exactly one 3D filter, so the wait between them is the one on screen', async () => {
    const app = await mount({ ...READY });
    audio.clear();
    await app.click('[data-echotrainer-click]');
    const sources = audio.nodes.filter((n) => n.kind === 'source');
    expect(sources.length).toBeGreaterThan(5);
    for (const s of sources) expect(ends(s)).toEqual([1]);
    const straight = audio.nodes.filter((n) => n.kind === 'panner' && n.positionX.value === 0 && n.positionZ.value === -1);
    expect(straight).toHaveLength(1);
  });
});

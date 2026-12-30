// Echo Navigator, mounted and played: real keys, a real clock (stepped by the test), a recording
// AudioContext and, for 3D, the real three.js r128 with a renderer that draws nothing.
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

describe('one click, one picture', () => {
  it('one press of Space is one click, a held Space is still one, and the picture shows that click', async () => {
    const app = await mount({ ...READY });
    audio.clear();
    await app.key('Space'); await app.key('Space', 'keydown', { repeat: true }); await app.key('Space', 'keydown', { repeat: true }); await app.key('Space', 'keyup');
    await app.run(100);
    expect(app.d().clicks).toBe(1);
    const direct = audio.nodes.filter((n) => n.kind === 'gain' && Math.abs(n.gain.value - 0.25) < 1e-9);
    expect(direct).toHaveLength(1);
    expect(app.$('[data-echotrainer-trace]')).toBe(null);          // the first screen gains one button, not a panel
    await app.click('[data-echotrainer-trace-toggle]');
    // Every wait in the table is the wait of a delay node that was really played, at the level it was played at.
    const played = audio.nodes.filter((n) => n.kind === 'delay').map((n) => n.delayTime.value * 1000);
    const rows = [...app.el.querySelectorAll('[data-echotrainer-trace-table] tbody tr')].map((r) => [...r.children].map((c) => c.textContent));
    expect(rows.length).toBeGreaterThan(1);
    rows.forEach((r) => { const ms = parseFloat(r[2]); expect(played.some((p) => Math.abs(p - ms) < 0.051), r.join(' ')).toBe(true); expect(parseFloat(r[3])).toBeCloseTo(ms / 1000 * 343 / 2, 0); });
    const gains = audio.nodes.filter((n) => n.kind === 'gain').map((n) => Math.round(n.gain.value / 0.35 * 100));
    rows.forEach((r) => expect(gains).toContain(Number(/(\d+)%/.exec(r[4])[1])));
  });

  it('the slow replay plays the same echoes 20 times slower, can be stopped, and leaves nothing behind', async () => {
    const app = await mount({ ...READY });
    await app.key('Space'); await app.run(900); await app.click('[data-echotrainer-trace-toggle]');
    const ms = [...app.el.querySelectorAll('[data-echotrainer-trace-table] tbody tr')].map((r) => parseFloat(r.children[2].textContent));
    audio.clear(); const t0 = audio.log ? 0 : performance.now() / 1000;
    await app.click('[data-echotrainer-slow]');
    const at = audio.nodes.filter((n) => n.kind === 'source').map((n) => n.starts[0]).sort((x, y) => x - y);
    expect(at).toHaveLength(ms.length + 1);
    ms.forEach((v, k) => expect(Math.abs((at[k + 1] - at[0]) * 1000 - v * 20)).toBeLessThan(1.1));
    expect(at[0] - t0).toBeCloseTo(0.12, 2);
    // The marked echo is the one that is sounding.
    await app.run((at[1] - t0) * 1000 + 40);
    expect(app.$('[data-echotrainer-trace-now]').textContent).toContain('echo 1 of ' + ms.length); expect(app.$('[data-echotrainer-trace-now]').textContent).toContain('Slowed down 20 times');
    await app.click('[data-echotrainer-slow]');
    expect(audio.nodes.every((n) => !n.live)).toBe(true);
    await app.click('[data-echotrainer-slow]'); await app.run(4000);
    expect(app.$('[data-echotrainer-trace-now]').textContent).not.toContain('Now:'); expect(audio.nodes.filter((n) => n.kind === 'source').every((n) => !n.live)).toBe(true);
  });

  it('is not there when it would give an answer away', async () => {
    const app = await mount({ ...READY, traceOpen: true });
    await app.key('Space'); await app.run(100);
    expect(app.$('[data-echotrainer-trace]')).not.toBe(null);
    await app.click('[data-echotrainer-distquiz]'); await app.run(100);
    expect(app.$('[data-echotrainer-trace]')).toBe(null); expect(app.$('[data-echotrainer-readout]').textContent).not.toMatch(/\d ms/);
    const quiz = app.d().distChallenge; expect(quiz.active).toBe(true);
    await app.set((p) => ({ ...p, echoTrainer: { ...p.echoTrainer, distChallenge: null, moreOpen: true } })); await app.run(50);
    expect(app.$('[data-echotrainer-trace]')).not.toBe(null);
    // The hard-or-soft quiz: loudness for a known distance IS the answer, so the numbers go away there too.
    await app.click(app.btn(/Material Quiz/)); await app.run(100);
    expect(app.d().matQuiz.active).toBe(true);
    expect(app.$('[data-echotrainer-trace]')).toBe(null); expect(app.$('[data-echotrainer-readout]').getAttribute('data-echotrainer-readout')).toBe('hidden');
    await app.key('KeyR'); expect(app.sr[app.sr.length - 1]).toContain('hidden while you guess');
    await app.click('[data-echotrainer-mat-choice="hard"]'); await app.run(50);
    expect(app.$('[data-echotrainer-trace]')).not.toBe(null);
    await app.click('[data-echotrainer-view="audio"]'); await app.run(50);
    expect(app.$('[data-echotrainer-trace]')).toBe(null);
  });
});

describe('the same run, whichever view it was walked in', () => {
  async function play(threeD) {
    if (threeD) use3D(); else delete window.THREE;
    const app = await mount({ ...READY });
    const code = openRoom(app.model);
    await app.set((p) => ({ ...p, echoTrainer: { ...p.echoTrainer, envType: 'custom', roomCode: code, seed: 11 } })); await app.run(100);
    expect(!!app.$('[data-echotrainer-minimap]')).toBe(threeD);
    const map = app.model.room.toMap(app.model.room.decode(code).room, 11), goal = goalOf(map), from = [map.start.x, map.start.y];
    expect(app.$('[data-echotrainer-debrief]')).toBe(null);
    await app.key('Space'); await app.key('Space', 'keyup'); await app.run(100);
    await app.hold('ArrowRight', 400); await app.hold('KeyW', 1200); await app.key('Space'); await app.key('Space', 'keyup'); // a detour first
    await app.hold('ArrowLeft', 400); await app.hold('KeyD', 5000);                                                        // into the east wall: one bump
    expect(app.$('[data-echotrainer-debrief]')).toBe(null); expect(app.d().goalFoundThisRun).toBeFalsy();
    const ended = () => app.d().goalFoundThisRun;
    // Back along the room with real keys until the beacon ends the run.
    await app.hold('KeyW', (from[1] - goal.y) / 180 * 1000 - 940);
    for (let k = 0; k < 60 && !ended(); k++) await app.hold('KeyA', 160);
    expect(ended()).toBe(true); await app.run(50);
    const card = app.$('[data-echotrainer-debrief]');
    return { app, walked: Number(/walked ([\d.]+) m/.exec(card.textContent)[1]), short: Number(/about ([\d.]+) m/.exec(card.textContent)[1]), eff: Number(/(\d+)% efficient/.exec(card.textContent)[1]),
      clicks: Number(/Click \((\d+)\)/.exec(card.textContent)[1]), bumps: Number(/Bump \((\d+)\)/.exec(card.textContent)[1]), tip: card.querySelector('[data-echotrainer-tip]').getAttribute('data-echotrainer-tip'), row: app.d().runHistory[0], bumpsState: app.d().bumps };
  }
  it('2D: shows walked, shortest, clicks and bumps once the beacon is found, and only then', async () => {
    const r = await play(false);
    expect(r.eff).toBe(Math.round(r.short / r.walked * 100)); expect(r.eff).toBeLessThan(80);
    expect(r.clicks).toBe(2); expect(r.bumps).toBe(1); expect(r.bumpsState).toBe(1);
    expect(r.row).toMatchObject({ env: 'custom', clicks: 2, bumps: 1, xp: 0, eff: r.eff });
    // A new run takes the map away again.
    await r.app.click('[data-echotrainer-again]'); await r.app.run(50);
    expect(r.app.$('[data-echotrainer-debrief]')).toBe(null); expect(r.app.d().envType).toBe('custom');
  });
  it.skipIf(!HAS_THREE)('3D: gives the same numbers for the same keys', async () => {
    const flat = await play(false), deep = await play(true);
    expect(deep.short).toBe(flat.short); expect(Math.abs(deep.walked - flat.walked)).toBeLessThan(0.6); expect(Math.abs(deep.eff - flat.eff)).toBeLessThanOrEqual(2);
    ['clicks', 'bumps', 'tip', 'bumpsState'].forEach((k) => expect(deep[k], k).toEqual(flat[k]));
  }, 60000);

  it('does not write state every frame while walking', async () => {
    const app = await mount({ ...READY }); await app.run(300);
    const before = app.state; await app.hold('KeyW', 600);
    expect(app.state).toBe(before);
  });

  it.skipIf(!HAS_THREE)('3D does not resize the renderer on every frame', async () => {
    const calls = use3D(); const app = await mount({ ...READY }); await app.run(300);
    const n = calls.setSize; await app.run(1000);
    expect(calls.setSize).toBe(n);
  }, 60000);
});

describe('goals, waypoints and farming', () => {
  it('a real place still scores as before, once', async () => {
    const app = await mount({ ...READY });
    const map = app.model.world.generateEnvironment('simple_room', 42), at = app.model.world.spawnPoint(map), goal = goalOf(map);
    await app.key('Space'); await app.key('Space', 'keyup');
    await walkTo(app, map, [at.x, at.y], goal, goal.r + 10, () => app.d().goalFoundThisRun);
    expect(app.d().goalFoundThisRun).toBe(true);
    expect(app.d().goalsFound).toBe(1); expect(app.d().goalEnvs).toEqual(['simple_room']); expect(app.xp).toHaveLength(1);
    await app.run(3000); expect(app.d().goalsFound).toBe(1); expect(app.xp).toHaveLength(1);
    expect(app.$('[data-echotrainer-debrief]')).not.toBe(null); expect(app.d().runHistory[0].eff).toBeGreaterThan(75);
  });

  it('switching the waypoint challenge while standing on the beacon does not score it again', async () => {
    const app = await mount({ ...READY, goalsFound: 9, envType: 'park', moreOpen: true });
    const before = app.d().goalsFound;
    for (let k = 0; k < 4; k++) { await app.click(app.btn(/Waypoint/)); await app.run(400); }
    expect(app.d().goalsFound).toBe(before); expect(app.xp).toEqual([]);
    expect(app.d().waypointMode).toBe(false);
  });

  it('every waypoint of every route is a place a person can stand, in every layout', () => {
    loadTool(); const M = window.__alloEchoNavModel, at = SRC.indexOf('var WAYPOINT_ROUTES = '), routes = (0, eval)('(' + SRC.slice(at + 22, SRC.indexOf('\n  };', at)) + '\n})');
    Object.keys(routes).forEach((env) => { for (let s = 1; s <= 25; s++) { const map = M.world.generateEnvironment(env, s * 3331), from = M.world.spawnPoint(map); routes[env].points.forEach((p) => { expect(M.world.canMoveTo(p.x, p.y, map), env + ' ' + p.label).toBe(true); expect(M.route.shortest(map, [from.x, from.y], p, 20), env + ' ' + p.label).not.toBe(null); }); } });
  }, 60000);

  it('waypoints work in the flat view, and the beacon does not end a waypoint route', async () => {
    const app = await mount({ ...READY, goalsFound: 9, envType: 'park', moreOpen: true, difficulty: 'easy' });
    await app.click(app.btn(/Waypoint/)); await app.run(100);
    const seed = app.d().seed, map = app.model.world.generateEnvironment('park', seed), at = app.model.world.spawnPoint(map);
    await walkTo(app, map, [at.x, at.y], { x: 200, y: 430 }, 14, () => app.d().waypointIdx > 0);
    expect(app.d().waypointIdx).toBe(1);
    expect(app.$('[data-echotrainer-waypoint]').textContent).toContain('Waypoint 2 of 4: Fountain');
    expect(app.d().goalFoundThisRun).toBe(false);
  }, 60000);

  it('finding the beacon in a built room earns nothing: no XP, no goal, no place, no quiz credit', async () => {
    const app = await mount({ ...READY, moreOpen: true, fold_build: true, blindWins: 0 });
    const cells = new Array(144).fill(0); cells[65] = 1; // the beacon is three squares ahead, with a wall behind it
    const near = app.model.room.encode({ start: 137, goal: 101, cells });
    await app.set((p) => ({ ...p, echoTrainer: { ...p.echoTrainer, roomDraft: near } })); await app.run(50);
    await app.click('[data-echotrainer-view="audio"]');
    for (let k = 0; k < 3; k++) {
      await app.click('[data-echotrainer-explore]'); await app.run(100);
      expect(app.d().envType).toBe('custom'); expect(document.activeElement.getAttribute('role')).toBe('application'); // the keyboard lands on the room
      await app.click('[data-echotrainer-distquiz]'); await app.run(50);
      const right = String(app.d().distChallenge.targetDist);
      await app.click([...app.el.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(right + ' m')) ); await app.run(50);
      for (let n = 0; n < 20 && !app.d().goalFoundThisRun; n++) await app.hold('KeyW', 160);
      expect(app.d().goalFoundThisRun).toBe(true);
    }
    const d = app.d();
    expect(app.xp).toEqual([]); expect(d.goalsFound || 0).toBe(0); expect(d.blindWins || 0).toBe(0); expect(d.goalEnvs || []).toEqual([]);
    expect(d.batMasterWin).toBeFalsy(); expect(d.schoolWin).toBeFalsy(); expect(d.quizScored || []).toEqual([]);
    expect(app.model.goalEnvList(d)).toEqual([]);
    expect(app.$('[data-echotrainer-success]').textContent).toContain('Built rooms earn no XP');
    expect(app.$('[data-echotrainer-success]').textContent).not.toContain('New place open');
    expect(JSON.parse(Object.entries(localStorage).map(([, v]) => v).find((v) => /goalsFound|roomDraft/.test(v)) || '{}').envType).not.toBe('custom');
  }, 60000);

  it('a partner\'s code opens the room without drawing it, and a bad code says why', async () => {
    const app = await mount({ ...READY, moreOpen: true, fold_build: true });
    const field = () => app.$('[data-echotrainer-code-in]');
    const type = async (v) => { await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field(), v); field().dispatchEvent(new Event('input', { bubbles: true })); }); };
    const own = app.d().roomDraft;
    for (const [code, says] of [['', 'Paste or type'], ['hello', 'not a room code'], ['ECHO2-0000', 'different version'], ['ECHO1-0000-0000', 'wrong or missing']]) { await type(code); await app.click('[data-echotrainer-code-go]'); expect(app.$('#echotrainer-code-msg').textContent).toContain(says); expect(app.d().envType).not.toBe('custom'); }
    const sealed = app.model.room.empty(); for (let c = 0; c < 12; c++) sealed.cells[60 + c] = 1;
    await type(app.model.room.encode(sealed)); await app.click('[data-echotrainer-code-go]'); expect(app.$('#echotrainer-code-msg').textContent).toContain('cannot be reached');
    await type(app.model.room.encode(app.model.room.example())); await app.click('[data-echotrainer-code-go]'); await app.run(50);
    expect(app.d().envType).toBe('custom'); expect(app.d().viewMode).toBe('echo'); expect(app.d().hasRevealed).toBe(false); expect(app.d().roomDraft).toBe(own);
    expect(app.$('[data-echotrainer-debrief]')).toBe(null); expect(app.d().moreOpen).toBe(false);
  });
});

describe('ear training on the page', () => {
  const openMenu = () => mount({ ...READY, moreOpen: true });
  it('never puts the answer on the page or in saved data before it is given', async () => {
    const app = await openMenu();
    for (const kind of ['side', 'nearer', 'gap', 'count']) for (const eye of [false, true]) {
      await app.click(app.btn(eye ? /By the echo picture/ : /By ear/)); await app.click('[data-echotrainer-ear-start="' + kind + '"]'); await app.run(600);
      const strip = (h) => h.replace(/ (id|for|aria-describedby)="[^"]*"/g, '');
      const pages = {}, was = JSON.stringify(app.state);
      for (let n = 0; n < 12; n++) {
        const panel = app.$('[data-echotrainer-ear="ask"]'), text = strip(panel.outerHTML);
        // Nothing names a distance, an angle or a direction beyond the answer buttons themselves.
        const words = [...panel.querySelectorAll('*')].filter((e) => !e.closest('svg') && !e.children.length).map((e) => e.textContent).join(' ');
        expect(words).not.toMatch(/\d+(\.\d+)? ?(ms|m|degrees|°)|right\.|Not this time/); panel.querySelectorAll('svg').forEach((g) => expect(g.getAttribute('aria-label')).not.toMatch(/\d/));
        expect(text).not.toMatch(/data-answer|title=/);
        if (!eye) { const key = text.replace(/Try \d+ of 12/, ''); pages[key] = (pages[key] || 0) + 1; }
        expect(JSON.stringify(app.state)).toBe(was);
        await app.click('[data-echotrainer-ear-choice]'); expect(app.$('[data-echotrainer-ear-told]').textContent).toMatch(/\d/);
        await app.click('[data-echotrainer-ear-next]'); await app.run(520);
      }
      // By ear, all twelve questions look exactly alike.
      if (!eye) expect(Object.keys(pages)).toHaveLength(1);
      expect(app.$('[data-echotrainer-ear="done"]').textContent).toMatch(/Result: \d+ of 12 right/);
      expect(app.d().earResults[kind + (eye ? '_eye' : '_ear')]).toBeTruthy();
      await app.click(app.btn(/Other exercises/));
    }
    // XP once per exercise, however often and whichever way it is done.
    expect(app.xp.map((x) => x[0])).toEqual([5, 5, 5, 5]);
  }, 60000);

  it('plays exactly the echoes of the try, by itself, from their real directions', async () => {
    const app = await openMenu(); vi.spyOn(Math, 'random').mockReturnValue(0.25);
    await app.click('[data-echotrainer-ear-start="side"]'); audio.clear(); await app.run(600); vi.restoreAllMocks();
    const ses = app.model.ear.start('side', Math.floor(0.25 * 2e9) + 1), hits = app.model.ear.next(ses).clicks[0].filter((h) => h.px < app.model.RANGE_PX);
    const src = audio.nodes.filter((n) => n.kind === 'source'), t0 = Math.min(...src.map((n) => n.starts[0]));
    expect(src).toHaveLength(hits.length + 1);
    // The click has a 3D filter of its own, straight ahead, so it is held back exactly as long as the echoes are.
    const [mouth, ...pans] = audio.nodes.filter((n) => n.kind === 'panner');
    expect([mouth.positionX.value, mouth.positionY.value, mouth.positionZ.value]).toEqual([0, 0, -1]); expect(pans).toHaveLength(hits.length);
    hits.forEach((h, k) => {
      expect(src.some((n) => Math.abs(n.starts[0] - t0 - app.model.delaySecFromPx(h.px)) < 1e-9)).toBe(true);
      expect(Math.atan2(pans[k].positionX.value, -pans[k].positionZ.value)).toBeCloseTo(h.rel, 9);
      expect(audio.nodes.some((n) => n.kind === 'gain' && Math.abs(n.gain.value - app.model.gainFromPx(h.px, h.ref) * 0.35) < 1e-9)).toBe(true);
    });
    await app.click(app.btn(/Stop this exercise/)); expect(audio.nodes.filter((n) => n.kind === 'source').every((n) => !n.live)).toBe(true);
  });

  it('a miss is explained with the real numbers', async () => {
    const app = await openMenu(); await app.click('[data-echotrainer-ear-start="nearer"]'); await app.run(600);
    let told; for (let n = 0; n < 12; n++) { await app.click('[data-echotrainer-ear-choice="first"]'); told = app.$('[data-echotrainer-ear-told]'); if (told.getAttribute('data-echotrainer-ear-told') === 'wrong') break; await app.click('[data-echotrainer-ear-next]'); await app.run(520); }
    const m = /First wall: ([\d.]+) m, echo after ([\d.]+) ms\. Second wall: ([\d.]+) m, echo after ([\d.]+) ms/.exec(told.textContent);
    expect(told.textContent).toContain('Not this time.'); expect(Number(m[1])).toBeGreaterThan(Number(m[3]));
    [[1, 2], [3, 4]].forEach(([d, t]) => expect(Number(m[t])).toBeCloseTo(app.model.delaySec(Number(m[d])) * 1000, 0));
  });

  it('stops the run clock and the room while it is open, and needs the safety notice first', async () => {
    const locked = await mount({ ...READY, moreOpen: true }, { leaveNotice: true });
    expect(locked.$('[data-echotrainer-ear-start="side"]').disabled).toBe(true); expect(locked.$('[data-echotrainer-explore]') === null || locked.$('[data-echotrainer-explore]').disabled).toBe(true);
    const app = await mount({ ...READY, moreOpen: true, goalsFound: 9 });
    const map = app.model.room.encode({ start: 137, goal: 101, cells: new Array(144).fill(0) });
    await app.set((p) => ({ ...p, echoTrainer: { ...p.echoTrainer, envType: 'custom', roomCode: map, seed: 3 } })); await app.run(50);
    await app.click('[data-echotrainer-ear-start="side"]'); await app.run(30000);
    for (let n = 0; n < 20 && !app.d().goalFoundThisRun; n++) await app.hold('KeyW', 160);
    expect(app.d().runHistory[0].time).toBeLessThan(5);
  });
});

describe('the room itself', () => {
  it('beeps faster the nearer the beacon is', () => {
    loadTool(); const M = window.__alloEchoNavModel; let last = 0;
    for (let px = 5; px <= 200; px += 5) { expect(M.beepEverySec(px)).toBeGreaterThanOrEqual(last); last = M.beepEverySec(px); }
    expect(M.beepEverySec(200) / M.beepEverySec(20)).toBeGreaterThan(5);
  });
  it('time on the safety notice is not part of the run', async () => {
    const app = await mount({ ...READY }, { leaveNotice: true }); await app.run(20000);
    await app.click('[data-echotrainer-safety-ok]');
    const map = app.model.world.generateEnvironment('simple_room', 42), at = app.model.world.spawnPoint(map), goal = goalOf(map);
    await walkTo(app, map, [at.x, at.y], goal, goal.r + 10, () => app.d().goalFoundThisRun);
    expect(app.d().goalFoundThisRun).toBe(true); expect(app.d().runHistory[0].time).toBeLessThan(15);
  });
  it('the run clock stops while the tab is hidden, and at the beacon', async () => {
    const app = await mount({ ...READY }); const hide = async (v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); await act(async () => { document.dispatchEvent(new Event('visibilitychange')); }); };
    try {
      await app.run(2000); await hide(true); await app.run(60000); await hide(false);
      const map = app.model.world.generateEnvironment('simple_room', 42), at = app.model.world.spawnPoint(map), goal = goalOf(map);
      await walkTo(app, map, [at.x, at.y], goal, goal.r + 10, () => app.d().goalFoundThisRun);
      expect(app.d().runHistory[0].time).toBeGreaterThanOrEqual(2); expect(app.d().runHistory[0].time).toBeLessThan(17);
    } finally { delete document.hidden; }
  });
  it('the 3D view is one press away when the app has not loaded the engine, and says so when it cannot', async () => {
    const app = await mount({ ...READY, moreOpen: true }); expect(app.$('[data-echotrainer-load3d]')).toBe(null); // no loader, no button
    let asked = null, fail; window.StemLab.ensureThree = (o) => { asked = o; return new Promise((ok, no) => { fail = no; }); };
    await app.set((p) => ({ ...p, n: 1 })); await app.run(20);
    await app.click('[data-echotrainer-load3d]'); expect(asked).toEqual({ orbit: false }); expect(app.$('[data-echotrainer-load3d]').disabled).toBe(true);
    await act(async () => { fail(new Error('blocked')); });
    expect(app.$('[data-echotrainer-load3d]').parentElement.textContent).toContain('could not load'); expect(app.$('[data-echotrainer-load3d]').disabled).toBe(false);
  });
  it('in the contrast theme, which forces the text colour, no material number sits on a coloured fill', async () => {
    const app = await mount({ ...READY, moreOpen: true, fold_build: true }, { contrast: true });
    for (const m of app.model.room.MATS) {
      await app.click('[data-echotrainer-material="' + m + '"]'); await app.click('[data-cell="0"]');
      expect(app.$('[data-cell="0"] span').style.backgroundColor, m).toBe('rgb(0, 0, 0)'); expect(app.$('[data-cell="0"] span').style.borderTopWidth, m).toBe('3px');
      expect(app.$('[data-echotrainer-material="' + m + '"] span').style.backgroundColor, m).toBe('transparent');
    }
  });
  it('the builder marks each material with its own number, the same one its button shows', async () => {
    const app = await mount({ ...READY, moreOpen: true, fold_build: true }); const marks = [];
    for (const m of app.model.room.MATS) {
      await app.click('[data-echotrainer-material="' + m + '"]'); await app.click('[data-cell="0"]');
      const mark = app.$('[data-cell="0"]').textContent; marks.push(mark);
      expect(app.$('[data-echotrainer-material="' + m + '"]').textContent.startsWith(mark)).toBe(true); expect(app.$('[data-cell="0"]').getAttribute('aria-label')).toMatch(new RegExp(m, 'i'));
    }
    expect(new Set(marks).size).toBe(app.model.room.MATS.length); expect(marks).not.toContain('');
  });
  it('leaving in the middle of everything leaves no sound, no timer and no key listener', async () => {
    const app = await mount({ ...READY, moreOpen: true }); await app.key('Space'); await app.run(50);
    await app.click('[data-echotrainer-trace-toggle]'); await app.click('[data-echotrainer-slow]'); await app.click('[data-echotrainer-ear-start="count"]');
    const el = app.$('[role="application"]');
    await app.unmount(); apps.length = 0; await vi.advanceTimersByTimeAsync(2000);
    expect(vi.getTimerCount()).toBe(0); expect(audio.ctxs.every((c) => c.state === 'closed')).toBe(true);
    audio.clear(); document.body.appendChild(el); el.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true })); expect(audio.nodes).toEqual([]);
  });
  it('reduced motion: the replay marks each echo but no line slides, and the route has no play button', async () => {
    const app = await mount({ ...READY, moreOpen: true }, { reduceMotion: true }); await app.key('Space'); await app.run(50);
    await app.click('[data-echotrainer-trace-toggle]'); await app.click('[data-echotrainer-slow]'); await app.run(2500);
    expect(app.$('[data-echotrainer-trace-now]').textContent).toMatch(/Now: echo/);
    expect(app.$('[data-echotrainer-trace] svg line[style*="display: none"]')).not.toBe(null);
    expect(app.el.querySelectorAll('animate')).toHaveLength(0);
  });
});

describe('saved state is input', () => {
  const JUNK = [null, 0, -1, NaN, Infinity, '', 'x', '9', true, [], [null], ['x'], [[]], {}, { active: true }, { a: { b: 1 } }, { active: true, options: 'hard', result: 5 }, { log: [null, 3], hypothesis: 4, explanation: 7, understood: true }];
  const KEYS = ['clicks', 'bumps', 'sightClicks', 'goalsFound', 'blindWins', 'seed', 'viewMode', 'clickType', 'difficulty', 'envType', 'roomCode', 'roomDraft', 'beaconZone', 'runHistory', 'quizScored', 'goalEnvs', 'earResults', 'lastEcho', 'distChallenge', 'matQuiz', '_echoHunt', 'waypointIdx', 'waypointMode', 'tutStep', 'traceOpen', 'moreOpen', 'fold_build', 'matQuizCorrect', 'goalFoundThisRun'];
  it('no value of any field stops the page from drawing', async () => {
    const tool = loadTool(); const { renderToStaticMarkup } = req('react-dom/server');
    const draw = (state) => renderToStaticMarkup(React.createElement(() => tool.render({ React, toolData: { echoTrainer: state }, setToolData() {}, t: (k, fb) => fb ?? k, theme: 'light', icons: {}, update() {}, updateMulti() {}, announceToSR() {}, addToast() {}, awardXP() {}, setStemLabTool() {} })));
    // Every field meets every value: once with all fields broken together, once with the ones that choose the screen kept good.
    const screen = { moreOpen: true, fold_build: true, envType: 'park', goalsFound: 9, waypointMode: true };
    JUNK.forEach((_, j) => [{}, screen].forEach((keep) => { const state = Object.fromEntries(KEYS.map((k, i) => [k, JUNK[(i + j) % JUNK.length]])); expect(() => draw({ ...state, moreOpen: true, ...keep }), 'round ' + j).not.toThrow(); }));
    for (const v of JUNK) expect(() => draw(v)).not.toThrow();
    const html = draw({ moreOpen: true, goalsFound: 'Infinity', runHistory: [{ time: 5, env: '<b>x</b>', mode: {} }, null, { time: 'x' }] });
    expect(html).not.toContain('NaN'); expect(html).not.toContain('[object Object]'); expect(html).not.toContain('<b>x</b>');
  }, 90000);
  it('a saved string does not open a place', () => {
    loadTool(); const P = window.__alloEchoTrainerPure;
    expect(P.cleanEchoState({ goalsFound: '9' }).goalsFound).toBe(0);
    expect(P.cleanSavedField('envType', 'park', { goalsFound: '9' })).toBeUndefined(); expect(P.cleanSavedField('envType', 'park', { goalsFound: 9 })).toBe('park');
    const ok = { clicks: 3, runHistory: [{ env: 'cave', mode: 'Echo Vision', time: 3, clicks: 1, bumps: 0, xp: 20 }], quizScored: ['a'] };
    expect(P.cleanEchoState(ok)).toBe(ok);              // a good save is passed through untouched
  });
  it('an older save still opens, with its progress', async () => {
    const app = await mount({ goalsFound: 6, goalEnvs: ['cave', 'park'], runHistory: [{ env: 'cave', mode: 'Audio-only', difficulty: 'Navigator', time: 40, clicks: 9, bumps: 1, xp: 29 }], envType: 'cave', tutStep: 4 });
    expect(app.d().envType).toBe('cave'); expect(app.model.goalEnvList(app.d())).toEqual(['cave', 'park']); expect(app.el.textContent).toContain('Cave System');
  });
});

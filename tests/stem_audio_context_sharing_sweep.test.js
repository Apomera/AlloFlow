// @vitest-environment jsdom
//
// STEM Lab: a tool that creates an AudioContext either closes it or takes the host's shared one.
//
// WebKit (Safari, so every iPad) refuses a fifth live AudioContext with QuotaExceededError, and a context a tool
// creates and never closes stays live for the rest of the session. 80 STEM tools create one; 69 never closed it,
// each caching its own per page (Universe made a fresh one per beep). A student who visited four sound-making
// tools lost sound in every later one: the creation threw inside try/catch and the click went silent (Echo
// Navigator and Road Ready each hit this and fixed only themselves). Chrome has no cap but keeps every leaked
// context's audio thread running. The host now owns one shared context; the 69 tools take it through
// `window.StemLab.audioContext()`, and the 11 that close their own keep their own.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { sliceBetween } from './helpers/anchored_slice.js';

const ROOT = process.cwd();
const DIRS = ['stem_lab', 'desktop/web-app/public/stem_lab'];
const HELPER_CALL = 'window.StemLab.audioContext ? window.StemLab.audioContext() : new (window.AudioContext || window.webkitAudioContext)()';
// The same host-first choice with a stricter typeof guard (Geology Explorer, 09-30).
const HELPER_CALL_TYPEOF = "typeof window.StemLab.audioContext === 'function') ? window.StemLab.audioContext() : new (window.AudioContext || window.webkitAudioContext)()";
const CREATE = /new\s*\(?\s*(?:window\.)?(?:webkit)?AudioContext/g;
const ASSIGN = /([A-Za-z_$][\w$.]*)\s*=\s*new\s*\(?\s*(?:window\.)?(?:webkit)?AudioContext[A-Za-z]*(?:\s*\|\|\s*window\.webkitAudioContext\s*\))?\s*\(\)/g;
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// A tool "closes its own" when some reference it assigned the context to is closed, or a close() lands on an
// audio-named receiver (refs and runtime bags carry the context under another name).
// Linear scans: ASSIGN's leading identifier group, and a leading [\w$.]+ before
// .close(), are retried at every offset of the long data runs some tools embed,
// which made this sweep quadratic (over 100 s on a loaded machine). Anchor on the
// fixed text instead and read the identifier backwards; ASSIGN is applied only to
// a bounded window ending at each `new AudioContext(...)()`.
function identBefore(source, at, chars) {
  let from = at;
  while (from > 0 && chars.test(source[from - 1])) from -= 1;
  return source.slice(from, at);
}
// Every creation: the inline `new (window.AudioContext ...)` and `new X()` through an alias
// (`var AC = window.AudioContext || window.webkitAudioContext`), which 26 tools use. Anchored on fixed text.
function creations(source) {
  const at = [...source.matchAll(new RegExp(CREATE.source, 'g'))].map((m) => m.index);
  const aliases = new Set();
  for (let i = source.indexOf('window.AudioContext'); i !== -1; i = source.indexOf('window.AudioContext', i + 1)) {
    if (!/^window\.AudioContext\s*\|\|\s*window\.webkitAudioContext/.test(source.slice(i, i + 80))) continue;
    const lhs = source.slice(Math.max(0, i - 80), i).match(/([A-Za-z_$][\w$]*)\s*=\s*\(?\s*$/);
    if (lhs) aliases.add(lhs[1]);
  }
  for (const alias of aliases) {
    for (const m of source.matchAll(new RegExp('new\\s+' + esc(alias) + '\\s*\\(', 'g'))) at.push(m.index);
  }
  return [...new Set(at)];
}
function closesItsOwn(source) {
  source = source.split('?.close(').join('.close('); // audioContext?.close() (Field Journeys)
  const idents = new Set(); let m;
  const create = new RegExp(CREATE.source, 'g');
  // ASSIGN, split at `new`: the right-hand side must complete a call, and the
  // left-hand identifier is read from a bounded window just before it.
  const rhs = new RegExp('^' + sliceBetween(ASSIGN.source, 'new', null, { label: 'ASSIGN right-hand side' }));
  while ((m = create.exec(source))) {
    if (!rhs.test(source.slice(m.index, m.index + 120))) continue;
    const lhs = source.slice(Math.max(0, m.index - 200), m.index).match(/([A-Za-z_$][\w$.]*)\s*=\s*$/);
    if (lhs) idents.add(lhs[1]);
  }
  for (const id of idents) {
    const base = id.replace(/\.current$/, '');
    if (new RegExp(esc(id) + '(\\.current)?\\.close\\(').test(source) || new RegExp(esc(base) + '(\\.current)?\\.close\\(').test(source)) return true;
  }
  const closers = [];
  for (let at = source.indexOf('.close()'); at !== -1; at = source.indexOf('.close()', at + 1)) {
    const receiver = identBefore(source, at, /[\w$.]/);
    if (receiver) closers.push(receiver + '.close()');
  }
  return closers.some((x) => /ctx|Ctx|AC\b|audio|Audio|Context/.test(x));
}

describe('STEM Lab AudioContext sharing (sweep)', () => {
  const tools = readdirSync(resolve(ROOT, 'stem_lab')).filter((name) => /^stem_tool_.*\.js$/.test(name));

  it('every tool that creates an AudioContext shares the host one or closes its own, in root and in the desktop mirror', { timeout: 60000 }, () => {
    const leaking = [];
    let shared = 0, own = 0;
    for (const dir of DIRS) {
      for (const name of tools) {
        const source = readFileSync(resolve(ROOT, dir, name), 'utf8');
        const at = creations(source), creates = at.length;
        if (!creates) continue;
        const viaHelper = source.split(HELPER_CALL).length - 1 + source.split(HELPER_CALL_TYPEOF).length - 1;
        // Host-first if/else (Aquarium, Physics, Universe; graphing tools via `var SL = window.StemLab`): the host's
        // context is taken just before, and the own one is only the fallback on a page with no host.
        const hostFirst = at.filter((i) => /(?:window\.StemLab|\bSL)\.audioContext\(\)/.test(source.slice(Math.max(0, i - 400), i))).length;
        if (viaHelper === creates || hostFirst === creates) { if (dir === 'stem_lab') shared += 1; continue; }
        if (closesItsOwn(source)) { if (dir === 'stem_lab') own += 1; continue; }
        leaking.push(dir + '/' + name + ' (' + (creates - viaHelper) + ' private, never closed)');
      }
    }
    expect(leaking, 'replace new (window.AudioContext || window.webkitAudioContext)() with (window.StemLab && ' + HELPER_CALL + ')').toEqual([]);
    expect(shared, 'tools on the shared context').toBeGreaterThanOrEqual(69);
    expect(own, 'tools closing their own').toBeGreaterThanOrEqual(11);
  });

  it('the host helper is present in all three host-module copies', () => {
    for (const hostPath of ['stem_lab/stem_lab_module.js', 'desktop/web-app/public/stem_lab/stem_lab_module.js', 'desktop/web-app/public/stem_lab_module.js']) {
      const host = readFileSync(resolve(ROOT, hostPath), 'utf8');
      const at = host.indexOf('audioContext: function () {');
      expect(at, hostPath + ' exposes audioContext').toBeGreaterThan(-1);
      const body = host.slice(at, at + 900);
      expect(body).toContain("shared.state !== 'closed'");
      expect(body).toContain("shared.state === 'suspended'");
      expect(body).toContain('shared.close = function () { return Promise.resolve(); }');
    }
  });
});

describe('window.StemLab.audioContext', () => {
  const MODULE = readFileSync(resolve(ROOT, 'stem_lab/stem_lab_module.js'), 'utf8');
  const REACT = readFileSync(resolve(ROOT, 'desktop/web-app/node_modules/react/umd/react.production.min.js'), 'utf8');
  let made;
  class FakeAudioContext {
    constructor() { made.push(this); this.state = 'running'; this.resumed = 0; }
    resume() { this.resumed += 1; this.state = 'running'; return Promise.resolve(); }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
    close() { this.state = 'closed'; return Promise.resolve(); }
  }
  beforeAll(() => {
    delete window.StemLab;
    window.AlloModules = {};
    window.__alloT = (k, fb) => fb || k;
    new Function(REACT)();
    window.React = window.React || globalThis.React;
    new Function(MODULE)();
  });
  afterEach(() => {
    delete window.AudioContext;
    delete window.webkitAudioContext;
    delete window.StemLab._sharedAudioContext;
  });

  it('hands every caller the same context', () => {
    made = [];
    window.AudioContext = FakeAudioContext;
    const a = window.StemLab.audioContext();
    const b = window.StemLab.audioContext();
    expect(a).toBe(b);
    expect(made.length).toBe(1);
  });

  it('makes close() a no-op on the shared instance so one tool cannot silence the rest', async () => {
    made = [];
    window.AudioContext = FakeAudioContext;
    const shared = window.StemLab.audioContext();
    await shared.close();
    expect(shared.state).toBe('running');
    expect(window.StemLab.audioContext()).toBe(shared);
  });

  it('resumes a context another tool suspended, because the caller is about to play', () => {
    made = [];
    window.AudioContext = FakeAudioContext;
    const shared = window.StemLab.audioContext();
    shared.suspend();
    expect(window.StemLab.audioContext()).toBe(shared);
    expect(shared.state).toBe('running');
    expect(shared.resumed).toBe(1);
  });

  it('replaces a context that really did close (a page-level teardown), and honours the webkit prefix', () => {
    made = [];
    window.webkitAudioContext = FakeAudioContext;
    const first = window.StemLab.audioContext();
    FakeAudioContext.prototype.close.call(first); // bypass the guard: the platform closed it
    expect(first.state).toBe('closed');
    const second = window.StemLab.audioContext();
    expect(second).not.toBe(first);
    expect(made.length).toBe(2);
  });

  it('throws what a tool\'s own `new` would when Web Audio is missing, so existing try/catch paths keep their meaning', () => {
    expect(() => window.StemLab.audioContext()).toThrow();
  });
});

describe('tools that used to suspend "their" context', () => {
  it('Geometry World mutes with a flag every sound helper reads, not by suspending the shared context', () => {
    // Suspending the shared context would silence every other tool, and any other tool's sound would undo the mute.
    for (const dir of DIRS) {
      const source = readFileSync(resolve(ROOT, dir, 'stem_tool_geometryworld.js'), 'utf8');
      expect(source).toContain('function getAC() { if (_gwMuted) return null;');
      expect(source).toContain('_gwMuted = !!soundMuted;');
      expect(source).toContain('_gwMuted = newMuted;');
      expect(source).not.toContain('ac.suspend()');
    }
  });
});

// @vitest-environment jsdom
//
// STEM Lab: every copy button reaches the clipboard through window.StemLab.writeClipboard.
//
// Gemini Canvas refuses navigator.clipboard by permissions policy, so a tool that calls it directly fails on
// every click there while passing every test on a normal origin (memory: educator evaluation's "Copy Code.gs",
// 2026-09-01). 48 STEM tools called it directly; eight already went through the shell's alloCopyText first and
// keep their own route (Brain Atlas has no direct call at all), App Lab only quotes the call in a tutorial string, and the other 38 (60 buttons) now
// call the host helper, which keeps writeText's contract (resolves on success, rejects once every path has
// failed) so each tool's then / catch / await handlers mean what they always meant. Order inside the helper:
// alloCopyText (it carries the execCommand fallback Canvas needs), then the Clipboard API, then execCommand.
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();
const DIRS = ['stem_lab', 'desktop/web-app/public/stem_lab'];
const HELPER_CALL = 'window.StemLab.writeClipboard || function (value) { return navigator.clipboard.writeText(value); })(';
const RAW = /(window\.)?navigator\.clipboard\.writeText\(/g;
const RAW_ONE = /(window\.)?navigator\.clipboard\.writeText\(/; // .test() on a /g regex is stateful
const OWN_ROUTE = /typeof window\.alloCopyText\s*===\s*'function'/; // Butterfly writes it without spaces
// App Lab teaches the Clipboard API; its one hit is sample code inside a template literal.
const SAMPLE = { 'stem_tool_applab.js': "await navigator.clipboard.writeText('Hello!');" };
// Helper first: these call the API directly only when window.StemLab.writeClipboard is absent. Each guard
// covers ONE direct call starting within GUARD_REACH characters after it, so a second call cannot hide behind it.
const HELPER_FIRST = {
  'stem_tool_lifeskills.js': "if (window.StemLab && typeof window.StemLab.writeClipboard === 'function') {",
  'stem_tool_nuclearlab.js': 'var write = (window.StemLab && window.StemLab.writeClipboard)',
  // 10-05: colony history CSV and the study record copy try the host helper first.
  'stem_tool_beehive.js': 'write = window.StemLab && window.StemLab.writeClipboard',
  // Climate report recovery also supports hosts without navigator.clipboard.
  'stem_tool_climateExplorer.js': 'var helper = window.StemLab && window.StemLab.writeClipboard;',
  // 11-18: copy buttons written helper-first since this sweep (teacher CSVs, summaries, plans, exports).
  'stem_tool_arithmetic.js': "var api = window.StemLab && typeof window.StemLab.writeClipboard === 'function' ? window.StemLab.writeClipboard : null;",
  'stem_tool_citylab.js': "var api = window.StemLab && typeof window.StemLab.writeClipboard === 'function' ? window.StemLab.writeClipboard : null;",
  'stem_tool_heatlab.js': "var api = window.StemLab && typeof window.StemLab.writeClipboard === 'function' ? window.StemLab.writeClipboard : null;",
  'stem_tool_unitconvert.js': "var api = window.StemLab && typeof window.StemLab.writeClipboard === 'function' ? window.StemLab.writeClipboard : null;",
  'stem_tool_multtable.js': "var write = window.StemLab && typeof window.StemLab.writeClipboard === 'function' ? function(s) { return window.StemLab.writeClipboard(s); }",
  'stem_tool_nutritionlab.js': 'var writer = window.StemLab && window.StemLab.writeClipboard;',
  // 674ad195a5: the field and density notebook copies pick `var writer = (... typeof window.StemLab.writeClipboard === 'function') ? helper : direct`.
  'stem_tool_rocks.js': "typeof window.StemLab.writeClipboard === 'function'",
  'stem_tool_skatelab.js': "var writer = window.StemLab && typeof window.StemLab.writeClipboard === 'function'",
  // 34e0cbbf36 / 6f07776b4d: helper-first with a guarded fallback, `writeClipboard || function (value) { return navigator.clipboard && ... ? navigator.clipboard.writeText(value) : ...`.
  'stem_tool_a11yauditor.js': 'window.StemLab && window.StemLab.writeClipboard || function (value) { return',
  'stem_tool_coding.js': 'window.StemLab && window.StemLab.writeClipboard || function (value) { return',
  'stem_tool_statslab.js': 'window.StemLab && window.StemLab.writeClipboard || function (value) { return',
};
const GUARD_REACH = 700;
const HELPER_AT = HELPER_CALL.indexOf('navigator.clipboard.writeText(');
// The same helper-first fallback written compactly, e.g. Anatomy and Art Studio's
// `(window.StemLab && window.StemLab.writeClipboard || function(value){return navigator.clipboard.writeText(value);})(`.
const HELPER_FALLBACK_BEFORE = /window\.StemLab\.writeClipboard\s*\|\|\s*function\s*\(\s*value\s*\)\s*\{\s*return\s*$/;

function count(source, needle) { return source.split(needle).length - 1; }

// Direct calls that are neither the HELPER_CALL fallback nor covered by this file's HELPER_FIRST guard.
function unguardedDirect(source, name) {
  const guard = HELPER_FIRST[name];
  const guards = [];
  for (let at = guard ? source.indexOf(guard) : -1; at !== -1; at = source.indexOf(guard, at + 1)) guards.push(at);
  const used = new Set();
  let direct = 0;
  for (const m of source.matchAll(RAW)) {
    const at = m.index + (m[1] ? m[1].length : 0);
    if (source.startsWith(HELPER_CALL, at - HELPER_AT)) continue;
    if (HELPER_FALLBACK_BEFORE.test(source.slice(Math.max(0, at - 160), at))) continue;
    const cover = guards.filter((g) => g < at && at - g <= GUARD_REACH && !used.has(g)).pop();
    if (cover === undefined) direct += 1; else used.add(cover);
  }
  return direct;
}

describe('STEM Lab clipboard route (sweep)', () => {
  const tools = readdirSync(resolve(ROOT, 'stem_lab')).filter((name) => /^stem_tool_.*\.js$/.test(name));

  it('no tool calls navigator.clipboard.writeText except through the helper, its own alloCopyText route, or App Lab\'s sample', { timeout: 60000 }, () => {
    const leaking = [];
    let routed = 0;
    for (const dir of DIRS) {
      for (const name of tools) {
        const source = readFileSync(resolve(ROOT, dir, name), 'utf8');
        const raw = (source.match(RAW) || []).length;
        if (!raw) continue;
        if (SAMPLE[name]) {
          if (count(source, SAMPLE[name]) !== raw) leaking.push(dir + '/' + name + ' (a real call beside the sample)');
          continue;
        }
        if (OWN_ROUTE.test(source)) continue;
        const direct = unguardedDirect(source, name);
        if (direct) leaking.push(dir + '/' + name + ' (' + direct + ' direct)');
        else if (dir === 'stem_lab') routed += 1;
      }
    }
    expect(leaking, 'replace navigator.clipboard.writeText( with (' + HELPER_CALL).toEqual([]);
    expect(routed, 'tools routed through the helper').toBeGreaterThanOrEqual(38);
  });

  it('the eight tools with their own route still try alloCopyText before the Clipboard API', { timeout: 60000 }, () => {
    const own = tools.filter((name) => OWN_ROUTE.test(readFileSync(resolve(ROOT, 'stem_lab', name), 'utf8')) && RAW_ONE.test(readFileSync(resolve(ROOT, 'stem_lab', name), 'utf8')));
    expect(own.length).toBeGreaterThanOrEqual(8);
    for (const name of own) {
      const source = readFileSync(resolve(ROOT, 'stem_lab', name), 'utf8');
      expect(source.search(OWN_ROUTE), name).toBeLessThan(source.search(RAW_ONE));
    }
  });

  it('the host helper keeps writeText\'s contract, in all three host-module copies', () => {
    for (const hostPath of ['stem_lab/stem_lab_module.js', 'desktop/web-app/public/stem_lab/stem_lab_module.js', 'desktop/web-app/public/stem_lab_module.js']) {
      const host = readFileSync(resolve(ROOT, hostPath), 'utf8');
      const at = host.indexOf('writeClipboard: function (text) {');
      expect(at, hostPath + ' exposes writeClipboard').toBeGreaterThan(-1);
      const body = host.slice(at, at + 2400);
      expect(body).toContain("typeof window.alloCopyText === 'function'");
      expect(body).toContain("document.execCommand('copy')");
      expect(body).toContain('Promise.reject(new Error(');
      expect(body).toContain('focused.focus()');
    }
  });
});

describe('window.StemLab.writeClipboard', () => {
  const MODULE = readFileSync(resolve(ROOT, 'stem_lab/stem_lab_module.js'), 'utf8');
  const REACT = readFileSync(resolve(ROOT, 'desktop/web-app/node_modules/react/umd/react.production.min.js'), 'utf8');
  let saved;
  beforeAll(() => {
    delete window.StemLab;
    window.AlloModules = {};
    window.__alloT = (k, fb) => fb || k;
    new Function(REACT)();
    window.React = window.React || globalThis.React;
    new Function(MODULE)();
    saved = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  });
  afterEach(() => {
    delete window.alloCopyText;
    if (saved) Object.defineProperty(navigator, 'clipboard', saved); else delete navigator.clipboard;
    document.execCommand = undefined;
    document.body.innerHTML = '';
  });
  const setClipboard = (value) => Object.defineProperty(navigator, 'clipboard', { configurable: true, value });

  it('exists on the host', () => {
    expect(typeof window.StemLab.writeClipboard).toBe('function');
  });

  it('prefers the shell helper and resolves on its true', async () => {
    const calls = [];
    window.alloCopyText = async (text) => { calls.push(text); return true; };
    setClipboard({ writeText: async () => { throw new Error('should not be used'); } });
    await expect(window.StemLab.writeClipboard('hello')).resolves.toBeUndefined();
    expect(calls).toEqual(['hello']);
  });

  it('rejects when the shell helper says false, so a tool\'s catch handler runs', async () => {
    window.alloCopyText = async () => false;
    await expect(window.StemLab.writeClipboard('x')).rejects.toThrow(/Ctrl\+C/);
  });

  it('uses the Clipboard API when there is no shell helper', async () => {
    const calls = [];
    setClipboard({ writeText: async (text) => { calls.push(text); } });
    await expect(window.StemLab.writeClipboard(42)).resolves.toBeUndefined();
    expect(calls).toEqual(['42']);
  });

  it('falls back to execCommand when the API rejects (the Canvas case), removes its textarea and hands focus back', async () => {
    setClipboard({ writeText: async () => { throw new DOMException('blocked', 'NotAllowedError'); } });
    const button = document.createElement('button');
    document.body.appendChild(button);
    button.focus();
    let copied = null;
    document.execCommand = (name) => { copied = document.activeElement && document.activeElement.value; return name === 'copy'; };
    await expect(window.StemLab.writeClipboard('from the lab')).resolves.toBeUndefined();
    expect(copied).toBe('from the lab');
    expect(document.querySelectorAll('textarea').length).toBe(0);
    expect(document.activeElement).toBe(button);
    document.execCommand = () => false;
    await expect(window.StemLab.writeClipboard('x')).rejects.toThrow(/Copy is not available here/);
    expect(document.querySelectorAll('textarea').length).toBe(0);
  });

  it('rejects, without throwing synchronously, when there is no clipboard at all', async () => {
    setClipboard(undefined);
    document.execCommand = undefined;
    let promise;
    expect(() => { promise = window.StemLab.writeClipboard('x'); }).not.toThrow();
    await expect(promise).rejects.toThrow();
    expect(document.querySelectorAll('textarea').length).toBe(0);
  });
});

// @vitest-environment jsdom
// Error Reporter — what a student in a live session sees (2026-09-23).
//
// Field report: a student joining a live session got "⚠ 15 errors". Every
// entry was weeks old (CDN timeouts from 08-16, AI 403s from builds that no
// longer exist): the buffer persisted in localStorage (per tab since 10-29), and the only pruning
// was by build tag, which on the web is always 'web'. The report also sent
// the live-session join secret (?allo_mb=) because entries and reports kept
// the full URL.
//
// Each scenario boots the REAL module in a fresh window with a seeded buffer.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = fs.readFileSync(process.env.REPORTER_SOURCE || path.join(ROOT, 'error_reporter_module.js'), 'utf8');

const SECRET = 'eyJ1IjoiaHR0cHM6Ly9zY3JpcHQuZ29vZ2xlLmNvbS9tYWNyb3Mvcy9BS2Z5Y2J6IiwiYyI6IkFCQ0RFIiwiayI6Inp6enp6enp6enp6enp6enp6enp6enoifQ';
// Any fragment is a leak: trace lines are cut at 110 chars, so check a prefix.
const SECRET_HEAD = SECRET.slice(0, 16);
const LIVE_URL = 'https://alloflow.example/app/?allo_mb=' + SECRET + '&allo_ai=off';
const HOUR = 60 * 60 * 1000;

function boot({ url = LIVE_URL, seed = null, before = null } = {}) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { url, runScripts: 'outside-only', virtualConsole: new VirtualConsole() });
  const w = dom.window;
  // 2026-11-27 (Item 3.4): diagnostics badge & panel are educator-only.
  w.__alloPendingCoachPosture = 'educator';
  if (seed) w.sessionStorage.setItem('alloflow_error_log', JSON.stringify(seed));
  w.console.log = () => {};
  w.__sent = [];
  w.__copied = '';
  Object.defineProperty(w.navigator, 'clipboard', {
    value: { writeText: (t) => { w.__copied = t; return Promise.resolve(); } },
    configurable: true,
  });
  w.fetch = (u, opts) => { w.__sent.push(JSON.parse(opts.body)); return new Promise(() => {}); };
  if (before) before(w);
  w.eval(SRC);
  return w;
}

function copiedLogOf(w) {
  if (!w.document.getElementById('allo-err-panel')) w.AlloModules.ErrorReporter.openPanel('errors');
  w.document.getElementById('aer-copy').click();
  return w.__copied;
}

const badgeText = (w) => {
  const b = w.document.getElementById('allo-err-badge');
  return b && b.style.display !== 'none' ? b.textContent : '';
};

const oldEntry = (ageMs, message, extra = {}) => ({
  ts: new Date(Date.now() - ageMs).toISOString(), level: 'error', message,
  stack: '', source: '', line: 0, column: 0, url: LIVE_URL, count: 1, v: 'web', ...extra,
});

// The technical log (entries' text, trace tails, the page query) is a teacher-view
// opt-in since 2026-10-28; these tests cover that path.
const teacherView = (win) => { win.__alloPendingCoachPosture = 'educator'; };
function fullLogReportOf(w) {
  if (!w.document.getElementById('allo-err-panel')) w.AlloModules.ErrorReporter.openPanel('errors');
  const box = w.document.getElementById('aer-include-log');
  expect(box, 'teacher view offers the full log').toBeTruthy();
  box.click();
  return reportOf(w);
}

function reportOf(w) {
  if (!w.document.getElementById('allo-err-panel')) w.AlloModules.ErrorReporter.openPanel('errors');
  let checkbox = w.document.getElementById('aer-review-confirm');
  expect(checkbox).toBeTruthy();
  expect(checkbox.disabled).toBe(false);
  checkbox.click();
  checkbox = w.document.getElementById('aer-review-confirm');
  if (!checkbox.checked) checkbox.click();
  expect(w.document.getElementById('aer-review-confirm').checked).toBe(true);
  expect(w.document.getElementById('aer-send').disabled).toBe(false);
  w.document.getElementById('aer-send').click();
  return w.__sent[w.__sent.length - 1];
}

describe('stale entries do not reach the badge', () => {
  it('weeks-old entries are dropped on load and removed from storage', () => {
    const seed = [];
    for (let i = 0; i < 13; i++) seed.push(oldEntry(38 * 24 * HOUR, '[CDN-TIMEOUT] Mod' + i + ' did not settle within 30 seconds'));
    seed.push(oldEntry(35 * 24 * HOUR, '[AIProvider] Fallback also failed: HTTP 403:'));
    const w = boot({ seed });
    expect(w.AlloModules.ErrorReporter.getBuffer()).toHaveLength(0);
    expect(badgeText(w)).toBe('');
    expect(JSON.parse(w.sessionStorage.getItem('alloflow_error_log'))).toHaveLength(0);
  });

  it('an earlier page load within 24 h stays in the log, labelled, but not on the badge', () => {
    const w = boot({ seed: [oldEntry(2 * HOUR, 'earlier failure A'), oldEntry(HOUR, 'earlier failure B')] });
    expect(w.AlloModules.ErrorReporter.getBuffer()).toHaveLength(2);
    expect(badgeText(w)).toBe('');
    w.AlloModules.ErrorReporter.openPanel('errors');
    expect(w.document.getElementById('allo-err-panel').textContent).toContain('earlier page load');
    // 2026-11-27 (Item 3.4): outgoing payload is choices-only v2 (error_count: 0); local Copy log labels earlier load.
    const r = reportOf(w);
    expect(r.schema).toBe('bug_report_v2');
    expect(r.error_count).toBe(0);
    const copied = copiedLogOf(w);
    expect(copied).toContain('This page load: 0 unresolved errors');
    expect(copied).toContain('[earlier page load]');
  });

  it('an error in THIS page load shows the badge', () => {
    const w = boot({ seed: [oldEntry(HOUR, 'earlier failure')] });
    w.console.error('now failure');
    expect(badgeText(w)).toContain('1 error');
  });

  it('a repeat of an earlier load\'s message is a new entry, not a silent ×2', () => {
    const w = boot({ seed: [oldEntry(HOUR, 'same failure')] });
    w.console.error('same failure');
    expect(w.AlloModules.ErrorReporter.getBuffer()).toHaveLength(2);
    expect(badgeText(w)).toContain('1 error');
  });
});

describe('module timeouts that recovered', () => {
  it('drops out of the count when the module arrives', () => {
    const w = boot();
    w.console.error('[CDN-TIMEOUT] SlowMod did not settle within 30 seconds');
    w.console.error('[CDN-TIMEOUT] GoneMod did not settle within 30 seconds');
    expect(badgeText(w)).toContain('2 errors');
    w.AlloModules.SlowMod = {};
    w.dispatchEvent(new w.CustomEvent('alloflow:module-registry-changed'));
    expect(badgeText(w)).toContain('1 error');
    const r = reportOf(w);
    expect(r.schema).toBe('bug_report_v2');
    expect(r.error_count).toBe(1);
    const copied = copiedLogOf(w);
    expect(copied).toContain('recovered: SlowMod loaded later');
    expect(copied).toContain('This page load: 1 unresolved error.');
  });

  it('a registry status of loaded also counts as recovered', () => {
    const w = boot({ before: (win) => { win.__alloModuleRegistry = {}; } });
    w.console.error('[CDN-TIMEOUT] RegMod did not settle within 30 seconds');
    expect(badgeText(w)).toContain('1 error');
    w.__alloModuleRegistry.RegMod = { status: 'loaded' };
    w.dispatchEvent(new w.CustomEvent('alloflow:module-registry-changed'));
    expect(badgeText(w)).toBe('');
  });

  it('a [CDN-FAIL] the pinned mirror rescued drops out too (older Canvas paste)', () => {
    const w = boot();
    w.console.error('[CDN-FAIL] MiscComponents network error, trying an approved immutable fallback:', {});
    w.console.error('[CDN-FAIL] DeadMod network error, trying an approved immutable fallback:', {});
    expect(badgeText(w)).toContain('2 errors');
    w.AlloModules.MiscComponents = {};
    w.dispatchEvent(new w.CustomEvent('alloflow:module-registry-changed'));
    expect(badgeText(w)).toContain('1 error');
    expect(reportOf(w).error_count).toBe(1);
    expect(copiedLogOf(w)).toContain('recovered: MiscComponents loaded later');
  });
});

describe('the live-session join secret never leaves the page', () => {
  it('is scrubbed from new entries, local Copy log, and the choices-only worker payload (2026-11-27 Item 3.4)', () => {
    const w = boot({ before: teacherView });
    w.console.error('fetch failed for https://x.example/api?key=AIzaSECRETKEY&v=1');
    const entry = w.AlloModules.ErrorReporter.getBuffer()[0];
    expect(entry.url).toContain('allo_mb=[redacted]');
    expect(entry.url).toContain('allo_ai=off');
    expect(entry.message).toContain('key=[redacted]');
    const r = reportOf(w);
    const all = JSON.stringify(r);
    expect(all).not.toContain(SECRET_HEAD);
    expect(all).not.toContain('AIzaSECRETKEY');
    expect(r.url_path).toBe('/app/');
    const copied = copiedLogOf(w);
    expect(copied).not.toContain(SECRET_HEAD);
    expect(copied).not.toContain('AIzaSECRETKEY');
  });

  it('is scrubbed from entries already sitting in storage', () => {
    const w = boot({ seed: [oldEntry(HOUR, 'x', { stack: 'at ' + LIVE_URL })] });
    expect(w.sessionStorage.getItem('alloflow_error_log')).not.toContain(SECRET_HEAD);
  });

  it('is scrubbed from session trace copy, which other modules write unscrubbed', () => {
    const w = boot({ before: (win) => {
      teacherView(win);
      win.__alloSessionSyncTrace = [{ at: Date.now(), event: 'mailbox:entry', detail: { href: LIVE_URL } }];
    } });
    w.console.error('x');
    w.AlloModules.ErrorReporter.openPanel('session');
    w.document.getElementById('aer-sess-copy').click();
    expect(w.__copied).toContain('mailbox:entry');
    expect(w.__copied).not.toContain(SECRET_HEAD);
  });

  it('also covers the homework link (?allo_mbp=)', () => {
    const w = boot({ url: 'https://alloflow.example/app/?allo_mbp=' + SECRET });
    w.console.error('x');
    expect(JSON.stringify(reportOf(w))).not.toContain(SECRET_HEAD);
    expect(copiedLogOf(w)).not.toContain(SECRET_HEAD);
  });
});

describe('session trace lines in local diagnostics', () => {
  it('prints the fields of entries that keep them at the top level in Session Copy diagnostics', () => {
    const w = boot({ before: (win) => {
      teacherView(win);
      win.__alloSessionSyncTrace = [{ at: new Date().toISOString(), event: 'mailbox:call-failed', a: 'poll', ms: 20013, code: 'allo/mailbox-timeout' }];
    } });
    w.console.error('x');
    w.AlloModules.ErrorReporter.openPanel('session');
    w.document.getElementById('aer-sess-copy').click();
    expect(w.__copied).toMatch(/mailbox:call-failed/);
    expect(w.__copied).toContain('allo/mailbox-timeout');
  });
});

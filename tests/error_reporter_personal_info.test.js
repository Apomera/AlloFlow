// Bug reports must be safe for students to send, and a student can end up in
// teacher mode, so safety cannot depend on the view. Since 2026-10-28:
// - every report, in any view, carries technical facts only, never text the app
//   logged (console.error arguments can hold an answer, a roster entry, a prompt);
// - the full technical log is a teacher-view opt-in, off by default;
// - everything sent, typed or captured, is scrubbed of personal details.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';

const source = readFileSync(process.env.REPORTER_SOURCE || 'error_reporter_module.js', 'utf8');
const redaction = createRequire(import.meta.url)('../identifier_redaction_module.js');
const windows = [];
const flush = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
const el = (w, id) => w.document.getElementById(id);
const PRIVATE = 'Saving the answer for Jordan Reyes jordan.reyes@school.example 207-555-0142';

// 2026-11-27 (Item 3.4): In-app reporter is educator-only and strictly choices-only
// (`bug_report_v2`), with zero free-text fields and zero console-log upload.
// Local Copy log (`aer-copy`) still scrubs personal details and roster names.
function boot({ teacher = true, url = 'https://alloflow.example/app/?lesson=water&student=jordan#step-3' } = {}) {
  vi.useFakeTimers();
  const w = new JSDOM('<html><body></body></html>', { url, runScripts: 'outside-only', virtualConsole: new VirtualConsole() }).window;
  windows.push(w);
  w.setTimeout = globalThis.setTimeout;
  w.clearTimeout = globalThis.clearTimeout;
  w.fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true, id: 'receipt-1' }) }));
  w.__copied = '';
  Object.defineProperty(w.navigator, 'clipboard', {
    value: { writeText: (t) => { w.__copied = t; return Promise.resolve(); } },
    configurable: true,
  });
  if (teacher) w.__alloPendingCoachPosture = 'educator';
  w.eval(source);
  return w;
}
function open(w) { w.AlloModules.ErrorReporter.openPanel('errors'); }
function send(w) {
  for (let i = 0; i < 3 && !el(w, 'aer-review-confirm').checked; i++) el(w, 'aer-review-confirm').click();
  expect(el(w, 'aer-send').disabled).toBe(false);
  el(w, 'aer-send').click();
  return JSON.parse(w.fetch.mock.calls.at(-1)[1].body);
}
function copyLog(w) {
  el(w, 'aer-copy').click();
  return w.__copied;
}

afterEach(() => {
  for (const w of windows.splice(0)) w.close();
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe('outgoing reports carry zero captured text and zero free text (2026-11-27 Item 3.4)', () => {
  it('blocks reporter in student/non-educator posture and never leaks console text in educator choices-only reports', async () => {
    const s = boot({ teacher: false });
    s.console.error(PRIVATE, { answer: 'My grandmother lives on 12 Elm Street' });
    open(s);
    expect(el(s, 'allo-err-panel')).toBeNull();

    const w = boot({ teacher: true });
    w.console.error(PRIVATE, { answer: 'My grandmother lives on 12 Elm Street' });
    open(w);
    expect(el(w, 'aer-include-log'), 'full log upload checkbox is removed').toBeNull();
    expect(el(w, 'aer-description'), 'free-text description box is removed').toBeNull();
    const sent = JSON.stringify(send(w));
    await flush();
    for (const leak of ['Jordan', 'jordan.reyes', '555-0142', 'Elm Street', 'grandmother', 'student=jordan', 'step-3']) {
      expect(sent.includes(leak), leak).toBe(false);
    }
    expect(JSON.parse(sent).schema).toBe('bug_report_v2');
    expect(copyLog(w)).toContain('message text from the app is not included');
    expect(copyLog(w)).toContain('View: teacher mode');
  });

  it('keeps an app diagnostic tag in local Copy log without leaking personal details', () => {
    const w = boot({ teacher: true });
    w.console.error('[CDN-FAIL] MiscModals network error, trying an approved immutable fallback:', { for: 'Jordan Reyes' });
    open(w);
    const copied = copyLog(w);
    expect(copied).toContain('[CDN-FAIL] MiscModals');
    expect(copied).not.toContain('approved immutable');
    expect(copied).not.toContain('Jordan');
    expect(JSON.stringify(send(w))).not.toContain('Jordan');
  });

  it('keeps an engine exception with its file and line in local Copy log, eliding long quoted values', () => {
    const w = boot({ teacher: true });
    const error = new w.Error("Cannot read properties of undefined (reading 'name')");
    w.dispatchEvent(new w.ErrorEvent('error', { message: "Uncaught TypeError: Cannot read properties of undefined (reading 'name')", filename: 'https://alloflow-cdn.pages.dev/view_misc_modals_module.js?v=abc', lineno: 42, colno: 7, error }));
    w.console.error("Uncaught Error: no match for 'a much longer quoted value that holds data'");
    open(w);
    const copied = copyLog(w);
    expect(copied).toContain("Cannot read properties of undefined (reading 'name')");
    expect(copied).toContain('view_misc_modals_module.js:42');
    expect(copied).not.toContain('a much longer quoted value');
    expect(JSON.stringify(send(w))).not.toContain('a much longer quoted value');
  });
});

describe('the rare cases: names inside error messages', () => {
  it('masks a likely name in an engine message in local Copy log and never sends it in v2 JSON', () => {
    const w = boot({ teacher: true });
    w.dispatchEvent(new w.ErrorEvent('error', { message: 'Uncaught Error: Could not find Jordan in the class list', filename: 'https://alloflow-cdn.pages.dev/teacher_module.js', lineno: 9, colno: 1, error: new w.Error('x') }));
    open(w);
    const copied = copyLog(w);
    expect(copied).not.toContain('Jordan');
    expect(copied).toContain('Could not find […] in the class list');
    expect(copied).toContain('teacher_module.js:9');
    expect(JSON.stringify(send(w))).not.toContain('Jordan');
  });

  it('removes the text Chrome quotes from a failed JSON parse', () => {
    const snippet = `SyntaxError: Unexpected token 'J', "Jordan wro"... is not valid JSON`;
    const w = boot({ teacher: true });
    w.dispatchEvent(new w.ErrorEvent('error', { message: 'Uncaught ' + snippet, filename: 'https://x.test/quiz_module.js', lineno: 3, colno: 1, error: new w.Error('x') }));
    open(w);
    const copied = copyLog(w);
    expect(copied).not.toContain('Jordan');
    expect(copied).toContain('is not valid JSON');
    expect(JSON.stringify(send(w))).not.toContain('Jordan');
  });
});

describe('local Copy log scrubbing of personal details and roster names', () => {
  const roster = JSON.stringify({ students: { 'Jordan Reyes': {}, 'Brave Otter': {} }, groups: {} });
  const LINE = 'Uncaught Error: Grading failed for Jordan Reyes, then Brave Otter; Reyes, Jordan retried; be brave';

  it('removes identifiers from engine exceptions in local Copy log while keeping timestamps', () => {
    const w = boot({ teacher: true });
    w.dispatchEvent(new w.ErrorEvent('error', {
      message: 'Uncaught Error: Ask Ms. Rivera (rivera@school.example, (207) 555-0142) student id 88231 DOB: 05/12/2014 SSN 123-45-6789 12 Elm Street',
      filename: 'https://x.test/app.js', lineno: 1, colno: 1, error: new w.Error('x'),
    }));
    open(w);
    const copied = copyLog(w);
    for (const leak of ['Rivera', 'rivera@', '555-0142', '88231', '05/12/2014', '123-45-6789', 'Elm Street']) {
      expect(copied.includes(leak), leak).toBe(false);
    }
    expect(JSON.stringify(send(w))).not.toContain('Rivera');
  });

  it('removes every full roster name from local Copy log and preserves common words', () => {
    const w = boot({ teacher: true });
    w.localStorage.setItem('alloflow_roster_key', roster);
    w.dispatchEvent(new w.ErrorEvent('error', { message: LINE, filename: 'https://x.test/app.js', lineno: 1, colno: 1, error: new w.Error('x') }));
    open(w);
    const copied = copyLog(w);
    expect(copied).not.toContain('Jordan Reyes');
    expect(copied).not.toContain('Brave Otter');
    expect(copied).not.toContain('Reyes, Jordan');
    expect(copied).toContain('be brave');
  });

  it('also removes single roster name parts when IdentifierRedaction is loaded, keeping common words', () => {
    const w = boot({ teacher: true });
    w.eval(readFileSync('identifier_redaction_module.js', 'utf8'));
    w.localStorage.setItem('alloflow_roster_key', roster);
    w.dispatchEvent(new w.ErrorEvent('error', { message: LINE, filename: 'https://x.test/app.js', lineno: 1, colno: 1, error: new w.Error('x') }));
    open(w);
    const copied = copyLog(w);
    expect(copied).not.toContain('Reyes');
    expect(copied).not.toContain('Jordan');
    expect(copied).toContain('be brave');
  });
});

describe('choices-only category & area selection (Item 3.4)', () => {
  it('sends strictly allowlisted category/area enums and offers no description textarea', () => {
    const w = boot({ teacher: true });
    open(w);
    expect(el(w, 'aer-description')).toBeNull();
    el(w, 'aer-category').value = 'audio';
    el(w, 'aer-category').dispatchEvent(new w.Event('change', { bubbles: true }));
    el(w, 'aer-area').value = 'reading';
    el(w, 'aer-area').dispatchEvent(new w.Event('change', { bubbles: true }));
    const sent = send(w);
    expect(sent.schema).toBe('bug_report_v2');
    expect(sent.category).toBe('audio');
    expect(sent.area).toBe('reading');
  });
});

describe('parity with IdentifierRedaction on the identifiers both remove', () => {
  it.each([
    ['email', 'Write to pat.lee@school.example today', 'pat.lee@school.example'],
    ['SSN', 'SSN 123-45-6789 on file', '123-45-6789'],
    ['phone', 'Call (207) 555-0142 after school', '555-0142'],
    ['labeled id', 'student id 88231 enrolled', '88231'],
    ['street address', 'Lives at 12 Elm Street now', '12 Elm Street'],
  ])('%s', (_, text, value) => {
    expect(redaction.scrubIdentifiers(text, {})).not.toContain(value);
    const w = boot({ teacher: true });
    w.dispatchEvent(new w.ErrorEvent('error', { message: 'Uncaught Error: ' + text, filename: 'https://x.test/app.js', lineno: 1, colno: 1, error: new w.Error('x') }));
    open(w);
    expect(copyLog(w)).not.toContain(value);
    expect(JSON.stringify(send(w))).not.toContain(value);
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const source = readFileSync(process.env.REPORTER_SOURCE || 'error_reporter_module.js', 'utf8');
const windows = [];
const logCanary = 'PRIVATE_DIAGNOSTIC_CANARY';
const response = (json, ok = true) => ({ ok, json: () => Promise.resolve(json) });
const flush = async () => { for (let index = 0; index < 8; index++) await Promise.resolve(); };
const element = (w, id) => w.document.getElementById(id);
const status = w => element(w, 'aer-submit-status').textContent;
const click = (w, id) => { expect(element(w, id)).toBeTruthy(); element(w, id).click(); };
const category = w => element(w, 'aer-category');
const pickCategory = (w, value) => {
  const field = category(w);
  expect(field).toBeTruthy();
  field.value = value;
  field.dispatchEvent(new w.Event('change', { bubbles: true }));
  return field;
};
const sentPayload = (w, index = 0) => JSON.parse(w.fetch.mock.calls[index][1].body);
function confirmReview(w) {
  let checkbox = element(w, 'aer-review-confirm');
  expect(checkbox).toBeTruthy();
  expect(checkbox.disabled).toBe(false);
  if (!checkbox.checked) checkbox.click();
  expect(element(w, 'aer-review-confirm').checked).toBe(true);
  expect(element(w, 'aer-send').disabled).toBe(false);
}

// 2026-11-27 (Item 3.4): diagnostics panel is educator-only, choices-only v2 (no #aer-description / #aer-include-log / Google Form).
function boot(fetchImpl = () => Promise.resolve(response({ ok: true, id: 'bug-receipt-123' })), { teacher = true } = {}) {
  vi.useFakeTimers();
  const w = new JSDOM('<html><body><button id="trigger">Diagnostics</button></body></html>', {
    url: 'https://example.test/app/?allo_mb=JOIN_SECRET', runScripts: 'outside-only', virtualConsole: new VirtualConsole(),
  }).window;
  windows.push(w);
  w.setTimeout = globalThis.setTimeout;
  w.clearTimeout = globalThis.clearTimeout;
  w.fetch = vi.fn(fetchImpl);
  w.open = vi.fn();
  w.alert = vi.fn();
  const clipboard = { writeText: vi.fn(() => Promise.resolve()) };
  Object.defineProperty(w.navigator, 'clipboard', { value: clipboard });
  if (teacher) w.__alloPendingCoachPosture = 'educator';
  w.eval(source);
  const api = w.AlloModules.ErrorReporter;
  api.record('error', logCanary);
  element(w, 'trigger').focus();
  api.openPanel('errors');
  return { w, api, clipboard };
}

afterEach(() => {
  for (const w of windows.splice(0)) w.close();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('error report submission receipts', () => {
  it.each(['pending', 'saved', 'failed', 'timeout'])('keeps keyboard focus and dialog shortcuts after focused Send becomes disabled: %s', async outcome => {
    let finish;
    const { w, api } = boot(() => new Promise(resolve => { finish = resolve; }));
    expect(element(w, 'aer-send').disabled).toBe(true);
    expect(w.fetch).not.toHaveBeenCalled();
    confirmReview(w);
    const send = element(w, 'aer-send');
    send.focus();
    expect(w.document.activeElement).toBe(send);
    send.click();
    expect(element(w, 'aer-send').disabled).toBe(true);
    expect(w.document.activeElement).toBe(element(w, 'aer-close'));
    api.record('error', 'Synthetic event while sending');
    if (outcome === 'saved' || outcome === 'failed') {
      finish(response({ ok: outcome === 'saved', id: 'mocked-focus-receipt' }, outcome === 'saved'));
      await flush();
    } else if (outcome === 'timeout') await vi.advanceTimersByTimeAsync(20000);
    const panel = element(w, 'allo-err-panel');
    expect(panel.contains(w.document.activeElement)).toBe(true);
    expect(w.document.activeElement).toBe(element(w, 'aer-close'));
    const backwards = new w.KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true });
    w.document.activeElement.dispatchEvent(backwards);
    expect(backwards.defaultPrevented).toBe(true);
    expect(panel.contains(w.document.activeElement)).toBe(true);
    expect(w.document.activeElement.disabled).not.toBe(true);
    expect(w.document.activeElement).not.toBe(element(w, 'aer-close'));
    const forwards = new w.KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    w.document.activeElement.dispatchEvent(forwards);
    expect(forwards.defaultPrevented).toBe(true);
    expect(w.document.activeElement).toBe(element(w, 'aer-close'));
    w.document.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(element(w, 'allo-err-panel')).toBeNull();
    expect(w.document.activeElement).toBe(element(w, 'trigger'));
    expect(w.fetch).toHaveBeenCalledTimes(1);
  });

  it('keeps a saved receipt visible, distinguishes review, and copies no private log or URL', async () => {
    const { w, api, clipboard } = boot(undefined, { teacher: true });
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    expect(status(w)).toContain('Report saved');
    expect(status(w)).toContain('not that a developer has reviewed it');
    expect(element(w, 'aer-receipt-id').textContent).toBe('bug-receipt-123');
    expect(element(w, 'aer-send').disabled).toBe(true);
    expect(element(w, 'aer-submit-status').getAttribute('role')).toBe('status');
    await vi.advanceTimersByTimeAsync(60000);
    expect(element(w, 'allo-err-panel')).toBeTruthy();
    expect(element(w, 'aer-receipt-id').textContent).toBe('bug-receipt-123');

    click(w, 'aer-copy-receipt');
    await flush();
    const copied = clipboard.writeText.mock.calls[0][0];
    expect(copied).toContain('Receipt: bug-receipt-123');
    expect(copied).toContain('developer review is not confirmed');
    expect(copied).not.toContain(logCanary);
    expect(copied).not.toContain('JOIN_SECRET');
    expect(copied).not.toContain('http');
    expect(w.open).not.toHaveBeenCalled();
    expect(element(w, 'aer-report-form')).toBeNull();
    expect(w.fetch.mock.calls[0][0]).toMatch(/\/submitBug$/);
    expect(sentPayload(w).schema).toBe('bug_report_v2');
    expect(w.fetch.mock.calls[0][1].body).not.toContain(logCanary);
    expect(w.fetch.mock.calls[0][1].body).not.toContain('JOIN_SECRET');

    // Incoming diagnostics rebuild the DOM without losing the saved receipt.
    api.record('error', 'Another captured event');
    expect(element(w, 'aer-send').disabled).toBe(true);
    element(w, 'aer-send').onclick();
    expect(w.fetch).toHaveBeenCalledTimes(1);
    click(w, 'aer-close');
    expect(element(w, 'allo-err-panel')).toBeNull();
    expect(w.document.activeElement).toBe(element(w, 'trigger'));
    api.openPanel('errors');
    expect(element(w, 'aer-receipt-id').textContent).toBe('bug-receipt-123');
  });

  it('prevents duplicate pending requests across refresh, tab switches, close, and reopen', async () => {
    let resolve;
    const { w, api } = boot(() => new Promise(done => { resolve = done; }));
    confirmReview(w);
    const staleSend = element(w, 'aer-send');
    staleSend.click();
    staleSend.onclick();
    expect(element(w, 'aer-send').disabled).toBe(true);
    expect(element(w, 'aer-send').textContent).toContain('Sending');
    api.record('error', 'Event arriving while request is pending');
    element(w, 'aer-send').onclick();
    click(w, 'aer-tab-tts');
    click(w, 'aer-tab-errors');
    expect(element(w, 'aer-send').disabled).toBe(true);
    click(w, 'aer-close');
    expect(w.fetch.mock.calls[0][1].signal.aborted).toBe(false);
    api.openPanel('errors');
    expect(element(w, 'aer-send').disabled).toBe(true);
    click(w, 'aer-close');
    resolve(response({ ok: true, id: 'closed-dialog-receipt' }));
    await flush();
    expect(element(w, 'allo-err-panel'), 'completion does not reopen a dismissed dialog').toBeNull();
    api.openPanel('errors');
    expect(element(w, 'aer-receipt-id').textContent).toBe('closed-dialog-receipt');
    expect(w.fetch).toHaveBeenCalledTimes(1);
  });

  it('states rejection honestly without Google Form fallback and allows clean retry (2026-11-27 Item 3.4)', async () => {
    const { w } = boot(() => Promise.resolve(response({ ok: false }, false)));
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    expect(status(w)).toContain('Report not saved');
    expect(element(w, 'aer-receipt-id')).toBeNull();
    expect(element(w, 'aer-send').disabled).toBe(false);
    expect(element(w, 'aer-report-form')).toBeNull();
    expect(element(w, 'aer-feedback-link').getAttribute('href')).toBe('packets-feedback.html#from-app');
    expect(w.open).not.toHaveBeenCalled();
    expect(w.fetch).toHaveBeenCalledTimes(1);
    w.fetch.mockResolvedValueOnce(response({ ok: true, id: 'retry-receipt' }));
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    expect(element(w, 'aer-receipt-id').textContent).toBe('retry-receipt');
    expect(element(w, 'aer-report-form')).toBeNull();
  });

  it('bounds a stalled request, aborts it, and ignores a late success', async () => {
    let resolve;
    const { w } = boot(() => new Promise(done => { resolve = done; }));
    confirmReview(w);
    click(w, 'aer-send');
    const signal = w.fetch.mock.calls[0][1].signal;
    await vi.advanceTimersByTimeAsync(19999);
    expect(element(w, 'aer-send').disabled).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(signal.aborted).toBe(true);
    expect(status(w)).toContain('Save not confirmed');
    expect(status(w)).toContain('timed out');
    expect(status(w)).toContain('may have reached the server');
    expect(element(w, 'aer-send').disabled).toBe(false);
    resolve(response({ ok: true, id: 'too-late-receipt' }));
    await flush();
    expect(element(w, 'aer-receipt-id')).toBeNull();
    expect(status(w)).toContain('timed out');
  });

  it('also times out a response whose JSON body never finishes', async () => {
    const { w } = boot(() => Promise.resolve({ ok: true, json: () => new Promise(() => {}) }));
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    await vi.advanceTimersByTimeAsync(20000);
    expect(status(w)).toContain('timed out');
    expect(element(w, 'aer-send').disabled).toBe(false);
  });

  it('marks interrupted connections unconfirmed without inventing a receipt', async () => {
    const { w } = boot(() => Promise.reject(new Error('Network disconnected')));
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    expect(status(w)).toContain('Save not confirmed');
    expect(status(w)).toContain('connection was interrupted');
    expect(element(w, 'aer-receipt-id')).toBeNull();
    expect(element(w, 'aer-send').disabled).toBe(false);
  });

  it('shows legacy confirmed saving without inventing a missing receipt ID', async () => {
    const { w } = boot(() => Promise.resolve(response({ ok: true })));
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    expect(status(w)).toContain('Report saved');
    expect(status(w)).toContain('No receipt ID was returned');
    expect(element(w, 'aer-receipt-id')).toBeNull();
    expect(element(w, 'aer-copy-receipt')).toBeNull();
    expect(element(w, 'aer-send').disabled).toBe(true);
  });

  it.each([null, { ok: 'yes', id: 'unconfirmed-id' }, {}])('does not turn a malformed acknowledgement into success: %j', async json => {
    const { w } = boot(() => Promise.resolve(response(json)));
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    expect(status(w)).toContain('Save not confirmed');
    expect(element(w, 'aer-receipt-id')).toBeNull();
    expect(element(w, 'aer-send').disabled).toBe(false);
  });

  it('renders a returned receipt as text and reports clipboard failure honestly', async () => {
    const receipt = '<img src=x onerror=alert(1)>';
    const { w, clipboard } = boot(() => Promise.resolve(response({ ok: true, id: receipt })));
    clipboard.writeText.mockRejectedValue(new Error('Clipboard blocked'));
    w.document.execCommand = vi.fn(() => false);
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    expect(element(w, 'aer-receipt-id').textContent).toBe(receipt);
    expect(element(w, 'aer-receipt-id').querySelector('img')).toBeNull();
    click(w, 'aer-copy-receipt');
    await flush();
    expect(element(w, 'aer-copy-receipt').textContent).toBe('Copy failed');
    expect(element(w, 'aer-receipt-id').textContent).toBe(receipt);
  });

  it('only begins another report after the deliberate New report action', async () => {
    const { w, api } = boot();
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    element(w, 'aer-send').onclick();
    expect(w.fetch).toHaveBeenCalledTimes(1);
    api.record('error', 'New issue to report');
    click(w, 'aer-new-report');
    expect(element(w, 'aer-receipt-id')).toBeNull();
    expect(element(w, 'aer-copy-receipt')).toBeNull();
    expect(status(w)).not.toContain('bug-receipt-123');
    expect(element(w, 'aer-send').disabled).toBe(true);
    expect(element(w, 'aer-review-confirm').checked).toBe(false);
    expect(w.document.activeElement).toBe(category(w));
    w.fetch.mockResolvedValueOnce(response({ ok: true, id: 'next-receipt' }));
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    expect(element(w, 'aer-receipt-id').textContent).toBe('next-receipt');
    expect(status(w)).not.toContain('bug-receipt-123');
    expect(w.fetch).toHaveBeenCalledTimes(2);
  });
});

describe('choices-only problem report flow (2026-11-27 Item 3.4)', () => {
  it('repairs focus after the launching dialog closes without hijacking later navigation', async () => {
    const { w, api } = boot();
    w.requestAnimationFrame = callback => w.setTimeout(callback, 16);
    api.openManualReport();
    element(w, 'trigger').focus();
    await vi.advanceTimersByTimeAsync(16);
    expect(w.document.activeElement).toBe(category(w));

    api.openManualReport();
    element(w, 'aer-close').focus();
    await vi.advanceTimersByTimeAsync(16);
    expect(w.document.activeElement).toBe(element(w, 'aer-close'));

    api.openManualReport();
    api.openReadAloudLog();
    element(w, 'aer-tab-tts').focus();
    await vi.advanceTimersByTimeAsync(16);
    expect(w.document.activeElement).toBe(element(w, 'aer-tab-tts'));

    api.openManualReport();
    click(w, 'aer-close');
    await vi.advanceTimersByTimeAsync(16);
    expect(element(w, 'allo-err-panel')).toBeNull();
    expect(w.document.activeElement).toBe(element(w, 'trigger'));
    expect(w.fetch).not.toHaveBeenCalled();
  });

  it('opens a manual report on Errors with zero captured errors and focuses the category picker', () => {
    const { w, api } = boot();
    api.clearBuffer();
    api.openReadAloudLog();
    click(w, 'aer-close');
    element(w, 'trigger').focus();
    api.openManualReport();
    expect(element(w, 'aer-tab-errors').getAttribute('aria-selected')).toBe('true');
    expect(element(w, 'aer-tab-tts').getAttribute('aria-selected')).toBe('false');
    expect(w.document.activeElement).toBe(category(w));
    expect(api.getBuffer()).toHaveLength(0);
    expect(w.fetch).not.toHaveBeenCalled();
    click(w, 'aer-close');
    expect(w.document.activeElement).toBe(element(w, 'trigger'));
  });

  it('keeps repeated manual entry open with chosen category while preserving diagnostic tab and toggle behavior', () => {
    const { w, api } = boot();
    pickCategory(w, 'audio');
    api.openReadAloudLog();
    expect(element(w, 'aer-tab-tts').getAttribute('aria-selected')).toBe('true');
    const panel = element(w, 'allo-err-panel');
    api.openManualReport();
    expect(element(w, 'allo-err-panel')).toBe(panel);
    expect(category(w).value).toBe('audio');
    expect(w.document.activeElement).toBe(category(w));
    api.openManualReport();
    expect(element(w, 'allo-err-panel')).toBe(panel);
    expect(category(w).value).toBe('audio');
    expect(w.document.activeElement).toBe(category(w));
    api.openSearchLog();
    expect(element(w, 'aer-tab-search').getAttribute('aria-selected')).toBe('true');
    api.openPanel();
    expect(element(w, 'allo-err-panel')).toBeNull();
    api.openPanel();
    expect(element(w, 'aer-tab-search').getAttribute('aria-selected')).toBe('true');
    expect(w.fetch).not.toHaveBeenCalled();
  });

  it('exposes zero textareas, links written feedback to packets-feedback.html#from-app, and submits choices-only v2 JSON', async () => {
    const { w, api } = boot();
    api.clearBuffer();
    expect(element(w, 'allo-err-panel').querySelectorAll('textarea').length).toBe(0);
    expect(element(w, 'aer-feedback-link').getAttribute('href')).toBe('packets-feedback.html#from-app');
    pickCategory(w, 'looks');
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    expect(sentPayload(w)).toMatchObject({ schema: 'bug_report_v2', category: 'looks', error_count: 0 });
    expect(status(w)).toContain('Report saved');
  });

  it('retains chosen category across diagnostic refreshes, filters, all tabs, log clearing, and close/reopen', () => {
    const { w, api } = boot();
    pickCategory(w, 'blank');
    api.record('error', 'Diagnostic refresh');
    expect(category(w).value).toBe('blank');
    const filter = element(w, 'aer-filter');
    filter.value = 'all';
    filter.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(category(w).value).toBe('blank');
    for (const tab of ['tts', 'session', 'search']) {
      click(w, 'aer-tab-' + tab);
      click(w, 'aer-tab-errors');
      expect(category(w).value).toBe('blank');
    }
    click(w, 'aer-clear');
    expect(api.getBuffer()).toHaveLength(0);
    expect(category(w).value).toBe('blank');
    click(w, 'aer-close');
    api.openPanel('errors');
    expect(category(w).value).toBe('blank');
    expect(w.fetch).not.toHaveBeenCalled();
  });

  it.each(['rejected', 'network', 'timeout'])('keeps choices editable after %s and sends updated choices on deliberate retry', async outcome => {
    const fetchImpl = outcome === 'rejected' ? () => Promise.resolve(response({ ok: false }, false))
      : outcome === 'network' ? () => Promise.reject(new Error('Synthetic disconnected request'))
        : () => new Promise(() => {});
    const { w, api } = boot(fetchImpl);
    pickCategory(w, 'click');
    confirmReview(w);
    click(w, 'aer-send');
    if (outcome === 'timeout') await vi.advanceTimersByTimeAsync(20000);
    else await flush();
    expect(category(w).value).toBe('click');
    expect(category(w).disabled).toBe(false);
    expect(element(w, 'aer-report-form')).toBeNull();
    expect(w.open).not.toHaveBeenCalled();
    api.record('error', 'An event after the failed attempt');
    click(w, 'aer-close');
    api.openPanel('errors');
    expect(category(w).value).toBe('click');
    pickCategory(w, 'audio');
    w.fetch.mockResolvedValueOnce(response({ ok: true, id: 'choices-retry-receipt' }));
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    expect(sentPayload(w).category).toBe('click');
    expect(sentPayload(w, 1).category).toBe('audio');
    expect(element(w, 'aer-receipt-id').textContent).toBe('choices-retry-receipt');
    expect(w.fetch).toHaveBeenCalledTimes(2);
  });

  it('locks the pending and saved choices until New report deliberately resets them', async () => {
    let resolve;
    const { w, api } = boot(() => new Promise(done => { resolve = done; }));
    pickCategory(w, 'audio');
    confirmReview(w);
    click(w, 'aer-send');
    expect(category(w).disabled).toBe(true);
    expect(element(w, 'aer-send').disabled).toBe(true);
    api.record('error', 'New event while sending');
    click(w, 'aer-tab-tts');
    click(w, 'aer-tab-errors');
    click(w, 'aer-close');
    api.openPanel('errors');
    expect(category(w).value).toBe('audio');
    expect(category(w).disabled).toBe(true);
    resolve(response({ ok: true, id: 'choices-snapshot-receipt' }));
    await flush();
    expect(category(w).value).toBe('audio');
    expect(category(w).disabled).toBe(true);
    click(w, 'aer-new-report');
    expect(category(w).value).toBe('other');
    expect(category(w).disabled).toBe(false);
    expect(w.document.activeElement).toBe(category(w));
    expect(element(w, 'aer-receipt-id')).toBeNull();
    expect(element(w, 'aer-send').disabled).toBe(true);
    expect(element(w, 'aer-review-confirm').checked).toBe(false);
    expect(w.fetch).toHaveBeenCalledTimes(1);
    pickCategory(w, 'looks');
    w.fetch.mockResolvedValueOnce(response({ ok: true, id: 'second-choices-receipt' }));
    confirmReview(w);
    click(w, 'aer-send');
    await flush();
    expect(sentPayload(w, 1).category).toBe('looks');
    expect(element(w, 'aer-receipt-id').textContent).toBe('second-choices-receipt');
  });
});

// Send stays greyed out until the review box is checked. Without a reason next to
// the button it looked broken (reported 2026-10-28), so the footer says why and
// offers a way to the checkbox.
describe('explaining why Send is off', () => {
  it('names the checkbox next to a disabled Send and links the hint to the button', () => {
    const { w } = boot();
    const hint = element(w, 'aer-send-hint');
    expect(element(w, 'aer-send').disabled).toBe(true);
    expect(hint.hidden).toBe(false);
    expect(hint.textContent).toContain('I reviewed this report');
    expect(element(w, 'aer-send').getAttribute('aria-describedby')).toBe('aer-send-hint');
    expect(element(w, 'aer-review-confirm').closest('label').textContent).toContain('Required to send:');
  });

  it('moves focus to the review checkbox from the hint', () => {
    const { w } = boot();
    click(w, 'aer-goto-confirm');
    expect(w.document.activeElement).toBe(element(w, 'aer-review-confirm'));
  });

  it('hides the hint once the report is confirmed, and shows it again when unchecked', () => {
    const { w } = boot();
    confirmReview(w);
    expect(element(w, 'aer-send-hint').hidden).toBe(true);
    expect(element(w, 'aer-send').hasAttribute('aria-describedby')).toBe(false);
    element(w, 'aer-review-confirm').click();
    expect(element(w, 'aer-send').disabled).toBe(true);
    expect(element(w, 'aer-send-hint').hidden).toBe(false);
    expect(element(w, 'aer-send').getAttribute('aria-describedby')).toBe('aer-send-hint');
  });
});

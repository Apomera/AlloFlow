import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const H = require('../packets_studio_helpers.js');

const opened = [];
afterEach(() => {
  vi.useRealTimers();
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

describe('packets_studio_helpers.js contract', () => {
  it('stays strictly under 5 KB raw with zero network/storage side effects', () => {
    expect(statSync('packets_studio_helpers.js').size).toBeLessThan(5120);
    const src = readFileSync('packets_studio_helpers.js', 'utf8');
    expect(src).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|WebSocket|https?:\/\//);
  });

  it('escHtml escapes all 5 HTML metacharacters and coerces nullish/numeric values', () => {
    expect(H.escHtml(`<a href="x" title='y'>&</a>`)).toBe('&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
    expect(H.escHtml(null)).toBe('');
    expect(H.escHtml(undefined)).toBe('');
    expect(H.escHtml(42)).toBe('42');
  });

  it('safeJsonParse strips BOM, blocks prototype-pollution keys, handles fallback and throwOnError', () => {
    const parsed = H.safeJsonParse('\uFEFF{"ok":1,"__proto__":{"polluted":true},"constructor":{"bad":2},"prototype":{"x":3}}');
    expect(parsed.ok).toBe(1);
    expect(({}).polluted).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'prototype')).toBe(false);

    expect(H.safeJsonParse(null)).toBeNull();
    expect(H.safeJsonParse(undefined, { fallback: 'fb' })).toBe('fb');
    expect(H.safeJsonParse('', { fallback: 0 })).toBe(0);
    expect(H.safeJsonParse('{bad', { fallback: { safe: true } })).toEqual({ safe: true });
    expect(H.safeJsonParse('{bad', { fallback: undefined })).toBeUndefined();

    expect(() => H.safeJsonParse('{bad', { throwOnError: true })).toThrow(SyntaxError);
    expect(() => H.safeJsonParse('', { throwOnError: true })).toThrow(SyntaxError);
    expect(() => H.safeJsonParse(123, { throwOnError: true })).toThrow(SyntaxError);
  });

  it('isFileWithinLimit fails closed on missing/invalid/negative/over-limit sizes and measures UTF-8 bytes', () => {
    expect(H.isFileWithinLimit({ size: 0 }, 10)).toBe(true);
    expect(H.isFileWithinLimit({ size: 10 }, 10)).toBe(true);
    expect(H.isFileWithinLimit({ size: 11 }, 10)).toBe(false);
    expect(H.isFileWithinLimit({ size: -1 }, 10)).toBe(false);
    expect(H.isFileWithinLimit({ size: NaN }, 10)).toBe(false);
    expect(H.isFileWithinLimit({ size: Infinity }, 10)).toBe(false);
    expect(H.isFileWithinLimit({}, 10)).toBe(false);
    expect(H.isFileWithinLimit({ size: '5' }, 10)).toBe(false);
    expect(H.isFileWithinLimit(null, 10)).toBe(false);
    expect(H.isFileWithinLimit({ size: 1 }, 0)).toBe(false);
    expect(H.isFileWithinLimit({ size: 1 }, NaN)).toBe(false);
    expect(H.utf8ByteLength('hello')).toBe(5);
    expect(H.utf8ByteLength('café')).toBe(5);
    expect(H.utf8ByteLength('مرحبا')).toBe(10);
  });

  it('copyTextSafe tries Clipboard API first, falls back cleanly on rejection, uses mobile-safe styles, and restores focus', async () => {
    const dom = new JSDOM('<!doctype html><body><button id="copy-btn">Copy</button></body>');
    const win = dom.window;
    const doc = win.document;
    opened.push(win);
    const btn = doc.getElementById('copy-btn');
    btn.focus();

    // Async success path
    let okCount = 0;
    let failCount = 0;
    const writeTextOk = vi.fn(() => Promise.resolve());
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: { writeText: writeTextOk } });
    const res1 = await H.copyTextSafe('abc', doc, win, { onOk: () => { okCount += 1; }, onFail: () => { failCount += 1; } });
    expect(res1).toBe(true);
    expect(writeTextOk).toHaveBeenCalledWith('abc');
    expect(okCount).toBe(1);
    expect(failCount).toBe(0);

    // Async rejection -> fallback with focus restoration and mobile-safe styles
    const writeTextFail = vi.fn(() => Promise.reject(new Error('denied')));
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: { writeText: writeTextFail } });
    let capturedStyle = null;
    doc.execCommand = vi.fn((cmd) => {
      const ta = doc.querySelector('textarea');
      capturedStyle = {
        readonly: ta && ta.hasAttribute('readonly'),
        position: ta && ta.style.position,
        top: ta && ta.style.top,
        left: ta && ta.style.left,
        opacity: ta && ta.style.opacity,
        val: ta && ta.value,
      };
      return cmd === 'copy';
    });
    const res2 = await H.copyTextSafe('fallback-text', doc, win, { onOk: () => { okCount += 1; }, onFail: () => { failCount += 1; } });
    expect(res2).toBe(true);
    expect(okCount).toBe(2);
    expect(capturedStyle).toEqual({
      readonly: true,
      position: 'fixed',
      top: '0px',
      left: '-9999px',
      opacity: '0',
      val: 'fallback-text',
    });
    expect(doc.querySelector('textarea')).toBeNull();
    expect(doc.activeElement).toBe(btn);

    // Sync failure path (no clipboard, execCommand returns false)
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: undefined });
    doc.execCommand = vi.fn(() => false);
    const res3 = H.copyTextSafe('fail', doc, win, { onOk: () => { okCount += 1; }, onFail: () => { failCount += 1; } });
    expect(res3).toBe(false);
    expect(failCount).toBe(1);
    expect(doc.activeElement).toBe(btn);
  });

  it('downloadBlob handles missing API, hidden link, click errors with immediate revoke, and default 15000 ms revoke', () => {
    vi.useFakeTimers();
    const dom = new JSDOM('<!doctype html><body></body>');
    const win = dom.window;
    const doc = win.document;
    opened.push(win);

    // Missing URL.createObjectURL fails cleanly
    expect(H.downloadBlob(doc, win, 'a.txt', 'hello', 'text/plain')).toBe(false);

    const createObjectURL = vi.fn(() => 'blob:mock-1');
    const revokeObjectURL = vi.fn();
    win.URL = { createObjectURL, revokeObjectURL };

    // Normal download: hidden=true, removed immediately, revoked at 15000 ms
    let sawHidden = false;
    let sawClicked = false;
    const origCreate = doc.createElement.bind(doc);
    vi.spyOn(doc, 'createElement').mockImplementation((tag) => {
      const el = origCreate(tag);
      if (tag === 'a') {
        el.click = () => {
          sawHidden = el.hidden === true;
          sawClicked = true;
        };
      }
      return el;
    });
    expect(H.downloadBlob(doc, win, 'note.txt', 'hi', 'text/plain;charset=utf-8')).toBe(true);
    expect(sawHidden).toBe(true);
    expect(sawClicked).toBe(true);
    expect(doc.querySelector('a')).toBeNull();
    expect(revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(14999);
    expect(revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-1');

    // Click throws -> removes link and revokes immediately
    revokeObjectURL.mockClear();
    doc.createElement.mockImplementation((tag) => {
      const el = origCreate(tag);
      if (tag === 'a') {
        el.click = () => { throw new Error('blocked'); };
      }
      return el;
    });
    expect(H.downloadBlob(doc, win, 'bad.txt', 'hi', 'text/plain')).toBe(false);
    expect(doc.querySelector('a')).toBeNull();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-1');
  });

  it('safeLocalStorage / readStorageItem / writeStorageItem handle SecurityError and QuotaExceededError cleanly', () => {
    const throwingWin = {};
    Object.defineProperty(throwingWin, 'localStorage', {
      get() { throw new Error('SecurityError'); },
    });
    expect(H.safeLocalStorage(throwingWin)).toBeNull();
    expect(H.readStorageItem(throwingWin, 'k', 'fb')).toBe('fb');
    expect(H.writeStorageItem(throwingWin, 'k', 'v')).toBe(false);

    const quotaWin = {
      localStorage: {
        getItem: () => null,
        setItem: () => { throw new Error('QuotaExceededError'); },
      },
    };
    expect(H.safeLocalStorage(quotaWin)).toBe(quotaWin.localStorage);
    expect(H.readStorageItem(quotaWin, 'k', 'default')).toBe('default');
    expect(H.writeStorageItem(quotaWin, 'k', 'v')).toBe(false);
  });
});

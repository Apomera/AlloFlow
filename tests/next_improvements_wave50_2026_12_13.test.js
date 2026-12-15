import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

describe('Wave 50: Offline clipboard fallbacks & Escape UX across Class Dashboard, Returns Links & District IT Setup', () => {
  it('supports execCommand offline clipboard fallback across all District IT Setup copy buttons', async () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-district-setup.html'), 'utf8');
    const ds = require(path.join(ROOT, 'packets_district_setup.js'));
    const dom = new JSDOM(html, { url: 'http://127.0.0.1/packets-district-setup.html' });
    const win = dom.window;
    const doc = win.document;

    let execShouldSucceed = true;
    let execCalls = 0;
    doc.execCommand = (cmd) => {
      if (cmd === 'copy') { execCalls += 1; return execShouldSucceed; }
      return false;
    };
    Object.defineProperty(win.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('blocked on file://')) }
    });

    ds.mount(doc, win);

    doc.getElementById('ds-copy-cmd').click();
    await new Promise((r) => setTimeout(r, 15));
    expect(execCalls).toBe(1);
    expect(doc.getElementById('ds-out-status').textContent).toBe('Copied one-command district release command.');

    doc.getElementById('ds-copy-email').click();
    await new Promise((r) => setTimeout(r, 15));
    expect(execCalls).toBe(2);
    expect(doc.getElementById('ds-out-status').textContent).toBe('Copied ready-to-send IT / Principal approval email.');

    doc.getElementById('ds-copy-gadmin').click();
    await new Promise((r) => setTimeout(r, 15));
    expect(execCalls).toBe(3);
    expect(doc.getElementById('ds-out-status').textContent).toBe('Copied Google Workspace Admin Console guide.');

    doc.getElementById('ds-copy-headers').click();
    await new Promise((r) => setTimeout(r, 15));
    expect(execCalls).toBe(4);
    expect(doc.getElementById('ds-out-status').textContent).toContain('server security headers.');

    // Graceful fallback when both clipboard and execCommand fail
    execShouldSucceed = false;
    doc.getElementById('ds-copy-cmd').click();
    await new Promise((r) => setTimeout(r, 15));
    expect(doc.getElementById('ds-out-status').textContent).toBe('Select and copy the command shown above.');
  });

  it('adds execCommand fallback and guarded Escape dismissal to Class Returns private link copy', async () => {
    const classHtml = fs.readFileSync(path.join(ROOT, 'packets-class.html'), 'utf8');
    const classSrc = fs.readFileSync(path.join(ROOT, 'packets_class.js'), 'utf8');
    const returnsSrc = fs.readFileSync(path.join(ROOT, 'packets_class_returns.js'), 'utf8');
    const returnsUiSrc = fs.readFileSync(path.join(ROOT, 'packets_class_returns_ui.js'), 'utf8');

    const dom = new JSDOM(classHtml, { url: 'http://127.0.0.1/packets-class.html' });
    const win = dom.window;
    const doc = win.document;

    let execShouldSucceed = true;
    let execCalls = 0;
    doc.execCommand = (cmd) => {
      if (cmd === 'copy') { execCalls += 1; return execShouldSucceed; }
      return false;
    };
    Object.defineProperty(win.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('blocked on file://')) }
    });

    win.AlloPacketClassScan = { mount: () => ({ available: false, open() {}, check() {}, close() {} }) };
    const ctx = { window: win, document: doc, globalThis: win, navigator: win.navigator, console };
    vm.runInNewContext(classSrc, ctx);
    vm.runInNewContext(returnsSrc, ctx);
    vm.runInNewContext(returnsUiSrc, ctx);

    const returns = win.AlloPacketClassReturns;
    const $ = (id) => doc.getElementById(id);
    const add = (parent, tag, text, cls) => {
      const n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      parent.appendChild(n);
      return n;
    };
    const button = (parent, text, fn) => {
      const b = add(parent, 'button', text, 'btn');
      b.type = 'button';
      b.addEventListener('click', fn);
      return b;
    };
    const ui = win.AlloPacketClassReturnsUI.mount({
      $,
      add,
      button,
      detail: () => {},
      many: (n, one) => n + ' ' + one + (n === 1 ? '' : 's'),
      show: (id, on) => { const n = $(id); if (n) n.hidden = !on; },
      say: (id, txt) => { const n = $(id); if (n) n.textContent = txt; },
      followup: () => {},
      closeLink: () => {}
    });

    const futureIso = new Date(Date.now() + 86400000).toISOString();
    const row1 = { code: 'JoséFox', focus: 'blending', total: 5, packId: 'PK-1', expiresAt: futureIso };
    const row2 = { code: 'أحمد', focus: 'blending', total: 5, packId: 'PK-2', expiresAt: futureIso };
    const links = new Map([
      [returns.key(row1), 'https://packets.school.edu/packets-lesson.html#practice=tok1'],
      [returns.key(row2), 'https://packets.school.edu/packets-lesson.html#practice=tok2']
    ]);

    ui.update({
      rows: [row1, row2],
      received: new Map(),
      links,
      closed: new Set(),
      combined: false,
      assignments: 1,
      offline: false,
      live: true
    });

    const copyBtn1 = Array.from(doc.querySelectorAll('#returns button')).find((b) => b.textContent === 'Copy link for JoséFox');
    const copyBtn2 = Array.from(doc.querySelectorAll('#returns button')).find((b) => b.textContent === 'Copy link for أحمد');
    expect(copyBtn1).toBeTruthy();
    expect(copyBtn2).toBeTruthy();

    // Case A: execCommand fallback succeeds when navigator.clipboard rejects
    copyBtn1.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(execCalls).toBe(1);
    expect(doc.getElementById('copy-status').textContent).toContain('JoséFox');
    expect(doc.querySelector('#returns .manual-copy input')).toBeNull();

    // Case B: both clipboard and execCommand fail -> manual input opens, guarded Escape ignored, real Escape closes + focuses Copy button
    execShouldSucceed = false;
    copyBtn2.click();
    await new Promise((r) => setTimeout(r, 20));
    const manualInput = doc.querySelector('#returns .manual-copy input');
    expect(manualInput).not.toBeNull();
    expect(manualInput.value).toBe('https://packets.school.edu/packets-lesson.html#practice=tok2');

    manualInput.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    manualInput.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
    expect(doc.querySelector('#returns .manual-copy input')).not.toBeNull();

    const esc = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    manualInput.dispatchEvent(esc);
    expect(esc.defaultPrevented).toBe(true);
    expect(doc.querySelector('#returns .manual-copy input')).toBeNull();
    expect(doc.activeElement).toBe(copyBtn2);
  });

  it('adds execCommand offline clipboard fallback and CSV tab/CR guard to packets-class.js Teacher Script & Mailbox Wizard', () => {
    const src = fs.readFileSync(path.join(ROOT, 'packets-class.js'), 'utf8');
    expect(src).toContain("if (/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(s)) s = \"'\" + s;");
    expect((src.match(/doc\.execCommand\('copy'\)/g) || []).length).toBeGreaterThanOrEqual(4);
  });

  it('maintains 4-copy SHA-256 mirror parity for all 3 Wave 50 deliverables', () => {
    const files = [
      'packets-class.js',
      'packets_class_returns_ui.js',
      'packets_district_setup.js'
    ];
    const dirs = presentCopies([
      ROOT,
      path.join(ROOT, 'desktop', 'web-app', 'public'),
      path.join(ROOT, 'desktop', 'web-app', 'build'),
      path.join(ROOT, 'desktop', 'app-build')
    ]);
    for (const f of files) {
      const expected = sha256(path.join(ROOT, f));
      for (const dir of dirs) {
        expect(sha256(path.join(dir, f))).toBe(expected);
      }
    }
  });
});

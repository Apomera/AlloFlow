// 2026-11-30: "I'm not seeing any QR code appear when the HTML file is completed."
// Two ways a teacher with "Show QR code at end: On" got no QR code at the end of the student file:
//   1. In a browser, pressing Save while the caret is still in the QR password box blurs the box, which fires
//      'change'. That ran the password step again for the same password: the key was dropped for a moment, the maker
//      made the file again and Save vanished under the pointer, so the click was lost (nothing saved, nothing said).
//      jsdom never fires change on blur, so this replays the browser's order: mousedown, focus moves, change, click.
//   2. With the switch on and no password (or a short one), Save handed out a file with no QR code; the only words
//      saying so were under the switch, at the bottom of the step, out of view of Save. Save is now held, with a
//      message beside it, until a QR password is typed or the switch is turned off.
// Each file made is then run as a student to the end screen, which must show the QR image.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';
import { openMaker } from './helpers/packets_maker_page.js';

const require = createRequire(import.meta.url);
const Q = require('../packets_qr_crypto.js');
const read = (f) => readFileSync(f, 'utf8');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const seen = (n) => !!n && !n.hidden && !n.closest('[hidden]');
const PASSWORD = 'purple tiger reads maps';
const open = [];
afterEach(() => { while (open.length) { try { open.pop().close(); } catch (_) { /* closed */ } } });

// The core makers load packets_qr_crypto.js only when the password is typed (a script they add): do that here the way
// a browser does, from this repository.
function loadAddedScripts(w) {
  const add = w.Node.prototype.appendChild;
  w.Node.prototype.appendChild = function (node) {
    const out = add.call(this, node);
    if (node && node.tagName === 'SCRIPT' && node.getAttribute('src')) {
      const src = node.getAttribute('src');
      setTimeout(() => { try { w.eval(read(src)); node.dispatchEvent(new w.Event('load')); } catch (_) { node.dispatchEvent(new w.Event('error')); } }, 1);
    }
    return out;
  };
}
async function until(test, what, ms = 60000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (test()) return; await wait(20); }
  throw new Error('Timed out waiting for ' + what);
}
async function typePassword(w, d, value) {
  const input = d.querySelector('[data-qr-password]');
  input.focus();
  input.value = value;
  input.dispatchEvent(new w.Event('input', { bubbles: true }));
  await until(() => /^QR code on\./.test(d.querySelector('[data-auto-qr-status]').textContent), 'the QR lock');
  expect(d.activeElement).toBe(input);
  return input;
}
// A pointer press on a button as a browser orders it: the focused box loses focus (and fires change, its value having
// changed since it got focus) at mousedown; microtasks run; the click lands on whatever is under the pointer.
async function pressLikeABrowser(w, d, button) {
  const had = d.activeElement;
  button.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true }));
  button.focus();
  if (had && had !== button && had.matches && had.matches('input')) had.dispatchEvent(new w.Event('change', { bubbles: true }));
  await wait(0);
  if (!seen(button)) return false;
  button.dispatchEvent(new w.MouseEvent('mouseup', { bubbles: true }));
  button.click();
  return true;
}

// Runs a practice file as the student until "See my results", then reads the end screen.
async function endScreen(html) {
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://alloflow.local/student.html', virtualConsole: new VirtualConsole(),
    beforeParse(w) {
      Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true });
      w.Audio = class { play() { return Promise.resolve(); } pause() {} addEventListener() {} removeEventListener() {} };
      w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {};
      w.HTMLElement.prototype.scrollIntoView = function () {};
    },
  });
  open.push(dom.window);
  const d = dom.window.document;
  const btn = (t) => [...d.querySelectorAll('#app button')].filter(seen).find((b) => b.textContent.trim() === t);
  d.getElementById('learner-name').value = 'Calm Otter';
  btn('Start').click();
  const UTIL = /hear|listen|reading tools|slower|play my|empty the|hide|copy|save|about|stop|pause|undo|clear|menu|settings|show me|help/i;
  let finished = false;
  for (let i = 0; i < 1500 && !finished; i++) {
    const fin = btn('See my results');
    if (fin) { fin.click(); finished = true; break; }
    const next = btn('Next');
    if (next) { next.click(); continue; }
    const all = [...d.querySelectorAll('#app button')].filter(seen).filter((b) => !b.disabled && b.getAttribute('aria-disabled') !== 'true' && !b.hasAttribute('data-bar-audio-speed') && !b.hasAttribute('data-tools-open'));
    const pick = all.filter((b) => !UTIL.test(b.textContent + ' ' + (b.getAttribute('aria-label') || '')));
    if (!pick.length) { await wait(5); continue; }
    pick[(i * 7919 + 13) % pick.length].click();
    if (i % 25 === 0) await wait(0);
  }
  await wait(20);
  const frame = d.querySelector('[data-qr-frame]');
  return { finished, frameSeen: seen(frame), img: frame ? frame.querySelector('img') : null, code: (d.querySelector('[data-qr-code]') || {}).textContent || '' };
}

describe('Word Sounds maker (a core maker): Save after typing the QR password', () => {
  const openIt = () => openMaker({ before: (w) => {
    Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true });
    loadAddedScripts(w);
    w.localStorage.setItem('alloflow-packets-maker/1', JSON.stringify({ v: 1, mode: 'pick', shape: 'CVC', stage: '', activities: ['isolation'] }));
  } });

  it('the first press of Save, with the caret still in the password box, saves a file whose end screen shows the QR code', async () => {
    const page = await openIt();
    open.push(page.w);
    const { w, d } = page;
    page.$('next-1').click(); page.$('next-2').click(); await page.ready();
    d.querySelector('[data-auto-qr-toggle]').click();
    await typePassword(w, d, PASSWORD);
    await page.ready();
    const before = page.downloads.length;
    expect(await pressLikeABrowser(w, d, page.$('save'))).toBe(true);
    expect(page.downloads.length).toBe(before + 1);
    expect(page.seen('after-save')).toBe(true);
    const html = page.built();
    expect(html).toMatch(/AFPK2\./);
    const end = await endScreen(html);
    expect(end.finished).toBe(true);
    expect(end.frameSeen).toBe(true);
    expect(end.img && end.img.getAttribute('src')).toMatch(/^data:image\/png;base64,/);
    expect((await Q.unsealWithPassword(end.code.trim(), PASSWORD, {})).ok).toBe(true);
  }, 120000);

  it('with the switch on and no password, Save is held with a message beside it; after the password it saves a QR file', async () => {
    const page = await openIt();
    open.push(page.w);
    const { w, d } = page;
    page.$('next-1').click(); page.$('next-2').click(); await page.ready();
    d.querySelector('[data-auto-qr-toggle]').click();
    const before = page.downloads.length;
    page.$('save').click();
    expect(page.downloads.length).toBe(before);
    const held = d.querySelector('[data-qr-save-held]');
    expect(held).not.toBeNull();
    expect(held.getAttribute('role')).toBe('alert');
    expect(held.previousElementSibling.contains(page.$('save'))).toBe(true);
    expect(held.textContent).toMatch(/no QR password is typed yet/);
    expect(d.activeElement).toBe(d.querySelector('[data-qr-password]'));
    // A short password: still held, and said.
    const input = d.querySelector('[data-qr-password]');
    input.value = 'short';
    input.dispatchEvent(new w.Event('change', { bubbles: true }));
    await until(() => /at least/.test(d.querySelector('[data-qr-password-meter]').textContent), 'the short-password note');
    page.$('save').click();
    expect(page.downloads.length).toBe(before);
    expect(d.querySelector('[data-qr-save-held]').textContent).toMatch(/too short/);
    // The password, then Save: the note goes and the file has the QR code.
    await typePassword(w, d, PASSWORD);
    expect(d.querySelector('[data-qr-save-held]')).toBeNull();
    await page.ready();
    expect(await pressLikeABrowser(w, d, page.$('save'))).toBe(true);
    expect(page.downloads.length).toBe(before + 1);
    const end = await endScreen(page.built());
    expect(end.frameSeen).toBe(true);
    expect(end.img).not.toBeNull();
    // Turned off, Save is never held: the file is made without a QR code, as asked.
    d.querySelector('[data-auto-qr-toggle]').click();
    await page.ready();
    page.$('save').click();
    expect(page.downloads.length).toBe(before + 2);
    expect(page.built()).not.toMatch(/AFPK2\./);
  }, 120000);
});

describe('Choice maker (a newer maker linked to its Sealed QR box)', () => {
  function boot() {
    const html = read('packets-choice.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-choice.html', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
    open.push(dom.window);
    const w = dom.window, d = w.document;
    Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true });
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:c' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    const downloads = [];
    w.HTMLAnchorElement.prototype.click = function () { downloads.push(this.getAttribute('download')); };
    for (const m of html.matchAll(/<script src="([^"]+)"/g)) vm.runInContext(read(m[1]), dom.getInternalVMContext(), { filename: m[1] });
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    const text = () => new Promise((res, rej) => { const r = new w.FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsText(blobs[blobs.length - 1]); });
    return { w, d, $: (id) => d.getElementById(id), downloads, text };
  }

  it('switch on and no password holds Save; with the password the saved file ends on the QR code', async () => {
    const p = boot();
    p.$('next-1').click(); await wait(20);
    p.$('next-2').click(); await wait(40);
    expect(p.$('step-3').hidden).toBe(false);
    p.d.querySelector('[data-auto-qr-toggle]').click();
    p.$('save').click();
    expect(p.downloads).toHaveLength(0);
    expect(p.d.querySelector('[data-qr-save-held]').textContent).toMatch(/no QR password is typed yet/);
    await typePassword(p.w, p.d, PASSWORD);
    expect(p.$('f-qr-key').value).toMatch(/^AFPK2\./);
    expect(await pressLikeABrowser(p.w, p.d, p.$('save'))).toBe(true);
    expect(p.downloads).toHaveLength(1);
    const html = await p.text();
    expect(html).toContain(p.$('f-qr-key').value);
    const end = await endScreen(html);
    expect(end.finished).toBe(true);
    expect(end.frameSeen).toBe(true);
    expect(end.img && end.img.getAttribute('src')).toMatch(/^data:image\/png;base64,/);
  }, 120000);

  it('a key already in the box (saved choices, a reopened file) is never held', async () => {
    const p = boot();
    p.$('next-1').click(); await wait(20);
    p.$('next-2').click(); await wait(40);
    const kp = await Q.keyFromPassword(PASSWORD);
    p.$('f-qr-key').value = kp.publicKey;
    p.$('f-qr-key').dispatchEvent(new p.w.Event('input', { bubbles: true }));
    expect(p.d.querySelector('[data-auto-qr-toggle]').getAttribute('aria-checked')).toBe('true');
    // As in packets_round2_makers: moving back to step 2 and on again makes the file with the box's key.
    p.d.querySelector('.step-tab[data-go="2"]').click();
    p.d.querySelector('.step-tab[data-go="3"]').click();
    expect(p.$('step-3').hidden).toBe(false);
    p.$('save').click();
    expect(p.downloads).toHaveLength(1);
    expect(p.d.querySelector('[data-qr-save-held]')).toBeNull();
    expect(await p.text()).toContain(kp.publicKey);
  }, 120000);
});

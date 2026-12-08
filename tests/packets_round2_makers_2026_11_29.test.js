// Round 2 of the Packets maker improvements (2026-11-29). The nine newer makers (Choice, Maze, Manipulatives,
// STEM Lab, Life Skills, SEL, AAC, Playlist, Compile) now:
//   1. show a plain message when a build fails (the technical text goes into a closed fold and the console),
//      say "Saved" only when the download was started, and warn about a file over the limit the older makers use;
//   2. have the same "Show QR code at end" switch as the older makers, in the last step, above the code names.
//      One rule: the switch fills the Sealed QR box and the box is what goes into the file, so a pasted key wins.
// Also: the QR page says what is really kept, and the Math Check fold is renamed.
// merge 2026-11-29 (bundle 0016-0018, Aaron's pick): the switch now asks for a QR password and fills the box with a
// lock-only key made from it (AFPK2); nothing that opens results is kept. A key made in step 1 of Collect by sealed QR
// (older files) is still kept in this browser, both parts, and the page says so.
// Each maker page is loaded in jsdom with the scripts its own HTML lists, in that order.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const handoff = require(path.join(ROOT, 'packets_handoff.js'));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const QR_PASSWORD = 'purple tiger reads maps';
// Types the QR password in the box the switch shows, and waits for the lock-only key (600,000 rounds; plain JS in jsdom).
async function typeQrPassword(win, root, password, ready) {
  const input = root.querySelector('[data-qr-password]');
  expect(input).not.toBeNull();
  input.value = password;
  input.dispatchEvent(new win.Event('change'));
  for (let i = 0; i < 1000 && !ready(); i++) await wait(20);
  expect(ready()).toBe(true);
}

const NEWER = [
  { page: 'packets-choice', global: 'AlloPacketChoice', build: 'buildChoicePacket' },
  { page: 'packets-maze', global: 'AlloPacketMaze', build: 'buildMazePacket' },
  { page: 'packets-manipulatives', global: 'AlloPacketManipulatives', build: 'buildManipulativePacket' },
  { page: 'packets-stem-lab', global: 'AlloPacketStemLab', build: 'buildStemLabPacket' },
  { page: 'packets-life-skills', global: 'AlloPacketLifeSkills', build: 'buildLifeSkillsPacket' },
  { page: 'packets-sel', global: 'AlloPacketSel', build: 'buildSelPacket' },
  { page: 'packets-aac', global: 'AlloPacketAac', build: 'buildAacPacket' },
  { page: 'packets-playlist', global: 'AlloPacketPlaylist', build: 'buildPlaylistPacket' },
  { page: 'packets-compile', global: 'AlloPacketCompiler', build: 'compileActivityPacket' },
];
const OLDER = ['packets-make', 'packets-check', 'packets-math-practice', 'packets-vocab', 'packets-read-along', 'packets-symbol-runner'];

function scriptsOf(html) {
  return Array.from(html.matchAll(/<script src="([^"]+)"/g)).map((m) => m[1]);
}

// Loads a page with its own scripts. Downloads are recorded, not performed.
function boot(pageName) {
  const html = read(pageName + '.html');
  const consoleErrors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('error', (...args) => { consoleErrors.push(args); });
  const dom = new JSDOM(html, { url: 'https://packets.test/' + pageName + '.html', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole });
  const win = dom.window;
  const doc = win.document;
  if (!win.crypto || typeof win.crypto.getRandomValues !== 'function') {
    Object.defineProperty(win, 'crypto', { value: globalThis.crypto, configurable: true });
  }
  const blobs = [];
  win.URL.createObjectURL = (blob) => { blobs.push(blob); return 'blob:round2-' + blobs.length; };
  win.URL.revokeObjectURL = () => {};
  const downloads = [];
  win.HTMLAnchorElement.prototype.click = function () { downloads.push({ name: this.getAttribute('download'), href: this.getAttribute('href') }); };
  for (const src of scriptsOf(html)) vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  doc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, win, doc, blobs, downloads, consoleErrors };
}

function blobText(win, blob) {
  return new Promise((resolve, reject) => {
    const reader = new win.FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error('could not read the blob'));
    reader.readAsText(blob);
  });
}
async function lastFileText(page) {
  expect(page.blobs.length).toBeGreaterThan(0);
  return blobText(page.win, page.blobs[page.blobs.length - 1]);
}

async function goToLastStep(maker, page) {
  const { doc } = page;
  const starter = maker.page === 'packets-compile' ? doc.querySelector('[data-sample]')
    : maker.page === 'packets-maze' ? doc.querySelector('[data-passage-id]') : null;
  if (starter) { starter.click(); await wait(300); }
  doc.getElementById('next-1').click();
  await wait(20);
  doc.getElementById('next-2').click();
  await wait(20);
  if (doc.getElementById('step-3').hidden) {
    const said = [1, 2].map((n) => { const p = doc.getElementById('step-' + n + '-problem'); return p ? p.textContent : ''; }).join(' | ');
    throw new Error(maker.page + ' did not reach the last step: ' + said);
  }
}

describe.each(NEWER)('$page: last step', (maker) => {
  let page = null;
  beforeAll(async () => {
    page = boot(maker.page);
    await goToLastStep(maker, page);
  }, 90000);
  afterAll(() => { if (page) page.dom.window.close(); });

  it('says Saved only when the download was started, and says what to do when the browser cannot save', () => {
    const { win, doc, downloads } = page;
    expect(doc.getElementById('summary').hidden).toBe(false);
    expect(doc.getElementById('save').hidden).toBe(false);
    expect(doc.getElementById('after-save').hidden).toBe(true);

    // A browser that cannot make a file from a page: no "Saved", and the same sentence the older makers use.
    const realCreate = win.URL.createObjectURL;
    win.URL.createObjectURL = undefined;
    doc.getElementById('save').click();
    expect(doc.getElementById('after-save').hidden).toBe(true);
    expect(downloads).toHaveLength(0);
    expect(doc.getElementById('build-problem').hidden).toBe(false);
    expect(doc.getElementById('build-problem-text').textContent).toBe('This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.');
    expect(doc.querySelector('#build-problem [data-build-problem-details]')).toBeNull();

    // A browser that can: the download is started, then "Saved. What to do next" shows.
    win.URL.createObjectURL = realCreate;
    doc.getElementById('save').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].name).toMatch(/\.html$/);
    expect(downloads[0].href).toMatch(/^blob:round2-/);
    expect(doc.getElementById('after-save').hidden).toBe(false);
    expect(doc.querySelector('#after-save h3').textContent).toBe('Saved. What to do next');
  });

  it('shows a plain message when the build fails and keeps the technical text in a closed fold', () => {
    const { win, doc, consoleErrors } = page;
    const builder = win[maker.global];
    expect(typeof builder[maker.build]).toBe('function');
    const real = builder[maker.build];
    builder[maker.build] = () => { throw new Error('kaboom-xyz: Cannot read properties of undefined (reading \'items\')'); };
    const errorsBefore = consoleErrors.length;
    doc.getElementById('retry').click();

    const box = doc.getElementById('build-problem');
    expect(box.hidden).toBe(false);
    expect(doc.getElementById('summary').hidden).toBe(true);
    const said = doc.getElementById('build-problem-text').textContent;
    expect(said).toBe(handoff.BUILD_FAILED_SAID);
    expect(said).toBe('The file could not be made. Press Try again. If it still does not work, press Change the choices and look for a box that is empty or has a mistake. Your choices are kept.');
    expect(said).not.toMatch(/kaboom|undefined|properties/);
    // The two buttons the message names are right under it.
    expect(doc.getElementById('retry').textContent).toBe('Try again');
    expect(doc.getElementById('fix-choices').textContent).toBe('Change the choices');
    const fold = box.querySelector('details[data-build-problem-details="1"]');
    expect(fold).not.toBeNull();
    expect(fold.open).toBe(false);
    expect(fold.querySelector('summary').textContent).toBe('Technical details');
    expect(fold.textContent).toContain('kaboom-xyz');
    expect(consoleErrors.length).toBeGreaterThan(errorsBefore);

    // Try again with the builder working: the problem goes away and no old technical text is left behind.
    builder[maker.build] = real;
    doc.getElementById('retry').click();
    expect(box.hidden).toBe(true);
    expect(doc.getElementById('summary').hidden).toBe(false);
    expect(doc.querySelector('[data-build-problem-details]')).toBeNull();
  });

  it('has the Show QR code at end switch above the code names; it fills the Sealed QR box, and a pasted key wins', async () => {
    const { win, doc } = page;
    const boxes = doc.querySelectorAll('[data-auto-qr-box="1"]');
    expect(boxes).toHaveLength(1);
    const box = boxes[0];
    expect(box.parentNode.id).toBe('step-3');
    expect(box.nextElementSibling.id).toBe('batch');
    expect(box.classList.contains('no-print')).toBe(true);
    const sw = box.querySelector('[data-auto-qr-toggle="1"]');
    const status = box.querySelector('[data-auto-qr-status="1"]');
    expect(sw.getAttribute('role')).toBe('switch');
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(sw.textContent).toBe('Show QR code at end: Off');
    expect(status.textContent).toMatch(/^Turn this on so the student sees a QR code at the end\. You pick a QR password;/);

    // The paste box is still there, in its fold, and empty.
    const keyBox = doc.getElementById('f-qr-key');
    expect(keyBox.closest('details')).not.toBeNull();
    expect(keyBox.value).toBe('');
    expect(await lastFileText(page)).not.toMatch(/AFPK[12]\./);

    // On: the switch asks for a QR password. Until one is typed, files have no QR code and the status says so.
    sw.click();
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(sw.textContent).toBe('Show QR code at end: On');
    const pwBox = box.querySelector('[data-qr-password-box="1"]');
    expect(pwBox.hidden).toBe(false);
    expect(keyBox.value).toBe('');
    expect(status.textContent).toBe('Type a QR password, or files made now will have no QR code.');
    // The password makes a lock-only key; the box is filled with it and the file is made again with it.
    await typeQrPassword(win, box, QR_PASSWORD, () => /^AFPK2\./.test(keyBox.value));
    const autoKey = keyBox.value;
    expect(autoKey).toMatch(/^AFPK2\.[A-Za-z0-9_-]{20,30}\.[A-Za-z0-9_-]{40,64}$/);
    expect(status.textContent).toBe('QR code on. Files you make now show a QR code at the end, locked with this password.');
    await wait(40);
    // Nothing that opens results is kept: not the password, not a private key.
    const stored = JSON.stringify(Object.assign({}, win.localStorage));
    expect(stored.toLowerCase()).not.toContain('tiger');
    expect(stored).not.toContain('AFSK');
    expect(doc.getElementById('step-3').hidden).toBe(false);
    expect(doc.getElementById('summary').hidden).toBe(false);
    expect(await lastFileText(page)).toContain(autoKey);

    // Off: the box is emptied and the file is made again without a key.
    sw.click();
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(keyBox.value).toBe('');
    expect(pwBox.hidden).toBe(true);
    expect(box.querySelector('[data-qr-password]').value).toBe('');
    expect(status.textContent).toBe('Student QR code turned off for this file.');
    expect(await lastFileText(page)).not.toContain(autoKey);

    // A key the teacher pastes is the key that is used, and the switch shows On for it.
    const lead = win.AlloPacketQrCrypto.generateKeyPair('Lead teacher');
    expect(lead.publicKey).not.toBe(autoKey);
    keyBox.value = lead.publicKey;
    keyBox.dispatchEvent(new win.Event('input', { bubbles: true }));
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(status.textContent).toContain('Key ID ' + lead.fingerprint);
    doc.querySelector('.step-tab[data-go="2"]').click();
    expect(keyBox.value).toBe(lead.publicKey);
    doc.querySelector('.step-tab[data-go="3"]').click();
    expect(doc.getElementById('step-3').hidden).toBe(false);
    expect(sw.getAttribute('aria-checked')).toBe('true');
    const withPasted = await lastFileText(page);
    expect(withPasted).toContain(lead.publicKey);
    expect(withPasted).not.toContain(autoKey);

    // A private key in the box never turns the switch on.
    keyBox.value = lead.secretKey;
    keyBox.dispatchEvent(new win.Event('input', { bubbles: true }));
    expect(sw.getAttribute('aria-checked')).toBe('false');
    keyBox.value = lead.publicKey;
    keyBox.dispatchEvent(new win.Event('input', { bubbles: true }));
    expect(sw.getAttribute('aria-checked')).toBe('true');

    // Forgetting the saved choices turns the switch off with them.
    doc.getElementById('forget').click();
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(keyBox.value).toBe('');
    expect(doc.querySelectorAll('[data-auto-qr-box="1"]')).toHaveLength(1);
  });
});

describe('Round 2: large-file warning in the newer makers', () => {
  it('uses the limit and the first two sentences the older makers use', () => {
    const makeSrc = read('packets-make.js');
    const vocabSrc = read('packets-vocab.js');
    expect(makeSrc.includes('var LARGE_FILE_BYTES = 10e6;')).toBe(true);
    expect(vocabSrc.includes('var LARGE_FILE_BYTES = 10e6;')).toBe(true);
    expect(handoff.LARGE_FILE_BYTES).toBe(10e6);
    const shared = 'This file is over 10 MB. Some email and school platforms block large files, and older phones open them slowly.';
    expect(makeSrc.includes("var LARGE_FILE_SAID = '" + shared)).toBe(true);
    expect(vocabSrc.includes("var LARGE_FILE_SAID = '" + shared)).toBe(true);
    expect(handoff.LARGE_FILE_SAID.indexOf(shared)).toBe(0);
    expect(handoff.LARGE_FILE_SAID).toBe(shared + ' Use fewer or smaller pictures and recordings, or shorten the activity, to make it smaller.');
  });

  it('shows the warning under the summary line for a file at the limit and hides it for a smaller one', async () => {
    const maker = NEWER[0];
    const page = boot(maker.page);
    try {
      const { win, doc } = page;
      await goToLastStep(maker, page);
      // An ordinary file: no warning.
      const quiet = doc.getElementById('size-warn');
      expect(!quiet || quiet.hidden).toBe(true);

      // The same build, reported at 11 MB.
      const builder = win[maker.global];
      const real = builder[maker.build];
      builder[maker.build] = function () { const made = real.apply(builder, arguments); made.bytes = 11e6; return made; };
      doc.getElementById('retry').click();
      const warn = doc.getElementById('size-warn');
      expect(warn).not.toBeNull();
      expect(warn.hidden).toBe(false);
      expect(warn.textContent).toBe(handoff.LARGE_FILE_SAID);
      expect(warn.parentNode.id).toBe('summary');
      expect(warn.previousElementSibling.id).toBe('summary-facts');
      expect(doc.getElementById('summary').hidden).toBe(false);
      expect(doc.getElementById('save').hidden).toBe(false);

      // Smaller again: the warning goes away.
      builder[maker.build] = real;
      doc.getElementById('retry').click();
      expect(doc.getElementById('size-warn').hidden).toBe(true);
      expect(doc.getElementById('size-warn').textContent).toBe('');
      expect(doc.querySelectorAll('#size-warn')).toHaveLength(1);

      // One byte under the limit is not warned about; the limit is.
      expect(win.AlloPacketHandoff.showSizeWarning(doc, 10e6 - 1)).toBe(false);
      expect(win.AlloPacketHandoff.showSizeWarning(doc, 10e6)).toBe(true);
    } finally { page.dom.window.close(); }
  }, 90000);

  it('is asked for by every one of the nine maker scripts after a build', () => {
    for (const maker of NEWER) {
      const src = read(maker.page + '.js');
      expect(/\n\s+sizeWarning\((?:result|res)\.bytes\);|\n\s+sizeWarning\(builtResult\.html\.length\);/.test(src), maker.page + ' asks for the size warning').toBe(true);
      expect(src.includes('ho.showSizeWarning(document, bytes)'), maker.page + ' uses the shared warning').toBe(true);
      expect(/\(err && err\.message\) \|\| 'Could not (?:build|assemble|compile)/.test(src), maker.page + ' shows no raw build error').toBe(false);
    }
  });
});

describe('Round 2: one Show QR code at end switch for every maker', () => {
  it('is mounted by the six older makers and the nine newer ones, and the front door sentence is true', () => {
    // includes() and a true/false check, so a miss prints the page name and not the whole file.
    for (const name of OLDER.concat(NEWER.map((m) => m.page))) {
      expect(read(name + '.js').includes('mountStep3AutoQrToggle('), name + ' mounts the switch').toBe(true);
    }
    for (const maker of NEWER) {
      expect(read(maker.page + '.html').includes('<details class="batch" id="batch">'), maker.page + ' has the code names fold the switch sits above').toBe(true);
    }
    const door = new JSDOM(read('packets.html')).window.document;
    expect(door.querySelector('.door-or').textContent).toContain('turn on Show QR code at end in any maker');
  });

  it('leaves the older makers as they were: no linked box, the same words, the loader wrap still works', async () => {
    const dom = new JSDOM('<!doctype html><html lang="en"><body><div id="step-3"><details id="batch"></details></div></body></html>', { url: 'https://packets.test/packets-make.html' });
    const doc = dom.window.document;
    const Q = require(path.join(ROOT, 'packets_qr_crypto.js'));
    const changes = [];
    const ctrl = handoff.mountStep3AutoQrToggle(doc.getElementById('batch'), { qrCrypto: Q, onChange: (c) => changes.push(c) });
    expect(ctrl.node.className).toBe('block auto-qr-box');
    expect(ctrl.node.nextElementSibling.id).toBe('batch');
    const sw = doc.querySelector('[data-auto-qr-toggle="1"]');
    expect(sw.textContent).toBe('Show QR code at end: Off');
    expect(doc.querySelector('[data-auto-qr-status="1"]').textContent).toBe('Turn this on so the student sees a QR code at the end. You pick a QR password; scan the codes on Collect by sealed QR and type the same password, on any device.');
    ctrl.sync('AFPK1.not-linked');
    expect(ctrl.isOn()).toBe(false);
    sw.click();
    expect(ctrl.isOn()).toBe(false);
    expect(ctrl.isWaiting()).toBe(true);
    expect(changes).toHaveLength(0);
    await typeQrPassword(dom.window, doc, QR_PASSWORD, () => ctrl.isOn());
    expect(ctrl.getPublicKey()).toMatch(/^AFPK2\./);
    expect(changes).toHaveLength(1);
    expect(changes[0].publicKey).toBe(ctrl.getPublicKey());
    const seen = [];
    const wrapped = ctrl.wrapLoader({ buildHtml: (lesson, opts) => { seen.push(opts); return 'html'; } });
    wrapped.buildHtml({}, {});
    expect(seen[0].qrPublicKey).toBe(ctrl.getPublicKey());
    dom.window.close();
  });

  it('startDownload hands a Blob on as it is, wraps text, and answers false when nothing can be saved', () => {
    const dom = new JSDOM('<!doctype html><html lang="en"><body></body></html>', { url: 'https://packets.test/packets-sel.html', runScripts: 'outside-only' });
    const win = dom.window;
    vm.runInContext(read('packets_handoff.js'), dom.getInternalVMContext(), { filename: 'packets_handoff.js' });
    const given = [];
    const clicked = [];
    win.URL.createObjectURL = (blob) => { given.push(blob); return 'blob:unit-' + given.length; };
    win.URL.revokeObjectURL = () => {};
    win.HTMLAnchorElement.prototype.click = function () { clicked.push(this.getAttribute('download')); };
    const api = win.AlloPacketHandoff;

    // A real Blob, and a Blob-like object with no slice() (older page tests use one): both go through untouched.
    const real = new win.Blob(['zip bytes'], { type: 'application/zip' });
    expect(api.startDownload(win.document, real, 'a.zip')).toBe(true);
    expect(given[0]).toBe(real);
    const blobLike = { size: 3, type: 'application/zip', bytes: new Uint8Array([1, 2, 3]) };
    expect(api.startDownload(win.document, blobLike, 'b.zip')).toBe(true);
    expect(given[1]).toBe(blobLike);
    // Text is wrapped with its type.
    expect(api.startDownload(win.document, '<!doctype html>', 'c.html', 'text/html;charset=utf-8')).toBe(true);
    expect(given[2]).toBeInstanceOf(win.Blob);
    expect(given[2].type).toBe('text/html;charset=utf-8');
    expect(clicked).toEqual(['a.zip', 'b.zip', 'c.html']);
    expect(win.document.querySelectorAll('a[download]')).toHaveLength(0);

    // No way to make a file address, or a click that fails: false, so the page does not say "Saved".
    win.URL.createObjectURL = undefined;
    expect(api.startDownload(win.document, real, 'd.zip')).toBe(false);
    win.URL.createObjectURL = () => 'blob:unit-x';
    win.HTMLAnchorElement.prototype.click = function () { throw new Error('blocked'); };
    expect(api.startDownload(win.document, real, 'e.zip')).toBe(false);
    expect(clicked).toHaveLength(3);
    dom.window.close();
  });

  it('keeps the strict page rules in the shared script: no markup strings and no web address', () => {
    const src = read('packets_handoff.js');
    const markup = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/;
    expect(markup.test(src)).toBe(false);
    expect(/https?:\/\//.test(src)).toBe(false);
    for (const maker of NEWER) {
      expect(markup.test(read(maker.page + '.js')), maker.page + ' builds the page without markup strings').toBe(false);
    }
  });
});

describe('Round 2: Collect by sealed QR says what is really kept', () => {
  const KEPT = 'This browser keeps this key, both the public part and the private part, until you press Forget key in this browser or clear this site\'s data. This page can open codes from files made with it right away. Press Save private key (.json) for a backup, or to scan on another computer. (Files made with a QR password do not use this key: type the password in step 1 above.)';
  const NOT_KEPT = 'This browser could not keep this key, so it is only in this tab. Press Save private key (.json) and put the file in your private teacher folder before you close the tab. Without the private key, nobody can read the results.';

  it('no longer says both that the browser keeps the key and that closing the tab clears it', () => {
    const html = read('packets-qr.html');
    const js = read('packets-qr.js');
    expect(html.includes('Closing this tab clears the key from memory')).toBe(false);
    expect(js.includes('Closing this tab clears the key from memory')).toBe(false);
    const doc = new JSDOM(html).window.document;
    expect(doc.querySelector('.qr-lead').textContent).toBe('Collect results without students handing in files. When you make a file, turn on Show QR code at end in the last step and pick a QR password. Then type the same password below and scan each student\'s QR code on any school computer or tablet.');
    expect(doc.getElementById('key-save-hint').textContent).toBe(NOT_KEPT);
    expect(doc.querySelector('.proof-line').textContent).toBe('This page runs without AI. No account. Your QR password stays in this tab only. Files and scanned QR codes stay in this tab.');
    // The details say both: a QR password is never kept; a key made under Advanced key-file unlock is kept in this browser, both parts.
    const proof = doc.querySelector('.proof-body').textContent;
    expect(proof).toContain('The password and the unlocking key are never saved, in the file or in this browser');
    expect(proof).toContain('A teacher key you make or load under Advanced key-file unlock is kept in this browser\'s local storage (IndexedDB), both the public part and the private part');
    expect(proof).not.toContain('Forget browser class key');
  });

  it('keeps both parts of the class key in this browser\'s storage, which is what the page now says', () => {
    // packets_handoff.js: the whole key (public and private) goes into IndexedDB under TEACHER_QR_KEY_ID with no
    // lifetime; only "Forget key in this browser" (clearAutoQrKey) or clearing site data removes it.
    const src = read('packets_handoff.js');
    expect(handoff.TEACHER_QR_KEY_ID).toBe('teacher-qr-key');
    expect(src.includes('store.put({ id: TEACHER_QR_KEY_ID, key: clean, at: Date.now() })')).toBe(true);
    expect(/publicKey: parsed\.publicKey,\s+secretKey: parsed\.secretKey,/.test(src)).toBe(true);
    expect(src.includes('store.delete(TEACHER_QR_KEY_ID)')).toBe(true);
  });

  it('shows the kept sentence when the browser stored the key and the other one when it could not', async () => {
    const page = boot('packets-qr');
    try {
      const { win, doc } = page;
      await wait(40);
      const hint = doc.getElementById('key-save-hint');
      expect(doc.getElementById('key-active').hidden).toBe(true);

      // jsdom has no IndexedDB, so the browser cannot keep the key: only in this tab.
      doc.getElementById('make-key').click();
      await wait(40);
      expect(doc.getElementById('key-active').hidden).toBe(false);
      expect(hint.textContent).toBe(NOT_KEPT);
      expect(doc.getElementById('forget-browser-key').hidden).toBe(true);

      // A browser that stores it.
      win.AlloPacketHandoff.saveAutoQrKey = (key) => Promise.resolve(key);
      doc.getElementById('clear-key').click();
      doc.getElementById('clear-key').click();
      expect(doc.getElementById('key-active').hidden).toBe(true);
      doc.getElementById('make-key').click();
      await wait(40);
      expect(hint.textContent).toBe(KEPT);
      expect(doc.getElementById('forget-browser-key').hidden).toBe(false);
    } finally { page.dom.window.close(); }
  }, 90000);
});

describe('Round 2: Math Check fold name', () => {
  it('is named Shared devices and still holds Station Mode only', () => {
    const doc = new JSDOM(read('packets-check.html')).window.document;
    const fold = doc.getElementById('station-mode-fold');
    // 2026-12-07: renamed 2026-12-02 when the home-language picker (#bilingual-langs) moved into this fold. As the page
    // is written it still holds one input, Station Mode; the language boxes are added by the page's script.
    expect(fold.querySelector('summary').textContent).toBe('Home language and shared devices');
    expect(fold.querySelector('#bilingual-langs').children).toHaveLength(0);
    expect(fold.querySelectorAll('input')).toHaveLength(1);
    expect(fold.querySelector('#f-station-mode')).not.toBeNull();
    expect(fold.querySelector('label').textContent.trim()).toBe('Shared-Device Station Mode');
    expect(doc.getElementById('station-mode-hint').textContent).toMatch(/^Lets up to 15 students take turns on one shared tablet or computer\./);
  });
});

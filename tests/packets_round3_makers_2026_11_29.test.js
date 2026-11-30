// Round 3 of the Packets maker improvements (2026-11-29).
//   A. One control for the end-of-file QR code in the nine newer makers. The older checkbox in the fold ("Show a QR
//      code at the end for teacher scanning") is gone; the "Show QR code at end" switch in the last step is the one
//      control. The Sealed QR box stays in the fold for a key made on another computer. A file that was made with a
//      key reopens with the switch on and the key kept, and saved choices from before today still load.
//   B. In checks of skills that are not reading (Life Skills, Manipulatives, STEM Lab) the Read aloud button is on
//      unless the teacher turns it off. A button every student has is not an accommodation, so the file is not
//      marked as one; results count Read aloud only when a student pressed it. Community & Emergency Signs is the
//      exception: reading the sign is the skill, so signs are read aloud only when the teacher turns that on by hand.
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
const VERIFY = require(path.join(ROOT, 'packets_verify_core.js'));
const Q = require(path.join(ROOT, 'packets_qr_crypto.js'));
const loader = require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const life = require(path.join(ROOT, 'packet_life_skills_builder.js'));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// merge 2026-11-29 (bundle 0016): the switch asks for a QR password and fills the box with a lock-only key (AFPK2).
async function typeQrPassword(win, root, password, ready) {
  const input = root.querySelector('[data-qr-password]');
  expect(input).not.toBeNull();
  input.value = password;
  input.dispatchEvent(new win.Event('change'));
  for (let i = 0; i < 1000 && !ready(); i++) await wait(20);
  expect(ready()).toBe(true);
}

const NEWER = [
  { page: 'packets-choice', store: 'alloflow-packets-choice/1' },
  { page: 'packets-maze', store: 'alloflow-packets-maze/1' },
  { page: 'packets-manipulatives', store: 'alloflow-packets-manipulatives/1' },
  { page: 'packets-stem-lab', store: 'alloflow-packets-stem-lab/1' },
  { page: 'packets-life-skills', store: 'alloflow-packets-life-skills/1' },
  { page: 'packets-sel', store: 'alloflow-packets-sel/1' },
  { page: 'packets-aac', store: 'alloflow-packets-aac:v1' },
  { page: 'packets-playlist', store: 'alloflow-packets-playlist/1' },
  { page: 'packets-compile', store: 'alloflow-packets-compile:v1' },
];
const OLD_CHECKBOX_WORDS = 'for teacher scanning';

function scriptsOf(html) {
  return Array.from(html.matchAll(/<script src="([^"]+)"/g)).map((m) => m[1]);
}

// Loads a page with its own scripts. Downloads are recorded, not performed. storage: what the browser already holds.
function boot(pageName, storage) {
  const html = read(pageName + '.html');
  const consoleErrors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('error', (...args) => { consoleErrors.push(args); });
  virtualConsole.on('jsdomError', (err) => { consoleErrors.push([err]); });
  const dom = new JSDOM(html, { url: 'https://packets.test/' + pageName + '.html', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole });
  const win = dom.window;
  const doc = win.document;
  if (!win.crypto || typeof win.crypto.getRandomValues !== 'function') {
    Object.defineProperty(win, 'crypto', { value: globalThis.crypto, configurable: true });
  }
  for (const key of Object.keys(storage || {})) win.localStorage.setItem(key, storage[key]);
  const blobs = [];
  win.URL.createObjectURL = (blob) => { blobs.push(blob); return 'blob:round3-' + blobs.length; };
  win.URL.revokeObjectURL = () => {};
  const downloads = [];
  win.HTMLAnchorElement.prototype.click = function () { downloads.push({ name: this.getAttribute('download'), href: this.getAttribute('href') }); };
  win.scrollTo = () => {};
  for (const src of scriptsOf(html)) vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  doc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
  const $ = (id) => doc.getElementById(id);
  const choose = (name, value) => {
    const radio = doc.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (!radio) throw new Error(pageName + ' has no ' + name + ' = ' + value);
    radio.checked = true;
    radio.dispatchEvent(new win.Event('change', { bubbles: true }));
  };
  const setBox = (id, on) => {
    const box = $(id);
    box.checked = !!on;
    box.dispatchEvent(new win.Event('change', { bubbles: true }));
  };
  const saved = (key) => JSON.parse(win.localStorage.getItem(key) || 'null');
  return { dom, win, doc, blobs, downloads, consoleErrors, $, choose, setBox, saved };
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

async function goToLastStep(pageName, page) {
  const { doc } = page;
  const starter = pageName === 'packets-compile' ? doc.querySelector('[data-sample]')
    : pageName === 'packets-maze' ? doc.querySelector('[data-passage-id]') : null;
  if (starter) { starter.click(); await wait(300); }
  const hidden = (n) => doc.getElementById('step-' + n).hidden;
  // A reopened file lands on step 2; a fresh page starts on step 1.
  if (hidden(3) && !(hidden(1) && !hidden(2))) { doc.getElementById('next-1').click(); await wait(20); }
  if (hidden(3)) { doc.getElementById('next-2').click(); await wait(20); }
  if (doc.getElementById('step-3').hidden) {
    const said = [1, 2].map((n) => { const p = doc.getElementById('step-' + n + '-problem'); return p ? p.textContent : ''; }).join(' | ');
    throw new Error(pageName + ' did not reach the last step: ' + said);
  }
}

// "Open a file I made": hands the page a file through its own file input, as a teacher's pick does.
async function reopen(page, text, name) {
  const { win, doc } = page;
  const input = doc.getElementById('reopen-file');
  const file = new win.File([text], name || 'made-before.html', { type: 'text/html' });
  Object.defineProperty(input, 'files', { value: [file], configurable: true });
  input.dispatchEvent(new win.Event('change', { bubbles: true }));
  for (let i = 0; i < 100 && doc.getElementById('reopen-note').hidden; i++) await wait(20);
}

// Records what the page hands the builder each time it makes the file.
function watchBuilder(page, globalName, fnName) {
  const handed = [];
  const builder = page.win[globalName];
  const real = builder[fnName];
  builder[fnName] = function (opts) { handed.push(opts); return real.apply(builder, arguments); };
  return handed;
}

// Opens a built student file with its script running and a device voice that records what it is asked to say.
// The voice starts at once (a reading is counted for the results only once the voice has started).
function openStudentFile(html) {
  const spoken = [];
  // 2026-11-30: a file made on a maker page may carry recordings of its words (lesson.readAloudClips); Read aloud then
  // plays them instead of the device voice. played: the words of each recording played (by its key).
  const played = [];
  const lessonMatch = /\nvar lesson=(.*);\nvar labels=/.exec(html);
  const clips = (lessonMatch && JSON.parse(lessonMatch[1]).readAloudClips) || {};
  const keyOf = (uri) => Object.keys(clips).find((k) => clips[k] === uri) || uri;
  const synth = {
    speaking: false, pending: false,
    getVoices: () => [{ name: 'Local English', lang: 'en-US', localService: true }],
    addEventListener() {}, removeEventListener() {},
    speak(u) { spoken.push(u.text); if (typeof u.onstart === 'function') u.onstart({}); },
    cancel() {},
  };
  const dom = new JSDOM(html, { url: 'https://packets.local/student.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(win) {
    win.speechSynthesis = synth;
    win.SpeechSynthesisUtterance = class { constructor(text) { this.text = String(text || ''); } };
    win.URL.createObjectURL = () => 'blob:student';
    win.URL.revokeObjectURL = () => {};
    win.Audio = function () { this.pause = () => {}; this.play = () => { played.push(keyOf(this.src)); if (typeof this.onplaying === 'function') this.onplaying(); return Promise.resolve(); }; };
  } });
  const win = dom.window;
  const doc = win.document;
  doc.getElementById('learner-name').value = 'Round3';
  doc.querySelector('#app button.primary').click();
  const begin = doc.querySelector('[data-check-begin]');
  if (begin) begin.click();
  const stored = () => {
    const key = Object.keys(win.localStorage).find((k) => k.startsWith('alloflow-take-home:'));
    return key ? JSON.parse(win.localStorage.getItem(key)) : null;
  };
  return { dom, win, doc, spoken, played, said: () => spoken.concat(played).join(' '), stored, button: () => doc.querySelector('[data-read-aloud-btn]') };
}

// ---------------------------------------------------------------------------------------------------------------
// A. One control for the QR code
// ---------------------------------------------------------------------------------------------------------------
describe.each(NEWER)('Round 3 A, $page: one control for the QR code at the end', (maker) => {
  let page = null;
  let madeWithKey = '';
  let autoKey = '';
  beforeAll(async () => {
    page = boot(maker.page);
    await goToLastStep(maker.page, page);
  }, 90000);
  afterAll(() => { if (page) page.dom.window.close(); });

  it('has no older checkbox in the fold; the paste box and its remember row are still there', () => {
    const { doc } = page;
    const keyBox = doc.getElementById('f-qr-key');
    const fold = keyBox.closest('details');
    expect(fold).not.toBeNull();
    expect(doc.querySelector('[data-qr-auto-toggle]')).toBeNull();
    expect(doc.querySelector('[data-qr-auto-wrap]')).toBeNull();
    expect(doc.body.textContent.includes(OLD_CHECKBOX_WORDS)).toBe(false);
    // Around the paste box: its label, its hint, and the row that remembers a pasted key. Nothing above the label.
    const field = keyBox.parentNode;
    expect(field.querySelector('label[for="f-qr-key"]').textContent).toMatch(/^Optional Sealed QR public key/);
    expect(field.querySelector('#qr-key-hint')).not.toBeNull();
    expect(field.querySelectorAll('[data-qr-key-bar="1"]')).toHaveLength(1);
    expect(keyBox.nextElementSibling.getAttribute('data-qr-key-bar')).toBe('1');
    const boxes = [...field.querySelectorAll('input[type="checkbox"]')];
    expect(boxes).toHaveLength(1);
    expect(boxes[0].getAttribute('data-qr-remember')).toBe('1');
    expect(boxes[0].closest('label').textContent.trim()).toBe('Remember class public key on this device');
    // The one control: a single switch in the last step.
    const switches = doc.querySelectorAll('[data-auto-qr-toggle="1"]');
    expect(switches).toHaveLength(1);
    expect(switches[0].getAttribute('role')).toBe('switch');
    expect(switches[0].closest('#step-3')).not.toBeNull();
    expect(page.consoleErrors).toHaveLength(0);
  });

  it('the switch still fills the paste box, and the file is made with that key', async () => {
    const { doc } = page;
    const sw = doc.querySelector('[data-auto-qr-toggle="1"]');
    const keyBox = doc.getElementById('f-qr-key');
    expect(sw.getAttribute('aria-checked')).toBe('false');
    sw.click();
    expect(sw.getAttribute('aria-checked')).toBe('true');
    await typeQrPassword(page.win, doc, 'purple tiger reads maps', () => /^AFPK2\./.test(keyBox.value));
    await wait(40);
    autoKey = keyBox.value;
    expect(autoKey).toMatch(/^AFPK2\.[A-Za-z0-9_-]{20,30}\.[A-Za-z0-9_-]{40,64}$/);
    madeWithKey = await lastFileText(page);
    expect(madeWithKey).toContain(autoKey);
    // Going back to the fold draws it again: still no second control.
    doc.querySelector('.step-tab[data-go="2"]').click();
    expect(doc.querySelector('[data-qr-auto-toggle]')).toBeNull();
    expect(keyBox.value).toBe(autoKey);
    expect(doc.querySelectorAll('[data-qr-key-bar="1"]')).toHaveLength(1);
  });

  it('a file made with a QR key reopens with the switch on and the key kept', async () => {
    expect(madeWithKey).not.toBe('');
    const fresh = boot(maker.page);
    try {
      const { doc } = fresh;
      await reopen(fresh, madeWithKey);
      expect(doc.getElementById('reopen-line').textContent).toMatch(/^(Loaded|Opened|Reopened)/);
      await goToLastStep(maker.page, fresh);
      expect(doc.getElementById('f-qr-key').value).toBe(autoKey);
      const sw = doc.querySelector('[data-auto-qr-toggle="1"]');
      expect(sw.getAttribute('aria-checked')).toBe('true');
      expect(sw.textContent).toBe('Show QR code at end: On');
      expect(await lastFileText(fresh)).toContain(autoKey);
      expect(doc.querySelector('[data-qr-auto-toggle]')).toBeNull();
      expect(fresh.consoleErrors).toHaveLength(0);
    } finally { fresh.dom.window.close(); }
  }, 90000);

  it('choices saved before today still load: a saved key shows the switch on, and stray old fields are harmless', async () => {
    // The older checkbox never had a saved field of its own: it showed "on" whenever the saved key was valid.
    // qrAutoToggle / showQrAtEnd stand for anything an older page might have left in storage.
    const lead = Q.generateKeyPair('Lead teacher');
    const old = boot(maker.page, { [maker.store]: JSON.stringify({ qrPublicKey: lead.publicKey, qrAutoToggle: true, showQrAtEnd: true }) });
    try {
      const { doc } = old;
      await goToLastStep(maker.page, old);
      expect(doc.getElementById('f-qr-key').value).toBe(lead.publicKey);
      const sw = doc.querySelector('[data-auto-qr-toggle="1"]');
      expect(sw.getAttribute('aria-checked')).toBe('true');
      expect(doc.querySelector('[data-auto-qr-status="1"]').textContent).toContain('Key ID ' + lead.fingerprint);
      expect(await lastFileText(old)).toContain(lead.publicKey);
      expect(doc.querySelector('[data-qr-auto-toggle]')).toBeNull();
      // Off at the switch empties the box, as before.
      sw.click();
      expect(doc.getElementById('f-qr-key').value).toBe('');
      expect(sw.getAttribute('aria-checked')).toBe('false');
      expect(old.consoleErrors).toHaveLength(0);
    } finally { old.dom.window.close(); }
  }, 90000);
});

describe('Round 3 A: the shared script', () => {
  it('no longer builds the older checkbox, and keeps the strict page rules', () => {
    const src = read('packets_handoff.js');
    expect(src.includes('data-qr-auto-toggle')).toBe(false);
    expect(src.includes('qr-auto-wrap')).toBe(false);
    expect(src.includes("' Show a QR code at the end for teacher scanning")).toBe(false);
    expect(src.includes("'Open scanner'")).toBe(false);
    expect(src.includes('mountQrKeyHelper: mountQrKeyHelper')).toBe(true);
    expect(/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/.test(src)).toBe(false);
    expect(/https?:\/\//.test(src)).toBe(false);
  });

  it('mountQrKeyHelper adds one row after the box and nothing before it', () => {
    const dom = new JSDOM('<!doctype html><html lang="en"><body><div class="field"><label for="k">Key</label><input id="k" type="text"></div></body></html>', { url: 'https://packets.test/packets-sel.html' });
    const doc = dom.window.document;
    const handoff = require(path.join(ROOT, 'packets_handoff.js'));
    const box = doc.getElementById('k');
    const ctrl = handoff.mountQrKeyHelper(box, { qrCrypto: Q });
    expect(ctrl).not.toBeNull();
    expect([...box.parentNode.children].map((n) => n.tagName + (n.getAttribute('data-qr-key-bar') ? ':bar' : ''))).toEqual(['LABEL', 'INPUT', 'DIV:bar']);
    expect(handoff.mountQrKeyHelper(box, { qrCrypto: Q })).toBe(ctrl);
    expect(box.parentNode.children).toHaveLength(3);
    dom.window.close();
  });
});

// ---------------------------------------------------------------------------------------------------------------
// B. Read aloud on by default in checks of skills that are not reading
// ---------------------------------------------------------------------------------------------------------------
const ON_SAID = 'On. Students can press Read aloud. Results show when it was used.';
const LABEL = 'Students can press Read aloud in the check';
const NON_READING = [
  { page: 'packets-manipulatives', store: 'alloflow-packets-manipulatives/1', activity: 'manip_balance_scale', boxParent: 'check-extra',
    global: 'AlloPacketManipulatives', build: 'buildManipulativePacket',
    hint: 'On unless you turn it off, so the check measures the math and not reading. Results show when a student used it.' },
  { page: 'packets-stem-lab', store: 'alloflow-packets-stem-lab/1', activity: 'stem_circuit', boxParent: 'check-opts',
    global: 'AlloPacketStemLab', build: 'buildStemLabPacket',
    hint: 'On unless you turn it off, so the check measures the skill and not reading. Results show when a student used it.' },
  { page: 'packets-life-skills', store: 'alloflow-packets-life-skills/1', activity: 'life_money', boxParent: 'check-extra',
    global: 'AlloPacketLifeSkills', build: 'buildLifeSkillsPacket',
    hint: 'On unless you turn it off, so the check measures the life skill and not reading. Results show when a student used it.' },
];
const summaryRow = (doc, name) => {
  const dt = [...doc.querySelectorAll('#summary-rows dt')].find((n) => n.textContent === name);
  return dt ? dt.nextElementSibling.textContent : null;
};
async function makeCheck(page, pageName) {
  await goToLastStep(pageName, page);
  expect(page.$('save').hidden).toBe(false);
  return lastFileText(page);
}

describe.each(NON_READING)('Round 3 B, $page: Read aloud is on in a check unless the teacher turns it off', (maker) => {
  it('the page says so in one short sentence, and the box starts on', () => {
    const doc = new JSDOM(read(maker.page + '.html')).window.document;
    const box = doc.getElementById('f-check-read-aloud');
    expect(doc.getElementById(maker.boxParent).contains(box)).toBe(true);
    expect(box.checked).toBe(true);
    expect(box.closest('label').textContent.trim()).toBe(LABEL);
    expect(box.getAttribute('aria-describedby')).toBe('check-read-aloud-hint');
    expect(doc.getElementById('check-read-aloud-hint').textContent).toBe(maker.hint);
    expect(doc.body.textContent.includes('Allow Read Aloud accommodation')).toBe(false);
    expect(doc.body.textContent.includes('recorded in Check results')).toBe(false);
  });

  it('a new check has the button, is not marked as an accommodation, and results count it only when it is pressed', async () => {
    const page = boot(maker.page);
    let student = null;
    try {
      const handed = watchBuilder(page, maker.global, maker.build);
      page.choose('activity', maker.activity);
      page.choose('mode', 'probe');
      expect(page.$('f-check-read-aloud').checked).toBe(true);
      const html = await makeCheck(page, maker.page);
      // The builder is told neither "off" nor "accommodation": it is left to its own default for a check.
      expect(handed.length).toBeGreaterThan(0);
      expect(handed[handed.length - 1].mode).toBe('probe');
      expect(handed[handed.length - 1].allowReadAloudInCheck).toBeUndefined();
      expect(summaryRow(page.doc, 'Read aloud (Check)')).toBe(ON_SAID);
      expect(page.$('summary-rows').textContent.includes('ccommodation')).toBe(false);

      const parts = VERIFY.readParts(html);
      expect(parts.lesson.mode).toBe('probe');
      expect(parts.lesson.readAloud).not.toBe(false);
      expect(parts.lesson.check.readAloudAccommodation).toBeUndefined();
      expect(parts.manifest.check.readAloudAccommodation).toBeUndefined();
      expect(parts.manifest.speech.when).toBe('only when the learner presses Read aloud');
      const report = await VERIFY.verifyPacket(html);
      expect(report.ok && report.result === 'closed').toBe(true);
      expect(report.about.readAloudAccommodation).toBe(false);

      // (a) A student who never presses it: nothing about Read aloud is kept for the results.
      student = openStudentFile(html);
      const btn = student.button();
      expect(btn && !btn.hidden).toBe(true);
      expect(Object.keys(student.stored().items[0].supports)).toEqual([]);
      // (b) A student who presses it: that item counts one use of the readAloud support.
      btn.click();
      expect(student.spoken.length + student.played.length).toBe(1);
      expect(student.stored().items[0].supports).toEqual({ readAloud: 1 });

      // The teacher's own choice is kept with the mark that says it was saved under the new rule.
      const kept = page.saved(maker.store);
      expect(kept.readAloudRule).toBe(2);
      expect(kept.allowReadAloudInCheck).toBe(true);
    } finally {
      if (student) student.dom.window.close();
      page.dom.window.close();
    }
  }, 90000);

  it('the teacher can turn it off; that choice is saved, comes back, and makes a check with no Read aloud', async () => {
    const first = boot(maker.page);
    let kept = null;
    try {
      first.choose('activity', maker.activity);
      first.choose('mode', 'probe');
      first.setBox('f-check-read-aloud', false);
      kept = first.win.localStorage.getItem(maker.store);
      expect(JSON.parse(kept).allowReadAloudInCheck).toBe(false);
      expect(JSON.parse(kept).readAloudRule).toBe(2);
    } finally { first.dom.window.close(); }

    const again = boot(maker.page, { [maker.store]: kept });
    let student = null;
    try {
      expect(again.$('f-check-read-aloud').checked).toBe(false);
      const handed = watchBuilder(again, maker.global, maker.build);
      const html = await makeCheck(again, maker.page);
      expect(handed[handed.length - 1].allowReadAloudInCheck).toBe(false);
      expect(summaryRow(again.doc, 'Read aloud (Check)')).toBe('Off');
      expect(/\bspeechSynthesis\b/.test(html)).toBe(false);
      expect(VERIFY.readParts(html).lesson.readAloud).toBe(false);
      student = openStudentFile(html);
      expect(student.button()).toBeNull();

      // Forget my choices goes back to the default: on.
      again.$('forget').click();
      again.choose('mode', 'probe');
      expect(again.$('f-check-read-aloud').checked).toBe(true);
    } finally {
      if (student) student.dom.window.close();
      again.dom.window.close();
    }
  }, 90000);

  it('choices saved before today: a stored "off" was only the old default, so the new default applies once', () => {
    for (const stored of [false, true, undefined]) {
      const old = boot(maker.page, { [maker.store]: JSON.stringify({ activity: maker.activity, mode: 'probe', allowReadAloudInCheck: stored }) });
      try {
        expect(old.$('f-check-read-aloud').checked, 'stored ' + stored).toBe(true);
        expect(old.consoleErrors).toHaveLength(0);
        // From here on the teacher's choice is saved with the mark, so "off" stays off.
        old.setBox('f-check-read-aloud', false);
        expect(old.saved(maker.store).readAloudRule).toBe(2);
        expect(old.saved(maker.store).allowReadAloudInCheck).toBe(false);
      } finally { old.dom.window.close(); }
    }
  }, 90000);

  it('a reopened check keeps what the file had: off stays off, on stays on', async () => {
    const maker1 = boot(maker.page);
    let offFile = '';
    let onFile = '';
    try {
      maker1.choose('activity', maker.activity);
      maker1.choose('mode', 'probe');
      onFile = await makeCheck(maker1, maker.page);
      maker1.doc.querySelector('.step-tab[data-go="1"]').click();
      maker1.setBox('f-check-read-aloud', false);
      offFile = await makeCheck(maker1, maker.page);
      expect(/\bspeechSynthesis\b/.test(onFile)).toBe(true);
      expect(/\bspeechSynthesis\b/.test(offFile)).toBe(false);
    } finally { maker1.dom.window.close(); }

    // (A reopened check has its answers sealed, so the teacher types them again before making the file. These
    // tests stop at what the page shows and saves.)
    // A fresh browser (default on) opens the file that was made with it off.
    const a = boot(maker.page);
    try {
      await reopen(a, offFile);
      expect(a.$('reopen-line').textContent).toMatch(/^Loaded /);
      a.doc.querySelector('.step-tab[data-go="1"]').click();
      expect(a.$('f-check-read-aloud').checked).toBe(false);
      expect(a.saved(maker.store).allowReadAloudInCheck).toBe(false);
      expect(a.saved(maker.store).readAloudRule).toBe(2);
    } finally { a.dom.window.close(); }

    // A browser where the teacher saved "off" opens the file that was made with it on.
    const b = boot(maker.page, { [maker.store]: JSON.stringify({ activity: maker.activity, mode: 'probe', allowReadAloudInCheck: false, readAloudRule: 2 }) });
    try {
      expect(b.$('f-check-read-aloud').checked).toBe(false);
      await reopen(b, onFile);
      expect(b.$('reopen-line').textContent).toMatch(/^Loaded /);
      b.doc.querySelector('.step-tab[data-go="1"]').click();
      expect(b.$('f-check-read-aloud').checked).toBe(true);
      expect(b.saved(maker.store).allowReadAloudInCheck).toBe(true);
    } finally { b.dom.window.close(); }
  }, 120000);
});

describe('Round 3 B, Life Skills: Community & Emergency Signs keeps Read aloud off unless the teacher turns it on', () => {
  const PAGE = 'packets-life-skills';
  const STORE = 'alloflow-packets-life-skills/1';
  const SIGNS_HINT = 'Off for Community & Emergency Signs unless you turn it on, because reading the sign is the skill. Turn it on only for a student who needs signs read aloud.';
  // A check with the sign question first and a money question after it, made the way the page makes a mix, with
  // the Read aloud value the page handed the builder. (A made check has its answers sealed, so the test cannot
  // reorder the page's own file; this is the same builder call with the same value.)
  const signFirstCheck = (handedValue) => life.buildLifeSkillsPacket({
    loader, activity: 'mixed', mode: 'probe', allowReadAloudInCheck: handedValue,
    blocks: [
      { activity: 'life_signs', items: [life.findStarter('ls_community_signs').items[0]] },
      { activity: 'life_money', items: [life.findStarter('ls_money_change').items[0]] },
    ],
  }).html;

  it('a signs check: the box starts off and says why; the default does not unlock it', async () => {
    const page = boot(PAGE);
    let student = null;
    try {
      page.choose('activity', 'life_money');
      page.choose('mode', 'probe');
      expect(page.$('f-check-read-aloud').checked).toBe(true);
      expect(page.$('check-read-signs-field').hidden).toBe(true);
      page.choose('activity', 'life_signs');
      expect(page.$('f-check-read-aloud').checked).toBe(false);
      expect(page.$('check-read-aloud-hint').textContent).toBe(SIGNS_HINT);
      expect(page.$('check-read-signs-field').hidden).toBe(true);

      const html = await makeCheck(page, PAGE);
      expect(summaryRow(page.doc, 'Read aloud (Check)')).toBe('Off. Reading the sign is the skill.');
      expect(/\bspeechSynthesis\b/.test(html)).toBe(false);
      const parts = VERIFY.readParts(html);
      expect(parts.lesson.readAloud).toBe(false);
      expect(parts.manifest.check.readAloudAccommodation).toBeUndefined();
      student = openStudentFile(html);
      expect(student.button()).toBeNull();
      // Nothing was saved as a choice to read signs aloud, and the general choice is still on.
      expect(page.saved(STORE).readSignsAloudInCheck).toBe(false);
      expect(page.saved(STORE).allowReadAloudInCheck).toBe(true);
    } finally {
      if (student) student.dom.window.close();
      page.dom.window.close();
    }
  }, 90000);

  it('a signs check with the box turned on by hand: signs are read aloud and the file is marked as an accommodation', async () => {
    const page = boot(PAGE);
    let student = null;
    try {
      page.choose('activity', 'life_signs');
      page.choose('mode', 'probe');
      page.setBox('f-check-read-aloud', true);
      expect(page.saved(STORE).readSignsAloudInCheck).toBe(true);
      const html = await makeCheck(page, PAGE);
      expect(summaryRow(page.doc, 'Read aloud (Check)')).toBe('On, and signs are read aloud too. Results show when it was used.');
      const parts = VERIFY.readParts(html);
      expect(parts.lesson.check.readAloudAccommodation).toBe(true);
      expect(parts.manifest.check.readAloudAccommodation).toBe(true);
      student = openStudentFile(html);
      student.button().click();
      expect(student.said()).toContain('Sign:');

      // Turning the box off in a signs check takes back only the signs choice: another activity is still on.
      page.doc.querySelector('.step-tab[data-go="1"]').click();
      page.setBox('f-check-read-aloud', false);
      expect(page.saved(STORE).readSignsAloudInCheck).toBe(false);
      page.choose('activity', 'life_money');
      expect(page.$('f-check-read-aloud').checked).toBe(true);
    } finally {
      if (student) student.dom.window.close();
      page.dom.window.close();
    }
  }, 90000);

  it('turning the box off and on in another activity never unlocks signs', () => {
    const page = boot(PAGE);
    try {
      page.choose('activity', 'life_money');
      page.choose('mode', 'probe');
      page.setBox('f-check-read-aloud', false);
      page.setBox('f-check-read-aloud', true);
      expect(page.saved(STORE).allowReadAloudInCheck).toBe(true);
      expect(page.saved(STORE).readSignsAloudInCheck).toBe(false);
      page.choose('activity', 'life_signs');
      expect(page.$('f-check-read-aloud').checked).toBe(false);
    } finally { page.dom.window.close(); }
  }, 90000);

  it('a mix with signs: the other activities get Read aloud, the sign question stays silent', async () => {
    const page = boot(PAGE);
    let onMoney = null;
    let onSign = null;
    try {
      const handed = watchBuilder(page, 'AlloPacketLifeSkills', 'buildLifeSkillsPacket');
      page.choose('activity', 'mixed');
      page.choose('mode', 'probe');
      expect(page.$('f-check-read-aloud').checked).toBe(true);
      const second = page.$('check-read-signs-field');
      expect(second.hidden).toBe(false);
      expect(page.$('f-check-read-signs').checked).toBe(false);
      expect(page.$('f-check-read-signs').closest('label').textContent.trim()).toBe('Read the sign question aloud too');
      expect(page.$('check-read-signs-hint').textContent).toBe('Off unless you turn it on, because reading the sign is the skill. Turn it on only for a student who needs signs read aloud.');

      const html = await makeCheck(page, PAGE);
      expect(summaryRow(page.doc, 'Read aloud (Check)')).toBe('On, but not for the sign question. Results show when it was used.');
      const parts = VERIFY.readParts(html);
      expect(parts.lesson.blocks.map((b) => b.activity)).toContain('life_signs');
      expect(parts.lesson.check.readAloudAccommodation).toBeUndefined();
      expect(parts.manifest.check.readAloudAccommodation).toBeUndefined();
      expect(/\bspeechSynthesis\b/.test(html)).toBe(true);

      // The first question (money) has the button.
      expect(parts.lesson.blocks[0].activity).toBe('life_money');
      onMoney = openStudentFile(html);
      expect(onMoney.button() && !onMoney.button().hidden).toBe(true);
      // The page handed the builder the default (not "true"), and with that value a sign question has no button.
      const last = handed[handed.length - 1];
      expect(last.blocks.map((b) => b.activity)).toContain('life_signs');
      expect(last.allowReadAloudInCheck).toBeUndefined();
      const signFirst = signFirstCheck(last.allowReadAloudInCheck);
      expect(/\bspeechSynthesis\b/.test(signFirst)).toBe(true);
      onSign = openStudentFile(signFirst);
      expect(onSign.button()).toBeNull();
    } finally {
      if (onMoney) onMoney.dom.window.close();
      if (onSign) onSign.dom.window.close();
      page.dom.window.close();
    }
  }, 90000);

  it('a mix with signs and the second box turned on by hand: the sign question is read aloud too', async () => {
    const page = boot(PAGE);
    let onSign = null;
    try {
      const handed = watchBuilder(page, 'AlloPacketLifeSkills', 'buildLifeSkillsPacket');
      page.choose('activity', 'mixed');
      page.choose('mode', 'probe');
      page.setBox('f-check-read-signs', true);
      expect(page.saved(STORE).readSignsAloudInCheck).toBe(true);
      const html = await makeCheck(page, PAGE);
      expect(summaryRow(page.doc, 'Read aloud (Check)')).toBe('On, and signs are read aloud too. Results show when it was used.');
      const parts = VERIFY.readParts(html);
      expect(parts.manifest.check.readAloudAccommodation).toBe(true);
      expect(handed[handed.length - 1].allowReadAloudInCheck).toBe(true);
      onSign = openStudentFile(signFirstCheck(true));
      onSign.button().click();
      expect(onSign.spoken[0]).toContain('Sign:');

      // Taking signs out of the mix (step 2) leaves nothing to unlock: the default is handed over again.
      page.doc.querySelector('.step-tab[data-go="2"]').click();
      const signsPill = page.doc.querySelector('#mixed-domains input[value="life_signs"]');
      signsPill.checked = false;
      signsPill.dispatchEvent(new page.win.Event('change', { bubbles: true }));
      const noSigns = await makeCheck(page, PAGE);
      expect(handed[handed.length - 1].allowReadAloudInCheck).toBeUndefined();
      expect(VERIFY.readParts(noSigns).manifest.check.readAloudAccommodation).toBeUndefined();
      expect(summaryRow(page.doc, 'Read aloud (Check)')).toBe(ON_SAID);
      page.doc.querySelector('.step-tab[data-go="2"]').click();
      signsPill.checked = true;
      signsPill.dispatchEvent(new page.win.Event('change', { bubbles: true }));

      // Read aloud off for the whole check hides the second box and wins over it.
      page.doc.querySelector('.step-tab[data-go="1"]').click();
      expect(page.$('check-read-signs-field').hidden).toBe(false);
      expect(page.$('f-check-read-signs').checked).toBe(true);
      page.setBox('f-check-read-aloud', false);
      expect(page.$('check-read-signs-field').hidden).toBe(true);
      const off = await makeCheck(page, PAGE);
      expect(handed[handed.length - 1].allowReadAloudInCheck).toBe(false);
      expect(/\bspeechSynthesis\b/.test(off)).toBe(false);
      expect(summaryRow(page.doc, 'Read aloud (Check)')).toBe('Off');
    } finally {
      if (onSign) onSign.dom.window.close();
      page.dom.window.close();
    }
  }, 90000);

  it('choices saved before today: a stored "on" was turned on by hand and still reads signs; a stored "off" unlocks nothing', () => {
    const wasOn = boot(PAGE, { [STORE]: JSON.stringify({ activity: 'life_signs', mode: 'probe', allowReadAloudInCheck: true }) });
    try {
      expect(wasOn.$('f-check-read-aloud').checked).toBe(true);
    } finally { wasOn.dom.window.close(); }
    const wasOff = boot(PAGE, { [STORE]: JSON.stringify({ activity: 'life_signs', mode: 'probe', allowReadAloudInCheck: false }) });
    try {
      expect(wasOff.$('f-check-read-aloud').checked).toBe(false);
      wasOff.choose('activity', 'life_money');
      expect(wasOff.$('f-check-read-aloud').checked).toBe(true);
    } finally { wasOff.dom.window.close(); }
  }, 90000);

  it('reopened signs checks: the default one opens off without turning other activities off; the accommodation one opens on', async () => {
    const maker = boot(PAGE);
    let plain = '';
    let marked = '';
    try {
      maker.choose('activity', 'life_signs');
      maker.choose('mode', 'probe');
      plain = await makeCheck(maker, PAGE);
      maker.doc.querySelector('.step-tab[data-go="1"]').click();
      maker.setBox('f-check-read-aloud', true);
      marked = await makeCheck(maker, PAGE);
    } finally { maker.dom.window.close(); }

    const a = boot(PAGE);
    try {
      await reopen(a, plain);
      a.doc.querySelector('.step-tab[data-go="1"]').click();
      expect(a.$('f-check-read-aloud').checked).toBe(false);
      a.choose('activity', 'life_money');
      expect(a.$('f-check-read-aloud').checked).toBe(true);
    } finally { a.dom.window.close(); }

    const b = boot(PAGE);
    try {
      await reopen(b, marked);
      b.doc.querySelector('.step-tab[data-go="1"]').click();
      expect(b.$('f-check-read-aloud').checked).toBe(true);
      expect(b.saved(STORE).readSignsAloudInCheck).toBe(true);
    } finally { b.dom.window.close(); }
  }, 120000);
});

describe('Round 3 B: only the three makers of non-reading skills changed', () => {
  it('Choice and the multi-activity maker still start with Read aloud off in a check', () => {
    for (const name of ['packets-choice', 'packets-compile']) {
      const doc = new JSDOM(read(name + '.html')).window.document;
      const box = doc.getElementById('f-check-read-aloud');
      expect(box, name).not.toBeNull();
      expect(box.checked, name).toBe(false);
      expect(read(name + '.js').includes('allowReadAloudInCheck: false,'), name).toBe(true);
    }
    for (const name of ['packets-maze', 'packets-vocab', 'packets-read-along', 'packets-make', 'packets-check']) {
      const src = read(name + '.js');
      expect(src.includes('readAloudRule'), name).toBe(false);
    }
  });

  it('the three makers never hand the builder "true" by default, and build the page without markup strings', () => {
    for (const name of ['packets-manipulatives', 'packets-stem-lab']) {
      const src = read(name + '.js');
      expect(src.includes('allowReadAloudInCheck: true,'), name + ' default').toBe(true);
      expect(src.includes("return state.allowReadAloudInCheck === false ? false : undefined;"), name + ' hands over off or the default').toBe(true);
      expect(/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/.test(src), name).toBe(false);
    }
    const ls = read('packets-life-skills.js');
    expect(ls.includes('allowReadAloudInCheck: true,')).toBe(true);
    expect(ls.includes('readSignsAloudInCheck: false,')).toBe(true);
    expect(/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/.test(ls)).toBe(false);
    for (const name of ['packets-manipulatives', 'packets-stem-lab', 'packets-life-skills']) {
      const html = read(name + '.html');
      expect(/https?:\/\//.test(html), name + ' names no web address').toBe(false);
      expect(/\sstyle\s*=|<style\b/i.test(html), name + ' has no inline style').toBe(false);
      expect(/<script(?![^>]*\bsrc=)/i.test(html), name + ' has no inline script').toBe(false);
    }
  });
});

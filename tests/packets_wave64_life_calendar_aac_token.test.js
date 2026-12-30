// Wave 64 Tests: Track 3 Expansion Part A
// 1) Life Skills -> Calendar, Schedule & Appointment Planning (life_calendar)
// 2) AAC Boards -> Interactive Offline Token / Star Strip (aac_token_strip) wired to qb_token_economy
// 3) Static CSP, zero inline style="", zero raw URLs, script count & MB size accuracy invariants
import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { TextDecoder, TextEncoder } from 'node:util';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const life = require(path.join(ROOT, 'packet_life_skills_builder.js'));
const aac = require(path.join(ROOT, 'packet_aac_builder.js'));
const verify = require(path.join(ROOT, 'packets_verify_core.js'));
const zipLib = require(path.join(ROOT, 'packets_zip.js'));
const docxLib = require(path.join(ROOT, 'packets_docx.js'));

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

const wait = (ms = 15) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, label, tries = 120) => {
  for (let i = 0; i < tries; i++) {
    if (fn()) return;
    await wait(15);
  }
  throw new Error('Timed out waiting for ' + label);
};

function bootPacket(html, opts = {}) {
  let clock = 4000;
  const spoken = [];
  const dom = new JSDOM(html, {
    url: 'https://packets.local/student.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      Object.defineProperty(win, 'crypto', { value: webcrypto, configurable: true });
      Object.defineProperty(win, 'performance', { value: { now: () => clock }, configurable: true });
      win.Audio = class { play() { return Promise.resolve(); } pause() {} };
      win.HTMLElement.prototype.scrollIntoView = function () {};
      if (opts.voices !== undefined) {
        win.SpeechSynthesisUtterance = class {
          constructor(text) { this.text = text; this.voice = null; this.lang = ''; this.rate = 1; }
        };
        win.speechSynthesis = {
          getVoices: () => opts.voices,
          speak: (u) => { spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); },
          cancel: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
        };
      }
      if (typeof opts.beforeParse === 'function') opts.beforeParse(win);
    },
  });
  doms.push(dom);
  const d = dom.window.document;
  const q = (s) => d.querySelector(s);
  const qa = (s) => [...d.querySelectorAll(s)];
  const seen = (node) => !!node && !node.hidden && !node.closest('[hidden]');
  const button = (text) => qa('#app button').filter(seen).find((b) => b.textContent.trim() === text);
  return {
    dom,
    w: dom.window,
    d,
    q,
    qa,
    seen,
    button,
    spoken,
    tick(ms) { clock += ms; },
    start(name = 'Alex') {
      const inp = d.getElementById('learner-name');
      if (inp) inp.value = name;
      const btn = qa('#app button').filter(seen).find((b) => b.classList.contains('primary') || b.textContent.trim() === 'Start');
      if (btn) btn.click();
    },
  };
}

function bootMaker(htmlFile, extraScripts = []) {
  const dom = new JSDOM(read(htmlFile), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/' + htmlFile,
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  const NodeBlob = globalThis.Blob;
  w.Blob = function MockBlob(parts, opts) {
    const normalized = Array.isArray(parts)
      ? parts.map((p) => (ArrayBuffer.isView(p) ? Buffer.from(p.buffer, p.byteOffset, p.byteLength) : p))
      : [];
    return new NodeBlob(normalized, opts);
  };
  if (w.crypto) {
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  }
  w.HTMLElement.prototype.scrollIntoView = function () {};

  const downloads = [];
  const blobsByUrl = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const u = 'blob:w64-' + (++seq);
    blobsByUrl.set(u, blob);
    return u;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (this.download) {
      downloads.push({ name: this.download, href: this.href, blob: blobsByUrl.get(this.href) || null });
    }
  };

  const origAppend = w.Node.prototype.appendChild;
  w.Node.prototype.appendChild = function (child) {
    const ret = origAppend.call(this, child);
    if (child && child.tagName === 'SCRIPT') {
      const src = (child.getAttribute('src') || '').replace(/^https?:\/\/[^/]+\//, '');
      if (src === 'packets_docx.js' || src === 'packets_zip.js') {
        setTimeout(() => {
          try {
            vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
            child.dispatchEvent(new w.Event('load'));
          } catch (_) {
            child.dispatchEvent(new w.Event('error'));
          }
        }, 5);
      }
    }
    return ret;
  };

  for (const sc of d.querySelectorAll('script[src]')) {
    vm.runInContext(read(sc.getAttribute('src')), dom.getInternalVMContext(), { filename: sc.getAttribute('src') });
  }
  for (const extra of extraScripts) {
    vm.runInContext(read(extra), dom.getInternalVMContext(), { filename: extra });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d, downloads };
}

function assertStrictMonochromeHtml(html, label) {
  expect(html, label + ' no raw http(s) URLs').not.toMatch(/https?:\/\//i);
  expect(html, label + ' no protocol-relative URLs').not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
  expect(html, label + ' strict script-src none').toContain("script-src 'none'");
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
  expect(styleMatch, label + ' has style block').toBeTruthy();
  const css = styleMatch[1];
  const hexes = (css.match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase());
  expect(hexes.length, label + ' has monochrome hexes').toBeGreaterThan(0);
  for (const hex of hexes) {
    expect(['#000000', '#ffffff', '#808080'], `${label} disallowed print color ${hex}`).toContain(hex);
  }
}

// =============================================================================
// 1. Life Skills -> Calendar, Schedule & Appointment Planning (life_calendar)
// =============================================================================
describe('Wave 64 — Life Skills: Calendar, Schedule & Appointment Planning (life_calendar)', () => {
  it('provides 4 curated starter scenarios covering all 4 skills, runs Practice mode with row highlight, hints, Read Aloud, and verifies closed', () => {
    expect(life.ACTIVITIES).toContain('life_calendar');
    const starter = life.findStarter('ls_calendar_planning');
    expect(starter).toBeTruthy();
    expect(starter.activity).toBe('life_calendar');
    expect(starter.items.length).toBeGreaterThanOrEqual(4);
    expect(starter.items.every((it) => Boolean(it.hint && it.explain))).toBe(true);

    // Round-trip formatItemsText -> parseItemsText preserves hints, explains, scenarios, serviceNotes, events
    const text = life.formatItemsText('life_calendar', starter.items);
    const reparsed = life.parseItemsText('life_calendar', text);
    expect(reparsed).toHaveLength(starter.items.length);
    starter.items.forEach((orig, idx) => {
      expect(reparsed[idx].hint).toBe(orig.hint);
      expect(reparsed[idx].explain).toBe(orig.explain);
      expect(reparsed[idx].events.length).toBe(orig.events.length);
      expect(reparsed[idx].view).toBe(orig.view);
    });

    const built = life.buildLifeSkillsPacket({ loader, starterId: 'ls_calendar_planning', mode: 'practice' });
    const rep = verify.verifyPacket(built.html);
    expect(rep.result).toBe('closed');
    expect(rep.counts.look).toBe(0);
    expect(rep.counts.notExpected).toBe(0);
    expect(built.html).toContain("connect-src 'none'");

    const app = bootPacket(built.html, {
      voices: [{ name: 'Local EN', lang: 'en-US', localService: true }],
    });
    app.start('Maya');

    // Item 1 (Weekly appointment reading): Calendar card, tap & keyboard row highlight, hint toggle, Read Aloud
    expect(app.q('[data-life="calendar"]')).toBeTruthy();
    expect(app.q('[data-lc-view="week"]')).toBeTruthy();
    const tbl = app.q('[data-lc-calendar]');
    expect(tbl).toBeTruthy();
    expect(tbl.querySelectorAll('thead th[scope="col"]').length).toBe(4);
    expect(tbl.querySelectorAll('tbody th[scope="row"]').length).toBe(4);
    expect(app.q('[data-read-aloud-btn]')).toBeTruthy();

    const row1 = app.q('[data-lc-event="1"]');
    row1.click();
    expect(row1.classList.contains('is-hi-row')).toBe(true);
    expect(row1.getAttribute('data-lc-selected')).toBe('1');
    row1.dispatchEvent(new app.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(row1.classList.contains('is-hi-row')).toBe(false);
    row1.dispatchEvent(new app.w.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(row1.classList.contains('is-hi-row')).toBe(true);

    const hintBtn = app.q('[data-ls-hint-btn]');
    expect(hintBtn).toBeTruthy();
    expect(app.q('[data-ls-hint]').hidden).toBe(true);
    hintBtn.click();
    expect(app.q('[data-ls-hint]').hidden).toBe(false);
    expect(app.q('[data-ls-hint]').textContent).toContain('Dental Cleaning');

    app.q('[data-ls-choice="tue"]').click();
    app.q('[data-ls-submit]').click();
    expect(app.q('[data-feedback]').textContent).toContain('Maple Dental');
    app.button('Next').click();

    // Item 2 (Double-booking & open time slot)
    app.q('[data-ls-choice="slot_230"]').click();
    app.q('[data-ls-submit]').click();
    expect(app.q('[data-feedback]').textContent).toContain('2:30 PM - 3:30 PM');
    app.button('Next').click();

    // Item 3 (Leave-by time calculation: 2:00 PM - 25 min - 15 min = 1:20 PM)
    app.q('[data-ls-choice="t120"]').click();
    app.q('[data-ls-submit]').click();
    expect(app.q('[data-feedback]').textContent).toContain('1:20 PM');
    app.button('Next').click();

    // Item 4 (Monthly due dates: library books, bill, medication refill)
    expect(app.q('[data-lc-view="month"]')).toBeTruthy();
    app.q('[data-ls-choice="lib"]').click();
    app.q('[data-ls-submit]').click();
    expect(app.q('[data-feedback]').textContent).toContain('Nov 12');
    app.button('See my results').click();

    const saved = JSON.parse(app.w.localStorage.getItem('alloflow-take-home:' + built.lesson.lessonId + ':' + built.lesson.revision));
    expect(saved.items.every((r) => r.correct && r.firstTry)).toBe(true);
  });

  it('strips keys and hints in Check mode, gates Read Aloud accommodation, and preserves hints on Practice reopen', () => {
    // Check mode with Read Aloud OFF
    const chkOff = life.buildLifeSkillsPacket({
      loader,
      starterId: 'ls_calendar_planning',
      mode: 'probe',
      allowReadAloudInCheck: false,
    });
    expect(verify.verifyPacket(chkOff.html).result).toBe('closed');
    const lessonJson = /var lesson=(.*);\nvar labels=/.exec(chkOff.html)[1];
    expect(lessonJson).not.toContain('"targetId"');
    expect(lessonJson).not.toContain('"hint"');
    expect(lessonJson).not.toContain('"explain"');

    const appOff = bootPacket(chkOff.html, { voices: [{ name: 'Local EN', lang: 'en-US', localService: true }] });
    appOff.start('Devon');
    appOff.q('[data-check-begin]').click();
    expect(appOff.q('[data-ls-hint-btn]')).toBeNull();
    expect(appOff.q('[data-read-aloud-btn]')).toBeNull();
    // Empty submit in Check mode does not throw
    expect(() => appOff.q('[data-ls-submit]').click()).not.toThrow();
    expect(appOff.q('[data-lc-readout]').textContent).toContain('Choose an option');

    // Check mode with Read Aloud accommodation ON
    const chkOn = life.buildLifeSkillsPacket({
      loader,
      starterId: 'ls_calendar_planning',
      mode: 'probe',
      allowReadAloudInCheck: true,
    });
    expect(chkOn.lesson.check.readAloudAccommodation).toBe(true);
    const appOn = bootPacket(chkOn.html, { voices: [{ name: 'Local EN', lang: 'en-US', localService: true }] });
    appOn.start('Devon');
    appOn.q('[data-check-begin]').click();
    expect(appOn.q('[data-read-aloud-btn]')).toBeTruthy();

    // Practice reopen preserves hint & explain cleanly
    const prac = life.buildLifeSkillsPacket({ loader, starterId: 'ls_calendar_planning', mode: 'practice' });
    const reopened = life.readLifeSkillsPacket(prac.html, verify);
    expect(reopened.ok).toBe(true);
    expect(reopened.activity).toBe('life_calendar');
    expect(reopened.items).toHaveLength(4);
    expect(reopened.items[0].hint).toContain('Dental Cleaning');
    expect(reopened.items[2].hint).toContain('40 minutes');
  });

  it('builds printable monochrome HTML worksheet, .docx, and Classroom Bundle .zip for life_calendar from packets-life-skills.html', async () => {
    const { w, d, downloads } = bootMaker('packets-life-skills.html', ['packets_docx.js']);

    // Filter to Calendar domain and select starter card
    const calFilter = d.querySelector('#domain-filters button[data-domain="life_calendar"]');
    expect(calFilter).toBeTruthy();
    calFilter.click();
    const calCard = d.querySelector('[data-starter-id="ls_calendar_planning"]');
    expect(calCard).toBeTruthy();
    calCard.click();

    d.getElementById('next-1').click();
    expect(d.getElementById('f-items').value).toContain('Dental Cleaning');
    expect(d.getElementById('f-items').value).toContain('hint=');

    d.getElementById('next-2').click();
    await until(() => !d.getElementById('download-worksheet').hidden && !d.getElementById('download-bundle').hidden, 'Life Skills Step 3 ready');

    // Printable monochrome HTML worksheet
    const beforeWs = downloads.length;
    d.getElementById('download-worksheet').click();
    expect(downloads.length).toBe(beforeWs + 1);
    const wsHtml = await downloads[downloads.length - 1].blob.text();
    assertStrictMonochromeHtml(wsHtml, 'life_calendar worksheet');
    expect(wsHtml).toContain('Dental Cleaning');
    expect(wsHtml).toContain('Clinic Checkup');
    expect(wsHtml).toContain('Library Books Due');
    expect(wsHtml).toContain('Teacher Answer Key');

    // Editable Word .docx payload
    const docxPayload = w.AlloLifeSkillsPrint.buildDocxPayload(
      { activity: 'life_calendar', title: 'Calendar & Appointment Planning', items: life.findStarter('ls_calendar_planning').items },
      { form: 'A', pageSize: 'letter', fontFamily: 'lexend', answerKey: true },
    );
    const docxRes = docxLib.buildGeneralHandoutDocx(docxPayload, { zip: zipLib, fontFamily: 'Lexend', pageSize: 'letter' });
    const docxFiles = zipLib.readZip(docxRes.bytes);
    const docXml = new TextDecoder('utf-8').decode(docxFiles.find((f) => f.name === 'word/document.xml').bytes);
    expect(docXml).toContain('Dental Cleaning');
    expect(docXml).toContain('Library Books Due');

    // Classroom Bundle .zip
    const beforeBundle = downloads.length;
    d.getElementById('download-bundle').click();
    await until(() => downloads.length > beforeBundle, 'life_calendar bundle download');
    const bundleBytes = new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer());
    const bundleEntries = zipLib.readZip(bundleBytes);
    expect(bundleEntries.every((e) => e.crcOk)).toBe(true);
    expect(bundleEntries.map((e) => e.name).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Worksheet-Student.html',
      '03-Worksheet-With-Key.html',
      '04-Worksheet-Editable.docx',
      '05-Teacher-DI-Script.html',
    ]);
  });
});

// =============================================================================
// 2. AAC Boards -> Interactive Offline Token Strip (aac_token_strip)
// =============================================================================
describe('Wave 64 — AAC Interactive Token Strip (aac_token_strip) wired to qb_token_economy', () => {
  it('renders interactive star strip alongside sentence strip, supports tapping, editable reward & reward-tile sync, completion announcement, reset, and Switch Scanning', () => {
    const { w, d } = bootMaker('packets-aac.html');
    const tokenStarterBtn = d.querySelector('#starter-list button[data-starter-id="qb_token_economy"]');
    expect(tokenStarterBtn).toBeTruthy();
    tokenStarterBtn.click();

    // Step 2 shows token strip controls synced from qb_token_economy
    d.getElementById('next-1').click();
    expect(d.getElementById('f-token-board').checked).toBe(true);
    expect(d.getElementById('f-token-total').value).toBe('5');
    expect(d.getElementById('f-token-prompt').value).toBe('I am working for...');
    expect(d.getElementById('token-strip-now').textContent).toBe('5 stars');

    // Build student packet via builder with qb_token_economy starter state
    const st = w.AlloPacketAacMaker.getState();
    const built = aac.buildAacPacket({
      title: st.title,
      starterId: st.starterId,
      gridLayout: st.gridLayout,
      lang: st.lang,
      tokenBoard: st.tokenBoard,
      tokenTotal: st.tokenTotal,
      tokenPrompt: st.tokenPrompt,
      folders: st.folders,
      defaultScanMode: 'two_switch',
      loader,
    });
    const rep = verify.verifyPacket(built.html);
    expect(rep.result).toBe('closed');
    expect(rep.counts.look).toBe(0);
    expect(rep.counts.notExpected).toBe(0);

    // Touch targets >= 44x44px in CSS
    expect(aac.EXTRA_CSS).toContain('min-width:52px;min-height:56px');

    const app = bootPacket(built.html, {
      voices: [{ name: 'Local EN', lang: 'en-US', localService: true }],
    });
    app.start('Sam');

    // Token strip renders alongside sentence strip with 5 star slots
    const tokenStrip = app.q('[data-aac-token-strip]');
    expect(tokenStrip).toBeTruthy();
    expect(app.q('[data-aac-strip]')).toBeTruthy();
    const slots = app.qa('[data-aac-token-slot]');
    expect(slots).toHaveLength(5);
    expect(app.q('[data-aac-token-prompt]').textContent).toBe('I am working for...');

    // Tap reward tile ("Take a break") -> populates editable reward label automatically
    app.q('[data-aac-tile="tk1"]').click();
    expect(app.q('[data-aac-token-reward]').value).toBe('Take a break');

    // Tap stars 1, 2, 3 -> announces "3 of 5 stars earned!"
    slots[0].click();
    slots[1].click();
    slots[2].click();
    expect(slots[2].getAttribute('aria-pressed')).toBe('true');
    expect(slots[2].classList.contains('is-earned')).toBe(true);
    expect(app.q('[data-aac-token-status]').getAttribute('aria-live')).toBe('polite');
    expect(app.q('[data-aac-token-status]').textContent).toBe('3 of 5 stars earned!');

    // Keyboard arrow navigation across star slots
    slots[2].focus();
    slots[2].dispatchEvent(new app.w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(app.d.activeElement).toBe(slots[3]);

    // Earn stars 4 and 5 -> announces completion with reward name!
    slots[3].click();
    slots[4].click();
    expect(tokenStrip.classList.contains('is-complete')).toBe(true);
    expect(app.q('[data-aac-token-status]').textContent).toBe('All 5 stars earned \u2014 time for Take a break!');

    // Editing reward label directly updates completion message
    const rewardInput = app.q('[data-aac-token-reward]');
    rewardInput.value = 'Lego time';
    rewardInput.dispatchEvent(new app.w.Event('input', { bubbles: true }));
    expect(app.q('[data-aac-token-status]').textContent).toBe('All 5 stars earned \u2014 time for Lego time!');

    // Reset stars button resets all earned stars to 0
    app.q('[data-aac-token-reset]').click();
    expect(tokenStrip.classList.contains('is-complete')).toBe(false);
    expect(slots.every((b) => b.getAttribute('aria-pressed') === 'false')).toBe(true);
    expect(app.q('[data-aac-token-status]').textContent).toContain('Stars reset');

    // Switch Scanning reaches Token strip row -> selects Star 1 and Reset stars!
    // qb_token_economy folder 0 has 8 tiles on 4x4 grid = 2 grid rows (rows 0..1), row 2 = Sentence strip, row 3 = Token strip, row 4 = Folders
    app.q('[data-aac-scan-toggle]').click();
    for (let i = 0; i < 3; i++) app.q('[data-aac-scan-next]').click();
    // Wave 157 a11y: while earned === 0, Reset stars is disabled and skipped by switch scan rows until >= 1 star is earned.
    expect(slots[0].classList.contains('is-scan-row')).toBe(true);
    expect(app.q('[data-aac-token-reset]').disabled).toBe(true);
    expect(app.q('[data-aac-token-reset]').classList.contains('is-scan-row')).toBe(false);

    // Select Token strip row -> Star 1 is cell 0 -> Select earns Star 1!
    app.q('[data-aac-scan-select]').click();
    expect(slots[0].classList.contains('is-scan-cell')).toBe(true);
    app.q('[data-aac-scan-select]').click();
    expect(slots[0].getAttribute('aria-pressed')).toBe('true');
    expect(app.q('[data-aac-token-status]').textContent).toBe('1 of 5 stars earned!');

    // Advance back to Token strip row (row 3), step to Reset stars (cell 5), and activate it!
    // After selection, scan stays on row 3 (phase='row'), so select row 3 then advance 5 times to Reset stars
    app.q('[data-aac-scan-select]').click();
    for (let i = 0; i < 5; i++) app.q('[data-aac-scan-next]').click();
    expect(app.q('[data-aac-token-reset]').classList.contains('is-scan-cell')).toBe(true);
    app.q('[data-aac-scan-select]').click();
    expect(slots[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('preserves tokenBoard, tokenTotal, tokenPrompt, and tokenReward across reopen and omits token strip on standard AAC boards', () => {
    const base = aac.starterById('core_16_first_words');
    const plain = aac.buildAacPacket({ title: 'Standard Board', gridLayout: '4x4', folders: base.folders, loader });
    const plainApp = bootPacket(plain.html);
    plainApp.start('Kai');
    expect(plainApp.q('[data-aac-token-strip]')).toBeNull();

    const custom = aac.buildAacPacket({
      title: 'Custom 4-Star Board',
      gridLayout: '4x4',
      tokenBoard: true,
      tokenTotal: 4,
      tokenPrompt: 'Earning 4 stars for:',
      tokenReward: 'Sticker chart',
      folders: base.folders,
      loader,
    });
    expect(verify.verifyPacket(custom.html).result).toBe('closed');
    const reopened = aac.readAacPacket(custom.html, verify);
    expect(reopened.ok).toBe(true);
    expect(reopened.tokenBoard).toBe(true);
    expect(reopened.tokenTotal).toBe(4);
    expect(reopened.tokenPrompt).toBe('Earning 4 stars for:');
    expect(reopened.tokenReward).toBe('Sticker chart');

    const custApp = bootPacket(custom.html);
    custApp.start('Kai');
    expect(custApp.qa('[data-aac-token-slot]')).toHaveLength(4);
    expect(custApp.q('[data-aac-token-reward]').value).toBe('Sticker chart');
  });
});

// =============================================================================
// 3. Static CSP, Inline Style, Raw URL, Script Count & MB Accuracy Invariants
// =============================================================================
describe('Wave 64 — Static CSP, Zero Inline Style, Zero Raw URLs & Page Size Invariants', () => {
  it('enforces zero inline style="", zero raw URLs, unchanged script counts, and accurate MB copy', () => {
    const htmlPages = ['packets-life-skills.html', 'packets-aac.html'];
    const jsFiles = ['packet_life_skills_builder.js', 'packets-life-skills.js', 'packet_aac_builder.js', 'packets-aac.js'];
    const rawUrls = /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i;

    for (const page of htmlPages) {
      const html = read(page);
      expect(html, page + ' zero inline style=""').not.toMatch(/\sstyle\s*=/i);
      expect(html, page + ' zero raw URLs').not.toMatch(rawUrls);
      const refs = [...html.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)="([^"]+)"/gi)].map((m) => m[1]);
      const loadedFiles = [page, ...refs];
      // 2026-11-30: packets-life-skills.html + packets_read_aloud_life_skills.js (15); packets-aac.html + picture symbol banks (17).
      // 2026-12-12: packets_read_aloud_life_skills.js (3.12 MB) moved to on-demand lazy load when Read aloud is built (14 initial files).
      // Both pages include the shared studio helpers.
      expect(refs).toContain('packets_studio_helpers.js');
      expect(loadedFiles.length, page + ' file count').toBe(page === 'packets-life-skills.html' ? 15 : 18);
      const totalBytes = loadedFiles.reduce((sum, f) => sum + fs.statSync(path.join(ROOT, f)).size, 0);
      const actualMb = totalBytes / (1024 * 1024);
      const mbMatch = html.match(/about\s+([0-9.]+)\s+MB/i);
      expect(mbMatch, page + ' MB text').toBeTruthy();
      expect(Math.abs(Number(mbMatch[1]) - actualMb), page + ' MB tolerance').toBeLessThan(0.15);
    }

    for (const jf of jsFiles) {
      const src = read(jf);
      expect(src, jf + ' zero raw URLs').not.toMatch(rawUrls);
    }
  });
});

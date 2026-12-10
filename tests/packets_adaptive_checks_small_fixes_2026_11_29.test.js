// 2026-11-29: four small fixes to the Adaptive Word Reading Check (CAT) and the
// Adaptive Sound Skills Check, on both pages and in both offline files:
//   1. Clear the student code name between students.
//   2. Warn before unsaved results are dropped.
//   3. One clear save button ("Save my results").
//   4. In student mode, an adult confirms before the check stops early.
// Plus a regression check that the offline Sound Skills file parses.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const cat = require('../packet_cat_builder.js');
const sc = require('../packet_sound_check_builder.js');
const read = (f) => readFileSync(f, 'utf8');
const pool = () => JSON.parse(read('packets_cat_pools/pool-01.json'));
const flush = async (n = 10) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const open = [];
afterEach(() => { while (open.length) { try { open.pop().window.close(); } catch (_) { /* closed */ } } });

function quietConsole() {
  const vc = new VirtualConsole();
  vc.on('jsdomError', () => {});
  return vc;
}

function stubBrowser(w) {
  const downloads = [];
  w.URL.createObjectURL = () => 'blob:test';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () { downloads.push(this.download); };
  w.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = function () {};
  w.speechSynthesis = { speak(u) { if (u.onend) setTimeout(() => u.onend(), 0); }, cancel() {}, getVoices: () => [] };
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.print = () => {};
  return downloads;
}

const PAGE_IDS = {
  cat: { html: 'packets-cat.html', scripts: ['packet_cat_builder.js', 'packets-cat.js'], adj: 'cat-adj', ani: 'cat-animal', begin: 'cat-begin', run: 'cat-run', done: 'cat-done', setup: 'cat-setup', quick: 'cat-btn-quick', stop: 'cat-stop', restart: 'cat-restart', csv: 'cat-save-csv', json: 'cat-save-json', said: 'cat-done-said', msg: 'cat-student-done-msg', choices: 'cat-student-choices', note: 'cat-run-note', skip: 'cat-skip-warm', modeName: 'cat-mode', actions: '#cat-done .actions' },
  sc: { html: 'packets-sound-check.html', scripts: ['packet_sound_check_builder.js', 'packets-sound-check.js'], adj: 'sc-adj', ani: 'sc-animal', begin: 'sc-begin', run: 'sc-run', done: 'sc-done', setup: 'sc-setup', quick: 'sc-btn-quick', stop: 'sc-stop', restart: 'sc-restart', csv: 'sc-save-csv', json: 'sc-save-json', said: 'sc-done-said', msg: 'sc-student-done-msg', choices: 'sc-student-choices', note: 'sc-run-note', skip: null, modeName: 'sc-mode', actions: '#sc-done .actions' },
};
const OFFLINE_IDS = { adj: 'c-adj', ani: 'c-ani', begin: 'b-start', run: 's-run', done: 's-done', setup: 's-setup', quick: 'b-quick', stop: 'b-stop', restart: 'b-again', csv: 'b-csv', json: 'b-json', said: 'd-said', msg: 'd-student-msg', choices: 'r-choices', note: 'r-note', skip: 'b-skip-warm', actions: '#s-done .row' };

const QR_STUB = {
  parsePublicKey: () => ({ fingerprint: 'FP' }),
  studentEmbedSource: () => '{sealResult:function(){return{code:"X"};},qrImgEl:function(d){return d.createElement("img");}}',
};

async function openPage(kind, mode, opts = {}) {
  const ids = PAGE_IDS[kind];
  const dom = new JSDOM(read(ids.html), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/' + ids.html, virtualConsole: quietConsole() });
  open.push(dom);
  const w = dom.window;
  const downloads = stubBrowser(w);
  w.fetch = (url) => {
    let txt;
    try { txt = read(String(url)); } catch (_) { return Promise.resolve({ ok: false, status: 404 }); }
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(JSON.parse(txt)), text: () => Promise.resolve(txt) });
  };
  if (opts.qr) {
    w.AlloPacketHandoff = { mountStep3AutoQrToggle: () => ({ isOn: () => true, getPublicKey: () => 'PUB', getFingerprint: () => 'FP' }) };
    w.AlloPacketQrCrypto = { sealResult: () => ({ code: 'X' }), qrImgEl: (d) => d.createElement('img') };
  }
  for (const f of ids.scripts) w.eval(read(f));
  const radio = w.document.querySelector('input[name="' + ids.modeName + '"][value="' + mode + '"]');
  radio.checked = true;
  await flush();
  return { w, d: w.document, $: (id) => w.document.getElementById(id), ids, downloads, label: kind + ' page (' + mode + ')' };
}

function openOffline(kind, mode, extra = {}) {
  const built = kind === 'cat'
    ? cat.buildOfflineHtml(Object.assign({ pool: pool(), startTier: 3, mode }, extra))
    : sc.buildOfflineHtml(Object.assign({ form: 'A', startLevel: 3, mode }, extra));
  let downloads = [];
  const dom = new JSDOM(built.html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: quietConsole(),
    beforeParse(w) { downloads = stubBrowser(w); },
  });
  open.push(dom);
  const w = dom.window;
  return { w, d: w.document, $: (id) => w.document.getElementById(id), ids: OFFLINE_IDS, get downloads() { return downloads; }, label: kind + ' offline file (' + mode + ')' };
}

async function allTargets(mode, opts = {}) {
  const qrExtra = opts.qr ? { qrPublicKey: 'PUB', qrCrypto: QR_STUB } : {};
  return [await openPage('cat', mode, opts), await openPage('sc', mode, opts), openOffline('cat', mode, qrExtra), openOffline('sc', mode, qrExtra)];
}

const pickName = (P, a, b) => { P.$(P.ids.adj).value = a; P.$(P.ids.ani).value = b; };
const begin = (P) => P.$(P.ids.begin).click();
function answerOne(P) {
  const box = P.$(P.ids.choices);
  const first = box && !box.hidden ? box.querySelector('button') : null;
  if (first) first.click(); else P.$(P.ids.quick).click();
}
function finishRun(P) {
  const skip = P.ids.skip && P.$(P.ids.skip);
  if (skip && !skip.hidden) skip.click();
  for (let i = 0; i < 80 && !P.$(P.ids.run).hidden; i++) answerOne(P);
  expect(P.$(P.ids.done).hidden, P.label + ' finished').toBe(false);
}
function leaveIsBlocked(P) {
  const ev = new P.w.Event('beforeunload', { cancelable: true });
  P.w.dispatchEvent(ev);
  return ev.defaultPrevented;
}

describe('Offline Sound Skills Check file', () => {
  it('parses and strips /slashes/ from student choices', () => {
    for (const mode of ['adult', 'student']) {
      const html = sc.buildOfflineHtml({ form: 'A', startLevel: 3, mode }).html;
      const scripts = [...html.matchAll(/<script(?![^>]*application\/json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
      expect(scripts.length).toBeGreaterThan(0);
      for (const s of scripts) expect(() => new Function(s)).not.toThrow();
      const fmt = /function fmtChoice[^}]*}/.exec(scripts[0])[0];
      const f = new Function('CFG', fmt + '; return fmtChoice;')({ mode });
      expect(f('/f/')).toBe(mode === 'student' ? 'f' : '/f/');
      expect(f('fox')).toBe('fox');
    }
  });

  it('the offline Word Reading file parses too', () => {
    for (const mode of ['adult', 'student']) {
      const html = cat.buildOfflineHtml({ pool: pool(), startTier: 3, mode }).html;
      const scripts = [...html.matchAll(/<script(?![^>]*application\/json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
      for (const s of scripts) expect(() => new Function(s)).not.toThrow();
    }
  });
});

describe('Fix 1: the code name is cleared for the next student', () => {
  it('empties both name boxes after Check another student, on both pages and both offline files', async () => {
    for (const P of await allTargets('adult')) {
      pickName(P, 'Calm', 'Otter'); begin(P); finishRun(P);
      P.$(P.ids.json).click();
      P.$(P.ids.restart).click();
      expect(P.$(P.ids.setup).hidden, P.label).toBe(false);
      expect([P.$(P.ids.adj).value, P.$(P.ids.ani).value], P.label).toEqual(['', '']);
      expect(P.d.activeElement, P.label).toBe(P.$(P.ids.adj));
      begin(P);
      expect(P.$(P.ids.run).hidden, P.label + ': Start waits for a new name').toBe(true);
    }
  });

  it('an offline file made for one named student keeps that name', () => {
    const P = openOffline('cat', 'adult', { studentCode: 'Calm Otter' });
    begin(P); finishRun(P); P.$(P.ids.json).click(); P.$(P.ids.restart).click(); begin(P);
    expect(P.$(P.ids.run).hidden).toBe(false);
  });
});

describe('Fix 2: warn before unsaved results are dropped', () => {
  it('asks once before dropping unsaved results, and warns before the tab closes', async () => {
    for (const P of await allTargets('adult')) {
      const label = P.$(P.ids.restart).textContent;
      expect(leaveIsBlocked(P), P.label + ': nothing to lose yet').toBe(false);
      pickName(P, 'Calm', 'Otter'); begin(P); answerOne(P);
      expect(leaveIsBlocked(P), P.label + ': check running').toBe(true);
      finishRun(P);
      expect(leaveIsBlocked(P), P.label + ': results unsaved').toBe(true);

      P.$(P.ids.restart).click();
      expect(P.$(P.ids.done).hidden, P.label).toBe(false);
      expect(P.$(P.ids.restart).textContent).toBe('Next student anyway');
      expect(P.$(P.ids.said).textContent).toContain('Calm Otter’s results are not saved on this device yet');
      P.$(P.ids.restart).click();
      expect(P.$(P.ids.setup).hidden, P.label + ': second press moves on').toBe(false);
      expect(P.$(P.ids.restart).textContent).toBe(label);
      expect(leaveIsBlocked(P)).toBe(false);

      pickName(P, 'Swift', 'Fox'); begin(P); finishRun(P);
      P.$(P.ids.json).click();
      expect(leaveIsBlocked(P), P.label + ': saved').toBe(false);
      P.$(P.ids.restart).click();
      expect(P.$(P.ids.setup).hidden, P.label + ': saved results move on at once').toBe(false);

      pickName(P, 'Swift', 'Fox'); begin(P); finishRun(P);
      P.$(P.ids.csv).click();
      P.$(P.ids.restart).click();
      expect(P.$(P.ids.setup).hidden, P.label + ': the spreadsheet counts as saved').toBe(false);
    }
  });
});

describe('Fix 3: one clear save button', () => {
  for (const qr of [false, true]) {
    it('Save my results is the one main button' + (qr ? ' (sealed QR on: in offline files the QR is)' : ''), async () => {
      for (const P of await allTargets('student', { qr })) {
        const row = P.d.querySelector(P.ids.actions);
        const buttons = [...row.querySelectorAll('button, a')];
        const json = P.$(P.ids.json);
        const csv = P.$(P.ids.csv);
        expect(json.textContent, P.label).toBe('Save my results');
        expect(csv.textContent, P.label).toBe('Save as spreadsheet (CSV)');
        expect(buttons.indexOf(json), P.label).toBeLessThan(buttons.indexOf(csv));
        expect(csv.className, P.label).not.toMatch(/primary/);
        // 12-01 Decision 3 (re-applied 12-09): in an offline file with sealed QR on,
        // the QR is the single primary turn-in, so Save my results is secondary.
        const qrPrimary = qr && /offline file/.test(P.label);
        expect(buttons.filter((b) => /primary/.test(b.className)).length, P.label).toBe(qrPrimary ? 0 : 1);
        if (qrPrimary) expect(json.className, P.label).toBe('');

        pickName(P, 'Calm', 'Otter'); begin(P); finishRun(P);
        const msg = P.$(P.ids.msg);
        expect(msg.hidden, P.label).toBe(false);
        expect(msg.textContent, P.label).toContain('Press Save my results');
        expect(/QR code/.test(msg.textContent), P.label).toBe(qr);
        json.click();
        expect(P.downloads[P.downloads.length - 1], P.label).toMatch(/\.json$/);
      }
    });
  }
});

describe('Fix 4: an adult confirms before a student check stops early', () => {
  it('student mode needs a second press, not a double tap; it resets after an item or about 6 seconds', async () => {
    const targets = await allTargets('student');
    await Promise.all(targets.map(async (P) => {
      const stop = P.$(P.ids.stop);
      const label = stop.textContent;
      pickName(P, 'Calm', 'Otter'); begin(P);
      const skip = P.ids.skip && P.$(P.ids.skip);
      if (skip && !skip.hidden) skip.click();
      answerOne(P);

      stop.click();
      expect(P.$(P.ids.run).hidden, P.label).toBe(false);
      expect(stop.textContent).toBe('Adult: press again to end');
      expect(P.$(P.ids.note).hidden).toBe(false);
      expect(P.$(P.ids.note).textContent).toContain('An adult presses Stop again to end');
      stop.click();
      expect(P.$(P.ids.run).hidden, P.label + ': double tap ignored').toBe(false);

      answerOne(P);
      expect(stop.textContent, P.label + ': next item resets Stop').toBe(label);

      stop.click();
      await sleep(6300);
      expect(stop.textContent, P.label + ': resets after about 6 s').toBe(label);

      stop.click(); await sleep(800); stop.click();
      expect(P.$(P.ids.done).hidden, P.label + ': second press ends').toBe(false);
      expect(stop.textContent).toBe(label);
    }));
  }, 20000);

  it('adult-led mode still stops at one press', async () => {
    for (const P of await allTargets('adult')) {
      pickName(P, 'Calm', 'Otter'); begin(P); answerOne(P);
      P.$(P.ids.stop).click();
      expect(P.$(P.ids.done).hidden, P.label).toBe(false);
    }
  });
});

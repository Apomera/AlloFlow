import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { Blob } from 'node:buffer';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = file => readFileSync(file, 'utf8');
const room = require('../packets_mailbox_lite_turnin.js');
const reader = require('../packets_results_reader.js');
const origin = 'https://packets.example.test/';
const endpoint = 'https://script.google.com/macros/s/LocalSyntheticRoom/exec';
const credentials = () => ({ endpoint, code: 'AB2345', roomKey: room.generateRoomKey() });
const windows = [];
const tick = () => new Promise(resolve => setTimeout(resolve, 0));
const until = fn => vi.waitFor(fn, { timeout: 4000, interval: 10 });
const response = obj => ({ ok: true, status: 200, text: async () => JSON.stringify(obj), json: async () => obj });

afterEach(() => { windows.splice(0).forEach(w => w.close()); });

async function page(file, hash, configure, scripts) {
  const { window: w } = new JSDOM(read(file), {
    url: origin + file + hash, pretendToBeVisual: true, runScripts: 'outside-only'
  });
  windows.push(w);
  Object.assign(w, { Blob, TextDecoder, TextEncoder, scrollTo() {}, print() {} });
  Object.defineProperty(w, 'crypto', { value: webcrypto });
  w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  w.fetch = async () => { throw new Error('Network disabled'); };
  const d = w.document;
  const files = [];
  const blobs = new Map();
  w.URL.createObjectURL = blob => {
    const url = 'blob:test-' + blobs.size;
    blobs.set(url, blob);
    return url;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () { files.push({ name: this.download, blob: blobs.get(this.href) }); };
  const OPTIONAL_PATHWAY_SCRIPTS = new Set([
    'word_sounds_take_home_loader.js',
    'packets_results_reader.js',
    'word_sounds_wordlist_en.js',
    'packets_grammar_bank.js',
    'packets_comp_passages.js',
  ]);
  const origHeadAppend = d.head.appendChild.bind(d.head);
  d.head.appendChild = node => {
    const out = origHeadAppend(node);
    const src = node && node.tagName === 'SCRIPT' ? String(node.getAttribute('src') || '').split('?')[0] : '';
    if (OPTIONAL_PATHWAY_SCRIPTS.has(src)) {
      Promise.resolve().then(() => {
        try { w.eval(read(src)); } catch (err) { if (typeof node.onerror === 'function') node.onerror(err); return; }
        if (typeof node.onload === 'function') node.onload();
      });
    }
    return out;
  };
  if (configure) configure(w);
  for (const script of scripts || Array.from(d.querySelectorAll('script[src]'), s => s.getAttribute('src').split('?')[0])) {
    w.eval(read(script));
  }
  await tick();
  return { w, d, files, id: name => d.getElementById(name) };
}

// These tests isolate selection, cancellation and privacy. Clip quality and
// coverage are exercised against the shipped banks in the recording tests.
function lessonClips(w, steps) {
  const { narration, buildPayload } = w.AlloPacketPathwayBuilder;
  const bank = w.AlloPathwayPracticeAudio = {};
  w.AlloPathwayRecordings = steps.map(s => w.AlloPacketPathwayBuilder.stepMedia(s).practiceFile);
  for (const step of steps) {
    const data = buildPayload({ currentStep: step, radius: 0 });
    const clips = bank['lesson_' + String(step).padStart(2, '0')] = {};
    for (const it of [...data.items, ...data.warmUpCards[step]]) {
      if (it.pictureChoices) continue;
      for (const part of narration.clips(it, true)) clips[narration.id(part)] = 'data:audio/mpeg;base64,AQE=';
    }
    clips['lines:Unrelated'] = 'data:audio/mpeg;base64,AwM=';
  }
}

// The first Step 3 items are an authored short-vowel question and 14 + 18 on the number line.
function answer(d, math) {
  const host = d.getElementById((math ? 'm' : '') + 'pw-stage-host');
  if (!math) {
    [...host.querySelectorAll('[data-pw-choice]')].find(b => b.textContent === 'hop').click();
  } else {
    const push = label => [...host.querySelectorAll('button')].find(b => b.textContent === label).click();
    ['Hop +10', 'Hop +5', 'Hop +1', 'Hop +1', 'Hop +1', 'Check point'].forEach(push);
  }
}

function delayCsvLoader(w) {
  const head = w.document.head;
  const append = head.appendChild.bind(head);
  head.appendChild = node => {
    if (node.getAttribute('src') !== 'word_sounds_take_home_loader.js') return append(node);
    w.finishCsvLoad = success => {
      if (success) w.eval(read('word_sounds_take_home_loader.js'));
      if (success) node.onload();
      else node.onerror();
    };
    return node;
  };
}

function pendingBackpack(env, math, step) {
  const { w } = env;
  const engine = math ? w.AlloMathPathway : w.AlloReadingPathway;
  const text = engine.exportBackpack(engine.createProfile({ learnerCode: 'Otter1', startStep: step }));
  let pending;
  const fileReader = w.FileReader;
  w.FileReader = class { readAsText() { pending = this; } };
  try { importThroughPicker(env, math ? 'mpw' : 'pw', text); }
  finally { w.FileReader = fileReader; }
  return (ok = true) => {
    if (ok) { pending.result = text; pending.onload(); }
    else if (pending.onerror) pending.onerror();
  };
}

function reachCheckIn(env, math) {
  const { d, id } = env;
  if (math) {
    id('mpw-open-warmup').click();
    for (let i = 0; i < 10; i++) d.querySelector('[data-mpw-warmup] [data-mpw-choice-idx]').click();
  } else {
    // Finish the first phonics unit in the authored Step 3 sequence.
    for (const word of ['hop', 'big red van', 'On a big log', 'Low on light']) {
      const choices = [...d.querySelectorAll('#pw-stage-host [data-pw-choice]')];
      expect(choices.map(b => b.textContent)).toContain(word);
      choices.find(b => b.textContent === word).click();
    }
    for (const tile of 'hop') {
      [...d.querySelectorAll('#pw-stage-host .pw-tile-btn')].find(b => b.textContent === tile).click();
    }
    [...d.querySelectorAll('#pw-stage-host button')].find(b => b.textContent === 'Check sound boxes').click();
  }
  return d.querySelector(math ? '[data-udl93-strip]' : '[data-udl-reflection]');
}

for (const math of [false, true]) {
  const subject = math ? 'math' : 'reading';
  const file = math ? 'packets-math-pathway.html' : 'packets-pathway.html';
  const prefix = math ? 'mpw-' : 'pw-';
  const station = cfg => new URL(room.buildClassKioskTurnInUrl(origin + file, cfg, [
    { code: 'Otter1', step: 3 }, { code: 'Otter2', step: 3 }
  ])).hash;

  describe(subject + ' student and station returns', () => {
    it('honors Quick Placement and assigned steps on class stations and individual links', async () => {
      const cfg = credentials();
      const level = math ? 20 : 4;
      const roster = [{ code: 'Owl14', step: 'place' }, { code: 'Fox07', step: level }];
      const hash = new URL(room.buildClassKioskTurnInUrl(origin + file, cfg, roster)).hash;
      const placement = math ? '[data-mpw-placement-read]' : '#pw-placement-pause';
      const { d, id } = await page(file, hash);
      const newReader = d.querySelector('[data-kiosk-code="Owl14"]');
      expect(newReader.textContent).toContain('Quick Placement');
      newReader.click();
      expect(d.querySelector(placement)).toBeTruthy();
      id(prefix + 'zen-switch').click();
      d.querySelector('[data-kiosk-code="Fox07"]').click();
      expect(d.querySelector(placement)).toBeNull();
      expect(id(prefix + 'step-select').value).toBe(String(level));

      const links = room.buildPerStudentTurnInLinks(origin + file, cfg, roster);
      expect(links.map(row => row.code)).toEqual(['Owl14', 'Fox07']);
      expect(links[1].url).toContain('#student=Fox07&step=' + level + '&');
      const individual = await page(file, new URL(links[0].url).hash);
      expect(individual.d.querySelector(placement)).toBeTruthy();
      expect(individual.id(prefix + 'learner-code').value).toBe('Owl14');
    });

    it('starts Next Student with saving off and leaves both prior device copies intact', async () => {
      const { w, id } = await page(file, '#step=3');
      const key = (math ? w.AlloMathPathway : w.AlloReadingPathway).STORAGE_KEY;
      const code = id(prefix + 'learner-code');
      const remember = id(prefix + 'remember-device');
      const change = (control, value) => {
        control.value = value;
        control.dispatchEvent(new w.Event('change', { bubbles: true }));
      };
      for (const name of ['Otter1', 'Otter2']) {
        change(code, name);
        remember.click();
      }
      const before = Object.fromEntries(Object.entries(w.localStorage));
      expect(JSON.parse(before[key]).learnerCode).toBe('Otter1');
      expect(JSON.parse(before[key + '/Otter2']).learnerCode).toBe('Otter2');
      id(prefix + 'next-student-btn').click();
      expect(remember.checked).toBe(false);
      expect(id(prefix + 'erase-device').disabled).toBe(true);
      change(id(prefix + 'weekly-goal'), '30');
      expect(Object.fromEntries(Object.entries(w.localStorage))).toEqual(before);
      remember.click();
      expect(w.localStorage.getItem(key)).toBe(before[key]);
      expect(w.localStorage.getItem(key + '/Otter2')).toBe(before[key + '/Otter2']);
      expect(JSON.parse(w.localStorage.getItem(key + '/' + code.value)).weeklyGoalMin).toBe(30);
    });

    it('keeps a cleared student screen clear on reload without deleting remembered work', async () => {
      const { w, id } = await page(file, '#step=3');
      const code = id(prefix + 'learner-code');
      const initial = code.value;
      code.value = 'Otter1';
      code.dispatchEvent(new w.Event('change', { bubbles: true }));
      id(prefix + 'remember-device').click();
      const before = Object.entries(w.localStorage);
      id(prefix + 'next-student-btn').click();
      const reopen = state => page(file, w.location.hash, win => {
        before.forEach(([k, v]) => win.localStorage.setItem(k, v));
        win.history.replaceState(state, '', win.location.href);
      });
      expect(JSON.stringify(w.history.state)).not.toContain('Otter1');
      const refreshed = await reopen(w.history.state);
      expect(refreshed.id(prefix + 'learner-code').value).toBe(initial);
      expect(refreshed.id(prefix + 'remember-device').checked).toBe(false);
      expect(Object.entries(refreshed.w.localStorage)).toEqual(before);
      const ordinary = await reopen(null);
      expect(ordinary.id(prefix + 'learner-code').value).toBe('Otter1');
      expect(ordinary.id(prefix + 'remember-device').checked).toBe(true);
    });

    it('resumes an explicitly saved primary backpack after a fresh start', async () => {
      const { w, id } = await page(file, '#step=3');
      id(prefix + 'next-student-btn').click();
      const code = id(prefix + 'learner-code');
      code.value = 'Otter2';
      code.dispatchEvent(new w.Event('change', { bubbles: true }));
      id(prefix + 'remember-device').click();
      const reloaded = await page(file, w.location.hash, win => {
        Object.entries(w.localStorage).forEach(([k, v]) => win.localStorage.setItem(k, v));
        win.history.replaceState(w.history.state, '', win.location.href);
      });
      expect(reloaded.id(prefix + 'learner-code').value).toBe('Otter2');
      expect(reloaded.id(prefix + 'remember-device').checked).toBe(true);
    });

    it.each(['opt-in', 'backpack'])('does not leave a hidden device copy when saving the %s fails', async failure => {
      const { w, id } = await page(file, '#step=3');
      const store = w.Storage.prototype.setItem;
      w.Storage.prototype.setItem = function (key, value) {
        if (this === w.localStorage && key.endsWith('-remember/1') === (failure === 'opt-in')) throw new Error('Storage full');
        store.call(this, key, value);
      };
      if (!math) id('pw-open-backpack').click();
      id(math ? 'mpw-remember-device' : 'pw-student-remember-device').click();
      expect(id(prefix + 'remember-device').checked).toBe(false);
      if (!math) expect(id('pw-student-remember-device').checked).toBe(false);
      expect(w.localStorage.length).toBe(0);
      w.Storage.prototype.setItem = store;
      id(prefix + 'remember-device').click();
      expect(id(prefix + 'erase-device').disabled).toBe(false);
      id(prefix + 'erase-device').click();
      expect(w.localStorage.length).toBe(0);
    });

    it('stops autosaving even when the device cannot erase a prior copy yet', async () => {
      const { w, id } = await page(file, '#step=3');
      const key = (math ? w.AlloMathPathway : w.AlloReadingPathway).STORAGE_KEY;
      id(prefix + 'remember-device').click();
      const earlier = w.localStorage.getItem(key);
      const remove = w.Storage.prototype.removeItem;
      w.Storage.prototype.removeItem = function (name) {
        if (name === key) throw new Error('Storage blocked');
        remove.call(this, name);
      };
      id(prefix + 'erase-device').click();
      expect(id(prefix + 'remember-device').checked).toBe(false);
      expect(id(prefix + 'erase-device').disabled).toBe(false);
      expect(id(prefix + 'export-status').textContent).toMatch(/could not erase/i);
      id(prefix + 'toggle-slow').click();
      expect(w.localStorage.getItem(key)).toBe(earlier);
      w.Storage.prototype.removeItem = remove;
      id(prefix + 'erase-device').click();
      expect(w.localStorage.getItem(key)).toBeNull();
    });

    it('keeps keyboard focus on check-in choices and returns it to practice after Skip', async () => {
      const env = await page(file, station(credentials()));
      const { d } = env;
      d.querySelector('[data-kiosk-code="Otter1"]').click();
      const strip = reachCheckIn(env, math);
      const feeling = strip.querySelector(math ? '[data-udl93-feeling="growing"]' : '[data-udl-feeling="getting_hang"]');
      const goal = strip.querySelector(math ? '[data-udl93-goal="take_my_time"]' : '[data-udl-focus-goal="take_my_time"]');
      for (const button of [feeling, goal]) {
        button.focus();
        button.click();
        expect(d.activeElement === button).toBe(true);
        expect(button.getAttribute('aria-pressed')).toBe('true');
      }
      expect(feeling.getAttribute('aria-pressed')).toBe('true');
      goal.click();
      expect(goal.getAttribute('aria-pressed')).toBe('false');
      expect(feeling.getAttribute('aria-pressed')).toBe('true');
      if (math) {
        const skip = strip.querySelector('[data-udl93-skip]');
        skip.focus();
        skip.click();
        expect(d.activeElement.tagName).toBe('BUTTON');
        expect(d.activeElement.textContent).toBe('Return to Visual Math Stage');
      } else {
        const status = env.id('pw-udl-reflection-status');
        expect(status.textContent).toContain('Getting the hang of it');
        expect(status.textContent).not.toContain('Take my time');
        strip.querySelector('[data-udl-feeling="ready"]').click();
        expect(feeling.getAttribute('aria-pressed')).toBe('false');
        expect(status.textContent).toContain('Ready to keep going');
      }
    });

    it('keeps check-in selections and skips separate on a shared station', async () => {
      const env = await page(file, station(credentials()));
      const { d, id } = env;
      d.querySelector('[data-kiosk-code="Otter1"]').click();
      const first = reachCheckIn(env, math);
      expect(first).toBeTruthy();
      if (math) first.querySelector('[data-udl93-skip]').click();
      else first.querySelector('[data-udl-feeling="teacher_checkin"]').click();
      id(prefix + 'zen-switch').click();
      d.querySelector('[data-kiosk-code="Otter2"]').click();
      const second = reachCheckIn(env, math);
      expect(second).toBeTruthy();
      expect(second.querySelector('[aria-pressed="true"]')).toBeNull();
      second.querySelector(math ? '[data-udl93-goal="take_my_time"]' : '[data-udl-focus-goal="take_my_time"]').click();
      id(prefix + 'export-backpack').click();
      const copy = JSON.parse(await env.files[0].blob.text());
      expect(copy.udlReflection).toMatchObject({ feeling: '', focusGoal: 'Take my time' });
    });

    it('restores the right check-in and goal from the saved station without putting them in scored results', async () => {
      const env = await page(file, station(credentials()));
      const { d, w } = env;
      d.querySelector('[data-kiosk-code="Otter1"]').click();
      reachCheckIn(env, math);
      d.querySelector(math ? '[data-udl93-feeling="growing"]' : '[data-udl-feeling="getting_hang"]').click();
      d.querySelector(math ? '[data-udl93-goal="take_my_time"]' : '[data-udl-focus-goal="take_my_time"]').click();
      // Reload directly, before another answer or a learner switch can save the selection.
      const saved = Object.entries(w.sessionStorage);
      expect(JSON.stringify(saved)).toContain('Take my time');
      expect(JSON.stringify(Object.entries(w.localStorage))).not.toContain('Take my time');
      const reloaded = await page(file, w.location.hash, win => {
        saved.forEach(([k, v]) => win.sessionStorage.setItem(k, v));
        win.history.replaceState(w.history.state, '', win.location.href);
      });
      reloaded.d.querySelector('[data-kiosk-code="Otter1"]').click();
      reloaded.id(prefix + 'export-backpack').click();
      const copy = JSON.parse(await reloaded.files[0].blob.text());
      expect(copy.udlReflection).toMatchObject({
        feeling: math ? 'growing' : 'Getting the hang of it', focusGoal: 'Take my time'
      });
      if (math) expect(copy.focusGoal).toBe('Take my time');
      const engine = math ? reloaded.w.AlloMathPathway : reloaded.w.AlloReadingPathway;
      const loaded = engine.importBackpack(JSON.stringify(copy));
      const result = engine.buildTakeHomeResult(math ? loaded : loaded.profile);
      expect(JSON.stringify(result)).not.toMatch(/udlReflection|focusGoal|Take my time/);
    });

    it('keeps a new focus goal when an older backpack finishes loading', async () => {
      const env = await page(file, station(credentials()));
      env.d.querySelector('[data-kiosk-code="Otter1"]').click();
      const strip = reachCheckIn(env, math);
      const finish = pendingBackpack(env, math, 7);
      strip.querySelector(math ? '[data-udl93-goal="take_my_time"]' : '[data-udl-focus-goal="take_my_time"]').click();
      finish();
      await tick();
      expect(env.id(prefix + 'import-status').textContent).toMatch(/work changed/i);
      env.id(prefix + 'export-backpack').click();
      const saved = JSON.parse(await env.files[0].blob.text());
      expect(saved.currentStep).toBe(3);
      expect(saved.udlReflection.focusGoal).toBe('Take my time');
    });

    it('only opens the most recently selected backpack when two reads overlap', async () => {
      const env = await page(file, '#step=3&student=Otter1');
      const first = pendingBackpack(env, math, 4);
      const last = pendingBackpack(env, math, 7);
      first();
      last();
      await tick();
      env.id(prefix + 'export-backpack').click();
      expect(JSON.parse(await env.files[0].blob.text()).currentStep).toBe(7);
    });

    it('keeps a new answer instead of replacing it when a backpack finishes loading late', async () => {
      const env = await page(file, '#step=3&student=Otter1');
      const finish = pendingBackpack(env, math, 7);
      answer(env.d, math);
      finish();
      await tick();
      env.id(prefix + 'export-backpack').click();
      const saved = JSON.parse(await env.files[0].blob.text());
      expect(saved.currentStep).toBe(3);
      expect(saved.attemptHistory).toHaveLength(1);
      expect(env.id(prefix + 'import-status').textContent).toMatch(/changed|new work/i);
    });

    it('discards delayed imports across station visits and reports a failed file read on retry', async () => {
      const env = await page(file, station(credentials()));
      const choose = () => env.d.querySelector('[data-kiosk-code="Otter1"]').click();
      choose();
      const finish = pendingBackpack(env, math, 7);
      env.id(prefix + 'zen-switch').click();
      choose();
      finish();
      await tick();
      expect(env.id(prefix + 'import-status').textContent).toBe('');
      if (!math) env.id('pw-zen-backpack').click();
      pendingBackpack(env, math, 4)(false);
      expect(env.id(prefix + 'import-status').textContent).toMatch(/could not read/i);
      if (!math) expect(env.id('pw-student-backpack-status').textContent).toMatch(/could not read/i);
      pendingBackpack(env, math, 4)();
      expect(env.id(prefix + 'import-status').textContent).toContain('Step 4');
    });

    it('cancels a stale local handoff fallback on returning to the same learner', async () => {
      const { d, w, id, files } = await page(file, station(credentials()));
      const choose = () => d.querySelector('[data-kiosk-code="Otter1"]').click();
      choose();
      answer(d, math);
      let reject;
      w.open = () => ({ close() {} });
      w.AlloPacketHandoff = { put: () => new Promise((_, fail) => { reject = fail; }) };
      id(prefix + 'send-results').click();
      id(prefix + 'zen-switch').click();
      choose();
      reject(new Error('Storage unavailable'));
      await tick();
      expect(files).toHaveLength(0);
      expect(id(prefix + 'export-status').textContent).toBe('');
      id(prefix + 'export-backpack').click();
      expect(JSON.parse(await files[0].blob.text()).resultWindow.closed).toBeFalsy();
    });

    it('leaves the previous learner’s download messages behind when switching', async () => {
      const { d, id, files } = await page(file, station(credentials()));
      d.querySelector('[data-kiosk-code="Otter1"]').click();
      id(math ? 'mpw-hs-export-queue-csv' : 'pw-export-backpack').click();
      expect(files[0].name).toContain('otter1');
      id(prefix + 'zen-switch').click();
      d.querySelector('[data-kiosk-code="Otter2"]').click();
      if (!math) id('pw-zen-backpack').click();
      expect(id(math ? 'mpw-hs-export-status' : 'pw-student-backpack-status').textContent).toBe('');
    });

    it('cancels a delayed offline packet even after reopening the same learner', async () => {
      const { d, id, files, w } = await page(file, station(credentials()), delayCsvLoader);
      const choose = () => d.querySelector('[data-kiosk-code="Otter1"]').click();
      choose();
      if (!math) id('pw-window-audio').checked = false;
      const button = id(prefix + 'download-window');
      button.click();
      id(prefix + 'zen-switch').click();
      choose();
      w.finishCsvLoad(true);
      await tick();
      expect(files).toHaveLength(0);
      expect(id(prefix + 'export-status').textContent).toBe('');
      expect(button.disabled).toBe(false);
      button.click();
      await tick();
      expect(files).toHaveLength(1);
      expect(files[0].name).toContain('otter1');
    });

    it('cancels a delayed CSV save when the station switches learners', async () => {
      const { d, w, files, id } = await page(file, station(credentials()), delayCsvLoader);
      d.querySelector('[data-kiosk-code="Otter1"]').click();
      answer(d, math);
      id(prefix + 'export-csv').click();
      id(prefix + 'zen-switch').click();
      d.querySelector('[data-kiosk-code="Otter2"]').click();
      answer(d, math);
      w.finishCsvLoad(true);
      await tick();
      expect(files.map(f => f.name)).toEqual([]);
      expect(id(prefix + 'export-status').textContent).toBe('');
      id(prefix + 'export-backpack').click();
      expect(JSON.parse(await files[0].blob.text()).resultWindow.closed).toBeFalsy();
    });

    it('does not revive a canceled CSV when the same learner reopens practice', async () => {
      const { d, w, files, id } = await page(file, station(credentials()), delayCsvLoader);
      const choose = () => d.querySelector('[data-kiosk-code="Otter1"]').click();
      choose();
      answer(d, math);
      id(prefix + 'export-csv').click();
      id(prefix + 'zen-switch').click();
      choose();
      w.finishCsvLoad(true);
      await tick();
      expect(files).toHaveLength(0);
      expect(id(prefix + 'export-status').textContent).toBe('');
      id(prefix + 'export-csv').click();
      expect(files).toHaveLength(1);
    });

    it('starts one CSV download when clicked twice during loading', async () => {
      const { d, w, files, id } = await page(file, '#step=3&student=Otter1', delayCsvLoader);
      answer(d, math);
      id(prefix + 'export-csv').click();
      id(prefix + 'export-csv').click();
      w.finishCsvLoad(true);
      await tick();
      expect(files).toHaveLength(1);
      expect(files[0].name).toMatch(/\.csv$/);
    });

    it('does not download a group file after a failed handoff if a learner is now practicing', async () => {
      const { d, w, files, id } = await page(file, station(credentials()));
      d.querySelector('[data-kiosk-code="Otter1"]').click();
      answer(d, math);
      id(prefix + 'zen-switch').click();
      let reject;
      const close = vi.fn();
      w.open = () => ({ close });
      w.AlloPacketHandoff = { put: () => new Promise((_, fail) => { reject = fail; }) };
      d.querySelector('[data-kiosk-open-results]').click();
      d.querySelector('[data-kiosk-code="Otter2"]').click();
      reject(new Error('Storage unavailable'));
      await tick();
      expect(close).toHaveBeenCalledOnce();
      expect(files).toHaveLength(0);
    });

    it('cancels a pending group CSV when practice starts and keeps a single return verifiable', async () => {
      const { d, w, files, id } = await page(file, station(credentials()), delayCsvLoader);
      d.querySelector('[data-kiosk-code="Otter1"]').click();
      answer(d, math);
      id(prefix + 'zen-switch').click();
      d.querySelector('[data-kiosk-export-all="csv"]').click();
      d.querySelector('[data-kiosk-code="Otter2"]').click();
      w.finishCsvLoad(true);
      await tick();
      expect(files.map(f => f.name)).toEqual([]);
      id(prefix + 'zen-switch').click();
      d.querySelector('[data-kiosk-export-all="csv"]').click();
      await tick();
      const parsed = await reader.read(await files[0].blob.text(), { name: files[0].name });
      expect(parsed.sessions).toHaveLength(1);
      expect(parsed.sessions[0]).toMatchObject({ learner: 'Otter1', integrity: 'ok' });
    });

    it('keeps the return open when CSV tools fail and retries with complete answers', async () => {
      const { d, w, files, id } = await page(file, '#step=3&student=Otter1', delayCsvLoader);
      answer(d, math);
      id(prefix + 'export-csv').click();
      w.finishCsvLoad(false);
      await tick();
      expect(files.map(f => f.name)).toEqual([]);
      expect(id(prefix + 'export-status').textContent).toMatch(/JSON/);
      id(prefix + 'export-backpack').click();
      const saved = JSON.parse(await files[0].blob.text());
      expect(saved.resultWindow.closed).toBeFalsy();
      id(prefix + 'export-csv').click();
      w.finishCsvLoad(true);
      await tick();
      const csv = files[1];
      expect(csv.name).toMatch(/\.csv$/);
      const parsed = await reader.read(await csv.blob.text(), { name: csv.name });
      expect(parsed.sessions[0].sessionId).toBe(saved.resultWindow.id);
      expect(parsed.sessions[0].items[0].responses.length).toBeGreaterThan(0);
    });

    it('moves keyboard focus to the visible Tools control and back to the teacher button', async () => {
      const { d, id } = await page(file, '#step=3');
      const tools = id(prefix + 'zen-tools');
      tools.open = true;
      id(prefix + 'enter-zen').click();
      expect(tools.open).toBe(false);
      expect(d.activeElement).toBe(tools.querySelector('summary'));
      tools.open = true;
      id(prefix + 'toggle-zen').click();
      expect(d.activeElement).toBe(id(prefix + 'enter-zen'));
    });

    it('delivers a long Lite return, retries only the unconfirmed part and keeps the same time and scores', async () => {
      const cfg = credentials();
      const env = await page(file, station(cfg));
      const { d, w, id } = env;
      d.querySelector('[data-kiosk-code="Otter1"]').click();
      const engine = math ? w.AlloMathPathway : w.AlloReadingPathway;
      const p = engine.createProfile({ learnerCode: 'Otter1', startStep: 3 });
      const item = math && w.AlloMathPathwayBank.getMilestone(3).items[0];
      for (let i = 1; i <= 275; ++i) {
        p.activeSeconds = i * 2;
        const response = 'Work ' + i + ' · "✓"';
        if (math) engine.evaluateAttempt(p, engine.createBranchState(item), item, true, { response });
        else engine.recordCapstoneComplete(p, 3, 1, 1, [{ correct: true, prompt: 'Question ' + i, response }]);
      }
      importThroughPicker(env, prefix.slice(0, -1), engine.exportBackpack(p));
      const button = id(prefix + 'zen-turnin');
      await until(() => expect(button.disabled).toBe(false));
      const sent = [];
      w.fetch = async (url, opts) => {
        if (!opts?.body) return response({});
        const req = JSON.parse(opts.body);
        if (req.a === 'join') return response({ ok: true, uid: 'test', pt: 'receipt' });
        if (req.a !== 'send') throw Error('Unexpected request');
        sent.push(await room.decryptBox(cfg.roomKey, req.v));
        if (sent.length === 2) return response({ ok: true });
        return response({ ok: true, i: sent.length });
      };
      button.click();
      await until(() => expect(button.textContent).toContain('Retry'));
      expect(sent.length).toBe(2);
      expect(sent[0].id).not.toBe(sent[1].id);
      button.click();
      await until(() => expect(button.textContent).toContain('Sent'));
      expect(button.disabled).toBe(true);
      expect(sent[1].id).toBe(sent[2].id);
      expect(sent[1].text === sent[2].text).toBe(true);
      const parts = [sent[0], ...sent.slice(2)];
      expect(parts.length).toBeGreaterThanOrEqual(3);
      const sessions = [];
      for (const part of parts) {
        const parsed = await reader.read(part.text, { name: part.name });
        expect(parsed.ok).toBe(true);
        sessions.push(parsed.sessions[0]);
      }
      expect(new Set(sessions.map(s => s.sessionId)).size).toBe(sessions.length);
      expect(sessions.reduce((n, s) => n + s.activeS, 0)).toBe(550);
      expect(sessions.reduce((n, s) => n + s.summary.firstTry, 0)).toBe(275);
      expect(sessions.flatMap(s => s.items.map(it => it.responses[0]))).toEqual(
        Array.from({ length: 275 }, (_, i) => 'Work ' + (i + 1) + ' · "✓"'));
    }, 18000);

    it('offers local English voices in Tools and cancels a pending recording on learner switch', async () => {
      const heard = [];
      const voices = [
        { name: 'On device', lang: 'en-US', localService: true, default: true },
        { name: 'Other local', lang: 'en-GB', localService: true },
        { name: 'Another language', lang: 'fr', localService: true },
        { name: 'Remote', lang: 'en-US', localService: false },
      ];
      let pending;
      const { w, d, id } = await page(file, station(credentials()), win => {
        win.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        win.speechSynthesis = { getVoices: () => voices, cancel() {}, speak: utterance => heard.push(utterance) };
        win._kokoroFastTTS = { isVoiceReady: () => true, speak: () => new Promise(resolve => { pending = resolve; }) };
      });
      d.querySelector('[data-kiosk-code="Otter1"]').click();
      const select = id(prefix + 'speech-voice');
      expect(id(prefix + 'zen-tools').contains(select)).toBe(true);
      expect(select.options).toHaveLength(2);
      id(prefix + 'toggle-slow').click();
      select.selectedIndex = 1;
      select.dispatchEvent(new w.Event('change'));
      expect(heard.at(-1).voice.name).toBe('Other local');
      expect(heard.at(-1).rate).toBe(math ? 0.8 : 0.85);
      const count = heard.length;
      id(prefix + 'toggle-natural-voice').click();
      id(prefix + 'toggle-autoread').click();
      await until(() => expect(pending).toBeTypeOf('function'));
      id(prefix + 'zen-switch').click();
      d.querySelector('[data-kiosk-code="Otter2"]').click();
      pending(null);
      await tick();
      expect(heard).toHaveLength(count);
      expect(select.selectedIndex).toBe(0);
      expect(select.disabled).toBe(false);
      expect(id(prefix + 'toggle-slow').getAttribute('aria-pressed')).toBe('false');
      expect(id(prefix + 'toggle-autoread').getAttribute('aria-pressed')).toBe('false');
    });

    it('falls back once when the host voice cannot play and reports unavailable device speech', async () => {
      const heard = [];
      const { id } = await page(file, '#student=Otter1&step=3', win => {
        win._kokoroFastTTS = { isVoiceReady: () => true, speak: async () => null };
        win.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        win.speechSynthesis = { getVoices: () => [{ name: 'Installed', lang: 'en-US', localService: true }],
          cancel() {}, speak: utterance => heard.push(utterance) };
      });
      id(prefix + 'toggle-natural-voice').click();
      id(prefix + 'toggle-autoread').click();
      await until(() => expect(heard).toHaveLength(1));
      expect(id(prefix + 'speech-status').textContent).toContain('Trying device speech');
      heard[0].onerror();
      expect(id(prefix + 'speech-status').textContent).toContain('Speech is unavailable');
      id(prefix + 'speech-stop').click();
      expect(id(prefix + 'speech-status').hidden).toBe(true);
    });

    it('never sends a prompt to the browser default when only remote or unidentified voices are offered', async () => {
      const speak = vi.fn();
      const { id, d } = await page(file, '#step=3', win => {
        win.SpeechSynthesisUtterance = class {};
        win.speechSynthesis = { getVoices: () => [
          { name: 'Online', default: true, lang: 'en-US', localService: false },
          { name: 'Unknown', lang: 'en-US' }
        ], cancel() {}, speak };
      });
      id(prefix + 'toggle-autoread').click();
      if (!math) {
        // Simulate the local archive being unavailable in this test document.
        const primary = d.querySelector('script[src$="/lesson_03.js"]');
        expect(primary).toBeTruthy();
        primary.onerror();
        await tick();
        const extra = d.querySelector('script[src*="/support_"]');
        if (extra) extra.onerror();
      }
      await until(() => expect(id(prefix + 'speech-status').textContent).toContain('Speech is unavailable'));
      expect(speak).not.toHaveBeenCalled();
    });

    it('keeps learners separate, reads the same group from JSON and CSV, and confirms a station reset', async () => {
      const { w, d, files, id } = await page(file, station(credentials()));
      expect(w.location.hash).not.toContain('lite-turnin');
      expect(w.location.hash).toMatch(/roster=|kiosk=/);
      expect(id(prefix + 'stage-section').hidden).toBe(true);
      expect(id(prefix + 'remember-device').disabled).toBe(true);
      for (const code of ['Otter1', 'Otter2']) {
        d.querySelector('[data-kiosk-code="' + code + '"]').click();
        expect(id(prefix + 'learner-code').value).toBe(code);
        expect(id(prefix + 'zen-turnin').disabled).toBe(true);
        if (math) {
          expect(id('mpw-scratchpad-input').value).toBe('');
          id('mpw-scratchpad-input').value = 'notes for ' + code;
        }
        answer(d, math);
        expect(id(prefix + 'zen-turnin').disabled).toBe(false);
        id(prefix + 'zen-switch').click();
        expect(id(prefix + 'stage-section').hidden).toBe(true);
      }
      const sessions = [];
      for (const ext of ['json', 'csv']) {
        d.querySelector('[data-kiosk-export-all="' + ext + '"]').click();
        await tick();
        const saved = files.at(-1);
        expect(saved.name.endsWith(ext)).toBe(true);
        const text = await saved.blob.text();
        if (ext === 'csv') expect(text).not.toMatch(/^"?#integrity"?,/m);
        const parsed = await reader.read(text, { name: saved.name });
        expect(parsed.ok).toBe(true);
        expect(parsed.sessions.map(s => s.learner)).toEqual(['Otter1', 'Otter2']);
        expect(parsed.sessions.map(s => [s.summary.done, s.summary.correct, s.summary.firstTry])).toEqual([[1, 1, 1], [1, 1, 1]]);
        sessions.push(parsed.sessions.map(s => s.sessionId));
      }
      expect(sessions[0]).toEqual(sessions[1]);
      expect(new Set(sessions[0]).size).toBe(2);
      expect(Object.keys(w.localStorage).some(k => k.includes('kiosk'))).toBe(false);
      const key = Object.keys(w.sessionStorage).find(k => k.startsWith('alloflow-kiosk-session/'));
      expect(key).toBeTruthy();
      expect(w.sessionStorage.getItem(key)).not.toContain('roomKey');
      d.querySelector('[data-kiosk-clear-session]').click();
      expect(w.sessionStorage.getItem(key)).toBeTruthy();
      [...id(prefix + 'roster-kiosk').querySelectorAll('button')].find(b => b.textContent === 'Clear this group').click();
      expect(w.sessionStorage.getItem(key)).toBe(null);
    });

    it('restores the cleaned station on reload without carrying work to another mailbox with the same roster', async () => {
      const cfg = credentials();
      const env = await page(file, station(cfg));
      env.d.querySelector('[data-kiosk-code="Otter1"]').click();
      answer(env.d, math);
      env.id(prefix + 'zen-switch').click();
      const saved = Object.entries(env.w.sessionStorage);
      const state = env.w.history.state;
      expect(state.stationId).toBeTruthy();
      expect(JSON.stringify([state, saved, env.w.location.hash])).not.toContain(cfg.roomKey);
      const restore = win => {
        saved.forEach(([k, v]) => win.sessionStorage.setItem(k, v));
        win.history.replaceState(state, '', win.location.href);
      };
      const reload = await page(file, env.w.location.hash, restore);
      expect(reload.d.querySelector('[data-kiosk-open-results]')).toBeTruthy();
      const other = await page(file, station(credentials()), restore);
      expect(other.w.history.state.stationId).not.toBe(state.stationId);
      expect(other.d.querySelector('[data-kiosk-open-results]')).toBeNull();
      other.d.querySelector('[data-kiosk-code="Otter1"]').click();
      expect(other.id(prefix + 'zen-turnin').disabled).toBe(true);
    });

    it('warns the group if the tab cannot retain answers and still offers the results download', async () => {
      const env = await page(file, station(credentials()), win => {
        const write = win.Storage.prototype.setItem;
        win.Storage.prototype.setItem = function (key, value) {
          if (key.startsWith('alloflow-kiosk-session/')) throw new Error('Storage full');
          return write.call(this, key, value);
        };
      });
      env.d.querySelector('[data-kiosk-code="Otter1"]').click();
      answer(env.d, math);
      env.id(prefix + 'zen-switch').click();
      expect(env.id(prefix + 'storage-warning').hidden).toBe(false);
      expect(env.d.querySelector('[data-kiosk-open-results]')).toBeTruthy();
    });

    it('retries the exact Lite return and ignores a delayed receipt after a switch', async () => {
      const cfg = credentials();
      const { d, w, id } = await page(file, station(cfg));
      const sent = [];
      let release;
      const turnIn = id(prefix + 'zen-turnin');
      w.fetch = async (url, opts) => {
        if (!opts?.body) return response({});
        expect(url).toBe(endpoint);
        const req = JSON.parse(opts.body);
        if (req.a === 'join') return response({ ok: true, uid: 'test', pt: 'receipt' });
        if (req.a !== 'send') throw Error('unexpected message');
        sent.push(await room.decryptBox(cfg.roomKey, req.v));
        if (sent.length === 1) return response({ ok: true }); // no sequence number
        return new Promise(resolve => { release = () => resolve(response({ ok: true, i: 2 })); });
      };
      const select = n => d.querySelector('[data-kiosk-code="Otter' + n + '"]').click();
      select(1);
      turnIn.click();
      expect(sent).toHaveLength(0);
      answer(d, math);
      turnIn.click();
      turnIn.click();
      await until(() => expect(turnIn.textContent).toContain('Retry'));
      turnIn.click();
      await until(() => expect(sent).toHaveLength(2));
      expect(sent[0].id).toBe(sent[1].id);
      expect(sent[0].text).toBe(sent[1].text);
      expect(JSON.parse(sent[1].text).learner).toBe('Otter1');
      id(prefix + 'zen-switch').click();
      select(2);
      release();
      await tick();
      expect(turnIn.textContent).not.toContain('Sent');
      expect(id(prefix + 'feedback').textContent).not.toContain('Otter1');
      expect(turnIn.disabled).toBe(true);
      id(prefix + 'zen-switch').click();
      select(1);
      expect(turnIn.textContent).toContain('Sent');
      expect(turnIn.disabled).toBe(true);
    });

    it('waits for a Full Mailbox filename and transfers the same result to the local reader', async () => {
      const packId = 'PK-00000000-0000-4000-8000-000000000000';
      const hash = '#student=Otter1&step=3&mailbox=full&url=' + encodeURIComponent(endpoint) +
        '&packId=' + packId + '&secret=LocalOnly000000000';
      const { w, d, files, id } = await page(file, hash);
      const btn = id(prefix + 'zen-turnin');
      const requests = [];
      w.fetch = async (url, opts) => {
        if (!opts?.body) return response({});
        requests.push(JSON.parse(opts.body));
        return response(requests.length === 1 ? { ok: true } : { ok: true, filename: 'local-return.json' });
      };
      expect(w.location.hash).not.toContain('secret');
      expect(w.location.hash).toContain('student=Otter1');
      id(prefix + 'export-json').click();
      expect(files).toHaveLength(0);
      answer(d, math);
      btn.click();
      await until(() => expect(btn.textContent).toContain('Retry'));
      btn.click();
      await until(() => expect(btn.textContent).toContain('Turned in'));
      expect(requests).toHaveLength(2);
      expect(requests[0]).toEqual(requests[1]);
      const result = JSON.parse(requests[1].data).takeHomeResult;
      expect(result.packet.id).toBe(packId);
      expect(result.items).toHaveLength(1);
      const received = [];
      w.AlloPacketHandoff.put = async f => received.push(f);
      let href;
      w.open = () => ({ location: { replace(url) { href = url; } } });
      id(prefix + 'send-results').click();
      await tick();
      expect(href).toBe(origin + 'packets-results.html#import-results');
      const readBack = await reader.read(new TextDecoder().decode(received[0].bytes), { name: received[0].name });
      expect(readBack.sessions[0].sessionId).toBe(result.sessionId);
      expect(readBack.sessions[0].summary.firstTry).toBe(1);
      w.open = () => null;
      id(prefix + 'send-results').click();
      await tick();
      expect(JSON.parse(await files[0].blob.text()).sessionId).toBe(result.sessionId);
    });
  });
}

describe('Math offline downloads', () => {
  it.each(['learner', 'step'])('does not build a file for a newly selected %s during packager loading', async which => {
    const { w, id, files } = await page('packets-math-pathway.html', '#step=3', delayCsvLoader);
    const button = id('mpw-download-window');
    button.click();
    const field = id(which === 'step' ? 'mpw-student-step-select' : 'mpw-learner-code');
    field.value = which === 'step' ? '4' : 'Otter2';
    field.dispatchEvent(new w.Event('change', { bubbles: true }));
    w.finishCsvLoad(true);
    await tick();
    expect(files).toHaveLength(0);
    expect(id('mpw-export-status').textContent).not.toMatch(/Loading|Downloaded/);
    button.click();
    await tick();
    expect(files).toHaveLength(1);
    expect(files[0].name).toContain(which === 'step' ? 'math-step-4-' : 'otter2');
  });

  it.each(['download-window', 'hs-export-results-csv'])('coalesces delayed %s requests and allows another save', async action => {
    const { d, w, id, files } = await page('packets-math-pathway.html', '#step=3', delayCsvLoader);
    answer(d, true);
    const button = id('mpw-' + action);
    button.click();
    button.click();
    w.finishCsvLoad(true);
    await tick();
    expect(files).toHaveLength(1);
    button.click();
    await tick();
    expect(files).toHaveLength(2);
  });
});

describe('mini-book narration', () => {
  it('uses the latest map step after a higher-level round and resumes the same guided question after reading', async () => {
    const engine = require('../packets_pathway_engine.js');
    const upper = require('../packets_pathway_powerup.js');
    const p = engine.createProfile({ learnerCode: 'Robin7', startStep: 8 });
    const item = upper.POWERUP_ITEMS.find(it => it.step === 15);
    const current = engine.createBranchState(item);
    engine.requestClue(current);
    engine.recordOutcome(p, item, engine.submitBranchChoice(current, item, item.guidedAnswer));
    const result = engine.buildTakeHomeResult(p);
    const app = await page('packets-my-progress.html', '');
    const text = JSON.stringify(result);
    await app.w.AlloPacketMyProgress._controller.handleFiles([{ name: 'latest.json', size: text.length, text: async () => text }]);
    const nav = app.d.querySelector('[data-pathway-continue]');
    expect(nav.hash).toBe('#step=8&zen=1&student=Robin7');
    expect(nav.parentNode.textContent).toContain('up to Step 15');
    const sessions = app.w.AlloPacketMyProgress._controller.getSessions();
    const tracker = app.w.AlloPacketMyProgress;
    const overview = tracker.summarizeSessions(sessions);
    expect(overview.guidedPathway).toMatchObject({
      highestStep: 15, latestStep: 8, guidedCorrect: 1, lessonCorrect: 0, clueRequests: 1,
    });
    expect(overview.history[0]).toMatchObject({ itemsAttempted: 1, firstTryPct: 0, accuracyPct: 100 });
    const book = nav.parentNode.querySelector('a[href*="book=1"]');
    const next = await page('packets-pathway.html', book.hash);
    expect(next.d.querySelector('[data-minibook-step="8"]')).toBeTruthy();
    next.id('pw-book-return').click();
    next.d.querySelector('[data-pw-help]').click();
    const clue = () => next.d.querySelector('.pw-scaffold-box')?.textContent;
    const hint = clue();
    expect(hint).toBeTruthy();
    next.id('pw-zen-book').click();
    next.id('pw-book-return').click();
    expect(clue()).toBe(hint);
  });

  it('aligns every printed page and covers every word with local audio', () => {
    const books = require('../packets_pathway_minibooks.js');
    const { window: w } = new JSDOM('', { runScripts: 'outside-only' });
    windows.push(w);
    for (const name of ['01_04', '05_08', '09_12', '13_16']) {
      w.eval(read('packets_pathway_book_audio/steps_' + name + '.js'));
    }
    for (let step = 1; step <= 16; step++) {
      const group = w.AlloPathwayBookAudio[1 + Math.floor((step - 1) / 4) * 4];
      const pages = books.getMiniBook(step).pages;
      expect(group.books[step]).toHaveLength(pages.length);
      pages.forEach((pg, i) => {
        const clip = group.books[step][i];
        const tokens = pg.text.split(/\s+/);
        expect(clip.text).toBe(pg.text);
        expect(clip.marks).toHaveLength(tokens.length);
        expect(clip.marks[0]).toBe(0);
        expect(clip.src).toMatch(/^data:audio\/mpeg;base64,/);
        const duration = Buffer.from(clip.src.split(',')[1], 'base64').length / 6; // 48 kbps in milliseconds
        expect(clip.marks.every((t, j) => t < duration && (!j || t > clip.marks[j - 1]))).toBe(true);
        for (const token of tokens) {
          const key = token.toLowerCase().replace(/[^a-z'-]/g, '');
          expect(/^data:audio\/mpeg;base64,/.test(group.words[key]), token).toBe(true);
        }
      });
    }
  });

  it('uses actual playback position and ignores stale audio after a page turn or Stop', async () => {
    const played = [];
    const p = await page('packets-pathway.html', '#student=Otter1&step=3', w => {
      w.Audio = class {
        constructor(src) { this.src = src; this.currentTime = 0; }
        play() {
          played.push(this);
          this.paused = false;
          return Promise.resolve().then(() => this.onplaying?.());
        }
        pause() { this.paused = true; }
      };
    });
    const button = name => p.id('pw-' + name);
    const active = () => p.d.querySelector('.pw-book-word.is-speaking')?.textContent;
    button('zen-book').click();
    expect(p.d.querySelector('script[src*="pathway_book_audio"]')).toBeNull();
    button('book-read-aloud').click();
    const script = p.d.querySelector('script[src*="pathway_book_audio"]');
    expect(script.getAttribute('src')).toBe('packets_pathway_book_audio/steps_01_04.js');
    button('book-next').click();
    p.w.eval(read(script.getAttribute('src')));
    script.onload();
    await tick();
    expect(played).toHaveLength(0);
    button('book-read-aloud').click();
    await until(() => expect(active()).toBe('A'));
    const rec = p.w.AlloPathwayBookAudio[1].books[3][1];
    expect(played[0].src === rec.src).toBe(true);
    played[0].currentTime = (rec.marks[2] + 5) / 1000;
    await until(() => expect(active()).toBe('bug'));
    button('book-pause').click();
    expect(played[0].paused).toBe(true);
    button('book-pause').click();
    await tick();
    expect(played[0].paused).toBe(false);
    button('speech-stop').click();
    expect(active()).toBeUndefined();
    expect(played[0].paused).toBe(true);
    played[0].onplaying();
    expect(button('book-pause').hidden).toBe(true);
    p.d.querySelector('.pw-book-word').click();
    await tick();
    expect(played.at(-1).src === p.w.AlloPathwayBookAudio[1].words.a).toBe(true);
    button('export-json').click();
    expect(p.files).toHaveLength(0);
  });
});

function importThroughPicker(env, prefix, content) {
  const input = env.id(prefix + '-import-file');
  const file = new env.w.File([content], 'results.csv', { type: 'text/csv' });
  Object.defineProperty(input, 'files', { value: [file], configurable: true });
  input.dispatchEvent(new env.w.Event('change', { bubbles: true }));
}

it('erases a remembered reader independently of a blocked tab recovery copy and warns before switching', async () => {
  const { w, id } = await page('packets-pathway.html', '#step=3&student=Otter1', win => {
    win.history.replaceState({ readingTab: 'reading-test' }, '', win.location.href);
  });
  id('pw-remember-device').click();
  const key = 'alloflow-reading-tab/1/reading-test';
  const device = w.AlloReadingPathway.STORAGE_KEY;
  w.sessionStorage.setItem(key, w.localStorage.getItem(device));
  const remove = w.Storage.prototype.removeItem;
  w.Storage.prototype.removeItem = function (name) {
    if (name === key) throw new Error('Storage blocked');
    remove.call(this, name);
  };
  id('pw-erase-device').click();
  expect(w.localStorage.getItem(device)).toBeNull();
  expect(id('pw-erase-device').disabled).toBe(false);
  id('pw-next-student-btn').click();
  expect(id('pw-reset-status').textContent).toMatch(/close this tab/i);
  expect(w.sessionStorage.getItem(key)).toBeTruthy();
  w.Storage.prototype.removeItem = remove;
  id('pw-next-student-btn').click();
  expect(w.sessionStorage.getItem(key)).toBeNull();
  expect(id('pw-reset-status').textContent).toMatch(/screen cleared/i);
});

it('keeps reading recovery and Story Trail available if a local activity script is missing', async () => {
  const errors = [];
  const { w, id, files } = await page('packets-pathway.html', '#step=1', win => {
    win.document.querySelector('script[src="packet_pathway_builder.js"]').remove();
    win.addEventListener('error', event => { errors.push(event.message); event.preventDefault(); });
  });
  w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'r' }));
  expect(errors).toEqual([]);
  expect(id('pw-stage-host').textContent).toMatch(/backpack/i);
  expect(id('pw-story-trail-link').hash).toContain('step=1');
  expect(id('pw-download-window').disabled).toBe(true);
  id('pw-export-backpack').click();
  expect(JSON.parse(await files[0].blob.text()).attemptHistory).toEqual([]);
});

it('refreshes the weekly goal, language and untimed controls for the current reader', async () => {
  const { w, id } = await page('packets-pathway.html', '#step=3');
  const select = (name, value) => {
    id('pw-' + name).value = value;
    id('pw-' + name).dispatchEvent(new w.Event('change', { bubbles: true }));
  };
  select('weekly-goal', '30');
  select('home-lang', 'es');
  id('pw-toggle-untimed').click();
  select('learner-code', 'Otter2');
  expect(id('pw-weekly-goal').value).toBe('45');
  expect(id('pw-home-lang').value).toBe('en');
  expect(id('pw-toggle-untimed').getAttribute('aria-pressed')).toBe('false');
  select('learner-code', 'Reader1');
  expect(id('pw-weekly-goal').value).toBe('30');
  expect(id('pw-home-lang').value).toBe('es');
  expect(id('pw-toggle-untimed').getAttribute('aria-pressed')).toBe('true');
});

it('resumes one math practice timer after Back without counting a hidden page', async () => {
  const ticks = new Set();
  const { w, id, files } = await page('packets-math-pathway.html', '#step=3', win => {
    const start = win.setInterval.bind(win), stop = win.clearInterval.bind(win);
    win.setInterval = (fn, ms) => {
      if (ms !== 5000) return start(fn, ms);
      ticks.add(fn);
      return fn;
    };
    win.clearInterval = timer => { if (!ticks.delete(timer)) stop(timer); };
  });
  const practice = () => ticks.forEach(fn => fn());
  practice();
  for (let visit = 0; visit < 2; visit++) {
    w.dispatchEvent(new w.PageTransitionEvent('pagehide', { persisted: true }));
    Object.defineProperty(w.document, 'hidden', { value: true, configurable: true });
    practice();
    delete w.document.hidden;
    w.dispatchEvent(new w.PageTransitionEvent('pageshow', { persisted: true }));
    w.document.dispatchEvent(new w.Event('pointerdown'));
    practice();
  }
  id('mpw-export-backpack').click();
  expect(JSON.parse(await files[0].blob.text()).activeSeconds).toBe(15);
  w.dispatchEvent(new w.PageTransitionEvent('pagehide'));
  expect(ticks.size).toBe(0);
});

it('keeps weekly math progress below 100% until the last five seconds are practiced', async () => {
  const env = await page('packets-math-pathway.html', '#step=3');
  const math = env.w.AlloMathPathway;
  const p = math.createProfile({ learnerCode: 'Otter1', startStep: 3, weeklyGoalMin: 20 });
  math.recordActiveSeconds(p, 1195);
  importThroughPicker(env, 'mpw', math.exportBackpack(p));
  await until(() => expect(env.id('mpw-learner-code').value).toBe('Otter1'));
  expect(env.id('mpw-hs-weekly-bar').getAttribute('aria-valuenow')).toBe('99');
  expect(env.id('mpw-usage-text').textContent).toContain('19 of 20 min');
  expect(math.buildTakeHomeResult(p).weeklyMinutes).toBe(19);
  expect(math.getHsRtiSkillTreeSummary(p)).toMatchObject({ weeklyMinutes: 19, weeklyGoalPct: 99 });
  math.recordActiveSeconds(p, 5);
  expect(math.buildTakeHomeResult(p).weeklyMinutes).toBe(20);
  expect(math.getHsRtiSkillTreeSummary(p)).toMatchObject({ weeklyMinutes: 20, weeklyGoalPct: 100 });
});

it('retries the original math totals after further practice and puts the next answer in a new return', async () => {
  const { w } = await page('packets-math-pathway.html', '#step=3');
  const math = w.AlloMathPathway;
  const p = math.createProfile({ learnerCode: 'Otter1', startStep: 3 });
  const mailbox = w.AlloPacketMailboxLiteTurnIn;
  const delivery = { config: { mode: 'full' } };
  const sent = [];
  mailbox.sendFullClassMailbox = async req => {
    sent.push({ id: req.sid, text: JSON.stringify(req.resultObj) });
    return sent.length === 1 ? { ok: false } : { ok: true, filename: 'math.json' };
  };
  function practice(index) {
    const item = w.AlloMathPathwayBank.getMilestone(3).items[index];
    math.evaluateAttempt(p, math.createBranchState(item), item, true, { response: 'Answer ' + index });
  }
  const next = () => math.buildTakeHomeResult(p);
  const send = () => w.AlloPathwayReturns.deliver(p, delivery, delivery.pending || next(), {
    current: () => true, next, persist() {}, progress() {},
    send: part => mailbox.sendPathwayReturn(delivery, part, 'math.json')
  });
  practice(0);
  await expect(send()).rejects.toThrow(/confirm/);
  practice(1);
  await send();
  expect(sent[1]).toEqual(sent[0]);
  await send();
  expect(sent[2].id).not.toBe(sent[0].id);
  const latest = JSON.parse(sent[2].text);
  expect(latest.sessionId).not.toBe(JSON.parse(sent[0].text).sessionId);
  expect(latest.items.map(it => it.responses)).toEqual([['Answer 1']]);
});

it.each([false, true])('keeps writing, oral observations and answers aligned in a mixed station CSV (writing first: %s)', async writingFirst => {
  const roster = [{ code: 'Otter1', step: 3 }, { code: 'Otter2', step: 12 }];
  const hash = new URL(room.buildClassKioskTurnInUrl(origin + 'packets-pathway.html', credentials(), roster)).hash;
  const env = await page('packets-pathway.html', hash);
  const { d, w, id, files } = env;
  const e = w.AlloReadingPathway;
  const writing = '=A1, "quoted" | evidence\nNext line';
  for (const { code, step } of writingFirst ? roster.slice().reverse() : roster) {
    d.querySelector('[data-kiosk-code="' + code + '"]').click();
    if (step === 3) answer(d, false);
    else {
      const p = e.createProfile({ learnerCode: code, startStep: step });
      e.recordEvidenceWrite(p, { id: 'write1', step, prompt: 'Which detail?', text: writing, support: 'read_aloud' });
      e.recordOralReadingCheck(p, { step, wordsRead: 64, errors: 4, seconds: 60 });
      importThroughPicker(env, 'pw', e.exportBackpack(p));
      await until(() => expect(id('pw-import-status').textContent).toContain('Loaded backpack'));
    }
    id('pw-zen-switch').click();
  }
  d.querySelector('[data-kiosk-export-all="csv"]').click();
  await tick();
  const parsed = await reader.read(await files[0].blob.text(), { name: files[0].name });
  expect(parsed.ok).toBe(true);
  const regular = parsed.sessions.find(s => s.learner === 'Otter1');
  const observed = parsed.sessions.find(s => s.learner === 'Otter2');
  expect(observed.items.find(it => it.activity === 'pathway_cer_write')).toMatchObject({
    responses: [writing], writing_support: 'read_aloud', prompt: 'Which detail?', practice: true
  });
  expect(observed.items.find(it => it.activity === 'pathway_oral_wcpm')).toMatchObject({ wcpm: 60, practice: true });
  expect(regular.items[0]).toMatchObject({ responses: ['hop'], firstTry: true, helpMode: 'standard' });
  expect(regular.pathwayEvidence.route).toBe('full');
});

describe('Reading supports with the full student page', () => {
  const due = (page, step, skillCode) => {
    const e = page.w.AlloReadingPathway;
    const student = e.createProfile({ learnerCode: 'Example' + step, startStep: step });
    const key = 'step' + step + ':' + skillCode;
    student.skillRetention[key] = { key, step, skillCode, nextReviewAt: 1 };
    importThroughPicker(page, 'pw', e.exportBackpack(student));
  };
  const reported = p => {
    const e = p.w.AlloReadingPathway;
    const student = JSON.parse(p.w.localStorage.getItem(e.STORAGE_KEY));
    return e.buildTakeHomeResult(student).items.at(-1);
  };
  function audio(w, log) {
    w.Audio = class {
      constructor(src) { this.src = src; this.currentTime = 0; }
      play() { this.paused = false; log.push(this); return Promise.resolve(); }
      pause() { this.paused = true; }
    };
  }

  it('keeps the target spelling and letter-name hint out of the first response and rechecks a fresh word', async () => {
    const played = [];
    const p = await page('packets-pathway.html', '#step=1', w => {
      audio(w, played);
      w.fetch = async path => {
        if (path === 'word_audio_shards/index.json') return response({
          words: { moon: 'm', mat: 'm' }, shards: { m: { file: 'm.json' } }
        });
        if (path === 'word_audio_shards/m.json') return response({ moon: 'data:audio/mpeg;base64,AA==', mat: 'data:audio/mpeg;base64,AQ==' });
        throw Error('No other audio in this test');
      };
    });
    due(p, 1, 'letter_sound_m');
    const host = p.id('pw-stage-host');
    await until(() => expect(host.querySelector('.pw-stimulus')?.textContent).toBe('_oon'));
    expect(host.textContent).not.toMatch(/moon|\/m\//i);
    expect(host.querySelector('[data-pw-listen="letter"]')).toBeNull();
    expect(host.querySelector('[data-pw-listen="prompt"]').textContent).toContain('Listen to question');
    host.querySelector('[data-pw-listen="word"]').click();
    await until(() => expect(played.at(-1)?.src).toBe('data:audio/mpeg;base64,AA=='));
    const miss = () => [...host.querySelectorAll('[data-pw-choice]')].find(b => b.textContent !== 'm').click();
    miss();
    expect(host.querySelector('.pw-letter-model svg')).toBeTruthy();
    expect(host.querySelector('.pw-letter-model').textContent).toContain('moon');
    expect(host.querySelector('[data-pw-listen="letter"]')).toBeTruthy();
    miss();
    expect(host.querySelector('.pw-stimulus').textContent).toContain('_at');
    host.querySelector('[data-pw-listen="word"]').click();
    await until(() => expect(played.at(-1)?.src).toBe('data:audio/mpeg;base64,AQ=='));
  });

  it('lets an early reader hear a picture without answering and practice a new pair after two misses', async () => {
    const played = [];
    const p = await page('packets-pathway.html', '#zen=1', w => {
      audio(w, played);
      w.eval(read('packets_pathway_picture_audio.js'));
    });
    const host = p.id('pw-stage-host');
    const picture = word => host.querySelector('[data-picture-word="' + word + '"]');
    const bank = p.w.AlloPathwayPictureAudio;
    p.id('pw-remember-device').click();
    host.querySelector('[data-replay-picture="cat"]').click();
    await until(() => expect(played.at(-1)?.src === bank.words.cat).toBe(true));
    expect(picture('sun')).toBeTruthy();
    expect(host.querySelector('[data-branch-phase="guided"]')).toBeNull();
    const miss = () => host.querySelector('[data-picture-word]:not([data-picture-word="sun"])').click();
    expect(host.textContent).not.toMatch(/\/[a-z]+\//i);
    const firstWord = host.querySelector('[data-picture-word]:not([data-picture-word="sun"])').dataset.pictureWord;
    const prior = played.at(-1);
    miss();
    expect(host.querySelector('[data-branch-phase="guided"]')).toBeTruthy();
    expect(prior.paused).toBe(true);
    expect([...host.querySelectorAll('[data-model-word]')].map(b => b.dataset.modelWord)).toEqual([firstWord, 'soap']);
    await until(() => expect(played.at(-1)?.src === bank.lines['Listen to the first sound.']).toBe(true));
    for (const uri of [bank.words[firstWord], bank.sounds[firstWord === 'cat' ? 'k' : firstWord[0]],
      bank.lines['Now listen for this sound.'], bank.words.soap, bank.sounds.s]) {
      played.at(-1).onended();
      await until(() => expect(played.at(-1)?.src === uri).toBe(true));
    }
    const beforeTransfer = played.at(-1);
    const keep = () => [...host.querySelectorAll('[data-picture-word]')].map(el => el.dataset.pictureWord);
    const order = keep();
    p.id('pw-toggle-audiofirst').click();
    expect(beforeTransfer.paused).toBe(true);
    p.id('pw-toggle-audiofirst').click();
    expect(keep()).toEqual(order);
    expect(host.querySelector('[data-branch-phase="guided"]')).not.toBeNull();
    miss();
    expect(host.querySelector('[data-model-word="sand"]')).not.toBeNull();
    expect(host.querySelector('.pw-lesson-box').textContent).toContain('sand');
    expect(picture('sun')).toBeNull();
    expect(picture('sock')).toBeTruthy();
    picture('sock').click();
    expect(reported(p)).toMatchObject({ firstTry: false, correct: true });
    expect(reported(p).responses.at(-1)).toBe('sock');
  });

  it('remembers listening on the exact question and keeps a narrated story separate from independent reading', async () => {
    const played = [];
    const p = await page('packets-pathway.html', '#step=14&zen=1', w => {
      audio(w, played);
      w.eval(read('packets_pathway_book_audio/checks_14.js'));
    });
    const cap = p.w.AlloReadingPathwayGenerators.getCapstoneForStep(14, 0);
    const host = p.id('pw-stage-host');
    const control = id => host.querySelector('[data-pw-listen="' + id + '"]');
    const choice = index => host.querySelector('[data-pw-choice="' + index + '"]');
    p.id('pw-remember-device').click();
    p.id('pw-zen-tools').open = true;
    p.id('pw-zen-story').click();
    expect(p.id('pw-zen-tools').open).toBe(false);
    expect(host.querySelector('[data-capstone-step="14"]').dataset.storyForm).toBe('A');
    p.d.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: '2', bubbles: true, repeat: true }));
    expect(host.querySelector('.pw-story-question').textContent).toBe(cap.questions[0].prompt);
    expect(played).toHaveLength(0);
    control('prompt').click();
    await until(() => expect(played.length).toBe(1));
    expect(played[0].src === p.w.AlloPathwayCheckAudio[14][cap.sentences[0]][0]).toBe(true);
    control('pause').click();
    expect(played[0].paused).toBe(true);
    control('pause').click();
    expect(played[0] === played[1]).toBe(true);
    const lateEnd = played[0].onended;
    control('question').click();
    await until(() => expect(played.length).toBe(3));
    lateEnd();
    expect(host.querySelector('.pw-story-question.is-speaking').textContent).toBe(cap.questions[0].prompt);
    control('stop').click();
    expect(host.querySelector('.is-speaking')).toBeNull();
    choice(cap.questions[0].answer).click();
    expect(reported(p)).toMatchObject({ firstTry: false, scored: false, supports: { listen_requested: 1, passage_audio: 1 } });
    expect(p.d.activeElement.textContent).toBe(cap.questions[1].prompt);
    host.querySelector('[data-story-back]').click();
    p.id('pw-open-capstone').click();
    expect(host.querySelector('.pw-story-question').textContent).toBe(cap.questions[1].prompt);
    choice(cap.questions[1].evidenceIndex).click();
    expect(reported(p)).toMatchObject({ firstTry: false, scored: false, supports: { passage_audio: 1 } });
    expect(reported(p).supports.listen_requested).toBeUndefined();
    expect(host.querySelector('.pw-story-panel')).toBeNull();
    p.id('pw-zen-story').click();
    expect(host.querySelector('[data-capstone-step]').dataset.storyForm).toBe('B');
    const second = p.w.AlloReadingPathwayGenerators.getCapstonesForStep(14)[1];
    control('question').click();
    choice(second.questions[0].answer).click();
    expect(reported(p)).toMatchObject({ firstTry: true, scored: true, supports: { listen_requested: 1 } });
    expect(reported(p).supports.passage_audio).toBeUndefined();
  });

  it('exports just the requested three steps and refuses incomplete or stale audio', async () => {
    const p = await page('packets-pathway.html', '#step=14', w => {
      for (let s = 12; s <= 15; ++s) w.eval(read('packets_pathway_book_audio/checks_' + s + '.js'));
      w.eval(read('packets_pathway_book_audio/steps_13_16.js'));
    });
    lessonClips(p.w, [13, 14, 15]);
    const clips = p.w.AlloPathwayCheckAudio;
    const builder = p.w.AlloPacketPathwayBuilder;
    const opts = { checkAudio: clips, currentStep: 14, requireCheckAudio: true };
    const story = p.w.AlloReadingPathwayGenerators.getCapstoneForStep(14, 2);
    const line = story.sentences[0];
    const original = clips[14][line];
    clips[14][line] = ['https://example.invalid/old.mp3'];
    expect(() => builder.buildOfflineWindowHtml(opts)).toThrow('incomplete');
    clips[14][line] = original;
    clips[14]['Unrelated line'] = ['data:audio/mpeg;base64,AA=='];
    const button = p.id('pw-download-window');
    expect(p.id('pw-window-audio').checked).toBe(true);
    button.click();
    expect(button.disabled).toBe(true);
    await until(() => expect(p.files.length).toBe(1));
    const html = await p.files[0].blob.text();
    const data = JSON.parse(html.match(/<script type="application\/json" id="pw-data">([\s\S]+?)<\/script>/)[1]);
    expect(Object.keys(data.checkAudio)).toEqual(['13', '14', '15']);
    expect(data.checkAudio[14][line][0] === original[0]).toBe(true);
    expect(data.checkAudio[14]['Unrelated line']).toBeUndefined();
    expect(Object.keys(data.practiceAudio).length).toBeGreaterThan(30);
    expect(data.practiceAudio['lines:Unrelated']).toBeUndefined();
    expect(data.storyForms[14]).toHaveLength(3);
    expect(Object.keys(data.books)).toEqual(['13', '14', '15']);
    expect(data.books[14].pages[0].src === p.w.AlloPathwayBookAudio[13].books[14][0].src).toBe(true);
    expect(Object.keys(data.pictureAudio.words)).toHaveLength(0);
    expect(button.disabled).toBe(false);
    p.w.URL.createObjectURL = () => { throw Error('Disabled'); };
    button.click();
    await until(() => expect(p.id('pw-export-status').textContent).toContain('download could not start'));
    expect(p.files.length).toBe(1);
  });

  it('does not finish a packet for a different reader and omits loaded recordings when unchecked', async () => {
    const p = await page('packets-pathway.html', '#step=14', w => {
      for (let n = 13; n <= 15; ++n) w.eval(read('packets_pathway_book_audio/checks_' + n + '.js'));
    });
    lessonClips(p.w, [13, 14, 15]);
    const field = p.id('pw-learner-code');
    const start = p.id('pw-download-window');
    start.click();
    const pending = p.d.querySelector('script[src$="/steps_13_16.js"]');
    expect(pending).toBeTruthy();
    field.value = 'OtherReader';
    field.dispatchEvent(new p.w.Event('change', { bubbles: true }));
    expect(field.value).toBe('OtherReader');
    p.w.eval(read(pending.getAttribute('src')));
    pending.onload();
    await until(() => expect(start.disabled).toBe(false));
    expect(p.files).toHaveLength(0);
    p.id('pw-window-audio').checked = false;
    start.click();
    await until(() => expect(p.files.length).toBe(1));
    const file = await p.files[0].blob.text();
    const data = JSON.parse(file.match(/<script type="application\/json" id="pw-data">([\s\S]+?)<\/script>/)[1]);
    expect(data.learnerCode).toBe('OtherReader');
    expect(data.bookWords).toEqual({});
    expect(data.practiceAudio).toEqual({});
    expect(data.checkAudio).toEqual({});
    expect(file).not.toMatch(/data:audio\/mpeg;base64,[A-Za-z0-9+/]{10}/);
  });

  it('starts passage audio on request, pauses at a mark and records a clue separately from listening', async () => {
    const requests = [], played = [];
    const p = await page('packets-pathway.html', '#step=14', w => {
      audio(w, played);
      w.fetch = async path => {
        if (!path.startsWith('packets_comp_audio_shards/')) throw Error('Offline test');
        requests.push(path);
        return response(JSON.parse(read(path)));
      };
    });
    due(p, 14, 'comp_main_idea');
    const host = p.id('pw-stage-host');
    const action = (kind, n = 0) => host.querySelectorAll('[data-passage-action="' + kind + '"]')[n];
    await until(() => expect(action('mark', 1)).toBeTruthy());
    expect(requests).toHaveLength(0);
    expect(action('clue')).toBeUndefined();
    action('mark', 1).click();
    action('from', 1).click();
    await until(() => expect(played.length).toBe(1));
    expect(requests).toHaveLength(2);
    expect(host.querySelector('.is-marked .is-speaking')).toBeTruthy();
    expect(played[0].src === JSON.parse(read(requests[1])).clips.s_1_0).toBe(true);
    action('pause').click();
    expect(played[0].paused).toBe(true);
    action('pause').click();
    expect(played[1] === played[0]).toBe(true);
    const lateEnd = played[0].onended;
    action('stop').click();
    lateEnd();
    expect(host.querySelector('.pw-reading .is-speaking')).toBeNull();
    host.querySelector('[data-pw-help="clue"]').click();
    expect(host.querySelector('.is-marked').dataset.passageParagraph).toBe('2');
    expect(host.querySelector('.is-clue .pw-reading-evidence')).toBeTruthy();
    action('clue').click();
    expect(p.d.activeElement.classList.contains('is-clue')).toBe(true);
    p.id('pw-remember-device').click();
    host.querySelector('[data-pw-choice]').click();
    host.querySelector('.pw-lesson-box .pw-choice-btn')?.click();
    expect(reported(p)).toMatchObject({
      firstTry: false, supports: { marked_paragraph: 2, listen_requested: 1, clue_requested: 1 }
    });
  });

  it('rejects stale recordings and clears reading controls after an installed voice fails', async () => {
    const played = [], voices = [];
    const p = await page('packets-pathway.html', '#step=14', w => {
      audio(w, played);
      w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      w.speechSynthesis = { getVoices: () => [{ name: 'Test', lang: 'en-US', localService: true }],
        cancel() {}, speak: utterance => voices.push(utterance) };
      w.fetch = async path => {
        if (!path.startsWith('packets_comp_audio_shards/')) throw Error('Offline test');
        const data = JSON.parse(read(path));
        if (data.texts) data.texts.s_0_0 = 'An earlier version.';
        return response(data);
      };
    });
    due(p, 14, 'comp_main_idea');
    const host = p.id('pw-stage-host');
    await until(() => expect(host.querySelector('.pw-reading')).toBeTruthy());
    host.querySelector('[data-passage-action="play"]').click();
    await until(() => expect(voices.length).toBe(1));
    expect(voices[0].text).toBe(host.querySelector('.pw-reading .is-speaking').textContent);
    expect(played).toHaveLength(0);
    voices.at(-1).onerror();
    expect(host.querySelector('.pw-reading [role="status"]').textContent).toContain('unavailable');
    expect(host.querySelector('[data-passage-action="pause"]').hidden).toBe(true);
    expect(host.querySelector('.pw-reading .is-speaking')).toBeNull();
  });
});

describe('Student Backpack and progress snapshot imports', () => {
  const readers = [reader, require('../packets_runtime/packets_results_reader.js')];
  it('retains native Guided Math steps 18–20, teacher notes and the difference between a hint and reading aloud', async () => {
    const payload = JSON.stringify({
      kind: 'alloflow-math-pathway-backpack', learnerCode: 'Cedar15', currentStep: 20,
      updatedAt: '2027-01-01T11:00:00Z',
      needsTeacherQueue: [{ step: 18, skillName: 'Right triangles' }],
      teacherChecks: [{ step: 19, skillName: 'Median', date: '2027-01-01' }],
      attemptHistory: [
        { step: 18, correct: true, itemId: 'a', supports: ['hint_1'] },
        { step: 19, correct: true, itemId: 'b', supports: ['listen_requested'] },
        { step: 20, correct: true, itemId: 'c', firstTry: true, supports: ['plot_target'] },
        { step: 20, itemId: 'skip', attempted: false, correct: false },
        { step: 20, itemId: 'practice', scored: false, correct: true },
      ],
    });
    for (const api of readers) {
      const imported = await api.read(payload, { name: 'math-backpack.json' });
      expect(imported.ok).toBe(true);
      const session = imported.sessions[0];
      for (const result of [session, api.cleanSession(session)]) {
        expect(result.pathwayStep).toBe(20);
        expect(result.needsTeacherAlerts[0].step).toBe(18);
        expect(result.teacherChecks[0].step).toBe(19);
        expect(result.items.slice(0, 3).map(x => x.target)).toEqual(['step_18', 'step_19', 'step_20']);
        expect(result.items.slice(0, 3).map(x => x.firstTry)).toEqual([false, true, false]);
        expect(result.items.filter(x => !x.practice && x.attempted).map(x => x.itemId)).toEqual(['a', 'b', 'c']);
        expect(result.items[3]).toMatchObject({ attempted: false, tries: 0, practice: true });
        expect(result.items[4]).toMatchObject({ attempted: true, practice: true });
      }
    }
  });

  const formats = [{ kind: 'alloflow-student-backpack/2' }, { schema: 'alloflow-packets-progress-snapshot/1' }];
  function readSessions(api, format, sessions) {
    return api.read(JSON.stringify({
      ...format,
      learner: 'Cedar15',
      sessions: sessions.map((s, i) => ({ sessionId: 'visit-' + i, date: '2027-01-01T10:0' + i + ':00Z', ...s })),
    }), { name: 'progress.json' });
  }

  it('retains the last three math steps without extending reading beyond Step 16', async () => {
    const visits = [
      { pathwayStep: 18, measure: 'guided_math_pathway' },
      { pathwayStep: 19, pathwayDomain: 'math' },
      { pathwayStep: 20, domain: 'math' },
      { pathwayStep: 20, packetId: 'guided-math-pathway-step-20' },
      { pathwayStep: 19, activity: 'guided_math_pathway' },
      { pathwayStep: 20, domain: 'reading' },
      { pathwayStep: 12, measure: 'guided_pathway' },
    ].map(s => ({ ...s, items: [{ correct: true, firstTry: true, tries: 1 }] }));
    for (const api of readers) for (const format of formats) {
      const got = await readSessions(api, format, visits);
      expect(got.sessions.map(s => s.pathwayStep)).toEqual([18, 19, 20, 20, 19, 16, 12]);
      for (const row of got.sessions.slice(0, 5)) {
        expect(row.domain).toBe('math');
        expect(row.items[0].activity).toBe('guided_math_pathway');
      }
      expect(got.sessions.at(-1).items[0].activity).toBe('pathway_step');
    }
  });

  it('separates time spent, skipped questions and unscored work from evidence of accuracy', async () => {
    for (const api of readers) for (const format of formats) {
      const got = await readSessions(api, format, [
        { pathwayStep: 18, domain: 'math', activeS: 33, items: [] },
        { pathwayStep: 10, items: [{ attempted: true, scored: false }] },
        { pathwayStep: 9, items: [{ attempted: false, tries: 0 }, { attempted: true, correct: true, firstTry: true }] },
        { pathwayStep: 6, items: [] },
      ]);
      expect(got.sessions).toHaveLength(3);
      expect(got.sessions[0].items[0]).toMatchObject({ practice: true, firstTry: false, correct: false, timeMs: 33000 });
      for (const session of got.sessions.slice(0, 2)) {
        expect(session.summary).toMatchObject({ attempted: 0, firstTry: 0, correct: 0 });
      }
      expect(got.sessions[2].items[0]).toMatchObject({ attempted: false, tries: 0 });
      expect(got.sessions[2].summary).toMatchObject({ attempted: 1, firstTry: 1, correct: 1 });
    }
  });
});

describe('student file imports through the real page scripts', () => {
  it('shows task-specific feedback and reopens a lesson without sharing its observation as a score', async () => {
    const p = await page('packets-pathway.html', '');
    const e = p.w.AlloReadingPathway;
    const q = p.w.AlloReadingPathwayPowerUp.POWERUP_ITEMS.find(it => it.skillCode === 'pu_vocab_interpret');
    const student = e.createProfile({ learnerCode: 'Maple14', startStep: 14 });
    const b = e.createBranchState(q, 1);
    e.submitBranchChoice(b, q, (q.answer + 1) % q.choices.length);
    e.submitBranchChoice(b, q, 1 - q.guidedAnswer);
    // Model the original miss on the same earlier school day as the lesson
    // below. Reopening the very same question today is otherwise practice.
    const yesterday = new p.w.Date();
    yesterday.setDate(yesterday.getDate() - 1);
    e.recordOutcome(student, q, e.submitBranchChoice(b, q, 1 - q.microLesson.checkAnswer), { now: yesterday });
    student.needsTeacherQueue[0].diStudioHref = 'https://example.invalid/unused';
    importThroughPicker(p, 'pw', e.exportBackpack(student));
    await until(() => expect(p.d.querySelector('[data-teacher-alert]')).toBeTruthy());
    const card = p.d.querySelector('[data-teacher-alert]');
    expect(card.querySelector('a').href).toContain('packets-vocab-teach.html#words=interpret');
    expect(card.querySelector('.pw-check-evidence').textContent).toContain(q.microLesson.checkStimulus);
    expect(card.textContent).toContain(q.choices[q.answer]);
    card.querySelector('.pw-alert-actions button').click();
    expect(p.d.activeElement.id).toBe('pw-builder-sheet');
    expect(p.id('pw-builder-sheet').textContent).toContain('Seedlings');
    expect(p.d.querySelector('.pw-check-key.pw-no-print').textContent).toContain('5 cm');
    const record = card.querySelector('.pw-lesson-finish button');
    expect(record.disabled).toBe(true);
    p.id('pw-remember-device').click();
    const select = card.querySelector('select');
    select.value = 'with_support';
    select.dispatchEvent(new p.w.Event('change', { bubbles: true }));
    record.click();
    const saved = JSON.parse(p.w.localStorage.getItem(e.STORAGE_KEY));
    const check = saved.teacherChecks[0];
    expect(check).toMatchObject({ followUp: 'pending', observation: 'with_support' });
    expect(p.d.querySelector('[data-follow-up]').textContent).toContain('Recheck from');
    const retention = saved.skillRetention[check.key];
    check.dueAt = retention.nextReviewAt = Date.now() - 1000;
    check.taughtAt = retention.teacherCheckAt = yesterday.getTime();
    importThroughPicker(p, 'pw', e.exportBackpack(saved));
    await until(() => expect(p.d.querySelector('[data-follow-up] button')).toBeTruthy());
    p.d.querySelector('[data-follow-up] button').click();
    expect(p.d.activeElement.id).toBe('pw-stage-heading');
    const fresh = e.selectNextItem(saved, { reviewKey: check.key });
    expect(fresh.id).not.toBe(q.id);
    expect(fresh.skillCode).toBe(q.skillCode);
    p.d.querySelector('[data-pw-choice="' + fresh.answer + '"]').click();
    expect(p.d.querySelector('[data-follow-up="independent"]').textContent).toContain('Independent on recheck');
    expect(p.d.querySelector('[data-follow-up="independent"]').textContent).toContain(fresh.stimulus);
  });

  it('keeps three placement starts across reports and practice, then returns to the reader’s map', async () => {
    const p = await page('packets-pathway.html', '');
    const builder = require('../packet_hs_placement_builder.js');
    const lesson = builder.buildLesson({});
    const rows = lesson.blocks[0].items.map((item, i) => {
      const correct = [3, 4, 6, 8, 9, 10, 12, 14].includes(i) || i >= 16;
      return { n: i + 1, itemId: item.id, activity: 'hs_placement_item', word: item.word, target: item.target,
        responses: [correct ? item.target : item.choices.find(c => c !== item.target)],
        attempts: 1, correct, firstTry: correct, done: true, supports: i === 4 ? { lookback_used: 1 } : {} };
    });
    const output = { kind: 'alloflow-take-home-result', schemaVersion: 3, learner: 'Reader-Q',
      sessionId: 'three-part-placement', lessonTitle: lesson.title, items: rows,
      packet: { id: lesson.lessonId, mode: 'check', measure: lesson.measure, version: lesson.revision },
      startedLocal: '2026-12-19T14:03:24', finishedLocal: '2026-12-19T14:04:29' };
    if (!p.w.AlloWordSoundsTakeHome) p.w.eval(read('word_sounds_take_home_loader.js'));
    const loader = p.w.AlloWordSoundsTakeHome;
    const table = loader.resultsCsv(output);
    const csv = table.text({ method: 'sha256', value: loader.sha256(table.basis).hex });
    const { sessions } = await reader.read(csv, { name: 'check.csv' });
    const teacher = reader.secondaryLiteracyReport(sessions, 'Reader-Q').placement;
    expect(teacher).toMatchObject({ wsTotal: 8, grTotal: 8, cpTotal: 8, catNudge: false,
      tracks: { wordStudy: 'check a new example', grammar: 'builder', comprehension: 'advanced' } });
    const unassisted = sessions.map(s => ({ ...s, items: s.items.map(q => ({ ...q, supports: '' })) }));
    expect(reader.secondaryLiteracyReport(unassisted, 'Reader-Q').placement).toMatchObject({
      catNudge: true, tracks: { wordStudy: 'bridge', grammar: 'builder', comprehension: 'advanced' }
    });
    expect(require('../packets-my-progress.js').analyzePlacement(sessions).catNudge).toBe(false);
    expect(require('../packets-my-progress.js').analyzePlacement(sessions).strands.word_study)
      .toMatchObject({ correct: 3, total: 8, track: 'bridge', supported: 1 });
    importThroughPicker(p, 'pw', csv);
    await until(() => expect(p.id('pw-practice-round')).toBeTruthy());
    expect(p.id('pw-learner-code').value).toBe('Reader-Q');
    expect(p.id('pw-step-select').value).toBe('1');
    const startCard = p.id('pw-level-word_study').closest('.pw-secondary-start');
    expect(startCard.textContent).toContain('Choose with a teacher');
    expect(startCard.textContent).toContain('Support recorded');
    expect(p.d.querySelector('.pw-secondary-start').parentElement.textContent).not.toContain('Try Word Reading Check');
    p.id('pw-practice-round').click();
    expect(p.d.activeElement.id).toBe('pw-level-word_study');
    for (const [key, level] of Object.entries({ word_study: 'bridge', grammar: 'builder', comprehension: 'advanced' })) {
      p.id('pw-level-' + key).value = level;
      const reason = p.id('pw-reason-' + key);
      reason.value = 'sample';
      reason.dispatchEvent(new p.w.Event('change'));
    }
    p.id('pw-practice-round').click();
    const choose = code => {
      const item = require('../packets_pathway_powerup.js').POWERUP_ITEMS.find(it => it.skillCode === code);
      const btn = p.d.querySelector('[data-pw-choice="' + item.answer + '"]');
      expect(btn.textContent).toBe(item.choices[item.answer]);
      btn.click();
    };
    expect(p.d.activeElement.textContent).toContain('Word study · Step 11');
    choose('pu_prefix_re');
    expect(p.d.activeElement.textContent).toContain('Grammar · Step 13');
    for (const chunk of ['Examining the ancient ice core,', 'the research team recorded', 'microscopic air bubbles in each layer.']) {
      [...p.d.querySelectorAll('[data-clause-idx]')].find(btn => btn.textContent === chunk).click();
    }
    p.id('pw-clause-check').click();
    expect(p.d.activeElement.textContent).toContain('Comprehension · Step 15');
    choose('pu_eval_argument');
    expect(p.d.activeElement.textContent).toContain('Step 1');
    const level = p.id('pw-level-grammar');
    level.value = 'advanced';
    level.dispatchEvent(new p.w.Event('change'));
    p.d.querySelector('[data-pw-secondary-skill="grammar"]').click();
    expect(p.d.activeElement.textContent).toContain('Grammar · Step 15');
    expect(p.id('pw-secondary-plan').textContent).toContain('Grammar · Intermediate Builder');
  });

  it('loads a Math CSV in a browser with no CommonJS fallback', async () => {
    const p = await page('packets-math-pathway.html', '');
    const engine = require('../packets_math_pathway_engine.js');
    const profile = engine.createProfile({ learnerCode: 'Nova12', startStep: 12 });
    const item = require('../packets_math_pathway_bank.js').getMilestone(12).items[0];
    engine.evaluateAttempt(profile, engine.createBranchState(item, 12), item, true);
    importThroughPicker(p, 'mpw', engine.buildCsvExport(profile));
    await until(() => expect(p.id('mpw-learner-code').value).toBe('Nova12'));
    expect(p.id('mpw-step-select').value).toBe('12');
    expect(p.id('mpw-import-status').textContent).toContain('Opened Step 12');
  });

  it('keeps the grammar ZIP pending during audio loading, warns on failure and retries the same unit', async () => {
    const p = await page('packets-grammar.html', '');
    p.id('next-1').click();
    p.id('next-2').click();
    const shard = () => p.d.querySelector('script[src^="packets_gram_audio_shards/"]');
    const src = shard().getAttribute('src');
    p.id('f-batch-names').value = 'ReaderA\nReaderB';
    p.id('f-batch-names').dispatchEvent(new p.w.Event('input'));
    expect(p.id('batch-make').disabled).toBe(true);
    shard().dispatchEvent(new p.w.Event('error'));
    await until(() => expect(p.id('gram-retry-audio').hidden).toBe(false));
    expect(p.id('gram-audio-status').textContent).toContain('did not load');
    p.id('gram-retry-audio').click();
    expect(shard().getAttribute('src')).toBe(src);
    p.w.eval(read(src));
    shard().dispatchEvent(new p.w.Event('load'));
    await until(() => expect(p.id('batch-make').disabled).toBe(false));
    expect(p.id('gram-audio-status').textContent).toContain('play offline');
    p.id('batch-make').click();
    expect(p.files.at(-1).name).toBe('grammar-class-2.zip');
    const entries = p.w.AlloPacketZip.readZip(new p.w.Uint8Array(await p.files.at(-1).blob.arrayBuffer()));
    expect(entries).toHaveLength(2);
    for (const entry of entries) expect(new TextDecoder().decode(entry.bytes)).toContain('data:audio/mpeg;base64,');
  });
});

describe('live classroom collection', () => {
  it('drains multiple pages, deduplicates an unconfirmed send, and preserves earlier room downloads after a failed close', async () => {
    const inbox = [];
    const reads = [];
    let busy = false;
    let confirmed = false;
    let closed = 0;
    const { w, d, id, files } = await page('packets-class.html', '', w => {
      w.AlloPacketClassActiveCodes = () => ['Otter1', 'Otter2'];
      w.setInterval = () => 1;
      w.fetch = async (url, opts) => {
        if (url === 'packets-story-trail.html') return { ok: true, text: async () => '<script src="packets_mailbox_lite_turnin.js"></script>' };
        expect(url).toBe(endpoint);
        const q = JSON.parse(opts.body);
        if (q.a === 'hello') return response({ ok: true, lite: true, liteCrypto: 1, v: 36, closeCursor: 1, packetWindow: 1 });
        if (q.a === 'auth') return response({ ok: true, admin: true });
        if (q.a === 'open') return response({ ok: true });
        if (q.a === 'end') { closed++; return response({ ok: confirmed }); }
        if (q.a !== 'recv') throw Error('unexpected request');
        reads.push(Number(q.since));
        if (busy) return response({ ok: false, e: 'busy' });
        const start = Number(q.since);
        const m = inbox.slice(start, start + 50);
        return response({ ok: true, b: { up: { m, n: start + m.length, latest: inbox.length } } });
      };
    }, ['packets_zip.js', 'packets_mailbox_lite_turnin.js']);
    id('lite-endpoint').value = endpoint;
    id('lite-owner').value = 'lite1_testOnlyOwnerForLocalRoom';
    id('lite-target-page').value = 'packets-pathway.html';
    id('lite-start').click();
    await until(() => expect(id('lite-active-box').hidden).toBe(false));
    expect(id('lite-copy-kiosk-link').hidden).toBe(false);
    expect(id('lite-story-target').disabled).toBe(false);
    const link = new URL(id('lite-student-link').value, origin);
    expect(link.href).not.toContain('testOnlyOwner');
    const { roomKey } = room.parseStudentTurnInHash(link.hash);
    const addReturn = async n => {
      const text = JSON.stringify({
        kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'session-' + n, learner: 'Otter' + n,
        packet: { id: 'guided-reading-pathway', mode: 'practice' },
        items: [{ itemId: 'q', activity: 'pathway_step', word: 'hop', target: 'step_3:cvc', correct: true, firstTry: true, done: true, attempts: 1 }]
      });
      const v = await room.encryptBox(roomKey, { kind: 'packets-lite-return/1', id: 'sub-' + n.toString(16).padStart(16, '0'),
        sentAt: Date.now(), name: 'work.json', text });
      inbox.push([inbox.length + 1, { v }]);
    };
    for (let n = 1; n <= 52; n++) await addReturn(n);
    await addReturn(2);
    id('lite-check-now').click();
    id('lite-check-now').click();
    await until(() => expect(id('lite-received-count').textContent).toContain('52 received'));
    expect(reads).toEqual([0, 50]);
    expect(id('lite-received-list').children).toHaveLength(52);
    busy = true;
    id('lite-stop').click();
    await until(() => expect(id('lite-status').textContent).toContain('Final collection'));
    expect(closed).toBe(0);
    busy = false;
    await addReturn(53);
    id('lite-stop').click();
    await until(() => expect(id('lite-status').textContent).toContain('did not confirm closing'));
    expect(id('lite-active-box').hidden).toBe(false);
    expect(id('lite-received-count').textContent).toContain('53 received');
    confirmed = true;
    id('lite-stop').click();
    await until(() => expect(id('lite-active-box').hidden).toBe(true));
    expect(closed).toBe(2);
    let forwarded;
    let target;
    w.AlloPacketHandoff = { put: async file => { forwarded = file; } };
    w.open = () => ({ location: { replace(url) { target = url; } } });
    id('lite-open-received').click();
    await until(() => expect(target).toBe(origin + 'packets-results.html#import-results'));
    const zip = require('../packets_zip.js');
    const unpacked = zip.readZip(new Uint8Array(forwarded.bytes));
    expect(unpacked).toHaveLength(53);
    expect(unpacked.every(r => r.crcOk)).toBe(true);
    expect(new Set(unpacked.map(r => r.name)).size).toBe(53);
    expect((await reader.read(new TextDecoder().decode(unpacked[52].bytes))).sessions[0].learner).toBe('Otter53');
    inbox.length = 0;
    id('lite-start').click();
    await until(() => expect(d.querySelector('#lite-previous-rooms button')).toBeTruthy());
    d.querySelector('#lite-previous-rooms button').click();
    expect(zip.readZip(new Uint8Array(await files.at(-1).blob.arrayBuffer()))).toHaveLength(53);
  });
});

it('offers help without inventing a miss or showing the spelling in the independent prompt', async () => {
  const { d, id, files } = await page('packets-pathway.html', '#step=3&student=Otter1');
  const host = id('pw-stage-host');
  expect(host.querySelector('.pw-stimulus')).toBeNull();
  expect(host.querySelector('.pw-audio-row').textContent).not.toMatch(/hop/i);
  host.querySelector('[data-pw-help]').click();
  expect(host.querySelector('.pw-scaffold-box')).toBeTruthy();
  answer(d, false);
  id('pw-export-json').click();
  id('pw-export-csv').click();
  const result = JSON.parse(await files[0].blob.text());
  expect(result.items[0]).toMatchObject({ correct: true, firstTry: false, attempts: 1, helpLevel: 1 });
  expect(result.items[0].responsePhases).toEqual(['guided']);
  for (const { name, blob } of files) {
    const imported = await reader.read(await blob.text(), { name });
    expect(imported.sessions[0].summary).toMatchObject({ firstTry: 0, correct: 1, done: 1 });
    expect(imported.sessions[0].items[0]).toMatchObject({ responses: ['hop'], supports: 'clue_requested:1' });
  }
});

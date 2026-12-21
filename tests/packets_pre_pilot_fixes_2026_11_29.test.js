// 2026-11-29: fixes to the adaptive checks before the December pilot, on top of
// tests/packets_adaptive_checks_small_fixes_2026_11_29.test.js. One describe block per change.
// Ported from the cloud bundle (patches 0007 to 0010) onto the local work of the same day, with Aaron's choices:
// the word check result stays "About Tier N: <name> (likely Tier L to H)" with tierLow/tierHigh (local), and the one
// quick rule is 2.5 s from the end of the first playing of the word or prompt (or from the item appearing, if no
// playing ended). The Math Fluency and Maze directions tests of patch 0011 live in their own file.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
const cat = require('../packet_cat_builder.js');
const sc = require('../packet_sound_check_builder.js');
const reader = require('../packets_results_reader.js');
const read = (f) => readFileSync(f, 'utf8');
const pool = () => JSON.parse(read('packets_cat_pools/pool-01.json'));
const flush = async (n = 10) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const BANNED = /\b(test|tests|testing|assessment|assessments|probe|probes|norms?|normed|benchmarks?|at grade level|percentile|diagnos\w*|learners?)\b/i;
const visibleText = (html) => html.replace(/<head[\s\S]*?<\/head>/i, '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ');
const inlineScripts = (html) => [...html.matchAll(/<script(?![^>]*application\/json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);

// A student who answers by a fixed rule: right on words at or below the step, wrong above it.
function runCat(opts, rightUpTo) {
  const e = cat.createCatEngine(Object.assign({ pool: pool(), startTier: 3 }, opts));
  let c;
  let guard = 0;
  while ((c = e.currentItem()) && guard++ < 40) e.record({ correct: c.item.tier <= rightUpTo, ms: 1200 });
  return e;
}

const open = [];
afterEach(() => { while (open.length) { try { open.pop().window.close(); } catch (_) { /* closed */ } } });
function quietConsole() {
  const vc = new VirtualConsole();
  vc.on('jsdomError', () => {});
  return vc;
}

describe('Word check: the step with its likely range, theta kept for research only, and plain words about the voice', () => {
  it('the engine reports the likely range around the estimate (local tierLow/tierHigh, no second pair of fields)', () => {
    for (const mode of ['adult', 'student']) {
      for (const upTo of [1, 3, 5, 8]) {
        const s = runCat({ mode }, upTo).summary();
        expect(s.tierLow).toBeLessThanOrEqual(s.estimatedTier);
        expect(s.tierHigh).toBeGreaterThanOrEqual(s.estimatedTier);
        expect(s.tierLow).toBe(Math.min(s.estimatedTier, cat.nearestTierForTheta(s.theta - s.se).tier));
        expect(s.tierHigh).toBe(Math.max(s.estimatedTier, cat.nearestTierForTheta(s.theta + s.se).tier));
        expect(s).not.toHaveProperty('estimatedTierLow');
        expect(s).not.toHaveProperty('estimatedTierHigh');
      }
    }
  });

  it('both results files carry the range and say theta and se are for research, not a score', async () => {
    const s = runCat({ mode: 'adult' }, 4).summary();
    const files = cat.buildResultsFiles(s, { codeName: 'Bright Heron', durationMs: 60000 });
    const j = JSON.parse(files.jsonText);
    expect(j.score.tierLow).toBe(s.tierLow);
    expect(j.score.tierHigh).toBe(s.tierHigh);
    expect(j.score.thetaNote).toBe(cat.THETA_NOTE);
    expect(j.score.thetaNote).toMatch(/uncalibrated/);
    expect(j.score.thetaNote).toMatch(/not a score/);
    expect(j.score).not.toHaveProperty('estimatedTierLow');
    // The CSV keeps its name=value rows (#summary, #score) and names the note there too.
    const score = files.csvText.split('\r\n').find((line) => line.startsWith('"#score"'));
    expect(score).toContain('"tier_low=' + s.tierLow + '"');
    expect(score).toContain('"theta_note=' + cat.THETA_NOTE + '"');
    expect(files.csvText).toContain('"#summary"');
    const back = await reader.read(files.csvText, 'w.csv');
    expect(back.ok).toBe(true);
    expect(back.sessions[0].score.tierLow).toBe(s.tierLow);
  });

  it('no teacher screen shows theta or se: the page, the offline file and the one line they share', () => {
    const s = runCat({ mode: 'adult' }, 4).summary();
    expect(cat.tierLine(s)).not.toMatch(/theta|\bse\b|\d\.\d/i);
    expect(cat.tierNote(s)).not.toMatch(/theta|\bse\b/i);
    const js = read('packets-cat.js');
    expect(js).not.toMatch(/\.theta|\.se\b/);
    expect(js).toContain('api.tierLine(sum)');
    for (const mode of ['adult', 'student']) {
      const html = cat.buildOfflineHtml({ pool: pool(), startTier: 3, mode }).html;
      for (const src of inlineScripts(html)) expect(() => new Function(src)).not.toThrow();
      expect(html).toContain('CAT.tierLine(s)');
      expect(html).not.toMatch(/textContent=[^;]*\.theta/);
      expect(html).not.toContain('Estimated reading step');
      expect(visibleText(html)).not.toMatch(BANNED);
    }
  });

  it('the page calls the voice a computer voice and uses no testing words', () => {
    const js = read('packets-cat.js');
    expect(js).not.toContain('Estimated step');
    const html = read('packets-cat.html');
    expect(html).not.toMatch(/recorded word/i);
    expect(html).toContain('computer voice');
    expect(js).not.toMatch(/recorded words/);
    // The same rule the Sound Skills page has: no testing words in what the teacher reads.
    // Exclude only the shared top-menu link to the RTI studies page (all page copy stays strict).
    expect(visibleText(html.replace('<a href="packets-rti.html">RTI studies and local norms</a>', ''))).not.toMatch(BANNED);
  });

  it('on the page, the done screen shows the step and its range after a run, and no theta', async () => {
    const dom = new JSDOM(read('packets-cat.html'), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/packets-cat.html', virtualConsole: quietConsole() });
    open.push(dom);
    const w = dom.window;
    w.URL.createObjectURL = () => 'blob:test';
    w.URL.revokeObjectURL = () => {};
    w.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
    w.HTMLMediaElement.prototype.pause = function () {};
    w.fetch = (url) => { let t; try { t = read(String(url)); } catch (_) { return Promise.resolve({ ok: false, status: 404 }); } return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(JSON.parse(t)), text: () => Promise.resolve(t) }); };
    for (const f of ['packet_cat_builder.js', 'packets-cat.js']) w.eval(read(f));
    w.document.querySelector('input[name="cat-mode"][value="adult"]').checked = true;
    await flush();
    const $ = (id) => w.document.getElementById(id);
    $('cat-adj').value = $('cat-adj').options[1].value;
    $('cat-animal').value = $('cat-animal').options[1].value;
    $('cat-begin').click();
    await flush();
    for (let i = 0; i < 40 && !$('cat-run').hidden; i++) $(i % 2 ? 'cat-btn-quick' : 'cat-btn-missed').click();
    expect($('cat-done').hidden).toBe(false);
    expect($('cat-done-lead').textContent).toMatch(/About Step \d: /);
    expect($('cat-done').textContent).not.toMatch(/theta/i);
  });
});

describe('Word check: answer order differs by student, and the next word varies', () => {
  const slotsFor = (salt) => pool().items.map((it) => cat.orderedChoices(it, salt).indexOf(it.word));

  it('each session gets its own answer order, kept the same within the session', () => {
    const a = slotsFor('111');
    const b = slotsFor('222');
    expect(a).not.toEqual(b);
    expect(slotsFor('111')).toEqual(a);
    const e = cat.createCatEngine({ pool: pool(), mode: 'student', startTier: 3, choiceSalt: 'abc' });
    const c1 = e.currentItem();
    expect(e.currentItem().choices).toEqual(c1.choices);
    expect(c1.choices).toEqual(cat.orderedChoices(c1.item, 'abc'));
  });

  it('across students, the right answer lands in every slot', () => {
    const word = pool().items[10];
    const seen = new Set();
    for (let s = 0; s < 40; s++) seen.add(cat.orderedChoices(word, 's' + s).indexOf(word.word));
    expect(seen.size).toBe(4);
  });

  it('the session order keeps the even answer positions: each place about a quarter, in a session and over many', () => {
    // Over 200 sessions of one pool.
    const all = [0, 0, 0, 0];
    for (let s = 0; s < 200; s++) slotsFor('session' + s).forEach((slot) => all[slot]++);
    const total = all.reduce((x, y) => x + y, 0);
    for (const n of all) {
      expect(n / total, String(all)).toBeGreaterThan(0.22);
      expect(n / total, String(all)).toBeLessThan(0.28);
    }
    // Inside one session the 96 words are not stacked in one place, and the place does not follow a short cycle.
    for (let s = 0; s < 20; s++) {
      const slots = slotsFor('one' + s);
      const per = [0, 0, 0, 0];
      slots.forEach((slot) => per[slot]++);
      expect(Math.max(...per), String(per)).toBeLessThan(40);
      const repeatsEvery4 = slots.slice(4).filter((slot, i) => slot === slots[i]).length;
      expect(repeatsEvery4, 'period-4 cue').toBeLessThan(45);
    }
    // No salt: the fixed order of before (the order the local check of even places measures).
    expect(pool().items.map((it) => cat.orderedChoices(it))).toEqual(pool().items.map((it) => cat.orderedChoices(it, '')));
  });

  it('the next word is one of the 3 best-fitting words, and topK 1 keeps the old rule', () => {
    const firsts = new Set();
    for (let s = 0; s < 30; s++) {
      let n = s;
      const rng = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
      firsts.add(cat.createCatEngine({ pool: pool(), mode: 'adult', startTier: 3, rng }).currentItem().item.id);
    }
    expect(firsts.size).toBeGreaterThan(1);
    expect(firsts.size).toBeLessThanOrEqual(3);
    const one = new Set();
    for (let s = 0; s < 10; s++) one.add(cat.createCatEngine({ pool: pool(), mode: 'adult', startTier: 3, topK: 1 }).currentItem().item.id);
    expect(one.size).toBe(1);
    for (const id of firsts) expect(id).toMatch(/-T3-/);
  });

  it('the offline file runs the same engine, so it picks and orders the same way, and parses', () => {
    const html = cat.buildOfflineHtml({ pool: pool(), startTier: 3, mode: 'student' }).html;
    for (const s of inlineScripts(html)) expect(() => new Function(s)).not.toThrow();
    expect(html).toContain('var DEFAULT_TOP_K=3;');
    expect(html).toContain('orderedChoices(curItem, choiceSalt)');
    expect(html).toContain('function secureRandom()');
  });
});

// Load a check page in JSDOM with audio stubbed. Audio elements are kept so a test can fire 'ended',
// and every saved file's text is kept so a test can read the results.
async function loadPage(htmlFile, scripts, setup) {
  const dom = new JSDOM(read(htmlFile), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/' + htmlFile, virtualConsole: quietConsole() });
  open.push(dom);
  const w = dom.window;
  const audios = [];
  const saved = [];
  w.URL.createObjectURL = () => 'blob:test';
  w.URL.revokeObjectURL = () => {};
  w.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = function () {};
  w.Audio = function () { const a = w.document.createElement('audio'); audios.push(a); return a; };
  const RealBlob = w.Blob;
  w.Blob = function (parts, opts) { saved.push(parts.map(String).join('')); return new RealBlob(parts, opts); };
  w.HTMLAnchorElement.prototype.click = function () {};
  w.fetch = (url) => { let t; try { t = read(String(url)); } catch (_) { return Promise.resolve({ ok: false, status: 404 }); } return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(JSON.parse(t)), text: () => Promise.resolve(t) }); };
  if (setup) setup(w);
  for (const f of scripts) w.eval(read(f));
  await flush();
  return { w, $: (id) => w.document.getElementById(id), audios, saved };
}

describe('Pilot logging: replays, slower audio, time after the audio, engine version and real times', () => {
  it('the word check engine keeps per-word replays, slower audio, time after the audio and when it was shown', () => {
    const e = cat.createCatEngine({ pool: pool(), mode: 'student', startTier: 3 });
    const shown = Date.UTC(2026, 11, 2, 15, 0, 0);
    e.record({ correct: true, ms: 2400, replays: 2, slowAudio: true, msAfterAudio: 812.4, shownAt: shown });
    e.record({ correct: false, ms: 900 });
    const s = e.summary();
    expect(s.engineVersion).toBe(cat.ENGINE_VERSION);
    expect(s.history[0]).toMatchObject({ replays: 2, slowAudio: true, msAfterAudio: 812, shownAt: shown });
    expect(s.history[1]).toMatchObject({ replays: 0, slowAudio: false, msAfterAudio: null, shownAt: null });
    const files = cat.buildResultsFiles(s, { codeName: 'Bright Heron', startedAtMs: shown - 5000, now: new Date(shown + 55000) });
    const j = JSON.parse(files.jsonText);
    expect(j.engineVersion).toBe(cat.ENGINE_VERSION);
    expect(j.score.engineVersion).toBe(cat.ENGINE_VERSION);
    expect(j.items[0]).toMatchObject({ replays: 2, slowAudio: true, msAfterAudio: 812, shownAt: new Date(shown).toISOString() });
    expect(j.items[1].msAfterAudio).toBeNull();
    expect(files.csvText).toContain('replays=2;slow_audio=1;ms_after_audio=812');
    // The CSV format stays the local one: name=value cells in #summary and #score rows.
    expect(files.csvText).toContain('"engine_version=' + cat.ENGINE_VERSION + '"');
    expect(files.csvText).not.toContain('"summary","score"');
    // Real start and end times, not the end time minus a rounded duration.
    expect(j.startedAt).toBe(new Date(shown - 5000).toISOString());
    expect(j.finishedAt).toBe(new Date(shown + 55000).toISOString());
    expect(j.durationMs).toBe(60000);
  });

  it('the Sound Skills results start before they finish, and local times use the device clock, not a fixed -05:00', () => {
    const e = sc.createAdaptiveEngine({ form: 'A', startLevel: 3, mode: 'student' });
    e.record({ correct: true, ms: 1500, replays: 1, msAfterAudio: 600, shownAt: 1764000000000 });
    e.record({ correct: true, ms: 1600 });
    e.undo();
    const s = e.summary();
    expect(s.engineVersion).toBe(sc.ENGINE_VERSION);
    expect(s.history[0]).toMatchObject({ replays: 1, msAfterAudio: 600, shownAt: 1764000000000 });
    const now = new Date(Date.UTC(2026, 11, 2, 18, 30, 0));
    const files = sc.buildResultsFiles(s, { codeName: 'Calm Otter', startedAtMs: now.getTime() - 90000, now });
    const j = JSON.parse(files.jsonText);
    expect(j.startedAt).toBe(new Date(now.getTime() - 90000).toISOString());
    expect(j.finishedAt).toBe(now.toISOString());
    expect(j.startedAt).not.toBe(j.finishedAt);
    const off = -now.getTimezoneOffset();
    const tz = (off >= 0 ? '+' : '-') + String(Math.floor(Math.abs(off) / 60)).padStart(2, '0') + ':' + String(Math.abs(off) % 60).padStart(2, '0');
    expect(j.finishedLocal.endsWith(tz)).toBe(true);
    expect(j.startedLocal.endsWith(tz)).toBe(true);
    expect(j.startedLocal).not.toBe(j.finishedLocal);
    expect(j.engineVersion).toBe(sc.ENGINE_VERSION);
    expect(j.items[0]).toMatchObject({ replays: 1, msAfterAudio: 600 });
    expect(files.csvText).toContain('replays=1;ms_after_audio=600');
    expect(files.csvText).toContain('"#score"');
    expect(read('packet_sound_check_builder.js')).not.toContain("'-05:00'");
  });

  it('both offline files log the same fields and still parse', () => {
    const catHtml = cat.buildOfflineHtml({ pool: pool(), startTier: 3, mode: 'student' }).html;
    const scOut = sc.buildOfflineHtml({ form: 'A', mode: 'student' });
    const scHtml = scOut.html || scOut;
    for (const html of [catHtml, scHtml]) {
      for (const s of inlineScripts(html)) expect(() => new Function(s)).not.toThrow();
      expect(html).toContain('function itLog(e){e.replays=itRep;');
      expect(html).toContain('ms_after_audio=');
    }
    // The word check file carries the module's own results writer (startedAtMs is passed to it).
    expect(catHtml).toContain('startedAtMs:startedAt');
    expect(catHtml).toContain('slow_audio=1');
    expect(catHtml).toContain('var ENGINE_VERSION="' + cat.ENGINE_VERSION + '";');
    // The Sound Skills file keeps its own short writer.
    expect(scHtml).toContain('engineVersion:CFG.engineVersion');
    expect(scHtml).toContain('st=new Date(Math.min(startedAt||now.getTime(),now.getTime()))');
    expect(scHtml).toContain('"engineVersion":"' + sc.ENGINE_VERSION + '"');
  });

  it('on the word check page, a student run saves replays and time after the audio for each word', async () => {
    const { w, $, audios, saved } = await loadPage('packets-cat.html', ['packet_cat_builder.js', 'packets-cat.js'], (win) => {
      win.document.querySelector('input[name="cat-mode"][value="student"]').checked = true;
    });
    $('cat-adj').value = $('cat-adj').options[1].value;
    $('cat-animal').value = $('cat-animal').options[1].value;
    $('cat-begin').click();
    await flush();
    $('cat-skip-warm').click();
    // Word 1: the clip ends, the student hears it again, it ends again, then they answer.
    expect(audios.length).toBe(1);
    audios[0].dispatchEvent(new w.Event('ended'));
    $('cat-play').click();
    audios[0].dispatchEvent(new w.Event('ended'));
    w.document.querySelector('[data-cat-choice="1"]').click();
    // Word 2: answered while the clip is still playing.
    w.document.querySelector('[data-cat-choice="1"]').click();
    for (let i = 0; i < 40 && !$('cat-run').hidden; i++) w.document.querySelector('[data-cat-choice="1"]').click();
    expect($('cat-done').hidden).toBe(false);
    $('cat-save-json').click();
    const j = JSON.parse(saved.find((t) => t.includes('"alloflow-take-home-result"')));
    expect(j.items[0].replays).toBe(1);
    expect(j.items[0].msAfterAudio).toBeGreaterThanOrEqual(0);
    expect(j.items[1]).toMatchObject({ replays: 0, msAfterAudio: 0 });
    expect(j.items[0].shownAt).toMatch(/^\d{4}-\d\d-\d\dT/);
    expect(j.engineVersion).toBe(cat.ENGINE_VERSION);
    expect(Date.parse(j.finishedAt)).toBeGreaterThanOrEqual(Date.parse(j.startedAt));
  });
});

describe('One quick rule for both checks: 2.5 seconds from the end of the first playing', () => {
  it('both engines use the same rule, timed from the end of the audio when there was audio', () => {
    for (const api of [cat, sc]) {
      expect(api.AUTO_MS).toBe(2500);
      expect(api.NO_AUDIO_MS).toBe(2500);
      expect(api.isQuick(4000, 1500)).toBe(true); // a long clip, answered 1.5 s after it ended
      expect(api.isQuick(1800, 2400)).toBe(true);
      expect(api.isQuick(1800, 2600)).toBe(false);
      expect(api.isQuick(2400, null)).toBe(true); // no audio finished: counted from when it was shown
      expect(api.isQuick(2600, null)).toBe(false);
      expect(api.isQuick(4000, 0)).toBe(true); // answered while it was still playing
    }
    const e = cat.createCatEngine({ pool: pool(), mode: 'student', startTier: 3 });
    e.record({ correct: true, ms: 4200, msAfterAudio: 1400 });
    e.record({ correct: true, ms: 1900, msAfterAudio: 2700 });
    e.record({ correct: false, ms: 500, msAfterAudio: 100 });
    expect(e.summary().history.map((h) => h.automatic)).toEqual([true, false, false]);
    const s = sc.createAdaptiveEngine({ form: 'A', startLevel: 3, mode: 'student' });
    s.record({ correct: true, ms: 4200, msAfterAudio: 1400 });
    s.record({ correct: true, ms: 2400 });
    s.record({ correct: true, ms: 2700 });
    expect(s.summary().history.map((h) => h.automatic)).toEqual([true, true, false]);
  });

  it('the offline files use the same rule, and the student taps no longer set their own cut-off', () => {
    const catHtml = cat.buildOfflineHtml({ pool: pool(), startTier: 3, mode: 'adult' }).html;
    const scOut = sc.buildOfflineHtml({ form: 'A', mode: 'adult' });
    const scHtml = scOut.html || scOut;
    // The word check file runs the module's engine itself, isQuick included.
    expect(catHtml).toContain('function isQuick(ms, msAfterAudio)');
    expect(catHtml).toContain('var AUTO_MS=2500;var NO_AUDIO_MS=2500;');
    expect(scHtml).toContain('(ma!=null?ma<=CFG.autoMs:ms<=CFG.noAudioMs)');
    expect(scHtml).toContain('"autoMs":2500');
    expect(scHtml).toContain('"noAudioMs":2500');
    for (const html of [catHtml, scHtml]) {
      expect(html).not.toContain('ms<=2500');
      expect(html).not.toMatch(/automatic:opt===/);
      expect(html).toContain('Quick (< 2.5 s) [1]');
      expect(html).toContain('Slow (2.5+ s) [2]');
      expect(html).toContain('(s>=2.5?" (2.5+ s)":"")');
      expect(html).not.toContain('(2+ s)');
    }
  });

  it('the pages show the same rule in their buttons and words', () => {
    const catHtml = read('packets-cat.html');
    const scHtml = read('packets-sound-check.html');
    for (const html of [catHtml, scHtml]) {
      expect(html).toContain('Quick (&lt; 2.5 s) [1]');
      expect(html).toContain('Slow (2.5+ s) [2]');
      expect(html).not.toContain('Quick (&lt; 2 s)');
      expect(html).not.toContain('(2+ s)');
    }
    expect(catHtml).toContain('within 2.5 seconds of the end of the word counts as quick');
    expect(scHtml).toContain('within 2.5 seconds of the end of the spoken prompt counts as quick');
    expect(scHtml).toContain('2.5-second rule');
    const catJs = read('packets-cat.js');
    const scJs = read('packets-sound-check.js');
    expect(scJs).not.toContain('<= 2500');
    expect(scJs).toContain('quick, under 2.5 seconds');
    for (const js of [catJs, scJs]) {
      expect(js).not.toMatch(/automatic: choice ===/);
      expect(js).toContain("(s >= 2.5 ? ' (2.5+ s)' : '')");
    }
  });

  it('on the word check page, the time runs from the end of the first playing: 1 s after a long word is quick', async () => {
    const { w, $, audios, saved } = await loadPage('packets-cat.html', ['packet_cat_builder.js', 'packets-cat.js'], (win) => {
      win.document.querySelector('input[name="cat-mode"][value="student"]').checked = true;
    });
    let clock = 1_800_000_000_000;
    w.Date.now = () => clock;
    $('cat-adj').value = $('cat-adj').options[1].value;
    $('cat-animal').value = $('cat-animal').options[1].value;
    $('cat-begin').click();
    await flush();
    $('cat-skip-warm').click();
    // The right answer is the word whose audio is playing now.
    const byAudio = new Map(pool().items.map((it) => [it.audio, it.word]));
    const pickRight = () => [...w.document.querySelectorAll('[data-cat-choice]')].filter((b) => b.textContent === byAudio.get(audios[0].getAttribute('src') || audios[0].src));
    const shownAt = clock;
    // Word 1 plays for 3 s, then the student picks 1 s later: 1 s from the end, 4 s from showing.
    clock += 3000;
    audios[0].dispatchEvent(new w.Event('ended'));
    clock += 1000;
    pickRight()[0].click();
    // Word 2 plays for 1 s, then the student waits 2.6 s: slow.
    clock += 1000;
    audios[0].dispatchEvent(new w.Event('ended'));
    clock += 2600;
    pickRight()[0].click();
    // Word 3: answered while the clip is still playing.
    clock += 500;
    pickRight()[0].click();
    for (let i = 0; i < 40 && !$('cat-run').hidden; i++) { clock += 500; pickRight()[0].click(); }
    $('cat-save-json').click();
    const j = JSON.parse(saved.find((t) => t.includes('"alloflow-take-home-result"')));
    expect(j.items[0]).toMatchObject({ ms: 1000, msAfterAudio: 1000, correct: true, shownAt: new Date(shownAt).toISOString() });
    expect(j.items[0].supports.automatic).toBe(1);
    expect(j.items[0].flag).toBe('');
    expect(j.items[1]).toMatchObject({ ms: 2600, msAfterAudio: 2600, correct: true, flag: 'slow' });
    expect(j.items[2]).toMatchObject({ msAfterAudio: 0, correct: true });
    expect(j.items[2].supports.automatic).toBe(1);
  });
});

// Adaptive Word Reading Check, 2026-11-29: the result is shown as an estimate with its likely range, the
// starting step does not move the score, a student who misses the easiest words is not kept going, a word
// that does not play says so, the recordings play everywhere (MP3), and the downloaded file runs the SAME
// engine these tests exercise.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const cat = require('../packet_cat_builder.js');
const reader = require('../packets_results_reader.js');
const V = require('../packets_verify_core.js');
const pools = require('../dev-tools/build_packets_cat_pools.cjs');
const read = (f) => readFileSync(f, 'utf8');
const pool = (n) => JSON.parse(read(`packets_cat_pools/pool-${String(n).padStart(2, '0')}.json`));

// A student who reads every word up to a tier and misses the rest.
function run(p, opts, upTo) {
  const eng = cat.createCatEngine({ pool: p, ...opts });
  while (eng.currentItem()) {
    const c = eng.currentItem();
    eng.record({ correct: c.tier <= upTo, ms: 1200 });
  }
  return eng.summary();
}

describe('Adaptive Word Reading Check: honest results (2026-11-29)', () => {
  it('reports the same step wherever the teacher started the check', () => {
    for (const mode of ['student', 'adult']) {
      for (const upTo of [1, 4, 8]) {
        const tiers = [1, 3, 5, 8].map((startTier) => run(pool(1), { startTier, mode }, upTo).estimatedTier);
        expect(Math.max(...tiers) - Math.min(...tiers), `${mode}, reads to tier ${upTo}: ${tiers}`).toBeLessThanOrEqual(1);
      }
    }
    // A strong reader started at the lowest step still comes out at the top, and the reverse.
    expect(run(pool(2), { startTier: 1, mode: 'adult' }, 8).estimatedTier).toBe(8);
    expect(run(pool(2), { startTier: 8, mode: 'adult' }, 0).estimatedTier).toBe(1);

    // The same with students who answer by chance the way the model says (a fixed seed, so it repeats).
    // Before 2026-11-29 the starting step was the centre of the score: a Tier 8 reader started at Tier 1 was
    // placed in Tier 8 about 16 times in 100, and a Tier 1 reader started at Tier 8 in Tier 1 about 20 in 100.
    let seed = 20261129;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const share = (theta, startTier, wantTier) => {
      let hit = 0;
      const N = 300;
      for (let k = 0; k < N; k++) {
        const eng = cat.createCatEngine({ pool: pool(1 + (k % 10)), startTier, mode: 'student' });
        while (eng.currentItem()) eng.record({ correct: rnd() < cat.probCorrect(theta, eng.currentItem().item.b, cat.STUDENT_GUESSING), ms: 1200 });
        if (eng.summary().estimatedTier === wantTier) hit++;
      }
      return hit / N;
    };
    // 2026-11-29 reporting cap: a Tier 8 reader started at Tier 1 reaches Tier 8 words only in the last few words, and
    // is no longer reported as Tier 8 without reading a Tier 8 word right (about 39 in 100 here, was about 50; the
    // rest are reported as Tier 7). See packets_cat_report_cap_2026_11_29.test.js.
    expect(share(2.2, 1, 8)).toBeGreaterThan(0.3);
    expect(share(-2.2, 8, 1)).toBeGreaterThan(0.4);
  });

  it('gives a likely range around the estimate and says it in one line', () => {
    const sum = run(pool(1), { startTier: 3, mode: 'student' }, 4);
    expect(sum.tierLow).toBeLessThanOrEqual(sum.estimatedTier);
    expect(sum.tierHigh).toBeGreaterThanOrEqual(sum.estimatedTier);
    expect(sum.tierHigh - sum.tierLow).toBeGreaterThanOrEqual(1);
    expect(cat.tierLine(sum)).toBe(`About Step ${sum.estimatedTier}: ${sum.estimatedTierInfo.name} (likely Step ${sum.tierLow} to ${sum.tierHigh})`);
    expect(cat.tierNote(sum)).toContain('estimate');
    // One step only when the range is one step wide: no "likely 1 to 1".
    const floor = run(pool(1), { startTier: 3, mode: 'adult' }, 0);
    expect(cat.tierLine(floor)).toBe('About Step 1: Short vowel CVC words');
  });

  it('stops after six words when the easiest words are missed, and not for a student who is reading them', () => {
    const none = run(pool(3), { startTier: 3, mode: 'adult' }, 0);
    expect(none.stopReason).toBe('floor_reached');
    expect(none.floorReached).toBe(true);
    expect(none.itemsGiven).toBe(6);
    expect(cat.tierNote(none)).toContain('stopped early because the easiest words were missed');
    // Started far too high: the check comes down to the lowest step before it may stop.
    const high = cat.createCatEngine({ pool: pool(3), startTier: 8, mode: 'adult' });
    const seen = [];
    while (high.currentItem()) { seen.push(high.currentItem().tier); high.record({ correct: false, ms: 900 }); }
    expect(high.summary().stopReason).toBe('floor_reached');
    expect(seen.slice(-5).filter((t) => t === 1).length).toBeGreaterThanOrEqual(3);
    // Reads tier 1 words: never stopped for the floor.
    const some = run(pool(3), { startTier: 3, mode: 'adult' }, 1);
    expect(some.stopReason).not.toBe('floor_reached');
    expect(some.itemsGiven).toBeGreaterThanOrEqual(12);
    // A stop for the floor is a finished check, not one ended by hand.
    expect(cat.buildResultsFiles(none, { codeName: 'Amber Otter' }).json.score.completion).toBe('complete');
  });

  it('puts the right answer in each of the four places about equally often', () => {
    const slots = [0, 0, 0, 0];
    for (let n = 1; n <= 10; n++) for (const it of pool(n).items) slots[cat.orderedChoices(it).indexOf(it.word)]++;
    expect(slots.reduce((a, b) => a + b, 0)).toBe(960);
    for (const count of slots) {
      expect(count / 960, `places: ${slots}`).toBeGreaterThan(0.2);
      expect(count / 960, `places: ${slots}`).toBeLessThan(0.3);
    }
  });

  it('stores every recording as MP3, and the pool files match their builder', () => {
    const built = pools.buildPools({ checkOnly: true });
    expect(built.problems).toEqual([]);
    for (const [file, expected] of built.outputs.entries()) {
      expect(read(`packets_cat_pools/${file}`) === expected, `${file} differs from what the builder makes`).toBe(true);
    }
    const p1 = pool(1);
    expect(p1.audioFormat).toBe('audio/mpeg');
    expect(p1.audioSourceSha256).toMatch(/^[0-9a-f]{64}$/);
    for (const it of p1.items) expect(it.audio.startsWith('data:audio/mpeg;base64,')).toBe(true);
    // The wrong answers set by hand for "just" survive a rebuild.
    expect(p1.items.find((it) => it.word === 'just').choices).toEqual(['just', 'jug', 'jut', 'jump']);
  });

  it('writes a CSV that Add up results reads with its score, range, way of giving and sound notes', async () => {
    const sum = run(pool(1), { startTier: 3, mode: 'student' }, 4);
    const files = cat.buildResultsFiles(sum, { codeName: 'Amber Otter', audioFailures: 2, slowAudioUsed: true });
    expect(files.csvText).toContain('"#score"');
    expect(files.csvText).not.toContain('"summary","score"');
    for (const [text, name] of [[files.csvText, files.csvName], [files.jsonText, files.jsonName]]) {
      const parsed = await reader.read(text, name);
      expect(parsed.ok, name).toBe(true);
      const s = parsed.sessions[0];
      expect(s.value, name).toBe(sum.estimatedTier);
      expect(s.score.tierLow, name).toBe(sum.tierLow);
      expect(s.score.tierHigh, name).toBe(sum.tierHigh);
      expect(s.score.teachNextTier, name).toBe(sum.teachNext.tier);
      expect(s.score.deliveryMode, name).toBe('student');
      expect(s.score.audioFailures, name).toBe(2);
      expect(s.flags, name).toContain('cat_sound_failed');
      expect(s.flags, name).toContain('cat_slow_audio');
      expect(s.flags, name).not.toContain('no_score_line');
    }
    const floor = cat.buildResultsFiles(run(pool(1), { startTier: 3, mode: 'adult' }, 0), { codeName: 'Dawn Heron' });
    const fs0 = (await reader.read(floor.csvText, floor.csvName)).sessions[0];
    expect(fs0.flags).toContain('cat_floor');
    expect(fs0.score.deliveryMode).toBe('adult');
    // An older file (no range in it) still gets a range, worked out from its estimate.
    const old = JSON.parse(files.jsonText);
    delete old.score.tierLow; delete old.score.tierHigh;
    const os0 = (await reader.read(JSON.stringify(old), 'old.json')).sessions[0];
    expect(os0.score.tierLow).toBeLessThanOrEqual(os0.value);
    expect(os0.score.tierHigh).toBeGreaterThanOrEqual(os0.value);
    // The reader's eight difficulties are the builder's.
    const rs = read('packets_results_reader.js');
    expect(rs).toContain(`var CAT_TIER_B = [${cat.TIERS.map((t) => t.b).join(', ')}];`);
    // The results page never shows a bare tier, uses Decoding Step to separate from MTSS tiers, and has words for the notes.
    const page = read('packets-results.js');
    expect(page).toContain("'About Decoding Step ' + s.value + ' of 8'");
    expect(page).not.toContain("return 'Tier ' + s.value + ' of 8'");
    for (const flag of ['cat_sound_failed', 'cat_slow_audio', 'cat_floor', 'after_review']) expect(page).toContain(flag + ':');
  });

  it('runs the one tested engine inside the downloaded file, from Start to the saved results', async () => {
    const p = pool(4);
    const off = cat.buildOfflineHtml({ pool: p, startTier: 3, mode: 'student', homeLang: 'es', studentCode: 'Amber Otter' });
    expect(V.verifyPacket(off.html).result).toBe('closed');
    // No second, hand-copied engine: the file holds the module's own functions.
    expect(off.html).toContain('function createCatEngine(opts)');
    expect(off.html).toContain('function buildResultsFiles(sum, opts)');
    expect(off.html).not.toContain('function mkEng(');
    expect(cat.engineEmbedSource()).not.toMatch(/^\s*\/\//m);

    const played = [];
    let failNext = null;
    // 2026-11-29 (bundle 0008): the next word is picked at random among the 3 best and the answer order has a
    // per-session salt. The file and the reference engine draw from the same fixed sequence, so they take one path.
    const seq = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed; };
    const fileDraw = seq(77);
    const refDraw = seq(77);
    const dom = new JSDOM(off.html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      beforeParse(win) {
        Object.defineProperty(win, 'crypto', { configurable: true, value: { getRandomValues(a) { a[0] = fileDraw(); return a; } } });
        win.Audio = function () {
          this.pause = () => {};
          this.play = () => {
            played.push(this.src.slice(0, 22));
            if (failNext) { const err = new Error('no'); err.name = failNext; failNext = null; return Promise.reject(err); }
            return Promise.resolve();
          };
        };
        win.URL.createObjectURL = () => 'blob:x';
        win.URL.revokeObjectURL = () => {};
      },
    });
    const win = dom.window, doc = win.document;
    const $ = (id) => doc.getElementById(id);
    const tick = () => new Promise((r) => setTimeout(r, 0));
    const saved = [];
    const anchorClick = win.HTMLAnchorElement.prototype.click;
    win.HTMLAnchorElement.prototype.click = function () { if (this.download) saved.push(this.download); else anchorClick.call(this); };

    $('b-start').click();
    expect($('s-run').hidden).toBe(false);
    expect(played[0]).toBe('data:audio/mpeg;base64');
    // The sound check: the right word goes on to the scored words.
    expect($('r-head').textContent).toContain('Audio check');
    const warm = cat.createCatEngine({ pool: p, startTier: 3, mode: 'student' }).warmupItem().item.word;
    [...doc.querySelectorAll('#r-choices button')].find((b) => b.textContent === warm).click();
    expect($('r-head').textContent).toBe('Word 1 of up to 18');
    expect($('r-sound').hidden).toBe(true);

    // A word that does not play says so, in English and the home language; a clip cut off by the next one does not.
    failNext = 'NotSupportedError';
    $('b-play').click();
    await tick();
    expect($('r-sound').hidden).toBe(false);
    expect($('r-sound').textContent).toContain(cat.NO_SOUND_TEXT);
    expect($('r-sound').textContent).toContain(cat.bilingualPack('es').noSound);
    $('b-play').click();
    await tick();
    expect($('r-sound').hidden).toBe(true);
    failNext = 'AbortError';
    $('b-play').click();
    await tick();
    expect($('r-sound').hidden).toBe(true);

    // Answer as the reference engine is answered (right up to tier 4): the file must take the same path.
    const ref = cat.createCatEngine({ pool: p, startTier: 3, mode: 'student', rng: () => refDraw() / 4294967296 });
    let guard = 0;
    while (!$('s-run').hidden && guard++ < 40) {
      const c = ref.currentItem();
      expect($('r-head').textContent).toBe(`Word ${c.itemNumber} of up to ${c.maxItems}`);
      const buttons = [...doc.querySelectorAll('#r-choices button')];
      expect(buttons.map((b) => b.textContent)).toEqual(c.choices);
      const ok = c.tier <= 4;
      ref.record({ correct: ok, ms: 100 });
      buttons.find((b) => (b.textContent === c.item.word) === ok).click();
    }
    const want = ref.summary();
    expect($('s-done').hidden).toBe(false);
    expect($('d-lead').textContent).toContain(cat.tierLine(want));
    expect($('d-lead').textContent).toContain(`${want.totalRight} of ${want.itemsGiven} right`);
    expect($('d-note').textContent).toBe(cat.tierNote(want));

    $('b-csv').click();
    expect(saved[0]).toMatch(/^Word-Reading-CAT-pool-04__Amber-Otter__.*\.csv$/);
    await dom.window.close();
  });

  it('counts the time on a word from the end of its first playing in student mode, so hearing it is not held against "quick"', async () => {
    const p = pool(6);
    const run = async (mode) => {
      const off = cat.buildOfflineHtml({ pool: p, startTier: 3, mode, studentCode: 'Amber Otter' });
      let now = 1000000;
      // 2026-11-29 (bundle 0008): the first word is one of the 3 best, at random; the file and the reference
      // engine below draw from the same fixed sequence.
      let seed = 4242;
      const draw = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed; };
      let refSeed = 4242;
      const refDraw = () => { refSeed = (Math.imul(refSeed, 1664525) + 1013904223) >>> 0; return refSeed / 4294967296; };
      const audios = [];
      const saved = [];
      const dom = new JSDOM(off.html, {
        runScripts: 'dangerously',
        pretendToBeVisual: true,
        beforeParse(win) {
          win.Date.now = () => now;
          Object.defineProperty(win, 'crypto', { configurable: true, value: { getRandomValues(a) { a[0] = draw(); return a; } } });
          win.Audio = function () { audios.push(this); this.pause = () => {}; this.play = () => Promise.resolve(); };
          const blobs = new Map();
          win.Blob = function (parts) { this.text = parts.join(''); };
          win.URL.createObjectURL = (b) => { const u = 'blob:' + blobs.size; blobs.set(u, b.text); return u; };
          win.URL.revokeObjectURL = () => {};
          win.__blobs = blobs;
        },
      });
      const win = dom.window, doc = win.document;
      const $ = (id) => doc.getElementById(id);
      win.HTMLAnchorElement.prototype.click = function () { if (this.download) saved.push(win.__blobs.get(this.href)); };
      $('b-start').click();
      if (mode === 'student') $('b-skip-warm').click();
      const first = cat.createCatEngine({ pool: p, startTier: 3, mode, rng: refDraw }).currentItem().item.word;
      // The word is drawn at 0 s, has been heard by 1.2 s, and is answered at 3.0 s.
      now += 1200;
      if (mode === 'student') {
        expect(audios).toHaveLength(1);
        audios[0].onended();
        // A second "ended" (a replay) does not move the start again.
        now += 900;
        audios[0].onended();
        now += 900;
        [...doc.querySelectorAll('#r-choices button')].find((b) => b.textContent === first).click();
      } else {
        now += 1800;
        $('b-quick').click();
      }
      $('b-stop').click();
      // 2026-11-29 (bundle 0005): in student mode an adult presses Stop a second time to end.
      if (mode === 'student') { now += 1000; $('b-stop').click(); }
      $('b-json').click();
      const item = JSON.parse(saved[0]).items[0];
      await dom.window.close();
      return item;
    };
    const student = await run('student');
    expect(student.correct).toBe(true);
    expect(student.ms).toBe(1800);            // 3.0 s after it was drawn, 1.8 s after it was heard
    expect(student.supports.automatic).toBe(1);
    // With an adult, the word is shown, not played: the time is from the word being shown, as before.
    const adult = await run('adult');
    expect(adult.ms).toBe(3000);
    // The live page does the same.
    const js = read('packets-cat.js');
    expect(js).toContain("endHook = currentMode === 'student' ? function () { itemStartedAt = Date.now(); firstEndAt = itemStartedAt; } : null;");
    // 2026-12-13 (311a3ff572): the same handler is now the named finishEnded, which the audio watchdog also calls.
    expect(js).toContain('activeAudio.onended = finishEnded;');
    expect(js).toMatch(/var finishEnded = function \(\) \{\s*if \(gen !== playGen\) return;\s*clearAudioWatchdog\(\);\s*audioPlaying = false;\s*if \(!endHook\) \{ renderTimerDisplay\(\); return; \}\s*var hook = endHook;\s*endHook = null;\s*hook\(\);\s*\};/);
  });

  it('says so on the live page too, and its wording follows the new stop rule', () => {
    const html = read('packets-cat.html');
    expect(html).toContain('id="cat-sound-note"');
    expect(html).toContain('id="cat-done-note"');
    expect(html).not.toContain('in 12 to 18 words');
    const js = read('packets-cat.js');
    expect(js).toContain('api.tierLine(sum)');
    expect(js).toContain('api.tierNote(sum)');
    expect(js).toContain("err.name === 'AbortError'");
    expect(js).not.toContain("'Estimated step: Tier '");
  });
});

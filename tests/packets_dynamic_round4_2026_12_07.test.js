// 2026-12-07 round 4, the student file and the builder: no score at the end (hideEndScore), extra chips in Break it
// Down that are close to the word's own sounds (segExtraChips), the list of follow-up words (followUps), the matched
// retest (matchedRetest), and short clips that are not slowed. Each file test builds a real Word Sounds packet with
// the repo's builder and plays it headless as a scripted student.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });

const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');
const WORDS = ['ship', 'shop', 'fish', 'chin', 'cat', 'map', 'sun', 'bed', 'thin', 'bath', 'hat', 'rat'];
const DYNAMIC = { mode: 'dynamic', ladder: 'full' };
const SANDWICH = { mode: 'dynamic', format: 'sandwich', ladder: 'full' };
const CHECK = { mode: 'check', before: false, afterMiss: false, afterItem: false, ladder: 'none' };

async function build(opts) {
  const built = await builder.buildPacket(Object.assign({ seed: 1, createdAt: '2026-12-07', core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav, showLetters: true, words: WORDS }, opts));
  const lesson = built.html ? JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]) : built.lesson;
  return { built, lesson };
}

// shortClips: the clips (their data) the fake player reports as 0.3 s long; every other clip is 1.5 s long.
function open(html, shortClips) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.test/file.html' });
  const w = dom.window, d = w.document;
  w.fetch = () => Promise.reject(new Error('offline'));
  const played = [];
  w.Audio = class FakeAudio {
    constructor(src) { this._src = src || ''; this.preservesPitch = true; this.playbackRate = 1; this.paused = true; this.duration = NaN; }
    get src() { return this._src; }
    // A new source has no known length until it loads, as in a browser.
    set src(v) { this._src = v; this.duration = NaN; }
    play() {
      const rec = { src: this.src, short: !!(shortClips && shortClips.has(this.src)), started: Date.now(), rateAsked: this.playbackRate };
      played.push(rec);
      this.paused = false;
      // The length is known only after play() is called, as in a browser.
      setTimeout(() => {
        if (this.src !== rec.src) return;
        this.duration = rec.short ? 0.3 : 1.5;
        if (this.onloadedmetadata) this.onloadedmetadata();
        rec.rate = this.playbackRate;
        rec.ended = Date.now();
        this.paused = true;
        if (this.onended) this.onended();
      }, 0);
      return Promise.resolve();
    }
    pause() { this.paused = true; }
  };
  const downloads = [];
  w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob:test/' + downloads.length; };
  w.URL.revokeObjectURL = () => {};
  w.Blob = class FakeBlob { constructor(parts, o) { this.body = parts.join(''); this.type = (o && o.type) || ''; } };
  w.HTMLAnchorElement.prototype.click = function () {};
  return { dom, w, d, downloads, played };
}

function savedState(w) {
  for (let i = 0; i < w.localStorage.length; i++) {
    const k = w.localStorage.key(i);
    if (/^alloflow-take-home:/.test(k)) { try { return JSON.parse(w.localStorage.getItem(k)); } catch (_) { /* next */ } }
  }
  return null;
}

function fillBoxes(d, it, wrong) {
  const clear = [...d.querySelectorAll('button')].find((b) => text(b) === 'Empty the boxes');
  if (clear && clear.getAttribute('aria-disabled') !== 'true') clear.click();
  const used = new Set();
  const want = it.sounds.map((s) => { const at = it.chips.findIndex((c, ci) => !used.has(ci) && c.label === s); used.add(at); return at; });
  if (wrong) {
    const spare = it.chips.findIndex((c, ci) => !used.has(ci) && c.label !== it.sounds[0]);
    if (spare >= 0) want[0] = spare;
    else { const t = want[0]; want[0] = want[1]; want[1] = t; }
  }
  want.forEach((ci, bi) => {
    d.querySelector('[data-seg-tile="' + ci + '"]').click();
    d.querySelector('[data-seg-box="' + bi + '"]').click();
  });
  [...d.querySelectorAll('button.primary')].find((b) => text(b) === 'Check').click();
}

// Plays the file to the finish screen. misses(ctx): the scripted student gets this question wrong every time.
// o.slow: the 0.75x button is turned on before Start. Returns the end screen and the saved result file.
async function play(run, lesson, misses, o) {
  const { d, w } = run;
  const byId = {};
  lesson.blocks.forEach((b) => b.items.forEach((it) => { byId[String(it.id)] = { activity: b.activity, item: it }; }));
  Object.keys(lesson.transferPool || {}).forEach((s) => lesson.transferPool[s].forEach((c) => { byId[String(c.item.id)] = { activity: c.activity, item: c.item, followUp: true }; }));
  const adj = d.getElementById('learner-adj'), ani = d.getElementById('learner-animal');
  if (adj && ani) { adj.value = adj.options[1].value; ani.value = ani.options[1].value; adj.dispatchEvent(new w.Event('change')); }
  let slowOn = null, slowFrom = -1;
  const pressSlow = () => {
    const b = d.querySelector('[data-bar-audio-speed]');
    if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
    slowOn = !!b && b.getAttribute('aria-pressed') === 'true';
    if (slowOn && slowFrom < 0) slowFrom = run.played.length;
  };
  if (o && o.slow) pressSlow();
  d.querySelector('button.primary').click();
  await sleep(15);
  const passPanel = async () => {
    const panel = d.querySelector('[data-teach-panel]');
    if (!panel) return false;
    const toSay = d.querySelector('[data-teach-next="say"]'); if (toSay) toSay.click();
    const toTurn = d.querySelector('[data-teach-next="turn"]'); if (toTurn) toTurn.click();
    const grid = panel.querySelector('[data-teach-check="word"]');
    if (grid) grid.querySelector('[data-teach-opt-pick="target"]').click();
    d.querySelector('[data-teach-return="1"]').click();
    return true;
  };
  let guard = 0;
  while (!d.querySelector('[data-save-json]') && guard++ < 400) {
    if (o && o.slow && slowOn !== true) pressSlow();
    if (await passPanel()) { await sleep(10); continue; }
    const next = d.querySelector('[data-next]');
    if (next && !next.hidden) { next.click(); await sleep(o && o.slow ? 140 : 10); continue; }
    const st = savedState(w);
    const rec = st.items[st.index];
    const rawId = String(rec.itemId);
    const meta = byId[rawId.replace(/-(i\d+|post|again)$/, '')] || byId[rawId];
    if (!meta) throw new Error('no item for ' + rawId);
    const it = meta.item;
    const wrong = misses({ activity: meta.activity, item: it, followUp: !!meta.followUp, part: rec.part || '' });
    // o.hearAll: the student listens to every sound choice first (one after another).
    const hearAll = o && o.hearAll ? [...d.querySelectorAll('button')].find((x) => /Hear all/.test(text(x))) : null;
    if (hearAll) { hearAll.click(); await sleep(o.slow ? 800 : 80); }
    let tries = 0;
    while (tries++ < 12) {
      if (await passPanel()) { await sleep(10); continue; }
      const nx = d.querySelector('[data-next]');
      if (nx && !nx.hidden) break;
      if (meta.activity === 'segmentation') {
        if (!d.querySelector('[data-seg-box]')) break;
        fillBoxes(d, it, wrong);
        await sleep(5);
        continue;
      }
      const rightAt = it.choices.findIndex((c) => (meta.activity === 'isolation' ? c.label === it.target : String(c.text).toLowerCase() === String(it.target).toLowerCase()));
      const live = [...d.querySelectorAll('ul.choices > li.choice button.primary')].map((b, i) => ({ b, i })).filter((x) => x.b.getAttribute('aria-disabled') !== 'true' && !x.b.disabled);
      if (!live.length) break;
      (wrong ? (live.find((x) => x.i !== rightAt) || live[0]) : (live.find((x) => x.i === rightAt) || live[0])).b.click();
      await sleep(o && o.slow ? 140 : 5);
    }
  }
  if (!d.querySelector('[data-save-json]')) throw new Error('the file did not reach its finish screen');
  const end = { text: text(d.querySelector('main')), hidden: !!d.querySelector('[data-end-score-hidden]'), confer: !!d.querySelector('[data-confer-dynamic]'), slowOn, slowFrom };
  d.querySelector('[data-save-json]').click();
  const saved = JSON.parse(run.downloads[run.downloads.length - 1].body);
  return { end, saved };
}

// The extra chips of a Break it Down question: its chips less one for each sound of the word.
const extrasOf = (item) => {
  const left = item.chips.map((c) => c.label);
  item.sounds.forEach((s) => { const at = left.indexOf(s); if (at >= 0) left.splice(at, 1); });
  return left;
};
const segItems = (lesson) => lesson.blocks.find((b) => b.activity === 'segmentation').items;
const closeTo = (item, s) => item.sounds.some((own) => core.soundCloseness(own, s) === 2);
// What a result row says, without the clock.
const rowFacts = (r) => [r.activity, r.word, r.part || '', r.correct, r.firstTry, r.tries, r.taughtSound || '', r.transferType || ''].join('|');

describe('round 4: Break it Down gets extra chips that are close to the word\'s own sounds', () => {
  it('by default the count is the level\'s own, and now some of the extra chips are close sounds', async () => {
    const medium = segItems((await build({ activities: ['segmentation'], choices: 'medium', helpPlan: DYNAMIC })).lesson);
    expect(medium.length).toBe(WORDS.length);
    medium.forEach((item) => {
      const extras = extrasOf(item);
      expect(extras.length).toBe(5);
      // No extra chip is one of the word's sounds, and none is given twice.
      extras.forEach((s) => expect(item.sounds).not.toContain(s));
      expect(new Set(extras).size).toBe(extras.length);
      // Three of the five are close to a sound of the word (every word here has that many close sounds).
      expect(extras.filter((s) => closeTo(item, s)).length).toBeGreaterThanOrEqual(3);
      // Each chip can be played.
      item.chips.forEach((c) => expect(typeof c.audio === 'string' && c.audio.length > 0).toBe(true));
    });
    // "ship": the chip for /ch/ is there to be confused with /sh/.
    expect(extrasOf(medium.find((i) => i.word === 'ship'))).toContain('ch');
  });

  it('Easy keeps its one extra chip, unless the teacher chose a number', async () => {
    const easy = segItems((await build({ activities: ['segmentation'], choices: 'easy', helpPlan: DYNAMIC })).lesson);
    easy.forEach((item) => {
      expect(extrasOf(item).length).toBe(1);
    });
    const easyThree = segItems((await build({ activities: ['segmentation'], choices: 'easy', helpPlan: DYNAMIC, segExtraChips: 3 })).lesson);
    easyThree.forEach((item) => {
      const extras = extrasOf(item);
      expect(extras.length).toBe(3);
      expect(extras.filter((s) => closeTo(item, s)).length).toBeGreaterThanOrEqual(1);
    });
  });

  it('the teacher\'s number is the number of extra chips (1, 2, 3 or 5); anything else is the level\'s own', async () => {
    for (const n of [1, 2, 3, 5]) {
      const items = segItems((await build({ activities: ['segmentation'], choices: 'medium', helpPlan: DYNAMIC, segExtraChips: n })).lesson);
      items.forEach((item) => {
        const extras = extrasOf(item);
        expect(extras.length).toBe(n);
        expect(extras.filter((s) => closeTo(item, s)).length).toBeGreaterThanOrEqual(Math.ceil(n / 2));
      });
    }
    const plain = (await build({ activities: ['segmentation'], choices: 'medium', helpPlan: DYNAMIC })).built.html;
    for (const bad of [0, 4, 9, 'many', -1]) {
      expect((await build({ activities: ['segmentation'], choices: 'medium', helpPlan: DYNAMIC, segExtraChips: bad })).built.html).toBe(plain);
    }
    // The file records the number, for "Open a file I made"; a file with no number records none.
    expect((await build({ activities: ['segmentation'], choices: 'medium', helpPlan: DYNAMIC, segExtraChips: 2 })).built.html).toMatch(/"segExtraChips":2[,}]/);
    expect(plain).not.toContain('segExtraChips');
    // The same file each time.
    expect((await build({ activities: ['segmentation'], choices: 'medium', helpPlan: DYNAMIC, segExtraChips: 2 })).built.html)
      .toBe((await build({ activities: ['segmentation'], choices: 'medium', helpPlan: DYNAMIC, segExtraChips: 2 })).built.html);
  }, 90000);

  it('with a home-language bridge, the sound that language hears instead is one of the chips', async () => {
    const l1Bridge = { language: 'pt-BR', sounds: { th: { partner: 't' }, h: { partner: 'r' } } };
    const items = segItems((await build({ activities: ['segmentation'], choices: 'medium', helpPlan: DYNAMIC, l1Bridge })).lesson);
    expect(extrasOf(items.find((i) => i.word === 'thin'))).toContain('t');
    expect(extrasOf(items.find((i) => i.word === 'hat'))).toContain('r');
    // "bath" has /th/ too; "rat" already has /r/ and /t/, so nothing is added twice.
    expect(extrasOf(items.find((i) => i.word === 'bath'))).toContain('t');
    const rat = items.find((i) => i.word === 'rat');
    expect(rat.chips.filter((c) => c.label === 'r').length).toBe(1);
  });

  it('a check keeps its board: none of the new options reaches it', async () => {
    const base = { activities: ['isolation', 'segmentation'], choices: 'medium', helpPlan: CHECK, mode: 'probe' };
    const plain = await build(base);
    const asked = await build(Object.assign({ segExtraChips: 5, hideEndScore: true, matchedRetest: true }, base));
    expect(asked.built.html).toBe(plain.built.html);
    expect(asked.lesson.hideEndScore).toBeUndefined();
    expect(asked.lesson.matchedRetest).toBeUndefined();
    expect(asked.built.followUps).toBeNull();
  });
});

describe('round 4: the follow-up words are listed for the maker', () => {
  it('lists each sound\'s words with their kind and activity, the same for a trial build', async () => {
    const opts = { activities: ['isolation', 'segmentation', 'blending'], choices: 'medium', helpPlan: SANDWICH };
    const { built, lesson } = await build(opts);
    const f = built.followUps;
    expect(f.matched).toBe(false);
    expect(f.missing).toEqual([]);
    expect(f.sounds.map((s) => s.sound)).toEqual(Object.keys(lesson.transferPool).sort());
    const sh = f.sounds.find((s) => s.sound === 'sh');
    expect(sh.words.filter((w) => w.activity === 'isolation').map((w) => w.kind)).toEqual(['near', 'farther', 'made-up']);
    // Every listed word is a question the file really holds, and none is one of the packet's own words.
    f.sounds.forEach((s) => s.words.forEach((w) => {
      expect(lesson.transferPool[s.sound].some((e) => e.item.word === w.word && e.activity === w.activity && e.transferType === w.kind)).toBe(true);
      expect(WORDS).not.toContain(w.word);
    }));
    const trial = await builder.buildPacket(Object.assign({ seed: 1, createdAt: '2026-12-07', core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav, showLetters: true, words: WORDS, noFile: true }, opts));
    expect(trial.html).toBe('');
    expect(trial.followUps).toEqual(f);
  });

  it('is null when the file does no teaching, and names a sound that has no follow-up word', async () => {
    expect((await build({ activities: ['isolation'], choices: 'medium' })).built.followUps).toBeNull();
    // A word list with no /sh/ word, and a dictionary that knows the made-up word: /sh/ is left with nothing.
    const full = await build({ activities: ['segmentation'], choices: 'medium', helpPlan: DYNAMIC });
    const madeUp = full.built.followUps.sounds.find((s) => s.sound === 'sh').words.find((w) => w.kind === 'made-up').word;
    const noSh = Object.assign({}, wordlist, { rows: () => wordlist.rows().filter((r) => { const ds = core.dictionarySounds(String(r.word || '').toLowerCase()); return !(ds && Array.isArray(ds.sounds) && ds.sounds.indexOf('sh') >= 0); }) });
    const knowsIt = Object.assign({}, dictionary, { lookup: (word) => (String(word).toLowerCase() === madeUp ? [['SH', 'IH1', 'B']] : dictionary.lookup(word)) });
    const { built } = await build({ activities: ['segmentation'], choices: 'medium', helpPlan: DYNAMIC, wordlist: noSh, dictionary: knowsIt });
    expect(built.followUps.missing).toEqual(['sh']);
    expect(built.followUps.sounds.some((s) => s.sound === 'sh')).toBe(false);
    expect(built.followUps.sounds.some((s) => s.sound === 'p')).toBe(true);
  });

  it('never offers a word that sounds the same as one of the packet\'s words', async () => {
    const { built } = await build({ activities: ['isolation'], choices: 'medium', helpPlan: SANDWICH, matchedRetest: true });
    const all = built.followUps.sounds.reduce((acc, s) => acc.concat(s.words.map((w) => w.word)), []);
    expect(all).not.toContain('son');
  });
});

describe('round 4: the matched second try', () => {
  const opts = { activities: ['segmentation'], choices: 'medium', helpPlan: SANDWICH };

  it('gives each sound two or three new words with the sound in the same place, and no made-up word', async () => {
    const { built, lesson } = await build(Object.assign({ matchedRetest: true }, opts));
    expect(lesson.matchedRetest).toBe(true);
    const f = built.followUps;
    expect(f.matched).toBe(true);
    const placeOf = (sound, sounds) => { const at = sounds.indexOf(sound); return at === 0 ? 'first' : at === sounds.length - 1 ? 'last' : 'middle'; };
    let checked = 0;
    f.sounds.forEach((s) => {
      const matchedQs = lesson.transferPool[s.sound].filter((e) => e.matched === true && !e.forActivity);
      if (matchedQs.length < 2) return;
      checked++;
      expect(s.words.every((w) => w.kind === 'near')).toBe(true);
      const own = s.words.filter((w) => w.activity === 'isolation').map((w) => w.word);
      expect(own.length).toBeGreaterThanOrEqual(2);
      expect(own.length).toBeLessThanOrEqual(3);
      expect(new Set(own).size).toBe(own.length);
      // The same place in every word.
      const places = matchedQs.map((e) => placeOf(s.sound, e.item.phonemes));
      expect(new Set(places).size).toBe(1);
    });
    expect(checked).toBeGreaterThan(10);
    // /sh/ is in three of the packet's words (ship, shop, fish), so its retest is three words; /b/ is in two.
    expect(f.sounds.find((s) => s.sound === 'sh').words.filter((w) => w.activity === 'isolation').length).toBe(3);
    expect(f.sounds.find((s) => s.sound === 'b').words.filter((w) => w.activity === 'isolation').length).toBe(2);
    // One word is never the retest of two sounds.
    const firsts = f.sounds.reduce((acc, s) => acc.concat(s.words.filter((w) => w.activity === 'isolation').map((w) => w.word)), []);
    expect(new Set(firsts).size).toBe(firsts.length);
  });

  it('is only for Try, teach, try again: in any other file the option changes nothing', async () => {
    const dynamic = { activities: ['isolation', 'segmentation'], choices: 'medium', helpPlan: DYNAMIC };
    expect((await build(Object.assign({ matchedRetest: true }, dynamic))).built.html).toBe((await build(dynamic)).built.html);
    const plain = { activities: ['isolation', 'segmentation'], choices: 'medium' };
    expect((await build(Object.assign({ matchedRetest: true }, plain))).built.html).toBe((await build(plain)).built.html);
    // And a retest file without the option holds no matched question.
    const off = await build(opts);
    expect(off.lesson.matchedRetest).toBeUndefined();
    expect(JSON.stringify(off.lesson.transferPool)).not.toContain('"matched"');
  });

  it('the student who misses /sh/ is retested on the matched words, in the activity that was missed', async () => {
    const missShip = (c) => !c.followUp && c.item.word === 'ship';
    const on = await build(Object.assign({ matchedRetest: true }, opts));
    const played = await play(open(on.built.html), on.lesson, missShip);
    const retest = played.saved.items.filter((r) => r.part === 'posttest' && r.taughtSound === 'sh');
    const listed = on.built.followUps.sounds.find((s) => s.sound === 'sh').words.filter((w) => w.activity === 'segmentation').map((w) => w.word);
    expect(listed.length).toBe(3);
    expect(retest.map((r) => r.word)).toEqual(listed);
    expect(retest.every((r) => r.transferType === 'near' && r.activity === 'segmentation' && r.correct === true)).toBe(true);
    // Each retest word starts with /sh/, as "ship" does, and none is a packet word.
    retest.forEach((r) => {
      expect(core.dictionarySounds(r.word).sounds[0]).toBe('sh');
      expect(WORDS).not.toContain(r.word);
    });
    // Without the option the same student gets the usual two: a close word and a different word.
    const off = await build(opts);
    const usual = (await play(open(off.built.html), off.lesson, missShip)).saved.items.filter((r) => r.part === 'posttest' && r.taughtSound === 'sh');
    expect(usual.map((r) => r.transferType)).toEqual(['near', 'farther']);
  }, 60000);
});

describe('round 4: no score at the end when the teacher asks', () => {
  const opts = { activities: ['isolation'], choices: 'medium', helpPlan: DYNAMIC, words: ['ship', 'shop', 'fish', 'cat'] };
  const missShip = (c) => !c.followUp && c.item.word === 'ship';

  it('the end screen says only that the teacher will look, and the saved results are the same', async () => {
    const shown = await build(opts);
    const hidden = await build(Object.assign({ hideEndScore: true }, opts));
    expect(shown.lesson.hideEndScore).toBeUndefined();
    expect(hidden.lesson.hideEndScore).toBe(true);
    const a = await play(open(shown.built.html), shown.lesson, missShip);
    const b = await play(open(hidden.built.html), hidden.lesson, missShip);
    // With the score: the counts, the practice button and the teacher card.
    expect(a.end.hidden).toBe(false);
    expect(a.end.text).toMatch(/Right on the first try: \d+ of \d+/);
    expect(a.end.text).toMatch(/Practice the \d+ you missed/);
    expect(a.end.confer).toBe(true);
    // Without: none of them, and no number of right answers anywhere on the screen.
    expect(b.end.hidden).toBe(true);
    expect(b.end.text).toContain('Your teacher will look at your work.');
    expect(b.end.text).not.toMatch(/first try|no help|you missed|\d+ of \d+/i);
    expect(b.end.confer).toBe(false);
    // The teacher's file is unchanged: the same rows, with the same right and wrong.
    expect(b.saved.items.map(rowFacts)).toEqual(a.saved.items.map(rowFacts));
    expect(b.saved.items.some((r) => r.correct === false || r.firstTry === false)).toBe(true);
  }, 60000);

  it('is a choice for a plain practice file too', async () => {
    const plain = { activities: ['isolation'], choices: 'medium', words: ['ship', 'shop', 'fish', 'cat'] };
    const hidden = await build(Object.assign({ hideEndScore: true }, plain));
    expect(hidden.lesson.hideEndScore).toBe(true);
    const b = await play(open(hidden.built.html), hidden.lesson, missShip);
    expect(b.end.hidden).toBe(true);
    expect(b.end.text).not.toMatch(/first try|you missed|\d+ of \d+/i);
  }, 60000);
});

describe('round 4: a short clip is not slowed', () => {
  it('with 0.75x on, a clip under 0.6 s plays as recorded and a pause follows; a longer clip is slowed', async () => {
    const { built, lesson } = await build({ activities: ['isolation'], choices: 'medium', helpPlan: DYNAMIC, words: ['ship', 'shop', 'fish', 'cat'] });
    // The single sounds of the file are the short clips.
    const shortClips = new Set();
    lesson.blocks[0].items.forEach((it) => it.choices.forEach((c) => shortClips.add(lesson.audio[c.audio])));
    const normal = open(built.html, shortClips);
    await play(normal, lesson, () => false, { hearAll: true });
    const slow = open(built.html, shortClips);
    const out = await play(slow, lesson, () => false, { slow: true, hearAll: true });
    expect(out.end.slowOn).toBe(true);
    // Only what was played after 0.75x was on counts for the slow run.
    const done = (run, from) => run.played.slice(from > 0 ? from : 0).filter((p) => typeof p.rate === 'number');
    // Normal speed: nothing is slowed.
    expect(done(normal).every((p) => p.rate === 1)).toBe(true);
    const shorts = done(slow, out.end.slowFrom).filter((p) => p.short), longs = done(slow, out.end.slowFrom).filter((p) => !p.short);
    expect(shorts.length).toBeGreaterThan(3);
    expect(longs.length).toBeGreaterThan(3);
    expect(shorts.every((p) => p.rate === 1)).toBe(true);
    expect(longs.every((p) => p.rate < 1)).toBe(true);
    expect(longs.some((p) => p.rate === 0.75)).toBe(true);
    // The pause: 0.3 s at 0.75x would have taken 0.1 s longer, so the next sound starts that much later.
    const gaps = [];
    slow.played.forEach((p, i) => { const nx = slow.played[i + 1]; if (p.short && p.ended && nx && nx.started - p.ended < 1000) gaps.push(nx.started - p.ended); });
    expect(gaps.length).toBeGreaterThan(0);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(90);
  }, 90000);

  it('a "slow" button with 0.75x already on goes to 0.65, not to 0.5', () => {
    const src = require('node:fs').readFileSync(require.resolve('../word_sounds_take_home_loader.js'), 'utf8');
    expect(src).toMatch(/SHORT_CLIP_S = 0\.6, SLOWER_THAN_SLOW = 0\.65/);
    expect(src).toContain('slowAudioOn && rate <= 0.75 ? Math.min(rate, SLOWER_THAN_SLOW)');
  });
});

// Round 5 (2026-12-07): which words are offered as follow-up words. Before it, "edged", "odds", "ups" and "aha" were
// offered beside a kindergarten list of three-sound words.
describe('round 5: the follow-up words fit the packet', () => {
  const KINDER = ['sun', 'man', 'fan', 'pen', 'cat', 'map', 'dog', 'bed', 'bin', 'fish', 'ham', 'thumb'];
  const rowOf = {};
  wordlist.rows().forEach((r) => { rowOf[String(r.word || '').toLowerCase()] = r; });
  const soundsOf = (word) => { const ds = core.dictionarySounds(word); return ds && Array.isArray(ds.sounds) ? ds.sounds.map((s) => String(s).toLowerCase()) : null; };
  const isVowel = (sound) => core.soundCloseness(sound, 'a') > 0;
  // The real (not made-up) follow-up words of a trial build: [{ sound, word, kind }].
  const realWords = async (seed, words, extra) => {
    const built = await builder.buildPacket(Object.assign({ seed, createdAt: '2026-12-07', core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav, showLetters: true, words, noFile: true, activities: ['isolation', 'segmentation'], choices: 'medium', helpPlan: SANDWICH }, extra || {}));
    const out = [];
    built.followUps.sounds.forEach((s) => s.words.forEach((w) => { if (w.kind !== 'made-up' && w.activity === 'isolation') out.push({ sound: s.sound, word: w.word, kind: w.kind }); }));
    return { built, words: out };
  };
  // A word with an ending on it: a stem that is itself a word, and the word's sounds are the stem's plus one or two.
  const endingOn = (word) => {
    const stems = [];
    if (/[^s]s$/.test(word)) stems.push(word.slice(0, -1));
    if (/es$/.test(word)) stems.push(word.slice(0, -2));
    if (/ed$/.test(word)) stems.push(word.slice(0, -2), word.slice(0, -1));
    if (/ing$/.test(word)) stems.push(word.slice(0, -3), word.slice(0, -3) + 'e');
    const full = soundsOf(word) || [];
    return stems.some((stem) => {
      const sp = stem.length >= 2 ? soundsOf(stem) : null;
      return !!sp && sp.length > 0 && sp.length < full.length && full.length - sp.length <= 2 && sp.every((p, i) => p === full[i]);
    });
  };

  it('offers no word with an ending on it and no "aha" or "oh", on six seeds and two word lists', async () => {
    const seen = [];
    for (const words of [KINDER, WORDS]) for (const seed of [1, 2, 3, 5, 7, 11]) (await realWords(seed, words)).words.forEach((w) => seen.push(w.word));
    expect(seen.length).toBeGreaterThan(100);
    expect(seen.filter(endingOn)).toEqual([]);
    expect(seen.filter((w) => /^(aha|ah|oh|uh|um|er|eh|hm+|ha|huh|ooh|oops|ow|shh)$/.test(w))).toEqual([]);
    ['edged', 'odds', 'ups', 'aha'].forEach((w) => expect(seen).not.toContain(w));
  }, 120000);

  it('a vowel\'s "different word" is short and very common, or there is none; its close word is still there', async () => {
    let vowels = 0, far = 0;
    for (const seed of [1, 7]) {
      const { words } = await realWords(seed, KINDER);
      const sounds = [...new Set(words.map((w) => w.sound))].filter(isVowel);
      vowels += sounds.length;
      sounds.forEach((s) => expect(words.some((w) => w.sound === s && w.kind === 'near')).toBe(true));
      words.filter((w) => w.kind === 'farther' && isVowel(w.sound)).forEach((w) => {
        far++;
        const row = rowOf[w.word];
        expect(Number(row.syllables)).toBe(1);
        expect(soundsOf(w.word).length).toBeLessThanOrEqual(3);
        expect(Number(row.zipf)).toBeGreaterThanOrEqual(4.5);
      });
    }
    expect(vowels).toBeGreaterThanOrEqual(8);
    expect(far).toBeGreaterThan(0);
  }, 60000);

  it('a list of three-sound words gets close words of one syllable and three sounds', async () => {
    for (const seed of [1, 7]) {
      const near = (await realWords(seed, KINDER)).words.filter((w) => w.kind === 'near');
      expect(near.length).toBeGreaterThan(10);
      near.forEach((w) => {
        expect(Number(rowOf[w.word].syllables), w.word).toBe(1);
        expect(soundsOf(w.word).length, w.word).toBe(3);
      });
    }
  }, 60000);

  it('says which sounds have a thin check: one real word, or only a made-up word', async () => {
    const hasSh = (r) => { const s = soundsOf(String(r.word || '').toLowerCase()); return !!s && s.indexOf('sh') >= 0; };
    const full = await realWords(1, WORDS);
    // This test's small audio bank (no word shards) leaves a few sounds with one real word already; /sh/ is not one.
    const before = full.built.followUps.thin;
    expect(before.some((t) => t.sound === 'sh')).toBe(false);
    before.forEach((t) => {
      expect(t.reason).toBe('one-word');
      expect(full.words.filter((w) => w.sound === t.sound).length).toBe(1);
    });
    const others = (thin) => thin.filter((t) => t.sound !== 'sh');
    const keep = full.words.find((w) => w.sound === 'sh' && w.kind === 'near').word;
    const oneSh = Object.assign({}, wordlist, { rows: () => wordlist.rows().filter((r) => !hasSh(r) || String(r.word).toLowerCase() === keep) });
    const one = await realWords(1, WORDS, { wordlist: oneSh });
    expect(one.built.followUps.thin.filter((t) => t.sound === 'sh')).toEqual([{ sound: 'sh', reason: 'one-word' }]);
    expect(others(one.built.followUps.thin)).toEqual(before);
    expect(one.built.followUps.missing).toEqual([]);
    const noSh = Object.assign({}, wordlist, { rows: () => wordlist.rows().filter((r) => !hasSh(r)) });
    const none = await realWords(1, WORDS, { wordlist: noSh });
    expect(none.built.followUps.thin.filter((t) => t.sound === 'sh')).toEqual([{ sound: 'sh', reason: 'made-up-only' }]);
    expect(others(none.built.followUps.thin)).toEqual(before);
    expect(none.built.followUps.sounds.find((s) => s.sound === 'sh').words.every((w) => w.kind === 'made-up')).toBe(true);
  }, 60000);
});

// Round 6 (2026-12-08): a second close word where no different word fits, plain spellings when letters are shown,
// "use another word" (skipFollowUpWords), and the sound-bridge language in the saved result.
describe('round 6: two close words, plain spellings, a swapped word, and the bridge language in the result', () => {
  const KINDER = ['sun', 'man', 'fan', 'pen', 'cat', 'map', 'dog', 'bed', 'bin', 'fish', 'ham', 'thumb'];
  const rowOf = {};
  wordlist.rows().forEach((r) => { rowOf[String(r.word || '').toLowerCase()] = r; });
  const soundsOf = (word) => { const ds = core.dictionarySounds(word); return ds && Array.isArray(ds.sounds) ? ds.sounds.map((s) => String(s).toLowerCase()) : null; };
  const base = { seed: 7, createdAt: '2026-12-08', core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav, showLetters: true, words: KINDER, activities: ['isolation', 'segmentation'], choices: 'medium', helpPlan: SANDWICH };
  const trial = async (extra) => (await builder.buildPacket(Object.assign({}, base, { noFile: true }, extra || {}))).followUps;
  const real = (f, sound) => ((f.sounds.find((s) => s.sound === sound) || { words: [] }).words).filter((w) => w.activity === 'isolation' && w.kind !== 'made-up');
  const allReal = (f) => f.sounds.reduce((acc, s) => acc.concat(real(f, s.sound)), []);
  const flat = (f) => f.sounds.reduce((acc, s) => acc.concat(s.words.map((w) => [s.sound, w.activity, w.kind, w.word].join('|'))), []).sort();
  // A letter for each sound, counting sh, ch, th, ng, ck and a doubled letter as one. (A word with x is not judged.)
  const plain = (word) => /x/.test(word) || word.replace(/tch|sh|ch|th|ng|ck|ll|ss|ff|zz/g, '#').length === soundsOf(word).length;

  it('/h/ never ends a word: it gets two close words, and no different word is longer than the packet\'s words', async () => {
    for (const seed of [1, 7]) {
      const f = await trial({ seed });
      const h = real(f, 'h');
      expect(h.map((w) => w.kind)).toEqual(['near', 'near']);
      expect(new Set(h.map((w) => w.word)).size).toBe(2);
      h.forEach((w) => { expect(soundsOf(w.word)[0]).toBe('h'); expect(Number(rowOf[w.word].syllables)).toBe(1); });
      allReal(f).filter((w) => w.kind === 'farther').forEach((w) => expect(Number(rowOf[w.word].syllables), w.word).toBe(1));
    }
    // In the file: two close-word questions for /h/, each its own question, and two more in Break it Down.
    const { lesson } = await build({ seed: 7, words: KINDER, activities: ['isolation', 'segmentation'], choices: 'medium', helpPlan: SANDWICH });
    const hPool = lesson.transferPool.h.filter((e) => e.transferType !== 'made-up');
    expect(hPool.filter((e) => !e.forActivity).map((e) => e.transferType)).toEqual(['near', 'near']);
    expect(hPool.filter((e) => e.forActivity === 'segmentation').map((e) => e.transferType)).toEqual(['near', 'near']);
    expect(new Set(lesson.transferPool.h.map((e) => e.item.id)).size).toBe(lesson.transferPool.h.length);
  }, 60000);

  it('when the file shows letters, a list of plainly spelled words gets plainly spelled follow-up words', async () => {
    const shown = [], unshown = [];
    for (const words of [KINDER, WORDS]) for (const seed of [1, 7]) {
      allReal(await trial({ seed, words })).forEach((w) => shown.push(w.word));
      allReal(await trial({ seed, words, showLetters: false })).forEach((w) => unshown.push(w.word));
    }
    expect(shown.length).toBeGreaterThan(100);
    expect(shown.filter((w) => !plain(w))).toEqual([]);
    // With no letters on the screen the spelling does not matter, and some words are not plain.
    expect(unshown.filter((w) => !plain(w)).length).toBeGreaterThan(0);
    // A list that is not spelled plainly ("cake", "rain", "boat") is left as it was.
    const LONG = ['stop', 'frog', 'jump', 'milk', 'cake', 'rain', 'boat', 'sheep', 'chair', 'rabbit', 'napkin', 'sunset'];
    expect(flat(await trial({ words: LONG }))).toEqual(flat(await trial({ words: LONG, showLetters: false })));
  }, 120000);

  it('no British word and no rare word is offered', async () => {
    const seen = [];
    for (const words of [KINDER, WORDS]) for (const seed of [1, 2, 3, 5, 7, 11]) for (const showLetters of [true, false]) allReal(await trial({ seed, words, showLetters })).forEach((w) => seen.push(w.word));
    expect(seen.filter((w) => rowOf[w].british)).toEqual([]);
    expect(seen.filter((w) => Number(rowOf[w].zipf) < 3.5)).toEqual([]);
    // The same list with two of its chosen words marked: one as British, one as rare. Neither is offered then.
    const first = await trial();
    const brit = real(first, 'h')[0].word, rare = real(first, 's')[0].word;
    const marked = Object.assign({}, wordlist, { rows: () => wordlist.rows().map((r) => (String(r.word).toLowerCase() === brit ? Object.assign({}, r, { british: true })
      : String(r.word).toLowerCase() === rare ? Object.assign({}, r, { zipf: 3.0 }) : r)) });
    const again = allReal(await trial({ wordlist: marked })).map((w) => w.word);
    expect(again).not.toContain(brit);
    expect(again).not.toContain(rare);
    expect(real(first, 'h').length).toBe(2);
  }, 120000);

  it('"use another word": only that word\'s place changes, and the builder says what it did', async () => {
    const first = await trial();
    expect(first.swapped).toEqual([]);
    const hWord = real(first, 'h')[0], sWord = real(first, 's')[1];
    expect(hWord.left).toBeGreaterThan(0);
    expect(sWord.left).toBeGreaterThan(0);
    first.sounds.forEach((s) => s.words.forEach((w) => expect([w.word, w.kind === 'made-up' ? 'left' in w : typeof w.left === 'number']).toEqual([w.word, w.kind !== 'made-up'])));
    // The list is cleaned: lower case, letters only, no repeats.
    const after = await trial({ skipFollowUpWords: [' ' + hWord.word.toUpperCase() + ' ', sWord.word, sWord.word, 'x1', 12, null, 'two words'] });
    expect(after.swapped.map((r) => [r.sound, r.from])).toEqual([['h', hWord.word], ['s', sWord.word]]);
    const gone = flat(first).filter((k) => flat(after).indexOf(k) < 0), came = flat(after).filter((k) => flat(first).indexOf(k) < 0);
    expect(gone.every((k) => k.endsWith('|' + hWord.word) || k.endsWith('|' + sWord.word))).toBe(true);
    expect(gone.length).toBeGreaterThanOrEqual(2);
    after.swapped.forEach((r) => {
      expect(r.to).toMatch(/^[a-z]+$/);
      // The new word is new to the file, holds the same kind of place, and has one fewer word left behind it.
      expect(flat(first).some((k) => k.endsWith('|' + r.to))).toBe(false);
      const was = real(first, r.sound).find((w) => w.word === r.from), now = real(after, r.sound).find((w) => w.word === r.to);
      expect([now.kind, now.left]).toEqual([was.kind, was.left - 1]);
    });
    expect(came.every((k) => after.swapped.some((r) => k.endsWith('|' + r.to)))).toBe(true);
    expect(came.length).toBe(gone.length);
    // A word that was not going to be used changes nothing.
    expect(await trial({ skipFollowUpWords: ['zebra'] })).toEqual(first);
  }, 60000);

  it('a word with no other word left is taken out and nothing replaces it; no other sound changes', async () => {
    let f = await trial();
    const skip = [];
    for (let i = 0; i < 12; i++) {
      const u = real(f, 'u')[0];
      if (!u || u.left === 0) break;
      skip.push(u.word);
      f = await trial({ skipFollowUpWords: skip });
    }
    const last = real(f, 'u')[0];
    expect(last.left).toBe(0);
    const before = flat(f);
    const empty = await trial({ skipFollowUpWords: skip.concat(last.word) });
    // One row for the place: its first-choice word, every word set aside on the way, and no word at the end.
    expect(empty.swapped).toEqual([{ sound: 'u', from: skip[0], to: '', passed: skip.concat(last.word) }]);
    expect(f.swapped).toEqual([{ sound: 'u', from: skip[0], to: last.word, passed: skip }]);
    expect(real(empty, 'u').some((w) => w.word === last.word)).toBe(false);
    // Only /u/ lost anything: the word itself, and with it the sound's pair of Break it Down questions (the file
    // asks both words of a pair there, or neither). Its other Find Sounds words stay.
    const lost = before.filter((k) => flat(empty).indexOf(k) < 0);
    expect(lost.every((k) => k.startsWith('u|'))).toBe(true);
    expect(lost.filter((k) => k.startsWith('u|isolation|')).every((k) => k.endsWith('|' + last.word))).toBe(true);
    expect(flat(empty).filter((k) => before.indexOf(k) < 0)).toEqual([]);
  }, 120000);

  it('the file records the words that were set aside (60 at most), and a check ignores them', async () => {
    const plainFile = await build({ seed: 7, words: KINDER, activities: ['isolation'], choices: 'medium', helpPlan: SANDWICH });
    expect(plainFile.built.html).not.toContain('skipFollowUpWords');
    const hWord = real(plainFile.built.followUps, 'h')[0].word;
    const swapped = await build({ seed: 7, words: KINDER, activities: ['isolation'], choices: 'medium', helpPlan: SANDWICH, skipFollowUpWords: [hWord, 'zebra'] });
    expect(swapped.built.html).toContain('"skipFollowUpWords":' + JSON.stringify([hWord, 'zebra'].sort()));
    expect(Object.keys(swapped.lesson.transferPool).every((s) => swapped.lesson.transferPool[s].every((e) => e.item.word !== hWord))).toBe(true);
    const many = [];
    for (let i = 0; i < 100; i++) many.push('w' + String.fromCharCode(97 + (i % 26)) + String.fromCharCode(97 + Math.floor(i / 26)));
    const capped = await build({ seed: 7, words: KINDER, activities: ['isolation'], choices: 'medium', helpPlan: SANDWICH, skipFollowUpWords: many });
    expect(JSON.parse(/"skipFollowUpWords":(\[[^\]]*\])/.exec(capped.built.html)[1])).toHaveLength(60);
    const check = await build({ seed: 7, words: KINDER, activities: ['isolation'], choices: 'medium', helpPlan: CHECK, skipFollowUpWords: [hWord] });
    expect(check.built.followUps).toBeNull();
    expect(check.built.html).not.toContain('skipFollowUpWords');
  }, 60000);

  it('the saved result names the language of the sound bridge, only when the file has one', async () => {
    const few = ['hat', 'ham', 'sun', 'map'];
    const bridge = { lang: 'pt', name: 'Portuguese', sounds: { h: { partner: 'r', note: 'In Portuguese the letter h is silent.' } } };
    const noMiss = () => false;
    const withBridge = await build({ words: few, activities: ['isolation'], choices: 'medium', helpPlan: DYNAMIC, l1Bridge: bridge });
    expect(withBridge.lesson.teach.l1Bridge.lang).toBe('pt');
    const saved = (await play(open(withBridge.built.html), withBridge.lesson, noMiss)).saved;
    expect(saved.packet.soundBridge).toBe('pt');
    expect([saved.kind, saved.schemaVersion, saved.packet.helpMode]).toEqual(['alloflow-take-home-result', 3, 'dynamic']);
    const without = await build({ words: few, activities: ['isolation'], choices: 'medium', helpPlan: DYNAMIC });
    const plainSaved = (await play(open(without.built.html), without.lesson, noMiss)).saved;
    expect('soundBridge' in plainSaved.packet).toBe(false);
    // The same keys otherwise: the field is the only thing added.
    expect(Object.keys(saved.packet).filter((k) => k !== 'soundBridge')).toEqual(Object.keys(plainSaved.packet));
    // A check has no teaching and no bridge.
    const check = await build({ words: few, activities: ['isolation'], choices: 'medium', helpPlan: CHECK, l1Bridge: bridge });
    const checkSaved = (await play(open(check.built.html), check.lesson, noMiss)).saved;
    expect('soundBridge' in checkSaved.packet).toBe(false);
  }, 120000);
});

// 2026-12-07 direct-instruction flow review: the student file (take-home loader, help ladder, packet builder).
// Each test builds a real Word Sounds packet with the repo's builder and plays it headless as a scripted student.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ladder = require('../word_sounds_take_home/help_ladder.js');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });

const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');
const WORDS = ['ship', 'shop', 'fish', 'chin', 'cat', 'map', 'sun', 'bed'];

async function build(opts) {
  const built = await builder.buildPacket(Object.assign({ seed: 1, core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav, showLetters: true }, opts));
  const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
  return { built, lesson };
}

function open(html) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.test/file.html' });
  const w = dom.window, d = w.document;
  w.fetch = () => Promise.reject(new Error('offline'));
  w.Audio = class FakeAudio {
    constructor(src) { this.src = src || ''; this.preservesPitch = true; this.playbackRate = 1; }
    play() { setTimeout(() => { if (this.onended) this.onended(); }, 0); return Promise.resolve(); }
    pause() {}
  };
  const downloads = [];
  w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob:test/' + downloads.length; };
  w.URL.revokeObjectURL = () => {};
  w.Blob = class FakeBlob { constructor(parts, o) { this.body = parts.join(''); this.type = (o && o.type) || ''; } };
  w.HTMLAnchorElement.prototype.click = function () {};
  return { dom, w, d, downloads };
}

function savedState(w) {
  for (let i = 0; i < w.localStorage.length; i++) {
    const k = w.localStorage.key(i);
    if (/^alloflow-take-home:/.test(k)) { try { return JSON.parse(w.localStorage.getItem(k)); } catch (_) { /* next */ } }
  }
  return null;
}

// Plays the file to the finish screen. misses(ctx) says whether the scripted student gets this question wrong
// every time it is asked. Returns what the student saw and the saved result file.
async function play(run, lesson, misses) {
  const { d, w } = run;
  const byId = {};
  lesson.blocks.forEach((b) => b.items.forEach((it) => { byId[String(it.id)] = { activity: b.activity, item: it }; }));
  Object.keys(lesson.transferPool || {}).forEach((s) => lesson.transferPool[s].forEach((c) => { byId[String(c.item.id)] = { activity: c.activity, item: c.item, followUp: true }; }));
  const adj = d.getElementById('learner-adj'), ani = d.getElementById('learner-animal');
  if (adj && ani) { adj.value = adj.options[1].value; ani.value = ani.options[1].value; adj.dispatchEvent(new w.Event('change')); }
  d.querySelector('button.primary').click();
  await sleep(15);
  const seen = { headings: [], panels: [], progress: [] };
  const choices = () => [...d.querySelectorAll('ul.choices > li.choice button.primary')];
  const passPanel = () => {
    const panel = d.querySelector('[data-teach-panel]');
    if (!panel) return false;
    seen.panels.push({ sound: panel.getAttribute('data-teach-sound'), short: panel.getAttribute('data-teach-short') === '1', heading: text(panel.querySelector('.teach-heading')) });
    const toSay = d.querySelector('[data-teach-next="say"]'); if (toSay) toSay.click();
    const toTurn = d.querySelector('[data-teach-next="turn"]'); if (toTurn) toTurn.click();
    d.querySelector('[data-teach-return="1"]').click();
    return true;
  };
  let guard = 0;
  while (!d.querySelector('[data-save-json]') && guard++ < 300) {
    if (passPanel()) { await sleep(10); continue; }
    const next = d.querySelector('[data-next]');
    if (next && !next.hidden) { next.click(); await sleep(10); continue; }
    const st = savedState(w);
    const rec = st.items[st.index];
    const rawId = String(rec.itemId);
    const meta = byId[rawId.replace(/-(i\d+|post|again)$/, '')] || byId[rawId];
    if (!meta) throw new Error('no item for ' + rawId);
    seen.headings.push(text(d.querySelector('main h2')) || text(d.querySelector('h2')));
    const bar = d.querySelector('[role="progressbar"]');
    seen.progress.push(bar ? bar.getAttribute('aria-valuetext') : '');
    const it = meta.item;
    const rightAt = it.choices.findIndex((c) => (meta.activity === 'isolation' ? c.label === it.target : String(c.text).toLowerCase() === String(it.target).toLowerCase()));
    const wrong = misses({ activity: meta.activity, item: it, followUp: !!meta.followUp, part: rec.part || '' });
    let tries = 0;
    while (tries++ < 12) {
      if (passPanel()) { await sleep(10); continue; }
      const nx = d.querySelector('[data-next]');
      if (nx && !nx.hidden) break;
      const live = choices().map((b, i) => ({ b, i })).filter((x) => x.b.getAttribute('aria-disabled') !== 'true' && !x.b.disabled);
      if (!live.length) break;
      const pick = wrong ? (live.find((x) => x.i !== rightAt) || live[0]) : (live.find((x) => x.i === rightAt) || live[0]);
      pick.b.click();
      await sleep(5);
    }
  }
  const finish = text(d.querySelector('main'));
  const teacherLine = text(d.querySelector('[data-confer-dynamic]'));
  const adultLine = text(d.querySelector('[data-confer-adult]'));
  const retry = text(d.querySelector('[data-retry-missed]'));
  d.querySelector('[data-save-json]').click();
  const saved = JSON.parse(run.downloads[run.downloads.length - 1].body);
  return { seen, finish, teacherLine, adultLine, retry, saved };
}

describe('direct-instruction flow: the student file (2026-12-07)', () => {
  it('teaches a missed sound once in full, once as a short reminder, then stops and marks it for an adult', async () => {
    const { built, lesson } = await build({ words: WORDS, activities: ['isolation', 'blending'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
    const run = open(built.html);
    // Misses every Find Sounds question about /i/ (the packet's own and the follow-ups); right on everything else.
    const out = await play(run, lesson, (c) => c.activity === 'isolation' && c.item.target === 'i');
    const forI = out.seen.panels.filter((p) => p.sound === 'i');
    expect(forI.map((p) => p.short)).toEqual([false, true]);
    expect(forI[1].heading).toBe("Let's hear that sound again.");
    const teachRows = out.saved.items.filter((it) => it.part === 'teaching' && it.taughtSound === 'i');
    expect(teachRows.map((it) => it.teachKind)).toEqual(['full', 'short', 'adult']);
    expect(out.adultLine).toBe('Teach with an adult: /i/. The file taught this twice and it was missed again.');
    // The follow-up questions were added once (three of them), not once for each time the sound was missed.
    expect(out.saved.items.filter((it) => it.part === 'transfer' && it.taughtSound === 'i')).toHaveLength(3);
    run.dom.window.close();
  });

  it('writes the teaching details to the CSV too, so a result collected as CSV reads the same as the JSON and still checks', async () => {
    const reader = require('../packets_results_reader.js');
    const { built, lesson } = await build({ words: WORDS, activities: ['isolation', 'blending'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
    const run = open(built.html);
    const out = await play(run, lesson, (c) => c.activity === 'isolation' && c.item.target === 'i');
    run.dom.window.close();
    const csv = loader.resultsCsv(out.saved);
    expect(csv.header.slice(-3)).toEqual(['teach_kind', 'taught_from', 'missed_sound']);
    const fromJson = await reader.read(JSON.stringify(out.saved), { name: 'r.json' });
    const fromCsv = await reader.read(csv.text(out.saved.integrity), { name: 'r.csv' });
    expect([fromJson.sessions[0].integrity, fromCsv.sessions[0].integrity]).toEqual(['ok', 'ok']);
    const a = reader.dynamicResponsivenessReport([fromJson.sessions[0]]), b = reader.dynamicResponsivenessReport([fromCsv.sessions[0]]);
    expect(a.description).toContain('Teach with an adult: /i/.');
    expect(b.description).toBe(a.description);
    expect(b.summaryLine).toBe(a.summaryLine);
    // A changed teaching detail is caught by the check value.
    const changed = JSON.parse(JSON.stringify(out.saved));
    changed.items.find((it) => it.teachKind === 'adult').teachKind = 'full';
    expect((await reader.read(JSON.stringify(changed), { name: 'c.json' })).sessions[0].integrity).toBe('changed');
    // A file with no teaching details keeps the columns it had before.
    const plain = JSON.parse(JSON.stringify(out.saved));
    plain.items.forEach((it) => { delete it.teachKind; delete it.taughtFrom; delete it.missedSound; });
    expect(loader.resultsCsv(plain).header.slice(-1)).toEqual(['items_after_teaching']);
  });

  it('keeps each activity\'s own count fixed and shows follow-up questions as "Quick check"', async () => {
    const { built, lesson } = await build({ words: WORDS, activities: ['isolation', 'blending'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
    const run = open(built.html);
    const out = await play(run, lesson, (c) => c.activity === 'isolation' && c.item.target === 'i');
    const own = out.seen.headings.filter((h) => /^Find Sounds/.test(h));
    expect(own).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => 'Find Sounds: ' + n + ' of 8'));
    expect(out.seen.headings.filter((h) => /^Blend Sounds/.test(h))).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => 'Blend Sounds: ' + n + ' of 8'));
    expect(out.seen.headings.filter((h) => /^Quick check/.test(h))).toEqual(['Quick check: 1 of 3', 'Quick check: 2 of 3', 'Quick check: 3 of 3']);
    // The progress bar counts the packet's own 16 questions; the total never grows.
    expect(out.seen.progress.every((p) => / of 16 /.test(p))).toBe(true);
    run.dom.window.close();
  });

  it('shows one count on the finish screen and one line per taught sound for the teacher', async () => {
    const { built, lesson } = await build({ words: WORDS, activities: ['isolation', 'blending'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
    const run = open(built.html);
    // Misses the packet's own /i/ questions and the Blend Sounds word "ship"; right on every follow-up question.
    const out = await play(run, lesson, (c) => !c.followUp && ((c.activity === 'isolation' && c.item.target === 'i') || (c.activity === 'blending' && c.item.word === 'ship')));
    const ownMissed = out.saved.items.filter((it) => it.part !== 'teaching' && !it.transferType && !it.correct).length;
    expect(out.finish).toContain('Right on the first try: ' + (16 - ownMissed) + ' of 16.');
    expect(out.finish).not.toMatch(/of (19|2\d)\./);
    expect(out.retry).toBe('Practice the ' + ownMissed + ' you missed');
    expect(out.teacherLine).toMatch(/^Response to teaching \(follow-up questions right alone\): /);
    expect(out.teacherLine).toContain('/i/ ');
    // Round 3: the Blend Sounds miss is followed up with Blend Sounds questions (two of them), so the line has no
    // "missed in ..., checked with ..." note: that note is only for a check in another activity.
    expect(out.teacherLine).not.toContain('missed in Blend Sounds');
    const blendFollowUps = out.saved.items.filter((it) => it.part === 'transfer' && it.taughtFrom === 'blending');
    expect(blendFollowUps).toHaveLength(2);
    expect(blendFollowUps.every((it) => it.activity === 'blending')).toBe(true);
    expect(blendFollowUps.map((it) => it.transferType)).toEqual(['near', 'farther']);
    expect(out.seen.headings.filter((h) => /^Quick check: \d of 2$/.test(h))).toEqual(['Quick check: 1 of 2', 'Quick check: 2 of 2']);
    run.dom.window.close();
  });

  it('Try, teach, try again: saves the teaching row after the last question asked before teaching, and names each missed sound', async () => {
    const { built, lesson } = await build({ words: WORDS, activities: ['isolation', 'blending'], helpPlan: { mode: 'dynamic', format: 'sandwich' } });
    const run = open(built.html);
    const out = await play(run, lesson, (c) => c.activity === 'isolation' && /^(i|f|k)$/.test(c.item.target) && !c.followUp);
    const parts = out.saved.items.map((it) => it.part);
    const firstTeach = parts.indexOf('teaching'), lastPre = parts.lastIndexOf('pretest'), firstPost = parts.indexOf('posttest');
    expect(firstTeach).toBeGreaterThan(lastPre);
    expect(firstPost).toBeGreaterThan(parts.lastIndexOf('teaching'));
    // Only the top two missed sounds are taught; the third is still named on its missed row.
    const missed = out.saved.items.filter((it) => it.part === 'pretest' && !it.correct).map((it) => it.missedSound).sort();
    expect(missed).toEqual(['f', 'i', 'i', 'k']);
    const taught = out.saved.items.filter((it) => it.part === 'teaching').map((it) => it.taughtSound).sort();
    expect(taught).toEqual(['f', 'i']);
    expect(out.seen.headings.filter((h) => /^Quick check/.test(h)).length).toBe(out.saved.items.filter((it) => it.part === 'posttest').length);
    expect(out.seen.headings.some((h) => /posttest/i.test(h))).toBe(false);
    run.dom.window.close();
  });

  it('a list picked for one sound asks about that sound in Find Sounds', async () => {
    const words = ['ship', 'shop', 'shell', 'shed', 'shut', 'wish', 'fish', 'dish'];
    for (const choices of ['easy', 'medium', 'all']) {
      const withFocus = await build({ words, activities: ['isolation'], choices, helpPlan: { mode: 'dynamic' }, picked: { criteria: { targetSound: 'sh', position: 'any' } } });
      const items = withFocus.lesson.blocks[0].items;
      const onFocus = items.filter((it) => it.target === 'sh').length;
      expect(onFocus).toBeGreaterThanOrEqual(Math.ceil(items.length / 2));
      // A word whose question asks for /sh/ asks for the place where the word has it.
      items.filter((it) => it.target === 'sh').forEach((it) => { expect(it.phonemes[it.position]).toBe('sh'); });
    }
    const plain = await build({ words, activities: ['isolation'], choices: 'all', helpPlan: { mode: 'dynamic' } });
    const focused = await build({ words, activities: ['isolation'], choices: 'all', helpPlan: { mode: 'dynamic' }, focusSound: 'sh' });
    const count = (lesson) => lesson.blocks[0].items.filter((it) => it.target === 'sh').length;
    expect(count(focused.lesson)).toBeGreaterThan(count(plain.lesson));
  });

  it('chooses follow-up words by seed, leaves out function words, and never uses one word for two sounds', async () => {
    const pools = [];
    for (const seed of [1, 2, 7]) {
      const { lesson } = await build({ words: WORDS, activities: ['isolation', 'blending'], seed, helpPlan: { mode: 'dynamic' } });
      // A sound's Blend Sounds follow-ups (round 3) use that sound's own two words again, so words are counted once
      // per sound: no word may serve two sounds.
      const real = [];
      Object.keys(lesson.transferPool).forEach((s) => {
        const own = [];
        lesson.transferPool[s].forEach((c) => { if (c.transferType !== 'made-up' && !own.includes(c.item.word)) own.push(c.item.word); });
        expect(own.length, s).toBeLessThanOrEqual(2);
        real.push(...own);
      });
      expect(new Set(real).size).toBe(real.length);
      ['was', 'of', 'said', 'any', 'and', 'that', 'could', 'she', 'which', 'but', 'about'].forEach((w) => { expect(real).not.toContain(w); });
      WORDS.forEach((w) => { expect(real).not.toContain(w); });
      pools.push(real.join(','));
    }
    expect(new Set(pools).size).toBeGreaterThan(1);
    // The same seed gives the same file.
    const again = await build({ words: WORDS, activities: ['isolation', 'blending'], seed: 2, helpPlan: { mode: 'dynamic' } });
    const realAgain = [];
    Object.keys(again.lesson.transferPool).forEach((s) => again.lesson.transferPool[s].forEach((c) => { if (c.transferType !== 'made-up' && !c.forActivity) realAgain.push(c.item.word); }));
    expect(realAgain.join(',')).toBe(pools[1]);
  });

  it('does not tell a student to avoid "uh" on a vowel, and reads back the new result fields', () => {
    const vowel = ladder.errorMatchedSupport('isolation', { phonemes: ['sh', 'i', 'p'], position: 1 }, 'i', null);
    expect(vowel.ids).toContain('short_vowel');
    expect(vowel.cues.join(' ')).not.toMatch(/uh/);
    const parsed = loader.parseResult(JSON.stringify({ kind: 'alloflow-take-home-result', schemaVersion: 3, lessonId: 'x', items: [
      { activity: 'isolation', word: 'ship', part: 'teaching', taughtSound: 'i', teachKind: 'adult', practice: 'teaching', done: true },
      { activity: 'isolation', word: 'bit', part: 'transfer', taughtSound: 'i', taughtFrom: 'blending', transferType: 'near', done: true },
      { activity: 'isolation', word: 'cat', part: 'pretest', missedSound: 'k', done: true },
      { activity: 'isolation', word: 'cat', part: 'pretest', missedSound: '<b>', teachKind: 'loud', taughtFrom: 'spelling', done: true },
    ] }));
    expect(parsed.ok).toBe(true);
    const rows = parsed.result ? parsed.result.items : parsed.items;
    expect(rows[0].teachKind).toBe('adult');
    expect(rows[1].taughtFrom).toBe('blending');
    expect(rows[2].missedSound).toBe('k');
    expect(rows[3].missedSound).toBeUndefined();
    expect(rows[3].teachKind).toBeUndefined();
    expect(rows[3].taughtFrom).toBeUndefined();
  });
});

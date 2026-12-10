// 2026-12-08: a Check file is a check in EVERY activity, not only in the sound skills. Before this, a Check file with
// Sight & Spell, Missing Letter or Read & Match gave two tries, "Not quite. Listen again and try once more.", a
// "0/3 letters correct" count and then the right spelling. Now each of those questions takes one try, says only
// "Let's try the next one" (or "That was the last one."), shows no answer and marks no choice as wrong.
// Each test builds a real packet with the repo's builder and plays it headless as a scripted student.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
// Read & Match needs a picture for each word and its choices: the app's symbol set, read from disk.
const fs = require('node:fs');
const path = require('node:path');
const symbols = require('../word_sounds_symbols_en.js');
for (const shard of symbols.shards) symbols.add(JSON.parse(fs.readFileSync(path.join(__dirname, '..', shard.url), 'utf8')));

const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');
// What the student can see: text outside any element that is hidden (the answer line waits in the page, hidden).
function visibleText(node) {
  if (!node) return '';
  if (node.nodeType === 3) return node.nodeValue;
  if (node.nodeType !== 1) return '';
  if (node.hidden) return '';
  const st = node.ownerDocument.defaultView.getComputedStyle(node);
  if (st.display === 'none' || st.visibility === 'hidden') return '';
  return [...node.childNodes].map(visibleText).join(' ');
}
const seenText = (n) => visibleText(n).replace(/\s+/g, ' ').trim();
const WORDS = ['jam', 'cat', 'mop', 'bus'];
const CHECK = { mode: 'check', before: false, afterMiss: false, afterItem: false, ladder: 'none' };
const STANDARD = { mode: 'standard' };
const ACTS = ['orthography', 'missing_letter', 'decoding'];

async function build(helpPlan) {
  const built = await builder.buildPacket({ seed: 1, createdAt: '2026-12-08', core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
    showLetters: true, pictures: true, symbols, words: WORDS, activities: ACTS, helpPlan });
  const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
  return { html: built.html, lesson };
}

function open(html) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.test/file.html' });
  const w = dom.window, d = w.document;
  w.fetch = () => Promise.reject(new Error('offline'));
  w.Audio = class { constructor(src) { this.src = src || ''; this.paused = true; } play() { setTimeout(() => { if (this.onended) this.onended(); }, 0); return Promise.resolve(); } pause() {} };
  const downloads = [];
  w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob:test/' + downloads.length; };
  w.URL.revokeObjectURL = () => {};
  w.Blob = class { constructor(parts, o) { this.body = parts.join(''); this.type = (o && o.type) || ''; } };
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

// One WRONG answer to the question on screen. Returns the activity answered, or null when nothing could be answered.
function answerWrong(d, lesson, st) {
  const rec = st.items[st.index];
  const id = String(rec.itemId).replace(/-(i\d+|post|again)$/, '');
  let activity = null, item = null;
  lesson.blocks.forEach((b) => b.items.forEach((it) => { if (String(it.id) === id) { activity = b.activity; item = it; } }));
  if (!item) throw new Error('no item for ' + rec.itemId);
  const buttons = () => [...d.querySelectorAll('button')].filter((b) => b.getAttribute('aria-disabled') !== 'true' && !b.disabled);
  if (activity === 'orthography') {
    const z = buttons().find((b) => text(b) === 'z');
    z.click(); z.click();
    buttons().find((b) => text(b) === 'Check spelling').click();
  } else if (activity === 'missing_letter') {
    const wrong = buttons().find((b) => /^[a-z]$/.test(text(b)) && text(b) !== String(item.target).toLowerCase() && b.closest('li, .choices, [data-ml-cards], div'));
    wrong.click();
    buttons().find((b) => text(b) === 'Check answer').click();
  } else if (activity === 'decoding') {
    const at = item.choices.findIndex((c) => String(c.text).toLowerCase() !== String(item.target).toLowerCase());
    d.querySelectorAll('ul.choices > li.choice button')[at].click();
  } else {
    throw new Error('unexpected activity ' + activity);
  }
  return activity;
}

// Plays the whole file answering every question wrong. After each answer it records what the screen showed.
async function playWrong(html, lesson) {
  const run = open(html);
  const { d, w } = run;
  const adj = d.getElementById('learner-adj'), ani = d.getElementById('learner-animal');
  if (adj && ani) { adj.value = adj.options[1].value; ani.value = ani.options[1].value; adj.dispatchEvent(new w.Event('change')); }
  d.querySelector('button.primary').click();
  await sleep(15);
  const seen = [];
  let guard = 0;
  while (!d.querySelector('[data-save-json]') && guard++ < 200) {
    const st = savedState(w);
    const activity = answerWrong(d, lesson, st);
    await sleep(10);
    const next = d.querySelector('[data-next]');
    const status = [...d.querySelectorAll('.status')].map(text).filter(Boolean).join(' | ');
    const count = d.querySelector('[data-ortho-count]');
    seen.push({
      activity, status,
      nextShown: !!next && !next.hidden,
      tried: d.querySelectorAll('.tried').length,
      countShown: !!count && !count.hidden,
      body: seenText(d.querySelector('main') || d.body),
    });
    if (next && !next.hidden) { next.click(); await sleep(10); }
  }
  if (!d.querySelector('[data-save-json]')) throw new Error('the file did not reach its finish screen');
  d.querySelector('[data-save-json]').click();
  const saved = JSON.parse(run.downloads[run.downloads.length - 1].body);
  run.dom.window.close();
  return { seen, saved };
}

describe('2026-12-08: Check is a check in spelling and reading activities too', () => {
  it('the file has the three activities, in Check', async () => {
    const { lesson } = await build(CHECK);
    expect(lesson.helpPlan.mode).toBe('check');
    expect(lesson.blocks.map((b) => b.activity).sort()).toEqual(ACTS.slice().sort());
  });

  it('a wrong answer takes one try, says only "Let\'s try the next one", and shows no answer', async () => {
    const { html, lesson } = await build(CHECK);
    const { seen, saved } = await playWrong(html, lesson);
    const total = lesson.blocks.reduce((n, b) => n + b.items.length, 0);
    expect(seen.length).toBe(total);
    seen.forEach((s, i) => {
      // One try: Next is there right after the first answer.
      expect(s.nextShown, s.activity + ' #' + i).toBe(true);
      expect(s.status, s.activity + ' #' + i).toBe(i < total - 1 ? "Let's try the next one" : 'That was the last one.');
      expect(s.body).not.toMatch(/Not quite|try once more|The word is spelled|This is how to spell it|letters correct|The missing letter (is|was)/i);
      expect(s.countShown).toBe(false);
      expect(s.tried).toBe(0);
    });
    // The saved result: every question missed, after one try, in Check.
    expect(saved.items.length).toBe(total);
    saved.items.forEach((r) => {
      expect(r.correct).toBe(false);
      expect(r.attempts).toBe(1);
      expect(r.helpMode).toBe('check');
    });
  });

  it('without Check the same file still gives two tries and says what was wrong (the test can tell them apart)', async () => {
    const { html, lesson } = await build(STANDARD);
    const run = open(html);
    const { d, w } = run;
    const adj = d.getElementById('learner-adj'), ani = d.getElementById('learner-animal');
    if (adj && ani) { adj.value = adj.options[1].value; ani.value = ani.options[1].value; adj.dispatchEvent(new w.Event('change')); }
    d.querySelector('button.primary').click();
    await sleep(15);
    answerWrong(d, lesson, savedState(w));
    await sleep(10);
    const next = d.querySelector('[data-next]');
    expect(!!next && !next.hidden).toBe(false);
    expect(seenText(d.body)).toMatch(/Not quite|try again|try once more/i);
    run.dom.window.close();
  });
});

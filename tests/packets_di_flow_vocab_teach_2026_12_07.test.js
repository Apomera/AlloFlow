// 2026-12-07: Vocabulary practice teaches a missed word (the word, the teacher's meaning and example) after
// both tries are used. Practice only; a check file carries none of it. Nothing on the card is scored.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const TH = tool.loadParts().loader;
const V = require('../packet_vocab_builder.js');
const bank = require('./fixtures/packets_vocab_bank_fixture.js');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');
const WORDS = 'habitat, predator, prey, adapt';
await bank.load();

function build(types, mode, more) {
  const rows = V.draftRows({ words: V.parseWords(WORDS).words, bank });
  const lesson = V.lessonFromVocab({ loader: TH, rows, types, mode, ...(more || {}) });
  const built = V.buildVocabPacket({ lesson, loader: TH, rows, bank, ...(more || {}) });
  return { rows, lesson, built, html: built.html };
}
const lessonIn = (html) => JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);

function open(html) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/file.html' });
  const w = dom.window, d = w.document;
  w.fetch = () => Promise.reject(new Error('offline'));
  const downloads = [];
  w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob:test/' + downloads.length; };
  w.URL.revokeObjectURL = () => {};
  w.Blob = class FakeBlob { constructor(parts, o) { this.body = parts.join(''); this.type = (o && o.type) || ''; } };
  w.HTMLAnchorElement.prototype.click = function () {};
  return { dom, w, d, downloads };
}

async function start(run) {
  const { d, w } = run;
  const adj = d.getElementById('learner-adj'), ani = d.getElementById('learner-animal');
  if (adj && ani) { adj.value = adj.options[1].value; ani.value = ani.options[1].value; adj.dispatchEvent(new w.Event('change')); }
  d.querySelector('main button.primary').click();
  await sleep(15);
}
const choiceButtons = (d) => [...d.querySelectorAll('ul.choices > li.choice button[data-choice]')];

describe('Vocabulary practice: teach a missed word (2026-12-07)', () => {
  it('carries each word\'s meaning and example beside the questions, without changing the questions or the file id', () => {
    const on = build(['meaning', 'word'], 'practice');
    const off = build(['meaning', 'word'], 'practice', { teachMissed: false });
    const a = lessonIn(on.html), b = lessonIn(off.html);
    expect(a.teachWords.rows.map((r) => r.word).sort()).toEqual(['adapt', 'habitat', 'predator', 'prey']);
    expect(a.teachWords.rows.every((r) => typeof r.def === 'string' && r.def.length > 0)).toBe(true);
    const ids = a.blocks.flatMap((bl) => bl.items.map((it) => it.id));
    expect(Object.keys(a.teachWords.by).sort()).toEqual(ids.slice().sort());
    expect(b.teachWords).toBeUndefined();
    expect(a.lessonId).toBe(b.lessonId);
    expect(JSON.stringify(a.blocks)).toBe(JSON.stringify(b.blocks));
    expect(off.built.manifest ? JSON.stringify(off.built.manifest).includes('"teachMissed":false') : /"teachMissed":false/.test(off.html)).toBe(true);
  });

  it('a check file carries no teaching data', () => {
    const check = build(['meaning', 'word'], 'check', { teacherCode: 'ABCD-1234' });
    // The player code is the same in every file, so look at the lesson data, not the whole page.
    const data = lessonIn(check.html);
    expect(data.teachWords).toBeUndefined();
    expect(/teachWords/.test(JSON.stringify(data))).toBe(false);
  });

  it('shows the card after both tries are used, never after a right answer, and notes it in the result', async () => {
    const { html } = build(['meaning', 'word'], 'practice');
    const lesson = lessonIn(html);
    const run = open(html);
    const { d } = run;
    await start(run);
    const order = (lesson.sequence || []).length ? null : lesson.blocks.flatMap((bl) => bl.items);
    // First question: two wrong picks.
    const state = () => { for (let i = 0; i < run.w.localStorage.length; i++) { const k = run.w.localStorage.key(i); if (/^alloflow-take-home:/.test(k)) return JSON.parse(run.w.localStorage.getItem(k)); } return null; };
    const byId = {}; lesson.blocks.forEach((bl) => bl.items.forEach((it) => { byId[it.id] = it; }));
    const firstId = state().items[0].itemId, first = byId[firstId];
    const wrongAt = first.choices.map((c, i) => ({ c, i })).filter((x) => x.c.text.slice(0, 80) !== first.answer).map((x) => x.i);
    choiceButtons(d)[wrongAt[0]].click();
    await sleep(5);
    expect(d.querySelector('[data-vocab-teach]')).toBeNull();
    choiceButtons(d)[wrongAt[1]].click();
    await sleep(5);
    const card = d.querySelector('[data-vocab-teach]');
    expect(card).toBeTruthy();
    const row = lesson.teachWords.rows[lesson.teachWords.by[firstId]];
    expect(text(card.querySelector('[data-vocab-teach-word]'))).toBe(row.word);
    expect(text(card.querySelector('[data-vocab-teach-def]'))).toBe('It means: ' + row.def);
    if (row.example) expect(text(card.querySelector('[data-vocab-teach-example]'))).toBe('For example: ' + row.example);
    expect(d.querySelectorAll('[data-vocab-teach]')).toHaveLength(1);
    d.querySelector('[data-next]').click();
    await sleep(10);
    // Every other question: right the first time. No card.
    let guard = 0, cards = 0;
    while (!d.querySelector('[data-save-json]') && guard++ < 40) {
      const st = state(), it = byId[String(st.items[st.index].itemId).replace(/-again$/, '')];
      const rightAt = it.choices.findIndex((c) => c.text.slice(0, 80) === it.answer);
      choiceButtons(d)[rightAt].click();
      await sleep(5);
      if (d.querySelector('[data-vocab-teach]')) cards++;
      d.querySelector('[data-next]').click();
      await sleep(10);
    }
    expect(cards).toBe(0);
    d.querySelector('[data-save-json]').click();
    const saved = JSON.parse(run.downloads[run.downloads.length - 1].body);
    const taught = saved.items.filter((it) => it.supports && it.supports.taughtWord);
    expect(taught).toHaveLength(1);
    expect(taught[0].itemId).toBe(firstId);
    expect(taught[0].correct).toBe(false);
    // The same word's other question came after the card: the result says so.
    const sameWord = saved.items.filter((it) => it.itemId !== firstId && lesson.teachWords.by[it.itemId] === lesson.teachWords.by[firstId]);
    expect(sameWord.length).toBeGreaterThan(0);
    expect(sameWord.every((it) => it.supports && it.supports.afterTeaching === 1)).toBe(true);
    const others = saved.items.filter((it) => lesson.teachWords.by[it.itemId] !== lesson.teachWords.by[firstId]);
    expect(others.some((it) => it.supports && it.supports.afterTeaching)).toBe(false);
    void order;
    run.dom.window.close();
  });

  it('shows no card when the teacher turned it off', async () => {
    const { html } = build(['meaning'], 'practice', { teachMissed: false });
    const lesson = lessonIn(html);
    const run = open(html);
    const { d } = run;
    await start(run);
    const first = lesson.blocks[0].items.find((it) => it.id === JSON.parse(run.w.localStorage.getItem([...Array(run.w.localStorage.length).keys()].map((i) => run.w.localStorage.key(i)).find((k) => /^alloflow-take-home:/.test(k)))).items[0].itemId);
    const wrongAt = first.choices.map((c, i) => ({ c, i })).filter((x) => x.c.text.slice(0, 80) !== first.answer).map((x) => x.i);
    choiceButtons(d)[wrongAt[0]].click();
    await sleep(5);
    choiceButtons(d)[wrongAt[1]].click();
    await sleep(5);
    expect(d.querySelector('[data-next]').hidden).toBe(false);
    expect(d.querySelector('[data-vocab-teach]')).toBeNull();
    run.dom.window.close();
  });
});

// The maker page: the switch is on at first, a file made with it off carries no teaching data, and the choice is kept.
describe('Make vocabulary practice: the "After a miss, teach the word" switch (2026-12-07)', () => {
  const fs = require('node:fs');
  const { TextEncoder, TextDecoder } = require('node:util');
  const pageHtml = fs.readFileSync('packets-vocab.html', 'utf8');
  const scripts = [...new JSDOM(pageHtml).window.document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
  const wait = (ms = 0) => new Promise((r) => setTimeout(r, ms));
  async function openPage(storage) {
    const saved = [];
    const dom = new JSDOM(pageHtml, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://site.test/packets-vocab.html' });
    const w = dom.window, d = w.document;
    w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = (blob) => { saved.push(blob); return 'blob:file-' + saved.length; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};
    if (storage) for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
    for (const src of scripts) w.eval(fs.readFileSync(src === 'packets_vocab_bank_en.js' ? 'tests/fixtures/packets_vocab_bank_fixture.js' : src, 'utf8'));
    await wait(5);
    const $ = (id) => d.getElementById(id);
    const fire = (node, type) => node.dispatchEvent(new w.Event(type, { bubbles: true }));
    const built = async () => { await wait(80); const b = saved.filter((x) => x.type === 'text/html').pop(); return b.text(); };
    return { w, d, $, fire, built };
  }
  const toStep3 = async (p) => {
    p.$('f-words').value = 'habitat, predator, prey, cell, bat, adapt, camouflage';
    p.fire(p.$('f-words'), 'input');
    await wait(300);
    p.$('next-1').click();
    p.$('next-2').click();
    await wait(60);
  };

  it('is on at first, and turning it off makes a file with no teaching data and the same questions', async () => {
    const p = await openPage();
    await toStep3(p);
    const box = p.$('f-teach-missed');
    expect(box.checked).toBe(true);
    expect(p.$('teach-missed-block').hidden).toBe(false);
    const on = lessonIn(await p.built());
    expect(on.teachWords.rows.length).toBeGreaterThan(3);
    box.checked = false;
    p.fire(box, 'change');
    const off = lessonIn(await p.built());
    expect(off.teachWords).toBeUndefined();
    expect(JSON.stringify(off.blocks)).toBe(JSON.stringify(on.blocks));
    expect(off.lessonId).toBe(on.lessonId);
    const kept = JSON.parse(p.w.localStorage.getItem('alloflow-packets-vocab/1'));
    expect(kept.teachMissed).toBe(false);
    p.w.close();
    // The next visit keeps the choice.
    const again = await openPage({ 'alloflow-packets-vocab/1': JSON.stringify(kept) });
    await toStep3(again);
    expect(again.$('f-teach-missed').checked).toBe(false);
    again.w.close();
  });

  it('a check turns the switch off and locks it (as it does "practice the missed ones"), and carries no teaching data', async () => {
    const p = await openPage();
    await toStep3(p);
    const mode = (value) => [...p.d.querySelectorAll('input[name="mode"]')].find((r) => r.value === value);
    mode('check').checked = true;
    p.fire(mode('check'), 'change');
    await wait(80);
    const box = p.$('f-teach-missed');
    expect([box.checked, box.disabled]).toEqual([false, true]);
    expect([p.$('f-repeat-missed').disabled]).toEqual([true]);
    expect(lessonIn(await p.built()).teachWords).toBeUndefined();
    // Back to practice: the teacher's own choice (on) is still there.
    mode('practice').checked = true;
    p.fire(mode('practice'), 'change');
    await wait(80);
    expect([box.checked, box.disabled]).toEqual([true, false]);
    expect(lessonIn(await p.built()).teachWords.rows.length).toBeGreaterThan(3);
    p.w.close();
  });
});

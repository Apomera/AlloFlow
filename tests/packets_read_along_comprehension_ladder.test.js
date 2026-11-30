// Section 4.7 tests: Read-Along comprehension questions tied to pages & evidence sentences,
// True/False and Put-in-order question types, 4-step comprehension help ladder, Check mode,
// non-AI starters, optional Suggest questions guard, and zero network/AI calls from student file.
import { afterAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const RA = require('../packet_read_along_builder.js');
const VERIFY = require('../packets_verify_core.js');
const READER = require('../packets_results_reader.js');

function loadLoader() {
  const g = { crypto: webcrypto };
  g.window = g;
  new Function('window', read('word_sounds_take_home_loader.js')).call(g, g);
  return g.AlloWordSoundsTakeHome;
}
const loader = loadLoader();

const opened = [];
afterAll(() => {
  opened.forEach((w) => { try { w.close(); } catch (_) {} });
});

const sleep = (ms = 10) => new Promise((r) => setTimeout(r, ms));
const mp3 = (text) => 'data:audio/mpeg;base64,' + Buffer.from('ID3' + text).toString('base64');
const THREE_PAGES = 'The red fox ran across the field. He hid in the tall grass.\n---\nThen the rain began to fall. He found a dry hollow log.\n---\nThe sun came out. The fox trotted home.';

function openStudentFile(html) {
  const fetched = [];
  const downloads = [];
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'https://packet.test/ra.html',
    beforeParse(w) {
      w.fetch = function (u) { fetched.push(String(u)); return Promise.reject(new Error('offline')); };
      w.Audio = class {
        constructor(src) { this.src = src || ''; this.playbackRate = 1; this.defaultPlaybackRate = 1; this.currentTime = 0; this.duration = 1; this.paused = true; }
        play() { this.paused = false; setTimeout(() => { if (!this.paused && this.onended) { this.paused = true; this.onended(); } }, 3); return Promise.resolve(); }
        pause() { this.paused = true; }
      };
      w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob:x/' + downloads.length; };
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = function () {};
      w.Element.prototype.scrollIntoView = function () {};
    },
  });
  const w = dom.window, d = w.document;
  opened.push(w);
  const q = (s) => d.querySelector(s);
  const click = (s) => { const n = typeof s === 'string' ? q(s) : s; if (!n) throw new Error('missing ' + s); n.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); return n; };
  return {
    w, d, q, click, fetched,
    start: async (name) => {
      const inp = q('#learner-name');
      if (inp) inp.value = name;
      click(Array.from(d.querySelectorAll('.card button.primary')).find((b) => !b.hidden));
      await sleep(15);
    },
    savedJson: async () => { click('[data-save-json]'); await sleep(15); return downloads[downloads.length - 1].text(); },
    savedCsv: async () => { click('[data-save-csv]'); await sleep(15); return downloads[downloads.length - 1].text(); },
  };
}

async function openMaker(beforeScript) {
  const dom = new JSDOM(read('packets-read-along.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-read-along.html',
  });
  const w = dom.window, d = w.document;
  opened.push(w);
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  if (!w.crypto || !w.crypto.subtle) Object.defineProperty(w, 'crypto', { value: webcrypto });
  w.URL.createObjectURL = () => 'blob:x/1';
  w.URL.revokeObjectURL = () => {};
  if (typeof beforeScript === 'function') beforeScript(w);
  for (const src of [
    'word_sounds_take_home_loader.js', 'packet_read_along_builder.js', 'syllable_table_en.js',
    'packets_voice_engine.js', 'packets_verify_core.js', 'packets_reopen.js',
    'packets_handoff.js', 'packets_zip.js', 'packets-read-along.js',
  ]) w.eval(read(src));
  if (d.readyState === 'loading') await new Promise((r) => d.addEventListener('DOMContentLoaded', r, { once: true }));
  await sleep(15);
  return { w, d, $: (id) => d.getElementById(id) };
}

describe('Section 4: Read-Along comprehension questions tied to reading', () => {
  it('supports up to 10 questions, True/False and Put-in-order types, page ties, evidence indices, and round-trips through readBack', () => {
    expect(RA.MAX_QUESTIONS).toBe(10);
    const cleaned = RA.cleanQuestions([
      { prompt: 'The fox hid in the tall grass.', kind: 'tf', answer: 0, page: 1, evidence: [1], skill: 'key_detail', source: 'teacher' },
      { prompt: 'Put the events in order.', kind: 'order', events: ['Ran across the field', 'Rain began to fall', 'Sun came out'], page: 3, evidence: [0, 2, 4], skill: 'sequence', source: 'teacher' },
      { prompt: 'Invalid order with only 2 events', kind: 'order', events: ['One', 'Two'] },
    ], { maxPage: 3, maxSentences: 6 });
    expect(cleaned).toHaveLength(2);
    expect(cleaned[0]).toMatchObject({ kind: 'tf', choices: ['True', 'False'], answer: 0, page: 1, evidence: [1], skill: 'key_detail', source: 'teacher' });
    expect(cleaned[1]).toMatchObject({ kind: 'order', events: ['Ran across the field', 'Rain began to fall', 'Sun came out'], page: 3, evidence: [0, 2, 4], skill: 'sequence' });

    const sentences = RA.splitPassage(THREE_PAGES);
    const clips = Object.fromEntries(sentences.map((r) => [RA.clipKey(r.text), mp3(r.text)]));
    const made = RA.lessonFromReadAlong({
      loader, title: 'Fox in the Rain', sentences, clips, pageMode: 'custom',
      helpPlan: { mode: 'dynamic' }, phase: 'Teaching',
      questions: [
        { id: 'q1', prompt: 'Where did the fox go when it rained?', kind: 'mc', choices: ['Dry hollow log', 'Tall tree', 'Deep river', 'Warm barn'], answer: 0, page: 2, evidence: [3], skill: 'key_detail', source: 'teacher' },
        { id: 'q2', prompt: 'The sun came out at the end.', kind: 'tf', answer: 0, page: 3, evidence: [4], skill: 'main_idea', source: 'teacher' },
        { id: 'q3', prompt: 'Put the events in order.', kind: 'order', events: ['Ran across the field', 'Found a dry log', 'Trotted home'], page: 3, evidence: [0, 3, 5], skill: 'sequence', source: 'teacher' },
      ],
    });
    const items = made.lesson.blocks[0].items;
    expect(items[0].questions).toBeUndefined();
    expect(items[1].questions).toHaveLength(1);
    expect(items[1].questions[0].id).toBe('q1');
    expect(items[2].questions).toHaveLength(2);

    const built = RA.buildReadAlongPacket({ made, loader });
    expect(VERIFY.verifyPacket(built.html).counts.notExpected).toBe(0);
    const back = RA.readBack(VERIFY.readParts(built.html));
    expect(back.ok).toBe(true);
    expect(back.helpPlan).toMatchObject({ mode: 'dynamic' });
    expect(back.phase).toBe('Teaching');
    expect(back.questions).toHaveLength(3);
    expect(back.questions[0]).toMatchObject({ id: 'q1', page: 2, evidence: [3], skill: 'key_detail', source: 'teacher' });
    expect(back.questions[2]).toMatchObject({ id: 'q3', kind: 'order', page: 3, evidence: [0, 3, 5], skill: 'sequence' });
  });

  it('shows page-2 question on page 2, steps through Again -> Look back -> Fewer choices -> Show me, grades Put-in-order deterministically, and makes zero network calls', async () => {
    const sentences = RA.splitPassage(THREE_PAGES);
    const clips = Object.fromEntries(sentences.map((r) => [RA.clipKey(r.text), mp3(r.text)]));
    const made = RA.lessonFromReadAlong({
      loader, title: 'Fox in the Rain', sentences, clips, pageMode: 'custom',
      helpPlan: { mode: 'dynamic' }, phase: 'Teaching',
      questions: [
        { id: 'q1', prompt: 'Where did the fox shelter?', kind: 'mc', choices: ['Hollow log', 'Tall tree', 'Deep river', 'Warm barn'], answer: 0, page: 2, evidence: [3], skill: 'key_detail', source: 'teacher' },
        { id: 'q2', prompt: 'Order the story.', kind: 'order', events: ['Ran across field', 'Found hollow log', 'Trotted home'], page: 3, evidence: [0, 3, 5], skill: 'sequence', source: 'teacher' },
      ],
    });
    const built = RA.buildReadAlongPacket({ made, loader });
    const app = openStudentFile(built.html);
    await app.start('Bold Fox');

    // Page 1 has no questions yet
    expect(app.q('[data-read-along-checks]')).toBeNull();
    app.click('[data-read-along-done]');
    await sleep(15);

    // Page 2 shows q1 right at the end of page 2
    expect(app.q('[data-check-q="q1"]')).toBeTruthy();
    expect(app.q('[data-check-q="q2"]')).toBeNull();

    // 2026-11-29: the choices are in a fixed mixed order in the file, so they are found by their words.
    const q1Btn = (words) => [...app.d.querySelectorAll('[data-check-q="q1"] [data-check-choice]')].find((b) => b.textContent === words);
    // Miss 1 -> Again
    app.click(q1Btn('Deep river'));
    expect(app.q('[data-check-help-box="q1"]').getAttribute('data-help-step')).toBe('again');

    // Miss 2 -> Look back (highlights sentence 4 -> local line 2 on page 2!)
    app.click(q1Btn('Warm barn'));
    expect(app.q('[data-check-help-box="q1"]').getAttribute('data-help-step')).toBe('look_back');
    expect(app.q('[data-read-along-line="2"]').getAttribute('data-evidence-hit')).toBe('1');
    expect(app.q('[data-evidence-quote]').textContent).toContain('dry hollow log');

    // Miss 3 -> Fewer choices (keeps the answer and one wrong choice; the other two are off)
    app.click(q1Btn('Tall tree'));
    expect(app.q('[data-check-help-box="q1"]').getAttribute('data-help-step')).toBe('fewer_choices');
    const left = [...app.d.querySelectorAll('[data-check-q="q1"] [data-check-choice]')].filter((b) => !b.disabled).map((b) => b.textContent);
    expect(left).toHaveLength(2);
    expect(left).toContain('Hollow log');

    // Pick right answer -> helpLevel = 3 (fewer_choices)
    app.click(q1Btn('Hollow log'));
    expect(app.q('[data-check-feedback="q1"]').getAttribute('data-ok')).toBe('1');

    // Advance to page 3 and test Put-in-order
    app.click('[data-read-along-done]');
    await sleep(15);
    expect(app.q('[data-check-q="q2"]')).toBeTruthy();
    // Starts scrambled (never in order): check order -> wrong -> Again step
    app.click('[data-check-order-submit="q2"]');
    expect(app.q('[data-check-help-box="q2"]').getAttribute('data-help-step')).toBe('again');
    // Sort it with the Move up buttons, as a student would.
    const want = ['Ran across field', 'Found hollow log', 'Trotted home'];
    const shown = () => [...app.d.querySelectorAll('[data-check-order="q2"] .ra-chk-order-text')].map((n) => n.textContent);
    for (let pass = 0; pass < 6 && shown().join('|') !== want.join('|'); pass++) {
      const now = shown();
      const at = now.findIndex((text, pos) => pos > 0 && want.indexOf(text) < want.indexOf(now[pos - 1]));
      app.click('[data-check-q="q2"] [data-order-up="' + at + '"]');
    }
    expect(shown()).toEqual(want);
    app.click('[data-check-order-submit="q2"]');
    expect(app.q('[data-check-feedback="q2"]').getAttribute('data-ok')).toBe('1');

    app.click('[data-read-along-done]');
    await sleep(15);
    expect(app.fetched).toEqual([]);

    const jsonText = await app.savedJson();
    const csvText = await app.savedCsv();
    const parsedJson = await READER.read(jsonText, { name: 'ra.json' });
    const parsedCsv = await READER.read(csvText, { name: 'ra.csv' });
    expect(parsedJson.ok).toBe(true);
    expect(parsedCsv.ok).toBe(true);
    expect(parsedJson.sessions[0].integrity).toBe('ok');
    expect(parsedCsv.sessions[0].integrity).toBe('ok');

    const repJson = READER.readAlongComprehensionReport(parsedJson.sessions);
    const repCsv = READER.readAlongComprehensionReport(parsedCsv.sessions);
    expect(repJson.questions).toHaveLength(2);
    expect(repJson.questions[0]).toMatchObject({ page: 2, skill: 'key_detail', helpLevel: 3, tries: 4 });
    expect(repJson.questions[1]).toMatchObject({ page: 3, kind: 'order', skill: 'sequence', helpLevel: 1, tries: 2 });
    expect(repCsv.questions[0]).toMatchObject({ page: 2, skill: 'key_detail', helpLevel: 3 });
  });

  it('Check mode gives 1 answer with no right/wrong feedback and no help steps', async () => {
    const sentences = RA.splitPassage(THREE_PAGES);
    const made = RA.lessonFromReadAlong({
      loader, title: 'Fox Check', sentences, clips: {}, pageMode: 'custom',
      helpPlan: { mode: 'check' }, phase: 'Baseline',
      questions: [
        { id: 'q1', prompt: 'The fox swam in a lake.', kind: 'tf', answer: 1, page: 1, evidence: [0], skill: 'key_detail', source: 'teacher' },
      ],
    });
    const built = RA.buildReadAlongPacket({ made, loader });
    const app = openStudentFile(built.html);
    await app.start('Calm Owl');
    app.click('[data-check-q="q1"] [data-check-choice="0"]'); // wrong (True)
    expect(app.q('[data-check-feedback="q1"]').textContent).toBe('Answer saved.');
    expect(app.q('[data-check-feedback="q1"]').getAttribute('data-ok')).toBeNull();
    expect(app.q('[data-check-help-box="q1"]').hidden).toBe(true);
    expect(app.q('[data-check-q="q1"] [data-check-choice="1"]').disabled).toBe(true);
  });

  it('hides Suggest questions with no AI set up, keeps drafts Not checked until accepted, and honors not-for-AI opt-out', async () => {
    // 1. Standalone Packets (no AI set up): Suggest button is hidden
    const standalone = await openMaker();
    expect(standalone.$('chk-suggest').hidden).toBe(true);
    // Non-AI starter fills prompt box cleanly
    standalone.$('chk-skill').value = 'vocabulary_in_context';
    standalone.$('chk-starter').click();
    expect(standalone.$('chk-prompt').value).toContain('mean in this sentence');

    // 2. Host app with AI set up: Suggest button visible; respects not-for-AI; drafts stay Not checked until Use this question
    let calls = 0;
    const withAi = await openMaker((w) => {
      w.AlloReadAlongSuggest = async () => {
        calls++;
        return [{ prompt: 'Why did the fox hide?', kind: 'mc', choices: ['To stay safe', 'To sleep'], answer: 0, page: 1, evidence: [1], skill: 'inference' }];
      };
    });
    withAi.$('f-text').value = THREE_PAGES;
    withAi.$('f-text').dispatchEvent(new withAi.w.Event('input', { bubbles: true }));
    await sleep(320);
    expect(withAi.$('chk-suggest').hidden).toBe(false);

    // Not-for-AI checked -> refuses to call AI
    withAi.$('chk-no-ai').checked = true;
    withAi.$('chk-suggest').click();
    await sleep(15);
    expect(calls).toBe(0);
    expect(withAi.$('chk-problem').textContent).toContain('not for AI');

    // Unchecked -> gets draft tagged Not checked, NOT yet in state.questions
    withAi.$('chk-no-ai').checked = false;
    withAi.$('chk-suggest').click();
    await sleep(20);
    expect(calls).toBe(1);
    expect(withAi.$('chk-drafts').hidden).toBe(false);
    expect(withAi.$('chk-drafts').textContent).toContain('Not checked');
    expect(withAi.w.AlloPacketReadAlongPage.state.questions).toHaveLength(0);

    // Accept draft -> moves into state.questions with source: 'suggested, teacher checked'
    withAi.$('chk-drafts').querySelector('[data-draft-use="0"]').click();
    expect(withAi.w.AlloPacketReadAlongPage.state.questions).toHaveLength(1);
    expect(withAi.w.AlloPacketReadAlongPage.state.questions[0].source).toBe('suggested, teacher checked');
  });

  it('renders True/False, Put-in-order, skill labels, and evidence citations in the printable worksheet and Answer Key', async () => {
    const maker = await openMaker();
    const html = maker.w.AlloReadAlongWorksheet.buildReadAlongWorksheetHtml({
      title: 'Fox Worksheet',
      text: THREE_PAGES,
      questions: [
        { id: 'q1', prompt: 'The fox hid in the tall grass.', kind: 'tf', answer: 0, evidence: [1], skill: 'key_detail' },
        { id: 'q2', prompt: 'Put the events in order.', kind: 'order', events: ['Ran across the field', 'Rain began to fall', 'Sun came out'], evidence: [0, 2, 4], skill: 'sequence' },
      ],
      includeAnswerKey: true,
    });
    const doc = new JSDOM(html).window.document;
    const part4 = doc.querySelector('[data-ra-part="writing"]').textContent;
    expect(part4).toContain('The fox hid in the tall grass.');
    expect(part4).toContain('True');
    expect(part4).toContain('False');
    expect(part4).toContain('Number 1 to 3');
    const key = doc.querySelector('[data-answer-key="true"]').textContent;
    expect(key).toContain('A. True');
    expect(key).toContain('Key detail');
    expect(key).toContain('Evidence: Sentence 2');
    expect(key).toContain('1. Ran across the field');
    expect(key).toContain('Sequence');
  });

  it('round-trips teacher question recordings on readBack, renders mic Record button on question rows, and emits theme-aware check CSS', async () => {
    const sentences = RA.splitPassage(THREE_PAGES);
    const tinyClip = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    const made = RA.lessonFromReadAlong({
      loader, title: 'Fox Voice Check', sentences, clips: {}, pageMode: 'custom',
      helpPlan: { mode: 'dynamic' }, phase: 'Teaching',
      questions: [
        { id: 'q1', prompt: 'Where did the fox hide?', kind: 'mc', choices: ['Grass', 'Cave'], answer: 0, page: 1, evidence: [1], skill: 'key_detail', source: 'teacher' },
      ],
      questionClips: {
        'Where did the fox hide?': { uri: tinyClip, source: 'teacher' },
      },
    });
    const built = RA.buildReadAlongPacket({ made, loader });
    expect(built.html).toContain('.ra-chk-help{');
    expect(built.html).toContain('[data-evidence-hit="1"]{background:var(--ok-bg)');
    expect(built.html).not.toContain('#fef08a');

    const parts = VERIFY.readParts(built.html);
    const back = RA.readBack(parts);
    expect(back.ok).toBe(true);
    expect(back.questionClips['Where did the fox hide?']).toBeTruthy();
    expect(back.questionClips['Where did the fox hide?'].uri).toBe(tinyClip);

    const maker = await openMaker();
    maker.$('f-text').value = THREE_PAGES;
    maker.$('f-text').dispatchEvent(new maker.w.Event('input', { bubbles: true }));
    await sleep(320);
    maker.$('chk-prompt').value = 'Where did the fox hide?';
    maker.$('chk-choices').value = 'Grass\nCave';
    maker.$('chk-add').click();
    expect(maker.d.querySelector('[data-chk-record]')).toBeTruthy();
    expect(maker.d.querySelector('[data-chk-record]').textContent).toBe('Record');
  });
});

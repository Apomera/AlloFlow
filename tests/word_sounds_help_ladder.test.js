import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ladder = require('../word_sounds_take_home/help_ladder.js');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
const resultsReader = require('../packets_results_reader.js');
const verify = require('../packets_verify_core.js');

const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');

describe('Section 2: word_sounds_take_home/help_ladder.js (pure functions)', () => {
  it('nextStep gives again, slower, cue, model, then null in order for the full ladder', () => {
    const plan = ladder.normalizePlan({ mode: 'dynamic', ladder: 'full' });
    expect(ladder.stepsFor(plan)).toEqual(['again', 'slower', 'cue', 'model']);
    const rec = { correct: false, done: false, stepsSeen: [] };
    const order = [];
    for (let i = 0; i < 6; i++) {
      const step = ladder.nextStep(plan, rec);
      order.push(step);
      if (step) rec.stepsSeen.push(step);
    }
    expect(order).toEqual(['again', 'slower', 'cue', 'model', null, null]);
  });

  it('nextStep gives again, model, then null for the short ladder', () => {
    const plan = ladder.normalizePlan({ mode: 'dynamic', ladder: 'short' });
    expect(ladder.stepsFor(plan)).toEqual(['again', 'model']);
    const rec = { correct: false, done: false, stepsSeen: [] };
    const order = [];
    for (let i = 0; i < 4; i++) {
      const step = ladder.nextStep(plan, rec);
      order.push(step);
      if (step) rec.stepsSeen.push(step);
    }
    expect(order).toEqual(['again', 'model', null, null]);
  });

  it('is 100% deterministic: the same record always gives the same next step (100 runs)', () => {
    const plan = ladder.normalizePlan({ mode: 'dynamic', ladder: 'full' });
    const rec = { correct: false, done: false, stepsSeen: ['again', 'slower'] };
    for (let i = 0; i < 100; i++) {
      expect(ladder.nextStep(plan, rec)).toBe('cue');
    }
  });

  it('Check mode never gives a step; Practice mode marks modeledFirst', () => {
    const checkPlan = ladder.normalizePlan({ mode: 'check' });
    expect(checkPlan).toEqual({ mode: 'check', before: false, afterMiss: false, afterItem: false, ladder: 'none' });
    expect(ladder.stepsFor(checkPlan)).toEqual([]);
    expect(ladder.nextStep(checkPlan, { correct: false, done: false, stepsSeen: [] })).toBeNull();
    expect(ladder.initialRecordMeta(checkPlan, { soundSource: 'teacher' })).toMatchObject({
      helpMode: 'check', modeledFirst: false, soundSource: 'teacher',
    });

    const practicePlan = ladder.normalizePlan({ mode: 'practice' });
    expect(practicePlan.before).toBe(true);
    expect(ladder.initialRecordMeta(practicePlan, { soundSource: 'dictionary' })).toMatchObject({
      helpMode: 'practice', modeledFirst: true, soundSource: 'dictionary',
    });
  });

  it('computeHelpLevel returns 0 for right with no help, 5 for not yet, and maps short ladder to 1 and 4', () => {
    const full = ladder.normalizePlan({ mode: 'dynamic', ladder: 'full' });
    const short = ladder.normalizePlan({ mode: 'dynamic', ladder: 'short' });
    expect(ladder.computeHelpLevel(full, { correct: true, stepsSeen: [] })).toBe(0);
    expect(ladder.computeHelpLevel(full, { correct: true, stepsSeen: ['again'] })).toBe(1);
    expect(ladder.computeHelpLevel(full, { correct: true, stepsSeen: ['again', 'slower'] })).toBe(2);
    expect(ladder.computeHelpLevel(full, { correct: true, stepsSeen: ['again', 'slower', 'cue'] })).toBe(3);
    expect(ladder.computeHelpLevel(full, { correct: true, stepsSeen: ['again', 'slower', 'cue', 'model'] })).toBe(4);
    expect(ladder.computeHelpLevel(full, { correct: false, stepsSeen: ['again', 'slower', 'cue', 'model'] })).toBe(5);
    expect(ladder.computeHelpLevel(short, { correct: true, stepsSeen: ['again'] })).toBe(1);
    expect(ladder.computeHelpLevel(short, { correct: true, stepsSeen: ['again', 'model'] })).toBe(4);
    expect(ladder.computeHelpLevel(short, { correct: false, stepsSeen: ['again', 'model'] })).toBe(5);
  });

  it('closestWrongIndex deterministically picks the closest distractor without randomness', () => {
    const choices = [{ text: 'cat' }, { text: 'dog' }, { text: 'cap' }, { text: 'sun' }];
    const idx1 = ladder.closestWrongIndex(choices, 'cat');
    expect(idx1).toBe(2);
    for (let i = 0; i < 20; i++) expect(ladder.closestWrongIndex(choices, 'cat')).toBe(idx1);
  });
});

describe('Section 2: adapter helpSteps for all 5 sound skills activities', () => {
  const ctx = { timings: ladder.TIMINGS, closestWrongIndex: ladder.closestWrongIndex };

  it('blending.helpSteps uses only item.phonemes and packet clips, closes gap on Slower, and lights boxes on Model', () => {
    const item = { target: 'cat', phonemes: ['k', 'a', 't'], sounds: ['a0', 'a1', 'a2'], wordAudio: 'a3', answerAudio: ['a3'],
      choices: [{ text: 'cat', audio: 'a3' }, { text: 'dog', audio: 'a4' }, { text: 'cap', audio: 'a5' }] };
    const steps = loader.ADAPTERS.blending.helpSteps(item, ctx);
    expect(steps.map((s) => s.id)).toEqual(['again', 'slower', 'cue', 'model']);
    expect(steps[0].gapMs).toBe(600);
    expect(steps[1].gapMs).toBe(250);
    expect(steps[2].keepChoices).toHaveLength(2);
    expect(steps[2].boxes[0].lit).toBe(true);
    expect(steps[3].boxes.every((b) => b.lit)).toBe(true);
  });

  it('segmentation.helpSteps fills box 1 on Cue and lights every box in order on Model', () => {
    const item = { target: 'k a t', phonemes: ['k', 'a', 't'], sounds: ['k', 'a', 't'], wordAudio: 'a0', answerAudio: ['a0', 'a1', 'a2', 'a3'] };
    const steps = loader.ADAPTERS.segmentation.helpSteps(item, ctx);
    expect(steps.map((s) => s.id)).toEqual(['again', 'slower', 'cue', 'model']);
    expect(steps[1].rate).toBe(0.7);
    expect(steps[2].boxes[0]).toMatchObject({ lit: true, filled: true, label: 'k' });
    expect(steps[2].boxes[1].lit).toBe(false);
    expect(steps[3].boxes.map((b) => b.label)).toEqual(['k', 'a', 't']);
    expect(steps[3].boxes.every((b) => b.lit)).toBe(true);
  });

  it('isolation.helpSteps lights the asked box and trims choices to 2 on Cue', () => {
    const item = { position: 2, target: 't', phonemes: ['k', 'a', 't'], phonemeClips: ['a1', 'a2', 'a3'], wordAudio: 'a0',
      introAudio: ['a4', 'a0'], answerAudio: ['a0', 'a3'],
      choices: [{ label: 't', audio: 'a3' }, { label: 's', audio: 'a5' }, { label: 'm', audio: 'a6' }] };
    const steps = loader.ADAPTERS.isolation.helpSteps(item, ctx);
    expect(steps.map((s) => s.id)).toEqual(['again', 'slower', 'cue', 'model']);
    expect(steps[2].boxes[2].lit).toBe(true);
    expect(steps[2].boxes[0].lit).toBe(false);
    expect(steps[2].keepChoices).toHaveLength(2);
    expect(steps[3].boxes.every((b) => b.lit)).toBe(true);
  });

  it('counting.helpSteps fills box 1 on Cue and lights all boxes with showCount on Model', () => {
    const item = { target: '3', phonemes: ['k', 'a', 't'], phonemeClips: ['a1', 'a2', 'a3'], wordAudio: 'a0' };
    const steps = loader.ADAPTERS.counting.helpSteps(item, ctx);
    expect(steps.map((s) => s.id)).toEqual(['again', 'slower', 'cue', 'model']);
    expect(steps[2].boxes[0]).toMatchObject({ lit: true, filled: true, label: 'k' });
    expect(steps[3].showCount).toBe(3);
    expect(steps[3].boxes.every((b) => b.lit)).toBe(true);
  });

  it('manipulation.helpSteps lights the sound to change on Cue and swaps it on Model', () => {
    const item = { target: 'sat', type: 'substitution', phonemes: ['m', 'a', 't'], targetPhonemes: ['s', 'a', 't'], changeIndex: 0,
      phonemeClips: ['a1', 'a2', 'a3'], wordAudio: 'a0', instruction: ['a4', 'a1'], answerAudio: ['a5'],
      choices: [{ text: 'sat', audio: 'a5' }, { text: 'cat', audio: 'a6' }, { text: 'dog', audio: 'a7' }] };
    const steps = loader.ADAPTERS.manipulation.helpSteps(item, ctx);
    expect(steps.map((s) => s.id)).toEqual(['again', 'slower', 'cue', 'model']);
    expect(steps[2].boxes[0].lit).toBe(true);
    expect(steps[2].keepChoices).toHaveLength(2);
    expect(steps[3].swap).toEqual({ index: 0, type: 'substitution' });
    expect(steps[3].boxes[0].nextLabel).toBe('s');
    expect(steps[3].boxes.every((b) => b.lit)).toBe(true);
  });
});

describe('Section 2 & 3: end-to-end packet execution, results recording, and Teacher Help needed report', () => {
  function runOfflinePacket(html) {
    const fetched = [];
    const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.test/file.html' });
    const w = dom.window, d = w.document;
    w.fetch = (u) => { fetched.push(String(u)); return Promise.reject(new Error('offline')); };
    w.Audio = class FakeAudio {
      constructor() { this.preservesPitch = true; this.playbackRate = 1; }
      play() { setTimeout(() => { if (this.onended) this.onended(); }, 0); return Promise.resolve(); }
      pause() {}
    };
    const downloads = [];
    w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob:test/' + downloads.length; };
    w.URL.revokeObjectURL = () => {};
    w.Blob = class FakeBlob { constructor(parts, opts) { this.body = parts.join(''); this.type = (opts && opts.type) || ''; } };
    w.HTMLAnchorElement.prototype.click = function () {};
    return { dom, w, d, fetched, downloads };
  }

  it('Dynamic check packet steps through Again -> Slower -> Cue, records helpMode/helpLevel/stepsSeen/phase, and makes zero network/AI calls', async () => {
    const built = await builder.buildPacket({
      words: ['cat', 'dog'],
      activities: ['blending'],
      seed: 1,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'dynamic', ladder: 'full' },
      phase: 'Teaching',
      own: { cat: { sounds: { sounds: ['k', 'a', 't'], confirmedBy: 'teacher', confirmedAt: '2026-11-27T12:00:00.000Z' } } },
    });
    expect(verify.verifyPacket(built.html).result).toBe('closed');
    expect(built.html).not.toMatch(/generativelanguage\.googleapis\.com|callGemini|callImagen/i);
    expect(built.manifest.helpPlan).toEqual({ mode: 'dynamic', before: false, afterMiss: true, afterItem: true, ladder: 'full' });
    expect(built.manifest.phase).toBe('Teaching');

    const run = runOfflinePacket(built.html);
    const { d } = run;
    // Start packet with code name.
    const adj = d.getElementById('learner-adj');
    const ani = d.getElementById('learner-animal');
    if (adj && ani) { adj.value = 'Bold'; ani.value = 'Fox'; adj.dispatchEvent(new run.w.Event('change')); }
    d.querySelector('button.primary').click(); // Start
    await new Promise((r) => setTimeout(r, 15));

    // Item 1: miss once -> 'again', miss again -> 'slower', then answer correctly -> helpLevel = 2!
    const getButtons = () => [...d.querySelectorAll('ul.choices > li.choice button.primary')];
    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    const item1 = lesson.blocks[0].items[0];
    const rightIdx1 = item1.choices.findIndex((c) => c.text.toLowerCase() === item1.target.toLowerCase());
    const wrongIndices1 = item1.choices.map((_, idx) => idx).filter((idx) => idx !== rightIdx1);

    getButtons()[wrongIndices1[0]].click();
    expect(d.querySelector('[data-help-step="again"]')).toBeTruthy();
    expect(d.querySelector('[data-help-repeat]')).toBeTruthy();

    getButtons()[wrongIndices1[1]].click();
    expect(d.querySelector('[data-help-step="slower"]')).toBeTruthy();

    getButtons()[rightIdx1].click();
    d.querySelector('[data-next]').click();
    await new Promise((r) => setTimeout(r, 15));

    // Item 2: answer right on first try -> helpLevel = 0!
    const item2 = lesson.blocks[0].items[1];
    const rightIdx2 = item2.choices.findIndex((c) => c.text.toLowerCase() === item2.target.toLowerCase());
    getButtons()[rightIdx2].click();
    // 2026-12-09: Fewer words on screen (owner): the activity's own praise; the results still record level 0 (checked below).
    expect(d.querySelector('[data-feedback]').textContent).toContain('Yes! You blended the sounds.');
    expect(d.querySelector('[data-feedback]').textContent).not.toContain('Right with no help');
    d.querySelector('[data-next]').click();
    await new Promise((r) => setTimeout(r, 15));

    // Finish screen shows light mastery line ("Right with no help: 1 of 2.") and zero network calls.
    expect(d.querySelector('[data-help-mastery]').textContent).toBe('Right with no help: 1 of 2.');
    // 2026-12-09 (owner): for the adult, in the closed "For grown-ups" part, not beside the student's score.
    expect(d.querySelector('[data-help-mastery]').closest('details[data-grown-ups]').open).toBe(false);
    expect(d.querySelector('.hero').textContent).not.toContain('Right with no help');
    expect(run.fetched).toEqual([]);

    // Save JSON and CSV results and parse both with packets_results_reader.js.
    d.querySelector('[data-save-csv]').click();
    d.querySelector('[data-save-json]').click();
    expect(run.downloads).toHaveLength(2);
    const csvText = run.downloads[0].body;
    const jsonData = JSON.parse(run.downloads[1].body);

    expect(csvText).toContain('help_mode');
    expect(csvText).toContain('help_level');
    expect(csvText).toContain('steps_seen');
    expect(jsonData.items[0]).toMatchObject({ helpMode: 'dynamic', helpLevel: 2, stepsSeen: ['again', 'slower'], modeledFirst: false, phase: 'Teaching' });
    expect(jsonData.items[1]).toMatchObject({ helpMode: 'dynamic', helpLevel: 0, stepsSeen: [], modeledFirst: false, phase: 'Teaching' });

    const parsedCsv = await resultsReader.read(csvText, { name: 'res.csv' });
    expect(parsedCsv.ok).toBe(true);
    expect(parsedCsv.sessions[0].items[0]).toMatchObject({ helpMode: 'dynamic', helpLevel: 2, phase: 'Teaching' });
    const parsedJson = await resultsReader.read(JSON.stringify(jsonData), { name: 'res.json' });
    expect(parsedJson.ok).toBe(true);
    expect(parsedJson.sessions[0].items[0]).toMatchObject({ helpMode: 'dynamic', helpLevel: 2, phase: 'Teaching' });

    // Build Section 3 Teacher "Help needed" report across 2 dates -> produces over-time series & CSV!
    const day2 = JSON.parse(JSON.stringify(jsonData));
    day2.sessionId = 'sess-2';
    day2.startedLocal = '2026-12-02T10:00:00-05:00';
    day2.finishedLocal = '2026-12-02T10:03:00-05:00';
    day2.items.forEach((it) => { it.helpLevel = 0; it.stepsSeen = []; it.correct = true; it.firstTry = true; });
    const parsedDay2 = await resultsReader.read(JSON.stringify(day2), { name: 'res2.json' });
    expect(parsedDay2.ok).toBe(true);
    const report = resultsReader.helpNeededReport([parsedJson.sessions[0], parsedDay2.sessions[0]]);
    expect(report.skills).toHaveLength(1);
    expect(report.skills[0].name).toBe('Blend Sounds');
    expect(report.skills[0].series).toHaveLength(2);
    expect(report.skills[0].summaryLine).toContain('Blend Sounds: 3 of 4 with no help.');
    expect(report.skills[0].uncheckedWords).toContain('dog');
    expect(report.skills[0].uncheckedWords).not.toContain('cat');
    const helpCsv = resultsReader.helpNeededCsv([parsedJson.sessions[0]], 'Bold Fox');
    expect(helpCsv).toContain('sound_source');
    expect(helpCsv).toContain('Teaching');
    run.dom.window.close();
  });

  it('Check mode gives 1 try, forces showLetters off, shows no right/wrong feedback, and shows no mastery star/score', async () => {
    const built = await builder.buildPacket({
      words: ['cat', 'dog'],
      activities: ['blending'],
      seed: 2,
      showLetters: true, // Check mode must turn letter hints off
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'check' },
      phase: 'Baseline',
    });
    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    expect(lesson.showLetters).toBe(false);
    const run = runOfflinePacket(built.html);
    const { d } = run;
    const adj = d.getElementById('learner-adj');
    const ani = d.getElementById('learner-animal');
    if (adj && ani) { adj.value = 'Calm'; ani.value = 'Owl'; adj.dispatchEvent(new run.w.Event('change')); }
    d.querySelector('button.primary').click(); // Start
    await new Promise((r) => setTimeout(r, 15));
    // Click wrong answer -> item ends in 1 try, no right/wrong text, no .right highlight!
    const item1 = lesson.blocks[0].items[0];
    const wrongIdx = item1.choices.findIndex((c) => c.text.toLowerCase() !== item1.target.toLowerCase());
    d.querySelectorAll('ul.choices > li.choice button.primary')[wrongIdx].click();
    expect(d.querySelector('[data-feedback]').textContent).not.toMatch(/wrong|correct|yes|missed/i);
    expect(d.querySelector('li.choice.right')).toBeNull();
    expect(d.querySelector('[data-help-step]')).toBeNull();
    d.querySelector('[data-next]').click();
    await new Promise((r) => setTimeout(r, 15));
    d.querySelectorAll('ul.choices > li.choice button.primary')[0].click();
    d.querySelector('[data-next]').click();
    await new Promise((r) => setTimeout(r, 15));
    expect(d.querySelector('[data-help-check-finish]')).toBeTruthy();
    expect(d.querySelector('[data-help-mastery]')).toBeNull();
    expect(d.querySelector('.done-star')).toBeNull();
    run.dom.window.close();
  });

  it('preserves helpPlan and phase on reopen, includes theme-aware ladder CSS, and exports group help-needed CSV', async () => {
    const reopen = require('../packets_reopen.js');
    const built = await builder.buildPacket({
      words: ['cat', 'dog'],
      activities: ['blending'],
      seed: 1,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'dynamic', before: false, afterMiss: true, afterItem: true, ladder: 'short' },
      phase: 'Teaching',
    });
    expect(built.html).toContain('.help-ladder-box.is-lit{background:var(--accent);color:var(--accent-ink)');
    const back = reopen.read(built.html, {
      verify, wordSounds: ['blending', 'segmentation'], activities: ['blending', 'segmentation'],
      seeds: { A: 1, B: 2, C: 3 }, labels: [],
    });
    expect(back.ok).toBe(true);
    expect(back.helpPlan).toEqual({ mode: 'dynamic', before: false, afterMiss: true, afterItem: true, ladder: 'short' });
    expect(back.phase).toBe('Teaching');

    const groupCsv = resultsReader.groupHelpNeededCsv([
      { label: 'Bold Fox', sessions: [{ date: '2026-11-27', items: [{ activity: 'blending', helpMode: 'dynamic', helpLevel: 2, correct: true, tries: 2 }] }] },
      { label: 'Calm Owl', sessions: [{ date: '2026-11-27', items: [{ activity: 'blending', helpMode: 'dynamic', helpLevel: 0, correct: true, tries: 1 }] }] },
    ]);
    expect(groupCsv).toContain('"skill","students","right_no_help","items","most_common_step","students_needing_help"');
    expect(groupCsv).toContain('"Blend Sounds","2","1","2","slower","Bold Fox"');
  });

  it('wording stays free of banned clinical, norm, and claims.mustNot phrases', () => {
    const files = ['word_sounds_take_home/help_ladder.js', 'packets-make.html', 'packets-make.js', 'packets_results_reader.js', 'packets-results.js'];
    for (const f of files) {
      const s = readFileSync(f, 'utf8');
      expect(s, f).not.toMatch(/\bFERPA compliant\b|\bnorm-referenced\b|\bat grade level\b|\bassessment of dyslexia\b/i);
    }
  });
});

import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
require('../word_sounds_take_home_loader.js');
const bank = require('../packets_pathway_bank.js');
const engine = require('../packets_pathway_engine.js');
const offline = require('../packet_pathway_builder.js');
const upper = require('../packets_pathway_powerup.js');
const deep = require('../packets_pathway_deep_banks.js');
const starter = require('../packet_hs_placement_builder.js');
const passages = require('../packets_comp_passages.js');
const comp = require('../packet_comprehension_builder.js');
const reader = require('../packets_results_reader.js');
const steps = Array.from({ length: 16 }, (_, i) => i + 1);

function choices(items) {
  const tally = { positions: [0, 0, 0, 0], longest: 0, shortest: 0 };
  for (const q of items) {
    const key = q.answer ?? q.choices.indexOf(q.target);
    assert.equal(new Set(q.choices.map(s => s.trim().toLowerCase())).size, 4, q.id);
    assert(key >= 0 && key < 4, q.id);
    if (q.guidedChoices) assert.equal(q.guidedChoices[q.guidedAnswer], q.choices[key], q.id);
    tally.positions[key]++;
    const lengths = q.choices.map(s => s.length);
    if (lengths.indexOf(Math.max(...lengths)) === key) tally.longest++;
    if (lengths.indexOf(Math.min(...lengths)) === key) tally.shortest++;
  }
  return tally;
}

describe('Provisional reading starts and protected evidence', () => {
  it('has two distinct starters with balanced keys in each strand across seeds', () => {
    const seen = new Set();
    for (const form of ['A', 'B']) {
      const first = starter.buildLesson({ placementForm: form });
      expect(first.form).toBe(form);
      expect(first.revision).toBe(2);
      for (const q of first.blocks[0].items) {
        expect(seen.has(q.prompt)).toBe(false);
        seen.add(q.prompt);
        expect(q.optionIds[q.choices.indexOf(q.target)]).toBe(q.targetId);
        expect(q.maxAttempts).toBe(1);
      }
      for (const seed of ['K7', 'Y2', 'A91', 'station-4']) {
        const items = starter.buildLesson({ seed, placementForm: form }).blocks[0].items;
        expect(items.length).toBe(24);
        expect(starter.buildLesson({ seed, form }).blocks[0].items).toEqual(items);
        for (const strand of ['word_study', 'grammar', 'comprehension']) {
          const group = items.filter(q => q.strand === strand);
          const scores = choices(group);
          expect(scores.positions).toEqual([2, 2, 2, 2]);
          expect(Math.max(scores.longest, scores.shortest)).toBeLessThan(6);
        }
        const result = starter.computePlacement(items.map(q => ({ ...q, correct: q.choices[0] === q.target })));
        for (const s of Object.values(result.strands)) {
          expect(s).toMatchObject({ correct: 2, provisional: true, needsTeacherCheck: true });
          expect(s.track).not.toBe('advanced');
        }
      }
    }
    expect(seen.size).toBe(48);
    const practice = new Set([...upper.POWERUP_ITEMS, ...bank.ITEMS].map(q => q.prompt + '|' + q.stimulus));
    for (const p of bank.PLACEMENT_ITEMS) expect(practice.has(p.prompt + '|' + p.stimulus)).toBe(false);
  });

  it('tests compiled choices in every published passage and follows the evidence through sentence reflow', () => {
    const mc = [], ids = new Set(), corrections = {};
    for (const p of passages.PASSAGES) {
      const lesson = comp.buildLesson({ passageId: p.id, mode: 'check' });
      expect(lesson.revision).toBe(2);
      const questions = lesson.blocks.filter(b => b.activity === 'comp_passage_item').flatMap(b => b.items);
      const proof = lesson.blocks.filter(b => b.activity === 'comp_evidence_click').flatMap(b => b.items);
      expect(questions.length).toBe(4);
      expect(proof.length).toBe(1);
      mc.push(...questions);
      const q = proof[0];
      for (const anchor of q.evidenceAnchors) {
        const [para, line] = anchor.at;
        expect(ids.has(anchor.id)).toBe(false);
        ids.add(anchor.id);
        expect(q.paragraphs[para][line]).toContain(anchor.excerpt);
      }
      expect(q.evidenceAnchors[0].id).toBe(q.id + '-proof');
      expect(q.target).toBe(q.evidenceAnchors[0].at.join(':'));
      if (['nb_q2', 'ms_q2', 'of_q2'].includes(q.id)) corrections[q.id] = q.target;
    }
    expect(corrections).toEqual({ nb_q2: '0:3', ms_q2: '1:2', of_q2: '2:1' });
    const t = choices(mc);
    expect(mc.length).toBeGreaterThanOrEqual(216);
    expect(Math.max(...t.positions) - Math.min(...t.positions)).toBeLessThanOrEqual(2);
    expect(Math.max(t.longest, t.shortest)).toBeLessThan(mc.length * 0.36);
    const p = passages.getPassage('comp_lit_hs_mill_shift');
    const moved = passages.resolvePassage({ ...p, text: 'An added paragraph.\n\n' + p.text });
    expect(moved.items.find(q => q.id === 'ms_q2').evidenceParagraph).toBe(2);
    for (const text of ['Missing.', p.text + '\n\n' + p.text]) {
      expect(() => passages.resolvePassage({ ...p, text })).toThrow(/evidence/);
    }
  });

  it('recognizes the earlier elementary kite evidence in returns and after reflow of an honorific', async () => {
    const q = { kind: 'evidence_click', id: 'e23_kite_q2', workedExplanation: 'Paragraph 1, Sentence 1' };
    const evidence = '"Think of the tail like a boat\'s rudder," Mr. Patel explained.';
    const text = 'The wind picked up. ' + evidence + ' He showed the kite.';
    for (const splitter of [comp.splitPassage, passages.splitPassage]) {
      const paras = splitter(text);
      const item = passages.anchoredItems([q], paras)[0];
      expect(item.evidenceAnchors[0]).toEqual({ id: 'e23_kite_q2-proof', excerpt: evidence, at: [0, 1] });
      expect(() => passages.anchoredItems([q], splitter(text.replace('rudder', 'sail')))).toThrow();
    }
    const data = { kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'A8', learner: 'K7',
      startedLocal: '2026-01-10T09:00:00', finishedLocal: '2026-01-10T09:12:00',
      packet: { id: 'oer_elem_t1_w5', version: 'p1' },
      items: [{ itemId: 's3-e23_kite_q2', activity: 'comp_evidence_click', responses: ['2:2'], done: true, attempts: 1 }] };
    const session = (await reader.read(JSON.stringify(data))).sessions[0];
    expect(session.readingReview.affectedEvidence).toEqual(['e23_kite_q2']);
    expect(session.items[0].practice).toBe(true);
  });

  it('preserves old word definitions as practice in direct and weekly returns without changing other word work', async () => {
    for (const [version, expected] of [['1', true], ['p80bac1', true], ['2', false], ['r2-updated', false]]) {
      const input = {
        kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'WORD-6', learner: 'K7',
        packet: { id: 'reading', version }, startedLocal: '2026-01-10T09:00:00', finishedLocal: '2026-01-10T09:02:00',
        items: ['mp-mean-1-magnet', 's1-mp-mean-3-publish', 'mp-transfer-signal', 'mp-peel-1-magnet'].map((id, i) => ({
          itemId: id, activity: i === 3 ? 'morph_peel' : 'morph_meaning', responses: ['previous definition'],
          done: true, correct: true, firstTry: true, attempts: 1
        }))
      };
      const s = (await reader.read(JSON.stringify(input))).sessions[0];
      expect(s.items.map(q => q.practice)).toEqual([expected, expected, expected, false]);
      expect(s.items[0].responses).toEqual(['previous definition']);
      expect(s.readingReview?.earlierMeanings || 0).toBe(expected ? 3 : 0);
      if (expected) expect(reader.readingNotices([s])[0].note).toContain('Earlier word meanings');
    }
  });

  it('keeps the original work and marks only affected older choices and evidence as practice', async () => {
    const input = {
      kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'READING-7', learner: 'T7',
      packet: { id: 'reading', version: '1' }, startedLocal: '2026-01-10T09:00:00', finishedLocal: '2026-01-10T09:12:00',
      items: ['s2-ms_q2', 'nb_q2', 'of_q2', 'fs_q2', 's2-ms_q1', 'pl-ws-1'].map((id, i) => ({
        itemId: id, activity: i === 5 ? 'hs_placement_item' : i === 4 ? 'comp_passage_item' : 'comp_evidence_click',
        responses: ['first response'], done: true, correct: true, firstTry: true, attempts: 1
      }))
    };
    const s = (await reader.read(JSON.stringify(input))).sessions[0];
    expect(s.readingReview).toMatchObject({ oldStarter: true, affectedEvidence: ['ms_q2', 'nb_q2', 'of_q2'], earlierChoices: 1 });
    expect(s.items.map(q => q.practice).slice(0, 5)).toEqual([true, true, true, false, true]);
    expect(s.items[0]).toMatchObject({ correct: true, responses: ['first response'] });
    expect(reader.readingNotices([s])[0].note).toContain('Earlier reading starter');
    input.packet.version = 'r2-updated';
    input.items.pop();
    const revised = (await reader.read(JSON.stringify(input))).sessions[0];
    expect(revised.items.some(q => q.practice)).toBe(false);
  });
});

describe('School practice and follow-up', () => {
  it('uses ten separate practice-only warm-ups at each step with no scored item previews', () => {
    const ids = new Set(), prompts = new Set();
    for (const step of steps) {
      const data = offline.buildPayload({currentStep: step, radius: 0, schoolMode: true});
      const cards = bank.getWarmUpCards(step);
      expect(data.warmUpCards[step]).toEqual(cards);
      expect(cards).toHaveLength(10);
      for (const q of [...data.items, ...bank.PLACEMENT_ITEMS]) {
        expect(q.id.startsWith('warm-')).toBe(false);
        prompts.add(q.prompt + '|' + q.stimulus);
      }
      for (const card of cards) {
        expect(new Set(card.choices).size).toBe(4);
        expect(card.choices[card.answer]).toBeTruthy();
        expect(card.practice).toBe(true);
        ids.add(card.id);
      }
      expect(Math.max(...choices(cards).positions)).toBe(3);
    }
    expect(ids.size).toBe(160);
    for (const card of steps.flatMap(bank.getWarmUpCards)) {
      expect(prompts.has(card.prompt + '|' + card.stimulus)).toBe(false);
    }
  });

  it('counts today and the preceding six local dates, never lifetime minutes or invalid dates', () => {
    const p = engine.createProfile({ schoolMode: true });
    const d = new Date(2026, 2, 10, 7, 30);
    p.weeklyGoalMin = 15;
    p.activeMinutes = 500;
    p.activeSeconds = 30000;
    expect(engine.getWeeklyUsage(p, d)).toMatchObject({ known: false, weeklyMinutes: null, met: false });
    p.weeklyLog = { '2026-03-03': 8000, '2026-03-02': 10, '2026-03-11': 300, '2026-02-30': 400, '2026-02-08': 3600 };
    expect(engine.getWeeklyUsage(p, d)).toMatchObject({ known: true, weeklyMinutes: 0, weeklySeconds: 0, pct: 0 });
    p.weeklyLog['2026-03-04'] = 600;
    engine.recordActiveSeconds(p, 299, d);
    expect(engine.getWeeklyUsage(p, d)).toMatchObject({ weeklySeconds: 899, weeklyMinutes: 14, remainingMinutes: 1, met: false });
    engine.recordActiveSeconds(p, 1, d);
    expect(engine.getWeeklyUsage(p, d)).toMatchObject({ weeklySeconds: 900, met: true, pct: 100 });
    expect(engine.getWeeklyUsage(p, new Date(2026, 3, 8))).toMatchObject({ weeklySeconds: 0, met: false });
  });

  it('balances each main bank, including the choices in the small take-home sets', () => {
    for (const pool of [bank.ITEMS, bank.PLACEMENT_ITEMS, deep.FLUENCY_ITEMS, deep.VOCAB_ITEMS, upper.POWERUP_ITEMS]) {
      const t = choices(pool);
      expect(t.positions).toEqual(Array(4).fill(pool.length / 4));
      expect(Math.max(t.longest, t.shortest)).toBeLessThan(pool.length * 0.4);
    }
    for (const s of steps) {
      const data = offline.buildPayload({ currentStep: s, radius: 0 });
      for (const strand of data.rules[s].strands) {
        const set = data.items.filter(q => q.strand === strand);
        expect(new Set(set.map(q => q.prompt + '|' + q.stimulus + '|' + q.targetWord)).size).toBeGreaterThanOrEqual(4);
      }
      if (s <= 10) for (const source of ['deep_fluency', 'deep_vocab']) {
        expect(choices(data.items.filter(q => q.source === source)).positions).toEqual([1, 1, 1, 1]);
      }
    }
  });

  it('selects an unseen, exact-skill question after export and restore for every core and word item', () => {
    const original = [...bank.ITEMS, ...upper.POWERUP_ITEMS, ...deep.FLUENCY_ITEMS, ...deep.VOCAB_ITEMS];
    const now = new Date(2026, 4, 1, 9).getTime();
    for (const q of original) {
      const p = engine.createProfile({ schoolMode: true, startStep: q.step });
      engine.recordOutcome(p, q, { outcome: 'mastered', correct: true }, { now });
      const key = 'step' + q.step + ':' + q.skillCode;
      const saved = engine.importBackpack(engine.exportBackpack(p)).profile;
      const next = engine.selectNextItem(saved, { now: now + 8 * 86400000, reviewKey: key });
      assert(next && next._isSpacedReview, q.id);
      assert.equal(next.skillCode, q.skillCode, q.id);
      assert.equal(next.strand, q.strand, q.id);
      assert.notEqual(next.id, q.id);
      assert.notEqual(next.stimulus, q.stimulus);
      assert.notEqual(next.stimulus, q.microLesson.checkStimulus);
      choices([next]);
    }
  }, 30000);

  it('does not let a differently named copy or a related digraph clear a pending sh/ch check', () => {
    const p = engine.createProfile({ schoolMode: true, startStep: 4 });
    const q = bank.getItemById('s4_01');
    const key = 'step4:digraph_sh_ch';
    const now = new Date(2026, 4, 1, 9).getTime();
    const later = now + 86400000;
    engine.recordOutcome(p, q, { outcome: 'completed_guided', correct: true, helpLevel: 1, stepsSeen: 2 }, { now });
    const due = p.skillRetention[key].nextReviewAt;
    const related = bank.getItemsForStep(4).find(it => it.strand === q.strand && it.skillCode !== q.skillCode);
    for (const item of [related, { ...q, id: 'renamed' }]) {
      engine.recordOutcome(p, { ...item, _reviewKey: key, _isSpacedReview: true }, { outcome: 'mastered', correct: true }, { now: later });
      expect(p.skillRetention[key]).toMatchObject({ nextReviewAt: due, needsRepair: true });
    }
    const fresh = engine.selectNextItem(p, { now: later, reviewKey: key });
    expect(fresh.skillCode).toBe(q.skillCode);
    engine.recordOutcome(p, fresh, { outcome: 'mastered', correct: true }, { now: later });
    expect(p.skillRetention[key].needsRepair).toBeFalsy();
    expect(p.skillRetention[key].nextReviewAt).toBeGreaterThan(later);
  });
});

// Expose the private state only in the test string. Simulate real button clicks,
// including help, repeat practice and the sentence-selection Story Check.
function walk(step,assist=false,pattern='exact',observe){
  const hook='startItem(pickNext("", ""));\n})();';
  const html=offline.buildOfflineWindowHtml({currentStep:step,radius:0,learnerCode:'T7'}).replace(hook,'window.inspectRun = {state,coverage,buildResultObj,exportCsv};\n'+hook);
  const dom=new JSDOM(html,{runScripts:'dangerously',url:'file:///reading.htm'});
  const w=dom.window, d=w.document, api=w.inspectRun;
  function choose(index,kind='data-pw-choice'){
    const target=d.querySelector('['+kind+'="'+index+'"]');
    if(!target)throw new Error('Step '+step+' missing option '+kind+' '+index+' '+d.querySelector('#pw-stage').textContent.slice(0,120));
    target.click();
  }
  let hints=new Set(), trials=0;
  try {
    while(api.state.activeItem && trials++<45 && !api.state.celebration){
      const q=api.state.activeItem;
      const phase=api.state.branch.phase;
      if(phase==='standard'){
        const miss=assist&&!hints.has(q.strand);
        if(miss)hints.add(q.strand);
        let c=q.choices;
        let ix=miss?(q.answer+1)%q.choices.length:pattern==='first'?0:pattern==='long'?c.map(s=>s.length).indexOf(Math.max(...c.map(s=>s.length))):q.answer;
        choose(ix);
      }else if(phase==='guided')choose(q.guidedAnswer);
      else choose(q.microLesson.checkAnswer);
    }
    const before=api.coverage(step);
    if(pattern==='exact'){
      assert(!before.complete && !before.story && before.count===8);
      assert(!api.state.activeItem && trials<45);
    }
    d.getElementById('pw-story').click();
    for(let n=0;n<12&&api.state.story;n++){
      const s=api.state.story,q=s.cap.questions[s.index];
      const isEvidence=q.kind==='evidence_click';
      const c=isEvidence?s.cap.sentences:q.choices;
      const ix=pattern==='first'?0:pattern==='long'?c.map(s=>s.length).indexOf(Math.max(...c.map(s=>s.length))):isEvidence?q.evidenceIndex:q.answer;
      choose(ix,isEvidence?'data-evidence-sentence':'data-pw-choice');
    }
    const after=api.coverage(step);
    if(pattern==='exact')assert(after.complete && after.story);
    if(observe)observe(api,w);
    return {step,trials,assisted:hints.size,after};
  }finally{w.close()}
}

describe('Generated student packets and both return formats', () => {
  it('continues in a private file through a clue, a story, a warm-up, a book and separate returns', () => {
    const original = offline.buildOfflineWindowHtml({ currentStep: 4, radius: 0, learnerCode: 'K7', schoolMode: true });
    let w, file;
    function open(source) {
      if (w) w.close();
      w = new JSDOM(source, { runScripts: 'dangerously', url: 'file:///step.html',
        beforeParse(win) {
          win.Blob = class { constructor(parts) { this.text = parts.join(''); } };
          win.URL.createObjectURL = b => { file = { text: b.text }; return 'blob:local'; };
          win.HTMLAnchorElement.prototype.click = function() { file.name = this.download; };
        } }).window;
    }
    const one = q => w.document.querySelector(q), click = q => one(q).click();
    const choose = n => click('[data-pw-choice="' + n + '"]');
    function pause() {
      file = null;
      click('#pw-pause');
      expect(file.name).toBe('Continue-K7-step-4.html');
      expect(file.text).not.toMatch(/localStorage|sessionStorage|indexedDB|https?:\/\//);
      expect(file.text.length).toBeLessThan(original.length + 30000);
      open(file.text);
      expect(one('#pw-save-status').textContent).toContain('Continuing your work, K7');
    }
    try {
      open(original);
      const data = JSON.parse(one('#pw-data').textContent);
      const it = data.items[0], wrong = (it.answer + 1) % it.choices.length;
      click('#pw-big'); click('#pw-hc');
      choose(wrong);
      expect(one('.pw-word-model, .pw-cue')).toBeTruthy();
      pause();
      expect(one('#pw-big').getAttribute('aria-pressed')).toBe('true');
      expect(one('#pw-hc').getAttribute('aria-pressed')).toBe('true');
      expect(one('[data-pw-help]')).toBeNull();
      choose(it.guidedAnswer);
      click('#pw-story');
      const story = data.storyForms[4][0];
      function answerStory(q) {
        if (q.kind === 'evidence_click') click('[data-evidence-sentence="' + q.evidenceIndex + '"]');
        else choose(q.answer);
      }
      answerStory(story.questions[0]);
      pause();
      expect(one('#pw-stage').textContent).toContain('Question 2 of');
      click('#pw-story'); click('#pw-story');
      expect(one('#pw-stage').textContent).toContain('Question 2 of');
      story.questions.slice(1).forEach(answerStory);
      click('#pw-warmup');
      const cards = data.warmUpCards[4];
      const warm = q => click('[data-wu-choice="' + q.answer + '"]');
      warm(cards[0]);
      pause();
      expect(one('#pw-stage').textContent).toContain('Card 2 of 10');
      cards.slice(1).forEach(warm);
      expect(one('#pw-stage').textContent).toContain('Check oral reading separately');
      click('#pw-book'); click('#pw-book-next'); pause();
      expect(one('.pw-reader').textContent).toContain('Page 2 of');
      click('#pw-book'); click('#pw-json');
      const first = JSON.parse(file.text);
      expect(first.items[0]).toMatchObject({ itemId: it.id, correct: true, firstTry: false,
        responses: [it.choices[wrong], it.guidedChoices[it.guidedAnswer]], helpMode: 'guided' });
      expect(first.pathwayEvidence.coverage[0]).toMatchObject({ count: 0, story: true });
      expect(first.score.total).toBe(1 + story.questions.length);
      expect(first.items.filter(q => q.practice && !q.scored)).toHaveLength(10);
      pause(); click('#pw-json');
      expect(JSON.parse(file.text).sessionId).toBe(first.sessionId);
      click('[data-pw-help]'); pause(); choose(0);
      if (one('.pw-lesson')) choose(0);
      click('#pw-json');
      const second = JSON.parse(file.text);
      expect(second.sessionId).not.toBe(first.sessionId);
      expect(second.items).toHaveLength(1);
      expect(second.items[0].supports.clue_requested).toBe(1);
      expect(second.items[0].firstTry).toBe(false);
      open(original);
      expect(one('#pw-json').disabled).toBe(true);
      expect(one('[data-pw-help]')).toBeTruthy();
    } finally { if (w) w.close(); }
  });

  it('keeps all 16 steps attainable after help, and resists first and longest choices', () => {
    for (const s of steps) {
      for (const assisted of [false, true]) {
        const { after } = walk(s, assisted);
        expect(after.complete).toBe(true);
        expect(Object.values(after.counts)).toEqual([2, 2, 2, 2]);
      }
      for (const rule of ['first', 'long']) expect(walk(s, false, rule).after.complete).toBe(false);
    }
  }, 120000);

  it('preserves rule, coverage, first response and timing in CSV, JSON and the session reader', async () => {
    const samples = [];
    walk(4, true, 'exact', (api, win) => {
      let csv;
      win.Blob = class { constructor(b) { csv = b.join(''); } };
      win.URL.createObjectURL = () => 'blob:sample';
      win.HTMLAnchorElement.prototype.click = function () {};
      const result = api.buildResultObj();
      api.exportCsv();
      samples.push([result, csv]);
    });
    const loader = globalThis.AlloWordSoundsTakeHome;
    const p = engine.createProfile({ schoolMode: true, startStep: 4, learnerCode: 'T7' });
    const q = bank.getItemById('s4_01');
    engine.recordOutcome(p, q, { outcome: 'mastered', correct: true });
    const result = engine.buildTakeHomeResult(p);
    const table = loader.resultsCsv(result);
    samples.push([result, table.text({ method: 'sha256', value: loader.sha256(table.basis).hex })]);
    for (const [data, csv] of samples) {
      const [json, fromCsv] = await Promise.all([JSON.stringify(data), csv].map(s => reader.read(s)));
      expect([json.ok, fromCsv.ok]).toEqual([true, true]);
      const a = json.sessions[0], b = fromCsv.sessions[0];
      expect(a.pathwayEvidence.rule).toBe('coverage-2');
      expect(a.pathwayEvidence.coverage[0].complete).toBe(data.pathwayEvidence.route === 'offline');
      expect(b.pathwayStep).toBe(a.pathwayStep);
      expect(b.pathwayEvidence).toEqual(a.pathwayEvidence);
      expect(b.items).toHaveLength(a.items.length);
      const project = q => [q.rule, q.timestamp, q.newItem, q.sequence, q.prompt, q.stimulus, q.firstTry, q.practice, q.storyForm, q.storyPassed];
      expect(b.items.map(project)).toEqual(a.items.map(project));
      expect(reader.readingNotices([b])[0].note).toContain('School coverage');
    }
  });
});

describe('Daily reading and weekly folders', () => {
  it('lists every word in the shared books, keeps later patterns shared, and includes nine controlled readings', () => {
    const books = require('../packets_pathway_minibooks.js');
    const seen = new Set();
    for (let step = 1; step <= 10; step++) {
      const book = books.getMiniBook(step), guide = books.getReadingGuide(step);
      const data = offline.buildPayload({ currentStep: step, radius: 0 });
      expect(data.books[step].guide).toEqual(guide);
      expect(guide.pages).toHaveLength(book.pages.length);
      for (const [i, page] of book.pages.entries()) {
        const words = [...new Set(page.text.toLowerCase().match(/[a-z'-]+/g))].sort();
        expect(Object.values(guide.pages[i]).flat().sort()).toEqual(words);
      }
      for (const row of guide.readings) {
        expect(seen.has(row.text)).toBe(false);
        seen.add(row.text);
        expect(row.words.together).toEqual([]);
        if (step === 3) {
          for (const word of row.words.taught) expect(word).toMatch(/^[b-df-hj-np-tv-z]?[aeiou][b-df-hj-np-tv-z]$/);
        }
      }
    }
    expect(seen.size).toBe(9);
    expect(books.getReadingGuide(3).pages.flatMap(row => row.together))
      .toEqual(expect.arrayContaining(['peck', 'back', 'then', 'pond']));
  });

  it('builds all reading weeks and checks the four affected assignments against the actual scoring adapter', () => {
    const packs = require('../packets_starter_packs.js');
    const playlist = require('../packet_playlist_builder.js');
    const builders = { morphology: require('../packet_morphology_builder.js'), grammar: require('../packet_grammar_builder.js'),
      comprehension: comp, maze: require('../packet_maze_builder.js') };
    const keys = { nb_q2: 'forty-five minutes', ms_q2: 'fractional yards rounded down', of_q2: 'erase the diagnostic log' };
    const corrected = [];
    let n = 0, guessed = 0;
    for (const unit of [...packs.MS_READING_UNITS, ...packs.HS_READING_UNITS]) {
      const weekly = playlist.lessonFromPlaylist({ ...unit.buildConfig, builders });
      expect(weekly.revision).toMatch(/^r3-/);
      expect(weekly.lessonId).toBe(unit.id);
      for (const block of weekly.blocks) {
        if (!['comp_passage_item', 'comp_evidence_click'].includes(block.activity)) continue;
        const api = comp.ADAPTERS[block.activity];
        for (const q of block.items) {
          const { item } = api.prepare(q);
          if (block.activity === 'comp_passage_item') {
            n++;
            const sizes = q.choices.map(s => s.length);
            if (api.score(q.choices[sizes.indexOf(Math.max(...sizes))], item.answer, item)) guessed++;
          } else if (keys[q.id]) {
            const matches = q.paragraphs.flatMap((p, i) => p.map((line, j) =>
              line.toLowerCase().includes(keys[q.id]) ? i + ':' + j : null).filter(Boolean));
            expect(matches).toHaveLength(1);
            expect(api.score(matches[0], item.answer, item)).toBe(true);
            corrected.push(unit.id);
          }
        }
      }
    }
    expect(n).toBe(288);
    expect(guessed).toBeLessThan(n * 0.35);
    expect(corrected.sort()).toEqual(['oer_hs_t1_w2', 'oer_hs_t2_w5', 'oer_hs_t3_w2', 'oer_ms_t1_w8']);
  }, 30000);
});

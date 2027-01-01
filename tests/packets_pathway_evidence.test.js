import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const reader = require('../packets_results_reader.js');
const progress = require('../packets-my-progress.js');
const bank = require('../packets_pathway_bank.js');
const deep = require('../packets_pathway_deep_banks.js');
const generators = require('../packets_pathway_generators.js');
const upper = require('../packets_pathway_powerup.js');
const engine = require('../packets_pathway_engine.js');
const offline = require('../packet_pathway_builder.js');
const examples = step => upper.POWERUP_ITEMS.filter(it => it.step === step);
const right = { outcome: 'mastered', correct: true, helpLevel: 0, stepsSeen: 1 };
const guided = { outcome: 'completed_guided', correct: true, helpMode: 'guided', helpLevel: 1, stepsSeen: 2 };
const profile = (startStep = 11, strictUnitGates = false) =>
  engine.createProfile({ learnerCode: 'TestReader', startStep, strictUnitGates });

describe('Guided reading evidence', () => {
  it('keeps the task, the response with a clue and the new check distinct across backpacks', () => {
    const it = examples(14).find(i => i.skillCode === 'pu_vocab_interpret');
    const engineState = profile(14);
    const branch = engine.createBranchState(it, 1);
    engine.requestClue(branch);
    engine.submitBranchChoice(branch, it, 1 - it.guidedAnswer);
    const miss = engine.submitBranchChoice(branch, it, 1 - it.microLesson.checkAnswer);
    engine.recordOutcome(engineState, it, miss);
    const alert = miss.teacherAlert;
    expect(alert).toMatchObject({
      itemId: it.id, firstPhase: 'guided', firstResponse: it.guidedChoices[1 - it.guidedAnswer],
      expectedResponse: it.guidedChoices[it.guidedAnswer], checkPrompt: it.microLesson.checkPrompt,
      checkResponse: it.microLesson.checkChoices[1 - it.microLesson.checkAnswer],
      checkExpected: it.microLesson.checkChoices[it.microLesson.checkAnswer]
    });
    expect(alert.diStudioHref).toMatch(/^packets-vocab-teach\.html#words=interpret/i);
    const plan = engine.buildSkillBuilderSheet(alert);
    expect(plan.lessonId).toBe('interpret');
    expect(plan.weDoPrompts).toHaveLength(3);
    expect(plan.sentences[0]).toContain('Seedlings');
    expect(plan.answerKey).toContain('5 cm');
    alert.diStudioHref = 'https://example.invalid/unused';
    engineState.needsTeacherQueue.push({ ...alert, missedWords: 'not a list' }, null);
    const restored = engine.importBackpack(engine.exportBackpack(engineState)).profile;
    expect(restored.needsTeacherQueue).toHaveLength(1);
    expect(restored.needsTeacherQueue[0].diStudioHref).toBe(plan.diStudioHref);
    expect(restored.needsTeacherQueue[0].firstResponse).toBe(alert.firstResponse);
    expect(engine.resolveTeacherAlert(restored, alert.id)).toBe(true);
    expect(restored.teacherChecks).toEqual([]);
  });

  it('schedules a teacher recheck for the next local day, gives no credit for observing and resumes the 7-day cycle', () => {
    const it = examples(14).find(i => i.skillCode === 'pu_vocab_interpret');
    const p = profile(14);
    const b = engine.createBranchState(it, 1);
    engine.submitBranchChoice(b, it, (it.answer + 1) % it.choices.length);
    engine.submitBranchChoice(b, it, 1 - it.guidedAnswer);
    const miss = engine.submitBranchChoice(b, it, 1 - it.microLesson.checkAnswer);
    const now = new Date(2026, 10, 2, 16, 30);
    engine.recordOutcome(p, it, miss, { now });
    const key = miss.teacherAlert.id;
    expect(engine.recordTeacherCheck(p, key, { observation: 'unknown', now })).toBeNull();
    expect(p.needsTeacherQueue).toHaveLength(1);
    const check = engine.recordTeacherCheck(p, key, { observation: 'independent', now });
    expect(engine.recordTeacherCheck(p, key, { observation: 'independent', now })).toBeNull();
    expect(p.milestones[14].independentIds).toEqual([]);
    expect(p.needsTeacherQueue).toEqual([]);
    expect(p.returnSequence).toBe(1);
    const exported = engine.buildTakeHomeResult(p);
    expect(exported.items).toHaveLength(1);
    expect(JSON.stringify(exported)).not.toContain('teacherChecks');
    expect(check.followUp).toBe('pending');
    expect(check.dueAt).toBe(new Date(2026, 10, 3).getTime());
    engine.recordOutcome(p, it, guided, { now });
    expect(engine.getDueReviews(p, check.dueAt - 1)).toHaveLength(0);
    expect(engine.selectNextItem(p, { now, reviewKey: key })).toBeNull();
    const restored = engine.importBackpack(engine.exportBackpack(p)).profile;
    const when = new Date(2026, 10, 3, 8);
    const question = engine.selectNextItem(restored, { now: when, step: 15 });
    expect(question).toMatchObject({ skillCode: it.skillCode, step: 14, _reviewKey: key, _isSpacedReview: true });
    engine.recordOutcome(restored, question, right, { now: when });
    expect(restored.teacherChecks[0]).toMatchObject({ followUp: 'independent', observation: 'independent', checkedAt: when.getTime() });
    expect(restored.skillRetention[key].nextReviewAt).toBe(when.getTime() + 7 * 86400000);
    expect(question.id).not.toBe(it.id);
    expect(question.stimulus).not.toBe(it.stimulus);
    expect(restored.milestones[14].independentIds).toEqual([question.id]);
    const assisted = engine.importBackpack(engine.exportBackpack(p)).profile;
    engine.recordOutcome(assisted, question, guided, { now: when });
    expect(assisted.teacherChecks[0].followUp).toBe('needs_practice');
    expect(assisted.skillRetention[key].nextReviewAt).toBe(new Date(2026, 10, 4).getTime());
    expect(assisted.milestones[14].independentIds).toEqual([]);
  });

  it('matches lesson families to the task and shows an explicit punctuation choice', () => {
    const families = {
      pu_sva_prep: 'agreement', pu_greek_chron: 'roots', pu_parallelism: 'parallel',
      pu_subordinate_cause: 'cause', pu_semicolon_conj_adv: 'punctuation', pu_cross_text: 'synthesis',
      pu_vocab_interpret: 'interpret', pu_inference: 'inference', pu_author_purpose: 'craft'
    };
    for (const [skill, lesson] of Object.entries(families)) {
      const task = upper.POWERUP_ITEMS.find(q => q.skillCode === skill);
      expect(engine.buildSkillBuilderSheet(task).lessonId).toBe(lesson);
    }
    for (const row of Object.values(bank.TEACHER_LESSONS)) {
      expect(row.together).toHaveLength(2);
      expect(row.exit.length).toBeGreaterThan(15);
      expect(row.exit).not.toContain(row.key);
      expect(row.key.length).toBeGreaterThan(5);
    }
    const q = { id: 'syntax1', skillCode: 'syntax_gram_z1_complete', step: 11, choices: [', so', ' '],
      guidedChoices: [' ', ', so'], microLesson: { checkChoices: [' ', ', so'], checkAnswer: 1 } };
    const ready = bank.preparePracticeItem(q);
    expect(ready.choices[1]).toBe('No punctuation');
    expect(ready.guidedChoices[0]).toBe('No punctuation');
    expect(ready.microLesson.checkChoices[ready.microLesson.checkAnswer]).toBe(', so');
    expect(q.choices[1]).toBe(' ');
  });

  it('holds score-only lessons apart from measured first tries, trends and auto-groups', () => {
    const rows = [{ measure: 'grammar_items', total: 10, correct: 9, date: '2026-11-20', items: [] }];
    const report = reader.secondaryLiteracyReport(rows, 'Otter');
    expect(report.summaryLine).toContain('9/10 right (summary only)');
    expect(report.strands[0]).toMatchObject({
      summaryTotal: 10, summaryRight: 9, items: 0, firstTryRight: 0, pctFirstTry: null,
      recommendedZone: null, sessionSeries: [], deltaPts: null,
    });
    const group = reader.groupSecondaryLiteracyReport([{ label: 'Otter', sessions: rows }]);
    expect(group.groups).toEqual([]);
    const scored = { date: '2026-11-21', items: [
      { activity: 'gram_spot', correct: true, firstTry: true, tries: 1 },
      { activity: 'gram_spot', correct: true, firstTry: false, tries: 2 },
    ] };
    const mixed = reader.secondaryLiteracyReport(rows.concat(scored), 'Otter');
    expect(mixed.strands[0]).toMatchObject({ pctFirstTry: 50, items: 2, summaryTotal: 10, deltaPts: null });
    expect(mixed.strands[0].sessionSeries).toHaveLength(1);
    expect(reader.secondaryLiteracyReport([{ measure: 'grammar_items', total: 6 }]).hasData).toBe(false);
  });

  it('keeps guided work and retries visible without granting independent units', () => {
    const p = profile();
    const items = examples(11);
    const today = new Date(2026, 11, 10, 12);
    const tomorrow = new Date(2026, 11, 11, 9);
    items.forEach(it => engine.recordOutcome(p, it, guided, { now: today }));
    expect(p.currentStep).toBe(11);
    expect(p.milestones[11].guidedRight).toBe(6);
    expect(engine.getStepUnits(p, 11).unitsDone).toBe(0);
    expect(Object.keys(p.skillRetention)).toHaveLength(6);
    expect(Object.values(p.skillRetention).every(rec => rec.needsRepair && rec.stage === 0)).toBe(true);
    for (let i = 0; i < 8; i++) engine.recordOutcome(p, items[0], right, { now: today });
    expect(engine.getStepGoal(p, 11).count).toBe(0);
    expect(p.milestones[11].attempted).toBe(6);
    expect(p.milestones[11].firstTryRight).toBe(0);
    expect(p.attemptHistory.slice(-8).every(h => h.practice && h.correct && !h.firstTry)).toBe(true);
    engine.recordOutcome(p, items[0], right, { now: tomorrow });
    expect(engine.getStepGoal(p, 11).count).toBe(1);
    expect(engine.getStepStrandChecklist(p, 11).find(u => u.strand === items[0].strand).completed).toBe(1);
    expect(p.currentStep).toBe(11);
    items.slice(1, 5).forEach(it => engine.recordOutcome(p, it, right, { now: tomorrow }));
    expect(p.currentStep).toBe(11);
    expect(engine.getStepGoal(p, 11)).toMatchObject({ count: 5, target: 8 });
    bank.getSchoolItems(11).slice(0, 3).forEach(it => engine.recordOutcome(p, it, right, { now: tomorrow }));
    expect(p.currentStep).toBe(12);
  });

  it('preserves same-day practice after a saved return and backpack, then accepts a new local day', async () => {
    const p = profile(14);
    const [item] = examples(14);
    const now = new Date(2026, 9, 12, 23, 58).getTime();
    engine.recordOutcome(p, item, guided, { now });
    const original = engine.buildTakeHomeResult(p);
    engine.markReturned(p, original);
    const restored = engine.importBackpack(engine.exportBackpack(p)).profile;
    expect(engine.isPracticeRepeat(restored, item, now + 60000)).toBe(true);
    expect(engine.recordOutcome(restored, item, right, { now: now + 60000 }).practice).toBe(true);
    const result = engine.buildTakeHomeResult(restored);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({ firstTry: false, practice: true, scored: false, correct: true });
    expect(result.score).toMatchObject({ total: 0, right: 0 });
    expect(engine.getStepGoal(restored, 14).count).toBe(0);
    const table = loader.resultsCsv(result);
    const csv = table.text({ method: 'sha256', value: loader.sha256(table.basis).hex });
    for (const text of [JSON.stringify(result), csv]) {
      const parsed = await reader.read(text);
      expect(parsed.sessions[0].items[0]).toMatchObject({ practice: true, firstTry: false });
    }
    expect(engine.isPracticeRepeat(restored, item, now + 180000)).toBe(false);
    expect(engine.recordOutcome(restored, item, right, { now: now + 180000 }).practice).toBe(false);
    expect(engine.getStepGoal(restored, 14).count).toBe(1);
    expect(restored.milestones[14].firstTryRight).toBe(1);
  });

  it('does not award mastery for placement or accept impossible story scores', () => {
    const p = profile(1);
    engine.applyPlacement(p, { recommendedStep: 11 });
    expect(p.milestones[7].unlocked).toBe(true);
    expect(p.milestones[7].mastered).toBe(false);
    for (const [step, good, all] of [[11, 1, 2], [17, 2, 2], [11, 3, 2], [11, 0, 0], [11.5, 2, 2]]) {
      expect(engine.recordCapstoneComplete(p, step, good, all)).toBe(false);
    }
    expect(engine.recordCapstoneComplete(p, 11, 2, 2, [{ correct: false }, { correct: true }])).toBe(false);
    expect(p.capstoneCompletedSteps).toEqual([]);
    expect(engine.buildTakeHomeResult(p).items).toEqual([]);
  });

  it('preserves the miss, guided response and transfer answer without inventing legacy responses', async () => {
    const p = profile(3);
    const item = bank.getItemsForStep(3)[0];
    const original = (item.answer + 1) % item.choices.length;
    const guided = 1 - item.guidedAnswer;
    const check = item.microLesson.checkAnswer;
    const br = engine.createBranchState(item, 0);
    engine.submitBranchChoice(br, item, original);
    engine.submitBranchChoice(br, item, guided);
    const done = engine.submitBranchChoice(br, item, check);
    engine.recordOutcome(p, item, done);
    expect(engine.submitBranchChoice(br, item, check).outcome).toBeNull();
    const responses = [item.choices[original], item.guidedChoices[guided], item.microLesson.checkChoices[check]];
    const restored = engine.importBackpack(engine.exportBackpack(p)).profile;
    expect(restored.attemptHistory[0]).toMatchObject({ responses, responsePhases: ['standard', 'guided', 'micro_lesson'] });
    engine.recordOutcome(restored, bank.getItemsForStep(3)[1], right);
    const result = engine.buildTakeHomeResult(restored);
    expect(result.items[1].responses).toEqual([]);
    const table = loader.resultsCsv(result);
    for (const src of [JSON.stringify(result), table.text({ method: 'sha256', value: loader.sha256(table.basis).hex })]) {
      const [session] = (await reader.read(src)).sessions;
      expect(session.items[0]).toMatchObject({ responses, tries: 3, firstTry: false, correct: true, helpLevel: 2 });
      expect(session.items[1].responses).toEqual([]);
    }
  });

  it('uses actual sort and chain choices even if a stale count says every part was correct', () => {
    const sort = generators.getTactileItemsForStep(1).find(it => it.itemType === 'pattern_sort_2bin');
    const chain = generators.getTactileItemsForStep(3).find(it => it.itemType === 'word_chain_swap');
    for (const [item, first, second] of [
      [sort, { sortPicks: sort.sortCards.map(c => 1 - c.bin), sortCorrectCount: 4 }, { sortPicks: sort.sortCards.map(c => c.bin) }],
      [chain, { chainPicks: chain.chain.map(row => row.options.find(w => w !== row.targetWord)), chainCorrectCount: 99 },
        { chainPicks: chain.chain.map(row => row.targetWord) }],
    ]) {
      const br = engine.createBranchState(item);
      expect(engine.submitBranchChoice(br, item, first).phase).toBe('guided');
      const done = engine.submitBranchChoice(br, item, second);
      expect(done.outcome).toBe('completed_guided');
      expect(done.responses).toHaveLength(2);
      expect(done.responses[0]).toContain('→');
      expect(done.responses[1]).not.toEqual(done.responses[0]);
    }
  });

  it('saves the actual selection, requested clue and story evidence in an offline packet', async () => {
    const html = offline.buildOfflineWindowHtml({ learnerCode: 'TestReader', currentStep: 3, radius: 1 });
    const { window: w } = new JSDOM(html, { runScripts: 'dangerously' });
    try {
      const d = w.document;
      const save = [];
      w.Blob = Blob;
      w.URL.createObjectURL = blob => { save.push(blob); return 'blob:local'; };
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = () => {};
      const click = s => d.querySelector(s).click();
      const item = JSON.parse(d.querySelector('#pw-data').textContent).items.find(it => it.step === 3);
      click('[data-pw-help]');
      click('[data-pw-choice="' + item.guidedAnswer + '"]');
      click('#pw-story');
      click('#pw-listen');
      const chosen = d.querySelector('[data-pw-choice]');
      const text = chosen.textContent;
      chosen.click();
      click('#pw-json');
      click('#pw-csv');
      expect(save).toHaveLength(2);
      for (const blob of save) {
        const [session] = (await reader.read(await blob.text())).sessions;
        expect(session.items[0]).toMatchObject({
          responses: [item.guidedChoices[item.guidedAnswer]], tries: 1, firstTry: false,
          helpLevel: 1, supports: 'clue_requested:1',
        });
        expect(session.items[1].responses).toEqual([text]);
        expect(session.items[1]).toMatchObject({ supports: 'listen_requested:1;passage_audio:1', practice: true, firstTry: false });
      }
    } finally { w.close(); }
  });

  it('can complete each of 16 strict steps with live bank choices, with the story first or last', () => {
    for (let step = 1; step <= 16; step++) {
      const p = profile(step, true);
      const extras = generators.getTactileItemsForStep(step).concat(step > 10
        ? upper.generatePowerUpItemsForStep(step, { compBank: require('../packets_comp_passages.js') })
        : deep.getDeepItemsForStep(step));
      const ids = new Set();
      if (step % 2 === 0) engine.recordCapstoneComplete(p, step, 2, 2);
      for (let i = 0; i < 8; i++) {
        const it = engine.selectNextItem(p, { balanceStrands: true, extraItems: extras });
        expect(it.step).toBe(step);
        ids.add(it.id);
        engine.recordOutcome(p, it, right);
      }
      expect(ids.size).toBe(8);
      if (step % 2) {
        expect(p.milestones[step].mastered).toBe(false);
        expect(engine.getStepUnits(p, step).unitsDone).toBe(4);
        engine.recordCapstoneComplete(p, step, 2, 2);
      }
      expect(p.capstoneCompletedSteps).toEqual([step]);
      expect(p.milestones[step].mastered, 'step ' + step).toBe(true);
      expect(p.currentStep).toBe(Math.min(16, step + 1));
      if (step === 10) expect(p.secondaryHandoff.track).toBe('advanced');
    }
  });

  it('schedules even a first supported encounter for the next local day and offers a different example', () => {
    const p = profile(4);
    const first = deep.FLUENCY_ITEMS.find(q => q.step === 4);
    const other = { ...first, id: first.id + '_alternate' };
    const key = 'step4:' + first.skillCode;
    const afternoon = new Date(2026, 2, 6, 16, 40);
    const nextMorning = new Date(2026, 2, 7, 8);
    engine.recordOutcome(p, first, guided, { now: afternoon });
    const when = p.skillRetention[key].nextReviewAt;
    expect(new Date(when).getHours()).toBe(0);
    expect(engine.getDueReviews(p, afternoon)).toHaveLength(0);
    expect(p.milestones[4].independentIds).toHaveLength(0);
    engine.recordOutcome(p, first, right, { now: new Date(2026, 2, 6, 16, 55) });
    const saved = engine.importBackpack(engine.exportBackpack(p)).profile;
    expect(saved.skillRetention[key].nextReviewAt).toBe(when);
    expect(engine.getDueReviews(saved, nextMorning)[0]).toMatchObject({ key, needsRepair: true });
    const recall = engine.selectNextItem(saved, { now: nextMorning, step: 4, extraItems: [first, other] });
    expect(recall).toMatchObject({ _reviewKey: key, _isSpacedReview: true, skillCode: first.skillCode });
    expect([first.id, other.id]).not.toContain(recall.id);
    expect(recall.stimulus).not.toBe(first.stimulus);
    engine.recordOutcome(saved, recall, right, { now: nextMorning });
    expect(saved.skillRetention[key].stage).toBe(0);
    expect(saved.skillRetention[key].nextReviewAt).toBe(nextMorning.getTime() + 7 * 86400000);
  });

  it('selects the right level of grammar and word parts and gives fresh, stable checks in all 16 steps', () => {
    const opts = {
      seed: 'Reader1', grammarLimit: 18, compLimit: 12,
      compBank: require('../packets_comp_passages.js'),
      grammarBank: require('../packets_grammar_bank.js'),
      morphBank: require('../packets_morphology_bank.js')
    };
    const fresh = new Set(['grammar_bank', 'comp_passages', 'deep_vocab', 'deep_audio_first',
      'dictation_orthographic', 'expanded_phrase_fluency', 'powerup_clause_assemble']);
    const seen = new Set(), units = new Set(), positions = new Set();
    for (let step = 1; step <= 16; step++) {
      const grade = step <= 10 ? Math.max(1, step - 7) : Math.ceil((step - 10) / 2);
      const pool = generators.getTactileItemsForStep(step).concat(
        step <= 10 ? deep.getDeepItemsForStep(step, opts) : upper.generatePowerUpItemsForStep(step, opts));
      for (const raw of pool) {
        const before = JSON.stringify(raw);
        const q = bank.preparePracticeItem(raw);
        expect(JSON.stringify(raw)).toBe(before);
        expect(bank.preparePracticeItem(q)).toBe(q);
        const ml = q.microLesson;
        if (q.source === 'grammar_bank') {
          const unit = q.skillCode.replace(/^syntax_(?:edit_)?/, '');
          units.add(unit);
          const zone = opts.grammarBank.UNITS.find(u => u.id === unit)?.zone;
          if (step <= 8) expect(zone, unit).toBe('elem');
          else if (step === 9) expect(['bridge', 'builder']).toContain(zone);
          else {
            expect(zone, unit).toBe(['bridge', 'builder', 'advanced'][grade - 1]);
            expect(unit).toContain('_z' + grade + '_');
          }
          if (grade === 3) expect(engine.buildSkillBuilderSheet(q).lessonId).not.toBe('clause');
        }
        if (q.source === 'morphology_bank') {
          expect(q.skillCode).toMatch(new RegExp('_' + ['bridge', 'builder', 'advanced'][grade - 1] + '$'));
          expect(ml.checkStimulus).not.toBe(q.stimulus);
          expect(ml.checkChoices[ml.checkAnswer]).not.toBe(q.choices[q.answer]);
        }
        if (q.source === 'comp_passages') {
          const p = q.passage;
          const zone = opts.compBank.getPassage(p.id).zone;
          if (step <= 8) expect(zone).toMatch(/^elem_/);
          if (step === 9) expect(['hilo', 'ms']).toContain(zone);
          if (step === 10) expect(zone).toBe('hs');
          if (step > 10) expect(zone, q.id).toBe(['hilo', 'ms', 'hs'][grade - 1]);
          expect(p.paragraphs[p.evidenceParagraph][p.evidenceSentence]).toBeTruthy();
        }
        if (!fresh.has(q.source)) continue;
        seen.add(q.source);
        positions.add(ml.checkAnswer);
        expect(ml.fresh, q.id).toBe(true);
        expect(ml.checkStimulus).not.toBe(q.stimulus);
        expect(ml.checkPrompt, q.id).not.toContain(q.prompt);
        expect(ml.checkChoices.every(c => typeof c === 'string' && c.trim().length > 0)).toBe(true);
        expect(new Set(ml.checkChoices).size).toBe(2);
        if (q.source !== 'deep_audio_first') expect(ml.checkChoices[ml.checkAnswer], q.id).not.toBe(q.choices[q.answer]);
        if (q.letterKey) {
          expect(q.stimulus.replace('_', q.letterKey)).toBe(q.targetWord);
          expect(q.prompt.toLowerCase()).not.toContain(q.targetWord);
          expect(ml.checkAudioWord).not.toBe(q.targetWord);
          expect(ml.checkChoices[ml.checkAnswer]).toBe(q.letterKey);
        }
      }
    }
    // Every unit is reachable, including the elementary sequence in Steps 6–8.
    expect(units).toEqual(new Set(opts.grammarBank.UNITS.map(u => u.id)));
    expect(seen).toEqual(fresh);
    expect(positions.size).toBe(2);
  });

  it('uses all recorded passages only when the displayed sentences and cues agree', () => {
    const bank = require('../packets_comp_passages.js');
    const dir = 'packets_comp_audio_shards/';
    const load = name => JSON.parse(readFileSync(dir + name, 'utf8'));
    const index = load('index.json');
    let sentences = 0;
    for (const record of bank.PASSAGES) {
      const resolved = bank.resolvePassage(record);
      const audio = load(index.passages[record.id].file);
      expect(audio.passageId).toBe(record.id);
      resolved.paragraphs.forEach((paragraph, p) => paragraph.forEach((sentence, s) => {
        const key = 's_' + p + '_' + s;
        expect(audio.texts[key]).toBe(sentence);
        expect(audio.clips[key]).toMatch(/^data:audio\/mpeg;base64,/);
        sentences++;
      }));
    }
    expect(bank.PASSAGES.length).toBeGreaterThanOrEqual(54);
    expect(sentences).toBeGreaterThanOrEqual(1508);
  });

  it('balances placement and practice without allowing one repeated key to pass a Story Check', () => {
    const histogram = (items, n, key = 'answer') => Array.from({ length: n }, (_, i) => items.filter(q => q[key] === i).length);
    expect(histogram(bank.PLACEMENT_ITEMS, 4)).toEqual([5, 5, 5, 5]);
    expect(histogram(bank.ITEMS, 4)).toEqual([25, 25, 25, 25]);
    expect(histogram(bank.ITEMS, 2, 'guidedAnswer')).toEqual([50, 50]);
    for (let s = 1; s <= 10; s++) {
      const items = bank.getItemsForStep(s);
      expect(Math.max(...histogram(items, 4))).toBeLessThanOrEqual(3);
      const pair = bank.getPlacementItemsForStep(s);
      expect(pair[0].answer).not.toBe(pair[1].answer);
    }
    const all = [];
    for (let s = 1; s <= 16; s++) {
      const forms = generators.getCapstonesForStep(s);
      expect(forms.map(c => c.form)).toEqual(['A', 'B', 'C']);
      expect(new Set(forms.map(c => c.title)).size).toBe(3);
      for (const form of forms) {
        expect(form.sentences.join(' ')).toBe(form.passage);
        const [q1, q2] = form.questions;
        expect(q1.answer).not.toBe(q2.answer ?? q2.evidenceIndex);
        for (const q of form.questions) {
          const rows = q.choices || form.sentences;
          expect(new Set(rows).size).toBe(rows.length);
          expect(rows[q.answer ?? q.evidenceIndex]).toBeTruthy();
          if (q.choices) all.push(q);
        }
      }
      expect(generators.getCapstonesForStep(s)).toEqual(forms);
    }
    expect(histogram(all.filter(q => q.choices.length === 4), 4)).toEqual([4, 4, 4, 4]);
    expect(Math.max(...histogram(all.filter(q => q.choices.length === 3), 3))).toBeLessThanOrEqual(20);
  });

  it('keeps partial stories, rotates forms and leaves same-day repeats out of independent evidence', async () => {
    const now = new Date(2026, 6, 1, 15);
    for (let step = 1; step <= 16; step++) {
      const forms = generators.getCapstonesForStep(step);
      let p = profile(step);
      for (let round = 0; round < 4; round++) {
        const first = engine.openStoryCheck(p, forms, now);
        const cap = first.capstone;
        expect(cap.form).toBe('ABCA'[round]);
        const q = cap.questions[0];
        first.listenRequested = true;
        expect(engine.submitStoryChoice(p, first, q, -1, now)).toBeNull();
        expect(engine.submitStoryChoice(p, first, q, q.answer, now)).toMatchObject({ correct: true, complete: false });
        expect(engine.submitStoryChoice(p, first, q, q.answer, now)).toBeNull();
        const half = engine.buildTakeHomeResult(p);
        expect(half.items.at(-1).supports.listen_requested).toBe(1);
        if (!round) {
          expect(p.capstoneCompletedSteps).toHaveLength(0);
          expect(engine.markReturned(p, half)).toBe(true);
        }
        p = engine.importBackpack(engine.exportBackpack(p)).profile;
        const resumed = engine.openStoryCheck(p, forms, now);
        expect(resumed).toMatchObject({ index: 1, right: 1, practice: round === 3, listenRequested: false });
        const next = resumed.capstone.questions[1];
        const answer = next.answer ?? next.evidenceIndex;
        const end = engine.submitStoryChoice(p, resumed, next, answer, now);
        expect(end).toMatchObject({ correct: true, complete: true, passed: round < 3 });
        expect(engine.submitStoryChoice(p, resumed, next, answer, now)).toBeNull();
        const result = engine.buildTakeHomeResult(p);
        expect(result.items.at(-1).supports.listen_requested).toBeUndefined();
        expect(result.items).toHaveLength(2 * round + 1);
        expect(result.items.at(-1).practice).toBe(round === 3);
        if (round === 3 && step === 14) {
          // The first question was already turned in as a separate file.
          expect(result.score).toMatchObject({ right: 5, firstTry: 5, total: 5 });
          const imported = await reader.read(JSON.stringify(result), { name: 'test.json' });
          expect(imported.ok).toBe(true);
          expect(imported.sessions[0].items.filter(it => it.practice)).toHaveLength(2);
        }
      }
      expect(p.capstoneCompletedSteps).toEqual([step]);
      expect(engine.openStoryCheck(p, forms, new Date(2026, 6, 2, 8)).practice).toBe(false);
    }
  });

  it('keeps all unanswered receipts, oral checks and measured seconds across large backpacks', async () => {
    const p = profile(8);
    for (let i = 1; i <= 650; i++) {
      engine.recordActiveSeconds(p, 2);
      engine.recordCapstoneComplete(p, 8, 1, 1, [{ correct: true, prompt: 'Story', response: 'Line ' + i }]);
      if (i <= 60) engine.recordOralReadingCheck(p, { wordsRead: 64, errors: 4, passageTitle: 'Text ' + i });
    }
    const resume = student => engine.importBackpack(engine.exportBackpack(student)).profile;
    let saved = resume(p);
    expect(saved.attemptHistory).toHaveLength(650);
    expect(saved.oralChecks).toHaveLength(60);
    const one = engine.buildTakeHomeResult(saved);
    expect(one.items).toHaveLength(reader.MAX_ITEMS);
    expect(one.moreToReturn).toBe(true);
    expect(engine.holdReturn(saved, one)).toBe(true);
    engine.recordActiveSeconds(saved, 5);
    engine.recordCapstoneComplete(saved, 8, 1, 1, [{ correct: true, prompt: 'Story', response: 'New work' }]);
    saved = resume(saved);
    const pending = engine.buildTakeHomeResult(saved);
    expect(pending.items).toEqual(one.items);
    expect(pending.sessionId).toBe(one.sessionId);
    expect(pending.activeMs).toBe(one.activeMs);
    expect(engine.markReturned(saved, { ...pending, returnSequence: saved.returnSequence })).toBe(false);
    expect(engine.markReturned(saved, pending)).toBe(true);
    const two = engine.buildTakeHomeResult(resume(saved));
    expect(two.moreToReturn).toBeUndefined();
    expect(two.items.at(-1).responses).toEqual(['New work']);
    const sessions = [];
    for (const result of [one, two]) sessions.push((await reader.read(JSON.stringify(result), { name: 'return.json' })).sessions[0]);
    expect(sessions[0].sessionId).not.toBe(sessions[1].sessionId);
    expect(sessions[0].activeS + sessions[1].activeS).toBe(1305);
    expect(sessions[0].summary.firstTry + sessions[1].summary.firstTry).toBe(651);
    expect(sessions.flatMap(s => s.items).filter(it => it.practice)).toHaveLength(60);
  });

  it('reserves longer review intervals for independent work when due', () => {
    const p = profile();
    const it = examples(11)[0];
    const day = n => new Date(2026, 0, 1 + n, 12);
    const record = (n, outcome) => engine.recordOutcome(p, it, outcome, { now: day(n) });
    record(0, right);
    record(0, right);
    record(2, right);
    expect(engine.getDueReviews(p, day(6))).toHaveLength(0);
    expect(engine.getDueReviews(p, day(7))[0].stage).toBe(0);
    record(7, right); // Same item remains due even seven days later.
    const fresh = (n, outcome) => {
      const review = engine.selectNextItem(p, { step: 11, now: day(n) });
      expect(review.id).not.toBe(it.id);
      expect(review.skillCode).toBe(it.skillCode);
      expect(review._isSpacedReview).toBe(true);
      engine.recordOutcome(p, review, outcome, { now: day(n) });
    };
    fresh(7, right);
    expect(engine.getDueReviews(p, day(20))).toHaveLength(0);
    expect(engine.getDueReviews(p, day(21))[0].stage).toBe(1);
    fresh(21, guided);
    expect(engine.getDueReviews(p, day(21))).toHaveLength(0);
    fresh(22, right);
    expect(engine.getDueReviews(p, day(29))[0].stage).toBe(0);
  });

  it('provides new upper-level checks, stable key positions and working teacher links', () => {
    const positions = new Set();
    for (const it of upper.POWERUP_ITEMS) {
      const ml = it.microLesson;
      expect(ml.checkStimulus).not.toBe(it.stimulus);
      expect(ml.checkPrompt).not.toContain(it.prompt);
      expect(new Set(ml.checkChoices).size).toBe(2);
      const ready = bank.preparePracticeItem(it);
      expect(bank.preparePracticeItem(ready)).toBe(ready);
      expect(ready.microLesson.checkChoices[ready.microLesson.checkAnswer]).toBe(ml.checkChoices[ml.checkAnswer]);
      positions.add(ready.microLesson.checkAnswer);
    }
    expect(positions.size).toBe(2);
    for (const m of upper.POWERUP_MILESTONES) expect(existsSync(m.diStudioHref)).toBe(true);
    const it = examples(14).find(i => i.skillCode === 'pu_vocab_interpret');
    const b = engine.createBranchState(it, 1);
    engine.submitBranchChoice(b, it, (it.answer + 1) % 4);
    engine.submitBranchChoice(b, it, 1 - it.guidedAnswer);
    const miss = engine.submitBranchChoice(b, it, 1 - it.microLesson.checkAnswer);
    const p = profile(14);
    engine.recordOutcome(p, it, miss);
    expect(miss.teacherAlert.milestoneName).toBe(upper.getPowerUpMilestone(14).name);
    expect(engine.analyzeErrorPatterns(p).patterns[0].diHref).toBe('packets-vocab-teach.html');
  });

  it('keeps CSV and JSON first tries, level, help, identity and measured time consistent across a backpack', async () => {
    const p = profile(14);
    const [a, b, c] = examples(14);
    const empty = engine.buildTakeHomeResult(p);
    expect([empty.activeMs, empty.score.total]).toEqual([0, 0]);
    engine.recordOutcome(p, a, right);
    engine.recordOutcome(p, b, guided);
    engine.recordActiveSeconds(p, 8);
    const result = engine.buildTakeHomeResult(p);
    const table = loader.resultsCsv(result);
    const csv = table.text({ method: 'sha256', value: loader.sha256(table.basis).hex });
    for (const [name, text] of [['return.csv', csv], ['return.json', JSON.stringify(result)]]) {
      const parsed = await reader.read(text, { name });
      expect(parsed.ok).toBe(true);
      const [s] = parsed.sessions;
      expect(s.sessionId).toBe(result.sessionId);
      expect(s.activeS).toBe(8);
      expect(s.items.map(i => i.firstTry)).toEqual([true, false]);
      expect(s.items[1].stepsSeen).toEqual(['standard', 'guided']);
      expect(progress.summarizeSessions([s]).guidedPathway).toMatchObject({ highestStep: 14, firstTryPct: 50, correct: 2 });
    }
    engine.markReturned(p, result);
    const restored = engine.importBackpack(engine.exportBackpack(p)).profile;
    expect(engine.buildTakeHomeResult(restored).sessionId).toEqual(result.sessionId);
    engine.recordOutcome(restored, c, right);
    engine.recordActiveSeconds(restored, 3);
    const fresh = engine.buildTakeHomeResult(restored);
    expect(fresh.sessionId).not.toEqual(result.sessionId);
    expect(fresh.items).toHaveLength(1);
    expect(fresh.activeMs).toBe(3000);
    expect(restored.attemptHistory).toHaveLength(3);
  });
});

describe('Separate placement starts', () => {
  it('keeps the latest evidence for each available skill, including a legacy summary, through a backpack', () => {
    const prior = { date: '2026-12-10', items: [{ activity: 'hs_placement_summary',
      responses: ['grammar:builder:5/8;word_study:bridge:2/8;comprehension:advanced:8/8'] }] };
    const recent = { date: '2026-12-14', items: [
      { activity: 'hs_placement_item', itemId: 'pl-gr-1', word: 'grammar_z1', correct: true, firstTry: true },
      { activity: 'hs_placement_item', itemId: 'pl-gr-2', word: 'grammar_z1', correct: false, firstTry: false },
      { activity: 'hs_placement_item', itemId: 'pl-gr-3', word: 'grammar_z1', correct: true, practice: true },
      { activity: 'hs_placement_item', itemId: 'pl-cp-1', word: 'comprehension_z1', correct: false, attempted: false },
    ] };
    const t = reader.secondaryPlacement([recent, prior]);
    expect(t.strands.grammar).toMatchObject({ total: 2, track: 'bridge', date: recent.date });
    expect(t.strands.comprehension).toMatchObject({ total: 8, track: 'advanced', date: prior.date });
    expect(reader.secondaryPlacement([{ measure: 'hs_reading_placement', items: [] }])).toBeNull();
    expect(engine.placeFromExternalSession({ measure: 'hs_reading_placement', items: [] })).toBeNull();
    const p = profile(1);
    engine.applyPlacement(p, engine.placeFromExternalSession(prior));
    expect(p.currentStep).toBe(1);
    expect(engine.selectSecondaryItem(p, 'word_study')).toBeNull();
    engine.setSecondaryStart(p, 'word_study', 'builder', 'classwork');
    engine.applyPlacement(p, engine.placeFromExternalSession(recent));
    expect(engine.selectSecondaryItem(p, 'grammar')).toBeNull();
    engine.setSecondaryStart(p, 'grammar', 'bridge', 'reteach');
    engine.setSecondaryStart(p, 'comprehension', 'advanced', 'sample');
    const restored = engine.importBackpack(engine.exportBackpack(p)).profile;
    expect(restored.secondaryHandoff.strands.word_study).toMatchObject({ track: 'bridge', override: 'builder', total: 8 });
    const selected = ['word_study', 'grammar', 'comprehension'].map(k => engine.selectSecondaryItem(restored, k));
    expect(selected.map(it => it.step)).toEqual([13, 11, 15]);
    engine.recordOutcome(restored, selected[0], guided);
    expect(engine.selectSecondaryItem(restored, 'word_study').id).not.toBe(selected[0].id);
    expect(restored.milestones[13].independentIds).toHaveLength(0);
    expect(progress.buildPlainTextSummary(progress.summarizeSessions([recent]))).toContain('Grammar');
  });
});

describe('Math messages and problem evidence', () => {
  const bank = require('../packets_math_pathway_bank.js');
  const math = require('../packets_math_pathway_engine.js');
  const fresh = step => math.createProfile({ learnerCode: 'River8', startStep: step });

  it('names all five new Story Trail activities and places their scores in Visual math', async () => {
    const names = { math_ten_frame: 'Complete a tray of ten', math_clock: 'Read and set a clock',
      math_length: 'Measure a length', math_groups: 'Count equal groups', math_sequence: 'Extend a number pattern' };
    const data = math.buildTakeHomeResult(fresh(4));
    data.items = Object.keys(names).map(activity => ({
      activity, itemId: activity + '_1', attempts: 1, correct: true, firstTry: true, done: true
    }));
    const parsed = await reader.read(JSON.stringify(data), { name: 'story.json' });
    const session = parsed.sessions[0];
    expect(session.byActivity).toHaveLength(5);
    for (const row of session.byActivity) expect(row).toMatchObject({ name: names[row.activity], strand: 'visual_math' });
    expect(session.byStrand.find(row => row.strand === 'visual_math')).toMatchObject({ graded: 5, firstTry: 5 });
  });

  it('uses four independent problems at every step, including number lines with a tick interval of one', () => {
    const p = fresh(1);
    for (const ms of bank.MILESTONES) {
      for (const it of ms.items) {
        const br = math.createBranchState(it);
        expect(br.step).toBe(ms.step);
        math.evaluateAttempt(p, br, it, true);
      }
      expect(p.milestones[ms.step].independentIds).toHaveLength(4);
      expect(p.milestones[ms.step].mastered).toBe(true);
      expect(p.currentStep).toBe(Math.min(20, ms.step + 1));
    }
    expect(math.buildTakeHomeResult(p).summary).toMatchObject({ total: 80, firstTryCorrect: 80 });
  });

  it('counts a solved correction once before a receipt, and as practice after one', async () => {
    const p = fresh(7);
    const items = bank.getMilestone(7).items;
    const a = math.createBranchState(items[0]);
    math.evaluateAttempt(p, a, items[0], false, { response: '3/7' });
    math.evaluateAttempt(p, a, items[0], true, { response: '3/4' });
    math.evaluateAttempt(p, math.createBranchState(items[1]), items[1], true, { supports: ['hint'] });
    math.evaluateAttempt(p, math.createBranchState(items[2]), items[2], true, { supports: ['workedExample'] });
    expect(p.milestones[7].independentIds).toHaveLength(0);
    const b = math.createBranchState(items[3]);
    math.evaluateAttempt(p, b, items[3], false);
    const result = math.buildTakeHomeResult(p);
    expect(result.items[0]).toMatchObject({ responses: ['3/7', '3/4'], attempts: 2, firstTry: false });
    expect(result.summary).toMatchObject({ total: 4, correct: 3, firstTryCorrect: 0 });
    expect(math.summarizeDiagnostics(p)).toMatchObject({ totalAttempts: 5, totalProblems: 4, firstTryPct: 0 });
    const csv = math.buildCsvExport(p);
    const sessions = (await reader.read(csv, { name: 'math.csv' })).sessions;
    expect(sessions[0].sessionId).toBe(result.sessionId);
    expect(sessions[0].summary).toMatchObject({ attempted: 4, firstTry: 0, correct: 3 });
    expect(progress.summarizeSessions(sessions).snapshot.sessionCount).toBe(0);
    expect(math.importExternalMathResults(csv).profile.currentStep).toBe(7);
    expect(math.markReturned(p, result)).toBe(true);
    expect(math.markReturned(p, result)).toBe(false);
    math.evaluateAttempt(p, b, items[3], true);
    const next = math.buildTakeHomeResult(p);
    expect(next.sessionId).not.toBe(result.sessionId);
    expect(next.items).toHaveLength(1);
    expect(next.items[0]).toMatchObject({ practice: true, scored: false, attempts: 2 });
    expect(next.summary.total).toBe(0);
    expect(math.buildTakeHomeResult(math.importBackpack(math.exportBackpack(p))).sessionId).toBe(next.sessionId);
  });

  it('does not cut a solved correction in half or lose older math attempts on reload', () => {
    const p = fresh(7);
    const item = bank.getMilestone(7).items[0];
    for (let i = 1; i < reader.MAX_ITEMS; ++i) {
      math.evaluateAttempt(p, math.createBranchState(item), item, true, { response: String(i) });
    }
    const branch = math.createBranchState(item);
    math.evaluateAttempt(p, branch, item, false, { response: 'first' });
    math.evaluateAttempt(p, branch, item, true, { response: 'second' });
    const saved = math.importBackpack(math.exportBackpack(p));
    expect(saved.attemptHistory).toHaveLength(reader.MAX_ITEMS + 1);
    const a = math.buildTakeHomeResult(saved);
    expect(a.items).toHaveLength(reader.MAX_ITEMS - 1);
    expect(math.markReturned(saved, a)).toBe(true);
    const b = math.buildTakeHomeResult(math.importBackpack(math.exportBackpack(saved)));
    expect(b.items).toHaveLength(1);
    expect(b.items[0]).toMatchObject({ responses: ['first', 'second'], correct: true, firstTry: false, practice: false });
    expect(b.summary).toMatchObject({ total: 1, correct: 1, firstTryCorrect: 0 });
  });

  it('requires the full pair of story problems and keeps the attempt that led to a clue', () => {
    const p = fresh(7);
    const rows = bank.getCapstoneForStep(7).map(it => ({ id: it.id, prompt: it.prompt, response: it.answer, correct: true }));
    expect(math.recordCapstoneAttempt(p, 7, rows.slice(0, 1))).toBeNull();
    expect(math.recordCapstoneAttempt(p, 7, [rows[0], rows[0]])).toBeNull();
    expect(p.attemptHistory).toHaveLength(0);
    rows[0].firstResponse = '3/6';
    rows[0].usedHint = true;
    expect(math.recordCapstoneAttempt(p, 7, rows).passed).toBe(false);
    const result = math.buildTakeHomeResult(p);
    expect(result.summary).toMatchObject({ total: 2, correct: 2, firstTryCorrect: 1 });
    expect(result.items[0]).toMatchObject({ responses: ['3/6', '4/6'], attempts: 2, helpLevel: 1 });
    expect(p.milestones[7].independentIds).toHaveLength(0);
  });

  it('grades numeric zero placement answers, uses local 7-day rolling weeklyLog without future dates, and sanitizes backpack imports', () => {
    const pState = { items: [{ id: 'z1', targetStep: 2, answer: 0 }], idx: 0, answers: [], done: false, recommendedStep: 1 };
    math.recordPlacementAnswer(pState, 0);
    expect(pState.answers[0]).toMatchObject({ chosen: '0', correct: true });
    expect(pState.recommendedStep).toBe(3);

    const p = fresh(4);
    const now = new Date(2026, 10, 15, 22, 30);
    math.recordActiveSeconds(p, 600, now);
    expect(p.weeklyLog['2026-11-15']).toBe(600);
    p.weeklyLog['2099-01-01'] = 3600;
    p.weeklyLog['not-a-date'] = 9999;
    p.weeklyLog['2026-11-01'] = 1800;
    expect(math.getWeeklyActiveMinutes(p, now)).toBe(10);

    const raw = JSON.parse(math.exportBackpack(p));
    raw.weeklyLog = { '2026-11-15': 900, '2026-02-31': 500, '2026-11-14': -10, '2026-11-13': 999999 };
    raw.capstones = { 4: { passed: true, correct: 2, total: 2, at: '2026-11-15' }, 99: { passed: true }, bad: 'nope' };
    raw.fluencySprints = [{ total: 10, automatic: 8 }, 'corrupt', null];
    const restored = math.importBackpack(JSON.stringify(raw));
    expect(Object.keys(restored.weeklyLog)).toEqual(['2026-11-15']);
    expect(math.getWeeklyActiveMinutes(restored, now)).toBe(15);
    expect(Object.keys(restored.capstones)).toEqual(['4']);
    expect(restored.fluencySprints).toHaveLength(1);
  });
});

describe('Offline reading window', () => {
  it('keeps upper levels and real evidence questions when crossing the old ceiling', async () => {
    for (const [step, levels] of [[10, [9, 10, 11]], [14, [13, 14, 15]], [16, [14, 15, 16]]]) {
      const payload = offline.buildPayload({ currentStep: step });
      expect(payload.startStep).toBe(step);
      expect(payload.windowSteps).toEqual(levels);
      expect(payload.capstones.map(c => c.step)).toEqual(levels);
    }
    const downloads = [];
    const dom = new JSDOM(offline.buildOfflineWindowHtml({ learnerCode: 'TestReader', currentStep: 14 }), {
      runScripts: 'dangerously', beforeParse(w) {
        w.Blob = class { constructor(parts) { downloads.push(parts.join('')); } };
        w.URL.createObjectURL = () => 'blob:local';
        w.HTMLAnchorElement.prototype.click = () => {};
      },
    });
    try {
      const d = dom.window.document;
      const click = id => d.getElementById(id).click();
      const answer = n => d.querySelector('[data-pw-choice="' + n + '"]').click();
      const data = JSON.parse(d.getElementById('pw-data').textContent);
      expect(d.getElementById('pw-json').disabled).toBe(true);
      const it = data.items.find(i => i.step === 14);
      answer((it.answer + 1) % 4);
      answer(it.guidedAnswer);
      click('pw-story');
      const cap = data.capstones.find(c => c.step === 14);
      answer(cap.questions[0].answer);
      expect(d.querySelectorAll('.pw-evidence button').length).toBe(cap.sentences.length);
      answer(cap.questions[1].evidenceIndex);
      click('pw-json');
      click('pw-csv');
      expect(downloads).toHaveLength(2);
      const result = JSON.parse(downloads[0]);
      expect(result.activeMs).toBeLessThan(60000);
      for (const [i, name] of ['test.json', 'test.csv'].entries()) {
        const parsed = await reader.read(downloads[i], { name });
        expect(parsed.ok).toBe(true);
        const [s] = parsed.sessions;
        expect(s.sessionId).toBe(result.sessionId);
        expect(s.items.map(it => it.firstTry)).toEqual([false, true, true]);
        expect(progress.summarizeSessions([s]).guidedPathway.highestStep).toBe(14);
      }
    } finally { dom.window.close(); }
  });
});

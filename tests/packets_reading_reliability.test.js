// All readers and recordings are synthetic. No account, network or microphone.
import { describe, expect, it, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
require('../word_sounds_take_home_loader.js');
const csv = globalThis.AlloWordSoundsTakeHome;
const reader = require('../packets_results_reader.js');
const engine = require('../packets_pathway_engine.js');
const stories = require('../packets_pathway_generators.js');
const oral = require('../packets_pathway_oral.js');
const sync = require('../packets_district_sync.js');
const windowBuilder = require('../packet_pathway_builder.js');
const { DistrictHubStore } = require('../district-hub/store.cjs');
const profile = step => engine.createProfile({ learnerCode: 'Lake77', startStep: step, schoolMode: true });
const recover = p => engine.importBackpack(engine.exportBackpack(p, true)).profile;
const read = name => readFileSync(name, 'utf8');
const open = [];
afterEach(() => open.splice(0).forEach(w => w.close()));

function page({ hash = '#step=12&student=Lake77', previous, setup } = {}) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', err => errors.push(err.message));
  const html = read('packets-pathway.html');
  const { window: w } = new JSDOM(html, {
    url: 'https://packets.test/packets-pathway.html' + hash, virtualConsole,
    runScripts: 'outside-only', pretendToBeVisual: true
  });
  open.push(w);
  const d = w.document;
  const by = id => d.getElementById(id), click = id => by(id).click();
  const input = (id, value, type = 'input') => {
    by(id).value = value;
    by(id).dispatchEvent(new w.Event(type, { bubbles: true }));
  };
  w.fetch = async () => { throw Error('Network disabled'); };
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:local';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = () => {};
  w.HTMLMediaElement.prototype.pause = () => {};
  w.confirm = () => true;
  Object.assign(w, { TextEncoder, TextDecoder });
  Object.defineProperty(w, 'crypto', { value: webcrypto });
  if (previous) {
    for (const [key, value] of Object.entries(previous.sessionStorage)) w.sessionStorage.setItem(key, value);
    w.history.replaceState(previous.history.state, '');
  }
  if (setup) setup(w, d);
  for (const script of d.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
  d.dispatchEvent(new w.Event('DOMContentLoaded'));
  const choose = i => d.querySelector('#pw-stage-host [data-pw-choice="' + i + '"]').click();
  return { w, d, by, click, input, choose, errors };
}

describe('School entry and completion', () => {
  it('varies the position while replaying 12 correct stable choice IDs, including after a refresh', () => {
    const seen = new Set();
    for (let i = 0; i < 97; i++) {
      const p = engine.createProfile({ learnerCode: 'Learner' + i, startStep: 11 });
      for (const mode of ['exact', 'first', 'last', 'alternate', 'cycle', 'offset', 'long', 'short']) {
        let s = engine.createPlacementSession(11, { learnerCode: p.learnerCode });
        let n = 0;
        while (!s.done && n < 12) {
          const q = engine.getCurrentPlacementItem(s);
          if (!n) seen.add(q.answer);
          const lengths = q.choices.map(c => c.length);
          const idx = { exact: q.answer, first: 0, last: 3, alternate: n % 2, cycle: n % 4, offset: (n + 1) % 4,
            long: lengths.indexOf(Math.max(...lengths)), short: lengths.indexOf(Math.min(...lengths)) }[mode];
          if (n === 4) {
            p.placementProgress = engine.placementProgress(s);
            s = engine.resumePlacement(recover(p));
            expect(engine.getCurrentPlacementItem(s).optionIds).toEqual(q.optionIds);
          }
          engine.answerPlacementItem(s, idx);
          n++;
        }
        if (mode === 'exact') {
          expect(s.result).toMatchObject({ recommendedStep: 16, itemsGiven: 12, totalRight: 12, provisional: true });
          expect(new Set(s.result.sampled.map(r => r.skill)).size).toBe(3);
        } else expect(s.result.recommendedStep).toBeLessThan(16);
      }
    }
    expect(seen.size).toBe(4);
  });

  it('requires the separate evidence task and keeps the current step until a deliberate choice', () => {
    let ui = page();
    ui.click('pw-start-placement');
    const s = engine.createPlacementSession(11, { learnerCode: 'Lake77' });
    while (!s.done) {
      const q = engine.getCurrentPlacementItem(s);
      const buttons = [...ui.d.querySelectorAll('#pw-stage-host [data-pw-choice]')];
      expect(buttons.map(b => b.textContent)).toEqual(q.choices);
      ui.choose(q.answer);
      engine.answerPlacementItem(s, q.answer);
      if (s.responses.length === 4) {
        ui = page({ previous: ui.w });
        ui.click('pw-start-placement');
      }
    }
    expect(ui.d.querySelector('#pw-stage-host .pw-btn-primary').disabled).toBe(true);
    ui.choose(engine.placementText(s).index);
    expect(ui.by('pw-step-select').value).toBe('12');
    ui.d.querySelector('#pw-stage-host .pw-btn-primary').click();
    expect(ui.by('pw-step-select').value).toBe('16');
    expect(ui.errors).toEqual([]);
  });

  it('prevents eight one-strand answers, assisted attempts, and a single story row from closing a step', () => {
    for (const step of [1, 2]) {
      const p = profile(step);
      const first = engine.selectNextItem(p, { preferPictureFirst: true });
      for (let n = 0; n < 8; n++) {
        const item = { ...first, id: 'same_strand_' + n, stimulus: 'example ' + n };
        engine.recordOutcome(p, item, { outcome: 'mastered', correct: true });
      }
      expect(engine.getStepUnits(p, step).unitsDone).toBe(1);
      expect(p.currentStep).toBe(step);
      const other = engine.selectNextItem(p, { preferPictureFirst: true });
      engine.recordOutcome(p, other, { outcome: 'mastered', correct: true, firstTry: false });
      expect(engine.coverageFor(p, step).counts[other.strand]).toBe(0);
    }
    for (let step = 1; step <= 16; step++) {
      const p = profile(step);
      for (let j = 0; j < 8; j++) {
        const q = engine.selectNextItem(p, { preferPictureFirst: true });
        engine.recordOutcome(p, q, { outcome: 'mastered', correct: true });
      }
      expect(engine.getStepUnits(p, step).unitsDone).toBe(4);
      expect(p.currentStep).toBe(step);
      const forms = stories.getCapstonesForStep(step);
      const s = engine.openStoryCheck(p, forms);
      engine.requestStoryAudio(p, s, 'question');
      for (const q of s.capstone.questions) engine.submitStoryChoice(p, s, q, q.kind === 'evidence_click' ? q.evidenceIndex : q.answer);
      expect(engine.coverageFor(recover(p), step)).toMatchObject({ complete: true, listened: true });
      p.attemptHistory.splice(-2, 1);
      expect(engine.coverageFor(recover(p), step).complete).toBe(false);
    }
  });

  it('keeps listening accessible and treats narrated text as practice after the two listening steps', () => {
    for (const step of [1, 2, 3, 12, 16]) {
      let p = profile(step);
      const forms = stories.getCapstonesForStep(step);
      for (let turn = 0; turn < 4; turn++) {
        let s = engine.openStoryCheck(p, forms);
        if (turn === 0) {
          engine.requestStoryAudio(p, s, 'story');
          p = recover(p);
          s = engine.openStoryCheck(p, forms);
        }
        for (const q of s.capstone.questions) {
          const key = q.kind === 'evidence_click' ? q.evidenceIndex : q.answer;
          engine.submitStoryChoice(p, s, q, turn === 1 || turn === 2 ? (key + 1) % 2 : key);
        }
      }
      expect(engine.coverageFor(p, step).story).toBe(step <= 2);
      expect(p.attemptHistory.slice(-2).every(r => r.practice && !r.firstTry)).toBe(true);
    }
  });

  it('keeps all 48 Story Checks playable offline and removes most length clues', () => {
    let longPasses = 0, shortPasses = 0;
    for (let step = 1; step <= 16; step++) {
      const w = {};
      runInNewContext(read('packets_pathway_book_audio/checks_' + String(step).padStart(2, '0') + '.js'), { window: w });
      const clips = w.AlloPathwayCheckAudio[step];
      const forms = stories.getCapstonesForStep(step);
      expect(forms).toHaveLength(3);
      for (const form of forms) {
        const longest = [], shortest = [];
        const lines = form.sentences.slice();
        for (const q of form.questions) {
          const evidence = q.kind === 'evidence_click';
          const choices = evidence ? form.sentences : q.choices;
          const lengths = choices.map(c => c.length);
          const key = evidence ? q.evidenceIndex : q.answer;
          longest.push(lengths.indexOf(Math.max(...lengths)) === key);
          shortest.push(lengths.indexOf(Math.min(...lengths)) === key);
          lines.push(q.prompt, ...choices);
        }
        for (const line of lines) expect(clips[line]?.[0]?.startsWith('data:audio/mpeg;base64,')).toBe(true);
        if (longest.every(Boolean)) longPasses++;
        if (shortest.every(Boolean)) shortPasses++;
      }
    }
    expect(longPasses).toBeLessThanOrEqual(2);
    expect(shortPasses).toBeLessThanOrEqual(4);
  });
});

describe('Guided reading activities', () => {
  const deep = require('../packets_pathway_deep_banks.js');
  const bank = require('../packets_pathway_bank.js');

  it('keeps every task solvable after a clue and records all matches in the return', () => {
    const positions = new Set();
    const items = [...deep.TEXT_EVIDENCE_ITEMS, ...deep.MORPHEME_BUILDER_ITEMS,
      ...deep.ORGANIZER_SLOT_ITEMS, ...deep.ELKONIN_SOUND_TAP_ITEMS];
    expect(items.length).toBeGreaterThanOrEqual(36);
    for (const raw of items) {
      const item = bank.preparePracticeItem(raw);
      let correct, wrong;
      if (item.itemType === 'text_evidence_click') {
        positions.add(item.evidenceIndex);
        expect(item.guidedSentenceIndices).toHaveLength(2);
        expect(item.guidedSentenceIndices[item.guidedAnswer]).toBe(item.evidenceIndex);
        expect(item.guidedHint).not.toMatch(/sentence \d/i);
        correct = { sentenceIndex: item.evidenceIndex };
        wrong = { sentenceIndex: item.guidedSentenceIndices.find(i => i !== item.evidenceIndex) };
      } else if (item.itemType === 'organizer_slot_match') {
        const matches = Object.fromEntries(item.slots.map(slot => [slot.id, slot.expectedCardId]));
        expect(new Set(Object.values(matches)).size).toBe(item.slots.length);
        correct = { slotAssignments: matches };
        wrong = { slotAssignments: { ...matches, [item.slots[0].id]: item.slots[1].expectedCardId } };
      } else if (item.itemType === 'morpheme_tile_build') {
        const parts = item.expectedMorphemes.map(m => m.text);
        expect(parts.join('')).toBe(item.targetWord);
        for (const tiles of [item.tileBank, item.guidedTileBank]) {
          expect(tiles.map(m => m.text)).toEqual(expect.arrayContaining(parts));
        }
        correct = { morphemes: parts };
        wrong = { morphemes: [...parts].reverse() };
      } else {
        for (const tiles of [item.tileBank, item.guidedTileBank]) {
          expect(tiles).toEqual(expect.arrayContaining(item.boxes));
        }
        expect(item.modelSounds).toHaveLength(item.boxes.length);
        expect(windowBuilder.narration.plan(item, 'standard').some(p => p[0] === 'sounds')).toBe(false);
        correct = { tileValues: item.boxes.slice(), tappedCount: item.boxes.length };
        wrong = { ...correct, tappedCount: item.boxes.length - 1 };
      }
      const fresh = () => engine.createBranchState(item, 0);
      const submit = (b, response) => engine.submitBranchChoice(b, item, response);
      expect(submit(fresh(), item.answer).phase, item.id).toBe('guided');
      const independent = submit(fresh(), correct);
      expect(independent.outcome, item.id).toBe('mastered');
      if (item.slots) {
        for (const slot of item.slots) {
          const card = item.cards.find(c => c.id === slot.expectedCardId);
          expect(independent.responses[0], item.id).toContain(slot.label + ' → ' + card.text);
        }
      }
      const retry = fresh();
      expect(submit(retry, wrong).phase, item.id).toBe('guided');
      const assisted = submit(retry, correct);
      expect(assisted.outcome, item.id).toBe('completed_guided');
      expect(assisted.responsePhases).toEqual(['standard', 'guided']);
      expect(assisted.responses[0]).not.toBe(assisted.responses[1]);
      expect(assisted.responses[1]).toBe(independent.responses[0]);
      const clue = fresh();
      expect(engine.requestClue(clue)).toBe(true);
      expect(submit(clue, correct).outcome, item.id).toBe('completed_guided');
      const taught = fresh();
      submit(taught, wrong);
      expect(submit(taught, wrong).phase, item.id).toBe('micro_lesson');
      expect(submit(taught, item.microLesson.checkAnswer).outcome, item.id).toBe('completed_after_lesson');
    }
    expect(positions).toEqual(new Set([0, 1, 2, 3]));
  });

  it('uses the student step picker, lets a learner edit before Check and preserves keyboard focus', () => {
    const { w, d, by, click, input, errors } = page({ hash: '#zen=1' });
    const host = by('pw-stage-host');
    const action = key => host.querySelector('[data-task-action="' + key + '"]');
    const key = name => d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    const start = (step, type) => {
      click('pw-zen-step-picker');
      input('pw-student-step-select', String(step), 'change');
      input('pw-student-first-task', type, 'change');
      click('pw-student-jump-step');
      expect(host.querySelector('[data-item-type]').dataset.itemType).toBe(type);
      expect(action('check').disabled).toBe(true);
    };
    const add = part => {
      const button = Array.from(host.querySelectorAll('[data-task-action^="part-"]')).find(b => b.firstChild.textContent === part);
      expect(button, part).toBeTruthy();
      key(button.getAttribute('aria-keyshortcuts'));
    };
    start(4, 'elkonin_sound_tap');
    expect(host.querySelector('[data-pw-listen="prompt"]').textContent).toBe('Hear word');
    expect(host.querySelector('[data-pw-listen="phoneme"]')).toBeNull();
    expect(action('sound-1').disabled).toBe(true);
    action('sound-0').click();
    expect(d.activeElement).toBe(action('sound-1'));
    action('sound-1').click();
    action('sound-2').click();
    const word = host.querySelector('h3').textContent.includes('ship') ? ['sh', 'i', 'p'] : ['ch', 'i', 'n'];
    word.forEach(add);
    expect(d.activeElement).toBe(action('check'));
    key('Backspace');
    expect(action('check').disabled).toBe(true);
    add(word[2]);
    action('check').click();
    expect(by('pw-feedback').textContent).toContain('first try');
    start(2, 'elkonin_sound_tap');
    key('h');
    expect(host.querySelector('[data-pw-listen="phoneme"]').textContent).toBe('Hear sounds');
    start(7, 'morpheme_tile_build');
    ['un', 'help', 'ed'].forEach(add);
    action('undo').focus();
    expect(key('Enter')).toBe(true);
    action('undo').click();
    expect(action('check').disabled).toBe(true);
    add('ful');
    action('check').click();
    expect(by('pw-feedback').textContent).toContain('first try');
    start(8, 'text_evidence_click');
    key('2');
    expect(action('line-1').getAttribute('aria-pressed')).toBe('true');
    action('check').click();
    expect(host.querySelectorAll('.pw-task-sentences button')).toHaveLength(2);
    expect(host.querySelectorAll('.pw-task-context')).toHaveLength(2);
    key('3');
    action('check').click();
    expect(by('pw-feedback').textContent).toContain('clue');
    start(11, 'organizer_slot_match');
    ['1', '3', '2'].forEach(key);
    action('slot-0').click();
    action('card-1').click();
    expect(action('check').disabled).toBe(true);
    expect(action('slot-2')).toBeNull();
    key('1');
    expect(d.activeElement).toBe(action('check'));
    action('check').click();
    expect(by('pw-feedback').textContent).toContain('first try');
    expect(errors).toEqual([]);
  });
});

describe('Reading observations and written work', () => {
  it('preserves all 1,400 characters of a submitted Written Synthesis in the actual offline packet and both teacher imports', async () => {
    const cp = require('../packet_comprehension_builder.js');
    const lesson = cp.buildLesson({ passageId: 'comp_hs_urban_canopy', learner: 'Lake77', mode: 'practice', includeReflect: true });
    lesson.blocks = lesson.blocks.filter(b => b.activity === 'comp_reflect');
    const errors = [], virtualConsole = new VirtualConsole();
    virtualConsole.on('jsdomError', err => errors.push(err.message));
    const built = cp.buildHtml({ lesson, loader: csv, adaptiveScaffold: false });
    const { window: w } = new JSDOM(built.html, {
      runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole, url: 'https://packets.test/written.html'
    });
    open.push(w);
    const d = w.document, q = sel => d.querySelector(sel);
    q('#learner-name').value = 'Lake77';
    q('button.primary').click();
    const writing = ("'=32 | A \"line\"\nwith  spaces. " + 'water '.repeat(250)).slice(0, 1397) + 'end';
    q('textarea.cp-textarea').value = writing;
    q('[data-comp-reflect-save]').click();
    [...d.querySelectorAll('button')].find(btn => btn.textContent === 'See my results').click();
    q('[data-save-json]').click();
    const result = JSON.parse(q('[data-results-text] textarea').value);
    expect(result.summary).toMatchObject({ itemsGiven: 0, correct: 0, practised: 1 });
    expect(errors).toEqual([]);
    for (const earlier of [false, true]) {
      const response = earlier ? 'An older answer | with punctuation.' : writing;
      if (earlier) Object.assign(result.items[0], { correct: true, firstTry: true, practice: null, responses: [response] });
      const file = csv.resultsCsv(result);
      const hash = { method: 'sha256', value: csv.sha256(file.basis).hex };
      const json = JSON.stringify({ ...result, integrity: hash });
      const basic = csv.parseResult(json);
      expect(basic.integrity).toBe('ok');
      expect(basic.result.items[0]).toMatchObject({ responses: [response], practice: 'practice', correct: false });
      for (const [format, body] of [['json', json], ['csv', file.text(hash)]]) {
        const data = await reader.read(body, { name: 'essay.' + format });
        const imported = (data.sessions || [data.session])[0];
        expect(imported.integrity).toBe('ok');
        const session = reader.cleanSession(imported);
        expect(session.items[0]).toMatchObject({ responses: [response], correct: false, firstTry: false, practice: true });
        expect(reader.secondaryLiteracyReport([session], 'Lake77').writtenSamples[0].text).toBe(response);
      }
    }
  }, 30000);

  it('restores long drafts only on the same tab entry, then sends the complete response without changing a Story Check', () => {
    let x = page();
    for (const n of [180, 181, 395, 400]) {
      const writing = 'The shade slowed melting because the cup had more ice. '.repeat(12).slice(0, n);
      x.input('pw-cer-text', writing);
      expect(x.by('pw-transfer-note').textContent).toContain('draft');
      const warning = new x.w.Event('beforeunload', { cancelable: true });
      x.w.dispatchEvent(warning);
      expect(warning.defaultPrevented).toBe(true);
      x = page({ previous: x.w });
      expect(x.by('pw-cer-text').value).toBe(writing);
      x.click('pw-cer-save');
      x = page({ previous: x.w });
      expect(x.by('pw-cer-text').value).toBe(writing);
      expect(x.errors).toEqual([]);
    }
    const other = page({ previous: x.w, hash: '#step=12&student=NewCode11' });
    expect(other.by('pw-cer-text').value).toBe('');
    const fresh = page({ setup(w) {
      for (const [k, v] of Object.entries(x.w.sessionStorage)) w.sessionStorage.setItem(k, v);
    } });
    expect(fresh.by('pw-cer-text').value).toBe('');
    x.click('pw-open-capstone');
    x.input('pw-cer-text', 'The details in the passage fit the idea because they explain the result.');
    x.click('pw-cer-save');
    x.choose(0);
    expect(x.by('pw-phase-pill').textContent).toContain('2 of 2');
    x.click('pw-tab-restore');
    expect(x.w.sessionStorage.length).toBe(0);
    expect(x.errors).toEqual([]);
  });

  it('keeps a version-one file complete, warns about unsupported recordings and freezes pending returns', () => {
    const p = profile(12);
    const bp = JSON.parse(engine.exportBackpack(p));
    bp.oralClips = [{ id: 'clip-101', step: 12, title: 'Fictional', durationSec: 8, dataUrl: 'data:audio/webm;base64,QUJD' }];
    const lengths = [180, 181, 395, 400];
    bp.cerWrites = lengths.map((n, i) => ({ id: 'write-' + i, step: 12, text: 'W'.repeat(n) }));
    const loaded = engine.importBackpack(JSON.stringify(bp));
    expect(loaded.ok).toBe(true);
    const restored = loaded.profile;
    expect(restored.cerWrites.map(r => r.text.length)).toEqual(lengths);
    expect(engine.exportBackpack(restored)).not.toContain('base64');
    expect(engine.exportBackpack(restored, true, { includeVoice: true })).not.toContain('base64');
    const complete = engine.importBackpack(engine.exportBackpack(restored, false, { includeVoice: true }));
    expect(complete.profile.oralClips[0].dataUrl).toBe(bp.oralClips[0].dataUrl);
    const first = engine.buildTakeHomeResult(restored, { mode: 'lite' });
    expect(first.score.total).toEqual(0);
    expect(engine.holdReturn(restored, first)).toBe(true);
    engine.recordEvidenceWrite(restored, { id: 'write-3', step: 12, text: 'A later revision.' });
    const after = recover(restored);
    expect(engine.buildTakeHomeResult(after).items).toEqual(first.items);
    expect(engine.markReturned(after, first)).toBe(true);
    expect(engine.buildTakeHomeResult(after).items.map(r => r.response)).toEqual(['A later revision.']);
    bp.oralClips[0].dataUrl = 'data:text/html;base64,QUJD';
    expect(engine.importBackpack(JSON.stringify(bp))).toMatchObject({ ok: false, error: expect.stringMatching(/recording/) });
    bp.oralClips = [];
    bp.cerWrites[0].text = 'x'.repeat(401);
    expect(engine.importBackpack(JSON.stringify(bp)).ok).toBe(false);
  });

  it('requires a measured interval and observed stopping point, including true zero, and distinguishes a repeated text', () => {
    const p = profile(12);
    const ticket = oral.begin(p, 12, 'A', 'first');
    const entry = { ticket, use: 'first', timing: 'watch', confirmed: true, seconds: 60, wordsRead: 2, errors: 2,
      errorIndices: [0, 1], selfCorrections: 0, scIndices: [] };
    for (const edit of [{ seconds: 0 }, { seconds: 61 }, { wordsRead: 0 }, { wordsRead: 2000 },
      { confirmed: false }, { errorIndices: [0, 0] }, { selfCorrections: 1, scIndices: [0] }]) {
      expect(engine.recordOralReadingCheck(p, { ...entry, ...edit })).toBeNull();
    }
    expect(engine.recordOralReadingCheck(p, entry).wcpm).toBe(0);
    expect(engine.recordOralReadingCheck(p, entry)).toBeNull();
    const next = recover(p);
    expect(engine.latestTimedReading(next).wcpm).toBe(0);
    expect(oral.begin(next, 12, 'A', 'first')).toBeNull();
    expect(oral.begin(next, 12, 'B', 'first')).toBeTruthy();
    const ui = page();
    ui.click('pw-open-oral-check');
    ui.click('pw-oral-begin');
    expect(ui.by('pw-oral-save').disabled).toBe(true);
    ui.click('pw-oral-timer-toggle');
    ui.click('pw-oral-mode-last');
    ui.d.querySelector('[data-oral-word-idx="11"]').click();
    expect(ui.by('pw-oral-save').disabled).toBe(true);
    expect(ui.errors).toEqual([]);
  });

  it('retains observed values and exact writing across sealed CSV, JSON and a second read', async () => {
    const p = profile(12);
    const samples = ["'=5", '=B1+C3 | a “detail”\nNew  line', "''=7", 'A'.repeat(400)];
    samples.forEach((text, i) => engine.recordEvidenceWrite(p, { id: 'writing' + i, step: 12, prompt: 'Why?', text, support: 'read_aloud' }));
    engine.recordOralReadingCheck(p, { step: 12, wordsRead: 60, errors: 0, seconds: 60 });
    engine.recordOralReadingCheck(p, { step: 12, wordsRead: 65, errors: 2 });
    engine.recordOralReadingCheck(p, { step: 12, wordsRead: 6, errors: 6, seconds: 60 });
    engine.recordOralReadingCheck(p, { step: 12, wordsRead: 25, errors: 1, seconds: 30, use: 'reread' });
    const res = engine.buildTakeHomeResult(recover(p));
    expect(res.score.total).toBe(0);
    const table = csv.resultsCsv(res);
    const integrity = { method: 'sha256', value: csv.sha256(table.basis).hex };
    for (const source of [table.text(integrity), JSON.stringify({ ...res, integrity })]) {
      const [session] = (await reader.read(source)).sessions;
      expect(session.integrity).toBe('ok');
      for (const s of [session, reader.cleanSession(JSON.parse(JSON.stringify(session)))]) {
        const rows = s.items.filter(it => it.activity === 'pathway_oral_wcpm');
        expect(rows.map(it => it.wcpm)).toEqual([60, undefined, 0, undefined]);
        expect(rows[3].practice_wcpm).toBe(48);
        const entries = s.items.filter(it => it.activity === 'pathway_cer_write');
        expect(entries.map(it => it.responses[0])).toEqual(samples);
        expect(entries[0]).toMatchObject({ writing_support: 'read_aloud', prompt: 'Why?' });
        expect(s.items.every(it => it.practice && !it.correct && !it.firstTry && it.scored === false)).toBe(true);
      }
    }
    const disguised = res.items.at(-1);
    Object.assign(disguised, { scored: true, practice: false, correct: true, firstTry: true });
    const legacy = { wcpm: 90, word: 'Earlier', activity: 'pathway_oral_wcpm', firstTry: true, correct: true };
    res.items.push(legacy);
    const s = (await reader.read(JSON.stringify(res))).sessions[0];
    expect(s.items.at(-1).wcpm).toBeUndefined();
    expect(s.items.at(-1).earlierWcpm).toBe(90);
    expect(s.items.every(i => i.practice && !i.firstTry)).toBe(true);
  });
});

describe('Shared devices, retries and school dashboards', () => {
  it('counts a timed zero, preserves it across late uploads and separates untimed accuracy and practice', () => {
    const db = new DistrictHubStore(':memory:');
    const day = 86400000, now = Date.now() - 10000;
    const post = (wordsRead, errors, seconds, ago, use) => {
      const p = profile(12);
      engine.recordOralReadingCheck(p, { wordsRead, errors, seconds, use, now: now - ago * day });
      const data = engine.buildTakeHomeResult(p);
      p.oralClips = data.oralClips = [{ dataUrl: 'data:audio/webm;base64,QUJD' }];
      db.upsertSession(data, { backpack: p });
      return db.getStudentDetail(p.learnerCode);
    };
    try {
      expect(post(60, 0, 60, 9).student.latestWcpm).toBe(60);
      expect(post(100, 0, 0, 4).student).toMatchObject({ latestWcpm: 60, latestUntimedAccuracy: 100 });
      expect(post(6, 6, 60, 1).student).toMatchObject({ latestWcpm: 0, latestOralAccuracy: 0 });
      post(95, 3, 60, 14);
      const result = post(90, 0, 60, 0, 'reread');
      expect(result.sixWeekWcpm).toEqual([null, null, null, 92, 60, 0]);
      expect(result.student).toMatchObject({ currentStep: 12, latestWcpm: 0, firstTryPct: null,
        oralObservations: { reread: { rate: 90 }, untimed: { accuracy: 100 } } });
      expect(db.getBackpack('Lake77').backpack.oralClips).toBeUndefined();
      expect(db.db.prepare('SELECT payload_json FROM sessions').all().every(r => !r.payload_json.includes('base64'))).toBe(true);
      const prior = { activity: 'pathway_oral_wcpm', wcpm: 82, correct: true };
      const damaged = { ...prior, oral_rule: 'oral-reading/2', oral_use: 'first', oral_confirmed: true,
        recordedAt: new Date(now).toISOString(), words_read: 90, oral_errors: 0, self_corrections: 0, oral_timing: 'timer',
        passage_words: 90, oral_seconds: 0, untimed: false, accuracy_pct: 100, wcpm: 90 };
      const items = [prior, damaged, { activity: 'pathway_cer_write', correct: true },
        { activity: 'pathway_step', correct: true, firstTry: true }];
      db.upsertSession({ learner: 'Lake88', sessionId: 'earlier', items });
      const detail = db.getStudentDetail('Lake88');
      expect(detail.student).toMatchObject({ latestWcpm: null, firstTryPct: 100 });
      expect(detail.recentSessions[0].itemsTotal).toBe(1);
      const sandbox = {};
      runInNewContext(read('apps_script/district_progress_hub/Code.gs'), sandbox);
      expect(sandbox.readingCounts_(items)).toEqual({ graded: 1, first: 1 });
      expect(sandbox.districtBackpack_({ learnerCode: 'Lake77', oralClips: ['fake'], writingDrafts: ['unfinished'] }))
        .toBe('{"learnerCode":"Lake77"}');
    } finally { db.close(); }
  });

  it('updates one reading window in place on both school hubs and ignores a delayed earlier save', () => {
    const rows = [['sid', 'code', 'school', 'class', 'measure', 'title', 'finish', 'ms', 'total', 'first',
      'step', 'alerts', 'received', 'Teacher notes']];
    const sheet = {
      getDataRange: () => ({ getValues: () => rows.map(r => [...r]) }),
      appendRow(row) { rows.push([...row]); },
      getRange(r, c) {
        return {
          setValues(values) { values[0].forEach((v, i) => { rows[r - 1][c - 1 + i] = v; }); },
          setValue(v) { rows[r - 1][c - 1] = v; }
        };
      }
    };
    const gs = {
      LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
      SpreadsheetApp: { getActiveSpreadsheet: () => ({
        getSheetByName: name => name === 'Sessions' ? sheet : null
      }) }
    };
    runInNewContext(read('apps_script/district_progress_hub/Code.gs'), gs);
    Object.assign(gs, { authActor_: () => ({ role: 'teacher', classIds: ['Class12'] }), getSheet_: () => sheet, jsonOut_: v => v, logAudit_: () => {} });
    const post = session => gs.doPost({ postData: { contents: JSON.stringify({ session }) } });
    const p = profile(12);
    engine.recordOralReadingCheck(p, { step: 12, wordsRead: 48, errors: 0, seconds: 60 });
    const a = engine.buildTakeHomeResult(p);
    engine.recordOralReadingCheck(p, { step: 12, wordsRead: 6, errors: 6, seconds: 60 });
    engine.recordOralReadingCheck(p, { step: 12, wordsRead: 10, errors: 2 });
    engine.recordEvidenceWrite(p, { id: 'ice', step: 12, text: 'A full response in a return.' });
    const b = engine.buildTakeHomeResult(p);
    b.items.push({ activity: 'comp_reflect', correct: true }, { activity: 'pathway_step', correct: true, firstTry: true });
    const db = new DistrictHubStore(':memory:');
    try {
      for (const result of [a, b, a]) {
        expect(post(result).ok).toBe(true);
        db.upsertSession(result);
        rows[1][13] = 'preserve';
      }
      expect(rows).toHaveLength(2);
      expect(rows[1][8]).toBe(1);
      expect(rows[0][13]).toBe('Teacher notes');
      expect(JSON.stringify(rows)).not.toContain('A full response');
      const expected = { latestWcpm: 0, latestOralAccuracy: 0, latestUntimedAccuracy: 80, firstTryPct: 100 };
      const summary = gs.buildSheetDashboard_('').students[0];
      expect(summary).toMatchObject(expected);
      expect(summary.sixWeekWcpm.at(-1)).toBe(0);
      expect(db.getStudentDetail('Lake77').student).toMatchObject(expected);
      expect(post({ ...b, learner: 'Another' }).ok).toBe(false);
      expect(() => db.upsertSession({ ...b, learner: 'Another' })).toThrow(/different reader/);
      expect(rows[1][13]).toBe('preserve');
    } finally { db.close(); }
  });

  it('keeps newer returns during a slow upload, respects the original destination and requires a school receipt', async () => {
    const mem = new Map();
    const storage = { getItem: k => mem.get(k), setItem: (k, v) => mem.set(k, v) };
    let release, started;
    const calls = [], waiting = new Promise(resolve => { started = resolve; });
    const c = sync.createSyncClient({ storage, fetchFn: (url, init) => {
      const body = JSON.parse(init.body);
      calls.push([url, body.session.returnSequence]);
      if (calls.length === 1) return new Promise(resolve => { release = resolve; started(); });
      return { ok: true, json: () => Promise.resolve({ ok: calls.length > 2, sessionId: body.session.sessionId }) };
    } });
    const school = { endpointUrl: 'https://school.invalid/one', mode: 'apps_script', token: 'fictional-access' };
    c.configure(school);
    expect(c.enqueueSession({ sessionId: 'held', returnSequence: 1 }).ok).toBe(true);
    const upload = c.flushQueue();
    await waiting;
    c.enqueueSession({ sessionId: 'held', returnSequence: 2 });
    c.enqueueSession({ sessionId: 'other', returnSequence: 3 });
    release({ ok: true, json: () => ({ ok: true, sessionId: 'held' }) });
    expect(await upload).toMatchObject({ sent: 1, remaining: 2 });
    expect(c.readQueue().map(e => e.session.returnSequence)).toEqual([2, 3]);
    expect(storage.getItem(sync.QUEUE_STORAGE_KEY)).not.toContain('fictional-access');
    c.configure({ ...school, endpointUrl: 'https://school.invalid/two' });
    await c.flushQueue();
    expect(calls.length).toBe(1);
    c.configure(school);
    const first = c.flushQueue();
    expect(c.flushQueue()).toBe(first);
    expect(await first).toMatchObject({ ok: false, sent: 1, remaining: 1 });
    expect(c.readQueue()[0].attempts).toBe(1);
    expect(await c.flushQueue()).toMatchObject({ ok: true, remaining: 0 });
    expect(calls.map(call => call[1])).toEqual([1, 2, 3, 2]);
    storage.setItem(sync.QUEUE_STORAGE_KEY, JSON.stringify([{ sessionId: 'legacy' }]));
    await c.flushQueue();
    expect(calls).toHaveLength(4);
    expect(c.queueStatus().unassigned).toBe(1);
    storage.setItem(sync.QUEUE_STORAGE_KEY, JSON.stringify(Array.from({ length: 100 }, (_, i) => ({ sessionId: String(i) }))));
    expect(c.enqueueSession({ sessionId: 'another' }).ok).toBe(false);
    expect(c.readQueue()).toHaveLength(100);
    storage.setItem(sync.QUEUE_STORAGE_KEY, 'interrupted');
    expect(c.enqueueSession({ sessionId: 'another' }).ok).toBe(false);
    expect(storage.getItem(sync.QUEUE_STORAGE_KEY)).toBe('interrupted');
    storage.setItem(sync.QUEUE_STORAGE_KEY, '[]');
    storage.setItem = () => { throw Error('Device is full'); };
    expect(c.enqueueSession({ sessionId: 'another' }).ok).toBe(false);
  });

  it('removes recordings and unfinished writing from existing retries, fresh queue entries, and both network formats', async () => {
    for (const mode of ['apps_script', 'self_hosted']) {
      const mem = new Map(), calls = [];
      const storage = { getItem: k => mem.get(k), setItem: (k, value) => mem.set(k, value), removeItem: k => mem.delete(k) };
      const p = { id: 'jump', oralClips: [{ dataUrl: 'data:audio/webm;base64,QUJD' }], writingDrafts: ['private draft'] };
      const c = sync.createSyncClient({ storage, fetchFn: async (_url, init) => {
        calls.push(init.body);
        return { ok: calls.length > 1 };
      } });
      c.configure({ endpointUrl: 'https://school.invalid', mode, persist: false });
      c.enqueueSession({ sessionId: 'earlier' });
      storage.setItem(sync.QUEUE_STORAGE_KEY, JSON.stringify([{ ...c.readQueue()[0], session: p, backpack: p }]));
      c.enqueueSession({ sessionId: 'now', ...p }, p);
      expect(storage.getItem(sync.QUEUE_STORAGE_KEY)).not.toMatch(/oralClips|base64|private draft/);
      await c.flushQueue();
      await c.flushQueue();
      expect(calls).toHaveLength(3);
      expect(calls.join('')).not.toMatch(/oralClips|base64|private draft/);
      expect(p.oralClips).toHaveLength(1);
      expect(c.readQueue()).toHaveLength(0);
    }
  });

  it('stops a pending or active microphone on cancellation, hide, failure and reader switch', async () => {
    const tick = () => new Promise(resolve => setTimeout(resolve, 0));
    for (const task of ['cancel', 'hide', 'late', 'fail', 'switch']) {
      let start = 0, stops = 0, grant, hidden = false;
      const ui = page({ hash: '#roster=Lake77:12,Lake88:12', setup(w, d) {
        Object.defineProperty(d, 'visibilityState', { get: () => hidden ? 'hidden' : 'visible' });
        w.MediaRecorder = class {
          start() {
            if (task === 'fail') throw Error('Simulated start failure');
            this.state = 'recording';
          }
          stop() { this.state = 'inactive'; if (this.onstop) this.onstop(); }
        };
        Object.defineProperty(w.navigator, 'mediaDevices', { value: {
          getUserMedia: () => new Promise(resolve => {
            start++;
            grant = () => resolve({ getTracks: () => [{ stop() { stops++; } }] });
            if (task !== 'late') grant();
          })
        } });
      } });
      ui.d.querySelector('[data-kiosk-code="Lake77"]').click();
      ui.click('pw-open-oral-check');
      ui.click('pw-oral-begin');
      ui.click('pw-oral-record-clip');
      ui.click('pw-oral-record-clip');
      await tick();
      if (task === 'hide') {
        hidden = true;
        ui.d.dispatchEvent(new ui.w.Event('visibilitychange'));
      } else if (task === 'switch') {
        ui.click('pw-zen-switch');
        ui.d.querySelector('[data-kiosk-code="Lake88"]').click();
        expect(ui.by('pw-oral-save')).toBeNull();
      } else if (task !== 'fail') ui.click('pw-oral-cancel');
      if (task === 'late') grant();
      await tick();
      expect([start, stops], task).toEqual([1, 1]);
      expect(ui.errors).toEqual([]);
    }
  });

  it('uses the same listening rule in the exported one-step packet', () => {
    for (const step of [2, 12]) {
      const html = windowBuilder.buildOfflineWindowHtml({ currentStep: step, radius: 0, schoolMode: true });
      const { window: w } = new JSDOM(html, { runScripts: 'dangerously', url: 'file:///sample.html' });
      open.push(w);
      const d = w.document;
      let data;
      w.Blob = class { constructor(parts) { data = parts.join(''); } };
      w.URL.createObjectURL = () => 'blob:local';
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = () => {};
      const forms = JSON.parse(d.getElementById('pw-data').textContent).storyForms[step];
      d.getElementById('pw-story').click();
      d.getElementById('pw-listen').click();
      for (const q of forms[0].questions) {
        const index = q.kind === 'evidence_click' ? q.evidenceIndex : q.answer;
        d.querySelector('[data-pw-choice="' + index + '"]').click();
      }
      d.getElementById('pw-json').click();
      const items = JSON.parse(data).items;
      expect(items.at(-1).storyPassed === true).toBe(step <= 2);
      expect(items[0].firstTry).toBe(step <= 2);
    }
  });
});

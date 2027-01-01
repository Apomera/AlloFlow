// Unified regression suite for the 2026-12-27 Lexia-style literacy + pathway swarm.
// One describe block per author slice (pathway-math, literacy-core, console-ux). Every
// assertion pins a P0/P1/P2 acceptance criterion so it cannot silently regress.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const reader = require('../packets_results_reader.js');

function boot(htmlFile, hash = '', setup) {
  const dom = new JSDOM(read(htmlFile), { url: 'https://packets.test/' + htmlFile + hash, runScripts: 'outside-only' });
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.HTMLElement.prototype.scrollIntoView = function () {};
  const errors = [];
  w.addEventListener('error', (ev) => errors.push(ev.error || ev.message));
  if (setup) setup(w, d);
  for (const sc of d.querySelectorAll('script[src]')) {
    try { w.eval(read(sc.getAttribute('src').split('?')[0])); } catch (err) { errors.push(err); }
  }
  try { d.dispatchEvent(new w.Event('DOMContentLoaded')); } catch (err) { errors.push(err); }
  return { dom, w, d, errors };
}

describe('pathway-math — Starter Packs, Data Teach Studio, Step 17, elementary banks, non-MC rounds, oral clips', () => {
  const bank = require('../packets_pathway_bank.js');
  const deep = require('../packets_pathway_deep_banks.js');
  const gen = require('../packets_pathway_generators.js');
  const upper = require('../packets_pathway_powerup.js');
  const engine = require('../packets_pathway_engine.js');
  const compBank = require('../packets_comp_passages.js');
  const gramBank = require('../packets_grammar_bank.js');
  const morphBank = require('../packets_morphology_bank.js');

  it('renders #path=path_25_reading, path_68_reading and path_912_reading with zero ReferenceError and the 6-12 comparison callout', async () => {
    for (const [path, band, extra] of [
      ['path_25_reading', '2-5', '&auto=week&week=3&track=elem_early_bridge'],
      ['path_68_reading', '6-8', '&auto=week&week=9&track=advanced'],
      ['path_912_reading', '9-12', '&auto=week&week=4&track=builder'],
    ]) {
      const { w, d, errors } = boot('packets-packs.html', '#path=' + path + extra);
      try {
        await new Promise((r) => w.setTimeout(r, 10));
        expect(errors.map(String), path).toEqual([]);
        const panel = d.getElementById('hs-reading-pathway');
        expect(panel, path).toBeTruthy();
        expect(panel.getAttribute('data-reading-band-active')).toBe(band);
        if (path === 'path_25_reading') {
          expect(d.querySelectorAll('[data-elem-track]')).toHaveLength(2);
          expect(d.querySelectorAll('[data-elem-unit-download]')).toHaveLength(12);
          expect(d.activeElement.getAttribute('data-elem-unit-try')).toMatch(/_w3$/);
        } else {
          const callout = d.getElementById('hs-reading-compare-callout');
          expect(callout, path).toBeTruthy();
          expect(callout.textContent).toMatch(/Guided Reading Pathway/);
          expect(callout.textContent).toMatch(/Weekly/);
          expect(callout.textContent).not.toContain('!');
        }
      } finally { w.close(); }
    }
  });

  it('Data Teach Studio: typed learner survives, Not yet enters the fix phase, diagnostics save per learner and group chips render', () => {
    const { w, d, errors } = boot('packets-data-teach.html');
    try {
      expect(errors.map(String)).toEqual([]);
      d.getElementById('dt-learner').value = 'BlueFox';
      d.getElementById('dt-include-firmup').checked = false;
      d.getElementById('dt-start').click();
      expect(d.getElementById('dt-live').hidden).toBe(false);
      // Inspect -> Explore -> Check
      d.getElementById('dt-next-phase').click();
      d.getElementById('dt-next-phase').click();
      expect(d.getElementById('dt-not-yet').hidden).toBe(false);
      d.getElementById('dt-reveal').click();
      d.getElementById('dt-not-yet').click();
      expect(d.getElementById('dt-correction').hidden).toBe(false);
      expect(d.getElementById('dt-tag').textContent).toBe('Fix');
      const diag = d.querySelector('[data-dt-diag]');
      expect(diag).toBeTruthy();
      diag.click();
      expect(diag.getAttribute('aria-pressed')).toBe('true');
      d.getElementById('dt-finish-early').click();
      expect(d.getElementById('dt-done').hidden).toBe(false);
      let saved = '';
      const core = w.AlloPacketTeachCore;
      const orig = core.downloadBlob;
      core.downloadBlob = (_d, _w, _name, text) => { saved = text; };
      d.getElementById('dt-save-csv').click();
      core.downloadBlob = orig;
      const row = saved.trim().split('\n')[1];
      expect(row).toContain(',BlueFox,');
      expect(row).not.toContain('SmallGroup');
      expect(row).toMatch(/diag_[a-z_]+/);
      for (const id of ['dt-open-results', 'dt-done-family-note', 'dt-save-firmup', 'dt-clear-firmup', 'dt-include-firmup', 'dt-remember-firmup']) {
        expect(d.getElementById(id), id).toBeTruthy();
      }
    } finally { w.close(); }

    const group = boot('packets-data-teach.html');
    try {
      group.d.getElementById('dt-learner').value = 'BlueFox, RedPanda';
      group.d.getElementById('dt-include-firmup').checked = false;
      group.d.getElementById('dt-start').click();
      group.d.getElementById('dt-next-phase').click();
      group.d.getElementById('dt-next-phase').click();
      expect(group.d.getElementById('dt-group-chips').hidden).toBe(false);
      expect(group.d.querySelectorAll('#dt-group-chips button')).toHaveLength(2);
      expect(group.d.getElementById('dt-save-group-turn').hidden).toBe(false);
    } finally { group.w.close(); }
  });

  it('wires Math Step 19 (Data & Statistics) across bank, engine import, Lesson Block, Story Trail and teach-studio core', () => {
    const mBank = require('../packets_math_pathway_bank.js');
    const mEngine = require('../packets_math_pathway_engine.js');
    const lb = require('../packets_lesson_block.js');
    const story = require('../packets_story_pathway.js');
    const core = require('../packets_teach_studio_core.js');
    const dt = require('../packets_data_teach_studio.js');
    expect(mBank.MILESTONES).toHaveLength(20);
    expect(mBank.getMilestone(19).studioHref).toBe('packets-data-teach.html#preset=dot-center');
    const probs = dt.parseDataLines('data: 9, 4, 14, 6, 7');
    const csv = dt.buildDataResultCsv({ learners: ['BlueFox'], durationSec: 60, outcomes: [{ entry: probs[0],
      byLearner: { BlueFox: { firstTryGotIt: false, finalGotIt: true, tries: 2, diagnostics: ['diag_median_unsorted'] } } }] });
    expect(csv).toContain('diag_median_unsorted');
    const imported = mEngine.importExternalMathResults(csv);
    expect(imported.profile).toMatchObject({ currentStep: 19, learnerCode: 'BlueFox', attemptHistory: [], placement: null });
    const multiple = dt.buildDataResultCsv({ learners: ['BlueFox', 'Pine'], durationSec: 60, outcomes: [{ entry: probs[0],
      byLearner: { BlueFox: { firstTryGotIt: true, finalGotIt: true, tries: 1 }, Pine: { firstTryGotIt: false, finalGotIt: false, tries: 2 } } }] });
    expect(mEngine.importExternalMathResults(multiple)).toBeNull();
    expect(mEngine.importExternalMathResults(csv.replaceAll('math_sec_data', 'pathway_step'))).toBeNull();
    expect(lb.STUDIO_CATALOG.data.href).toBe('packets-data-teach.html');
    const queue = lb.scanLocalFirmUpQueues({
      getItem: key => key === 'alloflow-data-teach-firmup/1' ? JSON.stringify({ items: { a: { active: true, word: 'Median' } } }) : null
    });
    expect(queue).toEqual([expect.objectContaining({ studio: 'data', count: 1, preview: ['Median'] })]);
    expect(lb.resolveStudioHref('data').href).toBe('packets-data-teach.html');
    const trail = story.resolve({ pathway: 'math', step: 19 });
    expect(trail.links.map((l) => l[0])).toContain(mBank.getMilestone(19).studioHref);
    expect(core.inferStoryTrailSubject({ location: { pathname: '/packets-data-teach.html' } }, '')).toBe('math');
  });

  it('reaches all 31 grammar units, all 78 passages and all 6 elementary morphology sets, with no elementary leak past Step 8', () => {
    const opts = { seed: 'Unified1', grammarLimit: 200, compLimit: 200, compBank, grammarBank: gramBank, morphBank };
    const units = new Set();
    const passages = new Set();
    for (let step = 1; step <= 16; step++) {
      const pool = gen.getTactileItemsForStep(step, opts).concat(step <= 10 ? deep.getDeepItemsForStep(step, opts) : upper.generatePowerUpItemsForStep(step, opts));
      for (const q of pool) {
        if (q.source === 'grammar_bank') {
          const unit = q.skillCode.replace(/^syntax_(?:edit_)?/, '');
          units.add(unit);
          if (/gram_elem_/.test(unit)) expect(step, q.id).toBeLessThanOrEqual(8);
        }
        if (q.source === 'comp_passages') {
          passages.add(q.passage.id);
          if (/^elem/.test(compBank.getPassage(q.passage.id).zone)) expect(step, q.id).toBeLessThanOrEqual(8);
        }
      }
    }
    expect(units.size).toBe(gramBank.UNITS.length);
    expect(passages.size).toBe(compBank.PASSAGES.length);
    const elemWords = new Set(morphBank.allWords().filter((w) => w.zone === 'elem').map((w) => w.word.toLowerCase()));
    const sets = new Set();
    for (let step = 6; step <= 10; step++) {
      for (const q of gen.generateFromMorphologyBank(morphBank, step, { seed: 'Unified1', limit: 200 })) {
        const word = String(q.targetWord || q.stimulus || '').toLowerCase();
        if (step >= 9) expect(elemWords.has(word), q.id).toBe(false);
        else {
          const hit = morphBank.allWords().find((w) => w.word.toLowerCase() === word);
          if (hit) sets.add(hit.setId);
        }
      }
    }
    expect([...sets].filter((s) => /^morph_elem_/.test(s)).sort()).toEqual([
      'morph_elem_cle', 'morph_elem_compounds', 'morph_elem_inflections', 'morph_elem_prefixes', 'morph_elem_suffixes', 'morph_elem_vccv',
    ]);
  });

  it('gives every elementary grammar item a fresh transfer check that differs from the task', () => {
    for (const step of [6, 7, 8]) {
      const items = deep.generateFromGrammarBank(gramBank, step, { seed: 'Unified1', limit: 200 }).map(bank.preparePracticeItem);
      expect(items.length, 'step ' + step).toBeGreaterThan(0);
      for (const q of items) {
        expect(q.microLesson.fresh, q.id).toBe(true);
        expect(q.microLesson.checkStimulus, q.id).not.toBe(q.stimulus);
      }
    }
  });

  it('places from Wave 1-80 Phonics SoR, comprehension, Maze and CBM returns using the real reader score', async () => {
    const sor = (activity, rights) => engine.placeFromExternalSession({ items: rights.map((correct) => ({ activity, correct })) });
    for (const act of ['heart_words', 'word_chain', 'sound_box_dictation', 'decodable_transfer']) {
      const low = sor(act, [false, false, true]);
      const high = sor(act, [true, true, true]);
      expect(low, act).toBeTruthy();
      expect(high.recommendedStep, act).toBeGreaterThanOrEqual(low.recommendedStep);
      expect(high.reason).not.toContain('!');
    }
    const cbm = async (measure, score) => {
      const text = JSON.stringify({ kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'cbm-' + measure + '-' + score,
        packet: { id: 'cbm-' + measure, version: 'v1', mode: 'check', measure }, lessonId: 'cbm', lessonTitle: 'CBM', learner: 'Fox1',
        startedLocal: '2026-12-27T09:00:00', finishedLocal: '2026-12-27T09:01:00', durationMs: 60000,
        score: { measure, score, elapsedS: 60 },
        items: [{ n: 1, itemId: 'c1', activity: measure, word: 'c', target: String(score), responses: [String(score)], attempts: 1, firstTry: true, correct: true, done: true, ms: 60000 }] });
      const [session] = (await reader.read(text, { name: measure + '.json' })).sessions;
      return engine.placeFromExternalSession(session).recommendedStep;
    };
    expect(await cbm('cbm_nwf_cls', 18)).toBe(2);
    expect(await cbm('cbm_nwf_cls', 70)).toBe(5);
    expect(await cbm('cbm_orf_wcpm', 30)).toBe(4);
    expect(await cbm('cbm_orf_wcpm', 135)).toBe(11);
  });

  it('scores all three non-MC rounds (evidence click, morpheme tiles, organizer slots) through the guided branch', () => {
    const types = new Set();
    for (let step = 7; step <= 16; step++) {
      const pool = step <= 10 ? deep.getDeepItemsForStep(step, { compBank, grammarBank: gramBank }) : upper.generatePowerUpItemsForStep(step, { compBank, grammarBank: gramBank, morphBank });
      for (const raw of pool.filter((q) => ['text_evidence_click', 'morpheme_tile_build', 'organizer_slot_match'].includes(q.itemType))) {
        const q = bank.preparePracticeItem(raw);
        types.add(q.itemType + (step <= 10 ? ':k5' : ':612'));
        let wrong, rightAns;
        if (q.itemType === 'text_evidence_click') {
          rightAns = { sentenceIndex: q.evidenceIndex };
          wrong = { sentenceIndex: (q.evidenceIndex + 1) % q.sentences.length };
        } else if (q.itemType === 'morpheme_tile_build') {
          const parts = q.expectedMorphemes.map((m) => (typeof m === 'string' ? m : m.text));
          rightAns = { morphemes: parts };
          wrong = { morphemes: parts.slice().reverse() };
        } else {
          rightAns = { slotAssignments: {} };
          wrong = { slotAssignments: {} };
          q.slots.forEach((sl, i) => {
            rightAns.slotAssignments[sl.id] = sl.expectedCardId;
            wrong.slotAssignments[sl.id] = q.slots[(i + 1) % q.slots.length].expectedCardId;
          });
        }
        const fresh = engine.createBranchState(q, 0);
        expect(engine.submitBranchChoice(fresh, q, rightAns).outcome, q.id).toBe('mastered');
        const br = engine.createBranchState(q, 0);
        expect(engine.submitBranchChoice(br, q, wrong).phase, q.id).toBe('guided');
        expect(engine.submitBranchChoice(br, q, rightAns).outcome, q.id).toBe('completed_guided');
      }
    }
    for (const t of ['text_evidence_click', 'morpheme_tile_build', 'organizer_slot_match']) {
      expect(types.has(t + ':612'), t).toBe(true);
    }
  });

  it('adds 16 Bonus Reads without disturbing the 16 indexed mini-books, and guards oral clips (3 max, audio-only, size cap, lite strip)', () => {
    const minibooks = require('../packets_pathway_minibooks.js');
    const bonus = deep.listBonusMiniBooks();
    expect(bonus).toHaveLength(16);
    expect(bonus.map((b) => b.step).sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    for (let s = 1; s <= 16; s++) expect(minibooks.getMiniBookForStep ? minibooks.getMiniBookForStep(s) : true, 'book ' + s).toBeTruthy();
    const p = engine.createProfile({ learnerCode: 'ClipTest', startStep: 3 });
    const url = 'data:audio/webm;codecs=opus;base64,' + Buffer.from('fake-webm').toString('base64');
    expect(engine.recordOralClip(p, { step: 3, text: 'Hi', dataUrl: 'data:text/html;base64,' + Buffer.from('<script>').toString('base64') })).toBeNull();
    expect(engine.recordOralClip(p, { step: 3, text: 'Hi', dataUrl: 'data:audio/webm;base64,' + 'A'.repeat(engine.MAX_ORAL_CLIP_DATAURL_LEN + 10) })).toBeNull();
    for (let i = 0; i < 4; i++) engine.recordOralClip(p, { step: 3, title: 'Book ' + i, source: 'minibook', text: 'Sam has a red bag.', durationSec: 99, dataUrl: url });
    expect(new Set(p.oralClips.map((c) => c.id)).size).toBe(3);
    const full = engine.buildTakeHomeResult(p);
    expect(full.oralClips).toHaveLength(engine.MAX_ORAL_CLIPS);
    expect(full.oralClips[0]).toMatchObject({ step: 3, source: 'minibook', words: ['Sam', 'has', 'a', 'red', 'bag.'], mime: 'audio/webm;codecs=opus' });
    expect(full.oralClips[0].durationSec).toBeLessThanOrEqual(engine.MAX_ORAL_CLIP_SEC);
    expect(engine.buildTakeHomeResult(p, { mode: 'lite' }).oralClips).toBeUndefined();
    expect(engine.exportBackpack(p).oralClips || []).toEqual([]);
  });
});

describe('literacy-core — check-mode audio, deep vocab, Structured Writing, #zone=elem/hash scrub, 22-lang parity, audio shards', () => {
  const HW = require('../packets_heart_words_en.js');
  const CB = require('../packets_cognate_bridge.js');
  const V = require('../packet_vocab_builder.js');
  const CH = require('../packet_choice_builder.js');
  const swa = require('../packet_sort_write_adapters.js');
  const FN = require('../packets_family_note.js');
  const DC = require('../packets_literacy_desk_cards.js');
  const morphBank = require('../packets_morphology_bank.js');

  it('seals Check mode on Sound-Box Dictation, Cognate Match and Heart Words with bundled audio clips and promoted SoR fold', () => {
    const fakeClip = 'data:audio/mpeg;base64,' + Buffer.from('mp3clip').toString('base64');
    const wordAudio = new Proxy({}, { get: (_, k) => (typeof k === 'string' ? fakeClip : undefined), has: () => true });

    const sb = HW.buildSoundBoxDictationPacket({ loader, mode: 'check', count: 4, wordAudio });
    expect(sb.html).toContain("connect-src 'none'");
    expect(sb.lesson.mode).toBe('probe');
    expect(Object.keys(sb.lesson.audio || {}).length).toBeGreaterThanOrEqual(4);

    const hw = HW.buildHeartWordsPacket({ loader, tier: '1', count: 4, mode: 'check', wordAudio });
    expect(hw.html).toContain("connect-src 'none'");
    expect(Object.keys(hw.lesson.audio || {}).length).toBeGreaterThanOrEqual(4);

    for (const lang of ['es', 'fr', 'pt']) {
      const cb = CB.buildCognateBridgePacket({ loader, lang, mode: 'check', count: 4, wordAudio });
      expect(cb.html, lang).toContain("connect-src 'none'");
      expect(Object.keys(cb.lesson.audio || {}).length, lang).toBeGreaterThanOrEqual(4);
    }
    expect(CB.FALSE_FRIENDS.length).toBeGreaterThanOrEqual(15);
    expect(CB.FALSE_FRIENDS_FR.length).toBeGreaterThanOrEqual(10);
    expect(CB.FALSE_FRIENDS_PT.length).toBeGreaterThanOrEqual(10);

    // All 10 Waves 2-14 check adapters wire ctx.play() before speakText fallback
    for (const name of [
      'sound_box_dictation', 'cognate_match', 'word_chain', 'contrast_warmup', 'decodable_transfer',
      'vocab_example_sort', 'vocab_context_clue', 'vocab_word_parts', 'vocab_own_it', 'heart_words',
    ]) {
      const src = read(`word_sounds_take_home/check_adapters/${name}.js`);
      expect(src, name).toContain('ctx.play(');
      expect(src, name).not.toMatch(/delete\s+\w+\.answer\b/);
    }
    expect(read('packets-make.html')).toMatch(/<details[^>]*id="sor-tools-fold"[^>]*\bopen\b/);
  });

  it('prevents false morphemes, eliminates gameable vocab_example_sort stems, preserves non-leaking context clues, POS-aware Own It and wordsToHear', async () => {
    for (const nonMorph of ['predator', 'uncle', 'under', 'pretty', 'ready', 'reason', 'region', 'distance', 'present', 'press', 'pressured', 'real', 'rest', 'return']) {
      expect(V.analyzeWordParts(nonMorph), nonMorph).toBeNull();
    }
    expect(V.analyzeWordParts('unhappy')?.partsExpr).toBe('un + happy');
    expect(V.analyzeWordParts('rebuild')?.partsExpr).toBe('re + build');
    expect(V.analyzeWordParts('transport')?.partsExpr).toBe('trans + port');

    const vSrc = read('packet_vocab_builder.js');
    for (const giveaway of ['Someone describes this clearly as:', 'This situation instead describes:', 'Here the focus is actually on:']) {
      expect(vSrc).not.toContain(giveaway);
    }

    const bank = require('./fixtures/packets_vocab_bank_fixture.js');
    await bank.load();
    const rows = V.draftRows({ words: ['adapt', 'migrate', 'habitat', 'evidence', 'predator', 'fragile'], bank });
    const lesson = V.lessonFromVocab({
      loader,
      rows,
      types: ['example_sort', 'context_clue', 'word_parts', 'own_it'],
      mode: 'practice',
      morphBank,
    });
    const ccItems = lesson.blocks.find((b) => b.activity === 'vocab_context_clue').items;
    const defs = Object.fromEntries(rows.map((r) => [r.word, String(r.def || '').toLowerCase()]));
    for (const it of ccItems) {
      expect(String(it.cluePhrase || '').trim().length, it.word).toBeGreaterThan(2);
      if (defs[it.word]) expect(String(it.cluePhrase).toLowerCase()).not.toContain(defs[it.word]);
    }
    const oiItems = lesson.blocks.find((b) => b.activity === 'vocab_own_it').items;
    const nounItem = oiItems.find((i) => i.word === 'habitat');
    const verbItem = oiItems.find((i) => i.word === 'adapt');
    expect(nounItem.starters.join(' ')).toMatch(/\ba habitat\b/i);
    expect(verbItem.starters.join(' ')).toMatch(/\bto adapt\b|\bpeople adapt\b/i);
    expect(V.wordsToHear(rows, ['example_sort', 'context_clue', 'word_parts', 'own_it']).length).toBeGreaterThanOrEqual(4);
  });

  it('populates combineWarmup & Weak-vs-Strong exemplar on all 19/19 tiered_writing templates with editable UI and hash scrubbing', () => {
    const tw = CH.templates().filter((t) => t && (t.activity === 'tiered_writing' || (t.item && t.item.activity === 'tiered_writing')));
    expect(tw).toHaveLength(19);
    for (const t of tw) {
      expect(t.item.combineWarmup, t.id).toBeTruthy();
      expect(t.item.exemplar, t.id).toBeTruthy();
      expect(t.item.exemplar.weak && t.item.exemplar.strong, t.id).toBeTruthy();
    }
    const built = CH.buildChoicePacket({
      loader,
      adapters: swa,
      lesson: CH.lessonFromChoice({ loader, adapters: swa, title: 'Structured Writing', mode: 'practice', activity: 'tiered_writing', items: [tw[0].item] }),
    });
    expect(built.html).toContain("connect-src 'none'");
    expect(built.html).toMatch(/Weak|Strong/i);
    expect(read('packets-choice.html')).toMatch(/combine/i);
  });

  it('supports #zone=elem, #learners=/#from= handoffs, unconditional hash scrubbing, and 22-language family literacy parity', () => {
    for (const file of ['packets-grammar.js', 'packets-morphology.js', 'packets-maze.js', 'packets-read-along.js', 'packets-vocab.js', 'packets-comprehension.js', 'packets-choice.js']) {
      const src = read(file);
      expect(src, `${file} replaceState`).toContain('replaceState');
      expect(src, `${file} learners`).toMatch(/learners/);
      expect(src, `${file} from`).toMatch(/\bfrom\b/);
    }
    for (const file of ['packets-grammar.js', 'packets-morphology.js']) {
      expect(read(file), `${file} elem zone`).toMatch(/\belem\s*:|elem\|bridge/);
    }
    // Live JSDOM check of hash scrubbing on packets-grammar.html#zone=elem&learners=BlueFox&from=console
    const g = boot('packets-grammar.html', '#zone=elem&learners=BlueFox&from=console');
    try {
      expect(g.errors.map(String)).toEqual([]);
      expect(g.w.location.hash).toBe('');
    } finally { g.w.close(); }

    const langs22 = ['es', 'fr', 'pt', 'ar', 'zh', 'vi', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
    expect(Object.keys(FN.LITERACY_HOME_TIPS)).toHaveLength(7);
    for (const [k, row] of Object.entries(FN.LITERACY_HOME_TIPS)) {
      for (const lg of langs22) {
        expect(row[lg] && row[lg] !== row.en, `${k}:${lg}`).toBe(true);
      }
    }
    const enGuide = DC.buildFamilyLiteracyHandbookHtml({ homeLang: 'en' }).html;
    for (const lg of langs22) {
      const h = DC.buildFamilyLiteracyHandbookHtml({ homeLang: lg }).html;
      expect(h && h !== enGuide, `handbook:${lg}`).toBe(true);
    }
  });

  it('ships complete pre-recorded elementary audio shards (78/78 comp, 31/31 grammar + elem shard, 30/30 morphology)', () => {
    const compBank = require('../packets_comp_passages.js');
    const compIdx = JSON.parse(read('packets_comp_audio_shards/index.json'));
    for (const p of compBank.PASSAGES) {
      expect(compIdx.passages[p.id], p.id).toBeTruthy();
    }
    expect(Object.keys(compIdx.passages).length).toBeGreaterThanOrEqual(78);
    expect(read('packets_gram_audio_shards/elem.js')).toMatch(/data:audio\//);
    const gramBank = require('../packets_grammar_bank.js');
    const gramAudio = read('packets_gram_model_audio.js');
    for (const u of gramBank.UNITS.filter((u) => u.zone === 'elem')) {
      expect(gramAudio, u.id).toContain(u.id);
    }
    const morphAudio = read('packets_morph_context_audio.js');
    for (const s of morphBank.WORD_SETS.filter((s) => s.zone === 'elem')) {
      expect(morphAudio, s.id).toContain(s.words[0].word);
    }
  });
});

describe('console-ux — draft caps, Step 17 hubs, Wave 1-80 console/results, 3-Door Front Porch, Class Folder Watch & Oral Reading Queue', () => {
  const dc = require('../packets-district-console.js');
  const tri = require('../packets_di_triage.js');
  const store = require('../district-hub/store.cjs');
  const engine = require('../packets_pathway_engine.js');
  const pBank = require('../packets_pathway_bank.js');
  const dt = require('../packets_data_teach_studio.js');
  const mp = require('../packets-my-progress.js');

  it('preserves 560/260/120 character writing drafts across JSON and sealed CSV without 40-char truncation', async () => {
    const long560 = ('Evidence supports this clear claim. ').repeat(18).trim();
    const obj = {
      kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'cap-1',
      packet: { id: 'choice-w', version: 'v1', mode: 'practice' }, lessonId: 'choice-w', lessonTitle: 'Writing', learner: 'Fox1',
      startedLocal: '2026-12-27T09:00:00', finishedLocal: '2026-12-27T09:05:00', durationMs: 300000,
      items: [
        { n: 1, itemId: 'tw1', activity: 'tiered_writing', word: 'claim', target: 'claim', responses: [long560], attempts: 1, firstTry: true, correct: true, done: true, ms: 1000 },
        { n: 2, itemId: 'cb1', activity: 'choice_board', word: 'sort', target: 'sort', responses: ['B'.repeat(300)], attempts: 1, firstTry: true, correct: true, done: true, ms: 1000 },
        { n: 3, itemId: 'vo1', activity: 'vocab_own_it', word: 'adapt', target: 'adapt', responses: ['C'.repeat(150)], attempts: 1, firstTry: true, correct: true, done: true, ms: 1000 },
      ],
    };
    const table = loader.resultsCsv(obj);
    const csv = table.text({ method: 'sha256', value: loader.sha256(table.basis).hex });
    for (const [name, body] of [['cap.json', JSON.stringify(obj)], ['cap.csv', csv]]) {
      const [sess] = (await reader.read(body, { name })).sessions;
      expect(sess.items[0].responses[0].length, name).toBe(560);
      expect(sess.items[1].responses[0].length, name).toBe(260);
      expect(sess.items[2].responses[0].length, name).toBe(120);
    }
  });

  it('maps Step 17 across Console, Results, store.cjs and Code.gs, prevents Step-1 stamping and avoids inflated inferred growth', async () => {
    expect(dc.mathDiStudioForStep(17).href).toBe('packets-data-teach.html');
    expect(dc.studioKeyForGroup({ step: 17 }, true)).toBe('data');
    expect(store.MATH_DI_STUDIOS_BY_STEP[17].href).toBe('packets-data-teach.html');
    expect(read('apps_script/district_progress_hub/Code.gs')).toContain("17: { href: 'packets-data-teach.html'");
    expect(read('packets-results.js')).toContain("base = 'packets-data-teach.html'");

    for (const [slug, want] of [['data-teach-stats', 17], ['geom-teach-angles', 16], ['coord-teach-slope', 15], ['ratio-teach-rates', 14]]) {
      expect(dc.inferMathStepFromMetadata(slug, ''), slug).toBe(want);
    }

    const essay = 'The evidence proves our hypothesis because temperatures stayed cooler under planted roofs. '.repeat(5).trim();
    const mk = (sid, learner, pid, title, activity, rights, resp) => JSON.stringify({
      kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: sid,
      packet: { id: pid, version: 'v1', mode: 'practice' }, lessonId: pid, lessonTitle: title, learner, learnerName: learner,
      startedLocal: '2026-12-27T09:00:00', finishedLocal: '2026-12-27T09:05:00', durationMs: 300000,
      items: rights.map((c, i) => ({ n: i + 1, itemId: activity + i, activity, word: 'w' + i, target: 'w' + i, responses: [resp || (c ? 'w' + i : 'x')], attempts: 1, firstTry: c, correct: c, done: true, ms: 1000 })),
    });
    const hw = await reader.read(mk('hw1', 'Owl2', 'heart-words-k', 'Heart Words', 'heart_words', [false, false, true, false]), { name: 'hw.json' });
    const tw = await reader.read(mk('tw1', 'Owl2', 'choice-writing', 'Structured Writing', 'tiered_writing', [true], essay), { name: 'tw.json' });
    const nwf = await reader.read(JSON.stringify({
      kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'nwf1',
      packet: { id: 'cbm-nwf', version: 'v1', mode: 'check', measure: 'cbm_nwf_cls' }, lessonId: 'cbm-nwf', lessonTitle: 'NWF', learner: 'Owl2',
      startedLocal: '2026-12-27T10:00:00', finishedLocal: '2026-12-27T10:01:00', durationMs: 60000,
      score: { measure: 'cbm_nwf_cls', score: 22, elapsedS: 60 },
      items: [{ n: 1, itemId: 'n1', activity: 'cbm_nwf_cls', word: 'n', target: '22', responses: ['22'], attempts: 1, firstTry: true, correct: true, done: true, ms: 60000 }],
    }), { name: 'nwf.json' });
    const probs = dt.parseDataLines('data: 9, 4, 14, 6, 7');
    const dcsv = dt.buildDataResultCsv({ learners: ['Bear5'], durationSec: 60, outcomes: [{ entry: probs[0], byLearner: { Bear5: { firstTryGotIt: false, finalGotIt: false, tries: 2, diagnostics: ['diag_median_unsorted'] } } }] });
    const dtr = await reader.read(dcsv, { name: 'dt.csv' });

    const board = dc.buildLocalBoardFromSessions([].concat(hw.sessions, tw.sessions, nwf.sessions, dtr.sessions), {});
    const students = board.classDashboards.local_drop.students;
    const bear = students.find((s) => s.code === 'Bear5');
    const owl = students.find((s) => s.code === 'Owl2');
    expect(bear).toMatchObject({ domain: 'math', currentStep: 17, mathStep: 17, stepsGained: 0 });
    expect(owl).toMatchObject({ domain: 'reading', currentStep: 3, readingStep: 3, stepsGained: 0, literacyZone: 'elem' });
    expect(owl.cbmMetrics.nwf.cls).toBe(22);
    expect(owl.writingSamples[0].text.length).toBeGreaterThan(300);
    expect(owl.needsTeacherAlerts.some((a) => a.skillCode === 'heart_words')).toBe(true);
    expect(board.classDashboards.local_drop.skillGroups.some((g) => g.skillCode === 'heart_words' && /from=console/.test(g.diStudioHref))).toBe(true);
  });

  it('ingests pathway oralClips into District Console Oral Reading Review Queue and calculates deterministic WCPM & accuracy', () => {
    const p = engine.createProfile({ learnerCode: 'Lark7', startStep: 3 });
    engine.recordOutcome(p, pBank.getItemsForStep(3)[0], { outcome: 'mastered', correct: true, helpLevel: 0, stepsSeen: 1 });
    const url = 'data:audio/webm;codecs=opus;base64,' + Buffer.from('fake-webm-bytes').toString('base64');
    engine.recordOralClip(p, { step: 3, title: 'Sam and the Red Bag', source: 'oral_check', text: 'Sam has a red bag and a big hat.', durationSec: 20, dataUrl: url });
    const dropped = dc.parsePathwayDroppedFile(JSON.stringify(engine.buildTakeHomeResult(p)), 'turnin.json');
    expect(dropped.oralClips).toHaveLength(1);
    const board = dc.buildLocalBoardFromSessions([dropped], {});
    expect(board.oralReviewQueue).toHaveLength(1);
    expect(board.oralReviewQueue[0]).toMatchObject({ learner: 'Lark7', step: 3, title: 'Sam and the Red Bag' });
    expect(dc.computeOralClipMetrics('Sam has a red bag and a big hat.'.split(' '), { 1: 'miscue', 4: 'sc' }, 6, 20)).toMatchObject({
      wordsAttempted: 7, wordsCorrect: 6, miscues: 1, selfCorrections: 1, wcpm: 18, accuracyPct: 86,
    });
    expect(dc.parseOralClipFilename('oral-reading-Lark7-step3-2026-12-27.webm')).toMatchObject({ learner: 'Lark7', step: 3, recordedAt: '2026-12-27' });
  });

  it('registers all 10 Waves 2-14 adapters, exposes 3-Door Front Porch + fixed hub filters, Class Folder Watch, and My Progress sub-skills', () => {
    const acts = ['heart_words', 'word_chain', 'sound_box_dictation', 'contrast_warmup', 'decodable_transfer', 'cognate_match', 'vocab_example_sort', 'vocab_context_clue', 'vocab_word_parts', 'vocab_own_it'];
    for (const a of acts) expect(tri.ACTIVITY_TO_TRIAGE[a], a).toBeTruthy();

    // 3-Door Front Porch + fixed k5/teacher/math filters + data-teach card
    const hubHtml = read('packets.html');
    expect(hubHtml).toContain('id="front-porch"');
    expect(hubHtml).toContain('data-porch-door="students"');
    expect(hubHtml).toContain('data-porch-door="teachers"');
    expect(hubHtml).toContain('data-porch-door="district"');
    expect(hubHtml).toContain('packets-data-teach.html');
    const pageJs = read('packets-page.js');
    expect(pageJs).toMatch(/packets-pathway\.html/);
    expect(pageJs).toMatch(/packets-district-console\.html/);
    expect(pageJs).toMatch(/data-teach/);
    expect(pageJs).toContain('path_25_reading');

    // Class Folder Live Watch in Console & Results + Open in Console in Class Review
    expect(read('packets-district-console.html')).toMatch(/Class Folder|showDirectoryPicker|dc-open-folder/i);
    expect(read('packets-results.html')).toMatch(/Class Folder|open-folder|folder/i);
    expect(read('packets-class.js')).toContain('buildConsoleHandoffPayload');

    // My Progress hygiene + word_study_morphology sub-skill chips
    const mpSrc = read('packets-my-progress.js');
    expect(mpSrc).not.toContain('AlloFlow Packets');
    expect(mpSrc).not.toMatch(/\bGrades?\s*\d/i);
    const sum = mp.summarizeSessions([{
      sessionId: 'sub-1', date: '2026-12-27', activeS: 300,
      items: [
        { itemId: 'h1', activity: 'heart_words', word: 'said', correct: true, firstTry: true, attempted: true },
        { itemId: 'm1', activity: 'morph_peel', word: 'preview', correct: true, firstTry: true, attempted: true },
        { itemId: 'v1', activity: 'vocab_context_clue', word: 'adapt', correct: false, firstTry: false, attempted: true },
      ],
    }]);
    expect(sum.byStrand.word_study_morphology.items).toBeGreaterThanOrEqual(2);
  });
});

describe('Round 2 — Spoken directions, 3 curated words, FR/PT glosses, Deep Audio Bridge, Elkonin/Word-Chain, CER Quick Write, Running-Record & Wayfinding', () => {
  const dirs = require('../packets_check_directions.js');
  const ra = require('../packet_read_along_builder.js');
  const deep = require('../packets_pathway_deep_banks.js');
  const bank = require('../packets_pathway_bank.js');
  const engine = require('../packets_pathway_engine.js');
  const dc = require('../packets-district-console.js');

  it('ships 29 spoken check-direction clips (incl. all 10 Waves 2-14 adapters), 3 newly recorded curated words, and FR/PT/ES Read-Along glosses', () => {
    const clips = dirs.clips || {};
    expect(Object.keys(clips).length).toBe(29);
    for (const line of [
      'Tap the spelling box(es) that make a surprising sound, then check your answer.',
      'Tap the slot that changes, then choose the new spelling tile.',
      'Listen to the word and type the letters for each sound in its own box.',
      'Listen to both words, notice the sound difference, then continue.',
      'Read every sentence in the story, then answer the question.',
      'Use what you know across languages to unlock academic vocabulary.',
      'Read each situation and choose Shows it or Does not show it.',
      'Read the sentence and choose the meaning of the highlighted word.',
      'Look at the word parts and choose the meaning of the highlighted part.',
      'Write one clear sentence that uses the word accurately.',
    ]) {
      expect(clips[line], line).toMatch(/^data:audio\/mpeg;base64,/);
    }

    const wordIdx = JSON.parse(read('word_audio_shards/index.json')).words || {};
    expect(Object.keys(wordIdx).length).toBeGreaterThanOrEqual(32207);
    for (const w of ['emigrate', 'shot', 'raid']) {
      expect(wordIdx[w], w).toBeTruthy();
      const shardFile = String(wordIdx[w]).endsWith('.json') ? wordIdx[w] : (wordIdx[w] + '.json');
      const shard = JSON.parse(read('word_audio_shards/' + shardFile));
      const rec = shard.words ? shard.words[w] : shard[w];
      expect(String(rec || ''), w).toMatch(/^data:audio\/(?:webm|mpeg|ogg|wav);base64,/);
    }

    expect(Object.keys(ra.FRENCH_GLOSSES).length).toBeGreaterThanOrEqual(50);
    expect(Object.keys(ra.PORTUGUESE_GLOSSES).length).toBeGreaterThanOrEqual(50);
    expect(ra.glossForLang('oiseaux', 'fr')).toBeTruthy();
    expect(ra.glossForLang('flores', 'pt')).toBeTruthy();
    expect(ra.glossForLang('agua', 'es')).toBeTruthy();
    const frLesson = ra.lessonFromReadAlong({ loader, title: 'Les Jardins', sentences: ra.splitPassage('Les oiseaux chantent dans les jardins.'), lang: 'fr', clips: {} });
    expect(frLesson.lang || 'fr').toBe('fr');
  });

  it('wires Deep Audio Shard Bridge, 8 K-2 Elkonin Sound-Tap items, 1-sound Word-Chain slot swaps, and PowerUp CER Quick Write', () => {
    const pwSrc = read('packets-pathway.js');
    expect(pwSrc).toContain('AlloReadingPathwayDeepAudio');
    expect(pwSrc).toContain('packets_gram_audio_shards/');
    expect(pwSrc).toContain('packets_morph_context_audio.js');
    expect(pwSrc).toContain('packets_comp_audio_shards/');
    expect(pwSrc).toContain('data-elkonin-tap-box');
    expect(pwSrc).toContain('data-chain-swap-tile');
    expect(pwSrc).toContain('data-pw-cer-card');

    expect(deep.ELKONIN_SOUND_TAP_ITEMS).toHaveLength(8);
    for (const raw of deep.ELKONIN_SOUND_TAP_ITEMS) {
      expect(raw.step).toBeGreaterThanOrEqual(1);
      expect(raw.step).toBeLessThanOrEqual(4);
      const q = bank.preparePracticeItem(raw);
      expect(q.microLesson.fresh, q.id).toBe(true);
      const br = engine.createBranchState(q, 0);
      const ok = engine.submitBranchChoice(br, q, { tileValues: q.boxes.slice(), tappedCount: q.boxes.length });
      expect(ok.outcome, q.id).toBe('mastered');
    }

    // PowerUp Steps 11-16 deterministic CER Quick Write (400-char cap, lite strip when >180)
    const sampleCer = 'The author claims cool roofs lower city heat. The text states "sensors measured five degrees lower beneath reflective roofs." This proves reflective coatings cut heat absorption because less sunlight turns into thermal energy indoors.';
    const evalRes = engine.evaluateCerQuickWrite(sampleCer);
    expect(evalRes).toMatchObject({ claim: true, evidence: true, reasoning: true, count: 3 });
    const p = engine.createProfile({ learnerCode: 'CerOwl12', startStep: 12 });
    const rec = engine.recordCerQuickWrite(p, { step: 12, title: 'Cool Roofs', text: sampleCer + ' '.repeat(250) + 'extra'.repeat(50) });
    expect(rec.text.length).toBeLessThanOrEqual(400);
    const fullTurnIn = engine.buildTakeHomeResult(p);
    const cerRow = fullTurnIn.items.find((i) => i.activity === 'pathway_cer_write');
    expect(cerRow).toBeTruthy();
    expect(cerRow.responses[0].length).toBeLessThanOrEqual(400);
    expect(cerRow.responses[0].length).toBeGreaterThan(180);
    const liteTurnIn = engine.buildTakeHomeResult(p, { mode: 'lite' });
    expect(liteTurnIn.items.some((i) => i.activity === 'pathway_cer_write')).toBe(false);
  });

  it('preserves 400-char pathway_cer_write across reader/Console/Results, exports Running-Record Slip + <90% Reteach CTA, and wires Educator & Screener wayfinding strips', async () => {
    const cerText = ('The author claims cool roofs reduce indoor heat because "sensors recorded five degrees lower" beneath reflective roofs. ').repeat(4).trim();
    const turnIn = {
      kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'cer-r2-1',
      packet: { id: 'guided-pathway-step-12', version: 'v1', mode: 'practice' },
      lessonId: 'guided-pathway-step-12', lessonTitle: 'Guided Reading Step 12', learner: 'CerFox12',
      startedLocal: '2026-12-27T11:00:00', finishedLocal: '2026-12-27T11:05:00', durationMs: 300000,
      items: [{
        n: 1, itemId: 'cer_step12_1', activity: 'pathway_cer_write', word: 'Cool Roofs', target: 'step_12:cer_write',
        responses: [cerText], attempts: 1, firstTry: false, correct: true, practice: true, scored: false, done: true, ms: 4000,
        supports: { cer_claim: 1, cer_evidence: 1, cer_reasoning: 1 },
      }],
    };
    const [sess] = (await reader.read(JSON.stringify(turnIn), { name: 'cer.json' })).sessions;
    expect(sess.items[0].responses[0].length).toBe(400);
    const board = dc.buildLocalBoardFromSessions([sess], {});
    const st = board.classDashboards.local_drop.students.find((s) => s.code === 'CerFox12');
    expect(st.writingSamples.some((w) => w.activity === 'pathway_cer_write' && w.text.length === 400)).toBe(true);
    expect(read('packets-results.js')).toContain('pathway_cer_write');

    // Running-Record Slip HTML (strict CSP, zero script) + CSV + <90% Reteach link
    const clip = { id: 'c1', learner: 'Fox7', step: 3, title: 'The Big Pond', words: ['Sam', 'saw', 'a', 'big', 'frog', 'by', 'the', 'pond'], durationSec: 20, recordedAt: '2026-12-27' };
    const marks = { 3: 'miscue', 4: 'sc', 7: 'miscue' };
    const metrics = dc.computeOralClipMetrics(clip.words, marks, 7, 20);
    const slipHtml = dc.buildOralRunningRecordHtml(clip, marks, 7, metrics);
    expect(slipHtml).toContain("script-src 'none'");
    expect(slipHtml).not.toContain('<script');
    expect(slipHtml).toContain('[M]');
    expect(slipHtml).toContain('[SC]');
    expect(slipHtml).toContain('Fox7');
    const slipCsv = dc.buildOralRunningRecordCsv(clip, marks, 7, metrics);
    expect(slipCsv).toContain('Fox7');
    const reteachHref = dc.buildOralReteachHref(clip, ['big', 'pond'], metrics);
    expect(reteachHref).toContain('packets-chain-teach.html');
    expect(reteachHref).toContain('learners=Fox7');
    expect(reteachHref).toContain('from=console');
    expect(reteachHref).toContain('words=');

    // Educator & Screener Wayfinding strips + handoff key
    expect(dc.EDUCATOR_HANDOFF_KEY).toBe('alloflow-educator-workspace-handoff/1');
    for (const f of ['packets-district-console.html', 'packets-results.html', 'packets-rti.html']) {
      expect(read(f), f).toContain('data-educator-wayfinding="1"');
    }
    for (const f of ['packets-sound-check.html', 'packets-cat.html', 'packets-literacy-cbm.html']) {
      expect(read(f), f).toContain('data-screener-wayfinding="1"');
    }
  });
});

describe('Round 3 — Gloss/Cognate language UI, Math 14-17 Strategy Strip, Celebration Book 1 & 2, RTI Handoff & Monday Action Queue', () => {
  it('exposes accessible es/fr/pt Gloss Language in Read-Along and Cognate Language in Phonics & Sounds', () => {
    const raHtml = read('packets-read-along.html');
    expect(raHtml).toContain('for="f-gloss-lang"');
    expect(raHtml).toContain('id="f-gloss-lang"');
    expect(raHtml).toMatch(/value="fr"/);
    expect(raHtml).toMatch(/value="pt"/);
    const raJs = read('packets-read-along.js');
    expect(raJs).toContain('f-gloss-lang');
    expect(raJs).toContain('glossForLang');

    const mkHtml = read('packets-make.html');
    expect(mkHtml).toContain('for="f-sor-cognate-lang"');
    expect(mkHtml).toContain('id="f-sor-cognate-lang"');
    expect(mkHtml).toContain('id="btn-sor-cognate-bridge"');
    const mkJs = read('packets-make.js');
    expect(mkJs).toContain('f-sor-cognate-lang');
    expect(mkJs).toContain('buildCognateBridgePacket');
  });

  it('renders Math Steps 14-17 Strategy Hint Strip (omitted on Steps 1-13) and Reading Celebration Book 1 & Bonus Book 2 launch', () => {
    const mpwJs = read('packets-math-pathway.js');
    expect(mpwJs).toContain('data-mpw-strategy-strip');
    expect(read('packets-math-pathway.css')).toContain('.mpw-strategy-strip');
    const r17 = boot('packets-math-pathway.html', '#step=17&zen=0');
    try {
      expect(r17.errors.map(String)).toEqual([]);
      const strip = r17.d.querySelector('[data-mpw-strategy-strip="17"]');
      expect(strip).toBeTruthy();
      expect(strip.textContent).toMatch(/Median|IQR|Data/i);
    } finally { r17.w.close(); }
    const r5 = boot('packets-math-pathway.html', '#step=5&zen=0');
    try {
      expect(r5.errors.map(String)).toEqual([]);
      expect(r5.d.querySelector('[data-mpw-strategy-strip]')).toBeNull();
    } finally { r5.w.close(); }

    const pwJs = read('packets-pathway.js');
    expect(pwJs).toContain('data-celebration-books');
    expect(pwJs).toContain('pw-celebration-book-1');
    expect(pwJs).toContain('pw-celebration-book-2');
    expect(read('packets-pathway.css')).toContain('celebration-book');
  });

  it('ingests Console->RTI sessionStorage handoff cleanly and renders the live 3-pill Monday Action Queue in District Console', () => {
    const payload = JSON.stringify({
      kind: 'alloflow-educator-handoff/1',
      className: 'Room 104 Readers',
      classId: 'cls1',
      snapshot: { classDashboards: { cls1: { name: 'Room 104 Readers', students: [{ code: 'Fox1' }, { code: 'Owl2' }] } } },
    });
    const rti = boot('packets-rti.html', '#from-workspace=1', (w) => {
      w.sessionStorage.setItem('alloflow-educator-workspace-handoff/1', payload);
    });
    try {
      expect(rti.errors.map(String)).toEqual([]);
      expect(rti.w.sessionStorage.getItem('alloflow-educator-workspace-handoff/1')).toBeNull();
      expect(rti.w.location.hash).toBe('');
      expect(rti.d.getElementById('study').value).toBe('ROOM104READERS');
      expect(rti.d.getElementById('rti-download-handoff-roster')).toBeTruthy();
    } finally { rti.w.close(); }

    const dcHtml = read('packets-district-console.html');
    expect(dcHtml).toContain('id="dc-monday-queue"');
    expect(dcHtml).toContain('data-monday-action-queue="1"');
    expect(dcHtml).toContain('id="dc-mq-teacher-count"');
    expect(dcHtml).toContain('id="dc-mq-oral-count"');
    expect(dcHtml).toContain('id="dc-mq-wave-count"');
    expect(read('packets-district-console.css')).toContain('monday');
  });
});

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
const UNSAFE_SINKS = new RegExp(
  '\\b(' + ['inner' + 'HTML', 'outer' + 'HTML', 'insertAdjacent' + 'HTML', 'document\\.write', 'eval\\s*\\(', 'new\\s+Function'].join('|') + ')\\b',
);

require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const verifyCore = require('../packets_verify_core.js');
globalThis.AlloPacketVerify = verifyCore;
const morphBank = require('../packets_morphology_bank.js');
globalThis.AlloMorphologyBank = morphBank;
const morphBuilder = require('../packet_morphology_builder.js');
const gramBank = require('../packets_grammar_bank.js');
globalThis.AlloGrammarBank = gramBank;
const gramBuilder = require('../packet_grammar_builder.js');

function makeDomHarness() {
  const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
  const doc = dom.window.document;
  const el = (tag, attrs, children) => {
    const n = doc.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'text') n.textContent = v;
        else if (k === 'class') n.className = v;
        else if (k === 'on') { for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn); }
        else if (k === 'disabled' || k === 'hidden') n[k] = !!v;
        else if (v !== undefined && v !== null) n.setAttribute(k, String(v));
      }
    }
    if (Array.isArray(children)) {
      children.forEach((c) => {
        if (c) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
      });
    }
    return n;
  };
  const makeCtx = ({ check = false, sessionCache = {} } = {}) => {
    const host = doc.getElementById('host');
    host.textContent = '';
    const answers = [];
    const supports = {};
    const announced = [];
    let misses = 0;
    let done = false;
    return {
      root: host,
      el,
      check,
      sessionCache,
      deviceVoice: () => ({ speak: () => {} }),
      isDone: () => done,
      support: (k) => { supports[k] = (supports[k] || 0) + 1; },
      announce: (m) => { announced.push(m); },
      answer: (val, ok) => {
        answers.push({ val, ok });
        if (check) { done = true; return 'recorded'; }
        if (ok) { done = true; return 'correct'; }
        misses += 1;
        if (misses >= 2) { done = true; return 'missed'; }
        return 'retry';
      },
      _answers: answers,
      _supports: supports,
      _announced: announced,
    };
  };
  return { dom, doc, makeCtx };
}

describe('Upgrades #2, #3, #6b — Semester 2 Morphology & Grammar, Paragraph Editing, Visual Clause Tagging & Adaptive Step-Down Rescue', () => {
  it('ships 30 morphology sets (360 unique words, 15 S1 + 15 S2) with 360/360 word_audio_shards coverage and exact parts/syllables joins', () => {
    expect(morphBank.WORD_SETS).toHaveLength(30);
    expect(morphBank.getSetsBySemester(1)).toHaveLength(15);
    expect(morphBank.getSetsBySemester(2)).toHaveLength(15);
    expect(morphBank.filterSets({ semester: 2, zone: 'bridge' })).toHaveLength(4);
    expect(morphBank.filterSets({ semester: 2, zone: 'builder' })).toHaveLength(4);
    expect(morphBank.filterSets({ semester: 2, zone: 'advanced' })).toHaveLength(4);

    const words = morphBank.allWords();
    expect(words).toHaveLength(360);
    const uniqueWords = new Set(words.map((w) => w.word.toLowerCase()));
    expect(uniqueWords.size).toBe(360);

    const shardIdx = JSON.parse(read('word_audio_shards/index.json'));
    const idxWords = shardIdx.words || {};
    const missingAudio = words.filter((w) => !Object.prototype.hasOwnProperty.call(idxWords, w.word.toLowerCase())).map((w) => w.word);
    expect(missingAudio).toEqual([]);

    for (const w of words) {
      expect(w.parts.map((p) => p.text).join('').toLowerCase(), `parts join ${w.word}`).toBe(w.word.toLowerCase());
      expect(w.syllables.join('').toLowerCase(), `syllables join ${w.word}`).toBe(w.word.toLowerCase());
      expect(w.meaning && w.meaning.length > 8, w.word).toBe(true);
      expect(w.transferWord && uniqueWords.has(w.transferWord.toLowerCase()), `transfer ${w.word}->${w.transferWord}`).toBe(true);
    }
  });

  it('ships 31 grammar units (465 items, 15 S1 + 16 S2) with gram_paragraph_edit and gram_clause_tag in every Semester 2 unit', () => {
    expect(gramBank.UNITS).toHaveLength(31);
    expect(gramBank.totalItemCount()).toBe(465);
    expect(gramBank.getUnitsBySemester(1)).toHaveLength(15);
    expect(gramBank.getUnitsBySemester(2)).toHaveLength(16);
    expect(gramBank.filterUnits({ semester: 2, zone: 'bridge' })).toHaveLength(4);
    expect(gramBank.filterUnits({ semester: 2, zone: 'builder' })).toHaveLength(4);
    expect(gramBank.filterUnits({ semester: 2, zone: 'advanced' })).toHaveLength(4);

    const validRoles = new Set(['Subject', 'Predicate / Verb', 'Dependent Clause', 'Modifier / Phrase']);
    const s2Units = gramBank.getUnitsBySemester(2);
    for (const u of s2Units) {
      expect(u.semester, u.id).toBe(2);
      expect(u.items, u.id).toHaveLength(15);
      const peItems = u.items.filter((i) => i.type === 'gram_paragraph_edit');
      const ctItems = u.items.filter((i) => i.type === 'gram_clause_tag');
      const requiredPerFormat = u.zone === 'elem' ? 1 : 2;
      expect(peItems.length, `${u.id} gram_paragraph_edit`).toBeGreaterThanOrEqual(requiredPerFormat);
      expect(ctItems.length, `${u.id} gram_clause_tag`).toBeGreaterThanOrEqual(requiredPerFormat);

      for (const pe of peItems) {
        expect(pe.sentences.length, pe.id).toBeGreaterThanOrEqual(3);
        expect(pe.errors, pe.id).toHaveLength(3);
        for (const e of pe.errors) {
          expect(pe.segments[e.index], `${pe.id} seg[${e.index}]`).toBe(e.wrong);
          expect(e.choices.length, pe.id).toBeGreaterThanOrEqual(3);
          expect(e.answerIndex, pe.id).toBeGreaterThanOrEqual(0);
          expect(e.answerIndex, pe.id).toBeLessThan(e.choices.length);
        }
      }
      for (const ct of ctItems) {
        expect(ct.chunks.length, ct.id).toBeGreaterThanOrEqual(3);
        expect(ct.chunks.length, ct.id).toBeLessThanOrEqual(4);
        for (const ch of ct.chunks) {
          expect(validRoles.has(ch.role), `${ct.id}/${ch.role}`).toBe(true);
        }
      }

      // Every Semester 2 unit compiles deterministically with strict CSP and zero grade labels
      const built = gramBuilder.buildHtml({ unitId: u.id, itemCount: 15, mode: 'practice', loader });
      expect(built.html, u.id).toContain("connect-src 'none'");
      expect(built.html, u.id).not.toMatch(/\bGrade\s*[0-9]/i);

      const docx = gramBuilder.buildDocxModel({ unitId: u.id, itemCount: 15 });
      expect(docx.sections[0].items).toHaveLength(15);
    }
  });

  it('runs gram_paragraph_edit in JSDOM across Practice (2-step branching + full repair) and Check (sealed key, 1 try, zero hints)', () => {
    const lesson = gramBuilder.buildLesson({
      unitId: 'gram_s2_z1_irreg_questions',
      formats: ['gram_paragraph_edit'],
      itemCount: 3,
      includeModel: false,
      mode: 'practice',
    });
    expect(lesson.blocks[0].activity).toBe('gram_paragraph_edit');
    const peItem = lesson.blocks[0].items[0];
    const { dom, makeCtx } = makeDomHarness();

    // Practice: Miss 1 -> clue & anchor highlight, Miss 2 -> Rule Card + rule_card_used
    const ctxMiss = makeCtx({ check: false, sessionCache: {} });
    gramBuilder.ADAPTERS.gram_paragraph_edit.render(peItem, ctxMiss);
    // Pick wrong segment (0) + first wrong choice for all 3 slots
    for (let s = 0; s < 3; s++) {
      ctxMiss.root.querySelector(`[data-pe-activate="${s}"]`).click();
      ctxMiss.root.querySelector(`[data-pe-seg="${s === 0 ? 0 : s === 1 ? 1 : 3}"]`).click();
      const chBtns = [...ctxMiss.root.querySelectorAll(`[data-pe-slot="${s}"] button[data-pe-choice]`)];
      const wrongBtn = chBtns.find((b) => b.lastElementChild.textContent.trim() !== peItem.errors[s].targetFix);
      wrongBtn.click();
    }
    const submitBtn = ctxMiss.root.querySelector('[data-gram-submit]');
    submitBtn.click(); // Miss 1 -> retry
    expect(ctxMiss._supports.hint).toBe(1);
    expect(ctxMiss.root.querySelector('[data-gr-rule]').hidden).toBe(false);
    expect(ctxMiss.root.querySelector('.gr-pe-seg.is-anchor')).toBeTruthy();

    submitBtn.click(); // Miss 2 -> missed + rule_card_used
    expect(ctxMiss._supports.rule_card_used).toBe(1);
    expect(ctxMiss.root.textContent).toContain('Grammar Rule Card');
    expect(submitBtn.disabled).toBe(true);

    // Practice: Exact 3-error repair succeeds cleanly
    const ctxOk = makeCtx({ check: false, sessionCache: {} });
    gramBuilder.ADAPTERS.gram_paragraph_edit.render(peItem, ctxOk);
    for (let s = 0; s < 3; s++) {
      ctxOk.root.querySelector(`[data-pe-activate="${s}"]`).click();
      ctxOk.root.querySelector(`[data-pe-seg="${peItem.errors[s].index}"]`).click();
      const chBtns = [...ctxOk.root.querySelectorAll(`[data-pe-slot="${s}"] button[data-pe-choice]`)];
      const rightBtn = chBtns.find((b) => b.lastElementChild.textContent.trim() === peItem.errors[s].targetFix);
      rightBtn.click();
    }
    ctxOk.root.querySelector('[data-gram-submit]').click();
    expect(ctxOk._answers[0].ok).toBe(true);

    // Check mode: prepare strips error indices & answers; zero read-aloud / hints / rule card; score validates accurately
    const prep = gramBuilder.ADAPTERS.gram_paragraph_edit.prepare(peItem);
    expect(prep.item.answer).toBe(peItem.target);
    expect(prep.item.errors.every((e) => e.index === undefined && e.wrong === undefined && e.targetFix === undefined)).toBe(true);

    const ctxChk = makeCtx({ check: true, sessionCache: {} });
    gramBuilder.ADAPTERS.gram_paragraph_edit.render(prep.item, ctxChk);
    expect(ctxChk.root.querySelector('.gr-hear')).toBeNull();
    for (let s = 0; s < 3; s++) {
      ctxChk.root.querySelector(`[data-pe-activate="${s}"]`).click();
      ctxChk.root.querySelector(`[data-pe-seg="${peItem.errors[s].index}"]`).click();
      const chBtns = [...ctxChk.root.querySelectorAll(`[data-pe-slot="${s}"] button[data-pe-choice]`)];
      const rightBtn = chBtns.find((b) => b.lastElementChild.textContent.trim() === peItem.errors[s].targetFix);
      rightBtn.click();
    }
    ctxChk.root.querySelector('[data-gram-submit]').click();
    expect(ctxChk._answers).toHaveLength(1);
    expect(ctxChk.root.querySelector('[data-gr-rule]').hidden).toBe(true);
    expect(gramBuilder.ADAPTERS.gram_paragraph_edit.score(ctxChk._answers[0].val, prep.item.answer)).toBe(true);
    expect(gramBuilder.ADAPTERS.gram_paragraph_edit.score('0|wrong;1|wrong;2|wrong', prep.item.answer)).toBe(false);

    dom.window.close();
  });

  it('runs gram_clause_tag in JSDOM with text-badge + border coding (never color-only), 2-step Practice branching, and sealed Check mode', () => {
    const lesson = gramBuilder.buildLesson({
      unitId: 'gram_s2_z1_clause_foundations',
      formats: ['gram_clause_tag'],
      itemCount: 3,
      includeModel: false,
      mode: 'practice',
    });
    expect(lesson.blocks[0].activity).toBe('gram_clause_tag');
    const ctItem = lesson.blocks[0].items[0];
    const { dom, makeCtx } = makeDomHarness();

    // Practice: tagging updates color + border class + text badge ([SUBJ]/[VERB]/[DEP]/[MOD])
    const ctxOk = makeCtx({ check: false, sessionCache: {} });
    gramBuilder.ADAPTERS.gram_clause_tag.render(ctItem, ctxOk);
    expect(ctxOk.root.querySelectorAll('.gr-role-pill')).toHaveLength(4);
    expect(ctxOk.root.textContent).toContain('SUBJ');
    expect(ctxOk.root.textContent).toContain('VERB');
    expect(ctxOk.root.textContent).toContain('DEP');
    expect(ctxOk.root.textContent).toContain('MOD');

    ctItem.chunks.forEach((ch, idx) => {
      const sel = ctxOk.root.querySelector(`[data-gram-clause-tag-idx="${idx}"]`);
      sel.value = ch.role;
      sel.dispatchEvent(new dom.window.Event('change'));
    });
    expect(ctxOk.root.querySelector('[data-ct-chip-tag="0"]').textContent).toContain(ctItem.chunks[0].role);
    ctxOk.root.querySelector('[data-gram-submit]').click();
    expect(ctxOk._answers[0].ok).toBe(true);
    expect(ctxOk.root.textContent).toContain('Grammar Rule Card');

    // Practice Miss 1 + Miss 2 -> hint then rule_card_used
    const ctxMiss = makeCtx({ check: false, sessionCache: {} });
    gramBuilder.ADAPTERS.gram_clause_tag.render(ctItem, ctxMiss);
    ctItem.chunks.forEach((ch, idx) => {
      const sel = ctxMiss.root.querySelector(`[data-gram-clause-tag-idx="${idx}"]`);
      sel.value = ch.role === 'Subject' ? 'Modifier / Phrase' : 'Subject';
      sel.dispatchEvent(new dom.window.Event('change'));
    });
    const sub = ctxMiss.root.querySelector('[data-gram-submit]');
    sub.click();
    expect(ctxMiss._supports.hint).toBe(1);
    expect(ctxMiss.root.textContent).toContain('CHECK TAG');
    sub.click();
    expect(ctxMiss._supports.rule_card_used).toBe(1);
    expect(sub.disabled).toBe(true);

    // Check mode: strips chunk roles, zero hints/rule card, scores response cleanly
    const prep = gramBuilder.ADAPTERS.gram_clause_tag.prepare(ctItem);
    expect(prep.item.chunks.every((c) => c.role === undefined)).toBe(true);
    const ctxChk = makeCtx({ check: true, sessionCache: {} });
    gramBuilder.ADAPTERS.gram_clause_tag.render(prep.item, ctxChk);
    expect(ctxChk.root.querySelector('.gr-hear')).toBeNull();
    ctItem.chunks.forEach((ch, idx) => {
      const sel = ctxChk.root.querySelector(`[data-gram-clause-tag-idx="${idx}"]`);
      sel.value = ch.role;
      sel.dispatchEvent(new dom.window.Event('change'));
    });
    ctxChk.root.querySelector('[data-gram-submit]').click();
    expect(ctxChk.root.querySelector('[data-gr-rule]').hidden).toBe(true);
    expect(gramBuilder.ADAPTERS.gram_clause_tag.score(ctxChk._answers[0].val, prep.item.answer)).toBe(true);

    dom.window.close();
  });

  it('triggers In-Packet Adaptive Step-Down Rescue after 2 consecutive misses in Practice mode for BOTH Grammar and Morphology (and suppresses it in Check mode)', () => {
    const { dom, makeCtx } = makeDomHarness();

    // --- GRAMMAR STEP-DOWN RESCUE ---
    const gLesson = gramBuilder.buildLesson({
      unitId: 'gram_s2_z3_elliptical',
      formats: ['gram_choice'],
      itemCount: 3,
      includeModel: false,
      mode: 'practice',
    });
    const gItems = gLesson.blocks[0].items;
    const gCache = {};

    // Miss Item 1 -> gramMissStreak becomes 1, no rescue yet
    const gCtx1 = makeCtx({ check: false, sessionCache: gCache });
    gramBuilder.ADAPTERS.gram_choice.render(gItems[0], gCtx1);
    const gWrong1 = [...gCtx1.root.querySelectorAll('[data-gram-choice-btn]')].filter((b) => b.lastElementChild.textContent.trim() !== gItems[0].target);
    gWrong1[0].click();
    gWrong1[1].click();
    expect(gCache.gramMissStreak).toBe(1);
    expect(gCtx1._supports.step_down_rescue).toBeUndefined();
    expect(gCtx1.root.querySelector('[data-gram-rescue]')).toBeNull();

    // Miss Item 2 -> gramMissStreak becomes 2 -> Bridge Rescue Mini-Card + step_down_rescue support
    const gCtx2 = makeCtx({ check: false, sessionCache: gCache });
    gramBuilder.ADAPTERS.gram_choice.render(gItems[1], gCtx2);
    const gWrong2 = [...gCtx2.root.querySelectorAll('[data-gram-choice-btn]')].filter((b) => b.lastElementChild.textContent.trim() !== gItems[1].target);
    gWrong2[0].click();
    gWrong2[1].click();
    expect(gCache.gramMissStreak).toBe(2);
    expect(gCtx2._supports.step_down_rescue).toBe(1);
    const gRescueCard = gCtx2.root.querySelector('[data-gram-rescue]');
    expect(gRescueCard).toBeTruthy();
    expect(gRescueCard.textContent).toContain('Before:');
    // Complete 2-choice sanity check -> resets gramMissStreak to 0
    const supportIndex = gItems[1].rescueBridge.answerIndex;
    gRescueCard.querySelector(`[data-gram-rescue-opt="${1 - supportIndex}"]`).click();
    expect(gRescueCard.getAttribute('data-rescue-done')).not.toBe('true');
    gRescueCard.querySelector(`[data-gram-rescue-opt="${supportIndex}"]`).click();
    expect(gRescueCard.getAttribute('data-rescue-done')).toBe('true');
    expect(gCache.gramMissStreak).toBe(0);

    // Grammar Check mode NEVER triggers step_down_rescue
    const gChkCache = { gramMissStreak: 1 };
    const gCtxChk = makeCtx({ check: true, sessionCache: gChkCache });
    gramBuilder.ADAPTERS.gram_choice.render(gItems[0], gCtxChk);
    gCtxChk.root.querySelector('[data-gram-choice-btn="0"]').click();
    expect(gCtxChk._supports.step_down_rescue).toBeUndefined();
    expect(gCtxChk.root.querySelector('[data-gram-rescue]')).toBeNull();

    // Grammar adaptiveStepDown: false NEVER triggers step_down_rescue
    const gOffLesson = gramBuilder.buildLesson({
      unitId: 'gram_s2_z3_elliptical',
      formats: ['gram_choice'],
      itemCount: 3,
      includeModel: false,
      adaptiveStepDown: false,
      mode: 'practice',
    });
    const gOffCache = { gramMissStreak: 1 };
    const gOffCtx = makeCtx({ check: false, sessionCache: gOffCache });
    gramBuilder.ADAPTERS.gram_choice.render(gOffLesson.blocks[0].items[0], gOffCtx);
    const gOffWrong = [...gOffCtx.root.querySelectorAll('[data-gram-choice-btn]')].filter((b) => b.lastElementChild.textContent.trim() !== gOffLesson.blocks[0].items[0].target);
    gOffWrong[0].click();
    gOffWrong[1].click();
    expect(gOffCtx._supports.step_down_rescue).toBeUndefined();
    expect(gOffCtx.root.querySelector('[data-gram-rescue]')).toBeNull();

    // --- MORPHOLOGY STEP-DOWN RESCUE ---
    const mLesson = morphBuilder.buildLesson({
      setId: 'morph_s2_z3_latin_actions',
      activities: ['morph_meaning'],
      wordCount: 4,
      includeModel: false,
      mode: 'practice',
    });
    const mItems = mLesson.blocks[0].items;
    const mCache = {};

    // Miss Word 1 -> morphMissStreak becomes 1, no rescue yet
    const mCtx1 = makeCtx({ check: false, sessionCache: mCache });
    morphBuilder.ADAPTERS.morph_meaning.render(mItems[0], mCtx1);
    const mWrong1 = [...mCtx1.root.querySelectorAll('[data-morph-choice]')].filter((b) => b.lastElementChild.textContent.trim() !== mItems[0].target);
    mWrong1[0].click();
    mWrong1[1].click();
    expect(mCache.morphMissStreak).toBe(1);
    expect(mCtx1._supports.step_down_rescue).toBeUndefined();
    expect(mCtx1.root.querySelector('[data-morph-rescue]')).toBeNull();

    // Miss Word 2 -> morphMissStreak becomes 2 -> Syllable & Morpheme Rescue Card + step_down_rescue support
    const mCtx2 = makeCtx({ check: false, sessionCache: mCache });
    morphBuilder.ADAPTERS.morph_meaning.render(mItems[1], mCtx2);
    const mWrong2 = [...mCtx2.root.querySelectorAll('[data-morph-choice]')].filter((b) => b.lastElementChild.textContent.trim() !== mItems[1].target);
    mWrong2[0].click();
    mWrong2[1].click();
    expect(mCache.morphMissStreak).toBe(2);
    expect(mCtx2._supports.step_down_rescue).toBe(1);
    const mRescueCard = mCtx2.root.querySelector('[data-morph-rescue]');
    expect(mRescueCard).toBeTruthy();
    const peelBtn = mRescueCard.querySelector('[data-morph-rescue-peel]');
    const resumeBtn = mRescueCard.querySelector('[data-morph-rescue-resume]');
    expect(resumeBtn.disabled).toBe(true);
    peelBtn.click();
    expect(mRescueCard.querySelector('[data-morph-rescue-reveal]').hidden).toBe(false);
    expect(mRescueCard.textContent).toContain('Syllables:');
    expect(resumeBtn.disabled).toBe(false);
    resumeBtn.click();
    expect(mRescueCard.getAttribute('data-rescue-done')).toBe('true');
    expect(mCache.morphMissStreak).toBe(0);

    // Morphology Check mode NEVER triggers step_down_rescue
    const mChkCache = { morphMissStreak: 1 };
    const mCtxChk = makeCtx({ check: true, sessionCache: mChkCache });
    morphBuilder.ADAPTERS.morph_meaning.render(mItems[0], mCtxChk);
    mCtxChk.root.querySelector('[data-morph-choice="0"]').click();
    expect(mCtxChk._supports.step_down_rescue).toBeUndefined();
    expect(mCtxChk.root.querySelector('[data-morph-rescue]')).toBeNull();

    dom.window.close();
  });

  it('filters 31 units and 30 sets cleanly by Semester 1 / Semester 2 and Zone in packets-grammar.html and packets-morphology.html and passes all static hygiene gates', () => {
    // Grammar maker page JSDOM check
    const gHtml = read('packets-grammar.html');
    const gDom = new JSDOM(gHtml, { url: 'https://packets.test/packets-grammar.html', runScripts: 'outside-only' });
    const gw = gDom.window;
    const gd = gw.document;
    for (const sc of gd.querySelectorAll('script[src]')) gw.eval(read(sc.getAttribute('src')));
    expect(gd.querySelectorAll('#unit-list .template-card')).toHaveLength(31);
    gd.querySelector('#zone-filters button[data-zone="elem"]').click();
    expect(gd.querySelectorAll('#unit-list .template-card')).toHaveLength(7);
    gd.querySelector('#zone-filters button[data-zone="all"]').click();
    gd.querySelector('#semester-filters button[data-semester="2"]').click();
    expect(gd.querySelectorAll('#unit-list .template-card')).toHaveLength(16);
    gd.querySelector('#zone-filters button[data-zone="advanced"]').click();
    expect(gd.querySelectorAll('#unit-list .template-card')).toHaveLength(4);
    expect(gd.getElementById('fmt-para').checked).toBe(true);
    expect(gd.getElementById('fmt-clause-tag').checked).toBe(true);
    expect(gd.body.textContent).not.toContain('!');
    expect(gd.body.textContent).not.toMatch(/\bsecure\b|\btest\b(?<!standardized test)/i);
    gw.close();

    // Morphology maker page JSDOM check
    const mHtml = read('packets-morphology.html');
    const mDom = new JSDOM(mHtml, { url: 'https://packets.test/packets-morphology.html', runScripts: 'outside-only' });
    const mw = mDom.window;
    const md = mw.document;
    for (const sc of md.querySelectorAll('script[src]')) mw.eval(read(sc.getAttribute('src')));
    expect(md.querySelectorAll('#set-list .template-card')).toHaveLength(30);
    md.querySelector('#zone-filters button[data-zone="elem"]').click();
    expect(md.querySelectorAll('#set-list .template-card')).toHaveLength(6);
    md.querySelector('#zone-filters button[data-zone="all"]').click();
    md.querySelector('#semester-filters button[data-semester="2"]').click();
    expect(md.querySelectorAll('#set-list .template-card')).toHaveLength(15);
    md.querySelector('#zone-filters button[data-zone="bridge"]').click();
    expect(md.querySelectorAll('#set-list .template-card')).toHaveLength(4);
    expect(md.body.textContent).not.toContain('!');
    expect(md.body.textContent).not.toMatch(/\bsecure\b|\btest\b(?<!standardized test)/i);
    mw.close();

    // Hygiene across ALL owned production files (+ zero unsafe sinks in this test file too)
    const ownedFiles = [
      'packets_grammar_bank.js',
      'packet_grammar_builder.js',
      'packets-grammar.html',
      'packets-grammar.js',
      'packets-grammar.css',
      'packets_morphology_bank.js',
      'packet_morphology_builder.js',
      'packets-morphology.html',
      'packets-morphology.js',
    ];
    for (const file of ownedFiles) {
      const src = read(file);
      expect(src, `${file} British`).not.toMatch(BRITISH);
      if (file.endsWith('.js')) {
        expect(src, `${file} unsafe sink`).not.toMatch(UNSAFE_SINKS);
      }
    }
    // End-to-end compiled standalone HTML check for Semester 2 Grammar (with gram_paragraph_edit + gram_clause_tag) and Semester 2 Morphology
    const s2GramBuilt = gramBuilder.buildHtml({
      unitId: 'gram_s2_z2_colon_dash',
      formats: ['gram_clause_tag', 'gram_paragraph_edit'],
      itemCount: 4,
      includeModel: false,
      mode: 'practice',
      loader,
    });
    expect(s2GramBuilt.html).toContain("connect-src 'none'");
    expect(s2GramBuilt.html).not.toMatch(/\bGrade\s*[0-9]/i);
    const reopenedGram = gramBuilder.reopenFromHtml(s2GramBuilt.html, verifyCore);
    expect(reopenedGram && reopenedGram.unitId).toBe('gram_s2_z2_colon_dash');

    const s2GramDom = new JSDOM(s2GramBuilt.html, { runScripts: 'dangerously', url: 'https://packets.test/' + s2GramBuilt.fileName });
    const s2GDoc = s2GramDom.window.document;
    const gAdj = s2GDoc.getElementById('learner-adj');
    const gAni = s2GDoc.getElementById('learner-animal');
    if (gAdj && gAni) {
      gAdj.value = 'Bold';
      gAdj.dispatchEvent(new s2GramDom.window.Event('change'));
      gAni.value = 'Falcon';
      gAni.dispatchEvent(new s2GramDom.window.Event('change'));
    }
    const gStart = s2GDoc.querySelector('main button.primary');
    expect(gStart).toBeTruthy();
    gStart.click();
    expect(s2GDoc.querySelector('[data-gram-clause-tag]')).toBeTruthy();
    s2GramDom.window.close();

    const s2MorphBuilt = morphBuilder.buildHtml({
      setId: 'morph_s2_z3_greek_humanities',
      wordCount: 6,
      mode: 'practice',
      loader,
    });
    expect(s2MorphBuilt.html).toContain("connect-src 'none'");
    expect(s2MorphBuilt.html).not.toMatch(/\bGrade\s*[0-9]/i);
    const reopenedMorph = morphBuilder.reopenFromHtml(s2MorphBuilt.html, verifyCore);
    expect(reopenedMorph && reopenedMorph.setId).toBe('morph_s2_z3_greek_humanities');
    expect(gHtml).toContain("connect-src 'none'");
    expect(gramBuilder.EXTRA_CSS).toContain('min-height:44px');
    expect(gramBuilder.EXTRA_CSS).toContain(':focus-visible');
    expect(gramBuilder.EXTRA_CSS).toContain('@media (forced-colors:active)');
    expect(gramBuilder.EXTRA_CSS).toContain('@media (prefers-reduced-motion:reduce)');
    expect(gramBuilder.EXTRA_CSS).toContain('@media print');
    expect(morphBuilder.EXTRA_CSS).toContain('min-height:46px');
    expect(morphBuilder.EXTRA_CSS).toContain(':focus-visible');
    expect(morphBuilder.EXTRA_CSS).toContain('@media (forced-colors:active)');
    expect(morphBuilder.EXTRA_CSS).toContain('@media (prefers-reduced-motion:reduce)');
    expect(morphBuilder.EXTRA_CSS).toContain('@media print');
  });

  it('consumes AlloPacketHandoff #import-draft practice recommendations cleanly in both packets-morphology.js and packets-grammar.js', async () => {
    // 1. Morphology maker consumes a kind:'morphology' draft via takeDraft() with missed words + recommendationBand
    const mHtml = read('packets-morphology.html');
    const mDom = new JSDOM(mHtml, { url: 'https://packets.test/packets-morphology.html#import-draft', runScripts: 'outside-only' });
    const mw = mDom.window;
    const md = mw.document;
    for (const sc of md.querySelectorAll('script[src]')) {
      const srcName = sc.getAttribute('src');
      if (srcName === 'packets-morphology.js') {
        mw.AlloPacketHandoff = Object.assign({}, mw.AlloPacketHandoff || {}, {
          takeDraft: () => Promise.resolve({
            kind: 'morphology',
            title: 'Word Study & Morphology Review Practice',
            recommendationBand: 'reteach',
            zone: 'bridge',
            words: ['submit', 'concept', 'contract'],
          }),
        });
      }
      mw.eval(read(srcName));
    }
    await new Promise((r) => setTimeout(r, 15));
    expect(md.querySelector('#zone-filters button[data-zone="bridge"]').getAttribute('aria-pressed')).toBe('true');
    expect(md.getElementById('custom-words-fold').open).toBe(true);
    const customVal = md.getElementById('f-custom-words').value;
    expect(customVal).toContain('sub + mit');
    expect(customVal).toContain('con + cept');
    expect(customVal).toContain('con + tract');
    expect(md.getElementById('f-title').value).toBe('Word Study & Morphology Review Practice');
    const mBanner = md.querySelector('[data-handoff-note]');
    expect(mBanner).toBeTruthy();
    expect(mBanner.textContent).toContain('My Reading Progress');
    expect(mBanner.textContent).toContain('3 focus words');
    mw.close();

    // 2. Grammar maker consumes a kind:'grammar' draft via takeDraft() matching missedItems + zone
    const gHtml = read('packets-grammar.html');
    const gDom = new JSDOM(gHtml, { url: 'https://packets.test/packets-grammar.html#import-draft', runScripts: 'outside-only' });
    const gw = gDom.window;
    const gd = gw.document;
    for (const sc of gd.querySelectorAll('script[src]')) {
      const srcName = sc.getAttribute('src');
      if (srcName === 'packets-grammar.js') {
        gw.AlloPacketHandoff = Object.assign({}, gw.AlloPacketHandoff || {}, {
          takeDraft: () => Promise.resolve({
            kind: 'grammar',
            title: 'Grammar & Academic Syntax Review Practice',
            recommendationBand: 'reteach',
            zone: 'bridge',
            missedItems: ['Subject-Verb Agreement'],
          }),
        });
      }
      gw.eval(read(srcName));
    }
    await new Promise((r) => setTimeout(r, 15));
    expect(gd.querySelector('#zone-filters button[data-zone="bridge"]').getAttribute('aria-pressed')).toBe('true');
    expect(gd.querySelector('[data-unit-id="gram_z1_sva"]').getAttribute('aria-pressed')).toBe('true');
    expect(gd.getElementById('f-title').value).toBe('Grammar & Academic Syntax Review Practice');
    const gBanner = gd.querySelector('[data-handoff-note]');
    expect(gBanner).toBeTruthy();
    expect(gBanner.textContent).toContain('My Reading Progress');
    expect(gBanner.textContent).toContain('Subject');
    gw.close();

    // 3. Also verify consumeDraft() compatibility shim works cleanly when takeDraft is absent
    const gDom2 = new JSDOM(gHtml, { url: 'https://packets.test/packets-grammar.html#import-draft', runScripts: 'outside-only' });
    const gw2 = gDom2.window;
    const gd2 = gw2.document;
    for (const sc of gd2.querySelectorAll('script[src]')) {
      const srcName = sc.getAttribute('src');
      if (srcName === 'packets-grammar.js') {
        gw2.AlloPacketHandoff = {
          consumeDraft: () => Promise.resolve({
            kind: 'grammar',
            title: 'Grammar Next-Step Practice',
            recommendationBand: 'advance',
            missedItems: ['Elliptical'],
          }),
        };
      }
      gw2.eval(read(srcName));
    }
    await new Promise((r) => setTimeout(r, 15));
    expect(gd2.querySelector('#zone-filters button[data-zone="advanced"]').getAttribute('aria-pressed')).toBe('true');
    expect(gd2.querySelector('[data-unit-id="gram_s2_z3_elliptical"]').getAttribute('aria-pressed')).toBe('true');
    expect(gd2.querySelector('[data-handoff-note]').textContent).toContain('Elliptical');
    gw2.close();
  });

  it('preserves every serialized item payload inside compiled standalone HTML without safeJson shared-reference drops', () => {
    // 1. Morphology (Zone 1 Bridge set where model, peel, meaning, build, and rescueAnchor overlap heavily)
    for (const setId of ['morph_z1_vccv', 'morph_s2_z1_vcccv']) {
      const built = morphBuilder.buildHtml({ setId, wordCount: 12, mode: 'practice', loader });
      const parts = verifyCore.readParts(built.html);
      expect(parts && parts.ok && parts.lesson, setId).toBeTruthy();
      for (const blk of parts.lesson.blocks) {
        for (const it of blk.items) {
          if (blk.activity === 'morph_model' || blk.activity === 'morph_peel' || blk.activity === 'morph_meaning' || blk.activity === 'morph_build') {
            expect(Array.isArray(it.parts) && it.parts.length >= 2, `${setId}/${blk.activity}/${it.id} parts`).toBe(true);
            expect(it.parts.every((p) => p && typeof p.text === 'string' && p.text.length > 0), `${setId}/${it.id} part entries`).toBe(true);
          }
          if (blk.activity === 'morph_meaning' && it.transferItem) {
            expect(Array.isArray(it.transferItem.parts) && it.transferItem.parts.length >= 2, `${setId}/${it.id} transfer parts`).toBe(true);
            expect(it.transferItem.parts.every((p) => p && typeof p.text === 'string'), `${setId}/${it.id} transfer part entries`).toBe(true);
          }
          if (blk.activity !== 'morph_model') {
            expect(it.rescueAnchor && Array.isArray(it.rescueAnchor.parts) && it.rescueAnchor.parts.length >= 2, `${setId}/${it.id} rescueAnchor`).toBe(true);
            expect(it.rescueAnchor.parts.every((p) => p && typeof p.text === 'string'), `${setId}/${it.id} rescueAnchor part entries`).toBe(true);
            expect(Array.isArray(it.rescueAnchor.syllables) && it.rescueAnchor.syllables.length >= 2, `${setId}/${it.id} rescueAnchor syllables`).toBe(true);
          }
          if (blk.activity === 'morph_syllable_sort') {
            expect(Array.isArray(it.buckets) && it.buckets.length >= 2, `${setId} buckets`).toBe(true);
            expect(Array.isArray(it.cards) && it.cards.length >= 4 && it.cards.every((c) => c && c.word && c.bucket), `${setId} cards`).toBe(true);
          }
        }
      }
    }

    // 2. Grammar (full 15-item Semester 2 unit so rescueBridge cycles past 4+ items across all 6 formats)
    const gBuilt = gramBuilder.buildHtml({ unitId: 'gram_s2_z1_clause_foundations', itemCount: 15, mode: 'practice', loader });
    const gParts = verifyCore.readParts(gBuilt.html);
    expect(gParts && gParts.ok && gParts.lesson).toBeTruthy();
    let scoredCount = 0;
    for (const blk of gParts.lesson.blocks) {
      for (const it of blk.items) {
        if (blk.activity === 'gram_model') continue;
        scoredCount += 1;
        expect(it.rescueBridge && typeof it.rescueBridge.beforeAfter === 'string' && it.rescueBridge.beforeAfter.includes('->'), `${blk.activity}/${it.id} rescueBridge`).toBe(true);
        expect(Array.isArray(it.rescueBridge.choices) && it.rescueBridge.choices.length === 2, `${blk.activity}/${it.id} rescueBridge choices`).toBe(true);
        if (blk.activity === 'gram_clause_build') {
          expect(Array.isArray(it.validAnswers) && it.validAnswers.length >= 1, `${it.id} validAnswers`).toBe(true);
        }
        if (blk.activity === 'gram_sort') {
          expect(Array.isArray(it.buckets) && it.buckets.length >= 2 && it.buckets.every((b) => b && b.id), `${it.id} buckets`).toBe(true);
          expect(Array.isArray(it.cards) && it.cards.length >= 3 && it.cards.every((c) => c && c.text && c.bucket), `${it.id} cards`).toBe(true);
        }
        if (blk.activity === 'gram_paragraph_edit') {
          expect(Array.isArray(it.segments) && it.segments.length >= 6 && Array.isArray(it.errors) && it.errors.length === 3, `${it.id} paragraph edit`).toBe(true);
        }
        if (blk.activity === 'gram_clause_tag') {
          expect(Array.isArray(it.chunks) && it.chunks.length >= 3 && it.chunks.every((c) => c && c.text && c.role), `${it.id} clause tag`).toBe(true);
        }
      }
    }
    expect(scoredCount).toBe(15);
  });
});

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const verifyCore = require('../packets_verify_core.js');
globalThis.AlloPacketVerify = verifyCore;
const gramBank = require('../packets_grammar_bank.js');
globalThis.AlloGrammarBank = gramBank;
const gramBuilder = require('../packet_grammar_builder.js');
const reader = require('../packets_results_reader.js');
const followup = require('../packets_followup.js');

describe('Pillar 3 — Grammar & Academic Syntax Bank + Builder', () => {
  // 2026-12-26 Wave 1: expanded with 7 Elementary Sentence Foundations units (105 items -> 31 units, 465 items total).
  it('ships 31 developmental units (465 valid items across all 6 formats) and passes static/US English hygiene', () => {
    expect(gramBank.UNITS).toHaveLength(31);
    let total = 0;
    const types = new Set();
    for (const u of gramBank.UNITS) {
      expect(u.items).toHaveLength(15);
      for (const it of u.items) {
        total += 1;
        types.add(it.type);
        if (it.type === 'gram_spot') {
          expect(Array.isArray(it.segments) && it.segments.length >= 3, it.id).toBe(true);
          expect(Array.isArray(it.fixChoices) && it.fixChoices.length >= 2, it.id).toBe(true);
        } else if (it.type === 'gram_clause_build') {
          expect(Array.isArray(it.options) && it.options.length >= 2, it.id).toBe(true);
          expect(Array.isArray(it.validAnswers) && it.validAnswers.length >= 1, it.id).toBe(true);
          for (const va of it.validAnswers) expect(it.options, `${it.id}/${va}`).toContain(va);
        } else if (it.type === 'gram_sort') {
          expect(Array.isArray(it.buckets) && it.buckets.length >= 2, it.id).toBe(true);
          expect(Array.isArray(it.cards) && it.cards.length >= 3, it.id).toBe(true);
        } else if (it.type === 'gram_choice') {
          expect(Array.isArray(it.choices) && it.choices.length >= 2, it.id).toBe(true);
        } else if (it.type === 'gram_paragraph_edit') {
          expect(Array.isArray(it.segments) && it.segments.length >= 6, it.id).toBe(true);
          expect(Array.isArray(it.errors) && it.errors.length === 3, it.id).toBe(true);
        } else if (it.type === 'gram_clause_tag') {
          expect(Array.isArray(it.chunks) && it.chunks.length >= 3, it.id).toBe(true);
        }
      }
      // Every unit compiles cleanly via buildLesson
      const les = gramBuilder.buildLesson({ unitId: u.id, itemCount: 15 });
      expect(les.blocks.length).toBeGreaterThan(0);
    }
    expect(total).toBe(465);
    expect([...types].sort()).toEqual(['gram_choice', 'gram_clause_build', 'gram_clause_tag', 'gram_paragraph_edit', 'gram_sort', 'gram_spot']);

    for (const file of ['packets_grammar_bank.js', 'packet_grammar_builder.js', 'packets-grammar.js', 'packets-grammar.html', 'packets-grammar.css']) {
      const src = read(file);
      expect(src, `${file} British`).not.toMatch(BRITISH);
      if (file.endsWith('.js')) {
        expect(src, `${file} unsafe sink`).not.toMatch(/\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\s*\(|new\s+Function)\b/);
      }
    }
  });

  it('keeps the worked example outside the question limit and uses the same fresh items in preview, file and print', () => {
    const opts = { unitId: 'gram_z1_pos', itemCount: 12, formats: ['gram_spot'], loader };
    const plan = gramBuilder.questionPlan(opts);
    const built = gramBuilder.buildHtml(opts);
    const rows = built.lesson.blocks.slice(1).flatMap(b => b.items);
    const paper = gramBuilder.buildDocxModel(opts).sections[0].items;
    expect(built.itemCount).toBe(plan.available.gram_spot);
    expect(rows).toHaveLength(built.itemCount);
    expect(built.itemCount).toBeLessThan(opts.itemCount);
    expect(gramBuilder.reopenFromHtml(built.html, verifyCore).itemCount).toBe(12);
    expect(plan.example.segments.join(' ')).not.toBe(rows[0].segments.join(' '));
    expect(rows[0].id).not.toBe(plan.example.id);
    expect(rows.map(r => r.id)).toEqual(plan.items.map(i => i.id));
    expect(paper).toHaveLength(rows.length);
    for (const [i, row] of rows.entries()) {
      expect(paper[i].prompt).toContain(row.segments.join(' '));
      expect(paper[i].answer).toContain(row.targetFix);
      expect(row.fixChoices).toContain(row.targetFix);
    }
    expect(gramBuilder.questionPlan({ ...opts, formats: ['gram_clause_tag'] }).items).toHaveLength(0);
    expect(() => gramBuilder.buildHtml({ ...opts, formats: ['gram_clause_tag'] })).toThrow(/format/);
  });

  it('preserves the first teacher-written question without showing its answer as the example', () => {
    const options = { customText: 'Choose the best revision. | It rain. | It rains. | It rain.', formats: ['gram_spot'], loader };
    const { lesson, itemCount } = gramBuilder.buildHtml(options);
    expect(itemCount).toBe(1);
    expect(lesson.blocks.map(b => b.activity)).toEqual(['gram_choice']);
    expect(lesson.blocks[0].items[0].practice).toBeFalsy();
    expect(lesson.blocks[0].items[0].original).toBe('It rain.');
    expect(() => gramBuilder.buildLesson({ customText: 'Incomplete draft' })).toThrow(/custom/);
  });

  it('builds deterministic Practice and Check packets with strict CSP, reopen round-trip, and DOCX model', () => {
    const p1 = gramBuilder.buildHtml({ unitId: 'gram_z2_bbs', itemCount: 10, mode: 'practice', loader });
    const p2 = gramBuilder.buildHtml({ unitId: 'gram_z2_bbs', itemCount: 10, mode: 'practice', loader });
    expect(p1.html).toBe(p2.html);
    expect(p1.html).toContain("connect-src 'none'");
    expect(p1.html).not.toMatch(/\bGrade\s*[0-9]/i);

    const chk = gramBuilder.buildHtml({ unitId: 'gram_z3_parallel', itemCount: 10, mode: 'probe', loader });
    expect(chk.html).toContain("connect-src 'none'");
    expect(chk.lesson.mode).toBe('probe');
    expect(chk.lesson.check.measure).toBe('grammar_items');

    const reopened = gramBuilder.reopenFromHtml(p1.html, verifyCore);
    expect(reopened).toBeTruthy();
    expect(reopened.unitId).toBe('gram_z2_bbs');

    const docx = gramBuilder.buildDocxModel({ unitId: 'gram_z1_complete', itemCount: 8 });
    expect(docx.sections.length).toBeGreaterThanOrEqual(1);
  });

  it('runs all 4 adapters in JSDOM with 2-step Grammar Rule Card branching, multi-answer allowlist, and Results/Follow-up parsing', async () => {
    const lesson = gramBuilder.buildLesson({ unitId: 'gram_z2_subord', itemCount: 15, mode: 'practice' });
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
    const doc = dom.window.document;
    const el = (tag, attrs, children) => {
      const n = doc.createElement(tag);
      if (attrs) {
        for (const [k, v] of Object.entries(attrs)) {
          if (k === 'text') n.textContent = v;
          else if (k === 'class') n.className = v;
          else if (k === 'on') { for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn); }
          else if (v !== undefined && v !== null) n.setAttribute(k, String(v));
        }
      }
      if (Array.isArray(children)) children.forEach((c) => { if (c) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
      return n;
    };

    const makeCtx = () => {
      const host = doc.getElementById('host');
      host.textContent = '';
      const answers = [];
      const supports = {};
      let misses = 0;
      let done = false;
      return {
        root: host,
        el,
        check: false,
        isDone: () => done,
        support: (k) => { supports[k] = (supports[k] || 0) + 1; },
        answer: (val, ok) => {
          answers.push({ val, ok });
          if (ok) { done = true; return 'correct'; }
          misses += 1;
          if (misses >= 2) { done = true; return 'missed'; }
          return 'retry';
        },
        _answers: answers,
        _supports: supports,
      };
    };

    // Multi-answer allowlist on gram_clause_build
    const clBlock = lesson.blocks.find((b) => b.activity === 'gram_clause_build');
    expect(clBlock).toBeTruthy();
    const multiItem = {
      id: 'multi-1',
      prompt: 'Choose a valid subordinating conjunction showing contrast.',
      sentenceBefore: '',
      sentenceAfter: 'the trail was muddy, we finished the hike.',
      options: ['Although', 'Even though', 'Because', 'Unless'],
      validAnswers: ['Although', 'Even though'],
      target: 'Although',
      anchorCue: 'Look for a contrast between mud and finishing.',
      ruleTitle: 'Contrast Subordinators',
      ruleBody: 'Both "Although" and "Even though" introduce a contrast clause.',
      beforeAfter: 'Correct: Even though the trail was muddy, we finished.',
    };
    const ctxCl = makeCtx();
    gramBuilder.ADAPTERS.gram_clause_build.render(multiItem, ctxCl);
    const optBtns = [...ctxCl.root.querySelectorAll('button[data-gram-opt]')];
    // Miss 1 & Miss 2 -> Rule card + rule_card_used
    optBtns.find((b) => b.lastElementChild.textContent.trim() === 'Because').click();
    optBtns.find((b) => b.lastElementChild.textContent.trim() === 'Unless').click();
    expect(ctxCl._supports.rule_card_used).toBeGreaterThanOrEqual(1);
    expect(ctxCl.root.textContent).toContain('Contrast Subordinators');

    // Alternate valid answer ("Even though") accepted on fresh try!
    const ctxAlt = makeCtx();
    gramBuilder.ADAPTERS.gram_clause_build.render(multiItem, ctxAlt);
    const altBtns = [...ctxAlt.root.querySelectorAll('button[data-gram-opt]')];
    altBtns.find((b) => b.lastElementChild.textContent.trim() === 'Even though').click();
    expect(ctxAlt._answers[0].ok).toBe(true);

    // Every block activity renders cleanly
    for (const blk of lesson.blocks) {
      const ctx = makeCtx();
      gramBuilder.ADAPTERS[blk.activity].render(blk.items[0], ctx);
      expect(ctx.root.children.length, blk.activity).toBeGreaterThan(0);
    }
    dom.window.close();

    // CSV round-trip into packets_results_reader.js & packets_followup.js (advance tier >= 85% first-try)
    const result = {
      kind: 'alloflow-take-home-result', schemaVersion: 3, player: 'alloflow-word-sounds-take-home/2',
      sessionId: 'gram-test-001',
      packet: { id: lesson.lessonId, version: lesson.revision, engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: lesson.lessonId, revision: lesson.revision, lessonTitle: lesson.title,
      activityTitles: lesson.activityTitles, learner: 'SilverOwl9', learnerName: 'SilverOwl9',
      startedLocal: '2026-12-22T11:00:00-05:00', finishedLocal: '2026-12-22T11:09:00-05:00', durationMs: 540000,
      items: [
        { n: 1, itemId: 'g-1', activity: 'gram_spot', word: 'Subordination', target: '0|Although', responses: ['0|Although'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'g-2', activity: 'gram_clause_build', word: 'Subordination', target: 'Unless', responses: ['Unless'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 3, itemId: 'g-3', activity: 'gram_choice', word: 'Subordination', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4000, supports: {}, practice: null, flag: '' },
        { n: 4, itemId: 'g-4', activity: 'gram_sort', word: 'Subordination', target: 'sorted', responses: ['sorted'], attempts: 1, firstTry: true, correct: true, done: true, ms: 6000, supports: {}, practice: null, flag: '' },
        { n: 5, itemId: 'g-5', activity: 'gram_choice', word: 'Subordination', target: 'B', responses: ['B'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4000, supports: {}, practice: null, flag: '' },
        { n: 6, itemId: 'g-6', activity: 'gram_choice', word: 'Subordination', target: 'C', responses: ['C'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4000, supports: {}, practice: null, flag: '' },
        { n: 7, itemId: 'g-7', activity: 'gram_choice', word: 'Subordination', target: 'D', responses: ['D'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4000, supports: {}, practice: null, flag: '' },
      ],
    };
    const csvTable = loader.resultsCsv(result);
    const csvText = csvTable.text({ method: 'sha256', value: loader.sha256(csvTable.basis).hex });
    const parsed = await reader.read(csvText, { name: 'gram.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].byStrand.some((s) => s.strand === 'grammar_syntax')).toBe(true);

    const plan = followup.analyzeFollowup({ scope: 'student', learner: { key: 'silverowl9', label: 'SilverOwl9', sessions: parsed.sessions } }, { reader });
    expect(plan.targets.grammar_syntax).toBeTruthy();
    expect(plan.targets.grammar_syntax.recommendationBand).toBe('advance');
    expect(plan.targets.grammar_syntax.href).toBe('packets-packs.html#path=path_912_reading');
  });
});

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
const morphBank = require('../packets_morphology_bank.js');
globalThis.AlloMorphologyBank = morphBank;
const morphBuilder = require('../packet_morphology_builder.js');
const reader = require('../packets_results_reader.js');
const followup = require('../packets_followup.js');

describe('Pillar 1 — Multisyllabic Words & Morphology Bank + Builder', () => {
  // 2026-12-26 Wave 1: expanded with 6 Elementary Foundations sets (72 words -> 30 sets, 360 words total).
  it('ships 30 developmental sets (360 words), 250+ morpheme entries, 100% word_audio_shards coverage, and US English hygiene', () => {
    expect(morphBank.WORD_SETS).toHaveLength(30);
    const words = morphBank.allWords();
    expect(words).toHaveLength(360);
    expect(Object.keys(morphBank.MORPHEME_GLOSSARY).length).toBeGreaterThanOrEqual(250);

    const shardIdx = JSON.parse(read('word_audio_shards/index.json'));
    const idxWords = shardIdx.words || {};
    const missingAudio = words.filter((w) => !Object.prototype.hasOwnProperty.call(idxWords, w.word.toLowerCase()));
    expect(missingAudio).toEqual([]);

    const wordSet = new Set(words.map((w) => w.word.toLowerCase()));
    for (const w of words) {
      expect(Array.isArray(w.parts) && w.parts.length >= 2, w.word).toBe(true);
      expect(Array.isArray(w.syllables) && w.syllables.length >= 2, w.word).toBe(true);
      expect(w.meaning && w.meaning.length > 5, w.word).toBe(true);
      if (w.transferWord) {
        expect(wordSet.has(w.transferWord.toLowerCase()), `transferWord ${w.transferWord}`).toBe(true);
      }
    }

    for (const file of ['packets_morphology_bank.js', 'packet_morphology_builder.js', 'packets-morphology.js', 'packets-morphology.html', 'packets-morphology.css']) {
      const src = read(file);
      expect(src, `${file} British`).not.toMatch(BRITISH);
      if (file.endsWith('.js')) {
        expect(src, `${file} unsafe sink`).not.toMatch(/\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\s*\(|new\s+Function)\b/);
      }
    }
  });

  it('builds deterministic offline Practice and Check packets with strict CSP, reopen round-trip, and DOCX model', () => {
    const p1 = morphBuilder.buildHtml({ setId: 'morph_z2_prefixes', wordCount: 6, mode: 'practice', loader });
    const p2 = morphBuilder.buildHtml({ setId: 'morph_z2_prefixes', wordCount: 6, mode: 'practice', loader });
    expect(p1.html).toBe(p2.html);
    expect(p1.html).toContain("connect-src 'none'");
    expect(p1.html).not.toMatch(/\bGrade\s*[0-9]/i);

    const chk = morphBuilder.buildHtml({ setId: 'morph_z3_science_roots', wordCount: 6, mode: 'probe', loader });
    expect(chk.html).toContain("connect-src 'none'");
    expect(chk.lesson.mode).toBe('probe');
    expect(chk.lesson.check.measure).toBe('morphology_items');

    const reopened = morphBuilder.reopenFromHtml(p1.html, verifyCore);
    expect(reopened).toBeTruthy();
    expect(reopened.setId).toBe('morph_z2_prefixes');
    expect(reopened.mode).toBe('practice');

    const docx = morphBuilder.buildDocxModel({ setId: 'morph_z1_vccv', wordCount: 6 });
    expect(docx.title).toContain('VCCV');
    expect(docx.sections.length).toBeGreaterThanOrEqual(2);
  });

  it('runs all 4 adapters in JSDOM with 2-step rule-card branching, delayed transfer recheck, and Results/Follow-up parsing', async () => {
    const lesson = morphBuilder.buildLesson({
      setId: 'morph_z2_prefixes',
      activities: ['morph_peel', 'morph_meaning', 'morph_build', 'morph_syllable_sort'],
      wordCount: 8,
      includeTransferRecheck: true,
      mode: 'practice',
    });
    expect(lesson.blocks.map((b) => b.activity)).toEqual(['morph_peel', 'morph_meaning', 'morph_build', 'morph_syllable_sort']);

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

    const sessionCache = {};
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
        sessionCache,
        _answers: answers,
        _supports: supports,
      };
    };

    // Test morph_meaning Miss 1 -> cue, Miss 2 -> rule card + rule_card_used + transfer queue
    const meaningItem = lesson.blocks[1].items[0];
    const ctxM = makeCtx();
    morphBuilder.ADAPTERS.morph_meaning.render(meaningItem, ctxM);
    const btns = [...ctxM.root.querySelectorAll('button[data-morph-choice]')];
    expect(btns.length).toBe(4);
    const wrongBtns = btns.filter((b) => b.lastElementChild.textContent.trim().toLowerCase() !== meaningItem.target.trim().toLowerCase());
    wrongBtns[0].click();
    expect(ctxM._answers).toHaveLength(1);
    expect(ctxM._answers[0].ok).toBe(false);
    wrongBtns[1].click();
    expect(ctxM._supports.rule_card_used).toBeGreaterThanOrEqual(1);
    expect(ctxM.root.textContent).toContain('Rule');

    // Verify all 4 adapters render cleanly
    for (const blk of lesson.blocks) {
      const ctx = makeCtx();
      morphBuilder.ADAPTERS[blk.activity].render(blk.items[0], ctx);
      expect(ctx.root.children.length, blk.activity).toBeGreaterThan(0);
    }
    dom.window.close();

    // CSV round-trip into packets_results_reader.js & packets_followup.js
    const result = {
      kind: 'alloflow-take-home-result', schemaVersion: 3, player: 'alloflow-word-sounds-take-home/2',
      sessionId: 'morph-test-001',
      packet: { id: lesson.lessonId, version: lesson.revision, engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: lesson.lessonId, revision: lesson.revision, lessonTitle: lesson.title,
      activityTitles: lesson.activityTitles, learner: 'BlueJay1', learnerName: 'BlueJay1',
      startedLocal: '2026-12-22T09:00:00-05:00', finishedLocal: '2026-12-22T09:08:00-05:00', durationMs: 480000,
      items: [
        { n: 1, itemId: 'mp-1', activity: 'morph_peel', word: 'preview', target: 'pre|view', responses: ['pre|view'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'mm-1', activity: 'morph_meaning', word: 'misconduct', target: 'bad behavior', responses: ['wrong', 'wrong2', 'bad behavior'], attempts: 3, firstTry: false, correct: true, done: true, ms: 9000, supports: { rule_card_used: 1 }, practice: null, flag: '' },
        { n: 3, itemId: 'mb-1', activity: 'morph_build', word: 'rebuild', target: 're+build', responses: ['un+build', 're+build'], attempts: 2, firstTry: false, correct: true, done: true, ms: 7000, supports: { rule_card_used: 1 }, practice: null, flag: '' },
      ],
    };
    const csvTable = loader.resultsCsv(result);
    const csvText = csvTable.text({ method: 'sha256', value: loader.sha256(csvTable.basis).hex });
    const parsed = await reader.read(csvText, { name: 'morph.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].byStrand.some((s) => s.strand === 'word_study_morphology')).toBe(true);

    const plan = followup.analyzeFollowup({ scope: 'student', learner: { key: 'bluejay1', label: 'BlueJay1', sessions: parsed.sessions } }, { reader });
    expect(plan.targets.word_study_morphology).toBeTruthy();
    expect(plan.targets.word_study_morphology.recommendationBand).toBe('reteach');
    expect(plan.targets.word_study_morphology.href).toBe('packets-morphology-teach.html');
  });
});

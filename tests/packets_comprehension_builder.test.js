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
const mazeBuilder = require('../packet_maze_builder.js');
globalThis.AlloPacketMaze = mazeBuilder;
const compBank = require('../packets_comp_passages.js');
globalThis.AlloCompPassages = compBank;
const compBuilder = require('../packet_comprehension_builder.js');
const reader = require('../packets_results_reader.js');
const followup = require('../packets_followup.js');

describe('Pillar 2 — Guided Reading Comprehension Bank + Builder', () => {
  // 2026-12-26 Wave 1: expanded with 24 elementary passages (12 elem_23 + 12 elem_45: 16 Maze refs + 4 literary + 4 paired synthesis).
  it('ships 78 multi-genre passages (44 Maze refs + 15 literary + 9 paired argumentative + 10 paired synthesis), 390 strictly in-bounds items, and US English hygiene', () => {
    expect(compBank.PASSAGES).toHaveLength(78);
    const mazeLinked = compBank.PASSAGES.filter((p) => !!p.mazePassageId);
    const literary = compBank.PASSAGES.filter((p) => p.genre === 'literary');
    const argumentative = compBank.PASSAGES.filter((p) => p.genre === 'argumentative');
    const paired = compBank.PASSAGES.filter((p) => p.genre === 'paired_synthesis');
    expect(mazeLinked).toHaveLength(44);
    expect(literary).toHaveLength(15);
    expect(argumentative).toHaveLength(9);
    expect(paired).toHaveLength(10);

    let totalItems = 0;
    for (const p of compBank.PASSAGES) {
      const resolved = compBank.resolvePassage(p.id);
      expect(resolved, p.id).toBeTruthy();
      expect(resolved.paragraphs.length, `${p.id} paragraphs`).toBeGreaterThanOrEqual(2);
      expect(resolved.items.length, `${p.id} items`).toBe(5);
      for (const it of resolved.items) {
        totalItems += 1;
        expect(it.evidenceParagraph, `${p.id}/${it.id} para`).toBeGreaterThanOrEqual(0);
        expect(it.evidenceParagraph, `${p.id}/${it.id} para`).toBeLessThan(resolved.paragraphs.length);
        const sents = resolved.paragraphs[it.evidenceParagraph];
        expect(it.evidenceSentence, `${p.id}/${it.id} sent`).toBeGreaterThanOrEqual(0);
        expect(it.evidenceSentence, `${p.id}/${it.id} sent`).toBeLessThan(sents.length);
        if (it.kind !== 'evidence_click' && it.skill !== 'comp_evidence') {
          expect(Array.isArray(it.choices) && it.choices.length === 4, `${p.id}/${it.id} choices`).toBe(true);
        }
      }
    }
    expect(totalItems).toBe(390);

    const unsafeSinkRe = new RegExp('\\b(' + ['inner' + 'HTML', 'outer' + 'HTML', 'insertAdjacent' + 'HTML', 'document\\.write', 'eval\\s*\\(', 'new\\s+Function'].join('|') + ')\\b');
    for (const file of ['packets_comp_passages.js', 'packet_comprehension_builder.js', 'packets-comprehension.js', 'packets-comprehension.html', 'packets-comprehension.css']) {
      const src = read(file);
      expect(src, `${file} British`).not.toMatch(BRITISH);
      if (file.endsWith('.js')) {
        expect(src, `${file} unsafe sink`).not.toMatch(unsafeSinkRe);
      }
    }
  });

  it('builds deterministic Practice, Check, and Custom-passage packets with strict CSP and reopen round-trip', () => {
    const p1 = compBuilder.buildHtml({ passageId: 'comp_hs_urban_canopy', includeReflect: true, mode: 'practice', loader });
    const p2 = compBuilder.buildHtml({ passageId: 'comp_hs_urban_canopy', includeReflect: true, mode: 'practice', loader });
    expect(p1.html).toBe(p2.html);
    expect(p1.html).toContain("connect-src 'none'");
    expect(p1.html).not.toMatch(/\bGrade\s*[0-9]/i);

    const chk = compBuilder.buildHtml({ passageId: 'comp_arg_hs_ai_royalties', mode: 'probe', loader });
    expect(chk.html).toContain("connect-src 'none'");
    expect(chk.lesson.mode).toBe('probe');
    expect(chk.lesson.check.measure).toBe('comprehension_items');

    // Custom passage up to 6,000 chars
    const longText = ('City buses that switch to electric drivetrains cut street-level diesel fumes near schools and transit hubs. ').repeat(45);
    expect(longText.length).toBeGreaterThan(4000);
    expect(longText.length).toBeLessThanOrEqual(6000);
    const custom = compBuilder.buildHtml({
      title: 'Custom Transit Reading',
      customPassage: {
        title: 'Custom Transit Reading',
        text: longText,
        items: [{
          skill: 'comp_main_idea',
          kind: 'mc',
          prompt: 'What is the central benefit described in this passage?',
          choices: ['Cutting street-level diesel fumes', 'Raising ticket fares', 'Closing bus stops', 'Adding longer routes'],
          answerIndex: 0,
          evidenceParagraph: 0,
          evidenceSentence: 0,
        }],
      },
      loader,
    });
    expect(custom.html).toContain("connect-src 'none'");
    expect(custom.itemCount).toBe(1);

    const reopened = compBuilder.reopenFromHtml(p1.html, verifyCore);
    expect(reopened).toBeTruthy();
    expect(reopened.passageId).toBe('comp_hs_urban_canopy');
  });

  it('renders split-pane [P1]..[Pn] reader, click-a-sentence evidence, 2-step Look Back branching, and Results/Follow-up scoring in JSDOM', async () => {
    const lesson = compBuilder.buildLesson({ passageId: 'comp_hilo_first_shift', includeReflect: true, mode: 'practice' });
    const mcBlock = lesson.blocks.find((b) => b.activity === 'comp_passage_item');
    const evBlock = lesson.blocks.find((b) => b.activity === 'comp_evidence_click');
    const refBlock = lesson.blocks.find((b) => b.activity === 'comp_reflect');
    expect(mcBlock && evBlock && refBlock).toBeTruthy();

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

    const makeCtx = (probe = false) => {
      const host = doc.getElementById('host');
      host.textContent = '';
      const answers = [];
      const supports = {};
      let misses = 0;
      let done = false;
      return {
        root: host,
        el,
        check: probe,
        isDone: () => done,
        support: (k) => { supports[k] = (supports[k] || 0) + 1; },
        answer: (val, ok) => {
          answers.push({ val, ok });
          if (probe) { done = true; return 'recorded'; }
          if (ok) { done = true; return 'correct'; }
          misses += 1;
          if (misses >= 2) { done = true; return 'missed'; }
          return 'retry';
        },
        _answers: answers,
        _supports: supports,
      };
    };

    // Test Miss 1 -> Paragraph spotlight + lookback_used, Miss 2 -> Exact sentence highlight + worked explanation
    const mcItem = mcBlock.items[0];
    const ctxMc = makeCtx(false);
    compBuilder.ADAPTERS.comp_passage_item.render(mcItem, ctxMc);
    expect(ctxMc.root.textContent).toContain('P1');
    const choiceBtns = [...ctxMc.root.querySelectorAll('button[data-comp-choice]')];
    expect(choiceBtns).toHaveLength(4);
    const wrongBtns = choiceBtns.filter((b) => b.lastElementChild.textContent.trim().toLowerCase() !== mcItem.target.trim().toLowerCase());
    wrongBtns[0].click();
    expect(ctxMc._supports.lookback_used).toBeGreaterThanOrEqual(1);
    expect(ctxMc.root.querySelector('.is-spotlight')).toBeTruthy();
    wrongBtns[1].click();
    expect(ctxMc.root.querySelector('.is-evidence-hit')).toBeTruthy();

    // Check mode suppresses hints on miss
    const ctxProbe = makeCtx(true);
    compBuilder.ADAPTERS.comp_passage_item.render(mcItem, ctxProbe);
    const pBtns = [...ctxProbe.root.querySelectorAll('button[data-comp-choice]')];
    pBtns.find((b) => b.lastElementChild.textContent.trim().toLowerCase() !== mcItem.target.trim().toLowerCase()).click();
    expect(ctxProbe._supports.lookback_used).toBeUndefined();
    expect(ctxProbe.root.querySelector('.is-spotlight')).toBeNull();

    // Test click-a-sentence evidence adapter
    const evItem = evBlock.items[0];
    const ctxEv = makeCtx(false);
    compBuilder.ADAPTERS.comp_evidence_click.render(evItem, ctxEv);
    const sentBtns = [...ctxEv.root.querySelectorAll('button[data-cp-sent-key]')];
    expect(sentBtns.length).toBeGreaterThan(2);
    const rightSent = sentBtns.find((b) => b.getAttribute('data-cp-sent-key') === evItem.target);
    expect(rightSent).toBeTruthy();
    rightSent.click();
    const submitEv = ctxEv.root.querySelector('.cp-actions button');
    expect(submitEv).toBeTruthy();
    submitEv.click();
    expect(ctxEv._answers[0].ok).toBe(true);
    dom.window.close();

    // Results & Follow-up integration
    const result = {
      kind: 'alloflow-take-home-result', schemaVersion: 3, player: 'alloflow-word-sounds-take-home/2',
      sessionId: 'comp-test-001',
      packet: { id: lesson.lessonId, version: lesson.revision, engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: lesson.lessonId, revision: lesson.revision, lessonTitle: lesson.title,
      activityTitles: lesson.activityTitles, learner: 'RedFox4', learnerName: 'RedFox4',
      startedLocal: '2026-12-22T10:00:00-05:00', finishedLocal: '2026-12-22T10:12:00-05:00', durationMs: 720000,
      items: [
        { n: 1, itemId: 'cp-1', activity: 'comp_passage_item', word: 'First Shift', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'cp-2', activity: 'comp_evidence_click', word: 'First Shift', target: '0:1', responses: ['0:1'], attempts: 1, firstTry: true, correct: true, done: true, ms: 6000, supports: {}, practice: null, flag: '' },
        { n: 3, itemId: 'cp-3', activity: 'comp_passage_item', word: 'First Shift', target: 'B', responses: ['C', 'B'], attempts: 2, firstTry: false, correct: true, done: true, ms: 8000, supports: { lookback_used: 1 }, practice: null, flag: '' },
        { n: 4, itemId: 'cp-4', activity: 'comp_passage_item', word: 'First Shift', target: 'D', responses: ['D'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
      ],
    };
    const csvTable = loader.resultsCsv(result);
    const csvText = csvTable.text({ method: 'sha256', value: loader.sha256(csvTable.basis).hex });
    const parsed = await reader.read(csvText, { name: 'comp.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].byStrand.some((s) => s.strand === 'comprehension_strategy')).toBe(true);

    const plan = followup.analyzeFollowup({ scope: 'student', learner: { key: 'redfox4', label: 'RedFox4', sessions: parsed.sessions } }, { reader });
    expect(plan.targets.comprehension_strategy).toBeTruthy();
    expect(plan.targets.comprehension_strategy.recommendationBand).toBe('parallel');
    expect(plan.targets.comprehension_strategy.href).toBe('packets-comprehension.html');
  });
});

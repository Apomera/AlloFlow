import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

const powerUp = require('../packets_pathway_powerup.js');
const bank = require('../packets_pathway_bank.js');
const engine = require('../packets_pathway_engine.js');

const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
const PROMISES = /\b(?:safe|safely|safety|safer|unsafe|secure|securely|security|insecure|guarantee[ds]?|certifi(?:ed|cation)|compliant|compliance|tamper-?proof|trusted|bulletproof)\b/i;
const JUDGING = /at grade level|at[- ]risk|\bnormal\b|below benchmark|\bnorms?\b|\bnormed\b|\bnational(?:ly)?\b|percentile|\bproficien|\bdeficit|\bfailing\b/i;
const GRADE_LABEL = /\b(?:grade|gr\.?)\s*\d|\b\d+(?:st|nd|rd|th)\s+grade\b|\bgrades?\s+\d/i;
const UNSAFE_SINK_RE = /\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\s*\(|new\s+Function)/;

describe('PHS Lexia PowerUp & Boost Reading 100% Parity — 30 Full-Year Hi-Lo Passages & 16 5-Min Mini-Lessons', () => {
  it('provides 30 original High School Hi-Lo passages across Steps 11-16 with all 3 PowerUp strands (90 items) and 3-step error-branching scaffolding', () => {
    expect(powerUp.HILO_PASSAGES).toHaveLength(30);
    expect(powerUp.POWERUP_ITEMS).toHaveLength(36);
    expect(powerUp.POWERUP_MILESTONES).toHaveLength(6);

    const expectedTopics = [
      'Maine Marine Trades & Boatbuilding',
      'Sports Analytics & Expected Goals',
      'Beatmaking & Audio Engineering',
      'Youth Civic Rights & Student Press',
      'AI & Deepfake Detection',
      'Forensic DNA Cold Cases',
      'First Paycheck & Financial Independence',
      'Emergency Medicine & EMT Careers',
      'Casco Bay Fisheries & Climate Science',
      'Streetwear Design & Small Business',
      'Skatepark Physics & Concrete Engineering',
      'Multilingual Careers & Interpreting',
    ];
    expect(powerUp.HILO_PASSAGES.slice(0, 12).map((p) => p.topic)).toEqual(expectedTopics);

    const ids = new Set();
    for (let s = 11; s <= 16; s += 1) {
      expect(powerUp.getHiLoPassages({ step: s })).toHaveLength(5);
      expect(powerUp.getHiLoItemsForStep(s)).toHaveLength(15);
    }

    for (const p of powerUp.HILO_PASSAGES) {
      expect(ids.has(p.id)).toBe(false);
      ids.add(p.id);
      expect(p.sentences.length).toBeGreaterThanOrEqual(4);
      expect(p.wordCount).toBeGreaterThanOrEqual(55);
      expect(p.standardTags).toHaveLength(3);
      for (const tag of p.standardTags) expect(tag).toMatch(/^std:CCSS\.ELA\./);

      // Word Study: interactive morphology breakdown + 3-step scaffolding
      expect(p.wordStudy.morphemes.length).toBeGreaterThanOrEqual(2);
      expect(powerUp.evaluateHiLoMorphemes(p.id, p.wordStudy.morphemes.map((m) => m.part)).ok).toBe(true);
      expect(powerUp.evaluateHiLoMorphemes(p.id, ['wrong']).ok).toBe(false);

      // Grammar: sentence combining / syntax builder + 3-step scaffolding
      expect(p.grammar.baseSentences).toHaveLength(2);
      expect(p.grammar.expectedOrder.length).toBeGreaterThanOrEqual(3);
      expect(powerUp.evaluateHiLoSyntaxCombine(p.id, p.grammar.expectedOrder).ok).toBe(true);
      expect(powerUp.evaluateHiLoSyntaxCombine(p.id, [p.grammar.distractorChunk]).ok).toBe(false);

      // Comprehension: evidence-based inference + valid evidence sentence index
      expect(p.comprehension.evidenceSentenceIndex).toBeGreaterThanOrEqual(0);
      expect(p.comprehension.evidenceSentenceIndex).toBeLessThan(p.sentences.length);
      expect(p.comprehension.evidencePrompt.length).toBeGreaterThan(10);

      // 3-step error-branching scaffolding across all 3 strands
      for (const strand of [p.wordStudy, p.grammar, p.comprehension]) {
        expect(strand.choices).toHaveLength(4);
        expect(strand.answer).toBeGreaterThanOrEqual(0);
        expect(strand.answer).toBeLessThan(4);
        expect(strand.scaffolding.step1Standard.choices).toHaveLength(4);
        expect(strand.scaffolding.step2GuidedSupport.choices).toHaveLength(2);
        expect(strand.scaffolding.step2GuidedSupport.hint.length).toBeGreaterThan(10);
        expect(strand.scaffolding.step3DirectInstruction.ruleTitle.length).toBeGreaterThan(5);
        expect(strand.scaffolding.step3DirectInstruction.masteryCheck.choices).toHaveLength(2);
        // Compatible directly with AlloReadingPathway 3-step branch engine
        const br = engine.createBranchState(strand, 0);
        const r1 = engine.submitBranchChoice(br, strand, (strand.answer + 1) % 4);
        expect(r1.phase).toBe('guided');
        const r2 = engine.submitBranchChoice(br, strand, (strand.guidedAnswer + 1) % 2);
        expect(r2.phase).toBe('micro_lesson');
        const r3 = engine.submitBranchChoice(br, strand, strand.microLesson.checkAnswer);
        expect(r3.outcome).toBe('completed_after_lesson');
      }
    }

    // Strict copy hygiene: American English, zero promises/judging/grade labels
    const copy = JSON.stringify(powerUp.HILO_PASSAGES);
    expect(copy).not.toMatch(BRITISH);
    expect(copy).not.toMatch(PROMISES);
    expect(copy).not.toMatch(JUDGING);
    expect(copy).not.toMatch(GRADE_LABEL);
  });

  it('provides 16 scripted 5-minute teacher-led mini-lessons with CCSS tags, auto-matching for stalled skills, and zero-script printable HTML export', () => {
    expect(powerUp.MINI_LESSONS).toHaveLength(16);

    const ids = new Set();
    let coreCount = 0;
    let powerUpCount = 0;
    for (const ml of powerUp.MINI_LESSONS) {
      expect(ids.has(ml.id)).toBe(false);
      ids.add(ml.id);
      expect(ml.durationMinutes).toBe(5);
      expect(ml.targetSkillTag).toMatch(/^std:CCSS\.ELA\./);
      expect(ml.objective.length).toBeGreaterThan(20);
      expect(ml.warmUp.minutes).toBe(1);
      expect(ml.iDo.minutes).toBe(2);
      expect(ml.weDo.minutes).toBe(1);
      expect(ml.weDo.prompts.length).toBeGreaterThanOrEqual(2);
      expect(ml.youDo.minutes).toBe(1);
      expect(ml.youDo.exitItem.length).toBeGreaterThan(15);
      expect(ml.youDo.answerKey.length).toBeGreaterThan(10);
      expect(ml.scaffolds.multilingual.length).toBeGreaterThan(15);
      expect(ml.scaffolds.udlRepresentation.length).toBeGreaterThan(15);
      expect(ml.scaffolds.udlExpression.length).toBeGreaterThan(15);

      if (ml.steps.some((s) => s <= 10)) coreCount += 1;
      if (ml.steps.some((s) => s >= 11)) powerUpCount += 1;

      // Zero-script standalone printable HTML verification
      const html = powerUp.buildPrintableMiniLessonHtml(ml, {
        learnerCode: 'Cedar<script>alert(1)</script>Fox',
        stalledReason: 'Stalled on ' + ml.title,
      });
      expect(html).toContain("script-src 'none'");
      expect(html).toContain("connect-src 'none'");
      expect(html).not.toMatch(/<script\b/i);
      expect(html).not.toMatch(/\son[a-z]+\s*=/i);
      expect(html).not.toMatch(/https?:\/\//i);
      expect(html).toContain(ml.targetSkillTag);
      expect(html).toContain('&lt;script&gt;');
      expect(html).toContain('@media print');
    }
    expect(coreCount).toBeGreaterThanOrEqual(6);
    expect(powerUpCount).toBeGreaterThanOrEqual(8);

    // 1:1 skill mapping & stalled-skill auto-highlighting on a learner profile
    expect(powerUp.findMiniLessonForSkill('pu_prefix_re', 11, 'structural').id).toBe('ml_07_multisyllabic_prefix_suffix');
    expect(powerUp.findMiniLessonForSkill('pu_semicolon_conj_adv', 15, 'structural').id).toBe('ml_12_academic_syntax_clauses');
    expect(powerUp.findMiniLessonForSkill('pu_author_purpose', 14, 'comprehension').id).toBe('ml_15_author_purpose_counterclaim');
    expect(powerUp.findMiniLessonForSkill('digraph_sh_ch', 4, 'phonics').id).toBe('ml_02_short_long_vowels_digraphs');

    const prof = engine.createProfile({ learnerCode: 'CascoHawk9', startStep: 14 });
    const stalledItem = powerUp.POWERUP_ITEMS.find((it) => it.skillCode === 'pu_author_purpose');
    const br = engine.createBranchState(stalledItem, 1);
    engine.submitBranchChoice(br, stalledItem, (stalledItem.answer + 1) % 4);
    engine.submitBranchChoice(br, stalledItem, 1 - stalledItem.guidedAnswer);
    const miss = engine.submitBranchChoice(br, stalledItem, 1 - stalledItem.microLesson.checkAnswer);
    engine.recordOutcome(prof, stalledItem, miss);

    const ranked = powerUp.matchMiniLessonsForProfile(prof);
    expect(ranked[0].stalled).toBe(true);
    expect(ranked[0].lesson.id).toBe('ml_15_author_purpose_counterclaim');
    expect(ranked[0].reasons.join(' ')).toContain('Stalled skill alert');

    // Copy hygiene across all 16 mini-lessons
    const mlCopy = JSON.stringify(powerUp.MINI_LESSONS);
    expect(mlCopy).not.toMatch(BRITISH);
    expect(mlCopy).not.toMatch(PROMISES);
    expect(mlCopy).not.toMatch(JUDGING);
    expect(mlCopy).not.toMatch(GRADE_LABEL);
    expect(read('packets_pathway_powerup.js')).not.toMatch(UNSAFE_SINK_RE);
    expect(read('packets-pathway.js')).not.toMatch(UNSAFE_SINK_RE);
  });

  it('wires Hi-Lo Studio (3-strand branching) and 5-Min Teacher Mini-Lessons drawer (auto-stalled highlight + 1-click printable HTML) in packets-pathway.html JSDOM', () => {
    const exportedBlobs = [];
    const dom = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-pathway.html#step=14&student=PortlandOwl9',
      beforeParse(w) {
        w.Blob = class {
          constructor(parts, opts) {
            this.text = parts.join('');
            this.type = opts && opts.type;
          }
        };
        w.URL.createObjectURL = (blob) => {
          exportedBlobs.push(blob);
          return 'blob:mini-lesson';
        };
        w.URL.revokeObjectURL = () => {};
        w.HTMLAnchorElement.prototype.click = () => {};
        w.HTMLElement.prototype.scrollIntoView = () => {};
      },
    });
    const w = dom.window;
    const doc = w.document;
    try {
      // Exact 33-file count preserved (+2 for Guided Reader CSS/JS; optional export/bank scripts lazy-loaded)
      const icons = [...doc.querySelectorAll('link[rel="icon"]')];
      const styles = [...doc.querySelectorAll('link[rel="stylesheet"]')];
      const scripts = [...doc.querySelectorAll('script[src]')];
      expect(1 + icons.length + styles.length + scripts.length).toBe(33);
      expect(doc.querySelectorAll('[style], [onclick], [onchange], [oninput]')).toHaveLength(0);

      for (const sc of scripts) {
        w.eval(read(sc.getAttribute('src')));
      }
      doc.dispatchEvent(new w.Event('DOMContentLoaded'));

      // 1. Open High School Hi-Lo Reading Studio drawer
      doc.getElementById('pw-open-hilo').click();
      expect(doc.getElementById('pw-hilo-drawer').hidden).toBe(false);
      expect(doc.querySelectorAll('[data-hilo-card]')).toHaveLength(30);

      // Select Casco Bay Fisheries & Climate Science passage
      doc.querySelector('[data-hilo-card="hilo_casco_bay_climate"]').click();
      expect(doc.querySelector('[data-hilo-active="hilo_casco_bay_climate"]')).toBeTruthy();
      expect(doc.querySelector('[data-hilo-morphemes="oceanographic"]')).toBeTruthy();

      // Walk 3-step error-branching scaffolding on Word Study: Standard -> Guided -> Direct Instruction -> Mastered
      const passage = powerUp.getHiLoPassageById('hilo_casco_bay_climate');
      const wsWrong1 = (passage.wordStudy.answer + 1) % 4;
      doc.querySelector('[data-hilo-choice="' + wsWrong1 + '"]').click();
      expect(doc.querySelector('[data-hilo-phase="guided"]')).toBeTruthy();
      const wsWrong2 = 1 - passage.wordStudy.guidedAnswer;
      doc.querySelector('[data-hilo-choice="' + wsWrong2 + '"]').click();
      expect(doc.querySelector('[data-hilo-phase="direct_instruction"]')).toBeTruthy();
      doc.querySelector('[data-hilo-choice="' + passage.wordStudy.microLesson.checkAnswer + '"]').click();
      expect(doc.getElementById('pw-hilo-drawer').textContent).toContain('Mastered');

      // Switch to Grammar & Sentence Combining -> assemble chunks and verify
      doc.querySelector('[data-hilo-strand="grammar"]').click();
      expect(doc.querySelector('[data-hilo-syntax-builder="hilo_casco_bay_climate"]')).toBeTruthy();
      for (const chunk of passage.grammar.expectedOrder) {
        const btn = [...doc.querySelectorAll('[data-hilo-chunk]')].find((b) => b.getAttribute('data-hilo-chunk') === chunk);
        expect(btn).toBeTruthy();
        btn.click();
      }
      doc.querySelector('[data-hilo-check-combine="true"]').click();
      expect(doc.getElementById('pw-hilo-drawer').textContent).toContain('Clean academic combination!');

      // Switch to Comprehension -> click the exact text evidence sentence
      doc.querySelector('[data-hilo-strand="comprehension"]').click();
      doc.querySelector('[data-hilo-evidence-idx="' + passage.comprehension.evidenceSentenceIndex + '"]').click();
      expect(doc.getElementById('pw-hilo-drawer').textContent).toContain('Direct text evidence verified');

      // 2. Open 5-Min Teacher Mini-Lessons drawer
      doc.getElementById('pw-open-minilessons').click();
      expect(doc.getElementById('pw-minilessons-drawer').hidden).toBe(false);
      expect(doc.querySelectorAll('[data-ml-card]')).toHaveLength(16);

      // Preview & Print opens clean 5-minute preview in #pw-builder-sheet
      doc.querySelector('[data-ml-print-preview="ml_07_multisyllabic_prefix_suffix"]').click();
      const sheet = doc.getElementById('pw-builder-sheet');
      expect(sheet.hidden).toBe(false);
      expect(sheet.getAttribute('data-print-kind')).toBe('mini_lesson');
      expect(sheet.textContent).toContain('std:CCSS.ELA.RF.4.3.A');

      // 1-Click Download Printable HTML exports zero-script CSP HTML
      doc.querySelector('[data-ml-export-html="ml_15_author_purpose_counterclaim"]').click();
      expect(exportedBlobs.length).toBeGreaterThanOrEqual(1);
      const lastHtml = exportedBlobs[exportedBlobs.length - 1].text;
      expect(lastHtml).toContain("script-src 'none'");
      expect(lastHtml).toContain("connect-src 'none'");
      expect(lastHtml).not.toMatch(/<script\b/i);
      expect(lastHtml).toContain('std:CCSS.ELA.RI.9-10.6');
      expect(lastHtml).toContain('PortlandOwl9');
    } finally {
      w.close();
    }

    // 3. Auto-highlight stalled skill from a live Teacher Alert and launch matched 5-Min Mini-Lesson directly
    const stalledProf = engine.createProfile({ learnerCode: 'BackCove11', startStep: 11 });
    const p11 = powerUp.POWERUP_ITEMS.find((it) => it.skillCode === 'pu_prefix_re');
    const b2 = engine.createBranchState(p11, 1);
    engine.submitBranchChoice(b2, p11, (p11.answer + 1) % 4);
    engine.submitBranchChoice(b2, p11, 1 - p11.guidedAnswer);
    const miss2 = engine.submitBranchChoice(b2, p11, 1 - p11.microLesson.checkAnswer);
    engine.recordOutcome(stalledProf, p11, miss2);
    const savedBackpack = engine.exportBackpack(stalledProf);

    const dom2 = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-pathway.html#step=11',
      beforeParse(w2) {
        w2.HTMLElement.prototype.scrollIntoView = () => {};
      },
    });
    const w2 = dom2.window;
    const d2 = w2.document;
    try {
      w2.localStorage.setItem('alloflow-packets-pathway-remember/1', '1');
      w2.localStorage.setItem(engine.STORAGE_KEY, savedBackpack);
      for (const sc of d2.querySelectorAll('script[src]')) w2.eval(read(sc.getAttribute('src')));
      d2.dispatchEvent(new w2.Event('DOMContentLoaded'));

      const alertBtn = d2.querySelector('[data-alert-minilesson="ml_07_multisyllabic_prefix_suffix"]');
      expect(alertBtn).toBeTruthy();
      alertBtn.click();
      expect(d2.getElementById('pw-minilessons-drawer').hidden).toBe(false);
      expect(d2.querySelector('[data-ml-stalled-summary]')).toBeTruthy();
      const stalledCard = d2.querySelector('[data-ml-card="ml_07_multisyllabic_prefix_suffix"]');
      expect(stalledCard).toBeTruthy();
      expect(stalledCard.getAttribute('data-ml-stalled')).toBe('true');
    } finally {
      w2.close();
    }
  });
});

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const builder = require('../packets_di_example_builder.js');
const spellingStudio = require('../packets_spelling_teach_studio.js');
const morphologyStudio = require('../packets_morphology_teach_studio.js');
const areaModelStudio = require('../packets_area_model_teach_studio.js');
const balanceStudio = require('../packets_balance_teach_studio.js');
const timeStudio = require('../packets_time_teach_studio.js');
const wordProblemStudio = require('../packets_word_problem_teach_studio.js');

function checkEquationArithmetic(eqStr) {
  const norm = String(eqStr || '').replace(/−/g, '-').replace(/×/g, '*').trim();
  const m = /^(\d+)\s*([+\-*])\s*(\d+)\s*=\s*(\d+)$/.exec(norm);
  expect(m, `unexpected equation format: ${eqStr}`).toBeTruthy();
  const a = Number(m[1]);
  const op = m[2];
  const b = Number(m[3]);
  const rhs = Number(m[4]);
  const lhs = op === '+' ? a + b : (op === '-' ? a - b : a * b);
  expect(lhs, eqStr).toBe(rhs);
  return op;
}

describe('Extended Deterministic DI Example Builders (2026-12-18)', () => {
  it('stays strictly offline with zero Math.random / fetch / eval / innerHTML', () => {
    const src = read('packets_di_example_builder.js');
    expect(src).not.toMatch(/\bMath\.random\s*\(/);
    expect(src).not.toMatch(/\bfetch\s*\(/);
    expect(src).not.toMatch(/\beval\s*\(/);
    expect(src).not.toMatch(/\.innerHTML\s*=/);
  });

  it('generates deterministic spelling sets parsed cleanly by spellingStudio', () => {
    const patterns = ['cvc-digraphs', 'vce-long', 'vowel-teams-r', 'blends', 'affixes', 'contrast-pairs'];
    for (const pattern of patterns) {
      const r1 = builder.buildSpellingSet({ pattern, count: 6, seed: 20261218 });
      const r2 = builder.buildSpellingSet({ pattern, count: 6, seed: 20261218 });
      const r3 = builder.buildSpellingSet({ pattern, count: 6, seed: 20261219 });
      expect(r1).toEqual(r2);
      expect(typeof r1.lines).toBe('string');
      expect(r1.lines.split('\n').length).toBe(6);
      expect(r3.lines).not.toEqual(r1.lines);
      expect(r1.entries.length).toBe(6);

      const parsed = spellingStudio.parseSpellingLines(r1.lines);
      expect(parsed.length, pattern).toBe(6);
      for (let i = 0; i < 6; i++) {
        expect(parsed[i].word).toBe(r1.entries[i].word);
        expect(parsed[i].boxes).toEqual(r1.entries[i].boxes);
        expect(parsed[i].sentence).toBe(r1.entries[i].sentence);
      }
      if (pattern === 'contrast-pairs') {
        for (let i = 0; i < 6; i += 2) {
          expect(r1.entries[i + 1].word).toBe(`${r1.entries[i].word}e`);
        }
      }
    }

    const targeted = builder.buildSpellingSet({ pattern: 'cvc-digraphs', targetGraphemes: 'sh, ch', count: 6, seed: 11 });
    expect(targeted.entries.every((e) => e.boxes.includes('sh') || e.boxes.includes('ch'))).toBe(true);
    expect(spellingStudio.parseSpellingLines(targeted.lines).length).toBe(6);

    const crossBank = builder.buildSpellingSet({ pattern: 'cvc-digraphs', targetGraphemes: 'ai, oa', count: 6, seed: 12 });
    expect(crossBank.entries.some((e) => e.boxes.includes('ai') || e.boxes.includes('oa'))).toBe(true);
  });

  it('generates deterministic morphology sets parsed cleanly by morphologyStudio', () => {
    const families = ['prefixes', 'suffixes', 'latin-roots', 'affix-contrast', 'all'];
    for (const family of families) {
      const r1 = builder.buildMorphologySet({ family, count: 6, seed: 20261218 });
      const r2 = builder.buildMorphologySet({ family, count: 6, seed: 20261218 });
      const r3 = builder.buildMorphologySet({ family, count: 6, seed: 20261219 });
      expect(r1).toEqual(r2);
      expect(typeof r1.lines).toBe('string');
      expect(r1.lines.split('\n').length).toBe(6);
      expect(r3.lines).not.toEqual(r1.lines);

      const parsed = morphologyStudio.parseMorphemeLines(r1.lines);
      expect(parsed.length, family).toBe(6);
      for (let i = 0; i < 6; i++) {
        expect(parsed[i].word).toBe(r1.entries[i].word);
        expect(parsed[i].word).toBe(r1.entries[i].parts.join(''));
        expect(parsed[i].parts.length).toBe(r1.entries[i].parts.length);
      }
      if (family === 'affix-contrast') {
        for (let i = 0; i < 6; i += 2) {
          expect(r1.entries[i].pairRole).toBe('contrast-a');
          expect(r1.entries[i + 1].pairRole).toBe('contrast-b');
        }
      }
    }

    const focused = builder.buildMorphologySet({ family: 'all', targetAffix: 'un, re', count: 6, seed: 9 });
    expect(focused.entries.every((e) => e.parts.includes('un') || e.parts.includes('re'))).toBe(true);
    expect(morphologyStudio.parseMorphemeLines(focused.lines).length).toBe(6);
  });

  it('generates deterministic area-model problems validated by analyzeAreaModel()', () => {
    const modes = ['1d-by-2d', '2d-by-2d', '1d-by-3d', 'contrast-pairs'];
    for (const mode of modes) {
      const r1 = builder.buildAreaModelProblems({ mode, count: 6, seed: 20261218 });
      const r2 = builder.buildAreaModelProblems({ mode, count: 6, seed: 20261218 });
      const r3 = builder.buildAreaModelProblems({ mode, count: 6, seed: 20261219 });
      expect(r1).toEqual(r2);
      expect(r3.lines).not.toEqual(r1.lines);
      expect(r1.lines.length).toBe(6);

      const parsed = areaModelStudio.parseAreaModelLines(r1.lines.join('\n'));
      expect(parsed.length, mode).toBe(6);
      for (let i = 0; i < 6; i++) {
        const check = areaModelStudio.analyzeAreaModel(r1.problems[i].a, r1.problems[i].b);
        expect(check, r1.lines[i]).toBeTruthy();
        expect(check.answer).toBe(r1.problems[i].answer);
      }
      if (mode === 'contrast-pairs') {
        for (let i = 0; i < 6; i += 2) {
          expect(r1.problems[i].a).toBe(r1.problems[i + 1].a);
          expect(r1.problems[i].b % 10).toBe(0);
          expect(r1.problems[i + 1].b % 10).toBeGreaterThan(0);
        }
      }
    }
  });

  it('generates deterministic balance equations within analyzeEquation() bounds', () => {
    const modes = ['one-step-add-sub', 'one-step-mul', 'two-step', 'contrast-signs'];
    for (const mode of modes) {
      const r1 = builder.buildBalanceEquations({ mode, count: 6, seed: 20261218 });
      const r2 = builder.buildBalanceEquations({ mode, count: 6, seed: 20261218 });
      const r3 = builder.buildBalanceEquations({ mode, count: 6, seed: 20261219 });
      expect(r1).toEqual(r2);
      expect(r3.lines).not.toEqual(r1.lines);
      expect(r1.lines.length).toBe(6);

      const parsed = balanceStudio.parseEquationLines(r1.lines.join('\n'));
      expect(parsed.length, mode).toBe(6);
      for (let i = 0; i < 6; i++) {
        const eq = balanceStudio.analyzeEquation(r1.lines[i]);
        expect(eq, r1.lines[i]).toBeTruthy();
        expect(eq.a).toBeGreaterThanOrEqual(1);
        expect(eq.a).toBeLessThanOrEqual(6);
        expect(Math.abs(eq.b)).toBeLessThanOrEqual(20);
        expect(eq.c).toBeGreaterThanOrEqual(1);
        expect(eq.c).toBeLessThanOrEqual(60);
        expect(Number.isInteger(eq.x)).toBe(true);
        expect(eq.x).toBeGreaterThanOrEqual(1);
        expect(eq.x).toBeLessThanOrEqual(20);
        expect(eq.x).toBe(r1.equations[i].x);
      }
      if (mode === 'contrast-signs') {
        for (let i = 0; i < 6; i += 2) {
          expect(r1.equations[i].a).toBe(r1.equations[i + 1].a);
          expect(r1.equations[i].c).toBe(r1.equations[i + 1].c);
          expect(r1.equations[i].b).toBe(-r1.equations[i + 1].b);
          expect(r1.equations[i].b).toBeGreaterThan(0);
        }
      }
    }
  });

  it('generates deterministic clock & elapsed-time problems validated by timeStudio', () => {
    const modes = ['tell-time', 'near-hour-trap', 'elapsed-end', 'elapsed-duration', 'contrast-crossing-hour'];
    for (const mode of modes) {
      const r1 = builder.buildTimeProblems({ mode, count: 6, seed: 20261218 });
      const r2 = builder.buildTimeProblems({ mode, count: 6, seed: 20261218 });
      const r3 = builder.buildTimeProblems({ mode, count: 6, seed: 20261219 });
      expect(r1).toEqual(r2);
      expect(r3.lines).not.toEqual(r1.lines);
      expect(r1.lines.length).toBe(6);

      const parsed = timeStudio.parseTimeLines(r1.lines.join('\n'));
      expect(parsed.length, mode).toBe(6);
      if (mode === 'near-hour-trap') {
        expect(parsed.every((p) => p.mode === 'tell' && p.nearNextHour)).toBe(true);
      }
      if (mode === 'elapsed-end') {
        expect(parsed.every((p) => p.mode === 'add')).toBe(true);
      }
      if (mode === 'elapsed-duration') {
        expect(parsed.every((p) => p.mode === 'diff')).toBe(true);
      }
      if (mode === 'contrast-crossing-hour') {
        for (let i = 0; i < 6; i += 2) {
          expect(parsed[i].start.totalMin).toBe(parsed[i + 1].start.totalMin);
          expect(parsed[i].start.m + parsed[i].elapsedMin).toBeLessThanOrEqual(60);
          expect(parsed[i + 1].start.m + parsed[i + 1].elapsedMin).toBeGreaterThan(60);
        }
      }
    }
  });

  it('generates deterministic word-problem sets with verified arithmetic and opposite-op keyword traps', () => {
    const schemas = ['combine', 'compare', 'change', 'equal-groups', 'contrast-keyword-traps'];
    for (const schema of schemas) {
      const r1 = builder.buildWordProblemSet({ schema, count: 6, seed: 20261218 });
      const r2 = builder.buildWordProblemSet({ schema, count: 6, seed: 20261218 });
      const r3 = builder.buildWordProblemSet({ schema, count: 6, seed: 20261219 });
      expect(r1).toEqual(r2);
      expect(r3.lines).not.toEqual(r1.lines);
      expect(r1.lines.length).toBe(6);

      const parsed = wordProblemStudio.parseProblemLines(r1.lines.join('\n'));
      expect(parsed.length, schema).toBe(6);
      const ops = parsed.map((p) => checkEquationArithmetic(p.equation));

      if (schema === 'combine') expect(parsed.every((p) => p.schema === 'total')).toBe(true);
      if (schema === 'compare') expect(parsed.every((p) => p.schema === 'compare')).toBe(true);
      if (schema === 'change') expect(parsed.every((p) => p.schema === 'change')).toBe(true);
      if (schema === 'equal-groups') {
        expect(parsed.every((p) => p.schema === 'groups')).toBe(true);
        expect(parsed.every((p) => Number(p.a) >= 2 && Number(p.a) <= 8)).toBe(true);
      }
      if (schema === 'contrast-keyword-traps') {
        for (let i = 0; i < 6; i += 2) {
          expect(ops[i], `pair ${i} must use opposite ops`).not.toBe(ops[i + 1]);
        }
      }
    }

    // Confirm all 4 trap pairs (8 problems: more, fewer, left, altogether) work cleanly
    const eight = builder.buildWordProblemSet({ schema: 'contrast-keyword-traps', count: 8, seed: 42 });
    const p8 = wordProblemStudio.parseProblemLines(eight.lines.join('\n'));
    expect(p8.length).toBe(8);
    expect(p8.every((p) => checkEquationArithmetic(p.equation))).toBe(true);
    expect(eight.problems[6].pairRole).toBe('keyword-altogether-add');
    expect(eight.problems[7].pairRole).toBe('keyword-altogether-mul');
  });

  it('mounts collapsed custom builder panels in all 4 math studios and handles missing builder gracefully', () => {
    const studios = [
      {
        html: 'packets-area-model-teach.html',
        scripts: ['packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_example_builder.js', 'packets_area_model_teach_studio.js'],
        detailsId: 'am-custom-builder',
        buildId: 'am-gen-build',
        nextId: 'am-gen-next',
        targetId: 'am-problems',
        statusId: 'am-gen-status',
        parser: (val) => areaModelStudio.parseAreaModelLines(val),
      },
      {
        html: 'packets-balance-teach.html',
        scripts: ['packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_example_builder.js', 'packets_balance_teach_studio.js'],
        detailsId: 'bs-custom-builder',
        buildId: 'bs-gen-build',
        nextId: 'bs-gen-next',
        targetId: 'bs-equations',
        statusId: 'bs-gen-status',
        parser: (val) => balanceStudio.parseEquationLines(val),
      },
      {
        html: 'packets-time-teach.html',
        scripts: ['packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_example_builder.js', 'packets_time_teach_studio.js'],
        detailsId: 'tm-custom-builder',
        buildId: 'tm-gen-build',
        nextId: 'tm-gen-next',
        targetId: 'tm-problems',
        statusId: 'tm-gen-status',
        parser: (val) => timeStudio.parseTimeLines(val),
      },
      {
        html: 'packets-word-problem-teach.html',
        scripts: ['packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_example_builder.js', 'packets_word_problem_teach_studio.js'],
        detailsId: 'wp-custom-builder',
        buildId: 'wp-gen-build',
        nextId: 'wp-gen-next',
        targetId: 'wp-problems',
        statusId: 'wp-gen-status',
        parser: (val) => wordProblemStudio.parseProblemLines(val),
      },
    ];

    for (const s of studios) {
      const html = read(s.html);
      expect(html, s.html).toContain('packets_di_example_builder.js');
      const dom = new JSDOM(html, { url: `https://example.test/${s.html}`, runScripts: 'outside-only' });
      const win = dom.window;
      for (const sc of s.scripts) {
        vm.runInContext(read(sc), dom.getInternalVMContext(), { filename: sc });
      }
      win.document.dispatchEvent(new win.Event('DOMContentLoaded'));

      const details = win.document.getElementById(s.detailsId);
      const buildBtn = win.document.getElementById(s.buildId);
      const nextBtn = win.document.getElementById(s.nextId);
      const target = win.document.getElementById(s.targetId);
      const status = win.document.getElementById(s.statusId);

      expect(details, s.detailsId).toBeTruthy();
      expect(details.hasAttribute('open'), `${s.detailsId} collapsed by default`).toBe(false);

      buildBtn.click();
      const firstVal = target.value;
      expect(s.parser(firstVal).length, `${s.html} build output`).toBe(6);
      expect(status.textContent, s.statusId).toContain('Built:');

      nextBtn.click();
      const secondVal = target.value;
      expect(s.parser(secondVal).length, `${s.html} next output`).toBe(6);
      expect(secondVal, `${s.html} variation changes output`).not.toBe(firstVal);
      dom.window.close();

      // Graceful no-op when AlloPacketDiBuilder is absent
      const domNoBuilder = new JSDOM(html, { url: `https://example.test/${s.html}`, runScripts: 'outside-only' });
      for (const sc of s.scripts.filter((n) => n !== 'packets_di_example_builder.js')) {
        vm.runInContext(read(sc), domNoBuilder.getInternalVMContext(), { filename: sc });
      }
      expect(() => {
        domNoBuilder.window.document.dispatchEvent(new domNoBuilder.window.Event('DOMContentLoaded'));
        domNoBuilder.window.document.getElementById(s.buildId).click();
      }).not.toThrow();
      domNoBuilder.window.close();
    }
  });
});

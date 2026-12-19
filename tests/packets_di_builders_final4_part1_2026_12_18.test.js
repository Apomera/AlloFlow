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
const mathPractice = require('../packet_math_practice_builder.js');
const sentenceStudio = require('../packets_sentence_teach_studio.js');
const vocabStudio = require('../packets_vocab_teach_studio.js');
const fluencyStudio = require('../packets_fluency_teach_studio.js');

describe('Final 4 Deterministic DI Example Builders — Part 1 (2026-12-18)', () => {
  it('keeps packets_di_example_builder.js strictly offline', () => {
    const src = read('packets_di_example_builder.js');
    expect(src).not.toMatch(/\bMath\.random\s*\(/);
    expect(src).not.toMatch(/\bfetch\s*\(/);
    expect(src).not.toMatch(/\beval\s*\(/);
    expect(src).not.toMatch(/\.innerHTML\s*=/);
  });

  it('generates deterministic math fact sets parsed cleanly by packet_math_practice_builder.parseFacts()', () => {
    const families = ['make-10', 'doubles-near-doubles', 'add-sub-fact-families', 'mul-squares-skip', 'mul-div-families', 'contrast-operations'];
    for (const family of families) {
      const r1 = builder.buildMathFactSet({ family, count: 8, seed: 20261218 });
      const r2 = builder.buildMathFactSet({ family, count: 8, seed: 20261218 });
      const r3 = builder.buildMathFactSet({ family, count: 8, seed: 20261219 });
      expect(r1).toEqual(r2);
      expect(typeof r1.lines).toBe('string');
      expect(r1.facts.length).toBe(8);
      expect(r1.lines).toBe(r1.facts.join(', '));
      expect(r3.lines).not.toBe(r1.lines);

      const parsed = mathPractice.parseFacts(r1.lines);
      expect(parsed.length, family).toBe(8);
      for (const f of parsed) {
        if (f.op === 'sub') expect(f.a).toBeGreaterThanOrEqual(f.b);
        if (f.op === 'div') {
          expect(f.b).toBeGreaterThan(0);
          expect(f.a % f.b).toBe(0);
        }
      }

      if (family === 'contrast-operations') {
        for (let i = 0; i < 8; i += 2) {
          expect(parsed[i].a).toBe(parsed[i + 1].a);
          expect(parsed[i].b).toBe(parsed[i + 1].b);
          expect(parsed[i].op).not.toBe(parsed[i + 1].op);
        }
      }
    }

    const targeted = builder.buildMathFactSet({ family: 'mul-div-families', targetNumber: 7, count: 8, seed: 5 });
    const tp = mathPractice.parseFacts(targeted.lines);
    expect(tp.length).toBe(8);
    expect(tp.every((f) => f.a === 7 || f.b === 7 || (f.op === 'div' && f.a % 7 === 0))).toBe(true);
  });

  it('generates deterministic sentence sets including full Because / But / So triplets', () => {
    const modes = ['bbs', 'expand', 'combine', 'contrast-conjunctions'];
    for (const mode of modes) {
      const r1 = builder.buildSentenceSet({ mode, topic: 'all', count: 6, seed: 20261218 });
      const r2 = builder.buildSentenceSet({ mode, topic: 'all', count: 6, seed: 20261218 });
      const r3 = builder.buildSentenceSet({ mode, topic: 'all', count: 6, seed: 20261219 });
      expect(r1).toEqual(r2);
      expect(typeof r1.lines).toBe('string');
      expect(r1.entries.length).toBe(6);
      expect(r3.lines).not.toBe(r1.lines);

      const parsed = sentenceStudio.parseSentenceLines(r1.lines);
      expect(parsed.length, mode).toBe(6);

      if (mode === 'contrast-conjunctions') {
        for (let i = 0; i < 6; i += 3) {
          expect(parsed[i].stem).toContain('because ___');
          expect(parsed[i + 1].stem).toContain(', but ___');
          expect(parsed[i + 2].stem).toContain(', so ___');
          const base0 = parsed[i].stem.replace(/ because ___$/, '');
          const base1 = parsed[i + 1].stem.replace(/, but ___$/, '');
          const base2 = parsed[i + 2].stem.replace(/, so ___$/, '');
          expect(base1).toBe(base0);
          expect(base2).toBe(base0);
        }
      }
    }

    const sci = builder.buildSentenceSet({ mode: 'expand', topic: 'science', count: 3, seed: 10 });
    expect(sentenceStudio.parseSentenceLines(sci.lines).length).toBe(3);
  });

  it('generates deterministic vocab sets parsed cleanly by vocabStudio.parseVocabLines()', () => {
    const domains = ['science', 'reading', 'social-studies', 'math-academic', 'contrast-pairs', 'all'];
    for (const domain of domains) {
      const count = domain === 'contrast-pairs' ? 6 : 5;
      const r1 = builder.buildVocabSet({ domain, count, seed: 20261218 });
      const r2 = builder.buildVocabSet({ domain, count, seed: 20261218 });
      const r3 = builder.buildVocabSet({ domain, count, seed: 20261219 });
      expect(r1).toEqual(r2);
      expect(typeof r1.lines).toBe('string');
      expect(r1.entries.length).toBe(count);
      expect(r3.lines).not.toBe(r1.lines);

      const parsed = vocabStudio.parseVocabLines(r1.lines);
      expect(parsed.length, domain).toBe(count);
      for (let i = 0; i < count; i++) {
        expect(parsed[i].word).toBe(r1.entries[i].word);
        expect(parsed[i].def).toBe(r1.entries[i].def);
        expect(parsed[i].example).toBe(r1.entries[i].example);
      }
    }
  });

  it('generates deterministic fluency passages (55-145 words) with valid previewLines', () => {
    const bands = ['g12', 'g34', 'g56'];
    const focuses = ['dialogue-phrasing', 'informational-smooth', 'punctuation-contrast', 'any'];
    for (const band of bands) {
      for (const focus of focuses) {
        const seenTitles = new Set();
        for (let seed = 1; seed <= 10; seed++) {
          const r1 = builder.buildFluencyPassage({ band, focus, seed });
          const r2 = builder.buildFluencyPassage({ band, focus, seed });
          expect(r1).toEqual(r2);
          seenTitles.add(r1.title);

          const split = fluencyStudio.splitPassage(r1.passage);
          expect(r1.wordCount).toBe(split.wordCount);
          expect(r1.wordCount, `${band}/${focus}/${r1.title}`).toBeGreaterThanOrEqual(55);
          expect(r1.wordCount, `${band}/${focus}/${r1.title}`).toBeLessThanOrEqual(145);

          const preview = fluencyStudio.parsePreviewWords(r1.previewLines);
          expect(preview.length, `${band}/${focus}/${r1.title}`).toBeGreaterThanOrEqual(3);
          expect(preview.every((p) => p.word && p.def)).toBe(true);
        }
        expect(seenTitles.size, `${band}/${focus} rotates variations`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('mounts collapsed custom builder panels in Math Facts and Sentence studios with graceful no-op', () => {
    const studios = [
      {
        html: 'packets-math-teach.html',
        scripts: ['word_sounds_take_home_loader.js', 'packet_math_practice_builder.js', 'packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_example_builder.js', 'packets_math_teach_studio.js'],
        detailsId: 'mft-custom-builder',
        buildId: 'mft-gen-build',
        nextId: 'mft-gen-next',
        targetId: 'mt-facts',
        statusId: 'mft-gen-status',
        parseCount: (val) => mathPractice.parseFacts(val).length,
        expectedCount: 8,
      },
      {
        html: 'packets-sentence-teach.html',
        scripts: ['packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_example_builder.js', 'packets_sentence_teach_studio.js'],
        detailsId: 'se-custom-builder',
        buildId: 'se-gen-build',
        nextId: 'se-gen-next',
        targetId: 'se-stems',
        statusId: 'se-gen-status',
        parseCount: (val) => sentenceStudio.parseSentenceLines(val).length,
        expectedCount: 6,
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
      expect(details.hasAttribute('open'), `${s.detailsId} collapsed`).toBe(false);

      buildBtn.click();
      const firstVal = target.value;
      expect(s.parseCount(firstVal), `${s.html} build`).toBe(s.expectedCount);
      expect(status.textContent, s.statusId).toContain('Built:');

      nextBtn.click();
      const secondVal = target.value;
      expect(s.parseCount(secondVal), `${s.html} next`).toBe(s.expectedCount);
      expect(secondVal, `${s.html} variation differs`).not.toBe(firstVal);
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

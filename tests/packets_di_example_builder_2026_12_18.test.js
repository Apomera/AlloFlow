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
const chainStudio = require('../packets_chain_teach_studio.js');
const fractionStudio = require('../packets_fraction_teach_studio.js');
const placeValueStudio = require('../packets_place_value_teach_studio.js');
const numberLineStudio = require('../packets_number_line_teach_studio.js');

describe('Deterministic DI Example & Contrastive Comparison Engine (2026-12-18)', () => {
  it('stays strictly offline (zero Math.random / fetch / eval / innerHTML) with a classroom-safe lexicon', () => {
    const src = read('packets_di_example_builder.js');
    expect(src).not.toMatch(/\bMath\.random\s*\(/);
    expect(src).not.toMatch(/\bfetch\s*\(/);
    expect(src).not.toMatch(/\beval\s*\(/);
    expect(src).not.toMatch(/\.innerHTML\s*=/);
    expect(builder.LEXICON.length).toBeGreaterThanOrEqual(350);
    expect(builder.LEXICON.every((w) => /^[a-z]{2,}$/.test(w))).toBe(true);
    // Spot-check no inappropriate/borderline words slipped into lexicon
    const blocked = ['damn', 'hell', 'ass', 'crap', 'shit', 'fuck', 'bitch', 'sex', 'kill', 'dead', 'gun', 'drug', 'beer', 'wine', 'butt', 'poop', 'fart', 'cop', 'pope', 'sin'];
    for (const bad of blocked) {
      expect(builder.LEXICON, `unexpected word "${bad}"`).not.toContain(bad);
    }
  });

  it('generates deterministic, verified 1-grapheme word chains and contrast pairs', () => {
    const a = builder.buildWordChain({ startWord: 'cat', focus: 'digraphs', targetGraphemes: 'sh, ch', mode: 'chain', length: 8, seed: 42 });
    const b = builder.buildWordChain({ startWord: 'cat', focus: 'digraphs', targetGraphemes: 'sh, ch', mode: 'chain', length: 8, seed: 42 });
    const c = builder.buildWordChain({ startWord: 'cat', focus: 'digraphs', targetGraphemes: 'sh, ch', mode: 'chain', length: 8, seed: 43 });
    expect(a).toEqual(b);
    expect(c.words).not.toEqual(a.words);
    expect(a.words[0]).toBe('cat');
    expect(a.words.length).toBe(8);
    expect(a.steps.length).toBe(7);

    for (let i = 1; i < a.words.length; i++) {
      const tr = builder.analyzeWordTransition(a.words[i - 1], a.words[i]);
      expect(tr, `${a.words[i - 1]} -> ${a.words[i]}`).toBeTruthy();
      expect(chainStudio.splitGraphemes(a.words[i])).toEqual(builder.splitGraphemes(a.words[i]));
    }
    expect(a.words.some((w) => w.includes('sh') || w.includes('ch'))).toBe(true);

    // VCe contrast pairs
    const vce = builder.buildWordChain({ focus: 'vce-contrast', mode: 'contrast-pairs', length: 8, seed: 99 });
    expect(vce.words.length).toBe(8);
    expect(vce.steps.length).toBe(4);
    for (const st of vce.steps) {
      expect(builder.isVcePair(st.prev, st.next), `${st.prev} / ${st.next}`).toBe(true);
    }
  });

  it('generates deterministic, strategy-verified fraction comparison pairs including contrast-mix', () => {
    const strategies = ['same-numerator', 'same-denominator', 'benchmark-half', 'equivalent', 'distance-from-one', 'unlike-denominators', 'contrast-mix'];
    for (const strategy of strategies) {
      const r1 = builder.buildFractionComparisons({ strategy, maxDenom: 10, count: 6, seed: 7 });
      const r2 = builder.buildFractionComparisons({ strategy, maxDenom: 10, count: 6, seed: 7 });
      const r3 = builder.buildFractionComparisons({ strategy, maxDenom: 10, count: 6, seed: 8 });
      expect(r1).toEqual(r2);
      expect(r3.lines).not.toEqual(r1.lines);
      expect(r1.lines.length).toBe(6);

      const parsed = fractionStudio.parseFractionLines(r1.lines.join('\n'));
      expect(parsed.length).toBe(6);
      if (strategy === 'contrast-mix') {
        expect(new Set(r1.pairs.map((p) => p.strategy)).size).toBeGreaterThanOrEqual(4);
      } else {
        for (const p of r1.pairs) {
          expect(p.da).toBeLessThanOrEqual(10);
          expect(p.db).toBeLessThanOrEqual(10);
          if (strategy === 'same-numerator') expect(p.na).toBe(p.nb);
          if (strategy === 'same-denominator') expect(p.da).toBe(p.db);
          if (strategy === 'equivalent') expect(p.na * p.db).toBe(p.nb * p.da);
          if (strategy === 'distance-from-one') {
            expect(p.da - p.na).toBe(1);
            expect(p.db - p.nb).toBe(1);
          }
          if (strategy === 'benchmark-half') {
            const sides = (p.na * 2 < p.da && p.nb * 2 > p.db) || (p.na * 2 > p.da && p.nb * 2 < p.db);
            expect(sides).toBe(true);
          }
        }
      }
    }
  });

  it('generates deterministic place-value problems verified against analyzePlaceValueProblem()', () => {
    const cases = [
      { op: 'add', digits: '2d', regroupMode: 'no-regroup', count: 6 },
      { op: 'add', digits: '2d', regroupMode: 'ones-regroup', count: 6 },
      { op: 'sub', digits: '3d', regroupMode: 'across-zero', count: 6 },
      { op: 'mix', digits: '3d', regroupMode: 'tens-regroup', count: 6 },
      { op: 'sub', digits: '2d', regroupMode: 'contrast-pairs', count: 6 },
    ];
    for (const c of cases) {
      const r1 = builder.buildPlaceValueProblems({ ...c, seed: 123 });
      const r2 = builder.buildPlaceValueProblems({ ...c, seed: 123 });
      const r3 = builder.buildPlaceValueProblems({ ...c, seed: 124 });
      expect(r1).toEqual(r2);
      expect(r3.lines).not.toEqual(r1.lines);
      expect(r1.problems.length).toBe(6);

      for (const p of r1.problems) {
        const info = placeValueStudio.analyzePlaceValueProblem(p.a, p.op === 'add' ? '+' : '-', p.b);
        expect(info, p.expr).toBeTruthy();
        expect(info.answer).toBe(p.answer);
        if (c.regroupMode === 'no-regroup') {
          expect(info.needsOnesRegroup).toBe(false);
          expect(info.needsTensRegroup).toBe(false);
        } else if (c.regroupMode === 'ones-regroup') {
          expect(info.needsOnesRegroup).toBe(true);
          expect(info.acrossZero).toBe(false);
        } else if (c.regroupMode === 'tens-regroup') {
          expect(info.needsTensRegroup).toBe(true);
          expect(info.acrossZero).toBe(false);
        } else if (c.regroupMode === 'across-zero') {
          expect(info.acrossZero).toBe(true);
        }
      }
      if (c.regroupMode === 'contrast-pairs') {
        for (let i = 0; i < r1.problems.length; i += 2) {
          expect(r1.problems[i].a).toBe(r1.problems[i + 1].a);
          expect(r1.problems[i].pairRole).toBe('no-regroup');
          expect(['regroup', 'across-zero']).toContain(r1.problems[i + 1].pairRole);
        }
      }
    }
  });

  it('generates deterministic number-line problems parsed cleanly by numberLineStudio', () => {
    for (const domain of ['friendly-ten', 'decimals', 'integers-zero', 'contrast-direction']) {
      const r1 = builder.buildNumberLineProblems({ domain, count: 6, seed: 55 });
      const r2 = builder.buildNumberLineProblems({ domain, count: 6, seed: 55 });
      const r3 = builder.buildNumberLineProblems({ domain, count: 6, seed: 56 });
      expect(r1).toEqual(r2);
      expect(r3.lines).not.toEqual(r1.lines);
      expect(r1.lines.length).toBe(6);

      const parsed = numberLineStudio.parseNumberLineLines(r1.lines.join('\n'));
      expect(parsed.length).toBe(6);
      if (domain === 'decimals') expect(parsed.every((p) => p.isDecimal)).toBe(true);
      if (domain === 'integers-zero') expect(parsed.every((p) => p.crossesZero)).toBe(true);
    }
  });

  it('mounts collapsed custom builder panels in all 4 flagship studios and updates real inputs on click', () => {
    const studios = [
      {
        html: 'packets-chain-teach.html',
        scripts: ['packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_example_builder.js', 'packets_chain_teach_studio.js'],
        detailsId: 'wc-custom-builder',
        buildId: 'wc-gen-build',
        nextId: 'wc-gen-next',
        targetId: 'wc-words',
        statusId: 'wc-gen-status',
      },
      {
        html: 'packets-fraction-teach.html',
        scripts: ['packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_example_builder.js', 'packets_fraction_teach_studio.js'],
        detailsId: 'fr-custom-builder',
        buildId: 'fr-gen-build',
        nextId: 'fr-gen-next',
        targetId: 'fr-pairs',
        statusId: 'fr-gen-status',
      },
      {
        html: 'packets-place-value-teach.html',
        scripts: ['packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_example_builder.js', 'packets_place_value_teach_studio.js'],
        detailsId: 'pv-custom-builder',
        buildId: 'pv-gen-build',
        nextId: 'pv-gen-next',
        targetId: 'pv-problems',
        statusId: 'pv-gen-status',
      },
      {
        html: 'packets-number-line-teach.html',
        scripts: ['packets_station_bilingual.js', 'packets_teach_studio_core.js', 'packets_di_example_builder.js', 'packets_number_line_teach_studio.js'],
        detailsId: 'nl-custom-builder',
        buildId: 'nl-gen-build',
        nextId: 'nl-gen-next',
        targetId: 'nl-problems',
        statusId: 'nl-gen-status',
      },
    ];

    for (const st of studios) {
      const htmlSrc = read(st.html);
      expect(htmlSrc, st.html).toContain('packets_di_example_builder.js');
      const dom = new JSDOM(htmlSrc, { url: `https://packets.test/${st.html}`, runScripts: 'outside-only' });
      const ctx = dom.getInternalVMContext();
      for (const s of st.scripts) vm.runInContext(read(s), ctx, { filename: s });
      const d = dom.window.document;
      const details = d.getElementById(st.detailsId);
      expect(details, st.detailsId).toBeTruthy();
      expect(details.hasAttribute('open'), `${st.detailsId} should start collapsed`).toBe(false);

      d.getElementById(st.buildId).click();
      const firstVal = d.getElementById(st.targetId).value;
      expect(firstVal.length, st.targetId).toBeGreaterThan(5);
      expect(d.getElementById(st.statusId).textContent, st.statusId).toContain('Built:');

      d.getElementById(st.nextId).click();
      const secondVal = d.getElementById(st.targetId).value;
      expect(secondVal, `${st.nextId} should change`).not.toBe(firstVal);
      dom.window.close();
    }
  });
});

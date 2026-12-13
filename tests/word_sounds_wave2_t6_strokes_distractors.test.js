// @vitest-environment jsdom
// Wave 2 Track W2-6 (Packets T6):
// - Numbered letter-tracing stroke guides (A-Z, a-z, WCAG 1.4.1 dot 1 on single-stroke letters)
// - Accessible Uppercase / Lowercase / Both toggle & part builder
// - Packets vocab & word distractor hygiene guards (duplicates, homophones, morphological variants,
//   too-similar words/definitions, circular definitions, a/an article clues, length outliers, unsafe/offensive words)
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { setupWordSounds, baseProps, React } from './helpers/word_sounds_harness.js';
import { installCanvasStub } from './helpers/word_sounds_pack_fixture.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act, Simulate } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
const packetsLetterTracing = require(resolve('word_sounds_take_home/adapters/letter_tracing.js'));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let WordSoundsModal;
let LT;
let DG;
const mounted = [];

beforeAll(() => {
  installCanvasStub();
  ({ WordSoundsModal } = setupWordSounds());
  LT = window.AlloModules.WordSoundsLetterTrace;
  DG = LT && LT.distractors;
});

afterEach(() => {
  while (mounted.length) {
    const { root, host } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
});

describe('Word Sounds T6 — Numbered Letter-Tracing Stroke Guides (A-Z, a-z)', () => {
  const ALL_52 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  it('matches Packets letter_tracing STROKES across all 52 uppercase and lowercase letters', () => {
    expect(LT).toBeTruthy();
    expect(Object.keys(LT.STROKES).sort()).toEqual(ALL_52.slice().sort());
    for (const ch of ALL_52) {
      expect(LT.STROKES[ch], ch).toBe(packetsLetterTracing.STROKES[ch]);
    }
    // Single-story school shapes for a and g (circle + stick).
    expect(LT.STROKES.a.split('|')[0]).toMatch(/^E /);
    expect(LT.STROKES.g.split('|')[0]).toMatch(/^E /);
  });

  it('produces valid non-overlapping guides and directional arrows for all 52 letters', () => {
    for (const ch of ALL_52) {
      const shape = LT.layout(ch, 320);
      expect(shape, ch).toBeTruthy();
      expect(shape.strokes.length, ch).toBeGreaterThanOrEqual(1);
      const guides = LT.solveGuides(shape, 320);
      expect(guides, ch).toBeTruthy();
      expect(guides.dots.length, ch).toBe(shape.strokes.length);
      const nonDotCount = shape.strokes.filter((s) => !s.dot).length;
      expect(guides.arrows.length, ch).toBe(nonDotCount);

      // Every dot stays inside the 320x320 box and no two dots overlap.
      const R = guides.radius;
      for (const dot of guides.dots) {
        expect(dot.p[0] - R, ch).toBeGreaterThanOrEqual(0);
        expect(dot.p[1] - R, ch).toBeGreaterThanOrEqual(0);
        expect(dot.p[0] + R, ch).toBeLessThanOrEqual(320);
        expect(dot.p[1] + R, ch).toBeLessThanOrEqual(320);
      }
      for (let i = 0; i < guides.dots.length; i++) {
        for (let j = i + 1; j < guides.dots.length; j++) {
          const dist = Math.hypot(
            guides.dots[i].p[0] - guides.dots[j].p[0],
            guides.dots[i].p[1] - guides.dots[j].p[1],
          );
          expect(dist, `${ch} dots ${i + 1} and ${j + 1}`).toBeGreaterThanOrEqual(2 * R);
        }
      }

      // describeStrokes yields ordered 1..N directional metadata.
      const desc = LT.describeStrokes(ch, 320);
      expect(desc.letter).toBe(ch);
      expect(desc.strokeCount).toBe(shape.strokes.length);
      expect(desc.strokes.map((s) => s.number)).toEqual(
        Array.from({ length: shape.strokes.length }, (_, i) => i + 1),
      );
      for (const step of desc.strokes) {
        expect(['down', 'up', 'right', 'left', 'curve', 'diagonal', 'dot']).toContain(step.direction);
      }
    }
  });

  it('draws numbered start dots for ALL 52 letters including dot 1 on single-stroke letters (WCAG 1.4.1)', () => {
    const makeCtx = () => {
      const texts = [];
      const noop = () => {};
      return {
        texts,
        ctx: {
          setLineDash: noop,
          beginPath: noop,
          arc: noop,
          moveTo: noop,
          lineTo: noop,
          closePath: noop,
          fill: noop,
          stroke: noop,
          fillText: (text, x, y) => texts.push({ text: String(text), x, y }),
        },
      };
    };

    for (const ch of ALL_52) {
      const shape = LT.layout(ch, 320);
      const vis = makeCtx();
      const mask = makeCtx();
      const guides = LT.drawSchoolGuide(vis.ctx, mask.ctx, shape, 320, 320);
      expect(guides).toBeTruthy();
      const expectedReverse = Array.from(
        { length: shape.strokes.length },
        (_, i) => String(shape.strokes.length - i),
      );
      expect(vis.texts.map((t) => t.text), ch).toEqual(expectedReverse);
      // Dot 1 is always drawn last so it sits visually on top.
      expect(vis.texts[vis.texts.length - 1].text, ch).toBe('1');
    }
  });

  it('builds case parts cleanly for both, capital, lowercase, invalid fallback, and uncased characters', () => {
    expect(LT.normalizeCases('capital')).toBe('capital');
    expect(LT.normalizeCases('lowercase')).toBe('lowercase');
    expect(LT.normalizeCases('both')).toBe('both');
    expect(LT.normalizeCases('unknown')).toBe('both');

    expect(LT.buildParts('c', 'both').map((p) => `${p.kind}:${p.letter}`)).toEqual(['capital:C', 'lowercase:c']);
    expect(LT.buildParts('c', 'capital').map((p) => `${p.kind}:${p.letter}`)).toEqual(['capital:C']);
    expect(LT.buildParts('c', 'lowercase').map((p) => `${p.kind}:${p.letter}`)).toEqual(['lowercase:c']);
    expect(LT.buildParts('A', 'both').every((p) => p.strokeCount >= 1 && p.guides)).toBe(true);
    expect(LT.buildParts('é', 'both').map((p) => `${p.kind}:${p.letter}:${p.strokes}`)).toEqual([
      'capital:É:null',
      'lowercase:é:null',
    ]);
    expect(LT.buildParts('5', 'both').map((p) => `${p.kind}:${p.letter}`)).toEqual([':5']);
  });

  it('renders an accessible Uppercase / Lowercase / Both selector that switches the traced letter', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    mounted.push({ root, host });

    await act(async () => {
      root.render(React.createElement(WordSoundsModal, {
        ...baseProps('letter_tracing'),
        currentWordSoundsWord: 'cat',
        isTeacherMode: true,
        isProbeMode: false,
      }));
    });

    const select = host.querySelector('#ws-tracing-cases[data-ws-tracing-cases="true"]');
    const label = host.querySelector('label[for="ws-tracing-cases"]');
    expect(select).toBeTruthy();
    expect(label).toBeTruthy();
    expect([...select.options].map((o) => o.value)).toEqual(['both', 'capital', 'lowercase']);
    expect(select.value).toBe('both');
    expect(host.querySelector('[data-ws-trace-letter]').textContent).toBe('C');

    // Switch to Lowercase only -> traced letter updates immediately to 'c'.
    await act(async () => {
      Simulate.change(select, { target: { value: 'lowercase' } });
    });
    expect(select.value).toBe('lowercase');
    expect(host.querySelector('[data-ws-trace-letter]').textContent).toBe('c');

    // Switch to Capital only -> traced letter updates immediately to 'C'.
    await act(async () => {
      Simulate.change(select, { target: { value: 'capital' } });
    });
    expect(select.value).toBe('capital');
    expect(host.querySelector('[data-ws-trace-letter]').textContent).toBe('C');
  });
});

describe('Word Sounds T6 — Packets Vocab & Word Distractor Hygiene Guards', () => {
  it('blocks exact duplicates, case/punctuation/accent variants, and target echo', () => {
    expect(DG).toBeTruthy();
    const cleaned = DG.filterWordDistractors(
      ['cat', 'Cat!', 'CAT', 'dog', 'Dog', 'café', 'cafe', 'sun', 'sun.'],
      'cat',
      { mode: 'phonics' },
    );
    expect(cleaned).toEqual(['dog', 'café', 'sun']);
  });

  it('blocks morphological duplicates against the target and between distractors while allowing phonics minimal pairs', () => {
    expect(DG.areMorphologicallyRelated('cat', 'cats')).toBe(true);
    expect(DG.areMorphologicallyRelated('run', 'running')).toBe(true);
    expect(DG.areMorphologicallyRelated('run', 'ran')).toBe(true);
    expect(DG.areMorphologicallyRelated('jump', 'jumped')).toBe(true);
    expect(DG.areMorphologicallyRelated('happy', 'happier')).toBe(true);
    expect(DG.areMorphologicallyRelated('happy', 'happiness')).toBe(true);
    expect(DG.areMorphologicallyRelated('leaf', 'leaves')).toBe(true);
    expect(DG.areMorphologicallyRelated('child', 'children')).toBe(true);
    expect(DG.areMorphologicallyRelated('box', 'boxes')).toBe(true);

    // Distinct minimal pairs must NOT be flagged as morphological duplicates.
    expect(DG.areMorphologicallyRelated('cat', 'bat')).toBe(false);
    expect(DG.areMorphologicallyRelated('plan', 'play')).toBe(false);
    expect(DG.areMorphologicallyRelated('star', 'stay')).toBe(false);
    expect(DG.areMorphologicallyRelated('ship', 'shop')).toBe(false);

    const cleaned = DG.filterWordDistractors(
      ['cats', 'dog', 'dogs', 'running', 'ran', 'bat', 'cap'],
      'cat',
      { mode: 'phonics' },
    );
    // 'cats' blocked vs target 'cat'; 'dogs' blocked vs already-selected 'dog'; 'ran' blocked vs 'running'.
    expect(cleaned).toEqual(['dog', 'running', 'bat', 'cap']);
  });

  it('blocks homophones against the target and between distractors', () => {
    const cleaned = DG.filterWordDistractors(
      ['son', 'whale', 'wail', 'sea', 'see', 'map'],
      'sun',
      { mode: 'phonics' },
    );
    expect(cleaned).toEqual(['whale', 'sea', 'map']);
  });

  it('blocks too-similar words in vocab mode while rejecting offensive, soft-unsafe, and NOT_OFFERED words everywhere', () => {
    expect(DG.checkSafety('fuck')).toBe('hard');
    expect(DG.checkSafety('bullshit')).toBe('');
    expect(DG.checkSafety('shit')).toBe('hard');
    expect(DG.checkSafety('kill')).toBe('soft');
    expect(DG.checkSafety('gun')).toBe('soft');
    expect(DG.checkSafety('drunk')).toBe('hard');
    expect(DG.checkSafety('fat')).toBe('soft');
    expect(DG.checkSafety('pot')).toBe('not_offered');
    expect(DG.checkSafety('knife')).toBe('not_offered');
    expect(DG.checkSafety('garden')).toBe('');

    const vocabClean = DG.filterWordDistractors(
      ['electrical', 'electricity', 'colour', 'fuck', 'kill', 'pot', 'magnet', 'magnets', 'river', 'forest'],
      'electric',
      { mode: 'vocab', count: 4 },
    );
    expect(vocabClean).toEqual(['colour', 'magnet', 'river', 'forest']);

    // Edit-distance-1 spelling variants on >=5 char words blocked in vocab mode.
    expect(DG.evaluateWordDistractor('colour', 'color', { mode: 'vocab' })).toEqual({
      ok: false,
      reason: 'too_similar',
    });
    expect(DG.evaluateWordDistractor('observe', 'observer', { mode: 'vocab' }).ok).toBe(false);
  });

  it('screens vocabulary definition distractors for circularity, high semantic overlap, safety, a/an clues, and length balance', () => {
    const targetWord = 'habitat';
    const targetDef = 'The natural home or environment where an animal or plant lives';

    const candidates = [
      'The natural home where a habitat animal lives', // contains target word
      'The natural environment where an animal or plant lives', // too-similar Jaccard overlap
      'A violent weapon used to kill enemies in war', // unsafe (soft)
      'A measurement of how warm or cold something is', // good
      'A measurement of how warm or cold an object is', // too-similar to previous selected distractor
      'A path that a planet follows around a star', // good
      'Rain', // length outlier when checkLengthBalance is enabled
      'A tool that helps people see very small things', // good
    ];

    const kept = DG.filterVocabDistractors(candidates, {
      targetWord,
      targetDefinition: targetDef,
      checkLengthBalance: true,
      count: 3,
    });

    expect(kept).toEqual([
      'A measurement of how warm or cold something is',
      'A path that a planet follows around a star',
      'A tool that helps people see very small things',
    ]);

    // a/an article clue checks (including silent-h and consonant-sound 'u').
    expect(DG.hasArticleMismatch('She saw an', 'cat')).toBe(true);
    expect(DG.hasArticleMismatch('She saw an', 'apple')).toBe(false);
    expect(DG.hasArticleMismatch('She saw an', 'hour')).toBe(false);
    expect(DG.hasArticleMismatch('She saw a', 'umbrella')).toBe(true);
    expect(DG.hasArticleMismatch('She saw a', 'uniform')).toBe(false);
  });

  it('sanitizes dirty blending distractors in live WordSoundsModal rendering', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    mounted.push({ root, host });

    await act(async () => {
      root.render(React.createElement(WordSoundsModal, {
        ...baseProps('blending'),
        currentWordSoundsWord: 'sun',
        wordSoundsPhonemes: {
          word: 'sun',
          phonemes: ['s', 'u', 'n'],
          blendingDistractors: ['sun', 'suns', 'son', 'fuck', 'pot', 'kill', 'map', 'maps', 'bed', 'cup'],
        },
        showLetterHints: true,
      }));
    });
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });

    const text = host.textContent.toLowerCase();
    expect(text).not.toContain('fuck');
    expect(text).not.toContain('kill');
    expect(text).not.toContain('suns');
    expect(text).not.toContain('maps');
    // 'son' is a homophone of 'sun' and must be excluded; 'pot' is in NOT_OFFERED.
    const optionTexts = [...host.querySelectorAll('button')]
      .map((b) => b.textContent.trim().toLowerCase());
    expect(optionTexts).not.toContain('son');
    expect(optionTexts).not.toContain('pot');
  });

  it('preserves lazy-load module registration contract in word_sounds_module.js', () => {
    const mod = readFileSync(resolve('word_sounds_module.js'), 'utf8');
    const registered = [...new Set(mod.match(/window\.AlloModules\.[A-Za-z]+ =/g) || [])];
    expect(registered.sort()).toEqual([
      'window.AlloModules.WordSoundsLetterTrace =',
      'window.AlloModules.WordSoundsModal =',
      'window.AlloModules.WordSoundsSymbols =',
    ]);
  });
});

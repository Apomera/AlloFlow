// 2026-12-18: Vocabulary & Fluency custom builder UIs + Quick-Start Classroom Recipes on Choice, Sort & Write.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const DiBuilder = require('../packets_di_example_builder.js');
const VocabStudio = require('../packets_vocab_teach_studio.js');
const FluencyStudio = require('../packets_fluency_teach_studio.js');

const read = (file) => readFileSync(file, 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

function vocabBuilderForTest() {
  if (DiBuilder && typeof DiBuilder.buildVocabSet === 'function') return DiBuilder;
  return {
    buildVocabSet(opts) {
      const seed = Number(opts && opts.seed) || 20261218;
      const lines = seed % 2 === 0
        ? 'compare | find how two things are alike | Compare the two graphs.\ncontrast | find how two things differ | Contrast desert and forest habitats.\nobserve | watch details carefully | Observe the sprout each morning.\npredict | say what might happen next | Predict which ramp is faster.'
        : 'abundant | plenty of something available | Rain was abundant in spring.\nscarce | hard to find or in short supply | Water is scarce in the desert.\nexpand | grow larger or spread out | Warm air tends to expand.\ncontract | shrink or pull closer together | Cold metal will contract slightly.';
      return { lines, entries: [], summary: 'contract stub (' + (opts && opts.domain) + ', seed ' + seed + ')', seed };
    }
  };
}

function fluencyBuilderForTest() {
  if (DiBuilder && typeof DiBuilder.buildFluencyPassage === 'function') return DiBuilder;
  return {
    buildFluencyPassage(opts) {
      const seed = Number(opts && opts.seed) || 20261218;
      if (seed % 2 === 0) {
        return {
          title: 'The Creek Bridge',
          passage: 'Sam paused at the wooden bridge and listened to the rushing water below. "Watch the flat stones near the bend," his sister called. Two bright ducks glided smoothly past the tall reeds and drifted under the rail. Sam smiled, took a steady breath, and read the wooden trail sign aloud before they crossed the cool, shady creek together.',
          previewLines: 'glided | moved smoothly without effort\nreeds | tall grass-like plants near water',
          wordCount: 58,
          summary: 'contract stub (' + (opts && opts.band) + ', seed ' + seed + ')',
          seed
        };
      }
      return {
        title: 'Market Morning',
        passage: 'Early on Saturday, Maya carried two canvas bags down the brick sidewalk toward the corner market. Crates of crisp apples, golden pears, and dark plums sat neatly under a striped awning. "Which apples taste sweetest?" Maya asked the grower. He pointed to the small red basket beside the scale and handed her a fresh slice to try right away.',
        previewLines: 'awning | a cloth roof for shade\ncrisp | firm and fresh when bitten',
        wordCount: 60,
        summary: 'contract stub (' + (opts && opts.band) + ', seed ' + seed + ')',
        seed
      };
    }
  };
}

describe('Vocabulary Studio #vt-custom-builder UI', () => {
  it('stays collapsed by default, strict CSP-safe, loads packets_di_example_builder.js first, and no-ops gracefully without builder', () => {
    const html = read('packets-vocab-teach.html');
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
    const builderIdx = html.indexOf('<script src="packets_di_example_builder.js" defer></script>');
    const studioIdx = html.indexOf('<script src="packets_vocab_teach_studio.js" defer></script>');
    expect(builderIdx).toBeGreaterThan(-1);
    expect(studioIdx).toBeGreaterThan(builderIdx);

    const dom = new JSDOM(html, { url: 'https://packets.test/packets-vocab-teach.html', runScripts: 'outside-only' });
    opened.push(dom.window);
    const d = dom.window.document;
    expect(d.getElementById('vt-custom-builder').open).toBe(false);
    expect(() => VocabStudio.mount(d, dom.window)).not.toThrow();
    expect(() => d.getElementById('vt-gen-build').click()).not.toThrow();
  });

  it('builds deterministic vocabulary sets into #vt-words, clears preset selection, updates hints, and advances variations', () => {
    const dom = new JSDOM(read('packets-vocab-teach.html'), { url: 'https://packets.test/packets-vocab-teach.html', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.AlloPacketDiBuilder = vocabBuilderForTest();
    VocabStudio.mount(d, w);

    d.getElementById('vt-gen-domain').value = 'contrast-pairs';
    d.getElementById('vt-gen-count').value = '4';
    d.getElementById('vt-gen-build').click();

    const firstVal = d.getElementById('vt-words').value;
    expect(VocabStudio.parseVocabLines(firstVal).length).toBeGreaterThanOrEqual(4);
    expect(d.getElementById('vt-preset').value).toBe('');
    expect(d.getElementById('vt-gen-status').textContent).toContain('Built:');
    expect(d.getElementById('vt-words-hint').textContent).toContain('custom words');

    d.getElementById('vt-gen-next').click();
    const secondVal = d.getElementById('vt-words').value;
    expect(VocabStudio.parseVocabLines(secondVal).length).toBeGreaterThanOrEqual(4);
    expect(secondVal).not.toBe(firstVal);
  });
});

describe('Fluency Studio #ft-custom-builder UI', () => {
  it('stays collapsed by default, strict CSP-safe, loads packets_di_example_builder.js first, and no-ops gracefully without builder', () => {
    const html = read('packets-fluency-teach.html');
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
    const builderIdx = html.indexOf('<script src="packets_di_example_builder.js" defer></script>');
    const studioIdx = html.indexOf('<script src="packets_fluency_teach_studio.js" defer></script>');
    expect(builderIdx).toBeGreaterThan(-1);
    expect(studioIdx).toBeGreaterThan(builderIdx);

    const dom = new JSDOM(html, { url: 'https://packets.test/packets-fluency-teach.html', runScripts: 'outside-only' });
    opened.push(dom.window);
    const d = dom.window.document;
    expect(d.getElementById('ft-custom-builder').open).toBe(false);
    expect(() => FluencyStudio.mount(d, dom.window)).not.toThrow();
    expect(() => d.getElementById('ft-gen-build').click()).not.toThrow();
  });

  it('builds deterministic fluency passages into #ft-title, #ft-passage, and #ft-preview-words and advances variations', () => {
    const dom = new JSDOM(read('packets-fluency-teach.html'), { url: 'https://packets.test/packets-fluency-teach.html', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.AlloPacketDiBuilder = fluencyBuilderForTest();
    FluencyStudio.mount(d, w);

    d.getElementById('ft-gen-band').value = 'g34';
    d.getElementById('ft-gen-focus').value = 'any';
    d.getElementById('ft-gen-build').click();

    const firstPassage = d.getElementById('ft-passage').value;
    const firstTitle = d.getElementById('ft-title').value;
    const firstStatus = d.getElementById('ft-gen-status').textContent;
    expect(firstTitle.length).toBeGreaterThan(3);
    expect(FluencyStudio.splitPassage(firstPassage).wordCount).toBeGreaterThanOrEqual(40);
    expect(FluencyStudio.parsePreviewWords(d.getElementById('ft-preview-words').value).length).toBeGreaterThanOrEqual(1);
    expect(d.getElementById('ft-preset').value).toBe('__custom__');
    expect(firstStatus).toContain('Built:');
    expect(d.getElementById('ft-passage-hint').textContent).toContain('words across');

    let secondPassage = firstPassage;
    let secondStatus = firstStatus;
    for (let i = 0; i < 6 && secondPassage === firstPassage; i++) {
      d.getElementById('ft-gen-next').click();
      secondPassage = d.getElementById('ft-passage').value;
      secondStatus = d.getElementById('ft-gen-status').textContent;
    }
    expect(FluencyStudio.splitPassage(secondPassage).wordCount).toBeGreaterThanOrEqual(40);
    expect(secondStatus).not.toBe(firstStatus);
    expect(secondPassage).not.toBe(firstPassage);
  });
});

describe('Choice, Sort & Write #choice-quick-recipes strip', () => {
  it('mounts 4 1-click recipes inside #step-1, updates real mode & Step 2 fields, and ships accessible CSS rules', () => {
    const css = read('packets-choice.css');
    expect(css).toContain('.choice-qr-btn:focus-visible');
    expect(css).toContain('.choice-qr-btn[aria-pressed="true"]');
    expect(css).toContain('forced-colors: active');

    const html = read('packets-choice.html');
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-choice.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true
    });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:choice-qr';
    w.URL.revokeObjectURL = () => {};
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    if (d.readyState === 'loading') {
      d.dispatchEvent(new w.Event('DOMContentLoaded'));
    }
    expect(w.AlloPacketChoice, 'AlloPacketChoice loaded').toBeTruthy();
    expect(d.getElementById('step-1').hidden, 'step-1 visible').toBe(false);
    expect(d.getElementById('load-problem').hidden, 'no load problem').toBe(true);

    const box = d.getElementById('choice-quick-recipes');
    expect(box).toBeTruthy();
    expect(d.getElementById('step-1').contains(box)).toBe(true);
    const btns = box.querySelectorAll('button[data-choice-recipe]');
    expect(btns).toHaveLength(4);

    // 1. Concept Sort
    box.querySelector('[data-choice-recipe="concept_sort"]').click();
    expect(d.querySelector('input[name="activity"][value="concept_sort"]').checked).toBe(true);
    expect(d.querySelector('input[name="mode"][value="practice"]').checked).toBe(true);
    expect(box.querySelector('[data-choice-recipe="concept_sort"]').getAttribute('aria-pressed')).toBe('true');
    expect(d.getElementById('f-cs-topic').value).toBe('States of Matter');
    expect(d.getElementById('choice-quick-status').textContent).toContain('Concept Sort');

    // 2. Historical / Story Timeline
    box.querySelector('[data-choice-recipe="timeline"]').click();
    expect(d.querySelector('input[name="activity"][value="sequence_order"]').checked).toBe(true);
    expect(box.querySelector('[data-choice-recipe="timeline"]').getAttribute('aria-pressed')).toBe('true');
    expect(box.querySelector('[data-choice-recipe="concept_sort"]').getAttribute('aria-pressed')).toBe('false');
    expect(d.getElementById('f-sq-steps').value.length).toBeGreaterThan(20);

    // 3. Tiered CER Writing Frame
    box.querySelector('[data-choice-recipe="cer_writing"]').click();
    expect(d.querySelector('input[name="activity"][value="tiered_writing"]').checked).toBe(true);
    expect(d.getElementById('f-tw-frames').value.length).toBeGreaterThan(15);

    // 4. UDL Choice Board
    box.querySelector('[data-choice-recipe="udl_choice"]').click();
    expect(d.querySelector('input[name="activity"][value="choice_board"]').checked).toBe(true);
    expect(d.getElementById('f-cb-goal').value.length).toBeGreaterThan(15);
  });
});

// 2026-12-18: Spelling & Morphology custom builder UIs + front-door #triage entry on packets.html.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const DiBuilder = require('../packets_di_example_builder.js');
const SpellingStudio = require('../packets_spelling_teach_studio.js');
const MorphStudio = require('../packets_morphology_teach_studio.js');

const read = (file) => readFileSync(file, 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

function spellingBuilderForTest() {
  if (DiBuilder && typeof DiBuilder.buildSpellingSet === 'function') return DiBuilder;
  return {
    buildSpellingSet(opts) {
      const seed = Number(opts && opts.seed) || 20261218;
      const lines = seed % 2 === 0
        ? 'ship | sh-i-p | The big ship sailed.\nchat | ch-a-t | We had a quick chat.\nthin | th-i-n | The ice was thin.\nduck | d-u-ck | A duck swam past.'
        : 'shop | sh-o-p | We went to the shop.\nchop | ch-o-p | Chop the carrots.\npath | p-a-th | Walk down the path.\nsock | s-o-ck | Find one warm sock.';
      return { lines, entries: [], summary: 'contract stub (' + (opts && opts.pattern) + ', seed ' + seed + ')', seed };
    }
  };
}

function morphBuilderForTest() {
  if (DiBuilder && typeof DiBuilder.buildMorphologySet === 'function') return DiBuilder;
  return {
    buildMorphologySet(opts) {
      const seed = Number(opts && opts.seed) || 20261218;
      const lines = seed % 2 === 0
        ? 'un + help + ful | not full of help | The clue was unhelpful.\nre + play | play again | Replay the song.\npre + view | see before | Preview the page.\ndis + agree | not agree | We can politely disagree.'
        : 'un + lock | open what is locked | Unlock the door.\nre + build | build again | Rebuild the tower.\nmis + read | read wrong | Do not misread the label.\npre + heat | heat before | Preheat the oven.';
      return { lines, entries: [], summary: 'contract stub (' + (opts && opts.family) + ', seed ' + seed + ')', seed };
    }
  };
}

describe('Spelling Studio #st-custom-builder UI', () => {
  it('stays collapsed by default, strict CSP-safe, loads packets_di_example_builder.js first, and no-ops gracefully without builder', () => {
    const html = read('packets-spelling-teach.html');
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
    const builderIdx = html.indexOf('<script src="packets_di_example_builder.js" defer></script>');
    const studioIdx = html.indexOf('<script src="packets_spelling_teach_studio.js" defer></script>');
    expect(builderIdx).toBeGreaterThan(-1);
    expect(studioIdx).toBeGreaterThan(builderIdx);

    const dom = new JSDOM(html, { url: 'https://packets.test/packets-spelling-teach.html', runScripts: 'outside-only' });
    opened.push(dom.window);
    const d = dom.window.document;
    expect(d.getElementById('st-custom-builder').open).toBe(false);
    expect(() => SpellingStudio.mount(d, dom.window)).not.toThrow();
    expect(() => d.getElementById('st-gen-build').click()).not.toThrow();
  });

  it('builds deterministic dictation sets into #st-words, switches preset to __custom__, updates hint, and advances variations', () => {
    const dom = new JSDOM(read('packets-spelling-teach.html'), { url: 'https://packets.test/packets-spelling-teach.html', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.AlloPacketDiBuilder = spellingBuilderForTest();
    SpellingStudio.mount(d, w);

    d.getElementById('st-gen-pattern').value = 'cvc-digraphs';
    d.getElementById('st-gen-targets').value = 'sh, ch';
    d.getElementById('st-gen-count').value = '4';
    d.getElementById('st-gen-build').click();

    const firstVal = d.getElementById('st-words').value;
    expect(SpellingStudio.parseSpellingLines(firstVal).length).toBeGreaterThanOrEqual(4);
    expect(d.getElementById('st-preset').value).toBe('__custom__');
    expect(d.getElementById('st-gen-status').textContent).toContain('Built:');
    expect(d.getElementById('st-words-hint').textContent).toContain('Elkonin sound boxes');

    d.getElementById('st-gen-next').click();
    const secondVal = d.getElementById('st-words').value;
    expect(SpellingStudio.parseSpellingLines(secondVal).length).toBeGreaterThanOrEqual(4);
    expect(secondVal).not.toBe(firstVal);
  });
});

describe('Morphology Studio #mt-custom-builder UI', () => {
  it('stays collapsed by default, strict CSP-safe, loads packets_di_example_builder.js first, and no-ops gracefully without builder', () => {
    const html = read('packets-morphology-teach.html');
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
    const builderIdx = html.indexOf('<script src="packets_di_example_builder.js" defer></script>');
    const studioIdx = html.indexOf('<script src="packets_morphology_teach_studio.js" defer></script>');
    expect(builderIdx).toBeGreaterThan(-1);
    expect(studioIdx).toBeGreaterThan(builderIdx);

    const dom = new JSDOM(html, { url: 'https://packets.test/packets-morphology-teach.html', runScripts: 'outside-only' });
    opened.push(dom.window);
    const d = dom.window.document;
    expect(d.getElementById('mt-custom-builder').open).toBe(false);
    expect(() => MorphStudio.mount(d, dom.window)).not.toThrow();
    expect(() => d.getElementById('mt-gen-build').click()).not.toThrow();
  });

  it('builds deterministic morpheme sets into #mt-words, switches preset to __custom__, updates hint, and advances variations', () => {
    const dom = new JSDOM(read('packets-morphology-teach.html'), { url: 'https://packets.test/packets-morphology-teach.html', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.AlloPacketDiBuilder = morphBuilderForTest();
    MorphStudio.mount(d, w);

    d.getElementById('mt-gen-family').value = 'prefixes';
    d.getElementById('mt-gen-target').value = 'un, re';
    d.getElementById('mt-gen-count').value = '4';
    d.getElementById('mt-gen-build').click();

    const firstVal = d.getElementById('mt-words').value;
    expect(MorphStudio.parseMorphemeLines(firstVal).length).toBeGreaterThanOrEqual(4);
    expect(d.getElementById('mt-preset').value).toBe('__custom__');
    expect(d.getElementById('mt-gen-status').textContent).toContain('Built:');
    expect(d.getElementById('mt-words-hint').textContent).toContain('morpheme peeling');

    d.getElementById('mt-gen-next').click();
    const secondVal = d.getElementById('mt-words').value;
    expect(MorphStudio.parseMorphemeLines(secondVal).length).toBeGreaterThanOrEqual(4);
    expect(secondVal).not.toBe(firstVal);
  });
});

describe('Front-door #triage entry on packets.html', () => {
  it('exposes 3-step Pathway Triage in .guide-links pointing to packets-lesson-block.html#triage and stays CSP-clean', () => {
    const html = read('packets.html');
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
    const dom = new JSDOM(html, { url: 'https://packets.test/packets.html', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    vm.runInContext(read('packets-page.js'), dom.getInternalVMContext(), { filename: 'packets-page.js' });

    const link = d.querySelector('.guide-links a[href="packets-lesson-block.html#triage"]');
    expect(link).toBeTruthy();
    expect(link.textContent).toBe('3-step Pathway Triage');
    expect(d.getElementById('start').hidden).toBe(false);
    expect(d.querySelectorAll('.guide-choice')).toHaveLength(4);
    expect(link.closest('details').open).toBe(false);
  });
});

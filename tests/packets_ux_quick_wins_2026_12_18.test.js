// 2026-12-18: UX, disclosure, print, navigation, validation, and studio focus Quick Wins.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const lessonBlock = require('../packets_lesson_block.js');
const read = (file) => readFileSync(file, 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

describe('UX Quick Wins (2026-12-18): disclosures, asset counts, print, and nav', () => {
  it('accurately discloses anonymous localStorage firm-up queues on Lesson Block and Week Planner', () => {
    const lbHtml = read('packets-lesson-block.html');
    expect(lbHtml).not.toContain('Nothing is stored in browser storage');
    expect(lbHtml).toContain('anonymous studio firm-up queues');
    expect(lbHtml).toContain('all 18 Literacy and Visual Math teaching studios');
    expect(lbHtml).toContain('Word Chaining, Spelling, Morphology, and Vocabulary');

    const wkHtml = read('packets-week-planner.html');
    expect(wkHtml).not.toContain('Nothing is stored unless you press Save.');
    expect(wkHtml).toContain('anonymous 1-minute firm-up queue counts');
  });

  it('updates packets-research.html for morphology studio, 14/22 language tiers, and planners', () => {
    const html = read('packets-research.html');
    expect(html).not.toContain('Not built as a dedicated morphology/syllable-division routine yet');
    expect(html).toContain('href="packets-morphology-teach.html"');
    expect(html).toContain('22 languages across Starter Packs, print cards, Results family notes, check intros, and live teaching studios; 14 full maker audio and bilingual bundles');
    expect(html).toContain('18 on-screen Direct Instruction teaching studios');
    expect(html).toContain('href="packets-lesson-block.html"');
    expect(html).toContain('href="packets-week-planner.html"');
  });

  it('matches actual local file and script counts in proof drawers', () => {
    const checks = [
      ['packets-sound-check.html', 'sixteen files', 'eleven scripts', 16, 11],
      ['packets-cat.html', 'seventeen core files', 'twelve scripts', 17, 12],
      ['packets-math-studio.html', 'five files', 'two small scripts', 5, 2],
    ];
    for (const [file, filesText, scriptsText, total, scriptCount] of checks) {
      const html = read(file);
      const doc = new JSDOM(html).window.document;
      const scripts = doc.querySelectorAll('script[src]').length;
      const styles = doc.querySelectorAll('link[rel="stylesheet"]').length;
      const icons = doc.querySelectorAll('link[rel="icon"]').length;
      expect(html, file).toContain(filesText);
      expect(html, file).toContain(scriptsText);
      expect(scripts, file).toBe(scriptCount);
      expect(1 + scripts + styles + icons, file).toBe(total);
    }
    expect(read('packets-math-studio.html')).toContain('packets-math-studio.js');
    expect(read('packets-try.html')).toContain('packets-open.html and packets-lesson.html');
  });

  it('mentions the 18 live DI studios in packets-about.html while preserving existing test invariants', () => {
    const html = read('packets-about.html');
    expect(html).toContain('Eighteen offline makers');
    expect(html).toContain('Eighteen live on-screen Direct Instruction teaching studios');
    expect(html).toContain('href="packets-lesson-block.html"');
    expect(html).toContain('href="packets-week-planner.html"');
  });

  it('discloses local print-font fallback in packets-packs.html and preserves print color fills', () => {
    const packsHtml = read('packets-packs.html');
    expect(packsHtml).toContain('Lexend, Atkinson Hyperlegible, OpenDyslexic, and Andika render when installed');
    const css = read('packets-print-cards.css');
    const printIdx = css.indexOf('@media print {');
    expect(printIdx).toBeGreaterThan(-1);
    const printBlock = css.slice(printIdx, printIdx + 1200);
    expect(printBlock).toContain('print-color-adjust: exact');
    expect(printBlock).toContain('-webkit-print-color-adjust: exact');
  });

  it('links packets-quiz-export.html under #more-packs on packets.html', () => {
    const doc = new JSDOM(read('packets.html')).window.document;
    const link = doc.querySelector('#more-packs a[href="packets-quiz-export.html"]');
    expect(link).toBeTruthy();
    expect(link.textContent).toBe('Offline Quiz & Paper Exit Ticket');
  });
});

describe('UX Quick Wins (2026-12-18): Lesson Block validation', () => {
  it('detects unknown studio keys without flagging valid catalog keys, safe HTML filenames, or prototype keys', () => {
    expect(lessonBlock.findUnknownStudioKeys([
      { studio: 'spelling' },
      { studio: 'packets-make.html#help=dynamic' },
      { studio: 'spelng' },
      { studio: 'spelng' },
      { studio: 'constructor' },
      { studio: '__proto__' },
    ])).toEqual(['spelng', 'constructor', '__proto__']);
  });

  it('surfaces inline warning in #lb-steps-hint while preserving Packets Home fallback', () => {
    const html = read('packets-lesson-block.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-lesson-block.html', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_handoff.js', 'packets_lesson_block.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    const ta = d.getElementById('lb-steps');
    ta.value = '5 | Warm-up | spelng | typo test\n5 | Math | bad_key | second typo';
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.getElementById('lb-steps-hint').textContent).toContain('Unknown studio keys: spelng, bad_key');
    expect(d.getElementById('lb-steps-hint').textContent).toContain('Packets Home');
    expect(lessonBlock.resolveStudioHref('spelng', ['BlueFox'], []).href).toBe('packets.html');
  });
});

describe('UX Quick Wins (2026-12-18): standalone studio focus & Escape hygiene', () => {
  const studioFiles = [
    'packets_area_model_teach_studio.js',
    'packets_balance_teach_studio.js',
    'packets_chain_teach_studio.js',
    'packets_fluency_teach_studio.js',
    'packets_fraction_teach_studio.js',
    'packets_math_teach_studio.js',
    'packets_morphology_teach_studio.js',
    'packets_number_line_teach_studio.js',
    'packets_place_value_teach_studio.js',
    'packets_sentence_teach_studio.js',
    'packets_spelling_teach_studio.js',
    'packets_time_teach_studio.js',
    'packets_vocab_teach_studio.js',
    'packets_word_problem_teach_studio.js',
  ];

  it('returns focus to the board-toggle button on Escape in all 14 standalone studios', () => {
    for (const f of studioFiles) {
      const src = read(f);
      // Some studios guard the live screen separately so Escape can close
      // a disclosure when board mode is inactive. Match both control flows.
      const code = src.replace(/\s+/g, ' ');
      const toggle = code.match(/CORE\.wireBoardEscapeFocus\(doc, \{ toggleId: '([a-z]+)-board-toggle' \}\)/);
      expect(toggle, f).toBeTruthy();
      const id = toggle[1];
      const guard = code.slice(code.lastIndexOf("if (k === 'escape'", toggle.index), toggle.index);
      const board = "doc.body.classList.contains('" + id + "-board-mode')) { ev.preventDefault(); ";
      expect([
        "if (k === 'escape' && " + board,
        "if (k === 'escape') { if (!$('" + id + "-live').hidden && " + board
      ], f).toContain(guard);
    }

    // Verify runtime board-mode Escape focus return and cancel aria-pressed reset on Balance-Scale studio
    const dom = new JSDOM(read('packets-balance-teach.html'), {
      url: 'https://packets.test/packets-balance-teach.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    const ctx = dom.getInternalVMContext();
    for (const s of [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_math_instruction.js',
      'packets_balance_teach_studio.js',
    ]) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    d.getElementById('bs-start').click();
    expect(d.getElementById('bs-live').hidden).toBe(false);
    const toggle = d.getElementById('bs-board-toggle');
    toggle.click();
    expect(d.body.classList.contains('bs-board-mode')).toBe(true);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(d.body.classList.contains('bs-board-mode')).toBe(false);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(d.activeElement?.id, 'packets-balance-teach.html Escape focus').toBe('bs-board-toggle');
    toggle.click();
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    d.getElementById('bs-cancel').click();
    expect(d.body.classList.contains('bs-board-mode')).toBe(false);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
  });

  it('moves focus across live/done/setup transitions and restores aria-pressed on cancel in chain, morphology, and sentence studios', () => {
    const cases = [
      {
        html: 'packets-chain-teach.html',
        scripts: ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_family_note.js', 'packets_teach_studio_core.js', 'packets_chain_teach_studio.js'],
        prefix: 'wc',
      },
      {
        html: 'packets-morphology-teach.html',
        scripts: ['packets-page.js', 'packets_handoff.js', 'packets_station_bilingual.js', 'packets_family_note.js', 'packets_teach_studio_core.js', 'packets_morphology_teach_studio.js'],
        prefix: 'mt',
      },
      {
        html: 'packets-sentence-teach.html',
        scripts: ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_family_note.js', 'packets_teach_studio_core.js', 'packets_sentence_teach_studio.js'],
        prefix: 'se',
      },
    ];

    for (const c of cases) {
      const dom = new JSDOM(read(c.html), { url: 'https://packets.test/' + c.html, runScripts: 'outside-only' });
      const w = dom.window;
      const d = w.document;
      opened.push(w);
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      const ctx = dom.getInternalVMContext();
      for (const s of c.scripts) vm.runInContext(read(s), ctx, { filename: s });

      d.getElementById(c.prefix + '-start').click();
      expect(d.activeElement?.id, c.html + ' start focus').toBe(c.prefix + '-live-title');

      const toggle = d.getElementById(c.prefix + '-board-toggle');
      toggle.click();
      expect(d.body.classList.contains(c.prefix + '-board-mode')).toBe(true);
      expect(toggle.getAttribute('aria-pressed')).toBe('true');

      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(d.body.classList.contains(c.prefix + '-board-mode')).toBe(false);
      expect(toggle.getAttribute('aria-pressed')).toBe('false');
      expect(d.activeElement?.id, c.html + ' Escape focus').toBe(c.prefix + '-board-toggle');

      toggle.click();
      expect(toggle.getAttribute('aria-pressed')).toBe('true');
      d.getElementById(c.prefix + '-cancel').click();
      expect(toggle.getAttribute('aria-pressed')).toBe('false');
      expect(d.activeElement?.id, c.html + ' cancel focus').toBe(c.prefix + '-setup-title');
    }
  });
});

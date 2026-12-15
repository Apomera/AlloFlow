import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Lesson Map layout, 2026-12-10 (view_lesson_map_source.jsx). Measured in a browser before the change: with a passage
// loaded on a phone, Step 1 began about a screen and a half down; about half of the text on the map was set under
// 12px; the quick level and language chips were 28px tall; and on a phone three rows let their buttons sit on top of
// their text. jsdom has no layout, so these cases pin the structure that produces the fix.
// 1. The start area folds once a connected lesson has its material, and opens again on request.
// 2. Nothing in the map is set under 12px.
// 3. The small chips are 36px tall.
// 4. The three rows give their text block a floor, so their buttons wrap under it.

const require = createRequire(import.meta.url);
const SOURCE = 'Photosynthesis is how plants turn sunlight and water into glucose and oxygen inside their leaves.';
const HISTORY = [
  { id: 'r1', type: 'simplified', title: 'Leveled reading', data: 'Plants make food from light.' },
  { id: 'r2', type: 'glossary', title: 'Vocabulary', data: [{ term: 'chlorophyll', def: 'Green pigment' }] },
];
let React, createRoot, act, host, root, LM;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_lesson_map_module.js');
  LM = window.AlloModules.LessonMapView;
  if (!LM) throw new Error('Lesson Map module failed to load');
});
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
  localStorage.clear();
});

function open(props = {}) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => { root.render(React.createElement(LM, { aiTextAvailable: true, callGemini: vi.fn(), addToast: vi.fn(), ...props })); });
}
const $ = (selector) => host.querySelector(selector);
const $$ = (selector) => [...host.querySelectorAll(selector)];
const text = (node) => node.textContent.replace(/\s+/g, ' ').trim();
const press = (selector) => act(() => $(selector).click());
const INTRO = 'Follow neat boxes step-by-step';
const CARD_LINE = 'Bring a reading, PDF, URL, or topic';
const BOT_LABEL = 'Or just tell AlloBot what you need';

describe('the start area folds once a connected lesson has its material', () => {
  it('with nothing loaded the full cards, the intro and the AlloBot label are on show, and there is nothing to fold', () => {
    open();
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('full');
    expect($('[data-lesson-map-start-toggle]')).toBeNull();
    expect(text(host)).toContain(INTRO);
    expect(text($('[data-lesson-map-branch="lesson"]'))).toContain(CARD_LINE);
    expect($('label[for="lesson-map-bot-input"]').className).not.toContain('sr-only');
    expect($('[data-lesson-map-bot-prompts]').hasAttribute('data-lesson-map-one-row')).toBe(false);
  });

  it('with a passage loaded it is one row of small buttons, and every control is still there', () => {
    open({ inputText: SOURCE, sourceTopic: 'Photosynthesis' });
    const start = $('[data-lesson-map-start]');
    expect(start.getAttribute('data-lesson-map-start')).toBe('compact');
    expect(start.getAttribute('role')).toBe('group');
    // The three paths, by their short names, with the full name as a tooltip; the active one is marked.
    const paths = $$('[data-lesson-map-start] > [data-lesson-map-branch]');
    expect(paths.map((button) => [button.getAttribute('data-lesson-map-branch'), button.getAttribute('aria-pressed'), button.getAttribute('title')])).toEqual([
      ['lesson', 'true', 'Build a Connected Lesson'], ['grab', 'false', 'Quick Single Tool'], ['packets', 'false', 'Take-Home & Offline Packets'],
    ]);
    expect(text(paths[0])).toBe('🧩 Connected Lesson Material loaded');
    expect(text(paths[1])).toBe('⚡ Single Tool');
    expect(text(paths[2])).toBe('📦 Offline Packets');
    expect(text(host)).not.toContain(INTRO);
    expect(text(host)).not.toContain(CARD_LINE);
    // AlloBot keeps its field and its button. The long label is kept for a screen reader; the prompts take one row.
    const label = $('label[for="lesson-map-bot-input"]');
    expect(label.className).toBe('sr-only');
    expect(text(label)).toContain(BOT_LABEL);
    expect($('#lesson-map-bot-input')).not.toBeNull();
    expect($('[data-lesson-map-bot-submit]')).not.toBeNull();
    expect($('[data-lesson-map-bot-prompts]').getAttribute('data-lesson-map-one-row')).toBe('true');
    expect($$('[data-lesson-map-bot-prompt-chip]').length).toBeGreaterThanOrEqual(2);
    // The steps follow.
    expect($$('h3').map(text).filter((title) => /^Step \d/.test(title)).length).toBeGreaterThanOrEqual(3);
  });

  it('the count of built resources shows on the folded path button', () => {
    open({ inputText: SOURCE, history: HISTORY });
    expect(text($('[data-lesson-map-start] > [data-lesson-map-branch="lesson"]'))).toBe('🧩 Connected Lesson 2 ready');
  });

  it('"Show start options" opens the full cards, and "Hide start options" folds them again', () => {
    open({ inputText: SOURCE });
    const toggle = () => $('[data-lesson-map-start-toggle]');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(text(toggle())).toBe('Show start options ▾');
    press('[data-lesson-map-start-toggle]');
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('full');
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(text(toggle())).toBe('Hide start options ▴');
    expect(text(host)).toContain(INTRO);
    expect(text($('[data-lesson-map-branch="lesson"]'))).toContain(CARD_LINE);
    expect($('label[for="lesson-map-bot-input"]').className).not.toContain('sr-only');
    expect($('[data-lesson-map-bot-prompts]').hasAttribute('data-lesson-map-one-row')).toBe(false);
    press('[data-lesson-map-start-toggle]');
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('compact');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('a folded path button still changes path, and the other paths are not folded', () => {
    open({ inputText: SOURCE });
    press('[data-lesson-map-start] > [data-lesson-map-branch="grab"]');
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('full');
    expect($('[data-lesson-map-branch="grab"]').getAttribute('aria-pressed')).toBe('true');
    expect($('[data-lesson-map-start-toggle]')).toBeNull();
    press('[data-lesson-map-branch="lesson"]');
    expect($('[data-lesson-map-start]').getAttribute('data-lesson-map-start')).toBe('compact');
  });
});

describe('sizes', () => {
  it('nothing in the map is set under 12px, and a folded prompt row scrolls sideways', () => {
    open({ inputText: SOURCE });
    const css = document.getElementById('allo-lesson-map-css').textContent;
    expect(css).toContain('[data-lesson-map="true"] .text-\\[9px\\],[data-lesson-map="true"] .text-\\[10px\\],[data-lesson-map="true"] .text-\\[11px\\]{font-size:0.75rem;line-height:1rem}');
    expect(css).toContain('[data-lesson-map="true"] [data-lesson-map-one-row="true"]{flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px}');
    // The rule is scoped to the map, which is the root of what is drawn.
    expect($('[data-lesson-map="true"]')).not.toBeNull();
    // No size under 12px is written into the styles the map adds.
    expect(css).not.toMatch(/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/);
  });

  // 2026-12-13: the 44px touch-target pass made these chips min-h-11; this test still asked for the earlier 36px.
  it('the quick level and language chips are 44px tall', () => {
    open({ inputText: SOURCE });
    const chips = [...$$('[data-lesson-map-grade-chip]'), ...$$('[data-lesson-map-lang-chip]')];
    expect(chips.length).toBeGreaterThanOrEqual(5);
    for (const chip of chips) {
      expect(chip.className, chip.textContent).toContain('min-h-11');
      expect(chip.className, chip.textContent).not.toMatch(/min-h-(?:7|9)\b/);
    }
    // Nothing in the source is left at the old 28px height (the AlloBot length presets were the last).
    const source = readFileSync('view_lesson_map_source.jsx', 'utf8');
    const small = source.split('\n').filter((line) => /\bmin-h-7\b/.test(line));
    expect(small).toHaveLength(0);
  });
});

describe('on a phone, buttons wrap under their text instead of sitting on it', () => {
  it('the header, the Built bar and the "words ready" strip give their text block a floor of 200px', () => {
    open({ inputText: SOURCE, sourceTopic: 'Photosynthesis', history: HISTORY });
    const floor = (node) => node.className.split(/\s+/).includes('min-w-[200px]') && node.className.split(/\s+/).includes('flex-1') && !node.className.split(/\s+/).includes('min-w-0');
    // The header: the block that holds the title, beside View latest / Open Full Workspace.
    const titleBlock = $('h2').parentElement.parentElement;
    expect(floor(titleBlock)).toBe(true);
    expect(titleBlock.nextElementSibling.querySelector('[data-lesson-map-view-latest]')).not.toBeNull();
    // The Built bar: the chips, beside Preview & manage / Print / Share.
    const chips = $('[data-lesson-map-built-shelf] [data-lesson-map-shelf-open]').parentElement;
    expect(floor(chips)).toBe(true);
    // Step 1: the summary, beside Preview text / Start new.
    const summary = $('.lm-ready-banner').firstElementChild;
    expect(text(summary)).toContain('words ready');
    expect(floor(summary)).toBe(true);
    // The level pill in that summary stays on one line.
    expect(readFileSync('view_lesson_map_source.jsx', 'utf8')).toMatch(/data-lesson-map-reading-level[\s\S]{0,260}className="lm-pill ml-2 whitespace-nowrap /);
  });
});

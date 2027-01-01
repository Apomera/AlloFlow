import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Lesson Map names, 2026-12-10 (view_lesson_map_source.jsx, ui_strings.js, README.md). One name for each thing:
// - The plan AlloBot drafts is the "Blueprint". Its panel was titled "AI Lesson Plan & Shared Focus" while its mode
//   button and every button inside it said Blueprint, and "Lesson Plan" is also box 6, a different thing.
// - What the Blueprint carries through the resources is the "Shared Focus". Its banner said "Shared Lesson Focus", its
//   hint "Blueprint thread" and the panel "Golden Thread". Golden Thread is the name the rest of the app uses, so the
//   panel's title says once, in its tooltip, that the two are the same.
// - Step 4 is "Deliver" on the stepper, in the rail and in the manual. Its heading now leads with that name.

const require = createRequire(import.meta.url);
const SOURCE = 'Photosynthesis is how plants turn sunlight and water into glucose and oxygen inside their leaves.';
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
  localStorage.clear();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  const all = { inputText: SOURCE, aiTextAvailable: true, callGemini: vi.fn(), addToast: vi.fn(), ...props };
  act(() => { root.render(React.createElement(LM, all)); });
  return all;
}
const $ = (selector) => host.querySelector(selector);
const text = (node) => node.textContent.replace(/\s+/g, ' ').trim();

describe('one name for each thing on the Lesson Map', () => {
  it('the plan is the Blueprint: on its mode button, its panel title and its buttons', () => {
    open({ blueprint: { activeBlueprint: null, onCreateBlueprint: vi.fn(async () => ({ ok: true })) } });
    expect(text($('[data-lesson-map-mode="blueprint"]'))).toContain('AI Blueprint');
    // "Lesson Plan" is box 6, a resource, and nothing else. (The boxes give way to the panel in Blueprint mode.)
    expect(text($('[data-lesson-map-box="lesson-plan"]'))).toContain('Lesson Plan');
    act(() => $('[data-lesson-map-mode="blueprint"]').click());
    const panel = $('[data-lesson-map-blueprint-panel]');
    expect(text(panel)).toContain('✨ AI Blueprint & Shared Focus');
    expect(text($('[data-lesson-map-blueprint-create]'))).toBe('✨ Choose Tools & Draft Blueprint');
    expect(text(panel)).not.toContain('Lesson Plan');
    // The name the rest of the app uses for the Shared Focus is given once, as the title's tooltip.
    expect(text(panel)).not.toContain('Golden Thread');
    expect(panel.querySelector('[title="The Shared Focus is also called the Golden Thread."]')).not.toBeNull();
    expect(text(panel)).toContain('carry one Shared Focus (core concepts, anchor terms, and objective) through every generated resource');
  });

  it('what it carries is the Shared Focus: on its banner, its hint, its Clear button and the note after clearing', () => {
    const dna = { topic: 'Photosynthesis', concepts: ['light', 'glucose'], keyTerms: ['chlorophyll'] };
    const props = open({ blueprint: { activeBlueprint: { title: 'Draft', steps: [], lessonDNA: dna }, persistedLessonDNA: dna, onClearLessonDNA: vi.fn() } });
    const banner = $('[data-lesson-map-golden-thread]');
    expect(text(banner)).toContain('Shared Focus active');
    expect(text(banner)).toContain('inherit this Shared Focus so concepts and vocabulary stay consistent');
    expect(text($('[data-lesson-map-clear-golden-thread]'))).toBe('Clear Shared Focus');
    for (const old of ['Shared Lesson Focus', 'Blueprint thread', 'Golden Thread']) expect(text(banner), old).not.toContain(old);
    act(() => $('[data-lesson-map-clear-golden-thread]').click());
    expect(props.addToast.mock.calls.some(call => call[0] === 'Cleared the Shared Focus.')).toBe(true);
  });

  it('Step 4 is Deliver on the stepper and at the head of its section', () => {
    open({ history: [{ id: 'r1', type: 'glossary', title: 'Vocabulary', data: [{ term: 'chlorophyll', def: 'Green pigment' }] }] });
    const deliver = $('.lm-steps button:nth-of-type(4)');
    expect(deliver.getAttribute('aria-label')).toBe('4. Deliver');
    expect(text(deliver.querySelector('.lm-step-mark'))).toBe('4');
    expect(text(deliver.querySelector('span:last-child'))).toBe('Deliver');
    expect(text($('[data-lesson-map-step="4"] h3'))).toBe('Step 4: Deliver — share, print, or translate');
    // The app reads the heading from the strings file: the same words there, in the file split from it, and in their copies.
    for (const file of ['ui_strings.js', 'ui_strings_core.js', 'desktop/web-app/public/ui_strings.js', 'desktop/web-app/public/ui_strings_core.js']) {
      const source = readFileSync(file, 'utf8');
      expect(source, file).toContain('"step4_title": "Step 4: Deliver — share, print, or translate"');
      expect(source, file).toContain('"crumb_4": "4. Deliver"');
    }
  });

  it('the README uses the same name for the Blueprint', () => {
    const readme = readFileSync('README.md', 'utf8');
    expect(readme).toContain('**AI Blueprint & Shared Focus**');
    expect(readme).not.toContain('AI Lesson Plan & Shared Focus');
  });
});

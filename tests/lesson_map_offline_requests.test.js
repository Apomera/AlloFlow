import { beforeAll, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

let plan;
beforeAll(() => {
  window.React = createRequire(import.meta.url)('../desktop/web-app/node_modules/react');
  loadAlloModule('utils_pure_module.js');
  // Exercise the private offline fallback in the delivered module without a live AI request.
  const code = readFileSync('view_lesson_map_module.js', 'utf8');
  const expose = code.replace('function parseLocalLessonMapGoal(', 'capture(parseLocalLessonMapGoal);function parseLocalLessonMapGoal(');
  new Function('capture', expose)(fn => { plan = fn; });
});

it.each([
  ['Make a summative test', 'summative'],
  ['Create a summative assessment', 'summative'],
  ['Summative quiz, please!', 'summative'],
  ['Create a formative quiz', 'formative'],
  ['Make a pre check', 'pre-check'],
  ['Make a pre-check', 'pre-check'],
  ['Create a PRE‑CHECK.', 'pre-check'],
  ['Create a student voice poll', 'poll'],
  ['Create a student-voice poll', 'poll'],
  ['Create a class poll', 'poll'],
  ['Create a spaced review', 'review'],
])('maps %s to the requested assessment mode', (query, quizMode) => {
  expect(plan(query, true)).toMatchObject({ boxes: ['quiz'], subtypes: { quizMode } });
});

it.each([
  ['Run a source check', ['analysis']],
  ['Source-check and a quiz', ['analysis', 'quiz']],
  ['Give me a check for understanding', ['quiz']],
  ['Make a quiz without a glossary', ['quiz']],
  ['Make an exit ticket, no glossary', ['quiz']],
  ['Make a quiz, but don’t include a glossary', ['quiz']],
  ['Create a glossary without a quiz', ['glossary']],
  ['Make a quiz, no glossary or timeline', ['quiz']],
  ['Make a quiz and a glossary, but skip the glossary', ['quiz']],
  ['Make a quiz without a glossary, but add a timeline', ['quiz', 'timeline']],
  ['Create a quiz and a glossary', ['glossary', 'quiz']],
])('selects only the requested tools for %s', (query, expected) => {
  const result = plan(query, true);
  expect([...result.boxes].sort()).toEqual(expected);
  expect(result.buildMode).toBe(expected.length > 1 ? 'pack' : 'step');
});

it('preserves topics and supplied vocabulary while interpreting exclusions', () => {
  expect(plan('Make a quiz about plants without water', false).topic).toBe('plants without water');
  expect(plan('Make a quiz about plants without a glossary', false).topic).toBe('plants');
  expect(plan('Glossary: no quiz, without a test, light', false).grabPrompt).toBe('no quiz, without a test, light');
});

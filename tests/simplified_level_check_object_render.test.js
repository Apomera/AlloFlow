// The teacher's reading-level panel survives a wrongly-shaped rubric reason (2026-09-15).
//
// The level check asks the model to rate the text on several dimensions and explain each rating.
// view_simplified_source.jsx maps generatedContent.levelCheck.rubric and printed `data.reason`
// straight as a React child. A model returning {reason: {...}} or a nested explanation object
// would throw "Objects are not valid as a React child" and the boundary would replace the panel.
//
// The static gate proves the guard exists; this proves it behaves, under real react-dom, using
// the helper lifted out of the shipped source.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const source = readFileSync(resolve(process.cwd(), 'view_simplified_source.jsx'), 'utf8');

const helperStart = source.indexOf('function simplifiedAiText(value) {');
const helperEnd = source.indexOf('\n  }', helperStart);
if (helperStart < 0 || helperEnd < 0) throw new Error('simplifiedAiText not found in view_simplified_source.jsx');
const helperSource = source.slice(helperStart, helperEnd + 4);

let React;
let ReactDOMClient;
let act;
let host;
let root;
let simplifiedAiText;
const realConsoleError = console.error;

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  global.IS_REACT_ACT_ENVIRONMENT = true;
  simplifiedAiText = new Function(helperSource + '\nreturn simplifiedAiText;')();
});

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  host = null;
  console.error = realConsoleError;
});

const mount = (element) => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  act(() => root.render(element));
};

// The rubric row as the source renders it: a numeric score drives the bar, the reason is text.
const RubricRow = ({ entries }) => React.createElement(
  'div',
  null,
  Object.entries(entries).map(([key, data]) => React.createElement(
    'div',
    { key },
    React.createElement('span', null, key),
    React.createElement('p', null, simplifiedAiText(data.reason)),
  )),
);

describe('the compiled adapted-text grade scale', () => {
  const show = rubric => {
    const code = readFileSync('view_simplified_module.js', 'utf8');
    const from = code.indexOf('function SimplifiedReadingRubric(');
    const end = code.indexOf('function _ensureSimplifiedViewA11yCss(', from);
    expect(from).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(from);
    const Component = new Function('React', 'simplifiedAiText', code.slice(from, end) + '\nreturn SimplifiedReadingRubric;')(React, simplifiedAiText);
    const viewText = (key, fallback, values) => fallback.replace(/\{(\w+)\}/g, (_, name) => values[name]);
    mount(React.createElement(Component, { rubric, grade:'5th Grade', viewText }));
  };

  it('draws a point when the distance is zero and includes both edges of the target band', () => {
    show({ vocabulary: {score:'0',reason:{text:'The term is explained.'}}, sentenceStructure:{score:-1}, conceptDensity:{score:1} });
    expect(host.textContent).toContain('0 matches 5th Grade.');
    expect(host.textContent).toContain('−1 to +1 are on target');
    expect(host.textContent).toContain('Vocabulary On target · 0');
    expect(host.textContent).toContain('The term is explained.');
    expect(host.querySelectorAll('[data-rubric-fit="within"]')).toHaveLength(3);
    expect([...host.querySelectorAll('[data-rubric-marker]')].map(m=>m.style.left)).toEqual(['50%','40%','60%']);
  });

  it('describes both directions in words and only plots finite scores on the scale', () => {
    show({ vocabulary:{score:-5}, sentenceStructure:{score:'+5'}, conceptDensity:{score:6,reason:'Check the comparison.'} });
    expect(host.textContent).toContain('Easier · -5');
    expect(host.textContent).toContain('Harder · +5');
    expect(host.textContent).toContain('Concept density Not assessed');
    expect(host.textContent).toContain('Check the comparison.');
    expect([...host.querySelectorAll('[data-rubric-marker]')].map(m=>m.style.left)).toEqual(['0%','100%']);
  });

  it('shows no axis, target message or dots when every value is missing', () => {
    show({ vocabulary: null, sentenceStructure: {score:''}, conceptDensity: {score:false} });
    expect(host.querySelectorAll('[data-rubric-fit="missing"]')).toHaveLength(3);
    expect(host.querySelector('[data-rubric-scale],[data-rubric-track],[data-rubric-axis]')).toBeNull();
  });
});

describe('simplifiedAiText', () => {
  it('passes a normal reason through unchanged', () => {
    expect(simplifiedAiText('Sentences are short and concrete.')).toBe('Sentences are short and concrete.');
  });

  it('flattens the object shapes a model plausibly returns', () => {
    expect(simplifiedAiText({ reason: 'Vocabulary is above grade level.' })).toBe('Vocabulary is above grade level.');
    expect(simplifiedAiText({ explanation: 'Long clauses.' })).toBe('Long clauses.');
    expect(simplifiedAiText({ text: 'Dense noun phrases.' })).toBe('Dense noun phrases.');
  });

  it('renders nothing for a shape it cannot read', () => {
    for (const value of [null, undefined, {}, { weight: 2 }, ['a'], { reason: '   ' }]) {
      expect(simplifiedAiText(value), JSON.stringify(value)).toBe('');
    }
  });
});

describe('the level-check panel survives a bad rubric under real react-dom', () => {
  it('routes the reason through the guard in the shipped source', () => {
    expect(source).toContain('{simplifiedAiText(data.reason)}');
    expect(source).not.toContain('italic">{data.reason}</p>');
  });

  it('renders the normal case', () => {
    const rubric = { sentenceLength: { score: 1, reason: 'Sentences are short.' } };
    expect(() => mount(React.createElement(RubricRow, { entries: rubric }))).not.toThrow();
    expect(host.textContent).toContain('Sentences are short.');
  });

  it('renders an object-shaped reason as text instead of crashing the panel', () => {
    const rubric = {
      sentenceLength: { score: 1, reason: { reason: 'Sentences run long.', severity: 'high' } },
      vocabulary: { score: -2, reason: 'Words are familiar.' },
    };
    expect(() => mount(React.createElement(RubricRow, { entries: rubric }))).not.toThrow();
    expect(host.textContent).toContain('Sentences run long.');
    expect(host.textContent).toContain('Words are familiar.');
    expect(host.textContent).not.toContain('[object Object]');
  });

  it('keeps the other dimensions when one reason is unreadable', () => {
    const rubric = {
      sentenceLength: { score: 0, reason: { weight: 3 } },
      vocabulary: { score: -1, reason: 'Words are familiar.' },
    };
    expect(() => mount(React.createElement(RubricRow, { entries: rubric }))).not.toThrow();
    expect(host.textContent).toContain('Words are familiar.');
    expect(host.textContent).toContain('sentenceLength');
  });

  it('control: the same rubric without the guard does crash React', () => {
    console.error = () => {};
    const Unguarded = ({ entries }) => React.createElement(
      'div',
      null,
      Object.entries(entries).map(([key, data]) => React.createElement('p', { key }, data.reason)),
    );
    expect(() => mount(React.createElement(Unguarded, { entries: { a: { reason: { reason: 'x' } } } })))
      .toThrow(/Objects are not valid as a React child/);
  });
});

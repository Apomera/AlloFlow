import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

const dispatcherModulePath = resolve(process.cwd(), 'generate_dispatcher_module.js');
const genHelpersModulePath = resolve(process.cwd(), 'generation_helpers_module.js');
const dispatcherCode = readFileSync(dispatcherModulePath, 'utf8');
const genHelpersCode = readFileSync(genHelpersModulePath, 'utf8');

function loadGenDispatcherExports() {
  const sandbox = {
    window: { AlloModules: {} },
    console: { log() {}, warn() {}, error() {}, debug() {} },
    setTimeout,
    clearTimeout,
    URL,
  };
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox.window;
  vm.runInNewContext(dispatcherCode, sandbox, { filename: 'generate_dispatcher_module.js' });
  return sandbox.window.AlloModules.GenDispatcher;
}

describe('computeAdaptationSourceFidelity', () => {
  const { computeAdaptationSourceFidelity } = loadGenDispatcherExports();

  it('marks a faithful adaptation as grounded with zero flags', () => {
    const source = 'In 1776, leaders in Philadelphia signed the declaration. Over 56 delegates supported the 13 colonies.';
    const adapted = 'In 1776, leaders in Philadelphia signed the declaration. More than 56 delegates backed the 13 colonies.';
    const res = computeAdaptationSourceFidelity(source, adapted, { textFormat: 'Standard Text', sameLanguage: true });
    expect(res.status).toBe('grounded');
    expect(res.flags).toEqual([]);
    expect(res.novelNumbers).toEqual([]);
    expect(res.missingNumbers).toEqual([]);
    expect(res.keyTermOverlap).toBeGreaterThanOrEqual(0.5);
  });

  it('flags invented numbers (spurious generation) and dropped numbers', () => {
    const source = 'The experiment ran for 14 days at 22 degrees and measured 85% germination.';
    const adapted = 'The experiment ran for 30 days and showed 99% germination in plants.';
    const res = computeAdaptationSourceFidelity(source, adapted, { textFormat: 'Standard Text', sameLanguage: true });
    expect(res.status).toBe('review-recommended');
    expect(res.flags).toContain('novel-numbers');
    expect(res.novelNumbers).toEqual(expect.arrayContaining(['30', '99%']));
    expect(res.flags).toContain('missing-numbers');
  });

  it('flags novel mid-sentence entities in Standard Text but allows them in Narrative Story', () => {
    const source = 'Plants use sunlight to make food inside green leaves during photosynthesis.';
    const adapted = 'Inside green leaves, plants use sunlight during photosynthesis, as Professor Martinez explained to Clara Benson.';
    const stdRes = computeAdaptationSourceFidelity(source, adapted, { textFormat: 'Standard Text', sameLanguage: true });
    expect(stdRes.flags).toContain('novel-entities');
    expect(stdRes.novelEntities.length).toBeGreaterThanOrEqual(2);

    const storyRes = computeAdaptationSourceFidelity(source, adapted, { textFormat: 'Narrative Story', sameLanguage: true });
    expect(storyRes.flags).not.toContain('novel-entities');
  });

  it('returns unavailable for cross-language or empty inputs', () => {
    expect(computeAdaptationSourceFidelity('Hello world', 'Hola mundo', { sameLanguage: false }))
      .toMatchObject({ status: 'unavailable', reason: 'cross-language' });
    expect(computeAdaptationSourceFidelity('', 'Some text'))
      .toMatchObject({ status: 'unavailable', reason: 'empty-input' });
  });
});

describe('UDL prompt enhancements in built modules', () => {
  it('includes source grounding and local-model constraints in generate_dispatcher_module.js', () => {
    expect(dispatcherCode).toContain('SOURCE GROUNDING (REQUIRED):');
    expect(dispatcherCode).toContain('LOCAL-MODEL CONSTRAINT:');
    expect(dispatcherCode).toContain('computeAdaptationSourceFidelity(textWithoutRefs, fullTargetText');
  });

  it('includes representation diversity guidance for glossary example sentences', () => {
    expect(dispatcherCode).toContain('vary contexts and sentence structures across terms');
  });

  it('includes representation diversity and symbol disambiguation in generation_helpers_module.js', () => {
    expect(genHelpersCode).toContain('REPRESENTATION DIVERSITY:');
    expect(genHelpersCode).toContain('SYMBOL & NOTATION DISAMBIGUATION:');
    expect(genHelpersCode).toContain('at least two distinct representations');
  });
});

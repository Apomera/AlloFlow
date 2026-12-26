import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { sliceBetween, indexOfOrThrow } from './helpers/anchored_slice.js';

// Glossary review fixes (2026-09-27). Env vars swap in scratch copies so the
// suite can be mutation-checked against pre-fix code.
const read = (envName, file) => fs.readFileSync(path.resolve(process.cwd(), process.env[envName] || file), 'utf8');
const HELPERS = read('FIX0927_GLOS_HELPERS', 'glossary_helpers_module.js');
const PHASE_N = read('FIX0927_GLOS_PHASEN', 'phase_n_misc_helpers_module.js');
const VIEW = read('FIX0927_GLOS_VIEW', 'view_glossary_module.js');
const DISPATCH = read('FIX0927_GLOS_DISPATCH', 'generate_dispatcher_source.jsx');
const ANTI = read('FIX0927_GLOS_ANTI', 'AlloFlowANTI.txt');
const UI = JSON.parse(fs.readFileSync('ui_strings.js', 'utf8'));
const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');
const noop = () => {};
let GH, PhaseN, Dispatcher, glossaryBranch;

const memoStart = indexOfOrThrow(ANTI, '  const latestGlossary = React.useMemo(', { file: 'AlloFlowANTI.txt' });
const helperStart = ANTI.indexOf('  const _findRelatedHistoryItem =');
const regionStart = helperStart !== -1 && helperStart < memoStart ? helperStart : memoStart;
const regionEnd = indexOfOrThrow(ANTI, '  const isClozeComplete', { file: 'AlloFlowANTI.txt', from: memoStart });
const memoRegion = ANTI.slice(regionStart, regionEnd);
const hostLatestGlossary = (history, generatedContent) => new Function('React', 'history', 'generatedContent', 'warnLog',
  memoRegion + '\nreturn latestGlossary;')({ useMemo: fn => fn() }, history, generatedContent, noop);
const hostResolver = () => new Function(memoRegion.slice(0, indexOfOrThrow(memoRegion, '  const latestGlossary', { file: 'AlloFlowANTI.txt' })) + '\nreturn typeof _findRelatedHistoryItem === "function" ? _findRelatedHistoryItem : null;')();

beforeAll(() => {
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  ['GlossaryHelpersModule', 'GlossaryHelpers', 'PhaseNHelpersModule', 'PhaseNHelpers', 'GlossaryView', 'ViewGlossaryModule'].forEach(key => delete window.AlloModules[key]);
  new Function(HELPERS)();
  new Function(PHASE_N)();
  new Function(VIEW)();
  (0, eval)('(function(){\n' + DISPATCH + '\n})()');
  GH = window.AlloModules.GlossaryHelpers;
  PhaseN = window.AlloModules.PhaseNHelpers;
  Dispatcher = window.AlloModules.GenDispatcher;
  const ast = require('@babel/parser').parse(DISPATCH, { sourceType: 'script', plugins: ['jsx'] });
  require('@babel/traverse').default(ast, {
    IfStatement(p) {
      const test = p.node.test;
      if (test.type !== 'BinaryExpression' || test.left.name !== 'type' || test.right.value !== 'glossary' || p.node.consequent.type !== 'BlockStatement') return;
      const body = DISPATCH.slice(p.node.consequent.start + 1, p.node.consequent.end - 1);
      if (body.includes('glossaryTier2Count')) glossaryBranch = body;
    }
  });
  if (!GH || !PhaseN || !window.AlloModules.GlossaryView || !glossaryBranch) throw new Error('glossary modules or branch missing');
});
const cleanups = [];
afterEach(() => { cleanups.splice(0).reverse().forEach(fn => fn()); delete window.__alloPrepareGlossaryAudio; vi.restoreAllMocks(); });

// Two units, each with a reading, an analysis and a glossary. Unit B is newer.
const glossA = { id: 'g-a', type: 'glossary', unitId: 'unit-a', sourceFamilyId: 'fam-a', data: [{ term: 'Erosion', def: 'Wearing away.', tier: 'Domain-Specific', translations: { Spanish: 'Erosion: Desgaste.' } }] };
const glossB = { id: 'g-b', type: 'glossary', unitId: 'unit-b', sourceFamilyId: 'fam-b', data: [{ term: 'Orbit', def: 'A path around.', tier: 'Domain-Specific' }] };
const textA = { id: 't-a', type: 'simplified', unitId: 'unit-a', sourceFamilyId: 'fam-a', data: 'Erosion shapes land.' };
const anaA = { id: 'a-a', type: 'analysis', unitId: 'unit-a', sourceFamilyId: 'fam-a', data: { originalText: 'Text A' } };
const anaB = { id: 'a-b', type: 'analysis', unitId: 'unit-b', sourceFamilyId: 'fam-b', data: { originalText: 'Text B' } };
const HISTORY = [anaA, textA, glossA, anaB, glossB];
const CASES = [
  ['a unit-A reading gets the unit-A glossary', HISTORY, 'glossary', textA, 'g-a'],
  ['an open glossary resolves to itself', HISTORY, 'glossary', { ...glossA }, 'g-a'],
  ['the same source family wins across units', [glossA, glossB], 'glossary', { id: 'x', type: 'simplified', unitId: 'unit-c', sourceFamilyId: 'fam-a' }, 'g-a'],
  ['a unit glossary without family data still matches the unit', [{ ...glossA, sourceFamilyId: null }, glossB], 'glossary', { id: 'x', type: 'quiz', unitId: 'unit-a' }, 'g-a'],
  ['config-only unit ids count', [{ ...glossA, unitId: undefined, config: { unitId: 'unit-a' } }, glossB], 'glossary', { id: 'x', type: 'quiz', config: { unitId: 'unit-a' } }, 'g-a'],
  ['a unit with no glossary borrows none (fix1025)', HISTORY, 'glossary', { id: 'x', type: 'quiz', unitId: 'unit-z' }, undefined],
  ['no active resource keeps the newest', HISTORY, 'glossary', null, 'g-b'],
  ['a resource with no unit or family keeps the newest', HISTORY, 'glossary', { id: 'x', type: 'simplified', data: 'Plain text.' }, 'g-b'],
  ['an uncategorized unit counts as no unit', HISTORY, 'glossary', { id: 'x', type: 'quiz', unitId: 'uncategorized' }, 'g-b'],
  ['unit-less glossaries still serve unit-less readings', [{ ...glossA, unitId: undefined, sourceFamilyId: undefined }], 'glossary', { id: 'x', type: 'simplified' }, 'g-a'],
  ['a glossary resolves its own analysis', HISTORY, 'analysis', glossA, 'a-a'],
];

describe('G1: companions resolve to the active unit and source', () => {
  it.each(CASES)('GlossaryHelpers: %s', (_, history, type, active, expected) => {
    expect(typeof GH.findRelatedHistoryItem).toBe('function');
    expect(GH.findRelatedHistoryItem(history, type, active)?.id).toBe(expected);
  });
  it.each(CASES)('host resolver matches the module: %s', (name, history, type, active, expected) => {
    const resolve = hostResolver();
    expect(typeof resolve).toBe('function');
    expect(resolve(history, type, active)?.id).toBe(expected);
  });
  it('host latestGlossary feeds a unit-A reading the unit-A terms (cloze, highlighting)', () => {
    expect(hostLatestGlossary(HISTORY, textA).map(item => item.term)).toEqual(['Erosion']);
    expect(hostLatestGlossary(HISTORY, null).map(item => item.term)).toEqual(['Orbit']);
  });

  function quickAddDeps(overrides = {}) {
    const history = [...HISTORY];
    const deps = {
      generatedContent: textA, history, gradeLevel: '5th Grade', selectedLanguages: [], useEmojis: false,
      callGemini: vi.fn(async () => JSON.stringify({ term: 'Sediment', def: 'Bits of rock.', tier: 'Domain-Specific', translations: { Spanish: 'Sedimento: Trozos de roca.' } })),
      cleanJson: s => s, callImagen: vi.fn(async () => null), callGeminiImageEdit: noop, autoRemoveWords: false,
      glossaryImageStyle: '', universalImageStyle: '', setIsAddingTerm: noop, setNewGlossaryTerm: noop, addToast: noop, t: k => k, warnLog: noop,
      setGeneratedContent: noop, setHistory: vi.fn(update => { deps.nextHistory = update(history); }), ...overrides,
    };
    return deps;
  }
  it('Quick Add from a unit-A reading adds to the unit-A glossary with its Spanish column', async () => {
    const deps = quickAddDeps();
    expect(await PhaseN.handleQuickAddGlossary('sediment', false, deps)).toBe(true);
    const updatedA = deps.nextHistory.find(item => item.id === 'g-a');
    const updatedB = deps.nextHistory.find(item => item.id === 'g-b');
    expect(updatedA.data.map(item => item.term)).toEqual(['Erosion', 'Sediment']);
    expect(updatedB.data).toHaveLength(1);
    expect(deps.callGemini.mock.calls[0][0]).toContain('Provide translations into: Spanish');
  });
});

function mount(overrides = {}) {
  const container = document.createElement('div'); document.body.append(container);
  const root = ReactDOMClient.createRoot(container);
  const props = glossaryMediaProps(overrides);
  props.filteredGlossaryData = props.generatedContent.data.map((item, index) => ({ ...item, _originalIdx: index }));
  act(() => root.render(React.createElement(window.AlloModules.GlossaryView, props)));
  cleanups.push(() => { act(() => root.unmount()); container.remove(); });
  return container;
}
async function openTeacherTools(c) {
  await act(async () => c.querySelector('[data-glossary-tools-toggle]').click());
  const more = c.querySelector('[aria-controls="glossary-teacher-tools"]');
  expect(more.textContent).toContain('More tools');
  await act(async () => more.click());
}

const spanishGlossary = { id: 'g-es', type: 'glossary', language: 'English', data: [{ entryId: 'e1', term: 'Erosion', def: 'Wearing away of land.', tier: 'Academic', translations: { Spanish: 'Erosion: Desgaste de la tierra.' } }] };

describe('G2: language tools follow the glossary translation columns', () => {
  it('offers language flashcards and export for a Spanish column with no language chips', async () => {
    const launchInteractiveFlashcards = vi.fn(), setFlashcardLang = vi.fn();
    const c = mount({ generatedContent: spanishGlossary, selectedLanguages: [], displayLanguages: ['Spanish'], launchInteractiveFlashcards, setFlashcardLang });
    const launch = c.querySelector('[data-help-key="glossary_language_flashcards"]');
    expect(launch).toBeTruthy();
    await act(async () => launch.click());
    expect(launchInteractiveFlashcards).toHaveBeenCalledWith('language');
    expect(setFlashcardLang).toHaveBeenLastCalledWith('Spanish');
    await act(async () => c.querySelector('[data-glossary-export-toggle]').click());
    expect(c.querySelector('[data-help-key="glossary_export_language"]').closest('[hidden]')).toBeNull();
  });
  it('prepares Spanish translation audio even when the chips list is empty', async () => {
    window.__alloPrepareGlossaryAudio = vi.fn(async () => ({ ok: true, ready: 3, total: 3 }));
    const c = mount({ generatedContent: spanishGlossary, selectedLanguages: [], displayLanguages: ['Spanish'] });
    await openTeacherTools(c);
    // 900752ce7 (2026-10-16) names the scope select "Audio to prepare" (glossary.audio_scope).
    const scope = c.querySelector('select[aria-label="Audio to prepare"], select[aria-label="glossary.audio_scope"]');
    expect([...scope.options].map(o => o.value)).toContain('all');
    await act(async () => { scope.value = 'all'; scope.dispatchEvent(new Event('change', { bubbles: true })); });
    await act(async () => c.querySelector('[data-help-key="glossary_prepare_audio"], button[aria-label="common.download_audio"]').click());
    expect(window.__alloPrepareGlossaryAudio.mock.calls[0][0].languages).toEqual(['Spanish']);
  });
});

describe('G1: health check in the view scores against the related analysis', () => {
  it('sends the unit-A analysis text for a unit-A glossary', async () => {
    window.__alloResolveAiCapability = () => ({ text: true });
    const runGlossaryHealthCheck = vi.fn();
    const c = mount({ generatedContent: { ...glossA, data: [{ ...glossA.data[0], entryId: 'e' }] }, history: HISTORY, runGlossaryHealthCheck });
    await openTeacherTools(c);
    // Named "Run health check" since 2026-10-19 (it read "Check Answer").
    await act(async () => [...c.querySelectorAll('button')].find(b => b.textContent.trim() === 'Run health check').click());
    expect(runGlossaryHealthCheck).toHaveBeenCalledTimes(1);
    expect(runGlossaryHealthCheck.mock.calls[0][1]).toBe('Text A');
    delete window.__alloResolveAiCapability;
  });
});

describe('G4: glossary names and student strings', () => {
  const lookup = key => { const value = key.split('.').reduce((o, part) => (o && typeof o === 'object' ? o[part] : undefined), UI); return typeof value === 'string' ? value : undefined; };
  it('names each edit-row checkbox after its term', () => {
    const c = mount({ t: lookup, isEditingGlossary: true });
    const boxes = [...c.querySelectorAll('tbody input[type="checkbox"]')].map(el => el.getAttribute('aria-label'));
    expect(boxes).toEqual(['Include Leaf']);
    expect(c.innerHTML).not.toContain('Toggle is selected');
    expect(c.querySelector('thead input[type="checkbox"]').getAttribute('aria-label')).toBe('Include all terms');
  });
  it('routes the tier label and read-aloud names through the translation helper', () => {
    const es = { 'glossary.label_tier3': 'De la materia', 'glossary.read_term_aria': 'Leer el termino: {term}', 'glossary.read_definition_aria': 'Leer la definicion de {term}' };
    // The vocabulary type is a teacher label (2026-12-10); students do not see it.
    expect(mount({ t: key => es[key] || key }).querySelector('[data-glossary-tier-label]').textContent).toBe('De la materia');
    const c = mount({ t: key => es[key], isTeacherMode: false });
    expect(c.textContent).not.toContain('De la materia');
    expect(c.querySelector('[aria-label="Leer el termino: Leaf"]')).toBeTruthy();
    expect(c.querySelector('[aria-label="Leer la definicion de Leaf"]')).toBeTruthy();
  });
});

describe('G3: cloud glossary output is normalized like the local path', () => {
  const cleanJson = s => String(s).replace(/```json|```/g, '').trim();
  async function runBranch(response, overrides = {}) {
    const GLOSSARY_IN_TEXT_RULES = new Function(DISPATCH.match(/const GLOSSARY_IN_TEXT_RULES = [^\n]+/)[0] + '; return GLOSSARY_IN_TEXT_RULES;')();
    // 2026-12-08: the branch also reads module-level one-liners (the JSON.parse reviver, whose absence the branch's own parse
    // catch swallows, and the language-name helpers). Run the real definitions, cut from the same source.
    const moduleLine = name => sliceBetween(DISPATCH, 'const ' + name + ' = ', '\n', { file: 'generate_dispatcher_source.jsx', label: name });
    const moduleLines = ['_GD_SAFE_JSON_REVIVER', '_generationLanguageName', '_isEnglishLanguageName'].map(moduleLine).join('\n') + '\n';
    // Its last step (quote language) reads handleGenerate's source-resolution locals: resolve the typed source with the real resolver.
    const _selectedSource = Dispatcher.resolveGenerationSource({ type: 'glossary', textOverride: 'Source.', inputText: '', history: [], config: {} });
    const scope = { GLOSSARY_IN_TEXT_RULES,
      glossaryImageReuseCache: { begin: () => ({ references: [], getOrCreate: async () => null }) }, textToProcess: 'Source.',
      glossaryImageStyle: '', universalImageStyle: '', autoRemoveWords: false, _generationProviderProfile: {}, glossaryTier2Count: 1, glossaryTier3Count: 1,
      addToast: noop, t: k => k, setIsProcessing: noop, configOverride: {}, glossaryDefinitionLevel: 'Same as Global Level', effectiveGrade: '5th Grade',
      leveledTextLanguage: 'English', selectedLanguages: [], _xlate: { enabled: false }, usesLocalTextBackend: false, includeEtymology: false,
      effCustomInstructions: '', useEmojis: false, standardsDirective: '', dokDirective: '', interestsDirective: '', differentiationContext: '',
      setGenerationStatus: noop, setGenerationTaskProgress: noop, callGemini: async () => response, cleanJson, effectiveLanguage: 'Spanish',
      debugLog: noop, warnLog: noop, callImagenWithSignal: async () => null, callGeminiImageEditWithSignal: async () => null, generationSignal: null,
      localExcerpt: s => s, assertLocalTaskSupported: noop, localSchemaArg: () => null,
      parseJsonLenient: (raw, fallback) => { try { return JSON.parse(cleanJson(raw)); } catch (_) { return fallback; } },
      unwrapArray: (v, keys) => Array.isArray(v) ? v : (keys.map(k => v && v[k]).find(Array.isArray) || []),
      normalizeGlossaryTerms: Dispatcher.normalizeGlossaryTerms, resolveGlossaryLanguagePlan: Dispatcher.resolveGlossaryLanguagePlan,
      stampNativeGlossaryTerms: Dispatcher.stampNativeGlossaryTerms, buildNativeGlossaryPrompt: Dispatcher.buildNativeGlossaryPrompt,
      _nativeLanguageDefaultsVersion: 0, _nativeAppLanguage: 'English', _effectiveLanguageList: ['Spanish'],
      // 2026-11-11: word-list seeds (7d9bda5674) read handleGenerate's _seed/_wordListStart; no seed here.
      _seed: null, _wordListStart: false,
      // 2026-11-23: the built-in dictionary glossary (no AI) reads these; off here.
      _builtInDictionaryGlossary: false, dictionaryGlossaryReport: null,
      // 2026-12-08: the "example sentence" glossary setting (host state, off here) and the source-resolution locals.
      includeExampleSentence: false, _selectedSource, _sourceSnapshot: _selectedSource.sourceSnapshot || null,
      _selectedReadingArtifact: _selectedSource.artifact || _selectedSource.item, usedSourceCompanion: false, ...overrides,
    };
    return new Function('scope', moduleLines + 'with (scope) { return (async () => { let content, metaInfo, glossaryLanguagePlan;\n' + glossaryBranch + '\nreturn { content, metaInfo }; })(); }')(scope);
  }
  it('accepts "definition" and "Tier 3", and unwraps a vocabulary wrapper', async () => {
    const out = await runBranch(JSON.stringify({ Vocabulary: [{ term: 'Erosion', definition: 'Wearing away of land.', tier: 'Tier 3', emoji: 'x' }, { term: 'Infer', def: 'Figure out.', tier: 'Tier 2' }] }));
    expect(out.content.map(({ term, def, tier }) => ({ term, def, tier }))).toEqual([
      { term: 'Erosion', def: 'Wearing away of land.', tier: 'Domain-Specific' },
      { term: 'Infer', def: 'Figure out.', tier: 'Academic' },
    ]);
    expect(out.content[0]).not.toHaveProperty('definition');
    const kept = await runBranch(JSON.stringify([{ term: 'Photo', definition: 'Light.', tier: 'Academic', roots: [{ root: 'photo' }], translations: { Spanish: 'Foto: Luz.' } }]));
    expect(kept.content[0]).toMatchObject({ def: 'Light.', roots: [{ root: 'photo' }], translations: { Spanish: 'Foto: Luz.' } });
  });
  it('rejects empty, unknown-wrapper or prose output with a retryable error', async () => {
    for (const response of ['{}', '{"note":"none"}', '[{"term":"","def":""}]', 'Here are the words you asked for.']) {
      await expect(runBranch(response)).rejects.toThrow(/Glossary/);
    }
  });
  it('local path uses the same normalizer', async () => {
    const out = await runBranch(JSON.stringify({ items: [{ term: 'Delta', definition: 'River mouth land.', tier: 'Subject-specific' }] }), { usesLocalTextBackend: true });
    expect(out.content).toEqual([{ term: 'Delta', def: 'River mouth land.', tier: 'Domain-Specific' }]);
  });
});

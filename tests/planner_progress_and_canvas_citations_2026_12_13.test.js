import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

let UtilsPure;
let LessonMapMod;
let AlloCommands;
let createContentEngine;
let WebSearchProvider;

beforeAll(() => {
  globalThis.React = React;
  window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('utils_pure_module.js');
  loadAlloModule('text_pipeline_helpers_module.js');
  loadAlloModule('ai_backend_module.js');
  loadAlloModule('view_lesson_map_module.js');
  loadAlloModule('allo_commands_module.js');
  loadAlloModule('udl_chat_module.js');
  window.__alloUtils = {
    ...window.AlloModules.TextPipelineHelpers,
    cleanJson: value => String(value || '').trim(),
    safeJsonParse: value => { try { return JSON.parse(value); } catch (_) { return null; } },
  };
  loadAlloModule('content_engine_module.js');

  UtilsPure = window.AlloModules.UtilsPure;
  LessonMapMod = window.AlloModules;
  AlloCommands = window.AlloModules.AlloCommands;
  createContentEngine = window.AlloModules.createContentEngine;
  WebSearchProvider = window.WebSearchProvider;
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('AlloBot Lesson Map planner parity & explicit teacher settings', () => {
  it('honors explicit teacher word count over AI grade default ("800 words" beats "1000")', () => {
    const query = '9th grade 800 words research with web search lesson on The Louvre';
    expect(UtilsPure.resolvePlannedSourceLength('1000', { gradeLevel: '9th Grade', userQuery: query })).toBe('800');
    expect(UtilsPure.resolvePlannedSourceLength('1000', { gradeLevel: '9th Grade', userQuery: '9th grade lesson on The Louvre' })).toBe('1000');

    const aiJson = JSON.stringify({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'The Louvre',
      sourceLength: '1000',
      sourceTone: 'Informative',
      gradeLevel: '9th Grade',
      language: 'English',
      interests: [],
      textFormat: null,
      buildMode: 'pack',
      boxes: ['simplified', 'quiz'],
      summary: 'Create an informative research lesson about The Louvre tailored for 9th grade.',
    });
    const plan = LessonMapMod.parseLessonMapIntent(aiJson, { userQuery: query });
    expect(plan.sourceLength).toBe('800');
    expect(plan.includeCitations).toBe(true);
    expect(plan.gradeLevel).toBe('9th Grade');
  });

  it('parses full manual parity fields (research off, DOK, translationMode, imageStyle, emojis) and avoids false glossary match on "800 words"', () => {
    const offPlan = LessonMapMod.parseLessonMapIntent({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'The Louvre',
      includeCitations: true,
      dokLevel: 'DOK 3',
      translationMode: 'off',
      universalImageStyle: 'watercolor',
      useEmojis: true,
      boxes: ['simplified'],
    }, { userQuery: '9th grade 800 words without web search lesson on The Louvre' });

    expect(offPlan.sourceLength).toBe('800');
    expect(offPlan.includeCitations).toBe(false);
    expect(offPlan.dokLevel).toBe('Level 3: Strategic Thinking');
    expect(offPlan.translationMode).toBe('off');
    expect(offPlan.universalImageStyle).toBe('watercolor');
    expect(offPlan.useEmojis).toBe(true);

    // Offline local parser: "800 words" must NOT falsely trigger glossary
    const lmSrc = readFileSync(resolve(process.cwd(), 'view_lesson_map_source.jsx'), 'utf8');
    expect(lmSrc).toContain('vocabCheckLow');
    expect(lmSrc).toContain('"mathSubject"');
    expect(lmSrc).toContain('"memoryAidStrategy"');
    expect(lmSrc).toContain('"appliedChallenge"');
    expect(lmSrc).toContain('"visualLayoutMode"');
    expect(lmSrc).toContain('"visualStyle"');
    expect(lmSrc).toContain('"conceptImageMode"');
  });

  it('supports voice refinement for word count, web search research, and DOK', () => {
    const base = {
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'The Louvre',
      gradeLevel: '9th Grade',
      sourceLength: '1000',
      includeCitations: false,
      boxes: ['simplified'],
      interests: [],
      summary: 'Draft',
    };
    const refined = LessonMapMod.applyLessonMapPlanVoiceRefinement(base, 'make it 600 words with web search and DOK 3', []);
    expect(refined).toBeTruthy();
    expect(refined.updatedPlan.sourceLength).toBe('600');
    expect(refined.updatedPlan.includeCitations).toBe(true);
    expect(refined.updatedPlan.dokLevel).toBe('Level 3: Strategic Thinking');
  });
});

describe('Collapsible and informative AlloCommandProgress widget', () => {
  it('shows live blueprint resource progress, counts remaining resources, and minimizes to a compact tab', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: { t: (_k, fb) => fb } }));
    });

    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:command-state', {
        detail: {
          commandId: 'run_lesson_blueprint',
          label: 'Generate the lesson plan',
          status: 'pending',
          narration: 'Generating the reviewed lesson plan...',
          startedAt: 1000,
          cancellable: true,
        },
      }));
    });

    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'bp-1',
          phase: 'generating',
          total: 6,
          currentIndex: 2,
          doneCount: 1,
          failedCount: 0,
          remainingCount: 5,
          currentTool: 'quiz',
          currentLabel: 'Quiz / Check',
          narration: 'Resource 2 of 6 (5 left): Quiz / Check',
          rows: [
            { uiId: 'r1', tool: 'analysis', label: 'Source Analysis', status: 'done' },
            { uiId: 'r2', tool: 'quiz', label: 'Quiz / Check', status: 'running' },
            { uiId: 'r3', tool: 'simplified', label: 'Adapted Reading', status: 'planned' },
            { uiId: 'r4', tool: 'glossary', label: 'Glossary', status: 'planned' },
            { uiId: 'r5', tool: 'outline', label: 'Visual Organizer', status: 'planned' },
            { uiId: 'r6', tool: 'lesson-plan', label: 'Lesson Plan', status: 'planned' },
          ],
        },
      }));
    });

    const section = container.querySelector('[data-allo-command-progress="true"]');
    expect(section).toBeTruthy();
    expect(section.className).toContain('bottom-16');
    expect(container.textContent).toContain('2/6');
    expect(container.textContent).toContain('5 left');
    expect(container.textContent).toContain('Resource 2 of 6 (5 left): Quiz / Check');
    expect(container.querySelector('[role="progressbar"]')?.getAttribute('aria-valuemax')).toBe('6');

    // Minimize into compact tab while pending
    const minBtn = container.querySelector('[data-allo-progress-toggle="minimize"]');
    expect(minBtn).toBeTruthy();
    await act(async () => { minBtn.click(); });

    const minimizedSection = container.querySelector('[data-allo-progress-minimized="true"]');
    expect(minimizedSection).toBeTruthy();
    expect(minimizedSection.textContent).toContain('2/6 · 5 left · Quiz / Check');

    // Expand back to full card
    const expandBtn = container.querySelector('[data-allo-progress-toggle="expand"]');
    expect(expandBtn).toBeTruthy();
    await act(async () => { expandBtn.click(); });
    expect(container.querySelector('[data-allo-progress-minimized="true"]')).toBeNull();
    expect(container.querySelector('[data-allo-progress-rows]')).toBeTruthy();

    await act(async () => { root.unmount(); });
  });
});

describe('Canvas / WebSearchProvider inline citation matching regression fix', () => {
  const LOUVRE_CHUNKS = [
    { web: { uri: 'https://www.louvre.fr/en', title: 'Louvre' } },
    { web: { uri: 'https://example.edu/louvre-guide', title: 'Louvre Museum Guide' } },
    { web: { uri: 'https://example.edu/louvre-jewels', title: 'Louvre moves most precious jewels out of museum for safekeeping' } },
  ];

  function makeEngineHarness(callGemini, overrides = {}) {
    const state = {
      inputText: '', generatedContent: null, activeView: 'input', error: null,
      gradeLevel: '9th Grade', sourceTopic: 'The Louvre', currentUiLanguage: 'English', leveledTextLanguage: 'English',
      selectedLanguages: [], studentInterests: [], selectedConcepts: [], sourceCustomInstructions: '',
      sourceLength: '250', sourceLevel: '9th Grade', sourceTone: 'Informative', sourceVocabulary: '',
      resourceCount: 1, targetStandards: [], dokLevel: '', selectedFont: 'Default', includeSourceCitations: true,
      useOwnSources: false, documentsOnly: false, standardsPromptString: '', ai: { backend: 'gemini' },
      alloBotRef: { current: null }, showSourceGen: true, isGeneratingSource: false, generationStep: '',
      recordSourceProvenance: vi.fn(),
      ...overrides,
    };
    for (const key of ['activeView', 'error', 'generatedContent', 'generationStep', 'inputText', 'isGeneratingSource', 'showSourceGen']) {
      state['set' + key[0].toUpperCase() + key.slice(1)] = vi.fn(v => { state[key] = typeof v === 'function' ? v(state[key]) : v; });
    }
    const engine = createContentEngine({ callGemini, addToast: vi.fn(), t: k => k, getState: () => state, flyToElement: () => {} });
    return { state, engine };
  }

  it('tags WebSearchProvider grounding metadata with 1-based sourceIdMapping', () => {
    const meta = WebSearchProvider._buildGroundingMetadata([
      { title: 'Louvre', url: 'https://www.louvre.fr/en', snippet: 'Iconic art museum in Paris.' },
    ]);
    expect(meta.sourceIdMapping).toBe('1-based');
    expect(meta.groundingChunks).toHaveLength(1);
  });

  it('links [1], [Source 1, Source 2], and (Source 3) inline citations under 1-based WebSearchProvider metadata instead of dumping them into Additional sources found', async () => {
    const canvasMeta = { groundingChunks: LOUVRE_CHUNKS, sourceIdMapping: '1-based' };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({
        text: 'The Louvre in Paris houses the Mona Lisa and Venus de Milo, and curators safeguard fragile works and jewels.',
        groundingMetadata: canvasMeta,
      })
      .mockResolvedValueOnce({
        text: '## Treasures of the Louvre\n\nThe Louvre displays iconic art including the Mona Lisa [Source 1, Source 2]. Curators protect fragile pieces and relocate precious jewels for safekeeping [3] (Source 3). Out-of-range [9] stays out and `code[1]` stays intact.',
        groundingMetadata: canvasMeta,
      });

    const h = makeEngineHarness(callGemini);
    await h.engine.handleGenerateSource();

    expect(h.state.inputText).toContain('[⁽¹⁾](https://www.louvre.fr/en)');
    expect(h.state.inputText).toContain('[⁽²⁾](https://example.edu/louvre-guide)');
    expect(h.state.inputText).toContain('[⁽³⁾](https://example.edu/louvre-jewels)');
    expect(h.state.inputText).toContain('Source Text References');
    expect(h.state.inputText).not.toContain('No web sources could be matched to specific claims');
    expect(h.state.inputText).not.toContain('[9]');
    expect(h.state.inputText).toContain('`code[1]`');
  });

  it('runs a single bounded citation retry when a 1-based WebSearchProvider draft omits every inline citation marker', async () => {
    const canvasMeta = { groundingChunks: LOUVRE_CHUNKS, sourceIdMapping: '1-based' };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({
        text: 'The Louvre in Paris houses the Mona Lisa and Venus de Milo, and curators protect fragile treasures.',
        groundingMetadata: canvasMeta,
      })
      .mockResolvedValueOnce({
        text: '## Treasures of the Louvre\n\nThe Louvre houses the Mona Lisa and curators protect fragile jewels during complex logistics.',
        groundingMetadata: canvasMeta,
      })
      .mockResolvedValueOnce({
        text: '## Treasures of the Louvre\n\nThe Louvre houses the Mona Lisa [Source 1] and curators protect fragile jewels during complex logistics [Source 3].',
        groundingMetadata: canvasMeta,
      });

    // Keep targetWords < 150 so the automatic shortfall continuation pass does not add a 4th call.
    const h = makeEngineHarness(callGemini, { sourceLength: '100' });
    await h.engine.handleGenerateSource();

    expect(callGemini).toHaveBeenCalledTimes(3);
    expect(h.state.inputText).toContain('[⁽¹⁾](https://www.louvre.fr/en)');
    expect(h.state.inputText).toContain('[⁽²⁾](https://example.edu/louvre-jewels)');
    expect(h.state.inputText).toContain('Source Text References');
    expect(h.state.inputText).not.toContain('No web sources could be matched to specific claims');
  });

  it('encodes parenthesized web URLs in inline citations and avoids adding prose reminders to JSON search prompts', async () => {
    const wikiMeta = {
      groundingChunks: [{ web: { uri: 'https://en.wikipedia.org/wiki/Louvre_(Paris)', title: 'Louvre (Paris)' } }],
      sourceIdMapping: '1-based',
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({
        text: 'The Louvre in Paris is a historic art museum with world-famous collections and architecture.',
        groundingMetadata: wikiMeta,
      })
      .mockResolvedValueOnce({
        text: '## Louvre History\n\nThe Louvre stands along the Seine in Paris [Source 1].',
        groundingMetadata: wikiMeta,
      });

    const h = makeEngineHarness(callGemini);
    await h.engine.handleGenerateSource();
    expect(h.state.inputText).toContain('[⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_%28Paris%29)');

    const aiSrc = readFileSync(resolve(process.cwd(), 'ai_backend_module.js'), 'utf8');
    expect(aiSrc).toContain('this._webSearchAugment(prompt, searchQuery, searchIntent, { json })');
    const cmdSrc = readFileSync(resolve(process.cwd(), 'allo_commands_source.jsx'), 'utf8');
    expect(cmdSrc).toContain(':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-command-progress="true"]');
    expect(cmdSrc).toContain(':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-command-progress="true"]');
  });

  it('renders Additional sources found separately as an unnumbered list without polluting numbered Source Text References', () => {
    const { renderToStaticMarkup } = require('../desktop/web-app/node_modules/react-dom/server');
    const isolated = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_analysis_module.js'), 'utf8'))(isolated);
    const html = renderToStaticMarkup(isolated.AlloModules.renderSourceReferences({
      referencesText: [
        '### Source Text References',
        '*Verify before citing.*',
        '1. [Louvre Official](https://www.louvre.fr/en)',
        '',
        '### Additional sources found',
        '*Search returned these links without a match to a specific claim. Review them before citing.*',
        '- [Extra Guide](https://example.edu/guide)',
        '- [Travel Tips](https://example.edu/tips)',
      ].join('\n'),
      headerPattern: /^#{1,6}[ \t]+Source[ \t]+Text[ \t]+References[ \t]*$/gim,
      t: () => '',
      className: '',
    }));

    expect(html).toContain('data-additional-sources-section="true"');
    expect(html).toContain('Additional sources found');
    const olPart = sliceBetween(html, '<ol', '</ol>');
    const ulPart = sliceBetween(html, '<ul', '</ul>');
    expect(olPart).toContain('Louvre Official');
    expect(olPart).not.toContain('Extra Guide');
    expect(olPart).not.toContain('Travel Tips');
    expect(ulPart).toContain('Extra Guide');
    expect(ulPart).toContain('Travel Tips');
  });

  it('supports natural length phrases (deep dive / extended) and standalone Lesson Map pack progress + cancel', async () => {
    expect(UtilsPure.resolvePlannedSourceLength(null, { gradeLevel: '9th Grade', userQuery: 'deep dive lesson on The Louvre' })).toBe('2000');
    expect(UtilsPure.resolvePlannedSourceLength(null, { gradeLevel: '9th Grade', userQuery: 'extended lesson on The Louvre' })).toBe('1200');

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const cancelSpy = vi.fn();
    window.addEventListener('alloflow:cancel-pack-run', cancelSpy);

    await act(async () => {
      root.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: { t: (_k, fb) => fb } }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'lm-pack-99',
          source: 'lesson-map-pack',
          label: 'Build Lesson Pack',
          phase: 'generating',
          total: 4,
          currentIndex: 2,
          doneCount: 1,
          failedCount: 0,
          remainingCount: 3,
          currentLabel: 'Glossary',
          narration: 'Resource 2 of 4 (3 left): Glossary',
          cancellable: true,
          rows: [
            { uiId: 'simplified', tool: 'simplified', label: 'Adapted Reading', status: 'done' },
            { uiId: 'glossary', tool: 'glossary', label: 'Glossary', status: 'running' },
            { uiId: 'quiz', tool: 'quiz', label: 'Quiz', status: 'planned' },
            { uiId: 'outline', tool: 'outline', label: 'Visual Organizer', status: 'planned' },
          ],
        },
      }));
    });

    expect(container.textContent).toContain('Build Lesson Pack');
    expect(container.textContent).toContain('2/4');
    expect(container.textContent).toContain('3 left');
    const cancelBtn = Array.from(container.querySelectorAll('button')).find(b => b.textContent.trim() === 'Cancel');
    expect(cancelBtn).toBeTruthy();
    await act(async () => { cancelBtn.click(); });
    expect(cancelSpy).toHaveBeenCalledTimes(1);

    window.removeEventListener('alloflow:cancel-pack-run', cancelSpy);
    await act(async () => { root.unmount(); });
  });

  it('splits standalone Additional sources found cleanly from body and omits empty Source Text References banner', () => {
    const tph = window.AlloModules.TextPipelineHelpers;
    const doc = [
      'The Louvre displays iconic art in Paris.',
      '',
      '### Additional sources found',
      '',
      '*Search returned these links without a match to a specific claim. Review them before citing.*',
      '',
      '- [Louvre](https://www.louvre.fr/en)',
    ].join('\n');
    const split = tph.splitReferencesFromBody(doc);
    expect(split.body).toBe('The Louvre displays iconic art in Paris.');
    expect(split.references).toContain('### Additional sources found');

    const { renderToStaticMarkup } = require('../desktop/web-app/node_modules/react-dom/server');
    const isolated = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_analysis_module.js'), 'utf8'))(isolated);
    const html = renderToStaticMarkup(isolated.AlloModules.renderSourceReferences({
      referencesText: split.references,
      headerPattern: /^#{1,6}[ \t]+(?:Source[ \t]+Text[ \t]+References|Additional[ \t]+sources[ \t]+found)[ \t]*$/gim,
      t: () => '',
      className: '',
    }));
    expect(html).toContain('Additional sources found');
    expect(html).not.toContain('Source Text References');
    expect(html).toContain('<ul');
    expect(html).not.toContain('<ol');
  });

  it('formats inline citations and reference lists as safe HTML in Analysis Brief / Reading Copy exports', () => {
    const isolated = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_analysis_module.js'), 'utf8'))(isolated);
    const html = isolated.AlloModules.AnalysisView.helpers.analysisBuildBriefHtml({
      title: 'The Louvre',
      includeTeacherNotes: false,
      data: {
        originalText: [
          '## Treasures of the Louvre',
          '',
          'The Louvre displays the *Mona Lisa* [⁽¹⁾](https://www.louvre.fr/en) and blocks [bad](javascript:alert(1)).',
          '',
          '### Source Text References',
          '',
          '1. [Louvre Official](https://www.louvre.fr/en)',
        ].join('\n'),
      },
    });
    expect(html).toContain('<h3>Treasures of the Louvre</h3>');
    expect(html).toContain('<em>Mona Lisa</em>');
    expect(html).toContain('<a href="https://www.louvre.fr/en" target="_blank" rel="noopener noreferrer">⁽¹⁾</a>');
    expect(html).toContain('<ol><li value="1"><a href="https://www.louvre.fr/en" target="_blank" rel="noopener noreferrer">Louvre Official</a></li></ol>');
    expect(html).not.toContain('javascript:');
  });

  it('preserves manual Preview Plan tweaks across follow-up Refine plan prompts while honoring explicit overrides and topic pivots', () => {
    const merge = LessonMapMod.LessonMapView.mergeRefinedBotPlan;
    expect(typeof merge).toBe('function');

    const prev = {
      branch: 'lesson',
      sourceMode: 'write_ai',
      replaceSource: true,
      topic: 'The Louvre',
      sourceLength: '800',
      sourceTone: 'Narrative',
      includeCitations: true,
      gradeLevel: '9th Grade',
      language: 'English',
      standardsInput: 'CCSS.ELA-LITERACY.RI.9-10.1',
      dokLevel: 'Level 3: Strategic Thinking',
      translationMode: 'off',
      universalImageStyle: 'watercolor',
      useEmojis: true,
      interests: ['art'],
      textFormat: 'Narrative Story',
      boxes: ['simplified', 'quiz'],
      subtypes: { quizMode: 'formative' },
      summary: 'Original draft',
    };

    // Follow-up additive refinement where AI omitted tweaks and defaulted sourceLength to 1000
    const additiveNext = {
      branch: 'lesson',
      sourceMode: 'keep',
      topic: 'The Louvre',
      sourceLength: '1000',
      sourceTone: 'Informative',
      includeCitations: null,
      gradeLevel: '9th Grade',
      language: null,
      standardsInput: null,
      dokLevel: null,
      translationMode: null,
      universalImageStyle: null,
      useEmojis: null,
      interests: [],
      textFormat: null,
      boxes: ['timeline'],
      subtypes: { timelineMode: 'cause-effect' },
      summary: 'Added a timeline to your Louvre lesson.',
    };
    const merged = merge(prev, additiveNext, 'also add a timeline');
    expect(merged.sourceMode).toBe('write_ai');
    expect(merged.replaceSource).toBe(true);
    expect(merged.sourceLength).toBe('800');
    expect(merged.sourceTone).toBe('Narrative');
    expect(merged.includeCitations).toBe(true);
    expect(merged.standardsInput).toBe('CCSS.ELA-LITERACY.RI.9-10.1');
    expect(merged.dokLevel).toBe('Level 3: Strategic Thinking');
    expect(merged.translationMode).toBe('off');
    expect(merged.universalImageStyle).toBe('watercolor');
    expect(merged.useEmojis).toBe(true);
    expect(merged.interests).toEqual(['art']);
    expect(merged.boxes).toEqual(['simplified', 'quiz', 'timeline']);
    expect(merged.subtypes).toEqual({ quizMode: 'formative', timelineMode: 'cause-effect' });

    // Explicit override (word count + research off) wins
    const overrideNext = { ...additiveNext, sourceLength: '500', includeCitations: false, boxes: ['simplified'] };
    const overridden = merge(prev, overrideNext, 'make it 500 words without web search');
    expect(overridden.sourceLength).toBe('500');
    expect(overridden.includeCitations).toBe(false);

    // Full topic pivot does NOT carry stale Louvre settings
    const pivotNext = {
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'Plate Tectonics',
      sourceLength: '500',
      gradeLevel: '6th Grade',
      includeCitations: null,
      boxes: ['simplified'],
      interests: [],
      summary: 'New lesson on Plate Tectonics.',
    };
    const pivoted = merge(prev, pivotNext, '6th grade lesson on Plate Tectonics');
    expect(pivoted.topic).toBe('Plate Tectonics');
    expect(pivoted.gradeLevel).toBe('6th Grade');
    expect(pivoted.standardsInput).toBeUndefined();

    // Fresh standalone goal ("make a vocabulary list and print it") does NOT leak old draft boxes
    const freshNext = {
      branch: 'lesson',
      sourceMode: 'keep',
      topic: null,
      boxes: ['glossary'],
      followUpAction: 'print-export',
      interests: [],
      summary: 'Vocabulary list and print.',
    };
    const freshMerged = merge(prev, freshNext, 'make a vocabulary list and print it', { additiveDefault: true });
    expect(freshMerged.boxes).toEqual(['glossary']);
    expect(freshMerged.followUpAction).toBe('print-export');
  });

  it('docks AlloCommandProgress above host corner clearance, renders an indeterminate pending bar, and auto-expands on partial failure', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: { t: (_k, fb) => fb } }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:command-state', {
        detail: {
          commandId: 'run_lesson_blueprint',
          label: 'Generate the lesson plan',
          status: 'pending',
          narration: 'Preparing tools...',
          startedAt: 2000,
          cancellable: true,
        },
      }));
    });

    const section = container.querySelector('[data-allo-command-progress="true"]');
    expect(section.style.bottom).toContain('--alloflow-host-corner-clear');
    expect(container.querySelector('[data-allo-progress-indeterminate="true"]')).toBeTruthy();

    // Minimize, then simulate standalone blueprint partial failure -> must auto-expand
    await act(async () => {
      container.querySelector('[data-allo-progress-toggle="minimize"]').click();
    });
    expect(container.querySelector('[data-allo-progress-minimized="true"]')).toBeTruthy();

    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'bp-partial-1',
          phase: 'partial',
          total: 3,
          currentIndex: 3,
          doneCount: 2,
          failedCount: 1,
          remainingCount: 0,
          narration: '2 of 3 ready; 1 failed.',
        },
      }));
    });

    expect(container.querySelector('[data-allo-progress-minimized="true"]')).toBeNull();
    await act(async () => { root.unmount(); });
  });

  it('handles multi-section 800-word Canvas WebSearchProvider runs with offset numbering, URL deduplication, and filtered domain cleanup', async () => {
    const meta1 = {
      groundingChunks: [
        { web: { uri: 'https://www.louvre.fr/en', title: 'Louvre Official' } },
        { web: { uri: 'https://open.spotify.com/track/123', title: 'Louvre Playlist' } },
        { web: { uri: 'https://en.wikipedia.org/wiki/Louvre_(Paris)', title: 'Louvre (Paris)' } },
      ],
      sourceIdMapping: '1-based',
    };
    const meta2 = {
      groundingChunks: [
        { web: { uri: 'https://www.louvre.fr/en', title: 'Louvre Official' } },
        { web: { uri: 'https://example.edu/conservation', title: 'Louvre Conservation' } },
      ],
      sourceIdMapping: '1-based',
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({
        text: 'The Louvre began as a fortress in Paris and became one of the world largest art museums with conservation teams.',
        groundingMetadata: meta1,
      })
      .mockResolvedValueOnce({
        text: JSON.stringify(['Royal Origins of the Louvre', 'Masterpieces and Conservation']),
      })
      .mockResolvedValueOnce({
        text: '## Royal Origins of the Louvre\n\nKing Philip II built the medieval Louvre fortress in Paris [Source 1](https://www.louvre.fr/en). Later monarchs transformed it into a royal palace and museum [Source 3](https://en.wikipedia.org/wiki/Louvre_(Paris)). A music link [Source 2] should be filtered out.',
        groundingMetadata: meta1,
      })
      .mockResolvedValueOnce({
        text: '## Masterpieces and Conservation\n\nToday the Louvre welcomes millions of visitors each year [1]. Curators apply strict environmental conservation standards to safeguard fragile artifacts [Source 2].',
        groundingMetadata: meta2,
      });

    const h = makeEngineHarness(callGemini);
    h.state.sourceLength = '800';
    await h.engine.handleGenerateSource();

    expect(h.state.inputText).toContain('[⁽¹⁾](https://www.louvre.fr/en)');
    expect(h.state.inputText).toContain('[⁽²⁾](https://en.wikipedia.org/wiki/Louvre_%28Paris%29)');
    expect(h.state.inputText).toContain('[⁽³⁾](https://example.edu/conservation)');
    expect(h.state.inputText).not.toContain('spotify.com');
    expect(h.state.inputText).not.toContain('Louvre_(Paris)))');
    expect(h.state.inputText).not.toContain('Additional sources found');
  });

  it('keeps unverified Additional sources found links out of inherited adapted-reading references and studentSources fallback', () => {
    const tph = window.AlloModules.TextPipelineHelpers;
    const unverifiedDoc = [
      'The Louvre displays iconic art in Paris.',
      '',
      '### Additional sources found',
      '',
      '*Search returned these links without a match to a specific claim. Review them before citing.*',
      '',
      '- [Unverified Guide](https://example.edu/unverified)',
    ].join('\n');
    expect(tph.studentSources.forText(null, unverifiedDoc)).toBeNull();

    const isolated = { React, AlloModules: { TextPipelineHelpers: tph }, AlloIcons: new Proxy({}, { get: () => () => null }) };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_simplified_module.js'), 'utf8'))(isolated);
    const mixedInputRefs = [
      '### Source Text References',
      '1. [Louvre Official](https://www.louvre.fr/en)',
      '',
      '### Additional sources found',
      '*Search returned these links without a match to a specific claim. Review them before citing.*',
      '- [Extra Unmatched](https://example.edu/extra)',
    ].join('\n');
    const inherited = isolated.AlloModules.SimplifiedView.resolveReferences(
      'The Louvre stands in Paris [⁽¹⁾](https://www.louvre.fr/en).',
      '',
      mixedInputRefs,
      { enabled: true, sourceCitationCount: 1 }
    );
    expect(inherited).toContain('Louvre Official');
    expect(inherited).not.toContain('Additional sources found');
    expect(inherited).not.toContain('Extra Unmatched');
  });

  it('honors explicit teacher word count and web-search intent in UDL Chat lesson handoff even when AI returns defaults/null', async () => {
    const { inferLessonConversationHandoff, normalizeSourceGenerationConfig } = window.AlloModules.UdlChat;
    const callGemini = vi.fn(async () => JSON.stringify({
      topic: 'The Louvre',
      language: 'English',
      sourceSettings: {
        grade: '9th Grade',
        tone: 'Informative',
        length: '1000',
        includeCitations: null,
      },
      studentInterests: [],
      blueprintGuidance: 'Research lesson on The Louvre.',
    }));
    const config = await inferLessonConversationHandoff({
      conversationContext: 'Teacher: 9th grade 800 words research with web search lesson on The Louvre',
      latestRequest: 'Build this lesson.',
      currentSettings: { grade: '9th Grade', length: '250', includeCitations: false },
      fallbackConfig: {},
    }, { callGemini, cleanJson: v => v });

    expect(config.length).toBe('800');
    expect(config.includeCitations).toBe(true);

    // Explicit opt-out in userQuery also wins
    const offConfig = normalizeSourceGenerationConfig(
      { topic: 'The Louvre', sourceSettings: { length: '1000', includeCitations: true } },
      { userQuery: '800 words without web search lesson on The Louvre', applyGradeLengthPolicy: true }
    );
    expect(offConfig.length).toBe('800');
    expect(offConfig.includeCitations).toBe(false);
  });

  it('runs a bounded citation retry in Dialogue mode under 1-based WebSearchProvider metadata and preserves parenthesized URLs', async () => {
    const wikiMeta = {
      groundingChunks: [
        { web: { uri: 'https://www.louvre.fr/en', title: 'Louvre Official' } },
        { web: { uri: 'https://en.wikipedia.org/wiki/Louvre_(Paris)', title: 'Louvre (Paris)' } },
      ],
      sourceIdMapping: '1-based',
    };
    const uncitedDialogue = JSON.stringify({
      title: 'A Walk Through the Louvre',
      setting: 'Outside the glass pyramid in Paris.',
      characters: {
        learner: { name: 'Maya', description: 'Curious 9th grader' },
        guide: { name: 'Leo', description: 'Museum docent' },
      },
      dialogue: [
        { speaker: 'learner', line: 'When did the Louvre become a public museum?' },
        { speaker: 'guide', line: 'It began as a medieval fortress and opened to the public in 1793.' },
      ],
    });
    const citedDialogue = JSON.stringify({
      title: 'A Walk Through the Louvre',
      setting: 'Outside the glass pyramid in Paris.',
      characters: {
        learner: { name: 'Maya', description: 'Curious 9th grader' },
        guide: { name: 'Leo', description: 'Museum docent' },
      },
      dialogue: [
        { speaker: 'learner', line: 'When did the Louvre become a public museum?' },
        { speaker: 'guide', line: 'It began as a medieval fortress [Source 1] and opened to the public in Paris in 1793 [Source 2].' },
      ],
    });
    const callGemini = vi.fn()
      .mockResolvedValueOnce({ text: 'The Louvre began as a fortress and opened as a museum in Paris in 1793.', groundingMetadata: wikiMeta })
      .mockResolvedValueOnce({ text: uncitedDialogue, groundingMetadata: wikiMeta })
      .mockResolvedValueOnce({ text: citedDialogue, groundingMetadata: wikiMeta });

    const h = makeEngineHarness(callGemini);
    h.state.sourceTone = 'Dialogue';
    h.state.sourceLength = '250';
    await h.engine.handleGenerateSource();

    expect(callGemini).toHaveBeenCalledTimes(3);
    expect(h.state.inputText).toContain('[⁽¹⁾](https://www.louvre.fr/en)');
    expect(h.state.inputText).toContain('[⁽²⁾](https://en.wikipedia.org/wiki/Louvre_%28Paris%29)');
    expect(h.state.inputText).toContain('Source Text References');
    expect(h.state.inputText).not.toContain('Louvre_(Paris)))');
  });

  it('forwards standards directly into handleGenerateSource overrides and merges offline Lesson Map refinements', () => {
    const lmSrc = readFileSync(resolve(process.cwd(), 'view_lesson_map_source.jsx'), 'utf8');
    expect(lmSrc).toContain('...(typeof plan.standardsInput === \'string\' ? { standards: plan.standardsInput } : {}),');
    expect(lmSrc).toContain('const refinedLocal = (prevDraftPlan && !isFreshStandaloneGoal)');
    // Changes to an unrelated passage no longer signal that this plan is ready.
    expect(lmSrc).toContain('onSourceResult: outcome => { result = outcome; }');
    expect(lmSrc).toContain('inputText !== result.text');
    expect(lmSrc).toContain("result.status === 'review' && (!sameProposal || change.status !== 'replaced')");

    const poSrc = readFileSync(resolve(process.cwd(), 'phase_o_misc_handlers_source.jsx'), 'utf8');
    expect(poSrc).toContain("_emitBlueprintProgress('failed', loadingMessage);");
    expect(poSrc).toContain("_emitBlueprintProgress('failed', commandResult.narration);");
  });

  it('supersedes settled blueprint cards when a new run starts and makes the entire minimized pill clickable to expand', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: { t: (_k, fb) => fb } }));
    });

    // Run 1 starts and completes
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: { runId: 'run-old', phase: 'generating', total: 2, currentIndex: 1, doneCount: 0, failedCount: 0, remainingCount: 2, currentLabel: 'Glossary' },
      }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: { runId: 'run-old', phase: 'completed', total: 2, currentIndex: 2, doneCount: 2, failedCount: 0, remainingCount: 0, narration: 'Finished 2 of 2 resources.' },
      }));
    });
    expect(container.querySelectorAll('article')).toHaveLength(1);
    expect(container.textContent).toContain('2/2 ready');

    // Run 2 starts within 4s -> settled Run 1 card must be superseded (no duplicate stacking)
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: { runId: 'run-new', phase: 'generating', total: 3, currentIndex: 1, doneCount: 0, failedCount: 0, remainingCount: 3, currentLabel: 'Quiz / Check' },
      }));
    });
    expect(container.querySelectorAll('article')).toHaveLength(1);
    expect(container.textContent).toContain('1/3');

    // Minimize -> entire status button expands it back
    await act(async () => {
      container.querySelector('[data-allo-progress-toggle="minimize"]').click();
    });
    const expandBtn = container.querySelector('[data-allo-progress-toggle="expand"]');
    expect(expandBtn.textContent).toContain('1/3 · 3 left · Quiz / Check');
    await act(async () => { expandBtn.click(); });
    expect(container.querySelector('[data-allo-progress-minimized="true"]')).toBeNull();

    await act(async () => { root.unmount(); });
  });

  it('deduplicates parenthesized vs percent-encoded URLs across sections without emitting duplicate Additional sources found', async () => {
    const rawWikiMeta = {
      groundingChunks: [{ web: { uri: 'https://en.wikipedia.org/wiki/Louvre_(Paris)', title: 'Louvre (Paris)' } }],
      sourceIdMapping: '1-based',
    };
    const encodedWikiMeta = {
      groundingChunks: [{ web: { uri: 'https://en.wikipedia.org/wiki/Louvre_%28Paris%29', title: 'Louvre (Paris)' } }],
      sourceIdMapping: '1-based',
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({ text: 'The Louvre in Paris is a historic palace and art museum.', groundingMetadata: encodedWikiMeta })
      .mockResolvedValueOnce({ text: '## The Louvre\n\nThe Louvre stands along the Seine in Paris [Source 1].', groundingMetadata: rawWikiMeta });

    const h = makeEngineHarness(callGemini);
    await h.engine.handleGenerateSource();

    expect(h.state.inputText).toContain('[⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_%28Paris%29)');
    expect(h.state.inputText).not.toContain('Additional sources found');
  });

  it('matches parenthesized URLs and (Source N) markers in Deep Verification without truncating Wikipedia links', async () => {
    loadAlloModule('phase_k_helpers_module.js');
    const performDeepVerification = window.AlloModules.PhaseKHelpers.performDeepVerification;
    const result = await performDeepVerification('The Louvre opened as a museum in Paris in 1793.', {
      sourceTopic: 'The Louvre',
      chunkText: (txt) => [txt],
      setGenerationStep: vi.fn(),
      warnLog: vi.fn(),
      callGemini: vi.fn(async () => ({
        text: '**Verified Facts**\n- The Louvre opened in 1793 (Source 1) and stands in Paris [Louvre](https://en.wikipedia.org/wiki/Louvre_(Paris)).',
        groundingMetadata: {
          groundingChunks: [
            { web: { uri: 'https://en.wikipedia.org/wiki/Louvre_%28Paris%29', title: 'Louvre (Paris)' } },
          ],
          sourceIdMapping: '1-based',
        },
      })),
    });

    expect(result.sources).toHaveLength(1);
    expect(result.text).toContain('The Louvre opened in 1793 [1]');
    expect(result.text).toContain('stands in Paris Louvre [1].');
    expect(result.text).not.toContain('Louvre_(Paris))');
  });

  it('strips Additional sources found from Student Reading Copy HTML exports, keeps them in Teacher Briefs, and themes link colors for dark/contrast modes', () => {
    const isolated = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_analysis_module.js'), 'utf8'))(isolated);
    const passage = [
      'The Louvre stands in Paris [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)).',
      '',
      '### Source Text References',
      '1. [Louvre (Paris)](https://en.wikipedia.org/wiki/Louvre_(Paris))',
      '',
      '### Additional sources found',
      '*Search returned these links without a match to a specific claim. Review them before citing.*',
      '- [Unmatched Guide](https://example.edu/unmatched)',
    ].join('\n');

    const studentHtml = isolated.AlloModules.AnalysisView.helpers.analysisBuildBriefHtml({
      title: 'The Louvre',
      includeTeacherNotes: false,
      readingTheme: 'dark',
      data: { originalText: passage },
    });
    expect(studentHtml).toContain('href="https://en.wikipedia.org/wiki/Louvre_(Paris)"');
    expect(studentHtml).not.toContain('Louvre_(Paris))');
    expect(studentHtml).not.toContain('Additional sources found');
    expect(studentHtml).not.toContain('Unmatched Guide');
    expect(studentHtml).toContain('a{color:#818cf8;');

    const teacherHtml = isolated.AlloModules.AnalysisView.helpers.analysisBuildBriefHtml({
      title: 'The Louvre',
      includeTeacherNotes: true,
      readingTheme: 'highContrast',
      data: { originalText: passage },
    });
    expect(teacherHtml).toContain('Additional sources found');
    expect(teacherHtml).toContain('Unmatched Guide');
    expect(teacherHtml).toContain('a{color:#ffff00;');
  });

  it('formats inline citations, parenthesized URLs, dividers, and prose-only word count in Adapted Reading HTML exports while hiding Additional sources found', () => {
    const isolated = { React, AlloModules: {}, AlloIcons: new Proxy({}, { get: () => () => null }) };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_simplified_module.js'), 'utf8'))(isolated);
    const html = isolated.AlloModules.SimplifiedView.helpers.buildReadingHtml({
      title: 'The Louvre',
      gradeLevel: '9th Grade',
      readingTheme: 'dark',
      text: [
        '## The Louvre',
        '',
        'The Louvre stands in Paris [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) and blocks [bad](javascript:alert(1)).',
        '',
        '---',
        '',
        '### Source Text References',
        '1. [Louvre (Paris)](https://en.wikipedia.org/wiki/Louvre_(Paris))',
        '',
        '### Additional sources found',
        '- [Unmatched Guide](https://example.edu/unmatched)',
      ].join('\n'),
    });

    expect(html).toContain('<a href="https://en.wikipedia.org/wiki/Louvre_(Paris)" target="_blank" rel="noopener noreferrer">⁽¹⁾</a>');
    expect(html).toContain('<a href="https://en.wikipedia.org/wiki/Louvre_(Paris)" target="_blank" rel="noopener noreferrer">Louvre (Paris)</a>');
    expect(html).toContain('<hr ');
    expect(html).toContain('a{color:#818cf8;');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('Additional sources found');
    expect(html).not.toContain('Unmatched Guide');
    // Word count excludes bibliography URLs/titles (~10 prose words, not inflated by URLs)
    const wcMatch = html.match(/<strong>Words:<\/strong>\s*(\d+)/);
    expect(wcMatch).toBeTruthy();
    expect(Number(wcMatch[1])).toBeLessThan(15);

    const lmSrc = readFileSync(resolve(process.cwd(), 'view_lesson_map_source.jsx'), 'utf8');
    expect(lmSrc).toContain('data-lesson-map-bot-keep-source-hint');
    expect(lmSrc).toContain('data-lesson-map-bot-remove-subtype');
    expect(lmSrc).toContain('Open File Upload & apply settings');
    expect(lmSrc).toContain('Open Paste Text & apply settings');
    expect(lmSrc).toContain('Open Web URL & apply settings');
  });

  it('blocks credentialed phishing URLs in shared reference renderer and tags distinct dark-mode row statuses on AlloCommandProgress', async () => {
    const { renderToStaticMarkup } = require('../desktop/web-app/node_modules/react-dom/server');
    const isolated = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_analysis_module.js'), 'utf8'))(isolated);
    const html = renderToStaticMarkup(isolated.AlloModules.renderSourceReferences({
      referencesText: [
        '### Source Text References',
        '1. [Safe Louvre](https://www.louvre.fr/en)',
        '2. [Spoofed](https://louvre.fr:secret@evil.example/phish)',
      ].join('\n'),
      headerPattern: /^#{1,6}[ \t]+Source[ \t]+Text[ \t]+References[ \t]*$/gim,
      t: () => '',
      className: '',
    }));
    expect(html).toContain('href="https://www.louvre.fr/en"');
    expect(html).not.toContain('evil.example/phish');
    expect(html).toContain('Spoofed');

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: { t: (_k, fb) => fb } }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'bp-dark-rows',
          phase: 'generating',
          total: 4,
          currentIndex: 3,
          doneCount: 1,
          failedCount: 1,
          remainingCount: 2,
          currentLabel: 'Quiz / Check',
          rows: [
            { uiId: 'r1', tool: 'analysis', label: 'Source Analysis', status: 'done' },
            { uiId: 'r2', tool: 'glossary', label: 'Glossary', status: 'failed' },
            { uiId: 'r3', tool: 'quiz', label: 'Quiz / Check', status: 'running' },
            { uiId: 'r4', tool: 'outline', label: 'Visual Organizer', status: 'planned' },
          ],
        },
      }));
    });

    const rowsEl = container.querySelector('[data-allo-progress-rows]');
    expect(rowsEl.className).toContain('overflow-y-auto');
    expect(rowsEl.querySelector('[data-row-status="done"]')).toBeTruthy();
    expect(rowsEl.querySelector('[data-row-status="failed"]')).toBeTruthy();
    expect(rowsEl.querySelector('[data-row-status="running"]')).toBeTruthy();
    expect(rowsEl.querySelector('[data-row-status="planned"]')).toBeTruthy();
    const cssText = document.getElementById('allo-commands-a11y-css')?.textContent || '';
    expect(cssText).toContain('[data-row-status="running"]');
    expect(cssText).toContain('[data-row-status="done"]');
    expect(cssText).toContain('[data-row-status="failed"]');
    await act(async () => { root.unmount(); });
  });

  it('renders parenthesized Wikipedia citations cleanly in live formatInteractiveText (both top-level and inside bold) without dangling parentheses', () => {
    loadAlloModule('phase_n_misc_helpers_module.js');
    const { renderToStaticMarkup } = require('../desktop/web-app/node_modules/react-dom/server');
    const fmt = window.AlloModules.PhaseNHelpers.formatInteractiveText;
    const html = renderToStaticMarkup(React.createElement(
      'p',
      null,
      fmt(
        'The Louvre [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) and **bold cite [⁽²⁾](https://en.wikipedia.org/wiki/Mona_Lisa_(painting))** stand in Paris.',
        false,
        false,
        { highlightGlossaryTerms: x => x, latestGlossary: [], MathSymbol: ({ text }) => React.createElement('span', null, text) }
      )
    ));

    expect(html).toContain('href="https://en.wikipedia.org/wiki/Louvre_(Paris)"');
    expect(html).toContain('href="https://en.wikipedia.org/wiki/Mona_Lisa_(painting)"');
    expect(html).toContain('aria-label="Source 1, opens in a new tab"');
    expect(html).toContain('aria-label="Source 2, opens in a new tab"');
    expect(html).not.toContain('</a>) and');
    expect(html).not.toContain('</a>)</strong>');
  });

  it('splits references cleanly into SourceReferencesPanel when rendering a translated analyzed passage', () => {
    const vaSrc = readFileSync(resolve(process.cwd(), 'view_analysis_source.jsx'), 'utf8');
    expect(vaSrc).toContain('splitReferencesFromBody(shownPassage)');
    expect(vaSrc).toContain('<SourceReferencesPanel referencesText={_shownParts.references} />');
  });

  it('keeps AlloCommandProgress elapsed timer outside aria-live regions and excludes citations/references from Analysis & Lesson Map word metrics', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: { t: (_k, fb) => fb } }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:command-state', {
        detail: {
          commandId: 'run_lesson_blueprint',
          label: 'Generate the lesson plan',
          status: 'pending',
          narration: 'Resource 1 of 4: Glossary',
          startedAt: Date.now() - 5000,
          cancellable: true,
        },
      }));
    });

    const article = container.querySelector('article');
    expect(article.getAttribute('role')).toBeNull();
    expect(article.getAttribute('aria-live')).toBeNull();
    const narration = container.querySelector('[data-allo-progress-narration]');
    expect(narration.getAttribute('role')).toBe('status');
    expect(narration.getAttribute('aria-live')).toBe('polite');
    const timer = container.querySelector('[data-allo-progress-elapsed]');
    expect(timer?.getAttribute('aria-hidden')).toBe('true');
    expect(narration.contains(timer)).toBe(false);

    // Minimized mode exposes a dedicated sr-only live status without nesting buttons inside role="status"
    await act(async () => {
      container.querySelector('[data-allo-progress-toggle="minimize"]').click();
    });
    const liveSr = container.querySelector('[data-allo-progress-live-status]');
    expect(liveSr?.getAttribute('role')).toBe('status');
    expect(container.querySelector('[data-allo-progress-pill]')?.getAttribute('role')).toBeNull();
    await act(async () => { root.unmount(); });

    // Analysis wordCount excludes citation URLs and reference trailers
    const isolated = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_analysis_module.js'), 'utf8'))(isolated);
    const report = isolated.AlloModules.AnalysisView.helpers.analysisAuditReport({
      originalText: [
        'The Louvre stands in Paris [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)).',
        '',
        '### Source Text References',
        '1. [Louvre Official Website](https://www.louvre.fr/en)',
        '',
        '### Additional sources found',
        '- [Extra Guide With Many Words Here](https://example.edu/extra)',
      ].join('\n'),
    });
    expect(report.wordCount).toBe(5);
  });

  it('preserves per-resource progress breakdown when a blueprint command settles with error and keeps URLs/references out of Lesson Map key terms & reading metrics', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: { t: (_k, fb) => fb } }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:command-state', {
        detail: {
          commandId: 'run_lesson_blueprint',
          label: 'Generate the lesson plan',
          status: 'pending',
          narration: 'Generating...',
          startedAt: 4200,
          cancellable: true,
        },
      }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'bp-settle',
          phase: 'partial',
          total: 2,
          currentIndex: 2,
          doneCount: 1,
          failedCount: 1,
          remainingCount: 0,
          narration: '1 of 2 ready; 1 failed.',
          rows: [
            { uiId: 'r1', tool: 'glossary', label: 'Glossary', status: 'done' },
            { uiId: 'r2', tool: 'quiz', label: 'Quiz / Check', status: 'failed' },
          ],
        },
      }));
    });
    // Final command-state arrives without a progress field (or undefined progress)
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:command-state', {
        detail: {
          commandId: 'run_lesson_blueprint',
          label: 'Generate the lesson plan',
          status: 'error',
          narration: '1 of 2 ready; Quiz failed.',
          startedAt: 4200,
          progress: undefined,
          retryable: true,
        },
      }));
    });

    expect(container.textContent).toContain('1/2 · 1 failed');
    expect(container.querySelector('[data-row-status="done"]')).toBeTruthy();
    expect(container.querySelector('[data-row-status="failed"]')).toBeTruthy();
    await act(async () => { root.unmount(); });

    // Lesson Map prose metrics ignore citation URLs & reference trailers
    const citedPassage = [
      'Photosynthesis converts sunlight into chemical energy inside chloroplasts [⁽¹⁾](https://en.wikipedia.org/wiki/Photosynthesis_(biology)).',
      'Chloroplasts absorb sunlight and water to produce glucose and oxygen [⁽²⁾](https://example.edu/chloroplasts).',
      '',
      '### Source Text References',
      '1. [Wikipedia Photosynthesis](https://en.wikipedia.org/wiki/Photosynthesis_(biology))',
      '2. [Chloroplast Research Guide](https://example.edu/chloroplasts)',
      '',
      '### Additional sources found',
      '- [Extra Unrelated Encyclopedia Entry](https://example.edu/encyclopedia)',
    ].join('\n');
    const terms = LessonMapMod.LessonMapView.extractKeyTerms(citedPassage, 8);
    expect(terms.map(t => t.toLowerCase())).not.toContain('https');
    expect(terms.map(t => t.toLowerCase())).not.toContain('wikipedia');
    expect(terms.map(t => t.toLowerCase())).not.toContain('encyclopedia');
    expect(terms.map(t => t.toLowerCase())).not.toContain('additional');
    expect(LessonMapMod.LessonMapView.wordCount(citedPassage)).toBe(18);
  });

  it('sanitizes bracketed/multiline source titles in generated Source Text References so Markdown links stay intact', async () => {
    const messyTitleMeta = {
      groundingChunks: [
        { web: { uri: 'https://www.louvre.fr/en/guide', title: '[PDF] The Louvre Museum\n[Official Guide] <2026>' } },
      ],
      sourceIdMapping: '1-based',
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({ text: 'The Louvre in Paris displays artworks from ancient civilizations to the nineteenth century.', groundingMetadata: messyTitleMeta })
      .mockResolvedValueOnce({ text: '## The Louvre\n\nThe Louvre houses iconic artworks in Paris [Source 1].', groundingMetadata: messyTitleMeta });

    const h = makeEngineHarness(callGemini);
    await h.engine.handleGenerateSource();

    expect(h.state.inputText).toContain('1. [PDF The Louvre Museum Official Guide 2026](https://www.louvre.fr/en/guide)');
    const tph = window.AlloModules.TextPipelineHelpers;
    const split = tph.splitReferencesFromBody(h.state.inputText);
    const parsed = tph.parseReferenceItems(split.references);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].url).toBe('https://www.louvre.fr/en/guide');
    expect(parsed[0].title).toBe('PDF The Louvre Museum Official Guide 2026');
  });

  it('parses comma-formatted word counts ("1,200 words", "1,500-word") without truncating to 3 digits and ignores "short answer" as passage length', async () => {
    const query1200 = '9th grade 1,200 words research with web search lesson on The Louvre';
    expect(UtilsPure.resolvePlannedSourceLength('1000', { gradeLevel: '9th Grade', userQuery: query1200 })).toBe('1200');
    expect(UtilsPure.resolvePlannedSourceLength('1,500', { gradeLevel: '9th Grade', userQuery: '9th grade lesson on The Louvre' })).toBe('1500');
    // "short answer quiz" must NOT suppress grade-appropriate length
    expect(UtilsPure.resolvePlannedSourceLength('250', { gradeLevel: '9th Grade', userQuery: '9th grade lesson on The Louvre with a short answer quiz' })).toBe('1000');

    const parsedAi = LessonMapMod.parseLessonMapIntent(JSON.stringify({
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'The Louvre',
      sourceLength: '1000',
      gradeLevel: '9th Grade',
      boxes: ['simplified', 'quiz'],
    }), { userQuery: query1200 });
    expect(parsedAi.sourceLength).toBe('1200');
    expect(parsedAi.includeCitations).toBe(true);

    const voiceRefined = LessonMapMod.applyLessonMapPlanVoiceRefinement(
      parsedAi,
      'make it 1,500 words',
      []
    );
    expect(voiceRefined).toBeTruthy();
    expect(voiceRefined.updatedPlan.sourceLength).toBe('1500');

    const merged = LessonMapMod.LessonMapView.mergeRefinedBotPlan(
      parsedAi,
      { ...parsedAi, sourceLength: '1500' },
      'make it a 1,500-word passage'
    );
    expect(merged.sourceLength).toBe('1500');

    // Exercise the real offline local planner via LessonMapView surface
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const surfaceRef = { current: null };
    await act(async () => {
      root.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: '',
        gradeLevel: '9th Grade',
        history: [],
        aiTextAvailable: false,
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surfaceRef,
      }));
    });
    await act(async () => {
      await surfaceRef.current.invoke('planGoal', { query: query1200 });
    });
    const local1200 = surfaceRef.current.getState().pendingBotPlan;
    expect(local1200.sourceLength).toBe('1200');
    expect(local1200.includeCitations).toBe(true);
    expect(local1200.boxes).not.toContain('glossary');

    await act(async () => {
      await surfaceRef.current.invoke('planGoal', { query: 'make a 9th grade lesson on The Louvre with a short answer quiz' });
    });
    expect(surfaceRef.current.getState().pendingBotPlan.sourceLength).toBe('1000');

    await act(async () => {
      await surfaceRef.current.invoke('planGoal', { query: 'make a 9th grade deep dive lesson on The Louvre' });
    });
    expect(surfaceRef.current.getState().pendingBotPlan.sourceLength).toBe('2000');
    await act(async () => { root.unmount(); });
    try { sessionStorage.clear(); } catch (_) {}

    const UdlChat = window.AlloModules.UdlChat;
    expect(UdlChat.normalizeSourceGenerationConfig({ length: '1,200 words' }).length).toBe('1200');
    expect(UdlChat.normalizeSourceGenerationConfig(
      { topic: 'The Louvre', grade: '9th Grade', length: '1000' },
      { userQuery: '9th grade 1,500 words lesson on The Louvre' }
    ).length).toBe('1500');
  });

  it('tracks real executeOneBlueprint "landed" row statuses accurately in live Blueprint progress and AlloCommandProgress', async () => {
    loadAlloModule('generation_matrix_module.js');
    loadAlloModule('phase_o_misc_handlers_module.js');
    const PhaseO = window.AlloModules.PhaseOHandlers;

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: { t: (_k, fb) => fb } }));
    });

    const snapshots = [];
    const bp = {
      id: 'bp-live-landed',
      globalSettings: { gradeLevel: '9th Grade', language: 'English' },
      resourcePlan: [
        { tool: 'analysis', directive: 'Analyze The Louvre', uiId: 'row-analysis' },
        { tool: 'quiz', directive: 'Quiz on The Louvre', uiId: 'row-quiz' },
      ],
    };
    const noop = () => {};
    let runRes;
    await act(async () => {
      runRes = await PhaseO.handleExecuteBlueprint({
        activeBlueprint: bp,
        gradeLevel: '9th Grade',
        leveledTextLanguage: 'English',
        currentUiLanguage: 'English',
        selectedLanguages: [],
        studentInterests: [],
        sourceTopic: 'The Louvre',
        inputText: 'The Louvre is a world-famous art museum in Paris.',
        history: [],
        setGradeLevel: noop,
        setSourceTone: noop,
        applyDetailedAutoConfig: noop,
        setIsExecutingBlueprint: noop,
        setBlueprintExecutionResult: noop,
        setGuidedFlowState: noop,
        setUdlMessages: noop,
        setIsProcessing: noop,
        setPersistedLessonDNA: noop,
        addToast: noop,
        t: () => undefined,
        warnLog: noop,
        onBlueprintProgress: (snap) => snapshots.push(snap),
        handleGenerate: vi.fn(async (type) => ({
          id: 'res-' + type,
          type,
          data: type === 'analysis' ? { originalText: 'The Louvre is a world-famous art museum in Paris.' } : { questions: [] },
        })),
      });
    });

    expect(runRes.ok).toBe(true);
    const finalSnap = snapshots[snapshots.length - 1];
    expect(finalSnap.phase).toBe('completed');
    expect(finalSnap.doneCount).toBe(2);
    expect(finalSnap.failedCount).toBe(0);
    expect(finalSnap.remainingCount).toBe(0);
    expect(snapshots.some((s) => s.doneCount === 1 && s.remainingCount === 1)).toBe(true);

    expect(container.textContent).toContain('2/2 ready');
    expect(container.querySelectorAll('[data-row-status="done"]').length).toBe(2);
    await act(async () => { root.unmount(); });
  });

  it('syncs AlloCommandProgress live during single-step Blueprint rebuilds (partial -> rebuilding -> completed)', async () => {
    loadAlloModule('generation_matrix_module.js');
    loadAlloModule('phase_o_misc_handlers_module.js');
    const PhaseO = window.AlloModules.PhaseOHandlers;

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: { t: (_k, fb) => fb } }));
    });

    // Seed a settled partial run card matching runId "bp-rebuild-test"
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'bp-rebuild-test',
          phase: 'generating',
          total: 3,
          currentIndex: 3,
          doneCount: 2,
          failedCount: 0,
          remainingCount: 1,
          rows: [
            { uiId: 'r-analysis', tool: 'analysis', label: 'Source Analysis', status: 'landed' },
            { uiId: 'r-image-1', tool: 'image', label: 'Visual Diagram', status: 'landed' },
            { uiId: 'r-image-2', tool: 'image', label: 'Visual Diagram', status: 'running' },
          ],
        },
      }));
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'bp-rebuild-test',
          phase: 'partial',
          total: 3,
          currentIndex: 3,
          doneCount: 2,
          failedCount: 1,
          remainingCount: 0,
          narration: '2 of 3 ready · 1 failed',
          rows: [
            { uiId: 'r-analysis', tool: 'analysis', label: 'Source Analysis', status: 'landed' },
            { uiId: 'r-image-1', tool: 'image', label: 'Visual Diagram', status: 'landed' },
            { uiId: 'r-image-2', tool: 'image', label: 'Visual Diagram', status: 'failed' },
          ],
        },
      }));
    });
    expect(container.textContent).toContain('2/3 · 1 failed');

    let resolveRebuild;
    const rebuildGate = new Promise((res) => { resolveRebuild = res; });
    const plan = {
      resourcePlan: [
        { tool: 'analysis', directive: 'a', uiId: 'r-analysis' },
        { tool: 'image', directive: 'first diagram', uiId: 'r-image-1' },
        { tool: 'image', directive: 'second diagram', uiId: 'r-image-2' },
      ],
    };
    const store = {
      run: {
        runId: 'bp-rebuild-test',
        rows: {
          'r-analysis': { uiId: 'r-analysis', status: 'landed', resourceId: 'res-a' },
          'r-image-1': { uiId: 'r-image-1', status: 'landed', resourceId: 'res-i1' },
          'r-image-2': { uiId: 'r-image-2', status: 'failed', resourceId: null },
        },
      },
    };
    let pendingPromise;
    await act(async () => {
      pendingPromise = PhaseO.handleRebuildBlueprintStep({
        activeBlueprint: plan,
        blueprintExecutionResult: store.run,
        persistedLessonDNA: null,
        history: [],
        setBlueprintExecutionResult: (n) => { store.run = typeof n === 'function' ? n(store.run) : n; },
        handleGenerate: vi.fn(async () => {
          await rebuildGate;
          return { id: 'res-i2-rebuilt', type: 'image', data: {} };
        }),
        addToast: vi.fn(),
        t: () => undefined,
        warnLog: () => {},
      }, 'r-image-2');
      await Promise.resolve();
    });

    // While rebuilding: card shows live rebuild status with no Cancel button and 1 running row
    expect(container.textContent).toContain('Rebuilding Visual Diagram...');
    expect(container.querySelectorAll('[data-row-status="running"]').length).toBe(1);
    expect(container.querySelectorAll('[data-row-status="done"]').length).toBe(2);
    expect(container.querySelector('button[aria-label^="Cancel"]')).toBeNull();

    await act(async () => {
      resolveRebuild();
      await pendingPromise;
    });

    // Once finished: all 3 rows are green and card reads 3/3 ready
    expect(container.textContent).toContain('3/3 ready');
    expect(container.querySelectorAll('[data-row-status="done"]').length).toBe(3);
    expect(container.querySelectorAll('[data-row-status="failed"]').length).toBe(0);
    await act(async () => { root.unmount(); });
  });

  it('routes long-form (800-word) grounded Dialogue through deterministic citation cleanup without prose-LLM JSON corruption', async () => {
    const webMeta = {
      groundingChunks: [
        { web: { uri: 'https://en.wikipedia.org/wiki/Louvre_(Paris)', title: 'Louvre (Paris) — Wikipedia' } },
      ],
      sourceIdMapping: '1-based',
    };
    const rawDialogue = JSON.stringify({
      title: 'A Tour of the Louvre',
      setting: 'Two students stand beneath the glass pyramid.',
      characters: { learner: { name: 'Amina' }, guide: { name: 'Prof. Moreau' } },
      dialogue: [
        { speaker: 'learner', line: 'When did the Louvre open as a public museum?' },
        { speaker: 'guide', line: 'The Louvre opened to the public in 1793 [Source 1].' },
      ],
    });
    const callGemini = vi.fn(async (prompt) => {
      if (prompt.includes('Research the following topic')) {
        return { text: 'The Louvre in Paris opened to the public in 1793 and holds iconic artworks.', groundingMetadata: webMeta };
      }
      if (prompt.includes('designing an educational dialogue scene')) {
        return 'A student and historian tour the Louvre courtyard.';
      }
      if (prompt.includes('You are a meticulous text editor')) {
        throw new Error('Prose LLM cleanup should NOT run on Dialogue JSON');
      }
      return { text: rawDialogue, groundingMetadata: webMeta };
    });

    const h = makeEngineHarness(callGemini, { sourceTone: 'Dialogue', sourceLength: '800' });
    await h.engine.handleGenerateSource();

    expect(callGemini).toHaveBeenCalledTimes(3);
    expect(h.state.inputText).toContain('**PROF. MOREAU:** The Louvre opened to the public in 1793. [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_%28Paris%29)');
    expect(h.state.inputText).toContain('### Source Text References');
    expect(h.state.inputText).not.toContain('Additional sources found');
    expect(h.state.inputText).not.toMatch(/"dialogue"\s*:/);
  });

  it('keeps Preview Plan Length input editable on backspace/clear and lets teachers dismiss packAction & followUpAction chips', async () => {
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const surfaceRef = { current: null };
    const setSourceLength = vi.fn();
    await act(async () => {
      root.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: '',
        gradeLevel: '9th Grade',
        sourceLength: '1000',
        setSourceLength,
        history: [],
        aiTextAvailable: false,
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surfaceRef,
      }));
    });

    await act(async () => {
      await surfaceRef.current.invoke('planGoal', {
        query: '9th grade 800 words tiered reading lesson on The Louvre and print it',
      });
    });

    const lenInput = container.querySelector('[data-lesson-map-bot-length-input]');
    expect(lenInput).toBeTruthy();
    expect(lenInput.value).toBe('800');

    // Clearing the input must NOT snap back to sourceLength ("1000") or unmount source controls
    const setInputValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    await act(async () => {
      setInputValue.call(lenInput, '');
      lenInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(container.querySelector('[data-lesson-map-bot-length-input]')).toBeTruthy();
    expect(container.querySelector('[data-lesson-map-bot-length-input]').value).toBe('');

    // Retyping and blurring normalizes cleanly
    await act(async () => {
      setInputValue.call(lenInput, '1200');
      lenInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      lenInput.dispatchEvent(new Event('blur', { bubbles: true }));
    });
    expect(surfaceRef.current.getState().pendingBotPlan.sourceLength).toBe('1200');

    // Removing packAction and followUpAction chips clears them from the draft plan
    expect(surfaceRef.current.getState().pendingBotPlan).toMatchObject({
      packAction: 'tiered-reading',
      followUpAction: 'print-export',
    });
    const rmPack = container.querySelector('[data-lesson-map-bot-remove-pack-action]');
    const rmFollow = container.querySelector('[data-lesson-map-bot-remove-followup]');
    expect(rmPack).toBeTruthy();
    expect(rmFollow).toBeTruthy();
    await act(async () => {
      rmPack.click();
      rmFollow.click();
    });
    expect(surfaceRef.current.getState().pendingBotPlan.packAction).toBeNull();
    expect(surfaceRef.current.getState().pendingBotPlan.followUpAction).toBeNull();

    await act(async () => { root.unmount(); });
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
  });

  it('strips inline citation URLs, Markdown, Source Text References, and Additional sources found from Analysis read-aloud and audio exports', () => {
    const isolated = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_analysis_module.js'), 'utf8'))(isolated);
    const clean = isolated.AlloModules.AnalysisView.helpers.cleanTextForSpeech;
    const raw = [
      '## The Louvre Museum',
      '',
      'The **Louvre** stands in *Paris* [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) and hosts [iconic art](https://www.louvre.fr/en).',
      '',
      '---',
      '*About this document: drafted with AI assistance.*',
      '',
      '### Source Text References',
      '1. [Louvre (Paris)](https://en.wikipedia.org/wiki/Louvre_(Paris))',
      '',
      '### Additional sources found',
      '*Search returned these links without a match to a specific claim.*',
      '- [Travel Guide](https://example.edu/travel)',
    ].join('\n');

    const spoken = clean(raw);
    expect(spoken).toBe('The Louvre Museum\n\nThe Louvre stands in Paris and hosts iconic art.');
    expect(spoken).not.toContain('https://');
    expect(spoken).not.toContain('Additional sources found');
    expect(spoken).not.toContain('Source Text References');
    expect(spoken).not.toContain('About this document');

    // Plain prose remains completely unchanged
    expect(clean('The fox jupms over the lazy dog.')).toBe('The fox jupms over the lazy dog.');

    const vaSrc = readFileSync(resolve(process.cwd(), 'view_analysis_source.jsx'), 'utf8');
    expect(vaSrc).toContain('const activePassageText = _analysisCleanTextForSpeech(');
    expect(vaSrc).toContain('handleDownloadAudio(_analysisCleanTextForSpeech(analysisData.originalText)');
  });

  it('preserves keyboard focus across AlloCommandProgress minimize/expand clicks without stealing focus on background error auto-expand', async () => {
    try { sessionStorage.clear(); } catch (_) {}
    const container = document.createElement('div');
    const outsideBtn = document.createElement('button');
    outsideBtn.type = 'button';
    outsideBtn.textContent = 'Outside control';
    document.body.appendChild(outsideBtn);
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: { t: (_k, fb) => fb } }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'bp-focus-test',
          phase: 'generating',
          total: 2,
          currentIndex: 1,
          doneCount: 0,
          failedCount: 0,
          remainingCount: 2,
          currentLabel: 'Glossary',
          rows: [
            { uiId: 'r1', tool: 'glossary', label: 'Glossary', status: 'running' },
            { uiId: 'r2', tool: 'quiz', label: 'Quiz / Check', status: 'planned' },
          ],
        },
      }));
    });

    const minBtn = container.querySelector('[data-allo-progress-toggle="minimize"]');
    expect(minBtn).toBeTruthy();
    await act(async () => { minBtn.click(); });
    const expandBtn = container.querySelector('[data-allo-progress-toggle="expand"]');
    expect(expandBtn).toBeTruthy();
    expect(document.activeElement).toBe(expandBtn);

    // Move focus to an unrelated page button, then trigger a background partial/error auto-expand
    outsideBtn.focus();
    expect(document.activeElement).toBe(outsideBtn);
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'bp-focus-test',
          phase: 'partial',
          total: 2,
          currentIndex: 2,
          doneCount: 1,
          failedCount: 1,
          remainingCount: 0,
          rows: [
            { uiId: 'r1', tool: 'glossary', label: 'Glossary', status: 'landed' },
            { uiId: 'r2', tool: 'quiz', label: 'Quiz / Check', status: 'failed' },
          ],
        },
      }));
    });
    // Auto-expanded cleanly, and did NOT steal focus from outsideBtn
    expect(container.querySelector('[data-allo-progress-toggle="minimize"]')).toBeTruthy();
    expect(document.activeElement).toBe(outsideBtn);

    // Explicit click back to minimize then expand restores focus to the toggled button
    await act(async () => { container.querySelector('[data-allo-progress-toggle="minimize"]').click(); });
    expect(document.activeElement).toBe(container.querySelector('[data-allo-progress-toggle="expand"]'));
    await act(async () => { container.querySelector('[data-allo-progress-toggle="expand"]').click(); });
    expect(document.activeElement).toBe(container.querySelector('[data-allo-progress-toggle="minimize"]'));

    await act(async () => { root.unmount(); });
    try { sessionStorage.clear(); } catch (_) {}
  });

  it('protects standalone Additional sources found trailers and parenthesized URLs containing dots during repairSourceMarkdown', async () => {
    const dottedParenMeta = {
      groundingChunks: [
        { web: { uri: 'https://en.wikipedia.org/wiki/Louvre_(U.S.)', title: 'Louvre Exhibit' } },
      ],
      sourceIdMapping: '1-based',
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({ text: 'The Louvre in Paris shares art with international museums and welcomes millions of visitors.', groundingMetadata: dottedParenMeta })
      .mockResolvedValueOnce({ text: '## The Louvre\n\nThe Louvre lends artworks internationally and draws millions of museum visitors every year [Source 1]', groundingMetadata: dottedParenMeta });

    const h = makeEngineHarness(callGemini);
    await h.engine.handleGenerateSource();

    expect(h.state.inputText).toContain('[⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_%28U.S.%29)');
    expect(h.state.inputText).toContain('### Source Text References');
    expect(h.state.inputText).not.toContain('Louvre_(U.S.\n');
    const ceSrc = readFileSync(resolve(process.cwd(), 'content_engine_source.jsx'), 'utf8');
    expect(ceSrc).toContain('(?:Source Text References|Additional sources found)');
  });

  it('handles parenthesized Wikipedia URLs cleanly across TextPipelineHelpers fixCitationPlacement & sanitizeTruncatedCitations and PureHelpers repairSourceMarkdown', () => {
    const tph = window.AlloModules.TextPipelineHelpers;
    // fixCitationPlacement moves parenthesized Wikipedia citations past terminal punctuation
    expect(tph.fixCitationPlacement('The Louvre stands in Paris [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)).'))
      .toBe('The Louvre stands in Paris. [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris))');

    // sanitizeTruncatedCitations repairs spaces, missing protocol, missing ⁽, and missing outer ) on parenthesized URLs
    expect(tph.sanitizeTruncatedCitations('Fact [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_ (Paris)) stays intact.'))
      .toBe('Fact [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) stays intact.');
    expect(tph.sanitizeTruncatedCitations('Fact [⁽¹⁾](en.wikipedia.org/wiki/Louvre_(Paris)) stays intact.'))
      .toBe('Fact [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) stays intact.');
    expect(tph.sanitizeTruncatedCitations('Fact [¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) stays intact.'))
      .toBe('Fact [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) stays intact.');
    expect(tph.sanitizeTruncatedCitations('Fact [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris) next sentence.'))
      .toBe('Fact [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) next sentence.');

    // PureHelpers.repairSourceMarkdown protects dotted parenthesized URLs, inline code, Additional sources found, and headings after citations
    const pureRepair = window.AlloModules.PureHelpers.repairSourceMarkdown;
    const rawWithDots = 'The Louvre welcomes millions of museum visitors every year in Paris [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(U.S.))';
    expect(pureRepair(rawWithDots)).toContain('[⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(U.S.))');

    const rawWithHeading = 'The Louvre opened to the public in 1793. [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) ## Collections\n\nIt displays thousands of artworks.';
    expect(pureRepair(rawWithHeading)).toContain('[⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris))\n\n## Collections');

    // Trimming an unfinished fragment after a cited sentence must keep the sentence's citation intact
    const rawWithTruncatedTail = 'The Louvre opened to the public in 1793. [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) Later the museum expand';
    const trimmedTail = pureRepair(rawWithTruncatedTail);
    expect(trimmedTail).toContain('[⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris))');
    expect(trimmedTail).not.toContain('Later the museum expand');

    const rawWithCodeAndAdditional = 'The sun warms lakes and rivers across the valley. Rain falls. `samples[1]`\n\n### Additional sources found\n- [Guide](https://example.edu/guide)';
    const repairedAdditional = pureRepair(rawWithCodeAndAdditional);
    expect(repairedAdditional).toContain('`samples[1]`');
    expect(repairedAdditional).toContain('### Additional sources found');

    // UDL Chat honors natural length phrases without applyGradeLengthPolicy and preserves overrides in fullpack_context
    const UdlChat = window.AlloModules.UdlChat;
    expect(UdlChat.normalizeSourceGenerationConfig({ topic: 'The Louvre' }, { userQuery: 'deep dive lesson on The Louvre' }).length).toBe('2000');
    expect(UdlChat.normalizeSourceGenerationConfig({ topic: 'The Louvre' }, { userQuery: 'extended research lesson on The Louvre' }).length).toBe('1200');
    const chatSrc = readFileSync(resolve(process.cwd(), 'udl_chat_source.jsx'), 'utf8');
    expect(chatSrc).toContain('const fullpackOverrides = _sourceGenerationOverrides(fullpackSourceCfg);');
    expect(chatSrc).toContain('await handleGenerateSource(fullpackOverrides);');
  });

  it('strips parenthesized Wikipedia links cleanly in shared PhaseK TTS/Karaoke/formatInlineText and covers reading-theme Dark & High Contrast in AlloCommandProgress', () => {
    loadAlloModule('phase_k_helpers_module.js');
    const pk = window.AlloModules.PhaseKHelpers;
    const kr = window.AlloModules.KaraokeResourceReadAloud;
    const { renderToStaticMarkup } = require('../desktop/web-app/node_modules/react-dom/server');

    // sanitizeTtsText / toSpokenText leaves zero dangling ')' on parenthesized Wikipedia citations and no stray space before periods
    expect(pk.sanitizeTtsText('The Louvre stands in Paris [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)).'))
      .toBe('The Louvre stands in Paris.');
    expect(pk.sanitizeTtsText('See [Louvre (Paris)](https://en.wikipedia.org/wiki/Louvre_(Paris)) today.'))
      .toBe('See Louvre (Paris) today.');

    // formatInlineText keeps balanced parenthesized Wikipedia links intact
    const renderedInline = renderToStaticMarkup(React.createElement(
      'p',
      null,
      pk.formatInlineText(
        'Visit [Louvre (Paris)](https://en.wikipedia.org/wiki/Louvre_(Paris)) for art.',
        false,
        false,
        {
          highlightGlossaryTerms: (x) => x,
          latestGlossary: [],
          MathSymbol: ({ text }) => React.createElement('span', null, text),
          t: (_k, fb) => fb || '',
          warnLog: () => {},
          history: [],
        }
      )
    ));
    expect(renderedInline).toContain('href="https://en.wikipedia.org/wiki/Louvre_(Paris)"');
    expect(renderedInline).not.toContain('</a>) for art');

    // KaraokeResourceReadAloud.collectParts omits Source Text References & Additional sources found for Analysis items
    const parts = kr.collectParts({
      type: 'analysis',
      data: {
        originalText: [
          'The Louvre stands in Paris [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)).',
          '',
          '### Source Text References',
          '1. [Louvre (Paris)](https://en.wikipedia.org/wiki/Louvre_(Paris))',
          '',
          '### Additional sources found',
          '- [Extra Guide](https://example.edu/extra)',
        ].join('\n'),
      },
    });
    expect(parts.length).toBe(1);
    expect(parts[0].text).not.toContain('Source Text References');
    expect(parts[0].text).not.toContain('Additional sources found');

    // AlloCommandProgress injects reading-theme dark & highContrast selectors including details badge & inverted running row
    const cmdSrc = readFileSync(resolve(process.cwd(), 'allo_commands_source.jsx'), 'utf8');
    expect(cmdSrc).toContain(':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-command-progress="true"]');
    expect(cmdSrc).toContain(':is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-command-progress="true"] [data-allo-progress-rows] > span[data-row-status="running"]');
    expect(cmdSrc).toContain('[data-allo-progress-details-badge], [data-allo-progress-rows]');
  });

  it('deduplicates canonical web URLs in WebSearchProvider, renders reference caveats without literal Markdown asterisks, and allows clearing Preview Plan image style / DOK / standards', async () => {
    // 1. WebSearchProvider deduplicates http vs https, trailing slash, hash, and %28/%29
    const meta = WebSearchProvider._buildGroundingMetadata([
      { title: 'Louvre (Paris)', url: 'https://en.wikipedia.org/wiki/Louvre_(Paris)/', snippet: 'First entry.' },
      { title: 'Louvre dup', url: 'http://en.wikipedia.org/wiki/Louvre_%28Paris%29#History', snippet: 'Duplicate entry.' },
      { title: 'Louvre Official', url: 'https://www.louvre.fr/en', snippet: 'Second distinct entry.' },
    ]);
    expect(meta.groundingChunks).toHaveLength(2);
    expect(meta.groundingChunks[0].web.uri).toContain('Louvre_(Paris)');
    expect(meta.groundingChunks[1].web.uri).toBe('https://www.louvre.fr/en');

    // 2. Shared reference renderer renders *caveat* lines as <em> without raw asterisks in both primary and additional sections
    const { renderToStaticMarkup } = require('../desktop/web-app/node_modules/react-dom/server');
    const isolated = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_analysis_module.js'), 'utf8'))(isolated);
    const refHtml = renderToStaticMarkup(isolated.AlloModules.renderSourceReferences({
      referencesText: [
        '### Source Text References',
        '*These sources were surfaced by AI-assisted search — confirm each one before citing.*',
        '1. [Louvre Official](https://www.louvre.fr/en)',
        '',
        '### Additional sources found',
        '*Search returned these links without a match to a specific claim.*',
        '- [Travel Guide](https://example.edu/guide)',
      ].join('\n'),
      headerPattern: /^#{1,6}[ \t]+Source[ \t]+Text[ \t]+References[ \t]*$/gim,
      t: () => '',
      className: '',
    }));
    expect(refHtml).toContain('<em class="italic text-slate-600">These sources were surfaced by AI-assisted search — confirm each one before citing.</em>');
    expect(refHtml).not.toContain('*These sources');
    expect(refHtml).toContain('Search returned these links without a match to a specific claim.');
    expect(refHtml).not.toContain('*Search returned');

    // 3. Clearing pre-populated image style / DOK / standards in Preview Plan does NOT snap back and clears on Apply
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const surfaceRef = { current: null };
    const setUniversalImageStyle = vi.fn();
    const setDokLevel = vi.fn();
    const setStandardsInput = vi.fn();
    await act(async () => {
      root.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: '',
        gradeLevel: '9th Grade',
        toolOptions: {
          dokLevel: 'Level 3: Strategic Thinking',
          setDokLevel,
          universalImageStyle: 'watercolor',
          setUniversalImageStyle,
          standardsInput: 'NGSS 5-LS2-1',
          setStandardsInput,
        },
        history: [],
        aiTextAvailable: false,
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surfaceRef,
      }));
    });

    await act(async () => {
      await surfaceRef.current.invoke('planGoal', {
        query: '9th grade 800 words lesson on The Louvre',
      });
    });

    const imgInput = container.querySelector('[data-lesson-map-bot-image-style-input]');
    const stdInput = container.querySelector('[data-lesson-map-bot-standards-input]');
    const dokSelect = container.querySelector('[data-lesson-map-bot-dok-select]');
    expect(imgInput.value).toBe('watercolor');
    expect(stdInput.value).toBe('NGSS 5-LS2-1');
    expect(dokSelect.value).toBe('Level 3: Strategic Thinking');

    const setInputValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    const setSelectValue = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    await act(async () => {
      setInputValue.call(imgInput, '');
      imgInput.dispatchEvent(new Event('input', { bubbles: true }));
      setInputValue.call(stdInput, '');
      stdInput.dispatchEvent(new Event('input', { bubbles: true }));
      setSelectValue.call(dokSelect, '');
      dokSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(container.querySelector('[data-lesson-map-bot-image-style-input]').value).toBe('');
    expect(container.querySelector('[data-lesson-map-bot-standards-input]').value).toBe('');
    expect(container.querySelector('[data-lesson-map-bot-dok-select]').value).toBe('');

    await act(async () => {
      await surfaceRef.current.invoke('applyOnly', {});
    });
    expect(setUniversalImageStyle).toHaveBeenCalledWith('');
    expect(setStandardsInput).toHaveBeenCalledWith('');
    expect(setDokLevel).toHaveBeenCalledWith('');

    await act(async () => { root.unmount(); });
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
  });

  it('preserves explicit clears across Refine plan and overrides stale cardOptState on Apply & Build, reports accurate pack failure narration without cross-contaminating blueprint cards, and strips truncated parenthesized citation URLs', async () => {
    // 1. sanitizeTruncatedCitations preserves complete parenthesized URLs, repairs missing outer ")" before whitespace/newline (R5), and strips genuinely truncated parenthesized URLs at EOL/EOF (S1/S2)
    const tph = window.AlloModules.TextPipelineHelpers;
    expect(tph.sanitizeTruncatedCitations('The Louvre stands in Paris. [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris))'))
      .toBe('The Louvre stands in Paris. [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris))');
    expect(tph.sanitizeTruncatedCitations('The Louvre stands in Paris. [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)\nNext paragraph.'))
      .toBe('The Louvre stands in Paris. [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris))\nNext paragraph.');
    expect(tph.sanitizeTruncatedCitations('The Louvre stands in Paris. [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Par\nNext paragraph.'))
      .toBe('The Louvre stands in Paris. \nNext paragraph.');
    expect(tph.sanitizeTruncatedCitations('The Louvre stands in Paris. [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)'))
      .toBe('The Louvre stands in Paris. ');
    expect(tph.sanitizeTruncatedCitations('Facts [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) [⁽²⁾](https://en.wikipedia.org/wiki/Mona_Lisa_(painting)'))
      .toBe('Facts [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) ');

    // 2. Explicit "" clears in Preview Plan survive follow-up Refine plan AND override stale cardOptState during immediate Apply & Build (including quiz)
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const surfaceRef = { current: null };
    const handleGenerate = vi.fn().mockResolvedValue(true);
    const setUniversalImageStyle = vi.fn();
    const setDokLevel = vi.fn();
    const setStandardsInput = vi.fn();
    await act(async () => {
      root.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: 'The Louvre in Paris houses thousands of artworks from ancient civilizations to the nineteenth century.',
        gradeLevel: '9th Grade',
        toolOptions: {
          dokLevel: 'Level 3: Strategic Thinking',
          setDokLevel,
          universalImageStyle: 'watercolor',
          setUniversalImageStyle,
          standardsInput: 'NGSS 5-LS2-1',
          setStandardsInput,
        },
        history: [],
        aiTextAvailable: true,
        handleGenerate,
        onOpenViewer: vi.fn(),
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surfaceRef,
      }));
    });

    await act(async () => {
      await surfaceRef.current.invoke('planGoal', {
        query: '9th grade lesson on The Louvre with quiz and glossary',
      });
    });

    const imgInput = container.querySelector('[data-lesson-map-bot-image-style-input]');
    const stdInput = container.querySelector('[data-lesson-map-bot-standards-input]');
    const dokSelect = container.querySelector('[data-lesson-map-bot-dok-select]');
    const setInputValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    const setSelectValue = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
    await act(async () => {
      setInputValue.call(imgInput, '');
      imgInput.dispatchEvent(new Event('input', { bubbles: true }));
      setInputValue.call(stdInput, '');
      stdInput.dispatchEvent(new Event('input', { bubbles: true }));
      setSelectValue.call(dokSelect, '');
      dokSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });

    // Follow-up Refine plan must preserve explicit "" clears instead of snapping back to stale workspace values
    await act(async () => {
      await surfaceRef.current.invoke('planGoal', {
        query: 'also add a timeline',
      });
    });
    expect(container.querySelector('[data-lesson-map-bot-image-style-input]').value).toBe('');
    expect(container.querySelector('[data-lesson-map-bot-standards-input]').value).toBe('');
    expect(container.querySelector('[data-lesson-map-bot-dok-select]').value).toBe('');

    // Immediate Apply & Build must forward cleared "" values even onto quiz (where toolCfg has stale cardOptState)
    await act(async () => {
      await surfaceRef.current.invoke('approveBuild', {});
    });
    const quizCall = handleGenerate.mock.calls.find((call) => call[0] === 'quiz');
    expect(quizCall).toBeTruthy();
    expect(quizCall[4].dokLevel).toBe('');
    expect(quizCall[4].standardsInput).toBe('');
    expect(quizCall[4].standardsPromptString).toBe('');
    expect(quizCall[4].universalImageStyle).toBe('');

    // 3. Partial failure pack emits accurate "1 of 2 ready · 1 failed" narration AND AlloCommandProgress does not cross-contaminate an unrelated settled blueprint error card
    const progressEvents = [];
    const onBp = (e) => progressEvents.push(e.detail);
    window.addEventListener('alloflow:blueprint-progress', onBp);

    const progHost = document.createElement('div');
    document.body.appendChild(progHost);
    const progRoot = createRoot(progHost);
    await act(async () => {
      progRoot.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: {}, t: (_k, fb) => fb }));
    });
    // Seed an existing settled blueprint error card with total=2
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:command-state', {
        detail: {
          commandId: 'run_lesson_blueprint',
          status: 'error',
          label: 'Generate the lesson plan',
          narration: 'Earlier blueprint error',
          startedAt: 1001,
        },
      }));
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'bp-old',
          source: 'blueprint',
          phase: 'partial',
          total: 2,
          currentIndex: 2,
          doneCount: 1,
          failedCount: 1,
          remainingCount: 0,
          narration: 'Earlier blueprint error',
          rows: [],
        },
      }));
    });

    // Now run a failing 2-box Lesson Map pack (1 succeeds, 1 fails)
    const partialGenerate = vi.fn()
      .mockResolvedValueOnce(true)
      .mockRejectedValueOnce(new Error('Provider timeout'));
    await act(async () => {
      root.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: 'The Louvre in Paris houses thousands of artworks.',
        gradeLevel: '9th Grade',
        history: [],
        aiTextAvailable: true,
        handleGenerate: partialGenerate,
        onOpenViewer: vi.fn(),
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surfaceRef,
      }));
    });
    await act(async () => {
      await surfaceRef.current.invoke('planGoal', {
        query: '9th grade lesson on The Louvre with quiz and glossary',
      });
    });
    await act(async () => {
      await surfaceRef.current.invoke('approveBuild', {});
    });

    const settledPack = progressEvents.filter((d) => d.source === 'lesson-map-pack').slice(-1)[0];
    expect(settledPack).toBeTruthy();
    expect(settledPack.phase).toBe('partial');
    expect(settledPack.doneCount).toBe(1);
    expect(settledPack.failedCount).toBe(1);
    expect(settledPack.narration).toBe('1 of 2 ready · 1 failed');

    // Original settled run_lesson_blueprint error card must keep its own narration intact
    expect(progHost.textContent).toContain('Earlier blueprint error');
    expect(progHost.textContent).toContain('1 of 2 ready · 1 failed');

    window.removeEventListener('alloflow:blueprint-progress', onBp);
    await act(async () => { progRoot.unmount(); root.unmount(); });
    progHost.remove();
    container.remove();
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
  });

  it('expands [Sources 1-3] ranges without leaking URL digits as ghost citations, syncs handleStopBlueprintRun immediately to AlloCommandProgress, places About-this-document disclaimer below Additional sources found, and resolves Pre-K & spelled-out grades in UdlChat', async () => {
    // 1. convertExplicitSourceTokens expands [Sources 1-3] & never fabricates citations from digits inside URLs
    const threeChunkMeta = {
      groundingChunks: [
        { web: { uri: 'https://museum.org/gallery/3/louvre', title: 'Louvre Gallery 3' } },
        { web: { uri: 'https://www.britannica.com/topic/Louvre-Museum', title: 'Britannica Louvre' } },
        { web: { uri: 'https://www.louvre.fr/en/explore', title: 'Louvre Official' } },
      ],
      sourceIdMapping: '1-based',
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({ text: 'The Louvre opened to the public in 1793 and displays artworks across three wings in Paris.', groundingMetadata: threeChunkMeta })
      .mockResolvedValueOnce({
        text: [
          '## The Louvre',
          '',
          'Gallery 3 houses classical sculpture [Source 1](https://museum.org/gallery/3/louvre).',
          'Together the wings cover centuries of world heritage [Sources 1-2] and welcome millions of visitors (Source 3).',
        ].join('\n'),
        groundingMetadata: threeChunkMeta,
      });
    const h = makeEngineHarness(callGemini);
    await h.engine.handleGenerateSource();
    // First sentence must cite ONLY source 1 — NOT source 3 from "/gallery/3/" in the URL!
    const firstSentence = h.state.inputText.split('\n').find((line) => line.includes('Gallery 3 houses classical sculpture')) || '';
    expect(firstSentence).toContain('[⁽¹⁾](https://museum.org/gallery/3/louvre)');
    expect(firstSentence).not.toContain('⁽³⁾');
    // Range [Sources 1-2] expands cleanly with no corrupted bracket or "-2]" remnant
    expect(h.state.inputText).toContain('[⁽¹⁾](https://museum.org/gallery/3/louvre) [⁽²⁾](https://www.britannica.com/topic/Louvre-Museum)');
    expect(h.state.inputText).toContain('[⁽³⁾](https://www.louvre.fr/en/explore)');
    expect(h.state.inputText).not.toContain('-2]');
    expect(h.state.inputText).not.toContain('[Sources');

    // 2. UdlChat._normalizeSourceGrade preserves Pre-K and resolves spelled-out ordinals / school bands
    const UdlChat = window.AlloModules.UdlChat;
    expect(UdlChat.normalizeSourceGenerationConfig({ topic: 'Shapes', grade: 'Pre-K' }).grade).toBe('Pre-K');
    expect(UdlChat.normalizeSourceGenerationConfig({ topic: 'The Louvre', grade: 'ninth grade' }).grade).toBe('9th Grade');
    expect(UdlChat.normalizeSourceGenerationConfig({ topic: 'Cells', grade: 'middle school' }).grade).toBe('7th Grade');
    expect(UdlChat.normalizeSourceGenerationConfig({ topic: 'Civics', grade: 'high school' }).grade).toBe('10th Grade');

    // 3. shared_source_references places intro note above Additional sources links and About-this-document disclaimer below them
    const { renderToStaticMarkup } = require('../desktop/web-app/node_modules/react-dom/server');
    const isolated = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_analysis_module.js'), 'utf8'))(isolated);
    const refHtml = renderToStaticMarkup(isolated.AlloModules.renderSourceReferences({
      referencesText: [
        '### Additional sources found',
        '',
        '*Search returned these links without a match to a specific claim. Review them before citing.*',
        '',
        '- [Louvre Official](https://www.louvre.fr/en)',
        '',
        '---',
        '',
        '*About this document: drafted with AI assistance. No web sources could be matched to specific claims.*',
      ].join('\n'),
      headerPattern: /^#{1,6}[ \t]+Source[ \t]+Text[ \t]+References[ \t]*$/gim,
      t: () => '',
      className: '',
    }));
    const introIdx = refHtml.indexOf('Search returned these links without a match');
    const listIdx = refHtml.indexOf('<ul ');
    const disclaimerIdx = refHtml.indexOf('data-additional-sources-disclaimer="true"');
    expect(introIdx).toBeGreaterThan(-1);
    expect(listIdx).toBeGreaterThan(introIdx);
    expect(disclaimerIdx).toBeGreaterThan(listIdx);
    expect(refHtml).toContain('About this document: drafted with AI assistance.');
    expect(refHtml).not.toContain('*About this document:');

    // 4. handleStopBlueprintRun immediately updates active AlloCommandProgress card with stopping narration & hides Cancel
    loadAlloModule('generation_matrix_module.js');
    loadAlloModule('phase_o_misc_handlers_module.js');
    const phaseO = window.AlloModules.PhaseOHandlers;
    const progHost = document.createElement('div');
    document.body.appendChild(progHost);
    const progRoot = createRoot(progHost);
    await act(async () => {
      progRoot.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: {}, t: (_k, fb) => fb }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:command-state', {
        detail: {
          commandId: 'run_lesson_blueprint',
          status: 'pending',
          label: 'Generate the lesson plan',
          narration: 'Generating the reviewed lesson plan...',
          cancellable: true,
          startedAt: 2026,
        },
      }));
    });
    let releaseFirstStep;
    const stepStarted = new Promise((res) => { releaseFirstStep = res; });
    let finishStep;
    const stepGate = new Promise((res) => { finishStep = res; });
    const noop = () => {};
    let execPromise;
    await act(async () => {
      execPromise = phaseO.handleExecuteBlueprint({
        activeBlueprint: {
          id: 'bp-stop-sync',
          globalSettings: { gradeLevel: '9th Grade', language: 'English' },
          resourcePlan: [
            { uiId: 'row-1', tool: 'glossary', directive: 'Key Louvre terms' },
            { uiId: 'row-2', tool: 'quiz', directive: 'Check understanding' },
          ],
        },
        sourceTopic: 'The Louvre',
        inputText: 'The Louvre in Paris houses thousands of artworks.',
        gradeLevel: '9th Grade',
        leveledTextLanguage: 'English',
        currentUiLanguage: 'English',
        selectedLanguages: [],
        studentInterests: [],
        history: [],
        setGradeLevel: noop,
        setSourceTone: noop,
        applyDetailedAutoConfig: noop,
        handleGenerate: vi.fn(async () => {
          releaseFirstStep();
          await stepGate;
          return { id: 'item-1', type: 'glossary', data: [] };
        }),
        setIsExecutingBlueprint: noop,
        setBlueprintExecutionResult: noop,
        setGuidedFlowState: noop,
        setUdlMessages: noop,
        setIsProcessing: noop,
        setPersistedLessonDNA: noop,
        addToast: noop,
        warnLog: noop,
        t: () => undefined,
      });
      await stepStarted;
    });
    expect(progHost.querySelector('button[data-allo-progress-cancel]') || Array.from(progHost.querySelectorAll('button')).find((b) => /cancel/i.test(b.textContent || ''))).toBeTruthy();

    await act(async () => {
      expect(phaseO.handleStopBlueprintRun()).toBe(true);
    });
    expect(progHost.textContent).toContain('Stopping after the current resource finishes...');
    expect(Array.from(progHost.querySelectorAll('button')).find((b) => /cancel/i.test(b.textContent || ''))).toBeFalsy();

    finishStep();
    await act(async () => { await execPromise; });
    await act(async () => { progRoot.unmount(); });
    progHost.remove();
  });

  it('syncs inline Lesson Map pack Stop & voice stopBuild immediately to AlloCommandProgress, shows Paused badge on source-choice pause, and strips range/parenthesized/evidence fallback citations', async () => {
    // 1. Inline Lesson Map pack Stop button immediately syncs "Stopping after the current resource finishes..." & hides Cancel on AlloCommandProgress
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
    const progHost = document.createElement('div');
    const lmHost = document.createElement('div');
    document.body.appendChild(progHost);
    document.body.appendChild(lmHost);
    const progRoot = createRoot(progHost);
    const lmRoot = createRoot(lmHost);
    await act(async () => {
      progRoot.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: {}, t: (_k, fb) => fb }));
    });
    let releaseStep1;
    const step1Started = new Promise((res) => { releaseStep1 = res; });
    let finishStep1;
    const step1Gate = new Promise((res) => { finishStep1 = res; });
    const surfaceRef = { current: null };
    const handleGenerate = vi.fn(async () => {
      releaseStep1();
      await step1Gate;
      return true;
    });
    await act(async () => {
      lmRoot.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: 'The Louvre in Paris houses thousands of artworks from ancient civilizations.',
        gradeLevel: '9th Grade',
        history: [],
        aiTextAvailable: true,
        handleGenerate,
        onOpenViewer: vi.fn(),
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surfaceRef,
      }));
    });
    await act(async () => {
      await surfaceRef.current.invoke('planGoal', {
        query: '9th grade lesson on The Louvre with quiz and glossary',
      });
    });
    let buildPromise;
    await act(async () => {
      buildPromise = surfaceRef.current.invoke('approveBuild', {});
      await step1Started;
    });
    // Floating tracker shows active Cancel button before Stop is pressed
    expect(Array.from(progHost.querySelectorAll('button')).find((b) => /cancel/i.test(b.textContent || ''))).toBeTruthy();

    // Pressing the inline Lesson Map Stop button immediately syncs the floating tracker
    const inlineStopBtn = lmHost.querySelector('[data-lesson-map-pack-stop]');
    expect(inlineStopBtn).toBeTruthy();
    await act(async () => { inlineStopBtn.click(); });
    expect(progHost.textContent).toContain('Stopping after the current resource finishes...');
    expect(Array.from(progHost.querySelectorAll('button')).find((b) => /cancel/i.test(b.textContent || ''))).toBeFalsy();

    finishStep1();
    await act(async () => { await buildPromise; });

    // 2. Source-choice pause (failedCount === 0, phase === 'failed'/'partial') shows "Paused" badge instead of "0 failed"
    const ambiguousGenerate = vi.fn().mockRejectedValue(Object.assign(new Error('Choose a reading first.'), { code: 'allo/source-ambiguous' }));
    await act(async () => {
      lmRoot.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: 'The Louvre in Paris houses thousands of artworks from ancient civilizations.',
        gradeLevel: '9th Grade',
        history: [],
        aiTextAvailable: true,
        handleGenerate: ambiguousGenerate,
        onOpenViewer: vi.fn(),
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surfaceRef,
      }));
    });
    await act(async () => {
      await surfaceRef.current.invoke('planGoal', {
        query: '9th grade lesson on The Louvre with quiz and glossary',
      });
    });
    await act(async () => {
      await surfaceRef.current.invoke('approveBuild', {});
    });
    expect(progHost.textContent).toContain('0/2 · Paused');
    expect(progHost.textContent).not.toContain('0 failed');
    // Minimized pill also shows "0/2 · Paused"
    await act(async () => { progHost.querySelector('[data-allo-progress-toggle="minimize"]').click(); });
    expect(progHost.textContent).toContain('0/2 · Paused');
    expect(progHost.textContent).not.toContain('0 failed');

    await act(async () => { progRoot.unmount(); lmRoot.unmount(); });
    progHost.remove();
    lmHost.remove();
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}

    // 3. Ungrounded section fallback cleanup strips range/parenthesized/evidence markers and Additional sources found while keeping inline code intact
    let sectionSearchFailCalls = 0;
    const fallbackGemini = vi.fn(async (prompt, isJson, useSearch) => {
      if (prompt.includes('Research the following topic')) {
        return {
          text: 'The Louvre in Paris opened in 1793 and houses thousands of works across historic wings.',
          groundingMetadata: {
            groundingChunks: [{ web: { uri: 'https://www.louvre.fr/en', title: 'Louvre Official' } }],
            sourceIdMapping: '1-based',
          },
        };
      }
      if (useSearch) {
        sectionSearchFailCalls++;
        throw new Error('Section search temporarily unavailable');
      }
      return [
        '## The Louvre',
        '',
        'The museum opened in 1793 [Sources 1-3] and spans centuries (Source 2) with `samples[1]` preserved [evidence-1] [1-2].',
        '',
        '### Additional sources found',
        '- [Invented](https://example.edu/fake)',
      ].join('\n');
    });
    const h = makeEngineHarness(fallbackGemini);
    await h.engine.handleGenerateSource();
    expect(sectionSearchFailCalls).toBeGreaterThan(0);
    expect(h.state.inputText).toContain('The museum opened in 1793');
    expect(h.state.inputText).toContain('`samples[1]`');
    expect(h.state.inputText).not.toContain('[Sources 1-3]');
    expect(h.state.inputText).not.toContain('(Source 2)');
    expect(h.state.inputText).not.toContain('[evidence-1]');
    expect(h.state.inputText).not.toContain('[1-2]');
    expect(h.state.inputText).not.toContain('https://example.edu/fake');
  });

  it('parses word-count ranges without digit-gluing across UtilsPure/LessonMap/UdlChat, blocks credentialed links and strips standalone About-this-document caveats in Analysis & Simplified exports, and keeps exported word counts prose-only', () => {
    // 1. Range word counts never glue into 5000 across UtilsPure, LessonMapView, and UdlChat
    const UtilsPure = window.AlloModules.UtilsPure;
    const UdlChat = window.AlloModules.UdlChat;
    expect(UtilsPure.resolvePlannedSourceLength('800-1000', { gradeLevel: '9th Grade' })).toBe('900');
    expect(UtilsPure.resolvePlannedSourceLength('600–800 words', { gradeLevel: '9th Grade' })).toBe('700');
    expect(UtilsPure.resolvePlannedSourceLength('1000', { gradeLevel: '9th Grade', userQuery: '9th grade 600-800 words lesson on The Louvre' })).toBe('700');
    // Date ranges like 1793-1815 without "words" must NOT be mistaken for word counts
    expect(UtilsPure.resolvePlannedSourceLength('800', { gradeLevel: '9th Grade', userQuery: '9th grade lesson on The Louvre (1793-1815)' })).toBe('800');

    const lmPlan = LessonMapMod.parseLessonMapIntent(
      { branch: 'lesson', sourceMode: 'write_ai', topic: 'The Louvre', gradeLevel: '9th Grade', sourceLength: '800-1000', boxes: ['quiz'] },
      '9th grade lesson on The Louvre'
    );
    expect(lmPlan.sourceLength).toBe('900');

    expect(UdlChat.normalizeSourceGenerationConfig({ topic: 'The Louvre', length: '800-1000 words' }).length).toBe('900');
    expect(UdlChat.normalizeSourceGenerationConfig({ topic: 'The Louvre' }, { userQuery: '600 to 800 words lesson on The Louvre' }).length).toBe('700');

    // 2. AnalysisView: blocks credentialed URLs, strips standalone "---\n\n*About this document:...*" from speech, wordCount, and Student Reading Copy
    const isolatedAnalysis = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_analysis_module.js'), 'utf8'))(isolatedAnalysis);
    const analysisHelpers = isolatedAnalysis.AlloModules.AnalysisView.helpers;
    const sampleWithCaveat = [
      'The Louvre stands in Paris [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) near [secret](https://user:pass@evil.example/steal).',
      '',
      '---',
      '',
      '*About this document: drafted with AI assistance. Search returned no source links. Check facts, figures and quotations before classroom use.*',
    ].join('\n');
    expect(analysisHelpers.cleanTextForSpeech(sampleWithCaveat)).not.toContain('About this document');
    const audit = analysisHelpers.analysisAuditReport({ originalText: sampleWithCaveat });
    expect(audit.wordCount).toBe(7); // "The Louvre stands in Paris near secret"

    const studentBrief = analysisHelpers.analysisBuildBriefHtml({
      includeTeacherNotes: false,
      title: 'The Louvre',
      data: { originalText: sampleWithCaveat },
    });
    expect(studentBrief).not.toContain('About this document');
    expect(studentBrief).not.toContain('user:pass@evil.example');
    expect(studentBrief).toContain('https://en.wikipedia.org/wiki/Louvre_(Paris)');

    // 3. SimplifiedView: strips standalone "---\n\n*About this document:...*" from student reading HTML export & excludes superscript citations from word count
    const isolatedSimplified = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_simplified_module.js'), 'utf8'))(isolatedSimplified);
    const simpHtml = isolatedSimplified.AlloModules.SimplifiedView.helpers.buildReadingHtml({
      title: 'The Louvre',
      text: [
        'The Louvre opened in Paris [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)).',
        '',
        '---',
        '',
        '*About this document: drafted with AI assistance. Search returned no source links.*',
      ].join('\n'),
    });
    expect(simpHtml).not.toContain('About this document');
    expect(simpHtml).toContain('<strong>Words:</strong> 5');
  });

  it('strips range/parenthesized citation markers and double-newline About-this-document caveats in PhaseK TTS/Karaoke, preserves write_ai/topic/length on offline follow-up prompts, and supports range/natural length and explicit clears in plan refinement', async () => {
    // 1. PhaseKHelpers.sanitizeTtsText & KaraokeResourceReadAloud.collectParts
    loadAlloModule('phase_k_helpers_module.js');
    const pk = window.AlloModules.PhaseKHelpers;
    const kr = window.AlloModules.KaraokeResourceReadAloud;
    expect(pk.sanitizeTtsText('The museum opened in 1793 [Sources 1-3] and welcomes visitors (Source 2) [1-2] [evidence-1].'))
      .toBe('The museum opened in 1793 and welcomes visitors.');

    const analysisParts = kr.collectParts({
      type: 'analysis',
      data: {
        originalText: [
          'The Louvre stands in Paris.',
          '',
          '---',
          '',
          '*About this document: drafted with AI assistance. Search returned no source links.*',
        ].join('\n'),
      },
    });
    expect(analysisParts).toHaveLength(1);
    expect(analysisParts[0].text).toBe('The Louvre stands in Paris.');

    // 2. Offline LessonMapView preserves write_ai, clean topic, length, and research alongside followUpAction & parses word-count ranges
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    const surfaceRef = { current: null };
    await act(async () => {
      root.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: '',
        gradeLevel: '9th Grade',
        history: [],
        aiTextAvailable: false,
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surfaceRef,
      }));
    });
    await act(async () => {
      await surfaceRef.current.invoke('planGoal', {
        query: '9th grade 800 words research lesson on The Louvre and print it',
      });
    });
    const printLessonPlan = surfaceRef.current.getState().pendingBotPlan;
    expect(printLessonPlan.sourceMode).toBe('write_ai');
    expect(printLessonPlan.topic).toBe('The Louvre');
    expect(printLessonPlan.sourceLength).toBe('800');
    expect(printLessonPlan.includeCitations).toBe(true);
    expect(printLessonPlan.followUpAction).toBe('print-export');

    await act(async () => {
      await surfaceRef.current.invoke('planGoal', {
        query: '9th grade 600-800 words lesson on The Louvre',
      });
    });
    expect(surfaceRef.current.getState().pendingBotPlan.sourceLength).toBe('700');

    // 3. Plan voice/text refinement supports word-count ranges, natural lengths, and explicit clears
    const basePlan = {
      branch: 'lesson',
      sourceMode: 'write_ai',
      topic: 'The Louvre',
      gradeLevel: '9th Grade',
      sourceLength: '1000',
      standardsInput: 'NGSS 5-LS2-1',
      dokLevel: 'Level 3: Strategic Thinking',
      universalImageStyle: 'watercolor',
      boxes: ['quiz'],
    };
    const r1 = LessonMapMod.applyLessonMapPlanVoiceRefinement(basePlan, 'make it 600-800 words', []);
    expect(r1.updatedPlan.sourceLength).toBe('700');
    const r2 = LessonMapMod.applyLessonMapPlanVoiceRefinement(r1.updatedPlan, 'make it a deep dive', []);
    expect(r2.updatedPlan.sourceLength).toBe('2000');
    const r3 = LessonMapMod.applyLessonMapPlanVoiceRefinement(r2.updatedPlan, 'clear standards, clear DOK, and remove image style', []);
    expect(r3.updatedPlan.standardsInput).toBe('');
    expect(r3.updatedPlan.dokLevel).toBe('');
    expect(r3.updatedPlan.universalImageStyle).toBe('');

    await act(async () => { root.unmount(); });
    host.remove();
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
  });

  it('filters credentialed/non-http citation chunks across content engine, strips unresolved Dialogue range markers cleanly, drops stale settled bp cards when a new blueprint command starts, and displays Emojis: Off pill in Preview Plan', async () => {
    // 1. Credentialed / javascript chunk URIs are rejected in ContentEngine filterSources & never leak into inline links or Source Text References
    const mixedMeta = {
      groundingChunks: [
        { web: { uri: 'https://www.louvre.fr/en', title: 'Louvre Official' } },
        { web: { uri: 'https://user:pass@evil.example/steal', title: 'Credentialed Link' } },
        { web: { uri: 'javascript:alert(1)', title: 'Bad Scheme' } },
      ],
      sourceIdMapping: '1-based',
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({ text: 'The Louvre opened to the public in 1793 in Paris and displays iconic art.', groundingMetadata: mixedMeta })
      .mockResolvedValueOnce({
        text: '## The Louvre\n\nThe Louvre opened to the public in 1793 [Source 1]. Unsafe refs [Source 2] [Source 3] must be stripped.',
        groundingMetadata: mixedMeta,
      });
    const h = makeEngineHarness(callGemini);
    await h.engine.handleGenerateSource();
    expect(h.state.inputText).toContain('[⁽¹⁾](https://www.louvre.fr/en)');
    expect(h.state.inputText).not.toContain('user:pass@evil.example');
    expect(h.state.inputText).not.toContain('javascript:alert');
    expect(h.state.inputText).not.toContain('⁽²⁾');
    expect(h.state.inputText).not.toContain('⁽³⁾');

    // 2. Dialogue deterministic cleanup strips unresolved [Sources 8-9] / (Source 99) / [evidence-9] cleanly
    const dialogueMeta = {
      groundingChunks: [
        { web: { uri: 'https://www.louvre.fr/en', title: 'Louvre Official' } },
      ],
      sourceIdMapping: '1-based',
    };
    const rawDialogue = JSON.stringify({
      title: 'Louvre Tour',
      setting: 'Inside the courtyard.',
      characters: { learner: { name: 'Leo' }, guide: { name: 'Clara' } },
      dialogue: [
        { speaker: 'learner', line: 'Tell me about the Louvre.' },
        { speaker: 'guide', line: 'It opened in 1793 [Source 1] with unresolved markers [Sources 8-9] (Source 99) [evidence-9].' },
      ],
    });
    const dlgGemini = vi.fn(async (prompt) => {
      if (prompt.includes('Research the following topic')) {
        return { text: 'The Louvre in Paris opened to the public in 1793 and welcomes millions of visitors.', groundingMetadata: dialogueMeta };
      }
      if (prompt.includes('designing an educational dialogue scene')) return 'Courtyard scene plan.';
      return { text: rawDialogue, groundingMetadata: dialogueMeta };
    });
    const hDlg = makeEngineHarness(dlgGemini, { sourceTone: 'Dialogue', sourceLength: '300' });
    await hDlg.engine.handleGenerateSource();
    expect(hDlg.state.inputText).toContain('[⁽¹⁾](https://www.louvre.fr/en)');
    expect(hDlg.state.inputText).not.toContain('[Sources 8-9]');
    expect(hDlg.state.inputText).not.toContain('(Source 99)');
    expect(hDlg.state.inputText).not.toContain('[evidence-9]');

    // 3. AlloCommandProgress drops stale settled bp: cards when a fresh run_lesson_blueprint starts so minimized pill has no stale "+1"
    try { sessionStorage.clear(); } catch (_) {}
    const progHost = document.createElement('div');
    document.body.appendChild(progHost);
    const progRoot = createRoot(progHost);
    await act(async () => {
      progRoot.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: {}, t: (_k, fb) => fb }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: { runId: 'lm-pack-old', source: 'lesson-map-pack', phase: 'starting', total: 2, currentIndex: 1, doneCount: 0, failedCount: 0, remainingCount: 2, rows: [] },
      }));
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: { runId: 'lm-pack-old', source: 'lesson-map-pack', phase: 'completed', total: 2, currentIndex: 2, doneCount: 2, failedCount: 0, remainingCount: 0, rows: [] },
      }));
    });
    await act(async () => {
      progHost.querySelector('[data-allo-progress-toggle="minimize"]').click();
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:command-state', {
        detail: { commandId: 'run_lesson_blueprint', status: 'pending', label: 'Generate the lesson plan', narration: 'Starting...', cancellable: true, startedAt: 5000 },
      }));
    });
    expect(progHost.textContent).not.toContain('+1');

    // 4. Preview Plan shows explicit "Emojis: Off" pill when teacher asks for no emojis
    try { localStorage.clear(); } catch (_) {}
    const lmHost = document.createElement('div');
    document.body.appendChild(lmHost);
    const lmRoot = createRoot(lmHost);
    const surfaceRef = { current: null };
    await act(async () => {
      lmRoot.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: '',
        gradeLevel: '9th Grade',
        useEmojis: true,
        setUseEmojis: vi.fn(),
        history: [],
        aiTextAvailable: false,
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surfaceRef,
      }));
    });
    await act(async () => {
      await surfaceRef.current.invoke('planGoal', {
        query: '9th grade 800 words lesson on The Louvre with no emojis',
      });
    });
    const emojiPill = lmHost.querySelector('[data-lesson-map-bot-emojis-pill]');
    expect(emojiPill).toBeTruthy();
    expect(emojiPill.textContent).toContain('Emojis: Off');

    await act(async () => { progRoot.unmount(); lmRoot.unmount(); });
    progHost.remove();
    lmHost.remove();
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
  });

  it('honors newest teacher turn while ignoring AlloBot suggestions in multi-turn chat handoff, clears standards/DOK/image style on online Refine plan, and splits references cleanly out of translated Analysis rawEnglishText', async () => {
    // 1. Multi-turn chat handoff: latest teacher turn wins on length & research, and AlloBot clarifying lines never hijack teacher intent
    const UdlChat = window.AlloModules.UdlChat;
    const handoffLatestWins = await UdlChat.inferLessonConversationHandoff({
      conversationContext: [
        'Teacher: Plan a 500 words lesson on The Louvre without web search.',
        'AlloBot: Sounds good! Should we keep it at 500 words without web search?',
      ].join('\n'),
      latestRequest: 'Actually make it 1,200 words with web search research.',
      currentSettings: { grade: '9th Grade', length: '250' },
    }, {
      callGemini: vi.fn(async () => JSON.stringify({
        topic: 'The Louvre',
        sourceSettings: { grade: '9th Grade', length: 500, includeCitations: false },
      })),
      cleanJson: (v) => v,
    });
    expect(handoffLatestWins.length).toBe('1200');
    expect(handoffLatestWins.includeCitations).toBe(true);

    const handoffIgnoresBot = await UdlChat.inferLessonConversationHandoff({
      conversationContext: [
        'Teacher: Help me design a 9th grade lesson on The Louvre.',
        'AlloBot: Would you like a 400 words summary or web search citations?',
      ].join('\n'),
      latestRequest: 'Turn this into a lesson.',
      currentSettings: { grade: '9th Grade', length: '250' },
    }, {
      callGemini: vi.fn(async () => JSON.stringify({
        topic: 'The Louvre',
        sourceSettings: { grade: '9th Grade', length: 1000, includeCitations: null },
      })),
      cleanJson: (v) => v,
    });
    expect(handoffIgnoresBot.length).toBe('1000');
    expect(handoffIgnoresBot.includeCitations).toBeNull();

    // 2. Online Refine plan clears standards, DOK, and image style even when AI JSON returns null
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
    const lmHost = document.createElement('div');
    document.body.appendChild(lmHost);
    const lmRoot = createRoot(lmHost);
    const surfaceRef = { current: null };
    const callGemini = vi.fn()
      .mockResolvedValueOnce(JSON.stringify({
        branch: 'lesson',
        sourceMode: 'write_ai',
        topic: 'The Louvre',
        gradeLevel: '9th Grade',
        sourceLength: '800',
        standardsInput: 'NGSS 5-LS2-1',
        dokLevel: 'Level 3: Strategic Thinking',
        universalImageStyle: 'watercolor',
        boxes: ['quiz'],
        summary: 'Drafted Louvre lesson.',
      }))
      .mockResolvedValueOnce(JSON.stringify({
        branch: 'lesson',
        sourceMode: 'write_ai',
        topic: 'The Louvre',
        gradeLevel: '9th Grade',
        standardsInput: null,
        dokLevel: null,
        universalImageStyle: null,
        boxes: ['quiz'],
        summary: 'Cleared options.',
      }));
    await act(async () => {
      lmRoot.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: '',
        gradeLevel: '9th Grade',
        history: [],
        aiTextAvailable: true,
        callGemini,
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surfaceRef,
      }));
    });
    await act(async () => {
      await surfaceRef.current.invoke('planGoal', { query: '9th grade 800 words lesson on The Louvre' });
    });
    expect(surfaceRef.current.getState().pendingBotPlan.standardsInput).toBe('NGSS 5-LS2-1');
    await act(async () => {
      await surfaceRef.current.invoke('planGoal', { query: 'clear standards, clear DOK, and remove image style' });
    });
    const refined = surfaceRef.current.getState().pendingBotPlan;
    expect(refined.standardsInput).toBe('');
    expect(refined.dokLevel).toBe('');
    expect(refined.universalImageStyle).toBe('');
    await act(async () => { lmRoot.unmount(); });
    lmHost.remove();
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}

    // 3. Translated AnalysisView splits references out of rawEnglishText and preserves them in SourceReferencesPanel
    const anSrc = readFileSync(resolve(process.cwd(), 'view_analysis_source.jsx'), 'utf8');
    expect(anSrc).toContain('const _effectiveRefs = _refs || _rawEngParts.references;');
    expect(anSrc).toContain('{renderFormattedText(_rawEngParts.body, false)}');
  });

  it('extracts fallback grade & non-negated tone from userQuery in UdlChat, honors inline tweaks on source confirmation, and stops advancing to analysis when handleGenerateSource fails', async () => {
    const UdlChat = window.AlloModules.UdlChat;
    // 1. Fallback grade & tone extraction from userQuery (honors newest teacher turn, ignores AlloBot lines and negated tones)
    const extracted = UdlChat.normalizeSourceGenerationConfig(
      { topic: 'The Louvre' },
      { userQuery: '9th grade 800 words narrative research lesson on The Louvre' }
    );
    expect(extracted.grade).toBe('9th Grade');
    expect(extracted.tone).toBe('Narrative');
    expect(extracted.length).toBe('800');
    expect(extracted.includeCitations).toBe(true);

    const negated = UdlChat.normalizeSourceGenerationConfig(
      { topic: 'The Louvre' },
      { userQuery: 'AlloBot: Should we make it 4th grade persuasive?\nTeacher: Keep it not humorous for 10th grade.' }
    );
    expect(negated.grade).toBe('10th Grade');
    expect(negated.tone).toBeNull();

    // 2. Affirmative confirmation with inline tweaks updates and forwards grade, tone, length, and web search into handleGenerateSource
    const baseCfg = {
      topic: 'The Louvre', grade: '9th Grade', tone: 'Informative', length: '1000',
      dok: 'Level 2', standards: [], vocabulary: '', customInstructions: '', includeCitations: false,
    };
    const store1 = { messages: [], flow: { isFlowActive: true, currentStage: 'source', pendingSourceConfig: baseCfg } };
    const apply = (prev, next) => typeof next === 'function' ? next(prev) : next;
    const handleGenerateSourceOk = vi.fn(async () => ({ ok: true }));
    const setSourceLength = vi.fn();
    const setIncludeSourceCitations = vi.fn();
    await UdlChat.handleSendUDLMessage('Yes, make it 8th grade persuasive 800 words with web search', {
      guidedFlowState: store1.flow,
      isAutoFillMode: true,
      udlMessages: [], udlInput: '', inputText: '', sourceTopic: 'The Louvre',
      gradeLevel: '9th Grade', sourceLevel: '9th Grade', sourceTone: 'Informative', sourceLength: '1000',
      sourceVocabulary: '', sourceCustomInstructions: '', includeSourceCitations: false,
      standardsInput: '', targetStandards: [], dokLevel: 'Level 2', studentInterests: [], history: [],
      leveledTextLanguage: 'English', isBotVisible: false, isShowMeMode: false,
      alloBotRef: { current: null },
      setUdlMessages: (next) => { store1.messages = apply(store1.messages, next); },
      setGuidedFlowState: (next) => { store1.flow = apply(store1.flow, next); },
      setUdlInput: vi.fn(), setIsChatProcessing: vi.fn(),
      setGradeLevel: vi.fn(), setSourceLevel: vi.fn(), setSourceTone: vi.fn(),
      setSourceLength, setIncludeSourceCitations,
      detectWorkflowIntent: vi.fn(async () => ({ intent: 'CONFIRM', modification: null })),
      handleGenerateSource: handleGenerateSourceOk,
      getWorkflowContext: () => ({}),
      generateDynamicBridge: vi.fn(async () => 'Analyze next?'),
      flyToElement: vi.fn(), getStageElementId: () => 'analysis',
      t: (_k, fb) => fb || '', warnLog: vi.fn(),
    });
    expect(handleGenerateSourceOk).toHaveBeenCalledWith(expect.objectContaining({
      topic: 'The Louvre',
      grade: '8th Grade',
      tone: 'Persuasive',
      length: '800',
      includeCitations: true,
    }));
    expect(setSourceLength).toHaveBeenCalledWith('800');
    expect(setIncludeSourceCitations).toHaveBeenCalledWith(true);
    expect(store1.flow.currentStage).toBe('analysis');

    // 3. Failed/cancelled handleGenerateSource ({ ok: false }) stays on 'source' stage instead of advancing to 'analysis'
    const store2 = { messages: [], flow: { isFlowActive: true, currentStage: 'source', pendingSourceConfig: baseCfg } };
    const handleGenerateSourceFail = vi.fn(async () => ({ ok: false }));
    const generateDynamicBridge = vi.fn(async () => 'Analyze next?');
    await UdlChat.handleSendUDLMessage('yes', {
      guidedFlowState: store2.flow,
      isAutoFillMode: true,
      udlMessages: [], udlInput: '', inputText: '', sourceTopic: 'The Louvre',
      gradeLevel: '9th Grade', sourceLevel: '9th Grade', sourceTone: 'Informative', sourceLength: '1000',
      sourceVocabulary: '', sourceCustomInstructions: '', includeSourceCitations: false,
      standardsInput: '', targetStandards: [], dokLevel: 'Level 2', studentInterests: [], history: [],
      leveledTextLanguage: 'English', isBotVisible: false, isShowMeMode: false,
      alloBotRef: { current: null },
      setUdlMessages: (next) => { store2.messages = apply(store2.messages, next); },
      setGuidedFlowState: (next) => { store2.flow = apply(store2.flow, next); },
      setUdlInput: vi.fn(), setIsChatProcessing: vi.fn(),
      detectWorkflowIntent: vi.fn(async () => ({ intent: 'CONFIRM', modification: null })),
      handleGenerateSource: handleGenerateSourceFail,
      getWorkflowContext: () => ({}),
      generateDynamicBridge,
      flyToElement: vi.fn(), getStageElementId: () => 'analysis',
      t: (_k, fb) => fb || '', warnLog: vi.fn(),
    });
    expect(store2.flow.currentStage).toBe('source');
    expect(generateDynamicBridge).not.toHaveBeenCalled();
  });

  it('extracts DOK & standards in UdlChat (and honors them on source confirmation), deduplicates http vs https citations without duplicating Additional sources found, and keeps Additional sources out of SimplifiedPreviewReferences', async () => {
    // 1. UdlChat fallback DOK & standards extraction + confirmation inline override (ignoring AlloBot turns)
    const UdlChat = window.AlloModules.UdlChat;
    const cfg = UdlChat.normalizeSourceGenerationConfig(
      { topic: 'The Louvre' },
      { userQuery: 'AlloBot: Should we target DOK 1 and NGSS 5-LS2-1?\nTeacher: Align to CCSS.ELA-LITERACY.RI.9-10.1 at DOK 3.' }
    );
    expect(cfg.dok).toBe('Level 3');
    expect(cfg.standards).toEqual(['CCSS.ELA-LITERACY.RI.9-10.1']);

    const store = {
      messages: [],
      flow: {
        isFlowActive: true,
        currentStage: 'source',
        pendingSourceConfig: { topic: 'The Louvre', grade: '9th Grade', tone: 'Informative', length: '800', dok: 'Level 1', standards: [] },
      },
    };
    const apply = (prev, next) => typeof next === 'function' ? next(prev) : next;
    const handleGenerateSource = vi.fn(async () => ({ ok: true }));
    await UdlChat.handleSendUDLMessage('Yes, use DOK 4 and CCSS.ELA-LITERACY.RI.9-10.1', {
      guidedFlowState: store.flow,
      isAutoFillMode: true,
      udlMessages: [], udlInput: '', inputText: '', sourceTopic: 'The Louvre',
      gradeLevel: '9th Grade', sourceLevel: '9th Grade', sourceTone: 'Informative', sourceLength: '800',
      sourceVocabulary: '', sourceCustomInstructions: '', includeSourceCitations: false,
      standardsInput: '', targetStandards: [], dokLevel: 'Level 1', studentInterests: [], history: [],
      leveledTextLanguage: 'English', isBotVisible: false, isShowMeMode: false,
      alloBotRef: { current: null },
      setUdlMessages: (next) => { store.messages = apply(store.messages, next); },
      setGuidedFlowState: (next) => { store.flow = apply(store.flow, next); },
      setUdlInput: vi.fn(), setIsChatProcessing: vi.fn(),
      setDokLevel: vi.fn(), setTargetStandards: vi.fn(), setStandardsInput: vi.fn(),
      detectWorkflowIntent: vi.fn(async () => ({ intent: 'CONFIRM', modification: null })),
      handleGenerateSource,
      getWorkflowContext: () => ({}),
      generateDynamicBridge: vi.fn(async () => 'Analyze next?'),
      flyToElement: vi.fn(), getStageElementId: () => 'analysis',
      t: (_k, fb) => fb || '', warnLog: vi.fn(),
    });
    expect(handleGenerateSource).toHaveBeenCalledWith(expect.objectContaining({
      dokLevel: 'Level 4',
      standards: 'CCSS.ELA-LITERACY.RI.9-10.1',
    }));

    // 2. ContentEngine deduplicates http:// vs https:// URLs so cited Wikipedia pages are not repeated under Additional sources found
    const researchMeta = {
      groundingChunks: [
        { web: { uri: 'http://en.wikipedia.org/wiki/Louvre_(Paris)/', title: 'Louvre HTTP' } },
      ],
      sourceIdMapping: '1-based',
    };
    const sectionMeta = {
      groundingChunks: [
        { web: { uri: 'https://en.wikipedia.org/wiki/Louvre_(Paris)', title: 'Louvre HTTPS' } },
      ],
      sourceIdMapping: '1-based',
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({ text: 'The Louvre in Paris opened to the public in 1793 and welcomes millions of museum visitors.', groundingMetadata: researchMeta })
      .mockResolvedValueOnce({ text: '## The Louvre\n\nThe Louvre opened to the public in 1793 [Source 1].', groundingMetadata: sectionMeta });
    const h = makeEngineHarness(callGemini);
    await h.engine.handleGenerateSource();
    expect(h.state.inputText).toContain('### Source Text References');
    expect(h.state.inputText).not.toContain('### Additional sources found');

    // 3. SimplifiedPreviewReferences strips Additional sources found & standalone About-this-document disclaimer in Student Preview
    const simpSrc = readFileSync(resolve(process.cwd(), 'view_simplified_source.jsx'), 'utf8');
    expect(simpSrc).toContain('function SimplifiedPreviewReferences({ referencesText })');
    expect(simpSrc).toContain('var studentSafe = String(referencesText)');
  });

  it('places primary About-this-document disclaimers below Source Text References, strips Research Review and formats single-newline headings/sparse lists in HTML exports, honors explicit clears & fullpack overrides in UdlChat, and supports Escape minimize + accessible row status in AlloCommandProgress', async () => {
    // 1. shared_source_references (bundled into view_analysis_module.js): strips bare "---" and places About-this-document below <ol>
    const isolatedAnalysis = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_analysis_module.js'), 'utf8'))(isolatedAnalysis);
    const { renderToStaticMarkup } = require('../desktop/web-app/node_modules/react-dom/server');
    const primaryRefsHtml = renderToStaticMarkup(isolatedAnalysis.AlloModules.renderSourceReferences({
      referencesText: [
        '### Source Text References',
        '',
        '*AI-assisted sources; verify before citing.*',
        '',
        '1. [Louvre](https://en.wikipedia.org/wiki/Louvre)',
        '',
        '---',
        '',
        '*About this document: drafted with AI assistance. Check facts before classroom use.*',
      ].join('\n'),
      headerPattern: /^[ \t]*#{1,6}[ \t]+Source[ \t]+Text[ \t]+References[ \t]*$/im,
      t: (_k, fb) => fb || '',
      className: '',
    }));
    expect(primaryRefsHtml).toContain('AI-assisted sources; verify before citing.');
    expect(primaryRefsHtml).not.toContain('---');
    expect(primaryRefsHtml).toContain('data-source-references-disclaimer="true"');
    expect(primaryRefsHtml.indexOf('</ol>')).toBeLessThan(primaryRefsHtml.indexOf('data-source-references-disclaimer="true"'));

    // 2. Analysis & Simplified HTML exports strip teacher-only Research Review in student copies and render single-newline headings + sparse <li value="N">
    const studentBrief = isolatedAnalysis.AlloModules.AnalysisView.helpers.analysisBuildBriefHtml({
      includeTeacherNotes: false,
      title: 'The Louvre',
      data: {
        originalText: [
          'The Louvre stands in Paris.',
          '',
          '### Source Text References',
          '2. [Louvre](https://en.wikipedia.org/wiki/Louvre)',
          '',
          '### Research Review',
          '',
          '2 reviewed passage(s) supplied; 1 cited. No additional web search was performed during writing.',
        ].join('\n'),
      },
    });
    expect(studentBrief).not.toContain('Research Review');
    expect(studentBrief).not.toContain('reviewed passage(s)');
    expect(studentBrief).toContain('<h4>Source Text References</h4>');
    expect(studentBrief).toContain('<li value="2"><a href="https://en.wikipedia.org/wiki/Louvre"');
    expect(studentBrief).not.toContain('### Source Text References');

    const isolatedSimplified = { React, AlloModules: {} };
    new Function('window', readFileSync(resolve(process.cwd(), 'view_simplified_module.js'), 'utf8'))(isolatedSimplified);
    const simpHtml = isolatedSimplified.AlloModules.SimplifiedView.helpers.buildReadingHtml({
      title: 'The Louvre',
      text: [
        'The Louvre opened in Paris.',
        '',
        '### Research Review',
        '',
        '1 reviewed passage(s) supplied; 1 cited.',
      ].join('\n'),
    });
    expect(simpHtml).not.toContain('Research Review');
    expect(simpHtml).not.toContain('reviewed passage(s)');

    // 3. UdlChat: explicit clears on 'source' confirmation & stale-config override + persistence on 'fullpack_context'
    const UdlChat = window.AlloModules.UdlChat;
    const apply = (prev, next) => typeof next === 'function' ? next(prev) : next;
    const storeClear = {
      messages: [],
      flow: {
        isFlowActive: true,
        currentStage: 'source',
        pendingSourceConfig: { topic: 'The Louvre', grade: '9th Grade', tone: 'Informative', length: '800', dok: 'Level 3', standards: ['NGSS 5-LS2-1'], includeCitations: true },
      },
    };
    const setDokLevel = vi.fn();
    const setTargetStandards = vi.fn();
    const setStandardsInput = vi.fn();
    const genClear = vi.fn(async () => ({ ok: true }));
    await UdlChat.handleSendUDLMessage('Yes, clear standards, clear DOK, and no web search', {
      guidedFlowState: storeClear.flow,
      isAutoFillMode: true,
      udlMessages: [], udlInput: '', inputText: '', sourceTopic: 'The Louvre',
      gradeLevel: '9th Grade', sourceLevel: '9th Grade', sourceTone: 'Informative', sourceLength: '800',
      sourceVocabulary: '', sourceCustomInstructions: '', includeSourceCitations: true,
      standardsInput: 'NGSS 5-LS2-1', targetStandards: ['NGSS 5-LS2-1'], dokLevel: 'Level 3', studentInterests: [], history: [],
      leveledTextLanguage: 'English', isBotVisible: false, isShowMeMode: false,
      alloBotRef: { current: null },
      setUdlMessages: (next) => { storeClear.messages = apply(storeClear.messages, next); },
      setGuidedFlowState: (next) => { storeClear.flow = apply(storeClear.flow, next); },
      setUdlInput: vi.fn(), setIsChatProcessing: vi.fn(),
      setDokLevel, setTargetStandards, setStandardsInput, setIncludeSourceCitations: vi.fn(),
      detectWorkflowIntent: vi.fn(async () => ({ intent: 'CONFIRM', modification: null })),
      handleGenerateSource: genClear,
      getWorkflowContext: () => ({}),
      generateDynamicBridge: vi.fn(async () => 'Analyze next?'),
      flyToElement: vi.fn(), getStageElementId: () => 'analysis',
      t: (_k, fb) => fb || '', warnLog: vi.fn(),
    });
    expect(setDokLevel).toHaveBeenCalledWith('');
    expect(setTargetStandards).toHaveBeenCalledWith([]);
    expect(setStandardsInput).toHaveBeenCalledWith('');
    expect(genClear).toHaveBeenCalledWith(expect.objectContaining({
      dokLevel: '',
      standards: '',
      includeCitations: false,
    }));
    expect(storeClear.flow.pendingSourceConfig.dok).toBeNull();
    expect(storeClear.flow.pendingSourceConfig.standards).toEqual([]);
    expect(storeClear.flow.pendingSourceConfig.includeCitations).toBe(false);

    const storeFp = {
      messages: [],
      flow: {
        isFlowActive: true,
        currentStage: 'fullpack_context',
        pendingSourceConfig: { topic: 'Old', grade: '5th Grade', tone: 'Informative', length: '500', dok: 'Level 1', standards: ['OLD.1'] },
      },
    };
    const genFp = vi.fn(async () => ({ ok: true }));
    await UdlChat.handleSendUDLMessage('10th grade persuasive DOK 3 CCSS.ELA-LITERACY.RI.9-10.1 800 words with web search on The Louvre', {
      guidedFlowState: storeFp.flow,
      isAutoFillMode: true,
      udlMessages: [], udlInput: '', inputText: '', sourceTopic: '',
      gradeLevel: '5th Grade', sourceLevel: '5th Grade', sourceTone: 'Informative', sourceLength: '500',
      sourceVocabulary: '', sourceCustomInstructions: '', includeSourceCitations: false,
      standardsInput: '', targetStandards: ['OLD.1'], dokLevel: 'Level 1', studentInterests: [], history: [],
      leveledTextLanguage: 'English', isBotVisible: false, isShowMeMode: false,
      alloBotRef: { current: null },
      setUdlMessages: (next) => { storeFp.messages = apply(storeFp.messages, next); },
      setGuidedFlowState: (next) => { storeFp.flow = apply(storeFp.flow, next); },
      setUdlInput: vi.fn(), setIsChatProcessing: vi.fn(),
      setGradeLevel: vi.fn(), setSourceLevel: vi.fn(), setSourceTone: vi.fn(), setSourceLength: vi.fn(),
      setDokLevel: vi.fn(), setTargetStandards: vi.fn(), setStandardsInput: vi.fn(), setIncludeSourceCitations: vi.fn(),
      detectWorkflowIntent: vi.fn(async () => ({ intent: 'CONFIRM', modification: null })),
      handleGenerateSource: genFp,
      getWorkflowContext: () => ({}),
      generateDynamicBridge: vi.fn(async () => 'Analyze next?'),
      flyToElement: vi.fn(), getStageElementId: () => 'analysis',
      t: (_k, fb) => fb || '', warnLog: vi.fn(),
    });
    expect(genFp).toHaveBeenCalledWith(expect.objectContaining({
      grade: '10th Grade',
      tone: 'Persuasive',
      dokLevel: 'Level 3',
      standards: 'CCSS.ELA-LITERACY.RI.9-10.1',
      length: '800',
      includeCitations: true,
    }));
    expect(storeFp.flow.pendingSourceConfig.grade).toBe('10th Grade');
    expect(storeFp.flow.pendingSourceConfig.dok).toBe('Level 3');

    // 4. AlloCommandProgress: accessible row status labels, status-tinted progress bar, and Escape-to-minimize
    try { sessionStorage.clear(); } catch (_) {}
    const progHost = document.createElement('div');
    document.body.appendChild(progHost);
    const progRoot = createRoot(progHost);
    await act(async () => {
      progRoot.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: {}, t: (_k, fb) => fb }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'w29-run',
          source: 'lesson-map-pack',
          phase: 'generating',
          total: 4,
          currentIndex: 2,
          doneCount: 1,
          failedCount: 1,
          remainingCount: 2,
          currentLabel: 'Glossary',
          rows: [
            { uiId: 'r1', label: 'Analysis', status: 'done' },
            { uiId: 'r2', label: 'Glossary', status: 'running' },
            { uiId: 'r3', label: 'Quiz', status: 'failed' },
            { uiId: 'r4', label: 'Timeline', status: 'planned' },
          ],
        },
      }));
    });
    const rowsEl = progHost.querySelector('[data-allo-progress-rows]');
    expect(rowsEl.textContent).toContain('Analysis (ready)');
    expect(rowsEl.textContent).toContain('Glossary (in progress)');
    expect(rowsEl.textContent).toContain('Quiz (failed)');
    expect(rowsEl.textContent).toContain('Timeline (queued)');

    // Transition to partial error -> progress bar switches to rose tint
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: {
          runId: 'w29-run',
          source: 'lesson-map-pack',
          phase: 'partial',
          total: 4,
          currentIndex: 4,
          doneCount: 3,
          failedCount: 1,
          remainingCount: 0,
          narration: '3 of 4 ready; 1 failed.',
        },
      }));
    });
    expect(progHost.querySelector('[role="progressbar"] > div').className).toContain('bg-rose-600');

    // Escape inside the progress section minimizes it to the compact pill
    await act(async () => {
      const section = progHost.querySelector('[data-allo-command-progress="true"]');
      section.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(progHost.querySelector('[data-allo-progress-minimized="true"]')).toBeTruthy();

    await act(async () => { progRoot.unmount(); });
    progHost.remove();
    try { sessionStorage.clear(); } catch (_) {}
  });

  it('strips trailing modifiers from offline Lesson Map topics and enables write_ai/translation glosses in Preview Plan, reports accurate partial counts on blueprint step rebuild, renders bold-italic and nested italic in formatInteractiveText, and skips unsafe URIs without orphan superscripts', async () => {
    // 1. Offline LessonMapView: clean topic without trailing modifiers, standalone emoji/style prompt support, write_ai flip on topic edit, and translation gloss visibility with selectedLanguages
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
    const lmHost = document.createElement('div');
    document.body.appendChild(lmHost);
    const lmRoot = createRoot(lmHost);
    const surfaceRef = { current: null };
    await act(async () => {
      lmRoot.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: '',
        gradeLevel: '9th Grade',
        leveledTextLanguage: 'English',
        selectedLanguages: ['Spanish'],
        setTranslationMode: vi.fn(),
        setUseEmojis: vi.fn(),
        history: [],
        aiTextAvailable: false,
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surfaceRef,
      }));
    });
    await act(async () => {
      await surfaceRef.current.invoke('planGoal', {
        query: '9th grade 800 words lesson on The Louvre with DOK 3 and no emojis',
      });
    });
    const cleanPlan = surfaceRef.current.getState().pendingBotPlan;
    expect(cleanPlan.topic).toBe('The Louvre');
    expect(cleanPlan.sourceLength).toBe('800');
    expect(cleanPlan.dokLevel).toBe('Level 3: Strategic Thinking');
    expect(cleanPlan.useEmojis).toBe(false);
    expect(lmHost.querySelector('[data-lesson-map-bot-transmode-select]')).toBeTruthy();

    await act(async () => {
      await surfaceRef.current.invoke('planGoal', { query: 'no emojis' });
    });
    expect(surfaceRef.current.getState().pendingBotPlan).toBeTruthy();
    expect(surfaceRef.current.getState().pendingBotPlan.useEmojis).toBe(false);

    // 2. PhaseO handleRebuildBlueprintStep reports "(2 of 4 ready)" instead of "all 4 resources ready" when other rows remain planned
    loadAlloModule('generation_matrix_module.js');
    loadAlloModule('phase_o_misc_handlers_module.js');
    const phaseO = window.AlloModules.PhaseOHandlers;
    const rebuildSnapshots = [];
    const rebuildBlueprint = {
      id: 'bp-w30',
      globalSettings: { gradeLevel: '9th Grade', language: 'English' },
      resourcePlan: [
        { uiId: 'r1', type: 'analysis', tool: 'analysis' },
        { uiId: 'r2', type: 'glossary', tool: 'glossary' },
        { uiId: 'r3', type: 'quiz', tool: 'quiz' },
        { uiId: 'r4', type: 'timeline', tool: 'timeline' },
      ],
    };
    const prevRun = {
      runId: 'bp-run-w30',
      status: 'stopped',
      rows: {
        r1: { uiId: 'r1', tool: 'analysis', status: 'landed', index: 0 },
        r2: { uiId: 'r2', tool: 'glossary', status: 'planned', index: 1 },
        r3: { uiId: 'r3', tool: 'quiz', status: 'planned', index: 2 },
        r4: { uiId: 'r4', tool: 'timeline', status: 'planned', index: 3 },
      },
    };
    await phaseO.handleRebuildBlueprintStep({
      activeBlueprint: rebuildBlueprint,
      blueprintExecutionResult: prevRun,
      history: [],
      persistedLessonDNA: null,
      setBlueprintExecutionResult: vi.fn(),
      handleGenerate: vi.fn(async (tool) => ({ id: 'art-' + tool, type: tool, data: {} })),
      onBlueprintProgress: (snap) => rebuildSnapshots.push(snap),
      addToast: vi.fn(),
      warnLog: vi.fn(),
      t: (_k, fb) => fb || '',
    }, 'r2');
    const finalRebuildSnap = rebuildSnapshots[rebuildSnapshots.length - 1];
    expect(finalRebuildSnap.narration).toBe('Rebuilt Glossary (2 of 4 ready).');
    expect(finalRebuildSnap.narration).not.toContain('all 4 resources ready');

    // 3. PhaseN formatInteractiveText renders ***bold italic*** and nested **bold *italic* [⁽¹⁾](url)** without stray asterisks
    loadAlloModule('phase_n_misc_helpers_module.js');
    const { renderToStaticMarkup } = require('../desktop/web-app/node_modules/react-dom/server');
    const fmt = window.AlloModules.PhaseNHelpers.formatInteractiveText;
    const rendered = renderToStaticMarkup(React.createElement('div', null, fmt(
      '***Louvre Museum*** and **The *Mona Lisa* [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris))**.',
      false,
      false,
      { t: (_k, fb) => fb || '' }
    )));
    expect(rendered).toContain('<em class="italic">Louvre Museum</em>');
    expect(rendered).toContain('<em class="italic">Mona Lisa</em>');
    expect(rendered).toContain('href="https://en.wikipedia.org/wiki/Louvre_(Paris)"');
    expect(rendered).not.toContain('*Louvre');
    expect(rendered).not.toContain('*Mona');

    // 4. ContentEngine expands em-dash ranges [Sources 1—2] and never emits bare orphan superscripts for unsafe URIs
    const emDashMeta = {
      groundingChunks: [
        { web: { uri: 'https://www.louvre.fr/en', title: 'Louvre Official' } },
        { web: { uri: 'https://en.wikipedia.org/wiki/Louvre', title: 'Louvre Wiki' } },
        { web: { uri: 'https://user:pass@evil.example/x', title: 'Unsafe Cred' } },
      ],
      sourceIdMapping: '1-based',
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({ text: 'The Louvre in Paris opened to the public in 1793 and welcomes millions of museum visitors.', groundingMetadata: emDashMeta })
      .mockResolvedValueOnce({
        text: '## The Louvre\n\nThe Louvre opened in 1793 [Sources 1—2] and ignores unsafe [Source 3].',
        groundingMetadata: emDashMeta,
      });
    const h = makeEngineHarness(callGemini);
    await h.engine.handleGenerateSource();
    expect(h.state.inputText).toContain('[⁽¹⁾](https://www.louvre.fr/en)');
    expect(h.state.inputText).toContain('[⁽²⁾](https://en.wikipedia.org/wiki/Louvre)');
    expect(h.state.inputText).not.toContain('⁽³⁾');
    expect(h.state.inputText).not.toContain('evil.example');

    await act(async () => { lmRoot.unmount(); });
    lmHost.remove();
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
  });

  it('honors newest natural length intent including short/brief in resolvePlannedSourceLength, deduplicates bilingual references across http/https & encoded parens, cleans em-dash fallback markers in ContentEngine, and reports accurate failure/stop summaries in Lesson Map applyPendingBotPlan', async () => {
    // 1. UtilsPure.resolvePlannedSourceLength: short/brief overrides 1000 default, preserves <=350, and newest natural length wins across turns
    expect(UtilsPure.resolvePlannedSourceLength('1000', { gradeLevel: '9th Grade', userQuery: '9th grade short reading on The Louvre' })).toBe('250');
    expect(UtilsPure.resolvePlannedSourceLength('200', { gradeLevel: '9th Grade', userQuery: '9th grade brief overview on The Louvre' })).toBe('200');
    expect(UtilsPure.resolvePlannedSourceLength('1000', { gradeLevel: '9th Grade', userQuery: 'Teacher: deep dive on The Louvre\nTeacher: actually make it brief' })).toBe('250');
    expect(UtilsPure.resolvePlannedSourceLength('250', { gradeLevel: '9th Grade', userQuery: 'Teacher: brief reading on The Louvre\nTeacher: actually make it a deep dive' })).toBe('2000');

    // 2. TextPipelineHelpers.splitReferencesFromBody deduplicates bilingual references across http vs https, %28/%29 vs (), trailing slash, and hash
    const tph = window.AlloModules.TextPipelineHelpers;
    const bilingualWithDupes = [
      'El Louvre abrió en París en 1793.',
      '',
      '### Referencias',
      '',
      '1. [Louvre](http://en.wikipedia.org/wiki/Louvre_%28Paris%29/)',
      '',
      '--- ENGLISH TRANSLATION ---',
      '',
      'The Louvre opened in Paris in 1793.',
      '',
      '### Source Text References',
      '',
      '1. [Louvre](https://en.wikipedia.org/wiki/Louvre_(Paris)#History)',
    ].join('\n');
    const splitBilingual = tph.splitReferencesFromBody(bilingualWithDupes);
    expect(splitBilingual.body).not.toContain('### Referencias');
    expect(splitBilingual.body).not.toContain('### Source Text References');
    expect(splitBilingual.references).toContain('### Referencias');
    expect(splitBilingual.references).not.toContain('### Source Text References');

    // 3. ContentEngine strips em-dash & semicolon ungrounded markers cleanly in fallback path
    const fallbackGemini = vi.fn()
      .mockResolvedValueOnce({
        text: 'The Louvre in Paris opened to the public in 1793 and welcomes millions of museum visitors.',
        groundingMetadata: { groundingChunks: [{ web: { uri: 'https://www.louvre.fr/en', title: 'Louvre Official' } }], sourceIdMapping: '1-based' },
      })
      .mockRejectedValueOnce(new Error('search unavailable'))
      .mockResolvedValueOnce({
        text: '## The Louvre\n\nThe Louvre opened in 1793 [Sources 1—3] and displays artworks [1; 2] [1—3] while keeping `arr[1—3]` code.',
        groundingMetadata: null,
      });
    const hFallback = makeEngineHarness(fallbackGemini);
    await hFallback.engine.handleGenerateSource();
    expect(hFallback.state.inputText).not.toContain('[Sources 1—3]');
    expect(hFallback.state.inputText).not.toContain('[1; 2]');
    expect(hFallback.state.inputText).toContain('The Louvre opened in 1793 and displays artworks while keeping `arr[1—3]` code.');

    // 4. LessonMapView applyPendingBotPlan handles { ok: false } source generation, does not fire followUpAction on failed single box, and does not falsely claim tiered reading levels are ready on failure
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
    const host1 = document.createElement('div');
    document.body.appendChild(host1);
    const root1 = createRoot(host1);
    const surface1 = { current: null };
    const handleGenerateSourceObjFail = vi.fn(async () => ({ ok: false }));
    await act(async () => {
      root1.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: '',
        gradeLevel: '9th Grade',
        history: [],
        aiTextAvailable: true,
        handleGenerateSource: handleGenerateSourceObjFail,
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surface1,
      }));
    });
    await act(async () => {
      await surface1.current.invoke('planGoal', { query: '9th grade 800 words lesson on The Louvre' });
    });
    let applyRes1;
    await act(async () => {
      applyRes1 = await surface1.current.invoke('approveBuild', {});
    });
    expect(handleGenerateSourceObjFail).toHaveBeenCalledTimes(1);
    expect(String(applyRes1)).not.toContain('is ready');

    const host2 = document.createElement('div');
    document.body.appendChild(host2);
    const root2 = createRoot(host2);
    const surface2 = { current: null };
    const onOpenExport = vi.fn();
    const failingGenerate = vi.fn(async () => { throw new Error('API error'); });
    await act(async () => {
      root2.render(React.createElement(LessonMapMod.LessonMapView, {
        isTeacherMode: true,
        inputText: 'The Louvre opened in Paris in 1793 and displays the Mona Lisa.',
        gradeLevel: '9th Grade',
        history: [],
        aiTextAvailable: true,
        handleGenerate: failingGenerate,
        onOpenExport,
        addToast: vi.fn(),
        t: () => undefined,
        lessonMapVoiceSurfaceRef: surface2,
      }));
    });
    await act(async () => {
      await surface2.current.invoke('planGoal', { query: 'make a quiz and print it' });
    });
    await act(async () => {
      await surface2.current.invoke('approveBuild', {});
    });
    expect(onOpenExport).not.toHaveBeenCalled();

    await act(async () => {
      await surface2.current.invoke('planGoal', { query: 'build a 3-level tiered reading set' });
    });
    let tieredFailRes;
    await act(async () => {
      tieredFailRes = await surface2.current.invoke('approveBuild', {});
    });
    expect(String(tieredFailRes)).not.toContain('already ready');

    await act(async () => { root1.unmount(); root2.unmount(); });
    host1.remove();
    host2.remove();
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
  });

  it('eliminates dangling punctuation space in sanitizeTtsText, merges blueprint-rebuild progress onto rebuild_lesson_step without duplicating cards, repairs unsafe linked citations in validateAndRepairCitations, and suppresses followUpAction when queued post-source builds fail', async () => {
    // 1. PhaseK sanitizeTtsText strips em-dash, Your document N, Research Brief, and linked superscripts cleanly without leaving space before punctuation
    loadAlloModule('phase_k_helpers_module.js');
    const pk = window.AlloModules.PhaseKHelpers;
    expect(pk.sanitizeTtsText('The Louvre opened in 1793 [⁽¹⁾](https://en.wikipedia.org/wiki/Louvre_(Paris)) [Sources 1—3] [Your document 2] [Research Brief].'))
      .toBe('The Louvre opened in 1793.');
    expect(pk.sanitizeTtsText('Bonjour !')).toBe('Bonjour !');

    // 2. AlloCommandProgress merges blueprint-rebuild progress into active rebuild_lesson_step command card (1 card, not 2) and labels UI rebuilds clearly
    try { sessionStorage.clear(); } catch (_) {}
    const progHost = document.createElement('div');
    document.body.appendChild(progHost);
    const progRoot = createRoot(progHost);
    await act(async () => {
      progRoot.render(React.createElement(AlloCommands.AlloCommandProgress, { ctx: {}, t: (_k, fb) => fb }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:command-state', {
        detail: { commandId: 'rebuild_lesson_step', status: 'pending', label: 'Rebuild one step of the plan', narration: 'Rebuilding...', cancellable: false, startedAt: 8000 },
      }));
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: { runId: 'bp-rb-1', source: 'blueprint-rebuild', phase: 'generating', total: 3, currentIndex: 2, doneCount: 1, failedCount: 0, remainingCount: 2, currentLabel: 'Glossary', narration: 'Rebuilding Glossary...', rows: [] },
      }));
    });
    expect(progHost.querySelectorAll('article')).toHaveLength(1);
    expect(progHost.textContent).toContain('Rebuild one step of the plan');
    expect(progHost.textContent).toContain('Rebuilding Glossary...');

    // Dismiss & verify standalone UI-triggered rebuild uses clear Rebuild label (not "Generate the lesson plan")
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:command-state', {
        detail: { commandId: 'rebuild_lesson_step', status: 'success', label: 'Rebuild one step of the plan', narration: 'Done.', startedAt: 8000 },
      }));
    });
    await act(async () => {
      window.dispatchEvent(new CustomEvent('alloflow:blueprint-progress', {
        detail: { runId: 'bp-rb-ui', source: 'blueprint-rebuild', phase: 'generating', total: 2, currentIndex: 1, doneCount: 0, failedCount: 0, remainingCount: 2, currentLabel: 'Quiz', narration: 'Rebuilding Quiz...', rows: [] },
      }));
    });
    expect(progHost.querySelectorAll('article')).toHaveLength(1);
    expect(progHost.textContent).toContain('Rebuild one step of the plan');
    expect(progHost.textContent).not.toContain('Generate the lesson plan');

    // 3. ContentEngine validateAndRepairCitations repairs unsafe linked [⁽¹⁾](javascript:...) to the valid chunk URL
    const goodMeta = {
      groundingChunks: [{ web: { uri: 'https://www.louvre.fr/en', title: 'Louvre Official' } }],
      sourceIdMapping: '1-based',
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce({ text: 'The Louvre in Paris opened to the public in 1793 and welcomes millions of museum visitors.', groundingMetadata: goodMeta })
      .mockResolvedValueOnce({
        text: '## The Louvre\n\nThe Louvre opened in 1793 [⁽¹⁾](javascript:alert(1)) and hosts iconic paintings [Source 1].',
        groundingMetadata: goodMeta,
      });
    const h = makeEngineHarness(callGemini);
    await h.engine.handleGenerateSource();
    expect(h.state.inputText).toContain('[⁽¹⁾](https://www.louvre.fr/en)');
    expect(h.state.inputText).not.toContain('javascript:alert');

    // 4. LessonMapView queued post-source runner does not fire followUpAction when the queued box fails
    try { localStorage.clear(); } catch (_) {}
    const lmHost = document.createElement('div');
    document.body.appendChild(lmHost);
    const lmRoot = createRoot(lmHost);
    const lmSurface = { current: null };
    const onOpenExport = vi.fn();
    const failGen = vi.fn(async () => { throw new Error('box failed'); });
    const writtenPassage = 'The Louvre opened to the public in Paris in 1793 and houses masterpieces like the Mona Lisa.';
    const genSourceOk = vi.fn(async ({ onSourceResult }) => {
      renderLm(writtenPassage);
      onSourceResult({ status: 'published', text: writtenPassage, at: 123 });
      return true;
    });
    const renderLm = (inputTextVal) => lmRoot.render(React.createElement(LessonMapMod.LessonMapView, {
      isTeacherMode: true,
      inputText: inputTextVal,
      gradeLevel: '9th Grade',
      history: [],
      aiTextAvailable: true,
      isGeneratingSource: false,
      handleGenerateSource: genSourceOk,
      handleGenerate: failGen,
      onOpenExport,
      addToast: vi.fn(),
      t: () => undefined,
      lessonMapVoiceSurfaceRef: lmSurface,
    }));
    await act(async () => { renderLm(''); });
    await act(async () => {
      await lmSurface.current.invoke('planGoal', { query: '9th grade 800 words lesson on The Louvre with a quiz and print it' });
    });
    await act(async () => {
      await lmSurface.current.invoke('approveBuild', {});
    });
    // Publication of this exact source triggers the queued box (quiz) which fails.
    expect(genSourceOk).toHaveBeenCalledTimes(1);
    await act(async () => { await new Promise(r => setTimeout(r, 40)); });
    expect(failGen).toHaveBeenCalled();
    expect(onOpenExport).not.toHaveBeenCalled();

    await act(async () => { progRoot.unmount(); lmRoot.unmount(); });
    progHost.remove();
    lmHost.remove();
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
  });
});

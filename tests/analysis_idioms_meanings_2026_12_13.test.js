import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadAlloModule } from './setup.js';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const React = require(path.resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(path.resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

const MIRROR_DIRS = presentCopies([
  ROOT,
  path.join(ROOT, 'desktop', 'web-app', 'public'),
  path.join(ROOT, 'desktop', 'web-app', 'build'),
  path.join(ROOT, 'desktop', 'app-build'),
]);
const DELIVERABLES = ['generate_dispatcher_module.js', 'view_analysis_module.js'];

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function loadAnalysisModules() {
  window.React = React;
  window.AlloIcons = new Proxy({}, {
    get: () => (props) => React.createElement('span', { 'aria-hidden': 'true', ...props }),
  });
  window.AlloModules = window.AlloModules || {};
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('generation_matrix_module.js');
  if (!window.AlloModules.AnalysisView) {
    (0, eval)(fs.readFileSync(path.join(ROOT, 'view_analysis_module.js'), 'utf8'));
  }
  if (!window.AlloModules.GenDispatcher) {
    (0, eval)(fs.readFileSync(path.join(ROOT, 'generate_dispatcher_module.js'), 'utf8'));
  }
  return {
    AnalysisView: window.AlloModules.AnalysisView,
    Dispatcher: window.AlloModules.GenDispatcher,
  };
}

function makeAnalysisViewProps(analysisItem) {
  return {
    generatedContent: analysisItem,
    inputText: analysisItem.data.originalText,
    isTeacherMode: true,
    isProcessing: false,
    isEditingAnalysis: false,
    sourceRefineInstruction: '',
    downloadingContentId: null,
    selectedDiscrepancies: new Set(),
    selectedGrammarErrors: new Set(),
    analysisEditorRef: { current: null },
    toggleDiscrepancySelection: () => {},
    toggleGrammarErrorSelection: () => {},
    setGeneratedContent: () => {},
    setGenerationStep: () => {},
    setIsProcessing: () => {},
    setInputText: () => {},
    setSelectedGrammarErrors: () => {},
    setSourceRefineInstruction: () => {},
    handleAiRefineSource: () => {},
    handleAnalysisTextChange: () => {},
    handleDownloadAudio: () => {},
    handleFormatText: () => {},
    handleToggleIsEditingAnalysis: () => {},
    onCorrectAnalysisText: () => {},
    onUpdateResource: () => {},
    handleAutoCorrectSource: () => {},
    addToast: () => {},
    callGemini: () => {},
    warnLog: () => {},
    t: (k) => k,
    formatInlineText: (s) => s,
    renderFormattedText: (s) => s,
    splitReferencesFromBody: (text) => ({ body: text, references: '' }),
    BilingualFieldRenderer: (p) => React.createElement('span', null, p.text),
    SourceReferencesPanel: () => null,
  };
}

describe('Analyzed source material — idioms & figurative language inline parenthetical meanings', () => {
  let host;
  let root;
  let AnalysisView;
  let Dispatcher;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    ({ AnalysisView, Dispatcher } = loadAnalysisModules());
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(async () => {
    await act(async () => { root.unmount(); });
    host.remove();
  });

  it('prompts for parenthetical plain-language meanings and normalizes both string and object figurativeLanguage entries', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'generate_dispatcher_module.js'), 'utf8');
    expect(src).toContain('format each entry as "exact quote from source" (brief plain-language meaning in context');
    expect(src).toContain('const _formatFigurativeBarrierItem =');

    const noop = () => {};
    let capturedPrompt = '';
    let generatedItem = null;
    const callGemini = vi.fn(async (prompt) => {
      capturedPrompt = prompt;
      return JSON.stringify({
        readingLevel: { range: '11th-12th Grade', explanation: 'Technical vocabulary and idiomatic slang.' },
        concepts: ['AI compute scaling'],
        vocabulary: [{ term: 'hubris', tier: 'Academic', pos: 'noun' }],
        accuracy: { rating: 'High', reason: 'Opinion commentary consistent with industry context.', discrepancies: [], verifiedFacts: [] },
        grammar: [],
        depthOfKnowledge: { level: 2, reason: 'Explains viewpoints.', ideas: ['Compare two claims.'] },
        learnerBarriers: {
          backgroundKnowledge: ['Familiarity with GPU compute clusters'],
          figurativeLanguage: [
            '"make the GPUs go burr" (slang for running graphics chips nonstop at full capacity)',
            { phrase: 'post-IPO ego or hubris', meaning: 'excessive pride after a company goes public' },
            '"rains cats and dogs" is an idiom ELLs may read literally',
            'None detected',
          ],
          textStructure: [],
          biasRepresentation: [],
        },
        sourceLanguage: 'English',
      });
    });

    const deps = new Proxy({
      gradeLevel: '11th-12th Grade',
      history: [],
      inputText: 'The founders wanted to make the GPUs go burr, showing classic post-IPO ego or hubris.',
      differentiationRange: 'None',
      leveledTextLanguage: 'English',
      selectedLanguages: [],
      studentInterests: [],
      guidedMode: false,
      guidedStep: 0,
      standardsInput: '',
      targetStandards: [],
      standardsPromptString: '',
      sourceTopic: 'AI Industry',
      currentUiLanguage: 'English',
      generatedContent: null,
      audioRef: { current: null },
      alloBotRef: { current: null },
      checkAccuracyWithSearch: false,
      GUIDED_STEPS: [],
      callGemini,
      calculateReadability: () => ({ words: 16, score: '11.2' }),
      setGeneratedContent: (item) => { generatedItem = item; },
      setHistory: vi.fn(),
      cleanJson: String,
      performDeepVerification: vi.fn(),
      getGroupDifferentiationContext: () => '',
      filterEducationalSources: (chunks) => chunks,
      extractSourceTextForProcessing: (text) => ({ text, isBilingual: false }),
      getDefaultTitle: () => 'Source Analysis',
      t: (key) => key,
      resolveTranslationPolicy: () => ({ enabled: false, mode: 'off' }),
      glossaryImageStyle: '',
      universalImageStyle: '',
      imageGenerationStyle: '',
      activeUnitId: null,
      selectedReadingSourceId: null,
    }, { get: (target, key) => (key in target ? target[key] : noop) });

    const returnedItem = await Dispatcher.handleGenerate('analysis', null, false, null, { rethrowErrors: true }, true, deps);
    const resultItem = returnedItem || generatedItem;

    expect(capturedPrompt).toContain('"exact quote from source" (brief plain-language meaning in context');
    expect(resultItem).toBeTruthy();
    expect(resultItem.data.learnerBarriers.figurativeLanguage).toEqual([
      '"make the GPUs go burr" (slang for running graphics chips nonstop at full capacity)',
      '"post-IPO ego or hubris" (excessive pride after a company goes public)',
      '"rains cats and dogs" is an idiom ELLs may read literally',
    ]);
  });

  it('renders quoted idioms with styled parenthetical meanings in AnalysisView and falls back cleanly for bare quotes', async () => {
    const analysisItem = {
      id: 'an-idiom-1',
      type: 'analysis',
      data: {
        originalText: 'The founders wanted to make the GPUs go burr, showing classic post-IPO ego or hubris.',
        readingLevel: { range: '11th-12th Grade', explanation: 'Complex tech commentary.' },
        concepts: ['AI infrastructure'],
        vocabulary: ['hubris'],
        accuracy: { rating: 'High', reason: 'Consistent.', discrepancies: [], verifiedFacts: [] },
        grammar: [],
        learnerBarriers: {
          backgroundKnowledge: ['Understanding of pre-training and transformers.'],
          figurativeLanguage: [
            '"make the GPUs go burr" (slang for running graphics chips nonstop at full capacity)',
            '"post-IPO ego or hubris" — excessive pride after a company goes public',
            '"legacy bare idiom without gloss"',
          ],
        },
      },
    };

    await act(async () => {
      root.render(React.createElement(AnalysisView, makeAnalysisViewProps(analysisItem)));
    });

    const figGroup = host.querySelector('[data-barrier-group="figurativeLanguage"]');
    expect(figGroup).toBeTruthy();
    const items = Array.from(figGroup.querySelectorAll('li'));
    expect(items.length).toBe(3);

    expect(items[0].querySelector('[data-idiom-phrase]').textContent).toBe('"make the GPUs go burr"');
    expect(items[0].querySelector('[data-idiom-meaning]').textContent).toBe('(slang for running graphics chips nonstop at full capacity)');

    expect(items[1].querySelector('[data-idiom-phrase]').textContent).toBe('"post-IPO ego or hubris"');
    expect(items[1].querySelector('[data-idiom-meaning]').textContent).toBe('(excessive pride after a company goes public)');

    expect(items[2].querySelector('[data-idiom-meaning]')).toBeNull();
    expect(items[2].textContent).toBe('"legacy bare idiom without gloss"');

    const bgGroup = host.querySelector('[data-barrier-group="backgroundKnowledge"]');
    expect(bgGroup.querySelector('[data-idiom-meaning]')).toBeNull();
    expect(bgGroup.textContent).toContain('Understanding of pre-training and transformers.');
  });

  it('maintains 4-copy SHA-256 mirror parity for generate_dispatcher_module.js and view_analysis_module.js', () => {
    for (const file of DELIVERABLES) {
      const rootHash = sha256(path.join(MIRROR_DIRS[0], file));
      for (let i = 1; i < MIRROR_DIRS.length; i++) {
        const dest = path.join(MIRROR_DIRS[i], file);
        expect(fs.existsSync(dest), `Missing mirror ${dest}`).toBe(true);
        expect(sha256(dest), `SHA-256 mismatch for ${file} in ${MIRROR_DIRS[i]}`).toBe(rootHash);
      }
    }
  });
});

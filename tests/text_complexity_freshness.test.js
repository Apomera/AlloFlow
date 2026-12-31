import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

let Context;

// The handlers now call their module's own hardening helpers (safe JSON parse,
// prompt fencing, AI-usable gate), so each slice carries the real helper
// declarations from the same file: `helpers` lists [startMarker, endMarker] pairs.
const extractFunction = (path, startMarker, endMarker, name, helpers = []) => {
  const source = readFileSync(path, 'utf8');
  const start = indexOfOrThrow(source, startMarker);
  const end = indexOfOrThrow(source, endMarker, { from: start });
  if (start < 0 || end <= start) throw new Error(`Unable to extract ${name} from ${path}`);
  const prelude = helpers.map(([from, to]) => {
    const a = indexOfOrThrow(source, from);
    const b = indexOfOrThrow(source, to, { from: a + 1 });
    if (a < 0 || b <= a) throw new Error(`Unable to extract helpers ${from} from ${path}`);
    return source.slice(a, b);
  }).join('\n');
  // eslint-disable-next-line no-new-func
  return new Function(`${prelude}\n${source.slice(start, end)}\nreturn ${name};`)();
};

const makeCheckLevel = () => extractFunction(
  'phase_n_misc_helpers_source.jsx',
  'const handleCheckLevel = async (deps) => {',
  "\nif (typeof window !== 'undefined') {\n  window.AlloModules = window.AlloModules || {};",
  'handleCheckLevel',
  [
    ['function _announcePhaseNStatus(message) {', '\nconst addGlossaryTerm = '],
    ['const _phaseNFenceUntrusted = ', '\nconst handleMasteryGrading = '],
  ],
);

const makeComplexityAdjustment = () => extractFunction(
  'generation_helpers_source.jsx',
  'const handleComplexityAdjustment = async (deps) => {',
  '\nconst handlePlanFullPack = async',
  'handleComplexityAdjustment',
  // Everything above the handler is plain (JSX-free) helper code it may call.
  [['// generation_helpers_source.jsx', 'const handleComplexityAdjustment = async (deps) => {']],
);

beforeAll(() => {
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('pure_helpers_module.js'); loadAlloModule('text_pipeline_helpers_module.js');
  Context = window.AlloModules.InstructionalContext;
  if (!Context) throw new Error('InstructionalContext failed to register');
});

const profile = ({ grade = '5th Grade', language = 'English', role = 'supplemental', sourceArtifactId = 'source-1' } = {}) => (
  Context.normalizeInstructionalText({
    role,
    form: role === 'primary' ? 'original' : 'adapted',
    designationSource: 'workflow-default',
    sourceArtifactId,
    complexity: { requestedGrade: grade, language },
  })
);

describe('artifact-owned Check Level context', () => {
  it('uses the artifact snapshot and withholds English FK for non-English text', async () => {
    const generatedContent = {
      id: 'spanish-reading',
      type: 'simplified',
      data: 'Las plantas usan la luz para producir alimento.',
      localStats: { score: '2.0' },
      instructionalText: profile({ grade: '5th Grade', language: 'Spanish' }),
      config: {
        grade: '5th Grade',
        language: 'Spanish',
        standardsContext: { promptText: 'ARTIFACT STANDARD: explain how matter moves through plants.' },
      },
    };
    const prompts = [];
    const callGemini = vi.fn(async (prompt) => {
      prompts.push(prompt);
      return prompts.length === 1
        ? JSON.stringify({ estimatedLevel: '5th Grade', alignment: 'Aligned', feedback: 'Clear.' })
        : JSON.stringify({
          confirmedLevel: '5th Grade',
          rubric: {
            vocabulary: { score: 0, reason: 'Aligned.' },
            sentenceStructure: { score: 0, reason: 'Aligned.' },
            conceptDensity: { score: 0, reason: 'Aligned.' },
          },
          nuanceSummary: 'Aligned.',
        });
    });
    const calculateReadability = vi.fn(() => ({ score: '1.0' }));
    const setGeneratedContent = vi.fn();

    await makeCheckLevel()({
      generatedContent,
      gradeLevel: '2nd Grade',
      leveledTextLanguage: 'English',
      standardsInput: 'AMBIENT STANDARD',
      targetStandards: ['AMBIENT STANDARD'],
      callGemini,
      cleanJson: value => value,
      calculateReadability,
      setGeneratedContent,
      setHistory: vi.fn(),
      setIsCheckingLevel: vi.fn(),
      setError: vi.fn(),
      addToast: vi.fn(),
      t: key => key,
      warnLog: vi.fn(),
      alloBotRef: { current: null },
    });

    // Values are fenced as untrusted data now.
    expect(prompts[0]).toContain('Target Level: <UNTRUSTED_TARGET_GRADE>\n5th Grade\n</UNTRUSTED_TARGET_GRADE>');
    expect(prompts[0]).toContain('Text Language: <UNTRUSTED_LANGUAGE>\nSpanish\n</UNTRUSTED_LANGUAGE>');
    expect(prompts[0]).toContain('ARTIFACT STANDARD');
    expect(prompts[0]).not.toContain('AMBIENT STANDARD');
    expect(calculateReadability).not.toHaveBeenCalled();
    const commit = setGeneratedContent.mock.calls[0][0];
    // Committed as a functional update that only replaces the same artifact.
    expect(typeof commit).toBe('function');
    expect(commit({ id: 'some-other-text' })).toEqual({ id: 'some-other-text' });
    const saved = commit(generatedContent);
    expect(saved.localStats).toBeUndefined();
    expect(saved.levelCheck.measurementStatus).toBe('not-evaluated');
    expect(saved.levelCheck.contentFingerprint).toBe(Context.fingerprintText(generatedContent.data));
    expect(saved.instructionalText).toMatchObject({
      role: 'supplemental',
      sourceArtifactId: 'source-1',
      complexity: {
        requestedGrade: '5th Grade',
        language: 'Spanish',
        measuredGrade: null,
        status: 'not-applicable',
      },
    });
  });

  it('refreshes English FK evidence against the artifact target', async () => {
    const generatedContent = {
      id: 'english-reading',
      type: 'simplified',
      data: 'Plants capture light energy. They use that energy to build sugars.',
      instructionalText: profile({ grade: '8th Grade', language: 'English' }),
      config: { grade: '8th Grade', language: 'English' },
    };
    const callGemini = vi.fn()
      .mockResolvedValueOnce(JSON.stringify({ estimatedLevel: '7th-8th Grade', alignment: 'Aligned', feedback: 'Clear.' }))
      .mockResolvedValueOnce(JSON.stringify({ confirmedLevel: '8th Grade', rubric: {}, nuanceSummary: 'Aligned.' }));
    const stats = { score: '7.6', words: 11, sentences: 2, syllables: 14 };
    const setGeneratedContent = vi.fn();

    await makeCheckLevel()({
      generatedContent,
      gradeLevel: '3rd Grade',
      leveledTextLanguage: 'Spanish',
      callGemini,
      cleanJson: value => value,
      calculateReadability: vi.fn(() => stats),
      setGeneratedContent,
      setHistory: vi.fn(),
      setIsCheckingLevel: vi.fn(),
      setError: vi.fn(),
      addToast: vi.fn(),
      t: key => key,
      warnLog: vi.fn(),
      alloBotRef: { current: null },
    });

    const commit = setGeneratedContent.mock.calls[0][0];
    // Committed as a functional update that only replaces the same artifact.
    expect(typeof commit).toBe('function');
    expect(commit({ id: 'some-other-text' })).toEqual({ id: 'some-other-text' });
    const saved = commit(generatedContent);
    expect(saved.localStats).toEqual(stats);
    expect(saved.targetGradeLevel).toBe('8th Grade');
    expect(saved.instructionalText.complexity).toMatchObject({
      requestedGrade: '8th Grade',
      measuredGrade: 7.6,
      method: 'flesch-kincaid-en',
      status: 'below-target',
      contentFingerprint: Context.fingerprintText(generatedContent.data),
    });
  });

  it('checks the original source with the same rubric and never attaches a late result to another text', async () => {
    const source = { id: 'analysis-1', type: 'analysis', data: { sourceLanguage: 'Spanish', originalText: 'Las plantas necesitan luz.', analysisTargets: { grade: '5th Grade' } } };
    const callGemini = vi.fn().mockResolvedValueOnce('{"estimatedLevel":"4th Grade"}').mockResolvedValueOnce('{"confirmedLevel":"5th Grade","rubric":{"conceptDensity":{"score":1,"reason":"Several ideas."}}}');
    const setGeneratedContent = vi.fn(), setHistory = vi.fn(), calculateReadability = vi.fn();
    await makeCheckLevel()({ generatedContent: source, gradeLevel: '1st Grade', leveledTextLanguage: 'English', callGemini, cleanJson: x => x, calculateReadability, setGeneratedContent, setHistory, setIsCheckingLevel: vi.fn(), setError: vi.fn(), addToast: vi.fn(), t: key => key, warnLog: vi.fn(), alloBotRef: { current: null } });
    expect(callGemini.mock.calls[0][0]).toContain('Target Level: <UNTRUSTED_TARGET_GRADE>\n5th Grade\n</UNTRUSTED_TARGET_GRADE>');
    expect(callGemini).toHaveBeenCalledTimes(2);
    expect(calculateReadability).not.toHaveBeenCalled();
    const apply = setGeneratedContent.mock.calls[0][0];
    expect(apply(source).levelCheck).toMatchObject({
      contentFingerprint: Context.fingerprintText(source.data.originalText),
      targetGradeLevel: source.data.analysisTargets.grade,
    });
    expect(apply(source).levelCheck.rubric.conceptDensity.score).toBe(1);
    expect(apply(source).data).toBe(source.data);
    const edited = { ...source, data: { ...source.data, originalText: 'Edited' } };
    expect(apply(edited)).toBe(edited);
    expect(setHistory.mock.calls[0][0]([edited])[0]).toBe(edited);
  });
});

const complexityHarness = ({ language = 'English', original, candidate }) => {
  const generatedContent = {
    id: 'adapted-1',
    type: 'simplified',
    title: 'Adapted Text',
    data: original,
    localStats: { score: '2.1' },
    levelCheck: { contentFingerprint: 'old' },
    alignmentCheck: { contentFingerprint: 'old' },
    instructionalText: profile({ grade: '5th Grade', language }),
    config: {
      grade: '5th Grade',
      language,
      standardsContext: { promptText: 'ARTIFACT STANDARD: explain energy transfer.' },
    },
  };
  const setGeneratedContent = vi.fn();
  const calculateReadability = vi.fn(() => ({ score: '5.4', words: 20, sentences: 2, syllables: 27 }));
  const extractSourceTextForProcessing = value => {
    const text = String(value || '');
    const isBilingual = text.includes('--- ENGLISH TRANSLATION ---');
    const pieces = text.split('--- ENGLISH TRANSLATION ---');
    return {
      text: pieces[0].trim(),
      targetLangBlock: pieces[0].trim(),
      englishBlock: isBilingual ? pieces.slice(1).join('--- ENGLISH TRANSLATION ---').trim() : '',
      isBilingual,
    };
  };
  const generateBilingualText = vi.fn(async () => candidate);
  const resolveTranslationPolicy = vi.fn(() => ({ enabled: false, target: 'English', mode: 'off' }));
  return {
    generatedContent,
    setGeneratedContent,
    calculateReadability,
    generateBilingualText,
    resolveTranslationPolicy,
    deps: {
      complexityLevel: 4,
      generatedContent,
      gradeLevel: '2nd Grade',
      leveledTextLanguage: 'Spanish',
      standardsInput: 'AMBIENT STANDARD',
      targetStandards: ['AMBIENT STANDARD'],
      translationMode: 'off',
      resolveTranslationPolicy,
      currentUiLanguage: 'English',
      saveOriginalOnAdjust: false,
      generatedTerms: [],
      setIsProcessing: vi.fn(),
      setGeneratedContent,
      setHistory: vi.fn(),
      setError: vi.fn(),
      setComplexityLevel: vi.fn(),
      setWordSoundsCustomTerms: vi.fn(),
      setWsPreloadedWords: vi.fn(),
      callGemini: vi.fn(),
      cleanJson: value => value,
      addToast: vi.fn(),
      t: key => key,
      warnLog: vi.fn(),
      extractSourceTextForProcessing,
      generateBilingualText,
      getDefaultTitle: () => 'Adapted Text',
      calculateReadability,
    },
  };
};

describe('complexity adjustment freshness', () => {
  it('rewrites with the artifact context and replaces stale English evidence', async () => {
    const h = complexityHarness({
      original: 'Plants use sunlight to make food.',
      candidate: 'Plants capture sunlight. They use its energy to build sugar molecules.',
    });

    await makeComplexityAdjustment()(h.deps);

    const prompt = h.generateBilingualText.mock.calls[0][0];
    expect(prompt).toContain('Target Audience: 5th Grade students');
    expect(prompt).toContain('Write the rewritten text in English');
    expect(prompt).toContain('ARTIFACT STANDARD');
    expect(prompt).not.toContain('AMBIENT STANDARD');
    expect(h.resolveTranslationPolicy).toHaveBeenCalledWith('off', 'English', 'English');
    const update = h.setGeneratedContent.mock.calls[0][0];
    const saved = typeof update === 'function' ? update(h.generatedContent) : update;
    expect(saved.levelCheck).toBeUndefined();
    expect(saved.alignmentCheck).toBeUndefined();
    expect(saved.localStats.score).toBe('5.4');
    expect(saved.instructionalText).toMatchObject({
      role: 'supplemental',
      sourceArtifactId: 'source-1',
      complexity: {
        requestedGrade: '5th Grade',
        measuredGrade: 5.4,
        status: 'within-target',
        contentFingerprint: Context.fingerprintText(saved.data),
      },
    });
  });

  it('removes old English FK evidence from bilingual rewrites', async () => {
    const h = complexityHarness({
      language: 'English',
      original: 'La planta usa luz.\n\n--- ENGLISH TRANSLATION ---\n\nThe plant uses light.',
      candidate: 'La planta capta luz.\n\n--- ENGLISH TRANSLATION ---\n\nThe plant captures light.',
    });

    await makeComplexityAdjustment()(h.deps);

    const update = h.setGeneratedContent.mock.calls[0][0];
    const saved = typeof update === 'function' ? update(h.generatedContent) : update;
    expect(h.generateBilingualText.mock.calls[0][3]).toMatchObject({
      enabled: true,
      target: 'English',
      mode: 'artifact-preserve',
    });
    expect(h.calculateReadability).not.toHaveBeenCalled();
    expect(saved.localStats).toBeUndefined();
    expect(saved.instructionalText.complexity).toMatchObject({
      measuredGrade: null,
      method: '',
      status: 'not-applicable',
      contentFingerprint: Context.fingerprintText(saved.data),
    });
  });
});

describe('selection revision artifact context', () => {
  it('uses the saved grade, language, and standards instead of current controls', async () => {
    loadAlloModule('content_engine_source.jsx');
    const callGemini = vi.fn(async () => 'Plants use light to make sugar.');
    const setRevisionData = vi.fn();
    const generatedContent = {
      id: 'saved-reading',
      type: 'simplified',
      data: 'Plants capture sunlight and convert its energy into chemical energy.',
      instructionalText: profile({ grade: '5th Grade', language: 'English' }),
      config: {
        grade: '5th Grade',
        language: 'English',
        standardsContext: { promptText: 'ARTIFACT STANDARD: explain energy conversion.' },
      },
    };
    // Revising passage text is teacher-only now, and the engine's toasts use the
    // host's global window.__alloT (the host sets it on every render).
    if (typeof window.__alloT !== 'function') window.__alloT = (key, fallback) => fallback || key;
    const state = {
      generatedContent,
      isTeacherMode: true,
      selectionMenu: { text: generatedContent.data, x: 10, y: 20 },
      gradeLevel: '2nd Grade',
      leveledTextLanguage: 'Spanish',
      standardsPromptString: 'AMBIENT STANDARD',
      standardsContext: { promptText: 'AMBIENT STANDARD' },
      targetStandards: ['AMBIENT STANDARD'],
      sourceTopic: 'Plants',
      currentUiLanguage: 'English',
      setSelectionMenu: vi.fn(),
      setIsCustomReviseOpen: vi.fn(),
      setRevisionData,
      setCustomReviseInstruction: vi.fn(),
      setDefinitionData: vi.fn(),
      setPhonicsData: vi.fn(),
      setPlayingContentId: vi.fn(),
      setPlaybackState: vi.fn(),
    };
    const engine = window.AlloModules.createContentEngine({
      getState: () => state,
      callGemini,
      addToast: vi.fn(),
      t: key => key,
    });

    await engine.handleReviseSelection('simplify');

    const prompt = callGemini.mock.calls[0][0];
    expect(prompt).toContain('for a 5th Grade student');
    expect(prompt).toContain('Recorded Resource Language: English');
    expect(prompt).toContain('ARTIFACT STANDARD');
    expect(prompt).not.toContain('AMBIENT STANDARD');
    expect(prompt).not.toContain('for a 2nd Grade student');
    expect(setRevisionData).toHaveBeenLastCalledWith(expect.any(Function));
  });
});

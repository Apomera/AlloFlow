import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));

beforeAll(() => {
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = {};
  loadAlloModule('text_pipeline_helpers_module.js');
  loadAlloModule('phase_k_helpers_module.js');
  loadAlloModule('phase_o_misc_handlers_module.js');
  loadAlloModule('concept_map_handlers_module.js');
  loadAlloModule('view_sidebar_panels_module.js');
});

describe('App Language vs Output Language delineation regressions', () => {
  it('Persona TTS prefers concrete output language over app UI language and falls back safely', () => {
    const PhaseK = window.AlloModules.PhaseKHelpers;
    const callTTS = vi.fn().mockResolvedValue('blob:ok');
    const deps = {
      callTTS,
      splitTextToSentences: (text) => [text],
      getSideBySideContent: () => null,
      selectedVoice: 'Leda',
      voiceSpeed: 1,
      currentUiLanguage: 'English',
      leveledTextLanguage: 'Spanish',
      AVAILABLE_VOICES: ['Leda', 'Puck'],
      personaState: {
        selectedCharacter: { name: 'Marie Curie', voice: 'Puck', voiceProfile: 'Measured cadence' },
        selectedCharacters: [],
        chatHistory: [{ role: 'model', text: 'Hola desde el laboratorio.' }],
      },
      _isCanvasEnv: false,
      _ttsState: { rateLimitedUntil: 0 },
    };
    PhaseK.prewarmPersonaMessageAudio('Hola desde el laboratorio.', 0, { count: 1, shouldContinue: () => true, deps });
    expect(callTTS).toHaveBeenCalledTimes(1);
    expect(callTTS.mock.calls[0][3]).toEqual({ language: 'Spanish' });

    // Multi-language sentinel falls back to app language rather than sending "All Selected Languages" to TTS
    callTTS.mockClear();
    PhaseK.prewarmPersonaMessageAudio('Bonjour.', 0, {
      count: 1,
      shouldContinue: () => true,
      deps: { ...deps, currentUiLanguage: 'French', leveledTextLanguage: 'All Selected Languages' },
    });
    expect(callTTS.mock.calls[0][3]).toEqual({ language: 'French' });
  });

  it('Socratic Tutor responds in the saved resource or output language rather than English UI language', async () => {
    const PhaseK = window.AlloModules.PhaseKHelpers;
    const callGemini = vi.fn().mockResolvedValue('¿Qué evidencia del texto apoya tu idea?');
    await PhaseK.handleSocraticSubmit('Creo que las plantas usan la luz solar para hacer glucosa.', {
      socraticInput: '',
      socraticMessages: [],
      isSocraticThinking: false,
      setSocraticInput: vi.fn(),
      setSocraticMessages: vi.fn(),
      setIsSocraticThinking: vi.fn(),
      history: [{ id: 's1', type: 'simplified', config: { language: 'Spanish' }, data: 'La fotosíntesis usa luz solar.' }],
      generatedContent: { id: 's1', type: 'simplified', config: { language: 'Spanish' }, data: 'La fotosíntesis usa luz solar.' },
      gradeLevel: '5th Grade',
      currentUiLanguage: 'English',
      leveledTextLanguage: 'English',
      SOCRATIC_SYSTEM_PROMPT: 'Guide with questions.',
      callGemini,
      getDefaultTitle: (t) => t,
      addToast: vi.fn(),
      t: (k) => k,
      warnLog: vi.fn(),
    });
    expect(callGemini).toHaveBeenCalledTimes(1);
    expect(callGemini.mock.calls[0][0]).toContain('Respond to the user in Spanish.');
  });

  it('Setup Wizard preserves { mode: "app" } when no explicit languages are supplied', () => {
    const PhaseO = window.AlloModules.PhaseOHandlers;
    const setOutputLanguagePreference = vi.fn();
    const setLeveledTextLanguage = vi.fn();
    PhaseO.handleWizardComplete(
      { grade: '6th Grade', languages: [] },
      {
        currentUiLanguage: 'Spanish',
        setGradeLevel: vi.fn(),
        setSourceLevel: vi.fn(),
        setSelectedLanguages: vi.fn(),
        setLeveledTextLanguage,
        setOutputLanguagePreference,
        setStudentInterests: vi.fn(),
        setTextFormat: vi.fn(),
        setTargetStandards: vi.fn(),
        setInputText: vi.fn(),
        setIsWizardOpen: vi.fn(),
        setShowWizard: vi.fn(),
        safeSetItem: vi.fn(),
        addToast: vi.fn(),
        t: (k) => k,
      }
    );
    expect(setOutputLanguagePreference).toHaveBeenCalledWith({ mode: 'app' });
    expect(setLeveledTextLanguage).not.toHaveBeenCalled();
  });

  it('Roster batch generation restores { mode: "app" } in finally instead of pinning leveledTextLanguage', async () => {
    const Cmap = window.AlloModules.CmapHandlers;
    const rosterKey = {
      groups: {
        g1: { name: 'Group A', profile: { gradeLevel: '4th Grade', leveledTextLanguage: 'Spanish' } },
      },
      students: {},
    };
    const setOutputLanguagePreference = vi.fn();
    const setLeveledTextLanguage = vi.fn();
    await Cmap.handleBatchGenerateForRoster(['simplified'], {
      rosterKey,
      history: [],
      inputText: 'Plants make food from sunlight.',
      gradeLevel: '5th Grade',
      leveledTextLanguage: 'French',
      outputLanguagePreference: { mode: 'app' },
      studentInterests: [],
      dokLevel: '',
      leveledTextCustomInstructions: '',
      selectedLanguages: [],
      targetStandards: [],
      standardInputValue: '',
      useEmojis: false,
      textFormat: 'Standard Text',
      setGradeLevel: vi.fn(),
      setLeveledTextLanguage,
      setOutputLanguagePreference,
      setStudentInterests: vi.fn(),
      setDokLevel: vi.fn(),
      setLeveledTextCustomInstructions: vi.fn(),
      setSelectedLanguages: vi.fn(),
      setTargetStandards: vi.fn(),
      setStandardInputValue: vi.fn(),
      setUseEmojis: vi.fn(),
      setTextFormat: vi.fn(),
      setIsProcessing: vi.fn(),
      setGenerationStep: vi.fn(),
      addToast: vi.fn(),
      t: (k) => k,
      warnLog: vi.fn(),
      handleGenerate: vi.fn().mockResolvedValue({ id: 'res-1' }),
    });
    expect(setLeveledTextLanguage).toHaveBeenCalledWith('Spanish');
    expect(setOutputLanguagePreference).toHaveBeenLastCalledWith({ mode: 'app' });
  });

  it('Collapsed Universal Settings summary displays active companion translation language', () => {
    const api = window.AlloModules.TextPipelineHelpers;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      React.act(() => {
        root.render(React.createElement(window.AlloModules.UniversalSettingsPanel, {
          t: (k) => k,
          InfoTooltip: () => null,
          isUniversalSettingsOpen: false,
          setIsUniversalSettingsOpen: () => {},
          gradeLevel: '5th Grade',
          dokLevel: '',
          targetStandards: [],
          studentInterests: [],
          suggestedStandards: [],
          standardMode: 'manual',
          standardInputValue: '',
          aiStandardQuery: '',
          interestInput: '',
          universalImageStyle: '',
          differentiationRange: 'None',
          differentiationTypes: [],
          differentiationCustomGrades: [],
          useEmojis: false,
          languageInput: '',
          selectedLanguages: ['Spanish'],
          currentUiLanguage: 'English',
          leveledTextLanguage: 'Spanish',
          outputLanguagePreference: { mode: 'language', language: 'Spanish' },
          setOutputLanguagePreference: vi.fn(),
          setLeveledTextLanguage: vi.fn(),
          translationMode: 'auto',
          setTranslationMode: vi.fn(),
          resolveTranslationPolicy: api.resolveTranslationPolicy,
          isTranslationControlRelevant: api.isTranslationControlRelevant,
          translationTargetChoices: api.translationTargetChoices,
          addLanguage: vi.fn(),
          removeLanguage: vi.fn(),
          setLanguageInput: () => {},
          handleKeyDown: () => {},
        }));
      });
      expect(host.textContent).toContain('Spanish (+English)');
    } finally {
      React.act(() => root.unmount());
      host.remove();
    }
  });

  it('Source contracts enforce App Language for educator reports, Content Language for exports/checkpoints/reflections, and separate __alloAppLanguage', () => {
    const docPipeline = readFileSync('doc_pipeline_source.jsx', 'utf8');
    const dispatcher = readFileSync('generate_dispatcher_source.jsx', 'utf8');
    const exportSrc = readFileSync('export_source.jsx', 'utf8');
    const hostHandlers = readFileSync('host_handlers_source.jsx', 'utf8');
    const selHub = readFileSync('sel_hub/sel_hub_module.js', 'utf8');
    const anti = readFileSync('AlloFlowANTI.txt', 'utf8');
    const helpStrings = readFileSync('help_strings.js', 'utf8');
    const manual = readFileSync('AlloFlow Complete User Manual.md', 'utf8');

    expect(docPipeline).toContain("outputLanguage: s.currentUiLanguage || 'English'");
    expect(dispatcher).toContain('const _alignmentReportLang = (_nativeAppLanguage && _nativeAppLanguage !== \'English\') ? _nativeAppLanguage : \'\';');
    expect(dispatcher).toContain('REPORT LANGUAGE: Write all human-readable prose values');
    expect(exportSrc).toContain('const _exportContentLanguage = (artifact, fallbackLang) => _exportContentLanguageInfo(artifact, fallbackLang).tag;');
    expect(exportSrc).toContain('const language = String(_exportContentLanguage(generatedContent, live.leveledTextLanguage) || \'und\').toLowerCase().split(/[-_]/)[0];');
    expect(hostHandlers).toContain('P.buildCheckpointPrompt(text, __d.studentProjectSettings?.readingLevel || \'grade 5\', checkpointLanguage)');
    expect(hostHandlers).toContain('__d.buildSecurePersonaReflectionPrompt(__d.personaState, __d.targetStandards, __d.dokLevel, personaPromptLanguage)');
    expect(selHub).not.toContain("language: 'English',\n                  customInstructions: CONTENT_STANDARD");
    expect(selHub).toContain('language: _draftLang');
    expect(anti).toContain("window.__alloAppLanguage = currentUiLanguage || 'English';");
    expect(anti).toContain("window.__alloOutputLanguage = leveledTextLanguage || currentUiLanguage || 'English';");
    expect(helpStrings).toContain('educator diagnostic reports (source check, PDF accessibility audit, and standards alignment audit)');
    expect(manual).not.toContain('Setting one does not set the other.');
  });
});

/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { resolve } from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const modulesDir = resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;

function loadIifeModule(relPath) {
  const code = readFileSync(resolve(ROOT, relPath), 'utf8');
  vm.runInThisContext(code, { filename: relPath });
}

function loadHelpStrings() {
  const src = readFileSync(resolve(ROOT, 'help_strings.js'), 'utf8');
  const start = indexOfOrThrow(src, '{', { file: 'help_strings.js' });
  const end = src.lastIndexOf('}');
  return vm.runInNewContext('(' + src.slice(start, end + 1) + ')');
}

describe('Phase 3 enhancements: localized karaoke cues, edit-audio UX, quiz companion TTS, and Help Mode coverage', () => {
  let container;
  let root;

  beforeAll(() => {
    React = require(resolve(modulesDir, 'react'));
    ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
    act = React.act;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.React = React;
  });

  beforeEach(() => {
    window.React = React;
    window.AlloModules = window.AlloModules || {};
    container = document.createElement('div');
    document.body.appendChild(container);
    root = ReactDOMClient.createRoot(container);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    container.remove();
    delete window.__alloRegenerateSentenceAudio;
    delete window.AlloSpeechPlayer;
    delete window.__alloKaraokeAudioStore;
    delete window._alloGlobalMute;
    delete window.__alloMuted;
  });

  it('localizes spoken structural cues in collectKaraokeResourceParts for non-English resources', () => {
    loadIifeModule('phase_k_helpers_module.js');
    const kr = window.AlloModules.KaraokeResourceReadAloud;
    expect(typeof kr.collectParts).toBe('function');

    const frQuiz = kr.collectParts({
      type: 'quiz',
      language: 'French',
      data: {
        title: 'Évaluation de sciences',
        questions: [
          { type: 'fill-blank', question: 'La plante utilise la ____ pour grandir.', question_en: 'The plant uses ____ to grow.' },
          { type: 'answer-evidence', question: 'Quelle est la cause ?', answerOptions: ['A'], evidencePrompt: 'Preuve ?', evidenceOptions: ['B'] },
        ],
      },
    });
    const frText = frQuiz.map(p => p.text).join(' || ');
    expect(frText).toContain('Question 1');
    expect(frText).toContain('blanc');
    expect(frText).toContain('Partie 1');
    expect(frText).toContain('Partie 2');
    // Companion English translation must stay out of canonical quiz read-aloud queue.
    expect(frText).not.toContain('The plant uses');

    const esMath = kr.collectParts({
      type: 'math',
      language: 'Spanish',
      data: {
        title: 'Fracciones',
        problems: [{ question: '¿Cuánto es 1/2 + 1/2?' }],
      },
    });
    expect(esMath.map(p => p.text).join(' || ')).toContain('Problema 1');

    const esFrames = kr.collectParts({
      type: 'sentence-frames',
      language: 'Spanish',
      data: {
        title: 'Marcos de escritura',
        wordBank: ['agua', 'sol'], items: [{ text: 'Creo que ____ porque ____.', text_en: 'I think ____ because ____.' }],
      },
    });
    const esFramesText = esFrames.map(p => p.text).join(' || ');
    expect(esFramesText).toContain('espacio en blanco');
    expect(esFramesText).toContain('Banco de palabras');
    expect(esFramesText).not.toContain('I think');
  });

  it('shows per-line Saved/Unsaved status pills and auto-collapses the Edit Audio panel on resource switch', () => {
    loadIifeModule('phase_k_helpers_module.js');
    const kr = window.AlloModules.KaraokeResourceReadAloud;

    window.__alloRegenerateSentenceAudio = vi.fn();
    const fakeEntries = [
      { index: 0, segmentId: 'seg-a', text: 'First sentence.' },
      { index: 1, segmentId: 'seg-b', text: 'Second sentence.' },
    ];
    const makeAudioProp = (sig, savedSet) => ({
      entries: fakeEntries,
      entriesSignature: sig,
      hasSavedAudio: savedSet.size > 0,
      allSavedAudio: savedSet.size === fakeEntries.length,
      readyCount: savedSet.size,
      totalCount: fakeEntries.length,
      activeIdx: -1,
      playing: false,
      loading: false,
      prep: { busy: false, done: 0, total: 0, error: '' },
      regenSegId: '',
      isEntryReady: (e) => savedSet.has(e.segmentId),
      togglePlay: vi.fn(),
      playFrom: vi.fn(),
      saveAllAudio: vi.fn(),
      cancelSave: vi.fn(),
      dismissSaveError: vi.fn(),
      regenerateEntry: vi.fn(),
    });

    const t = (k) => k;
    act(() => {
      root.render(React.createElement(kr.KaraokeAudioControls, {
        audio: makeAudioProp('res-1|English|2|seg-a', new Set(['seg-a'])),
        isTeacherMode: true,
        t,
      }));
    });

    const editBtn = container.querySelector('[data-karaoke-edit-audio-toggle="true"]');
    expect(editBtn).not.toBeNull();
    act(() => { editBtn.click(); });

    expect(container.querySelector('[data-karaoke-edit-audio-panel="true"]')).not.toBeNull();
    const rows = container.querySelectorAll('[data-karaoke-edit-row-ready]');
    expect(rows.length).toBe(2);
    expect(rows[0].getAttribute('data-karaoke-edit-row-ready')).toBe('true');
    expect(rows[1].getAttribute('data-karaoke-edit-row-ready')).toBe('false');
    expect(container.querySelector('[data-help-key="karaoke_edit_audio_line"]')).not.toBeNull();
    expect(container.querySelector('[data-help-key="karaoke_edit_audio_regen"]')).not.toBeNull();

    // Switching to another resource must collapse the Edit Audio panel automatically.
    act(() => {
      root.render(React.createElement(kr.KaraokeAudioControls, {
        audio: makeAudioProp('res-2|Spanish|2|seg-x', new Set()),
        isTeacherMode: true,
        t,
      }));
    });
    expect(container.querySelector('[data-karaoke-edit-audio-panel="true"]')).toBeNull();
  });

  it('plays quiz question companion translations on demand and hides the button when translations are hidden', async () => {
    loadIifeModule('module_scope_extras_module.js');
    loadIifeModule('phase_k_helpers_module.js');
    loadIifeModule('text_pipeline_helpers_module.js');
    loadIifeModule('view_quiz_module.js');
    const QuizView = window.AlloModules?.QuizView;
    expect(typeof QuizView).toBe('function');

    const speakSpy = vi.fn(async () => {
      window.dispatchEvent(new CustomEvent('allo-speech-state', { detail: { isPlaying: true, currentId: 42 } }));
      return 42;
    });
    const stopSpy = vi.fn();
    const handleSpeak = vi.fn();
    window.AlloSpeechPlayer = { speak: speakSpy, stop: stopSpy, getCurrentId: () => 42 };

    const makeProps = (hideTranslations) => ({
      generatedContent: {
        id: 'quiz-companion-tts-test',
        type: 'quiz',
        language: 'French',
        config: {
          language: 'French',
          translationPolicy: { mode: 'explicit', target: 'Spanish' },
        },
        data: {
          title: 'Quiz de sciences',
          deliverySettings: hideTranslations ? { hideTranslations: true } : {},
          questions: [
            {
              id: 'q1',
              type: 'mcq',
              question: 'Quel organe pompe le sang ?',
              question_en: '¿Qué órgano bombea ____?',
              options: ['Le cœur', 'Le foie'],
              correctAnswer: 'Le cœur',
            },
          ],
        },
      },
      isTeacherMode: false,
      isIndependentMode: true,
      handleSpeak,
      ErrorBoundary: p => p.children,
      formatInlineText: v => v, renderFormattedText: v => v,
      escapeRoomState: { isActive: false }, sessionData: {},
      currentUiLanguage: 'German',
      leveledTextLanguage: 'Italian',
      t: (k) => ({ 'common.listen': 'Anhören', 'common.stop': 'Stopp' }[k] || k),
      callTTS: vi.fn(),
    });

    await act(async () => {
      root.render(React.createElement(QuizView, makeProps(false)));
    });

    const btn = container.querySelector('[data-quiz-listen-translation="true"]');
    expect(btn).not.toBeNull();
    expect(btn.getAttribute('data-help-key')).toBe('quiz_listen_translation');
    expect(btn.getAttribute('aria-label')).toBe('Anhören (Spanish)');

    await act(async () => { btn.click(); });
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy).toHaveBeenCalledWith('¿Qué órgano bombea espacio en blanco ?', { language: 'Spanish', locale: 'es-ES' });
    expect(btn.getAttribute('aria-label')).toBe('Stopp (Spanish)');

    // When translations are hidden by teacher delivery settings, the companion button must disappear too.
    await act(async () => {
      root.render(React.createElement(QuizView, makeProps(true)));
    });
    expect(container.querySelector('[data-quiz-listen-translation="true"]')).toBeNull();
    expect(stopSpy).toHaveBeenCalledTimes(1);
    await act(async () => { container.querySelector('[data-quiz-listen="0"]').click(); });
    expect(handleSpeak).toHaveBeenCalledTimes(1);
    const [sentences, , , , language] = handleSpeak.mock.calls[0];
    expect(language).toBe('French');
    expect(sentences.map(s => s.text).join(' ')).toContain('Quel organe');
    expect(sentences.map(s => s.text).join(' ')).not.toContain('¿Qué órgano');
  });

  it('registers all 28 new Help Mode anchors in help_strings.js and their compiled modules', () => {
    const help = loadHelpStrings();
    const expectedKeys = [
      'karaoke_edit_audio_line',
      'karaoke_edit_audio_regen',
      'quiz_listen_translation',
      'quiz_delivery_panel',
      'quiz_submitted_panel',
      'quiz_empty_add_panel',
      'quiz_card_sequence_sense',
      'quiz_card_relation_mismatch',
      'quiz_card_multi_select',
      'quiz_card_answer_evidence',
      'quiz_card_numeric',
      'quiz_card_freeform',
      'translate_modal',
      'translate_target_language',
      'translate_companion_language',
      'translate_action_current',
      'translate_action_pack',
      'lesson_map_allobot',
      'lesson_map_tool_finder',
      'lesson_map_built_shelf',
      'lesson_map_packets',
      'lesson_map_grab',
      'lesson_map_step1',
      'lesson_map_step2',
      'lesson_map_step2_translation',
      'lesson_map_step3',
      'lesson_map_step4',
      'lesson_map_rail',
    ];

    const compiledBundle = [
      'phase_k_helpers_module.js',
      'view_quiz_module.js',
      'view_lesson_map_module.js',
      'view_cold_path_screens_module.js',
    ].map(f => readFileSync(resolve(ROOT, f), 'utf8')).join('\n');

    for (const key of expectedKeys) {
      expect(typeof help[key], `help_strings.js missing ${key}`).toBe('string');
      expect(help[key].trim().length, `help_strings.js empty ${key}`).toBeGreaterThan(20);
      expect(compiledBundle, `compiled modules missing ${key}`).toContain(key);
    }
  });
});

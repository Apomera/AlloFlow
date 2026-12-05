// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let root;
let host;

const t = (key, fallback) => (typeof fallback === 'string' ? fallback : key);

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  act = React.act;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.ReactDOM = ReactDOMClient;
  window.AlloIcons = new Proxy({}, {
    get: () => (props) => React.createElement('span', { 'data-icon': 'true', className: props?.className || '' }),
  });

  loadAlloModule('phase_k_helpers_module.js');
  loadAlloModule('view_quiz_module.js');
  loadAlloModule('view_brainstorm_module.js');
  loadAlloModule('view_sentence_frames_module.js');
  loadAlloModule('view_concept_sort_module.js');
});

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  window.__alloPrepareReadAloud = vi.fn().mockResolvedValue({ ok: true });
  window.__alloRegenerateSentenceAudio = vi.fn().mockResolvedValue('blob:regen');
  window.__alloInspectReadAloudAudio = vi.fn().mockReturnValue({ status: 'missing' });
  window.AlloSpeechPlayer = { speak: vi.fn().mockResolvedValue(true), stop: vi.fn() };
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  host?.remove();
  delete window.__alloPrepareReadAloud;
  delete window.__alloRegenerateSentenceAudio;
  delete window.__alloInspectReadAloudAudio;
  delete window.AlloSpeechPlayer;
  vi.restoreAllMocks();
});

const renderIntoHost = async (element) => {
  await act(async () => {
    root.render(element);
  });
};

describe('Tier 2 KaraokeResourceReadAloud shared engine', () => {
  it('registers all 4 Tier 2 active contentIds in READ_ALOUD_STORE_CONTENT_IDS', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    expect(KR).toBeTruthy();
    for (const id of [
      'quiz-active',
      'brainstorm-active',
      'sentence-frames-active',
      'concept-sort-active',
    ]) {
      expect(KR.READ_ALOUD_STORE_CONTENT_IDS.has(id)).toBe(true);
    }
  });

  it('enumerates quiz segments across question types with strict no-spoiler masking', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const quizRes = {
      type: 'quiz',
      title: 'Earth Systems Quiz',
      data: {
        questions: [
          {
            type: 'mcq',
            question: 'What causes Earth seasons?',
            options: ['Axial tilt', 'Distance from Sun', 'Moon gravity'],
            correctAnswer: 'Axial tilt',
            correctIndex: 0,
            explanation: 'SECRET_EXPLANATION_TILT_23_5',
            optionFeedback: ['SECRET_OPT_FB_0', 'SECRET_OPT_FB_1', 'SECRET_OPT_FB_2'],
            factCheck: 'SECRET_FACT_CHECK',
          },
          {
            type: 'fill-blank',
            question: 'Water turns to vapor during ___.',
            correctAnswer: 'SECRET_EVAPORATION_KEY',
            expectedAnswer: 'SECRET_EXPECTED_KEY',
            explanation: 'SECRET_FILL_EXPLANATION',
          },
          {
            type: 'sequence-sense',
            question: 'Check the water cycle steps.',
            items: ['Evaporation', 'Condensation', 'Precipitation'],
            presentedOrder: [2, 0, 1],
            explanation: 'SECRET_SEQ_EXPLANATION',
          },
          {
            type: 'relation-mismatch',
            question: 'Find the mismatched pair.',
            pairs: [
              { left: 'Thermometer', right: 'Temperature' },
              { left: 'Barometer', right: 'Wind speed' },
            ],
            targetPairIdx: 1,
            mismatchReason: 'SECRET_BAROMETER_PRESSURE',
          },
          {
            type: 'numeric-response',
            question: 'Compute the average speed.',
            unit: 'm/s',
            expectedAnswer: '42',
            sampleAnswer: 'SECRET_NUMERIC_42',
          },
        ],
        reflections: ['Which Earth cycle surprised you most?'],
      },
    };

    const segs = KR.enumerateSegments(quizRes);
    const joined = segs.map(s => s.text).join(' || ');

    expect(joined).toContain('Question 1: What causes Earth seasons?');
    expect(joined).toContain('A: Axial tilt');
    expect(joined).toContain('Question 2: Water turns to vapor during blank.');
    // Sequence-sense MUST respect presentedOrder [2, 0, 1] -> Precipitation first!
    const step1 = segs.find(s => s.text.includes('Step 1:'));
    expect(step1?.text).toContain('Precipitation');
    expect(joined).toContain('Pair 1: Thermometer with Temperature');
    expect(joined).toContain('Include units: m/s');
    expect(joined).toContain('Which Earth cycle surprised you most?');

    // Strict no-spoiler assertions
    expect(joined).not.toContain('SECRET_EXPLANATION_TILT_23_5');
    expect(joined).not.toContain('SECRET_OPT_FB_0');
    expect(joined).not.toContain('SECRET_FACT_CHECK');
    expect(joined).not.toContain('SECRET_EVAPORATION_KEY');
    expect(joined).not.toContain('SECRET_EXPECTED_KEY');
    expect(joined).not.toContain('SECRET_FILL_EXPLANATION');
    expect(joined).not.toContain('SECRET_SEQ_EXPLANATION');
    expect(joined).not.toContain('SECRET_BAROMETER_PRESSURE');
    expect(joined).not.toContain('SECRET_NUMERIC_42');
  });

  it('enumerates brainstorm segments across classic idea, discussion kit, and jigsaw without leaking teacher keys', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const bsRes = {
      type: 'brainstorm',
      data: [
        {
          title: 'Local Watershed Walk',
          description: 'Observe runoff channels near campus.',
          connection: 'Connects erosion to local geography.',
          guide: 'SECRET_TEACHER_GUIDE_ONLY',
        },
        {
          kind: 'discussion',
          title: 'Energy Tradeoffs Seminar',
          openingQuestion: 'Which renewable source fits our region best?',
          questionSets: [{ depth: 'inferential', questions: ['How do storage costs affect reliability?'] }],
          facilitationNotes: 'SECRET_FACILITATION_NOTES',
          lookFors: ['SECRET_LOOK_FOR_TEACHER'],
        },
        {
          kind: 'jigsaw',
          title: 'Biomes Expert Jigsaw',
          homeGroupTask: 'Compare rainfall patterns across all four biomes.',
          synthesisOrganizer: 'Complete the shared comparison matrix.',
          chunks: [
            {
              label: 'Tundra Experts',
              expertPacket: 'Permafrost limits deep root growth.',
              teachBack: {
                keyPoints: ['Short growing season'],
                checkQuestions: ['Why are tundra plants low to the ground?'],
              },
            },
          ],
          accountabilityCheck: [
            { q: 'Name one adaptation for cold climates.', answer: 'SECRET_JIGSAW_ANSWER_KEY' },
          ],
        },
      ],
    };

    const segs = KR.enumerateSegments(bsRes);
    const joined = segs.map(s => s.text).join(' || ');

    expect(joined).toContain('Local Watershed Walk');
    expect(joined).toContain('Observe runoff channels near campus.');
    expect(joined).toContain('Which renewable source fits our region best?');
    expect(joined).toContain('How do storage costs affect reliability?');
    expect(joined).toContain('Tundra Experts');
    expect(joined).toContain('Permafrost limits deep root growth.');
    expect(joined).toContain('Short growing season');
    expect(joined).toContain('Name one adaptation for cold climates.');

    // Strict teacher-key exclusion
    expect(joined).not.toContain('SECRET_TEACHER_GUIDE_ONLY');
    expect(joined).not.toContain('SECRET_FACILITATION_NOTES');
    expect(joined).not.toContain('SECRET_LOOK_FOR_TEACHER');
    expect(joined).not.toContain('SECRET_JIGSAW_ANSWER_KEY');
  });

  it('enumerates sentence-frames segments in both list and paragraph modes without rubric leak', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const listSegs = KR.enumerateSegments({
      type: 'sentence-frames',
      data: {
        mode: 'list',
        wordBank: ['claim', 'evidence', 'because'],
        items: [
          { text: 'My claim is ___ based on the graph.' },
          { text: 'Hidden unselected starter', isSelected: false },
          { text: 'Another piece of evidence shows ___.' },
        ],
        rubric: 'SECRET_LOCKDOWN_RUBRIC',
      },
    });
    const listJoined = listSegs.map(s => s.text).join(' || ');
    expect(listJoined).toContain('Word bank: claim, evidence, because');
    expect(listJoined).toContain('My claim is blank based on the graph.');
    expect(listJoined).toContain('Another piece of evidence shows blank.');
    expect(listJoined).not.toContain('Hidden unselected starter');
    expect(listJoined).not.toContain('SECRET_LOCKDOWN_RUBRIC');

    const paraSegs = KR.enumerateSegments({
      type: 'sentence-frames',
      data: {
        mode: 'paragraph',
        text: 'First, [main claim] because [key evidence].',
      },
    });
    expect(paraSegs.map(s => s.text).join(' ')).toContain('First, blank (main claim) because blank (key evidence).');
  });

  it('enumerates concept-sort segments in deterministic non-spoiler order without leaking category mappings', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const csRes = {
      type: 'concept-sort',
      title: 'Vertebrate Classes',
      data: {
        categories: [
          { id: 'cat-mammals', label: 'Mammals' },
          { id: 'cat-reptiles', label: 'Reptiles' },
        ],
        // Intentionally grouped by category in raw data to verify anti-spoiler de-grouping!
        items: [
          { id: 'i1', content: 'Whale', categoryId: 'cat-mammals' },
          { id: 'i2', content: 'Bat', categoryId: 'cat-mammals' },
          { id: 'i3', content: 'Iguana', categoryId: 'cat-reptiles' },
          { id: 'i4', content: 'Alligator', categoryId: 'cat-reptiles' },
        ],
      },
    };

    const parts = KR.collectParts(csRes);
    const itemParts = parts.filter(p => p.groupKey.startsWith('item:'));
    // Must be sorted alphabetically (Alligator, Bat, Iguana, Whale), NOT grouped by category!
    expect(itemParts.map(p => p.text)).toEqual(['Alligator', 'Bat', 'Iguana', 'Whale']);
    for (const p of itemParts) {
      expect(p.text).not.toContain('Mammals');
      expect(p.text).not.toContain('Reptiles');
      expect(p.text).not.toContain('cat-');
    }
  });

  it('routes all 4 Tier 2 contentIds through PhaseKHelpers.handleSpeak sequence playback', async () => {
    const PK = window.AlloModules.PhaseKHelpers;
    for (const cid of ['quiz-active', 'brainstorm-active', 'sentence-frames-active', 'concept-sort-active']) {
      const playSequence = vi.fn();
      const setIsPlaying = vi.fn();
      const setPlayingContentId = vi.fn();
      const setPlaybackState = vi.fn();
      const deps = {
        isPlaying: false,
        isPaused: false,
        isMuted: false,
        selectedVoice: 'Kore',
        voiceSpeed: 1,
        voiceVolume: 1,
        currentUiLanguage: 'English',
        leveledTextLanguage: 'English',
        selectedLanguages: [],
        generatedContent: { id: 'res-' + cid, type: cid.replace(/-active$/, ''), data: {} },
        playbackSessionRef: { current: 0 },
        audioRef: { current: null },
        isPlayingRef: { current: false },
        playbackRateRef: { current: 1 },
        alloBotRef: { current: null },
        isSystemAudioActiveRef: { current: false },
        lastHandleSpeakRef: { current: null },
        playbackTimeoutRef: { current: null },
        recognitionRef: { current: null },
        setIsGeneratingAudio: vi.fn(),
        setIsPlaying,
        setIsPaused: vi.fn(),
        setPlayingContentId,
        setPlaybackState,
        stopPlayback: vi.fn(),
        splitTextToSentences: (s) => [String(s || '')],
        getSideBySideContent: () => null,
        playSequence,
        warnLog: vi.fn(),
        t,
        playingContentId: null,
        personaState: {},
        adventureState: {},
        glossaryAudioCache: { current: new Map() },
        _isCanvasEnv: false,
      };
      const units = [
        { text: 'First clip.', segmentId: 'a/0', scopeId: 'main', language: 'English', occurrence: 0 },
        { text: 'Second clip.', segmentId: 'a/1', scopeId: 'main', language: 'English', occurrence: 0 },
      ];
      await PK.handleSpeak(units, cid, 1, deps, true);
      expect(setPlayingContentId).toHaveBeenCalledWith(cid);
      expect(setIsPlaying).toHaveBeenCalledWith(true);
      expect(playSequence).toHaveBeenCalledTimes(1);
      expect(playSequence.mock.calls[0][0]).toBe(1);
      expect(playSequence.mock.calls[0][1]).toHaveLength(2);
      expect(playSequence.mock.calls[0][10]).toBe(cid);
    }
  });
});

describe('Tier 2 View Integrations', () => {
  it('QuizView: routes Question Listen and Read aloud to handleSpeak with quiz-active, highlights active card, and hides teacher save buttons from students', async () => {
    const QuizView = window.AlloModules.QuizView;
    const handleSpeak = vi.fn();
    const stopPlayback = vi.fn();
    const quizContent = {
      id: 'quiz-t2-1',
      type: 'quiz',
      title: 'Solar System Check',
      data: {
        questions: [
          {
            type: 'mcq',
            question: 'Which planet is closest to the Sun?',
            options: ['Mercury', 'Venus'],
            correctAnswer: 'Mercury',
            explanation: 'NEVER_SPOIL_MERCURY',
          },
          {
            type: 'mcq',
            question: 'Which planet has prominent rings?',
            options: ['Mars', 'Saturn'],
            correctAnswer: 'Saturn',
            explanation: 'NEVER_SPOIL_SATURN',
          },
        ],
      },
    };

    // Student mode
    await renderIntoHost(React.createElement(QuizView, {
      t,
      generatedContent: quizContent,
      isTeacherMode: false,
      isParentMode: false,
      isIndependentMode: false,
      handleSpeak,
      stopPlayback,
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
      formatInlineText: (s) => s,
      renderFormattedText: (s) => s,
      getRows: () => 2,
      escapeRoomState: { isActive: false },
      presentationState: {},
      reviewGameState: {},
      isFactChecking: {},
    }));

    expect(host.querySelector('[data-quiz-karaoke-bar="true"]')).toBeTruthy();
    expect(host.querySelector('[data-karaoke-play-all="true"]')).toBeTruthy();
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeNull();

    // Click Listen on Question 2 (index 1) -> jumps straight to Q2 in quiz-active queue!
    const q2Listen = host.querySelector('[data-quiz-listen="1"]');
    expect(q2Listen).toBeTruthy();
    await act(async () => { q2Listen.click(); });
    expect(handleSpeak).toHaveBeenCalledTimes(1);
    const [sentences, contentId, startIdx] = handleSpeak.mock.calls[0];
    expect(contentId).toBe('quiz-active');
    expect(startIdx).toBeGreaterThan(0);
    expect(sentences[startIdx].text).toContain('Which planet has prominent rings?');
    expect(sentences.map(s => s.text).join(' ')).not.toContain('NEVER_SPOIL');

    // Teacher mode + active highlight on Q2
    await renderIntoHost(React.createElement(QuizView, {
      t,
      generatedContent: quizContent,
      isTeacherMode: true,
      isParentMode: false,
      isIndependentMode: false,
      handleSpeak,
      stopPlayback,
      isPlaying: true,
      playingContentId: 'quiz-active',
      playbackState: { currentIdx: startIdx },
      formatInlineText: (s) => s,
      renderFormattedText: (s) => s,
      getRows: () => 2,
      escapeRoomState: { isActive: false },
      presentationState: {},
      reviewGameState: {},
      isFactChecking: {},
    }));

    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeTruthy();
    expect(host.querySelector('[data-karaoke-edit-audio-toggle="true"]')).toBeTruthy();
    expect(host.querySelector('#assessment-question-1')?.getAttribute('data-karaoke-active')).toBe('true');
    expect(host.querySelector('#assessment-question-0')?.getAttribute('data-karaoke-active')).toBeNull();
  });

  it('BrainstormView: routes classic, discussion, and jigsaw chunk Listen buttons to handleSpeak with brainstorm-active and highlights active card', async () => {
    const BrainstormView = window.AlloModules.BrainstormView;
    const handleSpeak = vi.fn();
    const stopPlayback = vi.fn();
    const bsContent = {
      id: 'bs-t2-1',
      type: 'brainstorm',
      data: [
        { title: 'River Model', description: 'Build a sand stream table.', connection: 'Shows erosion live.' },
        {
          kind: 'jigsaw',
          title: 'Ecosystem Roles',
          homeGroupTask: 'Build a food web together.',
          chunks: [
            { label: 'Producers', expertPacket: 'Plants convert sunlight into chemical energy.' },
          ],
          accountabilityCheck: [{ q: 'What do producers need?', answer: 'SECRET_SUNLIGHT' }],
        },
      ],
    };

    await renderIntoHost(React.createElement(BrainstormView, {
      t,
      generatedContent: bsContent,
      isTeacherMode: true,
      handleSpeak,
      stopPlayback,
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
    }));

    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeTruthy();
    const chunkListen = host.querySelector('[data-jigsaw-chunk-listen="0"]');
    expect(chunkListen).toBeTruthy();
    await act(async () => { chunkListen.click(); });
    expect(handleSpeak).toHaveBeenCalledTimes(1);
    const [sentences, contentId, startIdx] = handleSpeak.mock.calls[0];
    expect(contentId).toBe('brainstorm-active');
    expect(sentences[startIdx].text).toContain('Producers');
    expect(sentences.map(s => s.text).join(' ')).not.toContain('SECRET_SUNLIGHT');

    // Verify active card highlight when jigsaw chunk plays
    await renderIntoHost(React.createElement(BrainstormView, {
      t,
      generatedContent: bsContent,
      isTeacherMode: false,
      handleSpeak,
      stopPlayback,
      isPlaying: true,
      playingContentId: 'brainstorm-active',
      playbackState: { currentIdx: startIdx },
    }));

    const cards = host.querySelectorAll('[data-help-key="brainstorm_card"]');
    expect(cards[0].getAttribute('data-karaoke-active')).toBeNull();
    expect(cards[1].getAttribute('data-karaoke-active')).toBe('true');
  });

  it('SentenceFramesView: keeps student Listen-to-draft intact while adding continuous karaoke read-aloud, per-frame Listen, highlight, and Teacher Save Audio', async () => {
    const SentenceFramesView = window.AlloModules.SentenceFramesView;
    const handleSpeak = vi.fn();
    const stopPlayback = vi.fn();
    const sfContent = {
      id: 'sf-t2-1',
      type: 'sentence-frames',
      data: {
        mode: 'list',
        wordBank: ['evidence', 'because'],
        items: [
          { text: 'The author argues ___.' },
          { text: 'This matters because ___.' },
        ],
      },
    };

    await renderIntoHost(React.createElement(SentenceFramesView, {
      t,
      generatedContent: sfContent,
      isTeacherMode: false,
      studentResponses: { 'sf-t2-1': { 0: 'energy is conserved' } },
      handleStudentInput: vi.fn(),
      handleSpeak,
      stopPlayback,
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
    }));

    // Existing student draft listen button MUST still exist!
    expect(host.querySelector('[data-scaffolds-listen-draft]')).toBeTruthy();
    // New karaoke play-all & per-frame listen buttons!
    expect(host.querySelector('[data-karaoke-play-all="true"]')).toBeTruthy();
    const frame1Btn = host.querySelector('[data-scaffolds-listen-frame="1"]');
    expect(frame1Btn).toBeTruthy();
    await act(async () => { frame1Btn.click(); });
    expect(handleSpeak).toHaveBeenCalledTimes(1);
    const [sentences, contentId, startIdx] = handleSpeak.mock.calls[0];
    expect(contentId).toBe('sentence-frames-active');
    expect(sentences[startIdx].text).toContain('This matters because blank.');

    // Teacher mode + active highlight on frame 1
    await renderIntoHost(React.createElement(SentenceFramesView, {
      t,
      generatedContent: sfContent,
      isTeacherMode: true,
      studentResponses: {},
      handleStudentInput: vi.fn(),
      handleSpeak,
      stopPlayback,
      isPlaying: true,
      playingContentId: 'sentence-frames-active',
      playbackState: { currentIdx: startIdx },
    }));

    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeTruthy();
    const frameCards = host.querySelectorAll('[data-help-key="scaffolds_item"]');
    expect(frameCards[0].getAttribute('data-karaoke-active')).toBeNull();
    expect(frameCards[1].getAttribute('data-karaoke-active')).toBe('true');
  });

  it('ConceptSortView: routes student Listen to spoiler-free karaoke queue, highlights category pill, and shows Teacher Save/Edit Audio', async () => {
    const ConceptSortView = window.AlloModules.ConceptSortView;
    const handleSpeak = vi.fn();
    const stopPlayback = vi.fn();
    const csContent = {
      id: 'cs-t2-1',
      type: 'concept-sort',
      title: 'States of Matter',
      data: {
        categories: [
          { id: 'solid', label: 'Solid' },
          { id: 'gas', label: 'Gas' },
        ],
        items: [
          { id: 'c1', content: 'Rock', categoryId: 'solid' },
          { id: 'c2', content: 'Helium', categoryId: 'gas' },
        ],
      },
    };

    // Student launch card
    await renderIntoHost(React.createElement(ConceptSortView, {
      t,
      generatedContent: csContent,
      isTeacherMode: false,
      isIndependentMode: false,
      handleSpeak,
      stopPlayback,
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
    }));

    const listenBtn = host.querySelector('[data-concept-sort-listen]');
    expect(listenBtn).toBeTruthy();
    await act(async () => { listenBtn.click(); });
    expect(handleSpeak).toHaveBeenCalledTimes(1);
    const [sentences, contentId, startIdx] = handleSpeak.mock.calls[0];
    expect(contentId).toBe('concept-sort-active');
    expect(startIdx).toBe(0);
    // Items sorted alphabetically: Helium before Rock (not grouped by category!)
    const texts = sentences.map(s => s.text);
    expect(texts.indexOf('Helium')).toBeLessThan(texts.indexOf('Rock'));

    // Highlight active category pill in student view
    const gasIdx = texts.indexOf('Gas');
    expect(gasIdx).toBeGreaterThan(-1);
    await renderIntoHost(React.createElement(ConceptSortView, {
      t,
      generatedContent: csContent,
      isTeacherMode: false,
      isIndependentMode: false,
      handleSpeak,
      stopPlayback,
      isPlaying: true,
      playingContentId: 'concept-sort-active',
      playbackState: { currentIdx: gasIdx },
    }));
    expect(host.querySelector('[data-concept-sort-snapshot] [data-karaoke-active="true"]')?.textContent).toBe('Gas');

    // Teacher review mode: Save/Edit Audio controls + active item highlight
    const rockIdx = texts.indexOf('Rock');
    await renderIntoHost(React.createElement(ConceptSortView, {
      t,
      generatedContent: csContent,
      isTeacherMode: true,
      isIndependentMode: false,
      handleSpeak,
      stopPlayback,
      isPlaying: true,
      playingContentId: 'concept-sort-active',
      playbackState: { currentIdx: rockIdx },
    }));
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeTruthy();
    expect(host.querySelector('[data-karaoke-edit-audio-toggle="true"]')).toBeTruthy();
    expect(host.querySelector('[data-help-key="concept_sort_item"][data-karaoke-active="true"]')?.textContent).toContain('Rock');
  });
});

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
  loadAlloModule('view_dbq_module.js');
  loadAlloModule('view_lesson_plan_module.js');
  loadAlloModule('note_taking_templates_module.js');
  loadAlloModule('view_outline_module.js');
  loadAlloModule('view_timeline_module.js');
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

describe('KaraokeResourceReadAloud shared engine', () => {
  it('registers all 5 Tier 1 active contentIds in READ_ALOUD_STORE_CONTENT_IDS', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    expect(KR).toBeTruthy();
    for (const id of [
      'dbq-active',
      'lesson-plan-active',
      'note-taking-active',
      'outline-active',
      'timeline-active',
    ]) {
      expect(KR.READ_ALOUD_STORE_CONTENT_IDS.has(id)).toBe(true);
    }
  });

  it('enumerates segments for all 5 Tier 1 resource types while respecting masking and audience projection', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;

    const dbqSegs = KR.enumerateSegments({
      type: 'dbq',
      data: {
        title: 'Industrialization DBQ',
        historicalContext: 'Factories grew rapidly in the 1800s. Cities expanded too.',
        documents: [{
          id: 'A',
          title: 'Document A: Mill Letter',
          source: 'Lowell Mill Worker, 1845',
          excerpt: 'The looms ran fourteen hours a day. Workers organized for fairer shifts.',
          sourcingQuestions: ['Who wrote this letter?'],
        }],
        synthesisPrompt: 'How did industrialization reshape daily labor?',
      },
    });
    expect(dbqSegs.some(s => s.text.includes('The looms ran fourteen hours a day.'))).toBe(true);
    expect(dbqSegs.some(s => s.text.includes('Workers organized for fairer shifts.'))).toBe(true);
    expect(dbqSegs.some(s => s.text.includes('How did industrialization reshape daily labor?'))).toBe(true);

    const lpResource = {
      type: 'lesson-plan',
      title: 'Water Cycle',
      config: { generationInputs: { mode: 'teacher' } },
      data: {
        essentialQuestion: 'How does water move through Earth systems?',
        objectives: ['Model evaporation and condensation.'],
        hook: 'Teacher-only demonstration script.',
        directInstruction: 'Teacher lecture notes.',
      },
    };
    const lpTeacher = KR.enumerateSegments(lpResource, { audienceView: false });
    const lpStudent = KR.enumerateSegments(lpResource, { audienceView: true });
    expect(lpTeacher.some(s => s.text.includes('Teacher lecture notes.'))).toBe(true);
    expect(lpStudent.some(s => s.text.includes('Teacher lecture notes.'))).toBe(false);
    expect(lpStudent.some(s => s.text.includes('Model evaporation and condensation.'))).toBe(true);

    const guidedNotes = {
      type: 'note-taking',
      data: {
        templateType: 'guided-notes',
        title: 'Cell Organelles',
        blanks: [{ before: 'The powerhouse of the cell is the', answer: 'mitochondria', after: '.' }],
      },
    };
    const ntStudent = KR.enumerateSegments(guidedNotes, { maskBlanks: true });
    const ntTeacher = KR.enumerateSegments(guidedNotes, { maskBlanks: false });
    expect(ntStudent.map(s => s.text).join(' ')).not.toMatch(/mitochondria/i);
    expect(ntStudent.map(s => s.text).join(' ')).toMatch(/blank/i);
    expect(ntTeacher.map(s => s.text).join(' ')).toMatch(/mitochondria/i);

    const qaNotes = {
      type: 'note-taking',
      data: {
        templateType: 'q-and-a',
        title: 'Cells Q&A',
        pairs: [{ question: 'What makes ATP?', answer: 'SecretAnswerMitochondria' }],
      },
    };
    expect(KR.enumerateSegments(qaNotes, { maskBlanks: true }).map(s => s.text).join(' ')).not.toContain('SecretAnswerMitochondria');
    expect(KR.enumerateSegments(qaNotes, { maskBlanks: false }).map(s => s.text).join(' ')).toContain('SecretAnswerMitochondria');

    const outlineSegs = KR.enumerateSegments({
      type: 'outline',
      data: {
        main: 'Ecosystems',
        branches: [
          { title: 'Producers', items: ['Plants make food via photosynthesis.'] },
          { title: 'Consumers', items: ['Herbivores eat plants.'] },
        ],
      },
    });
    expect(outlineSegs.length).toBeGreaterThanOrEqual(4);

    const tlSegs = KR.enumerateSegments({
      type: 'timeline',
      title: 'Apollo Program',
      data: [
        { date: '1961', event: 'President Kennedy announces lunar goal.' },
        { date: '1969', event: 'Apollo 11 lands on the Moon.' },
      ],
    });
    expect(tlSegs.some(s => s.text.includes('Apollo 11 lands on the Moon.'))).toBe(true);
  });

  it('routes all 5 Tier 1 contentIds through PhaseKHelpers.handleSpeak playSequence', async () => {
    const PK = window.AlloModules.PhaseKHelpers;
    const playSequence = vi.fn();
    const setPlayingContentId = vi.fn();
    const setIsPlaying = vi.fn();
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
      generatedContent: { type: 'outline', data: { main: 'Forces', branches: [{ title: 'Gravity', items: ['Pulls objects together.'] }] } },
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
      splitTextToSentences: (s) => String(s || '').split(/(?<=[.!?])\s+/).filter(Boolean),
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
      { text: 'First sentence.', segmentId: 's/0', scopeId: 'main', language: 'English', occurrence: 0 },
      { text: 'Second sentence.', segmentId: 's/1', scopeId: 'main', language: 'English', occurrence: 0 },
    ];
    await PK.handleSpeak(units, 'dbq-active', 1, deps, true);
    expect(setPlayingContentId).toHaveBeenCalledWith('dbq-active');
    expect(setIsPlaying).toHaveBeenCalledWith(true);
    expect(playSequence).toHaveBeenCalledTimes(1);
    expect(playSequence.mock.calls[0][0]).toBe(1);
    expect(playSequence.mock.calls[0][1]).toHaveLength(2);
    expect(playSequence.mock.calls[0][10]).toBe('dbq-active');
  });
});

describe('Tier 1 view Karaoke TTS wiring', () => {
  it('DbqView: selection-safe sentence click, Listen button, active highlight, and Teacher Save/Edit audio', async () => {
    const DbqView = window.AlloModules.DbqView;
    const handleSpeak = vi.fn();
    const stopPlayback = vi.fn();
    const resource = {
      id: 'dbq-1',
      type: 'dbq',
      data: {
        title: 'Canal Trade DBQ',
        historicalContext: 'Trade routes expanded quickly.',
        documents: [{
          id: 'A',
          title: 'Document A: Canal Journal',
          source: 'Merchant Diary, 1825',
          excerpt: 'Boats carried grain east every morning. Freight prices dropped by half.',
        }],
        synthesisPrompt: 'Evaluate how canals changed commerce.',
        rubric: [],
      },
    };
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const audioData = KR.buildEntries(KR.collectParts(resource), { language: 'English' });
    const excerptEntries = audioData.entriesByGroup['doc:A:excerpt'];
    expect(excerptEntries.length).toBe(2);

    await renderIntoHost(React.createElement(DbqView, {
      generatedContent: resource,
      studentResponses: {},
      handleStudentInput: vi.fn(),
      isTeacherMode: true,
      gradeLevel: '8th',
      t,
      handleSpeak,
      stopPlayback,
      isPlaying: true,
      playingContentId: 'dbq-active',
      playbackState: { currentIdx: excerptEntries[1].index },
      selectedVoice: 'Kore',
      voiceSpeed: 1,
    }));

    const sentenceSpans = host.querySelectorAll('[data-dbq-excerpt-body] [data-karaoke-sentence]');
    expect(sentenceSpans.length).toBe(2);
    expect(sentenceSpans[1].getAttribute('data-karaoke-active')).toBe('true');

    // Selection-safe: drag-selected text must NOT start playback (preserves Highlight tool)
    vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => 'carried grain' });
    await act(async () => { sentenceSpans[0].click(); });
    expect(handleSpeak).not.toHaveBeenCalled();

    // Regular click starts continuous karaoke at that sentence index
    vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => '' });
    await act(async () => { sentenceSpans[0].click(); });
    expect(handleSpeak).toHaveBeenCalledTimes(1);
    expect(handleSpeak.mock.calls[0][1]).toBe('dbq-active');
    expect(handleSpeak.mock.calls[0][2]).toBe(excerptEntries[0].index);

    // Teacher Save audio & Edit audio controls
    const saveBtn = host.querySelector('[data-karaoke-save-audio="true"]');
    expect(saveBtn).toBeTruthy();
    await act(async () => { saveBtn.click(); });
    expect(window.__alloPrepareReadAloud).toHaveBeenCalledTimes(1);

    const editToggle = host.querySelector('[data-karaoke-edit-audio-toggle="true"]');
    expect(editToggle).toBeTruthy();
    await act(async () => { editToggle.click(); });
    const regenBtn = host.querySelector('[data-karaoke-regen-seg]');
    expect(regenBtn).toBeTruthy();
    await act(async () => { regenBtn.click(); });
    expect(window.__alloRegenerateSentenceAudio).toHaveBeenCalledTimes(1);
  });

  it('LessonPlanView: Listen button, section click-to-play, active ring, and student projection', async () => {
    const LessonPlanView = window.AlloModules.LessonPlanView;
    const handleSpeak = vi.fn();
    const resource = {
      id: 'lp-1',
      type: 'lesson-plan',
      title: 'Fractions Lesson',
      config: { generationInputs: { mode: 'teacher' } },
      data: {
        essentialQuestion: 'Why do equivalent fractions represent the same amount?',
        objectives: ['Compare fractions with models.'],
        hook: 'Slice two identical paper strips.',
        directInstruction: 'Show halves and fourths side by side.',
        guidedPractice: 'Fold strips together.',
        independentPractice: 'Match fraction cards.',
        closure: 'Share one equivalent pair.',
      },
    };
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const lpData = KR.buildEntries(KR.collectParts(resource, { audienceView: false }), { language: 'English' });

    await renderIntoHost(React.createElement(LessonPlanView, {
      generatedContent: resource,
      isTeacherMode: true,
      t,
      handleSpeak,
      stopPlayback: vi.fn(),
      isPlaying: true,
      playingContentId: 'lesson-plan-active',
      playbackState: { currentIdx: lpData.firstIndexByGroup.directInstruction },
      selectedVoice: 'Kore',
      voiceSpeed: 1,
    }));

    const diCard = host.querySelector('[data-karaoke-group="directInstruction"]');
    expect(diCard?.getAttribute('data-karaoke-active')).toBe('true');

    const eqCard = host.querySelector('[data-karaoke-group="eq"]');
    await act(async () => { eqCard.click(); });
    expect(handleSpeak).toHaveBeenCalledWith(
      expect.any(Array),
      'lesson-plan-active',
      lpData.firstIndexByGroup.eq,
      true,
      'English',
    );
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeTruthy();

    // Student audience view hides teacher audio-editing controls
    await renderIntoHost(React.createElement(LessonPlanView, {
      generatedContent: resource,
      isTeacherMode: false,
      t,
      handleSpeak,
      stopPlayback: vi.fn(),
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
    }));
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeNull();
  });

  it('NoteTakingView: student Guided Notes masks blank answers during karaoke & Teacher Mode exposes Save/Edit audio', async () => {
    const NoteTakingView = window.AlloModules.NoteTakingView;
    const handleSpeak = vi.fn();
    const resource = {
      id: 'nt-1',
      type: 'note-taking',
      data: {
        templateType: 'guided-notes',
        title: 'Photosynthesis Notes',
        blanks: [{ before: 'Plants convert sunlight using', answer: 'chlorophyll', after: 'in leaves.' }],
      },
    };

    await renderIntoHost(React.createElement(NoteTakingView, {
      generatedContent: resource,
      isTeacherMode: false,
      handleNoteUpdate: vi.fn(),
      t,
      handleSpeak,
      stopPlayback: vi.fn(),
      isPlaying: true,
      playingContentId: 'note-taking-active',
      playbackState: { currentIdx: 0 },
    }));

    expect(host.querySelector('[data-karaoke-live-bar="true"]')).toBeTruthy();
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeNull();

    // Switch to not playing and click Listen in student mode — answer must stay masked
    await renderIntoHost(React.createElement(NoteTakingView, {
      generatedContent: resource,
      isTeacherMode: false,
      handleNoteUpdate: vi.fn(),
      t,
      handleSpeak,
      stopPlayback: vi.fn(),
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
    }));
    const listenBtn = host.querySelector('[data-notes-listen="guided-notes"]');
    expect(listenBtn).toBeTruthy();
    await act(async () => { listenBtn.click(); });
    expect(handleSpeak).toHaveBeenCalledTimes(1);
    expect(handleSpeak.mock.calls[0][1]).toBe('note-taking-active');
    const spokenJoined = handleSpeak.mock.calls[0][0].map(u => u.text).join(' ');
    expect(spokenJoined).not.toMatch(/chlorophyll/i);
    expect(spokenJoined).toMatch(/blank/i);

    // Teacher mode shows Save audio + Edit audio
    await renderIntoHost(React.createElement(NoteTakingView, {
      generatedContent: resource,
      isTeacherMode: true,
      handleNoteUpdate: vi.fn(),
      t,
      handleSpeak,
      stopPlayback: vi.fn(),
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
    }));
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeTruthy();
  });

  it('OutlineView: Listen button, live karaoke follow-along bar with branch jump, and Teacher controls', async () => {
    const OutlineView = window.AlloModules.OutlineView;
    const handleSpeak = vi.fn();
    const resource = {
      id: 'out-1',
      type: 'outline',
      data: {
        main: 'States of Matter',
        branches: [
          { title: 'Solids', items: ['Fixed shape and volume.'] },
          { title: 'Liquids', items: ['Flows to fit container.'] },
        ],
      },
    };
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const outData = KR.buildEntries(KR.collectParts(resource), { language: 'English' });

    await renderIntoHost(React.createElement(OutlineView, {
      generatedContent: resource,
      isTeacherMode: true,
      t,
      handleSpeak,
      stopPlayback: vi.fn(),
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
      renderOutlineContent: () => React.createElement('div', { 'data-mock-outline': 'true' }),
    }));

    const listenBtn = host.querySelector('[data-outline-listen]');
    expect(listenBtn).toBeTruthy();
    await act(async () => { listenBtn.click(); });
    expect(handleSpeak).toHaveBeenCalledWith(expect.any(Array), 'outline-active', 0, true, 'English');
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeTruthy();

    await renderIntoHost(React.createElement(OutlineView, {
      generatedContent: resource,
      isTeacherMode: false,
      t,
      handleSpeak,
      stopPlayback: vi.fn(),
      isPlaying: true,
      playingContentId: 'outline-active',
      playbackState: { currentIdx: outData.firstIndexByGroup['branch:0'] },
      renderOutlineContent: () => React.createElement('div', { 'data-mock-outline': 'true' }),
    }));
    const liveBar = host.querySelector('[data-karaoke-live-bar="true"]');
    expect(liveBar).toBeTruthy();
    const branchButtons = Array.from(liveBar.querySelectorAll('button'));
    const liquidsBtn = branchButtons.find(b => b.textContent === 'Liquids');
    expect(liquidsBtn).toBeTruthy();
    await act(async () => { liquidsBtn.click(); });
    expect(handleSpeak).toHaveBeenLastCalledWith(
      expect.any(Array),
      'outline-active',
      outData.firstIndexByGroup['branch:1'],
      true,
      'English',
    );
  });

  it('TimelineView: continuous step playback, active card highlight, and study self-test masking safety', async () => {
    const TimelineView = window.AlloModules.TimelineView;
    const handleSpeak = vi.fn();
    const resource = {
      id: 'tl-1',
      type: 'timeline',
      title: 'Space Milestones',
      data: [
        { date: '1957', event: 'Sputnik launches into orbit.' },
        { date: '1969', event: 'Apollo 11 lands on the Moon.' },
      ],
    };
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const tlData = KR.buildEntries(KR.collectParts(resource), { language: 'English' });

    await renderIntoHost(React.createElement(TimelineView, {
      generatedContent: resource,
      isTeacherMode: true,
      t,
      handleSpeak,
      stopPlayback: vi.fn(),
      isPlaying: true,
      playingContentId: 'timeline-active',
      playbackState: { currentIdx: tlData.firstIndexByGroup['step:1'] },
    }));

    expect(host.querySelector('[data-karaoke-step="1"]')?.getAttribute('data-karaoke-active')).toBe('true');
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeTruthy();

    const step1Listen = host.querySelector('[data-timeline-listen="1"]');
    await act(async () => { step1Listen.click(); });
    expect(handleSpeak).toHaveBeenCalledWith(
      expect.any(Array),
      'timeline-active',
      tlData.firstIndexByGroup['step:1'],
      true,
      'English',
    );

    // Enable Hide events self-test mode: Listen must NOT spoil hidden event via karaoke
    handleSpeak.mockClear();
    const hideEventsBtn = host.querySelector('[data-timeline-mask-mode="events"]');
    await act(async () => { hideEventsBtn.click(); });
    await act(async () => { host.querySelector('[data-timeline-listen="1"]').click(); });
    expect(handleSpeak).not.toHaveBeenCalled();
    expect(window.AlloSpeechPlayer.speak).toHaveBeenCalledWith('1969');
  });
});

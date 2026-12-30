import { beforeAll, beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadModal, React, client, act } from './helpers/word_sounds_present_harness.js';
import { makePackItem } from './helpers/word_sounds_pack_fixture.js';

let WordSoundsModal;
let teacherHost, studentHost, teacherRoot, studentRoot;

const makeWordItem = (id, word, phonemes, blendingDistractors) => ({
  ...makePackItem(),
  id,
  term: word,
  word,
  singleWord: word,
  targetWord: word,
  displayWord: word,
  phonemes,
  phonemeCount: phonemes.length,
  blendingDistractors,
});

const SAMPLE_WORDS = [
  makeWordItem(1, 'ship', ['sh', 'i', 'p'], ['shop', 'chip', 'sip', 'lip', 'tip']),
  makeWordItem(2, 'chin', ['ch', 'i', 'n'], ['shin', 'pin', 'tin', 'win', 'fin']),
  makeWordItem(3, 'frog', ['f', 'r', 'o', 'g'], ['fog', 'log', 'dog', 'hog', 'jog']),
];

beforeAll(() => {
  WordSoundsModal = loadModal();
});

beforeEach(() => {
  localStorage.clear();
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
  window.alloAnnounce = vi.fn();
  teacherHost = document.createElement('div');
  studentHost = document.createElement('div');
  document.body.appendChild(teacherHost);
  document.body.appendChild(studentHost);
  teacherRoot = client.createRoot(teacherHost);
  studentRoot = client.createRoot(studentHost);
});

afterEach(() => {
  if (teacherRoot) act(() => teacherRoot.unmount());
  if (studentRoot) act(() => studentRoot.unmount());
  teacherHost?.remove();
  studentHost?.remove();
  delete window.alloAnnounce;
  vi.restoreAllMocks();
});

function createControlledHarness(initialRoster = {}) {
  const stateRef = {
    paceState: null,
    teacherWord: 'ship',
    teacherActivity: 'counting',
    studentWord: 'ship',
    studentActivity: 'counting',
    roster: initialRoster,
    paceUpdates: [],
  };
  let nonceSeq = 1000;
  let triggerTeacher = null;
  let triggerStudent = null;

  const rerenderAll = () => {
    if (triggerTeacher) triggerTeacher((n) => n + 1);
    if (triggerStudent) triggerStudent((n) => n + 1);
  };

  const TeacherApp = () => {
    const [, setTick] = React.useState(0);
    triggerTeacher = setTick;
    return React.createElement(WordSoundsModal, {
      isTeacherMode: true,
      activeSessionCode: 'K7M2P',
      resourceId: 'ws-res-1',
      wsPreloadedWords: SAMPLE_WORDS,
      initialActivitySequence: ['counting', 'blending'],
      wordSoundsActivity: stateRef.teacherActivity,
      setWordSoundsActivity: (v) => { stateRef.teacherActivity = typeof v === 'function' ? v(stateRef.teacherActivity) : v; setTick((n) => n + 1); },
      currentWordSoundsWord: stateRef.teacherWord,
      setCurrentWordSoundsWord: (v) => { stateRef.teacherWord = typeof v === 'function' ? v(stateRef.teacherWord) : v; setTick((n) => n + 1); },
      wordSoundsPhonemes: SAMPLE_WORDS.find(w => w.word === stateRef.teacherWord) || SAMPLE_WORDS[0],
      setWordSoundsPhonemes: () => {},
      wordSoundsScore: { correct: 0, total: 0, streak: 0 },
      setWordSoundsScore: () => {},
      wordSoundsFeedback: null,
      setWordSoundsFeedback: () => {},
      wordSoundsHistory: [],
      setWordSoundsHistory: () => {},
      liveSessionRoster: stateRef.roster,
      wordSoundsLivePace: stateRef.paceState,
      onUpdateWordSoundsLivePace: (patch) => {
        nonceSeq += 1;
        const now = Date.now();
        const prev = stateRef.paceState;
        const next = (!patch || !patch.active)
          ? { active: false, updatedAt: now }
          : (() => {
              const sameItem = Boolean(
                prev && prev.active &&
                String(prev.activityId || '') === String(patch.activityId || '') &&
                Number(prev.itemIndex) === Number(patch.itemIndex) &&
                String(prev.word || '').toLowerCase() === String(patch.word || '').toLowerCase()
              );
              return {
                ...patch,
                active: true,
                revealed: Boolean(patch.revealed),
                revealedAt: patch.revealed ? (Number(patch.revealedAt) || now) : 0,
                itemStartedAt: sameItem && Number(prev?.itemStartedAt) ? Number(prev.itemStartedAt) : (Number(patch.itemStartedAt) || now),
                paceNonce: sameItem && prev?.paceNonce ? prev.paceNonce : nonceSeq,
                updatedAt: now,
              };
            })();
        stateRef.paceState = next;
        stateRef.paceUpdates.push(next);
        rerenderAll();
      },
      t: (k, f) => (typeof f === 'string' ? f : k),
      onClose: () => {},
    });
  };

  const StudentApp = () => {
    const [, setTick] = React.useState(0);
    triggerStudent = setTick;
    return React.createElement(WordSoundsModal, {
      isTeacherMode: false,
      activeSessionCode: 'K7M2P',
      resourceId: 'ws-res-1',
      wsPreloadedWords: SAMPLE_WORDS,
      initialActivitySequence: ['counting', 'blending'],
      wordSoundsActivity: stateRef.studentActivity,
      setWordSoundsActivity: (v) => { stateRef.studentActivity = typeof v === 'function' ? v(stateRef.studentActivity) : v; setTick((n) => n + 1); },
      currentWordSoundsWord: stateRef.studentWord,
      setCurrentWordSoundsWord: (v) => { stateRef.studentWord = typeof v === 'function' ? v(stateRef.studentWord) : v; setTick((n) => n + 1); },
      wordSoundsPhonemes: SAMPLE_WORDS.find(w => w.word === stateRef.studentWord) || SAMPLE_WORDS[0],
      setWordSoundsPhonemes: () => {},
      wordSoundsScore: { correct: 0, total: 0, streak: 0 },
      setWordSoundsScore: () => {},
      wordSoundsFeedback: null,
      setWordSoundsFeedback: () => {},
      wordSoundsHistory: [],
      setWordSoundsHistory: () => {},
      wordSoundsLivePace: stateRef.paceState,
      t: (k, f) => (typeof f === 'string' ? f : k),
      onClose: () => {},
    });
  };

  act(() => {
    teacherRoot.render(React.createElement(TeacherApp));
    studentRoot.render(React.createElement(StudentApp));
  });

  return {
    renderBoth: () => act(() => { rerenderAll(); }),
    getState: () => ({
      paceState: stateRef.paceState,
      teacherWord: stateRef.teacherWord,
      teacherActivity: stateRef.teacherActivity,
      studentWord: stateRef.studentWord,
      studentActivity: stateRef.studentActivity,
      paceUpdates: stateRef.paceUpdates,
    }),
    setRoster: (nextRoster) => { stateRef.roster = nextRoster; act(() => { rerenderAll(); }); },
  };
}

describe('Word Sounds Live Session Teacher-Paced Item Control', () => {
  it('syncs Teacher item progression, Jump select, Alt+Arrow shortcuts, activity switches, roster counts, and Release with Student devices', () => {
    const h = createControlledHarness({
      s1: { name: 'Maya', status: 'active' },
      s2: { name: 'Leo', status: 'active' },
    });

    const toggleBtn = teacherHost.querySelector('[data-ws-live-pace-toggle="true"]');
    expect(toggleBtn).toBeTruthy();
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(studentHost.querySelector('[data-ws-student-paced-banner="true"]')).toBeNull();

    // 1. Teacher clicks "Pace class together"
    act(() => toggleBtn.click());
    expect(h.getState().paceState.active).toBe(true);
    expect(h.getState().paceState.itemIndex).toBe(0);
    expect(h.getState().paceState.word).toBe('ship');
    expect(h.getState().studentWord).toBe('ship');

    const banner1 = studentHost.querySelector('[data-ws-student-paced-banner="true"]');
    expect(banner1).toBeTruthy();
    expect(banner1.textContent).toContain('Item 1 of 3');
    expect(studentHost.querySelector('[data-ws-activity-tabs="true"]')).toBeNull();

    // Non-spoiler screen-reader announcement on student device (never reveals the target word 'ship')
    const studentAnnouncements = window.alloAnnounce.mock.calls.map(c => String(c[0])).filter(s => s.includes('Teacher moved'));
    expect(studentAnnouncements.length).toBeGreaterThanOrEqual(1);
    expect(studentAnnouncements[studentAnnouncements.length - 1]).toContain('1 of 3');
    expect(studentAnnouncements[studentAnnouncements.length - 1].toLowerCase()).not.toContain('ship');

    // 2. Teacher clicks Next ▶ -> both move to item 2/3 ('chin')
    const nextBtn = teacherHost.querySelector('[data-ws-live-pace-next="true"]');
    expect(nextBtn.disabled).toBe(false);
    act(() => nextBtn.click());
    expect(h.getState().paceState.itemIndex).toBe(1);
    expect(h.getState().teacherWord).toBe('chin');
    expect(h.getState().studentWord).toBe('chin');
    expect(studentHost.querySelector('[data-ws-student-paced-banner="true"]').textContent).toContain('Item 2 of 3');

    // 3. Teacher presses Alt+ArrowRight -> both move to item 3/3 ('frog')
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, bubbles: true, cancelable: true }));
    });
    expect(h.getState().paceState.itemIndex).toBe(2);
    expect(h.getState().teacherWord).toBe('frog');
    expect(h.getState().studentWord).toBe('frog');
    expect(teacherHost.querySelector('[data-ws-live-pace-next="true"]').disabled).toBe(true);

    // 4. Live roster answered counter reflects student wsProgress arriving for this paced item
    h.setRoster({
      s1: { name: 'Maya', status: 'active', wsProgress: { activity: 'counting', correct: 1, total: 1, at: Date.now() + 200 } },
      s2: { name: 'Leo', status: 'active' },
    });
    expect(teacherHost.querySelector('[data-ws-live-pace-count="true"]').textContent).toContain('1 / 2');

    // 5. Teacher switches activity tab while pacing is ON -> both switch to blending
    const blendingTab = Array.from(teacherHost.querySelectorAll('[data-ws-activity-tabs="true"] button')).find(b => /blend/i.test(b.textContent || '') && !/syllable/i.test(b.textContent || ''));
    expect(blendingTab).toBeTruthy();
    act(() => blendingTab.click());
    expect(h.getState().paceState.activityId).toBe('blending');
    expect(h.getState().studentActivity).toBe('blending');

    // 6. Teacher clicks Release -> active=false, student banner gone
    const stopBtn = teacherHost.querySelector('[data-ws-live-pace-stop="true"]');
    act(() => stopBtn.click());
    expect(h.getState().paceState.active).toBe(false);
    expect(studentHost.querySelector('[data-ws-student-paced-banner="true"]')).toBeNull();
  });

  it('keeps standardized probes untouched (hides live pacing bar in isProbeMode)', () => {
    act(() => {
      teacherRoot.render(React.createElement(WordSoundsModal, {
        isTeacherMode: true,
        isProbeMode: true,
        activeSessionCode: 'K7M2P',
        wsPreloadedWords: SAMPLE_WORDS,
        wordSoundsActivity: 'counting',
        setWordSoundsActivity: () => {},
        currentWordSoundsWord: 'ship',
        setCurrentWordSoundsWord: () => {},
        wordSoundsPhonemes: SAMPLE_WORDS[0],
        setWordSoundsPhonemes: () => {},
        wordSoundsScore: { correct: 0, total: 0, streak: 0 },
        setWordSoundsScore: () => {},
        wordSoundsLivePace: { active: true, activityId: 'counting', itemIndex: 0, word: 'ship', totalItems: 3, updatedAt: Date.now() },
        onUpdateWordSoundsLivePace: () => {},
        t: (k, f) => (typeof f === 'string' ? f : k),
        onClose: () => {},
      }));
    });
    expect(teacherHost.querySelector('[data-ws-live-pace-bar="true"]')).toBeNull();
  });

  it('wires host auto-release on close, 500ms paced wsProgress pulse, and Live Dashboard status/release strip', () => {
    const anti = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    expect(anti).toContain('const handleUpdateWordSoundsLivePace = useCallback');
    expect(anti).toContain('sessionData?.wordSoundsLivePace?.active ? 500 : 2000');
    expect(anti).toContain('if (isTeacherMode && sessionData?.wordSoundsLivePace?.active) handleUpdateWordSoundsLivePace({ active: false });');
    expect(anti).toContain('onReleaseWordSoundsLivePace: () => handleUpdateWordSoundsLivePace({ active: false })');

    const dock = readFileSync(resolve('view_live_session_dock_source.jsx'), 'utf8');
    expect(dock).toContain('data-live-dock-ws-pace="true"');
    expect(dock).toContain('data-live-dock-ws-pace-open="true"');
    expect(dock).toContain('data-live-dock-ws-pace-release="true"');

    const llr = readFileSync(resolve('view_live_lesson_run_source.jsx'), 'utf8');
    expect(llr).toContain('data-live-lesson-ws-pace="true"');
    expect(llr).toContain('data-live-lesson-ws-pace-open="true"');
    expect(llr).toContain('data-live-lesson-ws-pace-release="true"');
  });

  it('supports synchronized Reveal Together (button + Alt+R) and keeps answered counts intact on student reveal', () => {
    const h = createControlledHarness({
      s1: { name: 'Maya', status: 'active' },
      s2: { name: 'Leo', status: 'active' },
    });

    // Start teacher-paced mode
    act(() => teacherHost.querySelector('[data-ws-live-pace-toggle="true"]').click());
    expect(h.getState().paceState.revealed).toBe(false);
    expect(studentHost.querySelector('[data-ws-student-paced-reveal="true"]')).toBeNull();

    // Student 1 answers -> 1 / 2 answered
    h.setRoster({
      s1: { name: 'Maya', status: 'active', wsProgress: { activity: 'counting', correct: 1, total: 1, at: Date.now() + 200 } },
      s2: { name: 'Leo', status: 'active' },
    });
    expect(teacherHost.querySelector('[data-ws-live-pace-count="true"]').textContent).toContain('1 / 2');

    // Teacher clicks Reveal together -> student gets Check together card with word + phonemes + Play answer, while 1 / 2 stays intact
    const revealBtn = teacherHost.querySelector('[data-ws-live-pace-reveal="true"]');
    expect(revealBtn).toBeTruthy();
    expect(revealBtn.getAttribute('aria-pressed')).toBe('false');
    act(() => revealBtn.click());

    expect(h.getState().paceState.revealed).toBe(true);
    expect(teacherHost.querySelector('[data-ws-live-pace-reveal="true"]').getAttribute('aria-pressed')).toBe('true');
    expect(teacherHost.querySelector('[data-ws-live-pace-count="true"]').textContent).toContain('1 / 2');

    const studentReveal = studentHost.querySelector('[data-ws-student-paced-reveal="true"]');
    expect(studentReveal).toBeTruthy();
    expect(studentReveal.querySelector('[data-ws-student-paced-reveal-word="true"]').textContent).toBe('ship');
    expect(studentReveal.querySelector('[data-ws-student-paced-reveal-sounds="true"]').textContent).toContain('/sh/');
    expect(studentReveal.querySelector('[data-ws-student-paced-reveal-audio="true"]')).toBeTruthy();

    // Alt+R hides reveal again
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', altKey: true, bubbles: true, cancelable: true }));
    });
    expect(h.getState().paceState.revealed).toBe(false);
    expect(studentHost.querySelector('[data-ws-student-paced-reveal="true"]')).toBeNull();
  });

  it('connects Word Sounds Present Mode to live pacing with zero student PII on the classroom board and syncs Reveal (R)', () => {
    const h = createControlledHarness({
      s1: { name: 'Maya', status: 'active' },
      s2: { name: 'Leo', status: 'active' },
    });

    // Open Present Mode
    const presentOpenBtn = teacherHost.querySelector('[data-ws-present-open="true"]');
    expect(presentOpenBtn).toBeTruthy();
    act(() => presentOpenBtn.click());

    const presenter = teacherHost.querySelector('[data-ws-presenter="true"]');
    expect(presenter).toBeTruthy();

    // Toggle "Pace class with board" inside Present Mode
    const boardPaceToggle = presenter.querySelector('[data-present-live-pace-toggle="true"]');
    expect(boardPaceToggle).toBeTruthy();
    expect(boardPaceToggle.getAttribute('aria-pressed')).toBe('false');
    act(() => boardPaceToggle.click());

    expect(h.getState().paceState.active).toBe(true);
    expect(h.getState().paceState.word).toBe('ship');
    expect(presenter.querySelector('[data-present-live-pace-toggle="true"]').getAttribute('aria-pressed')).toBe('true');

    // Update roster progress -> anonymous count shown on board, zero student PII in projector DOM
    h.setRoster({
      s1: { name: 'Maya', status: 'active', wsProgress: { activity: 'counting', correct: 1, total: 1, at: Date.now() + 200 } },
      s2: { name: 'Leo', status: 'active' },
    });
    const boardCount = presenter.querySelector('[data-present-live-pace-count="true"]');
    expect(boardCount).toBeTruthy();
    expect(boardCount.textContent).toContain('1 / 2');
    expect(presenter.textContent).not.toContain('Maya');
    expect(presenter.textContent).not.toContain('Leo');

    // Click Reveal in Present Mode -> syncs revealed=true to student screen
    const boardRevealBtn = presenter.querySelector('[data-present-reveal="true"]');
    expect(boardRevealBtn).toBeTruthy();
    act(() => boardRevealBtn.click());
    expect(h.getState().paceState.revealed).toBe(true);
    expect(studentHost.querySelector('[data-ws-student-paced-reveal="true"]')).toBeTruthy();

    // Advance slide in Present Mode -> student moves to item 2 ('chin') and reveal resets to false
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    });
    expect(h.getState().paceState.word).toBe('chin');
    expect(h.getState().paceState.revealed).toBe(false);
    expect(h.getState().studentWord).toBe('chin');
    expect(studentHost.querySelector('[data-ws-student-paced-reveal="true"]')).toBeNull();
  });

  it('registers all core live-session and Word Sounds live-pacing i18n keys and guards final smooth-scroll/confirm sites', () => {
    const boot = JSON.parse(readFileSync(resolve('ui_strings_boot.js'), 'utf8'));
    const studios = JSON.parse(readFileSync(resolve('ui_strings_studios.js'), 'utf8'));
    expect(boot.live_dock.ws_paced_active).toBeTruthy();
    expect(boot.live_dock.eyes_up_title).toBeTruthy();
    expect(boot.live_dock.connection_qr).toBeTruthy();
    expect(boot.live_lesson.spoken_walkthrough).toBeTruthy();
    expect(boot.header.quick_jump).toBeTruthy();
    expect(boot.common.focus_mode).toBeTruthy();
    expect(boot.outline.add_step).toBeTruthy();
    expect(boot.mailbox.forget_student).toBeTruthy();
    expect(studios.word_sounds.live_pace_reveal).toBeTruthy();
    expect(studios.word_sounds.present_pace_start).toBeTruthy();
    expect(studios.word_sounds.student_paced_check_together).toBeTruthy();

    for (const f of ['behavior_lens_module.js', 'behavior_lens_learning_module.js', 'dynamic_assessment_module.js']) {
      expect(readFileSync(resolve(f), 'utf8')).not.toMatch(/behavior\s*:\s*['"]smooth['"]/);
    }
  });
});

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
  let paceState = null;
  let teacherWord = 'ship';
  let teacherActivity = 'counting';
  let studentWord = 'ship';
  let studentActivity = 'counting';
  let roster = initialRoster;
  const paceUpdates = [];
  let nonceSeq = 1000;

  const renderBoth = () => {
    act(() => {
      teacherRoot.render(React.createElement(WordSoundsModal, {
        isTeacherMode: true,
        activeSessionCode: 'K7M2P',
        resourceId: 'ws-res-1',
        wsPreloadedWords: SAMPLE_WORDS,
        initialActivitySequence: ['counting', 'blending'],
        wordSoundsActivity: teacherActivity,
        setWordSoundsActivity: (v) => { teacherActivity = typeof v === 'function' ? v(teacherActivity) : v; },
        currentWordSoundsWord: teacherWord,
        setCurrentWordSoundsWord: (v) => { teacherWord = typeof v === 'function' ? v(teacherWord) : v; },
        wordSoundsPhonemes: SAMPLE_WORDS.find(w => w.word === teacherWord) || SAMPLE_WORDS[0],
        setWordSoundsPhonemes: () => {},
        wordSoundsScore: { correct: 0, total: 0, streak: 0 },
        setWordSoundsScore: () => {},
        wordSoundsFeedback: null,
        setWordSoundsFeedback: () => {},
        wordSoundsHistory: [],
        setWordSoundsHistory: () => {},
        liveSessionRoster: roster,
        wordSoundsLivePace: paceState,
        onUpdateWordSoundsLivePace: (patch) => {
          nonceSeq += 1;
          const next = (!patch || !patch.active)
            ? { active: false, updatedAt: Date.now() }
            : { ...patch, active: true, paceNonce: nonceSeq, updatedAt: Date.now() };
          paceState = next;
          paceUpdates.push(next);
          renderBoth();
        },
        t: (k, f) => (typeof f === 'string' ? f : k),
        onClose: () => {},
      }));

      studentRoot.render(React.createElement(WordSoundsModal, {
        isTeacherMode: false,
        activeSessionCode: 'K7M2P',
        resourceId: 'ws-res-1',
        wsPreloadedWords: SAMPLE_WORDS,
        initialActivitySequence: ['counting', 'blending'],
        wordSoundsActivity: studentActivity,
        setWordSoundsActivity: (v) => { studentActivity = typeof v === 'function' ? v(studentActivity) : v; },
        currentWordSoundsWord: studentWord,
        setCurrentWordSoundsWord: (v) => { studentWord = typeof v === 'function' ? v(studentWord) : v; },
        wordSoundsPhonemes: SAMPLE_WORDS.find(w => w.word === studentWord) || SAMPLE_WORDS[0],
        setWordSoundsPhonemes: () => {},
        wordSoundsScore: { correct: 0, total: 0, streak: 0 },
        setWordSoundsScore: () => {},
        wordSoundsFeedback: null,
        setWordSoundsFeedback: () => {},
        wordSoundsHistory: [],
        setWordSoundsHistory: () => {},
        wordSoundsLivePace: paceState,
        t: (k, f) => (typeof f === 'string' ? f : k),
        onClose: () => {},
      }));
    });
  };

  renderBoth();
  return {
    renderBoth,
    getState: () => ({ paceState, teacherWord, teacherActivity, studentWord, studentActivity, paceUpdates }),
    setRoster: (nextRoster) => { roster = nextRoster; renderBoth(); },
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
  });
});

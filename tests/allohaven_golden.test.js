// Logic-characterization tests for allohaven_module.js — the progress / skill /
// streak / spaced-repetition aggregators that feed the AlloHaven clinical/IEP recap
// packet (computeTenureStats) and the memory-garden review surface.
//
// WHY (pilot-facing): AlloHaven is the 27.6k-line SEL/wellbeing module with no prior
// coverage; computeTenureStats is summarized into a printable IEP-adjacent packet, and
// the skill-level / streak / card-mastery / due-date math drives what students see.
// These are pure functions — pinned here against fixtures (Date frozen for the
// time-dependent ones). Exposed via a read-only seam (AlloHavenInternals).

import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let M;
beforeAll(() => {
  const React = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react'));
  globalThis.React = window.React = React;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  loadAlloModule('allohaven_module.js');
  M = window.AlloModules.AlloHavenInternals;
  if (!M || !M.computeTenureStats) throw new Error('AlloHavenInternals seam not present');
});

describe('AlloHaven saved progress', () => {
  const mount = () => {
    const React = window.React;
    const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    const show = (isOpen = true) => React.act(() => root.render(React.createElement(window.AlloModules.AlloHaven, { isOpen, onClose: () => {}, disableAnimations: true })));
    show();
    return {
      show,
      button: () => host.querySelector('[aria-label^="Open my saved progress summary"]'),
      modal: () => host.querySelector('[aria-label="My progress summary"]'),
      close() { React.act(() => root.unmount()); host.remove(); },
    };
  };
  const summary = count => ({
    overview: { totalActivities: 37 },
    academic: { quizAverage: 0, quizCount: count, wordSoundsAccuracy: 0, wordSoundsWords: 5,
      wordSoundsGradedAttempts: count, fluencyWCPM: 0, fluencyAssessments: count },
    gameplay: { labelChallengeAverage: 0, labelChallengeAttempts: count },
  });
  const switchFile = next => window.React.act(() => {
    window.__alloflowStudentProgressSummary = next;
    window.dispatchEvent(new CustomEvent('alloflow-student-progress-summary-restored'));
  });
  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.stubGlobal('__alloStudentView', true);
    vi.stubGlobal('__alloflowStudentProgressSummary', summary(1));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
    localStorage.clear();
  });
  it.each([false, true])('keeps focus in the print preview and releases it on close (portal %s)', async portal => {
    vi.stubGlobal('ReactDOM', portal ? require(resolve('desktop/web-app/node_modules/react-dom')) : undefined);
    sessionStorage.setItem('alloflow_allohaven_v1', JSON.stringify({
      activeModal: 'print-options', onboardingSeen: true, generateContext: { returnTo: 'clinical-review' },
    }));
    const overflow = document.body.style.overflow;
    const view = mount();
    const preview = () => document.querySelector('[aria-label="Print preview"]');
    const open = async () => {
      const button = [...document.querySelectorAll('[aria-label="Print options"] button')].find(b => b.textContent.includes('Preview'));
      window.React.act(() => button.click());
      await settle();
    };
    const settle = () => window.React.act(async () => { await new Promise(resolve => setTimeout(resolve, 5)); });
    const key = (name, shiftKey = false) => window.React.act(() => {
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, cancelable: true }));
    });
    try {
      const packet = document.querySelector('.ah-print-packet');
      await open();
      const close = preview().querySelector('[aria-label="Close preview"]');
      expect(document.activeElement).toBe(preview());
      expect(document.body.style.overflow).toBe('hidden');
      close.focus();
      view.show();
      await settle();
      expect(document.activeElement).toBe(close);
      key('Tab');
      expect(document.activeElement).toBe(preview().querySelector('button'));
      key('Tab', true);
      expect(document.activeElement).toBe(close);
      key('Escape');
      expect(preview()).toBeNull();
      expect(document.querySelector('.ah-print-packet')).toBe(packet);
      expect(document.body.style.overflow).toBe(overflow);
      expect(document.activeElement.getAttribute('aria-label')).toBe('Print this packet (pick sections)');
      window.React.act(() => document.activeElement.click());
      await open();
      view.show(false);
      expect(document.body.style.overflow).toBe(overflow);
      view.show();
      expect(preview()).toBeNull();
    } finally { view.close(); }
  });
  it('distinguishes four measured zeroes from a file with no graded attempts', () => {
    const view = mount();
    try {
      window.React.act(() => view.button().click());
      expect(view.modal().textContent.match(/0%/g)).toHaveLength(3);
      expect(view.modal().textContent).toContain('0 WCPM');
      switchFile(summary(0));
      expect(view.modal().textContent).not.toMatch(/0%|0 WCPM/);
      expect(view.modal().textContent.match(/N\/A/g)).toHaveLength(4);
    } finally { view.close(); }
  });
  it.each(['__alloStudentMode', '__alloSharedDevice', '__alloDeviceVault'])('keeps the personal-device summary out of %s sessions', flag => {
    vi.stubGlobal('__alloStudentView', false);
    vi.stubGlobal('__alloflowStudentProgressSummary', undefined);
    vi.stubGlobal(flag, flag === '__alloDeviceVault' ? { isSharedDevice: () => true } : true);
    localStorage.setItem('alloflow_student_progress_summary', JSON.stringify(summary(1)));
    sessionStorage.setItem('alloflow_student_progress_summary', JSON.stringify({ overview: { totalActivities: 5 } }));
    const view = mount();
    try {
      expect(view.button().getAttribute('aria-label')).toContain('5 activities');
      expect(JSON.parse(localStorage.getItem('alloflow_student_progress_summary')).overview.totalActivities).toBe(37);
    } finally { view.close(); }
  });
  it('clears the previous project on handoff even if cached copies still exist', () => {
    const view = mount();
    try {
      window.React.act(() => view.button().click());
      expect(view.modal().textContent).toContain('37');
      sessionStorage.setItem('alloflow_student_progress_summary', JSON.stringify(summary(1)));
      switchFile(null);
      expect.soft(view.button()).toBeNull();
      expect.soft(view.modal()?.textContent || '').not.toContain('37');
    } finally { view.close(); }
    sessionStorage.setItem('alloflow_allohaven_v1', JSON.stringify({ studentProgressSummary: summary(1) }));
    const next = mount();
    try { expect(next.button()).toBeNull(); } finally { next.close(); }
  });
});

describe('computeSkillLevel — thresholds [0,3,8,15,25,40,60,90,130,180]', () => {
  it('count 0 → level 0, next threshold 3, 0%', () => {
    expect(M.computeSkillLevel(0)).toMatchObject({ level: 0, current: 0, nextThreshold: 3, pct: 0, atMax: false });
  });
  it('count at a threshold → that level, 0% into it', () => {
    expect(M.computeSkillLevel(3)).toMatchObject({ level: 1, nextThreshold: 8, pct: 0 });
  });
  it('partway between thresholds → correct pct toward next', () => {
    expect(M.computeSkillLevel(5)).toMatchObject({ level: 1, pct: 40 });  // (5-3)/(8-3)=40%
    expect(M.computeSkillLevel(7)).toMatchObject({ level: 1, pct: 80 });
  });
  it('at/above the top threshold → max level, 100%, null next', () => {
    expect(M.computeSkillLevel(180)).toMatchObject({ level: 9, atMax: true, pct: 100, nextThreshold: null });
    expect(M.computeSkillLevel(250)).toMatchObject({ level: 9, atMax: true });
  });
});

describe('cardMasteryBucket — spaced-repetition mastery', () => {
  it('unseen (no attempts) → gray', () => {
    expect(M.cardMasteryBucket({ correctCount: 0, missCount: 0 }).id).toBe('gray');
  });
  it('>=3 attempts, <40% correct → red (needs work)', () => {
    expect(M.cardMasteryBucket({ correctCount: 1, missCount: 5 }).id).toBe('red');
  });
  it('>=3 attempts, >=80% correct → green (mastered)', () => {
    expect(M.cardMasteryBucket({ correctCount: 8, missCount: 1 }).id).toBe('green');
  });
  it('few attempts or middling accuracy → yellow (wobbly)', () => {
    expect(M.cardMasteryBucket({ correctCount: 1, missCount: 1 }).id).toBe('yellow'); // <3 total
    expect(M.cardMasteryBucket({ correctCount: 2, missCount: 1 }).id).toBe('yellow'); // 67%
  });
});

describe('computeStreak / computeTenureStats / daysUntilDue (Date frozen)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('computeStreak: empty → 0/0; longest counts consecutive days regardless of today', () => {
    vi.setSystemTime(new Date('2026-03-01T12:00:00Z'));
    expect(M.computeStreak([])).toEqual({ current: 0, longest: 0 });
    expect(M.computeStreak(['2026-02-01', '2026-02-02', '2026-02-03', '2026-02-05'])).toMatchObject({ current: 0, longest: 3 });
    expect(M.computeStreak(['2026-02-01', '2026-02-01', '2026-02-02'])).toMatchObject({ longest: 2 }); // dedup
  });
  it('computeStreak: current counts back from today', () => {
    vi.setSystemTime(new Date('2026-02-03T12:00:00Z'));
    expect(M.computeStreak(['2026-02-01', '2026-02-02', '2026-02-03'])).toEqual({ current: 3, longest: 3 });
  });

  it('computeTenureStats: empty save → null', () => {
    vi.setSystemTime(new Date('2026-02-11T00:00:00Z'));
    expect(M.computeTenureStats({})).toBeNull();
  });
  it('computeTenureStats: aggregates tokens / decorations / moods / words', () => {
    vi.setSystemTime(new Date('2026-02-11T00:00:00Z'));
    const state = {
      earnings: [{ date: '2026-02-01', tokens: 10 }, { date: '2026-02-02', tokens: 5 }, { date: '2026-02-03', tokens: -3 }],
      decorations: [
        { earnedAt: '2026-02-01', isStarter: true },
        { earnedAt: '2026-02-02', isCustomUpload: true, isFavorite: true, studentReflection: 'nice', mood: 'happy', subjects: ['math'] },
        { earnedAt: '2026-02-03', mood: 'happy', subjects: ['math', 'reading'] },
      ],
      journalEntries: [{ date: '2026-02-01', text: 'hello world today' }],
      visits: ['2026-02-01', '2026-02-02'],
      stories: [], goals: [], achievements: {},
    };
    const r = M.computeTenureStats(state);
    expect(r).toMatchObject({
      tokensEarned: 15, tokensSpent: 3,
      decorationCount: 2, customCount: 1, favoriteCount: 1, withReflection: 1,
      totalWords: 3, journalCount: 1, storyCount: 0, goalsDone: 0,
      streakLongest: 2, daysSince: 10,
    });
    expect(r.topMoods[0]).toMatchObject({ id: 'happy', count: 2 });
    expect(r.topSubjects[0]).toMatchObject({ id: 'math', count: 2 });
    expect(Array.isArray(r.skills)).toBe(true);
  });

  it('daysUntilDue: no linkedContent / no review → null; else thresholds by best score', () => {
    const now = new Date('2026-02-20T00:00:00Z').getTime();
    vi.setSystemTime(now);
    const day = 24 * 60 * 60 * 1000;
    expect(M.daysUntilDue({})).toBeNull();
    expect(M.daysUntilDue({ linkedContent: { type: 'quiz' } })).toBeNull(); // no lastReviewedAt
    // score < 60 → 2-day cycle; reviewed 1 day ago → 1 day left
    expect(M.daysUntilDue({ linkedContent: { type: 'quiz', lastReviewedAt: new Date(now - day).toISOString(), bestQuizScore: 50 } })).toBe(1);
    // score >= 90 → 10-day cycle; reviewed 1 day ago → 9 days left
    expect(M.daysUntilDue({ linkedContent: { type: 'quiz', lastReviewedAt: new Date(now - day).toISOString(), bestQuizScore: 95 } })).toBe(9);
    // overdue → 0
    expect(M.daysUntilDue({ linkedContent: { type: 'quiz', lastReviewedAt: new Date(now - 5 * day).toISOString(), bestQuizScore: 50 } })).toBe(0);
  });
});

import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const host = readFileSync('AlloFlowANTI.txt', 'utf8').replace(/\r\n/g, '\n');
const start = host.indexOf('  const watchDeadline = useCallback(');
const end = host.indexOf('\n  useEffect(', start);
if (start < 0 || end <= start) throw new Error('Missing shared deadline watcher');
const watchDeadline = new Function('useCallback', host.slice(start, end) + '\nreturn watchDeadline;')(fn => fn);
const t = () => '';
const empty = () => null;
const options = ['Restore the habitat', 'Collect another sample'];
const epoch = 1800000000000;
let root, container;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = globalThis.React = React;
  window.AlloIcons = new Proxy({}, { get: () => empty });
  window.AlloLanguageContext = React.createContext({ t });
  window.__alloT = t;
  globalThis.ResizeObserver ||= class { observe() {} disconnect() {} };
  window.matchMedia ||= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  loadAlloModule('adventure_rubric_module.js');
  delete window.AlloModules.AdventureView;
  new Function(readFileSync('view_adventure_module.js', 'utf8'))();
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  container?.remove();
  vi.useRealTimers();
});

function renderVotes({ offset = 0, teacher = false, common = 30000, peer = 0, watch = watchDeadline } = {}) {
  if (!root) {
    vi.useFakeTimers();
    vi.setSystemTime(epoch + (teacher ? 0 : offset));
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  }
  const props = {
    t, activeView: 'adventure', activeSessionCode: 'ROOM1', isTeacherMode: teacher, isIndependentMode: false,
    watchDeadline: watch, classClockOffsetMs: offset, studentProjectSettings: {}, adventureEffects: {},
    playbackState: { currentIdx: -1 }, adventureFreeResponseEnabled: false, adventureInputMode: 'choice',
    sessionData: { democracy: { isActive: true, votes: {}, timerEndsAt: common ? epoch + common : null } },
    p2pAdventureBallot: peer ? { open: true, mode: 'single', options, roundId: 'r1', timerEndsAt: epoch + peer } : null,
    onSubmitP2pBallotVote: vi.fn(), onLaunchP2pBallot: vi.fn(), toggleDemocracyMode: vi.fn(),
    adventureState: {
      isActive: true, isGameOver: false, isLoading: false, turnCount: 1, history: [],
      currentScene: { text: 'Help the river recover.', options },
    },
    renderFormattedText: s => s, formatInlineText: s => s, formatInteractiveText: s => s,
    splitTextToSentences: s => [s], ErrorBoundary: ({ children }) => children, AdventureAmbience: empty,
    AdventureAudioControls: empty, AdventureShop: empty, AnimatedNumber: empty, ClimaxProgressBar: empty,
    ConfettiExplosion: empty, InventoryGrid: empty,
  };
  act(() => root.render(React.createElement(window.AlloModules.AdventureView, props)));
}
const timers = () => [...container.querySelectorAll('[data-adventure-vote-timer]')].map(el => el.textContent.trim());

describe('teacher and student Text Adventure vote deadlines', () => {
  it.each([207000, -167000])('shows the same remaining time with a learner clock offset of %i ms', offset => {
    renderVotes({ offset });
    expect(timers()).toEqual(['⏱ 0:30 left']);
    act(() => vi.advanceTimersByTime(30000));
    expect(timers()).toEqual(['⏱ Time’s up!']);
  });

  it('does not adjust the teacher clock and catches up when the tab becomes visible', () => {
    renderVotes({ teacher: true, offset: 207000 });
    expect(timers()).toEqual(['⏱ 0:30 left']);
    vi.setSystemTime(epoch + 20100);
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(timers()).toEqual(['⏱ 0:10 left']);
  });

  it('keeps a longer class vote ticking when the direct ballot finishes', () => {
    renderVotes({ common: 31000, peer: 3300 });
    expect(timers()).toEqual(['⏱ 0:31 left', '⏱ 0:04 left']);
    act(() => vi.advanceTimersByTime(3300));
    expect(timers()).toEqual(['⏱ 0:28 left', '⏱ Time’s up!']);
    act(() => vi.advanceTimersByTime(10800));
    expect(timers()).toEqual(['⏱ 0:17 left', '⏱ Time’s up!']);
  });

  it('updates an existing direct vote when the measured clock difference arrives, then cleans up', () => {
    const stop = vi.fn();
    const watch = vi.fn((end, tick) => {
      const unsubscribe = watchDeadline(end, tick);
      return () => { unsubscribe(); stop(); };
    });
    renderVotes({ common: 0, peer: 65000, watch });
    expect(timers()).toEqual(['⏱ 1:05 left']);
    vi.setSystemTime(epoch + 207000 + 7200);
    renderVotes({ common: 0, peer: 65000, offset: 207000, watch });
    expect(timers()).toEqual(['⏱ 0:58 left']);
    renderVotes({ common: 0, watch });
    expect(timers()).toEqual([]);
    expect(stop).toHaveBeenCalledTimes(2);
  });
});

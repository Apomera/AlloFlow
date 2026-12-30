import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const act = React.act;
const read = (p) => readFileSync(resolve(p), 'utf8');

describe('Round 16: Quiz Presentation clicker UX, Study Timer shortcuts, modal print hygiene & 17 STEM tools typography', () => {
  let host, root;

  beforeEach(() => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    global.React = window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => null });
    window.alloAnnounce = vi.fn();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    if (root) act(() => root.unmount());
    host?.remove();
    delete window.alloAnnounce;
    vi.restoreAllMocks();
  });

  it('supports Space (start/pause), R (reset), and + (+1m) classroom shortcuts and no-print hygiene in StudyTimerModal', () => {
    loadAlloModule('view_study_timer_modal_module.js');
    const StudyTimerModal = window.AlloModules.StudyTimerModal?.StudyTimerModal || window.AlloModules.StudyTimerModal;
    expect(typeof StudyTimerModal).toBe('function');

    let running = false;
    let timeLeft = 300;
    let duration = 300;
    const setRunning = vi.fn((v) => { running = typeof v === 'function' ? v(running) : v; renderTimer(); });
    const setTimeLeft = vi.fn((v) => { timeLeft = typeof v === 'function' ? v(timeLeft) : v; renderTimer(); });
    const setDuration = vi.fn((v) => { duration = typeof v === 'function' ? v(duration) : v; renderTimer(); });
    const Icon = () => null;

    const renderTimer = () => {
      act(() => {
        root.render(React.createElement(StudyTimerModal, {
          studyTimerRef: { current: null },
          isStudyTimerRunning: running,
          studyTimeLeft: timeLeft,
          studyDuration: duration,
          customTimerMinutes: '',
          studyTaskLabel: 'Independent reading',
          setIsStudyTimerRunning: setRunning,
          setStudyTimeLeft: setTimeLeft,
          setStudyDuration: setDuration,
          setCustomTimerMinutes: vi.fn(),
          setStudyTaskLabel: vi.fn(),
          setShowStudyTimer: vi.fn(),
          formatTime: (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`,
          t: (k) => k,
          Clock: Icon,
          X: Icon,
          Pause: Icon,
          Play: Icon,
          RefreshCw: Icon,
        }));
      });
    };

    renderTimer();
    const modalRoot = host.querySelector('[data-study-timer-modal="true"]');
    expect(modalRoot).toBeTruthy();
    expect(modalRoot.className).toContain('no-print');
    expect(modalRoot.className).toContain('print:hidden');
    expect(host.querySelector('[data-study-timer-shortcuts="true"]')).toBeTruthy();

    // Space starts the timer (not focused on a button)
    const dialog = host.querySelector('[role="dialog"]');
    dialog.focus();
    act(() => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    });
    expect(running).toBe(true);

    // '+' extends by +1 minute (300 -> 360)
    act(() => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true, cancelable: true }));
    });
    expect(timeLeft).toBe(360);
    expect(duration).toBe(360);

    // 'r' resets timer to 0 and stops running
    act(() => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    });
    expect(running).toBe(false);
    expect(timeLeft).toBe(0);
    expect(duration).toBe(0);

    // Typing 'r' inside the task input must NOT trigger timer reset
    const input = host.querySelector('#study-timer-task');
    setRunning.mockClear();
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    });
    expect(setRunning).not.toHaveBeenCalled();
  });

  it('adds wireless clicker & projector keyboard shortcuts (PageDown/PageUp/Space/Home/End/T/Escape), 44px Reset board, focus rings, and print hygiene to Quiz Presentation Mode', () => {
    const qzSrc = read('view_quiz_source.jsx');
    const qzMod = read('view_quiz_module.js');
    for (const s of [qzSrc, qzMod]) {
      expect(s).toContain("event.key === 'PageDown'");
      expect(s).toContain("event.key === 'PageUp'");
      expect(s).toContain("event.key === 'Home'");
      expect(s).toContain("event.key === 'End'");
      expect(s).toContain("event.key === 'Escape'");
      expect(s).toContain("event.key === 't' || event.key === 'T'");
      expect(s).toContain('no-print print:hidden flex flex-wrap items-center justify-between gap-3');
      expect(s).toContain('PgUp/PgDn');
    }
  });

  it('adds no-print print:hidden and RTL/focus polish to XP, Hints, Project Settings, and Session Modals', () => {
    for (const [src, mod] of [
      ['view_xp_modal_source.jsx', 'view_xp_modal_module.js'],
      ['view_hints_modal_source.jsx', 'view_hints_modal_module.js'],
      ['view_project_settings_source.jsx', 'view_project_settings_module.js'],
      ['view_session_modal_source.jsx', 'view_session_modal_module.js'],
    ]) {
      expect(read(src)).toContain('no-print print:hidden');
      expect(read(mod)).toContain('no-print print:hidden');
    }
    expect(read('view_xp_modal_source.jsx')).toContain('top-3 end-3');
    expect(read('view_session_modal_source.jsx')).toContain('focus-visible:ring-2 focus-visible:ring-indigo-600');
  });

  it('eliminates pixel-locked inline HTML micro-fonts across all 17 upgraded clean STEM tools', () => {
    const stemFiles = [
      'stem_lab/stem_tool_cellular.js',
      'stem_lab/stem_tool_graphcalc.js',
      'stem_lab/stem_tool_applab.js',
      'stem_lab/stem_tool_dataplot.js',
      'stem_lab/stem_tool_moonmission.js',
      'stem_lab/stem_tool_lumen.js',
      'stem_lab/stem_tool_atctower.js',
      'stem_lab/stem_tool_titration.js',
      'stem_lab/stem_tool_scaleexplorer.js',
      'stem_lab/stem_tool_zoomgallery.js',
      'stem_lab/stem_tool_spaceexplorer.js',
      'stem_lab/stem_tool_accesslens.js',
      'stem_lab/stem_tool_circuit.js',
      'stem_lab/stem_tool_treelab.js',
      'stem_lab/stem_tool_fisherlab.js',
      'stem_lab/stem_tool_fractions.js',
      'stem_lab/stem_tool_aquarium.js',
    ];
    const microRe = /fontSize\s*:\s*['"](?:0\.[56]\d*rem|[89]px|1[01]px)['"]/;
    for (const f of stemFiles) {
      const htmlHits = read(f).split(/\r?\n/).filter((l) =>
        microRe.test(l) && !/<text\b|<tspan\b|createElement\(\s*['"](?:text|tspan)['"]|ctx\.font|fillText|svg/i.test(l)
      );
      expect(htmlHits, `Remaining HTML micro-fonts in ${f}`).toHaveLength(0);
    }
  });
});

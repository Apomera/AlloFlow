// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

const STRICT_CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";

const UPDATED_PACKETS_HTML = [
  'packets-about.html',
  'packets-comprehension.html',
  'packets-grammar.html',
  'packets-it.html',
  'packets-lesson.html',
  'packets-math-practice.html',
  'packets-math-studio.html',
  'packets-reading-plan.html',
  'packets-research.html',
  'packets-sound-skills-guide.html',
  'packets-try.html',
  'packets-vocab-lookup.html',
  'packets-vocab.html',
  'packets-voice.html',
];

describe('Wave 16: JS syntax & build coherence', () => {
  it.each([
    'udl_chat_module.js',
    'concept_quest_solo_module.js',
    'escape_room_module.js',
  ])('%s parses cleanly without syntax errors', (file) => {
    const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
    expect(() => new vm.Script(code, { filename: file })).not.toThrow();
  });

  it('keeps concept_quest_solo_module.js coherent with its JSX sources', () => {
    const out = execFileSync(process.execPath, [path.join(ROOT, '_build_concept_quest_solo_module.js'), '--check'], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    expect(out).toContain('Concept Quest solo build is current.');
  });
});

describe('Wave 16.1: udl_chat_module.js ARIA log, keyboard shortcuts & scoped CSS', () => {
  let panel;

  beforeAll(() => {
    delete window.AlloModules?.UdlChatModule;
    delete window.AlloModules?.UdlChat;
    loadAlloModule('udl_chat_module.js');
  });

  afterEach(() => {
    panel?.remove();
    panel = null;
  });

  it('injects scoped :focus-visible and prefers-reduced-motion CSS', () => {
    window.AlloModules.UdlChat.ensureA11yCss();
    const style = document.getElementById('allo-udl-chat-a11y-css');
    expect(style).not.toBeNull();
    expect(style.textContent).toContain('#udl-guide-panel :focus-visible');
    expect(style.textContent).toContain('@media (prefers-reduced-motion: reduce)');
    expect(style.textContent).toContain('@media (forced-colors: active)');
  });

  it('provides a role="log" aria-live="polite" status region and updates it on responses', async () => {
    const region = window.AlloModules.UdlChat.ensureStatusRegion();
    expect(region).not.toBeNull();
    expect(region.getAttribute('role')).toBe('log');
    expect(region.getAttribute('aria-live')).toBe('polite');

    let messages = [];
    const callGemini = vi.fn(async () => 'Try chunking the passage into two short sections.');
    const res = await window.AlloModules.UdlChat.generateStandardChatResponse('How can I scaffold reading?', {
      udlMessages: messages,
      history: [],
      inputText: '',
      isTeacherMode: true,
      isParentMode: false,
      isIndependentMode: false,
      currentUiLanguage: 'English',
      gradeLevel: '5th Grade',
      getGroupDifferentiationContext: () => '',
      callGemini,
      setUdlMessages: (upd) => { messages = typeof upd === 'function' ? upd(messages) : upd; },
      warnLog: vi.fn(),
    });
    expect(res.ok).toBe(true);
    expect(document.getElementById('allo-udl-chat-status-log').textContent).toContain('Response ready:');
  });

  it('handles Ctrl+Enter / Cmd+Enter to send, Escape to stop/close, and / to focus composer', () => {
    panel = document.createElement('div');
    panel.id = 'udl-guide-panel';
    const transcript = document.createElement('div');
    transcript.setAttribute('data-udl-chat-transcript', 'true');
    const input = document.createElement('input');
    input.type = 'text';
    input.setAttribute('data-help-key', 'chat_input');
    const sendBtn = document.createElement('button');
    sendBtn.setAttribute('data-help-key', 'chat_send');
    const stopBtn = document.createElement('button');
    stopBtn.setAttribute('data-udl-chat-stop', 'true');
    const closeBtn = document.createElement('button');
    closeBtn.setAttribute('data-help-key', 'chat_close');
    panel.append(transcript, input, sendBtn, stopBtn, closeBtn);
    document.body.appendChild(panel);

    const onSend = vi.fn();
    const onStop = vi.fn();
    const onClose = vi.fn();
    sendBtn.addEventListener('click', onSend);
    stopBtn.addEventListener('click', onStop);
    closeBtn.addEventListener('click', onClose);

    window.AlloModules.UdlChat.ensureStatusRegion();
    expect(transcript.getAttribute('role')).toBe('log');
    expect(transcript.getAttribute('aria-live')).toBe('polite');

    // '/' when NOT in an input focuses the composer
    document.body.focus();
    const slashEv = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    document.dispatchEvent(slashEv);
    expect(slashEv.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(input);

    // '/' while typing in another textarea is ignored
    const otherTa = document.createElement('textarea');
    document.body.appendChild(otherTa);
    otherTa.focus();
    const ignoredSlash = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    otherTa.dispatchEvent(ignoredSlash);
    expect(ignoredSlash.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(otherTa);
    otherTa.remove();

    // Ctrl+Enter and Cmd+Enter inside chat trigger send
    input.focus();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', metaKey: true, bubbles: true, cancelable: true }));
    expect(onSend).toHaveBeenCalledTimes(2);

    // Escape stops active response first when stop button is present
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(onStop).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(0);

    // Once stop button is gone, Escape closes chat
    stopBtn.remove();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Wave 16.2: concept_quest_solo_module.js keyboard hotkeys & polite aria-live feedback', () => {
  let host, root;

  const sampleQuestions = [
    {
      type: 'mcq',
      question: 'Which organelle performs photosynthesis?',
      options: ['Mitochondria', 'Chloroplast', 'Ribosome', 'Nucleus'],
      correctAnswer: 'Chloroplast',
      concept: 'Cell Organelles',
      hint: 'Look for the green pigment chlorophyll.',
      explanation: 'Chloroplasts contain chlorophyll and carry out photosynthesis.',
    },
    {
      type: 'mcq',
      question: 'Which gas do plants release during photosynthesis?',
      options: ['Nitrogen', 'Oxygen', 'Argon', 'Methane'],
      correctAnswer: 'Oxygen',
      concept: 'Gas Exchange',
      hint: 'Animals breathe this gas in.',
      explanation: 'Photosynthesis releases oxygen as a byproduct.',
    },
  ];

  beforeAll(() => {
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.AlloModules = window.AlloModules || {};
    delete window.AlloModules.ConceptQuestSolo;
    delete window.AlloModules.ConceptQuestSoloModule;
    loadAlloModule('concept_quest_solo_module.js');
  });

  afterEach(async () => {
    if (root) await act(async () => root.unmount());
    host?.remove();
    root = host = null;
    localStorage.clear();
    sessionStorage.clear();
  });

  it('supports 1-4 answer hotkeys, H hint toggle, N/Enter next step, ignores inputs/textareas, and announces polite aria-live feedback', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root.render(React.createElement(window.AlloModules.ConceptQuestSolo, {
        generatedContent: { id: 'w16-cq', title: 'Cell Quest', data: { questions: sampleQuestions } },
        user: { uid: 'test-learner' },
        appId: 'w16-test',
        t: (k) => k,
      }));
    });

    // Start solo adventure
    const startBtn = [...host.querySelectorAll('button')].find((b) => /Start solo adventure/i.test(b.textContent));
    expect(startBtn).toBeTruthy();
    await act(async () => startBtn.click());

    const liveRegion = host.querySelector('[data-solo-turn-feedback="true"]');
    expect(liveRegion).not.toBeNull();
    expect(liveRegion.getAttribute('aria-live')).toBe('polite');
    expect(liveRegion.getAttribute('role')).toBe('status');

    // In explore phase, press N to enter first connected room
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', bubbles: true, cancelable: true }));
    });

    // Should now be in a battle encounter with MCQ radio choices
    const radios = () => [...host.querySelectorAll('input[type="radio"]')];
    expect(radios().length).toBeGreaterThanOrEqual(4);

    // Hotkeys inside a text input / textarea MUST be ignored
    const outsideInput = document.createElement('input');
    outsideInput.type = 'text';
    const outsideTextarea = document.createElement('textarea');
    document.body.append(outsideInput, outsideTextarea);

    outsideInput.focus();
    await act(async () => {
      outsideInput.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true, cancelable: true }));
    });
    expect(radios()[1].checked).toBe(false);

    outsideTextarea.focus();
    await act(async () => {
      outsideTextarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
    });
    const hintBox = host.querySelector('details[data-solo-hint-box]');
    expect(hintBox).not.toBeNull();
    expect(hintBox.open).toBe(false);
    outsideInput.remove();
    outsideTextarea.remove();

    // Focus heading (non-input) and press '2' -> selects 2nd answer choice (Chloroplast)
    host.querySelector('h3')?.focus();
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true, cancelable: true }));
    });
    expect(radios()[1].checked).toBe(true);
    expect(liveRegion.textContent).toMatch(/choice 2/i);

    // Press 'h' -> opens strategy clue box and updates polite live feedback
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
    });
    expect(hintBox.open).toBe(true);
    expect(liveRegion.textContent).toMatch(/clue opened/i);

    // Press 'Enter' -> resolves the turn and announces turn feedback
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    });
    expect(host.textContent).toMatch(/Continue adventure/i);
    expect(liveRegion.textContent.length).toBeGreaterThan(10);

    // Press 'n' on recap -> continues adventure (closes recap)
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', bubbles: true, cancelable: true }));
    });
    expect(host.textContent).not.toMatch(/Continue adventure/i);
    expect(liveRegion.textContent).toMatch(/Continuing adventure/i);
  });
});

describe('Wave 16.3: escape_room_module.js strict-CSP zero-PII printable summary/certificate export', () => {
  let host, root;

  beforeAll(() => {
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.AlloModules = window.AlloModules || {};
    delete window.__escapeRoomModuleLoaded;
    delete window.AlloModules.EscapeRoomGameplay;
    delete window.AlloModules.EscapeRoomData;
    loadAlloModule('escape_room_module.js');
  });

  afterEach(async () => {
    if (root) await act(async () => root.unmount());
    host?.remove();
    root = host = null;
    vi.restoreAllMocks();
  });

  const sampleEscapeState = {
    isActive: true,
    isEscaped: true,
    isGameOver: false,
    timerEnabled: true,
    maxTime: 300,
    totalPuzzles: 2,
    solvedPuzzles: new Set(['p1', 'p2']),
    wrongAttempts: 0,
    totalHintsUsed: 0,
    xpEarned: 150,
    runScore: 150,
    // Adversarial PII fields that must NEVER appear in the exported HTML
    studentName: 'Jordan SecretStudent',
    email: 'jordan.secret@school.edu',
    uid: 'uid-private-9999',
    sessionCode: 'CLASS-SECRET-42',
    roster: { s1: { displayName: 'Maya PrivateName', email: 'maya@school.edu' } },
    room: {
      theme: 'Solar System Vault <img src=x onerror=alert(1)>',
      description: 'Unlock the planetary archive.',
    },
    puzzles: [
      {
        id: 'p1',
        type: 'mcq',
        question: 'Which planet is known as the Red Planet?',
        options: ['Venus', 'Mars', 'Jupiter'],
        correctIndex: 1,
        explanation: 'Iron oxide dust gives Mars its reddish appearance.',
      },
      {
        id: 'p2',
        type: 'fillin',
        question: 'Earth orbits the ___.',
        answer: 'Sun',
        explanation: 'Gravitational pull keeps planets in orbit around the Sun.',
      },
    ],
    finalDoorPuzzle: {
      sentence: 'The Sun is the ___ at the center of our solar system.',
      answer: 'star',
      explanation: 'The Sun is a G-type main-sequence star.',
    },
  };

  it('generates strict-CSP, zero-PII, XSS-safe printable certificate HTML', () => {
    const html = window.AlloModules.EscapeRoomData.buildSummaryHtml(sampleEscapeState, { escapeTimeLeft: 185 });
    expect(html).toContain(`<meta http-equiv="Content-Security-Policy" content="${STRICT_CSP}">`);
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).toContain('Classroom Escape Certificate');
    expect(html).toContain('Perfect Escape!');
    expect(html).toContain('1:55');
    expect(html).toContain('2/2');
    expect(html).toContain('Red Planet');
    expect(html).toContain('Final Door Synthesis');
    // Strict CSP / XSS guarantees
    expect(html).not.toMatch(/<script\b/i);
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    expect(parsed.querySelectorAll('script')).toHaveLength(0);
    expect(parsed.querySelectorAll('img')).toHaveLength(0);
    for (const el of parsed.querySelectorAll('*')) {
      for (const attr of [...el.attributes]) {
        expect(attr.name.toLowerCase()).not.toMatch(/^on/);
      }
    }
    // Zero-PII guarantees
    expect(html).not.toContain('Jordan SecretStudent');
    expect(html).not.toContain('jordan.secret@school.edu');
    expect(html).not.toContain('uid-private-9999');
    expect(html).not.toContain('CLASS-SECRET-42');
    expect(html).not.toContain('Maya PrivateName');
    expect(html).not.toContain('maya@school.edu');
  });

  it('renders printable certificate/summary download button on Victory and Game Over screens and triggers .html download', async () => {
    const capturedBlobs = [];
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((blob) => {
      capturedBlobs.push(blob);
      return 'blob:escape-cert-test';
    });
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = createRoot(host);

      await act(async () => {
        root.render(React.createElement(window.AlloModules.EscapeRoomGameplay, {
          escapeRoomState: sampleEscapeState,
          setEscapeRoomState: vi.fn(),
          escapeTimeLeft: 200,
          isEscapeTimerRunning: false,
          handlers: { resetEscapeRoom: vi.fn() },
          t: (k) => k,
        }));
      });

      const certBtn = host.querySelector('[data-escape-room-download-summary="true"]');
      expect(certBtn).not.toBeNull();
      await act(async () => certBtn.click());
      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(capturedBlobs).toHaveLength(1);
      const statusEl = host.querySelector('[data-escape-room-summary-status="true"]');
      expect(statusEl.getAttribute('aria-live')).toBe('polite');
      expect(statusEl.textContent).toMatch(/downloaded/i);

      // Also verify Game Over summary button
      await act(async () => {
        root.render(React.createElement(window.AlloModules.EscapeRoomGameplay, {
          escapeRoomState: { ...sampleEscapeState, isEscaped: false, isGameOver: true, gameOverReason: 'time', solvedPuzzles: new Set(['p1']) },
          setEscapeRoomState: vi.fn(),
          escapeTimeLeft: 0,
          isEscapeTimerRunning: false,
          handlers: { resetEscapeRoom: vi.fn() },
          t: (k) => k,
        }));
      });

      const summaryBtn = host.querySelector('[data-escape-room-download-summary="true"]');
      expect(summaryBtn).not.toBeNull();
      await act(async () => summaryBtn.click());
      expect(clickSpy).toHaveBeenCalledTimes(2);
      expect(capturedBlobs).toHaveLength(2);
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });
});

describe('Wave 16.4: packets-*.html polite aria-live coverage', () => {
  it('has 0 packets-*.html files missing aria-live', () => {
    const packetsHtml = fs.readdirSync(ROOT).filter((f) => /^packets-.*\.html$/i.test(f));
    expect(packetsHtml.length).toBeGreaterThanOrEqual(60);
    const missing = packetsHtml.filter((f) => !/aria-live/i.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    expect(missing).toEqual([]);
  });

  it.each(UPDATED_PACKETS_HTML)('%s includes #packets-sr-status polite live region and .sr-only styling', (file) => {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    expect(html).toContain('<div id="packets-sr-status" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>');
    // Must either link packets.css (which provides .sr-only) or declare .sr-only CSS
    expect(/href=["']packets\.css["']/i.test(html) || /\.sr-only\b/.test(html)).toBe(true);
  });

  it('defines .sr-only in packets.css', () => {
    const css = fs.readFileSync(path.join(ROOT, 'packets.css'), 'utf8');
    expect(css).toMatch(/\.sr-only\s*\{/);
  });
});

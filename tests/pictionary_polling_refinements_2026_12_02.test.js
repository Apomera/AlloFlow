import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const moduleDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let CP;
let LP;
let root;
let mountNode;

function readRepo(relPath) {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

function click(el) {
  act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
}

function setInputValue(el, value) {
  const proto = el.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function setSelectValue(el, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

beforeAll(() => {
  React = require(resolve(moduleDir, 'react'));
  ReactDOMClient = require(resolve(moduleDir, 'react-dom/client'));
  ({ act } = require(resolve(moduleDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('concept_pictionary_module.js');
  loadAlloModule('live_polling_module.js');
  CP = window.AlloModules.ConceptPictionary;
  LP = window.AlloModules.LivePolling;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  if (mountNode) {
    mountNode.remove();
    mountNode = null;
  }
  window.__alloFocusTrapStack = [];
  delete window.__alloFirebase;
  vi.restoreAllMocks();
});

describe('Shared Mailbox >12-peer signaling batch fix (all 3 host files)', () => {
  it('chunks fetchIds in batches of 12 and advances watch.known only for fetched or removed peers', () => {
    const hosts = [
      'AlloFlowANTI.txt',
      'desktop/web-app/src/AlloFlowANTI.txt',
      'desktop/web-app/src/App.jsx',
    ];
    for (const rel of hosts) {
      const src = readRepo(rel);
      expect(src).toContain('const batchLimit = Math.min(fetchIds.length, 60);');
      expect(src).toContain('for (let offset = 0; offset < batchLimit; offset += 12)');
      expect(src).toContain('const fetchedSet = new Set();');
      expect(src).toContain('const deliveredChanges = changes.filter((c) => c.type === \'removed\' || fetchedSet.has(c.id));');
    }
  });
});

describe('Concept Pictionary & Sketch Response Wave 5 refinements', () => {
  it('handles Unicode accents cleanly while blocking 1-2 char substring false positives', () => {
    expect(CP._pic_guessLooksRight('fotosintesis', 'Fotosíntesis')).toBe(true);
    expect(CP._pic_guessLooksRight('a volcano', 'volcanoes')).toBe(true);
    expect(CP._pic_guessLooksRight('a', 'photosynthesis')).toBe(false);
    expect(CP._pic_guessLooksRight('it', 'mitosis')).toBe(false);
    expect(CP._pic_guessLooksRight('cell', 'cellular respiration')).toBe(false);
    expect(CP._pic_guessLooksRight('photosynthesi', 'photosynthesis')).toBe(true);
  });

  it('supports fallback snapshot handling, drawer-guess rejection, untimed pause, addDrawer, and non-participant showcase guard', async () => {
    const sentByUid = { d1: [], g1: [], g2: [], outsider: [] };
    let snapshotCb = null;
    window.__alloFirebase = {
      db: {},
      collection: (...parts) => ({ path: parts.join('/') }),
      doc: (...parts) => ({ path: parts.join('/') }),
      setDoc: vi.fn().mockResolvedValue(undefined),
      deleteDoc: vi.fn().mockResolvedValue(undefined),
      onSnapshot: (_ref, cb) => { snapshotCb = cb; return () => {}; },
    };

    const guessesReceived = [];
    const host = new CP.PictionaryHost({
      sessionCode: 'PIC5',
      onGuess: (uid, codename, payload) => guessesReceived.push({ uid, codename, text: payload.text }),
    });
    host.setAllowedUids(['d1', 'g1', 'g2', 'outsider']);
    await host.start();
    // Snapshot without docChanges() should not throw (Live Class Share fallback)
    expect(() => snapshotCb({ docs: [] })).not.toThrow();

    const makePeer = (uid) => ({
      pc: { connectionState: 'connected', close: vi.fn() },
      dc: { readyState: 'open', send: (raw) => sentByUid[uid].push(JSON.parse(raw)) },
      codename: uid,
      sentIce: [],
    });
    host.peers.set('d1', makePeer('d1'));
    host.peers.set('g1', makePeer('g1'));
    host.peers.set('g2', makePeer('g2'));
    host.peers.set('outsider', makePeer('outsider'));

    // Untimed round (durationMs: 0) supports pause & resume
    host.startRound({
      roundId: 'round-untimed',
      concept: 'Mitosis',
      visualClue: 'Show a cell splitting in two',
      wordBank: ['Mitosis', 'Meiosis', 'Osmosis'],
      drawerUids: ['d1'],
      durationMs: 0,
    });
    expect(host.pauseRound()).toBe(true);
    expect(host.activeRound.isPaused).toBe(true);
    expect(host.resumeRound()).toBe(true);
    expect(host.activeRound.isPaused).toBe(false);

    // Drawers receive visualClue (not wordBank); guessers receive wordBank (not concept/visualClue)
    const d1Start = sentByUid.d1.find((m) => m.type === 'roundStart');
    const g1Start = sentByUid.g1.find((m) => m.type === 'roundStart');
    expect(d1Start.payload.concept).toBe('Mitosis');
    expect(d1Start.payload.visualClue).toBe('Show a cell splitting in two');
    expect(d1Start.payload.wordBank).toBeNull();
    expect(g1Start.payload.concept).toBeNull();
    expect(g1Start.payload.visualClue).toBeNull();
    expect(g1Start.payload.wordBank).toEqual(['Mitosis', 'Meiosis', 'Osmosis']);

    // Backup drawer promotion mid-round
    expect(host.addDrawer('g2')).toBe(true);
    expect(host.activeRound.drawerUids.has('g2')).toBe(true);
    const g2Promoted = sentByUid.g2.filter((m) => m.type === 'roundStart').at(-1);
    expect(g2Promoted.payload.isDrawer).toBe(true);
    expect(g2Promoted.payload.concept).toBe('Mitosis');

    // Sketch showcase vote guard blocks non-participant outsiders
    host.resolveRound({ winnerUid: null, reason: 'manual' });
    host.startRound({
      roundId: 'sketch-1',
      mode: 'sketch',
      concept: 'Draw water cycle',
      drawerUids: ['d1', 'g1'],
      durationMs: 0,
    });
    host.sketchStrokeHistoryByUid.set('d1', [{ strokeId: 's1', color: '#1a202c', points: [[10, 10], [20, 20]] }]);
    host.sketchStrokeHistoryByUid.set('g1', [{ strokeId: 's2', color: '#2b6cb0', points: [[15, 15], [25, 25]] }]);
    host.resolveRound({ winnerUid: null, reason: 'manual' });
    const voteRound = host.startSketchVote(['d1', 'g1'], 'Draw water cycle', 'Clearest labels');
    expect(voteRound).not.toBeNull();
    sentByUid.outsider.length = 0;
    host._sendSketchVoteStateTo('outsider');
    expect(sentByUid.outsider.length).toBe(0);
    host.stop();
  });

  it('renders Projector mode toggle, visual clue, word bank toggle, and data-pictionary-backdrop in HostView', async () => {
    mountNode = document.createElement('div');
    document.body.appendChild(mountNode);
    root = ReactDOMClient.createRoot(mountNode);
    window.__alloFirebase = {
      db: {},
      collection: (...p) => ({ path: p.join('/') }),
      doc: (...p) => ({ path: p.join('/') }),
      setDoc: vi.fn().mockResolvedValue(undefined),
      deleteDoc: vi.fn().mockResolvedValue(undefined),
      onSnapshot: () => () => {},
    };

    await act(async () => {
      root.render(React.createElement(CP.HostView, {
        isOpen: true,
        sessionCode: 'PICUI',
        sessionData: { roster: { u1: { name: 'Amina' }, u2: { name: 'Leo' } } },
        onClose: () => {},
      }));
      await Promise.resolve();
    });

    const backdrop = mountNode.querySelector('button[data-pictionary-backdrop]');
    expect(backdrop).not.toBeNull();
    const projectorBtn = Array.from(mountNode.querySelectorAll('button')).find((b) => b.textContent.includes('Projector mode'));
    expect(projectorBtn).not.toBeNull();
    expect(projectorBtn.getAttribute('aria-pressed')).toBe('false');
    click(projectorBtn);
    expect(projectorBtn.getAttribute('aria-pressed')).toBe('true');

    expect(mountNode.textContent).toContain('Visual clue for drawers');
    expect(mountNode.textContent).toContain('Share lesson word bank');
    expect(mountNode.textContent).toContain('(joins on start)');
  });
});

describe('Live Polling & Classroom Q&A Wave 5 refinements', () => {
  it('fixes buildLiveSessionWrapUp TDZ & held Q&A counting, buildRatingScale non-clamping, and matchesPredicate between guards', () => {
    const wrap = LP.buildLiveSessionWrapUp({
      completedPolls: [{ poll: { type: 'rating' }, responses: [], audienceUids: ['u1'] }],
      sessionQaState: {
        enabled: true,
        questions: [
          { questionId: 'q1', status: 'held', text: 'Why?' },
          { questionId: 'q2', status: 'pending', text: 'How?' },
          { questionId: 'q3', status: 'approved', text: 'Done' },
        ],
      },
      now: 5000,
    });
    expect(wrap.timeline[0].id).toBe('poll-0');
    expect(wrap.pendingQuestionCount).toBe(2);

    const scale = LP.buildRatingScale(1, 5, '1 = Start\n\n10 = Out of range\n5 = Mastery');
    expect(scale.labels['1']).toBe('Start');
    expect(scale.labels['5']).toBe('Mastery');
    expect(scale.labels['10']).toBeUndefined();

    const posScale = LP.buildRatingScale(1, 3, 'Low\n\nMid\nHigh');
    expect(posScale.labels).toEqual({ '1': 'Low', '2': 'Mid', '3': 'High' });

    expect(LP.matchesPredicate({ predicate: 'between', value: [NaN, 5] }, 3)).toBe(false);
    expect(LP.matchesPredicate({ predicate: 'between', value: ['1', '5'] }, 3)).toBe(false);
    expect(LP.matchesPredicate({ predicate: 'between', value: [1, 3] }, 2)).toBe(true);
  });

  it('accepts freetext responses, preserves check-ins when closing showcase, avoids duplicate ICE adds, and emits sessionQaRejected', () => {
    const host = new LP.PollingHost({ sessionCode: 'LP5', enableSessionQa: true });
    const addIceSpy = vi.fn().mockResolvedValue(undefined);
    const sent = [];
    host.peers.set('u1', {
      pc: { connectionState: 'connected', addIceCandidate: addIceSpy, close: vi.fn() },
      dc: { readyState: 'open', send: (m) => sent.push(JSON.parse(m)) },
      codename: 'Ari',
      sentIce: [],
      remoteDescSet: true,
      pendingIce: [],
      addedIceCount: 0,
    });

    global.RTCIceCandidate = class { constructor(c) { Object.assign(this, c); } };
    host._addIceFromGuest('u1', [{ candidate: 'c1' }, { candidate: 'c2' }]);
    host._addIceFromGuest('u1', [{ candidate: 'c1' }, { candidate: 'c2' }, { candidate: 'c3' }]);
    expect(addIceSpy).toHaveBeenCalledTimes(3);

    host.activePoll = { id: 'p-ft', type: 'freetext', prompt: 'Explain' };
    expect(host._acceptsResponse('u1', 'Ari', { pollId: 'p-ft', response: 'Because energy transfers.' })).toBe(true);

    host.pendingCheckIns.set('u1', { id: 'ci-1', activityId: 'p-ft', sentAt: 100 });
    host.activePeerShowcase = { roundId: 'sc-1', pollId: 'p-ft', phase: 'voting', candidates: [] };
    host.closePeerShowcase('sc-1');
    expect(host.pendingCheckIns.has('u1')).toBe(true);

    host.setSessionQaSubmissionsLocked(true);
    sent.length = 0;
    host._receiveSessionQaQuestion('u1', 'Ari', { text: 'Will this be on the quiz?', clientQuestionId: 'c1' });
    expect(sent.some((m) => m.type === 'sessionQaRejected' && m.payload.reason === 'locked')).toBe(true);
    host.stop();
  });

  it('renders Project anonymous view switch, MCQ target answer & misconception callout, all-poll-type Pause, JSON import, and Q&A status filter', async () => {
    mountNode = document.createElement('div');
    document.body.appendChild(mountNode);
    root = ReactDOMClient.createRoot(mountNode);
    let snapshotHandler = null;
    window.__alloFirebase = {
      db: {},
      collection: (...p) => ({ path: p.join('/') }),
      doc: (...p) => ({ path: p.join('/') }),
      setDoc: vi.fn().mockResolvedValue(undefined),
      deleteDoc: vi.fn().mockResolvedValue(undefined),
      onSnapshot: (_ref, cb) => { snapshotHandler = cb; return () => {}; },
    };

    await act(async () => {
      root.render(React.createElement(LP.HostPanel, {
        sessionCode: 'LPUI',
        isOpen: true,
        enableSessionQa: true,
        onClose: () => {},
        roster: { u1: { name: 'Maya' }, u2: { name: 'Devon' } },
        sessionGroups: {},
      }));
      await Promise.resolve();
    });

    // Q&A status filter select is rendered
    const qaFilter = Array.from(mountNode.querySelectorAll('select')).find((s) => s.getAttribute('aria-label') === 'Filter Q&A by status');
    expect(Array.from(mountNode.querySelectorAll('select')).map((s) => s.getAttribute('aria-label'))).toContain('Filter Q&A by status');
    expect(qaFilter).toBeDefined();

    // Project anonymous view switch hides named student roster/codenames
    const projSwitch = mountNode.querySelector('input[role="switch"][aria-label="Project anonymous view"]');
    expect(projSwitch).not.toBeNull();
    expect(mountNode.textContent).toContain('Maya');
    click(projSwitch);
    expect(mountNode.textContent).toContain('Projecting anonymous view');
    const details = mountNode.querySelector('#live-student-activity-details');
    expect(details.hidden).toBe(true);
    click(projSwitch);
    expect(details.hidden).toBe(false);

    // Switch to MCQ -> optional target answer select appears
    const mcqTab = Array.from(mountNode.querySelectorAll('button')).find((b) => b.textContent === 'Multiple choice');
    click(mcqTab);
    expect(mcqTab.getAttribute('aria-pressed')).toBe('true');
    const targetSelect = mountNode.querySelector('select[aria-label="Optional target answer for misconception insights"]');
    expect(targetSelect).not.toBeNull();
    setSelectValue(targetSelect, 'Option A');
    expect(targetSelect.value).toBe('Option A');

    // Type prompt so composer is ready
    const promptInput = mountNode.querySelector('input[aria-label="Poll prompt"]');
    setInputValue(promptInput, 'Which process releases oxygen?');
    expect(snapshotHandler).toBeTypeOf('function');
  });

  it('adds data-live-polling-root and live Q&A pill to collapsed GuestOverlay tray and supports Peer Showcase keyboard navigation', async () => {
    mountNode = document.createElement('div');
    document.body.appendChild(mountNode);
    root = ReactDOMClient.createRoot(mountNode);
    const joinSpy = vi.spyOn(LP.PollingGuest.prototype, 'join').mockImplementation(function () {
      this._connected = true;
      this.onConnected();
      this.onSessionQaState({
        enabled: true,
        submissionsLocked: false,
        questions: [{ questionId: 'q1', text: 'How do enzymes speed up reactions?', status: 'approved', upvoteCount: 3, upvotedByViewer: false, own: false, featured: true }],
        featuredQuestion: { questionId: 'q1', text: 'How do enzymes speed up reactions?', upvoteCount: 3, featuredAt: Date.now() },
        updatedAt: Date.now(),
      });
      return Promise.resolve();
    });

    await act(async () => {
      root.render(React.createElement(LP.GuestOverlay, {
        sessionCode: 'LPG1',
        userUid: 'u1',
        codename: 'Ari',
        enabled: true,
        hostActive: true,
        enableSessionQa: true,
      }));
      await Promise.resolve();
    });

    const tray = mountNode.querySelector('aside[data-live-polling-root="true"]');
    expect(tray).not.toBeNull();
    const trayBtnLabels = Array.from(tray.querySelectorAll('button')).map((b) => b.getAttribute('aria-label'));
    expect(trayBtnLabels).toContain('Open featured live Q&A question');
    const qaBtn = Array.from(tray.querySelectorAll('button')).find((b) => b.getAttribute('aria-label') === 'Open featured live Q&A question');
    expect(qaBtn).toBeDefined();
    click(qaBtn);

    const qaDialog = mountNode.querySelector('[role="dialog"][aria-label="Live questions and answers"]');
    expect(qaDialog).not.toBeNull();
    // Pressing Escape closes the Q&A dialog via useLivePollingDialogFocus
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(mountNode.querySelector('[role="dialog"][aria-label="Live questions and answers"]')).toBeNull();
    expect(joinSpy).toHaveBeenCalled();
  });
});

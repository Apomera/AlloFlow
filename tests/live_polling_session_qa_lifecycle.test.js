import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const moduleDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const shellSource = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
// Live Session dock was extracted from ANTI into its own CDN view module; pins follow the code.
const liveDock = readFileSync(resolve(process.cwd(), 'view_live_session_dock_source.jsx'), 'utf8');
const livePollingSource = readFileSync(resolve(process.cwd(), 'live_polling_module.js'), 'utf8');
let React;
let ReactDOMClient;
let act;
let LivePolling;
let root;
let hostElement;

beforeAll(() => {
  React = require(resolve(moduleDir, 'react'));
  ReactDOMClient = require(resolve(moduleDir, 'react-dom/client'));
  ({ act } = require(resolve(moduleDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('live_polling_module.js');
  LivePolling = window.AlloModules.LivePolling;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  hostElement?.remove();
  hostElement = null;
  delete window.__alloFirebase;
  delete window.__alloWriteToSession;
  vi.restoreAllMocks();
});

function installTransportMocks() {
  const unsubscribe = vi.fn();
  const onSnapshot = vi.fn(() => unsubscribe);
  window.__alloFirebase = {
    db: {},
    doc: vi.fn((db, ...segments) => ({ path: segments.join('/') })),
    collection: vi.fn((db, ...segments) => ({ path: segments.join('/') })),
    setDoc: vi.fn(() => Promise.resolve()),
    deleteDoc: vi.fn(() => Promise.resolve()),
    onSnapshot,
  };
  window.__alloWriteToSession = vi.fn(() => Promise.resolve());
  return { onSnapshot, unsubscribe, write: window.__alloWriteToSession };
}

async function renderHost(props) {
  await act(async () => {
    root.render(React.createElement(LivePolling.HostPanel, {
      sessionCode: 'QALIFE',
      roster: {},
      sessionGroups: {},
      onClose: () => {},
      ...props,
    }));
    await Promise.resolve();
  });
}

function click(element) {
  act(() => element.dispatchEvent(new MouseEvent('click', { bubbles: true })));
}

function findButton(text) {
  return Array.from(hostElement.querySelectorAll('button'))
    .find((button) => button.textContent.includes(text));
}

function shortcut(target, key, props = {}) {
  const event = new KeyboardEvent('keydown', { key, altKey: true, bubbles: true, cancelable: true, ...props });
  act(() => target.dispatchEvent(event));
  return event.defaultPrevented;
}

describe('live session feature transitions on a single teacher panel', () => {
  it.each([false, true])('opens, switches and reopens presets when background Q&A is %s', async (enableSessionQa) => {
    installTransportMocks();
    hostElement = document.createElement('div');
    document.body.appendChild(hostElement);
    root = ReactDOMClient.createRoot(hostElement);
    // The app keys the host by session, not by visibility or activity.
    const closed = { isOpen: false, enableSessionQa };
    await renderHost(closed);
    for (const type of ['wordcloud', 'rating', 'freetext', 'mcq', 'wordcloud']) {
      const initialPoll = { type, prompt: 'Try ' + type, feedbackEnabled: type === 'freetext' };
      await renderHost({ ...closed, isOpen: true, initialPoll });
      const dialog = hostElement.querySelector('[data-live-command-center]');
      expect(dialog).toBeTruthy();
      expect([...dialog.querySelectorAll('textarea, input')].some(field => field.value === initialPoll.prompt)).toBe(true);
      await renderHost(closed);
      expect(hostElement.querySelector('[role="dialog"]')).toBeNull();
      expect(shortcut(document, 'p')).toBe(false);
    }
  });

  it('keeps shortcuts scoped to the open activity, including the first word and moderation', async () => {
    installTransportMocks();
    const start = vi.spyOn(LivePolling.PollingHost.prototype, 'start');
    hostElement = document.createElement('div');
    document.body.appendChild(hostElement);
    root = ReactDOMClient.createRoot(hostElement);
    const props = { enableSessionQa: true, initialPoll: {type: 'wordcloud', prompt: 'One idea'} };
    await renderHost({ ...props, isOpen: false });
    await renderHost({ ...props, isOpen: true });
    const dialog = hostElement.querySelector('[data-live-command-center]');
    const project = dialog.querySelector('[role="switch"][aria-keyshortcuts="Alt+P"]');
    const before = project.checked;
    const field = [...dialog.querySelectorAll('textarea, input')].find(input => input.value === 'One idea');
    for (const options of [{ ctrlKey: true }, { isComposing: true }, { repeat: true }, { shiftKey: true }]) {
      expect(shortcut(dialog, 'p', options)).toBe(false);
    }
    expect(shortcut(field, 'p')).toBe(false);
    expect(shortcut(document.body, 'p')).toBe(false);
    expect(shortcut(dialog, 'l')).toBe(false);
    expect(project.checked).toBe(before);
    expect(shortcut(dialog, 'p')).toBe(true);
    expect(project.checked).toBe(!before);
    expect(shortcut(dialog, 'P')).toBe(true);
    expect(project.checked).toBe(before);

    const host = start.mock.instances.at(-1);
    await act(async () => { host.onGuestConnected('u1', 'Blue Fox'); });
    click(findButton('Broadcast to'));
    expect(host.activePoll.type).toBe('wordcloud');
    expect(shortcut(dialog, 'r')).toBe(false);
    await act(async () => {
      host.onResponse('u1', 'Blue Fox', { pollId: host.activePoll.id, response: 'Gravity', timestamp: Date.now() });
    });
    expect(shortcut(dialog, 'r')).toBe(false);
    expect(shortcut(dialog, 'l')).toBe(true);
    expect(findButton('Resume collecting')).toBeTruthy();
    click(findButton('Approve visible held'));
    expect(shortcut(dialog, 'r')).toBe(true);
    expect(findButton('Reveal updated word cloud')).toBeTruthy();
    click(findButton('End poll'));
    expect(shortcut(dialog, 'p')).toBe(false);
    await renderHost({ ...props, isOpen: false });
    expect(shortcut(document.body, 'p')).toBe(false);
  });
});

describe('session-wide Q&A background host lifecycle', () => {
  it('keeps the RTC host and presence alive while the panel closes, then disables cleanly', async () => {
    const transport = installTransportMocks();
    hostElement = document.createElement('div');
    document.body.appendChild(hostElement);
    root = ReactDOMClient.createRoot(hostElement);

    await renderHost({ isOpen: false, enableSessionQa: true });
    expect(hostElement.querySelector('[role="dialog"]')).toBeNull();
    expect(transport.onSnapshot).toHaveBeenCalledTimes(1);
    expect(transport.write).toHaveBeenCalledWith(
      expect.objectContaining({ path: expect.stringContaining('sessions/QALIFE') }),
      expect.objectContaining({
        livePolling: expect.objectContaining({ hostActive: true }),
      }),
    );

    await renderHost({ isOpen: true, enableSessionQa: true });
    expect(hostElement.querySelector('[role="dialog"]')).not.toBeNull();
    expect(hostElement.textContent).toContain('Live Q&A');
    expect(transport.onSnapshot).toHaveBeenCalledTimes(1);
    expect(transport.unsubscribe).not.toHaveBeenCalled();

    await renderHost({ isOpen: false, enableSessionQa: true });
    expect(hostElement.querySelector('[role="dialog"]')).toBeNull();
    expect(transport.onSnapshot).toHaveBeenCalledTimes(1);
    expect(transport.unsubscribe).not.toHaveBeenCalled();
    expect(transport.write.mock.calls.filter(([, patch]) => patch?.livePolling?.hostActive === false))
      .toHaveLength(0);

    await renderHost({ isOpen: false, enableSessionQa: false });
    expect(transport.unsubscribe).toHaveBeenCalledTimes(1);
    expect(transport.write.mock.calls.some(([, patch]) => patch?.livePolling?.hostActive === false))
      .toBe(true);
  });

  it('closes an active poll when its panel closes while preserving the Q&A transport', async () => {
    const transport = installTransportMocks();
    const startSpy = vi.spyOn(LivePolling.PollingHost.prototype, 'start');
    const closePollSpy = vi.spyOn(LivePolling.PollingHost.prototype, 'closePoll');
    hostElement = document.createElement('div');
    document.body.appendChild(hostElement);
    root = ReactDOMClient.createRoot(hostElement);
    const props = {
      isOpen: true,
      enableSessionQa: true,
      initialPoll: {
        type: 'rating',
        prompt: 'Close this live round',
        audienceMode: 'class',
      },
    };

    await renderHost(props);
    const liveHost = startSpy.mock.instances.at(-1);
    await act(async () => {
      liveHost.onGuestConnected('u1', 'Blue Fox');
      await Promise.resolve();
    });
    click(findButton('Broadcast to'));
    expect(liveHost.activePoll).toBeTruthy();
    const activePollId = liveHost.activePoll.id;
    expect(findButton('End poll')).toBeTruthy();

    await renderHost({ ...props, isOpen: false });
    expect(transport.unsubscribe).not.toHaveBeenCalled();
    expect(closePollSpy).toHaveBeenCalledWith(activePollId);
    expect(liveHost.activePoll).toBeNull();

    await renderHost(props);
    expect(findButton('End poll')).toBeUndefined();
    expect(findButton('Compose a poll')).toBeTruthy();
    click(findButton('Compose a poll'));
    expect(findButton('Broadcast to')).toBeTruthy();
  });

  it('resets Q&A across session codes and fences callbacks from the retired transport', async () => {
    installTransportMocks();
    const startSpy = vi.spyOn(LivePolling.PollingHost.prototype, 'start');
    const onActivitySnapshot = vi.fn();
    hostElement = document.createElement('div');
    document.body.appendChild(hostElement);
    root = ReactDOMClient.createRoot(hostElement);

    await renderHost({
      sessionCode: 'QA-A',
      isOpen: true,
      enableSessionQa: true,
      onActivitySnapshot,
    });
    const oldHost = startSpy.mock.instances.at(-1);
    const oldQaState = LivePolling.submitSessionQaQuestion(
      LivePolling.createSessionQaState({ enabled: true }),
      {
        ownerUid: 'u1',
        codename: 'Old Fox',
        text: 'session-a-private-sentinel',
        clientQuestionId: 'old-question',
      },
      100,
      'old',
    );
    await act(async () => {
      oldHost.onGuestConnected('u1', 'Old Fox');
      oldHost.onSessionQaStateChange(oldQaState);
      await Promise.resolve();
    });
    expect(hostElement.textContent).toContain('session-a-private-sentinel');
    expect(onActivitySnapshot.mock.calls.at(-1)[0]).toMatchObject({
      activityId: 'session-qa-QA-A',
      phase: 'collecting',
      audienceUids: ['u1'],
    });

    await renderHost({
      sessionCode: 'QA-B',
      isOpen: true,
      enableSessionQa: true,
      onActivitySnapshot,
    });
    const newHost = startSpy.mock.instances.at(-1);
    expect(newHost).not.toBe(oldHost);
    expect(hostElement.textContent).not.toContain('session-a-private-sentinel');
    expect(onActivitySnapshot.mock.calls.some(([snapshot]) => (
      snapshot.activityId === 'session-qa-QA-A' && snapshot.phase === 'closed'
    ))).toBe(true);
    expect(onActivitySnapshot.mock.calls.some(([snapshot]) => (
      snapshot.activityId === 'session-qa-QA-B' && snapshot.counts && snapshot.counts.submitted > 0
    ))).toBe(false);

    await act(async () => {
      newHost.onGuestConnected('u1', 'New Fox');
      oldHost.onGuestLeft('u1');
      oldHost.onSessionQaStateChange(oldQaState);
      await Promise.resolve();
    });
    expect(hostElement.textContent).toContain('Connected: 1 guest (New Fox)');
    expect(hostElement.textContent).not.toContain('session-a-private-sentinel');
  });

  it('preserves the legacy closed-panel lifecycle when Q&A is not opted in', async () => {
    const transport = installTransportMocks();
    hostElement = document.createElement('div');
    document.body.appendChild(hostElement);
    root = ReactDOMClient.createRoot(hostElement);

    await renderHost({ isOpen: false });
    expect(transport.onSnapshot).not.toHaveBeenCalled();
    expect(transport.write).not.toHaveBeenCalled();
    expect(hostElement.textContent).toBe('');
  });
});

describe('session Q&A shell contract', () => {
  it('states the content-free fallback when the direct channel is unavailable', () => {
    expect(livePollingSource).toContain('Direct connection unavailable - reconnecting. New questions remain in this browser until the connection returns; nothing is uploaded as a fallback.');
  });

    it('pins the ephemeral host opt-in and always-ready hidden guest capability', () => {
    expect(shellSource).toContain('const [liveSessionQaEnabled, setLiveSessionQaEnabled] = useState(false);');
    expect(liveDock).toContain("aria-label={t('live_dock.moderated_qa') || 'Moderated live Q&A'}");
    expect(shellSource).toContain('enableSessionQa: liveSessionQaEnabled');
    expect(shellSource).toContain('// The guest capability is always ready, but its Q&A launcher remains');
    expect(shellSource).toContain('enableSessionQa: true');
    expect(shellSource).toContain("key: 'live-poll-host:' + activeSessionCode");
    expect(shellSource).toContain("key: 'live-poll-guest:' + activeSessionCode + ':' + user.uid");
  });
});

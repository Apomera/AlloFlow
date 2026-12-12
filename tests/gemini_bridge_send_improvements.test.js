import { withLiveRouting } from './helpers/live_session_routing.js';
// @vitest-environment jsdom
// Family Bridge send dialog: honest delivery status + Retry, controlled settings
// (preview follows the target), group-settings semantics, Live Chat as its own
// button, and Clear history confirm + Undo. Renders the real module with React.
// BRIDGE_MODULE_CANDIDATE=<path> runs the same checks against another build.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const MODULE_PATH = process.env.BRIDGE_MODULE_CANDIDATE || resolve(process.cwd(), 'view_gemini_bridge_module.js');

let React;
let createRoot;
let act;
let BridgeSendModal;
let root = null;
let host = null;

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ({ createRoot } = require(resolve(modulesDir, 'react-dom/client')));
  act = React.act || require(resolve(modulesDir, 'react-dom/test-utils')).act;
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloModules = window.AlloModules || {};
  delete window.AlloModules.ViewGeminiBridgeModule;
  new Function(readFileSync(MODULE_PATH, 'utf8'))();
  BridgeSendModal = window.AlloModules.BridgeSendModal;
}, 30000);

afterEach(async () => {
  if (root) { await act(async () => { root.unmount(); }); root = null; }
  host?.remove();
  host = null;
  window.__alloFocusTrapStack = [];
  delete window.__alloWriteToSession;
  vi.restoreAllMocks();
});

const GROUPS = {
  g1: { name: 'Sunflowers', profile: { leveledTextLanguage: 'Spanish', gradeLevel: '3rd Grade' } },
  g2: { name: 'Oaks', profile: { leveledTextLanguage: 'Somali', gradeLevel: '7th Grade' } },
};
const AI_JSON = '{"english":"Plants make food.","translated":"Las plantas hacen comida.","terms":[]}';

// Owns the host state the real app passes in, so the modal re-renders like it does in AlloFlow.
function makeHarness(overrides = {}) {
  const spies = {
    addToast: vi.fn(),
    callGemini: vi.fn(async () => AI_JSON),
    setBridgeSendOpen: vi.fn(),
    setBridgeChatOpen: vi.fn(),
    setBridgeMessage: vi.fn(),
    setBridgeHistory: vi.fn(),
  };
  function Harness() {
    const [bridgeSendOpen, setOpen] = React.useState(true);
    const [bridgeHistory, setHistory] = React.useState(overrides.bridgeHistory || []);
    const [bridgeHistoryOpen, setBridgeHistoryOpen] = React.useState(!!overrides.bridgeHistoryOpen);
    const [bridgeOverrideGroups, setBridgeOverrideGroups] = React.useState(!!overrides.bridgeOverrideGroups);
    const [bridgeSending, setBridgeSending] = React.useState(false);
    const [bridgeChatOpen, setChatOpen] = React.useState(false);
    const [bridgeChatMessages, setBridgeChatMessages] = React.useState([]);
    return React.createElement(BridgeSendModal, {
      activeSessionAppId: 'app-1',
      activeSessionCode: overrides.activeSessionCode === undefined ? 'ROOM42' : overrides.activeSessionCode,
      appId: 'app-1',
      addToast: spies.addToast,
      bridgeChatMessages,
      bridgeChatOpen,
      bridgeF2FCustomLangA: '', bridgeF2FCustomLangB: '', bridgeF2FLang: 'Spanish',
      bridgeF2FListening: null, bridgeF2FTeacherLang: 'English', bridgeF2FTranslating: false,
      bridgeHistory, bridgeHistoryOpen, bridgeOverrideGroups, bridgeSendOpen, bridgeSending,
      callGemini: spies.callGemini,
      callGeminiImageEdit: undefined,
      db: {},
      deleteField: () => ({ __deleted: true }),
      doc: (...parts) => ({ parts }),
      generatedContent: null,
      gradeLevel: '5th Grade',
      handleAudio: vi.fn(),
      isTeacherMode: true,
      leveledTextLanguage: 'English',
      rosterKey: { groups: overrides.groups === undefined ? GROUPS : overrides.groups },
      setBridgeChatMessages,
      setBridgeChatOpen: (v) => { spies.setBridgeChatOpen(v); setChatOpen(v); },
      setBridgeF2FCustomLangA: () => {}, setBridgeF2FCustomLangB: () => {}, setBridgeF2FLang: () => {},
      setBridgeF2FListening: () => {}, setBridgeF2FTeacherLang: () => {}, setBridgeF2FTranslating: () => {},
      setBridgeHistory: (v) => { spies.setBridgeHistory(v); setHistory(v); },
      setBridgeHistoryOpen,
      setBridgeMessage: spies.setBridgeMessage,
      setBridgeOverrideGroups,
      setBridgeSendOpen: (v) => { spies.setBridgeSendOpen(v); setOpen(v); },
      setBridgeSending,
      setBridgeTermsSaved: () => {},
      t: () => '',
      theme: 'light',
      updateDoc: vi.fn(async () => {}),
      user: { uid: 'teacher-1' },
      warnLog: () => {},
    });
  }
  return { Harness, spies };
}

async function mount(overrides) {
  const harness = makeHarness(overrides);
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => { root.render(React.createElement(harness.Harness)); await Promise.resolve(); });
  return harness.spies;
}

async function setValue(el, value, eventName) {
  const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype
    : el.tagName === 'SELECT' ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event(eventName || (el.tagName === 'SELECT' ? 'change' : 'input'), { bubbles: true }));
    await Promise.resolve();
  });
}

async function click(el) {
  await act(async () => { el.click(); for (let i = 0; i < 8; i++) await Promise.resolve(); });
}

async function typeAndSend(text = 'Photosynthesis') {
  await setValue(host.querySelector('#bridge-send-textarea'), text);
  await click(host.querySelector('#bridge-send-button'));
}

describe('Bridge send: honest delivery status', () => {
  it('reports a failed live-session write as NOT sent (no success toast, dialog stays open)', async () => {
    window.__alloWriteToSession = vi.fn(async () => { throw new Error('network down'); });
    const spies = await mount();
    await typeAndSend();
    const status = host.querySelector('[role="status"][aria-live]#bridge-delivery-status');
    expect(status).not.toBeNull();
    expect(status.getAttribute('data-bridge-delivery')).toBe('failed');
    expect(status.textContent).toContain('NOT sent to students');
    expect(status.textContent).toContain('could not be updated');
    expect(spies.addToast.mock.calls.some(([, kind]) => kind === 'success')).toBe(false);
    expect(spies.addToast).toHaveBeenCalledWith(expect.stringContaining('NOT sent'), 'error');
    expect(spies.setBridgeSendOpen).not.toHaveBeenCalledWith(false);
  });

  it('fails closed and says so when the privacy gate is missing', async () => {
    const spies = await mount();
    await typeAndSend();
    const status = host.querySelector('#bridge-delivery-status');
    expect(status.getAttribute('data-bridge-delivery')).toBe('failed');
    expect(status.textContent).toContain('privacy safeguard');
    expect(spies.addToast.mock.calls.some(([, kind]) => kind === 'success')).toBe(false);
  });

  it('Retry re-sends the same generated payload without calling the AI again', async () => {
    let attempts = 0;
    window.__alloWriteToSession = vi.fn(async () => { attempts += 1; if (attempts === 1) throw new Error('offline'); });
    const spies = await mount();
    await typeAndSend('Water cycle');
    expect(spies.callGemini).toHaveBeenCalledTimes(1);
    const retry = host.querySelector('#bridge-retry-send-button');
    expect(retry).not.toBeNull();
    await click(retry);
    expect(spies.callGemini).toHaveBeenCalledTimes(1);
    expect(window.__alloWriteToSession).toHaveBeenCalledTimes(2);
    const [first, second] = window.__alloWriteToSession.mock.calls.map(([, data]) => data.bridgePayload);
    expect(second.text).toBe('Water cycle');
    expect(second.text).toBe(first.text);
    expect(second.mode).toBe(first.mode);
    expect(host.querySelector('#bridge-delivery-status').getAttribute('data-bridge-delivery')).toBe('sent');
    expect(host.querySelector('#bridge-delivery-status').textContent).toContain('Sent to the live session');
  });

  it('says a message with no live session is shown here only, and a real send says sent', async () => {
    const spies = await mount({ activeSessionCode: '' });
    await typeAndSend();
    expect(spies.addToast).toHaveBeenCalledWith(expect.stringContaining('No live session is running'), 'success');
    expect(spies.setBridgeSendOpen).toHaveBeenCalledWith(false);
  });
});

describe('Bridge send: settings are controlled state', () => {
  it('updates the Language Blast Preview when the target group changes', async () => {
    await mount();
    const card = (id) => host.querySelector(`[data-bridge-blast-group="${id}"]`) || [...host.querySelectorAll('div')].find((d) => d.firstChild && d.firstChild.textContent === (id === 'g1' ? 'Sunflowers' : 'Oaks') && d.style.minWidth === '110px');
    expect(card('g1').style.opacity).toBe('1');
    await setValue(host.querySelector('#bridge-target-selector'), 'g2');
    expect(card('g1').style.opacity).toBe('0.55');
    expect(card('g2').style.opacity).toBe('1');
  });

  it('under group settings disables language/level and asks the AI for what the target group will get', async () => {
    window.__alloWriteToSession = vi.fn(async () => {});
    const spies = await mount();
    const lang = host.querySelector('#bridge-language-selector');
    const grade = host.querySelector('#bridge-grade-selector');
    expect(lang.disabled).toBe(true);
    expect(grade.disabled).toBe(true);
    expect(host.textContent).toContain('Each group uses its own language and reading level');
    await setValue(host.querySelector('#bridge-target-selector'), 'g2');
    await typeAndSend();
    const prompt = spies.callGemini.mock.calls[0][0];
    expect(prompt).toContain('Somali');
    expect(prompt).toContain('7th Grade');
    const payload = window.__alloWriteToSession.mock.calls[0][1].bridgePayload;
    expect(payload.targetGroup).toBe('g2');
    expect(payload.overrideLang).toBeNull();
    expect(payload.overrideGrade).toBeNull();
  });

  it('with "Choose language and level" enables the dropdowns and delivers the choice as an override', async () => {
    window.__alloWriteToSession = vi.fn(async () => {});
    const spies = await mount();
    const radios = host.querySelectorAll('input[type="radio"][name="bridge-settings-source"]');
    expect(radios).toHaveLength(2);
    await click(radios[1]);
    const lang = host.querySelector('#bridge-language-selector');
    expect(lang.disabled).toBe(false);
    await setValue(lang, 'French');
    await typeAndSend();
    expect(spies.callGemini.mock.calls[0][0]).toContain('French');
    const payload = window.__alloWriteToSession.mock.calls[0][1].bridgePayload;
    expect(payload.overrideLang).toBe('French');
  });
});

describe('Bridge send: Live Chat is its own entry point', () => {
  it('offers face-to-face as a separate button, not a generation mode', async () => {
    const spies = await mount();
    expect(host.querySelector('[data-bridge-mode="livechat"]')).toBeNull();
    expect(host.querySelectorAll('[data-bridge-mode]')).toHaveLength(4);
    const f2f = host.querySelector('#bridge-f2f-open-button');
    expect(f2f).not.toBeNull();
    expect(f2f.textContent).toContain('Face-to-face conversation');
    expect(f2f.getAttribute('aria-expanded')).toBe('false');
    await click(f2f);
    expect(spies.setBridgeChatOpen).toHaveBeenCalledWith(true);
    expect(host.querySelector('#bridge-f2f-a-input')).not.toBeNull();
  });
});

describe('Bridge send: Clear history', () => {
  const HISTORY = [
    { english: 'One', translated: 'Uno', language: 'Spanish', mode: 'explain', originalPrompt: 'first', timestamp: 1 },
    { english: 'Two', translated: 'Dos', language: 'Spanish', mode: 'simplify', originalPrompt: 'second', timestamp: 2 },
  ];

  it('asks for confirmation, then offers Undo that restores the cleared messages', async () => {
    const spies = await mount({ bridgeHistory: HISTORY, bridgeHistoryOpen: true });
    const clearBtn = [...host.querySelectorAll('button')].find((b) => /Clear History/i.test(b.textContent));
    await click(clearBtn);
    expect(spies.setBridgeHistory).not.toHaveBeenCalled();
    const confirm = host.querySelector('#bridge-clear-history-confirm');
    expect(confirm).not.toBeNull();
    await click(confirm);
    expect(spies.setBridgeHistory).toHaveBeenLastCalledWith([]);
    const undo = host.querySelector('#bridge-history-undo-button');
    expect(undo).not.toBeNull();
    await click(undo);
    expect(host.textContent).toContain('Message History (2)');
    expect(host.querySelector('#bridge-history-undo-button')).toBeNull();
  });

  it('history rows are not fake click targets', async () => {
    await mount({ bridgeHistory: HISTORY, bridgeHistoryOpen: true });
    const rows = host.querySelectorAll('[data-bridge-history-row]');
    expect(rows).toHaveLength(2);
    for (const row of rows) expect(row.style.cursor).not.toBe('pointer');
  });
});

// Follow-up (2026-11-29): Audio-First Delivery reaches students; attached images are delivered.
const SMALL_IMAGE = 'data:image/png;base64,aW1hZ2U=';
const HUGE_IMAGE = 'data:image/png;base64,' + 'A'.repeat(300 * 1024);
const ANTI_PATH = process.env.BRIDGE_ANTI_CANDIDATE || resolve(process.cwd(), 'AlloFlowANTI.txt');

function stubFileReader(result) {
  vi.stubGlobal('FileReader', class { readAsDataURL() { this.onload({ target: { result } }); } });
}
async function attachFile(name = 'class.png') {
  const input = host.querySelector('#bridge-image-file-input');
  Object.defineProperty(input, 'files', { configurable: true, value: [new File(['x'], name, { type: 'image/png' })] });
  await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })); });
}
const lastPayload = () => window.__alloWriteToSession.mock.calls.at(-1)[1].bridgePayload;

describe('Bridge send: Audio-First flag and attached image travel in the payload', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    if (window.AlloModules) delete window.AlloModules.UtilsPure;
  });

  it('sends autoplay true only when Audio-First Delivery is on', async () => {
    window.__alloWriteToSession = vi.fn(async () => {});
    await mount();
    await typeAndSend('First');
    expect(lastPayload().autoplay).toBe(false);
    await act(async () => { root.unmount(); });
    root = null;
    host.remove();
    await mount();
    await click(host.querySelector('#bridge-autoplay-toggle'));
    await typeAndSend('Second');
    expect(lastPayload().autoplay).toBe(true);
  });

  it('includes a small attached image as-is', async () => {
    window.__alloWriteToSession = vi.fn(async () => {});
    stubFileReader(SMALL_IMAGE);
    await mount();
    await attachFile();
    await typeAndSend();
    expect(lastPayload().imageUrl).toBe(SMALL_IMAGE);
  });

  it('downscales an oversize image with the app optimizer before sending', async () => {
    window.__alloWriteToSession = vi.fn(async () => {});
    stubFileReader(HUGE_IMAGE);
    const optimizeImage = vi.fn(async () => 'data:image/jpeg;base64,c21hbGw=');
    window.AlloModules.UtilsPure = { optimizeImage };
    const spies = await mount();
    await attachFile();
    await typeAndSend();
    expect(optimizeImage).toHaveBeenCalledWith(HUGE_IMAGE, 800, 0.8);
    expect(lastPayload().imageUrl).toBe('data:image/jpeg;base64,c21hbGw=');
    expect(spies.addToast.mock.calls.some(([m]) => /too large/.test(m))).toBe(false);
  });

  it('drops an image that cannot be made small enough and tells the teacher', async () => {
    window.__alloWriteToSession = vi.fn(async () => {});
    stubFileReader(HUGE_IMAGE);
    window.AlloModules.UtilsPure = { optimizeImage: vi.fn(async (s) => s) };
    const spies = await mount();
    await attachFile();
    await typeAndSend();
    expect(lastPayload().imageUrl).toBeNull();
    expect(lastPayload().text).toBe('Photosynthesis');
    expect(spies.addToast).toHaveBeenCalledWith(expect.stringContaining('too large to send'), 'warning');
  });

  it('ANTI hands the flag and the teacher image to the student modal (success and fallback paths)', () => {
    const anti = withLiveRouting(readFileSync(ANTI_PATH, 'utf8'));
    expect(anti.split('teacherImageUrl: bp.imageUrl || null,').length - 1).toBe(2);
    expect(anti.split('autoplay: bp.autoplay === true,').length - 1).toBe(2);
  });
});

describe('Bridge receive: autoplay on student devices and the teacher image', () => {
  let BridgeMessageModal;
  beforeAll(() => { BridgeMessageModal = window.AlloModules.BridgeMessageModal; });
  afterEach(() => {
    delete navigator.userActivation;
    delete window.__alloGlobalMuted;
  });

  async function mountReceive(message, extra = {}) {
    const handleAudio = extra.handleAudio || vi.fn(async () => {});
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(BridgeMessageModal, {
        addToast: () => {}, bridgeActiveLanguage: 'en', bridgeKaraokeIndex: -1,
        bridgeMessage: { english: 'Plants make food.', translated: 'Las plantas hacen comida.', language: 'Spanish', languageName: 'Spanish', terms: [], timestamp: Date.now(), ...message },
        bridgeProjectionMode: false, bridgeTermsSaved: [], bridgeTtsPlaying: false,
        handleAudio, isTeacherMode: !!extra.isTeacherMode, sessionData: {},
        setBridgeActiveLanguage: () => {}, setBridgeKaraokeIndex: () => {}, setBridgeMessage: () => {},
        setBridgeProjectionMode: () => {}, setBridgeTermsSaved: () => {}, setBridgeTtsPlaying: () => {},
        t: () => '', theme: 'light', warnLog: () => {},
      }));
    });
    return handleAudio;
  }
  async function unmountReceive() {
    await act(async () => { root.unmount(); });
    root = null;
    host.remove();
  }
  const wait = (ms) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });

  it('reads a flagged message aloud on arrival (English, then the translation)', async () => {
    const handleAudio = await mountReceive({ autoplay: true });
    await wait(450);
    expect(handleAudio).toHaveBeenCalledWith('Plants make food.', 'bridge-en', 0, false, 'English');
    expect(handleAudio).toHaveBeenCalledWith('Las plantas hacen comida.', 'bridge-translated', 0, false, 'Spanish');
    expect(host.querySelector('#bridge-autoplay-play-button')).toBeNull();
  });

  it('stays silent for unflagged or older payloads, on the teacher device, and when muted', async () => {
    let handleAudio = await mountReceive({});
    await wait(450);
    expect(handleAudio).not.toHaveBeenCalled();
    await unmountReceive();
    handleAudio = await mountReceive({ autoplay: true }, { isTeacherMode: true });
    await wait(450);
    expect(handleAudio).not.toHaveBeenCalled();
    await unmountReceive();
    window.__alloGlobalMuted = true;
    handleAudio = await mountReceive({ autoplay: true });
    await wait(450);
    expect(handleAudio).not.toHaveBeenCalled();
    expect(host.querySelector('#bridge-autoplay-play-button')).toBeNull();
  });

  it('falls back to a focused Play message button when the browser blocks autoplay', async () => {
    Object.defineProperty(navigator, 'userActivation', { configurable: true, value: { hasBeenActive: false } });
    const handleAudio = await mountReceive({ autoplay: true });
    await wait(450);
    expect(handleAudio).not.toHaveBeenCalled();
    const btn = host.querySelector('#bridge-autoplay-play-button');
    expect(btn).not.toBeNull();
    expect(btn.closest('[role="status"][aria-live="polite"]')).not.toBeNull();
    expect(document.activeElement).toBe(btn);
    await click(btn);
    await wait(50);
    expect(handleAudio).toHaveBeenCalledWith('Plants make food.', 'bridge-en', 0, false, 'English');
    expect(host.querySelector('#bridge-autoplay-play-button')).toBeNull();
  });

  it('also falls back when playback is refused with NotAllowedError, without throwing', async () => {
    const blockedErr = Object.assign(new Error('blocked'), { name: 'NotAllowedError' });
    const handleAudio = vi.fn(async () => { throw blockedErr; });
    await mountReceive({ autoplay: true }, { handleAudio });
    await wait(450);
    expect(handleAudio).toHaveBeenCalledTimes(1);
    expect(host.querySelector('#bridge-autoplay-play-button')).not.toBeNull();
  });

  it('shows the teacher image with translated alt text', async () => {
    await mountReceive({ teacherImageUrl: SMALL_IMAGE });
    const img = host.querySelector('[data-bridge-teacher-image] img');
    expect(img).not.toBeNull();
    expect(img.getAttribute('src')).toBe(SMALL_IMAGE);
    expect(img.getAttribute('alt')).toBe('Image from your teacher');
  });
});

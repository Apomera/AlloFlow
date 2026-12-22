import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Gemini Canvas hands the app Google's own managed Firebase project. Its rules
// refuse a student device that is not already inside Canvas, but the TEACHER is
// inside Canvas, so the session write succeeds and a standard-backend QR used to
// render perfectly — then dead-end at scan time with permission-denied
// (verified on a real phone, 2026-07-09). These tests pin the guard behaviourally:
// mount the real compiled module and assert which panel comes out, so a future
// refactor that keeps the guard's source string but drops its effect still fails.

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
let React;
let ReactDOMClient;
let act;
let SessionModal;
let root;
let host;
let sanitizeSvgGraph;
let makeQrSvg;

const t = (key) => key;

const QR_PANEL_HEADINGS = ['Student QR join', 'Class Mailbox QR join'];
const GUARD_HEADING = 'Scanned QR will not work from this backend';

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_session_modal_module.js');
  SessionModal = window.AlloModules.SessionModal.SessionModal;

  const anti = readFileSync('AlloFlowANTI.txt', 'utf8');
  const policy = sliceBetween(anti, 'const _alloStaticSvgPolicy =', 'const _ALLO_UNSAFE_TAGS =', { file: 'AlloFlowANTI.txt' });
  sanitizeSvgGraph = new Function(policy + '\nreturn sanitizeSvgGraph;')();
  const qrcode = require('../qrcode.js');
  makeQrSvg = async (joinUrl, title) => {
    const qr = qrcode(0, 'M');
    qr.addData(joinUrl);
    qr.make();
    return qr.createSvgTag({ cellSize: 5, margin: 20, scalable: true, title });
  };
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  host?.remove();
  host = null;
  delete window._isCanvasEnv;
  delete window.__alloBuildShareUrl;
  delete window.__alloMakeQrSvg;
  delete window.sanitizeSvgGraph;
  window.__alloFocusTrapStack = [];
});

async function renderModal({
  isCanvasEnv, isMailboxSession = false, mailboxJoinUrl = '',
  generateQr = async () => '<svg role="img"></svg>',
}) {
  window._isCanvasEnv = isCanvasEnv;
  window.__alloBuildShareUrl = (params) =>
    'https://alloflow-cdn.pages.dev/app/?allo_join=' + params.allo_join;
  window.__alloMakeQrSvg = generateQr;

  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);

  await act(async () => {
    root.render(React.createElement(SessionModal, {
      activeSessionAppId: 'host-app',
      activeSessionCode: 'ABCDE',
      addToast: vi.fn(),
      appId: 'teacher-device',
      copyToClipboard: vi.fn(),
      db: null,
      deleteDoc: vi.fn(),
      doc: vi.fn(),
      handleSetShowGroupModalToTrue: vi.fn(),
      handleSetShowSessionModalToFalse: vi.fn(),
      isMailboxSession,
      mailboxJoinUrl,
      sessionData: { mode: 'sync', joinUrls: [] },
      setActiveSessionCode: vi.fn(),
      setConfirmDialog: vi.fn(),
      setSessionData: vi.fn(),
      setShowSessionModal: vi.fn(),
      t,
      toggleSessionMode: vi.fn(),
      warnLog: vi.fn(),
    }));
    await Promise.resolve();
  });

  return host.textContent || '';
}

const hasQrPanel = (text) => QR_PANEL_HEADINGS.some((heading) => text.includes(heading));

describe('Live session modal — Canvas-managed backend QR guard', () => {
  it('withholds the student QR on Canvas and names the two paths that actually work', async () => {
    const text = await renderModal({ isCanvasEnv: true });

    expect(hasQrPanel(text)).toBe(false);
    expect(text).toContain(GUARD_HEADING);
    // The replacement must be actionable, not just a refusal.
    expect(text).toContain('Live Class Share (Direct P2P)');
    expect(text).toContain('Class Mailbox QR session');
    expect(text).toContain('Canvas link');
    // The generic "not configured as a student join path" panel would be wrong
    // here — the host IS configured; the backend is the problem.
    expect(text).not.toContain('This host is not configured as a student join path');
    // Projection mode would project an empty panel now that the QR is withheld.
    expect(host.querySelector('[aria-label="Open projection mode"]')).toBeNull();
    // The link stays reachable for troubleshooting, behind a disclosure.
    expect(host.querySelector('[data-session-connection-help]').textContent).toContain('student Wi-Fi');
    const disclosure = host.querySelector('details[data-standard-join-troubleshooting]');
    expect(disclosure).toBeTruthy();
    expect(disclosure.querySelector('input')?.value).toContain('allo_join=ABCDE');
  });

  it('renders the generated Mailbox QR on Canvas in the modal and projection mode', async () => {
    window.sanitizeSvgGraph = sanitizeSvgGraph;
    const text = await renderModal({
      isCanvasEnv: true,
      isMailboxSession: true,
      mailboxJoinUrl: 'https://alloflow-cdn.pages.dev/app/?allo_mb=abc',
      generateQr: makeQrSvg,
    });

    expect(text).toContain('Class Mailbox QR join');
    expect(text).not.toContain(GUARD_HEADING);
    expect(text).toContain('QR code ready');
    const qrSelector = '[aria-label="AlloFlow student join QR"] svg path';
    const path = host.querySelector(qrSelector)?.getAttribute('d');
    expect(path).toBeTruthy();

    act(() => host.querySelector('[aria-label="Open projection mode"]').click());
    expect(host.querySelector('[aria-label="Exit projection mode"]')).toBeTruthy();
    expect(host.querySelector(qrSelector)?.getAttribute('d')).toBe(path);
  });

  it('rejects disallowed SVG markup even with the QR generator version attribute', async () => {
    window.sanitizeSvgGraph = sanitizeSvgGraph;
    const text = await renderModal({
      isCanvasEnv: true,
      isMailboxSession: true,
      mailboxJoinUrl: 'https://alloflow-cdn.pages.dev/app/?allo_mb=abc',
      generateQr: async () => '<svg version="1.1"><foreignObject></foreignObject></svg>',
    });

    expect(text).toContain('QR unavailable');
    expect(host.querySelector('[aria-label="AlloFlow student join QR"]')).toBeNull();
    expect(host.querySelector('button[data-session-copy="join"]')).toBeTruthy();
  });

  it('leaves the standard QR alone off Canvas, where the backend does accept students', async () => {
    const text = await renderModal({ isCanvasEnv: false });

    expect(text).toContain('Student QR join');
    expect(text).not.toContain(GUARD_HEADING);
    expect(host.querySelector('[aria-label="Open projection mode"]')).toBeTruthy();
  });

  it('explains Canvas-to-Canvas vs school-server Standard live sessions clearly in SessionStartOptionsView', async () => {
    loadAlloModule('view_cold_path_screens_module.js');
    const SessionStartOptionsView = window.AlloModules.SessionStartOptionsView;
    const renderChooser = (isCanvasEnv, options = {}) => {
      window._isCanvasEnv = isCanvasEnv;
      if (root) { act(() => root.unmount()); root = null; }
      host?.remove();
      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      act(() => {
        root.render(React.createElement(SessionStartOptionsView, {
          X: () => null,
          onOpenLiveShare: vi.fn(),
          onOpenShareLater: vi.fn(),
          setMbPanelOpen: vi.fn(),
          setShowLiveLessonPrep: vi.fn(),
          setShowSessionStartOptions: vi.fn(),
          startClassSession: vi.fn(),
          t,
          ...options,
        }));
      });
      return host.textContent || '';
    };

    const canvasText = renderChooser(true);
    expect(canvasText).toContain('Share to students by QR');
    expect(canvasText).toContain('Live Class Share');
    expect(host.querySelector('[data-session-start-other-ways]')).toBeTruthy();
    expect(host.querySelector('[data-session-start-other-ways]')?.hasAttribute('open')).toBe(false);
    expect(canvasText).toContain('Live inside Gemini Canvas');
    expect(canvasText).toContain('Canvas · Full Live');
    expect(canvasText).toContain('open AlloFlow in Gemini Canvas using the 5-letter class code');
    expect(canvasText).toContain('Class Mailbox QR session');
    expect(canvasText).not.toContain('My school has its own server');

    const nonCanvasText = renderChooser(false);
    expect(nonCanvasText).toContain('School server or local network');
    expect(nonCanvasText).toContain('configured backend or the Desktop app');
    const standard = () => host.querySelector('[data-session-start-standard]');
    const mailbox = () => host.querySelector('[data-session-start-mailbox]');
    const openMailbox = vi.fn(), start = vi.fn(), share = vi.fn();
    renderChooser(false, { standardRoute: 'firebase', mailboxKind: 'lite', startClassSession: start, setMbPanelOpen: openMailbox, onOpenLiveShare: share });
    expect(standard().textContent).toContain('Firebase');
    expect(standard().closest('details')).toBeNull();
    expect(mailbox().closest('details')).toBeNull();
    expect(mailbox().textContent).toContain('Lite saved');
    expect(mailbox().textContent).toContain('Full Mailbox');
    expect(host.querySelector('[data-session-connection-guide]').textContent).toContain('TURN');
    act(() => mailbox().click());
    expect(openMailbox).toHaveBeenCalledWith(true);
    expect(start).not.toHaveBeenCalled();
    act(() => host.querySelector('[data-session-start-live-share]').click());
    expect(share).toHaveBeenCalledOnce();
    act(() => standard().click());
    expect(start).toHaveBeenCalledOnce();
    renderChooser(false, { standardRoute: 'lan', mailboxKind: 'full' });
    expect(standard().textContent).toContain('Desktop LAN');
    expect(standard().textContent).toContain('PIN');
    expect(mailbox().textContent).toContain('Full saved');
    renderChooser(false, { standardRoute: 'unavailable', startClassSession: start });
    expect(standard().disabled).toBe(true);
    expect(standard().textContent).toContain('Setup needed');
    expect(mailbox().disabled).toBe(false);
    renderChooser(false, { standardRoute: 'firebase', hasLesson: false });
    expect(standard().textContent).toContain('Create or open a lesson');
    expect(standard().disabled).toBe(true);
    const key = 'alloflow_live_session_config';
    const saved = sessionStorage.getItem(key);
    try {
      for (const [mode, text] of [['local-preview', 'Students cannot join'], ['district-server', 'planned'], ['schoolbox-lan', 'LAN setup needed']]) {
        sessionStorage.setItem(key, JSON.stringify({ mode }));
        renderChooser(false, { desktopSession: true, standardRoute: 'unavailable' });
        expect(standard().textContent).toContain(text);
      }
    } finally {
      if (saved === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, saved);
    }
  });
});

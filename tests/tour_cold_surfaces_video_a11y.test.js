import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let SpotlightTourView;
let HelpModeBanner;
let AiBackendSettingsView;
let LmsAuditBannerView;
let ReadThisPagePanelView;
let VideoLibraryOverlay;
let container;
let root;
let origDir;
let origCallTTS;

const DummyIcon = (props) => React.createElement('svg', { 'aria-hidden': 'true', width: props?.size || 16, height: props?.size || 16 });
const t = (_k, o) => (typeof o === 'object' && o && o.defaultValue) || '';

function fireKey(target, key, opts = {}) {
  const ev = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...opts });
  target.dispatchEvent(ev);
  return ev;
}

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  if (!window.requestAnimationFrame) window.requestAnimationFrame = () => 0;
  if (!window.cancelAnimationFrame) window.cancelAnimationFrame = () => {};
  origDir = document.documentElement.dir;
  origCallTTS = window.callTTS;

  loadAlloModule('view_spotlight_tour_module.js');
  loadAlloModule('view_cold_path_surfaces_module.js');
  loadAlloModule('view_video_library_module.js');

  SpotlightTourView = window.AlloModules.SpotlightTourView;
  HelpModeBanner = window.AlloModules.TourRuntime.HelpModeBanner;
  AiBackendSettingsView = window.AlloModules.AiBackendSettingsView;
  LmsAuditBannerView = window.AlloModules.LmsAuditBannerView;
  ReadThisPagePanelView = window.AlloModules.ReadThisPagePanelView;
  VideoLibraryOverlay = window.AlloModules.VideoLibrary.VideoLibraryOverlay;
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  if (container) {
    container.remove();
    container = null;
  }
  document.documentElement.dir = origDir || '';
  if (origCallTTS === undefined) delete window.callTTS;
  else window.callTTS = origCallTTS;
  delete window.AlloModules.ModelDiagnosticsSection;
  vi.restoreAllMocks();
});

function mountHost() {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = ReactDOMClient.createRoot(container);
}

describe('Round 24: SpotlightTour, ColdPathSurfaces, and VideoLibrary a11y', () => {
  it('supports RTL header action arrow roving in SpotlightTourView and RTL/Escape in HelpModeBanner', async () => {
    window.callTTS = vi.fn(() => Promise.resolve(null));
    document.documentElement.dir = 'rtl';
    mountHost();
    const onOpenInTour = vi.fn();
    const onExit = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          React.Fragment,
          null,
          React.createElement(SpotlightTourView, {
            t,
            debugLog: vi.fn(),
            tourRect: { top: 100, left: 120, right: 200, bottom: 140, width: 80, height: 40 },
            spotlightMessage: { title: 'Spotlight Help', text: 'Helpful line one.' },
            spotlightOpenTimeRef: { current: 0 },
            setIsSpotlightMode: vi.fn(),
            setSpotlightMessage: vi.fn(),
            onOpenInTour,
          }),
          React.createElement(HelpModeBanner, {
            t,
            theme: 'light',
            setIsHelpMode: vi.fn(),
            setSpotlightMessage: vi.fn(),
            isTeacherMode: true,
            isIndependentMode: false,
            setCustomTourSteps: vi.fn(),
            setTourSection: vi.fn(),
            setTourStep: vi.fn(),
            tourResumeStep: 0,
            setRunTour: vi.fn(),
            onExit,
          })
        )
      );
    });

    const spotActions = container.querySelector('[data-spotlight-actions="true"]');
    const spotBtns = Array.from(spotActions.querySelectorAll('button'));
    expect(spotBtns.length).toBeGreaterThanOrEqual(2);
    spotBtns[0].focus();
    await act(async () => { fireKey(spotBtns[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(spotBtns[1]);
    await act(async () => { fireKey(spotBtns[1], 'ArrowRight'); });
    expect(document.activeElement).toBe(spotBtns[0]);

    const openTourBtn = container.querySelector('[data-spotlight-open-tour="true"]');
    expect(openTourBtn.innerHTML).toContain('rtl:rotate-180');
    expect(container.querySelector('#spotlight-message-panel').innerHTML).toContain('ms-auto');

    const bannerActions = container.querySelector('[data-help-banner-actions="true"]');
    const bannerBtns = Array.from(bannerActions.querySelectorAll('button'));
    expect(bannerBtns).toHaveLength(2);
    expect(bannerBtns[0].className).toContain('motion-reduce:transition-none');
    expect(bannerBtns[1].className).toContain('motion-reduce:transition-none');
    bannerBtns[0].focus();
    await act(async () => { fireKey(bannerBtns[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(bannerBtns[1]);
    await act(async () => { fireKey(bannerBtns[1], 'Escape'); });
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it('supports layered Escape in AiBackendSettingsView, RTL arrows in LmsAuditBannerView, and keyboard nav + Escape in ReadThisPagePanelView', async () => {
    document.documentElement.dir = 'rtl';
    window.AlloModules.ModelDiagnosticsSection = () =>
      React.createElement(
        'details',
        { open: true, 'data-test-diag-details': 'true' },
        React.createElement('summary', null, 'Diagnostics Details'),
        React.createElement('button', { type: 'button', 'data-test-diag-inner': 'true' }, 'Run check')
      );

    mountHost();
    const setShowAIBackendModal = vi.fn();
    const closeReadThisPage = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          React.Fragment,
          null,
          React.createElement(AiBackendSettingsView, {
            GEMINI_MODELS: {},
            Settings: DummyIcon,
            X: DummyIcon,
            _isCanvasEnv: true,
            openCanvasRecoveryManager: vi.fn(),
            setShowAIBackendModal,
            t,
          }),
          React.createElement(LmsAuditBannerView, {
            addToast: vi.fn(),
            isPdfDocumentIntakeCurrent: () => true,
            lmsAuditFetchControllerRef: { current: null },
            lmsAuditUrls: ['https://example.edu/files/a.pdf', 'https://example.edu/files/b.pdf'],
            setGenerationStep: vi.fn(),
            setIsExtracting: vi.fn(),
            setLmsAuditUrls: vi.fn(),
            setPdfAuditResult: vi.fn(),
            setPendingPdfBase64: vi.fn(),
            setPendingPdfFile: vi.fn(),
            startNewPdfAudit: vi.fn(),
            t,
          }),
          React.createElement(ReadThisPagePanelView, {
            Ear: DummyIcon,
            _readThisPageItemAt: vi.fn(),
            closeReadThisPage,
            focusNarrationEnabled: false,
            getReadableContent: () => [
              { type: 'heading', text: 'First heading' },
              { type: 'text', text: 'Second paragraph' },
              { type: 'question', text: 'Third question' },
            ],
            readAllReadThisPage: vi.fn(),
            rtpCurrentIndex: 0,
            rtpPanelRef: { current: null },
            rtpPlaybackState: 'idle',
            setFocusNarrationEnabled: vi.fn(),
            stopReadThisPage: vi.fn(),
            t,
            theme: 'dark',
          })
        )
      );
    });
    // Flush _useColdSurfaceDialogLock's setTimeout(..., 0) autofocus timer
    await act(async () => { await new Promise((r) => setTimeout(r, 15)); });

    const diagDetails = container.querySelector('[data-test-diag-details="true"]');
    const diagSummary = diagDetails.querySelector('summary');
    const diagInnerBtn = diagDetails.querySelector('[data-test-diag-inner="true"]');
    expect(diagDetails.open).toBe(true);
    diagInnerBtn.focus();

    // First Escape collapses inner details and returns focus to its summary without closing modal
    await act(async () => { fireKey(diagInnerBtn, 'Escape'); });
    expect(diagDetails.open).toBe(false);
    expect(document.activeElement).toBe(diagSummary);
    expect(setShowAIBackendModal).not.toHaveBeenCalled();

    // Second Escape closes AiBackendSettingsView
    await act(async () => { fireKey(diagSummary, 'Escape'); });
    expect(setShowAIBackendModal).toHaveBeenCalledWith(false);

    // LmsAuditBannerView RTL arrow roving across queued documents
    const lmsBtns = Array.from(container.querySelectorAll('[data-lms-audit-list="true"] button'));
    expect(lmsBtns).toHaveLength(2);
    lmsBtns[0].focus();
    await act(async () => { fireKey(lmsBtns[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(lmsBtns[1]);

    // ReadThisPagePanelView RTL header toolbar arrows + vertical item list arrows + Escape close
    const rtpControls = Array.from(container.querySelectorAll('[data-rtp-controls="true"] button'));
    expect(rtpControls).toHaveLength(4);
    rtpControls[0].focus();
    await act(async () => { fireKey(rtpControls[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(rtpControls[1]);
    await act(async () => { fireKey(rtpControls[1], 'End'); });
    expect(document.activeElement).toBe(rtpControls[3]);

    const rtpItems = Array.from(container.querySelectorAll('[data-rtp-list="true"] [data-rtp-idx]'));
    expect(rtpItems).toHaveLength(3);
    rtpItems[0].focus();
    await act(async () => { fireKey(rtpItems[0], 'ArrowDown'); });
    expect(document.activeElement).toBe(rtpItems[1]);
    await act(async () => { fireKey(rtpItems[1], 'End'); });
    expect(document.activeElement).toBe(rtpItems[2]);
    await act(async () => { fireKey(rtpItems[2], 'Home'); });
    expect(document.activeElement).toBe(rtpItems[0]);

    await act(async () => { fireKey(rtpItems[0], 'Escape'); });
    expect(closeReadThisPage).toHaveBeenCalledTimes(1);
  });

  it('supports layered transcript Escape and RTL skip/speed arrow roving in VideoLibraryOverlay', async () => {
    document.documentElement.dir = 'rtl';
    mountHost();
    const onClose = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(VideoLibraryOverlay, {
          onClose,
          t,
          icons: { X: DummyIcon, MonitorPlay: DummyIcon, PlayCircle: DummyIcon, AlertTriangle: DummyIcon, ExternalLink: DummyIcon },
        })
      );
    });

    const skipBtns = Array.from(container.querySelectorAll('[data-video-library-skip-group="true"] button'));
    expect(skipBtns).toHaveLength(2);
    skipBtns[0].focus();
    await act(async () => { fireKey(skipBtns[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(skipBtns[1]);

    const speedBtns = Array.from(container.querySelectorAll('[data-video-library-speed-group="true"] button'));
    expect(speedBtns).toHaveLength(4);
    speedBtns[0].focus();
    await act(async () => { fireKey(speedBtns[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(speedBtns[1]);
    await act(async () => { fireKey(speedBtns[1], 'End'); });
    expect(document.activeElement).toBe(speedBtns[3]);

    // Open transcript details, move focus inside, and verify layered Escape collapses it first
    const transcriptDetails = container.querySelector('[data-help-key="video_library_transcript"]');
    expect(transcriptDetails).toBeTruthy();
    expect(transcriptDetails.querySelector('ol').className).toContain('ps-5');
    transcriptDetails.open = true;
    const summary = transcriptDetails.querySelector('summary');
    const copyBtn = transcriptDetails.querySelector('[data-video-library-copy="true"]');
    copyBtn.focus();

    await act(async () => { fireKey(copyBtn, 'Escape'); });
    expect(transcriptDetails.open).toBe(false);
    expect(document.activeElement).toBe(summary);
    expect(onClose).not.toHaveBeenCalled();

    // Second Escape closes the modal
    await act(async () => { fireKey(summary, 'Escape'); });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

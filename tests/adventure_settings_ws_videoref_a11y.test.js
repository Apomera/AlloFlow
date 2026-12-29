import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { transformSync } from '@babel/core';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let AdventureSetupFields;
let WordSoundsPreviewView;
let VideoRefPlayerOverlay;
let container;
let root;
let origDir;
let origSpeech;

const IconStub = (props) => React.createElement('svg', { 'aria-hidden': 'true', width: props?.size || 16, height: props?.size || 16 });
const t = () => '';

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
  origDir = document.documentElement.dir;
  origSpeech = window.AlloSpeechPlayer;

  window.BookOpen = IconStub;
  window.Play = IconStub;
  window.AlloIcons = Object.assign(window.AlloIcons || {}, {
    BookOpen: IconStub,
    Play: IconStub,
    MonitorPlay: IconStub,
    ExternalLink: IconStub,
  });
  window.AlloSpeechPlayer = { speak: vi.fn(() => Promise.resolve()), stop: vi.fn() };

  const advSrc = readFileSync(resolve(process.cwd(), 'view_adventure_settings_source.jsx'), 'utf8');
  const compiledAdv = transformSync(advSrc, { plugins: ['@babel/plugin-transform-react-jsx'], babelrc: false, configFile: false }).code;
  AdventureSetupFields = new Function('React', compiledAdv + '\nreturn AdventureSetupFields;')(React);

  loadAlloModule('view_word_sounds_preview_module.js');
  loadAlloModule('view_video_ref_player_module.js');

  WordSoundsPreviewView = window.AlloModules.WordSoundsPreviewView;
  VideoRefPlayerOverlay = window.AlloModules.VideoRefPlayer.VideoRefPlayerOverlay;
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
  window.__alloFocusTrapStack = [];
  vi.restoreAllMocks();
});

function mountHost() {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = ReactDOMClient.createRoot(container);
}

describe('Round 26: AdventureSettings, WordSoundsPreview, and VideoRefPlayer a11y', () => {
  it('supports layered details Escape and vertical summary arrow roving in AdventureSetupFields', async () => {
    mountHost();
    const outerEscape = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          'div',
          { onKeyDown: (e) => { if (e.key === 'Escape') outerEscape(); } },
          React.createElement(AdventureSetupFields, {
            isTeacherMode: true,
            adventureState: { choiceCount: 4, episodeTurnLimit: 12 },
            adventureInputMode: 'choice',
            adventureDifficulty: 'Normal',
            setAdventureState: vi.fn(),
            setAdventureInputMode: vi.fn(),
            setAdventureDifficulty: vi.fn(),
            setAdventureArtStyle: vi.fn(),
            setAdventureProtagonistAge: vi.fn(),
            setAdventureCustomInstructions: vi.fn(),
            t,
          })
        )
      );
    });

    const summaries = Array.from(container.querySelectorAll('details[data-help-key="adventure_setting_section"] > summary'));
    expect(summaries.length).toBeGreaterThanOrEqual(3);

    summaries[0].focus();
    await act(async () => { fireKey(summaries[0], 'ArrowDown'); });
    expect(document.activeElement).toBe(summaries[1]);
    await act(async () => { fireKey(summaries[1], 'End'); });
    expect(document.activeElement).toBe(summaries[summaries.length - 1]);
    await act(async () => { fireKey(summaries[summaries.length - 1], 'Home'); });
    expect(document.activeElement).toBe(summaries[0]);

    // Open a section details, focus an inner control, and verify Escape collapses it without reaching outerEscape
    const sectionDetails = summaries[1].parentElement;
    sectionDetails.open = true;
    const innerControl = sectionDetails.querySelector('select, input, textarea');
    expect(innerControl).toBeTruthy();
    innerControl.focus();

    await act(async () => { fireKey(innerControl, 'Escape'); });
    expect(sectionDetails.open).toBe(false);
    expect(document.activeElement).toBe(summaries[1]);
    expect(outerEscape).not.toHaveBeenCalled();
  });

  it('supports RTL arrow roving and layered preview-words Escape in WordSoundsPreviewView', async () => {
    document.documentElement.dir = 'rtl';
    mountHost();
    const outerEscape = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          'div',
          { onKeyDown: (e) => { if (e.key === 'Escape') outerEscape(); } },
          React.createElement(WordSoundsPreviewView, {
            isTeacherMode: true,
            generatedContent: {
              id: 'ws-1',
              title: 'Short A Words',
              data: [{ targetWord: 'cat' }, { targetWord: 'hat' }, { targetWord: 'mat' }],
            },
            wsActivitySequence: ['counting', 'blending'],
            setWordSoundsActivity: vi.fn(),
            setIsWordSoundsMode: vi.fn(),
            setWordSoundsAutoReview: vi.fn(),
            t,
          })
        )
      );
    });

    const launchBtns = Array.from(container.querySelectorAll('[data-ws-primary-launch="true"] button'));
    expect(launchBtns).toHaveLength(2);
    launchBtns[0].focus();
    await act(async () => { fireKey(launchBtns[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(launchBtns[1]);

    const actionsBtns = Array.from(container.querySelectorAll('[data-ws-preview-actions-bar="true"] button'));
    expect(actionsBtns).toHaveLength(3);
    actionsBtns[0].focus();
    await act(async () => { fireKey(actionsBtns[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(actionsBtns[1]);

    const wordsDetails = container.querySelector('[data-ws-preview-words="true"]');
    wordsDetails.open = true;
    const wordsSummary = wordsDetails.querySelector('summary');
    const wordBtns = Array.from(wordsDetails.querySelectorAll('[data-ws-preview-words-list="true"] button'));
    expect(wordBtns).toHaveLength(3);
    wordBtns[0].focus();
    await act(async () => { fireKey(wordBtns[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(wordBtns[1]);

    await act(async () => { fireKey(wordBtns[1], 'Escape'); });
    expect(wordsDetails.open).toBe(false);
    expect(document.activeElement).toBe(wordsSummary);
    expect(outerEscape).not.toHaveBeenCalled();
  });

  it('supports RTL header/control arrows, logical RTL classes, and layered Escape in VideoRefPlayerOverlay', async () => {
    document.documentElement.dir = 'rtl';
    mountHost();
    const onClose = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(VideoRefPlayerOverlay, {
          item: {
            title: 'Fractions Reference',
            data: {
              title: 'Fractions Reference',
              durationSec: 60,
              hostedUrl: 'https://example.edu/video',
            },
          },
          onClose,
          t,
          icons: { MonitorPlay: IconStub, ExternalLink: IconStub },
        })
      );
    });

    const headerBtns = Array.from(container.querySelectorAll('[data-video-ref-header-actions="true"] button'));
    expect(headerBtns.length).toBeGreaterThanOrEqual(2);
    headerBtns[0].focus();
    await act(async () => { fireKey(headerBtns[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(headerBtns[1]);

    const hostedLink = container.querySelector('a[href="https://example.edu/video"]');
    expect(hostedLink.innerHTML).toContain('rtl:rotate-180');

    // Escape closes overlay cleanly
    await act(async () => { fireKey(headerBtns[1], 'Escape'); });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

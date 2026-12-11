// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

const viewSource = readFileSync('view_adventure_source.jsx', 'utf8');
const propNames = Array.from(new Set(Array.from(viewSource.matchAll(/var \w+ = props\.(\w+)/g), (m) => m[1])));
const t = (key) => key;
const noop = () => {};
const NullComponent = () => null;
const PassThrough = (p) => React.createElement(React.Fragment, null, p.children);
const ValueComponent = (p) => React.createElement('span', null, p.value);
let root, host, AdventureView;

beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  global.React = window.React = React;
  window.AlloModules = {};
  window.AlloIcons = new Proxy({}, { get: () => NullComponent });
  window.AlloLanguageContext = React.createContext({ t });
  window.__alloHooks = { useFocusTrap: noop };
  new Function(readFileSync('view_adventure_module.js', 'utf8'))();
  AdventureView = window.AlloModules.AdventureView;
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = host = null;
  document.body.innerHTML = '';
});

function makeProps(overrides = {}) {
  const props = {};
  for (const name of propNames) {
    props[name] = /^(set|handle|open|toggle|stop|prewarm|save|execute)/.test(name)
      ? noop
      : /^[A-Z]/.test(name)
        ? NullComponent
        : /Ref$/.test(name)
          ? { current: null }
          : false;
  }
  const baseState = {
    currentScene: {
      text: 'First sentence of the scene. Second sentence adds detail. Third sentence poses a choice.',
      options: ['Test the panel', 'Inspect the wire'],
    },
    history: [
      { type: 'choice', text: 'Check the multimeter.' },
      { type: 'feedback', text: 'Good measurement.' },
    ],
    inventory: [],
    systemResources: [],
    imageCache: [],
    sceneImage: 'data:image/png;base64,iVBORw0KGgo=',
    sceneImagePreview: null,
    isLoading: false,
    isImageLoading: false,
    isGameOver: false,
    isImmersiveMode: false,
    level: 1,
    xp: 20,
    xpToNextLevel: 100,
    energy: 80,
    gold: 10,
    turnCount: 2,
    episodeTurnLimit: 6,
    climax: { isActive: false },
    stats: { decisions: 1, conceptsFound: [] },
    ...(overrides.adventureState || {}),
  };
  return Object.assign(props, {
    t,
    theme: 'dark',
    activeView: 'adventure',
    isTeacherMode: true,
    isFullscreen: true,
    adventureImageSize: 400,
    adventureInputMode: 'choice',
    adventureLanguageMode: 'English',
    adventureDifficulty: 'Normal',
    adventureArtStyle: 'auto',
    adventureTextInput: '',
    adventureCustomInstructions: '',
    adventureCustomArtStyle: '',
    universalImageStyle: '',
    selectedLanguages: [],
    editingOptionsBuffer: [],
    studentProjectSettings: {},
    sessionData: null,
    playbackState: { currentIdx: -1 },
    playingContentId: null,
    isPlaying: false,
    isProcessing: false,
    adventureEffects: [],
    animatedXp: { levelUp: false },
    globalPoints: 0,
    ErrorBoundary: PassThrough,
    AnimatedNumber: ValueComponent,
    handleSpeak: vi.fn(),
    setAdventureImageSize: vi.fn(),
    handleAdventureChoice: vi.fn(),
    setAdventureState: vi.fn(),
    renderFormattedText: (text) => text,
    formatInteractiveText: (text) => text,
    splitTextToSentences: (text) => String(text || '').match(/[^.!?]+[.!?]+/g) || [String(text || '')],
    ...overrides,
    adventureState: baseState,
  });
}

async function mountView(props) {
  if (!host) {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  }
  await act(async () => {
    root.render(React.createElement(AdventureView, props));
  });
}

describe('Adventure Mode centered layout, image default, and karaoke focus', () => {
  it('centers the story cards and actions column at max-w-4xl and defaults image height to 400px', async () => {
    const anti = readFileSync('AlloFlowANTI.txt', 'utf8');
    const builtApp = readFileSync('desktop/web-app/src/App.jsx', 'utf8');
    expect(anti).toContain('adventureImageSize: 400,');
    expect(builtApp).toContain('adventureImageSize: 400,');

    await mountView(makeProps());
    const sceneRegion = host.querySelector('[data-adventure-current-scene]');
    expect(sceneRegion?.className).toContain('justify-center');
    expect(sceneRegion?.className).not.toContain('justify-start');

    const notebook = host.querySelector('[data-adventure-notebook]');
    expect(notebook?.className).toContain('max-w-4xl');
    expect(notebook?.className).toContain('mx-auto');

    const recent = host.querySelector('[data-adventure-recent]');
    expect(recent?.className).toContain('max-w-4xl');
    expect(recent?.className).toContain('mx-auto');

    const actionsInner = host.querySelector('[data-adventure-actions="standard"] > div');
    expect(actionsInner?.className).toContain('max-w-4xl');
    expect(actionsInner?.className).toContain('mx-auto');
  });

  it('blurs mouse-clicked sentences so no stale focus box lingers while karaoke progresses', async () => {
    const handleSpeak = vi.fn();
    await mountView(makeProps({ handleSpeak }));

    const s0 = host.querySelector('#sentence-0');
    const s2 = host.querySelector('#sentence-2');
    expect(s0?.getAttribute('data-karaoke-sentence')).toBe('0');

    // Simulate pointer click (detail: 1) focusing sentence 0 then triggering click
    await act(async () => {
      s0.focus();
      s0.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    });
    expect(handleSpeak).toHaveBeenCalledWith(expect.any(String), 'adventure-active', 0);
    expect(document.activeElement).not.toBe(s0);

    // Advance karaoke to sentence 2: focus must remain un-stolen and sentence 2 gets karaoke active attr
    await mountView(makeProps({ handleSpeak, playingContentId: 'adventure-active', playbackState: { currentIdx: 2 }, isPlaying: true }));
    expect(document.activeElement).not.toBe(s0);
    expect(document.activeElement).not.toBe(s2);
    expect(host.querySelector('#sentence-2')?.getAttribute('data-karaoke-active')).toBe('true');
    expect(host.querySelector('#sentence-0')?.getAttribute('data-karaoke-active')).toBeNull();
  });

  it('tracks active karaoke sentence for keyboard users without stealing focus from other controls', async () => {
    const handleSpeak = vi.fn();
    await mountView(makeProps({ handleSpeak }));

    const s0 = host.querySelector('#sentence-0');
    await act(async () => {
      s0.focus();
      s0.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(handleSpeak).toHaveBeenCalledWith(expect.any(String), 'adventure-active', 0);
    expect(document.activeElement).toBe(s0);

    // Advance karaoke to sentence 2 while keyboard focus is on sentence 0 -> follows to sentence 2
    await mountView(makeProps({ handleSpeak, playingContentId: 'adventure-active', playbackState: { currentIdx: 2 }, isPlaying: true }));
    expect(document.activeElement).toBe(host.querySelector('#sentence-2'));

    // Tab away to a choice button -> advancing karaoke must NOT steal focus back to the passage
    const choiceBtn = host.querySelector('[data-help-key="adventure_choice_btn"]');
    await act(async () => { choiceBtn.focus(); });
    expect(document.activeElement).toBe(choiceBtn);

    await mountView(makeProps({ handleSpeak, playingContentId: 'adventure-active', playbackState: { currentIdx: 1 }, isPlaying: true }));
    expect(document.activeElement).toBe(choiceBtn);
  });

  it('also blurs mouse-clicked sentences and follows keyboard focus in immersive mode', async () => {
    const handleSpeak = vi.fn();
    await mountView(makeProps({ handleSpeak, adventureState: { isImmersiveMode: true } }));

    const s0 = host.querySelector('#sentence-0');
    await act(async () => {
      s0.focus();
      s0.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    });
    expect(document.activeElement).not.toBe(s0);

    await act(async () => {
      s0.focus();
      s0.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(document.activeElement).toBe(s0);

    await mountView(makeProps({ handleSpeak, adventureState: { isImmersiveMode: true }, playingContentId: 'adventure-active', playbackState: { currentIdx: 1 }, isPlaying: true }));
    expect(document.activeElement).toBe(host.querySelector('#sentence-1'));
  });

  it('adds bottom clearance for the floating audio pill while playing and constrains Adventure host scrolling', async () => {
    const anti = readFileSync('AlloFlowANTI.txt', 'utf8');
    expect(anti).toContain("activeView === 'adventure' ? 'flex flex-col min-h-0 overflow-hidden' : 'overflow-y-auto'");
    expect(anti).toContain("activeView === 'adventure' ? 'flex-1 min-h-0 flex flex-col' : 'h-full'");

    await mountView(makeProps({ isPlaying: false, playingContentId: null }));
    const advRoot = host.querySelector('[data-adventure-view]');
    expect(advRoot?.className).toContain('flex-1');
    expect(host.querySelector('[data-adventure-actions="standard"]')?.className).not.toContain('pb-24');

    await mountView(makeProps({ isPlaying: true, playingContentId: 'adventure-active' }));
    expect(host.querySelector('[data-adventure-actions="standard"]')?.className).toContain('pb-24');
  });

  it('blurs mouse clicks and follows keyboard focus in shared KaraokeSentenceText (phase_k_helpers)', async () => {
    window.AlloModules = window.AlloModules || {};
    new Function(readFileSync('phase_k_helpers_module.js', 'utf8'))();
    const { KaraokeSentenceText } = window.AlloModules.PhaseKHelpers.KaraokeResourceReadAloud;
    const entries = [
      { segmentId: 's0', index: 0, text: 'First sentence.' },
      { segmentId: 's1', index: 1, text: 'Second sentence.' },
    ];
    const onPlayFrom = vi.fn();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    await act(async () => {
      root.render(React.createElement(KaraokeSentenceText, { entries, activeIdx: -1, onPlayFrom }));
    });
    const s0 = host.querySelector('[data-karaoke-sentence="0"]');
    await act(async () => {
      s0.focus();
      s0.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    });
    expect(onPlayFrom).toHaveBeenCalledWith(0);
    expect(document.activeElement).not.toBe(s0);

    // Keyboard activation keeps focus and advances when activeIdx moves
    await act(async () => {
      s0.focus();
      s0.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(document.activeElement).toBe(s0);
    await act(async () => {
      root.render(React.createElement(KaraokeSentenceText, { entries, activeIdx: 1, onPlayFrom }));
    });
    expect(document.activeElement).toBe(host.querySelector('[data-karaoke-sentence="1"]'));
  });

  it('blurs mouse clicks and follows keyboard focus in FaqView sentence buttons', async () => {
    new Function(readFileSync('view_faq_module.js', 'utf8'))();
    const FaqView = window.AlloModules.FaqView;
    const handleSpeak = vi.fn();
    const makeFaqProps = (over = {}) => ({
      generatedContent: { data: [{ question: 'What is silicon? Why does it matter?', answer: 'It conducts charge. It powers solar cells.' }] },
      t,
      isTeacherMode: false,
      isEditingFaq: false,
      leveledTextLanguage: 'English',
      handleSpeak,
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
      splitTextToSentences: (text) => String(text || '').match(/[^.!?]+[.!?]+/g) || [String(text || '')],
      formatInteractiveText: (text) => text,
      ...over,
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => { root.render(React.createElement(FaqView, makeFaqProps())); });

    const q0 = host.querySelector('#sentence-0');
    await act(async () => {
      q0.focus();
      q0.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    });
    expect(handleSpeak).toHaveBeenCalledWith('What is silicon?', 'faq-active', 0);
    expect(document.activeElement).not.toBe(q0);

    await act(async () => { q0.focus(); });
    await act(async () => {
      root.render(React.createElement(FaqView, makeFaqProps({ isPlaying: true, playingContentId: 'faq-active', playbackState: { currentIdx: 1 } })));
    });
    expect(document.activeElement).toBe(host.querySelector('#sentence-1'));
  });

  it('renders GlossaryTermSpan inline without horizontal padding gap before punctuation', async () => {
    window.ReactDOM = require(resolve('desktop/web-app/node_modules/react-dom'));
    new Function(readFileSync('text_utility_helpers_module.js', 'utf8'))();
    const { GlossaryTermSpan } = window.AlloModules.TextUtilityHelpers;
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(
        React.createElement(
          'p',
          null,
          'Les ',
          React.createElement(GlossaryTermSpan, { item: { term: 'électrons', definition: 'Negatively charged particles' } }, 'électrons'),
          ', mis en mouvement.'
        )
      );
    });
    const term = host.querySelector('.allo-glossary-term');
    expect(term?.className).toContain('inline');
    expect(term?.className).not.toContain('inline-block');
    expect(term?.className).not.toContain('px-0.5');
    expect(term?.className).toContain('box-decoration-clone');
  });

  it('keeps all modified module mirrors in sync', () => {
    for (const file of [
      'view_adventure_module.js',
      'phase_k_helpers_module.js',
      'view_faq_module.js',
      'text_utility_helpers_module.js',
    ]) {
      const rootModule = readFileSync(file, 'utf8');
      const mirrors = presentCopies([
        'desktop/web-app/public/' + file,
        'desktop/app-build/' + file,
        'desktop/web-app/build/' + file,
      ]);
      expect(mirrors.length).toBeGreaterThanOrEqual(1);
      for (const copy of mirrors) {
        expect(readFileSync(copy, 'utf8')).toBe(rootModule);
      }
    }
  });
});

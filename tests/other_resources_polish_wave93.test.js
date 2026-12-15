import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadAlloModule } from './setup.js';
import { presentCopies } from './helpers/build_mirrors.js';
import { squash } from './helpers/compiled_text.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');
const MIRRORS = presentCopies(['', 'desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);

let React;
let ReactDOMClient;
let act;
let axe;
let acorn;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertFourWayParity(relPath) {
  const expected = sha256(path.resolve(ROOT, relPath));
  for (const prefix of MIRRORS) {
    const full = path.resolve(ROOT, prefix, relPath);
    expect(fs.existsSync(full), `missing mirror ${full}`).toBe(true);
    expect(sha256(full), `hash mismatch for ${full}`).toBe(expected);
  }
}

function walkAst(node, fn) {
  if (!node || typeof node !== 'object') return;
  fn(node);
  for (const k of Object.keys(node)) {
    const v = node[k];
    if (Array.isArray(v)) v.forEach((c) => walkAst(c, fn));
    else if (v && typeof v.type === 'string') walkAst(v, fn);
  }
}

function auditModuleAst(relPath) {
  const src = fs.readFileSync(path.resolve(ROOT, relPath), 'utf8');
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true });
  let reactBtnTotal = 0;
  let reactBtnUntyped = 0;
  let reactBtnDupType = 0;
  let rangeSliders = 0;
  let slidersWithVt = 0;

  walkAst(ast, (n) => {
    if (n.type !== 'CallExpression') return;
    const callee = n.callee;
    const name =
      callee.type === 'Identifier'
        ? callee.name
        : callee.type === 'MemberExpression' && callee.property && callee.property.name
          ? callee.property.name
          : '';
    const arg0 = n.arguments && n.arguments[0];
    if ((name === 'createElement' || name === 'ce' || name === 'h') && arg0 && arg0.type === 'Literal' && n.arguments.length >= 2) {
      const props = n.arguments[1];
      if (arg0.value === 'button') {
        reactBtnTotal++;
        let typeCount = 0;
        if (props && props.type === 'ObjectExpression') {
          for (const p of props.properties) {
            const pk = p.key && (p.key.name || p.key.value);
            if (pk === 'type') typeCount++;
          }
        }
        if (typeCount === 0) reactBtnUntyped++;
        if (typeCount > 1) reactBtnDupType++;
      } else if (arg0.value === 'input' && props && props.type === 'ObjectExpression') {
        const isRange = props.properties.some(
          (p) => p.type === 'Property' && (p.key.name || p.key.value) === 'type' && p.value && p.value.value === 'range',
        );
        if (isRange) {
          rangeSliders++;
          if (props.properties.some((p) => p.type === 'Property' && (p.key.name || p.key.value) === 'aria-valuetext')) {
            slidersWithVt++;
          }
        }
      }
    }
  });

  return { src, reactBtnTotal, reactBtnUntyped, reactBtnDupType, rangeSliders, slidersWithVt };
}

async function runAxe(container) {
  const res = await axe.run(container, {
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  return res.violations;
}

describe('Other Resources Polish — Wave 93 (MaineSLD, SpeechSetup, AdventureView, SessionModal)', () => {
  let root;
  let mountEl;
  let errorSpy;

  beforeAll(() => {
    React = require(path.join(modulesDir, 'react'));
    ReactDOMClient = require(path.join(modulesDir, 'react-dom/client'));
    act = React.act;
    axe = require(path.join(modulesDir, 'axe-core'));
    acorn = require('acorn');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.React = React;
    window.AlloIcons = new Proxy({}, {
      get: (_, iconName) => (props) =>
        React.createElement('svg', {
          'aria-hidden': 'true',
          'data-icon': String(iconName),
          width: props?.size || 14,
          height: props?.size || 14,
        }),
    });
    window.AlloLanguageContext = React.createContext({
      t: (key) => key,
      language: 'en',
      currentUiLanguage: 'English',
    });
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root.unmount();
      });
      root = null;
    }
    if (mountEl && mountEl.parentNode) {
      mountEl.parentNode.removeChild(mountEl);
      mountEl = null;
    }
    if (errorSpy) {
      errorSpy.mockRestore();
      errorSpy = null;
    }
    window.__alloFocusTrapStack = [];
    window.__alloScrollLockState = { count: 0, prev: '' };
  });

  it('maine_sld_practice_module.js: 4-way parity, AST 66/66 typed buttons, live mount WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('maine_sld_practice_module.js');
    const ast = auditModuleAst('maine_sld_practice_module.js');
    expect(ast.reactBtnTotal).toBe(66);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('maine_sld_practice_module.js');
    const { MaineSldPracticePanel } = window.AlloModules.MaineSldPractice;
    expect(typeof MaineSldPracticePanel).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(MaineSldPracticePanel, {
          onClose,
          t: (_k, fb) => fb || _k,
        }),
      );
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[data-testid="maine-sld-panel"][role="dialog"]');
    expect(dialog).toBeTruthy();
    const styleEl = dialog.querySelector('style');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media(forced-colors:active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media(prefers-reduced-motion:reduce)');
    expect(styleEl.textContent).toContain('animation:none!important');

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      document.dispatchEvent(imeEsc);
    });
    expect(onClose).not.toHaveBeenCalled();

    const violations = await runAxe(dialog);
    expect(violations).toEqual([]);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('speech_setup_module.js: 4-way parity, AST 34/34 typed buttons, live mount WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('speech_setup_module.js');
    const ast = auditModuleAst('speech_setup_module.js');
    expect(ast.reactBtnTotal).toBe(34);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('voice_module.js');
    loadAlloModule('speech_setup_module.js');
    const { SpeechSetupPanel } = window.AlloModules.SpeechSetup;
    expect(typeof SpeechSetupPanel).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(SpeechSetupPanel, {
          onClose,
          t: (k) => k,
        }),
      );
      await new Promise((r) => setTimeout(r, 0));
    });

    const dialog = mountEl.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    const styleEl = mountEl.querySelector('style');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
    expect(styleEl.textContent).toContain('scroll-behavior:auto!important');

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      document.dispatchEvent(imeEsc);
    });
    expect(onClose).not.toHaveBeenCalled();

    const violations = await runAxe(dialog);
    expect(violations).toEqual([]);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_adventure_module.js: 4-way parity, AST 84/84 typed buttons & 1/1 slider, live mount WCAG CSS, textarea Enter guard, and 0 axe violations', async () => {
    assertFourWayParity('view_adventure_module.js');
    const ast = auditModuleAst('view_adventure_module.js');
    // 2026-12-14: 121, was 115 (P2P/democracy/scene features, 87e4562163..07ab565373). The source-reading
    // citation features added six typed buttons: the draft "Cite <block>" button (fa4ff5a8f9), the two choice
    // "Cite" buttons and the two "Cited" chips (311a3ff572), and the evidence jump (47369aed58). Each is
    // pinned so the count stays anchored. Compared with whitespace removed: Babel prints this module
    // compactly above 500 KB (tests/helpers/compiled_text.js).
    expect(ast.reactBtnTotal).toBe(121);
    const flatSrc = squash(ast.src);
    const typedButtons = (firstProp) => flatSrc.split('React.createElement("button",{type:"button",' + firstProp).length - 1;
    expect(typedButtons('"data-adventure-choice-cite":')).toBe(2);
    expect(typedButtons('"data-adventure-choice-ready-citation":')).toBe(1);
    expect(typedButtons('"data-adventure-ready-citation":')).toBe(1);
    expect(typedButtons('"data-adventure-evidence-jump":')).toBe(1);
    expect(typedButtons(squash("onClick: function () { insertIntoDraft('According to ' + block.label + ', '); }"))).toBe(1);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeSliders).toBe(1);
    expect(ast.slidersWithVt).toBe(1);

    loadAlloModule('view_adventure_module.js');
    const AdventureView = window.AlloModules.AdventureView;
    expect(typeof AdventureView).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onSubmit = vi.fn();
    const noop = () => {};
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    const t = (key) => ({
      'adventure.title': 'Watershed Quest',
      'adventure.level': 'Level',
      'adventure.xp': 'XP',
      'adventure.energy': 'Energy',
      'adventure.auto_read_enable': 'Enable auto-read',
      'adventure.auto_read_disable': 'Disable auto-read',
      'adventure.auto_read_on_tooltip': 'Turn on auto-read',
      'adventure.auto_read_off_tooltip': 'Turn off auto-read',
      'adventure.type_action_placeholder': 'Describe your next action...',
      'adventure.send_action': 'Send action',
      'common.listen': 'Listen',
    }[key] || key);

    await act(async () => {
      root.render(
        React.createElement(AdventureView, {
          t,
          adventureState: {
            title: 'Watershed Quest',
            level: 2,
            xp: 40,
            xpToNextLevel: 100,
            energy: 80,
            gold: 10,
            turnCount: 2,
            stats: { decisions: 1 },
            currentScene: {
              text: 'You reach the river bend and observe clear sediment layers.',
              options: ['Inspect the riverbank', 'Measure water clarity'],
            },
            inventory: [],
            history: [],
            isLoading: false,
            isGameOver: false,
            isImmersiveMode: false,
            isShopOpen: false,
          },
          setAdventureState: noop,
          globalPoints: 100,
          soundEnabled: false,
          activeView: 'adventure',
          showLedger: false,
          isProcessing: false,
          adventureImageSize: 'medium',
          adventureAutoRead: false,
          adventureTypingPaceEnabled: false,
          adventureFluencyEnabled: false,
          isDictationMode: false,
          adventureTextInput: 'Test water pH levels',
          adventureInputMode: 'free',
          isSocialStoryMode: false,
          adventureArtStyle: 'storybook',
          adventureCustomArtStyle: '',
          universalImageStyle: 'storybook',
          useLowQualityVisuals: false,
          enableFactionResources: false,
          isZenMode: false,
          showNewGameSetup: false,
          hasSavedAdventure: false,
          isEditingOptions: false,
          editingOptionsBuffer: [],
          adventureChanceMode: false,
          isAdventureStoryMode: false,
          adventureConsistentCharacters: false,
          adventureFreeResponseEnabled: true,
          adventureDifficulty: 'medium',
          adventureLanguageMode: 'English',
          selectedLanguages: ['English'],
          adventureCustomInstructions: '',
          isTeacherMode: true,
          studentProjectSettings: {},
          failedAdventureAction: null,
          selectedInventoryItem: null,
          showImmersiveInventory: false,
          immersiveHideUI: false,
          immersiveShowChoices: false,
          sessionData: null,
          currentUserUid: 'teacher-1',
          activeSessionCode: '',
          isPlaying: false,
          playbackState: { currentIdx: -1 },
          playingContentId: null,
          theme: 'light',
          STYLE_IMAGE_PIXELATED: {},
          adventureScrollRef: { current: null },
          adventureInputRef: { current: null },
          setAdventureInputMode: noop,
          setAdventureDifficulty: noop,
          setAdventureLanguageMode: noop,
          setAdventureFreeResponseEnabled: noop,
          setAdventureChanceMode: noop,
          setIsAdventureStoryMode: noop,
          setAdventureConsistentCharacters: noop,
          setAdventureArtStyle: noop,
          setAdventureCustomArtStyle: noop,
          setUseLowQualityVisuals: noop,
          setEnableFactionResources: noop,
          setAdventureCustomInstructions: noop,
          setAdventureTextInput: noop,
          setIsDictationMode: noop,
          setSelectedInventoryItem: noop,
          setShowImmersiveInventory: noop,
          setShowLedger: noop,
          setShowStorybookExportModal: noop,
          setAdventureImageSize: noop,
          setAdventureAutoRead: noop,
          setAdventureTypingPaceEnabled: noop,
          setAdventureFluencyEnabled: noop,
          handleToggleAdventureImmersive: noop,
          handleExitAdventureImmersive: noop,
          handleSetEnableAutoClimax: noop,
          handleSetClimaxMinTurns: noop,
          handleAddOptionSlot: noop,
          handleAdventureChoice: noop,
          handleAdventureCrashRecovery: noop,
          handleAdventureTextSubmit: onSubmit,
          handleBroadcastOptions: noop,
          handleCloseShop: noop,
          handleOptionBufferChange: noop,
          handleRemoveOptionSlot: noop,
          handleResumeAdventure: noop,
          handleRetryAdventureTurn: noop,
          handleSelectInventoryItem: noop,
          handleSetIsEditingOptionsToFalse: noop,
          handleSetIsZenModeToTrue: noop,
          handleSetSelectedInventoryItemToNull: noop,
          handleSetShowLedgerToFalse: noop,
          handleSetShowLedgerToTrue: noop,
          handleSetShowNewGameSetupToFalse: noop,
          handleSetShowNewGameSetupToTrue: noop,
          handleSetShowStorybookExportModalToTrue: noop,
          handleShopPurchase: noop,
          handleSpeak: noop,
          prewarmAdventureAudio: noop,
          handleAdventureHint: noop,
          handleStartAdventure: noop,
          handleStartOptionEdit: noop,
          handleStartSequel: noop,
          handleToggleImmersiveHideUI: noop,
          handleToggleImmersiveShowChoices: noop,
          handleUseItem: noop,
          toggleDemocracyMode: noop,
          openAdventureActionVote: noop,
          renderFormattedText: (s) => React.createElement('p', null, s),
          formatInteractiveText: (s) => s,
          splitTextToSentences: (s) => (s ? [s] : []),
          stopPlayback: noop,
          saveAdventureFluencyResult: noop,
          executeStartAdventure: noop,
          adventureEffects: {},
          ErrorBoundary: ({ children }) => React.createElement(React.Fragment, null, children),
          AdventureAmbience: () => null,
          AdventureAudioControls: () => null,
          AdventureShop: () => null,
          AnimatedNumber: ({ value }) => React.createElement('span', null, value),
          ClimaxProgressBar: () => null,
          ConfettiExplosion: () => null,
          InventoryGrid: () => null,
        }),
      );
      await Promise.resolve();
    });

    const viewRoot = mountEl.querySelector('[data-adventure-view]');
    expect(viewRoot).toBeTruthy();

    const styleEl = document.getElementById('allo-adventure-view-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain(':focus-visible');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const textarea = mountEl.querySelector('textarea[data-help-key="adventure_input_field"]');
    expect(textarea).toBeTruthy();

    // Default rigor mode ('standards', 87e4562163): bare Enter is a newline, Ctrl/Cmd+Enter submits.
    await act(async () => {
      textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', altKey: true, ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEv = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true });
      Object.defineProperty(imeEv, 'keyCode', { value: 229 });
      textarea.dispatchEvent(imeEv);
    });
    expect(onSubmit).not.toHaveBeenCalled();

    await act(async () => {
      textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    });
    expect(onSubmit).toHaveBeenCalledTimes(1);

    const violations = await runAxe(mountEl);
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_session_modal_module.js: 4-way parity, AST 12/12 typed buttons, live mount WCAG CSS, Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_session_modal_module.js');
    const ast = auditModuleAst('view_session_modal_module.js');
    // 2026-12-14: 13, was 12. 4f44d6326a (12-13, Live Dock integration) added the typed "open Live Dock"
    // button; pinned so the count stays anchored.
    expect(ast.reactBtnTotal).toBe(13);
    expect(squash(ast.src)).toContain('React.createElement("button",{type:"button","data-session-open-live-dock":"true",');
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    loadAlloModule('view_session_modal_module.js');
    const { SessionModal } = window.AlloModules.SessionModal;
    expect(typeof SessionModal).toBe('function');

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = vi.fn();
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(SessionModal, {
          activeSessionAppId: 'host-app',
          activeSessionCode: 'ABCDE',
          addToast: vi.fn(),
          appId: 'teacher-device',
          copyToClipboard: vi.fn(),
          db: null,
          deleteDoc: vi.fn(),
          doc: vi.fn(),
          handleSetShowGroupModalToTrue: vi.fn(),
          handleSetShowSessionModalToFalse: onClose,
          sessionData: { mode: 'sync', isLocalOnly: true, transport: 'local-preview', joinUrls: [] },
          setActiveSessionCode: vi.fn(),
          setConfirmDialog: vi.fn(),
          setSessionData: vi.fn(),
          setShowSessionModal: vi.fn(),
          t: (k) => k,
          toggleSessionMode: vi.fn(),
          warnLog: vi.fn(),
        }),
      );
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[role="dialog"][data-session-modal="true"]');
    expect(dialog).toBeTruthy();

    const styleEl = document.getElementById('allo-session-modal-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain(':focus-visible');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      const imeEsc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(imeEsc, 'keyCode', { value: 229 });
      document.dispatchEvent(imeEsc);
    });
    expect(onClose).not.toHaveBeenCalled();

    const violations = await runAxe(dialog);
    expect(violations).toEqual([]);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});

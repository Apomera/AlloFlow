// Screen Reader Quiet Mode (srQuiet) & Audio Arbitration tests
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function readSrc(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function runScriptInWindow(rel) {
  const code = readSrc(rel);
  vm.runInThisContext(code, { filename: path.join(ROOT, rel) });
}

function installSpeechMock(voices) {
  const spoken = [];
  let cancelCount = 0;
  const mockSynth = {
    getVoices: () => voices || [{ name: 'Local English', lang: 'en-US', localService: true, default: true }],
    speak: vi.fn((utt) => { spoken.push(utt); }),
    cancel: vi.fn(() => { cancelCount += 1; }),
    pause: vi.fn(),
    resume: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  class MockUtterance {
    constructor(text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.voice = null;
      this.onend = null;
      this.onerror = null;
      this.onboundary = null;
    }
  }
  window.speechSynthesis = mockSynth;
  window.SpeechSynthesisUtterance = MockUtterance;
  return { mockSynth, spoken, getCancelCount: () => cancelCount };
}

function resetDomAndGlobals() {
  document.documentElement.removeAttribute('data-udl-large');
  document.documentElement.removeAttribute('data-udl-spacing');
  document.documentElement.removeAttribute('data-udl-warm');
  document.documentElement.removeAttribute('data-udl-hc');
  document.documentElement.removeAttribute('data-udl-font');
  document.documentElement.removeAttribute('data-udl-slow');
  document.documentElement.removeAttribute('data-udl-sr-quiet');
  document.documentElement.removeAttribute('data-allo-sr-quiet');
  document.documentElement.removeAttribute('data-gr-reflow');
  document.body.textContent = '';
  window.localStorage.clear();
  delete window.AlloPacketUdl;
  delete window.AlloPacketPage;
  delete window.AlloPathwaySpeech;
  delete window.AlloPacketGuidedReader;
  delete window.AlloPacketDiAudioRefresher;
  delete window.AlloPathwayNarrationAudio;
}

describe('Global Screen Reader Mode (srQuiet) in packets-page.js', () => {
  beforeEach(() => {
    resetDomAndGlobals();
    const bar = document.createElement('div');
    bar.className = 'pw-controls-bar';
    const stage = document.createElement('section');
    stage.id = 'pw-stage-section';
    document.body.append(bar, stage);
  });

  afterEach(() => {
    resetDomAndGlobals();
  });

  it('defaults srQuiet to false, provides 10th localized label for all 23 languages, and mounts toggle in #udl-comfort-bar', () => {
    installSpeechMock();
    runScriptInWindow('packets-page.js');

    expect(window.AlloPacketUdl).toBeDefined();
    expect(window.AlloPacketUdl.isScreenReaderQuiet()).toBe(false);
    expect(window.AlloPacketUdl.getPrefs().srQuiet).toBe(false);
    expect(document.documentElement.getAttribute('data-udl-sr-quiet')).toBeNull();

    const langs = window.AlloPacketUdl.SUPPORTED_LANGS;
    expect(langs).toHaveLength(23);
    const cue = document.querySelector('[data-udl-comfort-cue]');
    expect(cue.textContent).toContain(document.getElementById('udl-comfort-lang').options.length + ' languages');
    window.AlloPacketUdl.setLang('ar');
    expect(cue.textContent).toContain(window.AlloPacketUdl.getI18n('ar').langLabel);
    expect(cue.textContent).not.toContain('languages');
    window.AlloPacketUdl.setLang('en');
    expect(window.AlloPacketUdl.getI18n('en').srQuiet).toBe('Screen reader mode (quiet audio)');
    langs.forEach((code) => {
      const pack = window.AlloPacketUdl.getI18n(code);
      expect(typeof pack.srQuiet).toBe('string');
      expect(pack.srQuiet.trim().length).toBeGreaterThan(3);
    });

    const toggleBtn = document.querySelector('#udl-comfort-bar [data-udl-toggle="srQuiet"]');
    expect(toggleBtn).not.toBeNull();
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(toggleBtn.textContent).toBe('Screen reader mode (quiet audio)');
  });

  it('persists srQuiet, sets data-udl-sr-quiet="1", dispatches alloflow:udl-change, and cancels active speech + <audio>', () => {
    const { mockSynth } = installSpeechMock();
    const audioEl = document.createElement('audio');
    const pauseSpy = vi.fn();
    audioEl.pause = pauseSpy;
    document.body.appendChild(audioEl);

    runScriptInWindow('packets-page.js');

    const colonEvents = [];
    const hyphenEvents = [];
    window.addEventListener('alloflow:udl-change', (ev) => colonEvents.push(ev.detail));
    window.addEventListener('alloflow-udl-change', (ev) => hyphenEvents.push(ev.detail));

    const toggleBtn = document.querySelector('#udl-comfort-bar [data-udl-toggle="srQuiet"]');
    toggleBtn.click();

    expect(window.AlloPacketUdl.isScreenReaderQuiet()).toBe(true);
    expect(document.documentElement.getAttribute('data-udl-sr-quiet')).toBe('1');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

    const saved = JSON.parse(window.localStorage.getItem('alloflow-packets-udl/1'));
    expect(saved.srQuiet).toBe(true);

    expect(mockSynth.cancel).toHaveBeenCalled();
    expect(pauseSpy).toHaveBeenCalled();
    expect(colonEvents).toHaveLength(1);
    expect(colonEvents[0].srQuiet).toBe(true);
    expect(colonEvents[0].prefs.srQuiet).toBe(true);
    expect(hyphenEvents).toHaveLength(1);

    window.AlloPacketUdl.reset();
    expect(window.AlloPacketUdl.isScreenReaderQuiet()).toBe(false);
    expect(document.documentElement.getAttribute('data-udl-sr-quiet')).toBeNull();
  });
});

describe('Audio arbitration in packets_pathway_speech.js and owned callers', () => {
  beforeEach(() => {
    resetDomAndGlobals();
    const bar = document.createElement('div');
    bar.className = 'pw-controls-bar';
    const stage = document.createElement('section');
    stage.id = 'pw-stage-section';
    const status = document.createElement('p');
    status.id = 'pw-speech-status';
    status.setAttribute('aria-live', 'polite');
    document.body.append(bar, stage, status);
  });

  afterEach(() => {
    resetDomAndGlobals();
  });

  it('suppresses automatic speech when srQuiet is true, allows explicit userInitiated clicks, and cancels on srQuiet toggle', () => {
    const { mockSynth, spoken } = installSpeechMock();
    runScriptInWindow('packets-page.js');
    runScriptInWindow('packets_pathway_speech.js');

    const speech = window.AlloPathwaySpeech.create('pw', {
      stop: vi.fn(),
      preview: vi.fn(),
      useHeart: () => false,
      setHeart: vi.fn(),
    });

    // Normal mode: automatic speech works
    expect(speech.speak('Read this sentence.', 1)).toBe(true);
    expect(spoken).toHaveLength(1);

    // Enable srQuiet: active speech cancelled immediately
    window.AlloPacketUdl.setPref('srQuiet', true);
    expect(window.AlloPathwaySpeech.isScreenReaderQuiet()).toBe(true);
    expect(mockSynth.cancel.mock.calls.length).toBeGreaterThanOrEqual(2);

    // Automatic / ambient speech suppressed
    const prevCount = spoken.length;
    expect(speech.speak('Auto-played directions.', 1)).toBe(false);
    expect(spoken.length).toBe(prevCount);

    // Explicit userInitiated word/phoneme click still works
    expect(speech.speak('cat', 1, null, null, { userInitiated: true })).toBe(true);
    expect(spoken.length).toBe(prevCount + 1);
    expect(spoken[spoken.length - 1].text).toBe('cat');
  });

  it('suppresses prebaked Audio clips for non-userInitiated speech in srQuiet mode', () => {
    installSpeechMock();
    const audioPlaySpy = vi.fn(() => Promise.resolve());
    const OrigAudio = window.Audio;
    window.Audio = vi.fn(function MockAudio() {
      this.play = audioPlaySpy;
      this.pause = vi.fn();
    });
    window.AlloPathwayNarrationAudio = {
      clips: { 'Hello friend': 'data:audio/mp3;base64,AAAA' },
    };

    try {
      runScriptInWindow('packets-page.js');
      runScriptInWindow('packets_pathway_speech.js');
      window.AlloPacketUdl.setPref('srQuiet', true);

      const speech = window.AlloPathwaySpeech.create('pw', {
        stop: vi.fn(),
        preview: vi.fn(),
        useHeart: () => false,
        setHeart: vi.fn(),
      });

      expect(speech.speak('Hello friend', 1)).toBe(false);
      expect(audioPlaySpy).not.toHaveBeenCalled();

      expect(speech.speak('Hello friend', 1, null, null, { userInitiated: true })).toBe(true);
      expect(audioPlaySpy).toHaveBeenCalledTimes(1);
    } finally {
      window.Audio = OrigAudio;
    }
  });

  it('wires srQuiet guards cleanly across packets_di_audio_refresher, pathway, math pathway, literacy cbm, and teach studios', () => {
    const { spoken } = installSpeechMock();
    runScriptInWindow('packets-page.js');
    runScriptInWindow('packets_di_audio_refresher.js');

    // Build standalone refresher HTML and verify quiet guard is emitted
    const html = window.AlloPacketDiAudioRefresher.buildStudentChainRefresherHtml({
      title: 'CVC Swap',
      words: ['cat', 'hat'],
    });
    expect(html).toContain('function isQuiet()');
    expect(html).toContain('if(isQuiet() && !userInitiated)');

    // Mount word-chaining buttons and confirm explicit tile click works in srQuiet
    const controls = document.createElement('div');
    controls.id = 'wc-audio-controls';
    const tiles = document.createElement('div');
    tiles.id = 'wc-tiles';
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'wc-tile';
    tile.textContent = 'sh';
    tiles.appendChild(tile);
    document.body.append(controls, tiles);

    window.AlloPacketUdl.setPref('srQuiet', true);
    window.AlloPacketDiAudioRefresher.mountChainTeachAudio(document);
    tile.click();
    expect(spoken.length).toBe(1);
    expect(spoken[0].text).toBe('shhh');

    // Verify all owned audio callers contain srQuiet guards
    expect(readSrc('packets-pathway.js')).toContain('function isSrQuiet()');
    expect(readSrc('packets-pathway.js')).toContain('if (state.quietChimes || isSrQuiet()');
    expect(readSrc('packets-math-pathway.js')).toContain('function isSrQuiet()');
    expect(readSrc('packets-math-pathway.js')).toContain('if (state.quietChimes || isSrQuiet()) return;');
    expect(readSrc('packets-literacy-cbm.js')).toContain('if (isSrQuiet()) return;');
    expect(readSrc('packets_sound_teach_studio.js')).toContain('function isSrQuiet()');
    expect(readSrc('packets_math_teach_studio.js')).toContain('function isSrQuiet()');
  });
});

describe('Main-platform FabStack alignment (allo_sr_quiet_mode)', () => {
  function propsFor(extra = {}) {
    const noop = () => {};
    return {
      activeView: 'dashboard', addToast: noop, focusMode: false, generatedContent: null,
      handleSetIsSyntaxGameToTrue: noop, handleSetShowStudyTimerModalToTrue: noop, handleToggleFocusMode: noop,
      handleToggleIsFabExpanded: noop, handleToggleReadingRuler: noop, handleToggleShowSocraticChat: noop,
      handleToggleVisualSupports: noop, interactionMode: 'read', isCompareMode: false, isDictationMode: false,
      dictationStatus: null, isFabExpanded: true, isFluencyMode: false, isLineFocusMode: false,
      isStudyTimerRunning: false, isTeacherMode: false, readingRuler: false, runTour: false,
      setFocusedParagraphIndex: noop, setInteractionMode: noop, setIsCompareMode: noop, setIsDictationMode: noop,
      setIsFluencyMode: noop, setIsLineFocusMode: noop, setRevisionData: noop, setSelectionMenu: noop,
      showSocraticChat: false, showVisualSupports: false, stopPlayback: noop,
      studentProjectSettings: { allowSocraticTutor: false, allowDictation: false }, studentAiFeaturesHidden: false,
      t: (key) => key,
      ...extra,
    };
  }

  // Minimal deterministic React hook runner so FabStack's real useState/useEffect/MutationObserver
  // and createPageMagnifier execute inside jsdom without requiring desktop/web-app/node_modules/react.
  function createMiniReactHost() {
    const hooks = [];
    const effects = [];
    let cursor = 0;
    let currentComp = null;
    let currentProps = null;
    let lastTree = null;

    function depsChanged(prev, next) {
      if (!prev || !next || prev.length !== next.length) return true;
      for (let i = 0; i < next.length; i += 1) {
        if (!Object.is(prev[i], next[i])) return true;
      }
      return false;
    }

    function runEffects() {
      for (let i = 0; i < effects.length; i += 1) {
        const eff = effects[i];
        if (!eff || !eff.pending) continue;
        eff.pending = false;
        if (typeof eff.cleanup === 'function') {
          try { eff.cleanup(); } catch (_) {}
          eff.cleanup = null;
        }
        const res = eff.fn();
        if (typeof res === 'function') eff.cleanup = res;
      }
    }

    let rerenderQueued = false;
    function rerender() {
      if (!currentComp) return;
      rerenderQueued = false;
      cursor = 0;
      lastTree = currentComp(currentProps);
      runEffects();
      if (rerenderQueued) rerender();
    }

    const MiniReact = {
      Fragment: Symbol('Fragment'),
      createElement(type, props, ...children) {
        return { type, props: props || {}, children };
      },
      useState(init) {
        const idx = cursor++;
        if (hooks.length <= idx) {
          hooks[idx] = typeof init === 'function' ? init() : init;
        }
        const setState = (val) => {
          const next = typeof val === 'function' ? val(hooks[idx]) : val;
          if (!Object.is(hooks[idx], next)) {
            hooks[idx] = next;
            rerenderQueued = true;
            if (cursor === 0 || !inRender) rerender();
          }
        };
        return [hooks[idx], setState];
      },
      useRef(init) {
        const idx = cursor++;
        if (hooks.length <= idx) hooks[idx] = { current: init };
        return hooks[idx];
      },
      createContext(value) { return { value }; },
      useContext(context) { return context.value; },
      useMemo(factory, deps) {
        const idx = cursor++;
        if (!hooks[idx] || depsChanged(hooks[idx].deps, deps)) {
          hooks[idx] = { value: factory(), deps };
        }
        return hooks[idx].value;
      },
      useCallback(fn) {
        const idx = cursor++;
        hooks[idx] = fn;
        return fn;
      },
      useEffect(fn, deps) {
        const idx = cursor++;
        const prev = effects[idx];
        if (!prev || depsChanged(prev.deps, deps)) {
          effects[idx] = { fn, deps, cleanup: prev ? prev.cleanup : null, pending: true };
        }
      },
    };

    let inRender = false;
    function mount(Comp, props) {
      currentComp = Comp;
      currentProps = props;
      inRender = true;
      cursor = 0;
      lastTree = currentComp(currentProps);
      inRender = false;
      runEffects();
      if (rerenderQueued) rerender();
      return lastTree;
    }

    function unmount() {
      currentComp = null;
      for (let i = 0; i < effects.length; i += 1) {
        if (effects[i] && typeof effects[i].cleanup === 'function') {
          try { effects[i].cleanup(); } catch (_) {}
        }
      }
    }

    function hasPropInTree(node, propName) {
      if (!node || typeof node !== 'object') return false;
      if (Array.isArray(node)) return node.some((n) => hasPropInTree(n, propName));
      if (node.props && Object.prototype.hasOwnProperty.call(node.props, propName)) return true;
      if (node.children) return hasPropInTree(node.children, propName);
      return false;
    }

    return { MiniReact, mount, unmount, getTree: () => lastTree, hasPropInTree };
  }

  let host = null;
  let FabStack = null;

  beforeEach(() => {
    resetDomAndGlobals();
    host = createMiniReactHost();
    globalThis.React = window.React = host.MiniReact;
    delete window.AlloModules;
    runScriptInWindow('view_fab_stack_module.js');
    FabStack = window.AlloModules.FabStack.FabStack;
  });

  afterEach(() => {
    if (host) host.unmount();
    host = null;
    delete window.AlloModules;
    delete window.React;
    delete globalThis.React;
    resetDomAndGlobals();
  });

  it('keeps view_fab_stack_module.js and desktop/web-app/public/view_fab_stack_module.js identical', () => {
    const built = readSrc('view_fab_stack_module.js');
    const mirrored = readSrc('desktop/web-app/public/view_fab_stack_module.js');
    expect(mirrored).toBe(built);
    expect(built).toContain('allo_sr_quiet_mode');
    expect(built).toContain('alloSrQuiet');
  });

  it('suppresses the FabStack magnifier lens when localStorage allo_sr_quiet_mode is enabled', () => {
    window.localStorage.setItem('allo_magnifier', '1');
    window.localStorage.setItem('allo_sr_quiet_mode', '1');

    host.mount(FabStack, propsFor());

    expect(document.querySelector('[data-allo-magnifier="lens"]')).toBeNull();
    expect(host.hasPropInTree(host.getTree(), 'data-magnifier-toggle')).toBe(false);
  });

  it('immediately removes an active magnifier lens when documentElement.dataset.alloSrQuiet becomes "1"', async () => {
    window.localStorage.setItem('allo_magnifier', '1');

    host.mount(FabStack, propsFor());
    expect(document.querySelector('[data-allo-magnifier="lens"]')).not.toBeNull();
    expect(host.hasPropInTree(host.getTree(), 'data-magnifier-toggle')).toBe(true);

    document.documentElement.dataset.alloSrQuiet = '1';
    await new Promise((r) => setTimeout(r, 30));

    expect(document.querySelector('[data-allo-magnifier="lens"]')).toBeNull();
    expect(host.hasPropInTree(host.getTree(), 'data-magnifier-toggle')).toBe(false);
  });
});

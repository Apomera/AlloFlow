import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { setupLane, laneConfig } from './helpers/research_lane_harness.js';
import { internals as hubInternals } from './helpers/research_hub_harness.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const ReactDOMClient = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const acorn = require('acorn');
const axe = require('axe-core');

const ROOT = process.cwd();
const MIRRORS = presentCopies([
  '',
  path.join('desktop', 'web-app', 'public'),
  path.join('desktop', 'web-app', 'build'),
  path.join('desktop', 'app-build'),
]);

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertFourWayParity(filename) {
  const hashes = MIRRORS.map((dir) => sha256(path.join(ROOT, dir, filename)));
  expect(new Set(hashes).size).toBe(1);
}

function countTypeProps(arg) {
  if (!arg) return 0;
  if (arg.type === 'ObjectExpression') {
    return arg.properties.filter(
      (p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'type'),
    ).length;
  }
  if (arg.type === 'CallExpression' && arg.callee && arg.callee.name === '_extends') {
    return arg.arguments.reduce((acc, a) => acc + countTypeProps(a), 0);
  }
  return 0;
}

function auditModuleAst(filename) {
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  const ast = acorn.parse(code, { ecmaVersion: 2022 });
  let reactBtnTotal = 0;
  let reactBtnUntyped = 0;
  let reactBtnDupType = 0;
  let domBtnTotal = 0;
  let rangeSliders = 0;
  let slidersWithVt = 0;
  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (
      node.type === 'CallExpression' &&
      node.callee &&
      node.callee.type === 'MemberExpression' &&
      node.callee.property &&
      node.callee.property.name === 'createElement' &&
      node.arguments[0] &&
      node.arguments[0].type === 'Literal'
    ) {
      const obj = node.callee.object && node.callee.object.name;
      const tag = node.arguments[0].value;
      const props = node.arguments[1];
      if (tag === 'button') {
        if (obj === 'document') {
          domBtnTotal += 1;
        } else {
          reactBtnTotal += 1;
          const tc = countTypeProps(props);
          if (tc === 0) reactBtnUntyped += 1;
          if (tc > 1) reactBtnDupType += 1;
        }
      } else if (tag === 'input' && obj !== 'document' && props && props.type === 'ObjectExpression') {
        const isRange = props.properties.some(
          (p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'type') && p.value && p.value.value === 'range',
        );
        if (isRange) {
          rangeSliders += 1;
          if (props.properties.some((p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'aria-valuetext'))) {
            slidersWithVt += 1;
          }
        }
      }
    }
    for (const key of Object.keys(node)) {
      const val = node[key];
      if (Array.isArray(val)) val.forEach(walk);
      else if (val && typeof val.type === 'string') walk(val);
    }
  }
  walk(ast);
  return { code, reactBtnTotal, reactBtnUntyped, reactBtnDupType, domBtnTotal, rangeSliders, slidersWithVt };
}

function loadAlloModule(filename) {
  global.React = window.React = React;
  window.AlloIcons = window.AlloIcons || new Proxy({}, { get: () => () => null });
  window.AlloModules = window.AlloModules || {};
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'React', code)(window, document, React);
}

async function runAxe(node) {
  const result = await axe.run(node, {
    iframes: false,
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  return result.violations;
}

let mountEl = null;
let root = null;
let errorSpy = null;

afterEach(async () => {
  if (root) {
    await act(async () => {
      root.unmount();
    });
    root = null;
  }
  if (mountEl) {
    mountEl.remove();
    mountEl = null;
  }
  if (errorSpy) {
    errorSpy.mockRestore();
    errorSpy = null;
  }
  for (const id of [
    'allo-research-lane-engineering-a11y-css',
    'allo-gemini-bridge-a11y-css',
    'allo-info-modal-a11y-css',
    'allo-full-pack-run-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
  localStorage.clear();
  sessionStorage.clear();
});

describe('Other Resources Polish — Wave 100 (ResearchLaneEngineering, ViewGeminiBridge, ViewInfoModal, ViewFullPackRun)', { timeout: 60000 }, () => {
  it('research_lane_engineering_module.js: 4-way parity, AST 48/48 typed buttons, 1/1 slider aria-valuetext, live LaneRoot WCAG CSS, IME/modifier tablist guard, and 0 axe violations', async () => {
    assertFourWayParity('research_lane_engineering_module.js');
    const ast = auditModuleAst('research_lane_engineering_module.js');
    expect(ast.reactBtnTotal).toBe(48);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeSliders).toBe(1);
    expect(ast.slidersWithVt).toBe(1);

    setupLane('engineering');
    const lane = laneConfig('engineering');
    expect(typeof lane.render).toBe('function');

    const StubPrimitive = (props) => React.createElement('div', { 'data-stub': 'true' }, props?.children);
    function EngineeringHarness() {
      const [journal, setJournal] = React.useState(() =>
        Object.assign(hubInternals().emptyJournal(), { activeLane: 'engineering', activeStage: 'define_problem' }),
      );
      return lane.render({
        t: () => '',
        lane,
        journal,
        setJournal,
        ask: async () => ({}),
        addToast: vi.fn(),
        primitives: {
          SuggestionBadge: StubPrimitive,
          ExemplarPair: StubPrimitive,
          VoiceNoteBlock: StubPrimitive,
          CostMeter: StubPrimitive,
        },
        constants: { MAX_AI_CALLS_PER_SESSION: 8, ANSWER_HARD_CAP: 1200, VOICE_NOTE_MAX_SECONDS: 60 },
        onExitLane: vi.fn(),
      });
    }

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(React.createElement(EngineeringHarness));
      await Promise.resolve();
    });

    expect(mountEl.querySelector('[data-research-lane="engineering"]')).toBeTruthy();
    const styleEl = document.getElementById('allo-research-lane-engineering-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors:active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion:reduce)');

    // Modified and IME ArrowRight on tablist must NOT advance stage; plain ArrowRight must advance.
    const tabs = Array.from(mountEl.querySelectorAll('[role="tab"]'));
    expect(tabs.length).toBeGreaterThanOrEqual(6);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');

    await act(async () => {
      tabs[0].focus();
      tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }));
      tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', keyCode: 229, bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(mountEl.querySelectorAll('[role="tab"]')[0].getAttribute('aria-selected')).toBe('true');

    await act(async () => {
      tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(mountEl.querySelectorAll('[role="tab"]')[1].getAttribute('aria-selected')).toBe('true');

    let violations;
    await act(async () => {
      violations = await runAxe(mountEl);
    });
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_gemini_bridge_module.js: 4-way parity, AST 40/40 typed buttons, live BridgeMessageModal WCAG CSS, IME/modifier Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_gemini_bridge_module.js');
    const ast = auditModuleAst('view_gemini_bridge_module.js');
    // 47 = 40 + six send-panel buttons (face-to-face, retry, view, clear confirm/cancel, undo) + student Play message, 2026-11-29.
    expect(ast.reactBtnTotal).toBe(47);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    delete window.AlloModules?.ViewGeminiBridgeModule;
    loadAlloModule('view_gemini_bridge_module.js');
    const { BridgeMessageModal } = window.AlloModules;
    expect(typeof BridgeMessageModal).toBe('function');

    const setBridgeMessage = vi.fn();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(BridgeMessageModal, {
          bridgeMessage: {
            id: 'w100-msg',
            english: 'Great work on your watershed project today!',
            translated: '¡Buen trabajo en tu proyecto hoy!',
            lang: 'Spanish',
            sender: 'Teacher',
            terms: [],
          },
          setBridgeMessage,
          bridgeKaraokeIndex: -1,
          setBridgeKaraokeIndex: vi.fn(),
          bridgeTtsPlaying: false,
          setBridgeTtsPlaying: vi.fn(),
          bridgeTermsSaved: [],
          setBridgeTermsSaved: vi.fn(),
          bridgeProjectionMode: false,
          setBridgeProjectionMode: vi.fn(),
          theme: 'light',
          t: () => '',
        }),
      );
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[data-gemini-bridge="true"][role="dialog"]');
    expect(dialog).toBeTruthy();
    const styleEl = document.getElementById('allo-gemini-bridge-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors:active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion:reduce)');

    // Modified and IME Escape must NOT close modal; plain Escape must invoke close (setBridgeMessage(null)).
    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(setBridgeMessage).not.toHaveBeenCalled();

    let violations;
    await act(async () => {
      violations = await runAxe(mountEl);
    });
    expect(violations).toEqual([]);

    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(setBridgeMessage).toHaveBeenCalledWith(null);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_info_modal_module.js: mirror parity, typed buttons, live InfoModal WCAG CSS, IME/modifier Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('view_info_modal_module.js');
    const ast = auditModuleAst('view_info_modal_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(39);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    delete window.AlloModules?.InfoModal;
    loadAlloModule('view_info_modal_module.js');
    const InfoModal = window.AlloModules?.InfoModal?.InfoModal;
    expect(typeof InfoModal).toBe('function');

    const onClose = vi.fn();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(InfoModal, {
          handleSetInfoModalTabToAbout: vi.fn(),
          handleSetInfoModalTabToAtlas: vi.fn(),
          handleSetInfoModalTabToFeatures: vi.fn(),
          handleSetInfoModalTabToPrivacy: vi.fn(),
          handleSetInfoModalTabToOpenSource: vi.fn(),
          handleSetShowInfoModalToFalse: onClose,
          infoModalTab: 'about',
          safeRemoveItem: vi.fn(),
          setShowInfoModal: vi.fn(),
          setShowWizard: vi.fn(),
          t: () => '',
          isTeacherMode: true,
        }),
      );
      await Promise.resolve();
    });

    const dialog = mountEl.querySelector('[data-info-modal="true"][role="dialog"]');
    expect(dialog).toBeTruthy();
    const styleEl = document.getElementById('allo-info-modal-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors:active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion:reduce)');

    // Modified and IME Escape must NOT close modal; plain Escape must invoke onClose.
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(onClose).not.toHaveBeenCalled();

    let violations;
    await act(async () => {
      violations = await runAxe(mountEl);
    });
    expect(violations).toEqual([]);

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('view_full_pack_run_module.js: 4-way parity, AST 22/22 typed buttons, live FullPackRunView WCAG CSS, and 0 axe violations', async () => {
    assertFourWayParity('view_full_pack_run_module.js');
    const ast = auditModuleAst('view_full_pack_run_module.js');
    expect(ast.reactBtnTotal).toBe(22);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    delete window.AlloModules?.FullPackRunView;
    loadAlloModule('view_full_pack_run_module.js');
    const { FullPackRunView } = window.AlloModules;
    expect(typeof FullPackRunView).toBe('function');

    const iconStub = () => null;
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(FullPackRunView, {
          AlertTriangle: iconStub,
          ArrowDown: iconStub,
          ArrowRight: iconStub,
          ArrowUp: iconStub,
          ChevronDown: iconStub,
          Clock: iconStub,
          Copy: iconStub,
          Cpu: iconStub,
          Download: iconStub,
          Eye: iconStub,
          EyeOff: iconStub,
          ImageIcon: iconStub,
          Plus: iconStub,
          RefreshCw: iconStub,
          Sparkles: iconStub,
          StopCircle: iconStub,
          Trash2: iconStub,
          GUIDED_DELIVERY_GROUPS: [],
          aiCapability: { text: true },
          fullPackRun: null,
          fullPackAddType: 'quiz',
          fullPackTargetGroup: 'none',
          getDefaultTitle: (type) => type,
          gradeLevel: '5th Grade',
          guidedActiveSteps: [],
          guidedMode: false,
          guidedStep: 0,
          hasSourceOrAnalysis: true,
          history: [],
          inputText: 'Plants convert sunlight into energy.',
          isAutoConfigEnabled: true,
          isIndependentMode: false,
          isParentMode: false,
          isProcessing: false,
          isTeacherMode: true,
          leveledTextLanguage: 'English',
          resourceCount: 'Auto',
          selectedLanguages: [],
          studentInterests: [],
          targetStandards: [],
          handlePlanFullPack: vi.fn(),
          setIsAutoConfigEnabled: vi.fn(),
          setResourceCount: vi.fn(),
          t: () => '',
        }),
      );
      await Promise.resolve();
    });

    expect(mountEl.querySelector('[data-full-pack-run="true"]')).toBeTruthy();
    const styleEl = document.getElementById('allo-full-pack-run-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors:active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion:reduce)');

    let violations;
    await act(async () => {
      violations = await runAxe(mountEl);
    });
    expect(violations).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});

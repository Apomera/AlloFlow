import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { setupLane, laneConfig } from './helpers/research_lane_harness.js';
import { internals as hubInternals } from './helpers/research_hub_harness.js';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const ReactDOMClient = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const acorn = require('acorn');
const axe = require('axe-core');
const { source: cerSource } = require('../dev-tools/fixtures/connected_escape_room.cjs');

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
        if (obj === 'document' || obj === 'doc') { // doc = a print window's document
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
  document.getElementById('allo-game-hover-styles')?.remove();
  document.getElementById('allo-research-lane-humanities-a11y-css')?.remove();
  localStorage.clear();
  sessionStorage.clear();
});

describe('Other Resources Polish — Wave 99 (ViewSidebarPanels, Games, ResearchLaneHumanities, ConnectedEscapeRoom)', { timeout: 60000 }, () => {
  it('view_sidebar_panels_module.js: 4-way parity, AST 160/160 typed buttons, 1/1 slider aria-valuetext, live WCAG CSS, IME/modifier Escape guard, and 0 axe violations', async () => {
    const audits = ['view_sidebar_panels_module.js', 'view_sidebar_activities_module.js', 'view_sidebar_practice_module.js'].map(file => {
      assertFourWayParity(file);
      return auditModuleAst(file);
    });
    const total = key => audits.reduce((sum, audit) => sum + audit[key], 0);
    expect(total('reactBtnTotal')).toBeGreaterThanOrEqual(160);
    expect(total('reactBtnUntyped')).toBe(0);
    expect(total('reactBtnDupType')).toBe(0);
    expect(total('rangeSliders')).toBe(1);
    expect(total('slidersWithVt')).toBe(1);

    const t = (k) => k;
    window.AlloLanguageContext = React.createContext({ t });
    window.__alloT = t;
    delete window.AlloModules?.ViewSidebarPanelsModule;
    loadAlloModule('view_sidebar_panels_module.js');
    const { SourceInputShellView, GeneratorActionsView } = window.AlloModules.SidebarPanels;
    expect(typeof SourceInputShellView).toBe('function');
    expect(typeof GeneratorActionsView).toBe('function');

    const sidebarSource = fs.readFileSync(path.join(ROOT, 'view_sidebar_panels_source.jsx'), 'utf8');
    const stubCaps = (fnName) => {
      const start = indexOfOrThrow(sidebarSource, `function ${fnName}(props)`);
      const end = indexOfOrThrow(sidebarSource, '} = props;', { from: start });
      const out = {};
      if (start >= 0 && end > start) {
        const block = sidebarSource.slice(start, end);
        for (const m of block.matchAll(/\b([A-Z][A-Za-z0-9_]*)\b/g)) {
          if (m[1] !== fnName && m[1] !== 'TOOL_CATALOG_GROUPS') out[m[1]] = () => null;
        }
      }
      return out;
    };

    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(
          'div',
          null,
          React.createElement(SourceInputShellView, {
            ...stubCaps('SourceInputShellView'),
            t,
            expandedTools: [],
            toggleTool: vi.fn(),
            guidedMode: false,
            activeView: 'input',
            isTeacherMode: true,
            isParentMode: false,
            isGuidedToolVisible: () => true,
            inputText: 'Photosynthesis converts sunlight into chemical energy in plant leaves.',
            sourceRecord: { version: 1, title: 'Photosynthesis' },
            setSourceReplacement: vi.fn(),
            fileInputRef: { current: { click: vi.fn() } },
            handleSourceFileUpload: vi.fn(),
            pdfProjectLoadEpochRef: { current: 0 },
            capturePdfDocumentIntakeEpoch: () => 1,
            isPdfDocumentIntakeCurrent: () => true,
            startNewPdfAudit: vi.fn(() => 2),
            addToast: vi.fn(),
            rehydrateVerificationHtmlBinding: vi.fn(async (p) => p),
            deriveVerificationState: () => ({ verificationState: 'complete', afterScoreVerified: true }),
            isLiveVerificationHtmlBound: () => false,
            attachVerificationHtmlProof: vi.fn(),
          }),
          React.createElement(GeneratorActionsView, {
            ...stubCaps('GeneratorActionsView'),
            t,
            expandedTools: [],
            toggleTool: vi.fn(),
            guidedMode: false,
            activeView: 'input',
            isTeacherMode: true,
            isGuidedToolVisible: () => true,
            isToolCatalogItemVisible: () => true,
            TOOL_CATALOG_GROUPS: { all: ['math', 'quiz'], essentials: ['math'] },
            guidedActiveSteps: [],
            guidedStep: 0,
            toolCatalogGroup: 'all',
            toolCatalogQuery: '',
            isToolCatalogExpanded: true,
            isToolCatalogHidden: false,
            setExpandedTools: vi.fn(),
            selectedLanguages: [],
            targetStandards: [],
            studentInterests: [],
            differentiationTypes: [],
            differentiationCustomGrades: [],
            leveledTextLanguage: 'English',
            standardMode: 'manual',
            gradeLevel: '5th Grade',
            languageInput: '',
            standardSearchQuery: '',
            manualStandardInput: '',
            interestInput: '',
            foundStandards: [],
          }),
        ),
      );
      await Promise.resolve();
    });

    const stylesText = Array.from(mountEl.querySelectorAll('style'))
      .map((s) => s.textContent || '')
      .join('\n');
    expect(stylesText).toContain('touch-action:manipulation');
    expect(stylesText).toContain('touch-action: manipulation');
    expect(stylesText).toContain('forced-colors: active');
    expect(stylesText).toContain('Highlight');
    expect(stylesText).toContain('prefers-reduced-motion: reduce');

    // Open SourceChangeControl alertdialog and verify IME/modifier Escape guard vs plain Escape.
    const changeBtn = mountEl.querySelector('[data-source-change]');
    expect(changeBtn).toBeTruthy();
    await act(async () => {
      changeBtn.click();
      await Promise.resolve();
    });
    const confirmDialog = mountEl.querySelector('[data-source-change-confirm]');
    expect(confirmDialog).toBeTruthy();

    await act(async () => {
      confirmDialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      confirmDialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(mountEl.querySelector('[data-source-change-confirm]')).toBeTruthy();

    let violations;
    await act(async () => {
      violations = await runAxe(mountEl);
    });
    expect(violations).toEqual([]);

    await act(async () => {
      confirmDialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(mountEl.querySelector('[data-source-change-confirm]')).toBeNull();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('games_module.js + src mirror: 4-way parity, AST 137/137 typed buttons, 3/3 slider aria-valuetext, live TimelineGame WCAG CSS, IME/modifier Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('games_module.js');
    expect(sha256(path.join(ROOT, 'games_source.jsx'))).toBe(
      sha256(path.join(ROOT, 'desktop', 'web-app', 'src', 'games_source.jsx')),
    );
    const ast = auditModuleAst('games_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(137);
    expect(ast.domBtnTotal).toBeGreaterThanOrEqual(1);
    expect((ast.code.match(/\bdoc\.createElement\("button"\);\s*\w+\.type = "button"/g) || []).length).toBe(ast.domBtnTotal);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeSliders).toBe(3);
    expect(ast.slidersWithVt).toBe(3);

    const t = (k) => k;
    window.AlloLanguageContext = React.createContext({ t });
    window.__alloT = t;
    window.fisherYatesShuffle = (arr) => [...arr];
    delete window.__gamesModuleLoaded;
    loadAlloModule('games_module.js');
    const { TimelineGame } = window.AlloModules;
    expect(TimelineGame).toBeTruthy();

    const onClose = vi.fn();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(TimelineGame, {
          events: [
            { id: 'e1', date: '1776', event: 'Declaration signed', details: 'First milestone' },
            { id: 'e2', date: '1787', event: 'Constitution drafted', details: 'Second milestone' },
            { id: 'e3', date: '1791', event: 'Bill of Rights ratified', details: 'Third milestone' },
          ],
          onClose,
          playSound: vi.fn(),
          onScoreUpdate: vi.fn(),
        }),
      );
      await Promise.resolve();
    });

    const styleEl = document.getElementById('allo-game-hover-styles');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('touch-action:manipulation');
    expect(styleEl.textContent).toContain('@media (forced-colors: active)');
    expect(styleEl.textContent).toContain('Highlight');
    expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

    const slider = mountEl.querySelector('input[type="range"]');
    expect(slider).toBeTruthy();
    expect(slider.getAttribute('aria-valuetext')).toMatch(/^\d+px$/);

    const dialog = mountEl.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(onClose).not.toHaveBeenCalled();

    let violations;
    await act(async () => {
      violations = await runAxe(mountEl);
    });
    expect(violations).toEqual([]);

    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('research_lane_humanities_module.js: 4-way parity, AST 59/59 typed buttons, live LaneRoot WCAG CSS, IME/modifier tablist guard, and 0 axe violations', async () => {
    assertFourWayParity('research_lane_humanities_module.js');
    const ast = auditModuleAst('research_lane_humanities_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(59);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    setupLane('humanities');
    const lane = laneConfig('humanities');
    expect(typeof lane.render).toBe('function');

    const StubPrimitive = (props) => React.createElement('div', { 'data-stub': 'true' }, props?.children);
    function HumanitiesHarness() {
      const [journal, setJournal] = React.useState(() =>
        Object.assign(hubInternals().emptyJournal(), { activeLane: 'humanities', activeStage: 'frame_question' }),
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
      root.render(React.createElement(HumanitiesHarness));
      await Promise.resolve();
    });

    expect(mountEl.querySelector('[data-research-lane="humanities"]')).toBeTruthy();
    const styleEl = document.getElementById('allo-research-lane-humanities-a11y-css');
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

  it('connected_escape_room_module.js (+ lesson_board parity): 4-way parity, AST 58/58 typed buttons, live ConnectedSetup WCAG CSS, IME/modifier Escape guard, and 0 axe violations', async () => {
    assertFourWayParity('connected_escape_room_module.js');
    assertFourWayParity('lesson_board_module.js');
    const ast = auditModuleAst('connected_escape_room_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(58);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);

    delete window.AlloModules?.ConnectedEscapeRoomModule;
    loadAlloModule('connected_escape_room_module.js');
    const { ConnectedEscapeRoomSetup } = window.AlloModules;
    expect(typeof ConnectedEscapeRoomSetup).toBe('function');

    const onClose = vi.fn();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mountEl = document.createElement('div');
    document.body.appendChild(mountEl);
    root = ReactDOMClient.createRoot(mountEl);

    await act(async () => {
      root.render(
        React.createElement(ConnectedEscapeRoomSetup, {
          inputText: cerSource,
          callGemini: vi.fn(),
          sessionData: {},
          onClose,
          allowLive: false,
          user: { uid: 'u-w99' },
          appId: 'alloflow-w99',
          t: (k) => k,
        }),
      );
      await Promise.resolve();
    });

    const stylesText = Array.from(mountEl.querySelectorAll('style'))
      .map((s) => s.textContent || '')
      .join('\n');
    expect(stylesText).toContain('touch-action:manipulation');
    expect(stylesText).toContain('@media(forced-colors:active)');
    expect(stylesText).toContain('outline:3px solid Highlight!important');
    expect(stylesText).toContain('@media(prefers-reduced-motion:reduce)');
    expect(stylesText).toContain('scroll-behavior:auto!important');

    const dialog = mountEl.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 229, bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(onClose).not.toHaveBeenCalled();

    let violations;
    await act(async () => {
      violations = await runAxe(mountEl);
    });
    expect(violations).toEqual([]);

    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      await Promise.resolve();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});

import { withLiveRouting } from './helpers/live_session_routing.js';
import { sliceBetween } from './helpers/anchored_slice.js';
import { mailboxLiveSource } from './helpers/mailbox_live.js';
import { describe, it, expect, vi, beforeAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;

beforeAll(() => {
  React = require(path.resolve(modulesDir, 'react'));
  ReactDOMClient = require(path.resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(path.resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, {
    get: (_t, name) => (props) => React.createElement('svg', {
      'data-icon': String(name),
      className: props && props.className,
    }),
  });
});

describe('Fast Wins Batch (Fixes 1-6)', () => {
  it('1. Symbol Runner and Fluency Maze trigger __alloLazyMathFluency and subscribe to module load across hosts & sidebar', () => {
    const map = fs.readFileSync(path.join(ROOT, 'view_lesson_map_source.jsx'), 'utf8');
    expect(map).toContain("onLaunchFluencyMaze: () => launchFluency('math-fluency-maze'");
    expect(sliceBetween(map, 'function launchFluency(', 'openFluencyItem({')).toContain('window.__alloLazyMathFluency?.()');
    const sidebar = fs.readFileSync(path.join(ROOT, 'view_sidebar_panels_source.jsx'), 'utf8');
    expect(sidebar).toMatch(/const launchMaze = \(\) => \{\s*try \{ window\.__alloLazyMathFluency\?\.\(\); \}/);
    expect(sidebar).toMatch(/const openSymbolRunner = \(\) => \{\s*try \{ window\.__alloLazyMathFluency\?\.\(\); \}/);
    for (const rel of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(src).toContain("activeView === 'math-fluency-maze'");
      expect(src).toContain("window.__alloLazyMathFluency?.()");
      expect(src).toContain("window.AlloModules.FluencyMaze || window.AlloModules.MathFluency");
      expect(src).toContain('...View.createWorkspaceActions({');
    }
  });

  it('2. Adventure P2P scene image transfer broadcasts over WebRTC DataChannel (adv_img), welcomes late joiners, and preserves P2P image on sync', () => {
    for (const rel of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = withLiveRouting(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
      expect(mailboxLiveSource).toContain("kind: 'adv_img'");
      expect(mailboxLiveSource).toContain("if (v.kind === 'adv_img')");
      expect(src).toContain('_mbBroadcastAdventureSceneImage');
      expect(src).toContain('_mbSendAdventureSceneImageToChannel');
      expect(src).toContain('liveAdventureSceneImageRef');
      expect(src).toContain('sceneImage: data.activeAdventureState.sceneImage || p2pMatchedImage || null');
    }
  });

  it('3. Find online (URL) and Write with AI close each other when toggled open', () => {
    const sidebar = fs.readFileSync(path.join(ROOT, 'view_sidebar_panels_source.jsx'), 'utf8');
    expect(sidebar).toContain("if (nextOpen && typeof setShowSourceGen === 'function') setShowSourceGen(false);");
    expect(sidebar).toContain("if (nextOpen && typeof setShowUrlInput === 'function') setShowUrlInput(false);");
  });

  it('4. Lesson Plan added-resources banner supports Keep as-is dismissal and stays hidden for the same plan/items', async () => {
    loadAlloModule('view_lesson_plan_module.js');
    const LessonPlanView = window.AlloModules.LessonPlanView;
    expect(typeof LessonPlanView).toBe('function');

    const lpSrc = fs.readFileSync(path.join(ROOT, 'view_lesson_plan_source.jsx'), 'utf8');
    expect(lpSrc).toContain('data-plan-added-dismiss');
    expect(lpSrc).toContain('alloflow_plan_added_kept');
    expect(lpSrc).toContain("tl('lesson_plan.keep_as_is', 'Keep as-is')");
  });

  it('5. FabStack (Student/Reading Tools) can collapse into a slim right-edge tab and mobile resource footer uses responsive non-overlapping grid', async () => {
    localStorage.removeItem('alloflow_tools_tab_collapsed');
    loadAlloModule('view_fab_stack_module.js');
    const FabStack = window.AlloModules.FabStack && window.AlloModules.FabStack.FabStack;
    expect(typeof FabStack).toBe('function');

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    try {
      const props = {
        isTeacherMode: false,
        isFabExpanded: false,
        handleToggleIsFabExpanded: vi.fn(),
        setIsFabExpanded: vi.fn(),
        t: (k) => k,
        activeView: 'output',
        generatedContent: { id: 'r1', type: 'simplified' },
      };
      await act(async () => { root.render(React.createElement(FabStack, props)); });
      // 2026-12-08: no loose "›" beside the launcher; tucking lives in the open panel.
      // Student mode defaults to docked on the right edge so the launcher stays out of the way.
      expect(host.querySelector('[data-fab-collapse-btn]')).toBeNull();
      expect(host.querySelector('[data-fab-edge-tab="true"]')).toBeTruthy();
      expect(host.querySelector('[data-fab-docked="true"]')).toBeTruthy();
      expect(host.querySelector('.alloflow-student-tools-launcher').parentElement.querySelectorAll('button').length).toBe(1);

      await act(async () => { root.render(React.createElement(FabStack, { ...props, isFabExpanded: true })); });
      const dockToggle = host.querySelector('[data-fab-dock-toggle="true"]');
      expect(dockToggle).toBeTruthy();
      expect(dockToggle.getAttribute('aria-pressed')).toBe('true');
      await act(async () => { dockToggle.click(); });
      expect(localStorage.getItem('alloflow_tools_tab_collapsed')).toBe('0');

      await act(async () => { root.render(React.createElement(FabStack, props)); });
      expect(host.querySelector('[data-fab-edge-tab="false"]')).toBeTruthy();
      expect(host.querySelector('[data-fab-docked="false"]')).toBeTruthy();

      await act(async () => { root.render(React.createElement(FabStack, { ...props, isFabExpanded: true })); });
      await act(async () => { host.querySelector('[data-fab-dock-toggle="true"]').click(); });
      expect(localStorage.getItem('alloflow_tools_tab_collapsed')).toBe('1');

      await act(async () => { root.render(React.createElement(FabStack, props)); });
      expect(host.querySelector('[data-fab-edge-tab="true"]')).toBeTruthy();
      expect(host.querySelector('[data-fab-docked="true"]')).toBeTruthy();
    } finally {
      await act(async () => { root.unmount(); });
      host.remove();
      localStorage.removeItem('alloflow_tools_tab_collapsed');
    }

    for (const rel of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(src.includes('moduleKey="ResourceContext.ResourceClarityFooter"')).toBe(true);
    }
    {
      const src = fs.readFileSync(path.join(ROOT, 'resource_clarity_footer_source.jsx'), 'utf8');
      expect(src.includes('grid grid-cols-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]')).toBe(true);
      // The grid sits on a wrapper inside the nav: the phone rule for tab strips
      // (nav[aria-label] > button, min-width: max-content) made the titles overlap.
      // 2026-12-14: 4f44d6326a makes the row a centered flex line when Previous/Next are hidden (hideNavButtons);
      // otherwise it is the same grid, still on the wrapper and never on the nav.
      expect(/<nav aria-label=\{text\('resource_nav\.label', 'Resource navigation'\)\}><div data-resource-nav-row className=(?:"|\{hideNavButtons && !sync \? 'flex [^']*' : ')grid grid-cols-2 sm:grid-cols-\[minmax\(0,1fr\)_auto_minmax\(0,1fr\)\]/.test(src)).toBe(true);
      expect(/<nav aria-label=\{text\('resource_nav\.label'[^>]*className="grid/.test(src)).toBe(false);
    }
  });

  it('6. Lesson Plan prompt enforces strict single-language output across all fields including successCriteria', () => {
    loadAlloModule('prompts_library_module.js');
    const factory = window.AlloModules.PromptsLibrary || window.AlloModules.createPromptsLibrary;
    const lib = typeof factory === 'function' ? factory({ STEM_TOOL_REGISTRY: [] }) : factory;
    expect(lib && typeof lib.buildLessonPlanPrompt === 'function').toBe(true);
    const prompt = lib.buildLessonPlanPrompt({
      context: 'Music rhythm and harmony',
      assetManifest: 'Glossary, Quiz',
      language: 'English',
      gradeLevel: '7th Grade',
      sourceTopic: 'Music',
    });
    expect(prompt).toContain('SINGLE LANGUAGE OUTPUT (STRICT)');
    expect(prompt).toContain('NEVER drift into another language');
    expect(prompt).toContain('strictly in English');
  });
});

import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(modulesDir, 'react'));
const { act } = React;
const { createRoot } = require(resolve(modulesDir, 'react-dom/client'));
const axe = require(resolve(modulesDir, 'axe-core'));

let Hub;
let host;
let root;

function mountHub(overrides = {}) {
  const props = {
    showEducatorHub: true,
    isTeacherMode: true,
    setShowEducatorHub: vi.fn(),
    startLessonFlow: vi.fn(),
    openTeachingWorkspace: vi.fn(),
    openTeacherDashboard: vi.fn(),
    openDirectionsComposer: vi.fn(),
    openWhiteboard: vi.fn(),
    openCommunicationsStudio: vi.fn(),
    setBridgeSendOpen: vi.fn(),
    setShowClassAnalytics: vi.fn(),
    setIsDynamicAssessmentOpen: vi.fn(),
    setShowBehaviorLens: vi.fn(),
    setIsSymbolStudioOpen: vi.fn(),
    setIsAlloStudioOpen: vi.fn(),
    setIsAccessibilityLabOpen: vi.fn(),
    setShowRecentQrShares: vi.fn(),
    t: () => '',
    ...overrides,
  };
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root.render(React.createElement(Hub, props));
  });
  return props;
}

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = globalThis.React = React;
  loadAlloModule('view_educator_hub_modal_module.js');
  Hub = window.AlloModules.EducatorHubModal.EducatorHubModal;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
  localStorage.clear();
  sessionStorage.clear();
});

describe('Educator Hub — MagicSchool-style Quick Tools view', () => {
  it('renders Quick Tools tab with 13 curated 1-click teacher recipes without altering Browse tool count', async () => {
    const props = mountHub();
    expect(host.querySelectorAll('[data-hub-id]:not([hidden])')).toHaveLength(26);

    const quickTab = host.querySelector('[data-educator-view="quick"]');
    expect(quickTab).toBeTruthy();
    act(() => quickTab.click());

    const section = host.querySelector('#educator-quick');
    expect(section.hidden).toBe(false);
    const recipes = Array.from(section.querySelectorAll('[data-quick-tool-id]'));
    expect(recipes.length).toBe(13);

    // Filter by Family & Translate category pill
    const familyBtn = section.querySelector('[data-quick-category="family"]');
    expect(familyBtn).toBeTruthy();
    act(() => familyBtn.click());
    const filtered = Array.from(section.querySelectorAll('[data-quick-tool-id]'));
    expect(filtered.map(el => el.dataset.quickToolId)).toEqual(['quick-family-update', 'quick-multilingual-bridge']);

    // 1-click launch triggers underlying Communications Studio and closes modal
    act(() => filtered[0].click());
    expect(props.openCommunicationsStudio).toHaveBeenCalledTimes(1);
    expect(props.setShowEducatorHub).toHaveBeenCalledWith(false);

    // Accessibility check on Quick Tools view
    const axeResults = await axe.run(host.querySelector('[role="dialog"]'), {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    });
    expect(axeResults.violations.filter(v => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });

  it('launches a 3-part exit ticket sequence directly into Teaching Workspace in 1 click', () => {
    const props = mountHub();
    act(() => host.querySelector('[data-educator-view="quick"]').click());
    const exitBtn = host.querySelector('[data-quick-tool-id="quick-exit-ticket"]');
    expect(exitBtn).toBeTruthy();
    act(() => exitBtn.click());
    expect(props.openTeachingWorkspace).toHaveBeenCalledTimes(1);
    expect(props.openTeachingWorkspace.mock.calls[0][0].sequence.steps).toHaveLength(3);
    expect(props.setShowEducatorHub).toHaveBeenCalledWith(false);
  });

  it('strictly enforces Family Mode role scope inside Quick Tools', () => {
    mountHub({ isParentMode: true });
    act(() => host.querySelector('[data-educator-view="quick"]').click());
    const ids = Array.from(host.querySelectorAll('[data-quick-tool-id]')).map(el => el.dataset.quickToolId);
    // School-professional and clinical tools must never leak into Family Quick Tools
    expect(ids).not.toContain('quick-family-update');
    expect(ids).not.toContain('quick-multilingual-bridge');
    expect(ids).not.toContain('quick-cbm-rti');
    expect(ids).not.toContain('quick-iep-dynamic');
    expect(ids).not.toContain('quick-behavior-abc');
    expect(ids).not.toContain('quick-exit-ticket');
    // Family-safe tools remain available
    expect(ids).toContain('quick-text-leveler');
    expect(ids).toContain('quick-worksheet-designer');
    expect(ids).toContain('quick-pdf-fixer');
  });

  it('keeps root and public mirror identical', () => {
    const built = readFileSync(resolve(process.cwd(), 'view_educator_hub_modal_module.js'), 'utf8');
    const pub = readFileSync(resolve(process.cwd(), 'desktop/web-app/public/view_educator_hub_modal_module.js'), 'utf8');
    expect(pub).toBe(built);
  });
});

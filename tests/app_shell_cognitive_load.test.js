import { describe, expect, it } from 'vitest';
// Host files (ANTI, its mirror, App.jsx) come back with the code moved out of them (host_handlers_source.jsx,
// allo_command_context_source.js, CDN view sources) put back; every other file reads unchanged.
import { readFileSync } from './helpers/host_source.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const app = readFileSync('AlloFlowANTI.txt', 'utf8');
const generatedApp = readFileSync('desktop/web-app/src/App.jsx', 'utf8');
const tabs = readFileSync('view_sidebar_tabs_nav_source.jsx', 'utf8');
const sidebarSource = readFileSync('view_sidebar_panels_source.jsx', 'utf8');

describe('AlloFlow focused workspace shell', () => {
  it('uses one 1100px controller for split and single-pane layouts', () => {
    expect(app).toContain("window.innerWidth >= 1100");
    expect(app).toContain("window.matchMedia('(min-width: 1100px)')");
    expect(app).not.toContain('flex flex-col md:flex-row');
    expect(app).toContain("flexDirection: isWide ? 'row' : 'column'");
    expect(app).toContain('{isWide && !isFullscreen && !isZenMode && !(isTeacherMode && lessonMapMode) && (');
  });

  it('offers a touch-sized Create, Preview, and History switch on narrow screens', () => {
    // i18n'd in the 2026-08 workspace sweep; the English fallback keeps the pin honest.
    expect(app).toContain('moduleKey="SidebarTabsNav.WorkspacePaneTabs"');
    expect(tabs).toContain("aria-label={t('a11y.choose_workspace_view') || 'Choose a workspace view'}");
    for (const id of ['workspace-tab-create', 'workspace-tab-preview', 'workspace-tab-history']) {
      expect(tabs).toContain(`id="${id}"`);
    }
    expect(tabs).toContain('min-h-[44px]');
    expect(app).toContain('id="workspace-sidebar-pane"');
    expect(app).toContain('id="workspace-preview-pane"');
    expect(app).toContain("display: (!isWide && workspacePane !== 'preview'");
  });

  it('keeps Guided Mode bound to the real authoring controls', () => {
    expect(app).toContain("if (guidedMode) {\n      // A new Guided step always starts beside its real authoring control.");
    expect(app).toContain("const needsPaneSwitch = !isWide && workspacePane !== 'create';");
    expect(app).toContain("window.requestAnimationFrame(() => window.requestAnimationFrame(focusTarget))");
    // 2026-10-16 onboarding integration (Tyler's 955d6d030, "Class & Materials in Guided Mode"):
    // the compact materials tab stays usable during Guided Mode instead of being locked.
    const materialsTab = sliceBetween(tabs, 'id="workspace-tab-history"', '{materialsTabLabel}', { file: 'view_sidebar_tabs_nav_source.jsx', label: 'materials tab' });
    expect(materialsTab).toContain("setWorkspacePane('history');");
    expect(materialsTab).not.toContain('disabled={guidedMode}');
    expect(app).toContain("const hiddenToolCatalogSelector = (guidedMode || runTour || !hasToolCatalogControls) ? ''");
  });

  it('reduces catalog noise without removing tools or Guided targets', () => {
    expect(sidebarSource).toContain('data-testid="tool-catalog-controls"');
    expect(sidebarSource).toContain('<label htmlFor="tool-catalog-search"');
    expect(sidebarSource).toContain('id="tool-catalog-search"');
    expect(app).toContain('window.AlloModules && window.AlloModules.ToolCatalogControls');
    expect(app).toContain('data-testid="tool-catalog-controls-fallback"');
    expect(app).toContain("toolCatalogGroup === 'all'");
    expect(app).toContain("guidedMode ? Array.from(new Set([...prev, id])) : [id]");
    expect(app).toContain('${hiddenToolCatalogSelector ? `${hiddenToolCatalogSelector}{display:none!important;}` : \'\'}');
  });

  it('makes the desktop splitter keyboard operable and keeps generated output current', () => {
    expect(app).toContain('role="separator"');
    expect(app).toContain("aria-label={t('a11y.resize_panes') || 'Resize Create and Preview panes'}");
    expect(app).toContain("['ArrowLeft', 'ArrowRight', 'Home', 'End']");
    expect(app).toContain("setLeftWidth(width => Math.max(20, Math.min(70");
    expect(generatedApp).toContain('id="workspace-preview-pane"');
    expect(generatedApp).toContain('window.AlloModules && window.AlloModules.ToolCatalogControls');
  });

  it('keeps notifications readable, dismissible, and clear of variable-height chrome', () => {
    expect(app).toContain('const dismissToast = (id) =>');
    expect(app).toContain("const baseDuration = type === 'error' ? 10000");
    expect(app).toContain('baseDuration + readingDuration');
    expect(app).toContain('const toastTimersRef = useRef(new Map())');
    expect(app).toContain('return next.slice(-3)');
    expect(app).toContain('onPointerEnter={() => pauseToastDismiss(toast.id)}');
    expect(app).toContain('onFocus={() => pauseToastDismiss(toast.id)}');
    // Toasts moved to the top band in the 2026-08 sweep (bottom placements
    // collide with the launcher/DA pills; see the in-source rationale) and sit
    // below the measured header height.
    expect(app).toContain("top: `calc(${Math.max(0, mainTopOffset)}px + 0.75rem)`");
    expect(app).toContain('z-[170]');
    expect(app).toContain("onClick={() => dismissToast(toast.id)}");
    expect(app).toContain("'Dismiss notification'");
    expect(app).not.toContain('fixed top-44 left-1/2 -translate-x-1/2 z-[400]');
    expect(app).not.toContain("aria-label={t('common.notifications') || 'Notifications'}");
  });

  it('uses an editorial source-first empty state with restrained secondary routes', () => {
    expect(app).toContain("(t('input.empty_eyebrow') || 'Start here')");
    expect(app).toContain("t('tools.source') || 'Source Material'");
    expect(app).toContain('{isTeacherMode && !guidedMode && (');
    expect(app).toContain("].filter(a => a.key !== 'write').map((a) => {");
    expect(app).toContain("const ActionIcon = a.key === 'book' ? BookOpen");
    expect(app).toContain("history.length > 0 && !guidedMode");
    expect(app).toContain("if (!isWide) setWorkspacePane('history')");
    expect(app).toContain("behavior: disableAnimations ? 'auto' : 'smooth'");
    expect(app).not.toContain('{a.emoji}</span>');

    const findAction = app.match(/{ key: 'find'[^\n]+/)?.[0] || '';
    const generateAction = app.match(/{ key: 'generate'[^\n]+/)?.[0] || '';
    expect(findAction).toContain("setWorkspacePane('create')");
    expect(generateAction).toContain("setWorkspacePane('create')");
  });

  it('keeps the generated application synchronized with finishing-pass shell changes', () => {
    for (const marker of [
      'const toastTimersRef = useRef(new Map())',
      "top: `calc(${Math.max(0, mainTopOffset)}px + 0.75rem)`",
      "t('tools.source') || 'Source Material'",
      "].filter(a => a.key !== 'write').map((a) => {",
    ]) {
      expect(generatedApp).toContain(marker);
    }
  });
});

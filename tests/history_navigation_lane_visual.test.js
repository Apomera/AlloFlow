import { describe, expect, it } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');

const historySource = read('view_history_panel_source.jsx');
const historyBuilt = read('view_history_panel_module.js');
const historyPublic = read('desktop/web-app/public/view_history_panel_module.js');
const tabsSource = read('view_sidebar_tabs_nav_source.jsx');
const tabsBuilt = read('view_sidebar_tabs_nav_module.js');
const tabsPublic = read('desktop/web-app/public/view_sidebar_tabs_nav_module.js');

describe('calm History/Create navigation lane', () => {
  it('keeps the role-aware History title on a neutral surface with quiet status styling', () => {
    expect(historySource).toContain("isTeacherMode ? t('sidebar.resource_pack_history') : t('sidebar.my_resources')");
    expect(historySource).toContain('allo-premium-history bg-white text-slate-900');
    expect(historySource).toContain('text-xs font-medium text-slate-500');
    expect(historySource).not.toContain('allo-premium-history bg-slate-950');
  });

  it('renders title, localized type, and date before secondary resource metadata', () => {
    const titleIndex = historySource.indexOf('{itemTitle}', historySource.indexOf('className="text-sm font-bold'));
    const typeIndex = historySource.indexOf('{itemTypeLabel}', titleIndex);
    const dateIndex = historySource.indexOf('<time dateTime={itemDateTime}>', typeIndex);
    const unitIndex = historySource.indexOf('{itemUnit && (', dateIndex);
    expect(titleIndex).toBeGreaterThan(-1);
    expect(typeIndex).toBeGreaterThan(titleIndex);
    expect(dateIndex).toBeGreaterThan(typeIndex);
    expect(unitIndex).toBeGreaterThan(dateIndex);
    expect(historySource).toContain('border-l-indigo-600 bg-indigo-50/70');
  });

  it('keeps every secondary History capability in explicit, non-hover-only controls', () => {
    const requiredHelpKeys = [
      'history_device_storage',
      'history_load_project',
      'history_save_teacher',
      'history_max_toggle',
      'history_share_pack',
      'history_settings',
      'history_clear_button',
      'history_rename_btn',
      'history_move_to_unit_btn',
      'resource_delete_button',
    ];
    for (const key of requiredHelpKeys) expect(historySource).toContain(`data-help-key="${key}"`);
    // Teacher backup, shareable lesson, and student locked view are consolidated into the
    // single Save Project dialog (3-option radio chooser) rather than two separate menu rows.
    expect(historySource).not.toContain('data-help-key="history_save_student"');
    const host = read('AlloFlowANTI.txt');
    const dialog = sliceBetween(host, '{showSaveModal && (', '{isTranslateModalOpen && ', { file: 'AlloFlowANTI.txt' });
    expect(dialog).toContain('moduleKey="SidebarPanels.SaveProjectForm"');
    const saveModal = read('view_sidebar_panels_source.jsx').split('function SaveProjectForm(')[1];
    expect(saveModal).toContain('value="full"');
    expect(saveModal).toContain('value="lesson"');
    expect(saveModal).toContain('value="student"');
    expect(saveModal).toContain('data-help-key="history_save_student"');
    expect(historySource).toContain('aria-keyshortcuts={canReorderResources');
    expect(historySource).toContain('handleRestoreView(item);');
    expect(historySource).not.toContain('opacity-0 group-hover:opacity-100');
  });

  it('renders Venn Diagram bullets as real Unicode bullets instead of literal &bull; entities', () => {
    const renderersSource = read('view_renderers_source.jsx');
    const renderersBuilt = read('view_renderers_module.js');
    const renderersPublic = read('desktop/web-app/public/view_renderers_module.js');
    expect(renderersSource).not.toContain('_alloW2T("renderers.ui.bull"');
    expect(renderersSource).toContain('<span aria-hidden="true">•</span> {resolveOutlineText(it, items_en?.[i])}');
    expect(renderersBuilt).not.toContain('"&bull;"');
    expect(renderersBuilt).toBe(renderersPublic);
  });

  it('retains the Create/History tab contract with visible fallback labels and roving focus', () => {
    expect(tabsSource).toContain("translatedLabel('sidebar.create_tab', 'Create')");
    // a023e75fa (2026-10-16): the History tab is named for the role (rendered behavior in
    // sidebar_tabs_navigation_a11y.test.js); every name keeps a visible English fallback.
    for (const [key, fallback] of [['sidebar.class_materials_tab', 'Class & Materials'], ['sidebar.materials_tab', 'Materials'], ['sidebar.my_resources_tab', 'My Resources']]) {
      expect(tabsSource).toContain(`translatedLabel('${key}', '${fallback}')`);
    }
    expect(tabsSource).toContain('role="tablist"');
    expect(tabsSource).toContain('id="tab-create"');
    expect(tabsSource).toContain('id="tab-history"');
    // f5b045fc9 (2026-09-20): each tab controls a whole sidebar panel that names it back.
    expect(tabsSource).toContain('aria-controls="sidebar-create-panel"');
    expect(tabsSource).toContain('aria-controls="sidebar-history-panel"');
    const host = read('AlloFlowANTI.txt');
    expect(host).toContain("id=\"sidebar-create-panel\"\n            role={isWide ? 'tabpanel' : undefined}\n            aria-labelledby={isWide ? 'tab-create' : undefined}");
    expect(host).toContain("id={isTeacherMode ? 'sidebar-history-panel' : undefined}\n            role={isTeacherMode && isWide ? 'tabpanel' : undefined}\n            aria-labelledby={isTeacherMode && isWide ? 'tab-history' : undefined}");
    expect(tabsSource).toContain("tabIndex={activeSidebarTab === 'create' ? 0 : -1}");
    expect(tabsSource).toContain("tabIndex={activeSidebarTab === 'history' ? 0 : -1}");
    // Arrow keys now wrap both ways between the two tabs; the keyboard behavior itself is
    // exercised on the rendered module in sidebar_tabs_navigation_a11y.test.js.
    expect(tabsSource).toContain("if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'End') focusSiblingTab(event, historyTabRef);");
    expect(tabsSource).toContain("if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home') focusSiblingTab(event, createTabRef);");
    expect(tabsSource).not.toContain('pulse-history');
  });

  it('keeps each generated root/public runtime pair identical', () => {
    expect(historyBuilt).toBe(historyPublic);
    expect(tabsBuilt).toBe(tabsPublic);
  });
});

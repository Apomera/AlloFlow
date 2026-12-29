import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const DummyIcon = (props) => React.createElement('span', { 'aria-hidden': 'true', className: props?.className || '' });
let EducatorHubModal;
let AssignmentCenterModal;
let HistoryPanel;

const mounted = [];
function mount(element) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  mounted.push({ host, root });
  act(() => {
    root.render(element);
  });
  return { host, root };
}

function key(el, k, extra = {}) {
  const ev = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra });
  act(() => {
    el.dispatchEvent(ev);
  });
  return ev;
}

function setInput(el, value) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

beforeAll(() => {
  window.React = globalThis.React = React;
  window.AlloIcons = new Proxy({}, { get: () => DummyIcon, has: () => true });
  window.AlloLanguageContext = React.createContext({ t: () => '' });
  window.matchMedia = window.matchMedia || (() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  loadAlloModule('view_misc_modals_module.js');
  loadAlloModule('view_educator_hub_modal_module.js');
  loadAlloModule('view_assignment_center_module.js');
  loadAlloModule('view_history_panel_module.js');
  EducatorHubModal = window.AlloModules.EducatorHubModal.EducatorHubModal;
  AssignmentCenterModal = window.AlloModules.AssignmentCenter.AssignmentCenterModal;
  HistoryPanel = window.AlloModules.HistoryPanel.HistoryPanel || window.AlloModules.HistoryPanel;
});

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
  window.__alloFocusTrapStack = [];
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Round 18 keyboard nav, search ArrowDown bridges, focus recovery, and layered Escape across Educator Hub, Assignment Center, and History Panel', () => {
  it('EducatorHubModal: top view switcher & category filter arrow nav, search ArrowDown, Clear filters focus return, and exit-ticket disclosure Escape', () => {
    const closeHub = vi.fn();
    const noop = vi.fn();
    const { host } = mount(React.createElement(EducatorHubModal, {
      showEducatorHub: true,
      setShowEducatorHub: closeHub,
      handleFileUpload: noop,
      openExportPreview: noop,
      pdfAuditResult: null,
      pdfFixLoading: false,
      pdfFixResult: null,
      setIsAccessibilityLabOpen: noop,
      setIsCommunityCatalogOpen: noop,
      setIsSymbolStudioOpen: noop,
      setPdfAuditResult: noop,
      setShowAccessibilityHelper: noop,
      setShowAnalyticsModal: noop,
      setShowAssignmentCenter: noop,
      setShowBackupModal: noop,
      setShowDataExportModal: noop,
      setShowLearningWebExplorer: noop,
      setShowLivePolling: noop,
      setShowSeatingChart: noop,
      setShowSubmissionInbox: noop,
      setShowTemplateLibrary: noop,
      setShowVisualSupports: noop,
      t: () => '',
    }));

    // 1. Top view switcher (.eh-nav) ArrowRight / End / Home
    const navBtns = [...host.querySelectorAll('.eh-nav button')];
    expect(navBtns.length).toBeGreaterThanOrEqual(2);
    navBtns[0].focus();
    key(navBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(navBtns[1]);
    key(navBtns[1], 'End');
    expect(document.activeElement).toBe(navBtns[navBtns.length - 1]);
    key(navBtns[navBtns.length - 1], 'Home');
    expect(document.activeElement).toBe(navBtns[0]);

    // Switch to Browse view -> test category filter arrow nav + search ArrowDown + Clear filters focus return
    const browseBtn = host.querySelector('[data-educator-view="browse"]');
    expect(browseBtn).toBeTruthy();
    act(() => browseBtn.click());

    const catBtns = [...host.querySelectorAll('[data-hub-section-filter-bar="true"] button')];
    expect(catBtns.length).toBeGreaterThanOrEqual(2);
    catBtns[0].focus();
    key(catBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(catBtns[1]);
    key(catBtns[1], 'End');
    expect(document.activeElement).toBe(catBtns[catBtns.length - 1]);
    key(catBtns[catBtns.length - 1], 'Home');
    expect(document.activeElement).toBe(catBtns[0]);

    const searchInput = host.querySelector('#educator-hub-search');
    expect(searchInput).toBeTruthy();
    searchInput.focus();
    key(searchInput, 'ArrowDown');
    expect(document.activeElement).not.toBe(searchInput);
    expect(document.activeElement.tagName).toBe('BUTTON');

    // Type a query that shows Clear filters, click Clear filters -> focus returns to search input
    setInput(searchInput, 'zzzz-no-such-tool');
    const clearFiltersBtn = [...host.querySelectorAll('#educator-browse button')].find(b => /Clear filters/i.test(b.textContent));
    expect(clearFiltersBtn).toBeTruthy();
    act(() => clearFiltersBtn.click());
    expect(searchInput.value).toBe('');
    expect(document.activeElement).toBe(searchInput);
    expect(closeHub).not.toHaveBeenCalled();
  });

  it('AssignmentCenterModal: search ArrowDown to assignment list, Clear button & zero-match Reset search focus return', () => {
    const noop = vi.fn();
    const makeRow = (id, title) => ({
      viewKey: id,
      lifecycle: 'active',
      lifecycleLabel: 'Active',
      title,
      resourceCount: 1,
      hasSharedActivity: false,
      participantCount: 2,
      pendingCount: 0,
      approvedCount: 2,
      hiddenCount: 0,
      expiresLabel: 'Oct 10',
      linkLabel: 'Link',
      canExtend: true,
      canDuplicate: true,
      canRevoke: true,
      onManage: noop,
      onCopyLink: noop,
      onExtend: noop,
      onDuplicate: noop,
      onRevoke: noop,
      onRemoveRecord: noop,
    });
    const rows = [
      makeRow('r1', 'Photosynthesis Lab'),
      makeRow('r2', 'Cell Division Quiz'),
      makeRow('r3', 'Ecosystem Essay'),
      makeRow('r4', 'Water Cycle Diagram'),
      makeRow('r5', 'Food Web Notes'),
    ];
    const closeModal = vi.fn();
    const { host } = mount(React.createElement(AssignmentCenterModal, {
      isOpen: true,
      onClose: closeModal,
      t: () => '',
      rowViews: rows,
      visibleRowViews: rows,
      filter: 'all',
      onFilterChange: noop,
      onRefresh: noop,
      onExportCsv: noop,
      onCreate: noop,
      createDisabled: false,
      refreshing: false,
    }));

    const searchInput = host.querySelector('#assignment-center-search');
    expect(searchInput).toBeTruthy();

    // 1. ArrowDown from search focuses first assignment row button
    searchInput.focus();
    key(searchInput, 'ArrowDown');
    const list = host.querySelector('[data-assignment-rows-list="true"]');
    expect(list.contains(document.activeElement)).toBe(true);
    expect(document.activeElement.tagName).toBe('BUTTON');

    // 2. Typing + clicking Clear restores focus to #assignment-center-search
    setInput(searchInput, 'Cell');
    const clearBtn = host.querySelector('[data-assignment-search-clear="true"]');
    expect(clearBtn).toBeTruthy();
    act(() => clearBtn.click());
    expect(searchInput.value).toBe('');
    expect(document.activeElement).toBe(searchInput);

    // 3. Zero-match Reset search restores focus to #assignment-center-search
    setInput(searchInput, 'no-such-assignment');
    const resetBtn = host.querySelector('[data-assignment-search-reset="true"]');
    expect(resetBtn).toBeTruthy();
    act(() => resetBtn.click());
    expect(searchInput.value).toBe('');
    expect(document.activeElement).toBe(searchInput);
    expect(closeModal).not.toHaveBeenCalled();
  });

  it('HistoryPanel: resource search Clear & Clear filters restore focus to search input without stealing focus on unit switch', () => {
    const rafQueue = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    const history = [
      { id: 'h1', type: 'simplified', title: 'Solar System Reading', unitId: 'u1', timestamp: Date.now() },
      { id: 'h2', type: 'quiz', title: 'Gravity Check', unitId: 'u1', timestamp: Date.now() - 1000 },
    ];
    function HistoryHarness() {
      const [unit, setUnit] = React.useState('all');
      return React.createElement(HistoryPanel, {
        t: k => k,
        history,
        units: [{ id: 'u1', name: 'Space' }],
        activeUnitId: unit,
        setActiveUnitId: setUnit,
        isTeacherMode: true,
        isIndependentMode: false,
        isOrganizing: false,
        isSyncMode: false,
        isHistoryMaximized: false,
        editingId: null,
        selectedResourceIds: new Set(),
        generatedContent: history[0],
        getDefaultTitle: type => type,
        getIconForType: () => React.createElement('span', { 'aria-hidden': 'true' }),
        handleRestoreView: vi.fn(),
        handleDeleteItem: vi.fn(),
        handleRenameItem: vi.fn(),
        handleToggleOrganizing: vi.fn(),
        handleSetIsUnitModalOpenToTrue: vi.fn(),
        handleSetIsUnitModalOpenToFalse: vi.fn(),
        handleDeleteUnit: vi.fn(),
        handleClearHistory: vi.fn(),
      });
    }

    const { host } = mount(React.createElement(HistoryHarness));
    const searchInput = host.querySelector('[data-history-resource-search="true"]');
    expect(searchInput).toBeTruthy();

    // 1. Typing + clicking Clear search restores focus to search input
    setInput(searchInput, 'Gravity');
    const clearSearchBtn = host.querySelector('[data-history-search-clear="true"]');
    expect(clearSearchBtn).toBeTruthy();
    act(() => clearSearchBtn.click());
    expect(searchInput.value).toBe('');
    expect(document.activeElement).toBe(searchInput);

    // 2. Typing + clicking Clear filters restores focus to search input via rAF
    setInput(searchInput, 'Solar');
    const clearFiltersBtn = [...host.querySelectorAll('button')].find(b => b.textContent.trim() === 'history.clear_filters');
    expect(clearFiltersBtn).toBeTruthy();
    clearFiltersBtn.focus();
    act(() => clearFiltersBtn.click());
    while (rafQueue.length) act(() => rafQueue.shift()());
    expect(searchInput.value).toBe('');
    expect(document.activeElement).toBe(searchInput);

    // 3. Changing unit select keeps focus on the unit select (does NOT steal focus to search input)
    const unitSelect = host.querySelector('[data-help-key="history_filter_unit_select"]');
    expect(unitSelect).toBeTruthy();
    unitSelect.focus();
    act(() => {
      unitSelect.value = 'u1';
      unitSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    while (rafQueue.length) act(() => rafQueue.shift()());
    expect(document.activeElement).toBe(unitSelect);
  });
});

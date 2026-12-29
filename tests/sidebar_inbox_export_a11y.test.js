import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let WorkspacePaneTabs;
let SubmissionInbox;
let origHistoryIcon;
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
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  window.AlloLanguageContext = React.createContext({ t: () => '' });
  origHistoryIcon = window.History;
  window.History = () => null;
  window.matchMedia = window.matchMedia || (() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  loadAlloModule('view_sidebar_tabs_nav_module.js');
  WorkspacePaneTabs = window.AlloModules.SidebarTabsNav.WorkspacePaneTabs;
  loadAlloModule('view_submission_inbox_module.js');
  SubmissionInbox = window.AlloModules.SubmissionInbox.SubmissionInbox || window.AlloModules.SubmissionInbox;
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

describe('Round 19 RTL tablists, filter focus recovery, and layered Escape across Sidebar Tabs, Submission Inbox, and Export Preview', () => {
  it('WorkspacePaneTabs: LTR & RTL Arrow/Home/End tablist navigation and reduced-motion classes', () => {
    function TabsHarness({ dir = 'ltr' }) {
      const [pane, setPane] = React.useState('create');
      return React.createElement('div', { dir, style: { direction: dir } },
        React.createElement(WorkspacePaneTabs, {
          t: () => '',
          workspacePane: pane,
          setWorkspacePane: setPane,
          handleSetActiveSidebarTabToCreate: () => {},
          setActiveSidebarTab: () => {},
          setIsHistoryPulsing: () => {},
          isTeacherMode: true,
          generatedContent: { id: 'g1' },
          materialsTabLabel: 'Materials',
        })
      );
    }

    // 1. LTR: ArrowRight moves create -> preview -> materials; Home/End jump cleanly
    const ltr = mount(React.createElement(TabsHarness, { dir: 'ltr' }));
    const ltrTabs = [...ltr.host.querySelectorAll('[role="tab"]')];
    expect(ltrTabs).toHaveLength(3);
    expect(ltrTabs[0].className).toContain('motion-reduce:transition-none');
    ltrTabs[0].focus();
    key(ltrTabs[0], 'ArrowRight');
    expect(document.activeElement).toBe(ltrTabs[1]);
    expect(ltrTabs[1].getAttribute('aria-selected')).toBe('true');
    key(ltrTabs[1], 'End');
    expect(document.activeElement).toBe(ltrTabs[2]);
    key(ltrTabs[2], 'Home');
    expect(document.activeElement).toBe(ltrTabs[0]);

    // 2. RTL: ArrowLeft moves forward (create -> preview)
    const rtl = mount(React.createElement(TabsHarness, { dir: 'rtl' }));
    const rtlTabs = [...rtl.host.querySelectorAll('[role="tab"]')];
    rtlTabs[0].focus();
    key(rtlTabs[0], 'ArrowLeft');
    expect(document.activeElement).toBe(rtlTabs[1]);
    expect(rtlTabs[1].getAttribute('aria-selected')).toBe('true');
  });

  it('SubmissionInbox: gradebook Reset filters restores search focus, and exports <details> Escape collapses without closing modal', () => {
    const ts = '2026-12-28T15:00:00.000Z';
    localStorage.setItem('alloflow_offline_grades', JSON.stringify({
      saved1: {
        source: 'offline-html',
        nickname: 'Student Alpha',
        className: 'Period 1',
        docTitle: 'Photosynthesis Notes',
        submittedAt: ts,
        gradedAt: ts,
        responses: { r1: 'Plants make glucose.' },
        grades: { r1: { score: 92, status: 'correct', feedback: 'Clear!' } },
        rubric: 'Explain photosynthesis.',
      },
    }));
    const onClose = vi.fn();
    const { host } = mount(React.createElement(SubmissionInbox, {
      isOpen: true,
      onClose,
      t: () => '',
      initialPanel: 'gradebook',
    }));

    // 1. Gradebook search + Reset filters restores focus to search input
    const gbSearch = host.querySelector('[data-si-gradebook-search="true"]');
    expect(gbSearch).toBeTruthy();
    setInput(gbSearch, 'Alpha');
    const resetBtn = host.querySelector('[data-si-gradebook-reset-filters="true"]');
    expect(resetBtn).toBeTruthy();
    act(() => resetBtn.click());
    expect(gbSearch.value).toBe('');
    expect(document.activeElement).toBe(gbSearch);

    // 2. Gradebook exports <details> Escape collapses back to summary WITHOUT closing Submission Inbox
    const expDetails = host.querySelector('[data-si-exports="true"]');
    expect(expDetails).toBeTruthy();
    expDetails.open = true;
    const expSummary = expDetails.querySelector('summary');
    expSummary.focus();
    key(expSummary, 'Escape');
    expect(expDetails.open).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(expSummary);
  });

  it('ExportPreview: _handleBuilderToolbarKeyDown supports LTR/RTL in JSDOM, and built module ships RTL nav tabs, tool-query Escape/Enter, and 44px ribbon close', () => {
    const built = readFileSync(resolve('view_export_preview_module.js'), 'utf8');
    const start = built.indexOf('function _handleBuilderToolbarKeyDown(e)');
    expect(start).toBeGreaterThan(-1);
    const end = built.indexOf('\nasync function _builderFetchExportImage', start);
    expect(end).toBeGreaterThan(start);
    const handler = new Function(built.slice(start, end) + '\nreturn _handleBuilderToolbarKeyDown;')();

    const bar = document.createElement('div');
    bar.innerHTML = '<button id="b0">A</button><button id="b1">B</button><button id="b2">C</button>';
    document.body.appendChild(bar);
    const [b0, b1, b2] = [...bar.querySelectorAll('button')];

    // LTR ArrowRight / End / Home
    b0.focus();
    handler({ key: 'ArrowRight', target: b0, currentTarget: bar, preventDefault: vi.fn() });
    expect(document.activeElement).toBe(b1);
    handler({ key: 'End', target: b1, currentTarget: bar, preventDefault: vi.fn() });
    expect(document.activeElement).toBe(b2);
    handler({ key: 'Home', target: b2, currentTarget: bar, preventDefault: vi.fn() });
    expect(document.activeElement).toBe(b0);

    // RTL ArrowLeft advances forward (b0 -> b1)
    bar.style.direction = 'rtl';
    handler({ key: 'ArrowLeft', target: b0, currentTarget: bar, preventDefault: vi.fn() });
    expect(document.activeElement).toBe(b1);
    bar.remove();

    // Verify compiled module carries the remaining Round 19 enhancements
    expect(built).toContain('builder-tool-query');
    expect(built).toContain('min-h-11 rounded px-2.5 text-xs font-bold text-slate-600 hover:bg-white');
    expect(built).toContain('getComputedStyle(event.currentTarget).direction === "rtl"');
  });
});

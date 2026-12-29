import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act;
let root, host;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act || require(resolve('desktop/web-app/node_modules/react-dom/test-utils')).act;
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t: (k) => k });
  window.AlloIcons = new Proxy({}, { get: () => () => null });

  loadAlloModule('test_prep_hub_module.js');
  loadAlloModule('teacher_module.js');
}, 30000);

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  host = null;
  document.documentElement.dir = 'ltr';
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '' };
  vi.restoreAllMocks();
});

function mount(el, dir = 'ltr') {
  document.documentElement.dir = dir;
  host = document.createElement('div');
  host.dir = dir;
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(el));
  return host;
}

function pressKey(target, key) {
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
}

describe('Round 38: TestPrepHub, TeacherDashboard/Roster, and PdfAudit studio a11y', () => {
  it('TestPrepHub supports RTL tablist roving & switching, rate-group roving, backdrop drag-out guard, and layered open-details Escape', () => {
    const Comp = window.AlloModules.TestPrepHub?.TestPrepHub;
    expect(typeof Comp).toBe('function');

    const onClose = vi.fn();
    const container = mount(
      React.createElement(Comp, { isOpen: true, onClose, t: () => '' }),
      'rtl'
    );

    const backdrop = container.querySelector('[role="presentation"]');
    const dialog = container.querySelector('[data-test-prep-hub-root="true"]');
    expect(backdrop).toBeTruthy();
    expect(dialog).toBeTruthy();

    // Backdrop drag-out must NOT close Test Prep Hub
    act(() => {
      dialog.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    // WAI-ARIA roving tabIndex + RTL arrow/Home/End navigation on main 5-section tablist
    const tabs = Array.from(container.querySelectorAll('[role="tablist"] [role="tab"]'));
    expect(tabs.length).toBe(5);
    expect(tabs[0].getAttribute('tabindex')).toBe('0');
    expect(tabs[1].getAttribute('tabindex')).toBe('-1');

    tabs[0].focus();
    pressKey(tabs[0], 'ArrowLeft'); // advances in RTL
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('tabindex')).toBe('0');
    expect(tabs[0].getAttribute('tabindex')).toBe('-1');

    pressKey(tabs[1], 'End');
    expect(document.activeElement).toBe(tabs[4]);
    expect(tabs[4].getAttribute('aria-selected')).toBe('true');

    pressKey(tabs[4], 'Home');
    expect(document.activeElement).toBe(tabs[0]);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');

    // RTL roving on read-aloud speed control group
    const rateGroup = container.querySelector('[data-test-prep-rate-group="true"]');
    expect(rateGroup).toBeTruthy();
    const rateBtns = Array.from(rateGroup.querySelectorAll('button:not([disabled])'));
    expect(rateBtns.length).toBeGreaterThanOrEqual(2);
    rateBtns[0].focus();
    pressKey(rateBtns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(rateBtns[1]);

    // Layered <details[open]> Escape collapses the disclosure without closing Test Prep Hub
    const det = document.createElement('details');
    det.open = true;
    const sum = document.createElement('summary');
    sum.textContent = 'Test Disclosure';
    det.appendChild(sum);
    dialog.appendChild(det);
    sum.focus();
    pressKey(sum, 'Escape');
    expect(det.open).toBe(false);
    expect(document.activeElement).toBe(sum);
    expect(onClose).not.toHaveBeenCalled();
    det.remove();

    // Direct backdrop click closes cleanly
    act(() => {
      backdrop.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('TeacherDashboard supports RTL tablist navigation and layered open-details Escape without closing parent dialog', () => {
    const Dashboard = window.AlloModules.TeacherDashboard;
    expect(Dashboard).toBeTruthy();

    const outerEscape = vi.fn();
    const onClose = vi.fn();
    const container = mount(
      React.createElement('div', { onKeyDown: (e) => { if (e.key === 'Escape') outerEscape(); } },
        React.createElement(Dashboard, {
          isOpen: true,
          onClose,
          dashboardData: [{
            id: 'sub-1',
            studentNickname: 'S-101',
            lessonTitle: 'Fractions',
            timestamp: Date.now(),
            quizScore: 4,
            quizTotal: 5,
            responses: [],
          }],
          setDashboardData: vi.fn(),
          addToast: vi.fn(),
          t: (k) => k,
        })
      ),
      'rtl'
    );

    const dash = container.querySelector('[data-teacher-surface="dashboard"]');
    expect(dash).toBeTruthy();

    // RTL tablist navigation (ArrowLeft advances from students -> insights)
    const studentsTab = container.querySelector('#teacher-dashboard-tab-students');
    const insightsTab = container.querySelector('#teacher-dashboard-tab-insights');
    expect(studentsTab).toBeTruthy();
    expect(insightsTab).toBeTruthy();
    studentsTab.focus();
    pressKey(studentsTab, 'ArrowLeft');
    expect(insightsTab.getAttribute('aria-selected')).toBe('true');

    // Open <details> inside dashboard collapses on Escape without bubbling to outer dialog
    const det = document.createElement('details');
    det.open = true;
    const sum = document.createElement('summary');
    sum.textContent = 'Student detail';
    det.appendChild(sum);
    dash.appendChild(det);
    sum.focus();
    pressKey(sum, 'Escape');
    expect(det.open).toBe(false);
    expect(document.activeElement).toBe(sum);
    expect(outerEscape).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    det.remove();

    const src = readFileSync('teacher_source.jsx', 'utf8');
    expect(src).toContain('data-teacher-surface="roster"');
    expect(src).toContain('clearBackdropDownRef');
    expect(src).toContain('[data-allo-reading-settings]');
    expect(src).toContain('select:open');
  });

  it('PdfAudit guards backdrop drag-out, Reading Settings, select:open, open details Escape, and 44px RTL tablist', () => {
    const src = readFileSync('view_pdf_audit_source.jsx', 'utf8');
    expect(src).toContain('auditBackdropDownRef');
    expect(src).toContain('[data-allo-reading-settings]');
    expect(src).toContain('select:open');
    expect(src).toContain("e.target.closest('details[open]')");
    expect(src).toContain("getComputedStyle(e.currentTarget).direction === 'rtl'");
    expect(src).toContain('min-h-11 px-4 py-2 rounded-lg text-xs font-bold');

    const mod = readFileSync('view_pdf_audit_module.js', 'utf8');
    expect(mod).toContain('auditBackdropDownRef');
    expect(mod).toContain('[data-allo-reading-settings]');
    expect(mod).toContain('select:open');
  });
});

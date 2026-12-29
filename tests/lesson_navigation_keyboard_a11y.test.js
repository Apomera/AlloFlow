// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

let ResourceContext;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  delete window.AlloModules.ResourceContext;
  new Function(readFileSync('view_resource_context_module.js', 'utf8'))();
  ResourceContext = window.AlloModules.ResourceContext;
  if (typeof HTMLDialogElement !== 'undefined') {
    if (!HTMLDialogElement.prototype.showModal) {
      HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
    }
    if (!HTMLDialogElement.prototype.close) {
      HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
    }
  }
});

let host, root;
afterEach(() => {
  act(() => { root?.unmount(); });
  host?.remove();
  host = null;
  root = null;
  vi.restoreAllMocks();
});

describe('EvidenceShelf keyboard confirmation accessibility', () => {
  it('cancels observation removal confirmation on Escape without closing the outer panel', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const outerEscape = vi.fn();
    const removeFn = vi.fn();
    const evidence = {
      cards: [{ id: 'obs-1', kind: 'image', label: 'Roots', text: 'Roots absorb water.' }],
      full: false,
      hasWriting: true,
      remove: removeFn,
      openWriting: null,
    };
    const label = (_k, fb) => fb;

    act(() => {
      root.render(React.createElement('div', { onKeyDown: outerEscape },
        React.createElement(ResourceContext.EvidenceShelf, { evidence, label })
      ));
    });

    const removeBtn = host.querySelector('[data-evidence-remove]');
    expect(removeBtn).toBeTruthy();
    act(() => { removeBtn.focus(); removeBtn.click(); });
    expect(host.querySelector('[data-evidence-cancel]')).toBeTruthy();
    expect(removeFn).not.toHaveBeenCalled();

    // Escape should cancel inline confirmation, restore focus to Remove, and stop bubbling.
    act(() => {
      host.querySelector('[data-evidence-cancel]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(host.querySelector('[data-evidence-cancel]')).toBeNull();
    expect(document.activeElement).toBe(removeBtn);
    expect(outerEscape).not.toHaveBeenCalled();

    // Confirming twice actually removes the card.
    act(() => { removeBtn.click(); });
    act(() => { removeBtn.click(); });
    expect(removeFn).toHaveBeenCalledWith('obs-1');
  });
});

describe('LessonNavigator search and list keyboard accessibility', () => {
  it('navigates from search to resource items with ArrowDown/ArrowUp/Home/End and opens a unique match on Enter', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    const history = Array.from({ length: 9 }, (_, i) => ({
      id: 'res-' + i,
      type: i === 0 ? 'directions' : i === 5 ? 'quiz' : 'simplified',
      title: i === 0 ? 'Directions' : i === 5 ? 'Photosynthesis Quiz' : 'Reading Part ' + i,
      data: i === 0 ? { body: '1. Start' } : 'Text',
    }));
    const open = vi.fn();
    const navigation = {
      open,
      read: () => ({ stationViews: history.slice(1).map(r => ({ id: r.id, visited: false, typeLabel: r.type })), orderedIds: history.slice(1).map(r => r.id) }),
      visit: null,
      focusGoal: vi.fn(),
    };
    const text = (_k, fb, params) => params ? Object.entries(params).reduce((s, [k, v]) => s.replace('{' + k + '}', String(v)), fb) : fb;

    act(() => {
      root.render(React.createElement(ResourceContext.ResourceClarityFooter, {
        resource: history[1],
        history,
        index: 1,
        teacher: false,
        hasPrev: true,
        hasNext: true,
        lessonNavigation: navigation,
        t: text,
      }));
    });

    const menuBtn = host.querySelector('[data-lesson-menu]');
    expect(menuBtn).toBeTruthy();
    act(() => { menuBtn.click(); });

    const resourcesToggle = host.querySelector('[data-lesson-section="resources"]');
    expect(resourcesToggle).toBeTruthy();
    act(() => { resourcesToggle.click(); });

    const search = host.querySelector('input[type="search"]');
    expect(search).toBeTruthy();
    const items = [...host.querySelectorAll('[data-lesson-resource]')];
    expect(items.length).toBe(9);

    // ArrowDown from search moves focus to first resource item.
    act(() => { search.focus(); });
    act(() => { search.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(items[0]);

    // ArrowDown -> second item, End -> last item, Home -> first item, ArrowUp -> back to search.
    act(() => { items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(items[1]);
    act(() => { items[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(items[items.length - 1]);
    act(() => { items[items.length - 1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(items[0]);
    act(() => { items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(search);

    // Filtering to a unique match and pressing Enter opens that resource.
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    act(() => {
      nativeSetter.call(search, 'Photosynthesis Quiz');
      search.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelectorAll('[data-lesson-resource]')).toHaveLength(1);
    act(() => { search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
    expect(open).toHaveBeenCalledTimes(1);
    expect(open.mock.calls[0][0].id).toBe('res-5');
  });

  it('closes [data-resource-sharing-check] popover on Escape and advances focus on Show more', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    const text = (_k, fb, params) => params ? Object.entries(params).reduce((s, [k, v]) => s.replace('{' + k + '}', String(v)), fb) : fb;

    // 1. Teacher Before sharing popover closes on Escape and restores focus to <summary>.
    const teacherHistory = [{ id: 't1', type: 'simplified', title: 'Reading', data: 'Passage' }];
    act(() => {
      root.render(React.createElement(ResourceContext.ResourceClarityFooter, {
        resource: teacherHistory[0],
        history: teacherHistory,
        index: 0,
        teacher: true,
        hasPrev: false,
        hasNext: false,
        t: text,
      }));
    });
    const checkDetails = host.querySelector('[data-resource-sharing-check]');
    const checkSummary = checkDetails?.querySelector('summary');
    expect(checkDetails).toBeTruthy();
    act(() => { checkDetails.open = true; checkSummary.focus(); });
    act(() => { checkSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(checkDetails.open).toBe(false);
    expect(document.activeElement).toBe(checkSummary);

    // 2. LessonNavigator Show more moves focus to the first newly revealed resource item.
    const bigHistory = Array.from({ length: 45 }, (_, i) => ({
      id: 'big-' + i,
      type: i === 0 ? 'directions' : 'simplified',
      title: i === 0 ? 'Directions' : 'Item ' + i,
      data: i === 0 ? { body: '1. Start' } : 'Text',
    }));
    const navigation = {
      open: vi.fn(),
      read: () => ({ stationViews: bigHistory.slice(1).map(r => ({ id: r.id, visited: false, typeLabel: r.type })), orderedIds: bigHistory.slice(1).map(r => r.id) }),
      visit: null,
      focusGoal: vi.fn(),
    };
    act(() => {
      root.render(React.createElement(ResourceContext.ResourceClarityFooter, {
        resource: bigHistory[1],
        history: bigHistory,
        index: 1,
        teacher: false,
        hasPrev: true,
        hasNext: true,
        lessonNavigation: navigation,
        t: text,
      }));
    });
    act(() => { host.querySelector('[data-lesson-menu]').click(); });
    act(() => { host.querySelector('[data-lesson-section="resources"]').click(); });
    const showMore = host.querySelector('[data-lesson-show-more]');
    expect(showMore).toBeTruthy();
    expect(host.querySelectorAll('[data-lesson-resource]')).toHaveLength(40);
    act(() => { showMore.focus(); showMore.click(); });
    rafs.splice(0).forEach(cb => cb(0));
    const expandedItems = [...host.querySelectorAll('[data-lesson-resource]')];
    expect(expandedItems).toHaveLength(45);
    expect(document.activeElement).toBe(expandedItems[40]);
  });
});

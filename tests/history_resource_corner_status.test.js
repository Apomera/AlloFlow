// Resource Pack cards: Open / Current sits in the bottom corner, outside the card button.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const babel = require('@babel/core');
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const bank = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
const nativeHistory = window.History;
let HistoryPanel, host, root;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  const compiled = babel.transformSync(readFileSync('view_history_panel_source.jsx', 'utf8'), {
    plugins: [['@babel/plugin-transform-react-jsx', { useBuiltIns: false }]],
    babelrc: false, configFile: false, parserOpts: { sourceType: 'script', plugins: ['jsx'] },
  }).code;
  HistoryPanel = new Function('window', 'React', `${compiled}\nreturn HistoryPanel;`)(window, React);
});
afterEach(() => { React.act(() => root.unmount()); host.remove(); window.History = nativeHistory; });

const items = [{ id: 'q1', type: 'quiz', title: 'Garden quiz', data: {} }, { id: 'g2', type: 'glossary', title: 'Garden words', data: {} }];
function render(extra = {}) {
  const open = vi.fn();
  window.AlloModules = {}; window.History = () => null;
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  React.act(() => root.render(React.createElement(HistoryPanel, {
    history: items, getFilteredHistory: () => items, getDefaultTitle: type => type, getIconForType: () => null,
    sanitizeString: value => String(value || ''), t: key => key.split('.').reduce((value, part) => value?.[part], bank) || key,
    activeSidebarTab: 'history', activeStation: null, activeUnitId: 'all', units: [], editingId: null, movingItemId: null,
    newUnitName: '', isUnitModalOpen: false, isTeacherMode: true, isIndependentMode: false, isParentMode: false,
    isStorageDisabled: false, isCloudSyncEnabled: false, isHistoryMaximized: false, isSyncMode: false, pendingSync: false,
    projectFileInputRef: React.createRef(), generatedContent: items[0], handleRestoreView: open, addToast: vi.fn(), ...extra,
  })));
  return open;
}
const labels = () => [...host.querySelectorAll('[data-history-resource-status]')];

describe('the Open / Current label on a resource card', () => {
  it('names the resource you are on and offers the others, outside the card button', () => {
    render();
    expect(labels().map(node => node.dataset.historyResourceStatus)).toEqual(['current', 'open']);
    expect(labels()[0].textContent).toContain('Current');
    expect(labels()[1].textContent).toContain('Open');
    for (const label of labels()) {
      expect(label.closest('button')).toBeNull();
      expect(label.getAttribute('aria-hidden')).toBe('true');
    }
  });
  it('opens the resource when clicked, and does nothing on the current one', () => {
    const open = render();
    React.act(() => labels()[0].click());
    expect(open).not.toHaveBeenCalled();
    React.act(() => labels()[1].click());
    expect(open).toHaveBeenCalledExactlyOnceWith(items[1]);
  });
  it('is there for students, and follows the shared-control rule during a live session', () => {
    const open = render({ isTeacherMode: false, isSyncMode: true });
    expect(labels()).toHaveLength(2);
    React.act(() => labels()[1].click());
    expect(open).not.toHaveBeenCalled();
  });
  it('keeps the state in the card button for screen readers', () => {
    render();
    const buttons = [...host.querySelectorAll('[role="listitem"] button[aria-label]')].filter(node => /\. (Open|Current)\b/.test(node.getAttribute('aria-label')));
    expect(buttons).toHaveLength(2);
    expect(buttons[0].getAttribute('aria-current')).toBe('page');
  });
});

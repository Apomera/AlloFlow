// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

let FaqView;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  delete window.AlloModules.FaqView;
  new Function(readFileSync('view_faq_module.js', 'utf8'))();
  FaqView = window.AlloModules.FaqView;
});

let host, root;
afterEach(() => {
  act(() => { root?.unmount(); });
  host?.remove();
  host = null;
  root = null;
  vi.restoreAllMocks();
});

describe('FaqView keyboard navigation and focus recovery (Round 10)', () => {
  const baseProps = (items, extra = {}) => ({
    generatedContent: { id: 'faq-a11y-1', type: 'faq', data: items },
    history: [],
    isTeacherMode: false,
    isEditingFaq: false,
    leveledTextLanguage: 'English',
    splitTextToSentences: s => String(s || '').split(/(?<=[.!?])\s+/).filter(Boolean),
    formatInteractiveText: s => s,
    renderFormattedText: s => s,
    formatInlineText: s => s,
    getRows: () => 2,
    t: (_k, fb) => fb || '',
    ...extra,
  });

  it('restores focus on search clear, Reset checks, and supports Arrow/Home/End on Self-Check filter and confidence groups', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const items = [
      { question: 'What do roots do?', answer: 'Roots absorb water. They anchor the plant.', answerLead: 1 },
      { question: 'What do stems do?', answer: 'Stems transport water.' },
      { question: 'What do leaves do?', answer: 'Leaves make food.' },
    ];
    act(() => { root.render(React.createElement(FaqView, baseProps(items))); });

    // Search clear restores focus to [data-faq-search].
    const search = host.querySelector('[data-faq-search]');
    expect(search).toBeTruthy();
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    act(() => {
      nativeSetter.call(search, 'roots');
      search.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const clearBtn = host.querySelector('[data-faq-search-clear]');
    expect(clearBtn).toBeTruthy();
    act(() => { clearBtn.focus(); clearBtn.click(); });
    expect(document.activeElement).toBe(search);

    // Self-Check Mode filter group Arrow/Home/End + card confidence group + Reset checks focus return.
    act(() => { host.querySelector('[data-faq-study-mode]').click(); });
    const filterBtns = [...host.querySelectorAll('[data-faq-study-bar] [data-faq-study-filter]')];
    expect(filterBtns).toHaveLength(3);
    act(() => { filterBtns[0].focus(); });
    act(() => { filterBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(filterBtns[1]);
    act(() => { filterBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(filterBtns[2]);
    act(() => { filterBtns[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(filterBtns[0]);

    // Expand first FAQ, check Got it / Review again arrow nav, mark Got it, click Reset checks -> focus returns to All filter.
    act(() => { host.querySelector('button[aria-expanded]').click(); });
    const gotIt = host.querySelector('[data-faq-mark-got-it="0"]');
    const review = host.querySelector('[data-faq-mark-review="0"]');
    expect(gotIt && review).toBeTruthy();
    act(() => { gotIt.focus(); gotIt.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(review);
    act(() => { gotIt.click(); });
    const resetBtn = host.querySelector('[data-faq-study-reset]');
    expect(resetBtn).toBeTruthy();
    act(() => { resetBtn.focus(); resetBtn.click(); });
    expect(document.activeElement).toBe(host.querySelector('[data-faq-study-filter="all"]'));

    // Chunked answer <details data-faq-more="0"> collapses on Escape back to summary.
    const moreDetails = host.querySelector('[data-faq-more="0"]');
    expect(moreDetails).toBeTruthy();
    const moreSummary = moreDetails.querySelector('summary');
    act(() => { moreDetails.open = true; moreSummary.focus(); });
    act(() => { moreSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(moreDetails.open).toBe(false);
    expect(document.activeElement).toBe(moreSummary);
  });

  it('maintains keyboard focus across teacher Add, Remove, and Undo question actions', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    let items = [{ question: 'Q1?', answer: 'A1.' }];
    const handleFaqChange = (idx, _field, val) => {
      if (idx === '__list__') { items = val; renderEdit(); }
    };
    handleFaqChange.supportsList = true;
    const renderEdit = () => {
      act(() => {
        root.render(React.createElement(FaqView, baseProps(items, {
          isTeacherMode: true,
          isEditingFaq: true,
          handleFaqChange,
        })));
      });
    };
    renderEdit();

    // Add question focuses newly added question textarea.
    act(() => { host.querySelector('[data-faq-add]').click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelector('[data-faq-edit-question="1"]'));

    // Remove focuses Undo remove; Undo focuses restored question textarea.
    act(() => { host.querySelectorAll('[data-faq-remove]')[1].click(); });
    rafs.splice(0).forEach(cb => cb(0));
    const undoBtn = host.querySelector('[data-faq-undo]');
    expect(document.activeElement).toBe(undoBtn);
    act(() => { undoBtn.click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelector('[data-faq-edit-question="1"]'));
  });
});

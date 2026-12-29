// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

let SentenceFramesView;
let lastTranscriptCallback = null;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  window.AlloIcons = {};
  window.AlloDictationButton = function MockDictation({ onTranscript }) {
    lastTranscriptCallback = onTranscript;
    return React.createElement('button', { type: 'button', 'data-allo-dictation-btn': '' }, 'Dictate');
  };
  delete window.AlloModules.SentenceFramesView;
  delete window.AlloModules.ViewSentenceFramesModule;
  new Function(readFileSync('view_sentence_frames_module.js', 'utf8'))();
  SentenceFramesView = window.AlloModules.SentenceFramesView;
});

let host, root;
afterEach(() => {
  act(() => { root?.unmount(); });
  host?.remove();
  host = null;
  root = null;
  lastTranscriptCallback = null;
  vi.restoreAllMocks();
});

function renderWriting(initialResponses = {}) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  let state = { sf1: { ...initialResponses } };
  const handleStudentInput = vi.fn((resId, key, value) => {
    state = { ...state, [resId]: { ...(state[resId] || {}), [key]: value } };
    renderNow();
  });
  const generatedContent = {
    id: 'sf1',
    type: 'sentence-frames',
    data: {
      mode: 'list',
      wordBank: ['photosynthesis', 'chlorophyll'],
      items: [{ text: 'Plants make food using ___.' }],
    },
  };
  function renderNow() {
    act(() => {
      root.render(React.createElement(SentenceFramesView, {
        generatedContent,
        isTeacherMode: false,
        studentResponses: state,
        handleStudentInput,
        t: () => '',
      }));
    });
  }
  renderNow();
  return { handleStudentInput, getValue: () => state.sf1[0] || '' };
}

describe('Writing Supports Word Bank and Dictation caret/focus UX', () => {
  it('focuses the fallback prompt textarea and places caret when clicking a Word Bank chip before focusing any field', () => {
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    const { getValue } = renderWriting({});
    const chip = host.querySelector('[data-scaffold-word-bank] button');
    expect(chip).toBeTruthy();
    act(() => { chip.click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(getValue()).toBe('photosynthesis');
    const textarea = host.querySelector('[data-writing-key="0"]');
    expect(document.activeElement).toBe(textarea);
    expect(textarea.selectionStart).toBe('photosynthesis'.length);
    expect(textarea.selectionEnd).toBe('photosynthesis'.length);
  });

  it('inserts dictated speech at the active caret without dropping trailing text and restores focus', () => {
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    const { getValue } = renderWriting({ 0: 'Plants need water to grow.' });
    const textarea = host.querySelector('[data-writing-key="0"]');
    act(() => {
      textarea.focus();
      textarea.setSelectionRange(17, 17); // right after "Plants need water"
    });
    expect(typeof lastTranscriptCallback).toBe('function');
    act(() => { lastTranscriptCallback('and sunlight'); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(getValue()).toBe('Plants need water and sunlight to grow.');
    expect(document.activeElement).toBe(textarea);
    const expectedCaret = 'Plants need water and sunlight'.length;
    expect(textarea.selectionStart).toBe(expectedCaret);
    expect(textarea.selectionEnd).toBe(expectedCaret);
  });

  it('supports Arrow/Home/End keyboard navigation across Tier Filter buttons', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const generatedContent = {
      id: 'sf-tiers',
      type: 'sentence-frames',
      data: {
        mode: 'list',
        items: [
          { text: 'Emerging starter ___', tier: 'emerging' },
          { text: 'Expanding starter ___', tier: 'expanding' },
          { text: 'Bridging starter ___', tier: 'bridging' },
        ],
      },
    };
    act(() => {
      root.render(React.createElement(SentenceFramesView, {
        generatedContent,
        isTeacherMode: false,
        studentResponses: {},
        handleStudentInput: vi.fn(),
        t: () => '',
      }));
    });
    const btns = [...host.querySelectorAll('[data-scaffolds-tier-filter] [data-tier-filter]')];
    expect(btns.length).toBe(4); // All + 3 tiers
    act(() => { btns[0].focus(); });
    act(() => { btns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(btns[1]);
    act(() => { btns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(btns[3]);
    act(() => { btns[3].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(btns[2]);
    act(() => { btns[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(btns[0]);
  });

  it('restores focus to the active writing field when inline Retry Save recovers and unmounts', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    let status = 'error';
    const generatedContent = {
      id: 'sf-retry',
      type: 'sentence-frames',
      data: { mode: 'list', items: [{ text: 'First ___.' }, { text: 'Second ___.' }] },
    };
    const renderWithStatus = () => {
      act(() => {
        root.render(React.createElement(SentenceFramesView, {
          generatedContent,
          isTeacherMode: false,
          studentResponses: { 'sf-retry': { 1: 'My answer' } },
          handleStudentInput: vi.fn(),
          studentWorkStatus: status,
          onRetrySave: () => { status = 'saved'; renderWithStatus(); },
          t: () => '',
        }));
      });
    };
    renderWithStatus();
    const secondField = host.querySelector('[data-writing-key="1"]');
    act(() => { secondField.focus(); });
    const retryBtn = host.querySelector('[data-scaffolds-retry-btn="true"]');
    expect(retryBtn).toBeTruthy();
    act(() => { retryBtn.focus(); retryBtn.click(); });
    expect(host.querySelector('[data-scaffolds-retry-btn="true"]')).toBeNull();
    expect(document.activeElement).toBe(secondField);
  });

  it('manages focus on teacher Add/Remove prompt, supports Arrow/Home/End on mode toggle, and keeps 44px translation listen buttons', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });

    let data = { mode: 'list', items: [{ text: 'First ___.', text_en: 'Primero ___.' }] };
    const renderView = (editing = true) => {
      act(() => {
        root.render(React.createElement(SentenceFramesView, {
          generatedContent: { id: 'sf-edit-1', type: 'sentence-frames', data },
          isTeacherMode: true,
          isEditingScaffolds: editing,
          handleScaffoldTextChange: (field, val) => { data = { ...data, [field]: val }; renderView(editing); },
          handleScaffoldChange: vi.fn(),
          leveledTextLanguage: 'Spanish',
          t: () => '',
        }));
      });
    };
    renderView(true);

    // Arrow/Home/End on scaffold format mode toggle.
    const modeBtns = [...host.querySelectorAll('[data-scaffolds-mode-toggle] button[data-scaffolds-mode]')];
    expect(modeBtns).toHaveLength(2);
    act(() => { modeBtns[0].focus(); });
    act(() => { modeBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(modeBtns[1]);
    act(() => { modeBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(modeBtns[0]);

    // Add prompt focuses the newly added textarea.
    act(() => { host.querySelector('[data-scaffolds-add]').click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelector('[data-scaffolds-edit-item="1"]'));

    // Remove second prompt focuses surviving first textarea; removing last focuses Add your first prompt.
    act(() => { host.querySelector('[data-scaffolds-remove="1"]').click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelector('[data-scaffolds-edit-item="0"]'));
    act(() => { host.querySelector('[data-scaffolds-remove="0"]').click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelector('[data-scaffolds-add-first]'));

    // Non-editing mode: translated listen button meets 44x44px target class.
    data = { mode: 'list', items: [{ text: 'First ___.', text_en: 'Primero ___.' }] };
    renderView(false);
    const transListen = host.querySelector('[data-scaffolds-listen-translation="0"]');
    expect(transListen?.className).toContain('min-w-11');
    expect(transListen?.className).toContain('min-h-11');
  });

  it('supports caret-aware dictation and Enter blank-to-blank advancement in Paragraph Frame mode', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    let capturedOnTranscript = null;
    window.AlloDictationButton = (props) => {
      capturedOnTranscript = props.onTranscript;
      return React.createElement('button', { type: 'button', 'data-mock-para-dictate': 'true' }, props.label);
    };
    const responses = { 'sf-para-1': { '0': '', '1': '' } };
    const handleStudentInput = vi.fn((id, key, val) => { responses[id][key] = val; renderPara(); });
    const renderPara = () => {
      act(() => {
        root.render(React.createElement(SentenceFramesView, {
          generatedContent: { id: 'sf-para-1', type: 'sentence-frames', data: { mode: 'paragraph', text: 'First, [main idea] because [evidence].' } },
          isTeacherMode: false,
          studentResponses: { 'sf-para-1': { ...responses['sf-para-1'] } },
          handleStudentInput,
          t: () => '',
        }));
      });
    };
    renderPara();
    const blanks = [...host.querySelectorAll('[data-scaffolds-para-blank="true"]')];
    expect(blanks).toHaveLength(2);
    expect(host.querySelector('[data-scaffolds-para-dictate-wrap="true"]')).toBeTruthy();

    // Enter in blank 0 advances focus to blank 1.
    act(() => { blanks[0].focus(); });
    act(() => { blanks[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(blanks[1]);

    // Dictation targets the focused blank (blank 1) and restores focus/caret.
    const secondKey = blanks[1].dataset.writingKey;
    act(() => { capturedOnTranscript('the roots absorb water'); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(responses['sf-para-1'][secondKey]).toBe('the roots absorb water');
    expect(document.activeElement).toBe(host.querySelectorAll('[data-scaffolds-para-blank="true"]')[1]);
    delete window.AlloDictationButton;
  });

  it('supports Arrow/Home/End navigation across Word Bank chips and Enter commit in teacher Word Bank editor', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root.render(React.createElement(SentenceFramesView, {
        generatedContent: { id: 'sf-wb-nav', type: 'sentence-frames', data: { mode: 'list', wordBank: ['claim', 'evidence', 'reasoning'], items: [{ text: 'My ___.' }] } },
        isTeacherMode: false,
        studentResponses: { 'sf-wb-nav': { 0: '' } },
        handleStudentInput: vi.fn(),
        t: () => '',
      }));
    });
    const chips = [...host.querySelectorAll('[data-scaffold-word-bank] button')];
    expect(chips).toHaveLength(3);
    act(() => { chips[0].focus(); });
    act(() => { chips[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(chips[1]);
    act(() => { chips[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(chips[2]);
    act(() => { chips[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(chips[0]);

    // Teacher Word Bank input commits on Enter.
    const handleScaffoldTextChange = vi.fn();
    act(() => {
      root.render(React.createElement(SentenceFramesView, {
        generatedContent: { id: 'sf-wb-nav', type: 'sentence-frames', data: { mode: 'list', wordBank: ['claim'], items: [{ text: 'My ___.' }] } },
        isTeacherMode: true,
        isEditingScaffolds: true,
        handleScaffoldTextChange,
        t: () => '',
      }));
    });
    const wbInput = host.querySelector('[data-scaffolds-edit-wordbank]');
    expect(wbInput).toBeTruthy();
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    act(() => {
      nativeSetter.call(wbInput, 'claim, evidence, reasoning');
      wbInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    });
    expect(handleScaffoldTextChange).toHaveBeenCalledWith('wordBank', ['claim', 'evidence', 'reasoning']);
  });
});

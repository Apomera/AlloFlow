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

let ClozeInteractionPanel;
let ConceptSortView;
let DbqView;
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
  const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

beforeAll(() => {
  window.React = globalThis.React = React;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  window.AlloLanguageContext = React.createContext({ t: k => k });
  window.CheckCircle2 = () => null;
  ['Globe', 'RefreshCw', 'X'].forEach(name => { window[name] = () => null; });
  window.matchMedia = window.matchMedia || (() => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  loadAlloModule('view_cloze_interaction_panel_module.js');
  ClozeInteractionPanel = window.AlloModules.ClozeInteractionPanel.ClozeInteractionPanel;

  delete window.AlloModules.ConceptSortView;
  new Function(readFileSync(resolve('view_concept_sort_module.js'), 'utf8'))();
  ConceptSortView = window.AlloModules.ConceptSortView;

  delete window.AlloModules.DbqView;
  new Function(readFileSync(resolve('view_dbq_module.js'), 'utf8'))();
  DbqView = window.AlloModules.DbqView;
});

afterEach(() => {
  while (mounted.length) {
    const { host, root } = mounted.pop();
    act(() => root.unmount());
    host.remove();
  }
  delete window.AlloDictationButton;
  delete window.__alloClozeBankPick;
  vi.restoreAllMocks();
});

describe('Round 13 keyboard, focus continuity, and caret-aware dictation across Cloze, Concept Sort, and DBQ', () => {
  it('ClozeInteractionPanel: navigates language toggle & word-bank chips, picks unique filter match on Enter, and restores focus on clear pick', () => {
    const glossary = [
      { term: 'cell', translations: { Spanish: 'célula: unidad básica' } },
      { term: 'nucleus', translations: { Spanish: 'núcleo' } },
      { term: 'membrane', translations: { Spanish: 'membrana' } },
      { term: 'tissue', translations: { Spanish: 'tejido' } },
      { term: 'organ', translations: { Spanish: 'órgano' } },
      { term: 'system', translations: { Spanish: 'sistema' } },
      { term: 'mitosis', translations: { Spanish: 'mitosis' } },
      { term: 'enzyme', translations: { Spanish: 'enzima' } },
      { term: 'osmosis', translations: { Spanish: 'ósmosis' } },
    ];
    const { host } = mount(React.createElement(ClozeInteractionPanel, {
      activeView: 'simplified',
      activityScope: 'passage-r13',
      interactionMode: 'cloze',
      latestGlossary: glossary,
      leveledTextLanguage: 'Spanish',
      handleBankMouseDown() {},
      handleSetInteractionModeToRead() {},
      playSound() {},
      setClozeCompletedSet() {},
      setClozeInstanceSet() {},
      t: k => k,
      wordBankPosition: null,
      wordBankRef: React.createRef(),
    }));

    // 1. Language toggle ArrowRight / End / Home
    const langGroup = host.querySelector('[data-help-key="cloze_word_bank_language"]');
    const langBtns = [...langGroup.querySelectorAll('button')];
    expect(langBtns).toHaveLength(3);
    langBtns[0].focus();
    key(langBtns[0], 'ArrowRight');
    expect(document.activeElement).toBe(langBtns[1]);
    key(langBtns[1], 'End');
    expect(document.activeElement).toBe(langBtns[2]);
    key(langBtns[2], 'Home');
    expect(document.activeElement).toBe(langBtns[0]);

    // 2. Filter ArrowDown to first chip, chip ArrowRight/End/Home/ArrowUp back to filter
    const filter = host.querySelector('[data-cloze-bank-filter="true"]');
    expect(filter).toBeTruthy();
    filter.focus();
    key(filter, 'ArrowDown');
    const chips = [...host.querySelectorAll('[data-cloze-bank-chip="true"]')];
    expect(document.activeElement).toBe(chips[0]);
    key(chips[0], 'ArrowRight');
    expect(document.activeElement).toBe(chips[1]);
    key(chips[1], 'End');
    expect(document.activeElement).toBe(chips[chips.length - 1]);
    key(chips[chips.length - 1], 'Home');
    expect(document.activeElement).toBe(chips[0]);
    key(chips[0], 'ArrowUp');
    expect(document.activeElement).toBe(filter);

    // 3. Filter to unique match + Enter picks it immediately
    setInput(filter, 'enzima');
    expect(host.querySelectorAll('[data-cloze-bank-chip="true"]')).toHaveLength(1);
    key(filter, 'Enter');
    expect(window.__alloClozeBankPick).toBe('enzima');

    // 4. Clicking clear-pick restores focus to the picked chip instead of body
    const clearPickBtn = host.querySelector('[data-cloze-clear-pick="true"]');
    expect(clearPickBtn).toBeTruthy();
    const pickedChip = host.querySelector('[data-cloze-bank-chip="true"]');
    act(() => clearPickBtn.click());
    expect(window.__alloClozeBankPick).toBeNull();
    expect(document.activeElement).toBe(pickedChip);
  });

  it('ConceptSortView: Escape closes reasoning panel back to toggle, supports caret-aware dictation, restores filter focus, and cancels category-image confirm on Escape', () => {
    const rafQueue = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    window.AlloDictationButton = ({ onTranscript, label }) =>
      React.createElement('button', {
        type: 'button',
        'data-mock-dictate': label,
        onClick: () => onTranscript('warm-blooded'),
      }, 'Dictate');

    const data = {
      categories: [
        { id: 'mammals', label: 'Mammals', color: 'bg-indigo-500' },
        { id: 'birds', label: 'Birds', color: 'bg-green-500' },
      ],
      items: [
        { id: 'dog', content: 'Dog', categoryId: 'mammals', image: 'https://example.com/dog.png' },
        { id: 'whale', content: 'Whale', categoryId: 'mammals', image: 'https://example.com/whale.png' },
        { id: 'cat', content: 'Cat', categoryId: 'mammals', image: 'https://example.com/cat.png' },
        { id: 'robin', content: 'Robin', categoryId: 'birds' },
        { id: 'owl', content: 'Owl', categoryId: 'birds' },
        { id: 'eagle', content: 'Eagle', categoryId: 'birds' },
      ],
    };

    function StudentHarness() {
      const [responses, setResponses] = React.useState({ 'cs-r13': { reasoning: 'Dogs are mammals.' } });
      return React.createElement(ConceptSortView, {
        t: k => k,
        isTeacherMode: false,
        isIndependentMode: true,
        generatedContent: { id: 'cs-r13', type: 'concept-sort', title: 'Animals', data },
        isConceptSortGame: false,
        closeConceptSort: () => {},
        handleSetIsConceptSortGameToTrue: () => {},
        studentResponses: responses,
        handleStudentInput: (resId, k, v) => setResponses(prev => ({ ...prev, [resId]: { ...(prev[resId] || {}), [k]: v } })),
        ErrorBoundary: p => p.children,
        playSound: () => {},
      });
    }

    const { host } = mount(React.createElement(StudentHarness));
    const toggle = host.querySelector('[data-concept-sort-reasoning-toggle="true"]');
    act(() => toggle.click());
    const textarea = host.querySelector('#concept-sort-reasoning-input');
    expect(textarea).toBeTruthy();

    // Caret-aware dictation at index 9 ("Dogs are |mammals.")
    textarea.focus();
    textarea.setSelectionRange(9, 9);
    const dictateBtn = host.querySelector('[data-mock-dictate]');
    expect(dictateBtn).toBeTruthy();
    act(() => dictateBtn.click());
    expect(textarea.value).toBe('Dogs are warm-blooded mammals.');
    while (rafQueue.length) act(() => rafQueue.shift()());
    expect(document.activeElement).toBe(textarea);

    // Escape closes reasoning panel and returns focus to toggle
    key(textarea, 'Escape');
    expect(host.querySelector('[data-concept-sort-reasoning="true"]')).toBeNull();
    expect(document.activeElement).toBe(toggle);

    // Teacher view: filter clear restores focus & category-image confirm cancels on Escape
    const teacherMount = mount(React.createElement(ConceptSortView, {
      t: k => k,
      isTeacherMode: true,
      isIndependentMode: false,
      generatedContent: { id: 'cs-r13-t', type: 'concept-sort', title: 'Animals', data },
      isConceptSortGame: false,
      closeConceptSort: () => {},
      handleSetIsConceptSortGameToTrue: () => {},
      studentResponses: {},
      handleStudentInput: () => {},
      handleUpdateContent: () => {},
      ErrorBoundary: p => p.children,
      playSound: () => {},
    }));
    const filterInput = teacherMount.host.querySelector('[data-concept-sort-filter="true"]');
    expect(filterInput).toBeTruthy();
    setInput(filterInput, 'dog');
    const clearBtn = teacherMount.host.querySelector('[data-concept-sort-filter-clear="true"]');
    expect(clearBtn).toBeTruthy();
    act(() => clearBtn.click());
    expect(filterInput.value).toBe('');
    expect(document.activeElement).toBe(filterInput);

    // Trigger "Replace all 3?" confirm state on Mammals category, then cancel via Escape
    const catImgsBtn = teacherMount.host.querySelector('[data-concept-sort-cat-images="mammals"]');
    expect(catImgsBtn).toBeTruthy();
    expect(catImgsBtn.getAttribute('data-concept-sort-cat-images-state')).toBe('redo');
    act(() => catImgsBtn.click());
    expect(catImgsBtn.getAttribute('data-concept-sort-cat-images-state')).toBe('confirm');
    catImgsBtn.focus();
    key(catImgsBtn, 'Escape');
    expect(catImgsBtn.getAttribute('data-concept-sort-cat-images-state')).toBe('redo');
  });

  it('DbqView: navigates doc list with arrows, collapses provenance editor on Escape, and performs caret-aware dictation across Documents and Corroboration tabs', () => {
    const rafQueue = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    window.AlloDictationButton = ({ onTranscript, label }) =>
      React.createElement('button', {
        type: 'button',
        'data-dbq-dictate': label,
        onClick: () => onTranscript('strong'),
      }, 'Dictate');

    const dbqData = {
      title: 'Factory Reforms',
      documents: [
        { id: 'A', title: 'Worker Letter', excerpt: 'Hours were long.', source: 'Worker, 1911', excerptKind: 'verbatim' },
        { id: 'B', title: 'Owner Speech', excerpt: 'Output doubled.', source: 'Owner, 1912', excerptKind: 'adapted' },
        { id: 'C', title: 'Inspector Log', excerpt: 'Safety improved.', source: 'Inspector, 1913', excerptKind: 'reconstructed' },
      ],
      perspectives: [
        { label: 'Workers', description: 'Sought shorter hours', docIds: ['A'] },
        { label: 'Owners', description: 'Focused on output', docIds: ['B'] },
      ],
      corroborationClaims: [
        { claim: 'Conditions were difficult.', supportingDocs: ['A'], challengingDocs: ['B'] },
      ],
      rubric: [],
    };

    function DbqHarness({ isTeacherMode = false, initialTab = 'documents' }) {
      const [responses, setResponses] = React.useState({
        'dbq-r13': {
          _dbqTab: initialTab,
          _happNotes: { A: { historical: 'Industrial era.' } },
          _perspectiveResponse: 'Workers have evidence.',
        },
      });
      return React.createElement(DbqView, {
        generatedContent: { id: 'dbq-r13', type: 'dbq', data: dbqData },
        studentResponses: responses,
        handleStudentInput: (resId, k, v) => setResponses(prev => ({ ...prev, [resId]: { ...(prev[resId] || {}), [k]: v } })),
        onUpdateResource: () => true,
        cleanJson: s => s,
        gradeLevel: '8th',
        t: () => '',
        isTeacherMode,
      });
    }

    // 1. Doc list keyboard nav + caret-aware dictation in Documents tab
    const student = mount(React.createElement(DbqHarness, { isTeacherMode: false, initialTab: 'documents' }));
    const docList = student.host.querySelector('[data-dbq-doc-list="true"]');
    const docBtns = [...docList.querySelectorAll('button')];
    expect(docBtns).toHaveLength(3);
    docBtns[0].focus();
    key(docBtns[0], 'ArrowDown');
    expect(document.activeElement).toBe(docBtns[1]);
    key(docBtns[1], 'End');
    expect(document.activeElement).toBe(docBtns[2]);
    key(docBtns[2], 'Home');
    expect(document.activeElement).toBe(docBtns[0]);

    const happTextarea = student.host.querySelector('[data-help-key="dbq_happ_analysis"] textarea');
    expect(happTextarea.value).toBe('Industrial era.');
    happTextarea.focus();
    happTextarea.setSelectionRange(11, 11); // "Industrial |era."
    const happDictate = student.host.querySelector('[data-help-key="dbq_happ_analysis"] [data-dbq-dictate]');
    act(() => happDictate.click());
    expect(happTextarea.value).toBe('Industrial strong era.');
    while (rafQueue.length) act(() => rafQueue.shift()());
    expect(document.activeElement).toBe(happTextarea);

    // 2. Caret-aware dictation in Corroboration tab (proves tabpanel-level onFocusCapture works across tabs)
    const corrobTabBtn = [...student.host.querySelectorAll('[role="tab"]')].find(b => /Corroborat/i.test(b.textContent));
    expect(corrobTabBtn).toBeTruthy();
    act(() => corrobTabBtn.click());
    const perspTextarea = student.host.querySelector('textarea[id$="-perspective"]');
    expect(perspTextarea).toBeTruthy();
    expect(perspTextarea.value).toBe('Workers have evidence.');
    perspTextarea.focus();
    perspTextarea.setSelectionRange(13, 13); // "Workers have |evidence."
    const perspDictate = perspTextarea.parentElement.querySelector('[data-dbq-dictate]');
    act(() => perspDictate.click());
    expect(perspTextarea.value).toBe('Workers have strong evidence.');

    // 3. Teacher view: provenance editor Escape collapses details back to summary
    const teacher = mount(React.createElement(DbqHarness, { isTeacherMode: true, initialTab: 'documents' }));
    const provDetails = teacher.host.querySelector('[data-dbq-provenance-editor="true"]');
    expect(provDetails).toBeTruthy();
    provDetails.open = true;
    const provInput = provDetails.querySelector('input');
    provInput.focus();
    key(provInput, 'Escape');
    expect(provDetails.open).toBe(false);
    expect(document.activeElement).toBe(provDetails.querySelector('summary'));
  });
});

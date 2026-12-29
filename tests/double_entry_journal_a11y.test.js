// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

let NoteTakingView;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  window.AlloIcons = {};
  delete window.AlloModules.NoteTakingView;
  delete window.AlloModules.NoteTakingTemplates;
  new Function(readFileSync('note_taking_templates_module.js', 'utf8'))();
  NoteTakingView = window.AlloModules.NoteTakingView || window.AlloModules.NoteTakingTemplates?.NoteTakingView;
});

let host, root;
afterEach(() => {
  act(() => { root?.unmount(); });
  host?.remove();
  host = null;
  root = null;
  vi.restoreAllMocks();
});

function renderDoubleEntry(initialData, extraProps = {}) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  let data = {
    templateType: 'double-entry',
    title: 'Paper Bridge Notes',
    author: 'A. Author',
    pageRange: 'pp. 1-4',
    entries: [
      { id: 'r1', quote: 'Folded paper holds more weight.', response: 'Triangles distribute force.' },
      { id: 'r2', quote: 'Test one variable at a time.', response: 'Keep span length equal.' },
    ],
    ...initialData,
  };
  const handleNoteUpdate = vi.fn((field, value) => {
    data = { ...data, [field]: value };
    renderNow();
  });
  function renderNow() {
    act(() => {
      root.render(React.createElement(NoteTakingView, {
        generatedContent: { id: 'nt-1', type: 'note-taking', data },
        handleNoteUpdate,
        isTeacherMode: false,
        t: (_k, fb) => fb || '',
        ...extraProps,
      }));
    });
  }
  renderNow();
  return { handleNoteUpdate, getData: () => data };
}

describe('DoubleEntryView readOnly integrity and row focus management', () => {
  it('locks Title, Author, Pages, Quote, Response, Add, and Remove when learnerReadOnly is true', () => {
    renderDoubleEntry({}, { learnerReadOnly: true });
    expect(host.querySelector('[data-help-key="double_entry_title_field"]').readOnly).toBe(true);
    const inputs = [...host.querySelectorAll('input[type="text"]')];
    expect(inputs.length).toBeGreaterThanOrEqual(2);
    for (const inp of inputs) expect(inp.readOnly).toBe(true);
    const textareas = [...host.querySelectorAll('[data-note-entry] textarea')];
    expect(textareas).toHaveLength(4);
    for (const ta of textareas) expect(ta.readOnly).toBe(true);
    expect(host.querySelector('[data-help-key="double_entry_add_row_button"]')).toBeNull();
    expect(host.querySelectorAll('[data-note-entry] button')).toHaveLength(0);
  });

  it('focuses the newly added row textarea on Add entry and preserves focus on surviving row after Remove row', () => {
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    renderDoubleEntry({});

    const addBtn = host.querySelector('[data-help-key="double_entry_add_row_button"]');
    expect(addBtn).toBeTruthy();
    act(() => { addBtn.click(); });
    rafs.splice(0).forEach(cb => cb(0));

    const rowsAfterAdd = [...host.querySelectorAll('[data-note-entry]')];
    expect(rowsAfterAdd).toHaveLength(3);
    expect(document.activeElement).toBe(rowsAfterAdd[2].querySelector('textarea'));

    // Remove row 2 (index 1) while focused on its Remove button; focus should move to surviving row's response textarea.
    const removeBtn = rowsAfterAdd[1].querySelector('button');
    expect(removeBtn).toBeTruthy();
    act(() => { removeBtn.focus(); removeBtn.click(); });
    rafs.splice(0).forEach(cb => cb(0));

    const rowsAfterRemove = [...host.querySelectorAll('[data-note-entry]')];
    expect(rowsAfterRemove).toHaveLength(2);
    expect(document.activeElement).toBe(rowsAfterRemove[1].querySelectorAll('textarea')[1]);
  });
});

function renderTemplate(templateType, initialData, extraProps = {}) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  let data = { templateType, ...initialData };
  const handleNoteUpdate = vi.fn((field, value) => {
    data = { ...data, [field]: value };
    renderNow();
  });
  function renderNow() {
    act(() => {
      root.render(React.createElement(NoteTakingView, {
        generatedContent: { id: 'nt-' + templateType, type: 'note-taking', data },
        handleNoteUpdate,
        isTeacherMode: false,
        t: (_k, fb) => fb || '',
        ...extraProps,
      }));
    });
  }
  renderNow();
  return { handleNoteUpdate, getData: () => data };
}

describe('CornellNotesView, LabReportView, and QAndAView focus continuity and readOnly integrity', () => {
  it('preserves focus across Cornell Study Mode Reveal/Cover toggles and hides dead Add/Dictate controls in readOnly', () => {
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    window.AlloDictationButton = () => React.createElement('button', { type: 'button', 'data-mock-dictate': '' }, 'Dictate');
    try {
      renderTemplate('cornell-notes', {
        title: 'Photosynthesis',
        cues: [{ id: 'c1', text: 'Chlorophyll' }],
        notes: [{ id: 'n1', text: 'Absorbs sunlight.' }],
        summary: 'Plants make sugar.',
      });
      // Toggle study mode -> Reveal -> Cover -> focus stays on the live toggle button.
      act(() => { host.querySelector('[data-cornell-study-toggle]').click(); });
      const revealBtn = host.querySelector('[data-cornell-reveal-row="0"]');
      expect(revealBtn).toBeTruthy();
      act(() => { revealBtn.focus(); revealBtn.click(); });
      rafs.splice(0).forEach(cb => cb(0));
      const coverBtn = host.querySelector('[data-cornell-cover-row="0"]');
      expect(coverBtn).toBeTruthy();
      expect(document.activeElement).toBe(coverBtn);
      act(() => { coverBtn.click(); });
      rafs.splice(0).forEach(cb => cb(0));
      expect(document.activeElement).toBe(host.querySelector('[data-cornell-reveal-row="0"]'));

      // Switch to Edit mode and test Add row / Remove row focus.
      act(() => { host.querySelector('[data-cornell-study-toggle]').click(); });
      act(() => { host.querySelector('[data-help-key="cornell_notes_add_row_button"]').click(); });
      rafs.splice(0).forEach(cb => cb(0));
      const rows = [...host.querySelectorAll('[data-cornell-row]')];
      expect(rows).toHaveLength(2);
      expect(document.activeElement).toBe(rows[1].querySelector('textarea'));

      // Clean up and check learnerReadOnly hides Add row and Dictate summary.
      act(() => { root.unmount(); });
      host.remove();
      renderTemplate('cornell-notes', {
        title: 'Locked Notes',
        cues: [{ id: 'c1', text: 'Cue' }],
        notes: [{ id: 'n1', text: 'Note' }],
        summary: 'Summary',
      }, { learnerReadOnly: true });
      expect(host.querySelector('[data-help-key="cornell_notes_add_row_button"]')).toBeNull();
      expect(host.querySelector('[data-mock-dictate]')).toBeNull();
    } finally {
      delete window.AlloDictationButton;
    }
  });

  it('manages focus on LabReportView material/step add/remove and hides add buttons when learnerReadOnly', () => {
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    renderTemplate('lab-report', {
      title: 'Bean Test',
      materials: [{ id: 'm1', text: 'Cup' }],
      procedure: [{ id: 's1', text: 'Add soil' }],
    });
    act(() => { host.querySelector('[data-help-key="lab_report_add_material_button"]').click(); });
    rafs.splice(0).forEach(cb => cb(0));
    const mats = [...host.querySelectorAll('[data-lab-material-input]')];
    expect(mats).toHaveLength(2);
    expect(document.activeElement).toBe(mats[1]);

    act(() => { host.querySelector('[data-help-key="lab_report_add_step_button"]').click(); });
    rafs.splice(0).forEach(cb => cb(0));
    const steps = [...host.querySelectorAll('[data-lab-step-input]')];
    expect(steps).toHaveLength(2);
    expect(document.activeElement).toBe(steps[1]);

    act(() => { root.unmount(); });
    host.remove();
    renderTemplate('lab-report', {
      title: 'Locked Lab',
      materials: [{ id: 'm1', text: 'Cup' }],
      procedure: [{ id: 's1', text: 'Add soil' }],
    }, { learnerReadOnly: true });
    expect(host.querySelector('[data-help-key="lab_report_add_material_button"]')).toBeNull();
    expect(host.querySelector('[data-help-key="lab_report_add_step_button"]')).toBeNull();
  });

  it('preserves focus across QAndAView Show/Hide answer toggles and Add/Remove pairs', () => {
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    renderTemplate('q-and-a', {
      title: 'Study Q&A',
      pairs: [{ id: 'q1', question: 'Why do leaves look green?', answer: 'Chlorophyll reflects green light.' }],
    });
    act(() => { host.querySelector('[data-help-key="qanda_quiz_toggle"]').click(); });
    const showBtn = host.querySelector('[data-qanda-show-answer="0"]');
    expect(showBtn).toBeTruthy();
    act(() => { showBtn.focus(); showBtn.click(); });
    rafs.splice(0).forEach(cb => cb(0));
    const hideBtn = host.querySelector('[data-qanda-hide-answer="0"]');
    expect(hideBtn).toBeTruthy();
    expect(document.activeElement).toBe(hideBtn);
    act(() => { hideBtn.click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelector('[data-qanda-show-answer="0"]'));

    act(() => { root.unmount(); });
    host.remove();
    renderTemplate('q-and-a', {
      title: 'Locked Q&A',
      pairs: [{ id: 'q1', question: 'Q', answer: 'A' }],
    }, { learnerReadOnly: true });
    expect(host.querySelector('[data-help-key="qanda_add_pair_button"]')).toBeNull();
  });

  it('provides interactive Word Bank blank insertion, used-term tracking, live score readout, and readOnly static chips in GuidedNotesView', () => {
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    renderTemplate('guided-notes', {
      title: 'River Study',
      showWordBank: true,
      blanks: [
        { id: 'b0', before: 'Water carries ', answer: 'sediment', after: '.', studentAnswer: '' },
        { id: 'b1', before: 'Rocks become ', answer: 'sand', after: '.', studentAnswer: '' },
      ],
    });
    const bankButtons = [...host.querySelectorAll('[data-guided-bank] [data-guided-bank-word]')];
    expect(bankButtons).toHaveLength(2);
    const sedimentBtn = host.querySelector('[data-guided-bank-word="sediment"]');
    const sandBtn = host.querySelector('[data-guided-bank-word="sand"]');

    // Click before focusing any blank -> fills first empty blank (blank 0) and focuses it.
    act(() => { sedimentBtn.click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(host.querySelector('[data-guided-blank-input="0"]').value).toBe('sediment');
    expect(document.activeElement).toBe(host.querySelector('[data-guided-blank-input="0"]'));
    expect(host.querySelector('[data-guided-bank-word="sediment"]').getAttribute('data-word-bank-used')).toBe('true');

    // Focus blank 1 and click "sand" -> fills blank 1 and focuses it.
    act(() => { host.querySelector('[data-guided-blank-input="1"]').focus(); });
    act(() => { sandBtn.click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(host.querySelector('[data-guided-blank-input="1"]').value).toBe('sand');
    expect(host.querySelector('[data-guided-bank-word="sand"]').getAttribute('data-word-bank-used')).toBe('true');

    // Arrow navigation across Guided Notes word bank chips (sorted alphabetically: sand, sediment) & Enter advancement across blanks.
    act(() => { sandBtn.focus(); });
    act(() => { sandBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(sedimentBtn);
    act(() => { sedimentBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(sandBtn);
    act(() => { sandBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(sedimentBtn);
    const blank0 = host.querySelector('[data-guided-blank-input="0"]');
    const blank1 = host.querySelector('[data-guided-blank-input="1"]');
    act(() => { blank0.focus(); blank0.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(blank1);

    // Check answers announces score via role="status" live region.
    act(() => { host.querySelector('[data-help-key="guided_notes_check_button"]').click(); });
    const scoreStatus = host.querySelector('[data-help-key="guided_notes_check_button"]').parentElement.querySelector('[role="status"]');
    expect(scoreStatus?.textContent).toContain('2/2 correct');

    // In learnerReadOnly mode, bank chips render as static spans (no dead buttons).
    act(() => { root.unmount(); });
    host.remove();
    renderTemplate('guided-notes', {
      title: 'Locked Notes',
      showWordBank: true,
      blanks: [{ id: 'b0', before: 'Water carries ', answer: 'sediment', after: '.', studentAnswer: '' }],
    }, { learnerReadOnly: true });
    expect(host.querySelectorAll('[data-guided-bank] button')).toHaveLength(0);
    expect(host.querySelector('[data-guided-bank]').textContent).toContain('sediment');
  });

  it('supports Arrow/Home/End navigation across ReadingResponseView connection buttons and disables them in learnerReadOnly', () => {
    renderTemplate('reading-response', {
      title: 'My Reading',
      connection: { type: 'text-to-self', text: '' },
    });
    const btns = [...host.querySelectorAll('[data-help-key="reading_response_connection_type_toggle"] button')];
    expect(btns).toHaveLength(3);
    act(() => { btns[0].focus(); });
    act(() => { btns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(btns[1]);
    act(() => { btns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(btns[2]);
    act(() => { btns[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(btns[0]);

    act(() => { root.unmount(); });
    host.remove();
    renderTemplate('reading-response', {
      title: 'Locked Reading',
      connection: { type: 'text-to-self', text: '' },
    }, { learnerReadOnly: true });
    for (const b of host.querySelectorAll('[data-help-key="reading_response_connection_type_toggle"] button')) {
      expect(b.disabled).toBe(true);
    }
  });

  it('supports RTL-aware Arrow/Home/End navigation across NotebookOverlay filters and entries and disables Print when empty', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const history = [
      { id: '1800000000002', type: 'note-taking', data: { templateType: 'cornell-notes', title: 'Cell Energy', cues: [], notes: [], summary: 'ATP powers cells.' } },
      { id: '1800000000001', type: 'note-taking', data: { templateType: 'lab-report', title: 'Bean Sprouts', materials: [], procedure: [] } },
    ];
    const NotebookOverlay = window.AlloModules.NoteTakingTemplates?.NotebookOverlay || window.AlloModules.NotebookOverlay;
    act(() => {
      root.render(React.createElement(NotebookOverlay, {
        isOpen: true,
        onClose: vi.fn(),
        onSelectEntry: vi.fn(),
        history,
        t: (k, fb) => fb || k,
        allowRuntimeAi: false,
      }));
    });
    const filterGroup = host.querySelector('[data-notebook-filter-group="true"][role="group"]');
    expect(filterGroup).toBeTruthy();
    const filterBtns = [...filterGroup.querySelectorAll('button[data-notebook-filter]')];
    expect(filterBtns.length).toBeGreaterThanOrEqual(8);
    act(() => { filterBtns[0].focus(); });
    act(() => { filterBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(filterBtns[1]);
    act(() => { filterBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(filterBtns[filterBtns.length - 1]);
    act(() => { filterBtns[filterBtns.length - 1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(filterBtns[0]);

    // ArrowDown / ArrowUp / End / Home across saved entry buttons.
    const entryBtns = [...host.querySelectorAll('[data-notebook-entry-list="true"] button[data-notebook-entry]')];
    expect(entryBtns).toHaveLength(2);
    act(() => { entryBtns[0].focus(); });
    act(() => { entryBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(entryBtns[1]);
    act(() => { entryBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(entryBtns[0]);

    // Switching to an empty filter disables both Download HTML and Print / PDF.
    const printBtn = host.querySelector('[data-notebook-print="true"]');
    const downloadBtn = host.querySelector('[data-notebook-download-html="true"]');
    expect(printBtn.disabled).toBe(false);
    expect(downloadBtn.disabled).toBe(false);
    act(() => { host.querySelector('button[data-notebook-filter="q-and-a"]').click(); });
    expect(host.querySelector('[data-notebook-print="true"]').disabled).toBe(true);
    expect(host.querySelector('[data-notebook-download-html="true"]').disabled).toBe(true);
  });

  it('supports NotebookOverlay instant text search, layered Escape clear, ArrowDown/ArrowUp bridge, and Enter on unique match', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const onClose = vi.fn();
    const onSelectEntry = vi.fn();
    const history = [
      { id: '1800000000002', type: 'note-taking', data: { templateType: 'cornell-notes', title: 'Cell Energy', cues: [], notes: [], summary: 'Mitochondria make ATP.' } },
      { id: '1800000000001', type: 'note-taking', data: { templateType: 'lab-report', title: 'Bean Sprouts', materials: [], procedure: [] } },
    ];
    const NotebookOverlay = window.AlloModules.NoteTakingTemplates?.NotebookOverlay || window.AlloModules.NotebookOverlay;
    act(() => {
      root.render(React.createElement(NotebookOverlay, {
        isOpen: true,
        onClose,
        onSelectEntry,
        history,
        t: (k, fb) => fb || k,
        allowRuntimeAi: false,
      }));
    });
    const search = host.querySelector('[data-notebook-search="true"]');
    expect(search).toBeTruthy();

    // ArrowDown from search moves to first entry; ArrowUp from first entry returns to search.
    act(() => { search.focus(); });
    act(() => { search.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })); });
    const firstEntry = host.querySelector('[data-notebook-entry="1800000000002"]');
    expect(document.activeElement).toBe(firstEntry);
    act(() => { firstEntry.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(search);

    // Filter by preview text ("mitochondria") -> 1 match; Escape clears query without closing dialog.
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    act(() => {
      nativeSetter.call(search, 'mitochondria');
      search.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelectorAll('[data-notebook-entry]')).toHaveLength(1);
    expect(host.querySelector('[data-notebook-search-clear="true"]')).toBeTruthy();
    act(() => { search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(search.value).toBe('');
    expect(onClose).not.toHaveBeenCalled();
    expect(host.querySelectorAll('[data-notebook-entry]')).toHaveLength(2);

    // Filtering to 1 match and pressing Enter opens that entry.
    act(() => {
      nativeSetter.call(search, 'sprouts');
      search.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelectorAll('[data-notebook-entry]')).toHaveLength(1);
    act(() => { search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
    expect(onSelectEntry).toHaveBeenCalledTimes(1);
    expect(onSelectEntry.mock.calls[0][0].id).toBe('1800000000001');
  });

  it('bridges lessonEvidence into NoteTakingView with caret-aware insert, Undo, layered Escape, and readOnly/teacher hiding', () => {
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    delete window.AlloModules.ResourceContext;
    new Function(readFileSync('view_resource_context_module.js', 'utf8'))();
    const Shelf = window.AlloModules.ResourceContext.EvidenceShelf;
    const evidence = {
      context: 'ev-note-1',
      cards: [
        { id: 'c1', kind: 'simplified', title: 'Plants', text: 'Leaves make food.' },
        { id: 'c2', kind: 'image', label: 'Roots', text: 'Roots hold the plant.' },
      ],
      full: false,
      hasWriting: true,
      remove: vi.fn(),
      openWriting: null,
      Shelf,
    };
    const { getData } = renderTemplate('double-entry', {
      title: 'Plant Notes',
      entries: [{ id: 'e1', quote: '', response: 'Start:' }],
    }, { lessonEvidence: evidence });

    const bar = host.querySelector('[data-note-evidence="true"]');
    expect(bar).toBeTruthy();
    const chooseBtn = bar.querySelector('[data-evidence-choose]');
    expect(chooseBtn.textContent).toContain('My evidence · 2');

    // Focus the response textarea (index 1 inside the row), open My evidence, insert quote #1.
    const rowTextareas = [...host.querySelectorAll('[data-note-entry] textarea')];
    const responseBox = rowTextareas[1];
    act(() => { responseBox.focus(); responseBox.setSelectionRange(6, 6); });
    act(() => { chooseBtn.click(); });
    const insertBtns = [...bar.querySelectorAll('[data-evidence-insert]')];
    expect(insertBtns).toHaveLength(2);
    act(() => { insertBtns[0].click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(getData().entries[0].response).toBe('Start: “Leaves make food.”');
    expect(document.activeElement).toBe(host.querySelectorAll('[data-note-entry] textarea')[1]);

    // Undo restores previous response text.
    const undoBtn = bar.querySelector('[data-evidence-undo]');
    expect(undoBtn).toBeTruthy();
    act(() => { undoBtn.click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(getData().entries[0].response).toBe('Start:');

    // Escape closes the open evidence panel and returns focus to [data-evidence-choose].
    act(() => { chooseBtn.click(); });
    const firstInsert = bar.querySelector('[data-evidence-insert]');
    expect(firstInsert).toBeTruthy();
    act(() => { firstInsert.focus(); firstInsert.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(bar.querySelector('[data-evidence-insert]')).toBeNull();
    expect(document.activeElement).toBe(chooseBtn);

    // Hidden in learnerReadOnly and teacher modes.
    act(() => { root.unmount(); });
    host.remove();
    renderTemplate('double-entry', { title: 'Locked', entries: [{ id: 'e1', quote: '', response: '' }] }, { lessonEvidence: evidence, learnerReadOnly: true });
    expect(host.querySelector('[data-note-evidence="true"]')).toBeNull();
    act(() => { root.unmount(); });
    host.remove();
    renderTemplate('double-entry', { title: 'Teacher', entries: [{ id: 'e1', quote: '', response: '' }] }, { lessonEvidence: evidence, isTeacherMode: true });
    expect(host.querySelector('[data-note-evidence="true"]')).toBeNull();
  });
});

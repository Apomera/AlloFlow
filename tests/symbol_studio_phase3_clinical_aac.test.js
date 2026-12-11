// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { React, baseProps, setupSymbolStudio } from './helpers/symbol_studio_harness.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/client'));
const act = React.act;

let SymbolStudio;
let internals;

function setInputValue(input, value) {
  const proto = input.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(input, value);
  else input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('Symbol Studio Phase 3 Clinical AAC Upgrades', () => {
  let host;
  let root;

  beforeAll(() => {
    SymbolStudio = setupSymbolStudio().SymbolStudio;
    internals = window.AlloModules.SymbolStudioInternals;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  });

  beforeEach(() => {
    localStorage.clear();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => { root.unmount(); });
      root = null;
    }
    host?.remove();
    vi.restoreAllMocks();
  });

  it('exposes 8 Modified Fitzgerald Key categories and applies 1-click Fitzgerald preset', async () => {
    expect(internals.WORD_CATEGORY_OPTIONS.length).toBe(8);
    expect(internals.FITZGERALD_KEY_FILL.pronoun).toBe('#fef08a');
    expect(internals.FITZGERALD_KEY_FILL.noun).toBe('#ffedd5');

    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'board' })));
    });

    const catSelect = host.querySelector('select[aria-label="New board cell word type"]');
    expect(catSelect).toBeTruthy();
    const values = Array.from(catSelect.options).map((o) => o.value);
    expect(values).toEqual(expect.arrayContaining(['pronoun', 'verb', 'adjective', 'noun', 'social', 'question', 'preposition', 'other']));

    const fitzBtn = host.querySelector('button[aria-label="Apply Modified Fitzgerald Key colors"]');
    expect(fitzBtn).toBeTruthy();
    await act(async () => { fitzBtn.click(); });

    const storedFill = JSON.parse(localStorage.getItem('alloSymbolCatColors_fill') || '{}');
    expect(storedFill.noun).toBe('#ffedd5');
    expect(storedFill.pronoun).toBe('#fef08a');
    expect(storedFill.social).toBe('#fce7f3');
    expect(storedFill.question).toBe('#ede9fe');
  }, 15000);

  it('inserts motor-planning spacer cells, masks cells in Board Builder, and keeps them inert in Direct AAC Overlay', async () => {
    const savedBoard = {
      id: 'motor-board',
      title: 'Motor Plan Board',
      cols: 3,
      words: [
        { id: 'c1', label: 'want', category: 'verb', image: null },
        { id: 'c2', label: '', isSpacer: true, category: 'other', image: null },
        { id: 'c3', label: 'more', category: 'adjective', hidden: true, image: null },
        { id: 'c4', label: 'help', category: 'verb', image: null }
      ]
    };
    localStorage.setItem('alloSymbolBoards', JSON.stringify([savedBoard]));

    // collectBoardSpeechCells must exclude spacer and masked cells
    const speechCells = internals.collectBoardSpeechCells(savedBoard);
    expect(speechCells.map((c) => c.label)).toEqual(['want', 'help']);

    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'board' })));
    });

    // Insert a spacer cell manually in Board Builder
    const spacerBtn = host.querySelector('button[aria-label="Add empty spacer cell"]');
    expect(spacerBtn).toBeTruthy();
    await act(async () => { spacerBtn.click(); });
    expect(host.querySelector('[data-spacer-cell="true"]')).toBeTruthy();

    // Open Saved Boards and launch Direct AAC Use Mode for Motor Plan Board
    const savedBtn = Array.from(host.querySelectorAll('button')).find((b) => /Saved \(1\)/.test(b.textContent || ''));
    expect(savedBtn).toBeTruthy();
    await act(async () => { savedBtn.click(); });

    const useBtn = host.querySelector('button[aria-label="Use board in AAC mode"]');
    expect(useBtn).toBeTruthy();
    await act(async () => { useBtn.click(); });

    const dialog = host.querySelector('[role="dialog"]');
    const interactiveCells = Array.from(dialog.querySelectorAll('[role="gridcell"]'));
    const emptyMotorSlots = Array.from(dialog.querySelectorAll('[data-motor-slot="empty"]'));
    expect(interactiveCells.map((el) => el.getAttribute('aria-label'))).toEqual(['want', 'help']);
    expect(emptyMotorSlots.length).toBe(2); // 1 spacer + 1 masked cell preserve grid coordinates
  }, 15000);

  it('supports Folder page-jump cells and Pinned Core Row across multi-page AAC boards', async () => {
    const multiBoard = {
      id: 'folder-board',
      title: 'Core + Snacks',
      cols: 2,
      pinCoreRow: true,
      words: [
        { id: 'w1', label: 'I', category: 'pronoun', image: null },
        { id: 'w2', label: 'want', category: 'verb', image: null },
        { id: 'w3', label: 'Snacks', category: 'noun', linkToPageId: 'page-snacks', image: null }
      ],
      pages: [
        {
          id: 'page-home',
          title: 'Core Home',
          cols: 2,
          words: [
            { id: 'w1', label: 'I', category: 'pronoun', image: null },
            { id: 'w2', label: 'want', category: 'verb', image: null },
            { id: 'w3', label: 'Snacks', category: 'noun', linkToPageId: 'page-snacks', image: null }
          ]
        },
        {
          id: 'page-snacks',
          title: 'Snacks',
          cols: 2,
          words: [
            { id: 's1', label: 'apple', category: 'noun', image: null },
            { id: 's2', label: 'crackers', category: 'noun', image: null }
          ]
        }
      ]
    };
    localStorage.setItem('alloSymbolBoards', JSON.stringify([multiBoard]));

    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'board' })));
    });

    const savedBtn = Array.from(host.querySelectorAll('button')).find((b) => /Saved \(1\)/.test(b.textContent || ''));
    await act(async () => { savedBtn.click(); });
    const useBtn = host.querySelector('button[aria-label="Use board in AAC mode"]');
    await act(async () => { useBtn.click(); });

    // On Page 1, tap the Snacks folder cell
    const folderCell = host.querySelector('[role="gridcell"][aria-label*="Folder Snacks"]');
    expect(folderCell).toBeTruthy();
    await act(async () => { folderCell.click(); });

    // Should now be on Snacks page, with Home button and Pinned Core Row visible!
    const homeBtn = host.querySelector('button[aria-label="Return to home page"]');
    expect(homeBtn).toBeTruthy();
    const pinnedRow = host.querySelector('[data-pinned-core-row="true"]');
    expect(pinnedRow).toBeTruthy();
    expect(pinnedRow.textContent).toContain('I');
    expect(pinnedRow.textContent).toContain('want');
    expect(host.querySelector('[role="gridcell"][aria-label="apple"]')).toBeTruthy();
  }, 15000);

  it('supports Row-Column switch scanning and Switch Sentence Strip while keeping 1-Switch first', async () => {
    const scanBoard = {
      id: 'rc-board',
      title: 'Row-Col Board',
      cols: 2,
      words: [
        { id: 'r1c1', label: 'Yes', category: 'social', image: null },
        { id: 'r1c2', label: 'No', category: 'social', image: null },
        { id: 'r2c1', label: 'More', category: 'adjective', image: null },
        { id: 'r2c2', label: 'Done', category: 'adjective', image: null }
      ]
    };
    localStorage.setItem('alloSymbolBoards', JSON.stringify([scanBoard]));

    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'board' })));
    });

    const savedBtn = Array.from(host.querySelectorAll('button')).find((b) => /Saved \(1\)/.test(b.textContent || ''));
    await act(async () => { savedBtn.click(); });
    const scanBtn = host.querySelector('button[aria-label="Start scanning mode"]');
    await act(async () => { scanBtn.click(); });

    const dialog = host.querySelector('[role="dialog"]');
    // First button must stay 1-Switch / 2-Switch for switch muscle memory & a11y
    expect(dialog.querySelector('button').textContent).toContain('1-Switch');

    // Enable Row-Col mode & Switch Sentence Strip
    const rowColBtn = dialog.querySelector('button[aria-label="Switch to row-column scanning"]');
    const stripBtn = dialog.querySelector('button[aria-label="Show switch sentence strip"]');
    expect(rowColBtn).toBeTruthy();
    expect(stripBtn).toBeTruthy();
    await act(async () => {
      rowColBtn.click();
      stripBtn.click();
    });

    // Row 1 cells should be active
    const activeRowCells = dialog.querySelectorAll('[data-scan-row-active="true"]');
    expect(activeRowCells.length).toBe(2);
    expect(dialog.querySelector('[role="status"]').textContent).toContain('Row 1 of 2');

    // Press Space on dialog surface -> enters cell-scan phase for Row 1 (item 1 = Yes)
    await act(async () => {
      dialog.focus();
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }));
    });
    expect(dialog.querySelector('[role="status"]').textContent).toContain('Yes');
    expect(dialog.querySelector('[role="status"]').textContent).toContain('row 1, item 1 of 2');

    // Press Space again -> activates "Yes" and adds it to Switch Sentence Strip
    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }));
    });
    const stripEl = dialog.querySelector('[data-scan-sentence-strip="true"]');
    expect(stripEl).toBeTruthy();
    expect(stripEl.textContent).toContain('Yes');
  }, 15000);

  it('tokenizes student names and scrubs PII client-side before Social Story cloud AI calls', async () => {
    // Unit checks on pure FERPA helpers
    const scrubbed = internals.scrubPromptPII('Email maya@school.org or call 555-234-5678 for Student ID: 98765.');
    expect(scrubbed).not.toContain('maya@school.org');
    expect(scrubbed).not.toContain('555-234-5678');
    expect(scrubbed).not.toContain('98765');
    expect(scrubbed).toContain('[EMAIL]');
    expect(scrubbed).toContain('[PHONE]');
    expect(scrubbed).toContain('[IDENTIFIER]');

    const tok = internals.tokenizeStudentNameForPrompt('Maya Rivera walks into Maya classroom.', 'Maya Rivera');
    expect(tok).not.toContain('Maya');
    expect(tok).not.toContain('Rivera');
    expect(tok).toContain('[STUDENT]');
    expect(internals.restoreStudentNameFromPrompt('[STUDENT] feels proud.', 'Maya Rivera')).toBe('Maya Rivera feels proud.');

    // End-to-end Social Story generation check
    const capturedPrompts = [];
    const onCallGemini = vi.fn(async (prompt) => {
      capturedPrompts.push(prompt);
      return JSON.stringify([
        { text: 'When the fire drill rings, [STUDENT] walks calmly with the class.', imagePrompt: 'A child walking calmly in a school hallway' }
      ]);
    });

    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({
        initialTab: 'stories',
        onCallGemini
      })));
    });

    const nameInput = host.querySelector('input[aria-label="Student name for social story"]');
    const sitInput = host.querySelector('textarea[aria-label="Social story situation or goal"]');
    expect(nameInput).toBeTruthy();
    expect(sitInput).toBeTruthy();

    await act(async () => {
      setInputValue(nameInput, 'Maya Rivera');
      setInputValue(sitInput, 'Fire drill for Maya Rivera (maya@school.org, Student ID: 98765)');
    });

    const genBtn = host.querySelector('button[aria-label="Generate social story"]');
    expect(genBtn).toBeTruthy();
    await act(async () => { genBtn.click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });

    expect(capturedPrompts.length).toBe(1);
    expect(capturedPrompts[0]).toContain('[STUDENT]');
    expect(capturedPrompts[0]).toContain('[EMAIL]');
    expect(capturedPrompts[0]).toContain('[IDENTIFIER]');
    expect(capturedPrompts[0]).not.toContain('Maya');
    expect(capturedPrompts[0]).not.toContain('Rivera');
    expect(capturedPrompts[0]).not.toContain('maya@school.org');
    expect(capturedPrompts[0]).not.toContain('98765');

    // Rendered story restores the student's real local display name client-side
    expect(host.textContent).toContain('When the fire drill rings, Maya Rivera walks calmly with the class.');
  }, 15000);
});

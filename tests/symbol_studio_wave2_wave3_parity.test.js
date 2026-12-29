// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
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

function setSelectValue(select, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')?.set;
  if (setter) setter.call(select, value);
  else select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('Symbol Studio Wave 1-3: Export Parity, Motor Access, Morphology, Print, Undo/Redo & Shared Packets Bank', () => {
  let host;
  let root;

  beforeAll(() => {
    SymbolStudio = setupSymbolStudio().SymbolStudio;
    internals = window.AlloModules.SymbolStudioInternals;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  });

  beforeEach(() => {
    localStorage.clear();
    internals.clearCustomSymbolPacksMemory();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => { root.unmount(); });
      root = null;
    }
    internals.clearCustomSymbolPacksMemory();
    host?.remove();
    vi.restoreAllMocks();
  });

  it('supports selective per-word shard loading (shardsFor/shardOf) and shared custom packs in SymbolBank', () => {
    const ext = require(resolve(process.cwd(), 'reading_symbols_ext_en.js'));
    const bank = require(resolve(process.cwd(), 'symbol_bank.js'));
    const singleShard = ext.shardOf('library');
    expect(singleShard).toBeTruthy();
    expect(singleShard.url).toMatch(/^reading_symbols\/en-ext-\d+\.json$/);

    const needed = ext.shardsFor(['library', 'bakery']);
    expect(Array.isArray(needed)).toBe(true);
    expect(needed.length).toBeLessThanOrEqual(2); // drastically fewer than all 15 shards!

    // Shared custom pack with CC BY-NC-SA automatically emits "Not for sale" credit notice
    bank.registerCustomPack(
      { id: 'arasaac-local', name: 'ARASAAC School Pack', license: 'CC BY-NC-SA 4.0', nonCommercial: true },
      { photosynthesis: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>' }
    );
    const hit = bank.pictureForWord('photosynthesis');
    expect(hit).toBeTruthy();
    expect(hit.source).toBe('custom-pack');
    expect(hit.nonCommercial).toBe(true);
    const credits = bank.creditsFor([hit]);
    expect(credits[0].line).toContain('Not for sale');
    bank.clearCustomPacks();
  });

  it('preserves spacers, masked cells, folder page-jumps, pinned core row, and spokenText in Portable AAC Package & Standalone HTML', () => {
    const board = {
      id: 'parity-board',
      title: 'Clinical Parity Board',
      cols: 2,
      pinCoreRow: true,
      language: 'en',
      pages: [
        {
          id: 'p-home',
          title: 'Core Home',
          cols: 2,
          words: [
            { id: 'c1', label: 'I', spokenText: 'I want', category: 'pronoun', image: null },
            { id: 'c2', label: '', isSpacer: true, category: 'other', image: null },
            { id: 'c3', label: 'hidden-word', hidden: true, category: 'noun', image: null },
            { id: 'c4', label: 'Snacks', category: 'noun', linkToPageId: 'p-snacks', image: null }
          ]
        },
        {
          id: 'p-snacks',
          title: 'Snacks',
          cols: 2,
          words: [
            { id: 's1', label: 'apple', category: 'noun', image: null }
          ]
        }
      ]
    };
    const pack = internals.buildPortableAACPackage(board);
    expect(pack.board.pinCoreRow).toBe(true);
    expect(pack.pages[0].cells[0].vocalLabel).toBe('I want');
    expect(pack.pages[0].cells[1].isSpacer).toBe(true);
    expect(pack.pages[0].cells[2].hidden).toBe(true);
    expect(pack.pages[0].cells[3].linkToPageId).toBe('p-snacks');

    const html = internals.buildStandaloneAACHTML(pack);
    const renderedMarkup = html.split('<script>')[0];
    expect(renderedMarkup).toContain('data-motor-slot="empty"');
    expect(renderedMarkup).toContain('data-folder-page="1"');
    expect(renderedMarkup).toContain('data-pinned-core-row="true"');
    expect(renderedMarkup).not.toContain('hidden-word');
  });

  it('auto-categorizes Modified Fitzgerald Key POS, generates offline word morphology forms, and builds PECS/Flipbook print HTML', () => {
    expect(internals.inferFitzgeraldCategory('want')).toBe('verb');
    expect(internals.inferFitzgeraldCategory('she')).toBe('pronoun');
    expect(internals.inferFitzgeraldCategory('happy')).toBe('adjective');
    expect(internals.inferFitzgeraldCategory('please')).toBe('social');
    expect(internals.inferFitzgeraldCategory('where')).toBe('question');
    expect(internals.inferFitzgeraldCategory('under')).toBe('preposition');
    expect(internals.inferFitzgeraldCategory('apple')).toBe('noun');

    expect(internals.getWordMorphologyForms('eat', 'verb')).toEqual(['eat', 'eats', 'eating', 'ate']);
    expect(internals.getWordMorphologyForms('happy', 'adjective')).toEqual(['happy', 'happier', 'happiest']);
    expect(internals.getWordMorphologyForms('dog', 'noun')).toEqual(['dog', 'dogs', "dog's"]);

    const pecsHtml = internals.buildBoardPrintHtml({
      title: 'PECS Deck',
      layout: 'pecs-2',
      hideMasked: true,
      labelPos: 'above',
      words: [
        { label: 'eat', category: 'verb', image: null },
        { label: 'secret', category: 'noun', hidden: true, image: null }
      ]
    });
    expect(pecsHtml).toContain('pecs-card');
    expect(pecsHtml).toContain('width:2in;height:2in');
    expect(pecsHtml).toContain('eat');
    expect(pecsHtml).not.toContain('secret');
  });

  it('supports Board Builder Undo/Redo, Direct-Select Bounce Lockout, Word Morphology bar, and Live RTL', async () => {
    const aacBoard = {
      id: 'morph-rtl-board',
      title: 'Action Board',
      cols: 2,
      language: 'ar',
      words: [
        { id: 'v1', label: 'آكل', category: 'verb', image: null, formText: 'أكلت', formLabel: 'آكل', formLanguage: 'ar' },
        { id: 'v2', label: 'apple', category: 'noun', image: null }
      ]
    };
    localStorage.setItem('alloSymbolBoards', JSON.stringify([aacBoard]));

    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'board' })));
    });

    // Test Board Builder Undo / Redo on manual cell add
    const addInput = host.querySelector('input[aria-label="New board cell word"]');
    const addBtn = host.querySelector('button[aria-label="Add cell to board"]');
    await act(async () => { setInputValue(addInput, 'jump'); });
    await act(async () => { addBtn.click(); });
    expect(host.querySelectorAll('[data-board-cell-id]').length).toBe(1);

    const undoBtn = host.querySelector('button[aria-label="Undo last board edit"]');
    expect(undoBtn.disabled).toBe(false);
    await act(async () => { undoBtn.click(); });
    expect(host.querySelectorAll('[data-board-cell-id]').length).toBe(0);

    const redoBtn = host.querySelector('button[aria-label="Redo board edit"]');
    expect(redoBtn.disabled).toBe(false);
    await act(async () => { redoBtn.click(); });
    expect(host.querySelectorAll('[data-board-cell-id]').length).toBe(1);

    // Open Direct AAC Use Mode for Action Board
    const savedBtn = Array.from(host.querySelectorAll('button')).find((b) => /Saved \(1\)/.test(b.textContent || ''));
    await act(async () => { savedBtn.click(); });
    const useBtn = host.querySelector('button[aria-label="Use board in AAC mode"]');
    await act(async () => { useBtn.click(); });

    const dialog = host.querySelector('[role="dialog"]');
    // Live RTL mirrored on Arabic board grid!
    expect(dialog.querySelector('[role="grid"]').getAttribute('dir')).toBe('rtl');

    // Open Direct-Select Motor Access panel and enable 800ms Bounce Lockout
    const accessBtn = dialog.querySelector('button[aria-label="Direct-select motor access settings"]');
    expect(accessBtn).toBeTruthy();
    await act(async () => { accessBtn.click(); });
    const bounceSelect = dialog.querySelector('select[aria-label="Bounce lockout time"]');
    expect(bounceSelect).toBeTruthy();
    await act(async () => { setSelectValue(bounceSelect, '800'); });

    // Rapid double-tap on the Arabic word triggers the same bounce lockout.
    const eatCell = dialog.querySelector('[role="gridcell"][aria-label="آكل"]');
    await act(async () => {
      eatCell.click();
      eatCell.click();
    });
    const stripArea = dialog.querySelector('[aria-label^="الرسالة"]');
    expect(stripArea.getAttribute('aria-label')).toBe('الرسالة - آكل');

    // Arabic boards use the teacher's forms, without English suffixes on other words.
    expect(dialog.querySelector('button[aria-label="صيغ · apple"]')).toBeNull();
    const aaBtn = dialog.querySelector('button[aria-label="صيغ · آكل"]');
    expect(aaBtn).toBeTruthy();
    await act(async () => { aaBtn.click(); });
    const morphBar = dialog.querySelector('[data-morphology-bar="true"]');
    expect(morphBar).toBeTruthy();
    const eatingBtn = morphBar.querySelector('button[aria-label="أكلت"]');
    expect(eatingBtn).toBeTruthy();
    await act(async () => { eatingBtn.click(); });
    expect(dialog.querySelector('[aria-label^="الرسالة"]').getAttribute('aria-label')).toBe('الرسالة - آكل أكلت');
  }, 15000);

  it('renders Instant Offline Practice Decks on Quest/Search and Auto-Illustrate Offline button on Social Stories', async () => {
    await act(async () => {
      root.render(React.createElement(SymbolStudio, baseProps({ initialTab: 'quest' })));
    });
    expect(host.querySelector('[data-offline-practice-decks="true"]')).toBeTruthy();
    expect(host.querySelector('button[aria-label="Load offline Core Words practice deck"]')).toBeTruthy();

    // Switch to Stories, start a blank story, and verify Match Offline Symbols button appears
    const storiesTab = host.querySelector('#ss-tab-stories');
    await act(async () => { storiesTab.click(); });
    const blankBtn = host.querySelector('button[aria-label="Start a blank social story manually"]');
    await act(async () => { blankBtn.click(); });
    expect(host.querySelector('button[aria-label="Auto-illustrate story pages with offline symbols"]')).toBeTruthy();
  }, 15000);
});

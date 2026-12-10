import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let EducatorHubModal;
let LearningHubModal;
let VisualSupportsModal;
let ToolCatalogControls;
let ClozeInteractionPanel;
let root;
let host;
let opener;

function setInputValue(input, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  setter.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function pressKey(target, init) {
  const evt = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(evt);
  return evt;
}

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;

  loadAlloModule('view_misc_modals_module.js');
  loadAlloModule('view_educator_hub_modal_module.js');
  loadAlloModule('view_learning_hub_modal_module.js');
  loadAlloModule('view_visual_supports_modal_module.js');
  loadAlloModule('view_sidebar_panels_module.js');
  loadAlloModule('view_cloze_interaction_panel_module.js');

  EducatorHubModal = window.AlloModules.EducatorHubModal.EducatorHubModal;
  LearningHubModal = window.AlloModules.LearningHubModal.LearningHubModal;
  VisualSupportsModal = window.AlloModules.VisualSupportsModal.VisualSupportsModal;
  ToolCatalogControls = window.AlloModules.ToolCatalogControls;
  ClozeInteractionPanel = window.AlloModules.ClozeInteractionPanel.ClozeInteractionPanel;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  for (const node of [host, opener]) node?.remove();
  host = opener = null;
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '' };
  localStorage.clear();
  vi.restoreAllMocks();
});

function mountTestRoot(element) {
  opener = document.createElement('button');
  opener.type = 'button';
  opener.textContent = 'Opener';
  document.body.appendChild(opener);
  opener.focus();

  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  return act(async () => {
    root.render(element);
    await Promise.resolve();
  });
}

describe('Wave 15: Modal & hub search keyboard ergonomics (Escape-to-clear, IME guard, focus return)', () => {
  it('EducatorHubModal: Escape clears non-empty search without closing, ignores IME composition, second Escape closes, Clear restores focus', async () => {
    const noop = vi.fn();
    function Harness() {
      const [open, setOpen] = React.useState(true);
      return open ? React.createElement(EducatorHubModal, {
        handleFileUpload: noop,
        openExportPreview: noop,
        pdfAuditResult: null,
        pdfFixLoading: false,
        pdfFixResult: null,
        setIsAccessibilityLabOpen: noop,
        setIsCommunityCatalogOpen: noop,
        setIsSymbolStudioOpen: noop,
        setPdfAuditResult: noop,
        setPdfBatchMode: noop,
        setPendingPdfBase64: noop,
        setPendingPdfFile: noop,
        setShowBehaviorLens: noop,
        setShowEducatorHub: setOpen,
        setShowReportWriter: noop,
        setIsVideoStudioOpen: noop,
        setIsAlloStudioOpen: noop,
        setPdfBatchQueue: noop,
        setIsDynamicAssessmentOpen: noop,
        setShowStemLab: noop,
        setStemLabTool: noop,
        setLabToolData: noop,
        startLessonFlow: noop,
        openWhiteboard: noop,
        t: () => null,
      }) : null;
    }

    await mountTestRoot(React.createElement(Harness));
    const search = host.querySelector('#educator-hub-search');
    expect(search).toBeTruthy();

    await act(async () => {
      search.focus();
      setInputValue(search, 'symbol');
    });
    expect(search.value).toBe('symbol');

    // IME composing Escape must neither clear search nor close the modal.
    await act(async () => {
      pressKey(search, { key: 'Escape', isComposing: true });
    });
    expect(search.value).toBe('symbol');
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();

    // First real Escape clears search AND keeps dialog open.
    await act(async () => {
      pressKey(search, { key: 'Escape' });
    });
    expect(search.value).toBe('');
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();

    // Typing again and clicking Clear restores focus to #educator-hub-search.
    await act(async () => {
      setInputValue(search, 'pdf');
    });
    const clearBtn = host.querySelector('[data-help-key="educator_hub_search_clear"]');
    expect(clearBtn).toBeTruthy();
    await act(async () => {
      clearBtn.click();
    });
    expect(search.value).toBe('');
    expect(document.activeElement).toBe(search);

    // Pressing Escape when search is empty closes the dialog cleanly.
    await act(async () => {
      pressKey(search, { key: 'Escape' });
    });
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('LearningHubModal: Escape clears non-empty search without closing, ignores IME, Clear button has focus ring & restores focus, second Escape closes', async () => {
    const noop = vi.fn();
    function Harness() {
      const [open, setOpen] = React.useState(true);
      return open ? React.createElement(LearningHubModal, {
        setIsAlloHavenOpen: noop,
        setIsLinguaPracticeOpen: noop,
        setIsOpenGrooveOpen: noop,
        setIsReadingLibraryOpen: noop,
        setIsTestPrepHubOpen: noop,
        setIsTimelineStudioOpen: noop,
        setSelHubTab: noop,
        setShowLearningHub: setOpen,
        setShowLitLab: noop,
        setShowLearningWebExplorer: noop,
        setShowPoetTree: noop,
        setShowResearchHub: noop,
        setShowSelHub: noop,
        setShowStemLab: noop,
        setShowStoryForge: noop,
        setStemLabTab: noop,
        setStemLabTool: noop,
        setLabToolData: noop,
        showLearningHub: true,
        t: () => null,
      }) : null;
    }

    await mountTestRoot(React.createElement(Harness));
    const search = host.querySelector('#learning-hub-search');
    expect(search).toBeTruthy();

    await act(async () => {
      search.focus();
      setInputValue(search, 'steam');
    });
    expect(search.value).toBe('steam');

    await act(async () => {
      pressKey(search, { key: 'Escape', isComposing: true });
    });
    expect(search.value).toBe('steam');
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();

    await act(async () => {
      pressKey(search, { key: 'Escape' });
    });
    expect(search.value).toBe('');
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();

    await act(async () => {
      setInputValue(search, 'story');
    });
    // Shares the Educator Hub help entry, which is translated in every language pack.
    const clearBtn = host.querySelector('[data-help-key="educator_hub_search_clear"]');
    expect(clearBtn).toBeTruthy();
    expect(clearBtn.className).toContain('focus-visible:ring-2');
    await act(async () => {
      clearBtn.click();
    });
    expect(search.value).toBe('');
    expect(document.activeElement).toBe(search);

    await act(async () => {
      pressKey(search, { key: 'Escape' });
    });
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('VisualSupportsModal: Escape clears non-empty search without closing (respects defaultPrevented), ignores IME, Clear restores focus, second Escape closes', async () => {
    function Harness() {
      const [open, setOpen] = React.useState(true);
      return open ? React.createElement(VisualSupportsModal, {
        showVisualSupports: true,
        setShowVisualSupports: setOpen,
        vsTab: 'boards',
        setVsTab: () => {},
        t: () => '',
      }) : null;
    }

    await mountTestRoot(React.createElement(Harness));
    const search = host.querySelector('#visual-supports-search');
    expect(search).toBeTruthy();

    await act(async () => {
      search.focus();
      setInputValue(search, 'morning');
    });
    expect(search.value).toBe('morning');

    await act(async () => {
      pressKey(search, { key: 'Escape', isComposing: true });
    });
    expect(search.value).toBe('morning');
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();

    await act(async () => {
      pressKey(search, { key: 'Escape' });
    });
    expect(search.value).toBe('');
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();

    await act(async () => {
      setInputValue(search, 'lunch');
    });
    const clearBtn = host.querySelector('button[aria-label="Clear visual supports search"]');
    expect(clearBtn).toBeTruthy();
    await act(async () => {
      clearBtn.click();
    });
    expect(search.value).toBe('');
    expect(document.activeElement).toBe(search);

    await act(async () => {
      pressKey(search, { key: 'Escape' });
    });
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('ToolCatalogControls: renders min-h-11 Clear button, supports IME-safe Escape-to-clear, and returns focus on Clear click', async () => {
    function Harness() {
      const [query, setQuery] = React.useState('');
      return React.createElement(ToolCatalogControls, {
        allEditorsExpanded: false,
        group: 'all',
        isExpanded: true,
        onCollapse: () => {},
        onGroupChange: () => {},
        onOpen: () => {},
        onQueryChange: setQuery,
        onToggleAll: () => {},
        query,
        selectedLabel: '',
        shownCount: 20,
        totalCount: 20,
        t: () => '',
      });
    }

    await mountTestRoot(React.createElement(Harness));
    const search = host.querySelector('#tool-catalog-search');
    expect(search).toBeTruthy();
    expect(host.querySelector('[data-tool-catalog-search-clear]')).toBeNull();

    await act(async () => {
      search.focus();
      setInputValue(search, 'quiz');
    });
    expect(search.value).toBe('quiz');
    const clearBtn = host.querySelector('[data-tool-catalog-search-clear]');
    expect(clearBtn).toBeTruthy();
    expect(clearBtn.className).toContain('min-h-11');
    expect(clearBtn.className).toContain('min-w-11');

    // IME Escape does not clear
    await act(async () => {
      pressKey(search, { key: 'Escape', isComposing: true });
    });
    expect(search.value).toBe('quiz');

    // Real Escape clears query
    await act(async () => {
      pressKey(search, { key: 'Escape' });
    });
    expect(search.value).toBe('');
    expect(host.querySelector('[data-tool-catalog-search-clear]')).toBeNull();

    // Clear button restores focus to #tool-catalog-search
    await act(async () => {
      setInputValue(search, 'glossary');
    });
    const clearBtn2 = host.querySelector('[data-tool-catalog-search-clear]');
    expect(clearBtn2).toBeTruthy();
    await act(async () => {
      clearBtn2.click();
    });
    expect(search.value).toBe('');
    expect(document.activeElement).toBe(search);
  });

  it('ClozeInteractionPanel: word bank filter clears on Escape, ignores IME, and returns focus on Clear click', async () => {
    const glossary = [
      { term: 'photosynthesis' },
      { term: 'chlorophyll' },
      { term: 'mitochondria' },
      { term: 'cytoplasm' },
      { term: 'osmosis' },
      { term: 'nucleus' },
    ];

    await mountTestRoot(React.createElement(ClozeInteractionPanel, {
      activeView: 'simplified',
      interactionMode: 'cloze',
      latestGlossary: glossary,
      handleBankMouseDown: () => {},
      handleSetInteractionModeToRead: () => {},
      setClozeCompletedSet: () => {},
      setClozeInstanceSet: () => {},
      t: () => '',
    }));

    const filterInput = host.querySelector('[data-cloze-bank-filter]');
    expect(filterInput).toBeTruthy();

    await act(async () => {
      filterInput.focus();
      setInputValue(filterInput, 'photo');
    });
    expect(filterInput.value).toBe('photo');

    await act(async () => {
      pressKey(filterInput, { key: 'Escape', isComposing: true });
    });
    expect(filterInput.value).toBe('photo');

    await act(async () => {
      pressKey(filterInput, { key: 'Escape' });
    });
    expect(filterInput.value).toBe('');

    await act(async () => {
      setInputValue(filterInput, 'osm');
    });
    const clearBtn = host.querySelector('[data-cloze-bank-filter-clear]');
    expect(clearBtn).toBeTruthy();
    await act(async () => {
      clearBtn.click();
    });
    expect(filterInput.value).toBe('');
    expect(document.activeElement).toBe(filterInput);
  });

  it('Compiled Glossary, Simplified, and Adventure modules ship IME-safe Escape-to-clear & Clear controls', () => {
    const glossaryMod = fs.readFileSync('view_glossary_module.js', 'utf8');
    expect(glossaryMod).toMatch(/Escape[\s\S]{0,250}clearGlossarySearch\(\)/);

    const simplifiedMod = fs.readFileSync('view_simplified_module.js', 'utf8');
    expect(simplifiedMod).toMatch(/Escape[\s\S]{0,250}setFilterQuery\(['"]{2}\)/);

    const adventureMod = fs.readFileSync('view_adventure_module.js', 'utf8');
    const clearMatches = adventureMod.match(/data-adventure-source-filter-clear/g) || [];
    expect(clearMatches.length).toBeGreaterThanOrEqual(2);
    const escMatches = adventureMod.match(/['"]Escape['"]\s*&&\s*sourceFilter/g) || [];
    expect(escMatches.length).toBeGreaterThanOrEqual(2);
  });
});

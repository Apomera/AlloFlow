// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let MiscPanels;
let FullPackRunView;
let AlignmentReportView;
let root;
let host;

const NullIcon = () => null;

beforeAll(() => {
  React = require(path.resolve(modulesDir, 'react'));
  const ReactDOM = require(path.resolve(modulesDir, 'react-dom'));
  ReactDOMClient = require(path.resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(path.resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.ReactDOM = window.ReactDOM = ReactDOM;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => NullIcon });
  loadAlloModule('view_misc_panels_module.js');
  loadAlloModule('view_full_pack_run_module.js');
  loadAlloModule('view_alignment_report_module.js');
  MiscPanels = {
    PdfDiffViewer: window.AlloModules.PdfDiffViewer,
    GroupSessionModal: window.AlloModules.GroupSessionModal,
  };
  FullPackRunView = window.AlloModules.FullPackRunView;
  AlignmentReportView = window.AlloModules.AlignmentReportView;
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  if (host) { host.remove(); host = null; }
  document.documentElement.removeAttribute('dir');
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '', overflow: '' };
  vi.restoreAllMocks();
});

describe('Round 23 — Misc Panels, Full Pack Run & Alignment Report Accessibility', () => {
  it('PdfDiffViewer & GroupSessionModal support RTL granularity arrows and layered Escape for details & armed group delete', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    const setDiffViewOpen = vi.fn();
    await act(async () => {
      root.render(React.createElement(MiscPanels.PdfDiffViewer, {
        diffViewOpen: true,
        setDiffViewOpen,
        pdfFixResult: {
          sourceText: 'Original text for comparison.',
          accessibleHtml: '<p>Updated text for comparison.</p>',
          rawSourceText: 'Original text for comparison.',
        },
        setPdfFixResult: vi.fn(),
        theme: 'light',
        t: () => '',
        addToast: vi.fn(),
        setApplyingRemarkup: vi.fn(),
      }));
    });
    await act(async () => { await new Promise(r => setTimeout(r, 10)); });

    // 1. RTL arrow nav on PdfDiffViewer granularity toggle group
    document.documentElement.dir = 'rtl';
    const granBtns = Array.from(document.body.querySelectorAll('[data-diff-granularity-group="true"] button'));
    expect(granBtns.length).toBe(3);
    granBtns[0].focus();
    await act(async () => {
      granBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(document.activeElement).toBe(granBtns[1]);
    await act(async () => {
      granBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    });
    expect(document.activeElement).toBe(granBtns[2]);
    document.documentElement.removeAttribute('dir');

    // 2. GroupSessionModal: armed delete group disarms on Escape without closing modal
    await act(async () => { root.unmount(); });
    window.__alloFocusTrapStack = [];
    root = ReactDOMClient.createRoot(host);
    const closeGroupModal = vi.fn();

    await act(async () => {
      root.render(React.createElement(MiscPanels.GroupSessionModal, {
        showGroupModal: true,
        activeSessionCode: 'ABCDE',
        sessionData: {
          mode: 'sync',
          groups: { g1: { name: 'Alpha' } },
          roster: {},
          resources: [],
        },
        handleSetShowGroupModalToFalse: closeGroupModal,
        isPushingResource: {},
        newGroupName: '',
        setNewGroupName: vi.fn(),
        handleCreateGroup: vi.fn(),
        handleDeleteGroup: vi.fn(),
        handleAssignStudent: vi.fn(),
        handleSetGroupResource: vi.fn(),
        t: () => '',
        Users: NullIcon,
        X: NullIcon,
        Plus: NullIcon,
        Trash2: NullIcon,
        ChevronUp: NullIcon,
        ChevronDown: NullIcon,
        CheckCircle2: NullIcon,
        Layers: NullIcon,
      }));
    });
    await act(async () => { await new Promise(r => setTimeout(r, 10)); });

    const deleteBtn = Array.from(document.body.querySelectorAll('button')).find(b => /delete|remove/i.test(b.getAttribute('aria-label') || b.textContent || ''));
    expect(deleteBtn).toBeTruthy();
    await act(async () => { deleteBtn.click(); });
    deleteBtn.focus();
    await act(async () => {
      deleteBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(closeGroupModal).not.toHaveBeenCalled();

    // Second Escape closes GroupSessionModal cleanly
    await act(async () => {
      deleteBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(closeGroupModal).toHaveBeenCalledOnce();
  });

  it('FullPackRunView layers Escape across open details and restores focus to neighboring plan row when removing a row', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    function PackHarness() {
      const [items, setItems] = React.useState([
        { uiId: 'row-1', type: 'reading', title: 'Reading Passage', status: 'queued' },
        { uiId: 'row-2', type: 'quiz', title: 'Quick Check', status: 'queued' },
        { uiId: 'row-3', type: 'glossary', title: 'Key Terms', status: 'queued' },
      ]);
      return React.createElement(FullPackRunView, {
        AlertTriangle: NullIcon,
        ArrowDown: NullIcon,
        ArrowRight: NullIcon,
        ArrowUp: NullIcon,
        ChevronDown: NullIcon,
        Clock: NullIcon,
        Copy: NullIcon,
        Cpu: NullIcon,
        Download: NullIcon,
        Eye: NullIcon,
        EyeOff: NullIcon,
        ImageIcon: NullIcon,
        Plus: NullIcon,
        RefreshCw: NullIcon,
        Sparkles: NullIcon,
        StopCircle: NullIcon,
        Trash2: NullIcon,
        GUIDED_DELIVERY_GROUPS: [],
        aiCapability: { text: true },
        fullPackRun: {
          runId: 'run-r23',
          status: 'ready',
          preflight: { selected: items },
          resources: {},
        },
        fullPackAddType: 'reading',
        setFullPackAddType: vi.fn(),
        fullPackTargetGroup: 'none',
        setFullPackTargetGroup: vi.fn(),
        getDefaultTitle: (type) => type,
        handleRemoveFullPackPlanResource: (key) => setItems(prev => prev.filter(it => it.uiId !== key)),
        handleMoveFullPackPlanResource: vi.fn(),
        handleChangeFullPackPlanResourceType: vi.fn(),
        handleEditFullPackPlanResourceDirective: vi.fn(),
        handleAddFullPackPlanResource: vi.fn(),
        handleApproveFullPack: vi.fn(),
        handlePlanFullPack: vi.fn(),
        handleDismissFullPackRun: vi.fn(),
        hasSourceOrAnalysis: true,
        history: [],
        isAutoConfigEnabled: true,
        setIsAutoConfigEnabled: vi.fn(),
        resourceCount: 'Auto',
        setResourceCount: vi.fn(),
        isTeacherMode: true,
        selectToolFromCatalog: vi.fn(),
        t: () => '',
      });
    }

    await act(async () => {
      root.render(React.createElement(PackHarness));
      await Promise.resolve();
    });

    // 1. Escape on open Pack options <details> collapses it and focuses <summary>
    const optionsDetails = host.querySelector('details[data-testid="full-pack-options"]');
    const optionsSummary = optionsDetails.querySelector(':scope > summary');
    optionsDetails.open = true;
    const sizeSelect = optionsDetails.querySelector('select');
    sizeSelect.focus();
    await act(async () => {
      sizeSelect.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(optionsDetails.open).toBe(false);
    expect(document.activeElement).toBe(optionsSummary);

    // 2. Removing the middle plan row restores focus to the next remaining plan row summary
    const planDetails = Array.from(host.querySelectorAll('details.group\\/plan'));
    expect(planDetails.length).toBe(3);
    planDetails[1].open = true;
    const removeBtn = planDetails[1].querySelector('[data-testid="full-pack-remove-plan-row"]');
    expect(removeBtn).toBeTruthy();
    removeBtn.focus();
    await act(async () => {
      removeBtn.click();
      await Promise.resolve();
    });
    const remainingSummaries = Array.from(host.querySelectorAll('details.group\\/plan > summary'));
    expect(remainingSummaries.length).toBe(2);
    expect(document.activeElement).toBe(remainingSummaries[1]);
  });

  it('AlignmentReportView supports arrow roving across check summaries, layered nested details Escape, and 44px artifact buttons', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    const comp = {
      overall: { score: 84, label: 'Strong' },
      auditScope: {
        includedArtifactIds: ['art-1'],
        includedArtifacts: [{ id: 'art-1', title: 'Fractions Reading', type: 'reading' }],
      },
      standards: {
        status: 'Needs Attention',
        totalStandards: 1,
        passCount: 0,
        reviseCount: 1,
        perStandard: [{
          standard: '4.NF.A.2',
          overallDetermination: 'Revise',
          analysis: { textAlignment: { status: 'Pass', evidence: 'Good visual models' } },
          adminRecommendation: 'Add exit ticket.',
        }],
      },
      vocabulary: { status: 'Pass', totalWords: 120, tier2Count: 8 },
      engagement: { status: 'Pass' },
      accessibility: { status: 'Pass' },
      udl: { status: 'Pass' },
      accuracy: { status: 'Pass', totalAnalyses: 1 },
      differentiation: { status: 'Pass' },
      cognitiveLoad: { status: 'Pass' },
      culturalResponsiveness: { status: 'Pass' },
    };

    await act(async () => {
      root.render(React.createElement(AlignmentReportView, {
        generatedContent: { id: 'audit-r23', type: 'alignment-report', data: { comprehensive: comp } },
        history: [],
        onOpenArtifact: vi.fn(),
        t: () => '',
      }));
      await Promise.resolve();
    });

    // 1. ArrowDown / End / Home across [data-audit-checks-list="true"] summaries
    const summaries = Array.from(host.querySelectorAll('[data-audit-checks-list="true"] details.allo-audit-check > summary'));
    expect(summaries.length).toBeGreaterThanOrEqual(5);
    summaries[0].focus();
    await act(async () => {
      summaries[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    expect(document.activeElement).toBe(summaries[1]);
    await act(async () => {
      summaries[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    });
    expect(document.activeElement).toBe(summaries[summaries.length - 1]);
    await act(async () => {
      summaries[summaries.length - 1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    });
    expect(document.activeElement).toBe(summaries[0]);

    // 2. Layered nested <details> Escape (Standards check row -> nested per-standard card)
    const standardsRow = host.querySelector('details[data-audit-check="standards"]');
    const standardsSummary = standardsRow.querySelector(':scope > summary');
    standardsRow.open = true;
    const innerStandardDetails = standardsRow.querySelector('details');
    expect(innerStandardDetails).toBeTruthy();
    const innerSummary = innerStandardDetails.querySelector(':scope > summary');
    innerStandardDetails.open = true;
    innerSummary.focus();

    await act(async () => {
      innerSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(innerStandardDetails.open).toBe(false);
    expect(standardsRow.open).toBe(true);
    expect(document.activeElement).toBe(innerSummary);

    await act(async () => {
      innerSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(standardsRow.open).toBe(false);
    expect(document.activeElement).toBe(standardsSummary);

    // 3. Artifact button inside Numbers fold has 44px min-h-11
    const artifactBtn = host.querySelector('button[data-alignment-open-artifact="art-1"]');
    expect(artifactBtn).toBeTruthy();
    expect(artifactBtn.className).toContain('min-h-11');
  });
});

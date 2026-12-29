// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

let AnchorChartView, OutlineView;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  delete window.AlloModules.AnchorChartView;
  delete window.AlloModules.OutlineView;
  new Function(readFileSync('anchor_charts_module.js', 'utf8'))();
  new Function(readFileSync('view_outline_module.js', 'utf8'))();
  AnchorChartView = window.AlloModules.AnchorChartView;
  OutlineView = window.AlloModules.OutlineView;
});

let host, root;
afterEach(() => {
  act(() => { root?.unmount(); });
  host?.remove();
  host = null;
  root = null;
  delete window.AlloDictationButton;
  vi.restoreAllMocks();
});

describe('AnchorChartView & OutlineView keyboard focus and dictation upgrades (Round 11)', () => {
  it('maintains focus on AnchorChartView bullet/section add/remove and layered Escape on Student preview', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });

    let data = {
      title: 'Water Cycle',
      chartType: 'process',
      sections: [{ id: 's1', label: 'Evaporation', bullets: ['Sun heats water'], bulletIds: ['b1'], iconPrompt: '', iconUrl: '' }],
      interactive: { armed: false, rubric: '' },
    };
    const renderChart = (extra = {}) => {
      act(() => {
        root.render(React.createElement(AnchorChartView, {
          generatedContent: { id: 'ac-1', type: 'anchor-chart', data },
          isTeacherMode: true,
          handleNoteUpdate: (field, val) => { data = { ...data, [field]: typeof val === 'function' ? val(data[field]) : val }; renderChart(extra); },
          addToast: vi.fn(),
          addXp: vi.fn(),
          t: (_k, fb) => fb || '',
          ...extra,
        }));
      });
    };
    renderChart();

    // Enter edit mode.
    const editBtn = [...host.querySelectorAll('button')].find(b => /edit/i.test(b.textContent || ''));
    expect(editBtn).toBeTruthy();
    act(() => { editBtn.click(); });

    // Add bullet -> focuses new bullet input.
    act(() => { host.querySelector('[data-ac-add-bullet="true"]').click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelector('[data-ac-bullet-input="1"]'));

    // Remove bullet 1 -> focuses surviving bullet 0.
    const removeBulletBtns = [...host.querySelectorAll('button[aria-label*="Remove bullet"]')];
    act(() => { removeBulletBtns[1].click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelector('[data-ac-bullet-input="0"]'));

    // Add section -> focuses newly added section label input.
    act(() => { host.querySelector('[data-help-key="anchor_chart_add_section"]').click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelectorAll('[data-ac-section-label="true"]')[1]);

    // Remove section 1 -> focuses surviving section 0 label input.
    const removeSecBtns = [...host.querySelectorAll('button[aria-label*="Remove section"]')];
    act(() => { removeSecBtns[1].click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelectorAll('[data-ac-section-label="true"]')[0]);

    // Layered Escape inside interactive dialog: closes open Student preview first without closing the modal.
    act(() => { editBtn.click(); }); // exit edit
    const openDialogBtn = host.querySelector('button[aria-label="Turn on student responses"]');
    expect(openDialogBtn).toBeTruthy();
    act(() => { openDialogBtn.click(); });
    const previewDetails = host.querySelector('[data-anchor-student-preview]');
    expect(previewDetails).toBeTruthy();
    const previewSummary = previewDetails.querySelector('summary');
    act(() => { previewDetails.open = true; previewSummary.focus(); });
    act(() => { previewSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(previewDetails.open).toBe(false);
    expect(host.querySelector('[role="dialog"]')).toBeTruthy();
    expect(document.activeElement).toBe(previewSummary);
  });

  it('supports Enter blank advancement and caret-aware dictation in interactive AnchorChartView student mode', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });
    const transcripts = [];
    window.AlloDictationButton = (props) => {
      transcripts.push(props.onTranscript);
      return React.createElement('button', { type: 'button' }, props.label);
    };
    let data = {
      title: 'Water Cycle',
      chartType: 'process',
      sections: [{ id: 's1', label: 'Evaporation', bullets: ['B1', 'B2'], bulletIds: ['b1', 'b2'], iconPrompt: '', iconUrl: '' }],
      interactive: { armed: true, rubric: 'Key ideas' },
      studentAnswers: { s1: { b1: 'Sun heats', b2: '' } },
    };
    const renderStudent = () => {
      act(() => {
        root.render(React.createElement(AnchorChartView, {
          generatedContent: { id: 'ac-2', type: 'anchor-chart', data },
          isTeacherMode: false,
          handleNoteUpdate: (field, val) => { data = { ...data, [field]: typeof val === 'function' ? val(data[field]) : val }; renderStudent(); },
          addToast: vi.fn(),
          addXp: vi.fn(),
          t: (_k, fb) => fb || '',
        }));
      });
    };
    renderStudent();
    const inputs = [...host.querySelectorAll('input[data-ac-student-answer]')];
    expect(inputs).toHaveLength(2);
    act(() => { inputs[0].focus(); inputs[0].setSelectionRange(3, 3); });
    act(() => { transcripts[0]('energy'); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(data.studentAnswers.s1.b1).toBe('Sun energy heats');
    expect(document.activeElement).toBe(host.querySelectorAll('input[data-ac-student-answer]')[0]);

    // Enter advances from answer 0 to answer 1.
    act(() => { host.querySelectorAll('input[data-ac-student-answer]')[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(host.querySelectorAll('input[data-ac-student-answer]')[1]);
  });

  it('supports Arrow/Home/End on OutlineView toolbar and focus recovery when removing a concept chip', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const rafs = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(cb => { rafs.push(cb); return rafs.length; });

    let branches = [{ title: 'Roots', items: ['Absorb water'] }, { title: 'Stems', items: ['Support'] }];
    const renderOutline = (extra = {}) => {
      act(() => {
        root.render(React.createElement(OutlineView, {
          generatedContent: { id: 'ol-1', type: 'outline', data: { main: 'Plants', structureType: 'Concept Map', branches } },
          isTeacherMode: true,
          isInteractiveMap: false,
          isInteractiveVenn: false,
          isVennPlaying: false,
          isConceptMapReady: false,
          isChallengeActive: false,
          handleRemoveFromMapList: (idx) => { branches = branches.filter((_, i) => i !== idx); renderOutline(extra); },
          t: (_k, fb) => fb || '',
          ...extra,
        }));
      });
    };
    renderOutline();
    const toolbarBtns = [...host.querySelectorAll('[role="group"] button:not([disabled]):not([hidden])')].filter(b => !b.classList.contains('hidden'));
    expect(toolbarBtns.length).toBeGreaterThanOrEqual(3);
    act(() => { toolbarBtns[0].focus(); });
    act(() => { toolbarBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(toolbarBtns[1]);
    act(() => { toolbarBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(toolbarBtns[toolbarBtns.length - 1]);
    act(() => { toolbarBtns[toolbarBtns.length - 1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(toolbarBtns[0]);

    // Concept Map Setup: removing concept 0 moves focus to surviving concept remove button; removing last moves focus to add input.
    renderOutline({ isInteractiveMap: true });
    act(() => { host.querySelectorAll('[data-outline-remove-concept]')[0].click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelector('[data-outline-remove-concept]'));
    act(() => { host.querySelector('[data-outline-remove-concept]').click(); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(document.activeElement).toBe(host.querySelector('[data-outline-add-concept-input]'));
  });
});

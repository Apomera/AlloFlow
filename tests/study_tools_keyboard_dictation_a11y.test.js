// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

let BrainstormView, MemoryAidView, AppliedChallengeView;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  delete window.AlloModules.BrainstormView;
  delete window.AlloModules.MemoryAidView;
  delete window.AlloModules.AppliedChallengeView;
  new Function(readFileSync('view_brainstorm_module.js', 'utf8'))();
  new Function(readFileSync('memory_aid_module.js', 'utf8'))();
  new Function(readFileSync('applied_challenge_module.js', 'utf8'))();
  BrainstormView = window.AlloModules.BrainstormView;
  MemoryAidView = window.AlloModules.MemoryAidView;
  AppliedChallengeView = window.AlloModules.AppliedChallengeView;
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

describe('Brainstorm, Memory Aid, and Applied Challenge keyboard & dictation upgrades (Round 12)', () => {
  it('supports caret-aware dictation and Jigsaw <details> Escape collapse in BrainstormView', () => {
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
    const item = {
      id: 'jig-1',
      title: 'Ecosystem Jigsaw',
      kind: 'jigsaw',
      format: 'jigsaw',
      chunks: [{ label: 'Producers', expertPacket: 'Plants make food.', teachBack: { keyPoints: ['Photosynthesis'] } }],
      accountabilityCheck: [{ q: 'What do producers make?', answer: 'Glucose.' }],
    };
    let answers = {};
    const renderBs = (isTeacherMode = false) => {
      act(() => {
        root.render(React.createElement(BrainstormView, {
          generatedContent: { id: 'bs-1', type: 'brainstorm', data: [item] },
          isTeacherMode,
          isEditingBrainstorm: false,
          studentResponses: { 'bs-1': { ...answers } },
          handleStudentInput: (_id, key, val) => { answers[key] = val; renderBs(isTeacherMode); },
          renderFormattedText: s => s,
          t: (_k, fb) => fb || '',
        }));
      });
    };
    renderBs(false);

    // Jigsaw chunk disclosure collapses on Escape back to summary.
    const chunkDetails = host.querySelector('[data-jigsaw-chunk-details="0"]');
    expect(chunkDetails).toBeTruthy();
    const chunkSummary = chunkDetails.querySelector('summary');
    act(() => { chunkDetails.open = true; chunkSummary.focus(); });
    act(() => { chunkSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(chunkDetails.open).toBe(false);
    expect(document.activeElement).toBe(chunkSummary);

    // Caret-aware dictation inserts at selectionEnd and restores focus.
    const ta = host.querySelector('textarea[data-activity-response]');
    expect(ta).toBeTruthy();
    const respKey = ta.getAttribute('data-activity-response');
    answers[respKey] = 'Plants food';
    renderBs(false);
    const liveTa = host.querySelector('textarea[data-activity-response]');
    act(() => { liveTa.focus(); liveTa.setSelectionRange(6, 6); });
    act(() => { transcripts[transcripts.length - 1]('make'); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(answers[respKey]).toBe('Plants make food');
    expect(document.activeElement).toBe(host.querySelector('textarea[data-activity-response]'));

    // Teacher Answer key disclosure collapses on Escape back to summary.
    renderBs(true);
    const keyDetails = host.querySelector('[data-jigsaw-answer-key="true"]');
    expect(keyDetails).toBeTruthy();
    const keySummary = keyDetails.querySelector('summary');
    act(() => { keyDetails.open = true; keySummary.focus(); });
    act(() => { keySummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(keyDetails.open).toBe(false);
    expect(document.activeElement).toBe(keySummary);
  });

  it('supports target filter ArrowDown/Enter, chip Arrow/Home/End/ArrowUp, and empty-filter focus return in MemoryAidView', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const cards = ['Nucleus', 'Mitochondria', 'Chloroplast', 'Vacuole'].map((target, i) => ({
      id: 'c' + i,
      target,
      mnemonicType: 'analogy',
      hook: target + ' hook',
      explanation: target + ' explanation',
      recallPrompt: 'What does ' + target + ' do?',
      factKey: 'f' + i,
    }));
    act(() => {
      root.render(React.createElement(MemoryAidView, {
        generatedContent: { id: 'ma-1', type: 'memory-aid', data: { title: 'Cell Parts', cards } },
        isTeacherMode: false,
        handleNoteUpdate: vi.fn(),
        addToast: vi.fn(),
        t: (_k, fb) => fb || '',
      }));
    });
    const filterInput = host.querySelector('[data-memory-aid-target-filter="true"]');
    expect(filterInput).toBeTruthy();
    const chips = [...host.querySelectorAll('button[data-memory-aid-target-chip]')];
    expect(chips).toHaveLength(4);

    // ArrowDown from filter moves to chip 0; ArrowRight -> chip 1; End -> chip 3; Home -> chip 0; ArrowUp -> back to filter.
    act(() => { filterInput.focus(); });
    act(() => { filterInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(chips[0]);
    act(() => { chips[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(chips[1]);
    act(() => { chips[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(chips[3]);
    act(() => { chips[3].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(chips[0]);
    act(() => { chips[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(filterInput);

    // Empty filter Show all returns focus to filter input.
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    act(() => {
      nativeSetter.call(filterInput, 'zzzz-no-match');
      filterInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const emptyClear = host.querySelector('[data-memory-aid-target-empty-clear="true"]');
    expect(emptyClear).toBeTruthy();
    act(() => { emptyClear.focus(); emptyClear.click(); });
    expect(document.activeElement).toBe(filterInput);
  });

  it('supports stage-nav Arrow/Home/End, caret-aware dictation, and Reference Escape collapse in AppliedChallengeView', () => {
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
      title: 'Water Filter Challenge',
      family: 'design',
      scope: 'standard',
      agencyMode: 'guided',
      brief: {
        context: 'Design a simple filter.',
        deliverable: 'Filter plan',
        criteria: ['Removes sediment'],
        constraints: ['Uses classroom supplies'],
        openQuestions: [],
        stakeholders: [],
        factSources: [],
      },
      workspace: { workingQuestion: 'How clean?' },
    };
    const renderAc = () => {
      act(() => {
        root.render(React.createElement(AppliedChallengeView, {
          generatedContent: { id: 'ac-ch-1', type: 'applied-challenge', data },
          isTeacherMode: false,
          learnerReadOnly: false,
          handleNoteUpdate: (field, val) => { data = { ...data, [field]: typeof val === 'function' ? val(data[field]) : val }; renderAc(); },
          addToast: vi.fn(),
          t: (_k, fb) => fb || '',
        }));
      });
    };
    renderAc();

    // Stage nav ArrowRight / End / Home navigation.
    const stageBtns = [...host.querySelectorAll('[data-help-key="applied_challenge_stages"] button')];
    expect(stageBtns).toHaveLength(5);
    act(() => { stageBtns[0].focus(); });
    act(() => { stageBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(stageBtns[1]);
    act(() => { stageBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(stageBtns[4]);
    act(() => { stageBtns[4].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(stageBtns[0]);

    // Reference disclosure Escape collapses back to summary.
    const refDetails = host.querySelector('[data-help-key="applied_challenge_reference"]');
    expect(refDetails).toBeTruthy();
    const refSummary = refDetails.querySelector('summary');
    act(() => { refDetails.open = true; refSummary.focus(); });
    act(() => { refSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(refDetails.open).toBe(false);
    expect(document.activeElement).toBe(refSummary);

    // Caret-aware dictation into workingQuestion textarea.
    const wsTa = host.querySelector('#applied-workspace-workingQuestion');
    expect(wsTa).toBeTruthy();
    act(() => { wsTa.focus(); wsTa.setSelectionRange(3, 3); });
    act(() => { transcripts[0]('to make water'); });
    rafs.splice(0).forEach(cb => cb(0));
    expect(data.workspace.workingQuestion).toBe('How to make water clean?');
    expect(document.activeElement).toBe(host.querySelector('#applied-workspace-workingQuestion'));
  });
});

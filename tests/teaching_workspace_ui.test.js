/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
let React;
let createRoot;
let act;
let Core;
let TeachingWorkspaceView;
let host = null;
let root = null;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const Fingerprint = require('../resource_content_fingerprint_module.js');
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.ResourceContentFingerprint = Fingerprint;
  Core = require('../teaching_workspace_core_module.js');
  window.AlloModules.TeachingWorkspaceCore = Core;
  TeachingWorkspaceView = require('../view_teaching_workspace_module.js').TeachingWorkspaceView;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
  vi.unstubAllGlobals();
});

function mount(element) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(element));
}

function setInputValue(el, value) {
  const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(el, value);
  else el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('TeachingWorkspaceView — 3-Mode Workspace & Build-a-Definition-Together E2E', () => {
  const originalGlossary = {
    id: 'gloss-river-1',
    type: 'glossary',
    title: 'River Systems — Glossary',
    config: { language: 'en', bilingualLang: 'es', gradeLevel: '5' },
    data: {
      terms: [
        {
          term: 'Delta',
          definition: 'A landform created by sediment deposited where a river enters another body of water.',
        },
      ],
    },
  };

  function makeSequence() {
    return Core.createTeachingSequence({
      id: 'seq-river',
      title: 'River Systems',
      lessonLanguage: 'en',
      steps: [
        {
          stepId: 'step-observe',
          title: 'Observe',
          publicPrompt: 'What do you notice where the river meets the sea?',
          privateCue: { say: 'PRIVATE CUE: Ask where sediment collects.' },
          activity: { kind: 'observe' },
        },
        {
          stepId: 'step-define',
          title: 'Define Delta',
          resourceId: originalGlossary.id,
          resourceType: 'glossary',
          publicPrompt: 'Write a definition of a delta in your own words.',
          privateCue: { say: 'PRIVATE CUE: Keep definitions hidden until students think.' },
          activity: { kind: 'contribute-definition', targetTerm: 'Delta', allowPaper: true, allowDigital: true },
          supports: {
            bilingualDirections: [
              { lang: 'es', label: 'Español', text: 'Escribe una definición con tus propias palabras.', reviewed: true },
            ],
          },
          paper: { enabled: true, responseLines: 5, includeDiagramSpace: true },
        },
      ],
    });
  }

  it('switches Rehearse / Present / Teach Live on identical stepIds and hides private teacher cues in Present mode', () => {
    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: makeSequence(),
      resources: [originalGlossary],
      initialMode: 'rehearse',
      onOpenLiveDock: () => {},
    }));

    expect(host.querySelector('[data-tw-private-teacher]')).toBeTruthy();
    expect(host.textContent).toContain('PRIVATE CUE: Ask where sediment collects.');
    act(() => setInputValue(host.querySelector('[data-tw-paper-input]'), 'Private paper response'));
    act(() => host.querySelector('[data-tw-add-paper]').click());
    act(() => setInputValue(host.querySelector('[data-tw-working-draft]'), 'Private review draft'));

    act(() => host.querySelector('[data-tw-mode="present"]').click());
    expect(host.querySelector('[data-teaching-workspace-mode="present"]')).toBeTruthy();
    expect(host.querySelector('[data-tw-private-teacher]')).toBeNull();
    expect(host.querySelector('[data-tw-curation-tray], [data-tw-edit-prompt], [data-tw-print-cue-sheet]')).toBeNull();
    expect(host.innerHTML).not.toMatch(/PRIVATE CUE|Private paper response|Private review draft/);
    expect(Array.from(host.querySelectorAll('[data-tw-step-btn]')).map(b => b.getAttribute('data-tw-step-btn'))).toEqual(['step-observe', 'step-define']);

    act(() => host.querySelector('[data-tw-mode="live"]').click());
    expect(host.querySelector('[data-tw-private-teacher]')).toBeTruthy();
    expect(host.querySelector('[data-tw-working-draft]').value).toBe('Private review draft');
    expect(host.querySelector('[data-tw-redact-input]').value).toBe('Private paper response');
    expect(host.querySelector('[data-tw-open-live-dock]')).toBeTruthy();
  });

  it('puts navigation, save, edit and student print on the narrow layout and restores tools on resize', () => {
    const mq = { matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() };
    vi.stubGlobal('matchMedia', () => mq);
    const print = vi.fn();
    mount(React.createElement(TeachingWorkspaceView, {
      React, core: Core, sequence: makeSequence(), resources: [originalGlossary], onClose() {},
      savedSequences: [], onUpdateSequence() {}, onPrintFullPacket: print,
    }));
    const find = name => host.querySelector('[data-tw-' + name + ']');
    expect(find('tools').getAttribute('aria-expanded')).toBe('false');
    expect(find('mode')).toBeNull();
    expect(find('step-btn')).toBeNull();
    expect(find('save-sequence')).toBeTruthy();
    expect(find('close')).toBeTruthy();
    expect(host.querySelector('[data-autofocus]')).toBe(find('tools'));
    act(() => find('jump-paper').click());
    expect(document.activeElement).toBe(find('paper-input'));
    act(() => setInputValue(find('paper-input'), 'Temporary response'));
    act(() => find('back-prompt').click());
    expect(document.activeElement).toBe(find('current').querySelector('h3'));
    expect(find('paper-input').value).toBe('Temporary response');
    act(() => find('quick-next').click());
    expect(find('current').textContent).toContain('Define Delta');
    expect(document.activeElement).toBe(find('current').querySelector('h3'));
    expect(find('quick-next')).toBeNull();
    act(() => {
      find('step-select').value = 'step-observe';
      find('step-select').dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(find('paper-input').value).toBe('Temporary response');
    act(() => {
      find('step-select').value = 'step-define';
      find('step-select').dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(find('current').textContent).toContain('Define Delta');
    act(() => find('edit-prompt').click());
    expect(find('edit-step').open).toBe(true);
    expect(document.activeElement).toBe(find('prompt-input'));
    expect(find('cue-say-input').tagName).toBe('TEXTAREA');
    act(() => find('print-full-packet').click());
    expect(print.mock.calls[0][0]).toContain('Define Delta');
    expect(print.mock.calls[0][0]).not.toContain('PRIVATE CUE');
    act(() => find('tools').click());
    expect(find('tools').getAttribute('aria-expanded')).toBe('true');
    expect(find('duplicate-sequence')).toBeTruthy();
    act(() => host.querySelector('[data-tw-mode="present"]').click());
    expect(document.activeElement).toBe(find('tools'));
    expect(find('tools').getAttribute('aria-expanded')).toBe('false');
    expect(find('curation-tray')).toBeNull();
    expect(find('jump-paper')).toBeNull();
    const resize = mq.addEventListener.mock.calls[0][1];
    act(() => { mq.matches = false; resize(); });
    expect(find('tools')).toBeNull();
    expect(find('open-projector')).toBeTruthy();
    expect(host.querySelector('[aria-current="step"]').textContent).toContain('Define Delta');
    act(() => root.unmount());
    root = null;
    expect(mq.removeEventListener).toHaveBeenCalledWith('change', resize);
  });

  it('cancels a pending microphone request when the private recorder leaves the screen', async () => {
    let resolveStream;
    const stop = vi.fn();
    const getUserMedia = vi.fn(() => new Promise(resolve => { resolveStream = resolve; }));
    const Recorder = vi.fn();
    vi.stubGlobal('MediaRecorder', Recorder);
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
    mount(React.createElement(TeachingWorkspaceView, { React, core: Core, sequence: makeSequence() }));
    act(() => host.querySelector('[data-tw-record-cue]').click());
    act(() => host.querySelector('[data-tw-mode="present"]').click());
    await act(async () => { resolveStream({ getTracks: () => [{ stop }] }); });
    expect(stop).toHaveBeenCalledTimes(1);
    expect(Recorder).not.toHaveBeenCalled();
  });

  it('completes single-paper-suggestion curation, private draft isolation, safe preview, projector reset, worksheet print, and reversible class glossary save', () => {
    const publishedPayloads = [];
    const mockChannel = {
      channelName: 'mock-stage',
      publish: (p) => { publishedPayloads.push(p); return p; },
      resetToWaiting: (title) => {
        const w = Core.buildWaitingStagePayload(title);
        publishedPayloads.push(w);
        return w;
      },
      close: () => { publishedPayloads.push(Core.buildWaitingStagePayload('River Systems')); },
    };
    let savedVersion = null;
    let printedHtml = '';

    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: makeSequence(),
      resources: [originalGlossary],
      initialMode: 'rehearse',
      initialStepId: 'step-define',
      projectorChannel: mockChannel,
      onSaveClassGlossary: (ver) => { savedVersion = ver; },
      onPrintWorksheet: (html) => { printedHtml = html; },
    }));

    // 1. Open public preview before revealing anything
    act(() => host.querySelector('[data-tw-toggle-preview]').click());
    expect(host.querySelector('[data-tw-public-preview]').textContent).not.toContain('PRIVATE CUE');
    expect(host.querySelector('[data-tw-public-preview]').textContent).not.toContain('A landform created by sediment');

    // 2. Add a single paper suggestion (no live session needed!) containing a student name
    act(() => setInputValue(host.querySelector('[data-tw-paper-input]'), 'Alex: Land that builds up where a river slows down.'));
    act(() => host.querySelector('[data-tw-add-paper]').click());
    const sugCard = host.querySelector('[data-tw-suggestion]');
    expect(sugCard).toBeTruthy();
    const sugId = sugCard.getAttribute('data-tw-suggestion');

    // 3. Unrevealed suggestion + private working draft must NOT leak to preview
    act(() => setInputValue(host.querySelector('[data-tw-working-draft]'), 'UNPUBLISHED PRIVATE DRAFT'));
    expect(host.querySelector('[data-tw-public-preview]').textContent).not.toContain('Alex');
    expect(host.querySelector('[data-tw-public-preview]').textContent).not.toContain('UNPUBLISHED PRIVATE DRAFT');

    // 4. Redact student name, reveal single suggestion, use as starting point, revise & publish
    act(() => setInputValue(host.querySelector(`[data-tw-redact-input="${sugId}"]`), 'Land that builds up where a river slows down.'));
    act(() => host.querySelector(`[data-tw-reveal-btn="${sugId}"]`).click());
    act(() => host.querySelector(`[data-tw-use-draft-btn="${sugId}"]`).click());
    // Add a second paper suggestion and combine it into the draft via + Append to draft
    act(() => setInputValue(host.querySelector('[data-tw-paper-input]'), 'and drops sand and mud.'));
    act(() => host.querySelector('[data-tw-add-paper]').click());
    const sugEls = host.querySelectorAll('[data-tw-suggestion]');
    const sug2Id = sugEls[1].getAttribute('data-tw-suggestion');
    act(() => host.querySelector(`[data-tw-append-draft-btn="${sug2Id}"]`).click());
    expect(host.querySelector('[data-tw-working-draft]').value).toBe('Land that builds up where a river slows down. and drops sand and mud.');
    act(() => setInputValue(host.querySelector('[data-tw-working-draft]'), 'Land formed when a river slows down and drops sand and mud.'));
    act(() => setInputValue(host.querySelector('[data-tw-working-example="true"]'), 'The Nile Delta spreads into the Mediterranean Sea.'));
    act(() => host.querySelector('[data-tw-publish-draft]').click());
    act(() => host.querySelector('[data-tw-publish-stage]').click());

    const previewText = host.querySelector('[data-tw-public-preview]').textContent;
    expect(previewText).not.toContain('Alex');
    expect(previewText).toContain('Land that builds up where a river slows down.');
    expect(previewText).toContain('Land formed when a river slows down and drops sand and mud.');
    expect(previewText).toContain('Example: The Nile Delta spreads into the Mediterranean Sea.');
    expect(publishedPayloads[publishedPayloads.length - 1].kind).toBe('stage');

    // Curation filter pills & 1-tap Hide all revealed (1 revealed + 1 private = 2 total)
    expect(host.querySelector('[data-tw-curation-filter="revealed"]').textContent).toContain('(1)');
    act(() => host.querySelector('[data-tw-curation-filter="private"]').click());
    expect(host.querySelectorAll('[data-tw-suggestion]').length).toBe(1);
    act(() => host.querySelector('[data-tw-curation-filter="all"]').click());
    expect(host.querySelectorAll('[data-tw-suggestion]').length).toBe(2);
    act(() => host.querySelector('[data-tw-hide-all-revealed="true"]').click());
    expect(host.querySelector('[data-tw-curation-filter="revealed"]').textContent).toContain('(0)');

    // 5. Save class version (with optional class example) — preserves original glossary untouched & keeps config
    act(() => setInputValue(host.querySelector('[data-tw-working-example="true"]'), 'The Nile Delta spreads into the Mediterranean Sea.'));
    act(() => host.querySelector('[data-tw-save-class-version]').click());
    expect(savedVersion).toBeTruthy();
    expect(savedVersion.title).toBe('River Systems — Glossary · Class version');
    expect(savedVersion.parentResourceId).toBe(originalGlossary.id);
    expect(savedVersion.config).toEqual(originalGlossary.config);
    expect(savedVersion.data.terms[0].example).toBe('The Nile Delta spreads into the Mediterranean Sea.');
    expect(originalGlossary.data.terms[0].definition).toBe('A landform created by sediment deposited where a river enters another body of water.');
    expect(host.querySelector('[data-tw-saved-banner]').textContent).toContain('original preserved');

    // 6. Print non-spoiling paper worksheet
    act(() => host.querySelector('[data-tw-print-worksheet]').click());
    expect(printedHtml).toContain('Key term: Delta');
    expect(printedHtml).not.toContain('A landform created by sediment');
    expect(printedHtml).not.toContain('PRIVATE CUE');

    // 7. Changing steps resets projector to neutral waiting screen
    act(() => host.querySelector('[data-tw-prev]').click());
    expect(publishedPayloads[publishedPayloads.length - 1].kind).toBe('waiting');
  });

  it('reorders steps independently of history, edits private cues & reviewed bilingual directions, and launches AI-free Open Response in Teach Live', () => {
    const historyResources = [originalGlossary];
    const updates = [];
    let launchedStep = null;

    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: makeSequence(),
      resources: historyResources,
      initialMode: 'live',
      initialStepId: 'step-define',
      onUpdateSequence: (next) => updates.push(next),
      onLaunchOpenResponse: (step) => { launchedStep = step; },
    }));

    // Reorder step-define earlier without touching historyResources
    act(() => host.querySelector('[data-tw-move-up]').click());
    expect(updates.length).toBeGreaterThan(0);
    expect(updates[updates.length - 1].steps.map(s => s.stepId)).toEqual(['step-define', 'step-observe']);
    expect(historyResources).toHaveLength(1);

    // Edit private cue & add reviewed French bilingual direction
    act(() => setInputValue(host.querySelector('[data-tw-cue-say-input]'), 'UPDATED PRIVATE CUE'));
    const langSel = host.querySelector('[data-tw-bilingual-lang-select]');
    act(() => {
      langSel.value = 'fr';
      langSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    act(() => setInputValue(host.querySelector('[data-tw-bilingual-text-input]'), 'Écrivez une définition avec vos propres mots.'));
    act(() => host.querySelector('[data-tw-add-bilingual]').click());

    // Open public preview: French reviewed direction appears, private cue never leaks
    act(() => host.querySelector('[data-tw-toggle-preview]').click());
    const preview = host.querySelector('[data-tw-public-preview]').textContent;
    expect(preview).toContain('Écrivez une définition avec vos propres mots.');
    expect(preview).not.toContain('UPDATED PRIVATE CUE');

    // Remove French reviewed direction cleanly via per-language remove button
    const rmFrBtn = host.querySelector('[data-tw-remove-bilingual="fr"]');
    expect(rmFrBtn).toBeTruthy();
    act(() => rmFrBtn.click());
    expect(host.querySelector('[data-tw-remove-bilingual="fr"]')).toBeNull();
    expect(host.querySelector('[data-tw-public-preview]').textContent).not.toContain('Écrivez une définition avec vos propres mots.');

    // Launch AI-free Open Response for connected students
    act(() => host.querySelector('[data-tw-launch-open-response]').click());
    expect(launchedStep && launchedStep.stepId).toBe('step-define');
  });

  it('supports ArrowLeft/ArrowRight step navigation while never hijacking typing inside inputs', () => {
    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: makeSequence(),
      resources: [originalGlossary],
      initialMode: 'rehearse',
      initialStepId: 'step-observe',
    }));

    const ws = host.querySelector('[data-teaching-workspace]');
    // ArrowRight inside paper input must NOT advance step
    const paperInput = host.querySelector('[data-tw-paper-input]');
    act(() => {
      paperInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(host.querySelector('[data-tw-step-btn="step-observe"]').getAttribute('aria-current')).toBe('step');

    // ArrowRight on workspace advances to step-define, ArrowLeft returns to step-observe
    act(() => {
      ws.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(host.querySelector('[data-tw-step-btn="step-define"]').getAttribute('aria-current')).toBe('step');
    act(() => {
      ws.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(host.querySelector('[data-tw-step-btn="step-observe"]').getAttribute('aria-current')).toBe('step');
  });

  it('keeps spaces and empty fields while editing, with normalized updates shared by student screens and paper', () => {
    const updates = [];
    function SavedEditor() {
      const [sequence, setSequence] = React.useState(makeSequence);
      return React.createElement(TeachingWorkspaceView, {
        React, core: Core, sequence,
        onUpdateSequence(next) {
          updates.push(next);
          setSequence(Core.sanitizeSequenceForStorage(next));
        },
      });
    }
    mount(React.createElement(SavedEditor));
    const title = host.querySelector('[data-tw-sequence-title-input]');
    act(() => setInputValue(title, ''));
    expect(title.value).toBe('');
    act(() => setInputValue(title, 'Exit '));
    expect(title.value).toBe('Exit ');
    expect(updates.at(-1).title).toBe('Exit');
    act(() => setInputValue(title, title.value + 'ticket'));
    expect(updates.at(-1).title).toBe('Exit ticket');
    const prompt = host.querySelector('[data-tw-prompt-input]');
    act(() => setInputValue(prompt, 'Show '));
    expect(prompt.value).toBe('Show ');
    act(() => setInputValue(prompt, prompt.value + 'one example.'));
    const sequence = updates.at(-1);
    const step = sequence.steps[0];
    const worksheet = Core.renderFullSequenceWorksheetHtml({ sequence });
    expect(step.paper.prompt).toBe('Show one example.');
    expect(worksheet).toContain('Show one example.');
    expect(worksheet).not.toContain(makeSequence().steps[0].publicPrompt);
    expect(worksheet).not.toContain('PRIVATE CUE');
    expect(Core.buildPublicStagePayload({ sequence, step }).prompt).toBe(step.paper.prompt);
    act(() => host.querySelector('[data-tw-step-btn="step-define"]').click());
    expect(host.querySelector('[data-tw-prompt-input]').value).toBe(sequence.steps[1].publicPrompt);
  });

  it('preserves a separate imported paper prompt until the teacher chooses to sync it', () => {
    const sequence = makeSequence();
    sequence.steps[0].paper = { prompt: 'Draw the river.', responseLines: 7, includeDiagramSpace: true };
    let latest;
    mount(React.createElement(TeachingWorkspaceView, {
      React, core: Core, sequence, onUpdateSequence(next) { latest = next; },
    }));
    act(() => setInputValue(host.querySelector('[data-tw-prompt-input]'), 'Describe the river.'));
    expect(latest.steps[0].paper.prompt).toBe('Draw the river.');
    expect(Core.renderFullSequenceWorksheetHtml({ sequence: latest })).toContain('Draw the river.');
    act(() => host.querySelector('[data-tw-sync-paper-prompt]').click());
    expect(latest.steps[0].paper).toMatchObject({ prompt: 'Describe the river.', responseLines: 7, includeDiagramSpace: true });
    expect(host.querySelector('[data-tw-sync-paper-prompt]')).toBeNull();
  });

  it('coalesces typing while a device lock is pending and cancels a queued edit on explicit discard', async () => {
    const requests = [];
    const navigator = window.navigator;
    const original = Object.getOwnPropertyDescriptor(navigator, 'locks');
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: { request: (key, write) => new Promise(resolve => requests.push(() => resolve(write()))) },
    });
    const seq = makeSequence();
    const key = Core.createSequenceLibrary().key;
    const stored = () => JSON.parse(window.localStorage.getItem(key) || '{}')[seq.id];
    const control = name => host.querySelector('[data-tw-' + name + ']');
    try {
      mount(React.createElement(TeachingWorkspaceView, {
        React, core: Core, sequence: seq, useDeviceLibrary: true, onClose: () => root.render(null),
      }));
      for (const text of ['Riv', 'River', 'River deltas']) {
        act(() => setInputValue(control('sequence-title-input'), text));
      }
      expect(stored()).toBeUndefined();
      expect(requests).toHaveLength(1);
      await act(async () => { requests.shift()(); });
      expect(requests).toHaveLength(1);
      expect(control('save-sequence').textContent).toContain('Saving');
      await act(async () => { requests.shift()(); });
      expect(stored().title).toBe('River deltas');
      expect(control('save-sequence').textContent).toBe('Saved on device');
      act(() => setInputValue(control('sequence-title-input'), 'Discard this late edit'));
      act(() => control('close').click());
      act(() => control('discard').click());
      expect(control('sequence-title-input')).toBeNull();
      await act(async () => { requests.shift()(); });
      expect(stored().title).toBe('River deltas');
    } finally {
      window.localStorage.removeItem(key);
      if (original) Object.defineProperty(navigator, 'locks', original);
      else delete navigator.locks;
    }
  });

  it('keeps the stale draft recoverable without overwriting a newer tab, even when editing again', async () => {
    const library = Core.createSequenceLibrary();
    const seq = makeSequence();
    const read = () => JSON.parse(window.localStorage.getItem(library.key));
    const set = item => window.localStorage.setItem(library.key, JSON.stringify({ [seq.id]: item }));
    const control = name => host.querySelector('[data-tw-' + name + ']');
    try {
      set(seq);
      mount(React.createElement(TeachingWorkspaceView, { React, core: Core, sequence: seq, useDeviceLibrary: true }));
      expect(control('save-sequence').textContent).toBe('Saved on device');
      set({ ...seq, title: 'Other tab', revision: seq.revision + 1 });
      await act(async () => setInputValue(control('sequence-title-input'), 'This tab'));
      expect(control('conflict').textContent).toContain('another tab');
      await act(async () => setInputValue(control('sequence-title-input'), 'Second edit'));
      expect(read()[seq.id].title).toBe('Other tab');
      await act(async () => control('keep-both').click());
      expect(Object.values(read()).map(row => row.title)).toEqual(['Other tab', 'Second edit (Copy)']);
      expect(control('conflict')).toBeNull();
      expect(control('save-sequence').textContent).toBe('Saved on device');
    } finally { window.localStorage.removeItem(library.key); }
  });

  it('guards private work on other steps against close, backdrop and switching, with Stay as the default', () => {
    const closed = vi.fn(), selected = vi.fn(), closeRequestRef = { current: null };
    const control = name => host.querySelector('[data-tw-' + name + ']');
    mount(React.createElement(TeachingWorkspaceView, {
      React, core: Core, sequence: makeSequence(), onClose: closed, closeRequestRef,
      savedSequences: [{ ...makeSequence(), id: 'other' }], onSelectSequence: selected,
    }));
    act(() => setInputValue(control('paper-input'), 'A private note'));
    act(() => control('next').click());
    act(() => closeRequestRef.current());
    expect(closed).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(control('stay'));
    act(() => control('stay').click());
    act(() => {
      const select = control('sequence-select');
      select.value = 'other';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(selected).not.toHaveBeenCalled();
    act(() => control('stay').click());
    act(() => control('prev').click());
    expect(control('paper-input').value).toBe('A private note');
    act(() => control('close').click());
    act(() => control('discard').click());
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('can open the only saved draft from a fresh sequence and separates private responses across matching step IDs', () => {
    const saved = { ...makeSequence(), id: 'other', title: 'Other period' };
    let selected;
    const render = (sequence) => React.createElement(TeachingWorkspaceView, {
      React, core: Core, sequence, savedSequences: [saved], onSelectSequence(id) { selected = id; },
    });
    mount(render(makeSequence()));
    const select = host.querySelector('[data-tw-sequence-select]');
    expect(select.value).toBe('seq-river');
    act(() => setInputValue(host.querySelector('[data-tw-paper-input]'), 'Synthetic first response'));
    act(() => host.querySelector('[data-tw-add-paper]').click());
    act(() => setInputValue(host.querySelector('[data-tw-paper-input]'), 'Another unsubmitted response'));
    act(() => setInputValue(host.querySelector('[data-tw-working-draft]'), 'Private first draft'));
    expect(host.querySelectorAll('[data-tw-suggestion]')).toHaveLength(1);
    act(() => {
      select.value = 'other';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(selected).toBe('other');
    act(() => root.render(render(saved)));
    expect(host.querySelector('[data-tw-sequence-title-input]').value).toBe('Other period');
    expect(host.querySelector('[data-tw-sequence-select]')).toBeNull();
    expect(host.querySelector('[data-tw-paper-input]').value).toBe('');
    expect(host.querySelector('[data-tw-working-draft]').value).toBe('');
    expect(host.querySelectorAll('[data-tw-suggestion]')).toHaveLength(0);
  });

  it('brings work back to its original step privately, excludes it from exports and clears all steps on request', () => {
    const exports = [];
    mount(React.createElement(TeachingWorkspaceView, {
      React, core: Core, sequence: makeSequence(),
      onExportSequence: (clean, json) => exports.push({ clean, json }),
    }));
    const get = id => host.querySelector('[data-tw-' + id + ']');
    const click = id => act(() => get(id).click());
    const type = (id, text) => act(() => setInputValue(get(id), text));
    click('toggle-preview');
    type('paper-input', 'Unedited first response');
    click('add-paper');
    type('redact-input', 'Reviewed first response');
    click('reveal-btn');
    type('working-draft', 'First working note');
    type('working-example', 'First example');
    click('publish-draft');
    type('paper-input', 'In progress');
    expect(get('public-preview').textContent).toContain('Reviewed first response');
    click('next');
    expect(get('working-draft').value).toBe('');
    expect(get('paper-input').value).toBe('');
    expect(get('suggestion')).toBeNull();
    expect(get('public-preview').textContent).not.toContain('First working note');
    type('paper-input', 'Second response');
    click('add-paper');
    click('prev');
    expect(get('working-draft').value).toBe('First working note');
    expect(get('working-example').value).toBe('First example');
    expect(get('paper-input').value).toBe('In progress');
    expect(get('redact-input').value).toBe('Reviewed first response');
    expect(get('reveal-btn').textContent).toBe('Reveal for class');
    expect(get('public-preview').textContent).not.toMatch(/first response|First working note|First example/);
    click('export-sequence');
    expect(exports).toHaveLength(1);
    expect(JSON.stringify(exports)).not.toMatch(/first response|First working note|Second response|In progress/);
    click('next');
    expect(get('redact-input').value).toBe('Second response');
    expect(get('clear-curation').textContent).toContain('all steps');
    click('clear-curation');
    click('clear-curation');
    click('prev');
    expect(get('paper-input').value).toBe('');
    expect(get('suggestion')).toBeNull();
    expect(get('working-draft').value).toBe('');
    expect(get('clear-curation')).toBeNull();
  });

  it('keeps unfinished directions with their step and language until the teacher reviews them', () => {
    const updates = [], exported = [], closed = vi.fn();
    mount(React.createElement(TeachingWorkspaceView, {
      React, core: Core, sequence: makeSequence(), onClose: closed,
      onUpdateSequence: value => updates.push(value),
      onExportSequence: (value, json) => exported.push(json),
    }));
    const get = id => host.querySelector('[data-tw-' + id + ']');
    const click = id => act(() => get(id).click());
    const write = (lang, value) => {
      const select = get('bilingual-lang-select');
      act(() => {
        select.value = lang;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });
      act(() => setInputValue(get('bilingual-text-input'), value));
    };
    const first = 'Décris le delta en deux phrases.', second = 'ما الذي لاحظته؟';
    click('toggle-preview');
    write('fr', first);
    click('next');
    expect(get('bilingual-text-input').value).toBe('');
    expect(get('clear-curation')).toBeNull();
    click('close');
    expect(closed).not.toHaveBeenCalled();
    click('stay');
    write('ar', second);
    act(() => setInputValue(get('paper-input'), 'Temporary response'));
    click('clear-curation');
    click('clear-curation');
    click('prev');
    expect(get('bilingual-lang-select').value).toBe('fr');
    expect(get('bilingual-text-input').value).toBe(first);
    expect(get('public-preview').textContent).not.toContain(first);
    click('export-sequence');
    expect(exported).toHaveLength(1);
    expect(JSON.stringify(exported)).not.toContain(first);
    expect(JSON.stringify(exported)).not.toContain(second);
    expect(updates).toEqual([]);
    click('add-bilingual');
    expect(get('public-preview').textContent).toContain(first);
    expect(JSON.stringify(updates)).not.toContain(second);
    click('next');
    expect(get('bilingual-text-input').value).toBe(second);
    expect(get('bilingual-lang-select').value).toBe('ar');
    expect(get('public-preview').textContent).not.toContain(second);
    click('prev');
    expect(get('bilingual-text-input').value).toBe('');
  });

  it('keeps a one-use private tray across a poll detour and never passes it as a poll argument', () => {
    const pollReturnRef = { current: null };
    const poll = vi.fn();
    const sequence = makeSequence();
    const render = (key, digitalSuggestions, lesson = sequence) => React.createElement(TeachingWorkspaceView, {
      React, core: Core, key, sequence: lesson, initialMode: 'live', initialStepId: 'step-define',
      digitalSuggestions, pollReturnRef, onLaunchOpenResponse: poll,
    });
    const get = id => host.querySelector('[data-tw-' + id + ']');
    const click = id => act(() => get(id).click());
    const type = (id, text) => act(() => setInputValue(get(id), text));
    const response = { id: 'poll-one', text: 'Original poll answer' };
    mount(render(1, [response]));
    type('redact-input', 'Edited wording');
    click('reveal-btn');
    type('paper-input', 'Private paper answer');
    click('add-paper');
    type('working-draft', 'Working note');
    type('bilingual-text-input', 'Una dirección sin revisar');
    click('launch-open-response');
    expect(poll.mock.calls[0]).toEqual([{ stepId: 'step-define', publicPrompt: sequence.steps[1].publicPrompt }, ['poll-one']]);
    expect(pollReturnRef.current).toBeTruthy();
    const added = { id: 'poll-two', text: 'Second poll answer' };
    act(() => root.render(render(2, [response, added, added])));
    expect(pollReturnRef.current).toBeNull();
    const values = () => Array.from(host.querySelectorAll('[data-tw-redact-input]'), el => el.value);
    expect(values()).toEqual(['Edited wording', 'Private paper answer', 'Second poll answer']);
    expect(get('working-draft').value).toBe('Working note');
    expect(get('bilingual-text-input').value).toBe('Una dirección sin revisar');
    click('toggle-preview');
    expect(get('public-preview').textContent).not.toMatch(/Edited wording|Original poll answer|Working note|Private paper answer/);
    click('launch-open-response');
    act(() => root.render(render(3, [{ ...response, text: 'Revised poll answer' }, added])));
    expect(values()).toEqual(['Revised poll answer', 'Private paper answer', 'Second poll answer']);
    click('launch-open-response');
    act(() => root.render(render(4, [], { ...sequence, id: 'other-period' })));
    expect(values()).toEqual([]);
    expect(pollReturnRef.current).toBeNull();
    expect(get('working-draft').value).toBe('');
    expect(get('bilingual-text-input').value).toBe('');
  });

  it('opens an imported backup as a separate copy even if its step and sequence IDs match the current period', async () => {
    const sequence = makeSequence();
    const changed = vi.fn();
    mount(React.createElement(TeachingWorkspaceView, {
      React, core: Core, sequence, onUpdateSequence: changed,
    }));
    act(() => setInputValue(host.querySelector('[data-tw-paper-input]'), 'Existing period note'));
    act(() => host.querySelector('[data-tw-add-paper]').click());
    const picker = host.querySelector('[data-tw-import-sequence-input]');
    Object.defineProperty(picker, 'files', { value: [{ text: async () => JSON.stringify(sequence) }] });
    await act(async () => { picker.dispatchEvent(new Event('change', { bubbles: true })); });
    const copy = changed.mock.calls.at(-1)[0];
    expect(copy.id).not.toBe(sequence.id);
    expect(copy.steps).toEqual(sequence.steps);
    expect(host.querySelector('[data-tw-suggestion]')).toBeNull();
  });

  it('saves a fresh template without edits and only confirms a matching copy read back from storage', () => {
    let latest;
    const initial = makeSequence();
    const editor = (sequence, savedSequences) => React.createElement(TeachingWorkspaceView, {
      React, core: Core, sequence, savedSequences, onUpdateSequence(next) { latest = next; },
    });
    mount(editor(initial, []));
    const save = host.querySelector('[data-tw-save-sequence]');
    expect(save.textContent).toBe('Save on device');
    act(() => save.click());
    expect(latest.steps).toEqual(initial.steps);
    expect(save.textContent).toBe('Retry save');
    expect(host.textContent).toContain('Export a copy before closing');
    act(() => root.render(editor(latest, [initial])));
    expect(save.textContent).toBe('Retry save');
    act(() => root.render(editor(latest, [latest])));
    expect(save.textContent).toBe('Saved on device');
    expect(host.textContent).not.toContain('Export a copy before closing');
    expect(save.getAttribute('aria-disabled')).toBe('true');
  });

  it('carries only retained digital response IDs back to the same step and leaves out paper entries', () => {
    const launches = [];
    mount(React.createElement(TeachingWorkspaceView, {
      React, core: Core, sequence: makeSequence(), initialMode: 'live', initialStepId: 'step-define',
      digitalSuggestions: [{ id: 'poll-one', text: 'Synthetic poll response' }],
      onLaunchOpenResponse(step, ids) { launches.push([step.stepId, ids]); },
    }));
    act(() => setInputValue(host.querySelector('[data-tw-paper-input]'), 'Synthetic paper response'));
    act(() => host.querySelector('[data-tw-add-paper]').click());
    act(() => host.querySelector('[data-tw-launch-open-response]').click());
    expect(launches[0]).toEqual(['step-define', ['poll-one']]);
    act(() => host.querySelector('[data-tw-step-btn="step-observe"]').click());
    act(() => host.querySelector('[data-tw-launch-open-response]').click());
    expect(launches[1]).toEqual(['step-observe', []]);
  });

  it('uses the interface language for controls and arrow keys independently of the spoken lesson', () => {
    const previousLanguage = document.documentElement.lang;
    const labels = {
      step_count: 'الخطوة {index} من {total}',
      projector_waiting: 'شاشة الانتظار',
      private_heading: 'ملاحظة خاصة للمعلّم',
      received: 'الإجابات الخاصة ({count})',
      publish: 'إرسال إلى شاشة العرض',
    };
    const t = key => labels[key.replace(/^teaching_workspace\./, '')] || key;
    const reads = vi.fn();
    try {
      document.documentElement.lang = 'ar';
      const sequence = makeSequence();
      mount(React.createElement(TeachingWorkspaceView, { React, core: Core, sequence, t, onReadAloud: reads }));
      const ws = host.querySelector('[data-teaching-workspace]');
      expect(host.querySelector('[data-tw-projector-status]').textContent).toBe(labels.projector_waiting);
      expect(host.querySelector('[data-tw-publish-stage]').textContent).toBe(labels.publish);
      expect(host.querySelector('[data-tw-private-teacher]').textContent).toContain(labels.private_heading);
      expect(ws.textContent).toContain('الإجابات الخاصة (0)');
      expect(ws.textContent).toContain('الخطوة 1 من 2');
      act(() => ws.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })));
      expect(ws.textContent).toContain('الخطوة 2 من 2');
      act(() => host.querySelector('[data-tw-read-aloud]').click());
      expect(reads).toHaveBeenCalledWith(sequence.steps[1].publicPrompt, 'en');
      act(() => ws.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
      expect(ws.textContent).toContain('الخطوة 1 من 2');
      expect(ws.textContent).not.toContain('teaching_workspace.');
    } finally { document.documentElement.lang = previousLanguage; }
  });

  it('keeps draft translations out of reviewed speech and changes the lesson language without changing the prompt', () => {
    const sequence = makeSequence();
    const step = sequence.steps[1];
    step.supports.bilingualDirections.push({ lang: 'fr', text: 'Draft only', reviewed: false });
    const reads = vi.fn(), updated = vi.fn();
    const control = name => host.querySelector('[data-tw-' + name + ']');
    mount(React.createElement(TeachingWorkspaceView, {
      React, core: Core, sequence, initialStepId: step.stepId, onReadAloud: reads, onUpdateSequence: updated,
    }));
    expect(Array.from(control('support-lang').options, o => o.value)).toEqual(['', 'es']);
    act(() => {
      control('lesson-language').value = 'ar';
      control('lesson-language').dispatchEvent(new Event('change', { bubbles: true }));
    });
    act(() => control('read-aloud').click());
    expect(reads).toHaveBeenCalledWith(step.publicPrompt, 'ar');
    expect(updated.mock.calls.at(-1)[0].lessonLanguage).toBe('ar');
    expect(document.documentElement.lang).not.toBe('ar');
    expect(control('prompt-input').value).toBe(step.publicPrompt);
  });

  it('adds custom steps, edits public prompts inline, reads aloud in the active support language, and ships a neutral-waiting public-stage.html', () => {
    const readCalls = [];
    const updates = [];
    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: makeSequence(),
      resources: [originalGlossary],
      initialMode: 'rehearse',
      initialStepId: 'step-define',
      onUpdateSequence: (next) => updates.push(next),
      onReadAloud: (text, lang) => readCalls.push({ text, lang }),
    }));

    // Read aloud defaults to lesson prompt; switching support language reads reviewed bilingual direction
    act(() => host.querySelector('[data-tw-read-aloud]').click());
    expect(readCalls[0]).toEqual({ text: 'Write a definition of a delta in your own words.', lang: 'en' });
    act(() => host.querySelector('[data-tw-read-aloud]').click()); // stop
    const supSel = host.querySelector('[data-tw-support-lang]');
    act(() => {
      supSel.value = 'es';
      supSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    act(() => host.querySelector('[data-tw-read-aloud]').click());
    expect(readCalls[1]).toEqual({ text: 'Escribe una definición con tus propias palabras.', lang: 'es' });

    // Edit public prompt inline & add custom step
    act(() => setInputValue(host.querySelector('[data-tw-prompt-input]'), 'Explain what a delta is in one clear sentence.'));
    expect(updates[updates.length - 1].steps[1].publicPrompt).toBe('Explain what a delta is in one clear sentence.');
    act(() => host.querySelector('[data-tw-add-step]').click());
    expect(updates[updates.length - 1].steps).toHaveLength(3);

    // Rename custom step, edit Look for / Next move cues, and remove via 2-tap confirm
    act(() => setInputValue(host.querySelector('[data-tw-title-input]'), 'Exit reflection'));
    act(() => setInputValue(host.querySelector('[data-tw-cue-lookfor-input]'), 'Look for sediment vocabulary.'));
    act(() => setInputValue(host.querySelector('[data-tw-cue-nextmove-input]'), 'Pair-share before closing.'));
    const editedStep = updates[updates.length - 1].steps[2];
    expect(editedStep.title).toBe('Exit reflection');
    expect(editedStep.privateCue.lookFor).toBe('Look for sediment vocabulary.');
    expect(editedStep.privateCue.nextMove).toBe('Pair-share before closing.');

    // First click arms confirm, second click removes step cleanly
    act(() => host.querySelector('[data-tw-remove-step]').click());
    expect(updates[updates.length - 1].steps).toHaveLength(3);
    act(() => host.querySelector('[data-tw-remove-step]').click());
    expect(updates[updates.length - 1].steps).toHaveLength(2);

    // Duplicate active step preserves bilingual supports & inserts copy right after
    act(() => host.querySelector('[data-tw-duplicate-step="true"]').click());
    const afterDup = updates[updates.length - 1].steps;
    expect(afterDup).toHaveLength(3);
    expect(afterDup.some(s => String(s.title).includes('(Copy)'))).toBe(true);

    // Verify standalone public-stage.html always starts on waiting screen & checks origin
    const { readFileSync } = require('node:fs');
    const stageHtml = readFileSync(resolve('public-stage.html'), 'utf8');
    expect(stageHtml).toContain('Core.buildWaitingStagePayload(initialTitle)');
    expect(stageHtml).toContain('ev.origin !== window.location.origin');
    expect(stageHtml).toContain('stage-contrast');
    expect(stageHtml).toContain('stage-read-aloud');
    expect(stageHtml).toContain('stage-toolbar-toggle');
  });

  it('exports a privacy-sanitized sequence JSON without raw student suggestions or unpublished drafts', () => {
    let exportedObj = null;
    let exportedJson = '';
    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: makeSequence(),
      resources: [originalGlossary],
      initialMode: 'rehearse',
      initialStepId: 'step-define',
      onExportSequence: (obj, json) => { exportedObj = obj; exportedJson = json; },
    }));

    act(() => setInputValue(host.querySelector('[data-tw-paper-input]'), 'Student secret paper note'));
    act(() => host.querySelector('[data-tw-add-paper]').click());
    act(() => setInputValue(host.querySelector('[data-tw-working-draft]'), 'Unpublished draft text'));
    act(() => host.querySelector('[data-tw-export-sequence]').click());

    expect(exportedObj).toBeTruthy();
    expect(exportedObj.steps).toHaveLength(2);
    expect(exportedJson).not.toContain('Student secret paper note');
    expect(exportedJson).not.toContain('Unpublished draft text');
  });

  it('edits private voice-cue transcript, switches saved sequences, resets via 2-tap confirm, and exposes availableSupports on public payload', () => {
    const updates = [];
    let selectedId = '';
    let resetCalls = 0;
    const seq1 = makeSequence();
    const seq2 = Core.createTeachingSequence({ id: 'seq-p3', title: 'Period 3 — Review', steps: [{ stepId: 's-rev', title: 'Review', publicPrompt: 'Summarize deltas.' }] });

    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: seq1,
      savedSequences: [seq1, seq2],
      resources: [originalGlossary],
      initialMode: 'rehearse',
      initialStepId: 'step-define',
      onUpdateSequence: (next) => updates.push(next),
      onSelectSequence: (id) => { selectedId = id; },
      onResetSequence: () => { resetCalls += 1; },
    }));

    // Edit private voice-cue transcript & confirm it never leaks into public preview
    act(() => setInputValue(host.querySelector('[data-tw-cue-transcript-input]'), 'PRIVATE VOICE NOTE: Pause 10 seconds before calling on pairs.'));
    expect(updates[updates.length - 1].steps[1].privateCue.transcript).toBe('PRIVATE VOICE NOTE: Pause 10 seconds before calling on pairs.');
    act(() => host.querySelector('[data-tw-toggle-preview]').click());
    expect(host.querySelector('[data-tw-public-preview]').textContent).not.toContain('PRIVATE VOICE NOTE');

    // Switch saved sequence & 2-tap reset
    const seqSel = host.querySelector('[data-tw-sequence-select]');
    act(() => {
      seqSel.value = 'seq-p3';
      seqSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(selectedId).toBe('seq-p3');
    act(() => host.querySelector('[data-tw-reset-sequence]').click());
    expect(resetCalls).toBe(0);
    act(() => host.querySelector('[data-tw-reset-sequence]').click());
    expect(resetCalls).toBe(1);

    // Public payload exposes reviewed availableSupports for private learner selection
    const payload = Core.buildPublicStagePayload({ sequence: seq1, step: seq1.steps[1] });
    expect(payload.availableSupports).toHaveLength(1);
    expect(payload.availableSupports[0].lang).toBe('es');

    // Duplicate sequence for another period & rename inline
    act(() => host.querySelector('[data-tw-duplicate-sequence]').click());
    const dup = updates[updates.length - 1];
    expect(dup.id).not.toBe(seq1.id);
    expect(dup.title).toContain('(Copy)');
    act(() => setInputValue(host.querySelector('[data-tw-sequence-title-input]'), 'Period 2 — River Systems'));
    expect(updates[updates.length - 1].title).toBe('Period 2 — River Systems');
  });

  it('prints Private Teacher Cue Sheet, runs private pace timer, and announces step transitions', () => {
    let cueHtml = '';
    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: makeSequence(),
      resources: [originalGlossary],
      initialMode: 'rehearse',
      initialStepId: 'step-observe',
      onPrintCueSheet: (html) => { cueHtml = html; },
    }));

    // Step live region announces current step
    expect(host.querySelector('[data-tw-step-live-region]').textContent).toContain('Step 1 of 2: Observe');

    // Teacher Cue Sheet button generates private clipboard HTML
    act(() => host.querySelector('[data-tw-print-cue-sheet]').click());
    expect(cueHtml).toContain('Private Teacher Copy — Do Not Project');
    expect(cueHtml).toContain('PRIVATE CUE: Ask where sediment collects.');

    // Private pace timer toggles and resets cleanly
    const toggleBtn = host.querySelector('[data-tw-timer-toggle]');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    act(() => toggleBtn.click());
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
    act(() => host.querySelector('[data-tw-timer-reset]').click());
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('[data-tw-timer-display]').textContent).toContain('00:00');
  });

  it('requires the current projector window to confirm the latest publication and handles blocked or closed windows', () => {
    const sent = [];
    const projector = { closed: false, postMessage: vi.fn() };
    const channel = { channelName: 'demo', publish: p => sent.push(p), resetToWaiting() {}, close() {} };
    const open = vi.spyOn(window, 'open').mockReturnValueOnce(null).mockReturnValue(projector);
    const status = () => host.querySelector('[data-tw-projector-status]').dataset.twProjectorStatus;
    const click = name => act(() => host.querySelector('[data-tw-' + name + ']').click());
    const signal = (type, publication, source = projector) => act(() => {
      window.dispatchEvent(new MessageEvent('message', {
        origin: window.location.origin, source, data: { type: 'alloflow:public-stage-' + type, publication, channel: 'demo' },
      }));
    });
    try {
      mount(React.createElement(TeachingWorkspaceView, { React, core: Core, sequence: makeSequence(), projectorChannel: channel }));
      click('publish-stage');
      expect(status()).toBe('ready');
      click('open-projector');
      expect(host.textContent).toContain('Allow pop-ups');
      click('open-projector');
      expect(host.textContent).not.toContain('Allow pop-ups');
      signal('ready');
      const publication = () => projector.postMessage.mock.calls.at(-1)[0].publication;
      const first = publication();
      click('publish-stage');
      signal('displayed', first);
      signal('displayed', publication(), window);
      expect(status()).toBe('ready');
      signal('displayed', publication());
      expect(status()).toBe('live');
      signal('gone');
      expect(status()).toBe('ready');
    } finally { open.mockRestore(); }
  });

  it('refreshes only the explicitly published screen and stops replay after revocation, pause, clear and step changes', () => {
    const channelName = 'synthetic-projection';
    const sent = [];
    const channel = {
      channelName, close() {},
      publish(payload) { sent.push(payload); },
      resetToWaiting() { sent.push({ kind: 'waiting' }); },
    };
    const receivers = [];
    vi.stubGlobal('BroadcastChannel', class {
      constructor(name) { this.name = name; receivers.push(this); }
      close() { this.closed = true; }
    });
    const ready = (name = channelName) => act(() => {
      const receiver = receivers.find(b => b.name === channelName && !b.closed);
      receiver.onmessage({ data: { type: 'alloflow:public-stage-ready', channel: name } });
    });
    mount(React.createElement(TeachingWorkspaceView, {
      React, core: Core, sequence: makeSequence(), projectorChannel: channel,
    }));
    const find = name => host.querySelector('[data-tw-' + name + ']');
    const click = name => act(() => find(name).click());
    const type = (name, text) => act(() => setInputValue(find(name), text));
    click('toggle-preview');
    type('paper-input', 'Private student wording');
    click('add-paper');
    type('redact-input', '  ');
    expect(find('reveal-btn').disabled).toBe(true);
    expect(find('use-draft-btn').disabled).toBe(true);
    type('redact-input', 'A class observation');
    click('reveal-btn');
    click('publish-stage');
    const first = sent.at(-1);
    expect(first.revealedExamples[0].text).toBe('A class observation');
    expect(JSON.stringify(first)).not.toContain('Private student wording');
    type('prompt-input', 'Next prompt in progress');
    type('sequence-title-input', 'New working title');
    expect(find('projector-status').getAttribute('data-tw-projector-stale')).toBe('true');
    expect(find('public-preview').textContent).toContain('Next prompt in progress');
    const count = sent.length;
    ready('other-class');
    expect(sent).toHaveLength(count);
    ready();
    expect(sent).toHaveLength(count + 1);
    expect(sent.at(-1)).toEqual(first);
    type('redact-input', 'Different answer still in review');
    expect(sent.at(-1).kind).toBe('waiting');
    expect(find('public-preview').textContent).not.toMatch(/class observation|Different answer/);
    const afterEdit = sent.length;
    ready();
    expect(sent).toHaveLength(afterEdit);
    click('reveal-btn');
    click('publish-stage');
    expect(sent.at(-1).prompt).toBe('Next prompt in progress');
    click('reveal-btn');
    expect(sent.at(-1).kind).toBe('waiting');
    type('working-draft', 'A class draft');
    click('publish-draft');
    expect(find('public-preview').textContent).toContain('Class response');
    click('publish-stage');
    click('withdraw-draft');
    expect(sent.at(-1).kind).toBe('waiting');
    expect(find('working-draft').value).toBe('A class draft');
    expect(find('public-preview').textContent).not.toContain('A class draft');
    for (const command of ['projector-pause', 'clear-stage', 'next']) {
      click('publish-stage');
      click(command);
      const afterClear = sent.length;
      ready();
      expect(sent).toHaveLength(afterClear);
      expect(sent.at(-1).kind).toBe('waiting');
    }
  });

  it('isolates projectors for the same saved lesson and keeps unpublished titles out of the waiting screen and address', () => {
    const messages = [];
    const open = vi.fn(() => ({ closed: false, postMessage: m => messages.push(m.payload) }));
    vi.stubGlobal('open', open);
    const shared = makeSequence();
    const render = key => React.createElement(TeachingWorkspaceView, { React, core: Core, sequence: shared, key });
    mount(render('first'));
    const click = name => act(() => host.querySelector('[data-tw-' + name + ']').click());
    const channelAt = i => new URL(open.mock.calls[i][0], document.baseURI).searchParams.get('channel');
    click('open-projector');
    click('open-projector');
    expect(channelAt(0)).toBeTruthy();
    expect(channelAt(1)).toBe(channelAt(0));
    expect(decodeURIComponent(open.mock.calls[0][0])).not.toMatch(/River Systems|seq-river/);
    click('publish-stage');
    expect(messages.at(-1).sequenceTitle).toBe('River Systems');
    act(() => setInputValue(host.querySelector('[data-tw-sequence-title-input]'), 'A title still in review'));
    act(() => window.dispatchEvent(new Event('pagehide')));
    expect(messages.at(-1).kind).toBe('waiting');
    expect(JSON.stringify(messages.at(-1))).not.toContain('still in review');
    act(() => root.render(render('second')));
    click('open-projector');
    expect(channelAt(2)).not.toBe(channelAt(0));
    expect(channelAt(2).length).toBeLessThanOrEqual(80);
  });

  it('resumes the last published prompt without sending pending edits and revokes a paused response', () => {
    const sent = [];
    const ch = {
      channelName: 'pause-edit', close() {},
      publish(payload) { sent.push(payload); },
      resetToWaiting(title) { sent.push(Core.buildWaitingStagePayload(title)); },
    };
    mount(React.createElement(TeachingWorkspaceView, { React, core: Core, sequence: makeSequence(), projectorChannel: ch }));
    const field = name => host.querySelector('[data-tw-' + name + ']');
    const click = name => act(() => field(name).click());
    const type = (name, value) => act(() => setInputValue(field(name), value));
    type('paper-input', 'Show this first');
    click('add-paper');
    click('reveal-btn');
    click('publish-stage');
    const first = sent.at(-1);
    type('prompt-input', 'Private edit before pausing');
    click('projector-pause');
    type('sequence-title-input', 'Private edit during pause');
    click('projector-pause');
    expect(sent.at(-1)).toEqual(first);
    expect(field('projector-status').textContent).toContain('Update ready');
    click('projector-pause');
    type('redact-input', 'Revised response for review');
    expect(field('projector-status').getAttribute('data-tw-projector-status')).toBe('waiting');
    expect(JSON.stringify(sent.at(-1))).not.toMatch(/Private edit|Show this first|Revised response/);
    click('publish-stage');
    expect(sent.at(-1).sequenceTitle).toBe('Private edit during pause');
    expect(sent.at(-1).revealedExamples).toHaveLength(0);
  });

  it('toggles projector Pause/Resume via button and guarded B shortcut without hijacking inputs', () => {
    const published = [];
    const ch = {
      channelName: 'test-pause',
      publish: (p) => published.push(p),
      resetToWaiting: () => {},
      close: () => {},
    };
    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: makeSequence(),
      resources: [originalGlossary],
      initialMode: 'present',
      initialStepId: 'step-observe',
      projectorChannel: ch,
    }));

    const ws = host.querySelector('[data-teaching-workspace]');
    const pauseBtn = host.querySelector('[data-tw-projector-pause]');
    // First tap projects current step ('live')
    act(() => pauseBtn.click());
    expect(published[published.length - 1].kind).toBe('stage');

    // Second tap pauses to neutral waiting screen
    act(() => pauseBtn.click());
    expect(published[published.length - 1].kind).toBe('waiting');
    expect(published[published.length - 1].prompt).toContain('Eyes up front');
    expect(pauseBtn.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-tw-projector-status]').textContent).toContain('Paused');

    // Pressing B inside an input must NOT resume the projector
    const titleInput = host.querySelector('[data-tw-sequence-title-input]');
    const countBefore = published.length;
    act(() => { titleInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', bubbles: true })); });
    expect(published.length).toBe(countBefore);

    // Pressing B on the workspace resumes projection
    act(() => { ws.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', bubbles: true })); });
    expect(published[published.length - 1].kind).toBe('stage');
    expect(pauseBtn.getAttribute('aria-pressed')).toBe('false');

    // Keyboard shortcuts 1/2/3 switch modes and P toggles public preview
    act(() => { ws.dispatchEvent(new KeyboardEvent('keydown', { key: '3', bubbles: true })); });
    expect(ws.getAttribute('data-teaching-workspace-mode')).toBe('live');
    act(() => { ws.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', bubbles: true })); });
    expect(host.querySelector('[data-tw-public-preview]')).toBeTruthy();
    expect(host.querySelector('[data-tw-shortcuts-hint]')).toBeTruthy();
  });

  it('shows linked material pill, swaps linked resource inline, and opens linked resource via onOpenResource', () => {
    let opened = null;
    const updates = [];
    const readingRes = { id: 'read-1', type: 'simplified', title: 'River Systems — Adapted Reading', data: { text: 'Rivers carry sediment.' } };
    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: makeSequence(),
      resources: [originalGlossary, readingRes],
      initialMode: 'rehearse',
      initialStepId: 'step-define',
      onUpdateSequence: (next) => updates.push(next),
      onOpenResource: (res) => { opened = res; },
    }));

    const pill = host.querySelector('[data-tw-linked-resource="true"]');
    expect(pill).toBeTruthy();
    expect(pill.textContent).toContain('River Systems — Glossary');
    act(() => host.querySelector('[data-tw-open-linked-resource="true"]').click());
    expect(opened && opened.id).toBe(originalGlossary.id);

    // Swap linked resource via inline resource-linker select
    const resSel = host.querySelector('[data-tw-resource-select="true"]');
    expect(resSel).toBeTruthy();
    act(() => {
      resSel.value = 'read-1';
      resSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(updates[updates.length - 1].steps[1].resourceId).toBe('read-1');
    expect(host.querySelector('[data-tw-linked-resource="true"]').textContent).toContain('River Systems — Adapted Reading');

    // Edit Key Term inline and verify sequence activity.targetTerm updates
    act(() => setInputValue(host.querySelector('[data-tw-target-term-input="true"]'), 'Watershed'));
    expect(updates[updates.length - 1].steps[1].activity.targetTerm).toBe('Watershed');

    // Configure step activity kind + paper worksheet lines & sketch box
    const kindSel = host.querySelector('[data-tw-activity-kind-select="true"]');
    const linesSel = host.querySelector('[data-tw-paper-lines-select="true"]');
    const sketchChk = host.querySelector('[data-tw-paper-diagram-toggle="true"]');
    act(() => { kindSel.value = 'predict'; kindSel.dispatchEvent(new Event('change', { bubbles: true })); });
    act(() => { linesSel.value = '8'; linesSel.dispatchEvent(new Event('change', { bubbles: true })); });
    const initialSketch = Boolean(sketchChk.checked);
    act(() => sketchChk.click());
    const lastStep = updates[updates.length - 1].steps[1];
    expect(lastStep.activity.kind).toBe('predict');
    expect(lastStep.paper.responseLines).toBe(8);
    expect(lastStep.paper.includeDiagramSpace).toBe(!initialSketch);
  });

  it('dismisses resource drift via Mark reviewed and opens saved class glossary in 1 tap', () => {
    let opened = null;
    const updates = [];
    const driftedSeq = makeSequence();
    driftedSeq.steps[1].resourceFingerprint = 'stale-fingerprint-v0';
    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: driftedSeq,
      resources: [originalGlossary],
      initialMode: 'rehearse',
      initialStepId: 'step-define',
      onUpdateSequence: (next) => updates.push(next),
      onOpenResource: (res) => { opened = res; },
    }));

    // Drift banner appears and Mark reviewed clears it by updating resourceFingerprint
    expect(host.querySelector('[data-tw-drift-banner]')).toBeTruthy();
    act(() => host.querySelector('[data-tw-accept-drift="true"]').click());
    expect(host.querySelector('[data-tw-drift-banner]')).toBeNull();
    expect(updates[updates.length - 1].steps[1].resourceFingerprint).not.toBe('stale-fingerprint-v0');

    // Save class version and open it directly from the confirmation banner
    act(() => setInputValue(host.querySelector('[data-tw-working-draft]'), 'Land formed where a river slows and drops sediment.'));
    act(() => host.querySelector('[data-tw-save-class-version]').click());
    const openSavedBtn = host.querySelector('[data-tw-open-saved-glossary="true"]');
    expect(openSavedBtn).toBeTruthy();
    act(() => openSavedBtn.click());
    expect(opened && opened.isClassVersion).toBe(true);
    expect(opened.title).toContain('Class version');

    // 2-tap Clear tray resets temporary suggestions & draft between periods without losing sequence
    const clearBtn = host.querySelector('[data-tw-clear-curation="true"]');
    expect(clearBtn).toBeTruthy();
    act(() => clearBtn.click());
    expect(clearBtn.textContent).toContain('Confirm clear?');
    expect(host.querySelector('[data-tw-working-draft]').value).not.toBe('');
    act(() => clearBtn.click());
    expect(host.querySelector('[data-tw-working-draft]').value).toBe('');
    expect(host.querySelector('[data-tw-saved-banner]')).toBeNull();
  });

  it('toggles linked image projection, shares optional stage countdown, accumulates multi-term class glossary, and loads routine templates', () => {
    const saved = [];
    const updates = [];
    let printedGlossaryHtml = '';
    const glossWithImg = {
      id: 'gloss-img',
      type: 'glossary',
      title: 'River Systems — Glossary',
      config: { language: 'en' },
      data: {
        terms: [
          { term: 'Delta', definition: 'Original delta def', imageUrl: 'data:image/png;base64,AAAA', altText: 'Delta diagram' },
          { term: 'Sediment', definition: 'Original sediment def' },
        ],
      },
    };
    const seq = makeSequence();
    seq.steps[1].resourceId = 'gloss-img';

    mount(React.createElement(TeachingWorkspaceView, {
      React,
      core: Core,
      sequence: seq,
      resources: [glossWithImg],
      initialMode: 'rehearse',
      initialStepId: 'step-define',
      onUpdateSequence: (next) => updates.push(next),
      onSaveClassGlossary: (ver) => saved.push(ver),
      onPrintClassGlossary: (html) => { printedGlossaryHtml = html; },
    }));

    // 1. Linked image toggle + public preview includes safe image and optional 1m countdown
    const mediaBtn = host.querySelector('[data-tw-include-media-toggle="true"]');
    expect(mediaBtn).toBeTruthy();
    expect(mediaBtn.getAttribute('aria-pressed')).toBe('true');
    act(() => host.querySelector('[data-tw-stage-countdown-btn="60"]').click());
    act(() => host.querySelector('[data-tw-toggle-preview]').click());
    const previewHtml = host.querySelector('[data-tw-public-preview]').innerHTML;
    expect(previewHtml).toContain('Delta diagram');
    expect(previewHtml).toContain('data-stage-countdown="true"');
    act(() => mediaBtn.click());
    expect(host.querySelector('[data-tw-public-preview]').innerHTML).not.toContain('Delta diagram');
    act(() => host.querySelector('[data-tw-stage-countdown-clear="true"]').click());
    expect(host.querySelector('[data-tw-public-preview]').innerHTML).not.toContain('data-stage-countdown="true"');

    // 2. Multi-term accumulation: save Delta, then switch Key Term to Sediment & save into SAME Class version
    act(() => setInputValue(host.querySelector('[data-tw-working-draft]'), 'Class delta def'));
    act(() => host.querySelector('[data-tw-save-class-version]').click());
    act(() => setInputValue(host.querySelector('[data-tw-target-term-input="true"]'), 'Sediment'));
    act(() => setInputValue(host.querySelector('[data-tw-working-draft]'), 'Class sediment def'));
    act(() => host.querySelector('[data-tw-save-class-version]').click());
    expect(saved).toHaveLength(2);
    expect(saved[1].id).toBe(saved[0].id);
    expect(saved[1].classAuthoredCount).toBe(2);
    expect(host.querySelector('[data-tw-saved-banner]').textContent).toContain('2 terms revised');
    expect(host.querySelector('[data-tw-word-count-cue]').textContent).toContain('Class draft: 3 words');
    act(() => host.querySelector('[data-tw-print-class-glossary="true"]').click());
    expect(printedGlossaryHtml).toContain('★ Class definition');
    expect(printedGlossaryHtml).toContain('Class delta def');
    expect(printedGlossaryHtml).toContain('Class sediment def');

    // 3. Routine template selector loads a fresh model-free sequence
    const tplSel = host.querySelector('[data-tw-routine-template-select="true"]');
    expect(tplSel).toBeTruthy();
    act(() => { tplSel.value = 'observe-predict-explain'; tplSel.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(updates[updates.length - 1].title).toContain('Observe');
    expect(updates[updates.length - 1].steps).toHaveLength(3);

    // 4. Scoped Dark/High-Contrast theme CSS is injected & Full lesson packet prints all steps
    expect(document.getElementById('alloflow-teaching-workspace-theme-css')).toBeTruthy();
    expect(host.querySelector('[data-tw-print-full-packet="true"]')).toBeTruthy();
  });
});

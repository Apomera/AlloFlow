import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const SAVE_KEY = 'alloflow_storyforge_draft_recovery-tester';

let React;
let ReactDOMClient;
let act;
let transformSync;
let transformReactJsx;
let StoryForge;
let helpers;
let root;
let host;
let addToast;
let vaultRecords;

const t = (key) => ({
  'ui_common.continue_where_left': 'Continue where you left off?',
  'ui_common.start_fresh': 'Start fresh',
  'ui_common.restore_draft': 'Restore draft',
  'ui_common.keep_working': 'Keep working',
  'ui_common.save_draft_close': 'Save draft and close',
  'ui_common.close_anyway': 'Close anyway',
}[key] || key);

const waitForWork = async (turns = 6) => {
  for (let index = 0; index < turns; index += 1) {
    await new Promise((resolveTick) => setTimeout(resolveTick, 0));
  }
};

const waitForSelector = async (selector, turns = 50) => {
  for (let index = 0; index < turns; index += 1) {
    const node = host?.querySelector(selector);
    if (node) return node;
    await act(async () => {
      await new Promise((resolveTick) => setTimeout(resolveTick, 0));
    });
  }
  return host?.querySelector(selector) || null;
};

function installVault(records = []) {
  vaultRecords = new Map(records.map((record) => [record.key, record]));
  const db = {
    objectStoreNames: { contains: () => true },
    createObjectStore: () => {},
    close: () => {},
    transaction: () => {
      let transaction;
      const store = {
        get: (key) => {
          const request = {};
          setTimeout(() => {
            request.result = vaultRecords.get(key);
            request.onsuccess?.({ target: request });
          }, 0);
          return request;
        },
        put: (record) => {
          vaultRecords.set(record.key, record);
          setTimeout(() => transaction.oncomplete?.(), 0);
          return {};
        },
        delete: (key) => {
          vaultRecords.delete(key);
          const request = {};
          setTimeout(() => request.onsuccess?.({ target: request }), 0);
          return request;
        },
      };
      transaction = {
        objectStore: () => store,
        oncomplete: null,
        onerror: null,
        onabort: null,
      };
      return transaction;
    },
  };
  const factory = {
    open: () => {
      const request = {};
      setTimeout(() => {
        request.result = db;
        request.onsuccess?.({ target: request });
      }, 0);
      return request;
    },
  };
  Object.defineProperty(globalThis, 'indexedDB', { configurable: true, writable: true, value: factory });
  Object.defineProperty(window, 'indexedDB', { configurable: true, writable: true, value: factory });
}

class FixtureFileReader {
  readAsDataURL() {
    queueMicrotask(() => {
      this.result = 'data:audio/webm;base64,AQI=';
      this.onload?.({ target: this });
      this.onloadend?.({ target: this });
    });
  }

  readAsText(file) {
    queueMicrotask(() => {
      this.result = file.__text;
      this.onload?.({ target: { result: this.result } });
    });
  }
}

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  act = React.act || require(resolve(modulesDir, 'react-dom/test-utils')).act;
  ({ transformSync } = require(resolve(modulesDir, '@babel/core')));
  transformReactJsx = require(resolve(modulesDir, '@babel/plugin-transform-react-jsx'));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;

  const source = readFileSync(require.resolve('../story_forge_source.jsx'), 'utf8');
  const seam = `\nwindow.__storyForgeRuntimeTest = { StoryForge, getStoryForgeReviewSignature, sanitizeStoryForgeProject };`;
  const compiled = transformSync(source + seam, {
    babelrc: false,
    configFile: false,
    plugins: [[transformReactJsx, {
      runtime: 'classic',
      pragma: 'React.createElement',
      pragmaFrag: 'React.Fragment',
    }]],
  }).code;
  const iconNames = [
    'ArrowLeft', 'ArrowRight', 'BookOpen', 'CheckCircle2', 'Download', 'Edit', 'Eye',
    'HelpCircle', 'Image', 'ImageIcon', 'Maximize2', 'Mic', 'Move', 'Palette', 'Play',
    'Plus', 'Redo2', 'RefreshCw', 'Save', 'Sparkles', 'Star', 'Target', 'Trash2', 'Type',
    'Undo2', 'Volume2', 'X',
  ];
  const preamble = `
    var React = window.React;
    var useState = React.useState;
    var useEffect = React.useEffect;
    var useRef = React.useRef;
    var useCallback = React.useCallback;
    var useMemo = React.useMemo;
    var useReducer = React.useReducer;
    ${iconNames.map((name) => `var ${name} = function ${name}(){ return null; };`).join('\n')}
  `;
  new Function(preamble + compiled)();
  ({ StoryForge, ...helpers } = window.__storyForgeRuntimeTest);

  window.matchMedia = () => ({
    matches: true,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  });
  HTMLElement.prototype.scrollIntoView = () => {};
}, 90_000);

beforeEach(() => {
  localStorage.clear();
  addToast = vi.fn();
  installVault();
  Object.defineProperty(globalThis, 'FileReader', { configurable: true, writable: true, value: FixtureFileReader });
  Object.defineProperty(window, 'FileReader', { configurable: true, writable: true, value: FixtureFileReader });
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  host?.remove();
  host = null;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  window.__alloFocusTrapStack = [];
});

function makeProject(overrides = {}) {
  return helpers.sanitizeStoryForgeProject({
    storyTitle: 'Recovered story',
    storyPrompt: 'Tell what happened next.',
    genre: 'free',
    artifactType: 'story',
    writingView: 'standard',
    layoutMode: 'prose',
    phase: 'export',
    paragraphs: [{ id: 'p-0', text: 'A learner wrote a complete opening scene.', scaffoldFrame: '', plotBeat: '' }],
    reviewedDraftSignature: '',
    savedAt: '2026-08-13T12:00:00.000Z',
    ...overrides,
  });
}

function makeReviewedProject(overrides = {}) {
  const project = makeProject(overrides);
  project.reviewedDraftSignature = helpers.getStoryForgeReviewSignature(project);
  return project;
}

function makeHandoff(title = 'Shared classmate draft') {
  return {
    ...makeProject({ storyTitle: title, phase: 'export' }),
    _storyForgeVersion: 3,
    purpose: 'handoff',
    exportedBy: 'Partner Writer',
    exportedAt: '2026-08-13T13:00:00.000Z',
    reviewedDraftSignature: '',
  };
}

async function mountStoryForge(extraProps = {}, strict = false) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  await act(async () => {
    const story = React.createElement(StoryForge, {
      isOpen: true,
      onClose: vi.fn(),
      addToast,
      t,
      codename: 'Recovery Tester',
      sourceTopic: '',
      glossaryTerms: [],
      lessonResources: [],
      ...extraProps,
    });
    root.render(strict ? React.createElement(React.StrictMode, null, story) : story);
    await waitForWork();
  });
}

async function click(node) {
  expect(node).toBeTruthy();
  await act(async () => {
    node.click();
    await waitForWork();
  });
}

function expectCurrentPhase(phase) {
  const step = host.querySelector(`[data-sf-phase-step="${phase}"]`);
  expect(step).toBeTruthy();
  expect(step.getAttribute('aria-current')).toBe('step');
}

async function restoreSavedDraft() {
  let restore = host.querySelector('[data-sf-restore-draft]');
  if (!restore) {
    await click(host.querySelector('[data-sf-draft-save]'));
    restore = host.querySelector('[data-sf-restore-draft]');
  }
  expect(restore).toBeTruthy();
  await click(restore);
  expect(host.querySelector('[data-sf-restore-draft]')).toBeNull();
}

async function chooseImportFile(trigger, payload) {
  const originalCreateElement = document.createElement.bind(document);
  let picker = null;
  const createElementSpy = vi.spyOn(document, 'createElement').mockImplementation((tagName, options) => {
    const node = originalCreateElement(tagName, options);
    if (String(tagName).toLowerCase() === 'input') {
      Object.defineProperty(node, 'click', {
        configurable: true,
        value: () => { if (node.type === 'file') picker = node; },
      });
    }
    return node;
  });
  try {
    await click(trigger);
    expect(picker).toBeTruthy();
    const text = JSON.stringify(payload);
    await act(async () => {
      picker.onchange({ target: { files: [{ name: 'draft.storyforge', size: text.length, __text: text }] } });
      await waitForWork();
    });
  } finally {
    createElementSpy.mockRestore();
  }
}

describe('StoryForge narration and fluency recording', () => {
  const buttons = (label) => Array.from(host.querySelectorAll('button'))
    .filter(button => button.textContent.trim() === label);
  const readings = () => Array.from(host.querySelectorAll('button[aria-label="a11y.read_aloud_fluency_practice"]'));
  const stopReading = () => host.querySelector('button[aria-label="a11y.stop_fluency_reading"]');
  const toWrite = () => click(host.querySelector('[data-sf-phase-step="write"]'));
  const toNarrate = () => click(host.querySelector('[data-sf-phase-step="narrate"]'));

  function mockMicrophone() {
    const track = { stop: vi.fn() };
    const stream = { getTracks: () => [track] };
    const getUserMedia = vi.fn(async () => stream);
    const start = vi.fn();
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
    vi.stubGlobal('AlloFlowVoice', undefined);
    vi.stubGlobal('MediaRecorder', class {
      constructor(input) { this.stream = input; this.state = 'inactive'; this.mimeType = 'audio/webm'; }
      start() { this.state = 'recording'; start(); }
      stop() {
        this.state = 'inactive';
        queueMicrotask(() => {
          this.ondataavailable?.({ data: new Blob(['ok'], { type: 'audio/webm' }) });
          this.onstop?.();
        });
      }
    });
    vi.stubGlobal('URL', class extends URL {
      static createObjectURL = vi.fn(() => 'blob:story-narration');
      static revokeObjectURL = vi.fn();
    });
    return { track, stream, getUserMedia, start };
  }

  async function openNarration({ strict = false, analyze = vi.fn() } = {}) {
    const project = makeReviewedProject({ phase: 'narrate', paragraphs: [
      { id: 'p-0', text: 'The first chapter of a short story.' },
      { id: 'p-1', text: 'A different scene comes next.' },
    ] });
    localStorage.setItem(SAVE_KEY, JSON.stringify(project));
    await mountStoryForge({ onAnalyzeFluency: analyze }, strict);
    await restoreSavedDraft();
    expectCurrentPhase('narrate');
    expect(buttons('Record')).toHaveLength(2);
    expect(readings()).toHaveLength(2);
  }

  it('keeps browser recording available after StrictMode remount and saves the stopped take', async () => {
    const mic = mockMicrophone();
    await openNarration({ strict: true });
    await click(buttons('Record')[0]);
    expect(mic.start).toHaveBeenCalledOnce();
    expect(mic.track.stop).not.toHaveBeenCalled();
    await click(buttons('Stop')[0]);
    expect(mic.track.stop).toHaveBeenCalledOnce();
    expect(buttons('Re-record')).toHaveLength(1);
  });

  it('analyzes only the selected paragraph after StrictMode remount', async () => {
    const mic = mockMicrophone();
    const analyze = vi.fn(async () => null);
    await openNarration({ strict: true, analyze });
    await click(readings()[1]);
    expect(mic.start).toHaveBeenCalledOnce();
    await click(stopReading());
    expect(mic.track.stop).toHaveBeenCalledOnce();
    expect(analyze).toHaveBeenCalledWith('AQI=', 'audio/webm', 'A different scene comes next.');
  });

  it('keeps a single recording active even when a second paragraph is clicked', async () => {
    const mic = mockMicrophone();
    await openNarration();
    await click(buttons('Record')[0]);
    await click(buttons('Record')[0]);
    await click(readings()[0]);
    expect(mic.getUserMedia).toHaveBeenCalledTimes(1);
    await click(buttons('Stop')[0]);
    expect(mic.track.stop).toHaveBeenCalledOnce();
    expect(buttons('Re-record')).toHaveLength(1);
    expect(buttons('Record')[0].disabled).toBe(false);
  });

  it('discards a late microphone grant when the learner leaves Narrate', async () => {
    const mic = mockMicrophone();
    let grant;
    mic.getUserMedia.mockImplementationOnce(() => new Promise(resolve => { grant = resolve; }));
    await openNarration();
    await click(buttons('Record')[0]);
    await toWrite();
    expectCurrentPhase('write');
    await act(async () => { grant(mic.stream); await waitForWork(); });
    expect(mic.track.stop).toHaveBeenCalledOnce();
    expect(mic.start).not.toHaveBeenCalled();
    await toNarrate();
    expect(buttons('Record')).toHaveLength(2);
    expect(host.querySelector('[data-sf-microphone-error]')).toBeNull();
  });

  it('can cancel a pending fluency permission prompt before capture starts', async () => {
    const mic = mockMicrophone();
    let grant;
    mic.getUserMedia.mockImplementationOnce(() => new Promise(resolve => { grant = resolve; }));
    await openNarration();
    await click(readings()[0]);
    await click(stopReading());
    await act(async () => { grant(mic.stream); await waitForWork(); });
    expect(mic.track.stop).toHaveBeenCalledOnce();
    expect(mic.start).not.toHaveBeenCalled();
    expect(readings()).toHaveLength(2);
  });

  it('releases the fluency microphone when leaving Narrate and does not analyze the discarded take', async () => {
    const mic = mockMicrophone();
    const analyze = vi.fn();
    await openNarration({ analyze });
    await click(readings()[0]);
    await toWrite();
    expect(mic.track.stop).toHaveBeenCalledOnce();
    expect(analyze).not.toHaveBeenCalled();
    await toNarrate();
    expect(readings()).toHaveLength(2);
  });

  it('saves a recording already under way when moving to another step', async () => {
    const mic = mockMicrophone();
    await openNarration();
    await click(buttons('Record')[0]);
    await toWrite();
    expect(mic.track.stop).toHaveBeenCalledOnce();
    await toNarrate();
    expect(buttons('Re-record')).toHaveLength(1);
  });

  it('cancels the shared recorder before permission without starting it later', async () => {
    const mic = mockMicrophone();
    let rejectCapture;
    const ctrl = {
      supported: true, isRecording: () => false, stop: vi.fn(),
      result: new Promise((_, reject) => { rejectCapture = reject; }),
      cancel: vi.fn(() => rejectCapture(new Error('cancelled'))),
    };
    vi.stubGlobal('AlloFlowVoice', { recordAudioBlob: () => ctrl });
    await openNarration();
    await click(buttons('Record')[0]);
    await click(buttons('Stop')[0]);
    expect(ctrl.cancel).toHaveBeenCalledOnce();
    expect(ctrl.stop).not.toHaveBeenCalled();
    expect(mic.getUserMedia).not.toHaveBeenCalled();
    expect(buttons('Record')).toHaveLength(2);
    expect(host.querySelector('[data-sf-microphone-error]')).toBeNull();
  });

  it('keeps a new take active if a cancelled browser request finally rejects', async () => {
    const mic = mockMicrophone();
    let rejectOld;
    mic.getUserMedia.mockImplementationOnce(() => new Promise((_, reject) => { rejectOld = reject; }));
    await openNarration();
    await click(buttons('Record')[0]);
    await click(buttons('Stop')[0]);
    await click(buttons('Record')[1]);
    await act(async () => { rejectOld(new Error('No longer wanted')); await waitForWork(); });
    expect(host.querySelector('[data-sf-microphone-error]')).toBeNull();
    expect(mic.start).toHaveBeenCalledOnce();
    await click(buttons('Stop')[0]);
    expect(mic.track.stop).toHaveBeenCalledOnce();
    expect(buttons('Re-record')).toHaveLength(1);
  });

  it('offers retry on the same paragraph after microphone denial and saves the shared take', async () => {
    mockMicrophone();
    const ctrl = {
      supported: true, isRecording: () => true, stop: vi.fn(), cancel: vi.fn(),
      result: Promise.resolve({ base64: 'data:audio/webm;base64,AQI=', blob: new Blob(['ok']), mimeType: 'audio/webm' }),
    };
    const recordAudioBlob = vi.fn(() => ctrl);
    recordAudioBlob.mockImplementationOnce(options => {
      const error = new Error('Permission denied');
      options.onError(error);
      return { ...ctrl, result: Promise.reject(error) };
    });
    vi.stubGlobal('AlloFlowVoice', { recordAudioBlob });
    await openNarration({ strict: true });
    await click(buttons('Record')[1]);
    expect(buttons('Retry microphone')).toHaveLength(1);
    await click(buttons('Retry microphone')[0]);
    expect(recordAudioBlob).toHaveBeenCalledTimes(2);
    await click(buttons('Stop')[0]);
    expect(ctrl.stop).toHaveBeenCalledOnce();
    expect(buttons('Re-record')).toHaveLength(1);
    expect(host.querySelector('[data-sf-microphone-error]')).toBeNull();
  });

  it('keeps the previous take and offers retry when saving a re-recording fails', async () => {
    mockMicrophone();
    await openNarration();
    await click(buttons('Record')[0]);
    await click(buttons('Stop')[0]);
    let failSave;
    const ctrl = {
      supported: true, isRecording: () => true, cancel: vi.fn(),
      result: new Promise((_, reject) => { failSave = reject; }),
      stop: () => failSave(new Error('Audio blob read aborted')),
    };
    vi.stubGlobal('AlloFlowVoice', { recordAudioBlob: () => ctrl });
    await click(buttons('Re-record')[0]);
    await click(buttons('Stop')[0]);
    expect(buttons('Re-record')).toHaveLength(1);
    expect(buttons('Retry microphone')).toHaveLength(1);
    expect(buttons('Record')[0].disabled).toBe(false);
  });

  it('ignores fluency feedback that arrives after a second reading starts', async () => {
    const mic = mockMicrophone();
    let finish;
    const analyze = vi.fn(() => new Promise(resolve => { finish = resolve; }));
    await openNarration({ analyze });
    await click(readings()[0]);
    await click(stopReading());
    expect(analyze).toHaveBeenCalledOnce();
    await click(readings()[1]);
    await act(async () => { finish({ confidence: { overall: 9 } }); await waitForWork(); });
    expect(addToast).not.toHaveBeenCalledWith('toasts.great_reading_check_results_below', 'success');
    expect(stopReading()).toBeTruthy();
    await toWrite();
    expect(mic.track.stop).toHaveBeenCalledTimes(2);
  });
});

describe('StoryForge mounted recovery and import flow', () => {
  it('restores a saved project at the earliest unmet phase', async () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(makeProject({ phase: 'export' })));
    await mountStoryForge();
    await restoreSavedDraft();
    expectCurrentPhase('review');
    expect(host.querySelector('[data-sf-phase-step="export"]').getAttribute('aria-current')).toBeNull();
    expect(addToast).not.toHaveBeenCalledWith(expect.any(String), 'error');
  }, 20_000);

  it('does not let a checkpoint raw phase bypass review gating', async () => {
    const current = makeReviewedProject({ storyTitle: 'Current reviewed project', phase: 'export' });
    const checkpoint = makeProject({ storyTitle: 'Older unreviewed checkpoint', phase: 'export' });
    installVault([{
      key: SAVE_KEY,
      snapshot: current,
      revisions: [{ id: 'before-design', label: 'Before design', savedAt: '2026-08-13T11:00:00.000Z', snapshot: checkpoint }],
    }]);
    await mountStoryForge();
    await restoreSavedDraft();
    expectCurrentPhase('export');
    await click(host.querySelector('[data-sf-restore-checkpoint="before-design"]'));
    expectCurrentPhase('review');
    expect(host.querySelector('[data-sf-phase-step="export"]').getAttribute('aria-current')).toBeNull();
  }, 20_000);

  it('imports a handoff into a blank workspace without an uninitialized decision', async () => {
    await mountStoryForge();
    await chooseImportFile(host.querySelector('[data-sf-import-draft]'), makeHandoff());
    expectCurrentPhase('write');
    expect(host.querySelector('[data-sf-import-confirm-action="replace"]')).toBeNull();
    expect(addToast).toHaveBeenCalledWith(expect.stringContaining('Draft loaded from Partner Writer'), 'success');
    expect(addToast).not.toHaveBeenCalledWith(expect.any(String), 'error');
  }, 20_000);

  it('resumes a confirmed import and routes a handoff back to Draft', async () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(makeReviewedProject({ phase: 'export' })));
    await mountStoryForge();
    await restoreSavedDraft();
    expectCurrentPhase('export');
    await chooseImportFile(host.querySelector('[data-sf-import-draft]'), makeHandoff('Confirmed handoff'));
    const replace = host.querySelector('[data-sf-import-confirm-action="replace"]');
    expect(replace).toBeTruthy();
    await click(replace);
    expect(host.querySelector('[data-sf-import-confirm-action="replace"]')).toBeNull();
    expectCurrentPhase('write');
    expect(addToast).toHaveBeenCalledWith(expect.stringContaining('Draft loaded from Partner Writer'), 'success');
  }, 20_000);

  it('identifies the saved artifact and its safe resume phase before restoring', async () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(makeProject({
      storyTitle: 'The Clockwork Garden',
      phase: 'export',
      savedAt: '2026-08-13T12:00:00.000Z',
    })));
    await mountStoryForge();

    const dialog = await waitForSelector('[data-sf-restore-dialog]');
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute('data-sf-recovery-title')).toBe('The Clockwork Garden');
    expect(dialog.getAttribute('data-sf-recovery-artifact')).toBe('story');
    expect(dialog.getAttribute('data-sf-recovery-resume-phase')).toBe('review');
    expect(host.querySelector('[data-sf-recovery-project-title]').textContent).toContain('The Clockwork Garden');
    expect(host.querySelector('[data-sf-recovery-artifact-label]').textContent).toBe('Story');
    expect(host.querySelector('[data-sf-recovery-phase-label]').textContent).toBe('Review');
    expect(host.querySelector('[data-sf-recovery-saved-at]').getAttribute('datetime')).toBe('2026-08-13T12:00:00.000Z');
    // The button label is i18n'd (harness ta() echoes the key); the resume
    // phase itself is asserted via data-sf-recovery-phase-label above.
    expect(host.querySelector('[data-sf-restore-draft]').textContent).toContain('a11y.storyforge_ui_restore_and_resume_at');
  }, 20_000);

  it('keeps recovery actionable after Escape and confirms before deleting saved work', async () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(makeProject({ storyTitle: 'Keep This Story' })));
    await mountStoryForge();

    expect(await waitForSelector('[data-sf-restore-dialog]')).toBeTruthy();

    await act(async () => {
      window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await waitForWork();
    });

    const banner = host.querySelector('[data-sf-recovery-banner]');
    expect(banner).toBeTruthy();
    expect(banner.getAttribute('data-sf-recovery-title')).toBe('Keep This Story');
    expect(host.querySelector('[data-sf-banner-restore-draft]')).toBeTruthy();
    expect(host.querySelector('[data-sf-open-recovery-options]')).toBeTruthy();
    expect(localStorage.getItem(SAVE_KEY)).not.toBeNull();

    await click(host.querySelector('[data-sf-open-recovery-options]'));
    await click(host.querySelector('[data-sf-request-discard-draft]'));
    expect(host.querySelector('[data-sf-discard-draft-confirmation]')).toBeTruthy();
    expect(localStorage.getItem(SAVE_KEY)).not.toBeNull();

    await click(host.querySelector('[data-sf-cancel-discard-draft]'));
    expect(host.querySelector('[data-sf-discard-draft-confirmation]')).toBeNull();
    expect(host.querySelector('[data-sf-restore-dialog]')).toBeTruthy();
    expect(localStorage.getItem(SAVE_KEY)).not.toBeNull();

    await click(host.querySelector('[data-sf-request-discard-draft]'));
    await click(host.querySelector('[data-sf-confirm-discard-draft]'));
    expect(host.querySelector('[data-sf-discard-draft-confirmation]')).toBeNull();
    expect(host.querySelector('[data-sf-recovery-banner]')).toBeNull();
    expect(localStorage.getItem(SAVE_KEY)).toBeNull();
  }, 20_000);
});

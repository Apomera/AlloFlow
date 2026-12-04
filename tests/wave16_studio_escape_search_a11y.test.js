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
let ClassroomImagePicker;
let LargeFileTranscriptionModal;
let LiveSharePanel;
let LearningHubModal;
let root;
let host;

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
  act = React.act || require(resolve(modulesDir, 'react-dom/test-utils')).act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;

  loadAlloModule('alt_text_module.js');
  loadAlloModule('large_file_module.js');
  loadAlloModule('live_share_module.js');
  loadAlloModule('view_learning_hub_modal_module.js');

  ClassroomImagePicker = window.AlloModules.ClassroomImagePicker;
  LargeFileTranscriptionModal = window.AlloModules.LargeFileTranscriptionModal;
  LiveSharePanel = window.AlloModules.LiveSharePanel;
  LearningHubModal = window.AlloModules.LearningHubModal.LearningHubModal;
});

afterEach(async () => {
  if (root) {
    await act(async () => root.unmount());
    root = null;
  }
  host?.remove();
  host = null;
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '' };
  localStorage.clear();
  vi.restoreAllMocks();
});

async function mountEl(el) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  await act(async () => {
    root.render(el);
    await Promise.resolve();
  });
}

describe('Wave 16: Studio modal Escape-trap guards, search ergonomics & opener isolation', () => {
  it('ClassroomImagePicker: Escape clears non-empty search & prevents default, ignores IME, Clear button restores focus', async () => {
    await mountEl(React.createElement(ClassroomImagePicker, {
      idPrefix: 'wave16-picker',
      initialQuery: '',
      sources: ['symbols'],
      onChoose: () => {},
      t: () => '',
    }));

    const input = host.querySelector('#wave16-picker-query');
    expect(input).toBeTruthy();
    expect(host.querySelector('[data-classroom-image-search-clear]')).toBeNull();

    await act(async () => {
      input.focus();
      setInputValue(input, 'volcano');
    });
    expect(input.value).toBe('volcano');

    // IME composition Escape must not clear
    await act(async () => {
      pressKey(input, { key: 'Escape', isComposing: true });
    });
    expect(input.value).toBe('volcano');

    // Real Escape clears and marks defaultPrevented so enclosing modals stay open
    let escEvt;
    await act(async () => {
      escEvt = pressKey(input, { key: 'Escape' });
    });
    expect(input.value).toBe('');
    expect(escEvt.defaultPrevented).toBe(true);

    // Clear button clears and restores focus
    await act(async () => {
      setInputValue(input, 'glacier');
    });
    const clearBtn = host.querySelector('[data-classroom-image-search-clear]');
    expect(clearBtn).toBeTruthy();
    expect(clearBtn.className).toContain('min-h-11');
    await act(async () => {
      clearBtn.click();
    });
    expect(input.value).toBe('');
    expect(document.activeElement).toBe(input);
  });

  it('LargeFileTranscriptionModal: respects event.defaultPrevented on Escape before closing', async () => {
    const onClose = vi.fn();
    await mountEl(React.createElement(LargeFileTranscriptionModal, {
      isOpen: true,
      file: { name: 'lecture.mp3', size: 24 * 1024 * 1024, type: 'audio/mpeg' },
      isProcessing: false,
      progress: 0,
      totalChunks: 2,
      onStart: () => {},
      onCancel: onClose,
      onClose,
      t: () => null,
    }));

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();

    // Pre-prevented Escape (e.g., from a nested control) must NOT close the modal
    const preventedEvt = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    preventedEvt.preventDefault();
    await act(async () => {
      document.dispatchEvent(preventedEvt);
    });
    expect(onClose).not.toHaveBeenCalled();

    // Unprevented Escape closes cleanly
    await act(async () => {
      pressKey(dialog, { key: 'Escape' });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('LiveSharePanel: ignores IME composing, modifier, and defaultPrevented Escape events before closing', async () => {
    const onClose = vi.fn();
    await mountEl(React.createElement(LiveSharePanel, {
      isOpen: true,
      onClose,
      lessonBundle: { title: 'Test Lesson', resources: [] },
      t: () => '',
    }));

    await act(async () => {
      pressKey(window, { key: 'Escape', isComposing: true });
      pressKey(window, { key: 'Escape', ctrlKey: true });
      const prev = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      prev.preventDefault();
      window.dispatchEvent(prev);
    });
    expect(onClose).not.toHaveBeenCalled();

    await act(async () => {
      pressKey(window, { key: 'Escape' });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('LearningHubModal: Text Inquiry Studio popup severs popup.opener = null after window.open', async () => {
    const fakePopup = { opener: window, closed: false };
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(fakePopup);
    const setShow = vi.fn();
    const noop = vi.fn();

    await mountEl(React.createElement(LearningHubModal, {
      setIsAlloHavenOpen: noop,
      setIsLinguaPracticeOpen: noop,
      setIsOpenGrooveOpen: noop,
      setIsReadingLibraryOpen: noop,
      setIsTestPrepHubOpen: noop,
      setIsTimelineStudioOpen: noop,
      setSelHubTab: noop,
      setShowLearningHub: setShow,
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
    }));

    const launchBtn = host.querySelector('[data-hub-id="text-inquiry"] [data-hub-launch="true"]');
    expect(launchBtn).toBeTruthy();
    await act(async () => {
      launchBtn.click();
    });
    expect(openSpy).toHaveBeenCalled();
    expect(fakePopup.opener).toBeNull();
    expect(setShow).toHaveBeenCalledWith(false);
  });

  it('Compiled Wave 16 modules ship Escape defaultPrevented guards, IME-safe search clear, and opener isolation', () => {
    const liveShare = fs.readFileSync('live_share_module.js', 'utf8');
    expect(liveShare).toContain('ev.defaultPrevented');
    expect(liveShare).toContain('data-live-share-roster-filter-clear');
    expect(liveShare).toMatch(/['"]Escape['"]\s*&&\s*rosterFilter/);

    const teacher = fs.readFileSync('teacher_module.js', 'utf8');
    expect(teacher).toMatch(/roster-student-search[\s\S]{0,600}Escape[\s\S]{0,300}setRosterStudentQuery\(['"]{2}\)/);

    const edEval = fs.readFileSync('educator_evaluation_module.js', 'utf8');
    expect(edEval).toContain('data-ae-staff-search-clear');
    expect(edEval).toMatch(/worklistFilters\.query[\s\S]{0,450}Escape/);
    expect(edEval).toMatch(/event\.defaultPrevented\s*\|\|\s*event\.nativeEvent/);

    const researchHub = fs.readFileSync('research_hub_module.js', 'utf8');
    const rhDefaultPrev = researchHub.match(/if\s*\(\s*event\.defaultPrevented\s*\)\s*return;/g) || [];
    expect(rhDefaultPrev.length).toBeGreaterThanOrEqual(3);

    const storyForge = fs.readFileSync('story_forge_module.js', 'utf8');
    expect(storyForge).toMatch(/e\.key\s*===\s*['"]Escape['"]\s*&&\s*isOpen\s*&&\s*!e\.defaultPrevented/);

    const quickstart = fs.readFileSync('quickstart_module.js', 'utf8');
    expect(quickstart).toMatch(/if\s*\(\s*event\.defaultPrevented\s*\)\s*return;[\s\S]{0,200}data-allo-reading-settings/);

    const glossary = fs.readFileSync('view_glossary_module.js', 'utf8');
    expect(glossary).toMatch(/setOfflineResults\(\[\]\)[\s\S]{0,120}Escape|Escape[\s\S]{0,350}setOfflineResults\(\[\]\)/);
    expect(glossary).toMatch(/Escape[\s\S]{0,350}setResults\(\[\]\)/);

    const memoryAid = fs.readFileSync('memory_aid_module.js', 'utf8');
    expect(memoryAid).toMatch(/data-memory-aid-target-filter[\s\S]{0,500}Escape[\s\S]{0,300}setTargetFilter\(['"]{2}\)/);

    const allobot = fs.readFileSync('allobot_module.js', 'utf8');
    expect(allobot).toMatch(/!e\.defaultPrevented\s*&&\s*!e\.isComposing/);

    const learningHub = fs.readFileSync('view_learning_hub_modal_module.js', 'utf8');
    expect(learningHub).toContain('popup.opener = null');
  });
});

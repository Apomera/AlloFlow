// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
if (!MODULES_DIR) throw new Error('wave22_core_ui_aria_parity: no vendored React found');

const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const testUtils = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));
const act = typeof React.act === 'function' ? React.act : testUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const ALL_12_MODULES = [
  'question_board_view_module.js',
  'sensitive_workspace_module.js',
  'studio_response_module.js',
  'behavior_lens_learning_module.js',
  'item_correction_module.js',
  'view_pdf_validator_module.js',
  'mailbox_live_module.js',
  'prim3d_module.js',
  'video_studio_host_bridge_module.js',
  'view_voice_commands_module.js',
  'image_asset_editor_module.js',
  'view_image_module.js',
];

const TINY_PNG_DATA_URL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

const ctxStub = new Proxy({
  createLinearGradient: () => ({ addColorStop() {} }),
  measureText: () => ({ width: 0 }),
  getImageData: () => ({ data: new Uint8ClampedArray(4) }),
}, { get: (target, key) => target[key] || (() => ctxStub) });

if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function () { return ctxStub; };
}
if (!window.matchMedia) {
  window.matchMedia = () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  });
}

function mountNode(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => { root.render(element); });
  return {
    container,
    rerender(nextEl) { act(() => { root.render(nextEl); }); },
    unmount() {
      act(() => { root.unmount(); });
      container.remove();
    },
  };
}

function runScript(relPath) {
  const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function(src)();
  return src;
}

function assertWcagStyle(styleId) {
  const st = document.getElementById(styleId);
  expect(st, `Expected style element #${styleId}`).toBeTruthy();
  expect(st.textContent).toContain('@media (prefers-reduced-motion: reduce)');
  expect(st.textContent).toContain('@media (forced-colors: active)');
  expect(st.textContent).toContain(':focus-visible');
  expect(st.textContent).toContain('Highlight');
  return st;
}

function assertPoliteLiveRegion(el, expectedTextFragment) {
  expect(el).toBeTruthy();
  expect(el.getAttribute('role')).toBe('status');
  expect(el.getAttribute('aria-live')).toBe('polite');
  expect(el.getAttribute('aria-atomic')).toBe('true');
  if (expectedTextFragment) {
    expect(el.textContent).toContain(expectedTextFragment);
  }
}

describe('Wave 22: 12 Core Interactive UI Modules WCAG 2.2 AA & Polite ARIA Live Parity', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
    window.React = React;
    globalThis.React = React;
    window.AlloModules = {};
    window.AlloIcons = new Proxy({}, {
      get: () => () => React.createElement('span', { 'aria-hidden': 'true' }),
    });
    delete window.announceToSR;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete window.announceToSR;
  });

  it.each(ALL_12_MODULES)('P1. %s parses cleanly, byte-matches public mirror, and declares all 4 WCAG/ARIA tokens', (relPath) => {
    const rootBuf = fs.readFileSync(path.join(ROOT, relPath));
    const pubBuf = fs.readFileSync(path.join(PUBLIC_ROOT, relPath));
    expect(Buffer.compare(rootBuf, pubBuf), `Mirror drift on ${relPath}`).toBe(0);
    const src = rootBuf.toString('utf8');
    expect(() => new vm.Script(src, { filename: relPath })).not.toThrow();
    expect(src).toContain('prefers-reduced-motion');
    expect(src).toMatch(/forced-colors\s*:\s*active/);
    expect(src).toContain(':focus-visible');
    expect(src).toContain('aria-live');
    expect(src).toContain('polite');
  });

  it('P2. All 4 JSX-paired modules stay 100% build-coherent with their *_source.jsx files (0 drift)', () => {
    const out = execFileSync(process.execPath, ['-e', `
      const fs = require('fs');
      const esbuild = require('esbuild');
      const babel = require('@babel/core');
      const fw = require('./_build_first_wave_view_modules.js');
      const checks = {};
      const vshBuilt = fw.buildFirstWaveModule('VideoStudioHostBridgeView', fs.readFileSync('video_studio_host_bridge_source.jsx', 'utf8'));
      checks.video_studio_host_bridge = vshBuilt === fs.readFileSync('video_studio_host_bridge_module.js', 'utf8');
      const vvcBuilt = esbuild.transformSync(fs.readFileSync('view_voice_commands_source.jsx', 'utf8'), { loader: 'jsx', minify: true, target: 'es2020', charset: 'utf8', legalComments: 'inline' }).code;
      checks.view_voice_commands = vvcBuilt === fs.readFileSync('view_voice_commands_module.js', 'utf8');
      const iaeCompiled = esbuild.transformSync('/* global React */\\n' + fs.readFileSync('image_asset_editor_source.jsx', 'utf8') + '\\n' + fs.readFileSync('resource_image_controls_source.jsx', 'utf8'), { loader: 'jsx', format: 'esm', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', target: 'es2020' }).code.replace(/\\/\\*.*global.*\\*\\/\\n/g, '').trim();
      checks.image_asset_editor = fs.readFileSync('image_asset_editor_module.js', 'utf8').includes(iaeCompiled);
      const viRes = babel.transformSync(fs.readFileSync('view_image_source.jsx', 'utf8'), { plugins: [['@babel/plugin-transform-react-jsx', { useBuiltIns: false }]], babelrc: false, configFile: false, parserOpts: { sourceType: 'script', plugins: ['jsx'] }, generatorOpts: { jsescOption: { minimal: true } } }).code;
      checks.view_image = fs.readFileSync('view_image_module.js', 'utf8').includes(viRes);
      process.stdout.write(JSON.stringify(checks));
    `], { cwd: ROOT, encoding: 'utf8' });
    const checks = JSON.parse(out);
    expect(checks).toEqual({
      video_studio_host_bridge: true,
      view_voice_commands: true,
      image_asset_editor: true,
      view_image: true,
    });
  });

  it('M1. question_board_view_module.js injects WCAG CSS and announces student post and teacher review/answer actions politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('question_board_view_module.js');
    assertWcagStyle('allo-question-board-view-a11y-css');

    const { QuestionBoardStudent, QuestionBoardTeacher } = window.AlloModules.QuestionBoardView;
    const contract = {
      LIMITS: { ITEM_CHARS: 280, DOC_BYTES: 85 * 1024 },
      isExpired: () => false,
      estimateBoardBytes: () => 500,
      visibleItemsFor: (_actor, board) => board.items,
    };
    const board = {
      config: { prompt: 'Why do volcanoes erupt?', itemsPerStudent: 3, minParticipants: 2, boardCap: 50, revealPolicy: 'teacher_review' },
      items: [
        { id: 'q1', uid: 's1', displayName: 'Alex', text: 'How hot is magma?', status: 'held', answered: false },
        { id: 'q2', uid: 's2', displayName: 'Sam', text: 'Where are tectonic plates?', status: 'approved', answered: false },
      ],
    };

    const onPost = vi.fn();
    const sMount = mountNode(React.createElement(QuestionBoardStudent, {
      contract,
      board,
      actor: { role: 'student', uid: 's3' },
      draft: 'What causes ash clouds?',
      onPost,
    }));
    try {
      const counts = sMount.container.querySelector('[role="status"][aria-live="polite"]');
      assertPoliteLiveRegion(counts, 'open');
      const postBtn = Array.from(sMount.container.querySelectorAll('button')).find((b) => /Add my question/i.test(b.textContent || ''));
      act(() => { postBtn.click(); });
      expect(onPost).toHaveBeenCalledWith('What causes ash clouds?');
      assertPoliteLiveRegion(document.getElementById('allo-question-board-status'), 'Question added');
      expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('Question added'));
    } finally {
      sMount.unmount();
    }

    const onApprove = vi.fn();
    const onToggleAnswered = vi.fn();
    const tMount = mountNode(React.createElement(QuestionBoardTeacher, {
      contract,
      board,
      actor: { role: 'host', uid: 't1' },
      onApprove,
      onToggleAnswered,
    }));
    try {
      const approveBtn = Array.from(tMount.container.querySelectorAll('button')).find((b) => /Show to class/i.test(b.textContent || ''));
      act(() => { approveBtn.click(); });
      expect(onApprove).toHaveBeenCalled();
      assertPoliteLiveRegion(document.getElementById('allo-question-board-status'), 'shown to class');

      const ansBtn = Array.from(tMount.container.querySelectorAll('button')).find((b) => /Mark answered/i.test(b.textContent || ''));
      act(() => { ansBtn.click(); });
      expect(onToggleAnswered).toHaveBeenCalled();
      assertPoliteLiveRegion(document.getElementById('allo-question-board-status'), 'marked answered');
    } finally {
      tMount.unmount();
    }
  });

  it('M2. sensitive_workspace_module.js injects WCAG CSS and announces privacy/lock status politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('sensitive_workspace_module.js');
    assertWcagStyle('allo-sensitive-workspace-a11y-css');

    const { Indicator } = window.AlloModules.SensitiveWorkspace;
    let phase = 'ready';
    const listeners = new Set();
    const mockService = {
      getStatus: () => ({ phase, activeViews: 0, error: '' }),
      subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
      lock: vi.fn(async () => { phase = 'locked'; listeners.forEach((fn) => fn()); }),
    };

    const m = mountNode(React.createElement(Indicator, { React, service: mockService }));
    try {
      const statusEl = m.container.querySelector('[role="status"][aria-live="polite"]');
      assertPoliteLiveRegion(statusEl, 'Protected records are unlocked');
      const lockBtn = m.container.querySelector('button');
      act(() => { lockBtn.click(); });
      expect(mockService.lock).toHaveBeenCalledWith('manual');
      assertPoliteLiveRegion(document.getElementById('allo-sensitive-workspace-status'), 'Locking protected records');
      expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('Locking protected records'));
    } finally {
      m.unmount();
    }
  });

  it('M3. studio_response_module.js injects WCAG CSS and updates polite aria-live status on preview toggle and conflict actions', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('studio_response_module.js');
    assertWcagStyle('allo-studio-response-a11y-css');

    const { Boundary, WorkConflict } = window.AlloModules.StudioResponse;
    const DummyView = () => React.createElement('div', { 'data-dummy-view': '1' }, 'View');
    const resource = { id: 'r1', type: 'note-taking', title: 'Cell Notes', data: { templateType: 'cornell-notes', notes: [] } };

    const m = mountNode(React.createElement(Boundary, {
      View: DummyView,
      generatedContent: resource,
      isTeacherMode: true,
      studentWorkStatus: 'saved',
    }));
    try {
      const modeStatus = m.container.querySelector('[data-studio-response-ui="mode"] [role="status"][aria-live="polite"]');
      assertPoliteLiveRegion(modeStatus, 'Teacher authoring');
      const previewBtn = Array.from(m.container.querySelectorAll('button')).find((b) => /Preview as student/i.test(b.textContent || ''));
      act(() => { previewBtn.click(); });
      assertPoliteLiveRegion(document.getElementById('allo-studio-response-status'), 'Preview work is temporary');
      expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('Preview work is temporary'));
    } finally {
      m.unmount();
    }

    const onResolve = vi.fn();
    const cm = mountNode(React.createElement(WorkConflict, {
      conflict: { reason: 'conflict', conflicts: [{ path: 'r1.summary', mine: 'My draft', saved: 'Saved draft' }] },
      status: 'idle',
      onResolve,
      resource,
    }));
    try {
      const keepMineBtn = Array.from(cm.container.querySelectorAll('button')).find((b) => /Keep my changes/i.test(b.textContent || ''));
      act(() => { keepMineBtn.click(); });
      expect(onResolve).toHaveBeenCalledWith('mine');
      assertPoliteLiveRegion(document.getElementById('allo-studio-response-status'), 'Keep my changes');
    } finally {
      cm.unmount();
    }
  });

  it('M4. behavior_lens_learning_module.js injects WCAG CSS and announces glossary filter and quiz feedback politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('behavior_lens_learning_module.js');
    assertWcagStyle('allo-behavior-lens-learning-a11y-css');

    const { ABAGlossary, FunctionQuiz } = window.AlloModules.BehaviorLensLearning;
    const gm = mountNode(React.createElement(ABAGlossary, { t: (_k, fb) => fb || '' }));
    try {
      const countStatus = gm.container.querySelector('[role="status"][aria-live="polite"]');
      assertPoliteLiveRegion(countStatus, 'terms');
    } finally {
      gm.unmount();
    }

    const qm = mountNode(React.createElement(FunctionQuiz, { t: (_k, fb) => fb || '' }));
    try {
      const attBtn = Array.from(qm.container.querySelectorAll('button')).find((b) => (b.textContent || '').trim() === 'Attention');
      expect(attBtn).toBeTruthy();
      act(() => { attBtn.click(); });
      const feedback = qm.container.querySelector('[role="status"][aria-live="polite"]');
      assertPoliteLiveRegion(feedback, 'Correct!');
      assertPoliteLiveRegion(document.getElementById('allo-behavior-lens-learning-status'), 'Correct!');
      expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('Correct!'));
    } finally {
      qm.unmount();
    }
  });

  it('M5. item_correction_module.js injects WCAG CSS and announces modal open, kind change, and submission politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('item_correction_module.js');
    assertWcagStyle('allo-ic-a11y-style');

    const IC = window.AlloModules.ItemCorrection;
    IC.openFor({ packId: 'p1', packTitle: 'Sample Pack', itemId: 'i1', prompt: 'What is 2+2?' });
    try {
      assertPoliteLiveRegion(document.getElementById('allo-ic-live'), 'Suggest a correction dialog opened');
      assertPoliteLiveRegion(document.getElementById('allo-ic-status'), 'Suggest a correction dialog opened');
      expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('Suggest a correction dialog opened'));

      const sel = document.getElementById('allo-ic-kind');
      sel.value = 'typo';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      assertPoliteLiveRegion(document.getElementById('allo-ic-live'), 'Typo, formatting, or accessibility issue');
    } finally {
      IC.closeModal();
    }
  });

  it('M6. view_pdf_validator_module.js injects WCAG CSS (PRM, FC, FV) and announces PDF validation results politely', async () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    window.PDFLib = { PDFDocument: {}, PDFName: {}, PDFRef: {} };
    runScript('view_pdf_validator_module.js');
    assertWcagStyle('allo-pdf-validator-a11y-css');

    const res = await window.AlloModules.PdfValidator.validateExportedPdfBytes(new Uint8Array(0));
    expect(res.summary.overall).toBe('ERROR');
    assertPoliteLiveRegion(document.getElementById('allo-pdf-validator-status'), 'PDF accessibility validation error');
    expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('PDF accessibility validation error'));
    delete window.PDFLib;
  });

  it('M7. mailbox_live_module.js injects WCAG CSS (PRM, FC, FV) and announces live mailbox events politely', async () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('mailbox_live_module.js');
    assertWcagStyle('allo-mailbox-live-a11y-css');

    const addToast = vi.fn();
    const setMbStudent = vi.fn();
    await window.AlloModules.MailboxLive.applyDownPayload({ addToast, t: () => '', setMbStudent }, { kind: 'packdone', count: 4 });
    assertPoliteLiveRegion(document.getElementById('allo-mailbox-live-status'), '4 resources');
    expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('4 resources'));

    await window.AlloModules.MailboxLive.applyDownPayload({ addToast, t: () => '', setMbStudent }, { kind: 'end' });
    assertPoliteLiveRegion(document.getElementById('allo-mailbox-live-status'), 'teacher ended this live session');
  });

  it('M8. prim3d_module.js injects WCAG CSS (PRM, FC, FV) and announces 3D profile edits politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('prim3d_module.js');
    assertWcagStyle('allo-prim3d-a11y-css');

    const onCommit = vi.fn();
    const part = { shape: 'lathe', profile: [[0.4, 0], [0.6, 0.5], [0.5, 1]] };
    const el = window.AlloModules.Prim3D.renderProfilePad(React, {
      part,
      selectedPoint: 0,
      onSelectPoint: vi.fn(),
      onCommit,
    });
    const m = mountNode(el);
    try {
      const inlineLive = m.container.querySelector('[data-prim3d-live="true"]');
      assertPoliteLiveRegion(inlineLive, 'Lathe profile with 3 points');

      const addBtn = Array.from(m.container.querySelectorAll('button')).find((b) => /\+ Point/.test(b.textContent || ''));
      act(() => { addBtn.click(); });
      expect(onCommit).toHaveBeenCalled();
      assertPoliteLiveRegion(document.getElementById('allo-prim3d-status'), 'Added shape point');
      expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('Added shape point'));
    } finally {
      m.unmount();
    }
  });

  it('M9. video_studio_host_bridge_module.js injects WCAG CSS (PRM, FC, FV) and announces bridge actions politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('video_studio_host_bridge_module.js');
    assertWcagStyle('allo-video-studio-host-bridge-a11y-css');

    let capturedProps = null;
    const MockVideoStudio = (p) => { capturedProps = p; return React.createElement('div', { 'data-video-studio-host-bridge': 'true' }, 'Studio'); };
    const MockGate = ({ children }) => children(MockVideoStudio);
    const m = mountNode(React.createElement(window.AlloModules.VideoStudioHostBridgeView, {
      CDNModuleGate: MockGate,
      isVideoStudioOpen: true,
      setIsVideoStudioOpen: vi.fn(),
      addToast: vi.fn(),
      setHistory: vi.fn(),
      setInputText: vi.fn(),
      setSourceTopic: vi.fn(),
      setGeneratedContent: vi.fn(),
      setActiveSidebarTab: vi.fn(),
      setExpandedTools: vi.fn(),
      setActiveView: vi.fn(),
      t: (k) => k,
    }));
    try {
      expect(capturedProps).toBeTruthy();
      capturedProps.onSendTranscriptToFlow({ title: 'Photosynthesis', text: 'Plants use sunlight.' });
      assertPoliteLiveRegion(document.getElementById('allo-video-studio-host-status'), 'Transcript sent to Source');
      expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('Transcript sent to Source'));

      capturedProps.onSendVideoRefToFlow({ type: 'videoRef', title: 'Lab Demo', durationSec: 42 });
      assertPoliteLiveRegion(document.getElementById('allo-video-studio-host-status'), 'Video reference added: Lab Demo');
    } finally {
      m.unmount();
    }
  });

  it('M10. view_voice_commands_module.js injects WCAG CSS (PRM, FC, FV) and renders polite aria-live dock and review strip', () => {
    runScript('view_voice_commands_module.js');
    assertWcagStyle('allo-voice-commands-a11y-css');

    const m = mountNode(React.createElement(window.AlloModules.VoiceCommandsView, {
      showVoiceHelpModal: false,
      setShowVoiceHelpModal: vi.fn(),
      screenActions: ['Read dialog'],
      handleVoiceQuickCommand: vi.fn(),
      reviewKind: 'confirm',
      showDock: true,
      voiceInterimText: '',
      alloVoiceSessionStatus: { state: 'listening' },
      disableAnimations: false,
      lastVoiceNarration: 'Listening for voice command.',
      hasSelectedMode: true,
      t: () => '',
      stopVoice: vi.fn(),
    }));
    try {
      const liveNodes = m.container.querySelectorAll('[role="status"][aria-live="polite"]');
      expect(liveNodes.length).toBeGreaterThanOrEqual(2);
    } finally {
      m.unmount();
    }
  });

  it('M11. image_asset_editor_module.js injects WCAG CSS and announces framing/focus/reset/cancel actions politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('image_asset_editor_module.js');
    assertWcagStyle('allo-image-asset-editor-a11y-css');

    const onCancel = vi.fn();
    const m = mountNode(React.createElement(window.AlloModules.ImageAssetEditor, {
      sourceDataUrl: TINY_PNG_DATA_URL,
      sourceName: 'cell.png',
      onCancel,
    }));
    try {
      const liveEl = m.container.querySelector('[data-image-asset-live="true"]');
      assertPoliteLiveRegion(liveEl);

      const radios = m.container.querySelectorAll('input[type="radio"]');
      expect(radios.length).toBe(2);
      act(() => { radios[1].click(); });
      assertPoliteLiveRegion(liveEl, 'crop to frame');
      assertPoliteLiveRegion(document.getElementById('allo-image-asset-editor-status'), 'crop to frame');
      expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('crop to frame'));

      const topBtn = Array.from(m.container.querySelectorAll('button')).find((b) => (b.textContent || '').trim() === 'Top');
      expect(topBtn).toBeTruthy();
      act(() => { topBtn.click(); });
      assertPoliteLiveRegion(liveEl, 'Image focus set to Top');

      const resetBtn = Array.from(m.container.querySelectorAll('button')).find((b) => /Center and reset zoom/i.test(b.textContent || ''));
      act(() => { resetBtn.click(); });
      assertPoliteLiveRegion(liveEl, 'centered and zoom reset');
    } finally {
      m.unmount();
    }
  });

  it('M12. view_image_module.js injects WCAG CSS and announces description toggle, alt-text edits, and picture search politely', () => {
    const srSpy = vi.fn();
    window.announceToSR = srSpy;
    runScript('view_image_module.js');
    assertWcagStyle('allo-image-view-a11y-css');

    const ImageView = window.AlloModules.ImageView;
    const baseItem = {
      id: 'img-1',
      type: 'image',
      data: {
        imageUrl: TINY_PNG_DATA_URL,
        altText: 'A diagram of a plant cell showing chloroplasts.',
        altSource: 'author',
        decorative: false,
      },
    };

    // Learner mode: toggle description visibility
    const learnerMount = mountNode(React.createElement(ImageView, {
      generatedContent: baseItem,
      isTeacherMode: false,
      leveledTextLanguage: 'English',
      t: () => '',
    }));
    try {
      const liveEl = learnerMount.container.querySelector('[data-image-view-live="true"]');
      assertPoliteLiveRegion(liveEl);
      const toggleBtn = learnerMount.container.querySelector('[data-visual-description-toggle]');
      expect(toggleBtn).toBeTruthy();
      act(() => { toggleBtn.click(); });
      assertPoliteLiveRegion(liveEl, 'Image description shown');
      assertPoliteLiveRegion(document.getElementById('allo-image-view-status'), 'Image description shown');
      expect(srSpy).toHaveBeenCalledWith(expect.stringContaining('Image description shown'));
    } finally {
      learnerMount.unmount();
    }

    // Teacher mode: open Find panel & toggle decorative checkbox
    const onUpdateResource = vi.fn();
    const teacherMount = mountNode(React.createElement(ImageView, {
      generatedContent: baseItem,
      isTeacherMode: true,
      leveledTextLanguage: 'English',
      onUpdateResource,
      t: () => '',
    }));
    try {
      const findBtn = Array.from(teacherMount.container.querySelectorAll('button')).find((b) => /Find/i.test(b.textContent || ''));
      expect(findBtn).toBeTruthy();
      act(() => { findBtn.click(); });
      assertPoliteLiveRegion(document.getElementById('allo-image-view-status'), 'Picture search opened');

      const decCheckbox = teacherMount.container.querySelector('input[type="checkbox"]');
      expect(decCheckbox).toBeTruthy();
      act(() => { decCheckbox.click(); });
      expect(onUpdateResource).toHaveBeenCalled();
      assertPoliteLiveRegion(document.getElementById('allo-image-view-status'), 'decorative');
    } finally {
      teacherMount.unmount();
    }
  });
});

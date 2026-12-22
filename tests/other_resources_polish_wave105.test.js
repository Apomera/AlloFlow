import { afterEach, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const ReactDOMClient = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;
const acorn = require('acorn');
const axe = require('axe-core');
const viewManifest = require('../remediation_modules/view_manifest.cjs');

const ROOT = process.cwd();
const MIRRORS = presentCopies([
  '',
  path.join('desktop', 'web-app', 'public'),
  path.join('desktop', 'web-app', 'build'),
  path.join('desktop', 'app-build'),
]);

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertFourWayParity(filename) {
  const hashes = MIRRORS.map((dir) => sha256(path.join(ROOT, dir, filename)));
  expect(new Set(hashes).size).toBe(1);
}

function countTypeProps(arg) {
  if (!arg) return 0;
  if (arg.type === 'ObjectExpression') {
    return arg.properties.filter(
      (p) => p.type === 'Property' && ((p.key.name || p.key.value) === 'type'),
    ).length;
  }
  if (arg.type === 'CallExpression' && arg.callee && arg.callee.name === '_extends') {
    return arg.arguments.reduce((acc, a) => acc + countTypeProps(a), 0);
  }
  return 0;
}

function auditModuleAst(filename) {
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' });
  let reactBtnTotal = 0;
  let reactBtnUntyped = 0;
  let reactBtnDupType = 0;
  let rangeTotal = 0;
  let rangeWithValuetext = 0;

  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (
      node.type === 'CallExpression' &&
      node.callee &&
      node.callee.type === 'MemberExpression' &&
      node.callee.object &&
      node.callee.object.name === 'React' &&
      node.callee.property &&
      node.callee.property.name === 'createElement' &&
      node.arguments[0] &&
      node.arguments[0].type === 'Literal'
    ) {
      const tag = node.arguments[0].value;
      const props = node.arguments[1];
      if (tag === 'button') {
        reactBtnTotal += 1;
        const tc = countTypeProps(props);
        if (tc === 0) reactBtnUntyped += 1;
        if (tc > 1) reactBtnDupType += 1;
      } else if (tag === 'input' && props && props.type === 'ObjectExpression') {
        const isRange = props.properties.some(
          (p) => p.type === 'Property' && (p.key.name || p.key.value) === 'type' && p.value && p.value.type === 'Literal' && p.value.value === 'range',
        );
        if (isRange) {
          rangeTotal += 1;
          const hasValuetext = props.properties.some(
            (p) => p.type === 'Property' && (p.key.name || p.key.value) === 'aria-valuetext',
          );
          if (hasValuetext) rangeWithValuetext += 1;
        }
      }
    }
    for (const key of Object.keys(node)) {
      const val = node[key];
      if (Array.isArray(val)) val.forEach(walk);
      else if (val && typeof val.type === 'string') walk(val);
    }
  }
  walk(ast);
  return { code, reactBtnTotal, reactBtnUntyped, reactBtnDupType, rangeTotal, rangeWithValuetext };
}

function loadModule(filename) {
  globalThis.React = window.React = React;
  window.AlloIcons = window.AlloIcons || new Proxy({}, { get: () => () => null });
  window.AlloModules = window.AlloModules || {};
  const code = fs.readFileSync(path.join(ROOT, filename), 'utf8');
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'React', code)(window, document, React);
}

async function runAxe(node) {
  let violations = [];
  await act(async () => {
    const result = await axe.run(node, {
      iframes: false,
      rules: {
        'color-contrast': { enabled: false },
        region: { enabled: false },
      },
    });
    violations = result.violations;
  });
  return violations;
}

const activeRoots = [];

afterEach(async () => {
  while (activeRoots.length) {
    const { root, host } = activeRoots.pop();
    await act(async () => {
      root.unmount();
    });
    host.remove();
  }
  for (const id of [
    'allo-lesson-plan-a11y-css',
    'allo-project-settings-a11y-css',
  ]) {
    document.getElementById(id)?.remove();
  }
  if (window.__alloFocusTrapStack) window.__alloFocusTrapStack.length = 0;
  if (window.__alloScrollLockState) {
    window.__alloScrollLockState.count = 0;
    document.body.style.overflow = '';
  }
  localStorage.clear();
});

describe('Wave 105 polish — PdfAuditView, HeaderBar, LessonPlanView, ProjectSettingsView', () => {
  it('polishes view_pdf_audit_module.js with touch-action CSS, 8/8 slider aria-valuetext, modifier-safe Escape, manifest parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_pdf_audit_module.js');
    expect(viewManifest.checkViewPdfAuditSync(ROOT).inSync).toBe(true);
    const ast = auditModuleAst('view_pdf_audit_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(315);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeTotal).toBe(8);
    expect(ast.rangeWithValuetext).toBe(8);
    expect(ast.code).toMatch(/touch-action\s*:\s*manipulation/);
    expect(ast.code).toMatch(/@media\s*\(\s*forced-colors\s*:\s*active\s*\)/);
    expect(ast.code).toMatch(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/);

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_pdf_audit_module.js');
      const PdfAuditView = window.AlloModules.PdfAuditView;
      const closeAudit = vi.fn();
      const toggleHelp = vi.fn();
      const baseProps = {
        onTogglePdfHelp: toggleHelp,
        pdfHelpActive: false,
        t: () => '',
        theme: 'light',
        pdfAuditResult: { _choosing: true },
        pdfAuditLoading: false,
        pdfFixLoading: false,
        pdfFixStep: '',
        pdfBatchMode: false,
        pdfBatchProcessing: false,
        pdfBatchStep: '',
        pdfBatchQueue: [],
        pdfAuditorCount: 5,
        pdfTargetScore: 95,
        pdfAutoFixPasses: 8,
        pdfPolishPasses: 2,
        pdfPreviewFontSize: 16,
        pdfAutoContinue: true,
        pdfAutoSaveProject: false,
        pdfWebMode: false,
        agentActivityLog: [],
        extractedImagesList: [],
        liveChunkStream: [],
        insertBlockOpenCats: {},
        insertBlockRecent: [],
        _closePdfAuditModal: closeAudit,
        safeCloseAudit: closeAudit,
        pdfFixModeRef: { current: 'auto' },
        pdfFixResultRef: { current: null },
        pdfPreviewRef: { current: null },
        exportPreviewRef: { current: null },
        insertBlockPickerRef: { current: null },
        selectedPreviewImgRef: { current: null },
        pdfAutoContinueAbortCtrlRef: { current: null },
        pdfAutoContinueAbortRef: { current: false },
      };
      const proxyProps = new Proxy(baseProps, {
        get: (o, k) => (k in o ? o[k] : typeof k !== 'string' ? undefined : /^(set|handle|on|run|add|safe|_)/.test(k) ? () => {} : undefined),
      });

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(PdfAuditView, proxyProps));
      });

      const dialog = host.querySelector('[role="dialog"]');
      expect(dialog).toBeTruthy();
      const help = dialog.querySelector('.pdf-workspace-window-actions .pdf-workspace-help');
      expect(help?.getAttribute('aria-label')).toBe('Help mode');
      expect(help?.getAttribute('aria-pressed')).toBe('false');
      await act(async () => { help.click(); });
      expect(toggleHelp).toHaveBeenCalledTimes(1);
      const exitHelp = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      exitHelp.preventDefault(); // The host's capture handler already consumed Escape.
      await act(async () => { help.dispatchEvent(exitHelp); });
      expect(closeAudit).not.toHaveBeenCalled();
      const styleText = Array.from(host.querySelectorAll('style')).map((s) => s.textContent).join('\n');
      expect(styleText).toMatch(/touch-action\s*:\s*manipulation/);
      expect(styleText).toMatch(/@media\s*\(\s*forced-colors\s*:\s*active\s*\)/);
      expect(styleText).toMatch(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/);

      // Verify settings sliders expose descriptive aria-valuetext
      const passesSlider = host.querySelector('[data-help-key="pdf_audit_view_audit_passes_slider"]');
      const scoreSlider = host.querySelector('[data-help-key="pdf_audit_view_target_score_slider"]');
      const fixSlider = host.querySelector('[data-help-key="pdf_audit_view_max_fix_passes_slider"]');
      const polishSlider = host.querySelector('[data-help-key="pdf_audit_view_polish_passes_slider"]');
      expect(passesSlider?.getAttribute('aria-valuetext')).toBe('5 (Standard effort)');
      expect(scoreSlider?.getAttribute('aria-valuetext')).toBe('95%');
      expect(fixSlider?.getAttribute('aria-valuetext')).toBe('8 (Thorough)');
      expect(polishSlider?.getAttribute('aria-valuetext')).toBe('2 (Extra polish)');

      // Ctrl+Escape must NOT dismiss the audit modal
      await act(async () => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(closeAudit).not.toHaveBeenCalled();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      // Plain Escape dismisses
      await act(async () => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(closeAudit).toHaveBeenCalledTimes(1);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_header_module.js with scoped touch-action/forced-colors/reduced-motion CSS, 5/5 slider aria-valuetext, modifier-safe arrow guard, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_header_module.js');
    const ast = auditModuleAst('view_header_module.js');
    // 97 since the export menu's Worksheet/HTML/Slides buttons merged into the one Document Builder entry.
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(97);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.rangeTotal).toBe(5);
    expect(ast.rangeWithValuetext).toBe(5);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      window.AlloRoleContext = React.createContext({});
      window.AlloActiveViewContext = React.createContext({ activeView: 'simplified' });
      const setReadingTheme = vi.fn();
      window.AlloThemeContext = React.createContext({
        theme: 'light',
        colorOverlay: 'none',
        baseFontSize: 18,
        lineHeight: 1.5,
        letterSpacing: 0.04,
        selectedFont: 'sans',
        readingTheme: 'default',
        setReadingTheme,
      });
      loadModule('view_header_module.js');
      const { HeaderBar } = window.AlloModules.HeaderBar;
      localStorage.setItem('allo_header_collapsed', 'false');

      const base = {
        t: (key) => ({
          'common.main_application_header': 'AlloFlow application header',
          'header.app_name': 'AlloFlow',
          'settings.text.header': 'Text Settings',
          'settings.text.font_family': 'Font family',
          'settings.text.size': 'Text size',
          'settings.text.line_height': 'Line height',
          'settings.text.spacing': 'Letter spacing',
          'settings.voice.header': 'Voice & Audio Settings',
          'header.voice_speed': 'Speed',
          'header.voice_volume': 'Volume',
        }[key] || key),
        APP_CONFIG: {},
        isStudentLinkMode: false,
        history: [],
        showTextSettings: true,
        showVoiceSettings: true,
        sliderFontSize: 18,
        baseFontSize: 18,
        lineHeight: 1.5,
        letterSpacing: 0.04,
        voiceSpeed: 1.2,
        voiceVolume: 0.8,
        readingTheme: 'default',
        setReadingTheme,
        selectedFont: 'sans',
        FONT_OPTIONS: [{ id: 'sans', label: 'Default Sans', cssClass: '' }],
        KOKORO_VOICES: [],
        GEMINI_VOICES: [],
        EDGE_TTS_VOICES: [],
        availableVoices: [],
      };
      const Blank = () => null;
      const proxyProps = new Proxy(base, {
        get: (o, k) => (
          k in o
            ? o[k]
            : typeof k !== 'string'
              ? undefined
              : /^[A-Z][a-z]/.test(k)
                ? Blank
                : /^(set|handle|on|toggle|open|close|start|join|dismiss|reset)/.test(k)
                  ? () => {}
                  : undefined
        ),
      });

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      const Shell = () => React.createElement(
        window.AlloRoleContext.Provider,
        { value: { isTeacherMode: true, isIndependentMode: false, isParentMode: false } },
        React.createElement(() => HeaderBar(proxyProps)),
      );
      await act(async () => {
        root.render(React.createElement(Shell));
      });

      const styleEl = host.querySelector('header style');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');

      // All 5 range sliders expose descriptive aria-valuetext
      expect(document.getElementById('header-text-font-size')?.getAttribute('aria-valuetext')).toBe('18px');
      expect(document.getElementById('header-text-line-height')?.getAttribute('aria-valuetext')).toBe('1.5x');
      expect(document.getElementById('header-text-letter-spacing')?.getAttribute('aria-valuetext')).toBe('0.04em');
      expect(document.getElementById('header-voice-speed')?.getAttribute('aria-valuetext')).toBe('1.2x');
      expect(document.getElementById('header-voice-volume')?.getAttribute('aria-valuetext')).toBe('80%');

      // Ctrl+ArrowRight on reading theme radio must NOT switch theme
      const defaultThemeRadio = document.querySelector('[data-reading-theme-option="default"]');
      expect(defaultThemeRadio).toBeTruthy();
      await act(async () => {
        defaultThemeRadio.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(setReadingTheme).not.toHaveBeenCalled();

      // Plain ArrowRight switches theme
      await act(async () => {
        defaultThemeRadio.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      });
      expect(setReadingTheme).toHaveBeenCalledTimes(1);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_lesson_plan_module.js with scoped a11y CSS, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_lesson_plan_module.js');
    const ast = auditModuleAst('view_lesson_plan_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(25);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_lesson_plan_module.js');
      const LessonPlanView = window.AlloModules.LessonPlanView;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(LessonPlanView, {
          generatedContent: {
            id: 'wave105-plan',
            type: 'lesson-plan',
            data: {
              essentialQuestion: 'How do plants convert sunlight into food?',
              objectives: ['Identify inputs and outputs of photosynthesis'],
              materialsNeeded: ['Leaf diagram', 'Colored pencils'],
              hook: 'Show a sunny window plant and ask what keeps it alive.',
              directInstruction: 'Model the sunlight, water, and carbon dioxide cycle.',
              guidedPractice: 'Label a chloroplast diagram with a partner.',
              independentPractice: 'Write a 3-sentence summary in your own words.',
              closure: 'Share one key takeaway on an exit card.',
            },
          },
          history: [],
          isTeacherMode: true,
          isParentMode: false,
          isIndependentMode: false,
          sourceTopic: 'Photosynthesis',
          gradeLevel: '5th Grade',
          t: (k) => ({
            'lesson_plan.title': 'Lesson Plan',
            'lesson_plan.topic_label': 'Topic',
            'lesson_plan.grade_label': 'Grade',
            'lesson_plan.materials_header': 'Materials',
            'lesson_plan.tooltip_copy': 'Copy lesson plan',
            'lesson_plan.edit_plan': 'Edit lesson plan',
            'lesson_headers.teacher.essentialQuestion': 'Essential Question',
            'lesson_headers.teacher.objectives': 'Learning Objectives',
            'lesson_headers.teacher.hook': 'Hook',
            'lesson_headers.teacher.directInstruction': 'Direct Instruction',
            'lesson_headers.teacher.guidedPractice': 'Guided Practice',
            'lesson_headers.teacher.independentPractice': 'Independent Practice',
            'lesson_headers.teacher.closure': 'Closure',
            'common.edit': 'Edit',
            'common.copy': 'Copy',
            'progression.title': 'Next Lesson Ideas',
            'progression.analyze_btn': 'Analyze progression',
            'progression.helper_text': 'Suggest follow-up lessons',
          }[k] || ''),
          getRows: () => 2,
          normalizeMaterialItem: (v) => String(v || ''),
          renderFormattedText: (v) => String(v || ''),
          BilingualFieldRenderer: ({ text, className }) => React.createElement('p', { className }, text),
          handleExportPDF: () => {},
          handleCopyToClipboard: () => {},
          handleGenerateProgression: () => {},
        }));
      });

      const styleEl = document.getElementById('allo-lesson-plan-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('@media (forced-colors: active)');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-lesson-plan="true"]')).toBeTruthy();

      const violations = await runAxe(host);
      expect(violations).toEqual([]);
      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  it('polishes view_project_settings_module.js with scoped a11y CSS (keeping ProjectSettingsView hook-free), modifier-safe Tab/Escape guards, 4-way parity, and 0 axe/console errors', async () => {
    assertFourWayParity('view_project_settings_module.js');
    const ast = auditModuleAst('view_project_settings_module.js');
    expect(ast.reactBtnTotal).toBeGreaterThanOrEqual(11);
    expect(ast.reactBtnUntyped).toBe(0);
    expect(ast.reactBtnDupType).toBe(0);
    expect(ast.code).toContain('touch-action: manipulation');
    expect(ast.code).toContain('@media (forced-colors: active)');
    expect(ast.code).toContain('@media (prefers-reduced-motion: reduce)');

    // Verify ProjectSettingsView itself remains hook-free
    const rawSrc = fs.readFileSync(path.join(ROOT, 'view_project_settings_source.jsx'), 'utf8');
    const viewBody = rawSrc.slice(indexOfOrThrow(rawSrc, 'function ProjectSettingsView('));
    expect(viewBody).not.toMatch(/\buseEffect\s*\(/);

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      loadModule('view_project_settings_module.js');
      const ProjectSettingsView = window.AlloModules.ProjectSettingsView;
      const closeDialog = vi.fn();

      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      activeRoots.push({ root, host });

      await act(async () => {
        root.render(React.createElement(ProjectSettingsView, {
          t: (k) => ({
            'project_settings.title': 'Student Project Settings',
            'project_settings.enable_dictation': 'Enable Dictation',
            'project_settings.dictation_desc': 'Voice-to-text input.',
            'project_settings.enable_socratic': 'Enable Socratic Tutor',
            'project_settings.socratic_desc': 'AI hints.',
            'project_settings.socratic_instructions_label': 'Tutor Guidance',
            'project_settings.socratic_instructions_desc': 'Optional guidance.',
            'project_settings.socratic_instructions_placeholder': 'Enter guidance',
            'project_settings.enable_free_response': 'Allow Adventure Free Response',
            'project_settings.free_response_desc': 'Typed actions.',
            'project_settings.enable_persona_free': 'Allow Interview Free Response',
            'project_settings.persona_free_desc': 'Typed questions.',
            'project_settings.unlock_xp': 'Unlock XP',
            'project_settings.unlock_xp_desc': 'Required XP.',
            'project_settings.base_xp': 'Base XP',
            'project_settings.base_xp_desc': 'Curve.',
            'project_settings.storybook_xp': 'Storybook XP',
            'project_settings.storybook_xp_desc': 'Required Adventure XP.',
            'project_settings.permissions_header': 'Adventure Permissions',
            'project_settings.perm_difficulty': 'Difficulty',
            'project_settings.perm_mode': 'Mode',
            'project_settings.perm_custom': 'Custom Prompting',
            'project_settings.perm_visuals': 'Visuals',
            'project_settings.perm_lock_all': 'Lock All',
            'common.close': 'Close',
          }[k] || k),
          studentProjectSettings: {
            hideStudentAiFeatures: false,
            allowStudentByokAi: false,
            allowDictation: true,
            allowSocraticTutor: true,
            allowFreeResponse: true,
            allowPersonaFreeResponse: true,
            nickname: '',
            baseXP: 100,
            adventureUnlockXP: 0,
            adventureMinXP: 0,
            adventurePermissions: {
              allowDifficultySwitch: true,
              allowModeSwitch: false,
              allowCustomInstructions: false,
              allowLanguageSwitch: true,
              allowVisualsToggle: true,
              allowCloudImageStorage: false,
              lockAllSettings: false,
            },
          },
          setStudentProjectSettings: () => {},
          isTeacherMode: true,
          isParentMode: false,
          isIndependentMode: false,
          handleSetIsProjectSettingsOpenToFalse: closeDialog,
        }));
      });

      const styleEl = document.getElementById('allo-project-settings-a11y-css');
      expect(styleEl).toBeTruthy();
      expect(styleEl.textContent).toContain('touch-action: manipulation');
      expect(styleEl.textContent).toContain('border: 1px solid CanvasText !important');
      expect(styleEl.textContent).toContain('outline: 2px solid Highlight !important');
      expect(styleEl.textContent).toContain('@media (prefers-reduced-motion: reduce)');
      expect(host.querySelector('[data-project-settings="true"]')).toBeTruthy();

      const dialog = host.querySelector('[role="dialog"]');
      expect(dialog).toBeTruthy();

      // Ctrl+Escape must NOT close dialog; Ctrl+Tab must NOT hijack focus
      await act(async () => {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(closeDialog).not.toHaveBeenCalled();

      const focusables = Array.from(dialog.querySelectorAll('button:not([disabled])'));
      const firstBtn = focusables[0];
      firstBtn.focus();
      const ctrlTabEvt = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true, bubbles: true, cancelable: true });
      firstBtn.dispatchEvent(ctrlTabEvt);
      expect(ctrlTabEvt.defaultPrevented).toBe(false);

      const violations = await runAxe(host);
      expect(violations).toEqual([]);

      // Plain Escape closes dialog
      await act(async () => {
        firstBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(closeDialog).toHaveBeenCalledTimes(1);

      expect(errSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});

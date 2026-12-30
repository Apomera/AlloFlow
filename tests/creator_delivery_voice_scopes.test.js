import { beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

let AC;

beforeAll(() => {
  const noop = () => {};
  vi.stubGlobal('React', {
    createElement: noop,
    useState: () => [undefined, noop],
    useEffect: noop,
    useRef: () => ({ current: null }),
    useMemo: noop,
    useCallback: (f) => f,
  });
  loadAlloModule('allo_commands_module.js');
  AC = window.AlloModules.AlloCommands;
  if (!AC) throw new Error('AlloCommands failed to register');
});

describe('Phase 7 last-mile delivery & review voice scopes (zero .click, mandatory confirmation)', () => {
  it('operates creator-save-dialog (priority 140) with read/rename/scope, encryption guard, and mandatory save confirmation', async () => {
    const state = {
      isOpen: true,
      scope: 'lesson',
      filename: 'Photosynthesis - AlloFlow lesson',
      filenameReady: true,
      resourceCount: 4,
      encrypted: false,
      encryptInvalid: false,
      saving: false,
    };
    const invoke = vi.fn(async (action, params) => {
      if (action === 'setFilename') {
        state.filename = params.filename;
        state.filenameReady = !!params.filename;
        return true;
      }
      if (action === 'setScope') {
        state.scope = params.scope;
        return true;
      }
      if (action === 'save') {
        return { ok: true, narration: `Saved ${state.filename}.` };
      }
      if (action === 'cancel') {
        state.isOpen = false;
        return true;
      }
      return false;
    });

    const unregister = AC.registerCommandScope(AC.createCreatorSaveDialogAdapter({
      id: 'creator-save-dialog-test',
      priority: 140,
      getState: () => state,
      invoke,
    }));

    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      const desc = await kernel.handleUtterance('where am I', { channel: 'voice' });
      const descDone = desc.pending ? await desc.completion : desc;
      expect(descDone.narration).toContain('Save lesson file dialog (4 resources)');

      const readName = await kernel.handleUtterance('read filename', { channel: 'voice' });
      expect((readName.pending ? await readName.completion : readName).narration).toContain('Photosynthesis - AlloFlow lesson');

      const rename = await kernel.handleUtterance('set filename to Solar Plants Unit', { channel: 'voice' });
      expect((rename.pending ? await rename.completion : rename).ok).toBe(true);
      expect(state.filename).toBe('Solar Plants Unit');

      const fullScope = await kernel.handleUtterance('save full project', { channel: 'voice' });
      expect((fullScope.pending ? await fullScope.completion : fullScope).narration).toContain('full workspace project');
      expect(state.scope).toBe('full');

      const lessonScope = await kernel.handleUtterance('solo esta leccion', { channel: 'voice' });
      expect((lessonScope.pending ? await lessonScope.completion : lessonScope).narration).toContain('this lesson only');
      expect(state.scope).toBe('lesson');

      // Mandatory spoken confirmation before downloading file
      const saveOffer = await kernel.handleUtterance('save now', { channel: 'voice' });
      expect(saveOffer.confirmationRequired).toBe(true);
      expect(saveOffer.narration).toContain('Solar Plants Unit');
      expect(invoke).not.toHaveBeenCalledWith('save', expect.anything());

      const saveConfirm = await kernel.handleUtterance('yes', { channel: 'voice' });
      const saveDone = saveConfirm.pending ? await saveConfirm.completion : saveConfirm;
      expect(saveDone.ok).toBe(true);
      expect(invoke).toHaveBeenCalledWith('save', {});

      // Encryption validation blocks save cleanly without speaking any password
      state.encrypted = true;
      state.encryptInvalid = true;
      await kernel.handleUtterance('guardar ahora', { channel: 'voice' });
      const blockedConfirm = await kernel.handleUtterance('yes', { channel: 'voice' });
      const blockedDone = blockedConfirm.pending ? await blockedConfirm.completion : blockedConfirm;
      expect(blockedDone.ok).toBe(false);
      expect(blockedDone.narration).toMatch(/at least 8 characters/i);

      const cancel = await kernel.handleUtterance('cancel', { channel: 'voice' });
      expect((cancel.pending ? await cancel.completion : cancel).ok).toBe(true);
      expect(state.isOpen).toBe(false);
    } finally {
      unregister();
    }
  });

  it('operates delivery-review-dialog (priority 135) with private prep/walkthrough and mandatory confirmation before live share', async () => {
    const state = { isOpen: true, surface: 'options', isTeacher: true, resourceCount: 3 };
    const invoke = vi.fn((action, params) => {
      if (action === 'openPrep') state.surface = 'prep';
      if (action === 'openOptions') state.surface = 'options';
      if (action === 'cancel') state.isOpen = false;
      return { ok: true, narration: `${action}:${JSON.stringify(params || {})}` };
    });

    const unregister = AC.registerCommandScope(AC.createDeliveryReviewDialogAdapter({
      id: 'delivery-review-dialog-test',
      priority: 135,
      getState: () => state,
      invoke,
    }));

    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      const desc = await kernel.handleUtterance('where am I', { channel: 'voice' });
      expect((desc.pending ? await desc.completion : desc).narration).toContain('Nothing has been shared with students yet');

      const prep = await kernel.handleUtterance('prepare live lesson', { channel: 'voice' });
      expect((prep.pending ? await prep.completion : prep).ok).toBe(true);
      expect(state.surface).toBe('prep');

      const prepDesc = await kernel.handleUtterance('where am I', { channel: 'voice' });
      expect((prepDesc.pending ? await prepDesc.completion : prepDesc).narration).toContain('Prepare live lesson is open privately');

      const backOpts = await kernel.handleUtterance('done', { channel: 'voice' });
      expect((backOpts.pending ? await backOpts.completion : backOpts).ok).toBe(true);
      expect(state.surface).toBe('options');

      const wt = await kernel.handleUtterance('preview walkthrough', { channel: 'voice' });
      expect((wt.pending ? await wt.completion : wt).narration).toContain('startWalkthrough');

      // Live student-facing QR launch MUST require explicit confirmation first
      const qrOffer = await kernel.handleUtterance('share by QR', { channel: 'voice' });
      expect(qrOffer.confirmationRequired).toBe(true);
      expect(qrOffer.narration).toContain('Nothing has been shared yet');
      expect(invoke).not.toHaveBeenCalledWith('launchLive', expect.anything());

      const qrConfirm = await kernel.handleUtterance('yes', { channel: 'voice' });
      expect((qrConfirm.pending ? await qrConfirm.completion : qrConfirm).narration).toContain('launchLive:{"mode":"qr"}');

      const cancel = await kernel.handleUtterance('cancel', { channel: 'voice' });
      expect((cancel.pending ? await cancel.completion : cancel).narration).toContain('Nothing was shared with students');
      expect(state.isOpen).toBe(false);
    } finally {
      unregister();
    }
  });

  it('operates export-preview-dialog (priority 130) with format switching, slides readiness check, and mandatory export confirmation', async () => {
    const state = { isOpen: true, mode: 'print', theme: 'professional', resourceCount: 3, pptxLoaded: false };
    const invoke = vi.fn(async (action, params) => {
      if (action === 'setMode') state.mode = params.mode;
      if (action === 'cancel') state.isOpen = false;
      return true;
    });

    const unregister = AC.registerCommandScope(AC.createExportPreviewDialogAdapter({
      id: 'export-preview-dialog-test',
      priority: 130,
      getState: () => state,
      invoke,
    }));

    try {
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true }), { channel: 'voice' });

      const ws = await kernel.handleUtterance('switch to worksheet', { channel: 'voice' });
      expect((ws.pending ? await ws.completion : ws).narration).toContain('Worksheet');
      expect(state.mode).toBe('worksheet');

      const html = await kernel.handleUtterance('switch to interactive html', { channel: 'voice' });
      expect((html.pending ? await html.completion : html).narration).toContain('Interactive HTML');
      expect(state.mode).toBe('html');

      // Answer key & theme voice controls
      const incKey = await kernel.handleUtterance('include answer key', { channel: 'voice' });
      expect((incKey.pending ? await incKey.completion : incKey).narration).toContain('answer key included');
      expect(invoke).toHaveBeenCalledWith('setAnswerKey', { include: true });

      const hideKey = await kernel.handleUtterance('hide answer key', { channel: 'voice' });
      expect((hideKey.pending ? await hideKey.completion : hideKey).narration).toContain('answer key hidden');
      expect(invoke).toHaveBeenCalledWith('setAnswerKey', { include: false });

      const hcTheme = await kernel.handleUtterance('high contrast theme', { channel: 'voice' });
      expect((hcTheme.pending ? await hcTheme.completion : hcTheme).ok).toBe(true);
      expect(invoke).toHaveBeenCalledWith('setTheme', { theme: 'high contrast', es: false });

      // Slides mode when pptx library isn't ready yet should report cleanly after confirm
      await kernel.handleUtterance('switch to slides', { channel: 'voice' });
      expect(state.mode).toBe('slides');
      const slidesOffer = await kernel.handleUtterance('export slides', { channel: 'voice' });
      expect(slidesOffer.confirmationRequired).toBe(true);
      const slidesConfirm = await kernel.handleUtterance('yes', { channel: 'voice' });
      const slidesDone = slidesConfirm.pending ? await slidesConfirm.completion : slidesConfirm;
      expect(slidesDone.ok).toBe(false);
      expect(slidesDone.narration).toMatch(/still loading/i);

      // Spanish format switch + confirmed print
      await kernel.handleUtterance('cambiar a imprimir', { channel: 'voice' });
      expect(state.mode).toBe('print');
      const printOffer = await kernel.handleUtterance('imprimir ahora', { channel: 'voice' });
      expect(printOffer.confirmationRequired).toBe(true);
      expect(invoke).not.toHaveBeenCalledWith('exportNow', expect.anything());
      const printConfirm = await kernel.handleUtterance('yes', { channel: 'voice' });
      expect((printConfirm.pending ? await printConfirm.completion : printConfirm).ok).toBe(true);
      expect(invoke).toHaveBeenCalledWith('exportNow', { mode: 'print' });

      const closeRes = await kernel.handleUtterance('close export', { channel: 'voice' });
      expect((closeRes.pending ? await closeRes.completion : closeRes).ok).toBe(true);
      expect(state.isOpen).toBe(false);
    } finally {
      unregister();
    }
  });

  it('uses zero DOM .click() simulation inside all four viewer and delivery/review adapters', () => {
    const src = readFileSync(resolve('allo_commands_source.jsx'), 'utf8');
    const start = indexOfOrThrow(src, 'function createLessonViewerCommandAdapter', { file: 'allo_commands_source.jsx' });
    const end = indexOfOrThrow(src, 'function _listActiveCommandScopeRegistrations', { from: start, file: 'allo_commands_source.jsx' });
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    expect(src.slice(start, end)).not.toMatch(/\.click\s*\(/);
  });

  it('operates lesson-viewer (priority 45) seamlessly and responds in Spanish when appLanguage is Spanish', async () => {
    const state = { active: true, index: 0, total: 3, currentTitle: 'Photosynthesis Reading', audience: 'teacher' };
    const invoke = vi.fn((action, params) => {
      if (action === 'next') {
        state.index = 1;
        state.currentTitle = 'Vocabulary Glossary';
        return { ok: true, narration: params.es ? 'Recurso 2 de 3: Vocabulary Glossary.' : 'Opened resource 2 of 3: Vocabulary Glossary.' };
      }
      if (action === 'back_to_map') {
        state.active = false;
        return { ok: true, narration: params.es ? 'Volviendo al Mapa de Lección.' : 'Returned to Lesson Map.' };
      }
      return { ok: true, narration: `${action}:${JSON.stringify(params || {})}` };
    });

    const unregisterViewer = AC.registerCommandScope(AC.createLessonViewerCommandAdapter({
      id: 'lesson-viewer-test',
      priority: 45,
      getState: () => state,
      invoke,
    }));

    const saveState = { isOpen: false, scope: 'lesson', filename: 'Fotosintesis', filenameReady: true, resourceCount: 3 };
    const unregisterSave = AC.registerCommandScope(AC.createCreatorSaveDialogAdapter({
      id: 'creator-save-es-test',
      priority: 140,
      getState: () => saveState,
      invoke: vi.fn(),
    }));

    const expState = { isOpen: false, mode: 'worksheet', theme: 'professional', resourceCount: 3, pptxLoaded: true };
    const unregisterExp = AC.registerCommandScope(AC.createExportPreviewDialogAdapter({
      id: 'export-preview-es-test',
      priority: 130,
      getState: () => expState,
      invoke: vi.fn(),
    }));

    try {
      let uiLang = 'English';
      const kernel = AC.createCommandKernel(() => ({ isTeacherMode: true, appLanguage: uiLang }), { channel: 'voice' });

      const desc = await kernel.handleUtterance('where am I', { channel: 'voice' });
      expect((desc.pending ? await desc.completion : desc).narration).toContain('Viewing Photosynthesis Reading (1 of 3)');

      const nextRes = await kernel.handleUtterance('next resource', { channel: 'voice' });
      expect((nextRes.pending ? await nextRes.completion : nextRes).narration).toContain('Opened resource 2 of 3');

      // Switch appLanguage to Spanish — replies narrate naturally in Spanish
      uiLang = 'Spanish';
      const esDesc = await kernel.handleUtterance('donde estoy', { channel: 'voice' });
      expect((esDesc.pending ? await esDesc.completion : esDesc).narration).toContain('Viendo Vocabulary Glossary (2 de 3)');

      const esBack = await kernel.handleUtterance('volver al mapa de leccion', { channel: 'voice' });
      expect((esBack.pending ? await esBack.completion : esBack).narration).toBe('Volviendo al Mapa de Lección.');
      expect(state.active).toBe(false);

      // Spanish UI narration on Save Lesson File & Print/Export dialogs
      saveState.isOpen = true;
      const esSaveDesc = await kernel.handleUtterance('donde estoy', { channel: 'voice' });
      expect((esSaveDesc.pending ? await esSaveDesc.completion : esSaveDesc).narration).toContain('Diálogo para guardar archivo de lección');
      saveState.isOpen = false;

      expState.isOpen = true;
      const esExpDesc = await kernel.handleUtterance('donde estoy', { channel: 'voice' });
      expect((esExpDesc.pending ? await esExpDesc.completion : esExpDesc).narration).toContain('Revisión de impresión y exportación abierta en modo Hoja de trabajo');
    } finally {
      unregisterViewer();
      unregisterSave();
      unregisterExp();
    }
  });
});

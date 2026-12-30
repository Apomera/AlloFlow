import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act, createElement: h } = React;
const languages = React.createContext(null);
const source = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
const hook = sliceBetween(source, '  const t = useCallback((keyString', '  return { t, isTranslating,', { file: 'AlloFlowANTI.txt' });
const makeTranslator = new Function('languagePack', 'UI_STRINGS', 'WORD_SOUNDS_STRINGS',
  'const useCallback = f => f; ' + hook + '\nreturn t;');
const boot = JSON.parse(readFileSync(resolve('ui_strings_boot.js'), 'utf8'));
const joinAnchor = source.indexOf("throw new Error('Mailbox script must be updated to v7')", source.indexOf('window.__alloMailboxParticipantVersion = Number(capability'));
const join = indexOfOrThrow(source, 'student = {', { from: joinAnchor, file: 'AlloFlowANTI.txt' });
const participant = new Function('joined', 'entry', 'mbJoinCode', 'let student = null; ' + source.slice(join, indexOfOrThrow(source, '};', { from: join, file: 'AlloFlowANTI.txt' }) + 2) + ' return student;');
const modal = sliceBetween(source, '<StudentSubmitModal', null, { file: 'AlloFlowANTI.txt' });
const prop = key => new Function('mbStudent', 'mbHostedAssignment', 'activeSessionCode',
  'return ' + modal.match(new RegExp(key + '=\\{([^}]+)\\}'))[1]);
let root, host;

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = languages;
  loadAlloModule('student_interaction_module.js');
  loadAlloModule('host_handlers_module.js');
  loadAlloModule('allo_commands_module.js');
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = host = null;
  vi.unstubAllGlobals();
});

describe('localized student delivery', () => {
  it('repeats the French prompt after an unclear transcript, accepts non, then requires fresh consent', async () => {
    const AC = window.AlloModules.AlloCommands;
    const pack = JSON.parse(readFileSync(resolve('lang/french_canadian.js'), 'utf8'));
    const t = makeTranslator(pack, boot, {});
    const onSubmit = vi.fn(async () => ({ ok: true, delivery: 'mailbox' }));
    const ctx = { t, voiceLang: 'fr-CA', voiceSpeakReplies: false, addToast: vi.fn(), setVoiceActive: vi.fn() };
    const previous = localStorage.getItem('allo_voice_engine');
    let recognizer;
    vi.stubGlobal('SpeechRecognition', class {
      constructor() { recognizer = this; }
      start() {}
      stop() {}
    });
    const hear = async transcript => {
      const result = Object.assign([{ transcript, confidence: 1 }], { isFinal: true });
      await act(async () => { await recognizer.onresult({ results: [result] }); });
    };
    localStorage.setItem('allo_voice_engine', 'webspeech');
    const loop = AC.createVoiceLoop(() => ctx);
    try {
      host = document.createElement('div');
      document.body.appendChild(host);
      root = createRoot(host);
      act(() => root.render(h(languages.Provider, { value: { t, currentUiLanguage: 'French (Canadian)' } },
        h(window.AlloModules.StudentSubmitModal, {
          isOpen: true, onClose: vi.fn(), onSubmit, history: [], submissionMethod: 'mailbox',
        }))));
      await loop.start();
      expect(recognizer.lang).toBe('fr-CA');
      await hear(pack.modals.submit_drive);
      const prompt = ctx.addToast.mock.calls.at(-1)[0];
      expect(prompt).toContain(pack.modals.submit_hint_mailbox);
      expect(prompt).toContain('oui');
      await hear('peut-être');
      expect(ctx.addToast.mock.calls.at(-1)[0]).toBe(prompt);
      await hear('Non.');
      expect(ctx.addToast.mock.calls.at(-1)[0]).toBe(pack.student_interaction.ui.voice_cancelled);
      expect(onSubmit).not.toHaveBeenCalled();
      await hear(pack.modals.submit_drive);
      expect(onSubmit).not.toHaveBeenCalled();
      await hear('Oui.');
      expect(onSubmit).toHaveBeenCalledOnce();
      expect(ctx.addToast).toHaveBeenCalledWith(pack.student_interaction.ui.submitting, 'info');
      expect(ctx.addToast.mock.calls.at(-1)[0]).toBe(pack.modals.submit_receipt_sent_body);
    } finally {
      loop.stop();
      if (previous === null) localStorage.removeItem('allo_voice_engine');
      else localStorage.setItem('allo_voice_engine', previous);
    }
  });

  it('recognizes the eight action labels and both replies in every classroom pack', async () => {
    const AC = window.AlloModules.AlloCommands;
    const { available } = JSON.parse(readFileSync(resolve('lang/manifest.json'), 'utf8'));
    const { EXCLUDE } = require('../dev-tools/i18n/lang_src_lib.cjs');
    for (const { slug, display } of available.filter(row => !EXCLUDE.has(row.slug))) {
      const labels = JSON.parse(readFileSync(resolve('translations/pending/classroom-' + slug + '.json'), 'utf8'));
      const submit = vi.fn(async () => ({ ok: true, delivery: 'mailbox' }));
      const state = { isOpen: true, canSubmit: true, codenameReady: true, submit, submissionMethod: 'mailbox',
        uiLanguage: display, say: (key, fallback) => labels[key] || fallback,
        submitHint: labels['modals.submit_hint_mailbox'], submitLabel: labels['modals.submit_drive'] };
      const scope = window.AlloModules.createStudentSubmitVoiceScopeSpec({ current: state });
      const unregister = AC.registerCommandScope(scope);
      const kernel = AC.createCommandKernel({}, { channel: 'voice' });
      try {
        const commands = scope.getCommands();
        expect(commands).toHaveLength(8);
        for (const command of commands) {
          expect(scope.parse(command.label)?.commandId, slug + ' ' + command.label).toBe(command.id);
        }
        const command = commands.find(c => c.id === 'student_submit_confirm');
        const { yes, no } = command.voiceReplies;
        expect(yes, slug).not.toBe('yes');
        expect(yes).not.toBe(no);
        const begin = () => kernel.handleUtterance(command.label, { allowAi: false });
        const prompt = await begin();
        expect(prompt, slug).toMatchObject({ confirmationRequired: true, risk: 'destructive' });
        expect(prompt.narration).toContain(state.submitHint);
        expect(prompt.narration).toContain(labels['student_interaction.ui.voice_reply'].replace('{yes}', yes).replace('{no}', no));
        expect(prompt.narration).not.toContain('Say yes');
        expect(kernel.confirm(yes + ' ' + no)).toMatchObject({ clarification: true });
        expect(kernel.confirm(no)).toMatchObject({ cancelled: true, narration: labels['student_interaction.ui.voice_cancelled'] });
        expect(submit).not.toHaveBeenCalled();
        await begin();
        const accepted = kernel.confirm(yes + '.');
        expect(accepted, slug).toMatchObject({ handled: true, ok: true });
        await accepted.completion;
        expect(submit).toHaveBeenCalledOnce();
      } finally {
        kernel.destroy();
        unregister();
      }
    }
  });

  it('resolves local digits without speaking the codename and rejects a changed language or destination', async () => {
    const AC = window.AlloModules.AlloCommands;
    const kernel = AC.createCommandKernel({}, { channel: 'voice' });
    const onSubmit = vi.fn(async () => ({ ok: true, delivery: 'mailbox' }));
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const show = (slug, currentUiLanguage, submissionMethod) => {
      const pack = JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
      const t = makeTranslator(pack, boot, {});
      act(() => root.render(h(languages.Provider, { value: { t, currentUiLanguage } }, h(window.AlloModules.StudentSubmitModal, {
        isOpen: true, onClose: vi.fn(), onSubmit, history: [], submissionMethod,
      }))));
      return pack;
    };
    const hear = text => kernel.handleUtterance(text, { allowAi: false, recognitionConfidence: 1 });
    try {
      const ar = show('arabic', 'Arabic', 'download');
      const v = ar.student_interaction.ui;
      let choice;
      await act(async () => { choice = await hear(v.select_codename_animal + ' ٢'); });
      expect(choice.narration).toBe(v.voice_selected.replace('{count}', '2') + ' ' + v.voice_private);
      expect((await hear(v.list_submission_actions)).narration).toContain(v.read_work_summary);
      expect((await hear(ar.modals.download_submission)).narration).toContain(ar.modals.submit_hint_file);
      show('arabic', 'Arabic', 'mailbox');
      expect(kernel.confirm('نعم')).toMatchObject({ ok: false, unavailable: true });
      expect((await hear(ar.modals.submit_drive)).narration).toContain(ar.modals.submit_hint_mailbox);
      const fr = show('french_canadian', 'French (Canadian)', 'mailbox');
      expect(kernel.confirm('نعم')).toMatchObject({ ok: false, unavailable: true });
      expect(onSubmit).not.toHaveBeenCalled();
      expect((await hear(fr.modals.submit_drive)).narration).toContain('oui');
      expect(kernel.confirm('نعم')).toMatchObject({ clarification: true });
      expect(kernel.confirm('non')).toMatchObject({ cancelled: true });
      expect(onSubmit).not.toHaveBeenCalled();
    } finally { kernel.destroy(); }
  });

  it('uses the current language for the visible and spoken summary and the delivery receipt', async () => {
    const history = ['quiz', 'simplified', 'simplified', 'adventure'].map((type, id) => ({ type, id }));
    const onSubmit = vi.fn(async () => ({ ok: true, delivery: 'standard-live-download' }));
    const modules = window.AlloModules;
    const previous = modules.AlloCommands;
    let scope;
    modules.AlloCommands = { registerCommandScope: spec => { scope = spec; return () => {}; } };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    try {
      for (const slug of ['lao', 'chin_hakha', 'thai']) {
        const pack = JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
        const t = makeTranslator(pack, boot, {});
        act(() => root.render(h(languages.Provider, { value: { t } }, h(modules.StudentSubmitModal, {
          isOpen: true, onClose: vi.fn(), onSubmit, history, submissionMethod: 'download',
        }))));
        const { narration } = await scope.execute('student_submit_read_summary', {});
        const labels = pack.modals.summary_details;
        for (const phrase of [pack.modals.work_summary, labels.quiz.replace('{count}', '1'),
          labels.readings.replace('{count}', '2'), labels.adventure.replace('{count}', '1')]) {
          expect(host.textContent).toContain(phrase);
          expect(narration).toContain(phrase);
        }
        expect(onSubmit).not.toHaveBeenCalled();
        if (slug === 'thai') {
          let result;
          await act(async () => { result = await scope.execute('student_submit_confirm', {}); });
          expect(result.narration).toBe(pack.modals.submit_receipt_file_body);
          expect(host.textContent).toContain(result.narration);
        }
      }
    } finally {
      if (previous === undefined) delete modules.AlloCommands;
      else modules.AlloCommands = previous;
    }
  });

  it('announces progress, prevents duplicate sends and restores the button after an error', async () => {
    const pack = JSON.parse(readFileSync(resolve('lang/arabic.js'), 'utf8'));
    const t = makeTranslator(pack, boot, {});
    let finish;
    const onSubmit = vi.fn(() => new Promise(resolve => { finish = resolve; }));
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(h(languages.Provider, { value: { t } }, h(window.AlloModules.StudentSubmitModal, {
      isOpen: true, onClose: vi.fn(), history: [], onSubmit, submissionMethod: 'mailbox',
    }))));
    const button = host.querySelector('[data-help-key="submit_confirm_btn"]');
    act(() => button.click());
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe(pack.student_interaction.ui.submitting);
    expect(button.textContent).toContain(pack.student_interaction.ui.submitting);
    act(() => button.click());
    expect(onSubmit).toHaveBeenCalledOnce();
    await act(async () => finish(false));
    expect(host.querySelector('[role="alert"]').textContent).toContain(pack.modals.submit_error);
    expect(button.disabled).toBe(false);
    expect(button.hasAttribute('aria-busy')).toBe(false);
    expect(button.getAttribute('aria-label')).toBe(pack.modals.submit_drive);
  });

  it.each([
    ['lite', 'dutch', 'live', 'file', 0],
    ['full', 'french_canadian', 'mailbox', 'sent', 1],
    ['failed', 'gujarati', 'mailbox', 'backup', 1],
    ['hosted', 'turkish', 'mailbox', 'sent', 1],
    ['ordinary', 'arabic', 'file', 'file', 0],
    ['blocked', 'greek', 'live', 'error', 0],
    ['noBackup', 'kirundi', 'mailbox', 'error', 1],
  ])('%s shows the actual delivery path and receipt in %s', async (mode, slug, hint, receipt, uploads) => {
    const pack = JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
    const t = makeTranslator(pack, boot, {});
    const labels = pack.modals;
    const hosted = mode === 'hosted' ? { id: 'fake', secret: 'example' } : null;
    const student = hosted || mode === 'ordinary' ? null : participant(
      { uid: 'example', pt: hint === 'live' ? 'lp1_example' : 'full-example' }, { k: 'example' }, 'ROOM');
    const upload = vi.fn(async () => {
      if (mode === 'failed' || mode === 'noBackup') throw new Error('simulated offline');
      return { filename: 'example.json' };
    });
    const download = vi.fn();
    const toast = vi.fn();
    const history = [{ type: 'sentence-frames', id: 'example' }];
    const { handleSubmitAssignment, downloadSubmissionBackup } = window.AlloModules.createHostHandlers({
      t, history, mbStudent: student, mbHostedAssignment: hosted, pasteEvents: [],
      studentProjectSettings: {}, studentResponses: {}, gameCompletions: {}, globalPoints: 0, adventureState: { level: 1 },
      _alloCheckpointRecordsRef: { current: [] }, _alloLedgerRef: { current: null },
      sanitizeSubmissionData: x => x, alloStableAssignmentId: () => 'test', generateUUID: () => 'example',
      _alloSplitPackChunks: data => [data], _alloMailboxCallWithRetry: upload, addToast: toast,
      downloadSubmissionBackup: download, setIsSaveActionPulsing: vi.fn(), warnLog: vi.fn(),
    });
    if (receipt === 'error') {
      vi.stubGlobal('URL', class extends URL {
        static createObjectURL() { throw new Error('simulated download failure'); }
      });
      download.mockImplementation(downloadSubmissionBackup);
    }
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const onSubmit = vi.fn(handleSubmitAssignment);
    act(() => root.render(h(languages.Provider, { value: { t } }, h(window.AlloModules.StudentSubmitModal, {
      isOpen: true, onClose: vi.fn(), history, onSubmit,
      submissionMethod: prop('submissionMethod')(student, hosted, ''),
      submissionContext: prop('submissionContext')(student, hosted, ''),
    }))));
    const button = host.querySelector('[data-help-key="submit_confirm_btn"]');
    const action = uploads ? labels.submit_drive : labels.download_submission;
    expect(button.getAttribute('aria-label')).toBe(action);
    expect(button.textContent).toContain(action);
    expect(host.textContent).toContain(labels['submit_hint_' + hint]);
    expect(host.textContent).toContain(labels.submit_frames);
    expect(host.textContent).toContain(labels.submit_review);
    await act(async () => button.click());
    expect(onSubmit).toHaveBeenCalledOnce();
    await onSubmit.mock.results[0].value;
    expect(upload).toHaveBeenCalledTimes(uploads);
    expect(download).toHaveBeenCalledTimes(receipt === 'sent' ? 0 : 1);
    if (receipt === 'error') {
      expect(toast.mock.calls).toEqual([[pack.toasts.download_failed_retry, 'error']]);
      expect(host.querySelector('[role="alert"]').textContent).toContain(pack.toasts.download_failed_retry);
      expect(host.contains(button)).toBe(true);
      expect(button.disabled).toBe(false);
      return;
    }
    expect(toast.mock.calls.at(-1)?.[0]).toContain(labels['submit_receipt_' + receipt + (receipt === 'sent' ? '_title' : '_body')]);
    expect(host.textContent).toContain(labels['submit_receipt_' + receipt + '_title']);
    expect(host.textContent).toContain(labels['submit_receipt_' + receipt + '_body']);
    expect(host.textContent).toContain(labels['submit_receipt_status_' + receipt]);
  });
});

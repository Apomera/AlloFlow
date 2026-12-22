import { beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react'));
const { renderToStaticMarkup } = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/server'));
const { transformSync } = require('@babel/core');
let parse, resolveOption, createScope;
const APP_SOURCES = [
  ['root', 'AlloFlowANTI.txt'],
  ['desktop mirror', 'desktop/web-app/src/AlloFlowANTI.txt'],
  ['desktop app', 'desktop/web-app/src/App.jsx'],
];

function readAppSources() {
  return APP_SOURCES.map(([label, path]) => [label, readFileSync(path, 'utf8')]);
}

function createSaveScopeFromAppSource(source, current) {
  const marker = source.indexOf('// Student-save voice scope.');
  expect(marker).toBeGreaterThan(-1);
  const start = source.indexOf('useEffect(() => {', marker);
  const endToken = '}, [showSaveModal, saveType]);';
  const end = source.indexOf(endToken, start);
  expect(start).toBeGreaterThan(marker);
  expect(end).toBeGreaterThan(start);

  let registeredScope = null;
  const localWindow = {
    AlloModules: {
      AlloCommands: {
        getStudentVoiceReplies: window.AlloModules.AlloCommands?.getStudentVoiceReplies,
        registerCommandScope(scope) {
          registeredScope = scope;
          return () => {};
        },
      },
    },
  };
  const runEffect = new Function(
    'useEffect',
    'showSaveModal',
    'saveType',
    'studentSaveVoiceScopeRef',
    'window',
    'setTimeout',
    'clearTimeout',
    source.slice(start, end + endToken.length),
  );
  runEffect(
    (effect) => effect(),
    true,
    'student',
    { current },
    localWindow,
    setTimeout,
    clearTimeout,
  );
  expect(registeredScope).not.toBeNull();
  return registeredScope;
}

function openingButtonTag(modalSource, clickHandler, occurrence = 0) {
  const matches = Array.from(modalSource.matchAll(new RegExp(`<button\\b[^>]*onClick=\\{${clickHandler}\\}[^>]*>`, 'gs')));
  expect(matches.length, `button using ${clickHandler}`).toBeGreaterThan(occurrence);
  return matches[occurrence][0];
}


beforeAll(() => {
  window.React = globalThis.React = React;
  window.AlloLanguageContext = React.createContext({ t: (key) => key });
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  loadAlloModule('student_interaction_module.js');
  loadAlloModule('allo_commands_module.js');
  parse = window.AlloModules.parseStudentSubmitVoiceCommand;
  resolveOption = window.AlloModules.resolveStudentSubmitVoiceOption;
  createScope = window.AlloModules.createStudentSubmitVoiceScopeSpec;
});

describe('student save and submission semantic voice workflows', () => {
  it('pairs the save warning with recognized replies and commands in every eligible language', async () => {
    const source = readFileSync('AlloFlowANTI.txt', 'utf8');
    const { available } = JSON.parse(readFileSync('lang/manifest.json', 'utf8'));
    const { EXCLUDE } = require('../dev-tools/i18n/lang_src_lib.cjs');
    const AC = window.AlloModules.AlloCommands;
    for (const { slug, display } of available.filter(row => !EXCLUDE.has(row.slug))) {
      const labels = JSON.parse(readFileSync('translations/pending/classroom-' + slug + '.json', 'utf8'));
      const current = {
        language: display, translate: key => labels[key], isOpen: true, consent: Symbol(),
        filenameReady: true, filename: 'HiddenName', filenameContainsPrivateCodename: true,
        save: vi.fn(async () => ({ ok: true })), setFilename: vi.fn(), cancel: vi.fn(),
      };
      const scope = createSaveScopeFromAppSource(source, current);
      const unregister = AC.registerCommandScope(scope);
      const kernel = AC.createCommandKernel({}, { channel: 'voice' });
      try {
        const commands = scope.getCommands();
        expect(commands).toHaveLength(6);
        for (const command of commands) expect(scope.parse(command.label)?.commandId, slug).toBe(command.id);
        const confirm = commands.find(c => c.id === 'student_save_confirm');
        const { yes, no } = confirm.voiceReplies;
        const ask = () => kernel.handleUtterance(confirm.label, { allowAi: false });
        expect((await ask()).narration, slug).toBe(labels['save_dialog.cmd_save_confirm']);
        expect(confirm.confirmMessage.toLowerCase(), slug).toContain(yes);
        expect(confirm.confirmMessage.toLowerCase(), slug).toContain(no);
        expect(JSON.stringify(kernel.getState())).not.toContain(current.filename);
        expect(kernel.confirm(no)).toMatchObject({ cancelled: true });
        expect(current.save).not.toHaveBeenCalled();
        await ask();
        current.consent = Symbol();
        expect(kernel.confirm(yes)).toMatchObject({ ok: false, unavailable: true });
        expect(current.save).not.toHaveBeenCalled();
        await ask();
        const result = kernel.confirm(yes);
        expect(result.narration).toBe(labels['common.saving']);
        expect(await result.completion).toMatchObject({ ok: true, narration: labels['save_dialog.download_started'] });
        expect(current.save).toHaveBeenCalledOnce();
        expect(scope.execute('student_save_describe').narration).toContain('.html');
        expect(scope.execute('student_save_read_filename').narration).toBe(labels['save_dialog.private_filename']);
      } finally { kernel.destroy(); unregister(); }
    }
  });

  it('checks the real filename for localized and older sanitized codenames before reading it aloud', () => {
    const source = readFileSync('AlloFlowANTI.txt', 'utf8');
    const start = source.indexOf('  const _studentSavePrivateFilenameTokens =');
    const end = source.indexOf('  studentSaveVoiceScopeRef.current =', start);
    const hidden = new Function('studentNickname', 'studentProjectSettings', 'saveFileName', 'saveType',
      source.slice(start, end) + 'return _saveFilenameContainsPrivateCodename;');
    expect(hidden('هادئ ثعلب', {}, 'عملي_هادئ_ثعلب.html', 'student')).toBe(true);
    expect(hidden('', { nickname: '青い 鳥' }, '青い-鳥.html', 'student')).toBe(true);
    expect(hidden('Léon Bleu', {}, 'Léon Bleu'.normalize('NFD'), 'student')).toBe(true);
    expect(hidden('Brave Otter', {}, 'file_Brave_Otter', 'student')).toBe(true);
    expect(hidden('青い 鳥', {}, 'project_____', 'student')).toBe(true);
    expect(hidden('青い 鳥', {}, 'biology_notes', 'student')).toBe(false);
  });

  it('uses a new language without reopening, preserves the dictated name and handles a failed save', async () => {
    const state = { isOpen: true, filenameReady: false, filename: '', setFilename: vi.fn(), save: vi.fn() };
    const scope = createSaveScopeFromAppSource(readFileSync('AlloFlowANTI.txt', 'utf8'), state);
    for (const [slug, language] of [['french_canadian', 'French (Canadian)'], ['arabic', 'Arabic']]) {
      const labels = JSON.parse(readFileSync('translations/pending/classroom-' + slug + '.json', 'utf8'));
      state.translate = key => labels[key];
      state.language = language;
      const name = 'Lune  ٢ Été';
      const rename = scope.parse(labels['save_dialog.cmd_set_filename'] + ' ' + name);
      expect(scope.execute(rename.commandId, rename.params).narration).toBe(labels['save_dialog.name_changed']);
      expect(state.setFilename).toHaveBeenCalledWith(name);
      state.filenameReady = false;
      expect(scope.execute('student_save_confirm')).toEqual({ ok: false, narration: labels['save_dialog.name_needed'] });
      state.filenameReady = true;
      state.save.mockRejectedValueOnce(new Error('mock failure'));
      expect(await scope.execute('student_save_confirm')).toEqual({ ok: false, narration: labels['save_dialog.save_failed'] });
      expect(state.saving).toBe(false);
    }
  });

  it('parses orientation, option choices, confirmation, and cancel', () => {
    expect(parse('describe submission').commandId).toBe('student_submit_describe');
    expect(parse('choose adjective number 2')).toMatchObject({ commandId: 'student_submit_select_adjective', params: { choice: '2' } });
    expect(parse('choose animal Otter')).toMatchObject({ commandId: 'student_submit_select_animal', params: { choice: 'Otter' } });
    expect(parse('submit my work').commandId).toBe('student_submit_confirm');
    expect(parse('keep reviewing').commandId).toBe('student_submit_cancel');
  });

  it('resolves private codename choices by name or one-based index', () => {
    expect(resolveOption(['Calm', 'Brave'], 'second')).toEqual({ value: 'Brave', index: 2 });
    expect(resolveOption(['Otter', 'Falcon'], 'falcon')).toEqual({ value: 'Falcon', index: 2 });
    expect(resolveOption(['Otter'], 'number 3')).toBeNull();
  });

  it('requires spoken confirmation and excludes the codename from state', async () => {
    const submit = vi.fn(async () => ({ ok: true, delivery: 'mailbox' }));
    const ref = { current: {
      isOpen: true, submitting: false, codenameReady: true, canSubmit: true,
      adjectiveCount: 2, animalCount: 2, summary: { quizzes: 1 }, submissionMethod: 'mailbox',
      submit, cancel: vi.fn(), randomize: vi.fn(),
      selectAdjective: vi.fn(() => ({ value: 'Brave', index: 2 })),
      selectAnimal: vi.fn(() => ({ value: 'Falcon', index: 2 })),
    } };
    const scope = createScope(ref);
    const command = scope.getCommands().find((item) => item.id === 'student_submit_confirm');
    expect(scope).toMatchObject({ id: 'student-submit-dialog', priority: 140 });
    expect(command).toMatchObject({ risk: 'destructive', confirmation: 'always' });
    expect(command.confirmMessage).toContain('Say yes');
    expect(JSON.stringify(scope.getState())).not.toContain('Brave');
    expect(JSON.stringify(scope.getState())).not.toContain('Falcon');
    expect(await scope.execute('student_submit_confirm', {})).toMatchObject({ ok: true });
    expect(submit).toHaveBeenCalledTimes(1);
  });
  it('makes submission confirmation destination-specific and self-contained', () => {
    const makeScope = (submissionMethod) => createScope({ current: {
      isOpen: true,
      submitting: false,
      codenameReady: true,
      canSubmit: true,
      adjectiveCount: 2,
      animalCount: 2,
      summary: {},
      submissionMethod,
      submit: vi.fn(),
      cancel: vi.fn(),
      randomize: vi.fn(),
      selectAdjective: vi.fn(),
      selectAnimal: vi.fn(),
    } });
    const confirmMessage = (scope) => scope.getCommands()
      .find((item) => item.id === 'student_submit_confirm').confirmMessage;
    const mailboxMessage = confirmMessage(makeScope('mailbox'));
    const downloadMessage = confirmMessage(makeScope('download'));

    expect(mailboxMessage).toMatch(/complete work/i);
    expect(mailboxMessage).toMatch(/teacher(?:'s)? private class mailbox/i);
    expect(downloadMessage).toMatch(/complete work/i);
    expect(downloadMessage).toMatch(/(?:download|file).*(?:device)|(?:device).*(?:download|file)/i);
    expect(downloadMessage).not.toMatch(/mailbox/i);
    expect(mailboxMessage).not.toBe(downloadMessage);
    for (const message of [mailboxMessage, downloadMessage]) {
      expect(message).toMatch(/say yes/i);
      expect(message).toMatch(/(?:say )?no/i);
      expect(message).not.toMatch(/(?:configured |described )?destination described|configured destination/i);
    }
  });

  it('hides a private-codename filename from voice while reading a benign filename', async () => {
    for (const [label, source] of readAppSources()) {
      const privateFilename = 'Student_Project_Brave_Otter_2026-08-13';
      const privateScope = createSaveScopeFromAppSource(source, {
        isOpen: true,
        filenameReady: true,
        filename: privateFilename,
        filenameContainsPrivateCodename: true,
        setFilename: vi.fn(),
        save: vi.fn(),
        cancel: vi.fn(),
      });
      const privateResult = await privateScope.execute('student_save_read_filename', {});
      expect(privateResult.ok, label).toBe(true);
      expect(privateResult.narration, label).toMatch(/(?:hidden|private|not (?:be )?spoken)/i);
      expect(privateResult.narration, label).not.toContain(privateFilename);
      expect(privateResult.narration, label).not.toMatch(/brave|otter/i);

      const benignFilename = 'biology_notes_week_2';
      const benignScope = createSaveScopeFromAppSource(source, {
        isOpen: true,
        filenameReady: true,
        filename: benignFilename,
        filenameContainsPrivateCodename: false,
        setFilename: vi.fn(),
        save: vi.fn(),
        cancel: vi.fn(),
      });
      const benignResult = await benignScope.execute('student_save_read_filename', {});
      expect(benignResult.ok, label).toBe(true);
      expect(benignResult.narration, label).toContain(benignFilename);
    }
  });

  it('prevents a second voice save while a save is already in progress', async () => {
    for (const [label, source] of readAppSources()) {
      const save = vi.fn();
      const scope = createSaveScopeFromAppSource(source, {
        isOpen: true,
        filenameReady: true,
        filename: 'biology_notes',
        filenameContainsPrivateCodename: false,
        saving: true,
        isSaving: true,
        saveInProgress: true,
        setFilename: vi.fn(),
        save,
        cancel: vi.fn(),
      });
      const result = await scope.execute('student_save_confirm', {});
      expect(result.ok, label).toBe(false);
      expect(result.narration, label).toMatch(/(?:already|in progress|saving)/i);
      expect(save, label).not.toHaveBeenCalled();
    }
  });

  it('labels the save modal cancel and save controls by their actual actions in every host', () => {
    for (const [label, source] of readAppSources()) {
      const start = source.indexOf('{showSaveModal && (');
      // 2026-11-17: the Translate dialog after it is now a lazy view call (`{isTranslateModalOpen && <TranslateModalView`).
      const end = source.indexOf('{isTranslateModalOpen && ', start);
      expect(start, label).toBeGreaterThan(-1);
      expect(end, label).toBeGreaterThan(start);
      const dialog = source.slice(start, end);
      expect(dialog, label).toContain('moduleKey="SidebarPanels.SaveProjectForm"');
      const modalSource = dialog + readFileSync('view_sidebar_panels_source.jsx', 'utf8').split('function SaveProjectForm(')[1];
      const cancelButton = openingButtonTag(modalSource, 'handleSetShowSaveModalToFalse', 1);
      const saveButton = openingButtonTag(modalSource, 'executeSaveFile');
      expect(cancelButton, label).toContain("aria-label={t('common.cancel')}");
      // A button with visible translated text already has an accessible name.
      // Render the actual button so removing a stale override does not fail this
      // check, while a misleading override or an unlabeled icon-only button does.
      const buttonStart = modalSource.indexOf(saveButton);
      const jsx = modalSource.slice(buttonStart, indexOfOrThrow(modalSource, '</button>', { from: buttonStart }) + 9);
      // The button is also disabled while an encryption password is invalid. The host derives that just
      // above the modal: the real derivation lines, run on the host's own initial state (no password typed).
      const deriveStart = source.indexOf('const _saveEncryptActive = ');
      const deriveLast = source.indexOf('const _saveEncryptInvalid = ', deriveStart);
      if (deriveStart < 0 || deriveLast < 0) throw new Error(label + ': save-encryption validity derivation not found');
      const derive = source.slice(deriveStart, indexOfOrThrow(source, '\n', { from: deriveLast }) + 1);
      const encryptState = "const saveType = null, saveEncryptPassword = '', saveEncryptPasswordConfirm = '';\n";
      const code = transformSync('const element = (' + jsx + ');', {
        plugins: [[require.resolve('@babel/plugin-transform-react-jsx'), { runtime: 'classic' }]],
        babelrc: false, configFile: false,
      }).code;
      const render = new Function('React', 't', 'isProjectSaving', 'saveFileName', 'executeSaveFile', 'Loader2', 'Save', encryptState + derive + code + '; return element;');
      const labels = { 'common.save': 'Save', 'common.saving': 'Saving…', 'modals.save_project.save_btn': 'Save' };
      for (const busy of [false, true]) {
        const host = document.createElement('div');
        host.innerHTML = renderToStaticMarkup(render(React, key => labels[key] || key, busy, 'Lesson', () => {}, () => null, () => null));
        const button = host.querySelector('button');
        expect((button.getAttribute('aria-label') || button.textContent).trim(), label).toBe(busy ? 'Saving…' : 'Save');
        expect(button.disabled, label).toBe(busy);
      }
    }
  });



  it('keeps save privacy-confirmed, validation-bound, and host-synchronized', () => {
    const root = readFileSync('AlloFlowANTI.txt', 'utf8');
    const mirror = readFileSync('desktop/web-app/src/AlloFlowANTI.txt', 'utf8');
    const app = readFileSync('desktop/web-app/src/App.jsx', 'utf8');
    for (const needle of ["id: 'student-save-dialog'", "id: 'student_save_confirm'", 'privacyConfirmed: true']) {
      expect(root).toContain(needle);
      expect(mirror).toContain(needle);
      expect(app).toContain(needle);
    }
    expect(root).toContain("confirmation: 'always'");
    expect(root).toContain('codename-linked voice recordings or private reflections');
    const save = vi.fn();
    const scope = createSaveScopeFromAppSource(root, { isOpen: true, filenameReady: false, filename: '', save });
    expect(scope.execute('student_save_confirm')).toEqual({ ok: false, narration: 'A filename is required before saving.' });
    expect(save).not.toHaveBeenCalled();
    expect(mirror).toBe(app);
  });
});

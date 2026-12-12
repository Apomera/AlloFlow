import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { deliveredUI } from './helpers/delivered_ui.js';

const load = (name, browser) => {
  const module = readFileSync('desktop/web-app/public/' + name + '_module.js', 'utf8');
  new Function('window', module)(browser);
};
const isolated = { React: {}, AlloModules: {} };
load('allo_command_context', isolated);
const commands = { React: {}, AlloModules: {} };
load('allo_commands', commands);
const api = commands.AlloModules.AlloCommands;
const fr = deliveredUI('french');
const ja = deliveredUI('japanese');
const ar = deliveredUI('arabic');
const es = deliveredUI('spanish_latin_america');
const make = (overrides = {}) => isolated.AlloModules.buildAlloCommandContext({
  __live: { getSpeechLangCode: () => 'en-US' },
  _contextualSuggestionRef: { current: null },
  _alloCmdCtxRef: { current: null },
  _alloVoiceInputAvailable: () => true,
  _alloStudentSafeResources: items => items,
  history: [], isTeacherMode: true, hasSelectedMode: true, hasSelectedRole: true,
  ...overrides
});
const localized = (language, locale, pack, state) => make({
  currentUiLanguage: language, __live: { getSpeechLangCode: () => locale }, t: pack.t, ...state
});
const spanish = state => localized('Spanish (Latin America)', 'es-419', es, state);
const map = state => ({
  lessonMapMode: true, lessonMapSurface: 'map',
  lessonMapVoiceSurfaceRef: { current: { getState: () => state } }
});

describe('voice orientation in the delivered classroom UI', () => {
  it('keeps languages independent when one screen is still speaking after another opens', () => {
    const title = '$& $1 {choices} {message} 🪴';
    const state = { confirmDialog: { message: title } };
    const french = localized('French', 'fr', fr, state);
    const japanese = localized('Japanese', 'ja', ja, state);
    const english = make(state);
    for (const [ctx, pack, lang] of [[japanese, ja, 'ja'], [french, fr, 'fr'], [japanese, ja, 'ja']]) {
      const choices = new Intl.ListFormat(lang, { type: 'disjunction' }).format(['confirm', 'cancel']);
      expect(ctx.describeCurrentScreen()).toBe(pack.t('cmd_context.orientation.confirm', { message: title, choices }));
    }
    expect(english.describeCurrentScreen()).toBe('A confirmation dialog is open. ' + title + ' Say confirm or cancel.');
  });

  it('never includes entered answers or access codes in spoken prompt guidance', () => {
    const prompt = { promptDialog: { title: 'A & B', value: 'private-answer', defaultValue: 'secret' } };
    const ctx = localized('Arabic', 'ar', ar, prompt);
    expect(ctx.describeCurrentScreen()).toBe(ar.t('cmd_context.orientation.prompt',
      { message: 'A & B', enter: 'enter', cancel: 'cancel' }));
    const gate = localized('Arabic', 'ar', ar, { isGateOpen: true, accessCode: 'private-code' });
    expect(gate.describeCurrentScreen()).toBe(ar.t('cmd_context.ui.protected_educator_access_is_open_enter'));
    expect([gate.describeCurrentScreen(), ...gate.listCurrentActions()].join(' ')).not.toContain('private-code');
  });

  it('speaks ordered lesson paths, resource titles and walkthrough positions with the current pack', () => {
    const review = state => localized('French', 'fr', fr, state).describeCurrentScreen();
    for (const branch of ['lesson', 'packets', 'grab', 'choose']) {
      const path = fr.t('cmd_context.orientation.map_' + branch);
      expect(review(map({ branch, builtCount: 0 }))).toBe(fr.t('cmd_context.orientation.map_start', { path }));
      for (const count of [1, 3]) {
        expect(review(map({ branch, builtCount: count }))).toBe(fr.t('cmd_context.orientation.map_built',
          { path, count, preview: 'preview my lesson' }));
      }
    }
    const title = 'Forêt $& {total}';
    expect(review(map({ pendingBotPlan: { summary: title } }))).toBe(fr.t('cmd_context.orientation.draft',
      { summary: title, build: 'build it', cancel: 'cancel plan' }));
    const viewer = { generatedContent: { title, type: 'quiz' }, getDefaultTitle: () => 'Questionnaire' };
    expect(review(viewer)).toBe(title + '. ' + fr.t('cmd_context.orientation.viewing_resource', { type: 'Questionnaire' }));
    expect(review({ walkthroughActive: true, getWalkthroughVoiceState: () => ({
      active: true, currentTitle: title, total: 4, index: 2
    }) })).toBe(fr.t('cmd_context.orientation.preview', {
      current: 3, total: 4, title, choices: 'read this, next step, previous step ou exit preview'
    }));
  });

  it('keeps translated action labels available during command registry startup', () => {
    const learner = localized('Japanese', 'ja', ja, {
      isTeacherMode: false, generatedContent: { type: 'quiz' },
      history: [{ type: 'directions', title: 'Directions' }, { type: 'quiz' }],
      _alloNormalizeDirectionsData: () => ({ objectives: [] })
    });
    const launch = localized('Arabic', 'ar', ar, { hasSelectedMode: false });
    expect(launch.listCurrentActions()).toEqual([
      ar.t('cmd_context.orientation.teach_class'), ar.t('cmd_context.orientation.help_child'),
      ar.t('launch_pad.learn_independently'), ar.t('cmd_context.ui.choose_student'),
      ar.t('cmd_context.ui.enable_voice_access')
    ]);
    expect(learner.listCurrentActions()).toEqual(expect.arrayContaining(
      ['check_progress', 'next_step', 'save', 'submit', 'feedback'].map(id => ja.t('cmd_context.orientation.' + id))
    ));
    expect(learner.listCurrentActions()).not.toContain(ja.t('cmd_context.orientation.export'));
  });

  it('falls back on missing, malformed, and older messages without exposing translation keys', () => {
    const state = { showSessionStartOptions: true };
    const expected = make(state).describeCurrentScreen();
    expect(expected).toContain('Nothing has been sent to students yet.');
    for (const t of [key => key, () => '  ', () => null, () => { throw Error('late'); },
      () => 'Old message', () => '{choices} {choices}', () => '{choices} {unknown}', () => '{choices} {broken']) {
      expect(make({ ...state, t }).describeCurrentScreen()).toBe(expected);
    }
  });
});

describe('Spanish phrases advertised by voice orientation', () => {
  it('advertises a recognized launch alias for each role without picking one', () => {
    const ctx = spanish({ hasSelectedMode: false });
    const commands = api.buildAlloCommands(ctx);
    const screen = ctx.describeCurrentScreen();
    for (const [role, phrase] of Object.entries({
      teacher: 'enseñar una clase', parent: 'ayudar a mi hijo',
      independent: 'aprender por mi cuenta', student: 'soy estudiante'
    })) {
      expect(screen).toContain(phrase);
      const command = commands.find(item => item.id === 'onboarding_' + role + '_role');
      expect(command.aliases).toContain(phrase.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
    }
    expect(ctx.onboardingStage).toBe('path');
  });

  const cases = [
    ['ConfirmDialog', { confirmDialog: { title: '¿Continuar?' } }, [
      ['confirmar', 'confirm_dialog_accept'], ['cancelar', 'confirm_dialog_cancel']
    ]],
    ['PromptDialog', { promptDialog: { title: '¿Nombre?' } }, [
      ['escribir', 'prompt_dialog_submit', ' Ana María'], ['cancelar', 'prompt_dialog_cancel']
    ]],
    ['DeliveryReviewDialog', { showSessionStartOptions: true }, [
      ['preparar lección en vivo', 'delivery_open_prep'], ['compartir por QR', 'delivery_launch_live'],
      ['imprimir o exportar', 'delivery_open_export'], ['cancelar', 'delivery_cancel']
    ]],
    ['DeliveryReviewDialog', { showLiveLessonPrep: true }, [
      ['vista previa', 'delivery_start_walkthrough'], ['volver a opciones', 'delivery_open_options'],
      ['cerrar', 'delivery_cancel']
    ]],
    ['StudyTimerDialog', { showStudyTimerModal: true }, [
      ['iniciar temporizador', 'timer_start'], ['pausar temporizador', 'timer_pause'],
      ['poner temporizador a 15 minutos', 'timer_set_minutes'], ['cuánto tiempo queda', 'timer_describe'],
      ['cerrar', 'timer_close']
    ]],
    ['AuditCloseConfirm', { showCloseConfirm: true }, [
      ['guardar y cerrar', 'audit_close_save'], ['descartar y cerrar', 'audit_close_discard'], ['cancelar', 'audit_close_cancel']
    ]],
    ['SourceGeneratorDialog', { showSourceGen: true }, [
      ['tema', 'source_gen_set_topic', ' fotosíntesis'], ['nivel', 'source_gen_set_level', ' 5'],
      ['extensión', 'source_gen_set_length', ' 100'], ['tono', 'source_gen_set_tone', ' narrativo'],
      ['generar texto', 'source_gen_generate'], ['cerrar', 'source_gen_close']
    ]],
    ['UrlSourceDialog', { showUrlInput: true }, [
      ['buscar sobre', 'url_source_set_query', ' luz'], ['enlace', 'url_source_set_url', ' https://example.invalid'],
      ['importar enlace', 'url_source_fetch'], ['cerrar', 'url_source_close']
    ]],
    ['LessonWalkthroughCommand', { walkthroughActive: true, getWalkthroughVoiceState: () => ({ active: true, total: 4 }) }, [
      ['leer esto', 'walkthrough_read'], ['siguiente paso', 'walkthrough_next'],
      ['paso anterior', 'walkthrough_previous'], ['salir de la vista previa', 'walkthrough_exit']
    ]],
    ['LessonViewerCommand', { lessonMapMode: true, lessonMapSurface: 'viewer', generatedContent: { type: 'quiz' } }, [
      ['leer esto', 'viewer_read'], ['vista previa de la lección', 'viewer_start_walkthrough'],
      ['volver al mapa de lección', 'viewer_back_to_map']
    ]]
  ];
  it.each(cases)('matches the %s parser without triggering an action', (kind, state, phrases) => {
    const invoke = vi.fn();
    const ctx = spanish(state);
    const dialog = api['create' + kind + 'Adapter']({ getState: () => ({ active: true, isOpen: true, total: 4 }), invoke });
    const text = ctx.describeCurrentScreen();
    expect(ctx.appLanguage).toBe('Spanish (Latin America)');
    for (const [phrase, commandId, argument = ''] of phrases) {
      expect(text).toContain(phrase);
      expect(dialog.parse(phrase + argument, ctx)?.commandId).toBe(commandId);
    }
    expect(invoke).not.toHaveBeenCalled();
  });

  it('handles inverted punctuation and decomposed accents and preserves dictated names', () => {
    const ctx = spanish({ showStudyTimerModal: true });
    const timer = api.createStudyTimerDialogAdapter();
    for (const value of ['¿Cuánto tiempo queda?', 'Cuánto tiempo queda'.normalize('NFD'), 'cuanto tiempo queda']) {
      expect(timer.parse(value, ctx)?.commandId).toBe('timer_describe');
    }
    expect(timer.parse('¿Qué puedo decir?', ctx)?.commandId).toBe('timer_list_actions');
    expect(timer.parse('Poner 15 minutos', ctx)?.params).toMatchObject({ minutes: 15, start: false, extend: false });
    expect(timer.parse('Objetivo Leer “Los años”', ctx)?.params.task).toBe('Leer “Los años”');
    expect(api.createSourceGeneratorDialogAdapter().parse('Tema El Niño', ctx)?.params.topic).toBe('El Niño');
    expect(api.createConfirmDialogAdapter().parse('¿Confirmar?', ctx)).toBeNull();
  });
});

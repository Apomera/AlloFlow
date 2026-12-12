import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { deliveredUI, fromPack } from './helpers/delivered_ui.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const en = deliveredUI('en');
const fr = deliveredUI('french');
const ar = deliveredUI('arabic');
const karen = deliveredUI('karen');
const select = selector => host.querySelector(selector);
const all = selector => Array.from(host.querySelectorAll(selector));
const press = async button => act(async () => button.click());
const apply = (label, params) => label.replace(/\{(\w+)\}/g, (_, key) => params[key]);
let host, root, view, commands, voice, props, recognizer;
class FakeRecognition {
  constructor() { recognizer = this; }
  start() {}
  stop() {}
  abort() {}
}

beforeAll(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('React', React);
  window.React = React;
  for (const file of ['view_voice_commands_module.js', 'voice_module.js', 'allo_commands_module.js']) loadAlloModule(file);
  view = window.AlloModules.VoiceCommandsView;
  commands = window.AlloModules.AlloCommands;
  voice = window.AlloFlowVoice;
});
beforeEach(() => {
  window.SpeechRecognition = FakeRecognition;
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  props = { handleVoiceQuickCommand: vi.fn(), stopVoice: vi.fn(), setShowVoiceHelpModal: vi.fn() };
  window.__alloT = fr.t;
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  for (const name of ['SpeechRecognition', '__alloT', '__alloVoiceLoop']) delete window[name];
  localStorage.removeItem('allo_voice_engine');
  localStorage.removeItem('alloflow_voice_pref');
  document.documentElement.removeAttribute('lang');
  vi.restoreAllMocks();
  vi.useRealTimers();
});
afterAll(() => vi.unstubAllGlobals());
async function render(language, opts = {}) {
  window.__alloT = language.t;
  await act(async () => root.render(React.createElement(view, { ...props, t: language.t, ...opts })));
}

describe('the translated voice guide', () => {
  it('labels every known action and keeps each canonical spoken phrase intact in all review strips', async () => {
    const catalog = fr.pack.voice;
    const seen = new Set();
    const active = { t: (key, ...args) => { seen.add(key); return fr.t(key, ...args); } };
    const screens = [...Object.keys(catalog.screen).map(name => name.replace(/_/g, '-')), 'delivery', 'ai-setup'];
    expect(screens).toHaveLength(33);
    for (const reviewKind of screens) {
      await render(active, { reviewKind });
      const strip = select('[data-voice-review-strip]');
      expect(strip?.getAttribute('aria-label')).toBe(catalog.review_strip_aria);
      const title = catalog.screen[reviewKind.replace(/-/g, '_')];
      const hint = reviewKind === 'delivery' ? catalog.review_delivery : reviewKind === 'ai-setup' ? catalog.review_ai
        : apply(catalog.review_hint, { screen: title });
      expect(strip.querySelector('[role=status]').textContent).toContain(hint);
      const buttons = all('[data-review-voice-chip]');
      expect(buttons.length).toBeGreaterThan(1);
      for (const button of buttons) {
        const command = button.dataset.reviewVoiceChip;
        expect(button.querySelector('bdi[lang=en]').textContent).toBe('“' + command + '”');
        expect(button.title).toContain(command);
        await press(button);
        expect(props.handleVoiceQuickCommand).toHaveBeenLastCalledWith(command);
      }
    }
    await render(active, { showVoiceHelpModal: true });
    const expected = Object.keys(readJson('translations/pending/voice-actions-en.json'));
    expect([...seen].filter(k => k.startsWith('voice.actions.')).sort()).toEqual(expected.sort());
    expect([...seen].filter(k => k.startsWith('voice.actions.')).every(k => fr.t(k) !== en.t(k))).toBe(true);
    expect(host.textContent).not.toMatch(/\{(?:screen|toggle|space|command)\}/);
    expect(host.textContent).toContain('Alt+Shift+V');
    expect(all('bdi[lang=es]').map(b => b.textContent)).toEqual(['“Sí”', '“Cancelar”']);
  });
  it('uses the latest UI language without changing the executing command or dynamic actions', async () => {
    const opts = { showVoiceHelpModal: true, screenActions: ['Save now', 'Save now', 'Student-defined $&', 2, ''] };
    await render(fr, opts);
    expect(select('#allo-voice-help-title').textContent).toBe(fr.pack.voice.help_title);
    expect(host.textContent).toContain(fr.pack.voice.actions.save_now);
    await render(ar, opts);
    expect(host.textContent).toContain(ar.pack.voice.actions.save_now);
    expect(host.textContent).not.toContain(fr.pack.voice.actions.save_now);
    const dynamic = all('button').filter(b => b.textContent.includes('Student-defined'));
    expect(dynamic).toHaveLength(1);
    await press(dynamic[0]);
    expect(props.handleVoiceQuickCommand).toHaveBeenLastCalledWith('Student-defined $&');
    expect(props.setShowVoiceHelpModal).toHaveBeenLastCalledWith(false);
    const custom = fromPack({ voice: { actions: { save_now: 'Discard and close' } } });
    await render({ t: custom }, opts);
    const save = all('button').find(b => b.textContent.includes('“Save now”'));
    expect(save.textContent).toContain('Discard and close');
    await press(save);
    expect(props.handleVoiceQuickCommand).toHaveBeenLastCalledWith('Save now');
  });
  it('labels a live engine from its identifier after switching packs and isolates the interim transcript', async () => {
    const status = { owner: 'agent-command', state: 'starting', engine: 'gemini-audio', engineLabel: 'stale label' };
    const opts = { showDock: true, hasSelectedMode: true, alloVoiceSessionStatus: status };
    await render(fr, opts);
    expect(host.textContent).toContain(fr.pack.voice.starting_badge);
    expect(host.textContent).toContain(fr.pack.voice.engine_gemini);
    expect(host.textContent).not.toContain('stale label');
    const loop = window.__alloVoiceLoop = { getState: () => ({ patientMode: true }), pause: vi.fn(), resume: vi.fn() };
    for (const [state, badge] of [['listening', 'listening_badge'], ['speaking', 'speaking_badge'],
      ['recovering', 'processing_badge'], ['transcribing', 'processing_badge'], ['paused', 'paused_badge']]) {
      status.state = state;
      await render(ar, { ...opts, voiceInterimText: '   $& {text} (2)   ' });
      expect(select('[data-voice-global-dock]').getAttribute('aria-label')).toBe(ar.pack.voice.global_dock_aria);
      expect(host.textContent).toContain(ar.pack.voice[badge]);
      expect(host.textContent).toContain(ar.pack.voice.engine_gemini);
      expect(select('[data-voice-interim]').textContent).toBe(apply(ar.pack.voice.hearing, { text: '\u2068$& {text} (2)\u2069' }));
      expect(select('[data-voice-dock-patient]').getAttribute('aria-pressed')).toBe('true');
    }
    await press(select('[data-voice-dock-pause]'));
    expect(loop.resume).toHaveBeenCalledOnce();
    await press(select('[data-voice-dock-stop]'));
    expect(props.stopVoice).toHaveBeenCalledOnce();
    await render(karen, { ...opts, voiceInterimText: '' });
    expect(host.textContent).toContain(karen.pack.voice.patient_badge);
    expect(select('[data-voice-interim]')).toBeNull();
  });
  it('keeps working with an older pack or an unknown review kind', async () => {
    await render({ t: fromPack({ common: { close: 'Fermer' } }) }, { reviewKind: 'ai-setup' });
    expect(host.textContent).toContain(en.pack.voice.review_ai);
    await render({ t: undefined }, { reviewKind: 'constructor' });
    expect(select('[data-voice-review-strip]')).toBeNull();
  });
});

describe('voice state and command safety in a translated UI', () => {
  it('keeps local, cloud, browser and disabled input disclosures distinct across a language switch', () => {
    for (const language of [fr, ar, karen]) {
      window.__alloT = language.t;
      const labels = language.pack.voice;
      for (const [choice, engine, label, privacy] of [
        ['whisper', 'browser-whisper', 'engine_whisper', 'audio_local'],
        ['gemini', 'gemini-audio', 'engine_gemini', 'audio_gemini'],
        ['webspeech', 'web-speech', 'engine_browser', 'audio_browser'],
        ['off', 'off', 'engine_off', 'audio_off'],
      ]) {
        expect(voice.voiceEngineDescriptor(choice)).toMatchObject({ engine, engineLabel: labels[label], privacy: labels[privacy] });
      }
      expect(voice.resolveHandsFreeEngine({ engine: 'off' })).toMatchObject({ supported: false, reason: labels.input_disabled });
    }
    window.__alloT = () => { throw Error('missing catalog'); };
    expect(voice.voiceEngineDescriptor('gemini').privacy).toBe(en.pack.voice.audio_gemini);
  });

  it.each([
    ['not-allowed', 'voice.microphone_permission_denied'],
    ['audio-capture', 'voice.microphone_not_detected'],
    ['NotReadableError', 'voice.microphone_busy'],
    ['network', 'voice.network_error'],
    ['no-speech', 'voice.no_speech_detected'],
    ['not-allowed', 'launch_pad.mic_gate_left_off', true],
  ])('handles %s as %s without exposing provider details', (error, key, leftOff = false) => {
    const states = [];
    const controller = voice.createDictationController({ engine: 'webspeech', onStateChange: s => states.push(s) });
    expect(controller.start()).toBe(true);
    expect(controller.getStatus()).toMatchObject({ engineLabel: fr.pack.voice.engine_browser, privacy: fr.pack.voice.audio_browser });
    window.__alloT = ar.t;
    recognizer.onerror({ error, message: 'private text from provider', alloMicLeftOff: leftOff });
    const state = states.find(s => s.message === ar.t(key));
    expect(state).toBeDefined();
    expect(state.state).toBe(leftOff || error === 'no-speech' ? 'idle' : 'error');
    expect(states.map(s => s.message).join('|')).not.toContain('private text from provider');
    if (leftOff) expect(state.reason).toBe('mic-left-off');
  });

  it('leaves the recognized confirmation words under the control of the input language', () => {
    const execute = vi.fn(() => 'OK');
    const remove = commands.registerCommandScope({ id: 'locale-check',
      getCommands: () => [{ id: 'clear_answers', risk: 'destructive', confirmMessage: 'Effacer les réponses ?' }], execute });
    try {
      const ctx = { t: fr.t, voiceLang: 'es-MX' };
      const kernel = commands.createCommandKernel(ctx, { channel: 'voice' });
      const run = () => kernel.execute('clear_answers', {}, { scopeId: 'locale-check' });
      const pending = run();
      expect(pending.confirmationRequired).toBe(true);
      expect(pending.narration).toContain(apply(fr.pack.voice.confirm_short, { yes: 'sí', no: 'no' }));
      expect(kernel.confirm('repetir detalles')).toMatchObject({ repeated: true, narration: pending.narration });
      expect(kernel.confirm('oui')).toMatchObject({ confirmationRequired: true });
      expect(kernel.confirm('no')).toMatchObject({ cancelled: true });
      expect(execute).not.toHaveBeenCalled();
      ctx.t = ar.t;
      ctx.voiceLang = 'en-US';
      expect(run().narration).toContain(apply(ar.pack.voice.confirm_short, { yes: 'yes', no: 'no' }));
      expect(kernel.confirm('repeat details')).toMatchObject({ repeated: true });
      expect(execute).not.toHaveBeenCalled();
      kernel.confirm('yes');
      expect(execute).toHaveBeenCalledOnce();
    } finally { remove(); }
  });

  it.each([['fr-FR', fr], ['ar-EG', ar], ['ksw', karen]])('uses localized pause units or a complete fallback for %s', async (lang, language) => {
    vi.useFakeTimers();
    document.documentElement.lang = lang;
    localStorage.setItem('allo_voice_engine', 'webspeech');
    const ctx = { t: language.t, setVoiceActive: vi.fn(), addToast: vi.fn(), voiceSpeakReplies: false };
    const loop = commands.createVoiceLoop(() => ctx, { voiceCoordinator: {} });
    try {
      expect(loop.start()).toBe(true);
      const final = [{ transcript: 'pause listening for 2 minutes', confidence: 0.99 }];
      final.isFinal = true;
      recognizer.onresult({ results: [final] });
      for (let i = 0; i < 8; ++i) await Promise.resolve();
      const nativeUnits = Intl.NumberFormat.supportedLocalesOf([lang]).length;
      const message = nativeUnits
        ? apply(language.pack.voice.paused_for_duration, { duration: new Intl.NumberFormat(lang, { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(2) })
        : apply(language.pack.voice.pause_minutes, { count: new Intl.NumberFormat(lang).format(2) });
      expect(ctx.addToast).toHaveBeenCalledWith(message, 'info');
      expect(loop.isPaused()).toBe(true);
      await vi.advanceTimersByTimeAsync(120000);
      expect(loop.isPaused()).toBe(false);
    } finally { loop.stop(); vi.clearAllTimers(); }
  });
});

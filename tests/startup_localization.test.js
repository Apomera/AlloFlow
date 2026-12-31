import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const read = file => readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));
const source = read('AlloFlowANTI.txt');
const strings = json('ui_strings_boot.js');
const hook = sliceBetween(source, 'const _alloPreparedLanguageSlugs = ', 'export const LanguageContext =', { file: 'AlloFlowANTI.txt' });
const getHook = new Function('React', 'services',
  'const {useState,useCallback,useRef,useEffect}=React;' +
  'const {_translationFetchWithTimeout,storageDB,_alloRefreshCachedLanguagePack,translateChunk,UI_STRINGS}=services;' +
  'const ALLO_LANG_STEM_SHARD_COUNT=3,_alloAllStemShardsRequested=true,_alloFetchLanguageStemShards=services.fetchStem;' +
  'const _alloDeepMerge=(a,b)=>({...a,...b});' +
  'const _alloUiStringsRevision=0, WORD_SOUNDS_STRINGS={}, _alloStemStringsRequested=false, TRANSLATION_VERSION="v1";' +
  'const _alloLanguagePackUrls=slug=>["./lang/"+slug+".js"], _alloParseUntrustedObject=JSON.parse;' +
  'const _translationThrowIfAborted=signal=>signal.throwIfAborted(), sanitizeLanguagePack=p=>p, debugLog=()=>{}, warnLog=()=>{};' +
  hook + 'return {useTranslation, slugs:_alloPreparedLanguageSlugs};');
const tags = { English: 'en-US', French: 'fr-FR', Arabic: 'ar-SA', Karen: 'ksw' };
const packs = {};
const missing = { ok: false, status: 404 };
const response = pack => ({ ok: true, text: async () => JSON.stringify(pack) });
function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

let React, act, createRoot, Context, LaunchPad, Selector, host, root, active;
let readPack, fetchPack, fetchManifest, fetchStem, refresh, generate, hookAPI, cache, choose;
const query = selector => host.querySelector(selector);
const click = async selector => {
  const button = query(selector);
  expect(button, selector).toBeTruthy();
  await act(async () => button.click());
};
function Harness({ language, header, apiKey, props, surface }) {
  active = hookAPI.useTranslation(language, apiKey);
  const value = { ...active, currentUiLanguage: language, setUiLanguage: choose };
  return React.createElement(Context.Provider, { value }, React.createElement(surface || (header ? Selector : LaunchPad),
    { APP_CONFIG: {}, onChooseRole: () => {}, enableVoiceAccess: () => {}, ...props }));
}
async function render(language, options = {}) {
  await act(async () => root.render(React.createElement(Harness, { language, ...options })));
}
beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  global.React = window.React = React;
  Context = window.AlloLanguageContext = React.createContext({});
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  for (const component of ['view_launch_pad_module.js', 'ui_language_selector_module.js', 'speech_setup_module.js']) loadAlloModule(component);
  LaunchPad = window.AlloModules.LaunchPadView;
  Selector = window.AlloModules.UILanguageSelector;
  for (const slug of ['french', 'arabic', 'karen']) {
    packs[slug] = json('desktop/web-app/public/lang/' + slug + '.js');
  }
});
beforeEach(() => {
  cache = new Map();
  for (const name of ['French', 'Arabic', 'Karen']) cache.set('allo_lang_' + name + '_v1', packs[name.toLowerCase()]);
  readPack = vi.fn(async key => cache.get(key));
  fetchPack = vi.fn(async () => missing);
  fetchStem = vi.fn();
  fetchManifest = vi.fn(async () => ({ ok: true, json: async () => ({ available: [{ display: 'Arabic' }] }) }));
  refresh = vi.fn(async () => {});
  generate = vi.fn();
  choose = vi.fn();
  vi.stubGlobal('fetch', fetchManifest);
  window.idbKeyval = {};
  window.AlloFlowLang = { bcp47Full: name => tags[name] };
  window.AlloModules.AlloCommands = { modelCache: { hasWhisper: async () => false, hasKokoro: async () => false } };
  delete window.AlloLangMatcher;
  hookAPI = getHook(React, {
    storageDB: { get: readPack, set: async (key, value) => cache.set(key, value) },
    _translationFetchWithTimeout: fetchPack, _alloRefreshCachedLanguagePack: refresh,
    UI_STRINGS: strings, translateChunk: generate, fetchStem
  });
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  for (const name of ['AlloFlowVoice', '__loadKokoroTTS', '__alloOfflineOnly', 'idbKeyval', 'AlloFlowLang',
    '__alloEnsureLangStemPack', 'AlloSpeechPlayer', '_isIOSCanvasEnv']) delete window[name];
  delete window.AlloModules.AlloCommands;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('starting with a saved language on a filtered school network', () => {
  it('recognizes every prepared language even before the lazy matcher arrives', () => {
    const expected = json('lang/manifest.json').available.map(entry => entry.slug).sort();
    expect([...hookAPI.slugs].sort()).toEqual(expected);
  });
  it('retries only the missing STEM translations after a partial download, including after reopening', async () => {
    window.__alloBuildStamp = { hash: 'local-language-test' };
    try {
      await render('French');
      const key = 'allo_lang_French_v1_stem_meta';
      fetchStem.mockResolvedValueOnce({
        stem: { labA: { label: 'Calcul' } }, loadedShards: [1, 3], expectedCount: 3, loadedCount: 2
      });
      await act(async () => { expect(await window.__alloEnsureLangStemPack()).toBe(false); });
      expect(fetchStem.mock.calls[0][0].shardIndices).toEqual([1, 2, 3]);
      expect(cache.get(key)).toMatchObject({ partial: true, loadedShards: [1, 3] });
      await render('English');
      await render('French');
      fetchStem.mockResolvedValueOnce({ stem: null, loadedShards: [], expectedCount: 1, loadedCount: 0 });
      await act(async () => { expect(await window.__alloEnsureLangStemPack()).toBe(false); });
      fetchStem.mockResolvedValueOnce({
        stem: { labB: { label: 'Plantes' } }, loadedShards: [2], expectedCount: 1, loadedCount: 1
      });
      await act(async () => { expect(await window.__alloEnsureLangStemPack()).toBe(true); });
      expect(fetchStem.mock.calls.slice(1).map(([job]) => job.shardIndices)).toEqual([[2], [2]]);
      expect(cache.get(key)).toMatchObject({ partial: false, loadedShards: [1, 2, 3] });
      expect(active.t('stem.labA.label')).toBe('Calcul');
      expect(active.t('stem.labB.label')).toBe('Plantes');
    } finally {
      delete window.__alloBuildStamp;
    }
  });
  it('refreshes only once, preserves the working UI and reads the next language from the device', async () => {
    await render('French');
    expect(fetchPack).not.toHaveBeenCalled();
    expect(query('.lp-lang-trigger').textContent).toContain('Français');
    await act(async () => active.regenerateLanguage());
    expect(fetchPack).toHaveBeenCalledTimes(1);
    expect(active.languageLoadState).toBe('error');
    expect(active.appliedUiLanguage).toBe('French');
    expect(query('[data-ui-lang-retry]').textContent).toBe(packs.french.live_share.try_again);
    expect(query('.lp-lang-notice').textContent).toContain(packs.french.language_selector.status_pack_unreachable.replace('{lang}', 'French'));
    await render('Arabic');
    expect(readPack).toHaveBeenLastCalledWith('allo_lang_Arabic_v1');
    expect(active.appliedUiLanguage).toBe('Arabic');
    expect(active.progress).toBe(0);
    expect(refresh).toHaveBeenCalledTimes(2);
    expect(fetchPack).toHaveBeenCalledTimes(1);
    expect(query('[data-ui-lang-retry]')).toBeNull();
    expect(query('.lp-lang-trigger bdi').lang).toBe('ar-SA');
  });
  it('keeps the language of the visible UI during failure, and retries the requested pack', async () => {
    cache.delete('allo_lang_French_v1');
    await render('Arabic');
    await render('French', { apiKey: 'synthetic' });
    expect(active.appliedUiLanguage).toBe('Arabic');
    expect(query('.lp-lang-trigger').textContent).toContain('العربية');
    expect(query('.lp-lang-notice').textContent).toContain('French');
    expect(fetchPack.mock.calls.map(call => call[0])).toEqual(['./lang/french.js']);
    expect(generate).not.toHaveBeenCalled();
    fetchPack.mockResolvedValueOnce(response(packs.french));
    await click('[data-ui-lang-retry]');
    expect(active.appliedUiLanguage).toBe('French');
    expect(query('.lp-lang-notice')).toBeNull();
    expect(document.activeElement).toBe(query('.lp-lang-trigger'));
    expect(query('.lp-lang-trigger').getAttribute('aria-label')).toContain('Français');
  });
  it('allows escape from an unfinished check and ignores a late pack response', async () => {
    const request = deferred();
    fetchPack.mockReturnValueOnce(request.promise);
    cache.delete('allo_lang_Arabic_v1');
    await render('French');
    await render('Arabic');
    expect(active.languageLoadState).toBe('checking');
    expect(query('.lp-lang-trigger').getAttribute('aria-disabled')).toBe('false');
    await click('.lp-lang-trigger');
    await click('[aria-pressed="true"].lp-lang-item');
    expect(choose).toHaveBeenCalledWith('French');
    await render('French');
    await act(async () => request.resolve(response(packs.arabic)));
    expect(active.appliedUiLanguage).toBe('French');
    expect(query('.lp-lang-trigger').textContent).toContain('Français');
    expect(cache.has('allo_lang_Arabic_v1')).toBe(false);
  });
});

describe('launch screen and language menu in the shipped modules', () => {
  it('changes the whole microphone explanation, including the optional controls, without reopening', async () => {
    const props = { micPermissionStatus: 'denied', t: () => 'Stale translator' };
    for (const [language, pack] of [['French', packs.french], ['Arabic', packs.arabic], ['Karen', packs.karen]]) {
      await render(language, { props });
      const lp = pack.launch_pad;
      expect(query('#launch-pad-voice-access-description').textContent).toBe(lp.voice_access_desc + ' ' + lp.voice_access_optional);
      expect(host.textContent).toContain(lp.voice_access_denied_status);
      expect(query('[data-launch-pad-voice-access]').getAttribute('aria-label')).toBe(lp.voice_access_retry);
      expect(query('.lp-lang-trigger').getAttribute('aria-label')).toContain(lp.change_language);
      expect(host.textContent).not.toContain('Stale translator');
    }
    await click('[data-pathway="student"]');
    expect(query('#launch-pad-class-code').dir).toBe('ltr');
  });
  it('keeps all options offline, marks the current draft, and avoids duplicate English and Custom options', async () => {
    window.__alloOfflineOnly = true;
    fetchManifest.mockResolvedValueOnce({ ok: true, json: async () => ({ available: [] }) });
    await render('Arabic');
    await click('.lp-lang-trigger');
    const options = [...host.querySelectorAll('.lp-lang-item')];
    const prepared = json('lang/manifest.json').available.length;
    expect(options).toHaveLength(prepared + 1);
    expect(options.find(item => item.textContent.includes('Leb Acholi')).textContent)
      .toContain(packs.arabic.launch_pad.ui.partial_draft_needs_a_native_reviewer);
    expect(query('.lp-lang-item[aria-pressed="true"] bdi').lang).toBe('ar-SA');
    fetchManifest.mockResolvedValueOnce({ ok: true, json: async () => ({ available: [
      { display: 'English' }, { display: 'Custom' }, null, { display: '  Arabic  ' }, { display: 'Arabic' },
      { display: 'Chin (Falam)', provenance: 'english-passthrough' }, { display: 'French', endonym: {} }
    ] }) });
    await render('Arabic', { header: true });
    expect(host.querySelectorAll('select option').length).toBeLessThan(prepared + 2);
    expect(query('option[value="Arabic"]').textContent).toContain('العربية');
    expect(query('option[value="French"]').textContent).toContain('Français');
    expect(query('option[value="Chin (Falam)"]')).toBeNull();
    expect(query('option[value="Maay Maay"]')).toBeNull();
    expect(query('option[value="Acholi"]')).toBeNull();
    const groups = [...host.querySelectorAll('select optgroup')];
    expect(groups).toHaveLength(2);
    expect([...groups[0].querySelectorAll('option')].some(o => o.value === 'French')).toBe(true);
    expect([...groups[1].querySelectorAll('option')].map(o => o.value)).toEqual(['Arabic', 'Dari', 'Farsi', 'Hebrew', 'Pashto', 'Urdu']);
    expect(fetchManifest.mock.calls.map(call => call[0])).toEqual(['./lang/manifest.json', './lang/manifest.json']);
  });
  it('matches a normalized native name and explains a missing custom language without invoking AI offline', async () => {
    window.__alloOfflineOnly = true;
    await render('French', { header: true });
    const input = query('[data-help-key="ui_lang_manual_input"]');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    async function submit(value) {
      await act(async () => {
        setter.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await click('[data-help-key="ui_lang_manual_submit"]');
    }
    await submit('Example language');
    expect(choose).not.toHaveBeenCalled();
    expect(query('[role="status"]').textContent).toContain(packs.french.language_selector.status_no_ai_custom.replace('{lang}', 'Example language'));
    expect(query('[data-ui-lang-retry]')).toBeNull();
    await submit('Français'.normalize('NFD'));
    expect(choose).toHaveBeenCalledExactlyOnceWith('French');
    expect(query('[data-ui-lang-status-notice]')).toBeNull();
    expect(generate).not.toHaveBeenCalled();
  });
  it('explains the effect of refreshing the interface and treats a local import as success', async () => {
    const setConfirmDialog = vi.fn();
    await render('French', { header: true, props: { setConfirmDialog } });
    await click('[data-help-key="ui_lang_regenerate_btn"]');
    expect(setConfirmDialog.mock.calls[0][0].message).toBe(packs.french.language_selector.confirm_refresh);
    expect(fetchPack).not.toHaveBeenCalled();
    vi.stubGlobal('FileReader', class {
      readAsText() { this.onload({ target: { result: JSON.stringify({ language_selector: { status_custom_loaded: 'Pack importé ici' } }) } }); }
    });
    await act(async () => active.importLanguagePack({ size: 40 }));
    expect(query('[data-ui-lang-status-notice]').textContent).toBe('Pack importé ici');
    expect(query('[data-ui-lang-retry]')).toBeNull();
    expect(query('[data-ui-lang-ai-note]')).toBeNull();
  });
});

describe('translated device setup while downloads are open', () => {
  const whisper = 'button[aria-describedby="launch-pad-whisper-desc"]';
  const kokoro = 'button[aria-describedby="launch-pad-kokoro-desc"]';
  const announcement = () => query('.lp-voice-grid + [role="status"]').textContent;
  it('does not apply an old Whisper completion or an old listener to the newly selected language', async () => {
    const request = deferred(), listeners = new Set();
    window.AlloFlowVoice = {
      preloadWhisper: vi.fn(() => request.promise),
      subscribeToVoiceProgress(fn) { listeners.add(fn); return () => listeners.delete(fn); }
    };
    window.AlloModules.AlloCommands.modelCache.resolveWhisperProfile = tag => ({ supported: tag !== 'ksw' });
    await render('Arabic');
    await click(whisper);
    expect(window.AlloFlowVoice.preloadWhisper).toHaveBeenCalledWith('tiny', { lang: 'ar-SA' });
    const staleListeners = [...listeners];
    await act(async () => listeners.forEach(fn => fn({ phase: 'model-progress', progress: 34 })));
    const label = packs.arabic.launch_pad.model_downloading.replace('{model}', 'Whisper')
      .replace('{percent}', new Intl.NumberFormat('ar-SA', { style: 'percent' }).format(0.34));
    expect(query(whisper).textContent).toBe(label);
    expect(announcement()).toBe(label);
    await render('Karen');
    const unsupported = packs.karen.launch_pad.whisper_unsupported.replace('{language}', 'ကညီကျိာ်');
    expect(announcement()).toBe(unsupported);
    await act(async () => {
      staleListeners.forEach(fn => fn({ phase: 'model-progress', progress: 86 }));
      request.resolve(true);
    });
    expect(query(whisper).textContent).toBe(packs.karen.launch_pad.ui.whisper_unavailable_for_this_language);
    expect(announcement()).toBe(unsupported);
    expect(listeners.size).toBe(1);
  });
  it('redraws Kokoro progress, failures and completion in the active language without raw engine text', async () => {
    let onProgress;
    const download = deferred();
    window.__loadKokoroTTS = vi.fn(callback => { onProgress = callback; return download.promise; });
    await render('Arabic');
    await click(kokoro);
    await act(async () => onProgress({ pct: 0.5, stage: 'Internal unpacking stage' }));
    expect(announcement()).not.toContain('Internal');
    await render('French');
    const label = packs.french.launch_pad.model_downloading.replace('{model}', 'Kokoro')
      .replace('{percent}', new Intl.NumberFormat('fr-FR', { style: 'percent' }).format(0.5));
    expect(announcement()).toBe(label);
    expect(query(kokoro).textContent).toBe(label);
    await act(async () => download.reject(new Error('Internal error')));
    expect(announcement()).toBe(packs.french.launch_pad.model_failed.replace('{model}', 'Kokoro'));
    await act(async () => onProgress({ pct: 1 }));
    expect(query(kokoro).textContent).toBe(packs.french.launch_pad.ui.retry_kokoro_download);
    window.__loadKokoroTTS.mockResolvedValueOnce(true);
    await click(kokoro);
    expect(announcement()).toBe(packs.french.launch_pad.kokoro_ready_offline);
    expect(query(kokoro).disabled).toBe(true);
  });
  it('uses translated guidance for unavailable, cached and iOS voice services', async () => {
    await render('French');
    await click(whisper);
    expect(announcement()).toBe(packs.french.launch_pad.model_unavailable.replace('{model}', 'Whisper'));
    window.AlloModules.AlloCommands.modelCache.hasWhisper = async () => true;
    await render('Arabic');
    expect(announcement()).toBe(packs.arabic.launch_pad.ui.previously_downloaded_offline_voice_tools_ar);
    window._isIOSCanvasEnv = true;
    await render('French');
    expect(announcement()).toBe(packs.french.launch_pad.ui.on_iphone_or_ipad_canvas_use);
  });
});

describe('speech and dictation in a different language from the recording', () => {
  let voice, views, notify;
  beforeEach(() => {
    views = window.AlloModules.SpeechSetup;
    voice = window.AlloFlowVoice = {
      loadPreference: () => ({ engine: 'whisper', whisperTier: 'tiny', lang: 'en-US' }),
      getCapabilities: () => ({ getUserMedia: true, audioContext: true, dynamicImport: true }),
      getGeminiAudioCapability: () => ({ available: false }),
      resolveHandsFreeEngine: () => ({ requested: 'whisper', resolved: 'whisper', supported: true }),
      resolveWhisperProfile: lang => ({ supported: true, key: 'english', modelId: 'tiny', requestedLanguage: lang }),
      getWhisperModelStatus: async () => ({ tiny: { english: true } }),
      getActiveVoiceSessionStatus: () => ({ state: 'idle' }),
      preparedWhisperTier: () => 'tiny',
      subscribeToVoiceProgress: listener => { notify = listener; return () => {}; },
      startMicrophoneCheck: vi.fn(),
    };
  });
  it.each([['NotFoundError', 'mic_missing'], ['NotAllowedError', 'mic_blocked'], ['NotReadableError', 'mic_busy']])(
    'distinguishes %s in both full and compact checks and translates after failure', async (name, key) => {
      voice.startMicrophoneCheck.mockImplementation(() => ({
        promise: Promise.reject(Object.assign(new Error('internal device details'), { name })), cancel() {}
      }));
      for (const surface of [views.SpeechSetupPanel, views.ReadinessCard]) {
        const options = { surface, props: { lang: 'en-US', t: () => 'old wording' } };
        await render('Arabic', options);
        const start = surface === views.ReadinessCard ? query('[data-testid="speech-readiness-test-mic"]') :
          [...host.querySelectorAll('button')].find(button => button.textContent === packs.arabic.speech_setup.test_start);
        expect(start).toBeTruthy();
        await act(async () => start.click());
        expect(voice.startMicrophoneCheck.mock.lastCall[0].lang).toBe('en-US');
        expect(query('[role="alert"]').textContent).toBe(packs.arabic.speech_setup[key]);
        await render('Karen', options);
        expect(query('[role="alert"]').textContent).toBe(packs.karen.speech_setup[key]);
        expect(host.textContent).not.toContain('internal device details');
      }
    });
  it('reads the screen in its UI language and formats progress and storage with that locale', async () => {
    const descriptor = Object.getOwnPropertyDescriptor(navigator, 'storage');
    Object.defineProperty(navigator, 'storage', { configurable: true, value: { estimate: async () => ({ quota: 1234 * 1048576 }) } });
    window.AlloSpeechPlayer = { speak: vi.fn(), stop: vi.fn() };
    const options = { surface: views.SpeechSetupPanel, props: { lang: 'en-US' } };
    try {
      await render('Arabic', options);
      const text = packs.arabic.speech_setup;
      const number = new Intl.NumberFormat('ar-SA');
      expect(host.textContent).toContain(text.ui.storage_available.replace('{free}', number.format(1234)));
      const listen = query('[data-speech-setup-listen]');
      expect(listen.textContent).toBe(packs.arabic.common.listen);
      await act(async () => listen.click());
      expect(window.AlloSpeechPlayer.speak.mock.lastCall[1].language).toBe('Arabic');
      await act(async () => notify({ phase: 'model-fetch-progress', file: 'sample', loaded: 12 * 1048576, tier: 'tiny', profile: 'english' }));
      expect(host.textContent).toContain(text.download_progress.replace('{loaded}', number.format(12)).replace('{total}', number.format(39)));
      const meter = query('[role="progressbar"]');
      expect(meter.getAttribute('aria-valuenow')).toBe('30');
      expect(meter.getAttribute('aria-valuetext')).toBe(new Intl.NumberFormat('ar-SA', { style: 'percent' }).format(0.3));
      await render('French', options);
      expect(host.textContent).toContain(packs.french.speech_setup.download_progress.replace('{loaded}', '12').replace('{total}', '39'));
      expect(window.AlloSpeechPlayer.stop).toHaveBeenCalled();
    } finally {
      if (descriptor) Object.defineProperty(navigator, 'storage', descriptor);
      else delete navigator.storage;
    }
  });
  it('retranslates failures without exposing provider text or changing the editable transcript', async () => {
    const onChange = vi.fn(), pending = deferred();
    const props = {
      lang: 'en-US', value: 'Some synthetic practice text.', onChange, aiTextAvailable: true, aiAudioAvailable: false,
      onCleanupText: vi.fn().mockRejectedValueOnce(new Error('internal service detail')).mockImplementationOnce(() => pending.promise)
    };
    const options = { surface: views.DictationStudio, props };
    await render('French', options);
    await click('[data-testid="dictation-cleanup-punctuation"]');
    expect(query('[role="alert"]').textContent).toBe(packs.french.dictation.cleanup_failed);
    await render('Arabic', options);
    expect(query('[role="alert"]').textContent).toBe(packs.arabic.dictation.cleanup_failed);
    expect(host.textContent).not.toContain('internal service detail');
    await click('[data-testid="dictation-cleanup-punctuation"]');
    await render('Karen', options);
    await act(async () => pending.resolve('Revised sample.'));
    expect(query('[data-testid="dictation-cleanup-review"]').textContent).toContain(packs.karen.dictation.cleanup_review_title);
    expect(query('[data-testid="dictation-cleanup-review"]').textContent).toContain('Revised sample.');
    expect(query('[data-testid="dictation-draft-textarea"]').value).toBe(props.value);
    expect(onChange).not.toHaveBeenCalled();
  });
  it('suppresses missing-key warnings before UI_STRINGS hydrates and warns once hydrated', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      expect(['localhost', '127.0.0.1']).toContain(window.location.hostname);
      hookAPI = getHook(React, {
        storageDB: { get: readPack, set: async (key, value) => cache.set(key, value) },
        _translationFetchWithTimeout: fetchPack, _alloRefreshCachedLanguagePack: refresh,
        UI_STRINGS: {}, translateChunk: generate, fetchStem
      });
      await render('English', { key: 'pre-hydrate' });
      expect(active.t('header.pii_warning_plain', 'Fallback PII notice')).toBe('Fallback PII notice');
      expect(warnSpy).not.toHaveBeenCalledWith('[i18n] missing key:', 'header.pii_warning_plain');
      hookAPI = getHook(React, {
        storageDB: { get: readPack, set: async (key, value) => cache.set(key, value) },
        _translationFetchWithTimeout: fetchPack, _alloRefreshCachedLanguagePack: refresh,
        UI_STRINGS: strings, translateChunk: generate, fetchStem
      });
      await render('English', { key: 'hydrated' });
      expect(active.t('nonexistent.definitely_missing_key', 'Fallback')).toBe('Fallback');
      expect(warnSpy).toHaveBeenCalledWith('[i18n] missing key:', 'nonexistent.definitely_missing_key');
    } finally {
      warnSpy.mockRestore();
    }
  });
});

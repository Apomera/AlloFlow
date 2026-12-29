import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { transformSync } = require('@babel/core');
let PhaseK, audio;
beforeAll(() => {
  global.React = window.React = React;
  window.speechSynthesis = { cancel() {}, speak() {}, getVoices: () => [] };
  window.matchMedia ||= () => ({ matches: false });
  global.requestAnimationFrame = window.requestAnimationFrame = () => 0;
  audio = vi.fn(function (src) { this.src = src; this.play = () => Promise.resolve(); this.pause = () => {}; this.addEventListener = () => {}; });
  global.Audio = window.Audio = audio;
  loadAlloModule('text_pipeline_helpers_module.js');
  const compiled = transformSync(readFileSync('phase_k_helpers_source.jsx', 'utf8'), {
    plugins: ['@babel/plugin-transform-react-jsx'], babelrc: false, configFile: false, compact: false
  }).code;
  new Function(compiled)();
  PhaseK = window.AlloModules.PhaseKHelpers;
}, 60000);
afterEach(() => { vi.restoreAllMocks(); audio.mockClear(); });
const ref = (current = null) => ({ current });
function deps(extra = {}) {
  return {
    isPlaying: false, isPaused: false, selectedVoice: 'Kore', voiceSpeed: 1, voiceVolume: 1,
    currentUiLanguage: 'French', leveledTextLanguage: 'French', playingContentId: null, textFormat: 'Standard Text',
    adventureState: {}, personaState: {}, _ttsState: {}, glossaryAudioCache: ref(new Map()),
    audioRef: ref(), isPlayingRef: ref(false), isSystemAudioActiveRef: ref(false), playbackRateRef: ref(1), persistentVoiceMapRef: ref({}),
    lastReadTurnRef: ref(), lastHandleSpeakRef: ref(), playbackTimeoutRef: ref(), recognitionRef: ref(), playbackSessionRef: ref(0),
    alloBotRef: ref(), audioBufferRef: ref({}), activeBlobUrlsRef: ref([]),
    setIsPlaying: vi.fn(), setIsPaused: vi.fn(), setPlayingContentId: vi.fn(), setError: vi.fn(), setIsGeneratingAudio: vi.fn(), setPlaybackState: vi.fn(),
    addToast: vi.fn(), t: key => key, warnLog() {}, debugLog() {},
    callTTS: vi.fn(async () => 'blob:live'), stopPlayback: vi.fn(),
    splitTextToSentences: text => [String(text)], getSideBySideContent: () => null,
    playSequence: vi.fn(), addBlobUrl: vi.fn(), releaseBlob: vi.fn(), _isCanvasEnv: false, AVAILABLE_VOICES: ['Kore'],
    generatedContent: { id: 'saved', type: 'simplified', data: 'Saved English sentence.', config: { language: 'English' } },
    ...extra
  };
}
async function speak(d, text = 'Saved English sentence.', contentId = 'simplified-main') {
  await PhaseK.handleSpeak(text, contentId, 0, d, true);
}

describe('Glossary flashcard speech and failure recovery', () => {
  const clip = 'data:audio/webm;base64,QUJD';
  let oldLookup, savedSettings;
  beforeEach(() => {
    oldLookup = window.getWordShardAudio;
    savedSettings = localStorage.getItem('alloflow_ai_config');
    localStorage.removeItem('alloflow_ai_config');
    window.getWordShardAudio = vi.fn(async () => clip);
  });
  afterEach(() => {
    window.getWordShardAudio = oldLookup;
    if (savedSettings === null) localStorage.removeItem('alloflow_ai_config');
    else localStorage.setItem('alloflow_ai_config', savedSettings);
  });
  const make = (extra = {}) => deps({
    selectedVoice: 'af_heart', generatedContent: { id: 'garden', type: 'glossary', baseLanguage: 'English', data: [{ term: 'plot' }] },
    ...extra
  });

  it.each(['fc-front', 'fc-front-term', 'term-0'])('plays a matching local word on %s without synthesizing it', async id => {
    const d = make({ voiceVolume: 0.7 });
    await speak(d, 'plot', id);
    expect(window.getWordShardAudio).toHaveBeenCalledTimes(1);
    expect(window.getWordShardAudio.mock.calls[0][0]).toBe('plot');
    expect(audio).toHaveBeenCalledWith(clip);
    expect(d.audioRef.current.volume).toBe(0.7);
    expect(d.addBlobUrl).not.toHaveBeenCalled();
    expect(d.callTTS).not.toHaveBeenCalled();
    d.audioRef.current.onended();
    expect(d.setPlayingContentId).toHaveBeenLastCalledWith(null);
    expect(d.releaseBlob).not.toHaveBeenCalled();
  });

  it.each([
    ['another voice', 'fc-front', 'af_bella', 'English', 'plot'],
    ['British English', 'fc-front', 'af_heart', 'en-GB', 'plot'],
    ['homograph', 'fc-front', 'af_heart', 'French', 'pain'],
    ['definition', 'fc-back-def', 'af_heart', 'English', 'plot'],
    ['phrase', 'fc-front', 'af_heart', 'English', 'garden plot']
  ])('keeps the selected voice and language for %s', async (_case, id, selectedVoice, language, word) => {
    const d = make({ selectedVoice, speechLanguageOverride: language });
    await speak(d, word, id);
    expect(window.getWordShardAudio).not.toHaveBeenCalled();
    expect(d.callTTS).toHaveBeenCalledWith(word, selectedVoice, 1, expect.objectContaining({ language }));
  });

  it('falls through to the selected voice on a missing clip, reports failure in place and can retry', async () => {
    const d = make();
    d.callTTS.mockResolvedValueOnce(null);
    window.getWordShardAudio.mockRejectedValueOnce(new Error('offline'));
    const result = await PhaseK.handleSpeak('plot', 'fc-front', 0, d, true);
    expect(result).toMatchObject({ audioUnavailable: true });
    expect(d.setError).not.toHaveBeenCalled();
    expect(d.setPlayingContentId).toHaveBeenLastCalledWith(null);
    expect(d.isSystemAudioActiveRef.current).toBe(false);
    await speak(d, 'plot', 'fc-front');
    expect(audio).toHaveBeenCalledWith(clip);
  });

  it.each([['plot','fc-front'],['A garden plot','fc-back-def']])('reports a media error after %s starts and releases only the owned audio', async (text, id) => {
    const d = make();
    const started = await PhaseK.handleSpeak(text, id, 0, d, true);
    const player = d.audioRef.current;
    expect(player).toBeTruthy();
    expect(d.setIsPlaying).toHaveBeenLastCalledWith(true);
    player.onerror();
    await expect(started.playbackDone).resolves.toMatchObject({ audioUnavailable: true });
    expect(d.audioRef.current).toBeNull();
    expect(d.setPlayingContentId).toHaveBeenLastCalledWith(null);
    expect(d.releaseBlob).toHaveBeenCalledTimes(id === 'fc-front' ? 0 : 1);
    expect(d.setError).not.toHaveBeenCalled();
  });

  it('keeps a stopped clip silent and never clears the next card on a late error', async () => {
    const d = make();
    const previous = await PhaseK.handleSpeak('plot', 'fc-front', 0, d, true);
    const first = d.audioRef.current;
    window.dispatchEvent(new CustomEvent('alloflow:playback-stopped'));
    const latest = await PhaseK.handleSpeak('whole', 'fc-front', 0, d, true);
    const current = d.audioRef.current;
    first.onerror();
    expect(d.audioRef.current).toBe(current);
    expect(d.setPlayingContentId).toHaveBeenLastCalledWith('fc-front');
    await expect(previous.playbackDone).resolves.toBeUndefined();
    current.onended();
    await expect(latest.playbackDone).resolves.toBeUndefined();
  });

  it.each([['synthesis-failed', true], ['interrupted', false], ['canceled', false]])('handles a device speech event (%s) without a page error', async (reason, unavailable) => {
    const saved = window.SpeechSynthesisUtterance;
    try {
      localStorage.setItem('alloflow_ai_config', JSON.stringify({ ttsProvider: 'browser' }));
      window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      const d = make();
      const started = await PhaseK.handleSpeak('The garden plot', 'fc-back-def', 0, d, true);
      const speech = d.audioRef.current._alloUtterance;
      speech.onstart();
      speech.onerror({ error: reason });
      speech.onend();
      if (unavailable) await expect(started.playbackDone).resolves.toMatchObject({ audioUnavailable: true });
      else await expect(started.playbackDone).resolves.toBeUndefined();
      expect(d.setIsPlaying).toHaveBeenLastCalledWith(false);
      expect(d.setError).not.toHaveBeenCalled();
    } finally {
      if (saved === undefined) delete window.SpeechSynthesisUtterance;
      else window.SpeechSynthesisUtterance = saved;
    }
  });

  it('does not play a delayed word after the learner changes cards', async () => {
    let complete;
    window.getWordShardAudio.mockReturnValueOnce(new Promise(resolve => { complete = resolve; }));
    const d = make();
    const pending = speak(d, 'plot', 'fc-front');
    window.dispatchEvent(new CustomEvent('alloflow:playback-stopped'));
    complete(clip);
    await pending;
    expect(d.callTTS).not.toHaveBeenCalled();
    expect(d.setError).not.toHaveBeenCalled();
    expect(audio).not.toHaveBeenCalled();
  });

  it('keeps audio off when disabled or muted', async () => {
    await speak(make({ isMuted: true }), 'plot', 'fc-front');
    localStorage.setItem('alloflow_ai_config', JSON.stringify({ ttsProvider: 'off' }));
    const d = make();
    await speak(d, 'plot', 'fc-front');
    expect(window.getWordShardAudio).not.toHaveBeenCalled();
    expect(d.callTTS).not.toHaveBeenCalled();
    expect(audio).not.toHaveBeenCalled();
  });
});

describe('saved resource speech languages', () => {
  it.each(['simplified-main', 'faq-active'])('keeps %s in saved English after app and output change to French', async contentId => {
    const d = deps(contentId === 'faq-active' ? { generatedContent: { id: 'faq', type: 'faq', config: { language: 'English' }, data: [{ question: 'English question?', answer: 'English answer.' }] } } : {});
    await speak(d, 'Saved English sentence.', contentId);
    const descriptors = d.playSequence.mock.calls[0][1];
    expect(descriptors.length).toBeGreaterThan(0);
    expect(descriptors.every(value => value.language === 'English')).toBe(true);
  });

  it('uses the saved Arabic companion rather than the old English assumption', async () => {
    const d = deps({ generatedContent: { id: 'saved', type: 'simplified', config: { language: 'English', translationPolicy: { target: 'Arabic' } } },
      getSideBySideContent: () => ({ source: ['Saved English sentence.'], target: ['جملة عربية.'] }) });
    await speak(d);
    expect(d.playSequence.mock.calls[0][1].map(value => value.language)).toEqual(['English', 'Arabic']);
  });

  it('honors an explicit speech override without rewriting resource metadata', async () => {
    const d = deps({ speechLanguageOverride: 'German' });
    const before = JSON.stringify(d.generatedContent);
    await speak(d);
    expect(d.playSequence.mock.calls[0][1].every(value => value.language === 'German')).toBe(true);
    expect(JSON.stringify(d.generatedContent)).toBe(before);
    const direct = deps({ speechLanguageOverride: 'Arabic' });
    await speak(direct, 'Saved text.', 'term-0');
    expect(direct.callTTS).toHaveBeenCalledWith('Saved text.', 'Kore', 1, expect.objectContaining({ language: 'Arabic' }));
  });

  it('reads the original pane in its saved source language', async () => {
    const d = deps({ generatedContent: { type: 'simplified', config: { language: 'English' }, sourceSnapshot: { language: 'Spanish', text: 'Texto original.' } } });
    await speak(d, 'Texto original.', 'simplified-source');
    expect(d.playSequence.mock.calls[0][1][0].language).toBe('Spanish');
  });

  it('keeps help/UI speech in the app language while leaving authored words untouched', async () => {
    const ui = deps({ t: () => 'Titre' });
    await speak(ui, 'common.title', 'help-title');
    expect(ui.callTTS).toHaveBeenCalledWith('Titre', 'Kore', 1, expect.objectContaining({ language: 'French' }));
    const content = deps({ t: () => 'WRONG LOCALIZATION', generatedContent: { type: 'glossary', baseLanguage: 'French', data: [{ term: 'Pain' }] } });
    await speak(content, 'Pain', 'term-0');
    expect(content.callTTS).toHaveBeenCalledWith('Pain', 'Kore', 1, expect.objectContaining({ language: 'French' }));
  });

  it('separates native-language homograph caches and keeps the English legacy lane', async () => {
    const native = deps({ generatedContent: { type: 'glossary', baseLanguage: 'French', data: [{ term: 'pain' }] },
      glossaryAudioCache: ref(new Map([['pain', 'blob:old-English'], ['French\u241fpain', 'blob:French']])) });
    await speak(native, 'pain', 'term-0');
    expect(native.callTTS).not.toHaveBeenCalled();
    expect(audio).toHaveBeenLastCalledWith('blob:French');
    const legacy = deps({ generatedContent: { type: 'glossary', config: { language: 'Spanish' }, data: [{ term: 'Leaf' }] },
      glossaryAudioCache: ref(new Map([['Leaf', 'blob:English']])) });
    await speak(legacy, 'Leaf', 'term-0');
    expect(legacy.callTTS).not.toHaveBeenCalled();
    expect(audio).toHaveBeenLastCalledWith('blob:English');
  });
});

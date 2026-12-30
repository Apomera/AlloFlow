// 2026-11-29: the header engine control (AI, voice, mic, images) is one shared
// control rendered in BOTH header layouts. Its face carries an overall
// cloud/device marker and shows a mic marker only while a mic is actually open.
// Browser dictation counts as cloud: Chrome's Web Speech sends audio to Google.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act, HeaderBar, root, host;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloRoleContext = React.createContext({});
  window.AlloActiveViewContext = React.createContext({ activeView: 'simplified' });
  window.AlloThemeContext = React.createContext({ theme: 'light', colorOverlay: 'none' });
  loadAlloModule(process.env.ALLO_HEADER_CANDIDATE || 'view_header_module.js');
  ({ HeaderBar } = window.AlloModules.HeaderBar);
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove(); root = null; host = null;
  localStorage.clear();
  delete window.__alloImageRoute;
  delete window.__alloMicActive;
  delete window.__alloLocalSpeechOnly;
  delete window.AlloFlowVoice;
});

const TEACHER = { isTeacherMode: true, isIndependentMode: false, isParentMode: false };
// Everything on this device: a local AI backend, a Kokoro voice, mic off.
// The mic engine is the header's own saved preference (alloflow_voice_pref), not a prop.
const ALL_LOCAL = { ai: { backend: 'ollama' }, selectedVoice: 'kokoro:af_heart', mic: 'off' };

function mount(extra = {}, collapsed = true) {
  localStorage.setItem('allo_header_collapsed', collapsed ? 'true' : 'false');
  const { mic = 'auto', disableAnimations = false, ...rest } = extra;
  localStorage.setItem('alloflow_voice_pref', JSON.stringify({ engine: mic }));
  const base = { t: key => key, APP_CONFIG: {}, isStudentLinkMode: false, history: [], ...rest };
  const Blank = () => null;
  const props = new Proxy(base, { get: (o, k) => k in o ? o[k] : typeof k !== 'string' ? undefined : /^[A-Z][a-z]/.test(k) ? Blank : /^(set|handle|on|toggle|open|close|start|join|dismiss)/.test(k) ? () => {} : undefined });
  const Shell = () => React.createElement(window.AlloRoleContext.Provider, { value: TEACHER },
    React.createElement(window.AlloThemeContext.Provider, { value: { theme: 'light', colorOverlay: 'none', disableAnimations } },
      React.createElement(() => HeaderBar(props))));
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  act(() => root.render(React.createElement(Shell)));
}
const pill = () => host.querySelector('[data-header-engine-status]');
const openPopover = () => { act(() => pill().click()); return host.querySelector('[data-header-engine-popover]'); };
const rowText = (pop, key) => pop.querySelector(`[data-engine-row="${key}"]`)?.textContent || '';
const micEvent = active => act(() => { window.__alloMicActive = active; window.dispatchEvent(new CustomEvent('alloflow:mic-activity', { detail: { active } })); });

describe('one engine control in both header layouts', () => {
  it.each(['esperanto', 'lao', 'chin_falam', 'karen'])('labels the motion control and device preference in %s', slug => {
    const pack = JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
    const t = key => key.split('.').reduce((v, part) => v?.[part], pack);
    mount({ ...ALL_LOCAL, t, disableAnimations: true }, false);
    const button = host.querySelector('[data-help-key="header_settings_anim"]');
    expect(button.getAttribute('aria-label')).toBe(pack.header.reduce_animations);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(document.getElementById(button.getAttribute('aria-describedby')).textContent).toBe(pack.header.motion_scope);
  });

  it.each([
    ['french_canadian', 'off', true], ['hebrew', 'webspeech', false],
    ['chin_falam', 'webspeech', true], ['karen', 'off', false],
    ['tamil', 'whisper', true], ['german', 'gemini', false]
  ])('uses the shipped %s pack for the status, microphone and service details', (slug, mic, collapsed) => {
    const pack = JSON.parse(readFileSync(resolve('lang', slug + '.js'), 'utf8'));
    const t = (key, params) => key.split('.').reduce((v, part) => v?.[part], pack)
      ?.replace?.(/\{(\w+)\}/g, (token, name) => params?.[name] ?? token);
    const h = pack.header;
    const mode = ['webspeech', 'gemini'].includes(mic) ? 'cloud' : 'local';
    const micLabel = {
      off: h.engine_mic_off, whisper: h.engine_whisper_local,
      webspeech: h.engine_browser_speech_online, gemini: h.engine_gemini_audio_cloud
    }[mic];
    mount({ ...ALL_LOCAL, mic, t }, collapsed);
    const accessibleName = () => pill().getAttribute('aria-label');
    expect(pill().getAttribute('data-engine-overall')).toBe(mode);
    expect(accessibleName()).toContain(h.active_engines_heading);
    expect(accessibleName()).toContain(h['engine_overall_' + mode]);
    expect(accessibleName()).toContain(micLabel);
    expect(accessibleName()).not.toMatch(/\{\w+\}|header\.engine_/);
    if (mic !== 'off') {
      micEvent(true);
      expect(accessibleName()).toContain(h.engine_mic_listening);
      expect(pill().textContent).toContain(h.engine_mic_listening_short);
      micEvent(false);
      expect(accessibleName()).not.toContain(h.engine_mic_listening);
    }
    const pop = openPopover();
    expect(pop.getAttribute('aria-label')).toBe(h.active_engines_aria);
    expect(pop.querySelector('[data-engine-overall-note]').textContent).toContain(h['engine_overall_' + mode + '_note']);
    expect(rowText(pop, 'ai')).toContain(h.engine_ai_model);
    expect(rowText(pop, 'tts')).toContain(h.engine_kokoro_local);
    expect(rowText(pop, 'tts')).toContain(h.engine_read_aloud_tts);
    expect(rowText(pop, 'stt')).toContain(h.engine_stt_mic);
    expect(rowText(pop, 'stt')).toContain(micLabel);
  });

  it('renders in the compact header and in the expanded header', () => {
    mount(ALL_LOCAL, true);
    expect(host.querySelectorAll('[data-header-engine-status]')).toHaveLength(1);
    act(() => root.unmount()); host.remove(); root = null;
    mount(ALL_LOCAL, false);
    expect(host.querySelector('[data-header-expanded="true"]')).not.toBeNull();
    expect(host.querySelectorAll('[data-header-engine-status]')).toHaveLength(1);
    expect(openPopover()).not.toBeNull();
  });

  it.each([true, false])('returns focus from a connection action on Escape (compact = %s)', collapsed => {
    mount(ALL_LOCAL, collapsed);
    const trigger = pill();
    const action = openPopover().querySelector('button');
    act(() => action.focus());
    expect(document.activeElement).toBe(action);
    act(() => action.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
    expect(host.querySelector('[data-header-engine-popover]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('lists AI before voice on the face, and has a name for screen readers', () => {
    mount(ALL_LOCAL);
    const text = pill().textContent;
    expect(text.indexOf('Ollama')).toBeGreaterThan(-1);
    expect(text.indexOf('Ollama')).toBeLessThan(text.indexOf('header.engine_kokoro_name'));
    expect(pill().getAttribute('aria-label')).toContain('header.active_engines_heading');
    expect(pill().className).toContain('min-h-11');
    expect(pill().className).not.toContain('text-[10px]');
  });
});

describe('overall cloud / device marker', () => {
  it('reads "all on device" when every engine is local', () => {
    window.__alloImageRoute = () => ({ create: 'sd-turbo', edit: 'sd-turbo', backend: '' });
    mount(ALL_LOCAL);
    expect(pill().getAttribute('data-engine-overall')).toBe('local');
    expect(pill().textContent).toContain('header.engine_overall_local');
  });

  it('counts browser dictation as cloud, unless the app is in local-only speech mode', () => {
    mount({ ...ALL_LOCAL, mic: 'webspeech' });
    expect(pill().getAttribute('data-engine-overall')).toBe('cloud');
    expect(rowText(openPopover(), 'stt')).toContain('header.engine_browser_speech_online');
    act(() => root.unmount()); host.remove(); root = null;
    window.__alloLocalSpeechOnly = true;
    mount({ ...ALL_LOCAL, mic: 'webspeech' });
    expect(pill().getAttribute('data-engine-overall')).toBe('local');
  });

  it('shows the engine Auto will really use, from the voice module', () => {
    window.AlloFlowVoice = { resolveHandsFreeEngine: () => ({ resolved: 'whisper', supported: true }) };
    mount({ ...ALL_LOCAL, mic: 'auto' });
    expect(pill().getAttribute('data-engine-overall')).toBe('local');
    expect(rowText(openPopover(), 'stt')).toContain('header.engine_whisper_local');
  });

  it('a cloud image route alone flips the marker to cloud', () => {
    window.__alloImageRoute = () => ({ create: 'gemini', edit: 'gemini', backend: '' });
    mount(ALL_LOCAL);
    expect(pill().getAttribute('data-engine-overall')).toBe('cloud');
  });
});

describe('Images row', () => {
  it('names the creation engine, and the edit engine when it differs', () => {
    window.__alloImageRoute = () => ({ create: 'sd-turbo', edit: 'gemini', backend: '' });
    mount(ALL_LOCAL);
    const pop = openPopover();
    const images = rowText(pop, 'img');
    expect(images).toContain('header.engine_images');
    expect(images).toContain('header.engine_image_sd_local');
    expect(images).toContain('header.engine_image_edits_label');
    expect(pop.querySelector('[data-engine-images-change]'), 'teachers get a Change button').not.toBeNull();
  });

  it('names a non-Gemini backend that handles images, with its own cloud/local mode', () => {
    window.__alloImageRoute = () => ({ create: 'backend', edit: 'backend', backend: 'openai' });
    mount(ALL_LOCAL);
    expect(rowText(openPopover(), 'img')).toContain('OpenAI (header.engine_mode_cloud)');
    expect(pill().getAttribute('data-engine-overall')).toBe('cloud');
  });

  it('is left out when the host has not reported an image route', () => {
    mount(ALL_LOCAL);
    expect(openPopover().querySelector('[data-engine-row="img"]')).toBeNull();
  });
});

describe('mic marker', () => {
  it('appears only while the mic is open', () => {
    mount(ALL_LOCAL);
    expect(host.querySelector('[data-engine-mic-live]')).toBeNull();
    micEvent(true);
    expect(host.querySelector('[data-engine-mic-live]')).not.toBeNull();
    expect(pill().getAttribute('aria-label')).toContain('header.engine_mic_listening');
    micEvent(false);
    expect(host.querySelector('[data-engine-mic-live]')).toBeNull();
  });

  it('starts visible if the mic was already open when the header mounted', () => {
    window.__alloMicActive = true;
    mount(ALL_LOCAL);
    expect(host.querySelector('[data-engine-mic-live]')).not.toBeNull();
  });
});

describe('host mic tracker (AlloFlowANTI.txt)', () => {
  const anti = readFileSync('AlloFlowANTI.txt', 'utf8');
  const start = anti.indexOf('function _alloInstallMicActivityTracker(win) {');
  const end = anti.indexOf("if (typeof window !== 'undefined') _alloInstallMicActivityTracker(window);");
  const install = new Function(`${anti.slice(start, end)}; return _alloInstallMicActivityTracker;`)();

  function fakeWindow() {
    const target = new EventTarget();
    const events = [];
    const tracks = [];
    const makeTrack = () => {
      const t = new EventTarget();
      t.stopped = false;
      t.stop = () => { t.stopped = true; };
      tracks.push(t);
      return t;
    };
    class FakeRecognition extends EventTarget { start() { this.dispatchEvent(new Event('start')); } stop() { this.dispatchEvent(new Event('end')); } }
    const win = {
      CustomEvent,
      dispatchEvent: e => { events.push(e.detail.active); return target.dispatchEvent(e); },
      navigator: { mediaDevices: { getUserMedia: async () => ({ getAudioTracks: () => [makeTrack()] }) } },
      // A bound function reports "[native code]", like the browser's own constructor.
      webkitSpeechRecognition: FakeRecognition.bind(null),
    };
    return { win, events, tracks };
  }

  it('is installed with no comments added to ANTI and before the Canvas model table', () => {
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    expect(anti.indexOf('const _CANVAS_MODELS = {')).toBeGreaterThan(end);
  });

  it('counts an open getUserMedia audio track until it is stopped', async () => {
    const { win, events } = fakeWindow();
    install(win);
    expect(win.__alloMicActive).toBe(false);
    await win.navigator.mediaDevices.getUserMedia({ audio: true });
    expect(win.__alloMicActive).toBe(true);
    expect(events).toEqual([true]);
  });

  it('releases on track.stop() and on the track ending, once each', async () => {
    const { win, tracks } = fakeWindow();
    install(win);
    await win.navigator.mediaDevices.getUserMedia({ audio: true });
    await win.navigator.mediaDevices.getUserMedia({ audio: true });
    expect(win.__alloMicTracker.count()).toBe(2);
    tracks[0].stop();
    tracks[0].stop();
    expect(tracks[0].stopped).toBe(true);
    expect(win.__alloMicTracker.count()).toBe(1);
    tracks[1].dispatchEvent(new Event('ended'));
    expect(win.__alloMicTracker.count()).toBe(0);
    expect(win.__alloMicActive).toBe(false);
  });

  it('tracks native speech recognition from start to end', () => {
    const { win } = fakeWindow();
    install(win);
    const rec = new win.webkitSpeechRecognition();
    rec.start();
    expect(win.__alloMicActive).toBe(true);
    rec.stop();
    expect(win.__alloMicActive).toBe(false);
  });

  it('leaves an app-provided (non-native) recognition class alone, and installs once', () => {
    const { win } = fakeWindow();
    class AppShim {}
    win.SpeechRecognition = AppShim;
    install(win);
    expect(win.SpeechRecognition).toBe(AppShim);
    const tracked = win.webkitSpeechRecognition;
    install(win);
    expect(win.webkitSpeechRecognition).toBe(tracked);
  });
});

describe('Recommended tools', () => {
  it('include the Visual Organizer next to Lesson Images', () => {
    // 2026-12-14: cf737513fd moved TOOL_CATALOG_GROUPS out of AlloFlowANTI.txt into the Sidebar Panels
    // module. Same list, read from the source and from the built module the app loads.
    for (const file of ['view_sidebar_panels_source.jsx', 'view_sidebar_panels_module.js']) {
      const list = /const TOOL_CATALOG_GROUPS = \{\s*essentials: \[([^\]]*)\]/.exec(readFileSync(file, 'utf8'));
      expect(list, file).toBeTruthy();
      expect(list[1].replace(/["'\s]/g, '').split(','), file).toEqual(['glossary', 'simplified', 'image', 'outline', 'quiz', 'lesson-plan', 'directions', 'package-deliver']);
    }
  });
});

describe('browser read-aloud: on-device vs online voice', () => {
  const withVoices = (voices, fn) => {
    const had = Object.prototype.hasOwnProperty.call(window, 'speechSynthesis');
    const prev = window.speechSynthesis;
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => voices } });
    try { fn(); } finally {
      if (had) Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: prev });
      else delete window.speechSynthesis;
    }
  };
  // A browser voice (not Kokoro/Gemini/Edge) with AI local and mic off.
  const BROWSER = { ai: { backend: 'ollama' }, selectedVoice: '', mic: 'off' };

  it('stays local when an on-device voice exists for the language', () => {
    withVoices([{ lang: 'en-US', localService: false, name: 'Google US English' }, { lang: 'en-US', localService: true, name: 'Samantha' }], () => {
      mount(BROWSER);
      expect(pill().getAttribute('data-engine-overall')).toBe('local');
      expect(rowText(openPopover(), 'tts')).toContain('header.engine_browser_speech_local');
    });
  });

  it('reads "online" when only a remote voice fits, as the app would then use it', () => {
    withVoices([{ lang: 'en-US', localService: false, name: 'Google US English' }, { lang: 'fr-FR', localService: true, name: 'Amelie' }], () => {
      mount(BROWSER);
      expect(pill().getAttribute('data-engine-overall')).toBe('cloud');
      expect(rowText(openPopover(), 'tts')).toContain('header.engine_browser_voice_online');
    });
  });
});

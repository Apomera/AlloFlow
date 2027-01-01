import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');

const addonsPath = resolve(root, 'dev-tools/pae-study/study_v4_addons.js');
const guidedPathsPath = resolve(root, 'dev-tools/pae-study/study_v4_guided_paths.js');
const mobileCssPath = resolve(root, 'dev-tools/pae-study/study_v4_mobile.css');
const addonsSrc = readFileSync(addonsPath, 'utf8');
const mobileCssSrc = readFileSync(mobileCssPath, 'utf8');
const Addons = require(addonsPath);
const GuidedPaths = require(guidedPathsPath);
const guidedPathsData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/guided_learning_paths.json'), 'utf8'));
const prelitData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/preliterate_phonics.json'), 'utf8'));
const esolLabData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/esol_pronunciation_grammar.json'), 'utf8'));

const welcomeData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/waitlist_welcome_12lang.json'), 'utf8'));
const casasData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/casas_steps_goals_practice.json'), 'utf8'));
const hisetTools = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/hiset_workforce_tools.json'), 'utf8'));
const roleplaysData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/esol_roleplays.json'), 'utf8'));
const nmrcData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/nmrc_interview.json'), 'utf8'));
const uscisData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/uscis_english_n400.json'), 'utf8'));

const activeDoms = [];
const cleanups = [];

function createTestHost(html = '<!doctype html><html lang="en"><head><title>PAE v4 Test</title></head><body><main><h1>PAE Learning Lab</h1><h2>Widget Host</h2><div id="mount"></div></main></body></html>') {
  const dom = new JSDOM(html, { url: 'http://localhost/pae-library.html' });
  activeDoms.push(dom);
  const { window: win } = dom;
  const mount = win.document.getElementById('mount');
  return { dom, win, doc: win.document, mount };
}

async function expectZeroAxeViolations(win, targetEl) {
  const hostDoc = globalThis.document;
  const srcDoc = win.document;
  const prevLang = hostDoc.documentElement.getAttribute('lang');
  const prevDir = hostDoc.documentElement.getAttribute('dir');
  const prevTitle = hostDoc.title;
  const prevChildren = Array.from(hostDoc.body.childNodes);

  try {
    hostDoc.documentElement.setAttribute('lang', srcDoc.documentElement.getAttribute('lang') || 'en');
    const dir = srcDoc.documentElement.getAttribute('dir');
    if (dir) hostDoc.documentElement.setAttribute('dir', dir);
    else hostDoc.documentElement.removeAttribute('dir');
    hostDoc.title = srcDoc.title || 'PAE Learning Lab v4';
    hostDoc.body.replaceChildren();
    const sourceNode = targetEl === srcDoc.documentElement ? srcDoc.body : targetEl;
    for (const child of Array.from(sourceNode.childNodes)) {
      hostDoc.body.append(hostDoc.importNode(child, true));
    }
    const result = await axe.run(hostDoc.documentElement, {
      rules: {
        'color-contrast': { enabled: false },
      },
    });
    expect(result.violations).toEqual([]);
  } finally {
    hostDoc.body.replaceChildren(...prevChildren);
    if (prevLang) hostDoc.documentElement.setAttribute('lang', prevLang);
    else hostDoc.documentElement.removeAttribute('lang');
    if (prevDir) hostDoc.documentElement.setAttribute('dir', prevDir);
    else hostDoc.documentElement.removeAttribute('dir');
    hostDoc.title = prevTitle;
  }
}

afterEach(() => {
  for (const fn of cleanups.splice(0)) {
    try { fn(); } catch (_) {}
  }
  for (const dom of activeDoms.splice(0)) {
    dom.window.close();
  }
  vi.restoreAllMocks();
});

describe('PAE v4 Modular Addons & Mobile CSS — Security, CSP & Responsive Contracts', () => {
  it('enforces zero innerHTML, zero inline styles, zero eval/Function, zero storage, zero network, and zero literal style/script tags in study_v4_addons.js', () => {
    expect(/\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b|document\.write\s*\(/i.test(addonsSrc)).toBe(false);
    expect(/\.style\s*\.|\bsetAttribute\s*\(\s*['"]style['"]/i.test(addonsSrc)).toBe(false);
    expect(/\beval\s*\(|\bFunction\s*\(|new\s+Function/.test(addonsSrc)).toBe(false);
    expect(/https?:\/\//i.test(addonsSrc)).toBe(false);
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|\bfetch\s*\(/i.test(addonsSrc)).toBe(false);
    expect(/<(?:style|script)\b/i.test(addonsSrc)).toBe(false);
  });

  it('provides smartphone-first <=520px zero-overflow rules, 48x48px thumb targets, sticky audio bar, and v4 component styles in study_v4_mobile.css', () => {
    expect(/https?:\/\/|\burl\s*\(/i.test(mobileCssSrc)).toBe(false);
    expect(mobileCssSrc).toContain('@media (max-width: 520px)');
    expect(mobileCssSrc).toContain('overflow-x: clip');
    expect(mobileCssSrc).toContain('min-height: 48px');
    expect(mobileCssSrc).toContain('min-width: 48px');
    expect(mobileCssSrc).toContain('.pae-mobile-audio-bar');
    expect(mobileCssSrc).toContain('.pae-vs-your-turn');
    expect(mobileCssSrc).toContain('.pae-dict-chip-matched');
    expect(mobileCssSrc).toContain('.pae-calc-keypad');
    expect(mobileCssSrc).toContain('.pae-casas-efl-card');
    expect(mobileCssSrc).toContain('.pae-welcome-card');
    // Reuses study.css tokens
    for (const token of ['var(--teal)', 'var(--ink)', 'var(--pale)', 'var(--line)', 'var(--paper)']) {
      expect(mobileCssSrc).toContain(token);
    }
  });

  it('attaches window.PaeStudyV4Addons cleanly in a browser/JSDOM script context', () => {
    const dom = new JSDOM('<!doctype html><html lang="en"><body></body></html>', {
      url: 'http://localhost/pae-library.html',
      runScripts: 'dangerously',
    });
    activeDoms.push(dom);
    dom.window.eval(addonsSrc);
    expect(dom.window.PaeStudyV4Addons).toBeTruthy();
    expect(typeof dom.window.PaeStudyV4Addons.buildWaitlistWelcomeHtml).toBe('function');
    expect(typeof dom.window.PaeStudyV4Addons.createVoiceSimulator).toBe('function');
    expect(typeof dom.window.PaeStudyV4Addons.evaluateMathExpression).toBe('function');
  });
});

describe('Upgrade #1 — 16-Language Waitlist Welcome Packet & SMS Share', () => {
  const sampleQrSvg = '<svg viewBox="0 0 29 29" width="160" height="160" shape-rendering="crispEdges" role="img" aria-label="Waitlist QR code"><rect x="0" y="0" width="29" height="29" fill="#ffffff"/><path d="M4,4h1v1h-1z" fill="#111827"/></svg>';

  it('generates standalone zero-script 1-page printable HTML across all 16 PAE languages including ar/ps/fa RTL', () => {
    expect(welcomeData.order).toHaveLength(16);
    for (const code of welcomeData.order) {
      const shareUrl = 'http://localhost/pae-study.html?lang=' + code;
      const html = Addons.buildWaitlistWelcomeHtml(code, welcomeData, sampleQrSvg, shareUrl);
      const expectedDir = ['ar', 'ps', 'fa'].includes(code) ? 'rtl' : 'ltr';

      expect(html).toContain('<html lang="' + code + '" dir="' + expectedDir + '">');
      expect(html).toContain("script-src 'none'");
      expect(html).toContain("connect-src 'none'");
      expect(/<script\b/i.test(html)).toBe(false);
      expect(/\sstyle="/i.test(html)).toBe(false);
      expect(html).toContain('<svg viewBox="0 0 29 29"');
      expect(html).toContain('14 Locust');

      // 3 steps + 4-week paper tracker rows + decoded title text
      const dom = new JSDOM(html);
      activeDoms.push(dom);
      const body = dom.window.document.body.textContent;
      expect(body).toContain(welcomeData.languages[code].title);
      expect(body).toContain(welcomeData.languages[code].subtitle);
      expect(body).toContain(welcomeData.languages[code].intakeReturnNote);
      expect(body).toContain(shareUrl);
      expect(body).not.toContain('#playlist=');
      expect(dom.window.document.querySelectorAll('.steps li')).toHaveLength(3);
      expect(dom.window.document.querySelectorAll('tbody tr')).toHaveLength(4);

      const sms = Addons.buildSmsShareText(code, welcomeData, shareUrl);
      expect(sms).toContain(shareUrl);
      expect(sms).not.toContain('{URL}');
      expect(sms).not.toContain('#playlist=');
    }
  });

  it('rejects malicious QR SVG payloads and passes axe-core on English LTR and Arabic/Pashto/Persian RTL sheets', async () => {
    const evilSvg = '<svg onload="alert(1)"><script>alert(1)</script></svg>';
    const safeHtml = Addons.buildWaitlistWelcomeHtml('en', welcomeData, evilSvg, 'pae-study.html?lang=en');
    expect(/onload=|<script/i.test(safeHtml)).toBe(false);

    for (const lang of ['en', 'ar', 'ps', 'fa']) {
      const html = Addons.buildWaitlistWelcomeHtml(lang, welcomeData, sampleQrSvg, 'pae-study.html?lang=' + lang);
      const dom = new JSDOM(html, { url: 'http://localhost/welcome.html' });
      activeDoms.push(dom);
      await expectZeroAxeViolations(dom.window, dom.window.document.documentElement);
    }
  }, 15000);
});

describe('Upgrade #2 — Sticky Mobile Audio Bar Controller', () => {
  it('toggles visibility, body padding class, and Play/Pause/Stop callbacks with 0 axe violations', async () => {
    const { win, doc, mount } = createTestHost();
    const onPlay = vi.fn();
    const onPause = vi.fn();
    const onStop = vi.fn();

    const bar = Addons.createMobileAudioBar(mount, { onPlay, onPause, onStop });
    cleanups.push(() => bar.destroy());

    expect(bar.element.hidden).toBe(true);
    bar.show('مفتوح', true, 'ar');
    const title = bar.element.querySelector('.pae-mobile-audio-title');
    expect(title.dir).toBe('auto');
    expect(title.lang).toBe('ar');
    expect(bar.element.lang).toBe('en');
    bar.show('Clinic Roleplay — Turn 1', true);
    expect(title.lang).toBe('en');
    expect(bar.element.hidden).toBe(false);
    expect(doc.body.classList.contains('pae-audio-bar-active')).toBe(true);

    const buttons = bar.element.querySelectorAll('button');
    buttons[0].click(); // Pause
    expect(onPause).toHaveBeenCalledTimes(1);
    expect(bar.getState().playing).toBe(false);

    buttons[0].click(); // Listen
    expect(onPlay).toHaveBeenCalledTimes(1);
    expect(bar.getState().playing).toBe(true);

    await expectZeroAxeViolations(win, doc.documentElement);

    buttons[1].click(); // Stop
    expect(onStop).toHaveBeenCalledTimes(1);
    expect(bar.element.hidden).toBe(true);
    expect(doc.body.classList.contains('pae-audio-bar-active')).toBe(false);
  });
});

describe('Upgrade #4 — Interactive Voice Conversation & Interview Simulator', () => {
  it('supports Roleplay, NMRC, and N-400 modes, records in tab memory, plays alternating conversation, and revokes all blob URLs on cleanup/pagehide/visibilitychange', async () => {
    const { win, doc, mount } = createTestHost();
    const revokedUrls = [];
    const stoppedTracks = [];
    let urlSeq = 0;

    win.URL.createObjectURL = vi.fn(() => 'blob:pae-voice-' + (++urlSeq));
    win.URL.revokeObjectURL = vi.fn(u => revokedUrls.push(u));

    const playCalls = [];
    win.Audio = class MockAudio {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
      }
      pause() {}
      removeAttribute() {}
      play() {
        playCalls.push(this.src);
        Promise.resolve().then(() => {
          if (typeof this.onended === 'function') this.onended();
        });
        return Promise.resolve();
      }
    };

    win.navigator.mediaDevices = {
      getUserMedia: vi.fn(async () => ({
        getTracks: () => [{ stop: () => stoppedTracks.push('track') }],
      })),
    };

    win.MediaRecorder = class MockRecorder {
      constructor() {
        this.state = 'inactive';
        this.mimeType = 'audio/webm';
      }
      start() {
        this.state = 'recording';
      }
      stop() {
        this.state = 'inactive';
        if (typeof this.ondataavailable === 'function') {
          this.ondataavailable({ data: new win.Blob(['audio-bytes'], { type: 'audio/webm' }) });
        }
        if (typeof this.onstop === 'function') this.onstop();
      }
    };

    const partnerPlays = [];
    const sim = Addons.createVoiceSimulator(mount, {
      mode: 'roleplay',
      roleplay: roleplaysData.roleplays[0],
      playTurn: async turn => { partnerPlays.push(turn.id); },
    });
    cleanups.push(() => sim.destroy());

    // 1. Play Partner turn -> highlights Your Turn
    const playBtn = Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Play Partner Turn');
    playBtn.click();
    await new Promise(r => setTimeout(r, 10));
    expect(partnerPlays).toHaveLength(1);
    expect(sim.getState().awaitingReply).toBe(true);
    expect(mount.querySelector('.pae-vs-your-turn').classList.contains('is-active')).toBe(true);

    // 2. Record Turn 1 in memory
    const micBtn = mount.querySelector('.pae-vs-mic-btn');
    micBtn.click();
    await new Promise(r => setTimeout(r, 10));
    expect(micBtn.getAttribute('aria-pressed')).toBe('true');
    micBtn.click(); // Stop recording
    expect(sim.getState().activeBlobCount).toBe(1);
    expect(stoppedTracks.length).toBeGreaterThanOrEqual(1);

    // 3. Alternating conversation playback plays partner turn AND learner blob URL
    const playAllBtn = Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Play Alternating Conversation');
    playAllBtn.click();
    await new Promise(r => setTimeout(r, 30));
    expect(playCalls).toContain('blob:pae-voice-1');

    // 4. Axe check on active Voice Simulator
    await expectZeroAxeViolations(win, doc.documentElement);

    // 5. pagehide revokes all blob URLs
    win.dispatchEvent(new win.Event('pagehide'));
    expect(revokedUrls).toContain('blob:pae-voice-1');
    expect(sim.getState().activeBlobCount).toBe(0);

    // 6. Record again, then visibilitychange -> hidden revokes blob URL
    micBtn.click();
    await new Promise(r => setTimeout(r, 10));
    micBtn.click();
    expect(sim.getState().activeBlobCount).toBe(1);
    Object.defineProperty(doc, 'visibilityState', { value: 'hidden', configurable: true });
    doc.dispatchEvent(new win.Event('visibilitychange'));
    expect(revokedUrls).toContain('blob:pae-voice-2');
    expect(sim.getState().activeBlobCount).toBe(0);

    // 7. Also verify NMRC and N-400 initialization cleanly
    const simNmrc = Addons.createVoiceSimulator(mount, { mode: 'nmrc', questions: nmrcData.questions.slice(0, 3) });
    expect(simNmrc.getState().totalTurns).toBe(3);
    simNmrc.destroy();

    const simN400 = Addons.createVoiceSimulator(mount, { mode: 'n400', n400Practice: uscisData.n400Practice.slice(0, 4) });
    expect(simN400.getState().totalTurns).toBe(4);
    simN400.destroy();
  });

  it('gracefully falls back to text rehearsal when microphone access is denied', async () => {
    const { win, mount } = createTestHost();
    win.URL.createObjectURL = vi.fn(() => 'blob:unused');
    win.URL.revokeObjectURL = vi.fn();
    win.MediaRecorder = class {};
    win.navigator.mediaDevices = {
      getUserMedia: vi.fn(async () => { throw new Error('NotAllowedError'); }),
    };

    const sim = Addons.createVoiceSimulator(mount, {
      mode: 'n400',
      n400Practice: uscisData.n400Practice.slice(0, 2),
    });
    cleanups.push(() => sim.destroy());

    mount.querySelector('.pae-vs-mic-btn').click();
    await new Promise(r => setTimeout(r, 15));

    expect(sim.getState().fallbackOpen).toBe(true);
    const textarea = mount.querySelector('textarea');
    expect(textarea).not.toBeNull();
    textarea.value = 'My full legal name is Alex Rivera.';
    const saveBtn = Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Save Rehearsal Reply');
    saveBtn.click();

    expect(sim.getState().recordedTurnIndices).toEqual([0]);
    expect(mount.textContent).toContain('My full legal name is Alex Rivera.');
  });

  it('uses practiceRecordings + Web Audio buffered fallback when HTMLAudioElement fails and tears down AudioContext cleanly on end, stopPlayback, and destroy', async () => {
    const { win, mount } = createTestHost();
    const contexts = [];
    const createdUrls = [];
    const speakFallback = vi.fn();

    win.AudioContext = class FakeAudioContext {
      constructor() {
        this.state = 'suspended';
        this.destination = { kind: 'destination' };
        this.resumed = 0;
        this.closed = 0;
        this.decodedBuffers = [];
        this.sources = [];
        contexts.push(this);
      }
      async resume() {
        this.resumed += 1;
        this.state = 'running';
      }
      async decodeAudioData(buf) {
        this.decodedBuffers.push(buf);
        return { duration: 1.4 };
      }
      createBufferSource() {
        const src = {
          buffer: null,
          playbackRate: { value: 1 },
          connectedTo: null,
          started: 0,
          stopped: 0,
          disconnected: 0,
          onended: null,
          connect(dest) { this.connectedTo = dest; },
          start() { this.started += 1; },
          stop() { this.stopped += 1; },
          disconnect() { this.disconnected += 1; },
        };
        this.sources.push(src);
        return src;
      }
      close() {
        this.closed += 1;
        this.state = 'closed';
        return Promise.resolve();
      }
    };

    const fakeBlob = {
      arrayBuffer: vi.fn(async () => new Uint8Array([1, 2, 3, 4]).buffer),
    };
    win.practiceRecordings = {
      create: vi.fn(url => {
        createdUrls.push(url);
        return {
          src: '',
          playbackRate: 1,
          defaultPlaybackRate: 1,
          preservesPitch: false,
          paused: false,
          pause() { this.paused = true; },
          removeAttribute() {},
        };
      }),
      play: vi.fn(async (audio, isActive, options) => {
        // Simulate HTMLAudioElement failing with NotSupportedError and delegating to Web Audio buffered(blob).
        expect(typeof isActive).toBe('function');
        expect(isActive()).toBe(true);
        expect(typeof options.buffered).toBe('function');
        await options.buffered(fakeBlob);
      }),
    };

    const sim = Addons.createVoiceSimulator(mount, {
      mode: 'roleplay',
      roleplay: roleplaysData.roleplays[0],
      roleplayId: roleplaysData.roleplays[0].id,
      audioBase: './pae_audio/',
      speakFallback,
    });
    cleanups.push(() => sim.destroy());

    // 1. Normal speed via Web Audio buffered fallback -> completes on source.onended and closes AudioContext.
    const playBtn = Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Play Partner Turn');
    playBtn.click();
    await vi.waitFor(() => expect(contexts).toHaveLength(1));
    await vi.waitFor(() => expect(contexts[0].sources).toHaveLength(1));
    expect(createdUrls[0]).toMatch(/^\.\/pae_audio\/roleplay-.*\.mp3$/);
    expect(contexts[0].resumed).toBe(1);
    expect(contexts[0].sources[0].playbackRate.value).toBe(1);
    expect(contexts[0].sources[0].started).toBe(1);
    expect(contexts[0].closed).toBe(0);
    contexts[0].sources[0].onended();
    await vi.waitFor(() => expect(sim.getState().awaitingReply).toBe(true));
    expect(contexts[0].closed).toBe(1);
    expect(speakFallback).not.toHaveBeenCalled();

    // 2. Slow speed (0.72x) -> stopped mid-playback via stopPlayback() tears down BufferSource and AudioContext cleanly.
    const playSlowBtn = Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Play Slow (0.7×)');
    playSlowBtn.click();
    await vi.waitFor(() => expect(contexts).toHaveLength(2));
    await vi.waitFor(() => expect(contexts[1].sources).toHaveLength(1));
    expect(contexts[1].sources[0].playbackRate.value).toBe(0.72);
    sim.stopPlayback();
    expect(contexts[1].sources[0].stopped).toBe(1);
    expect(contexts[1].sources[0].disconnected).toBe(1);
    expect(contexts[1].closed).toBe(1);
    await new Promise(r => setTimeout(r, 15));
    expect(speakFallback).not.toHaveBeenCalled();

    // 3. Active Web Audio playback torn down cleanly on destroy().
    playBtn.click();
    await vi.waitFor(() => expect(contexts).toHaveLength(3));
    await vi.waitFor(() => expect(contexts[2].sources).toHaveLength(1));
    sim.destroy();
    expect(contexts[2].sources[0].stopped).toBe(1);
    expect(contexts[2].sources[0].disconnected).toBe(1);
    expect(contexts[2].closed).toBe(1);
    expect(speakFallback).not.toHaveBeenCalled();
  });

  it('delegates partner audio to optional cfg.playAudioUrl hook and falls back to speakFallback on false', async () => {
    const { mount } = createTestHost();
    const delegated = [];
    const speakFallback = vi.fn();
    let allow = true;

    const sim = Addons.createVoiceSimulator(mount, {
      mode: 'roleplay',
      roleplay: roleplaysData.roleplays[0],
      roleplayId: roleplaysData.roleplays[0].id,
      audioBase: './pae_audio/',
      playAudioUrl: async (url, opts) => {
        delegated.push({ url, slow: opts.slow });
        return allow;
      },
      speakFallback,
    });
    cleanups.push(() => sim.destroy());

    const playSlowBtn = Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Play Slow (0.7×)');
    playSlowBtn.click();
    await vi.waitFor(() => expect(delegated).toHaveLength(1));
    expect(delegated[0].url).toMatch(/^\.\/pae_audio\/roleplay-.*\.mp3$/);
    expect(delegated[0].slow).toBe(true);
    expect(speakFallback).not.toHaveBeenCalled();

    allow = false;
    const playBtn = Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Play Partner Turn');
    playBtn.click();
    await vi.waitFor(() => expect(speakFallback).toHaveBeenCalledTimes(1));
  });

  it('plays sample modelAudioUrl studio clips (1.0x/0.75x) for roleplay and N-400 turns with speakFallback on failure', async () => {
    const { mount } = createTestHost();
    const delegated = [];
    const speakFallback = vi.fn();
    let allow = true;

    const rp = roleplaysData.roleplays[0];
    const rpSim = Addons.createVoiceSimulator(mount, {
      mode: 'roleplay',
      roleplay: rp,
      roleplayId: rp.id,
      audioBase: './pae_audio/',
      playAudioUrl: async (url, opts) => {
        delegated.push({ url, slow: opts.slow });
        return allow;
      },
      speakFallback,
    });
    cleanups.push(() => rpSim.destroy());

    const rpModelBtn = mount.querySelector('.pae-vs-play-model-btn');
    const rpModelSlowBtn = mount.querySelector('.pae-vs-play-model-slow-btn');
    const expectedRpUrl = './pae_bridge_audio/rp-model-' + rp.id + '-' + rp.turns[0].turnId + '.mp3';
    expect(rpModelBtn.dataset.audioUrl).toBe(expectedRpUrl);
    rpModelBtn.click();
    await vi.waitFor(() => expect(delegated).toHaveLength(1));
    expect(delegated[0]).toEqual({ url: expectedRpUrl, slow: false });
    rpModelSlowBtn.click();
    await vi.waitFor(() => expect(delegated).toHaveLength(2));
    expect(delegated[1]).toEqual({ url: expectedRpUrl, slow: true });
    expect(speakFallback).not.toHaveBeenCalled();

    // When audio fails, falls back to speakFallback with the turn's idealSpokenModel
    allow = false;
    rpModelBtn.click();
    await vi.waitFor(() => expect(speakFallback).toHaveBeenCalledTimes(1));
    expect(speakFallback).toHaveBeenCalledWith(rp.turns[0].idealSpokenModel, { slow: false });
    rpSim.destroy();

    // N-400 mode auto-derives uscis-ans-<id>.mp3 and updates cleanly across turns
    allow = true;
    const n400Delegated = [];
    const n400Sim = Addons.createVoiceSimulator(mount, {
      mode: 'n400',
      n400Practice: uscisData.n400Practice.slice(0, 2),
      playAudioUrl: async (url, opts) => {
        n400Delegated.push({ url, slow: opts.slow });
        return true;
      },
    });
    cleanups.push(() => n400Sim.destroy());
    const n400ModelBtn = mount.querySelector('.pae-vs-play-model-btn');
    expect(n400ModelBtn.dataset.audioUrl).toBe('./pae_bridge_audio/uscis-ans-' + uscisData.n400Practice[0].id + '.mp3');
    n400ModelBtn.click();
    await vi.waitFor(() => expect(n400Delegated).toHaveLength(1));
    expect(n400Delegated[0]).toEqual({ url: './pae_bridge_audio/uscis-ans-' + uscisData.n400Practice[0].id + '.mp3', slow: false });
    n400Sim.destroy();

    // NMRC mode auto-derives nmrc-ans-<id>.mp3 so all 3 Voice Simulators have 100% prompt + model audio
    const nmrcDelegated = [];
    const nmrcSim = Addons.createVoiceSimulator(mount, {
      mode: 'nmrc',
      questions: nmrcData.questions.slice(0, 2),
      audioBase: './pae_audio/',
      playAudioUrl: async (url, opts) => {
        nmrcDelegated.push({ url, slow: opts.slow });
        return true;
      },
    });
    cleanups.push(() => nmrcSim.destroy());
    const nmrcModelBtn = mount.querySelector('.pae-vs-play-model-btn');
    expect(nmrcModelBtn.dataset.audioUrl).toBe('./pae_bridge_audio/nmrc-ans-' + nmrcData.questions[0].id + '.mp3');
    nmrcModelBtn.click();
    await vi.waitFor(() => expect(nmrcDelegated).toHaveLength(1));
    expect(nmrcDelegated[0]).toEqual({ url: './pae_bridge_audio/nmrc-ans-' + nmrcData.questions[0].id + '.mp3', slow: false });
  });
});

describe('Guided Paths Fallback Audio — practiceRecordings + Web Audio Parity', () => {
  it('uses practiceRecordings + Web Audio buffered fallback before speechSynthesis and releases AudioContext on end, error, and destroy', async () => {
    const { win, mount } = createTestHost();
    const contexts = [];
    const spoken = [];
    let shouldDecodeFail = false;

    win.speechSynthesis = {
      cancel: vi.fn(),
      speak: vi.fn(u => spoken.push({ text: u.text, lang: u.lang })),
    };
    win.SpeechSynthesisUtterance = class MockUtterance {
      constructor(text) {
        this.text = text;
        this.lang = '';
      }
    };
    win.webkitAudioContext = class FakeWebkitAudioContext {
      constructor() {
        this.state = 'running';
        this.destination = { kind: 'destination' };
        this.closed = 0;
        this.sources = [];
        contexts.push(this);
      }
      async decodeAudioData() {
        if (shouldDecodeFail) throw new Error('Decode failed');
        return { duration: 0.9 };
      }
      createBufferSource() {
        const src = {
          buffer: null,
          playbackRate: { value: 1 },
          started: 0,
          stopped: 0,
          disconnected: 0,
          onended: null,
          connect() {},
          start() { this.started += 1; },
          stop() { this.stopped += 1; },
          disconnect() { this.disconnected += 1; },
        };
        this.sources.push(src);
        return src;
      }
      close() {
        this.closed += 1;
        this.state = 'closed';
        return Promise.resolve();
      }
    };

    const fakeBlob = {
      arrayBuffer: vi.fn(async () => new Uint8Array([9, 8, 7]).buffer),
    };
    win.practiceRecordings = {
      create: vi.fn(url => ({
        src: url,
        playbackRate: 1,
        defaultPlaybackRate: 1,
        preservesPitch: false,
        pause() {},
        removeAttribute() {},
      })),
      play: vi.fn(async (audio, active, options) => {
        expect(typeof active).toBe('function');
        expect(active()).toBe(true);
        await options.buffered(fakeBlob);
      }),
    };

    // 1. Direct fallbackPlayAudio: Web Audio buffered playback succeeds without touching speechSynthesis and closes context on onended.
    const okPromise = GuidedPaths.fallbackPlayAudio(win, './pae_audio/prelit-alpha-a.mp3', 'Letter A', 'en');
    await vi.waitFor(() => expect(contexts).toHaveLength(1));
    await vi.waitFor(() => expect(contexts[0].sources).toHaveLength(1));
    expect(contexts[0].sources[0].started).toBe(1);
    expect(contexts[0].closed).toBe(0);
    expect(spoken).toHaveLength(0);
    contexts[0].sources[0].onended();
    expect(await okPromise).toBe(true);
    expect(contexts[0].closed).toBe(1);
    expect(spoken).toHaveLength(0);

    // 2. When Web Audio decodeAudioData fails: releases AudioContext cleanly and falls back to speechSynthesis.
    shouldDecodeFail = true;
    const fallbackRes = await GuidedPaths.fallbackPlayAudio(win, './pae_audio/prelit-alpha-b.mp3', 'Letter B', 'es');
    expect(fallbackRes).toBe(true);
    expect(contexts).toHaveLength(2);
    expect(contexts[1].closed).toBe(1);
    expect(spoken).toEqual([{ text: 'Letter B', lang: 'es' }]);

    // 3. Through mountGuidedPaths Listen button (no cfg.playAudio override): destroy() stops and closes active AudioContext cleanly.
    shouldDecodeFail = false;
    const ctrl = GuidedPaths.mountGuidedPaths(mount, {
      pathsData: guidedPathsData,
      paeData: { prelitPhonics: prelitData },
      lang: 'en',
      startOpen: true,
    });
    cleanups.push(() => ctrl.destroy());

    const listenBtn = mount.querySelector('.pae-gp-listen-en');
    expect(listenBtn).not.toBeNull();
    listenBtn.click();
    await vi.waitFor(() => expect(contexts).toHaveLength(3));
    await vi.waitFor(() => expect(contexts[2].sources).toHaveLength(1));
    expect(contexts[2].closed).toBe(0);
    ctrl.destroy();
    expect(contexts[2].sources[0].stopped).toBe(1);
    expect(contexts[2].sources[0].disconnected).toBe(1);
    expect(contexts[2].closed).toBe(1);
    expect(spoken).toHaveLength(1);
  });
});

describe('Upgrade #4B — USCIS Writing Dictation Diff & Pad', () => {
  it('evaluates exact matches, spelling mismatches, capitalization/punctuation, and missing words accurately', () => {
    const exact = Addons.evaluateDictation('Washington was the first President.', 'Washington was the first President.');
    expect(exact.exactMatch).toBe(true);
    expect(exact.scorePct).toBe(100);
    expect(exact.matchedCount).toBe(5);

    const misspelled = Addons.evaluateDictation('Washington was the first President.', 'Washingtn was the frist President.');
    expect(misspelled.exactMatch).toBe(false);
    expect(misspelled.matchedCount).toBe(3);
    expect(misspelled.spellingCount).toBe(2);
    expect(misspelled.missingCount).toBe(0);
    expect(misspelled.scorePct).toBe(60);

    const missing = Addons.evaluateDictation('We pay taxes.', 'We pay');
    expect(missing.matchedCount).toBe(2);
    expect(missing.missingCount).toBe(1);
    expect(missing.scorePct).toBe(67);

    const empty = Addons.evaluateDictation('We pay taxes.', '');
    expect(empty.scorePct).toBe(0);
    expect(empty.missingCount).toBe(3);
  });

  it('mounts all 24 official USCIS writing sentences with play callback, accessible diff chips, retry, and 0 axe violations', async () => {
    const { win, doc, mount } = createTestHost();
    const played = [];
    const pad = Addons.mountUscisDictationPad(mount, uscisData.writingSentences, (item, opts) => {
      played.push({ id: item.id, slow: opts.slow });
    });

    expect(pad.getState().totalSentences).toBe(24);
    Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Play Sentence').click();
    Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Play Slow (0.7×)').click();
    expect(played).toEqual([
      { id: 'write-01', slow: false },
      { id: 'write-01', slow: true },
    ]);

    const input = mount.querySelector('.pae-dict-input');
    input.value = 'Washington was the frist President.';
    pad.check();
    expect(mount.querySelectorAll('.pae-dict-chip-matched')).toHaveLength(4);
    expect(mount.querySelectorAll('.pae-dict-chip-spelling')).toHaveLength(1);
    expect(mount.textContent).toContain('Score: 80%');

    await expectZeroAxeViolations(win, doc.documentElement);

    // Retry and type exact match
    Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Retry Sentence').click();
    expect(input.value).toBe('');
    input.value = uscisData.writingSentences[0].sentence;
    pad.check();
    expect(pad.getState().completedCount).toBe(1);
    expect(mount.textContent).toContain('Score: 100%');
  });
});

describe('Upgrade #6A — Safe Recursive-Descent Scientific Calculator & HiSET Formula Sheet', () => {
  it('evaluates standard arithmetic, exponents, unary minus, percents, sqrt, pi, implicit multiplication, and decimal rounding', () => {
    expect(Addons.evaluateMathExpression('2 + 3 * 4').value).toBe(14);
    expect(Addons.evaluateMathExpression('(2 + 3) * 4').value).toBe(20);
    expect(Addons.evaluateMathExpression('2 ^ 3 ^ 2').value).toBe(512);
    expect(Addons.evaluateMathExpression('-3 ^ 2').value).toBe(-9);
    expect(Addons.evaluateMathExpression('(-3) ^ 2').value).toBe(9);
    expect(Addons.evaluateMathExpression('2 ^ -3').value).toBe(0.125);
    expect(Addons.evaluateMathExpression('sqrt(3^2 + 4^2)').value).toBe(5);
    expect(Addons.evaluateMathExpression('200 * 15%').value).toBe(30);
    expect(Addons.evaluateMathExpression('50%').value).toBe(0.5);
    expect(Addons.evaluateMathExpression('0.1 + 0.2').value).toBe(0.3);
    expect(Addons.evaluateMathExpression('2pi', { decimals: 4 }).value).toBe(6.2832);
    expect(Addons.evaluateMathExpression('2(3 + 4)').value).toBe(14);
    expect(Addons.evaluateMathExpression('10 ÷ 2 × 3 − 1').value).toBe(14);
  });

  it('rejects division by zero, negative sqrt, malformed syntax, and all code-injection payloads', () => {
    const badInputs = [
      '',
      '10 / 0',
      'sqrt(-9)',
      '(2 + 3',
      '2 + 3)',
      '1.2.3 + 4',
      'alert(1)',
      'process.exit(1)',
      'constructor',
      'window.location',
      '1; 2',
      '(() => 1)()',
      '('.repeat(40) + '1' + ')'.repeat(40),
      '1+'.repeat(120) + '1',
    ];
    for (const expr of badInputs) {
      const res = Addons.evaluateMathExpression(expr);
      expect(res.ok).toBe(false);
      expect(res.error.length).toBeGreaterThan(0);
    }
  });

  it('mounts keyboard-accessible keypad + 5-domain HiSET Formula Reference Sheet with 0 axe violations', async () => {
    const { win, doc, mount } = createTestHost();
    const calc = Addons.mountScientificCalculator(mount, hisetTools.hisetFormulaSheet);
    expect(calc.getState().formulaSectionCount).toBe(5);
    expect(mount.querySelectorAll('.pae-formula-card')).toHaveLength(5);

    mount.querySelector('[data-calc-key="sqrt("]').click();
    mount.querySelector('[data-calc-key="8"]').click();
    mount.querySelector('[data-calc-key="1"]').click();
    mount.querySelector('[data-calc-key=")"]').click();
    mount.querySelector('[data-calc-key="EVAL"]').click();
    expect(calc.getState().result).toBe('9');

    await expectZeroAxeViolations(win, doc.documentElement);
  });
});

describe('Upgrade #5 — CASAS STEPS & GOALS Practice Simulator', () => {
  it('routes six score ranges to practice playlists without estimating placement', () => {
    const efl1 = Addons.estimateCasasEflBand(2, 20, casasData.eflBands);
    const efl2 = Addons.estimateCasasEflBand(6, 20, casasData.eflBands);
    const efl3 = Addons.estimateCasasEflBand(10, 20, casasData.eflBands);
    const efl4 = Addons.estimateCasasEflBand(13, 20, casasData.eflBands);
    const efl5 = Addons.estimateCasasEflBand(16, 20, casasData.eflBands);
    const efl6 = Addons.estimateCasasEflBand(19, 20, casasData.eflBands);

    expect(efl1.efl).toBe(1);
    expect(efl2.efl).toBe(2);
    expect(efl3.efl).toBe(3);
    expect(efl4.efl).toBe(4);
    expect(efl5.efl).toBe(5);
    expect(efl6.efl).toBe(6);
    for (const band of [efl1, efl2, efl3, efl4, efl5, efl6]) {
      expect(band.isPracticeEstimate).toBe(true);
      expect(band).not.toHaveProperty('scaleRangeLabel');
      expect(band.label).not.toMatch(/\b(?:NRS|EFL|placement)\b/i);
    }
    expect(efl6.recommendedPlaylistId).toBe('hiset-rla-sci-ss-prep');
  });

  it('runs Form A/B with pauseable 25-min timer, listening scenario audio, honest report card, playlist jump, and 0 axe violations', async () => {
    const { win, doc, mount } = createTestHost();
    const spoken = [];
    const jumpedPlaylists = [];

    const sim = Addons.mountCasasSimulator(mount, casasData, {
      speakText: (txt, opts) => spoken.push({ txt, slow: opts.slow }),
      onSelectPlaylist: (playlistId, band) => jumpedPlaylists.push({ playlistId, efl: band.efl }),
    });
    cleanups.push(() => sim.cleanup());

    expect(sim.getState().activeFormKey).toBe('formA');
    expect(sim.getState().remainingSec).toBe(25 * 60);

    // Merely opening an area leaves the full practice time available.
    const pauseBtn = Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Start Timer');
    pauseBtn.click();
    expect(pauseBtn.textContent).toBe('Pause Timer');
    pauseBtn.click();
    expect(sim.getState().paused).toBe(true);
    pauseBtn.click();
    expect(sim.getState().paused).toBe(false);

    // Switch to Form B and navigate to a listening scenario item
    mount.querySelector('[data-casas-form="formB"]').click();
    expect(sim.getState().activeFormKey).toBe('formB');

    const listeningIdx = casasData.forms.formB.items.findIndex(it => Boolean(it.audioText));
    expect(listeningIdx).toBeGreaterThanOrEqual(0);
    for (let i = 0; i < listeningIdx; i += 1) {
      Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Next Item').click();
    }
    Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Listen to Scenario').click();
    expect(spoken).toHaveLength(1);
    expect(spoken[0].txt).toBe(casasData.forms.formB.items[listeningIdx].audioText);

    // Select an answer & check axe on active runner
    const radios = mount.querySelectorAll('input[type="radio"]');
    radios[casasData.forms.formB.items[listeningIdx].answerIndex].click();
    await expectZeroAxeViolations(win, doc.documentElement);

    // Submit & verify report card + 1-click playlist jump + axe
    const report = sim.submit();
    expect(report.band.efl).toBeGreaterThanOrEqual(1);
    const advice = mount.querySelector('.pae-casas-report .pae-casas-efl-card');
    expect(advice.textContent).toContain('Suggested practice');
    expect(advice.textContent).toContain(report.band.label);
    expect(advice.textContent).toContain('1 of 20 correct (5%)');
    expect(advice.textContent).not.toMatch(/\b(?:EFL|NRS|placement|MSG)\b|estimated (?:score|practice band)/i);
    mount.querySelector('.pae-casas-jump-btn').click();
    expect(jumpedPlaylists).toHaveLength(1);
    expect(jumpedPlaylists[0].playlistId).toBe(report.band.recommendedPlaylistId);

    await expectZeroAxeViolations(win, doc.documentElement);
  }, 15000);

  it('plays studio MP3s for every Form A & Form B item via playItemAudio or standalone Web Audio decodeAudioData fallback', async () => {
    const { win, mount } = createTestHost();
    const calls = [];
    const sim = Addons.mountCasasSimulator(mount, casasData, {
      playItemAudio: (url, text, opts) => calls.push({ url, text, slow: opts.slow, id: opts.item.id }),
    });
    cleanups.push(() => sim.cleanup());

    const formA0 = casasData.forms.formA.items[0];
    const listenBtn = mount.querySelector('.pae-casas-listen-btn');
    const slowBtn = mount.querySelector('.pae-casas-listen-slow-btn');
    expect(listenBtn.dataset.audioUrl).toBe('./pae_bridge_audio/casas-prac-' + formA0.id + '.mp3');
    listenBtn.click();
    slowBtn.click();
    expect(calls).toHaveLength(2);
    expect(calls[0]).toMatchObject({ url: './pae_bridge_audio/casas-prac-' + formA0.id + '.mp3', slow: false, id: formA0.id });
    expect(calls[1]).toMatchObject({ url: './pae_bridge_audio/casas-prac-' + formA0.id + '.mp3', slow: true, id: formA0.id });

    // Switch to Form B -> resolves Form B clip URL
    const formB0 = casasData.forms.formB.items[0];
    mount.querySelector('[data-casas-form="formB"]').click();
    mount.querySelector('.pae-casas-listen-btn').click();
    expect(calls[2]).toMatchObject({ url: './pae_bridge_audio/casas-prac-' + formB0.id + '.mp3', slow: false, id: formB0.id });
    sim.cleanup();

    // Standalone practiceRecordings + Web Audio decodeAudioData fallback + cleanup teardown
    const nodes = [];
    const closeSpy = vi.fn(async () => {});
    const fakeBlob = { arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer };
    win.AudioContext = class {
      state = 'running';
      async decodeAudioData() { return { duration: 1.2 }; }
      close = closeSpy;
      createBufferSource() {
        const node = { start: vi.fn(), stop: vi.fn(), disconnect: vi.fn(), connect: vi.fn(), playbackRate: { value: 1 } };
        nodes.push(node);
        return node;
      }
    };
    win.Audio = class {};
    win.practiceRecordings = {
      create: url => ({ src: url, pause: vi.fn(), removeAttribute: vi.fn() }),
      play: async (_audio, _isActive, opts) => opts.buffered(fakeBlob),
    };
    const standalone = Addons.mountCasasSimulator(mount, casasData, {});
    cleanups.push(() => standalone.cleanup());
    mount.querySelector('.pae-casas-listen-slow-btn').click();
    await vi.waitFor(() => expect(nodes).toHaveLength(1));
    expect(nodes[0].start).toHaveBeenCalledOnce();
    expect(nodes[0].playbackRate.value).toBe(0.75);
    standalone.cleanup();
    expect(nodes[0].stop).toHaveBeenCalledOnce();
    expect(closeSpy).toHaveBeenCalledOnce();
  });
});

describe('Phase 4 — 16-Language Guided Paths Bridge Audio Routing (km/rn/ps/fa + ar/ps/fa RTL)', () => {
  it('routes km/rn/ps/fa sight words, survival signs, and phrases through extraBridgeAudio and applies dir=rtl for ps/fa', () => {
    const extraBridgeAudio = {
      'prelit-sight-01': './pae_bridge_audio/@/card-pol-01.mp3',
      'prelit-sight-02': './pae_bridge_audio/@/lib-prelit-sight-02.mp3',
      'prelit-sign-01': './pae_bridge_audio/@/card-sign-01.mp3',
      'pb-lab-01': './pae_bridge_audio/@/lib-pb-lab-01.mp3',
    };
    expect(GuidedPaths.getAudioUrlsForItem('sightWord', { id: 'prelit-sight-01', audioId: 'prelit-sight-01' }, 'fa', extraBridgeAudio))
      .toEqual({ enUrl: './pae_audio/prelit-sight-01.mp3', nativeUrl: './pae_bridge_audio/fa/card-pol-01.mp3' });
    expect(GuidedPaths.getAudioUrlsForItem('sightWord', { id: 'prelit-sight-02', audioId: 'prelit-sight-02' }, 'km', extraBridgeAudio))
      .toEqual({ enUrl: './pae_audio/prelit-sight-02.mp3', nativeUrl: './pae_bridge_audio/km/lib-prelit-sight-02.mp3' });
    expect(GuidedPaths.getAudioUrlsForItem('survivalSign', { id: 'prelit-sign-01', audioId: 'prelit-sign-01' }, 'ps', extraBridgeAudio))
      .toEqual({ enUrl: './pae_audio/prelit-sign-01.mp3', nativeUrl: './pae_bridge_audio/ps/card-sign-01.mp3' });
    expect(GuidedPaths.getAudioUrlsForItem('phrase', { id: 'pb-lab-01' }, 'rn', extraBridgeAudio))
      .toEqual({ enUrl: './pae_multilingual_audio/en/pb-lab-01.mp3', nativeUrl: './pae_bridge_audio/rn/lib-pb-lab-01.mp3' });
    // Without extraBridgeAudio, km/rn/ps/fa never emit nonexistent pae_prelit_audio/ or pae_multilingual_audio/ paths
    expect(GuidedPaths.getAudioUrlsForItem('phrase', { id: 'pb-lab-01' }, 'fa').nativeUrl).toBe('');
    expect(GuidedPaths.getAudioUrlsForItem('sightWord', { id: 'prelit-sight-01', audioId: 'prelit-sight-01' }, 'km').nativeUrl).toBe('');
    // PPS 12 languages continue routing to pae_prelit_audio/ and pae_multilingual_audio/
    expect(GuidedPaths.getAudioUrlsForItem('phrase', { id: 'pb-lab-01' }, 'ar', extraBridgeAudio).nativeUrl)
      .toBe('./pae_multilingual_audio/ar/pb-lab-01.mp3');

    const { mount } = createTestHost();
    const played = [];
    const firstSight = prelitData.sightWords[0];
    const ctrl = GuidedPaths.mountGuidedPaths(mount, {
      pathsData: guidedPathsData,
      paeData: {
        prelitPhonics: prelitData,
        extraBridgeAudio: { [firstSight.id]: './pae_bridge_audio/@/lib-' + firstSight.id + '.mp3' },
      },
      lang: 'fa',
      nativeLang: 'fa',
      startOpen: true,
      playAudio: (url, text, lang) => played.push({ url, text, lang }),
    });
    cleanups.push(() => ctrl.destroy());

    expect(ctrl.element.getAttribute('dir')).toBe('rtl');
    expect(ctrl.element.getAttribute('lang')).toBe('fa');
    const faNatBtn = mount.querySelector('.pae-gp-sight-card .pae-gp-listen-native');
    expect(faNatBtn).not.toBeNull();
    expect(mount.querySelector('.pae-gp-sight-card .pae-gp-item-gloss').getAttribute('dir')).toBe('rtl');
    faNatBtn.click();
    expect(played[0].url).toBe('./pae_bridge_audio/fa/lib-' + firstSight.id + '.mp3');
    expect(played[0].lang).toBe('fa');

    ctrl.setLanguage('ps');
    expect(ctrl.element.getAttribute('dir')).toBe('rtl');
    ctrl.setLanguage('km');
    expect(ctrl.element.getAttribute('dir')).toBe('ltr');
  });
});

describe('Upgrade #6B — Reusable Timed Credential Exam Runner (Maine CNA & Maine CDL-B)', () => {
  it('supports flag-for-review, palette navigation, domain breakdown, 80% practice readiness summary, and 0 axe violations on CNA & CDL-B', async () => {
    const { win, doc, mount } = createTestHost();
    const completions = [];

    // 1. Maine CNA exam — score 17/20 (85% -> Practice Ready)
    const cna = Addons.mountTimedCredentialExam(mount, hisetTools.timedCredentialExams.maineCna, {
      onComplete: s => completions.push(s),
    });
    cleanups.push(() => cna.cleanup());

    expect(cna.getState().totalItems).toBe(20);
    expect(cna.getState().remainingSec).toBe(20 * 60);

    // Flag Q1 for review
    mount.querySelector('.pae-cred-flag-btn').click();
    expect(cna.getState().flaggedIds).toHaveLength(1);
    expect(mount.querySelector('[data-q-index="0"]').classList.contains('is-flagged')).toBe(true);

    // Answer 17 correctly, 3 incorrectly
    const cnaItems = hisetTools.timedCredentialExams.maineCna.items;
    for (let i = 0; i < cnaItems.length; i += 1) {
      cna.goTo(i);
      const radios = mount.querySelectorAll('input[type="radio"]');
      const pick = i < 17 ? cnaItems[i].answerIndex : (cnaItems[i].answerIndex + 1) % 4;
      radios[pick].click();
    }

    await expectZeroAxeViolations(win, doc.documentElement);

    const cnaSummary = cna.submit();
    expect(cnaSummary.correct).toBe(17);
    expect(cnaSummary.pct).toBe(85);
    expect(cnaSummary.passed).toBe(true);
    expect(cnaSummary.domains.length).toBeGreaterThanOrEqual(2);
    expect(mount.textContent).toContain('Practice Ready (≥80%)');
    expect(completions).toHaveLength(1);

    await expectZeroAxeViolations(win, doc.documentElement);
    cna.cleanup();

    // 2. Maine CDL-B exam — score 10/20 (50% -> Keep Practicing)
    const cdl = Addons.mountTimedCredentialExam(mount, hisetTools.timedCredentialExams.maineCdl);
    cleanups.push(() => cdl.cleanup());
    const cdlItems = hisetTools.timedCredentialExams.maineCdl.items;
    for (let i = 0; i < cdlItems.length; i += 1) {
      cdl.goTo(i);
      const radios = mount.querySelectorAll('input[type="radio"]');
      const pick = i < 10 ? cdlItems[i].answerIndex : (cdlItems[i].answerIndex + 1) % 4;
      radios[pick].click();
    }
    const cdlSummary = cdl.submit();
    expect(cdlSummary.pct).toBe(50);
    expect(cdlSummary.passed).toBe(false);
    expect(mount.textContent).toContain('Keep Practicing (<80%)');
  }, 15000);

  it('plays studio MP3s for CNA & CDL-B timed exam items via playItemAudio or standalone Web Audio fallback and stops on navigation/submit/cleanup', async () => {
    const { win, mount } = createTestHost();
    const calls = [];
    const stops = vi.fn();

    const cna = Addons.mountTimedCredentialExam(mount, hisetTools.timedCredentialExams.maineCna, {
      audioPrefix: 'cna-exam-',
      playItemAudio: (url, text, opts) => calls.push({ url, text, id: opts.item.id }),
      stopItemAudio: stops,
    });
    cleanups.push(() => cna.cleanup());

    const cnaFirst = hisetTools.timedCredentialExams.maineCna.items[0];
    const cnaSecond = hisetTools.timedCredentialExams.maineCna.items[1];
    const listenBtn = mount.querySelector('.pae-exam-listen-btn');
    expect(listenBtn.dataset.audioUrl).toBe('./pae_bridge_audio/cna-exam-' + cnaFirst.id + '.mp3');
    listenBtn.click();
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ url: './pae_bridge_audio/cna-exam-' + cnaFirst.id + '.mp3', id: cnaFirst.id });

    // Navigating stops active audio and updates URL to item 2
    const stopsBeforeNav = stops.mock.calls.length;
    cna.goTo(1);
    expect(stops.mock.calls.length).toBeGreaterThan(stopsBeforeNav);
    mount.querySelector('.pae-exam-listen-btn').click();
    expect(calls[1]).toMatchObject({ url: './pae_bridge_audio/cna-exam-' + cnaSecond.id + '.mp3', id: cnaSecond.id });
    cna.submit();
    cna.cleanup();

    // CDL-B auto-derives cdl-exam- prefix and plays via standalone practiceRecordings + Web Audio decodeAudioData
    const nodes = [];
    const closeSpy = vi.fn(async () => {});
    const fakeBlob = { arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer };
    win.AudioContext = class {
      state = 'running';
      async decodeAudioData() { return { duration: 1.1 }; }
      close = closeSpy;
      createBufferSource() {
        const node = { start: vi.fn(), stop: vi.fn(), disconnect: vi.fn(), connect: vi.fn(), playbackRate: { value: 1 } };
        nodes.push(node);
        return node;
      }
    };
    win.Audio = class {};
    win.practiceRecordings = {
      create: url => ({ src: url, pause: vi.fn(), removeAttribute: vi.fn() }),
      play: async (_audio, _isActive, opts) => opts.buffered(fakeBlob),
    };
    const cdl = Addons.mountTimedCredentialExam(mount, hisetTools.timedCredentialExams.maineCdl, {});
    cleanups.push(() => cdl.cleanup());
    const cdlFirst = hisetTools.timedCredentialExams.maineCdl.items[0];
    const cdlListenBtn = mount.querySelector('.pae-exam-listen-btn');
    expect(cdlListenBtn.dataset.audioUrl).toBe('./pae_bridge_audio/cdl-exam-' + cdlFirst.id + '.mp3');
    cdlListenBtn.click();
    await vi.waitFor(() => expect(nodes).toHaveLength(1));
    expect(nodes[0].start).toHaveBeenCalledOnce();
    cdl.cleanup();
    expect(nodes[0].stop).toHaveBeenCalledOnce();
    expect(closeSpy).toHaveBeenCalledOnce();
  });
});

describe('Phase 10 — LESLLA Survival Numeracy Interactive Visual Studio', () => {
  it('renders all 5 pure-DOM SVG visual types, plays studio MP3s (1.0x / 0.75x + Web Audio fallback), shows choiceRationales, resets cleanly, and passes axe-core', async () => {
    const { win, doc, mount } = createTestHost();
    const played = [];
    const changes = [];
    const items = prelitData.survivalNumeracy;
    expect(Array.isArray(items) && items.length === 25).toBe(true);

    const ctrl = Addons.mountSurvivalNumeracy(mount, items, {
      playItemAudio: (url, text, opts) => played.push({ url, text, slow: opts.slow, rate: opts.rate, id: opts.item.id }),
      onChange: st => changes.push(st),
    });
    cleanups.push(() => ctrl.cleanup());

    // All 5 visual categories render inline SVG with matching data-visual-type
    for (const cat of ['money', 'clock', 'calendar', 'transit', 'dosage']) {
      ctrl.setCategory(cat);
      const svg = mount.querySelector('.pae-num-visual svg');
      expect(svg, cat + ' svg').not.toBeNull();
      expect(svg.dataset.visualType).toBe(cat);
      expect(svg.getAttribute('role')).toBe('img');
    }

    // Back to money-01: test Listen (1.0x) and Slow (0.75x) toggle
    ctrl.setCategory('money');
    const firstMoney = items.find(it => it.category === 'money');
    const listenBtn = mount.querySelector('.pae-num-listen-btn');
    const slowBtn = mount.querySelector('.pae-num-slow-toggle');
    expect(listenBtn.dataset.audioUrl).toBe('./pae_bridge_audio/leslla-num-' + firstMoney.id + '.mp3');
    listenBtn.click();
    slowBtn.click();
    expect(slowBtn.getAttribute('aria-pressed')).toBe('true');
    listenBtn.click();
    expect(played).toHaveLength(2);
    expect(played[0]).toMatchObject({ url: './pae_bridge_audio/leslla-num-' + firstMoney.id + '.mp3', slow: false, rate: 1 });
    expect(played[1]).toMatchObject({ url: './pae_bridge_audio/leslla-num-' + firstMoney.id + '.mp3', slow: true, rate: 0.75 });

    // Wrong answer shows item-specific choiceRationale; right answer marks completed & correct
    const wrongIdx = (firstMoney.answerIndex + 1) % 4;
    mount.querySelector('[data-choice-idx="' + wrongIdx + '"]').click();
    expect(mount.querySelector('.pae-num-fb').textContent).toContain(firstMoney.choiceRationales[wrongIdx]);
    expect(ctrl.getState()).toMatchObject({ total: 25, completed: 1, correct: 0 });

    mount.querySelector('[data-choice-idx="' + firstMoney.answerIndex + '"]').click();
    const okFb = mount.querySelector('.pae-num-fb').textContent;
    expect(okFb).toContain(firstMoney.choiceRationales[firstMoney.answerIndex].replace(/^Correct:\s*/i, ''));
    expect(okFb).not.toMatch(/Correct!\s*Correct:/i);
    expect(ctrl.getState()).toMatchObject({ total: 25, completed: 1, correct: 1 });
    expect(changes.length).toBeGreaterThanOrEqual(2);

    await expectZeroAxeViolations(win, doc.documentElement);

    // Reset wipes in-memory marks cleanly
    ctrl.reset();
    expect(ctrl.getState()).toMatchObject({ total: 25, completed: 0, correct: 0, slowMode: false });

    // Standalone practiceRecordings + Web Audio decodeAudioData fallback
    const nodes = [];
    const closeSpy = vi.fn(async () => {});
    const fakeBlob = { arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer };
    win.AudioContext = class {
      state = 'running';
      async decodeAudioData() { return { duration: 1.4 }; }
      close = closeSpy;
      createBufferSource() {
        const node = { start: vi.fn(), stop: vi.fn(), disconnect: vi.fn(), connect: vi.fn(), playbackRate: { value: 1 } };
        nodes.push(node);
        return node;
      }
    };
    win.Audio = class {};
    win.practiceRecordings = {
      create: url => ({ src: url, pause: vi.fn(), removeAttribute: vi.fn() }),
      play: async (_audio, _isActive, opts) => opts.buffered(fakeBlob),
    };
    const standalone = Addons.mountSurvivalNumeracy(mount, items, {});
    cleanups.push(() => standalone.cleanup());
    mount.querySelector('.pae-num-slow-toggle').click();
    mount.querySelector('.pae-num-listen-btn').click();
    await vi.waitFor(() => expect(nodes).toHaveLength(1));
    expect(nodes[0].start).toHaveBeenCalledOnce();
    expect(nodes[0].playbackRate.value).toBe(0.75);
    standalone.cleanup();
    expect(nodes[0].stop).toHaveBeenCalledOnce();
    expect(closeSpy).toHaveBeenCalledOnce();
  }, 15000);
});

describe('Phase 11 — Exam Toolkit, Voice Compare, Pronunciation Lab, Sentence/Grammar Studio & SHA-256 Slip Checksum', () => {
  it('computes pure-JS FIPS 180-4 SHA-256 and deterministic PAE-XXXX-XXXX verification codes matching Node crypto', () => {
    const vectors = ['', 'abc', 'pae-slip-v1|{"a":1,"b":"سلام"}', 'The quick brown fox jumps over the lazy dog'];
    for (const v of vectors) {
      const expected = createHash('sha256').update(v, 'utf8').digest('hex');
      expect(Addons.sha256Hex(v)).toBe(expected);
    }

    const payloadA = {
      type: 'pae-waitlist-summary-slip-v1',
      date: '2026-12-30',
      activeMinutes: 12,
      loggedMinutes: 15,
      totalMinutes: 27,
      sessions: 1,
      tracks: { hiset: { tried: 5, correct: 4, mastered: 4, due: 1 } },
      lessonsCompleted: 2,
    };
    const payloadB = {
      lessonsCompleted: 2,
      tracks: { hiset: { due: 1, mastered: 4, correct: 4, tried: 5 } },
      sessions: 1,
      totalMinutes: 27,
      loggedMinutes: 15,
      activeMinutes: 12,
      date: '2026-12-30',
      type: 'pae-waitlist-summary-slip-v1',
      verificationCode: 'PAE-FFFF-FFFF',
    };
    const codeA = Addons.computeSlipVerificationCode(payloadA);
    const codeB = Addons.computeSlipVerificationCode(payloadB);
    expect(codeA).toMatch(/^PAE-[0-9A-F]{4}-[0-9A-F]{4}$/);
    expect(codeB).toBe(codeA);
    const canonical = Addons.canonicalJson(payloadA);
    const nodeHex = createHash('sha256').update('pae-slip-v1|' + canonical, 'utf8').digest('hex');
    expect(codeA).toBe('PAE-' + nodeHex.slice(0, 4).toUpperCase() + '-' + nodeHex.slice(4, 8).toUpperCase());
  });

  it('mounts collapsible Exam Toolkit (Calculator, Formula Sheet + Clinical Conversions, Scratchpad), resets cleanly, and passes axe-core', async () => {
    const { win, doc, mount } = createTestHost();
    const tk = Addons.mountExamToolkit(mount, hisetTools.hisetFormulaSheet);
    tk.open();
    tk.setExpression('sqrt(144)+8');
    const res = tk.evaluate();
    expect(res.ok).toBe(true);
    expect(res.formatted).toBe('20');
    expect(tk.getState().result).toBe('20');

    // Formula Sheet tab includes HiSET formulas + Clinical Conversions
    tk.setTab('formulas');
    expect(mount.textContent).toContain('Clinical & Workplace Conversions');
    expect(mount.textContent).toContain('30 mL');

    // Scratchpad tab stores in-memory notes and clears on reset()
    tk.setTab('scratchpad');
    tk.setScratchpad('Step 1: 12 + 8 = 20');
    expect(tk.getScratchpad()).toBe('Step 1: 12 + 8 = 20');

    await expectZeroAxeViolations(win, doc.documentElement);

    tk.reset();
    expect(tk.getScratchpad()).toBe('');
    expect(tk.getState()).toMatchObject({ open: false, activeTab: 'calc', expression: '' });
  });

  it('handles RAM-only Voice Compare gracefully without mic and revokes Object URLs on erase/reset with 0 axe violations', async () => {
    const { win, doc, mount } = createTestHost();
    const modelPlayed = [];
    const vc = Addons.createVoiceCompareWidget(mount, {
      label: 'Test phrase',
      playModel: onDone => { modelPlayed.push('model'); if (typeof onDone === 'function') onDone(); },
    });
    cleanups.push(() => vc.cleanup());

    // Graceful no-mic fallback
    mount.querySelector('.pae-vc-record-btn').click();
    expect(mount.textContent).toMatch(/unavailable|not available/i);
    await expectZeroAxeViolations(win, doc.documentElement);

    // Mock MediaRecorder + getUserMedia RAM capture -> play -> compare -> erase revokes URL
    const trackStop = vi.fn();
    const revokeSpy = vi.fn();
    win.URL.createObjectURL = vi.fn(() => 'blob:voice-compare-1');
    win.URL.revokeObjectURL = revokeSpy;
    win.Audio = class {
      constructor(src) { this.src = src; }
      play = vi.fn(async () => { if (typeof this.onended === 'function') this.onended(); });
      pause = vi.fn();
    };
    win.Blob = Blob;
    Object.defineProperty(win.navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn(async () => ({ getTracks: () => [{ stop: trackStop }] })) },
    });
    win.MediaRecorder = class {
      constructor() { this.state = 'inactive'; }
      start() { this.state = 'recording'; }
      stop() {
        this.state = 'inactive';
        if (typeof this.ondataavailable === 'function') this.ondataavailable({ data: new Blob(['abc']) });
        if (typeof this.onstop === 'function') this.onstop();
      }
    };

    mount.querySelector('.pae-vc-record-btn').click();
    await vi.waitFor(() => expect(vc.getState().recording).toBe(true));
    mount.querySelector('.pae-vc-record-btn').click();
    await vi.waitFor(() => expect(vc.getState().hasRecording).toBe(true));
    expect(trackStop).toHaveBeenCalledOnce();

    mount.querySelector('.pae-vc-compare-btn').click();
    expect(modelPlayed).toContain('model');

    mount.querySelector('.pae-vc-erase-btn').click();
    expect(vc.getState().hasRecording).toBe(false);
    expect(revokeSpy).toHaveBeenCalledWith('blob:voice-compare-1');
  });

  it('mounts Pronunciation Lab (20 pairs) and Sentence Builder + Workplace Grammar Studio (20 + 25) with studio audio, feedback, reset, and 0 axe violations', async () => {
    const { win, doc, mount } = createTestHost();
    const pronHost = doc.createElement('div');
    const sgHost = doc.createElement('div');
    mount.append(pronHost, sgHost);
    const played = [];

    const pron = Addons.mountPronunciationLab(pronHost, esolLabData.minimalPairs, {
      playItemAudio: (url, text, opts) => played.push({ url, rate: opts.rate }),
    });
    cleanups.push(() => pron.cleanup());
    expect(pron.getState().total).toBe(20);
    const firstPair = esolLabData.minimalPairs[0];
    pronHost.querySelector('.pae-pron-listen-btn').click();
    pronHost.querySelector('.pae-pron-slow-btn').click();
    expect(played).toEqual([
      { url: './pae_bridge_audio/pron-' + firstPair.id + '.mp3', rate: 1 },
      { url: './pae_bridge_audio/pron-' + firstPair.id + '.mp3', rate: 0.75 },
    ]);
    pronHost.querySelector('[data-ear-side="' + firstPair.earTarget + '"]').click();
    expect(pron.getState()).toMatchObject({ total: 20, completed: 1, correct: 1 });

    const sg = Addons.mountSentenceAndGrammarStudio(sgHost, esolLabData, {
      playItemAudio: (url, text, opts) => played.push({ url, rate: opts.rate }),
    });
    cleanups.push(() => sg.cleanup());
    expect(sg.getState()).toMatchObject({ totalSentences: 20, totalGrammar: 25, sentencesCompleted: 0, grammarCompleted: 0 });
    const firstSent = esolLabData.sentenceBuilder[0];
    sgHost.querySelector('.pae-sent-listen-btn').click();
    expect(played.at(-1).url).toBe('./pae_bridge_audio/esol-' + firstSent.id + '.mp3');
    for (const word of firstSent.tiles) {
      const btn = Array.from(sgHost.querySelectorAll('.pae-sent-bank button')).find(b => !b.disabled && b.dataset.tileWord === word);
      expect(btn, 'tile ' + word).toBeDefined();
      btn.click();
    }
    sgHost.querySelector('.pae-sent-check-btn').click();
    expect(sg.getState().sentencesCompleted).toBe(1);

    // Switch to Workplace Grammar tab and answer item 1
    sgHost.querySelector('[data-sg-mode="grammar"]').click();
    const firstGram = esolLabData.grammarCloze[0];
    sgHost.querySelector('.pae-gram-listen-btn').click();
    expect(played.at(-1).url).toBe('./pae_bridge_audio/esol-' + firstGram.id + '.mp3');
    sgHost.querySelector('[data-choice-idx="' + firstGram.answerIndex + '"]').click();
    expect(sg.getState()).toMatchObject({ grammarCompleted: 1, grammarCorrect: 1 });
    expect(sgHost.querySelector('.pae-num-fb').textContent).toContain(firstGram.choiceRationales[firstGram.answerIndex]);

    await expectZeroAxeViolations(win, doc.documentElement);

    pron.reset();
    sg.reset();
    expect(pron.getState()).toMatchObject({ completed: 0, correct: 0 });
    expect(sg.getState()).toMatchObject({ sentencesCompleted: 0, grammarCompleted: 0, grammarCorrect: 0 });
  }, 15000);
});

describe('Phase 12 — Leveled Read-Along Portland Stories Studio & Duplicate Correct! Guard', () => {
  it('strips leading Correct: prefixes across Survival Numeracy, Grammar Cloze, and Read-Along Stories', () => {
    expect(Addons.stripLeadingCorrectPrefix('Correct: $5 + $3 = $8.')).toBe('$5 + $3 = $8.');
    expect(Addons.stripLeadingCorrectPrefix('correct:   Exact match.')).toBe('Exact match.');
    expect(Addons.stripLeadingCorrectPrefix('Already clean.')).toBe('Already clean.');

    const { mount } = createTestHost();
    const numHost = mount.ownerDocument.createElement('div');
    const sgHost = mount.ownerDocument.createElement('div');
    mount.append(numHost, sgHost);

    const firstNum = prelitData.survivalNumeracy[0];
    Addons.mountSurvivalNumeracy(numHost, [firstNum], {});
    numHost.querySelector('[data-choice-idx="' + firstNum.answerIndex + '"]').click();
    expect(numHost.querySelector('.pae-num-fb').textContent).toContain('Correct! ');
    expect(numHost.querySelector('.pae-num-fb').textContent).not.toMatch(/Correct!\s*Correct:/i);

    const firstGram = esolLabData.grammarCloze[0];
    const sg = Addons.mountSentenceAndGrammarStudio(sgHost, { sentenceBuilder: [], grammarCloze: [firstGram] }, {});
    cleanups.push(() => sg.cleanup());
    sg.setMode('grammar');
    sgHost.querySelector('[data-choice-idx="' + firstGram.answerIndex + '"]').click();
    expect(sgHost.querySelector('.pae-num-fb').textContent).toContain('Correct! ');
    expect(sgHost.querySelector('.pae-num-fb').textContent).not.toMatch(/Correct!\s*Correct:/i);
  });

  it('mounts all 12 Read-Along Portland Stories (EFL 1-4) with audio, follow mode, pure-DOM vocab pills, comprehension checks, voice compare, reset, and 0 axe violations', async () => {
    const storiesData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/read_along_stories.json'), 'utf8'));
    expect(storiesData.stories).toHaveLength(12);

    const { win, doc, mount } = createTestHost();
    const played = [];
    const spokenWords = [];
    const changes = [];

    const ctrl = Addons.mountReadAlongStudio(mount, storiesData, {
      initialDone: { 'story-efl4-workforce': true },
      playItemAudio: (url, text, opts) => played.push({ url, rate: opts.rate, slow: opts.slow }),
      speakWord: word => spokenWords.push(word),
      onChange: st => changes.push(st),
    });
    cleanups.push(() => ctrl.cleanup());

    expect(ctrl.getState()).toMatchObject({ total: 12, completed: 1, eflFilter: 'all', activeSentenceIdx: 0, followMode: true });
    expect(mount.querySelectorAll('[data-ra-efl]')).toHaveLength(5);

    // Filter to EFL 1 (3 stories) and test Listen 1.0x / Slow 0.75x
    mount.querySelector('[data-ra-efl="1"]').click();
    expect(mount.querySelectorAll('select option')).toHaveLength(3);
    const firstStory = storiesData.stories.find(s => s.eflLevel === 1);
    expect(mount.querySelector('.pae-ra-listen-btn').dataset.audioUrl).toBe('./pae_bridge_audio/' + firstStory.id + '.mp3');
    mount.querySelector('.pae-ra-listen-btn').click();
    mount.querySelector('.pae-ra-slow-btn').click();
    expect(played).toEqual([
      { url: './pae_bridge_audio/' + firstStory.id + '.mp3', rate: 1, slow: false },
      { url: './pae_bridge_audio/' + firstStory.id + '.mp3', rate: 0.75, slow: true },
    ]);

    // Sentence-by-sentence follow mode stepping
    expect(mount.querySelector('.read-along-sentence.is-active').dataset.sentenceIdx).toBe('0');
    mount.querySelector('.pae-ra-sent-next').click();
    expect(mount.querySelector('.read-along-sentence.is-active').dataset.sentenceIdx).toBe('1');
    expect(mount.querySelector('.pae-ra-sent-pos').textContent).toContain('Sentence 2 of');

    // Pure-DOM clickable vocabulary pill -> inline definition + Hear word
    const inlineVocabBtn = mount.querySelector('.read-along-sentence .read-along-vocab-btn');
    expect(inlineVocabBtn).not.toBeNull();
    const targetWord = inlineVocabBtn.dataset.vocabWord;
    inlineVocabBtn.click();
    const vocabCard = mount.querySelector('.read-along-vocab-card');
    expect(vocabCard.hidden).toBe(false);
    expect(vocabCard.textContent).toContain(targetWord);
    vocabCard.querySelector('.read-along-hear-word-btn').click();
    expect(spokenWords).toEqual([targetWord]);

    // Embedded Voice Compare widget present
    expect(mount.querySelector('.pae-vc-box')).not.toBeNull();

    // Answer both comprehension MCQs -> zero double Correct!, story auto-marks completed
    for (const q of firstStory.questions) {
      const qCard = mount.querySelector('[data-ra-qid="' + q.id + '"]');
      qCard.querySelector('[data-choice-idx="' + q.answerIndex + '"]').click();
      const fbText = qCard.querySelector('.pae-num-fb').textContent;
      expect(fbText).toContain('Correct! ');
      expect(fbText).not.toMatch(/Correct!\s*Correct:/i);
    }
    expect(ctrl.getState().completed).toBe(2);
    expect(ctrl.getState().storiesDone[firstStory.id]).toBe(true);
    expect(changes.length).toBeGreaterThanOrEqual(2);

    await expectZeroAxeViolations(win, doc.documentElement);

    // Reset wipes all completion & answers cleanly
    ctrl.reset();
    expect(ctrl.getState()).toMatchObject({ total: 12, completed: 0, answeredQuestions: 0, activeSentenceIdx: 0 });
  }, 15000);
});

describe('Phase 13 — Compact Slip QR (PAE1) & 4 Pure-DOM Inline-SVG Visual Math Manipulatives', () => {
  it('encodes and decodes PAE1 compact Slip QR losslessly with SHA-256 verification and rejects tampering or PII keys', () => {
    const body = {
      type: 'pae-waitlist-summary-slip-v1',
      date: '2026-12-31',
      activeMinutes: 14,
      loggedMinutes: 20,
      totalMinutes: 34,
      sessions: 2,
      activeMinutesByTrack: { hiset: 6, casas: 0, uscis: 0, esol: 8, diglit: 0, career: 0, hours: 0 },
      tracks: {
        hiset: { tried: 5, correct: 4, mastered: 4, due: 1 },
        casas: { tried: 0, correct: 0, mastered: 0, due: 0 },
        uscis: { tried: 0, correct: 0, mastered: 0, due: 0 },
        cna: { tried: 0, correct: 0, mastered: 0, due: 0 },
        cdl: { tried: 0, correct: 0, mastered: 0, due: 0 },
        acc: { tried: 0, correct: 0, mastered: 0, due: 0 },
      },
      lessonsCompleted: 2,
      esolDrills: { lessons: 1, minimalPairs: 3, sentenceBuilder: 2, grammarCloze: 4, lesllaNumeracy: 1, readAlongStories: 2 },
      diglitCompleted: 1,
      diagnostic: { formA: 11, formB: null },
    };
    const fullSlip = Object.assign({}, body, { verificationCode: Addons.computeSlipVerificationCode(body) });
    const qr = Addons.encodeSlipQrPayload(fullSlip);
    expect(qr.startsWith('PAE1|')).toBe(true);
    expect(qr.length).toBeLessThan(230);
    expect(Addons.decodeSlipQrPayload(qr)).toEqual(fullSlip);

    // Tampered digit breaks SHA-256 verification
    const tampered = qr.replace('"l":2', '"l":9');
    expect(() => Addons.decodeSlipQrPayload(tampered)).toThrow(/mismatch/i);

    // PII key rejected immediately
    const withPii = qr.slice(0, -1) + ',"email":"student@example.org"}';
    expect(() => Addons.decodeSlipQrPayload(withPii)).toThrow(/Personal information/i);
  });

  it('mounts all 4 interactive pure-DOM SVG Visual Math Manipulatives standalone and inside Exam Toolkit Visual Math tab with 0 axe violations', async () => {
    const { win, doc, mount } = createTestHost();
    const vm = Addons.mountVisualMathLab(mount, { initialTool: 'bars' });
    expect(mount.querySelector('svg[data-vmath-svg="bars"]')).not.toBeNull();
    expect(mount.textContent).toContain('3/4 (75%)');

    // Switch to Algebra Balance Scale and step through 2x + 4 = 12 -> x = 4
    mount.querySelector('[data-vmath-tab="balance"]').click();
    expect(mount.querySelector('svg[data-vmath-svg="balance"]')).not.toBeNull();
    expect(mount.textContent).toContain('2x + 4 = 12');
    mount.querySelector('[data-balance-action="sub"]').click();
    expect(mount.textContent).toContain('2x = 8');
    mount.querySelector('[data-balance-action="div"]').click();
    expect(mount.textContent).toContain('Each x equals 4');

    // Switch to Double Number Line (Maine 5.5% tax) & scale 4x
    mount.querySelector('[data-vmath-tab="doubleline"]').click();
    expect(mount.querySelector('svg[data-vmath-svg="doubleline"]')).not.toBeNull();
    mount.querySelector('[data-dnl-mult="4"]').click();
    expect(mount.textContent).toContain('80 $ purchase');

    // Switch to Coordinate Plane & Slope (y = 2x + 1)
    mount.querySelector('[data-vmath-tab="slope"]').click();
    expect(mount.querySelector('svg[data-vmath-svg="slope"]')).not.toBeNull();
    expect(mount.textContent).toContain('y = 2x + 1');

    await expectZeroAxeViolations(win, doc.documentElement);

    // Also verify 4th Visual Math tab inside Exam Toolkit
    const tkHost = doc.createElement('div');
    mount.append(tkHost);
    const tk = Addons.mountExamToolkit(tkHost, hisetTools.hisetFormulaSheet);
    tk.open();
    tk.setTab('visual');
    expect(tkHost.querySelector('svg[data-vmath-svg="bars"]')).not.toBeNull();
    await expectZeroAxeViolations(win, doc.documentElement);
    tk.reset();
    expect(tk.getState().activeTab).toBe('calc');
  }, 15000);
});

describe('Phase 15 — Maine Career Resume Workshop, 60-Term Vocab Flashcards & USCIS practice interviews', () => {
  it('mounts Career Resume & Cover Letter Workshop across 4 Maine sectors with tap-to-add bullets, print/download callbacks, reset wipe, and 0 axe violations', async () => {
    const templatesData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/career_resume_templates.json'), 'utf8'));
    expect(templatesData.industries).toHaveLength(4);
    const { win, doc, mount } = createTestHost();
    const prints = [];
    const downloads = [];

    const ctrl = Addons.mountCareerResumeWorkshop(mount, templatesData, {
      onPrint: (draft, mode) => prints.push({ draft, mode }),
      onDownloadTxt: (txt, mode) => downloads.push({ txt, mode }),
    });
    cleanups.push(() => ctrl.cleanup());

    expect(mount.querySelectorAll('[data-resume-industry]')).toHaveLength(4);
    expect(mount.querySelector('.pae-resume-preview').textContent).toContain('[Your Name]');
    mount.querySelector('[data-resume-industry="hospitality_food"]').click();
    expect(ctrl.getState().industryId).toBe('hospitality_food');

    // Enter temporary RAM-only name & toggle bullet + switch to Cover Letter preview
    const nameInput = mount.querySelector('[data-resume-field="name"]');
    nameInput.value = 'Jordan Maine';
    nameInput.dispatchEvent(new win.Event('input', { bubbles: true }));
    expect(mount.querySelector('.pae-resume-preview').textContent).toContain('Jordan Maine');
    mount.querySelector('[data-resume-bullet="4"]').click();
    mount.querySelector('.pae-resume-print-btn').click();
    expect(prints).toHaveLength(1);
    expect(prints[0].mode).toBe('resume');

    mount.querySelector('[data-resume-mode="cover"]').click();
    mount.querySelector('.pae-resume-dl-btn').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].mode).toBe('cover');
    expect(downloads[0].txt).toContain('Jordan Maine');

    await expectZeroAxeViolations(win, doc.documentElement);

    // Reset wipes all RAM contact fields cleanly
    ctrl.reset();
    expect(ctrl.getState().hasContactInput).toBe(false);
    expect(mount.querySelector('.pae-resume-preview').textContent).toContain('[Your Name]');
    expect(mount.querySelector('.pae-resume-preview').textContent).not.toContain('Jordan Maine');
  }, 15000);

  it('mounts all 60 Track Vocabulary Flashcards with flip, studio MP3 audio (1.0x/0.75x), Leitner self-rating, shuffle, reset, and 0 axe violations', async () => {
    const vocabData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/track_vocab_flashcards.json'), 'utf8'));
    expect(vocabData.cards).toHaveLength(60);
    const { win, doc, mount } = createTestHost();
    const played = [];

    const ctrl = Addons.mountVocabFlashcardStudio(mount, vocabData, {
      initialMastered: { 'vocab-cdl-01': true },
      playItemAudio: (url, text, opts) => played.push({ url, rate: opts.rate }),
    });
    cleanups.push(() => ctrl.cleanup());

    expect(ctrl.getState()).toMatchObject({ total: 60, masteredCount: 1, flipped: false });
    expect(mount.querySelectorAll('[data-vocab-track]')).toHaveLength(7);
    mount.querySelector('[data-vocab-track="hiset"]').click();
    const firstHiset = vocabData.cards.find(c => c.track === 'hiset');
    expect(mount.querySelector('.pae-vocab-listen-btn').dataset.audioUrl).toBe('./pae_bridge_audio/' + firstHiset.id + '.mp3');
    mount.querySelector('.pae-vocab-listen-btn').click();
    mount.querySelector('.pae-vocab-slow-btn').click();
    expect(played).toEqual([
      { url: './pae_bridge_audio/' + firstHiset.id + '.mp3', rate: 1 },
      { url: './pae_bridge_audio/' + firstHiset.id + '.mp3', rate: 0.75 },
    ]);

    // Flip card to definition & rate "I know this"
    mount.querySelector('.pae-vocab-card').click();
    expect(ctrl.getState().flipped).toBe(true);
    expect(mount.querySelector('.pae-vocab-card').textContent).toContain(firstHiset.plainDef);
    mount.querySelector('.pae-vocab-know-btn').click();
    expect(ctrl.getState().masteredCount).toBe(2);

    await expectZeroAxeViolations(win, doc.documentElement);

    ctrl.reset();
    expect(ctrl.getState().masteredCount).toBe(0);
  }, 15000);

  it('separates general study, both standard stopping rules, both 65/20 modes and local audio', async () => {
    const mockCivics = Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      q: 'Civics question ' + (i + 1) + '?',
      a: 'Official answer ' + (i + 1),
      topic: 'Principles',
      is6520: i < 20,
    }));
    const { win, doc, mount } = createTestHost();
    const played = [];

    const ctrl = Addons.mountUscisOfficerMock(mount, mockCivics, {
      playItemAudio: (url, text, opts) => played.push({ url, rate: opts.rate }),
    });
    cleanups.push(() => ctrl.cleanup());

    mount.querySelector('.pae-officer-start-btn').click();
    expect(ctrl.getState().status).toBe('active');
    mount.querySelector('.pae-officer-play-q').click();
    mount.querySelector('.pae-officer-reveal-btn').click();
    expect(played[0].url).toMatch(/^\.\/pae_bridge_audio\/uscis-civics-\d{3}\.mp3$/);
    expect(played[1].url).toMatch(/^\.\/pae_bridge_audio\/uscis-civics-ans-\d{3}\.mp3$/);

    // No predictive stopping rule for the general-purpose deck.
    for (let i = 0; i < 6; i++) ctrl.grade(true);
    expect(ctrl.getState().status).toBe('active');
    for (let i = 0; i < 4; i++) ctrl.grade(false);
    expect(ctrl.getState().status).toBe('complete');
    expect(mount.textContent).toContain('6 of 10 self-rated correct');
    expect(mount.textContent).not.toMatch(/passed|failed/i);
    for (const [year, special, goal, limit] of [
      ['2008', false, 6, 5], ['2025', false, 12, 9], ['2008', true, 6, 5], ['2025', true, 6, 5]
    ]) {
      ctrl.setMode(year, special, mockCivics);
      expect(ctrl.getState()).toMatchObject({ status: 'idle', edition: year, only6520: special, asked: 0 });
      for (const outcome of [true, false]) {
        ctrl.start();
        const count = outcome ? goal : limit;
        for (let i = 0; i < count; i++) {
          const s = ctrl.getState();
          expect(s.status).toBe('active');
          if (special) expect(s.currentItem.is6520).toBe(true);
          mount.querySelector(outcome ? '.pae-officer-accurate-btn' : '.pae-officer-miss-btn').click();
        }
        const state = ctrl.getState();
        expect(state.asked).toBe(count);
        expect(state.status).toBe(outcome ? 'target' : 'review');
        expect(mount.textContent).not.toMatch(/passed|failed/i);
        ctrl.grade(!outcome);
        expect(ctrl.getState().asked).toBe(count);
      }
      // Reach the last possible question by alternating 11/8 or 5/4 before a final hit.
      ctrl.start();
      for (let i = 1; i < goal; i++) ctrl.grade(true);
      for (let i = 1; i < limit; i++) ctrl.grade(false);
      expect(ctrl.getState().status).toBe('active');
      ctrl.grade(true);
      expect(ctrl.getState()).toMatchObject({ asked: goal + limit - 1, status: 'target' });
    }
    await expectZeroAxeViolations(win, doc.documentElement);
  }, 30000);
});

describe('Phase 16 — CASAS Listening STEPS, HiSET Chart/Experiment Lab, Score 2/4/6 Model Essays & Maine Paycheck/Budget Simulator', () => {
  it('mounts all 24 CASAS Listening STEPS drills with transcript hidden by default, audio playback, zero double Correct!, reset, and 0 axe violations', async () => {
    const data = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/casas_listening_steps.json'), 'utf8'));
    expect(data.items).toHaveLength(24);
    const { win, doc, mount } = createTestHost();
    const played = [];

    const ctrl = Addons.mountCasasListeningSteps(mount, data, {
      playItemAudio: (url, text, opts) => played.push({ url, rate: opts.rate }),
    });
    cleanups.push(() => ctrl.cleanup());

    expect(mount.querySelectorAll('[data-casas-listen-efl]')).toHaveLength(7);
    const transBox = mount.querySelector('.pae-listen-transcript');
    const transBtn = mount.querySelector('.pae-casas-listen-trans-btn');
    expect(transBox.hidden).toBe(true);
    expect(transBtn.getAttribute('aria-expanded')).toBe('false');

    const first = data.items[0];
    mount.querySelector('.pae-casas-listen-play').click();
    mount.querySelector('.pae-casas-listen-slow').click();
    expect(played).toEqual([
      { url: './pae_bridge_audio/' + first.id + '.mp3', rate: 1 },
      { url: './pae_bridge_audio/' + first.id + '.mp3', rate: 0.75 },
    ]);

    transBtn.click();
    expect(transBox.hidden).toBe(false);
    expect(transBtn.getAttribute('aria-expanded')).toBe('true');

    mount.querySelector('[data-choice-idx="' + first.answerIndex + '"]').click();
    const fbText = mount.querySelector('.pae-num-fb').textContent;
    expect(fbText).toContain('Correct! ');
    expect(fbText).not.toMatch(/Correct!\s*Correct:/i);
    expect(ctrl.getState()).toMatchObject({ total: 24, completed: 1, correct: 1 });

    await expectZeroAxeViolations(win, doc.documentElement);

    ctrl.reset();
    expect(ctrl.getState()).toMatchObject({ completed: 0, correct: 0, transcriptOpen: false });
  }, 15000);

  it('mounts all 12 HiSET Science & Social Chart/Experiment Labs (bar, line, table, experiment) with studio audio, MCQs, and 0 axe violations', async () => {
    const data = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/hiset_science_social_lab.json'), 'utf8'));
    expect(data.labs).toHaveLength(12);
    const { win, doc, mount } = createTestHost();
    const played = [];

    const ctrl = Addons.mountHisetChartLab(mount, data, {
      playItemAudio: (url, text, opts) => played.push({ url, rate: opts.rate }),
    });
    cleanups.push(() => ctrl.cleanup());

    expect(mount.querySelectorAll('[data-hiset-lab-subject]')).toHaveLength(3);
    const first = data.labs[0];
    mount.querySelector('.pae-hiset-lab-listen').click();
    expect(played[0]).toEqual({ url: './pae_bridge_audio/' + first.id + '.mp3', rate: 1 });

    // Visit every chartType present in the 12 labs to ensure zero runtime/DOM errors
    const seenTypes = new Set();
    data.labs.forEach((lab, i) => {
      ctrl.goTo(i);
      seenTypes.add(lab.chartType);
      expect(mount.querySelector('.pae-chart-visual')).not.toBeNull();
    });
    expect(seenTypes.size).toBeGreaterThanOrEqual(3);

    ctrl.goTo(0);
    const q0 = first.questions[0];
    const qCard = mount.querySelector('[data-hiset-lab-qid="' + q0.id + '"]');
    qCard.querySelector('[data-choice-idx="' + q0.answerIndex + '"]').click();
    expect(qCard.querySelector('.pae-num-fb').textContent).toContain('Correct! ');
    expect(qCard.querySelector('.pae-num-fb').textContent).not.toMatch(/Correct!\s*Correct:/i);
    expect(ctrl.getState()).toMatchObject({ totalLabs: 12, totalQ: 24, answeredQ: 1, correctQ: 1 });

    await expectZeroAxeViolations(win, doc.documentElement);
    ctrl.reset();
    expect(ctrl.getState().answeredQ).toBe(0);
  }, 15000);

  it('mounts Annotated HiSET Score 2 / 4 / 6 Model Essays and Interactive Maine Paycheck & Budget Simulator with 0 axe violations', async () => {
    const writingData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/hiset_writing.json'), 'utf8'));
    expect(writingData.modelEssays).toHaveLength(3);

    const { win, doc, mount } = createTestHost();
    const essayHost = doc.createElement('div');
    const budgetHost = doc.createElement('div');
    mount.append(essayHost, budgetHost);

    const essays = Addons.mountHisetModelEssays(essayHost, writingData.modelEssays);
    expect(essayHost.querySelectorAll('[data-model-score]')).toHaveLength(3);
    essayHost.querySelector('[data-model-score="6"]').click();
    expect(essays.getState().activeScore).toBe(6);
    expect(essayHost.querySelectorAll('.pae-essay-rubric-item.is-met').length).toBeGreaterThanOrEqual(5);

    const budget = Addons.mountMaineBudgetLab(budgetHost);
    expect(budgetHost.querySelector('svg[data-budget-svg="stacked"]')).not.toBeNull();
    // 20/hr * 40 reg + 30/hr * 10 OT = 800 + 300 = 1100 weekly gross
    budget.setField('wage', 20);
    budget.setField('regHours', 40);
    budget.setField('otHours', 10);
    budget.setField('taxPct', 20);
    expect(budget.getState().calc.weeklyGross).toBe(1100);
    expect(budget.getState().calc.weeklyOt).toBe(300);

    await expectZeroAxeViolations(win, doc.documentElement);

    budget.reset();
    expect(budget.getState().wage).toBe(18.5);
  }, 15000);

  it('supports Phase 18+19 live 16-language studio chrome localization, Bilingual LESLLA audio, Pre->Post Diagnostic Growth SVG, and PPS Parent Digital Bridge with 0 axe violations', async () => {
    const i18n = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/ui_i18n.json'), 'utf8'));
    const prelit = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/preliterate_phonics.json'), 'utf8'));
    const stories = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/read_along_stories.json'), 'utf8'));
    const vocab = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/track_vocab_flashcards.json'), 'utf8'));
    const pps = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/pps_parent_bridge.json'), 'utf8'));
    const dt = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/diagnostic_and_tvm.json'), 'utf8'));

    const { win, doc, mount } = createTestHost();
    const numHost = doc.createElement('div');
    const raHost = doc.createElement('div');
    const vocHost = doc.createElement('div');
    const tkHost = doc.createElement('div');
    const ppsHost = doc.createElement('div');
    const svgHost = doc.createElement('div');
    mount.append(numHost, raHost, vocHost, tkHost, ppsHost, svgHost);

    let activeLang = 'en';
    const t = (key, fb) => (i18n.languages[activeLang]?.strings?.[key]) || fb;
    Addons.setTranslator(t, () => activeLang);
    cleanups.push(() => Addons.setTranslator(null, null));

    const numPlayed = [];
    const numCtrl = Addons.mountSurvivalNumeracy(numHost, prelit.survivalNumeracy, {
      t,
      getUiLang: () => activeLang,
      playItemAudio: (url, text, opts) => numPlayed.push({ url, lang: opts?.lang }),
    });
    const raCtrl = Addons.mountReadAlongStudio(raHost, stories, { t });
    const vocCtrl = Addons.mountVocabFlashcardStudio(vocHost, vocab, { t });
    const tkCtrl = Addons.mountExamToolkit(tkHost, null, { t });
    const ppsCtrl = Addons.mountPpsParentBridge(ppsHost, pps, { t });
    cleanups.push(() => numCtrl.cleanup(), () => raCtrl.cleanup(), () => vocCtrl.cleanup(), () => ppsCtrl.cleanup());

    // 1. In English, bilingual LESLLA button is hidden
    expect(numHost.querySelector('.pae-num-home-btn').hidden).toBe(true);

    // 2. Switch across ar, so, km, fa and verify live studio chrome updates cleanly in place
    for (const code of ['ar', 'so', 'km', 'fa']) {
      activeLang = code;
      Addons.localizeDom(mount, t);
      numCtrl.setUiLang(code);
      const s = i18n.languages[code].strings;
      expect(raHost.querySelector('.pae-ra-listen-btn').textContent).toBe(s.studioListen);
      expect(raHost.querySelector('.pae-ra-follow-toggle').textContent).toBe(s.studioFollowSentences);
      expect(vocHost.querySelector('.pae-vocab-flip-btn').textContent).toBe(s.studioFlipCard);
      expect(vocHost.querySelector('.pae-vocab-know-btn').textContent).toBe(s.studioIKnowThis);
      expect(tkHost.querySelector('[data-toolkit-tab="calc"]').textContent).toBe(s.studioCalculator);
      expect(tkHost.querySelector('[data-vmath-tab="balance"]').textContent).toBe(s.studioBalanceScale);
      const homeBtn = numHost.querySelector('.pae-num-home-btn');
      expect(homeBtn.hidden).toBe(false);
      expect(homeBtn.textContent).toContain(s.listenInHomeLang);
      homeBtn.click();
      expect(numPlayed.at(-1).url).toBe('./pae_bridge_audio/' + code + '/leslla-num-' + prelit.survivalNumeracy[0].id + '.mp3');
      expect(numPlayed.at(-1).lang).toBe(code);
    }

    // 3. PPS Parent & Family Digital Bridge (dynamic Portal tasks + Classroom scenarios, reset wipe)
    activeLang = 'en';
    Addons.localizeDom(mount, t);
    const expectedPortalCount = pps.campusPortal.tasks.length;
    const expectedMsgCount = pps.classroomMessaging.scenarios.length;
    expect(ppsCtrl.getState()).toMatchObject({
      total: expectedPortalCount + expectedMsgCount,
      portalTasks: expectedPortalCount,
      classroomScenarios: expectedMsgCount,
      answered: 0,
    });
    const t0 = pps.campusPortal.tasks[0];
    ppsHost.querySelector('[data-pps-item-id="' + t0.id + '"] [data-choice-idx="' + t0.answerIndex + '"]').click();
    expect(ppsCtrl.getState()).toMatchObject({ answered: 1, correct: 1 });
    ppsHost.querySelector('[data-pps-tab="classroom"]').click();
    const s0 = pps.classroomMessaging.scenarios[0];
    ppsHost.querySelector('[data-pps-item-id="' + s0.id + '"] [data-choice-idx="' + s0.answerIndex + '"]').click();
    expect(ppsCtrl.getState()).toMatchObject({ answered: 2, correct: 2 });
    ppsCtrl.reset();
    expect(ppsCtrl.getState()).toMatchObject({ answered: 0, correct: 0, activeTab: 'portal' });

    // 4. Pre -> Post Diagnostic Growth SVG Chart (+% delta badges)
    const formA = { strands: Object.fromEntries(dt.diagnostic.strands.map(st => [st.id, { correct: 1, total: 3 }])) };
    const formB = { strands: Object.fromEntries(dt.diagnostic.strands.map(st => [st.id, { correct: 3, total: 3 }])) };
    const growthSvg = Addons.buildDiagnosticGrowthSvg(doc, dt.diagnostic.strands, formA, formB);
    svgHost.append(growthSvg);
    expect(growthSvg.dataset.diagGrowthSvg).toBe('strands');
    expect(growthSvg.textContent).toContain('+67%');

    await expectZeroAxeViolations(win, doc.documentElement);
  }, 15000);
});

describe('Phase 21: Synced Per-Sentence Read-Along, PPS Spoken Audio & Take-Home Practice Packet', () => {
  it('mountReadAlongStudio plays per-sentence clips, chains synced playback with aria-current highlight, supports 0.75x/Stop, and has 0 axe violations', async () => {
    const storiesData = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/read_along_stories.json'), 'utf8'));
    const i18n = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/ui_i18n.json'), 'utf8'));
    const { win, doc, mount } = createTestHost();

    expect(Addons.mountReadAlongStories).toBe(Addons.mountReadAlongStudio);

    const played = [];
    let stopCalls = 0;
    let activeLang = 'en';
    const t = (key, fb) => (i18n.languages[activeLang]?.strings?.[key]) || fb;

    const ctrl = Addons.mountReadAlongStudio(mount, storiesData, {
      t,
      playItemAudio: (url, text, opts) => {
        played.push({ url, text, opts });
      },
      stopItemAudio: () => { stopCalls += 1; },
    });
    cleanups.push(() => ctrl.cleanup());

    const firstStory = storiesData.stories[0];
    const sentCount = firstStory.sentences.length;
    expect(sentCount).toBeGreaterThanOrEqual(4);

    // 1. Clicking sentence 1 play button requests locked ./pae_bridge_audio/<story.id>-s1.mp3 at 1.0x
    const playBtn0 = mount.querySelector('.read-along-sent-play-btn[data-sentence-play="0"]');
    expect(playBtn0).not.toBeNull();
    expect(playBtn0.dataset.audioUrl).toBe('./pae_bridge_audio/' + firstStory.id + '-s1.mp3');
    expect(playBtn0.dataset.audioUrl).not.toContain('story-story-');
    playBtn0.click();
    expect(played.length).toBe(1);
    expect(played[0].url).toBe('./pae_bridge_audio/' + firstStory.id + '-s1.mp3');
    expect(played[0].opts.rate).toBe(1);
    const activeRow0 = mount.querySelector('.read-along-sentence[data-sentence-idx="0"]');
    expect(activeRow0.getAttribute('aria-current')).toBe('true');
    expect(activeRow0.classList.contains('is-active')).toBe(true);
    expect(activeRow0.classList.contains('is-playing')).toBe(true);

    // 2. Clicking sentence 2 text plays -s2.mp3; clicking inline vocab pill does NOT trigger sentence audio
    const sentRow1Text = mount.querySelector('.read-along-sentence[data-sentence-idx="1"] .read-along-sent-text');
    sentRow1Text.click();
    expect(played.length).toBe(2);
    expect(played[1].url).toBe('./pae_bridge_audio/' + firstStory.id + '-s2.mp3');
    const inlineVocab = mount.querySelector('.read-along-sentence .read-along-vocab-btn');
    if (inlineVocab) {
      const countBeforeVocab = played.length;
      inlineVocab.click();
      expect(played.length).toBe(countBeforeVocab);
      expect(mount.querySelector('.read-along-vocab-card').hidden).toBe(false);
    }

    // 3. Switch to Slow (0.75x) and run Synced Read-Along chaining s1 -> s2 -> ... -> sN
    ctrl.stepSentence(-1);
    mount.querySelector('.pae-ra-speed-slow').click();
    expect(ctrl.getState().playRate).toBe(0.75);
    expect(mount.querySelector('.pae-ra-speed-slow').getAttribute('aria-pressed')).toBe('true');

    played.length = 0;
    mount.querySelector('.pae-ra-sync-play-btn').click();
    expect(ctrl.getState().syncedPlaying).toBe(true);
    expect(played.length).toBe(1);
    expect(played[0].url).toBe('./pae_bridge_audio/' + firstStory.id + '-s1.mp3');
    expect(played[0].opts.rate).toBe(0.75);
    expect(mount.querySelector('.read-along-sentence[data-sentence-idx="0"]').getAttribute('aria-current')).toBe('true');

    // Step through remaining sentences via async onEnd()
    for (let i = 1; i < sentCount; i += 1) {
      const prevCall = played[played.length - 1];
      prevCall.opts.onEnd();
      expect(played.length).toBe(i + 1);
      expect(played[i].url).toBe('./pae_bridge_audio/' + firstStory.id + '-s' + (i + 1) + '.mp3');
      expect(played[i].opts.rate).toBe(0.75);
      expect(mount.querySelector('.read-along-sentence[data-sentence-idx="' + i + '"]').getAttribute('aria-current')).toBe('true');
      expect(mount.querySelector('.read-along-sentence[data-sentence-idx="' + (i - 1) + '"]').hasAttribute('aria-current')).toBe(false);
    }
    // Finish last sentence
    played[played.length - 1].opts.onEnd();
    expect(ctrl.getState().syncedPlaying).toBe(false);
    expect(ctrl.getState().playingSentenceIdx).toBe(-1);

    // 4. Stop button aborts mid-chain and stale onEnd is ignored
    mount.querySelector('.pae-ra-speed-normal').click();
    played.length = 0;
    mount.querySelector('.pae-ra-sync-play-btn').click();
    expect(played.length).toBe(1);
    expect(played[0].url).toBe('./pae_bridge_audio/' + firstStory.id + '-s1.mp3');
    const staleEnd = played[0].opts.onEnd;
    const stopBefore = stopCalls;
    mount.querySelector('.pae-ra-sync-stop-btn').click();
    expect(stopCalls).toBe(stopBefore + 1);
    expect(ctrl.getState().syncedPlaying).toBe(false);
    staleEnd();
    expect(played.length).toBe(1);

    // 5. Phase 21 Read-Along i18n keys localize via Addons.localizeDom
    for (const code of ['ar', 'fa']) {
      activeLang = code;
      Addons.localizeDom(mount, t);
      const s = i18n.languages[code].strings;
      expect(mount.querySelector('.pae-ra-sync-play-btn').textContent).toBe(s.storyPlaySynced);
      expect(mount.querySelector('.pae-ra-speed-normal').textContent).toBe(s.storyNormalSpeed);
      expect(mount.querySelector('.pae-ra-speed-slow').textContent).toBe(s.storySlowSpeed);
      expect(mount.querySelector('.pae-ra-tap-hint').textContent).toBe(s.storyTapSentence);
    }

    // 6. Guard against synchronous onEnd fallback recursion when audio API is absent
    const syncHost = doc.createElement('div');
    mount.append(syncHost);
    let syncCalls = 0;
    const syncCtrl = Addons.mountReadAlongStudio(syncHost, storiesData, {
      playItemAudio: (url, text, opts) => {
        syncCalls += 1;
        if (opts && typeof opts.onEnd === 'function') opts.onEnd();
      },
    });
    cleanups.push(() => syncCtrl.cleanup());
    syncHost.querySelector('.pae-ra-sync-play-btn').click();
    expect(syncCalls).toBe(1);
    expect(syncCtrl.getState().syncedPlaying).toBe(false);

    await expectZeroAxeViolations(win, doc.documentElement);
  }, 15000);

  it('mountPpsParentBridge wires spoken audio buttons across all portal tasks and messaging scenarios (incl. 6+5 fixture) with 0 axe violations', async () => {
    const livePps = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/pps_parent_bridge.json'), 'utf8'));
    const i18n = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/ui_i18n.json'), 'utf8'));
    const { win, doc, mount } = createTestHost();

    // Build a 6-portal + 5-messaging fixture if live JSON hasn't finished expanding yet
    const ppsFixture = JSON.parse(JSON.stringify(livePps));
    while (ppsFixture.campusPortal.tasks.length < 6) {
      const n = ppsFixture.campusPortal.tasks.length + 1;
      ppsFixture.campusPortal.tasks.push({
        ...ppsFixture.campusPortal.tasks[0],
        id: 'pps-portal-extra-' + n,
        prompt: 'Extra portal task ' + n + '?',
      });
    }
    while (ppsFixture.classroomMessaging.scenarios.length < 5) {
      const n = ppsFixture.classroomMessaging.scenarios.length + 1;
      ppsFixture.classroomMessaging.scenarios.push({
        ...ppsFixture.classroomMessaging.scenarios[0],
        id: 'pps-msg-extra-' + n,
        prompt: 'Extra messaging scenario ' + n + '?',
      });
    }

    const played = [];
    let stops = 0;
    let activeLang = 'en';
    const t = (key, fb) => (i18n.languages[activeLang]?.strings?.[key]) || fb;

    const ctrl = Addons.mountPpsParentBridge(mount, ppsFixture, {
      t,
      playItemAudio: (url, text, opts) => played.push({ url, text, opts }),
      stopItemAudio: () => { stops += 1; },
    });
    cleanups.push(() => ctrl.cleanup());

    // Verify all 6 portal audio buttons
    const portalBtns = Array.from(mount.querySelectorAll('.pae-pps-listen-btn'));
    expect(portalBtns.length).toBe(6);
    portalBtns.forEach((btn, idx) => {
      expect(btn.dataset.ppsAudioUrl).toBe('./pae_bridge_audio/pps-portal-' + (idx + 1) + '.mp3');
      expect(btn.querySelector('[data-i18n="ppsListenNotice"]').textContent).toBe(i18n.languages.en.strings.ppsListenNotice);
    });
    portalBtns[0].click();
    portalBtns[5].click();
    expect(played.map(p => p.url)).toEqual([
      './pae_bridge_audio/pps-portal-1.mp3',
      './pae_bridge_audio/pps-portal-6.mp3',
    ]);

    // Switch to Classroom Messaging tab -> stops audio & renders all 5 message audio buttons
    const stopsBefore = stops;
    mount.querySelector('[data-pps-tab="classroom"]').click();
    expect(stops).toBe(stopsBefore + 1);

    const msgBtns = Array.from(mount.querySelectorAll('.pae-pps-listen-btn'));
    expect(msgBtns.length).toBe(5);
    msgBtns.forEach((btn, idx) => {
      expect(btn.dataset.ppsAudioUrl).toBe('./pae_bridge_audio/pps-msg-' + (idx + 1) + '.mp3');
      expect(btn.querySelector('[data-i18n="ppsListenReply"]').textContent).toBe(i18n.languages.en.strings.ppsListenReply);
    });
    msgBtns[0].click();
    msgBtns[4].click();
    expect(played.slice(-2).map(p => p.url)).toEqual([
      './pae_bridge_audio/pps-msg-1.mp3',
      './pae_bridge_audio/pps-msg-5.mp3',
    ]);

    // Verify localization of ppsListenReply & ppsListenNotice
    activeLang = 'ar';
    Addons.localizeDom(mount, t);
    expect(mount.querySelector('[data-i18n="ppsListenReply"]').textContent).toBe(i18n.languages.ar.strings.ppsListenReply);
    mount.querySelector('[data-pps-tab="portal"]').click();
    expect(mount.querySelector('[data-i18n="ppsListenNotice"]').textContent).toBe(i18n.languages.ar.strings.ppsListenNotice);

    await expectZeroAxeViolations(win, doc.documentElement);
  }, 15000);

  it('mountTakeHomePacketBuilder generates zero-PII worksheets, LESLLA writing lines, 16pt large print, detachable Page 2 key, and clean print isolation with 0 axe violations', async () => {
    const esol = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/esol_workforce.json'), 'utf8'));
    const casasDocs = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/casas_authentic_docs.json'), 'utf8'));
    const civics = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/civics.json'), 'utf8'));
    const diglit = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/digital_literacy.json'), 'utf8'));
    const prelitPhonics = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/preliterate_phonics.json'), 'utf8'));
    const ppsParentBridge = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/pps_parent_bridge.json'), 'utf8'));
    const i18n = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/ui_i18n.json'), 'utf8'));

    const { win, doc, mount } = createTestHost();

    let missedItems = [
      {
        id: 'miss-1',
        trackTitle: 'HiSET Math',
        prompt: 'A Maine worker earns $18 per hour for 8 hours. What is the gross pay?',
        choices: ['$128', '$144', '$152', '$160'],
        answerIndex: 1,
        rationale: 'Multiply $18 × 8 hours = $144 gross pay.',
      },
      {
        id: 'miss-2',
        trackTitle: 'CASAS Reading',
        prompt: 'When does the METRO Route 2 bus depart Monument Square?',
        choices: ['7:15 AM', '7:30 AM', '7:45 AM', '8:00 AM'],
        answerIndex: 2,
        rationale: 'The departure column lists 7:45 AM from Monument Square.',
      },
    ];
    let printCalls = 0;
    let activeLang = 'en';
    const t = (key, fb) => (i18n.languages[activeLang]?.strings?.[key]) || fb;

    const ctrl = Addons.mountTakeHomePacketBuilder(
      mount,
      { esol, casasDocs, civics, diglit, ppsParentBridge, prelitPhonics },
      {
        t,
        getMissedItems: () => missedItems,
        onPrint: () => { printCalls += 1; },
      },
    );
    cleanups.push(() => ctrl.cleanup());

    // 1. Default Missed & Review preview with live missed items
    mount.querySelector('.pae-packet-preview-btn').click();
    const preview = mount.querySelector('#pae-packet-preview');
    expect(preview.hidden).toBe(false);
    expect(preview.querySelectorAll('.pae-packet-q-item').length).toBe(2);
    expect(preview.querySelectorAll('.pae-packet-bubble').length).toBe(8);
    expect(preview.querySelector('.pae-packet-tvm-table')).not.toBeNull();
    expect(preview.querySelector('.pae-packet-answer-key')).not.toBeNull();
    expect(preview.querySelectorAll('.pae-packet-key-item').length).toBe(2);
    expect(preview.querySelector('.pae-packet-answer-key').textContent).toContain('$144');
    // Strict zero-PII: ZERO <input> or <textarea> inside printable preview!
    expect(preview.querySelectorAll('input, textarea').length).toBe(0);

    // 2. Empty missed items gracefully falls back to balanced starter worksheet
    missedItems = [];
    mount.querySelector('.pae-packet-preview-btn').click();
    expect(ctrl.getState().usedFallback).toBe(true);
    expect(preview.querySelector('.pae-packet-fallback-note')).not.toBeNull();
    expect(preview.querySelectorAll('.pae-packet-q-item').length).toBe(10);

    // 3. LESLLA Survival Math renders 5 items with writing lines and real-world visual cues
    const topicSel = mount.querySelector('[data-packet-topic]');
    const countSel = mount.querySelector('[data-packet-count]');
    topicSel.value = 'leslla';
    topicSel.dispatchEvent(new win.Event('change'));
    countSel.value = '5';
    countSel.dispatchEvent(new win.Event('change'));
    expect(preview.querySelectorAll('.pae-packet-q-item').length).toBe(5);
    expect(preview.querySelectorAll('.pae-packet-writing-lines').length).toBe(5);
    expect(preview.querySelectorAll('.pae-packet-visual-note').length).toBeGreaterThan(0);

    // 4. Large print (16pt) toggle & Detachable Answer Key toggle
    const largeChk = mount.querySelector('[data-packet-large-print]');
    largeChk.checked = true;
    largeChk.dispatchEvent(new win.Event('change'));
    expect(preview.classList.contains('is-large-print')).toBe(true);

    const keyChk = mount.querySelector('[data-packet-include-key]');
    keyChk.checked = false;
    keyChk.dispatchEvent(new win.Event('change'));
    expect(preview.querySelector('.pae-packet-answer-key')).toBeNull();
    expect(ctrl.getState().hasAnswerKey).toBe(false);

    keyChk.checked = true;
    keyChk.dispatchEvent(new win.Event('change'));
    expect(preview.querySelector('.pae-packet-answer-key')).not.toBeNull();

    // 5. Print Paper Packet toggles body.pae-printing-packet and cleans up on afterprint
    mount.querySelector('.pae-packet-print-btn').click();
    expect(printCalls).toBe(1);
    expect(doc.body.classList.contains('pae-printing-packet')).toBe(true);
    win.dispatchEvent(new win.Event('afterprint'));
    expect(doc.body.classList.contains('pae-printing-packet')).toBe(false);

    // 6. All Phase 21 packet* keys localize cleanly via Addons.localizeDom
    activeLang = 'fr';
    Addons.localizeDom(mount, t);
    const fr = i18n.languages.fr.strings;
    expect(mount.querySelector('[data-i18n="packetTrackLabel"]').textContent).toBe(fr.packetTrackLabel);
    expect(mount.querySelector('[data-i18n="packetCountLabel"]').textContent).toBe(fr.packetCountLabel);
    expect(mount.querySelector('[data-i18n="packetLargePrint"]').textContent).toBe(fr.packetLargePrint);
    expect(mount.querySelector('[data-i18n="packetIncludeKey"]').textContent).toBe(fr.packetIncludeKey);
    expect(mount.querySelector('[data-i18n="packetPreviewBtn"]').textContent).toBe(fr.packetPreviewBtn);
    expect(mount.querySelector('[data-i18n="packetPrintBtn"]').textContent).toBe(fr.packetPrintBtn);
    expect(mount.querySelector('[data-i18n="packetTvmLogLabel"]').textContent).toBe(fr.packetTvmLogLabel);

    await expectZeroAxeViolations(win, doc.documentElement);

    // 7. Reset wipes preview and restores defaults
    ctrl.reset();
    expect(preview.hidden).toBe(true);
    expect(ctrl.getState()).toMatchObject({ topic: 'missed', count: 10, largePrint: false, includeKey: true, previewBuilt: false });
  }, 15000);
});

describe('Phase 22: Stripped Packet Bubble Prefix, Minimal-Pair Blind Ear Lab, Spoken NMRC Mock & Maine Everyday Forms Lab', () => {
  it('mountTakeHomePacketBuilder strips redundant A./B) prefixes inside (A) bubble rows cleanly', () => {
    const { mount } = createTestHost();
    const ctrl = Addons.mountTakeHomePacketBuilder(mount, {}, {
      getMissedItems: () => [
        {
          id: 'strip-1',
          trackTitle: 'HiSET Reading',
          prompt: 'What does the author plan to do next year?',
          choices: ['A. He plans to retire in Maine.', 'B) Move to Bangor', 'C. Open a bakery', 'D) Teach adult education'],
          answerIndex: 0,
          rationale: 'Paragraph 2 states he plans to retire in Maine.',
        },
      ],
    });
    cleanups.push(() => ctrl.cleanup());
    mount.querySelector('.pae-packet-preview-btn').click();
    const texts = Array.from(mount.querySelectorAll('#pae-packet-preview .pae-packet-choice-text')).map(n => n.textContent);
    expect(texts).toEqual([
      'He plans to retire in Maine.',
      'Move to Bangor',
      'Open a bakery',
      'Teach adult education',
    ]);
    const bubbles = Array.from(mount.querySelectorAll('#pae-packet-preview .pae-packet-bubble')).map(n => n.textContent);
    expect(bubbles).toEqual(['A', 'B', 'C', 'D']);
    expect(mount.querySelector('.pae-packet-answer-key').textContent).toContain('A — He plans to retire in Maine.');
  });

  it('mountPronunciationLab supports Hear Word A/B clips, randomized Blind Ear-Discrimination Quiz, i18n, and 0 axe violations', async () => {
    const i18n = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/ui_i18n.json'), 'utf8'));
    const { win, doc, mount } = createTestHost();
    expect(Addons.mountPronunciationGrammarStudio).toBe(Addons.mountPronunciationLab);

    const played = [];
    const rngSeq = [0.1, 0.9, 0.2]; // A, B, A
    let rngPos = 0;
    let activeLang = 'en';
    const t = (key, fb) => (i18n.languages[activeLang]?.strings?.[key]) || fb;

    const ctrl = Addons.mountPronunciationLab(mount, esolLabData.minimalPairs, {
      t,
      randomFn: () => rngSeq[rngPos++ % rngSeq.length],
      playItemAudio: (url, text, opts) => played.push({ url, text, opts }),
    });
    cleanups.push(() => ctrl.cleanup());

    const p0 = esolLabData.minimalPairs[0];
    // 1. Hear Word A & Hear Word B locked clip URLs
    const btnA = mount.querySelector('.pae-pron-word-a-btn');
    const btnB = mount.querySelector('.pae-pron-word-b-btn');
    expect(btnA.dataset.audioUrl).toBe('./pae_bridge_audio/pron-' + p0.id + '-a.mp3');
    expect(btnB.dataset.audioUrl).toBe('./pae_bridge_audio/pron-' + p0.id + '-b.mp3');
    btnA.click();
    btnB.click();
    expect(played.map(p => p.url)).toEqual([
      './pae_bridge_audio/pron-' + p0.id + '-a.mp3',
      './pae_bridge_audio/pron-' + p0.id + '-b.mp3',
    ]);

    // 2. Blind Ear Test: disabled before Play Mystery Word, replays same word before answering, tracks score & streak
    const choiceA = mount.querySelector('[data-blind-choice="A"]');
    const choiceB = mount.querySelector('[data-blind-choice="B"]');
    expect(choiceA.disabled).toBe(true);
    expect(choiceB.disabled).toBe(true);

    played.length = 0;
    mount.querySelector('.pae-pron-blind-play-btn').click(); // picks A (0.1)
    expect(played.length).toBe(1);
    expect(played[0].url).toBe('./pae_bridge_audio/pron-' + p0.id + '-a.mp3');
    expect(choiceA.disabled).toBe(false);

    // Replay same mystery word before guessing
    mount.querySelector('.pae-pron-blind-play-btn').click();
    expect(played.length).toBe(2);
    expect(played[1].url).toBe('./pae_bridge_audio/pron-' + p0.id + '-a.mp3');

    // Correct guess A -> 1/1, streak 1
    choiceA.click();
    expect(ctrl.getState()).toMatchObject({ blindScore: 1, blindTotal: 1, blindStreak: 1, blindBestStreak: 1 });
    expect(mount.querySelector('.pae-pron-blind-fb').textContent).toContain(p0.tip);
    expect(mount.querySelector('.pae-pron-blind-next-btn').hidden).toBe(false);

    // Next Mystery Word -> picks B (0.9), wrong guess A -> 1/2, streak 0
    mount.querySelector('.pae-pron-blind-next-btn').click();
    expect(played.at(-1).url).toBe('./pae_bridge_audio/pron-' + p0.id + '-b.mp3');
    mount.querySelector('[data-blind-choice="A"]').click();
    expect(ctrl.getState()).toMatchObject({ blindScore: 1, blindTotal: 2, blindStreak: 0, blindBestStreak: 1 });
    expect(mount.querySelector('.pae-pron-blind-fb').classList.contains('is-wrong')).toBe(true);

    // 3. Localization of all 5 Phase 22 pron* keys
    activeLang = 'ar';
    Addons.localizeDom(mount, t);
    const ar = i18n.languages.ar.strings;
    expect(mount.querySelector('[data-i18n="pronHearA"]').textContent).toBe(ar.pronHearA);
    expect(mount.querySelector('[data-i18n="pronHearB"]').textContent).toBe(ar.pronHearB);
    expect(mount.querySelector('[data-i18n="pronBlindPlay"]').textContent).toBe(ar.pronBlindPlay);
    expect(mount.querySelector('[data-i18n="pronBlindPrompt"]').textContent).toBe(ar.pronBlindPrompt);
    expect(mount.querySelector('[data-i18n="pronBlindNext"]').textContent).toBe(ar.pronBlindNext);

    await expectZeroAxeViolations(win, doc.documentElement);

    // 4. Reset clears blind score & streak
    ctrl.reset();
    expect(ctrl.getState()).toMatchObject({ blindScore: 0, blindTotal: 0, blindStreak: 0 });
  }, 15000);

  it('createNmrcSpokenMock plays hiring-manager question & STAR answer clips and runs/clears the 60-sec practice timer', () => {
    vi.useFakeTimers();
    try {
      const { doc, mount } = createTestHost();
      const qBtn = doc.createElement('button');
      const qSlowBtn = doc.createElement('button');
      const aBtn = doc.createElement('button');
      const aSlowBtn = doc.createElement('button');
      const timerBtn = doc.createElement('button');
      const timerSecEl = doc.createElement('strong');
      const timerBadge = doc.createElement('span');
      mount.append(qBtn, qSlowBtn, aBtn, aSlowBtn, timerBtn, timerSecEl, timerBadge);

      const played = [];
      let stops = 0;
      let timerDoneCount = 0;
      const ctrl = Addons.createNmrcSpokenMock({
        playQuestionBtn: qBtn,
        playQuestionSlowBtn: qSlowBtn,
        playAnswerBtn: aBtn,
        playAnswerSlowBtn: aSlowBtn,
        timerBtn,
        timerSecEl,
        timerBadge,
      }, {
        playItemAudio: (url, text, opts) => played.push({ url, rate: opts.rate, kind: opts.kind }),
        stopItemAudio: () => { stops += 1; },
        onTimerComplete: () => { timerDoneCount += 1; },
      });
      cleanups.push(() => ctrl.cleanup());

      const q0 = nmrcData.questions[0];
      ctrl.setQuestion(q0);
      expect(qBtn.dataset.audioUrl).toBe('./pae_bridge_audio/nmrc-q-' + q0.id + '.mp3');
      expect(aBtn.dataset.audioUrl).toBe('./pae_bridge_audio/nmrc-ans-' + q0.id + '.mp3');

      qBtn.click();
      qSlowBtn.click();
      aBtn.click();
      aSlowBtn.click();
      expect(played).toEqual([
        { url: './pae_bridge_audio/nmrc-q-' + q0.id + '.mp3', rate: 1, kind: 'question' },
        { url: './pae_bridge_audio/nmrc-q-' + q0.id + '.mp3', rate: 0.75, kind: 'question' },
        { url: './pae_bridge_audio/nmrc-ans-' + q0.id + '.mp3', rate: 1, kind: 'answer' },
        { url: './pae_bridge_audio/nmrc-ans-' + q0.id + '.mp3', rate: 0.75, kind: 'answer' },
      ]);

      // Start 60-sec Spoken Mock: auto-plays hiring manager question and counts down
      timerBtn.click();
      expect(ctrl.getState()).toMatchObject({ running: true, secondsLeft: 60 });
      expect(played.at(-1)).toEqual({ url: './pae_bridge_audio/nmrc-q-' + q0.id + '.mp3', rate: 1, kind: 'question' });
      vi.advanceTimersByTime(5000);
      expect(timerSecEl.textContent).toBe('55s');
      expect(ctrl.getState().secondsLeft).toBe(55);

      // Toggling stops timer and audio cleanly
      timerBtn.click();
      expect(ctrl.getState()).toMatchObject({ running: false, secondsLeft: 60 });
      expect(stops).toBe(1);

      // Full 60-second completion triggers onTimerComplete
      timerBtn.click();
      vi.advanceTimersByTime(60000);
      expect(timerDoneCount).toBe(1);
      expect(timerSecEl.textContent).toBe('0s');
      expect(ctrl.getState().running).toBe(false);

      // Switching question resets timer cleanly
      ctrl.setQuestion(nmrcData.questions[1]);
      expect(timerSecEl.textContent).toBe('60s');
      expect(qBtn.dataset.audioUrl).toBe('./pae_bridge_audio/nmrc-q-' + nmrcData.questions[1].id + '.mp3');
    } finally {
      vi.useRealTimers();
    }
  });

  it('mountMaineFormsLab validates US MM/DD/YYYY vs DD/MM/YYYY swap, Maine 207 phone, rental tip, Portland 211 card, reset, and has 0 axe violations', async () => {
    const i18n = JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study/ui_i18n.json'), 'utf8'));
    const { win, doc, mount } = createTestHost();

    const spoken = [];
    let activeLang = 'en';
    const t = (key, fb) => (i18n.languages[activeLang]?.strings?.[key]) || fb;

    const ctrl = Addons.mountMaineFormsLab(mount, {
      t,
      speakText: txt => spoken.push(txt),
    });
    cleanups.push(() => ctrl.cleanup());

    // 1. Fictional practice persona banner present
    expect(mount.querySelector('.pae-forms-persona-banner').textContent).toContain('Amina Hassan');
    expect(mount.querySelector('.pae-forms-persona-banner').textContent).toContain('207-555-0148');

    // 2. Clinic Intake catches DD/MM/YYYY swap (18/04/1992) & Last/First name swap
    const setField = (key, value) => {
      const inp = mount.querySelector('[data-form-field="' + key + '"]');
      inp.value = value;
      inp.dispatchEvent(new win.Event('input', { bubbles: true }));
    };
    setField('clinic-last', 'Amina');
    setField('clinic-first', 'Hassan');
    setField('clinic-dob', '18/04/1992');
    setField('clinic-phone', '555-0148');
    setField('clinic-emergency', 'Yusuf Hassan 207-555-0192');
    mount.querySelector('.pae-forms-check-btn').click();
    const stSwap = ctrl.getState();
    expect(stSwap.lastValidation.valid).toBe(false);
    expect(stSwap.lastValidation.detectedDateSwap).toBe(true);
    expect(mount.querySelector('[data-form-field="clinic-dob"]').getAttribute('aria-invalid')).toBe('true');
    expect(mount.querySelector('.pae-forms-fb').textContent).toContain('04/18/1992');
    expect(mount.querySelector('.pae-forms-fb').textContent).toContain('207');

    // Fill with Sample Character -> validates cleanly
    mount.querySelector('.pae-forms-autofill-btn').click();
    mount.querySelector('.pae-forms-check-btn').click();
    expect(ctrl.getState().lastValidation.valid).toBe(true);

    // 3. Job Application tab validation & autofill
    mount.querySelector('[data-forms-tab="job"]').click();
    mount.querySelector('.pae-forms-check-btn').click();
    expect(ctrl.getState().lastValidation.valid).toBe(false);
    mount.querySelector('.pae-forms-autofill-btn').click();
    mount.querySelector('.pae-forms-check-btn').click();
    expect(ctrl.getState().lastValidation.valid).toBe(true);

    // 4. Rental Repair tab catches DD/MM/YYYY swap and shows Maine Tenant Tip
    mount.querySelector('[data-forms-tab="rental"]').click();
    setField('rental-unit', 'Apt 2B');
    setField('rental-date', '25/01/2026');
    setField('rental-desc', 'No heat in the bedroom radiator.');
    mount.querySelector('.pae-forms-check-btn').click();
    expect(ctrl.getState().lastValidation.detectedDateSwap).toBe(true);
    mount.querySelector('.pae-forms-autofill-btn').click();
    mount.querySelector('.pae-forms-check-btn').click();
    expect(ctrl.getState().lastValidation.valid).toBe(true);
    expect(mount.querySelector('.pae-forms-tenant-tip').textContent).toContain('keep a photo');

    // 5. Portland 211 & Help tab + Title VI Interpreter Rights Card
    mount.querySelector('[data-forms-tab="community"]').click();
    const commText = mount.querySelector('.pae-forms-panel').textContent;
    expect(commText).toContain('14 Locust St');
    expect(commText).toContain('2-1-1');
    expect(commText).toContain('5 Monument Square');
    expect(commText).toContain('Greater Portland Health');
    expect(commText).toContain('METRO');
    expect(commText).toContain('free interpreter');
    mount.querySelector('.pae-forms-speak-script-btn').click();
    expect(spoken.length).toBe(1);
    expect(spoken[0]).toContain('free interpreter');

    // 6. Localization of Phase 22 forms* keys via Addons.localizeDom
    activeLang = 'fr';
    Addons.localizeDom(mount, t);
    const fr = i18n.languages.fr.strings;
    expect(mount.querySelector('[data-i18n="formsClinicTab"]').textContent).toBe(fr.formsClinicTab);
    expect(mount.querySelector('[data-i18n="formsJobTab"]').textContent).toBe(fr.formsJobTab);
    expect(mount.querySelector('[data-i18n="formsRentalTab"]').textContent).toBe(fr.formsRentalTab);
    expect(mount.querySelector('[data-i18n="formsCommunityTab"]').textContent).toBe(fr.formsCommunityTab);

    await expectZeroAxeViolations(win, doc.documentElement);

    // 7. Reset wipes all fictional fields and returns to clinic tab
    ctrl.reset();
    expect(ctrl.getState().activeTab).toBe('clinic');
    expect(ctrl.getState().values.clinicLast).toBe('');
    expect(ctrl.getState().values.jobPosition).toBe('');
    expect(ctrl.getState().values.rentalUnit).toBe('');
  }, 15000);
});

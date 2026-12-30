import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');

const addonsPath = resolve(root, 'dev-tools/pae-study/study_v4_addons.js');
const mobileCssPath = resolve(root, 'dev-tools/pae-study/study_v4_mobile.css');
const addonsSrc = readFileSync(addonsPath, 'utf8');
const mobileCssSrc = readFileSync(mobileCssPath, 'utf8');
const Addons = require(addonsPath);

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

describe('Upgrade #1 — 12-Language Waitlist Welcome Packet & SMS Share', () => {
  const sampleQrSvg = '<svg viewBox="0 0 29 29" width="160" height="160" shape-rendering="crispEdges" role="img" aria-label="Waitlist QR code"><rect x="0" y="0" width="29" height="29" fill="#ffffff"/><path d="M4,4h1v1h-1z" fill="#111827"/></svg>';

  it('generates standalone zero-script 1-page printable HTML across all 12 PAE languages including Arabic RTL', () => {
    expect(welcomeData.order).toHaveLength(12);
    for (const code of welcomeData.order) {
      const shareUrl = 'http://localhost/pae-study.html?lang=' + code;
      const html = Addons.buildWaitlistWelcomeHtml(code, welcomeData, sampleQrSvg, shareUrl);
      const expectedDir = code === 'ar' ? 'rtl' : 'ltr';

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

  it('rejects malicious QR SVG payloads and passes axe-core on English LTR and Arabic RTL sheets', async () => {
    const evilSvg = '<svg onload="alert(1)"><script>alert(1)</script></svg>';
    const safeHtml = Addons.buildWaitlistWelcomeHtml('en', welcomeData, evilSvg, 'pae-study.html?lang=en');
    expect(/onload=|<script/i.test(safeHtml)).toBe(false);

    for (const lang of ['en', 'ar']) {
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

    // Pause / Resume timer
    const pauseBtn = Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Pause Timer');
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
});

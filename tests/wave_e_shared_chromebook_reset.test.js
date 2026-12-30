// @vitest-environment jsdom
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const readUtf8 = rel => readFileSync(resolve(root, rel), 'utf8').replace(/\r\n?/g, '\n');
const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);

const paeHtml = readFileSync(resolve(root, 'pae-library.html'), 'utf8');
const paeData = JSON.parse(paeHtml.match(/<script id="pae-bank" type="application\/json">(.*?)<\/script>/)[1]);
const paeStyle = paeHtml.match(/<style>([\s\S]*?)<\/style>/)[1];
const paeScript = paeHtml.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];

const allopediaHtml = readUtf8('allopedia-k3.html');
const allopediaScript = readUtf8('allopedia_k3_articles.js');
const allopediaCss = readUtf8('allopedia/reader.css');
const allopediaApi = require(resolve(root, 'allopedia_k3_articles.js'));
const allopediaI18n = JSON.parse(readUtf8('allopedia/interface.json'));

const openWins = [];
const cleanups = [];

function openPae({ scores, beforeParse, url = 'http://localhost/pae-library.html' } = {}) {
  let html = paeHtml;
  if (scores) {
    html = html.replace('id="pae-start" type="application/json">{}', () =>
      'id="pae-start" type="application/json">' + JSON.stringify(scores).replace(/</g, '\\u003c'));
  }
  const { window: win } = new JSDOM(html, {
    url,
    runScripts: 'dangerously',
    beforeParse(w) {
      w.scrollTo = vi.fn();
      w.print = vi.fn();
      beforeParse?.(w);
    },
  });
  openWins.push(win);
  const $ = id => win.document.getElementById(id);
  const displayOf = el => win.getComputedStyle(el).display;
  return { win, $, click: id => $(id).click(), displayOf };
}

afterEach(() => {
  for (const fn of cleanups.splice(0)) fn();
  for (const win of openWins.splice(0)) win.close();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Wave E — Shared-Chromebook 1-Click "Next Student" Reset (PAE Learning Lab & AlloPedia K–3)', () => {
  it('PAE #pae-next-student-btn stops studio MP3, cancels speechSynthesis, stops/revokes MediaRecorder blob URL, wipes all session state, and returns to Learner Mode 4-card dashboard with polite announcement', async () => {
    const createdAudios = [];
    const revokedUrls = [];
    const trackStop = vi.fn();
    const recorderStop = vi.fn();
    const synthCancel = vi.fn();
    const synthSpeak = vi.fn();
    let blobSeq = 0;
    let mockRecorder = null;

    const { win, $, click, displayOf } = openPae({
      scores: {
        viewMode: 'coach',
        marks: { 'hiset-001': true, 'hiset-002': false },
        hisetDraft: 'Portland Adult Education student draft essay paragraph.',
        learnerCode: 'LAB-42',
        studyLog: [{ date: '2026-12-28', code: 'LAB-42', track: 'HiSET', note: 'Practice', minutes: 45, source: 'self' }],
        diagResults: {
          formA: {
            rawScore: 10,
            estimatedCasasScale: 225,
            casasBand: 'EFL 4',
            nrsEfl: 4,
            eflLabel: 'Low Intermediate',
            hisetReadinessTier: 'Building',
            date: '2026-12-28',
            strands: {},
          },
          formB: null,
        },
      },
      beforeParse(w) {
        w.Audio = class MockAudio {
          constructor(src = '') {
            this.src = src;
            this.playbackRate = 1;
            this.currentTime = 0;
            this.paused = true;
            this.pauseCount = 0;
            this.onended = null;
            this.onerror = null;
            if (src) createdAudios.push(this);
          }
          canPlayType(type) {
            return type === 'audio/mpeg' ? 'probably' : '';
          }
          play() {
            this.paused = false;
            return Promise.resolve();
          }
          pause() {
            this.paused = true;
            this.pauseCount += 1;
          }
          removeAttribute(name) {
            if (name === 'src') this.src = '';
          }
        };
        w.speechSynthesis = {
          getVoices: () => [{ lang: 'en-US', localService: true, default: true }],
          speak: synthSpeak,
          cancel: synthCancel,
        };
        w.SpeechSynthesisUtterance = class {
          constructor(text) { this.text = text; }
        };
        w.URL.createObjectURL = () => `blob:pae-shadow-${++blobSeq}`;
        w.URL.revokeObjectURL = url => { revokedUrls.push(url); };
        Object.defineProperty(w.navigator, 'mediaDevices', {
          configurable: true,
          value: {
            getUserMedia: async () => ({
              getTracks: () => [{ stop: trackStop }],
            }),
          },
        });
        w.MediaRecorder = class MockRecorder {
          constructor(stream) {
            this.stream = stream;
            this.state = 'inactive';
            this.mimeType = 'audio/webm';
            this.ondataavailable = null;
            this.onstop = null;
            this.onerror = null;
            mockRecorder = this;
          }
          start() {
            this.state = 'recording';
            this.ondataavailable?.({ data: new w.Blob(['fake-audio'], { type: 'audio/webm' }) });
          }
          stop() {
            recorderStop();
            this.state = 'inactive';
            this.onstop?.();
          }
        };
      },
    });

    // Starting in Coach Mode with seeded progress across multiple studios
    expect(win.document.documentElement.dataset.paeMode).toBe('coach');
    expect($('coverage').textContent).toBe('2 of 100 tried');
    expect($('hours-total').textContent).toContain('0.75 hrs logged (45 min)');
    expect($('hiset-draft').value).toContain('Portland Adult Education');

    // Start a timed HiSET simulated exam, open a secondary disclosure, fill a sandbox field, and start a diagnostic runner
    click('studio-tab-hiset');
    click('hiset-exam-start');
    expect($('hiset-exam-runner').hidden).toBe(false);

    click('studio-tab-diglit');
    if ($('sb-pw-input')) {
      $('sb-pw-input').value = 'TempPass123!';
      $('sb-pw-input').dispatchEvent(new win.Event('input'));
    }

    click('studio-tab-dashboard');
    click('welcome-diagnostic-link');
    expect($('more-tools-diagnostic').open).toBe(true);
    click('diag-start-a');
    expect($('diag-runner').hidden).toBe(false);

    // Record a voice shadowing clip, finish it to create a Blob URL, then start a second studio MP3
    click('studio-tab-esol');
    click('rp-record-btn');
    await vi.waitFor(() => expect(mockRecorder?.state).toBe('recording'));
    // Finish recording so shadowClip holds blob:pae-shadow-1
    click('rp-record-btn');
    expect(trackStop).toHaveBeenCalled();
    expect($('rp-play-mine').hidden).toBe(false);

    // Also trigger a studio MP3 playback (pre-literate alphabet clip)
    const speakBtn = $('prelit-alpha-grid').querySelector('.prelit-speak-btn');
    speakBtn.click();
    const mp3Audio = createdAudios.find(a => a.src.includes('./pae_audio/'));
    expect(mp3Audio).toBeTruthy();
    expect(mp3Audio.paused).toBe(false);

    // Now click 1-click "Next Student" in the top utility bar
    const nextBtn = $('pae-next-student-btn');
    expect(nextBtn).not.toBeNull();
    expect(nextBtn.textContent).toBe('Next Student');
    nextBtn.click();

    // 1. Studio MP3 stopped & speechSynthesis cancelled
    expect(mp3Audio.paused).toBe(true);
    expect(synthCancel).toHaveBeenCalled();

    // 2. Voice shadowing Blob URL revoked & playback buttons hidden
    expect(revokedUrls).toContain('blob:pae-shadow-1');
    expect($('rp-play-mine').hidden).toBe(true);
    expect($('rp-clear-mine').hidden).toBe(true);

    // 3. All scores, timers, HiSET exam, diagnostic Form A/B, sandbox, essay draft, and study hours wiped
    expect($('coverage').textContent).toBe('0 of 100 tried');
    expect($('hours-total').textContent).toBe('0.00 hrs logged (0 min)');
    expect($('learner-code').value).toBe('');
    expect($('hiset-draft').value).toBe('');
    expect($('hiset-exam-runner').hidden).toBe(true);
    expect($('hiset-exam-setup').hidden).toBe(false);
    expect($('diag-runner').hidden).toBe(true);
    expect($('diag-results').hidden).toBe(true);
    if ($('sb-pw-input')) expect($('sb-pw-input').value).toBe('');

    // 4. Returned cleanly to Learner Mode on calm 4-Card Welcome Dashboard with polite aria-live announcement
    expect(win.document.documentElement.dataset.paeMode).toBe('learner');
    expect(win.document.body.dataset.paeMode).toBe('learner');
    expect($('pae-mode-learner').getAttribute('aria-pressed')).toBe('true');
    expect($('pae-mode-coach').getAttribute('aria-pressed')).toBe('false');
    expect($('tab-dashboard').hidden).toBe(false);
    expect($('tab-esol').hidden).toBe(true);
    expect($('more-tools-diagnostic').open).toBe(false);
    const visibleWelcomeCards = Array.from($('goal-launchers').querySelectorAll('.launcher-card'))
      .filter(card => displayOf(card) !== 'none');
    expect(visibleWelcomeCards).toHaveLength(4);
    expect($('status').getAttribute('aria-live')).toBe('polite');
    expect($('status').textContent).toBe('Screen cleared for the next student.');
  });

  it('PAE #pae-next-student-btn stops an active in-progress MediaRecorder stream track immediately', async () => {
    const activeTrackStop = vi.fn();
    const activeRecorderStop = vi.fn();
    let liveRecorder = null;

    const { win, $, click } = openPae({
      beforeParse(w) {
        w.URL.createObjectURL = () => 'blob:should-not-stick';
        w.URL.revokeObjectURL = vi.fn();
        Object.defineProperty(w.navigator, 'mediaDevices', {
          configurable: true,
          value: {
            getUserMedia: async () => ({
              getTracks: () => [{ stop: activeTrackStop }],
            }),
          },
        });
        w.MediaRecorder = class LiveRecorder {
          constructor(stream) {
            this.stream = stream;
            this.state = 'inactive';
            this.mimeType = 'audio/webm';
            this.ondataavailable = null;
            this.onstop = null;
            liveRecorder = this;
          }
          start() {
            this.state = 'recording';
            this.ondataavailable?.({ data: new w.Blob(['live-audio'], { type: 'audio/webm' }) });
          }
          stop() {
            activeRecorderStop();
            this.state = 'inactive';
            this.onstop?.();
          }
        };
      },
    });

    click('studio-tab-esol');
    click('rp-record-btn');
    await vi.waitFor(() => expect(liveRecorder?.state).toBe('recording'));
    expect($('rp-record-btn').getAttribute('aria-pressed')).toBe('true');

    // Click Next Student while recording is still active
    click('pae-next-student-btn');
    expect(activeRecorderStop).toHaveBeenCalledTimes(1);
    expect(activeTrackStop).toHaveBeenCalledTimes(1);
    expect($('rp-record-btn').getAttribute('aria-pressed')).toBe('false');
    expect($('rp-play-mine').hidden).toBe(true);
    expect(win.document.body.dataset.paeMode).toBe('learner');
  });

  it('localizes PAE #pae-next-student-btn and polite announcement across all 12 PPS languages including Arabic RTL', () => {
    const { win, $ } = openPae();
    expect(paeData.i18n.order).toHaveLength(12);

    for (const code of paeData.i18n.order) {
      const strings = paeData.i18n.languages[code].strings;
      expect(typeof strings.nextStudentBtn).toBe('string');
      expect(strings.nextStudentBtn.trim().length).toBeGreaterThan(2);
      expect(typeof strings.nextStudentCleared).toBe('string');
      expect(strings.nextStudentCleared.trim().length).toBeGreaterThan(6);

      $('ui-lang').value = code;
      $('ui-lang').dispatchEvent(new win.Event('change'));
      expect($('pae-next-student-btn').textContent).toBe(strings.nextStudentBtn);
      $('pae-next-student-btn').click();
      expect($('status').textContent).toBe(strings.nextStudentCleared);
      expect(win.document.documentElement.dir).toBe(code === 'ar' ? 'rtl' : 'ltr');
    }
  });

  it('AlloPedia #allopedia-next-student-btn stops studio MP3, cancels speechSynthesis, stops visual pacer timer, wipes inputs/state, resets to root Explore grid at top, and announces across all 6 PPS languages', () => {
    vi.useFakeTimers();
    const host = document.createElement('div');
    document.body.appendChild(host);

    const createdAudios = [];
    const synthCancel = vi.fn();
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 240 });
    const voices = [
      { lang: 'en-US', localService: true, default: true },
      { lang: 'es-ES', localService: true },
      { lang: 'fr-FR', localService: true },
      { lang: 'pt-BR', localService: true },
      { lang: 'ar-SA', localService: true },
    ];
    window.SpeechSynthesisUtterance = class {
      constructor(text) { this.text = text; }
    };
    window.speechSynthesis = Object.assign(new EventTarget(), {
      speak: vi.fn(),
      cancel: synthCancel,
      getVoices: () => voices,
    });
    window.Audio = class MockAlloAudio {
      constructor(src = '') {
        this.src = src;
        this.playbackRate = 1;
        this.currentTime = 0;
        this.duration = 10;
        this.paused = true;
        this.onended = null;
        this.onerror = null;
        this.ontimeupdate = null;
        if (src) createdAudios.push(this);
      }
      canPlayType(type) {
        return type === 'audio/mpeg' ? 'probably' : '';
      }
      play() {
        this.paused = false;
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
      }
    };

    const cleanup = allopediaApi.mount(host);
    cleanups.push(cleanup);

    // Navigate deep into an article in Arabic with bilingual compare + studio MP3 playing
    const selectSetting = (setting, val) => {
      const el = host.querySelector(`[data-setting=${setting}]`);
      el.value = val;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    host.querySelector('[data-allopedia-category="maine"]').click();
    host.querySelector('[data-allopedia-article="american-lobster"]').click();
    host.querySelector('[data-term="0"]').click();
    selectSetting('lang', 'ar');
    host.querySelector('[data-setting="compare"]').click();
    expect(host.querySelector('[data-testid="allopedia-k3-article"]')).toBeTruthy();
    expect(host.querySelector('#allopedia-glossary').hidden).toBe(false);

    // Play bundled studio MP3
    host.querySelector('[data-do="read"]').click();
    const mp3 = createdAudios[0];
    expect(mp3.src).toBe('./allopedia_audio/american-lobster-ar.mp3');
    expect(mp3.paused).toBe(false);

    // Click #allopedia-next-student-btn
    const nextBtn = host.querySelector('#allopedia-next-student-btn');
    expect(nextBtn).not.toBeNull();
    expect(nextBtn.textContent).toContain(allopediaI18n.ar.nextStudent);
    nextBtn.click();

    expect(mp3.paused).toBe(true);
    expect(synthCancel).toHaveBeenCalled();
    expect(host.querySelector('[data-testid="allopedia-k3-root"]')).toBeTruthy();
    expect(host.querySelector('[data-setting="compare"]').checked).toBe(false);
    expect(scrollSpy).toHaveBeenCalledWith(0, 0);
    const status = host.querySelector('.ap-status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toBe(allopediaI18n.ar.nextStudentCleared);

    // Verify silent visual pacer timer stops cleanly on #allopedia-next-student-btn
    selectSetting('lang', 'en');
    host.querySelector('[data-allopedia-category="maine"]').click();
    host.querySelector('[data-allopedia-article="american-lobster"]').click();
    host.querySelector('[data-do="pace"]').click();
    expect(host.querySelector('.ap-word')).not.toBeNull();
    host.querySelector('#allopedia-next-student-btn').click();
    expect(host.querySelector('[data-testid="allopedia-k3-root"]')).toBeTruthy();
    expect(host.querySelector('.ap-status').textContent).toBe('Screen cleared for the next student.');
    vi.advanceTimersByTime(5000);
    expect(host.querySelector('.ap-word')).toBeNull();

    // Verify all 6 PPS languages localize #allopedia-next-student-btn and announcement
    for (const code of ['en', 'es', 'fr', 'pt', 'ar', 'so']) {
      selectSetting('lang', code);
      const btn = host.querySelector('#allopedia-next-student-btn');
      expect(btn.textContent).toContain(allopediaI18n[code].nextStudent);
      btn.click();
      expect(host.querySelector('.ap-status').textContent).toBe(allopediaI18n[code].nextStudentCleared);
    }
  });

  it('preserves strict CSP SHA-256 hashes, 0 external URLs, 0 storage writes, compact 1366x768 styles (>=44px K-3 targets), TEST_PREP_PAE_BUNDLE.librarySha256, and 3-way mirror parity', () => {
    // PAE CSP & privacy
    expect(paeHtml).toContain("default-src 'none'");
    expect(paeHtml).toContain("connect-src 'none'");
    expect(paeHtml).toContain("'sha256-" + sha256(paeStyle, 'base64') + "'");
    expect(paeHtml).toContain("'sha256-" + sha256(paeScript, 'base64') + "'");
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|<script[^>]+src=|\bfetch\(/i.test(paeHtml)).toBe(false);
    expect(/\beval\s*\(|\bFunction\s*\(/.test(paeScript)).toBe(false);
    expect(/https?:\/\//i.test(paeScript)).toBe(false);
    expect(paeStyle).toContain('.next-student-btn');

    // AlloPedia CSP, privacy, and >=44px touch targets
    expect(allopediaHtml).toContain("default-src 'none'");
    expect(allopediaHtml).toContain("connect-src 'none'");
    expect(allopediaHtml).toContain("script-src 'sha256-" + sha256(allopediaScript, 'base64') + "'");
    expect(allopediaHtml).toContain("style-src 'sha256-" + sha256(allopediaCss, 'base64') + "'");
    expect(/localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|\bfetch\(/i.test(allopediaScript)).toBe(false);
    expect(allopediaCss).toMatch(/\.ap-next-student[^}]*min-height:\s*46px/);

    // TEST_PREP_PAE_BUNDLE.librarySha256 matches rebuilt pae-library.html
    const hubModule = readFileSync(resolve(root, 'test_prep_hub_module.js'), 'utf8');
    const paeHash = sha256(paeHtml);
    expect(hubModule).toContain(`"librarySha256":"${paeHash}"`);

    // 3-way desktop mirrors match root byte-for-byte
    const mirrors = ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'];
    for (const file of ['pae-study.html', 'pae-library.html', 'test_prep_hub_module.js', 'allopedia-k3.html', 'allopedia_k3_articles.js']) {
      const rootBytes = readFileSync(resolve(root, file));
      for (const dir of mirrors) {
        const dest = resolve(root, dir, file);
        if (existsSync(resolve(root, dir))) {
          expect(readFileSync(dest).equals(rootBytes), `${dir}/${file}`).toBe(true);
        }
      }
    }
  });
});

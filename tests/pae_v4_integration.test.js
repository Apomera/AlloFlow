import { Blob } from 'node:buffer';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');

const page = readFileSync(resolve(root, 'pae-study.html'), 'utf8');
const studyHtmlSource = readFileSync(resolve(root, 'dev-tools/pae-study/study.html'), 'utf8');
const swSource = readFileSync(resolve(root, 'pae-offline-sw.js'), 'utf8');
const headersSource = readFileSync(resolve(root, '_headers'), 'utf8');
const ppsBundler = require(resolve(root, 'dev-tools/build_pps_district_bundle.cjs'));
const mmcReview = require(resolve(root, 'review_kits/pps-multilingual-audio-review.js'));

const data = JSON.parse(page.match(/<script id="pae-bank" type="application\/json">(.*?)<\/script>/)[1]);
const styleBody = page.match(/<style>([\s\S]*?)<\/style>/)[1];
const scriptBody = page.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];
const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);

const sessions = [];

function openV4({ url = 'http://localhost/pae-study.html', scores, beforeParse, html = page } = {}) {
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
  sessions.push(win);
  const $ = id => win.document.getElementById(id);
  return { win, $, click: id => $(id).click() };
}

function makeFakeResponse(body, { ok = true, status = 200, type = 'basic' } = {}) {
  const textVal = typeof body === 'string' ? body : JSON.stringify(body);
  const make = () => ({
    ok,
    status,
    type,
    async text() { return textVal; },
    async json() { return JSON.parse(textVal); },
    clone() { return make(); },
  });
  return make();
}

function createSwHarness({ origin = 'https://alloflow.example', basePath = '/pae-offline-sw.js', fetchImpl } = {}) {
  const listeners = new Map();
  const stores = new Map();
  const normKey = req => new URL(typeof req === 'string' ? req : req.url, origin + basePath).href;
  const makeCacheObj = map => ({
    async put(req, resp) { map.set(normKey(req), resp.clone()); },
    async match(req) {
      const hit = map.get(normKey(req));
      return hit ? hit.clone() : undefined;
    },
    async keys() { return Array.from(map.keys()).map(u => ({ url: u })); },
  });
  const caches = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      return makeCacheObj(stores.get(name));
    },
    async has(name) { return stores.has(name); },
    async keys() { return Array.from(stores.keys()); },
    async delete(name) { return stores.delete(name); },
  };
  const swFetch = vi.fn(fetchImpl);
  const swSelf = {
    location: new URL(origin + basePath),
    caches,
    fetch: swFetch,
    skipWaiting: vi.fn(() => Promise.resolve()),
    clients: { claim: vi.fn(() => Promise.resolve()), matchAll: vi.fn(async () => []) },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
  };
  swSelf.self = swSelf;
  const ctx = vm.createContext({ self: swSelf, URL, Set, Promise, Error, Object, Array, String, RegExp, JSON });
  vm.runInContext(swSource, ctx, { filename: 'pae-offline-sw.js' });

  async function dispatchMessage(dataObj) {
    const posted = [];
    const waits = [];
    const evt = {
      origin,
      data: dataObj,
      source: { url: origin + '/pae-study.html', postMessage: msg => posted.push(msg) },
      waitUntil: p => waits.push(Promise.resolve(p)),
    };
    for (const fn of listeners.get('message') || []) fn(evt);
    await Promise.all(waits);
    return posted;
  }

  function dispatchFetch(url, method = 'GET') {
    let responded = false;
    let responsePromise = null;
    const evt = {
      request: { url, method },
      respondWith(p) {
        responded = true;
        responsePromise = Promise.resolve(p);
      },
    };
    for (const fn of listeners.get('fetch') || []) fn(evt);
    return { responded, responsePromise };
  }

  return { stores, swFetch, dispatchMessage, dispatchFetch };
}

afterEach(() => {
  for (const win of sessions.splice(0)) win.close();
  vi.restoreAllMocks();
});

describe('PAE Learning Lab v4 — Full 6-Upgrade Integration Suite', () => {
  it('embeds all v4 data banks + mobile CSS + addon engine with exact CSP SHA-256 hashes, zero forbidden APIs, and 3-way mirror parity', () => {
    expect(page).toContain("default-src 'none'");
    expect(page).toContain("connect-src 'none'");
    expect(page).toContain("worker-src 'self'");
    expect(page).toContain(`style-src 'sha256-${sha256(styleBody, 'base64')}'`);
    expect(page).toContain(`script-src 'sha256-${sha256(scriptBody, 'base64')}'`);

    expect(/\sstyle\s*=/i.test(studyHtmlSource)).toBe(false);
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|<script[^>]+src=|\bfetch\(/i.test(page)).toBe(false);
    expect(/\beval\s*\(|\bFunction\s*\(|https?:\/\//i.test(scriptBody)).toBe(false);

    // Embedded v4 JSON banks
    expect(data.waitlistWelcome.order).toHaveLength(12);
    expect(data.waitlistWelcome.languages.ar.dir).toBe('rtl');
    expect(data.casasPractice.eflBands).toHaveLength(6);
    expect(data.casasPractice.forms.formA.items).toHaveLength(20);
    expect(data.casasPractice.forms.formB.items).toHaveLength(20);
    expect(data.hisetWorkforceTools.hisetFormulaSheet.sections).toHaveLength(5);
    expect(data.hisetWorkforceTools.timedCredentialExams.maineCna.items).toHaveLength(20);
    expect(data.hisetWorkforceTools.timedCredentialExams.maineCdl.items).toHaveLength(20);
    expect(data.prelitPhonics.translationLanguages.length).toBeGreaterThanOrEqual(11);
    expect(data.guidedPaths.order).toHaveLength(12);
    expect(data.guidedPaths.i18n.ar.dir).toBe('rtl');
    expect(data.guidedPaths.paths).toHaveLength(3);
    for (const gp of data.guidedPaths.paths) {
      expect(gp.lessons).toHaveLength(12);
      for (const l of gp.lessons) expect(l.steps).toHaveLength(4);
    }

    // Smartphone-first & Guided Stepper CSS embedded inside built <style>
    expect(styleBody).toContain('@media (max-width: 520px)');
    expect(styleBody).toContain('.pae-mobile-audio-bar');
    expect(styleBody).toContain('.pae-gp-shell');
    expect(styleBody).toContain('.pae-gp-rail');
    expect(styleBody).toContain('min-height: 48px');
    expect(scriptBody).toContain('PaeGuidedPaths');
    expect(/role="tab"[^>]*aria-pressed=/i.test(studyHtmlSource)).toBe(false);

    // TEST_PREP_PAE_BUNDLE pin + 3-way mirror parity
    const expectedHash = sha256(page);
    const hubMod = readFileSync(resolve(root, 'test_prep_hub_module.js'), 'utf8');
    expect(hubMod).toContain(`"sha256":"${expectedHash}"`);
    for (const rel of ['pae-study.html', 'pae-offline-sw.js', 'test_prep_hub_module.js', 'review_kits/pps-multilingual-audio-review.html', 'review_kits/pps-multilingual-audio-review.js']) {
      const rootBytes = readFileSync(resolve(root, rel));
      for (const dir of ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']) {
        const dest = resolve(root, dir, rel);
        if (existsSync(dest)) expect(readFileSync(dest).equals(rootBytes), `${dir}/${rel}`).toBe(true);
      }
    }
  });

  it('Upgrade #1: renders 12-Language Waitlist Welcome Card in Coach Mode with SVG QR, Arabic RTL zero-script printable HTML, and WhatsApp/SMS copy', async () => {
    const downloads = [];
    const copied = [];
    const { win, $, click } = openV4({
      url: 'http://localhost/pae-study.html#coach',
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:wl-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
        Object.defineProperty(w.navigator, 'clipboard', {
          configurable: true,
          value: { writeText: vi.fn(async txt => { copied.push(txt); }) },
        });
      },
    });

    expect(win.document.documentElement.dataset.paeMode).toBe('coach');
    expect($('waitlist-welcome-card')).not.toBeNull();
    expect($('waitlist-welcome-lang').options).toHaveLength(12);

    // Switch to Arabic (RTL)
    $('waitlist-welcome-lang').value = 'ar';
    $('waitlist-welcome-lang').dispatchEvent(new win.Event('change'));
    expect($('waitlist-welcome-preview').getAttribute('dir')).toBe('rtl');
    expect($('waitlist-welcome-url').textContent).toBe('pae-study.html?lang=ar#playlist=waitlist-esol-beg');
    expect($('waitlist-welcome-qr').querySelector('svg')).not.toBeNull();

    // Print 1-Page Welcome Packet (.html)
    click('waitlist-welcome-print');
    expect(downloads).toHaveLength(1);
    const html = await downloads[0].text();
    expect(html).toContain('lang="ar" dir="rtl"');
    expect(html).toContain("script-src 'none'");
    expect(/<script\b/i.test(html)).toBe(false);
    expect(html).toContain('<svg ');
    expect(html).toContain('pae-study.html?lang=ar#playlist=waitlist-esol-beg');
    expect(html).toContain('14 Locust');

    // Copy WhatsApp / SMS link
    click('waitlist-welcome-copy-sms');
    await vi.waitFor(() => expect(copied).toHaveLength(1));
    expect(copied[0]).toContain('pae-study.html?lang=ar#playlist=waitlist-esol-beg');
  });

  it('Upgrades #2 & #3: exposes Sticky Mobile Audio Bar on active playback and plays Pre-Lit 11-Language Spoken Glosses on Sight Words & Survival Signs with speech fallback', async () => {
    const createdAudios = [];
    let failMp3 = false;
    const speak = vi.fn();
    const voices = [
      { lang: 'en-US', localService: true },
      { lang: 'ar-SA', localService: true },
    ];

    const { win, $, click } = openV4({
      beforeParse(w) {
        w.speechSynthesis = { getVoices: () => voices, speak, cancel: vi.fn(), pause: vi.fn() };
        w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        w.Audio = class MockAudio {
          constructor(src) {
            this.src = src || '';
            this.playbackRate = 1;
            this.paused = true;
            if (src) createdAudios.push(this);
          }
          canPlayType(type) { return type === 'audio/mpeg' ? 'probably' : ''; }
          pause() { this.paused = true; }
          removeAttribute() {}
          play() {
            this.paused = false;
            return failMp3 ? Promise.reject(new Error('offline missing')) : Promise.resolve();
          }
        };
      },
    });

    // Sticky mobile audio bar starts hidden
    expect($('pae-mobile-audio-bar').hidden).toBe(true);

    click('studio-tab-esol');
    click('prelit-tab-sight');
    // 11 non-English languages + 'none' = 12 options
    expect($('prelit-gloss-lang').options).toHaveLength(12);

    // Switch to Swahili (new v4 lang) -> verify gloss appears on Sight Words and syncs to Signs
    $('prelit-gloss-lang').value = 'sw';
    $('prelit-gloss-lang').dispatchEvent(new win.Event('change'));
    expect($('prelit-signs-gloss-lang').value).toBe('sw');
    expect($('prelit-sight-grid').querySelector('[data-sight-id="prelit-sight-01"] .prelit-gloss').textContent).toBe('jina');

    const swSightBtn = $('prelit-sight-grid').querySelector('[data-prelit-gloss-lang="sw"][data-prelit-gloss-id="prelit-sight-01"]');
    expect(swSightBtn).not.toBeNull();
    expect(swSightBtn.textContent).toContain('🔊 Listen (Kiswahili)');
    swSightBtn.click();
    expect(createdAudios.at(-1).src).toBe('./pae_prelit_audio/sw/prelit-sight-01.mp3');

    // Sticky mobile audio bar becomes visible while playing and hides on Stop
    expect($('pae-mobile-audio-bar').hidden).toBe(false);
    const stopBtn = $('pae-mobile-audio-bar').querySelector('.pae-audio-stop-btn');
    expect(stopBtn).not.toBeNull();
    stopBtn.click();
    expect($('pae-mobile-audio-bar').hidden).toBe(true);

    // Switch to Arabic on Survival Signs -> RTL gloss + pae_prelit_audio/ar/prelit-sign-01.mp3 + speech fallback
    click('prelit-tab-signs');
    $('prelit-signs-gloss-lang').value = 'ar';
    $('prelit-signs-gloss-lang').dispatchEvent(new win.Event('change'));
    const signGloss = $('prelit-signs-grid').querySelector('[data-prelit-sign="prelit-sign-01"] .prelit-gloss');
    expect(signGloss.getAttribute('lang')).toBe('ar');
    expect(signGloss.getAttribute('dir')).toBe('rtl');

    failMp3 = true;
    const arSignBtn = $('prelit-signs-grid').querySelector('[data-prelit-gloss-lang="ar"][data-prelit-gloss-id="prelit-sign-01"]');
    arSignBtn.click();
    expect(createdAudios.at(-1).src).toBe('./pae_prelit_audio/ar/prelit-sign-01.mp3');
    await vi.waitFor(() => expect(speak).toHaveBeenCalledOnce());
    expect(speak.mock.calls[0][0].lang).toBe('ar-SA');
  });

  it('Upgrade #4: mounts Turn-by-Turn Voice Simulators (ESOL, NMRC, USCIS N-400) with blob revocation on Next Student, plus 24-sentence USCIS Dictation Pad', async () => {
    const revokedUrls = [];
    const createdAudios = [];
    const stopTrack = vi.fn();
    let activeRecorder;

    const { win, $, click } = openV4({
      beforeParse(w) {
        w.Blob = Blob;
        let blobSeq = 0;
        w.URL.createObjectURL = () => 'blob:voice-' + (++blobSeq);
        w.URL.revokeObjectURL = url => { revokedUrls.push(url); };
        w.Audio = class MockAudio {
          constructor(src) { this.src = src || ''; this.playbackRate = 1; if (src) createdAudios.push(this); }
          canPlayType(type) { return type === 'audio/mpeg' ? 'probably' : ''; }
          pause() {}
          removeAttribute() {}
          play() { return Promise.resolve(); }
        };
        Object.defineProperty(w.navigator, 'mediaDevices', {
          configurable: true,
          value: { getUserMedia: vi.fn(async () => ({ getTracks: () => [{ stop: stopTrack }] })) },
        });
        w.MediaRecorder = class MockRecorder {
          constructor() {
            this.state = 'inactive';
            this.mimeType = 'audio/webm';
            activeRecorder = this;
          }
          start() { this.state = 'recording'; }
          stop() {
            this.state = 'inactive';
            this.ondataavailable?.({ data: new Blob(['voice-bytes'], { type: 'audio/webm' }) });
            this.onstop?.();
          }
        };
      },
    });

    // All 3 voice simulators mounted
    expect($('rp-voice-sim-mount').querySelector('.pae-vs-shell')).not.toBeNull();
    expect($('nmrc-voice-sim-mount').querySelector('.pae-vs-shell')).not.toBeNull();
    expect($('n400-voice-sim-mount').querySelector('.pae-vs-shell')).not.toBeNull();

    // Record a reply in ESOL Roleplay Voice Simulator -> then click Next Student -> track stopped & blob revoked
    const micBtn = $('rp-voice-sim-mount').querySelector('.pae-vs-mic-btn');
    micBtn.click();
    await vi.waitFor(() => expect(activeRecorder?.state).toBe('recording'));
    micBtn.click();
    expect(stopTrack).toHaveBeenCalled();

    click('pae-next-student-btn');
    expect(revokedUrls).toContain('blob:voice-1');

    // USCIS 24-Sentence Writing Dictation Pad
    click('studio-tab-uscis');
    click('uscis-tab-writing');
    const dictMount = $('uscis-v4-dictation-mount');
    expect(dictMount.querySelector('select').options).toHaveLength(24);
    const firstSentence = data.uscisPrep.writingSentences[0].sentence;

    // Play triggers studio MP3
    dictMount.querySelector('button.primary').click();
    expect(createdAudios.at(-1).src).toBe('./pae_audio/uscis-write-' + data.uscisPrep.writingSentences[0].id + '.mp3');

    // Check exact match
    const dictInput = dictMount.querySelector('.pae-dict-input');
    dictInput.value = firstSentence;
    const checkBtn = Array.from(dictMount.querySelectorAll('button')).find(b => b.textContent === 'Check My Writing');
    checkBtn.click();
    expect(dictMount.querySelector('.pae-dict-score-line').textContent).toContain('Score: 100%');
    expect(dictMount.querySelector('.pae-dict-result').classList.contains('is-perfect')).toBe(true);
  });

  it('Upgrade #5: mounts CASAS STEPS & GOALS 2-Form Simulator in CASAS tab and jumps directly to the recommended cohort playlist', () => {
    const { $, click } = openV4();
    click('studio-tab-casas');
    const mount = $('casas-v4-sim-mount');
    expect(mount.querySelector('.pae-casas-shell')).not.toBeNull();
    expect(mount.querySelector('[data-casas-form="formA"]')).not.toBeNull();
    expect(mount.querySelector('[data-casas-form="formB"]')).not.toBeNull();

    // Switch to Form B, finish & score -> report card + 1-click playlist jump
    mount.querySelector('[data-casas-form="formB"]').click();
    const finishBtn = Array.from(mount.querySelectorAll('button')).find(b => b.textContent === 'Finish & Score Practice');
    finishBtn.click();

    expect(mount.querySelector('.pae-casas-report')).not.toBeNull();
    expect(mount.querySelector('.pae-casas-efl-level').textContent).toContain('NRS EFL');

    const jumpBtn = mount.querySelector('.pae-casas-jump-btn');
    expect(jumpBtn).not.toBeNull();
    jumpBtn.click();

    expect($('assigned-playlist-banner').hidden).toBe(false);
    expect($('assigned-playlist-code').textContent.length).toBeGreaterThan(2);
  });

  it('Upgrade #6: mounts HiSET Scientific Calculator + 5-Domain Formula Sheet and Maine CNA & CDL-B Timed Credential Exams', () => {
    const { $, click } = openV4();

    // 6A: HiSET Scientific Calculator + 5-Domain Formula Sheet
    click('studio-tab-hiset');
    const calcMount = $('hiset-v4-calc-mount');
    expect(calcMount.querySelector('.pae-calc-shell')).not.toBeNull();
    expect(calcMount.querySelectorAll('.pae-formula-card')).toHaveLength(5);

    const exprInput = calcMount.querySelector('.pae-calc-expr-input');
    exprInput.value = 'sqrt(81) + 2^3';
    calcMount.querySelector('[data-calc-key="EVAL"]').click();
    expect(calcMount.querySelector('.pae-calc-readout-val').textContent).toBe('17');

    // Rejects injection cleanly
    exprInput.value = 'alert(1)';
    calcMount.querySelector('[data-calc-key="EVAL"]').click();
    expect(calcMount.querySelector('.pae-calc-error').textContent).toContain('Unsupported');

    // 6B: Maine CNA & Maine CDL-B Timed Credential Exams
    click('studio-tab-career');
    expect($('cna-timed-exam-mount').hidden).toBe(false);
    expect($('cdl-timed-exam-mount').hidden).toBe(true);
    expect($('cna-timed-exam-mount').querySelectorAll('.pae-cred-pal-btn')).toHaveLength(20);
    expect($('cdl-timed-exam-mount').querySelectorAll('.pae-cred-pal-btn')).toHaveLength(20);

    // Switch to Maine CDL-B tab, flag Q1, submit -> readiness summary rendered
    click('v4-exam-tab-cdl');
    expect($('cdl-timed-exam-mount').hidden).toBe(false);
    expect($('cna-timed-exam-mount').hidden).toBe(true);
    $('cdl-timed-exam-mount').querySelector('.pae-cred-flag-btn').click();
    expect($('cdl-timed-exam-mount').querySelector('.pae-cred-flag-btn').getAttribute('aria-pressed')).toBe('true');

    const submitBtn = Array.from($('cdl-timed-exam-mount').querySelectorAll('button')).find(b => b.textContent === 'Submit Exam');
    submitBtn.click();
    expect($('cdl-timed-exam-mount').querySelector('.pae-cred-summary')).not.toBeNull();
  });

  it('registers pae_prelit_audio across _headers, PPS bundler, MMC 6th review bank, and pae-offline-sw.js (preserving default 239/239 English cache)', async () => {
    // 1. _headers immutable caching
    expect(headersSource).toMatch(/\/pae_prelit_audio\/\*\r?\n\s+Cache-Control:\s*public,\s*max-age=31536000,\s*immutable\r?\n\s+X-Content-Type-Options:\s*nosniff/);

    // 2. PPS district bundler registration + headersText
    expect(ppsBundler.PPS_AUDIO_DIRS.map(d => d.dir)).toContain('pae_prelit_audio');
    expect(ppsBundler.headersText(['packets.html'], ['pps-launch.html'])).toContain('/pae_prelit_audio/*');

    // 3. MMC Review Kit 6th bank (pae_prelit)
    expect(mmcReview.AUDIO_BANKS.map(b => b.id)).toContain('pae_prelit');
    const prelitClips = mmcReview.normalizeManifestClips('pae_prelit', {
      clips: {
        'ar/prelit-sight-01': { file: 'ar/prelit-sight-01.mp3', lang: 'ar', itemId: 'prelit-sight-01', text: 'الاسم', voice: 'Kore', bytes: 5200 },
      },
    });
    expect(prelitClips).toHaveLength(1);
    expect(prelitClips[0].audioSrc).toBe('../pae_prelit_audio/ar/prelit-sight-01.mp3');

    // 4. pae-offline-sw.js caches active home language pae_prelit_audio/<lang>/ without changing default English 239/239
    const manifestJson = JSON.parse(readFileSync(resolve(root, 'pae_audio/manifest.json'), 'utf8'));
    const prelitMiniManifest = {
      clips: {
        'ar/prelit-sight-01': { file: 'ar/prelit-sight-01.mp3' },
        'so/prelit-sight-01': { file: 'so/prelit-sight-01.mp3' },
      },
    };
    const harness = createSwHarness({
      fetchImpl: async req => {
        const url = typeof req === 'string' ? req : req.url;
        if (url.endsWith('pae_audio/manifest.json')) return makeFakeResponse(manifestJson);
        if (url.endsWith('pae_multilingual_audio/manifest.json')) return makeFakeResponse('', { ok: false, status: 404 });
        if (url.endsWith('pae_prelit_audio/manifest.json')) return makeFakeResponse(prelitMiniManifest);
        if (url.endsWith('pae-study.html')) return makeFakeResponse('<!doctype html>');
        return makeFakeResponse('MP3:' + url);
      },
    });

    // Default English -> exact 239/239
    const enMsgs = await harness.dispatchMessage({ type: 'CACHE_PAE_OFFLINE' });
    expect(enMsgs.at(-1)).toEqual({ type: 'PAE_OFFLINE_READY', cached: 239, total: 239 });
    expect(harness.stores.get('alloflow-pae-offline-v1').size).toBe(239);

    // Clear and cache with homeLang: 'ar' -> adds ONLY manifest + Arabic prelit clip (239 + 2 = 241), NOT Somali!
    await harness.dispatchMessage({ type: 'CLEAR_PAE_OFFLINE' });
    const arMsgs = await harness.dispatchMessage({ type: 'CACHE_PAE_OFFLINE', homeLang: 'ar' });
    expect(arMsgs.at(-1)).toEqual({ type: 'PAE_OFFLINE_READY', cached: 241, total: 241 });
    expect(harness.stores.get('alloflow-pae-offline-v1').size).toBe(241);

    // Cached Arabic prelit clip serves cache-first with zero extra network call
    harness.swFetch.mockClear();
    const hit = harness.dispatchFetch('https://alloflow.example/pae_prelit_audio/ar/prelit-sight-01.mp3');
    expect(hit.responded).toBe(true);
    expect(await (await hit.responsePromise).text()).toContain('MP3:./pae_prelit_audio/ar/prelit-sight-01.mp3');
    expect(harness.swFetch).not.toHaveBeenCalled();
  });

  it('PAE v4.1 Guided 3-Path Daily Learner Stepper: mounts on Learner Mode front, plays real studio audio + mobile bar, jumps to tabs, logs study minutes + TVM unit, prints zero-script slip, syncs Arabic RTL, handles #path= & #playlist=waitlist-esol-beg, and resets on Next Student', async () => {
    const createdAudios = [];
    const downloads = [];
    const { win, $, click } = openV4({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:gp-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
        w.Audio = class MockAudio {
          constructor(src) {
            this.src = src || '';
            this.playbackRate = 1;
            this.paused = true;
            if (src) createdAudios.push(this);
          }
          canPlayType(type) { return type === 'audio/mpeg' ? 'probably' : ''; }
          pause() { this.paused = true; }
          removeAttribute() {}
          play() {
            this.paused = false;
            return Promise.resolve();
          }
        };
      },
    });

    // Mounted right at the front of Learner Mode with 3 paths and 12 lessons
    const mount = $('pae-guided-paths-mount');
    expect(mount).not.toBeNull();
    expect(mount.querySelector('.pae-gp-shell')).not.toBeNull();
    expect(mount.querySelectorAll('.pae-gp-path-card')).toHaveLength(3);
    expect(mount.querySelectorAll('.pae-gp-day-btn')).toHaveLength(12);
    expect(mount.querySelector('.pae-gp-step-badge').textContent).toBe('Step 1 of 4');

    // WCAG 2.1 AA: zero aria-pressed attributes on any role="tab" element
    for (const tabEl of win.document.querySelectorAll('[role="tab"]')) {
      expect(tabEl.hasAttribute('aria-pressed')).toBe(false);
    }

    // Play English & native gloss audio -> real MP3 paths + sticky mobile audio bar visible
    mount.querySelector('.pae-gp-sight-card .pae-gp-listen-en').click();
    expect(createdAudios.at(-1).src).toMatch(/^\.\/pae_audio\/prelit-sight-\d+\.mp3$/);
    expect($('pae-mobile-audio-bar').hidden).toBe(false);

    mount.querySelector('.pae-gp-sight-card .pae-gp-listen-native').click();
    expect(createdAudios.at(-1).src).toMatch(/^\.\/pae_prelit_audio\/pt\/prelit-sight-\d+\.mp3$/);
    $('pae-mobile-audio-bar').querySelector('.pae-audio-stop-btn').click();
    expect($('pae-mobile-audio-bar').hidden).toBe(true);

    // Browse All 8 Studio Tabs expands/highlights the studio tab bar
    mount.querySelector('[data-gp-action="browse-all-tabs"]').click();
    expect($('studio-tabs').classList.contains('is-expanded-all')).toBe(true);

    // Step 1 -> Step 2 -> Step 3 -> Open Full Activity switches to tab-esol
    mount.querySelector('[data-gp-action="next-step"]').click();
    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-step-badge').textContent).toBe('Step 3 of 4');
    mount.querySelector('[data-gp-action="open-activity"]').click();
    expect($('tab-esol').hidden).toBe(false);

    // Return to Dashboard -> Step 4 -> Complete Lesson logs 15 minutes AND verifies TVM unit
    click('studio-tab-dashboard');
    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-step-badge').textContent).toBe('Step 4 of 4');
    mount.querySelector('[data-gp-action="complete-lesson"]').click();

    expect($('hours-total').textContent).toContain('15 min');
    const tvmCb = $('tvm-tbody').querySelector('[data-tvm-check="tvm-prelit-phonics"]');
    expect(tvmCb).not.toBeNull();
    expect(tvmCb.checked).toBe(true);
    expect(mount.querySelectorAll('.pae-gp-day-btn')[0].getAttribute('data-lesson-state')).toBe('completed');
    expect(mount.querySelectorAll('.pae-gp-day-btn')[1].getAttribute('data-lesson-state')).toBe('current');

    // Print Progress & TVM Slip downloads zero-script 1-page printable HTML
    mount.querySelector('[data-gp-action="print-slip"]').click();
    expect(downloads).toHaveLength(1);
    const slipHtml = await downloads[0].text();
    expect(slipHtml).toContain("script-src 'none'");
    expect(/<script\b/i.test(slipHtml)).toBe(false);
    expect(slipHtml).toContain('14 Locust St');
    expect(slipHtml).toContain('tvm-prelit-phonics');

    // Language switch syncs Arabic RTL cleanly
    $('ui-lang').value = 'ar';
    $('ui-lang').dispatchEvent(new win.Event('change'));
    expect(mount.querySelector('.pae-gp-shell').getAttribute('dir')).toBe('rtl');
    expect(mount.querySelector('.pae-gp-shell').getAttribute('lang')).toBe('ar');

    // Next Student wipes guided progress, study hours, and TVM overrides
    click('pae-next-student-btn');
    expect(mount.querySelectorAll('[data-lesson-state="completed"]')).toHaveLength(0);
    expect(mount.querySelectorAll('.pae-gp-day-btn')[0].getAttribute('data-lesson-state')).toBe('current');
    expect($('hours-total').textContent).toContain('0 min');
    expect($('tvm-tbody').querySelector('[data-tvm-check="tvm-prelit-phonics"]').checked).toBe(false);

    // Deep-link #path=citizenship-driving selects Path 3
    const pathDeep = openV4({ url: 'http://localhost/pae-study.html#path=citizenship-driving' });
    const path3Btn = pathDeep.$('pae-guided-paths-mount').querySelector('[data-gp-path-id="citizenship-driving"]');
    expect(path3Btn.getAttribute('aria-pressed')).toBe('true');
    expect(pathDeep.$('tab-dashboard').hidden).toBe(false);

    // Deep-link #playlist=waitlist-esol-beg auto-selects newcomer-starter alongside waitlist banner
    const wlDeep = openV4({ url: 'http://localhost/pae-study.html?lang=ar#playlist=waitlist-esol-beg' });
    expect(wlDeep.$('assigned-playlist-banner').hidden).toBe(false);
    expect(wlDeep.$('pae-guided-paths-mount').querySelector('[data-gp-path-id="newcomer-starter"]').getAttribute('aria-pressed')).toBe('true');
    expect(wlDeep.$('pae-guided-paths-mount').querySelector('.pae-gp-shell').getAttribute('dir')).toBe('rtl');
  });
});

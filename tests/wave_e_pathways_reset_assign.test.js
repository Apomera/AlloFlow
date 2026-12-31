import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import { Blob } from 'node:buffer';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

const UNSAFE_SINK_RE = /\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\s*\(|new\s+Function)/;
const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

function checkStrictCspAndNoInline(html, expected) {
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  try {
    expect(doc.querySelectorAll('script:not([src])')).toHaveLength(0);
    expect(doc.querySelectorAll('style')).toHaveLength(0);
    expect(doc.querySelectorAll('[style], [onclick], [onchange], [oninput]')).toHaveLength(0);
    const scripts = doc.querySelectorAll('script[src]');
    const styles = doc.querySelectorAll('link[rel="stylesheet"]');
    const icons = doc.querySelectorAll('link[rel="icon"]');
    expect(scripts).toHaveLength(expected.scripts);
    expect(styles).toHaveLength(expected.styles);
    expect(1 + icons.length + styles.length + scripts.length).toBe(expected.totalFiles);
    if (expected.fileCountWord) {
      expect(doc.getElementById('file-count')?.textContent?.trim()).toBe(expected.fileCountWord);
    }
  } finally {
    dom.window.close();
  }
}

function bootReadingPathway(hash = '') {
  const html = read('packets-pathway.html');
  const copied = [];
  let speechCancelled = 0;
  const dom = new JSDOM(html, {
    url: 'https://packets.test/packets-pathway.html' + hash,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    beforeParse(w) {
      w.HTMLElement.prototype.scrollIntoView = () => {};
      w.speechSynthesis = {
        cancel() { speechCancelled += 1; },
        speak() {},
        getVoices() { return []; },
      };
      Object.defineProperty(w.navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText(text) {
            copied.push(String(text));
            return Promise.resolve();
          },
        },
      });
    },
  });
  openWindows.push(dom.window);
  const w = dom.window;
  const doc = w.document;
  for (const sc of doc.querySelectorAll('script[src]')) {
    w.eval(read(sc.getAttribute('src')));
  }
  doc.dispatchEvent(new w.Event('DOMContentLoaded'));
  return { w, doc, copied, getSpeechCancelled: () => speechCancelled };
}

async function bootMathPathway(hash = '') {
  const html = read('packets-math-pathway.html');
  const copied = [];
  let speechCancelled = 0;
  const dom = new JSDOM(html, {
    url: 'https://packets.test/packets-math-pathway.html' + hash,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    beforeParse(w) {
      w.HTMLElement.prototype.scrollIntoView = () => {};
      w.speechSynthesis = {
        cancel() { speechCancelled += 1; },
        speak() {},
        getVoices() { return []; },
      };
      Object.defineProperty(w.navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText(text) {
            copied.push(String(text));
            return Promise.resolve();
          },
        },
      });
    },
  });
  openWindows.push(dom.window);
  const w = dom.window;
  Object.assign(w, { Blob, TextDecoder, TextEncoder, scrollTo() {}, print() {} });
  Object.defineProperty(w, 'crypto', { value: webcrypto });
  w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  w.fetch = async () => { throw new Error('Network disabled'); };
  const doc = w.document;
  for (const sc of doc.querySelectorAll('script[src]')) {
    w.eval(read(sc.getAttribute('src').split('?')[0]));
  }
  await new Promise((r) => setTimeout(r, 0));
  return { w, doc, copied, getSpeechCancelled: () => speechCancelled };
}

function bootCbmDom() {
  const html = read('packets-literacy-cbm.html');
  const createdUrls = [];
  const revokedUrls = [];
  let stoppedTracks = 0;
  let speechCancelled = 0;
  const dom = new JSDOM(html, {
    url: 'https://packets.test/packets-literacy-cbm.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    beforeParse(w) {
      w.speechSynthesis = {
        cancel() { speechCancelled += 1; },
        speak() {},
        getVoices() { return []; },
      };
      w.Blob = class FakeBlob {
        constructor(parts, opts) {
          this.parts = parts;
          this.type = opts && opts.type ? opts.type : '';
          this.size = parts.reduce((acc, p) => acc + String(p || '').length, 0);
        }
      };
      w.URL.createObjectURL = (blob) => {
        const u = 'blob:cbm-wave-e-' + (createdUrls.length + 1);
        createdUrls.push({ url: u, blob });
        return u;
      };
      w.URL.revokeObjectURL = (u) => {
        revokedUrls.push(u);
      };
      Object.defineProperty(w.navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: () => Promise.resolve({
            getTracks: () => [{
              stop() { stoppedTracks += 1; },
            }],
          }),
        },
      });
      w.MediaRecorder = class FakeMediaRecorder {
        static isTypeSupported() { return true; }
        constructor(stream, opts) {
          this.stream = stream;
          this.mimeType = (opts && opts.mimeType) || 'audio/webm';
          this.state = 'inactive';
          this.ondataavailable = null;
          this.onstop = null;
          this.onerror = null;
        }
        start() {
          this.state = 'recording';
          if (typeof this.ondataavailable === 'function') {
            this.ondataavailable({ data: { size: 256, chunk: 'pcm' } });
          }
        }
        stop() {
          if (this.state === 'inactive') return;
          this.state = 'inactive';
          if (typeof this.onstop === 'function') this.onstop();
        }
      };
      w.HTMLMediaElement.prototype.pause = () => {};
      w.HTMLMediaElement.prototype.load = () => {};
    },
  });
  openWindows.push(dom.window);
  const w = dom.window;
  const doc = w.document;
  for (const sc of doc.querySelectorAll('script[src]')) {
    w.eval(read(sc.getAttribute('src')));
  }
  return {
    w,
    doc,
    createdUrls,
    revokedUrls,
    getStoppedTracks: () => stoppedTracks,
    getSpeechCancelled: () => speechCancelled,
  };
}

function bootStemLab(hash = '') {
  const html = read('packets-stem-lab.html');
  const copied = [];
  const dom = new JSDOM(html, {
    url: 'https://packets.test/packets-stem-lab.html' + hash,
    runScripts: 'outside-only',
    beforeParse(w) {
      Object.defineProperty(w.navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText(text) {
            copied.push(String(text));
            return Promise.resolve();
          },
        },
      });
    },
  });
  openWindows.push(dom.window);
  const w = dom.window;
  const doc = w.document;
  for (const s of [
    'packets_studio_helpers.js',
    'packets_teacher_drafts.js',
    'word_sounds_take_home_loader.js',
    'packet_stem_lab_builder.js',
    'packets_stem_exploration_sheets.js',
    'packets_station_bilingual.js',
    'packets_qr_crypto.js',
    'packets_verify_core.js',
    'packets-stem-lab.js',
  ]) {
    vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  doc.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, doc, copied };
}

function verifyVectorQrSvg(svgEl) {
  expect(svgEl).toBeTruthy();
  expect(svgEl.tagName.toLowerCase()).toBe('svg');
  expect(svgEl.namespaceURI).toBe('http://www.w3.org/2000/svg');
  expect(svgEl.getAttribute('style')).toBeNull();
  expect(svgEl.querySelectorAll('[style]')).toHaveLength(0);
  expect(svgEl.getAttribute('viewBox')).toMatch(/^0 0 \d+ \d+$/);
  expect(Number(svgEl.getAttribute('data-qr-version'))).toBeGreaterThanOrEqual(1);
  expect(Number(svgEl.getAttribute('data-qr-size'))).toBeGreaterThanOrEqual(21);
  const rect = svgEl.querySelector('rect');
  const pathNode = svgEl.querySelector('path');
  expect(rect).toBeTruthy();
  expect(pathNode).toBeTruthy();
  expect(pathNode.getAttribute('d').length).toBeGreaterThan(80);
}

describe('Wave E — Strict CSP, Exact File Counts & Mirror Parity', () => {
  it('preserves strict CSP, zero unsafe sinks, exact script counts, and byte-identical mirrors across all 4 tools', () => {
    checkStrictCspAndNoInline(read('packets-pathway.html'), { scripts: 28, styles: 3, totalFiles: 33, fileCountWord: 'thirty-three' });
    checkStrictCspAndNoInline(read('packets-math-pathway.html'), { scripts: 13, styles: 4, totalFiles: 19, fileCountWord: 'nineteen' });
    checkStrictCspAndNoInline(read('packets-literacy-cbm.html'), { scripts: 11, styles: 2, totalFiles: 15 });
    checkStrictCspAndNoInline(read('packets-stem-lab.html'), { scripts: 12, styles: 3, totalFiles: 17, fileCountWord: 'seventeen' });

    expect(read('packets-literacy-cbm.html')).not.toMatch(/https?:\/\//i);
    expect(read('packets-pathway.js')).not.toMatch(UNSAFE_SINK_RE);
    expect(read('packets-math-pathway.js').replace(/\/\/[^\n]*/g, '')).not.toMatch(UNSAFE_SINK_RE);
    expect(read('packets-literacy-cbm.js')).not.toMatch(UNSAFE_SINK_RE);
    expect(read('packets-literacy-cbm.js')).not.toMatch(BRITISH);
    expect(read('packets-stem-lab.js')).not.toMatch(UNSAFE_SINK_RE);

    const mirrored = [
      'packets-pathway.html',
      'packets-pathway.js',
      'packets-pathway.css',
      'packets-math-pathway.html',
      'packets-math-pathway.js',
      'packets-literacy-cbm.html',
      'packets-literacy-cbm.js',
      'packets-stem-lab.html',
      'packets-stem-lab.js',
      'packets-stem-lab.css',
    ];
    for (const file of mirrored) {
      const rootBuf = readFileSync(path.join(ROOT, file));
      const pubPath = path.join(ROOT, 'desktop', 'web-app', 'public', file);
      expect(existsSync(pubPath), `${pubPath} exists`).toBe(true);
      expect(readFileSync(pubPath).equals(rootBuf), `${file} matches public mirror`).toBe(true);
    }
  });
});

describe('Wave E — 1-Click "Next Student (Clear Screen)" Shared-Chromebook Reset', () => {
  it('packets-pathway (#pw-next-student-btn): stops speech, clears learner state, returns to Student Practice mode, and announces politely', () => {
    const { doc, getSpeechCancelled } = bootReadingPathway('#step=12');
    const nextBtn = doc.getElementById('pw-next-student-btn');
    expect(nextBtn).toBeTruthy();

    doc.getElementById('pw-mode-teacher').click();
    expect(doc.getElementById('main').getAttribute('data-pw-mode')).toBe('teacher');
    doc.getElementById('pw-open-minilessons').click();
    expect(doc.getElementById('pw-minilessons-drawer').hidden).toBe(false);
    const codeInput = doc.getElementById('pw-learner-code');
    codeInput.value = 'RiverFox9';
    codeInput.dispatchEvent(new doc.defaultView.Event('change', { bubbles: true }));

    nextBtn.click();

    expect(getSpeechCancelled()).toBeGreaterThanOrEqual(1);
    expect(doc.getElementById('main').getAttribute('data-pw-mode')).toBe('student');
    expect(doc.getElementById('pw-learner-code').value).toBe('Reader1');
    expect(doc.getElementById('pw-minilessons-drawer').hidden).toBe(true);
    const live = doc.getElementById('pw-reset-status');
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(live.textContent).toMatch(/next student/i);
  });

  it('packets-math-pathway (#mpw-next-student-btn): stops speech, clears plotted SVG points, revealed hints, scratchpad & teacher mode, and announces politely', async () => {
    const { w, doc, getSpeechCancelled } = await bootMathPathway('#student=PineHawk4&hs=1&domain=hs_slope_linear_graphing');
    const nextBtn = doc.getElementById('mpw-next-student-btn');
    expect(nextBtn).toBeTruthy();
    expect(doc.getElementById('mpw-learner-code').value).toBe('PineHawk4');

    // Switch to Teacher mode, reveal hints, plot points on SVG, write in scratchpad
    doc.getElementById('mpw-mode-teacher').click();
    expect(doc.getElementById('main').getAttribute('data-mpw-mode')).toBe('teacher');
    doc.getElementById('mpw-scratchpad-input').value = 'm = 2/3';
    doc.getElementById('mpw-hs-hint-stage-1').click();
    doc.getElementById('mpw-hs-hint-stage-2').click();
    expect(doc.getElementById('mpw-hs-hint-stage-1').getAttribute('aria-expanded')).toBe('true');
    expect(doc.getElementById('mpw-hs-hint-panel-1').hidden).toBe(false);

    // Plot two points via keyboard Arrow + Enter on the SVG plotter
    const svgPlot = doc.querySelector('[data-mpw-plotter-svg="coordinate"]');
    expect(svgPlot).toBeTruthy();
    svgPlot.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    svgPlot.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    svgPlot.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    svgPlot.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(doc.querySelectorAll('[data-mpw-student-point]').length).toBe(2);
    expect(doc.querySelector('[data-mpw-student-line="true"]')).toBeTruthy();

    nextBtn.click();

    expect(getSpeechCancelled()).toBeGreaterThanOrEqual(1);
    expect(doc.getElementById('main').getAttribute('data-mpw-mode')).toBe('student');
    expect(doc.getElementById('mpw-learner-code').value).toBe('MathExplorer1');
    expect(doc.getElementById('mpw-scratchpad-input').value).toBe('');
    expect(doc.getElementById('mpw-hs-hint-stage-1').getAttribute('aria-expanded')).toBe('false');
    expect(doc.getElementById('mpw-hs-hint-panel-1').hidden).toBe(true);
    expect(doc.querySelectorAll('[data-mpw-student-point]')).toHaveLength(0);
    expect(doc.querySelector('[data-mpw-student-line="true"]')).toBeNull();
    const live = doc.getElementById('mpw-reset-status');
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(live.textContent).toMatch(/next student/i);
  });

  it('packets-literacy-cbm (#cbm-next-student-btn): stops speech, calls MediaRecorder track.stop() + URL.revokeObjectURL, resets WCPM timer, miscues, and learner fields', async () => {
    const ctx = bootCbmDom();
    const { w, doc } = ctx;
    const nextBtn = doc.getElementById('cbm-next-student-btn');
    expect(nextBtn).toBeTruthy();

    // Arm mic, start timer, pause to create in-memory blob, tap miscues, enter student code
    const mic = doc.getElementById('f-lit-record-mic');
    mic.checked = true;
    mic.dispatchEvent(new w.Event('change', { bubbles: true }));
    doc.getElementById('lit-cbm-timer-start').click();
    await new Promise((r) => setTimeout(r, 10));
    expect(w.AlloLitCbmRecorder.getState().recording).toBe(true);
    doc.getElementById('lit-cbm-timer-pause').click();
    expect(w.AlloLitCbmRecorder.getState().hasBlobUrl).toBe(true);

    const firstWordBtn = doc.querySelector('#lit-cbm-live-grid button[data-lit-idx="0"]');
    firstWordBtn.click();
    expect(firstWordBtn.getAttribute('aria-pressed')).toBe('true');
    doc.getElementById('f-lit-learner').value = 'CedarOwl3';

    const tracksBefore = ctx.getStoppedTracks();
    // Start a second active recording so Next Student also stops active stream tracks directly
    doc.getElementById('lit-cbm-rec-again').click();
    await new Promise((r) => setTimeout(r, 10));
    expect(w.AlloLitCbmRecorder.getState().recording).toBe(true);

    nextBtn.click();

    expect(ctx.getSpeechCancelled()).toBeGreaterThanOrEqual(1);
    expect(ctx.getStoppedTracks()).toBeGreaterThan(tracksBefore);
    expect(ctx.revokedUrls.length).toBeGreaterThanOrEqual(1);
    expect(w.AlloLitCbmRecorder.getState().recording).toBe(false);
    expect(w.AlloLitCbmRecorder.getState().hasBlobUrl).toBe(false);
    expect(doc.getElementById('lit-cbm-timer-display').getAttribute('data-timer-state')).toBe('ready');
    expect(doc.getElementById('lit-cbm-timer-display').textContent.trim()).toBe('01:00');
    expect(doc.querySelector('#lit-cbm-live-grid button[data-lit-idx="0"]').getAttribute('aria-pressed')).toBe('false');
    expect(doc.getElementById('f-lit-learner').value).toBe('');
    expect(doc.getElementById('f-lit-errors').value).toBe('0');
    const live = doc.getElementById('cbm-reset-status');
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(live.textContent).toMatch(/next student/i);
  });
});

describe('Wave E — Closed-Loop #std=<CODE> Reteach Receivers (initial load & hashchange)', () => {
  it('packets-math-pathway: maps CCSS/SAT & elementary K-5 standards on initial load and hashchange with dismissible #mpw-reteach-banner', async () => {
    const { w, doc } = await bootMathPathway('#std=HSA-REI.B.4');
    const banner = doc.getElementById('mpw-reteach-banner');
    expect(banner.hidden).toBe(false);
    expect(banner.textContent).toContain('Reteach Mode: HSA-REI.B.4');
    expect(banner.getAttribute('data-reteach-step')).toBe('17');

    const cases = [
      ['6.NS.B.3', [11, 12, 13]],
      ['6.RP.A.1', [11, 12, 13]],
      ['7.RP.A.2', [11, 12, 13]],
      ['6.EE.B.7', [14]],
      ['7.EE.A.1', [14]],
      ['8.EE.C.7', [14]],
      ['HSA-REI.C.6', [15, 16, 17]],
      ['HSG-SRT.C.8', [18]],
      ['HSS-ID.A.2', [19]],
      ['SAT-MATH.HOA', [20]],
      ['K.CC.A.1', [1]],
      ['3.OA.A.1', [5]],
      ['4.NF.A.1', [7]],
      ['5.OA.A.1', [10]],
    ];
    for (const [code, allowedSteps] of cases) {
      w.location.hash = '#std=' + encodeURIComponent(code);
      w.dispatchEvent(new w.HashChangeEvent('hashchange'));
      expect(banner.hidden, code).toBe(false);
      expect(banner.textContent, code).toContain('Reteach Mode: ' + code);
      expect(allowedSteps, `${code} -> step ${banner.getAttribute('data-reteach-step')}`).toContain(Number(banner.getAttribute('data-reteach-step')));
    }

    doc.getElementById('mpw-reteach-dismiss').click();
    expect(banner.hidden).toBe(true);
  });

  it('packets-pathway: maps RL, RI, RF, L., W. standards to matching PowerUp strand / mini-lesson on load & hashchange with #pw-reteach-banner', () => {
    const { w, doc } = bootReadingPathway('#std=RL.6.1');
    const banner = doc.getElementById('pw-reteach-banner');
    expect(banner.hidden).toBe(false);
    expect(banner.textContent).toContain('Reteach Mode: RL.6.1');
    expect(banner.getAttribute('data-reteach-strand')).toBe('comprehension');
    expect(banner.getAttribute('data-reteach-lesson')).toBe('ml_14_inference_text_clues');

    const checks = [
      ['RI.8.2', 'comprehension', 'ml_13_main_idea_evidence'],
      ['RF.1.3', 'phonics', 'ml_02_short_long_vowels_digraphs'],
      ['L.8.4.B', 'structural', 'ml_08_latin_greek_roots'],
      ['W.7.1', 'comprehension', 'ml_15_author_purpose_counterclaim'],
    ];
    for (const [code, strand, lessonId] of checks) {
      w.location.hash = '#std=' + encodeURIComponent(code);
      w.dispatchEvent(new w.HashChangeEvent('hashchange'));
      expect(banner.hidden, code).toBe(false);
      expect(banner.textContent, code).toContain('Reteach Mode: ' + code);
      expect(banner.getAttribute('data-reteach-strand'), code).toBe(strand);
      expect(banner.getAttribute('data-reteach-lesson'), code).toBe(lessonId);
    }

    doc.getElementById('pw-reteach-open-lesson').click();
    expect(doc.getElementById('main').getAttribute('data-pw-mode')).toBe('teacher');
    expect(doc.getElementById('pw-minilessons-drawer').hidden).toBe(false);

    doc.getElementById('pw-reteach-dismiss').click();
    expect(banner.hidden).toBe(true);
  });

  it('packets-stem-lab: filters 56 NGSS Exploration Sheets & 6 Maine cases on initial load & hashchange with #stem-reteach-banner', () => {
    const { w, doc } = bootStemLab('#std=MS-PS');
    const banner = doc.getElementById('stem-reteach-banner');
    expect(banner.hidden).toBe(false);
    expect(banner.textContent).toContain('Reteach Mode: MS-PS');
    const msPsSheets = doc.querySelectorAll('#ex-sheet-card-grid button[data-ex-sheet-id]');
    expect(msPsSheets.length).toBeGreaterThan(0);
    expect(msPsSheets.length).toBeLessThan(56);

    w.location.hash = '#std=HS-LS';
    w.dispatchEvent(new w.HashChangeEvent('hashchange'));
    expect(banner.textContent).toContain('Reteach Mode: HS-LS');
    expect(doc.querySelectorAll('#ex-sheet-card-grid button[data-ex-sheet-id]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#case-card-grid button[data-case-id]').length).toBe(1);

    w.location.hash = '#std=3-ESS';
    w.dispatchEvent(new w.HashChangeEvent('hashchange'));
    expect(banner.textContent).toContain('Reteach Mode: 3-ESS');
    expect(doc.querySelectorAll('#ex-sheet-card-grid button[data-ex-sheet-id]').length).toBe(1);

    // 5-PS gracefully falls back to matching Grades 3-5 Physical Science sheets
    w.location.hash = '#std=5-PS';
    w.dispatchEvent(new w.HashChangeEvent('hashchange'));
    expect(banner.textContent).toContain('Reteach Mode: 5-PS');
    expect(doc.querySelectorAll('#ex-sheet-card-grid button[data-ex-sheet-id]').length).toBeGreaterThan(0);

    // Dismiss restores full 60 sheets (56 original + 4 Wave 25) + 6 cases
    doc.getElementById('stem-reteach-dismiss').click();
    expect(banner.hidden).toBe(true);
    expect(doc.querySelectorAll('#ex-sheet-card-grid button[data-ex-sheet-id]')).toHaveLength(60);
    expect(doc.querySelectorAll('#case-card-grid button[data-case-id]')).toHaveLength(6);
  });
});

describe('Wave E — 1-Click "Assign to Class" (Copy Link + Fullscreen Offline Vector SVG QR + Google Classroom Blurb)', () => {
  it('packets-pathway: opens Assign/QR modal with offline vector SVG QR, copies link & Classroom blurb, and toggles fullscreen', async () => {
    const { w, doc, copied } = bootReadingPathway('#step=11');
    doc.getElementById('pw-assign-qr-btn').click();
    const modal = doc.getElementById('pw-assign-modal');
    expect(modal.hidden).toBe(false);
    verifyVectorQrSvg(doc.querySelector('#pw-assign-qr-host svg'));

    doc.getElementById('pw-assign-copy-link').click();
    await new Promise((r) => setTimeout(r, 0));
    expect(copied[0]).toContain('packets-pathway.html#step=11&zen=1');

    const fsBtn = doc.getElementById('pw-assign-fullscreen-qr');
    fsBtn.click();
    expect(modal.classList.contains('is-qr-fullscreen')).toBe(true);
    expect(fsBtn.getAttribute('aria-pressed')).toBe('true');

    doc.getElementById('pw-assign-copy-classroom').click();
    await new Promise((r) => setTimeout(r, 0));
    expect(copied[1]).toContain('Guided Reading Pathway');
    expect(copied[1]).toContain('packets-pathway.html#step=11&zen=1');

    // Escape exits fullscreen first, second Escape closes modal
    doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(modal.classList.contains('is-qr-fullscreen')).toBe(false);
    expect(modal.hidden).toBe(false);
    doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(modal.hidden).toBe(true);
  });

  it('packets-math-pathway: opens Assign/QR modal with offline vector SVG QR, copies link & Classroom blurb, and toggles fullscreen', async () => {
    const { w, doc, copied } = await bootMathPathway('#hs=1&domain=hs_slope_linear_graphing');
    doc.getElementById('mpw-assign-qr-btn').click();
    const modal = doc.getElementById('mpw-assign-modal');
    expect(modal.hidden).toBe(false);
    verifyVectorQrSvg(doc.querySelector('#mpw-assign-qr-host svg'));

    doc.getElementById('mpw-assign-copy-link').click();
    await new Promise((r) => setTimeout(r, 0));
    expect(copied[0]).toContain('packets-math-pathway.html#step=14&zen=1&hs=1&domain=hs_slope_linear_graphing');

    const fsBtn = doc.getElementById('mpw-assign-fullscreen-qr');
    fsBtn.click();
    expect(modal.classList.contains('is-qr-fullscreen')).toBe(true);
    expect(fsBtn.getAttribute('aria-pressed')).toBe('true');

    doc.getElementById('mpw-assign-copy-classroom').click();
    await new Promise((r) => setTimeout(r, 0));
    expect(copied[1]).toContain('Guided Math Pathway');
    expect(copied[1]).toContain('packets-math-pathway.html#step=14');

    doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(modal.classList.contains('is-qr-fullscreen')).toBe(false);
    doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(modal.hidden).toBe(true);
  });

  it('packets-stem-lab: opens Assign/QR modal with offline vector SVG QR, copies link & Classroom blurb, and toggles fullscreen', async () => {
    const { w, doc, copied } = bootStemLab('#std=MS-PS');
    doc.getElementById('stem-assign-qr-btn').click();
    const modal = doc.getElementById('stem-assign-modal');
    expect(modal.hidden).toBe(false);
    verifyVectorQrSvg(doc.querySelector('#stem-assign-qr-host svg'));

    doc.getElementById('stem-assign-copy-link').click();
    await new Promise((r) => setTimeout(r, 0));
    expect(copied[0]).toContain('packets-stem-lab.html#std=MS-PS');

    const fsBtn = doc.getElementById('stem-assign-fullscreen-qr');
    fsBtn.click();
    expect(modal.classList.contains('is-qr-fullscreen')).toBe(true);
    expect(fsBtn.getAttribute('aria-pressed')).toBe('true');

    doc.getElementById('stem-assign-copy-classroom').click();
    await new Promise((r) => setTimeout(r, 0));
    expect(copied[1]).toContain('STEM Inquiry Practice');
    expect(copied[1]).toContain('packets-stem-lab.html#std=MS-PS');

    doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(modal.classList.contains('is-qr-fullscreen')).toBe(false);
    doc.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(modal.hidden).toBe(true);
  });
});

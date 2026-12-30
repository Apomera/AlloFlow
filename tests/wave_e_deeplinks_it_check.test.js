import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const ROOT = process.cwd();
const HTML_PATH = resolve(ROOT, 'pps-launch.html');
const JS_PATH = resolve(ROOT, 'pps-launch.js');
const ANTI_PATH = resolve(ROOT, 'AlloFlowANTI.txt');
const APP_JSX_PATH = resolve(ROOT, 'desktop', 'web-app', 'src', 'App.jsx');

const htmlRaw = readFileSync(HTML_PATH, 'utf8');
const antiRaw = readFileSync(ANTI_PATH, 'utf8');
const appJsxRaw = readFileSync(APP_JSX_PATH, 'utf8');

let launcher;
let axe;
let activeController = null;

const AXE_OPTS = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  rules: {
    'color-contrast': { enabled: false }
  }
};

beforeAll(() => {
  launcher = require2(JS_PATH);
  axe = require2('axe-core');
});

afterEach(() => {
  if (activeController && typeof activeController.destroy === 'function') {
    activeController.destroy();
    activeController = null;
  }
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.lang = 'en';
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  try {
    window.history.replaceState(null, '', '/pps-launch.html');
  } catch (_) {}
  vi.restoreAllMocks();
});

function mountLauncherDom() {
  const parsed = new DOMParser().parseFromString(htmlRaw, 'text/html');
  document.documentElement.lang = parsed.documentElement.lang || 'en';
  document.head.innerHTML = '';
  const metaCsp = parsed.querySelector('meta[http-equiv="Content-Security-Policy"]');
  if (metaCsp) {
    document.head.appendChild(document.importNode(metaCsp, true));
  }
  const titleEl = document.createElement('title');
  titleEl.textContent = parsed.title;
  document.head.appendChild(titleEl);
  document.body.innerHTML = parsed.body.innerHTML;
  activeController = launcher.initLauncher(document, window);
  return activeController;
}

describe('Wave E 0-click ?launch= deep-links in AlloFlowANTI.txt & desktop/web-app/src/App.jsx', () => {
  it('defines identical allowlisted ?launch= deep-link reader, effect, role-scope guard, and PPS return pill in both host files', () => {
    const requiredSnippets = [
      'const _ALLO_PPS_LAUNCH_TARGETS = Object.freeze({',
      "'typing': 'typing',",
      "'educator-hub': 'educator-hub',",
      "'family-survey': 'family-survey',",
      "'symbol-studio': 'symbol-studio',",
      "'word-sounds': 'word-sounds',",
      'const _alloReadPpsLaunchTarget = () => {',
      "let raw = params.get('launch');",
      "const [ppsLaunchTarget] = useState(() => _alloReadPpsLaunchTarget());",
      "const teacherOnlyTarget = ppsLaunchTarget === 'educator-hub' || ppsLaunchTarget === 'family-survey';",
      'if (teacherOnlyTarget && (isStudentEntry || isStudentLinkMode || !isTeacherMode)) {',
      "_alloRequestStemPlugin('typingPractice');",
      "setStemLabTool('typingPractice');",
      'setShowEducatorHub(true);',
      "window.__alloInitialPollingTab = 'family-survey';",
      'setShowLivePollingPanel(true);',
      'setIsSymbolStudioOpen(true);',
      "setActiveView('word-sounds');",
      'setIsWordSoundsMode(true);',
      'moduleKey="LivePolling.DistrictFamilySurveyPanel"',
      'aria-label="Return to PPS Toolkit"',
      "../pps-launch.html",
      "./pps-launch.html",
      "'\\u2190 PPS Toolkit'"
    ];

    for (const snippet of requiredSnippets) {
      expect(antiRaw, `AlloFlowANTI.txt missing: ${snippet}`).toContain(snippet);
      expect(appJsxRaw, `App.jsx missing: ${snippet}`).toContain(snippet);
    }
  });

  it('parses all 5 allowlisted ?launch= and #launch= routes and rejects unknown values', () => {
    const startIdx = antiRaw.indexOf('const _ALLO_PPS_LAUNCH_TARGETS = Object.freeze({');
    const endIdx = antiRaw.indexOf('// ResizeObserver loop guard.', startIdx);
    expect(startIdx).toBeGreaterThan(0);
    expect(endIdx).toBeGreaterThan(startIdx);

    const readerCode = antiRaw.slice(startIdx, endIdx);
    const runReader = (search, hash = '') => {
      const fn = new Function('window', `${readerCode}\nreturn _alloReadPpsLaunchTarget();`);
      return fn({ location: { search, hash } });
    };

    expect(runReader('?launch=typing')).toBe('typing');
    expect(runReader('?launch=educator-hub')).toBe('educator-hub');
    expect(runReader('?launch=family-survey')).toBe('family-survey');
    expect(runReader('?launch=symbol-studio')).toBe('symbol-studio');
    expect(runReader('?launch=word-sounds')).toBe('word-sounds');
    expect(runReader('', '#launch=WORD-SOUNDS')).toBe('word-sounds');
    expect(runReader('', '#role=k5&launch=typing')).toBe('typing');
    expect(runReader('?launch=unknown-evil')).toBeNull();
    expect(runReader('?launch=https://example.com')).toBeNull();
    expect(runReader('')).toBeNull();
  });

  it('links all 5 deep-link targets cleanly from pps-launch.js and pps-launch.html', () => {
    const hrefs = launcher.getAllTools().map((t) => t.href);
    expect(hrefs).toContain('./index.html?launch=typing');
    expect(hrefs).toContain('./index.html?launch=educator-hub');
    expect(hrefs).toContain('./index.html?launch=family-survey');
    expect(hrefs).toContain('./index.html?launch=symbol-studio');
    expect(hrefs).toContain('./index.html?launch=word-sounds');

    expect(launcher.stripQueryAndHash('./index.html?launch=typing')).toBe('./index.html');
    expect(launcher.stripQueryAndHash('./packets-sel.html#ppra')).toBe('./packets-sel.html');
    expect(launcher.stripQueryAndHash('./index.html?launch=family-survey#top')).toBe('./index.html');
  });
});

describe('3-Second Chromebook IT Self-Check Modal', () => {
  it('runs all 5 local checks without requesting mic permissions and copies a zero-PII IT Readiness Receipt', async () => {
    const getUserMediaSpy = vi.fn();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: getUserMediaSpy }
    });
    const clipboardSpy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: clipboardSpy }
    });

    mountLauncherDom();

    const triggerBtn = document.getElementById('it-check-btn');
    const modal = document.getElementById('it-check-modal');
    expect(triggerBtn).toBeTruthy();
    expect(modal.hidden).toBe(true);

    triggerBtn.click();
    expect(modal.hidden).toBe(false);

    // Must NEVER request microphone permission automatically.
    expect(getUserMediaSpy).not.toHaveBeenCalled();

    const items = [...document.querySelectorAll('#it-check-list .it-check-item')];
    expect(items).toHaveLength(5);
    expect(items.map((el) => el.getAttribute('data-check-id'))).toEqual([
      'strict-csp',
      'mp3-audio',
      'neural-tts',
      'optional-mic',
      'viewport-a11y'
    ]);
    // Strict CSP meta tag is mounted in head -> check #1 must pass.
    expect(items[0].getAttribute('data-check-status')).toBe('pass');

    // Copy IT Readiness Receipt -> zero PII, zero device fingerprint.
    document.getElementById('it-check-copy-btn').click();
    await Promise.resolve();
    expect(clipboardSpy).toHaveBeenCalledTimes(1);
    const receipt = clipboardSpy.mock.calls[0][0];
    expect(receipt).toContain('AlloFlow PPS Chromebook IT Readiness Receipt');
    expect(receipt).toContain('Zero PII, Zero External Network, Zero Device Fingerprint');
    expect(receipt).toContain('1. [PASS] Zero External Network & Strict CSP Active');
    expect(receipt).not.toContain('Mozilla/');
    expect(receipt).not.toContain('AppleWebKit');
    expect(receipt).not.toMatch(/https?:\/\//i);

    // Escape closes modal cleanly.
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(modal.hidden).toBe(true);
  });
});

describe('1-Click Assign to Class Modal & Pure-JS Offline Vector SVG QR', () => {
  it('generates valid ISO/IEC 18004 QR matrices with exact finder, timing, and dark-module geometry across V1-V6+', () => {
    const shortQr = launcher.generateQrMatrix('./pae-study.html');
    expect(shortQr.version).toBe(1);
    expect(shortQr.size).toBe(21);

    const medQr = launcher.generateQrMatrix('https://pps.local/index.html?launch=family-survey');
    expect(medQr.version).toBeGreaterThanOrEqual(3);
    expect(medQr.version).toBeLessThanOrEqual(4);
    expect(medQr.size).toBe(17 + 4 * medQr.version);

    for (const qr of [shortQr, medQr]) {
      const n = qr.size;
      // 7x7 finder patterns at TL (0,0), TR (0, n-7), BL (n-7, 0): outer ring=1, center 3x3=1
      for (const [tr, tc] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
        expect(qr.matrix[tr][tc]).toBe(1);
        expect(qr.matrix[tr + 3][tc + 3]).toBe(1);
        expect(qr.matrix[tr + 1][tc + 1]).toBe(0);
      }
      // Timing patterns alternate on row 6 and col 6 between 8 and n-9
      for (let i = 8; i < n - 8; i++) {
        expect(qr.matrix[6][i]).toBe(i % 2 === 0 ? 1 : 0);
        expect(qr.matrix[i][6]).toBe(i % 2 === 0 ? 1 : 0);
      }
      // Fixed dark module at (4 * version + 9, 8)
      expect(qr.matrix[4 * qr.version + 9][8]).toBe(1);
    }
  });

  it('opens Assign / QR modal from any card, renders vector SVG QR (zero <image>, zero external URLs), toggles fullscreen, and copies link & Google Classroom blurb', async () => {
    const clipboardSpy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: clipboardSpy }
    });

    mountLauncherDom();

    // Every static card has an Assign / QR button
    expect(document.querySelectorAll('.tool-assign-btn')).toHaveLength(25);

    // Click Assign / QR on Typing Practice Lab
    const typingAssignBtn = document.querySelector('[data-assign-tool="k5-typing"]');
    expect(typingAssignBtn).toBeTruthy();
    typingAssignBtn.click();

    const assignModal = document.getElementById('assign-modal');
    const assignDialog = document.getElementById('assign-dialog');
    expect(assignModal.hidden).toBe(false);
    expect(document.getElementById('assign-title').textContent).toBe('Typing Practice Lab');

    // Pure vector SVG QR (no <image>, no external URL)
    const svg = document.querySelector('#assign-qr-container svg');
    expect(svg).toBeTruthy();
    expect(svg.querySelector('rect')).toBeTruthy();
    expect(svg.querySelector('path')?.getAttribute('d')?.length).toBeGreaterThan(100);
    expect(svg.querySelectorAll('image')).toHaveLength(0);
    expect(svg.outerHTML).not.toMatch(/https?:\/\//i);

    // Link preview includes ?launch=typing
    const linkVal = document.getElementById('assign-link-input').value;
    expect(linkVal).toContain('index.html?launch=typing');

    // Copy Link button
    document.getElementById('assign-copy-link-btn').click();
    await Promise.resolve();
    expect(clipboardSpy).toHaveBeenLastCalledWith(linkVal);

    // Copy Google Classroom Blurb button (zero PII)
    document.getElementById('assign-copy-blurb-btn').click();
    await Promise.resolve();
    const blurb = clipboardSpy.mock.calls[1][0];
    expect(blurb).toContain('Title: Typing Practice Lab');
    expect(blurb).toContain('zero login required, works offline');
    expect(blurb).toContain('index.html?launch=typing');

    // Fullscreen Board QR toggle + Escape exits fullscreen first, then closes modal on second Escape
    const fullBtn = document.getElementById('assign-fullscreen-qr-btn');
    fullBtn.click();
    expect(assignDialog.getAttribute('data-qr-fullscreen')).toBe('true');
    expect(fullBtn.getAttribute('aria-pressed')).toBe('true');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(assignDialog.getAttribute('data-qr-fullscreen')).toBeNull();
    expect(assignModal.hidden).toBe(false);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(assignModal.hidden).toBe(true);
  });

  it('also supports Assign / QR from dynamically rendered search result cards', () => {
    mountLauncherDom();
    const input = document.getElementById('tool-search');
    input.value = 'AAC';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    const searchAssignBtn = document.querySelector('#search-results-grid [data-assign-tool="counselor-symbol-studio"]');
    expect(searchAssignBtn).toBeTruthy();
    searchAssignBtn.click();

    expect(document.getElementById('assign-modal').hidden).toBe(false);
    expect(document.getElementById('assign-title').textContent).toContain('Symbol Studio');
    expect(document.getElementById('assign-link-input').value).toContain('index.html?launch=symbol-studio');
  });
});

describe('axe-core WCAG 2.1 AA audit on IT Self-Check & Assign/QR modals', () => {
  it('passes axe-core with ZERO violations on IT Self-Check modal, Assign/QR modal, fullscreen QR, and high-contrast mode', async () => {
    mountLauncherDom();

    // 1. Open IT Self-Check modal
    document.getElementById('it-check-btn').click();
    const itAudit = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      itAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations on IT Self-Check modal'
    ).toEqual([]);
    document.getElementById('it-check-close').click();

    // 2. Open Assign / QR modal
    document.querySelector('[data-assign-tool="k5-typing"]').click();
    const assignAudit = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      assignAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations on Assign / QR modal'
    ).toEqual([]);

    // 3. Fullscreen Board QR + High Contrast mode
    document.getElementById('assign-fullscreen-qr-btn').click();
    document.documentElement.setAttribute('data-theme', 'high-contrast');
    const fullAudit = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      fullAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations on Fullscreen Board QR in High-Contrast mode'
    ).toEqual([]);
  });
});

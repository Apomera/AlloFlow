import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const ROOT = process.cwd();
const HTML_PATH = resolve(ROOT, 'pps-launch.html');
const JS_PATH = resolve(ROOT, 'pps-launch.js');
const CSS_PATH = resolve(ROOT, 'pps-launch.css');

const MIRROR_DIRS = [
  ROOT,
  resolve(ROOT, 'desktop', 'web-app', 'public'),
  ...(existsSync(resolve(ROOT, 'desktop', 'web-app', 'build')) ? [resolve(ROOT, 'desktop', 'web-app', 'build')] : [])
];

const htmlRaw = readFileSync(HTML_PATH, 'utf8');
const jsRaw = readFileSync(JS_PATH, 'utf8');
const cssRaw = readFileSync(CSS_PATH, 'utf8');

let launcher;
let axe;
let activeController = null;

const AXE_OPTS = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  rules: {
    // JSDOM does not compute real CSS visual contrast; palette tokens enforce AAA contrast ratios.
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
  document.documentElement.removeAttribute('data-print-mode');
  document.documentElement.lang = 'en';
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  try {
    window.history.replaceState(null, '', '/pps-launch.html');
  } catch (_) {}
  vi.restoreAllMocks();
});

function mountLauncherDom(urlSuffix = '') {
  try {
    window.history.replaceState(null, '', '/pps-launch.html' + urlSuffix);
  } catch (_) {}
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

describe('Wave F Self-Guided 4-Step 2-Min Tour Modal', () => {
  it('auto-opens the 2-Min Guided Tour on ?tour=1 or #tour=1 and stays closed otherwise', () => {
    expect(launcher.shouldAutoOpenTour('?tour=1', '')).toBe(true);
    expect(launcher.shouldAutoOpenTour('?foo=bar&tour=1', '')).toBe(true);
    expect(launcher.shouldAutoOpenTour('', '#tour=1')).toBe(true);
    expect(launcher.shouldAutoOpenTour('', '#role=pae&tour=1')).toBe(true);
    expect(launcher.shouldAutoOpenTour('?tour=0', '')).toBe(false);
    expect(launcher.shouldAutoOpenTour('', '#role=k5')).toBe(false);

    // Default load -> Tour closed
    mountLauncherDom('');
    expect(document.getElementById('tour-modal').hidden).toBe(true);
    activeController.destroy();
    activeController = null;

    // ?tour=1 -> Tour auto-opens at Step 1/4
    mountLauncherDom('?tour=1');
    const tourModal = document.getElementById('tour-modal');
    expect(tourModal.hidden).toBe(false);
    expect(tourModal.getAttribute('role')).toBe('dialog');
    expect(tourModal.getAttribute('aria-modal')).toBe('true');
    expect(document.getElementById('tour-step-indicator').textContent).toContain('Step 1/4');
    activeController.destroy();
    activeController = null;

    // #tour=1 -> Tour auto-opens at Step 1/4
    mountLauncherDom('#tour=1');
    expect(document.getElementById('tour-modal').hidden).toBe(false);
    expect(document.getElementById('tour-step-indicator').textContent).toContain('Step 1/4');
  });

  it('walks through all 4 steps with Back/Next/Finish, Escape, Tab focus trap, and live action links/buttons', () => {
    mountLauncherDom('');

    const tourBtn = document.getElementById('tour-btn');
    const tourModal = document.getElementById('tour-modal');
    const indicator = document.getElementById('tour-step-indicator');
    const title = document.getElementById('tour-title');
    const backBtn = document.getElementById('tour-back-btn');
    const nextBtn = document.getElementById('tour-next-btn');
    const finishBtn = document.getElementById('tour-finish-btn');

    expect(tourBtn).toBeTruthy();
    expect(tourBtn.textContent).toContain('2-Min Guided Tour');
    tourBtn.click();

    // Step 1/4 — One District Bookmark & 3-Second IT Self-Check
    expect(tourModal.hidden).toBe(false);
    expect(indicator.textContent).toContain('Step 1/4');
    expect(title.textContent).toContain('One District Bookmark & 3-Second IT Self-Check');
    expect(backBtn.disabled).toBe(true);
    expect(nextBtn.hidden).toBe(false);
    expect(finishBtn.hidden).toBe(true);
    const runItBtn = document.getElementById('tour-run-it-check-btn');
    expect(runItBtn).toBeTruthy();
    expect(runItBtn.textContent).toContain('Run IT Self-Check Now');

    // Tab focus trap wraps from last focusable to first focusable
    nextBtn.focus();
    const tabEvt = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    document.dispatchEvent(tabEvt);
    expect(tabEvt.defaultPrevented).toBe(true);
    expect(document.activeElement.id).toBe('tour-close');

    // Step 2/4 — MagicSchool 100% Parity & 12-Language Family Survey
    nextBtn.click();
    expect(indicator.textContent).toContain('Step 2/4');
    expect(title.textContent).toContain('MagicSchool 100% Parity & 12-Language Family Survey');
    expect(backBtn.disabled).toBe(false);
    const step2Text = document.getElementById('tour-step-highlights').textContent;
    expect(step2Text).toContain('23 Educator Quick Tools');
    expect(step2Text).toContain('5 Guardrailed Student Rooms');
    expect(step2Text).toContain('FERPA n<10');
    const hubLink = document.getElementById('tour-open-educator-hub');
    const surveyLink = document.getElementById('tour-open-family-survey');
    expect(hubLink.getAttribute('href')).toBe('./index.html?launch=educator-hub');
    expect(surveyLink.getAttribute('href')).toBe('./index.html?launch=family-survey');

    // Step 3/4 — 1-Click Sample Class Heatmap -> Closed-Loop Reteach
    nextBtn.click();
    expect(indicator.textContent).toContain('Step 3/4');
    expect(title.textContent).toContain('Sample Class Heatmap');
    const step3Text = document.getElementById('tour-step-highlights').textContent;
    expect(step3Text).toContain('660');
    expect(step3Text).toContain('Printable Bubble Sheet');
    expect(step3Text).toContain('Reteach');
    expect(document.getElementById('tour-try-sample-heatmap').getAttribute('href')).toBe('./packets-results.html');
    expect(document.getElementById('tour-open-quiz-builder').getAttribute('href')).toBe('./packets-quiz-export.html');

    // Step 4/4 — PAE Learning Lab & Apr 26 ADA Title II Workbench
    nextBtn.click();
    expect(indicator.textContent).toContain('Step 4/4');
    expect(title.textContent).toContain('PAE Learning Lab');
    expect(title.textContent).toContain('Apr 26 ADA Title II Workbench');
    expect(nextBtn.hidden).toBe(true);
    expect(finishBtn.hidden).toBe(false);
    const step4Text = document.getElementById('tour-step-highlights').textContent;
    expect(step4Text).toContain('Waitlist Bridge');
    expect(step4Text).toContain('237 English recordings');
    expect(step4Text).toContain('12-language phrasebook');
    expect(step4Text).toContain('Program staff manage official attendance separately');
    expect(step4Text).not.toMatch(/WIOA|MaineSTARS|proxy hours/i);
    expect(document.getElementById('tour-open-pae-lab').getAttribute('href')).toBe('./pae-study.html');
    expect(document.getElementById('tour-open-ada-workbench').getAttribute('href')).toBe('./ada-title2-workbench.html');

    // Back returns to Step 3/4, then Next to Step 4/4, then Finish closes
    backBtn.click();
    expect(indicator.textContent).toContain('Step 3/4');
    nextBtn.click();
    expect(indicator.textContent).toContain('Step 4/4');
    finishBtn.click();
    expect(tourModal.hidden).toBe(true);

    // Step 1 "Run IT Self-Check Now" opens the IT Self-Check modal directly
    tourBtn.click();
    document.getElementById('tour-run-it-check-btn').click();
    expect(tourModal.hidden).toBe(true);
    expect(document.getElementById('it-check-modal').hidden).toBe(false);
    expect(document.querySelectorAll('#it-check-list .it-check-item')).toHaveLength(5);

    // Escape closes active modal
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.getElementById('it-check-modal').hidden).toBe(true);
  });

  it('verifies every Tour action link resolves in root, desktop/web-app/public/, and desktop/web-app/build/', () => {
    const steps = launcher.getTourSteps();
    expect(steps).toHaveLength(4);
    const linkActions = steps.flatMap((s) => s.actions.filter((a) => a.type === 'link'));
    expect(linkActions).toHaveLength(6);

    for (const act of linkActions) {
      expect(act.href).toMatch(/^\.\/[a-z0-9._-]+\.html(?:\?[a-z0-9_=&-]+)?$/i);
      const fileName = launcher.stripQueryAndHash(act.href).replace(/^\.\//, '');
      for (const dir of MIRROR_DIRS) {
        expect(existsSync(resolve(dir, fileName)), `Missing Tour target ${fileName} in ${dir}`).toBe(true);
      }
    }
  });
});

describe('Wave F 5-Role Printable 1-Page Faculty Meeting Quick-Start Cards', () => {
  it('generates valid zero-script, strict-CSP, 1-Letter-page HTML for each of the 5 roles', () => {
    const roleChecks = [
      {
        id: 'k5',
        mustContain: [
          'K\u20135 Teacher Quick-Start Card',
          'AlloPedia K\u20133',
          '104',
          'Kokoro/Piper',
          'K\u20135 IM Checkpoints &amp; Bubble Sheet',
          'SEL Advisory Slides',
          'ORF CBM',
          'Next Student',
          'pps-launch.html#role=k5'
        ]
      },
      {
        id: '612',
        mustContain: [
          '6\u201312 Teacher Quick-Start Card',
          '23 Quick Tools',
          '660-Item Quiz Bank',
          'Bubble Sheet',
          'Sample Heatmap',
          '1-Click Reteach',
          'SVG Plotter',
          'SAT',
          'PHS PowerUp',
          '30 passages',
          '56 NGSS',
          'Assign/QR',
          'pps-launch.html#role=612'
        ]
      },
      {
        id: 'counselor',
        mustContain: [
          'Counselor &amp; SpEd Quick-Start Card',
          'MTSS Tier 1\u20132\u20133 Rollup',
          'Tier 3 Breathe',
          'CICO',
          '12-Language PPRA Opt-In/Out Kit',
          '18 Restorative Circles',
          'RTI Evidence Console',
          'Autism Visual Supports',
          'pps-launch.html#role=counselor'
        ]
      },
      {
        id: 'pae',
        mustContain: [
          'PAE Coach &amp; Adjunct Quick-Start Card',
          'Waitlist Bridge and Coach Mode (#coach)',
          'Guided learning in 16 languages',
          'Full study library',
          '237 English audio clips',
          '14 digital literacy modules',
          'Teacher review record',
          'do not establish official attendance or placement',
          'QR playlists',
          'Next Student',
          'pps-launch.html#role=pae'
        ]
      },
      {
        id: 'admin',
        mustContain: [
          'Building IT &amp; ADA Admin Quick-Start Card',
          '1-Bookmark Chromebook Rollout (pps-launch.html)',
          '3-Second IT Self-Check',
          'Apr 26 ADA Title II Finalsite HTML Drop-In',
          '25\u00d712 Vital Docs MMC Tracker',
          'Goal 4 Enrollment Form QA',
          '12-Lang Family Survey',
          'pps-launch.html#role=admin'
        ]
      }
    ];

    for (const check of roleChecks) {
      const html = launcher.buildQuickStartCardHtml(check.id);
      expect(typeof html).toBe('string');

      // Zero-script strict CSP, Letter @page margin 0.45in, zero external URLs
      expect(html).toContain("script-src 'none'");
      expect(html).toContain("connect-src 'none'");
      expect(html).toContain("default-src 'none'");
      expect(html).toContain('@page { size: letter; margin: 0.45in; }');
      expect(html).not.toMatch(/<script\b/i);
      expect(html).not.toMatch(/\son[a-z]+\s*=/i);
      expect(html).not.toMatch(/https?:\/\//i);

      // Required universal sections
      expect(html).toContain('Start in 60 Seconds (3 Steps)');
      expect(html).toContain('Your 5 Core Tools');
      expect(html).toContain('Shared Chromebook &amp; Privacy Rules (Zero PII)');

      for (const token of check.mustContain) {
        expect(html, `${check.id} card missing "${token}"`).toContain(token);
      }

      // Parsed DOM check: exactly 1 page, 0 scripts, 0 inline styles, 0 on* attributes
      const parsed = new DOMParser().parseFromString(html, 'text/html');
      expect(parsed.querySelectorAll('article.qs-page')).toHaveLength(1);
      expect(parsed.querySelectorAll('script')).toHaveLength(0);
      const allEls = [...parsed.querySelectorAll('*')];
      expect(allEls.filter((el) => el.hasAttribute('style'))).toEqual([]);
      expect(
        allEls.flatMap((el) => [...el.attributes].filter((a) => /^on[a-z]+/i.test(a.name)))
      ).toEqual([]);
    }

    // Invalid role returns null
    expect(launcher.buildQuickStartCardHtml('invalid-role')).toBeNull();
  });

  it('generates a clean 5-page All-Roles faculty packet with page-break-after: always and zero scripts', () => {
    const packetHtml = launcher.buildQuickStartCardHtml('all');
    expect(typeof packetHtml).toBe('string');
    expect(packetHtml).toContain("script-src 'none'");
    expect(packetHtml).toContain('@page { size: letter; margin: 0.45in; }');
    expect(packetHtml).toContain('page-break-after: always');
    expect(packetHtml).not.toMatch(/<script\b/i);
    expect(packetHtml).not.toMatch(/\son[a-z]+\s*=/i);
    expect(packetHtml).not.toMatch(/https?:\/\//i);

    const parsed = new DOMParser().parseFromString(packetHtml, 'text/html');
    const pages = [...parsed.querySelectorAll('article.qs-page')];
    expect(pages).toHaveLength(5);
    expect(pages.map((p) => p.getAttribute('data-qs-role'))).toEqual([
      'k5',
      '612',
      'counselor',
      'pae',
      'admin'
    ]);
  });

  it('escapes untrusted HTML/XSS payloads completely in escapeHtml and buildQuickStartCardHtml', () => {
    const payload = '<script>alert(1)</script><img src="x" onerror="alert(2)"> & \'quote\'';
    const escaped = launcher.escapeHtml(payload);
    expect(escaped).toBe('&lt;script&gt;alert(1)&lt;/script&gt;&lt;img src=&quot;x&quot; onerror=&quot;alert(2)&quot;&gt; &amp; &#39;quote&#39;');

    const html = launcher.buildQuickStartCardHtml('k5', {
      schoolName: payload,
      districtName: '<b>PPS</b>',
      meetingLabel: '<svg onload="evil()">'
    });
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<img\b/i);
    expect(html).not.toMatch(/<svg\b/i);

    const parsed = new DOMParser().parseFromString(html, 'text/html');
    expect(parsed.querySelectorAll('script')).toHaveLength(0);
    expect(parsed.querySelectorAll('img')).toHaveLength(0);
    expect(parsed.querySelectorAll('svg')).toHaveLength(0);
    expect(parsed.body.textContent).toContain('<script>alert(1)</script>');
  });

  it('opens Quick-Start modal from header and all 5 role door headers, switches roles, prints, and downloads', () => {
    const printSpy = vi.fn();
    window.print = printSpy;

    mountLauncherDom('');

    // Header button + 5 per-role buttons exist
    const headerQsBtn = document.getElementById('quickstart-btn');
    const perRoleBtns = [...document.querySelectorAll('.panel-quickstart-btn')];
    expect(headerQsBtn).toBeTruthy();
    expect(perRoleBtns).toHaveLength(5);
    expect(perRoleBtns.map((b) => b.getAttribute('data-quickstart-role'))).toEqual([
      'k5',
      '612',
      'counselor',
      'pae',
      'admin'
    ]);

    // Click per-role button inside PAE panel
    document.getElementById('tab-pae').click();
    const paeQsBtn = document.querySelector('[data-quickstart-role="pae"]');
    paeQsBtn.click();

    const qsModal = document.getElementById('quickstart-modal');
    expect(qsModal.hidden).toBe(false);
    expect(qsModal.getAttribute('role')).toBe('dialog');
    expect(qsModal.getAttribute('aria-modal')).toBe('true');
    expect(activeController.getActiveQuickStartRole()).toBe('pae');
    expect(document.querySelectorAll('#quickstart-preview .qs-card-preview')).toHaveLength(1);
    expect(document.getElementById('quickstart-preview').textContent).toContain('pps-launch.html#role=pae');

    // Switch to All 5 Roles (5-Page Packet)
    const allBtn = qsModal.querySelector('[data-qs-role="all"]');
    allBtn.click();
    expect(activeController.getActiveQuickStartRole()).toBe('all');
    expect(document.querySelectorAll('#quickstart-preview .qs-card-preview')).toHaveLength(5);
    expect(document.getElementById('quickstart-print-btn').textContent).toContain('5-Page');

    // Trigger Print -> sets data-print-mode="quickstart", mounts 5 cards into print sheet, calls window.print()
    document.getElementById('quickstart-print-btn').click();
    expect(document.documentElement.getAttribute('data-print-mode')).toBe('quickstart');
    expect(document.querySelectorAll('#quickstart-print-sheet .qs-card-preview')).toHaveLength(5);
    expect(printSpy).toHaveBeenCalledTimes(1);

    // afterprint cleans up print mode
    window.dispatchEvent(new Event('afterprint'));
    expect(document.documentElement.getAttribute('data-print-mode')).toBeNull();
    expect(document.querySelectorAll('#quickstart-print-sheet .qs-card-preview')).toHaveLength(0);

    // Escape closes Quick-Start modal
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(qsModal.hidden).toBe(true);
  });
});

describe('Wave F Strict Security & Full axe-core WCAG 2.1 AA Audit', () => {
  it('preserves strict CSP, zero inline script/style/handlers, zero external URLs, zero innerHTML, and zero storage writes', () => {
    const expectedCsp = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
    expect(htmlRaw).toContain(`content="${expectedCsp}"`);
    expect(htmlRaw).not.toMatch(/https?:\/\//i);
    expect(jsRaw).not.toMatch(/https?:\/\//i);
    expect(cssRaw).not.toMatch(/https?:\/\//i);
    expect(jsRaw).not.toMatch(/\.innerHTML\s*=/);
    expect(jsRaw).not.toMatch(/localStorage|sessionStorage|document\.cookie|indexedDB/);
    expect(jsRaw).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|WebSocket/);
    expect(jsRaw).not.toMatch(/setAttribute\s*\(\s*['"]style['"]/);
  });

  it('passes axe-core with ZERO violations across all 4 Tour steps, Quick-Start modal (single & 5-page), High-Contrast mode, and standalone Quick-Start HTML', async () => {
    mountLauncherDom('');

    // 1. Audit all 4 steps of the 2-Min Guided Tour
    document.getElementById('tour-btn').click();
    for (let step = 0; step < 4; step++) {
      activeController.goToTourStep(step);
      const tourAudit = await axe.run(document.documentElement, AXE_OPTS);
      expect(
        tourAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
        `axe-core violations on Tour Step ${step + 1}/4`
      ).toEqual([]);
    }
    document.getElementById('tour-close').click();

    // 2. Audit Quick-Start modal (single role + All 5 Roles + High Contrast)
    document.getElementById('quickstart-btn').click();
    const qsSingleAudit = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      qsSingleAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations on Quick-Start single role modal'
    ).toEqual([]);

    activeController.selectQuickStartRole('all');
    document.documentElement.setAttribute('data-theme', 'high-contrast');
    const qsAllAudit = await axe.run(document.documentElement, AXE_OPTS);
    expect(
      qsAllAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
      'axe-core violations on Quick-Start 5-page packet in High-Contrast mode'
    ).toEqual([]);
    document.getElementById('quickstart-close').click();

    // 3. Audit standalone generated Quick-Start Card HTML document (k5 and all)
    for (const target of ['k5', 'all']) {
      const standaloneHtml = launcher.buildQuickStartCardHtml(target);
      const parsed = new DOMParser().parseFromString(standaloneHtml, 'text/html');
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.lang = parsed.documentElement.lang || 'en';
      document.head.innerHTML = '';
      const t = document.createElement('title');
      t.textContent = parsed.title;
      document.head.appendChild(t);
      document.body.innerHTML = parsed.body.innerHTML;

      const cardAudit = await axe.run(document.documentElement, AXE_OPTS);
      expect(
        cardAudit.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.html).join(' | ')}`),
        `axe-core violations on standalone Quick-Start HTML (${target})`
      ).toEqual([]);
    }
  });
});

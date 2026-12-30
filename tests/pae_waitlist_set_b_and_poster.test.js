import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const html = readFileSync(resolve(root, 'pae-study.html'), 'utf8');
const mirrorHtml = readFileSync(resolve(root, 'desktop/web-app/public/pae-study.html'), 'utf8');
const sessions = [];

function open(seed = {}, url = 'file:///pae-study.html') {
  const files = [];
  const source = html.replace('id="pae-start" type="application/json">{}', () =>
    'id="pae-start" type="application/json">' + JSON.stringify(seed).replace(/</g, '\\u003c'));
  const { window: win } = new JSDOM(source, {
    runScripts: 'dangerously',
    url,
    beforeParse(w) {
      w.scrollTo = vi.fn();
      w.print = vi.fn(() => w.dispatchEvent(new w.Event('beforeprint')));
      w.URL.createObjectURL = (blob) => {
        const idx = files.length;
        files.push({ blob, download: '' });
        return 'blob:local-' + idx;
      };
      w.URL.revokeObjectURL = vi.fn();
      w.document.addEventListener('click', (event) => {
        if (event.target && event.target.download) {
          event.preventDefault();
          const m = /^blob:local-(\d+)$/.exec(event.target.href || '');
          if (m && files[Number(m[1])]) files[Number(m[1])].download = event.target.download;
        }
      });
      w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      w.speechSynthesis = {
        getVoices: () => [{ lang: 'en-US', localService: true }],
        speak: vi.fn(),
        cancel: vi.fn(),
      };
    },
  });
  sessions.push(win);
  const q = (css) => win.document.querySelector(css);
  return { win, files, q, click: (css) => q(css).click() };
}

async function readBlobText(win, blob) {
  return new Promise((res, rej) => {
    const fr = new win.FileReader();
    fr.onload = () => res(String(fr.result || ''));
    fr.onerror = () => rej(fr.error || new Error('FileReader error'));
    fr.readAsText(blob);
  });
}

afterEach(() => {
  for (const win of sessions.splice(0)) win.close();
  vi.restoreAllMocks();
});

describe('PAE Waitlist Set B (Session 2) & Multilingual Intake QR Poster', { timeout: 30000 }, () => {
  it('keeps strict CSP SHA-256 hashes, mirror parity, zero inline styles/storage, and zero untagged SVGs in pae-study.html', () => {
    expect(html === mirrorHtml).toBe(true);
    expect(html).toContain("connect-src 'none'");
    expect(/<script[^>]+src=|localStorage|sessionStorage|indexedDB|\bfetch\(|\sstyle\s*=|\.innerHTML\b|\.outerHTML\s*=|\.insertAdjacentHTML\b/i.test(html)).toBe(false);
    for (const [, code] of html.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(html.includes("'sha256-" + createHash('sha256').update(code).digest('base64') + "'")).toBe(true);
    }
    const dom = new JSDOM(html);
    sessions.push(dom.window);
    const svgs = [...dom.window.document.querySelectorAll('svg')];
    for (const svg of svgs) {
      const hidden = svg.getAttribute('aria-hidden') === 'true';
      const labelledImg = svg.getAttribute('role') === 'img' && Boolean(svg.getAttribute('aria-label'));
      expect(hidden || labelledImg, 'Found untagged SVG in pae-study.html').toBe(true);
    }
  });

  it('delivers Session 2 practice decks for all 4 waitlist goals with keyboard session switching and focus management', () => {
    const { win, q, click } = open();

    // 1. ESOL Set 2: Workplace & Portland Transit signs (including Arabic RTL gloss)
    click('[data-wl-lang=ar]');
    click('[data-wl-goal=esol]');
    expect(q('#wl-session-1').getAttribute('aria-pressed')).toBe('true');
    expect(q('#wl-session-2').getAttribute('aria-pressed')).toBe('false');

    // Keyboard ArrowRight switches to Session 2 and moves focus to #wl-session-2
    q('#wl-session-1').focus();
    q('.wl-sessions').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(q('#wl-session-2').getAttribute('aria-pressed')).toBe('true');
    expect(win.document.activeElement).toBe(q('#wl-session-2'));
    expect(q('#wl-session-title').textContent).toContain('workplace and Portland transit');
    expect(q('#wl-session-status').textContent).toContain('Session 2');

    click('#wl-begin');
    expect(q('#wl-progress').textContent).toBe('1 / 10');
    expect(q('.wl-sign').textContent).toBe('BUS STOP');
    expect(q('.wl-gloss').textContent).toBe('موقف الحافلة');
    expect(q('.wl-gloss').dir).toBe('rtl');

    // Step through all 5 signs to verify SCHEDULE, BADGE, BREAK ROOM, DANGER · CAUTION
    const seenSigns = [q('.wl-sign').textContent];
    for (let i = 0; i < 4; i++) {
      const target = ['bus stop', 'schedule', 'badge', 'break room'][i];
      const matchBtn = [...q('.wl-answers').children].find((b) => b.textContent === target);
      matchBtn.click();
      click('#wl-next');
      seenSigns.push(q('.wl-sign').textContent);
    }
    expect(seenSigns).toEqual(['BUS STOP', 'SCHEDULE', 'BADGE', 'BREAK ROOM', 'DANGER · CAUTION']);

    // 2. HiSET Set 2: Percentages, paycheck/overtime math, and reading a schedule
    click('#pae-next-student-btn');
    click('[data-wl-lang=en]');
    click('[data-wl-goal=hiset]');
    click('#wl-session-2');
    expect(win.document.activeElement).toBe(q('#wl-session-2'));
    click('#wl-begin');
    const hisetPrompts = [];
    const hisetAnswers = ['$20', '90%', '$480', '$27', '$920', '5 hours'];
    for (let i = 0; i < hisetAnswers.length; i++) {
      hisetPrompts.push(q('#wl-prompt').textContent);
      const ansBtn = [...q('.wl-answers').children].find((b) => b.textContent === hisetAnswers[i]);
      expect(ansBtn, `Missing HiSET Set 2 answer ${hisetAnswers[i]}`).toBeTruthy();
      ansBtn.click();
      click('#wl-next');
    }
    expect(hisetPrompts.join(' ')).toMatch(/25% off/i);
    expect(hisetPrompts.join(' ')).toMatch(/overtime/i);
    expect(hisetPrompts.join(' ')).toMatch(/Tuesday and Thursday/i);

    // Log minutes for HiSET Set 2 and verify Waitlist Study Receipt shows the real track name (not "Other study")
    q('#wl-minutes').value = '10';
    click('#wl-log');
    click('#wl-print-receipt');
    expect(q('#printed').textContent).toContain('HiSET · Paycheck & schedule math');
    expect(q('#printed').textContent).not.toContain('Other study');
    win.dispatchEvent(new win.Event('afterprint'));

    // 3. USCIS Set 2: Rights & responsibilities + Maine/New England civics
    click('#pae-next-student-btn');
    click('[data-wl-lang=en]');
    click('[data-wl-goal=uscis]');
    click('#wl-session-2');
    click('#wl-begin');
    const uscisPrompts = [];
    for (let i = 0; i < 6; i++) {
      uscisPrompts.push(q('#wl-prompt').textContent);
      // Click choices until #wl-next unlocks
      for (const b of q('.wl-answers').children) {
        if (q('#wl-next').hidden) b.click();
      }
      click('#wl-next');
    }
    const uscisCombined = uscisPrompts.join(' ');
    expect(uscisCombined).toMatch(/First Amendment/i);
    expect(uscisCombined).toMatch(/vote/i);
    expect(uscisCombined).toMatch(/Senate|chambers/i);
    expect(uscisCombined).toMatch(/capital of Maine/i);

    // 4. Career Set 2: CNA hygiene/safety, shift handoff notes, and Maine driver safety rules
    click('#pae-next-student-btn');
    click('[data-wl-lang=en]');
    click('[data-wl-goal=career]');
    click('#wl-session-2');
    click('#wl-begin');
    const careerPrompts = [];
    for (let i = 0; i < 6; i++) {
      careerPrompts.push(q('#wl-prompt').textContent);
      for (const b of q('.wl-answers').children) {
        if (q('#wl-next').hidden) b.click();
      }
      click('#wl-next');
    }
    const careerCombined = careerPrompts.join(' ');
    expect(careerCombined).toMatch(/CNA|Wash hands/i);
    expect(careerCombined).toMatch(/handoff/i);
    expect(careerCombined).toMatch(/Maine.*school bus|Move Over/i);
  });

  it('lets learners switch seamlessly from finished Session 1 to Session 2 with keyboard focus on #wl-heading', () => {
    const { win, q, click } = open();
    click('[data-wl-lang=en]');
    click('[data-wl-goal=career]');
    click('#wl-begin');
    click('#wl-end');
    q('#wl-minutes').value = '7';
    click('#wl-log');

    const switchBtn = q('#wl-switch-session');
    expect(switchBtn).toBeTruthy();
    expect(switchBtn.dataset.wlNextSession).toBe('2');
    switchBtn.click();

    expect(q('#wl-card').dataset.step).toBe('today');
    expect(win.document.activeElement).toBe(q('#wl-heading'));
    expect(q('#wl-session-2').getAttribute('aria-pressed')).toBe('true');
    expect(q('#wl-session-title').textContent).toContain('CNA safety');
  });

  it('downloads and prints a standalone zero-script strict-CSP 7-language Waitlist Intake Flyer with Arabic RTL, zero PII, zero untagged SVGs, and 0 axe violations', async () => {
    const { win, files, q, click } = open();
    // Open Teacher / Coach mode so Waitlist Intake Flyer panel is active
    click('#pae-mode-coach');
    expect(q('#wl-intake-flyer-panel')).toBeTruthy();

    // 1. Click Download Waitlist Intake Flyer (.html)
    click('#wl-intake-flyer-download');
    expect(files).toHaveLength(1);
    expect(files[0].download).toMatch(/^PAE-Waitlist-Intake-Flyer-Multilingual-\d{4}-\d{2}-\d{2}\.html$/);
    expect(q('#wl-intake-flyer-status').textContent).toContain('Downloaded');

    const flyerHtml = await readBlobText(win, files[0].blob);
    expect(flyerHtml).toContain("script-src 'none'");
    expect(flyerHtml).toContain("connect-src 'none'");
    expect(/<script\b/i.test(flyerHtml)).toBe(false);
    expect(/\sstyle\s*=/i.test(flyerHtml)).toBe(false);
    expect(/https?:\/\//i.test(flyerHtml)).toBe(false);

    // Check all 7 languages + Arabic RTL + honest independent-practice note + Waitlist Study Receipt + 14 Locust
    for (const lang of ['en', 'pt', 'ln', 'es', 'fr', 'ar', 'so']) {
      expect(flyerHtml).toContain('lang="' + lang + '"');
    }
    expect(flyerHtml).toContain('lang="ar" dir="rtl"');
    expect(flyerHtml).toContain('Waitlist Study Receipt');
    expect(flyerHtml).toContain('14 Locust');
    expect(flyerHtml).toMatch(/free independent practice/i);
    expect(flyerHtml).toMatch(/do not verify formal placement, enrollment, or attendance/i);

    // Check every SVG in the standalone flyer is tagged + run axe-core on the flyer DOM
    const flyerDom = new JSDOM(flyerHtml, { url: 'http://localhost/flyer.html' });
    sessions.push(flyerDom.window);
    const flyerSvgs = [...flyerDom.window.document.querySelectorAll('svg')];
    expect(flyerSvgs.length).toBeGreaterThanOrEqual(1);
    for (const svg of flyerSvgs) {
      expect(svg.getAttribute('role')).toBe('img');
      expect(svg.getAttribute('aria-label')).toBeTruthy();
      expect(svg.getAttribute('focusable')).toBe('false');
    }

    const hostDoc = globalThis.document;
    const prevChildren = Array.from(hostDoc.body.childNodes);
    const prevLang = hostDoc.documentElement.getAttribute('lang');
    const prevTitle = hostDoc.title;
    try {
      hostDoc.documentElement.setAttribute('lang', 'en');
      hostDoc.title = flyerDom.window.document.title;
      hostDoc.body.replaceChildren();
      for (const node of Array.from(flyerDom.window.document.body.childNodes)) {
        hostDoc.body.append(hostDoc.importNode(node, true));
      }
      const axeRes = await axe.run(hostDoc.documentElement, {
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(axeRes.violations).toEqual([]);
    } finally {
      hostDoc.body.replaceChildren(...prevChildren);
      if (prevLang) hostDoc.documentElement.setAttribute('lang', prevLang);
      hostDoc.title = prevTitle;
    }

    // 2. Click Print Waitlist Intake Flyer and verify #printed renders all 7 languages + cleans up on afterprint
    click('#wl-intake-flyer-print');
    expect(win.print).toHaveBeenCalledTimes(1);
    expect(q('#printed').classList.contains('wl-flyer-print')).toBe(true);
    expect(q('#printed').querySelectorAll('.wl-flyer-lang')).toHaveLength(7);
    expect(q('#printed [lang="ar"]').dir).toBe('rtl');
    expect(q('#printed').textContent).toContain('Waitlist Study Receipt');
    win.dispatchEvent(new win.Event('afterprint'));
    expect(q('#printed').classList.contains('wl-flyer-print')).toBe(false);
  });
});

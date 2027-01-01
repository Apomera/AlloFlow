// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const makeWelcomeCards = require('../dev-tools/pae-study/bridge/welcome-cards.cjs');
const makeLanguageReview = require('../dev-tools/pae-study/bridge/language-review.cjs');
const decode = require('../vendor/jsqr-1.4.0.js');

const rootDir = resolve(import.meta.dirname, '..');
const guide = readFileSync(resolve(rootDir, 'pae-study.html'), 'utf8');
const prompts = JSON.parse(readFileSync(resolve(rootDir, 'pae_bridge_audio/manifest.json'), 'utf8'));
const lessonData = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
const { languages, ui, byGoal } = lessonData;

const welcomeHtml = makeWelcomeCards(guide);
const reviewHtml = makeLanguageReview(guide, prompts);
const sampleUrl = 'https://school.example.org/learning/pae-study.html';
const open = [];

function readQr(svg) {
  const scale = 5;
  const width = Number(svg.getAttribute('viewBox').split(' ')[2]) * scale;
  const image = new Uint8ClampedArray(width * width * 4).fill(255);
  for (const [, col, row] of svg.querySelector('path').getAttribute('d').matchAll(/M(\d+),(\d+)h1v1h-1z/g)) {
    for (let y = row * scale; y < (Number(row) + 1) * scale; y++) {
      for (let x = col * scale; x < (Number(col) + 1) * scale; x++) {
        const at = (y * width + x) * 4;
        image.fill(0, at, at + 3);
      }
    }
  }
  return decode(image, width, width)?.data;
}

function startWelcome() {
  const { window } = new JSDOM(welcomeHtml, {
    url: 'https://staff.example.org/pae-welcome-cards.html',
    runScripts: 'dangerously',
    beforeParse(w) { w.print = vi.fn(); }
  });
  open.push(window);
  const get = selector => window.document.querySelector(selector);
  const all = selector => [...window.document.querySelectorAll(selector)];
  function change(selector, value) {
    const el = get(selector);
    el.value = value;
    el.dispatchEvent(new window.Event(el.matches('input,textarea') ? 'input' : 'change', { bubbles: true }));
  }
  return { window, get, all, change };
}

function startReview() {
  const { window } = new JSDOM(reviewHtml, {
    url: 'https://example.test/staff/pae-language-review.html',
    runScripts: 'dangerously',
    beforeParse(w) { w.print = vi.fn(); }
  });
  open.push(window);
  const get = selector => window.document.querySelector(selector);
  const all = selector => [...window.document.querySelectorAll(selector)];
  function change(selector, value) {
    const el = get(selector);
    el.value = value;
    el.dispatchEvent(new window.Event(el.matches('input,textarea') ? 'input' : 'change', { bubbles: true }));
  }
  get('#review-notes').open = true;
  get('#review-notes').dispatchEvent(new window.Event('toggle'));
  return { window, get, all, change };
}

afterEach(() => {
  while (open.length) {
    const w = open.pop();
    const notes = w.document.getElementById('review-notes');
    if (notes) notes.ontoggle = null;
    w.close();
  }
});

describe('PAE staff friction reducer 1: Starting Goal / Track Preset QR selector', () => {
  it('maintains strict SHA-256 CSP, omits goal by default, and deep-links every supported goal cleanly', () => {
    expect(welcomeHtml).toContain("connect-src 'none'");
    expect(welcomeHtml).toContain("form-action 'none'");
    for (const [, body] of welcomeHtml.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(welcomeHtml).toContain("'sha256-" + createHash('sha256').update(body).digest('base64') + "'");
    }
    expect(/\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|<script[^>]+src=/i.test(welcomeHtml)).toBe(false);

    const { window, get, all, change } = startWelcome();
    const goalSelect = get('#goal');
    expect(goalSelect).toBeTruthy();
    expect(goalSelect.value).toBe('');
    expect([...goalSelect.options].map(o => o.value)).toEqual(['', ...Object.keys(byGoal)]);

    // Default omission preserves exact bare URL and language-only URL
    change('#address', sampleUrl);
    expect(readQr(get('.code svg'))).toBe(sampleUrl);
    expect(get('.address').textContent).toBe(sampleUrl);
    expect(get('.goal-pill')).toBeNull();

    change('#language', 'ar');
    expect(readQr(get('.code svg'))).toBe(sampleUrl + '?lang=ar');
    expect(get('.goal-pill')).toBeNull();

    // Every exact goal key supported by pae-study.html encodes cleanly with & without language
    for (const goalKey of Object.keys(byGoal)) {
      change('#language', '');
      change('#goal', goalKey);
      const goalOnlyUrl = sampleUrl + '?goal=' + goalKey;
      expect(get('.address').textContent).toBe(goalOnlyUrl);
      expect(readQr(get('.code svg'))).toBe(goalOnlyUrl);
      expect(get('.goal-pill').textContent).toContain(ui.en[goalKey]);

      change('#language', 'ar');
      const langAndGoalUrl = sampleUrl + '?lang=ar&goal=' + goalKey;
      expect(get('.card').dir).toBe('rtl');
      expect(get('.brand bdi').textContent).toBe(languages.find(l => l.code === 'ar').name);
      expect(get('.goal-pill').textContent).toContain(ui.ar[goalKey]);
      expect(get('.address').textContent).toBe(langAndGoalUrl);
      expect(get('.address').dir).toBe('ltr');
      expect(readQr(get('.code svg'))).toBe(langAndGoalUrl);
    }

    // Starter pack propagates selected starting goal and reverts cleanly when cleared
    change('#format', 'starter');
    change('#goal', 'citizen');
    const starterCards = all('#sheet article.card');
    expect(starterCards).toHaveLength(4);
    for (const card of starterCards) {
      const expected = sampleUrl + '?lang=' + card.lang + '&goal=citizen';
      expect(card.querySelector('.address').textContent).toBe(expected);
      expect(readQr(card.querySelector('.code svg'))).toBe(expected);
      expect(card.querySelector('.goal-pill').textContent).toContain(ui[card.lang].citizen);
    }
    change('#goal', '');
    for (const card of all('#sheet article.card')) {
      expect(card.querySelector('.address').textContent).toBe(sampleUrl + '?lang=' + card.lang);
      expect(card.querySelector('.goal-pill')).toBeNull();
    }

    // 17-page language book (#print-set) remains untouched and private
    change('#goal', 'job');
    get('#find').click();
    get('#print-set').click();
    expect(all('#set-pages article')).toHaveLength(16);
    expect(get('#set-pages').textContent).not.toContain('goal=');
    expect(get('#set-pages').textContent).not.toContain('https:');
    window.dispatchEvent(new window.Event('afterprint'));
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  }, 30000);
});

describe('PAE staff friction reducer 2: 3-panel visual Save to Home Screen picture card', () => {
  it('renders pure-inline-SVG iPhone & Android 3-step guides localized across all 16 languages with RTL bidi isolation', () => {
    const { window, get, all, change } = startWelcome();
    const card = get('#home-screen-card');
    expect(card.tagName).toBe('SECTION');
    expect(card.hidden).toBe(false);
    expect(card.getAttribute('aria-labelledby')).toBe('home-screen-heading');
    expect(get('article + article')).toBeNull();

    // Both platforms shown by default (2 platform groups, 3 panels each = 6 inline SVGs)
    expect(all('#home-screen-panels .platform-group')).toHaveLength(2);
    const iphoneSteps = all('#home-screen-panels [data-platform="iphone"] .home-steps li');
    const androidSteps = all('#home-screen-panels [data-platform="android"] .home-steps li');
    expect(iphoneSteps).toHaveLength(3);
    expect(androidSteps).toHaveLength(3);
    expect(card.textContent).toContain('Safari');
    expect(card.textContent).toContain('Share');
    expect(card.textContent).toContain('Add to Home Screen');
    expect(card.textContent).toContain('Chrome');
    expect(card.textContent).toContain('Add to Home screen');

    // Pure inline SVGs with accessible decorative attributes and zero external assets
    const svgs = all('#home-screen-panels svg');
    expect(svgs).toHaveLength(6);
    for (const svg of svgs) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.getAttribute('viewBox')).toBe('0 0 140 160');
      expect(svg.innerHTML).not.toMatch(/https?:|url\(|<image/i);
    }
    expect(card.querySelector('img,a,iframe,script')).toBeNull();

    // Capture English baseline for 0-bleed comparison
    const readHomeCopy = () => ({
      eyebrow: get('#home-screen-eyebrow').textContent.trim(),
      heading: get('#home-screen-heading').textContent.trim(),
      sub: get('#home-screen-sub').textContent.trim(),
      steps: all('#home-screen-panels .home-steps li').map(li => ({
        title: li.querySelector('.home-step-cap strong').textContent.trim(),
        full: li.querySelector('.home-step-cap').textContent.trim()
      }))
    });
    const enHome = readHomeCopy();
    expect(enHome.steps).toHaveLength(6);

    // Verify all 16 PAE languages have complete, non-empty localization with 0 English fallback bleed
    expect(languages).toHaveLength(16);
    for (const { code, name, dir } of languages) {
      change('#language', code);
      const badge = get('#home-screen-lang');
      expect(badge.hidden, code).toBe(false);
      expect(badge.lang, code).toBe(code);
      expect(badge.dir, code).toBe(dir);
      expect(badge.textContent, code).toBe(name);

      expect(card.lang, code).toBe(code);
      expect(card.dir, code).toBe(dir);
      expect(get('#home-screen-sub').lang, code).toBe(code);
      expect(get('#home-screen-sub').dir, code).toBe(dir);
      expect(get('#home-screen-panels').lang, code).toBe(code);
      expect(get('#home-screen-panels').dir, code).toBe(dir);

      const localized = readHomeCopy();
      expect(localized.eyebrow, code).toBeTruthy();
      expect(localized.heading, code).toBeTruthy();
      expect(localized.sub, code).toBeTruthy();
      expect(localized.steps, code).toHaveLength(6);
      expect(card.textContent, code).not.toMatch(/\{\{|\}\}/);

      // Literal English phone OS menu labels remain quoted/visible for matching on device
      for (const osLabel of ['Share', 'Add to Home Screen', 'Add', 'Add to Home screen', 'Install app']) {
        expect(card.textContent, code + ' missing OS label ' + osLabel).toContain(osLabel);
      }

      if (code !== 'en') {
        expect(localized.eyebrow, code + ' eyebrow').not.toBe(enHome.eyebrow);
        expect(localized.heading, code + ' heading').not.toBe(enHome.heading);
        expect(localized.sub, code + ' sub').not.toBe(enHome.sub);
        localized.steps.forEach((step, idx) => {
          expect(step.title, `${code} step ${idx} title`).toBeTruthy();
          expect(step.title, `${code} step ${idx} title bleed`).not.toBe(enHome.steps[idx].title);
          expect(step.full, `${code} step ${idx} detail bleed`).not.toBe(enHome.steps[idx].full);
        });
      }

      if (['ar', 'ps', 'fa'].includes(code)) {
        expect(card.dir, code).toBe('rtl');
        expect(get('#home-screen-panels').dir, code).toBe('rtl');
        const bdiTexts = all('#home-screen-panels bdi[dir="ltr"]').map(el => el.textContent);
        for (const osLabel of ['Share', 'Add to Home Screen', 'Add', 'Add to Home screen', 'Install app']) {
          expect(bdiTexts.some(t => t.includes(osLabel)), `${code} <bdi dir="ltr"> for ${osLabel}`).toBe(true);
        }
        for (const art of all('#home-screen-panels .home-step-art')) {
          expect(art.dir, code).toBe('ltr');
        }
      }
    }

    // Platform selector filters cleanly to iPhone-only or Android-only
    change('#language', '');
    change('#home-guide-platform', 'iphone');
    expect(all('#home-screen-panels .platform-group')).toHaveLength(1);
    expect(get('#home-screen-panels [data-platform="iphone"]')).toBeTruthy();
    expect(get('#home-screen-panels [data-platform="android"]')).toBeNull();

    change('#home-guide-platform', 'android');
    expect(all('#home-screen-panels .platform-group')).toHaveLength(1);
    expect(get('#home-screen-panels [data-platform="android"]')).toBeTruthy();
    expect(get('#home-screen-panels [data-platform="iphone"]')).toBeNull();

    change('#home-guide-platform', 'both');
    expect(all('#home-screen-panels .platform-group')).toHaveLength(2);

    // Checkbox cleanly toggles visibility on screen and print
    get('#show-home-guide').checked = false;
    get('#show-home-guide').dispatchEvent(new window.Event('change', { bubbles: true }));
    expect(card.hidden).toBe(true);
    expect(get('#home-guide-options').hidden).toBe(true);
    expect(get('#companions').hidden).toBe(false);
  });
});

describe('PAE staff friction reducer 3: Waitlist "While You Wait for PAE" reality card', () => {
  it('localizes default intake copy into all 16 languages, preserves custom staff overrides safely, blocks PII, and restores localized defaults on reset', () => {
    const { window, get, all, change } = startWelcome();
    const card = get('#waitlist-card');
    expect(card.tagName).toBe('SECTION');
    expect(card.hidden).toBe(false);
    expect(card.textContent).toContain('14 Locust St');
    expect(card.textContent).toContain('Photo ID');
    expect(card.textContent).toContain('phone number or address changes');
    expect(card.textContent).toContain('does not change your place on the PAE waitlist');

    const readWaitlistCopy = () => {
      const boxes = {};
      for (const li of all('#waitlist-grid li')) {
        boxes[li.dataset.waitlistField] = {
          title: li.querySelector('h3').textContent.trim(),
          body: li.querySelector('p').textContent.trim()
        };
      }
      return {
        eyebrow: get('#waitlist-eyebrow').textContent.trim(),
        heading: get('#waitlist-heading').textContent.trim(),
        voluntary: get('#waitlist-voluntary').textContent.trim(),
        boxes
      };
    };
    const enWaitlist = readWaitlistCopy();
    expect(Object.keys(enWaitlist.boxes)).toEqual(['hours', 'bring', 'contact', 'practice']);

    // Switching languages dynamically localizes all 4 boxes + heading + voluntary banner across all 16 languages
    for (const { code, dir, name } of languages) {
      change('#language', code);
      expect(card.lang, code).toBe(code);
      expect(card.dir, code).toBe(dir);
      expect(get('#waitlist-grid').lang, code).toBe(code);
      expect(get('#waitlist-grid').dir, code).toBe(dir);
      expect(get('#waitlist-voluntary').lang, code).toBe(code);
      expect(get('#waitlist-voluntary').dir, code).toBe(dir);
      expect(get('#waitlist-lang').textContent, code).toBe(name);
      expect(card.textContent, code).not.toMatch(/\{\{|\}\}/);

      const loc = readWaitlistCopy();
      expect(loc.boxes.hours.body, code).toContain('Portland Adult Education · 14 Locust St, Portland, ME');
      for (const field of ['hours', 'bring', 'contact', 'practice']) {
        expect(loc.boxes[field].title, `${code}.${field}.title`).toBeTruthy();
        expect(loc.boxes[field].body, `${code}.${field}.body`).toBeTruthy();
      }
      if (code !== 'en') {
        expect(loc.eyebrow, code + ' eyebrow').not.toBe(enWaitlist.eyebrow);
        expect(loc.heading, code + ' heading').not.toBe(enWaitlist.heading);
        expect(loc.voluntary, code + ' voluntary').not.toBe(enWaitlist.voluntary);
        for (const field of ['hours', 'bring', 'contact', 'practice']) {
          expect(loc.boxes[field].title, `${code}.${field}.title bleed`).not.toBe(enWaitlist.boxes[field].title);
          expect(loc.boxes[field].body, `${code}.${field}.body bleed`).not.toBe(enWaitlist.boxes[field].body);
        }
        expect(get('#waitlist-local-note').hidden, code).toBe(false);
        expect(get('#waitlist-local-note').lang, code).toBe(code);
        expect(get('#waitlist-local-note').dir, code).toBe(dir);
        expect(get('#waitlist-local-note').textContent, code).toBe(ui[code].lab);
      } else {
        expect(get('#waitlist-local-note').hidden).toBe(true);
      }

      if (['ar', 'ps', 'fa'].includes(code)) {
        const hoursBdi = all('#waitlist-grid [data-waitlist-field="hours"] bdi[dir="ltr"]').map(el => el.textContent);
        expect(hoursBdi.some(t => t.includes('Portland Adult Education · 14 Locust St, Portland, ME')), code).toBe(true);
      }
    }

    // Valid URL enables print
    change('#language', '');
    change('#address', sampleUrl);
    expect(get('#print').disabled).toBe(false);

    // Custom program details render safely via textContent (no HTML injection)
    change('#waitlist-hours', '14 Locust St · Room 2 · Mon–Thu 9:00 AM–3:00 PM');
    change('#waitlist-note', 'Take <b>METRO Bus 2</b> to Monument Square.');
    expect(card.textContent).toContain('14 Locust St · Room 2 · Mon–Thu 9:00 AM–3:00 PM');
    expect(card.textContent).toContain('Program note: Take <b>METRO Bus 2</b> to Monument Square.');
    expect(card.querySelector('#waitlist-custom-note b')).toBeNull();
    expect(get('#print').disabled).toBe(false);

    // Switching to RTL Arabic preserves staff's custom hours while keeping unedited fields localized in Arabic
    change('#language', 'ar');
    const arCustom = readWaitlistCopy();
    expect(arCustom.boxes.hours.body).toBe('14 Locust St · Room 2 · Mon–Thu 9:00 AM–3:00 PM');
    expect(arCustom.boxes.bring.body).not.toBe(enWaitlist.boxes.bring.body);
    expect(arCustom.boxes.contact.body).not.toBe(enWaitlist.boxes.contact.body);
    expect(get('#waitlist-custom-note').textContent).toContain('Take <b>METRO Bus 2</b> to Monument Square.');
    expect(get('#waitlist-custom-note b')).toBeNull();
    expect(get('#waitlist-local-note').hidden).toBe(false);
    expect(get('#waitlist-local-note').dir).toBe('rtl');
    expect(get('#waitlist-local-note').lang).toBe('ar');
    expect(get('#waitlist-local-note').textContent).toBe(ui.ar.lab);

    // Zero-PII guard blocks emails, SSNs, and learner-name markers from preview and print
    for (const badNote of [
      'Contact learner@example.org for updates',
      'ID 123-45-6789',
      'Student name: Amina Ali'
    ]) {
      change('#waitlist-note', badNote);
      expect(get('#waitlist-note').getAttribute('aria-invalid'), badNote).toBe('true');
      expect(get('#waitlist-pii-warning').hidden, badNote).toBe(false);
      expect(get('#waitlist-custom-note').hidden, badNote).toBe(true);
      expect(card.textContent, badNote).not.toContain(badNote);
      expect(get('#print').disabled, badNote).toBe(true);
      expect(window.document.body.classList.contains('ready'), badNote).toBe(false);
    }

    // Zero-PII guard on customized hours field falls back safely to localized default without leaking PII
    change('#waitlist-hours', 'Student name: Amina Ali');
    expect(get('#waitlist-hours').getAttribute('aria-invalid')).toBe('true');
    expect(card.textContent).not.toContain('Amina Ali');
    expect(readWaitlistCopy().boxes.hours.body).toContain('Portland Adult Education · 14 Locust St, Portland, ME');
    expect(get('#print').disabled).toBe(true);

    // Reset restores localized defaults (Arabic while Arabic is active) and re-enables printing
    get('#waitlist-reset').click();
    expect(get('#waitlist-pii-warning').hidden).toBe(true);
    expect(get('#waitlist-hours').value).toContain('14 Locust St');
    expect(get('#waitlist-note').value).toBe('');
    expect(get('#print').disabled).toBe(false);
    const arRestored = readWaitlistCopy();
    expect(arRestored.boxes.hours.body).not.toBe(enWaitlist.boxes.hours.body);
    expect(arRestored.boxes.hours.body).toContain('Portland Adult Education · 14 Locust St, Portland, ME');

    // Unchecking both companion cards hides #companions completely
    get('#show-home-guide').checked = false;
    get('#show-home-guide').dispatchEvent(new window.Event('change', { bubbles: true }));
    get('#show-waitlist-card').checked = false;
    get('#show-waitlist-card').dispatchEvent(new window.Event('change', { bubbles: true }));
    expect(get('#waitlist-card').hidden).toBe(true);
    expect(get('#companions').hidden).toBe(true);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  });
});

describe('PAE staff friction reducer 4: Print flagged script (Recording Script Only) mode', () => {
  it('enforces strict CSP, prints ONLY audio-flagged items across sections, and preserves Print counts only privacy', () => {
    expect(reviewHtml).toContain("connect-src 'none'");
    expect(reviewHtml).toContain("form-action 'none'");
    const { window, get, all, change } = startReview();
    const styleBody = get('style').textContent;
    const scriptBody = get('script:not([type])').textContent;
    expect(reviewHtml).toContain("'sha256-" + createHash('sha256').update(styleBody).digest('base64') + "'");
    expect(reviewHtml).toContain("'sha256-" + createHash('sha256').update(scriptBody).digest('base64') + "'");

    change('#language', 'ar');

    // Clicking Print flagged script with 0 audio-flagged items shows status and does not print
    get('#print-flagged-script').click();
    expect(window.print).not.toHaveBeenCalled();
    expect(get('#script-notice').textContent).toContain('No items are flagged for re-recording');
    expect(window.document.body.classList.contains('printing-flagged-script')).toBe(false);

    // Mark items with mixed verdicts across sections:
    // 1) text.intro -> 'clear' (must be OMITTED)
    change('#find-item', 'intro');
    change('#rows li:not([hidden]) select', 'clear');
    // 2) text.lab -> 'words' only (must be OMITTED from recording script)
    change('#find-item', 'lab');
    change('#rows li:not([hidden]) select', 'words');
    change('#rows li:not([hidden]) textarea', 'Wording only tweak');
    // 3) text.privacyNotice -> 'sound' with note (must be INCLUDED)
    change('#find-item', 'privacyNotice');
    change('#rows li:not([hidden]) select', 'sound');
    change('#rows li:not([hidden]) textarea', 'Slow down ending <script>bad</script>');

    // Still 1 audio-flagged item in UI; also flag a word as 'both', a libGuide as 'sound', and a lesllaNum as 'both'
    change('#section', 'words');
    change('#find-item', 'interpreter');
    change('#rows li:not([hidden]) select', 'both');
    change('#rows li:not([hidden]) textarea', 'نطق أوضح لكلمة مترجم');

    change('#section', 'libGuide');
    const welcomeRow = get('[data-review-id="libGuide.libGuideWelcome"]');
    welcomeRow.querySelector('input[type="checkbox"]').click(); // Flag audio -> sound
    const esolRow = get('[data-review-id="libGuide.libGuideEsol"]');
    esolRow.querySelectorAll('input[type="checkbox"]')[1].click(); // Clear -> must be OMITTED

    change('#section', 'lesllaNum');
    const moneyRow = get('[data-review-id="lesllaNum.money-01"]');
    moneyRow.querySelector('textarea').value = 'السعر المعدل للتسجيل';
    moneyRow.querySelector('textarea').dispatchEvent(new window.Event('input'));
    moneyRow.querySelector('input[type="checkbox"]').click(); // Flag audio + edited wording -> both

    // Print flagged script!
    get('#print-flagged-script').click();
    expect(window.print).toHaveBeenCalledTimes(1);
    expect(window.document.body.classList.contains('printing-flagged-script')).toBe(true);
    const sheet = get('#flagged-script-sheet');
    expect(sheet.hidden).toBe(false);
    expect(sheet.querySelector('#flagged-script-title').textContent).toContain('Arabic');
    expect(sheet.querySelector('#flagged-script-title').textContent).toContain('4 flagged items');

    const rows = all('#flagged-script-rows tr');
    expect(rows.map(r => r.dataset.scriptId)).toEqual([
      'text.privacyNotice',
      'word.hlth-01',
      'libGuide.libGuideWelcome',
      'lesllaNum.money-01'
    ]);
    expect(rows.map(r => r.dataset.scriptSection)).toEqual([
      'Start and safety',
      'Words and phrases',
      'Library audio guides',
      'Everyday math prompts'
    ]);

    // Verify omitted items (unchecked, clear, wording-only) never appear
    expect(sheet.textContent).not.toContain('text.intro');
    expect(sheet.textContent).not.toContain('text.lab');
    expect(sheet.textContent).not.toContain('Wording only tweak');
    expect(sheet.textContent).not.toContain('libGuide.libGuideEsol');

    // Verify item ID, English text, localized RTL text, and safely escaped note
    const privacyRow = rows[0];
    expect(privacyRow.querySelector('.script-id').textContent).toBe('text.privacyNotice');
    expect(privacyRow.querySelector('.script-en [lang="en"]').textContent).toBe(ui.en.privacyNotice);
    expect(privacyRow.querySelector('.script-local .script-text').lang).toBe('ar');
    expect(privacyRow.querySelector('.script-local .script-text').dir).toBe('rtl');
    expect(privacyRow.querySelector('.script-local .script-text').textContent).toBe(ui.ar.privacyNotice);
    expect(privacyRow.querySelector('.script-note').textContent).toContain('Slow down ending <script>bad</script>');
    expect(privacyRow.querySelector('script')).toBeNull();

    const moneyScriptRow = rows[3];
    expect(moneyScriptRow.querySelector('.script-note').textContent).toContain('السعر المعدل للتسجيل');

    // afterprint cleans up the recording script sheet completely
    window.dispatchEvent(new window.Event('afterprint'));
    expect(window.document.body.classList.contains('printing-flagged-script')).toBe(false);
    expect(sheet.hidden).toBe(true);
    expect(sheet.childElementCount).toBe(0);

    // Print counts only privacy guarantee: #overview never exposes any notes or script content
    get('#show-progress').click();
    expect(get('#overview').hidden).toBe(false);
    expect(get('#overview').textContent).not.toContain('Slow down ending');
    expect(get('#overview').textContent).not.toContain('Wording only tweak');
    expect(get('#overview').textContent).not.toContain('السعر المعدل للتسجيل');
    get('#print-overview').click();
    expect(window.print).toHaveBeenCalledTimes(2);
    expect(window.document.body.classList.contains('printing-flagged-script')).toBe(false);
    expect(sheet.hidden).toBe(true);
    expect(sheet.childElementCount).toBe(0);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  });
});

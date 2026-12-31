// @vitest-environment node
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const page = readFileSync(resolve(root, 'desktop/web-app/public/pae-library.html'), 'utf8');
const data = JSON.parse(page.match(/<script id="pae-bank" type="application\/json">(.*?)<\/script>/)[1]);
const styleBody = page.match(/<style>([\s\S]*?)<\/style>/)[1];
const scriptBody = page.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];
const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);
const sessions = [];

function openSimpleUx({ scores, beforeParse, html = page, url = 'http://localhost/pae-library.html' } = {}) {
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
  const displayOf = el => win.getComputedStyle(el).display;
  return { win, $, click: id => $(id).click(), displayOf };
}

afterEach(() => {
  for (const win of sessions.splice(0)) win.close();
  vi.restoreAllMocks();
});

describe('PAE Learning Lab Wave D — Clean Learner UX & Audio-First Mode', () => {
  it('defaults to Learner Mode, shows a calm 4-Card Welcome Launcher, hides .pae-coach-only panels cleanly, and collapses secondary tools behind <details class="pae-more-tools">', () => {
    const { win, $, click, displayOf } = openSimpleUx();

    // Default mode is Learner Mode
    expect(win.document.documentElement.dataset.paeMode).toBe('learner');
    expect(win.document.body.dataset.paeMode).toBe('learner');
    expect($('pae-view-mode-switch').getAttribute('role')).toBe('group');
    expect($('pae-mode-learner').getAttribute('aria-pressed')).toBe('true');
    expect($('pae-mode-coach').getAttribute('aria-pressed')).toBe('false');

    // Calm 4-Card Welcome Launcher visible in Learner Mode (extra 3 studio cards hidden via .pae-coach-only)
    const allLauncherCards = Array.from($('goal-launchers').querySelectorAll('.launcher-card'));
    const visibleLauncherCards = allLauncherCards.filter(card => displayOf(card) !== 'none');
    expect(visibleLauncherCards).toHaveLength(4);
    expect(visibleLauncherCards.map(c => c.querySelector('strong').textContent)).toEqual([
      'Learn English',
      'High School Diploma / HiSET',
      'US Citizenship',
      'Job & Computer Skills',
    ]);

    // All Coordinator/Teacher-only panels stay in the DOM but are hidden visually in Learner Mode
    for (const coachId of ['pae-coach-banner', 'tvm-lab', 'playlist-lab', 'coach-rollup-lab', 'tutor-quick-launch']) {
      const panel = $(coachId);
      expect(panel, coachId).not.toBeNull();
      expect(panel.classList.contains('pae-coach-only')).toBe(true);
      expect(displayOf(panel)).toBe('none');
    }

    // Secondary dense controls are collapsed behind native <details class="pae-more-tools">
    const moreDisclosures = Array.from(win.document.querySelectorAll('details.pae-more-tools'));
    expect(moreDisclosures.length).toBeGreaterThanOrEqual(6);
    for (const det of moreDisclosures) {
      expect(det.open).toBe(false);
    }

    // Clicking "Choose what to practice (15-min self-check)" opens the Diagnostic disclosure cleanly
    expect($('welcome-diagnostic-link').textContent).toContain('15-min self-check');
    click('welcome-diagnostic-link');
    expect($('more-tools-diagnostic').open).toBe(true);
  });

  it('switches to Teacher / Coach Mode to reveal the teacher review, QR playlists, Coordinator CSV Rollup, Tutor Guides, and Coach Banner — and auto-switches on Coach quick-jump', () => {
    const { win, $, click, displayOf } = openSimpleUx();

    // Switch via top-bar Teacher / Coach button
    click('pae-mode-coach');
    expect(win.document.documentElement.dataset.paeMode).toBe('coach');
    expect(win.document.body.dataset.paeMode).toBe('coach');
    expect($('pae-mode-coach').getAttribute('aria-pressed')).toBe('true');
    expect($('pae-mode-learner').getAttribute('aria-pressed')).toBe('false');

    for (const coachId of ['pae-coach-banner', 'tvm-lab', 'playlist-lab', 'coach-rollup-lab', 'tutor-quick-launch']) {
      expect(displayOf($(coachId))).not.toBe('none');
    }
    // All 7 studio launcher cards become visible in Coach Mode
    const visibleCardsInCoach = Array.from($('goal-launchers').querySelectorAll('.launcher-card'))
      .filter(card => displayOf(card) !== 'none');
    expect(visibleCardsInCoach).toHaveLength(7);

    // Switch back to Learner Mode -> hides Coach panels again
    click('pae-mode-learner');
    expect(win.document.body.dataset.paeMode).toBe('learner');
    expect(displayOf($('tvm-lab'))).toBe('none');
    expect(displayOf($('playlist-lab'))).toBe('none');
    expect(displayOf($('coach-rollup-lab'))).toBe('none');

    // Auto-switch to Coach Mode when teacher clicks the Study Hours Coach quick-jump button
    click('studio-tab-hours');
    expect(displayOf($('hours-coach-teaser'))).not.toBe('none');
    click('hours-open-coach-tools');
    expect(win.document.body.dataset.paeMode).toBe('coach');
    expect($('pae-mode-coach').getAttribute('aria-pressed')).toBe('true');
    expect(displayOf($('tvm-lab'))).not.toBe('none');
    expect(displayOf($('playlist-lab'))).not.toBe('none');
    expect(displayOf($('coach-rollup-lab'))).not.toBe('none');
  });

  it('localizes the Learner/Coach mode toggle, Welcome Launcher, Diagnostic link, and Pre-Lit Big-Button toggle across all 16 PAE languages including Arabic, Pashto, and Persian RTL', () => {
    const { win, $ } = openSimpleUx();
    expect(data.i18n.order).toHaveLength(16);
    const waveDKeys = [
      'viewModeGroupLabel', 'viewModeLearner', 'viewModeCoach',
      'coachBannerTitle', 'coachBannerDesc',
      'welcomeLearnEnglish', 'welcomeHiset', 'welcomeCitizenship', 'welcomeJobComputer',
      'welcomeDiagnosticLink', 'moreToolsGeneric', 'prelitAudioFirstBtn',
    ];

    for (const code of data.i18n.order) {
      const langStrings = data.i18n.languages[code].strings;
      for (const key of waveDKeys) {
        expect(typeof langStrings[key]).toBe('string');
        expect(langStrings[key].trim().length).toBeGreaterThan(2);
      }

      $('ui-lang').value = code;
      $('ui-lang').dispatchEvent(new win.Event('change'));
      expect($('pae-mode-learner').textContent).toBe(langStrings.viewModeLearner);
      expect($('pae-mode-coach').textContent).toBe(langStrings.viewModeCoach);
      expect($('pae-view-mode-switch').getAttribute('aria-label')).toBe(langStrings.viewModeGroupLabel);
      expect($('welcome-diagnostic-link').textContent).toBe(langStrings.welcomeDiagnosticLink);
      expect($('prelit-audio-first-toggle').textContent).toBe(langStrings.prelitAudioFirstBtn);
      if (['ar', 'ps', 'fa'].includes(code)) {
        expect(win.document.documentElement.dir).toBe('rtl');
      } else {
        expect(win.document.documentElement.dir).toBe('ltr');
      }
    }
  });

  it('toggles Pre-Literate Audio-First Big-Button Mode (min-height: 64px high-contrast tap cards, speaker buttons, hides dense secondary text notes)', () => {
    const { $, click, displayOf } = openSimpleUx();
    click('studio-tab-esol');

    const toggle = $('prelit-audio-first-toggle');
    const lab = $('prelit-lab');
    expect(toggle).not.toBeNull();
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(lab.classList.contains('prelit-audio-first')).toBe(false);

    // Secondary notes are visible before toggling Audio-First Mode
    const phonemeCue = $('prelit-alpha-grid').querySelector('.prelit-phoneme');
    expect(displayOf(phonemeCue)).not.toBe('none');
    expect(displayOf($('prelit-summary'))).not.toBe('none');

    // Enable Audio-First Big-Button Mode
    click('prelit-audio-first-toggle');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(lab.classList.contains('prelit-audio-first')).toBe(true);
    expect(lab.dataset.audioFirst).toBe('true');

    // Dense secondary text notes are hidden visually
    expect(displayOf($('prelit-summary'))).toBe('none');
    expect(displayOf(phonemeCue)).toBe('none');
    const sightNote = $('prelit-sight-grid').querySelector('.prelit-secondary-note');
    expect(sightNote).not.toBeNull();
    expect(displayOf(sightNote)).toBe('none');

    // Prominent speaker buttons with min-height: 64px rule active
    const alphaSpeakBtn = $('prelit-alpha-grid').querySelector('.prelit-speak-btn');
    expect(alphaSpeakBtn.textContent).toContain('🔊');
    expect(styleBody).toMatch(/#prelit-lab\.prelit-audio-first[\s\S]*min-height:\s*64px/);

    // Toggle back off restores normal view cleanly
    click('prelit-audio-first-toggle');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(lab.classList.contains('prelit-audio-first')).toBe(false);
    expect(displayOf($('prelit-summary'))).not.toBe('none');
  });

  it('auto-activates Learner Mode with the assigned checklist banner when opening #playlist=<code>', () => {
    // Even if saved state had viewMode: 'coach', opening a student #playlist= link forces Learner Mode
    const { win, $, displayOf } = openSimpleUx({
      scores: { viewMode: 'coach' },
      url: 'http://localhost/pae-library.html#playlist=PAE-ESOL1',
    });

    expect(win.document.body.dataset.paeMode).toBe('learner');
    expect($('pae-mode-learner').getAttribute('aria-pressed')).toBe('true');
    expect($('assigned-playlist-banner').hidden).toBe(false);
    expect($('assigned-playlist-code').textContent).toBe('PAE-ESOL1');
    expect($('assigned-playlist-units').children.length).toBeGreaterThanOrEqual(2);
    expect(displayOf($('tvm-lab'))).toBe('none');
    expect(displayOf($('coach-rollup-lab'))).toBe('none');
  });

  it('auto-activates Teacher / Coach Mode and opens tab-hours when loaded with #coach or on hashchange to #coach', () => {
    // 1. Direct load with #coach (linked from pps-launch.html Door 4)
    const direct = openSimpleUx({ url: 'http://localhost/pae-library.html#coach' });
    expect(direct.win.document.documentElement.dataset.paeMode).toBe('coach');
    expect(direct.win.document.body.dataset.paeMode).toBe('coach');
    expect(direct.$('pae-mode-coach').getAttribute('aria-pressed')).toBe('true');
    expect(direct.$('tab-hours').hidden).toBe(false);
    expect(direct.displayOf(direct.$('tvm-lab'))).not.toBe('none');
    expect(direct.displayOf(direct.$('playlist-lab'))).not.toBe('none');
    expect(direct.displayOf(direct.$('coach-rollup-lab'))).not.toBe('none');

    // 2. Runtime hashchange to #coach from default Learner Mode
    const live = openSimpleUx();
    expect(live.win.document.body.dataset.paeMode).toBe('learner');
    live.win.location.hash = '#coach';
    live.win.dispatchEvent(new live.win.HashChangeEvent('hashchange'));
    expect(live.win.document.body.dataset.paeMode).toBe('coach');
    expect(live.$('tab-hours').hidden).toBe(false);
    expect(live.displayOf(live.$('tvm-lab'))).not.toBe('none');
  });

  it('preserves exact 237/237 pae_audio/ IDs, strict CSP SHA-256 hashes, zero storage/network/eval violations, and 3-way mirror parity', () => {
    // Strict CSP + exact SHA-256 hashes
    expect(page.includes("default-src 'none'")).toBe(true);
    expect(page.includes("connect-src 'none'")).toBe(true);
    expect(page.includes("base-uri 'none'")).toBe(true);
    expect(page.includes("form-action 'none'")).toBe(true);
    expect(page.includes("media-src 'self' blob:")).toBe(true);
    expect(page.includes("img-src data:")).toBe(true);
    for (const [, body] of page.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(page.includes("'sha256-" + sha256(body, 'base64') + "'")).toBe(true);
    }

    // Zero browser storage / external network / eval / external URLs
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|<script[^>]+src=|\bfetch\(/i.test(page)).toBe(false);
    expect(/\beval\s*\(|\bFunction\s*\(/.test(scriptBody)).toBe(false);
    expect(/https?:\/\//i.test(scriptBody)).toBe(false);

    // Exact 237/237 studio audio IDs preserved
    const audioIds = new Set();
    for (const m of data.esol.modules) audioIds.add('esol-' + m.id);
    for (const d of data.casasDocs.documents) audioIds.add('casas-' + d.id);
    for (const r of data.uscisPrep.readingSentences) audioIds.add('uscis-read-' + r.id);
    for (const w of data.uscisPrep.writingSentences) audioIds.add('uscis-write-' + w.id);
    for (const q of data.nmrc.questions) audioIds.add('nmrc-' + q.id);
    for (const rp of data.esolRoleplays.roleplays) {
      for (const turn of rp.turns) audioIds.add('roleplay-' + rp.id + '-' + turn.turnId);
    }
    for (const sh of data.esolRoleplays.shadowingDrills) audioIds.add('shadow-' + sh.id);
    for (const a of data.prelitPhonics.alphabet) audioIds.add(a.audioId);
    for (const w of data.prelitPhonics.sightWords) audioIds.add(w.audioId);
    for (const s of data.prelitPhonics.survivalSigns) audioIds.add(s.audioId);
    for (const d of data.prelitPhonics.audioMatchDrills) audioIds.add(d.audioId);
    expect(audioIds.size).toBe(237);

    // Check both entry pages against their own bundle pins.
    const rootHtml = readFileSync(resolve(root, 'pae-library.html'), 'utf8');
    const expectedHash = sha256(rootHtml);
    expect(page).toBe(rootHtml);
    for (const rel of ['desktop/web-app/public/pae-library.html', 'desktop/web-app/build/pae-library.html', 'desktop/app-build/pae-library.html']) {
      const full = resolve(root, rel);
      if (existsSync(full)) expect(readFileSync(full, 'utf8')).toBe(rootHtml);
    }
    const hubMod = readFileSync(resolve(root, 'test_prep_hub_module.js'), 'utf8');
    const { buildPaeStudy } = require('../dev-tools/build_pae_study.cjs');
    const bundle = buildPaeStudy();
    expect(bundle.library).toBe(rootHtml);
    expect(bundle.librarySha256).toBe(expectedHash);
    const guidedHtml = readFileSync(resolve(root, 'pae-study.html'), 'utf8');
    expect(bundle.sha256).toBe(sha256(guidedHtml));
    expect(bundle.sha256).not.toBe(bundle.librarySha256);
    const pins = JSON.parse(hubMod.match(/TEST_PREP_PAE_BUNDLE\s*=\s*(\{[^\n]+?\});/)[1]);
    expect(pins.librarySha256).toBe(bundle.librarySha256);
    expect(pins.sha256).toBe(bundle.sha256);
  });
});

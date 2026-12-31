import { Blob } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const page = readFileSync(resolve(root, 'desktop/web-app/public/pae-library.html'), 'utf8');
const data = JSON.parse(page.match(/<script id="pae-bank" type="application\/json">(.*?)<\/script>/)[1]);
const scriptBody = page.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];
const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);
const sessions = [];

function openV3({ scores, beforeParse, html = page } = {}) {
  if (scores) {
    html = html.replace('id="pae-start" type="application/json">{}', () =>
      'id="pae-start" type="application/json">' + JSON.stringify(scores).replace(/</g, '\\u003c'));
  }
  const { window: win } = new JSDOM(html, {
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

afterEach(() => {
  for (const win of sessions.splice(0)) win.close();
  vi.restoreAllMocks();
});

describe('PAE Learning Lab v3 Flagship Integration Suite', () => {
  it('enforces strict SHA-256 CSP, zero storage/network/eval/external-URL invariants, and complete v3 datasets', () => {
    expect(page.includes("default-src 'none'")).toBe(true);
    expect(page.includes("connect-src 'none'")).toBe(true);
    expect(page.includes("base-uri 'none'")).toBe(true);
    expect(page.includes("form-action 'none'")).toBe(true);
    expect(page.includes("media-src 'self' blob:")).toBe(true);
    expect(page.includes("img-src data:")).toBe(true);
    for (const [, body] of page.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(page.includes("'sha256-" + sha256(body, 'base64') + "'")).toBe(true);
    }
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|<script[^>]+src=|\bfetch\(/i.test(page)).toBe(false);
    expect(/\beval\s*\(|\bFunction\s*\(/.test(scriptBody)).toBe(false);
    expect(/https?:\/\//i.test(scriptBody)).toBe(false);

    expect(Object.keys(data.i18n.languages.en.strings).length).toBeGreaterThanOrEqual(85);
    expect(data.esolRoleplays.roleplays).toHaveLength(6);
    expect(data.esolRoleplays.roleplays.reduce((s, r) => s + r.turns.length, 0)).toBe(30);
    expect(data.esolRoleplays.shadowingDrills).toHaveLength(12);
    expect(data.phrasebook.categories).toHaveLength(5);
    expect(data.phrasebook.languages).toHaveLength(16);
    expect(data.phrasebook.phrases).toHaveLength(60);
    expect(data.diglitSandboxes.emailInbox.emails).toHaveLength(8);
    expect(data.diglitSandboxes.emailInbox.replyTask.steps).toHaveLength(5);
    expect(data.diglitSandboxes.portalForms.jobApplication.fields).toHaveLength(6);
    expect(data.diglitSandboxes.portalForms.passwordChallenge.samples).toHaveLength(5);
    expect(data.diglitSandboxes.fileOrganizer.files).toHaveLength(12);
    expect(data.diglitSandboxes.fileOrganizer.renamingChallenges).toHaveLength(3);
    expect(data.workforceSpecials.roadSigns).toHaveLength(18);
    expect(data.workforceSpecials.clinicalMath).toHaveLength(18);
  });

  it('provides an accessible 8-Tab Goal Studio with Arrow/Home/End keys, Arabic RTL labels, Goal Launchers, and internal jump-link routing', () => {
    const { win, $, click } = openV3();
    const tabs = Array.from($('studio-tabs').querySelectorAll('button[role="tab"]'));
    expect(tabs).toHaveLength(8);
    expect($('tab-dashboard').hidden).toBe(false);
    expect($('tab-esol').hidden).toBe(true);
    expect($('tab-hiset').hidden).toBe(true);

    // Keyboard navigation: ArrowRight -> tab-esol, End -> tab-hours, Home -> tab-dashboard
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect($('tab-esol').hidden).toBe(false);
    expect($('tab-dashboard').hidden).toBe(true);
    expect($('studio-tab-esol').getAttribute('aria-selected')).toBe('true');

    tabs[1].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect($('tab-hours').hidden).toBe(false);
    expect($('studio-tab-hours').getAttribute('aria-selected')).toBe('true');

    tabs[7].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect($('tab-dashboard').hidden).toBe(false);

    // Goal Launcher Card activates Tab 3 (HiSET)
    $('goal-launchers').querySelector('[data-launch-tab="tab-hiset"]').click();
    expect($('tab-hiset').hidden).toBe(false);
    expect($('tab-dashboard').hidden).toBe(true);

    // Switch to Arabic RTL: all 8 tab labels translate & ArrowLeft moves forward in RTL
    $('ui-lang').value = 'ar';
    $('ui-lang').dispatchEvent(new win.Event('change'));
    expect(win.document.documentElement.dir).toBe('rtl');
    expect($('studio-tab-hiset').textContent).toBe(data.i18n.languages.ar.strings.tabHiset);
    expect($('studio-tab-hours').textContent).toBe(data.i18n.languages.ar.strings.tabHours);

    // Internal Volunteer Tutor Quick-Launch jump link activates matching tab automatically
    const esolJump = $('tutor-guides-grid').querySelector('a[href="#esol-lab"]');
    esolJump.click();
    expect($('tab-esol').hidden).toBe(false);
    expect($('tab-hiset').hidden).toBe(true);

    const hisetJump = $('tutor-guides-grid').querySelector('a[href="#hiset-writing-lab"]');
    hisetJump.click();
    expect($('tab-hiset').hidden).toBe(false);
    expect($('tab-esol').hidden).toBe(true);

    // Click USCIS link from Dashboard interview box activates Tab 5 (USCIS)
    click('studio-tab-dashboard');
    win.document.querySelector('a[href="#uscis-suite"]').click();
    expect($('tab-uscis').hidden).toBe(false);
  });

  it('runs Full Timed HiSET Simulated Exam with Flag-for-Review, Choice Strike-Through, Formula Sheet, Safe Calculator, and Zero-Script Readiness Report', async () => {
    const downloads = [];
    const { win, $, click } = openV3({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:exam-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    click('studio-tab-hiset');
    $('hiset-exam-mode').value = 'quick-10';
    click('hiset-exam-start');
    expect($('hiset-exam-runner').hidden).toBe(false);
    expect($('hiset-exam-timer').textContent).toBe('15:00');
    expect($('hiset-exam-palette').children).toHaveLength(10);

    // Flag Question 1 and strike through choice A (button) and choice B (right-click)
    click('hiset-exam-flag');
    expect($('hiset-exam-flag').getAttribute('aria-pressed')).toBe('true');
    expect($('hiset-exam-palette').children[0].classList.contains('flagged')).toBe(true);

    $('hiset-exam-choices').querySelector('[data-strike-idx="0"]').click();
    expect($('hiset-exam-choices').children[0].classList.contains('struck')).toBe(true);
    $('hiset-exam-choices').children[1].dispatchEvent(new win.MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    expect($('hiset-exam-choices').children[1].classList.contains('struck')).toBe(true);

    // Open HiSET Math Formula Reference Sheet
    click('hiset-ref-toggle');
    expect($('hiset-math-ref').hidden).toBe(false);
    expect($('hiset-math-ref').textContent).toContain('Pythagorean');
    expect($('hiset-math-ref').textContent).toContain('Simple Interest');

    // Open Offline 4-Function + Sqrt Calculator and verify deterministic arithmetic (zero eval)
    click('hiset-calc-toggle');
    expect($('hiset-calc-drawer').hidden).toBe(false);
    $('hiset-calc-display').value = '(12 * 8) + 4';
    $('hiset-calc-keys').querySelector('[data-calc="="]').click();
    expect($('hiset-calc-display').value).toBe('100');
    $('hiset-calc-keys').querySelector('[data-calc="SQRT"]').click();
    expect($('hiset-calc-display').value).toBe('10');
    // Division by zero is rejected gracefully
    $('hiset-calc-display').value = '10/0';
    $('hiset-calc-keys').querySelector('[data-calc="="]').click();
    expect($('hiset-calc-note').textContent).toContain('no division by zero');

    // Answer all 10 questions correctly using the embedded HiSET bank
    const hisetBank = data.bank.find(p => p.id === 'hiset-complete-foundation-pilot');
    for (let i = 0; i < 10; i += 1) {
      $('hiset-exam-palette').children[i].click();
      const q = hisetBank.items.find(it => it.prompt === $('hiset-exam-prompt').textContent);
      expect(q).toBeDefined();
      $('hiset-exam-choices').querySelector(`input[value="${q.answerIndex}"]`).click();
    }
    click('hiset-exam-submit');
    expect($('hiset-exam-results').hidden).toBe(false);
    expect($('hiset-exam-score-headline').textContent).toContain('10 of 10 correct (100%)');
    expect($('hiset-exam-breakdown').querySelectorAll('tr')).toHaveLength(5);
    expect($('hiset-exam-breakdown').textContent).toContain('Practice target reached');
    expect($('hiset-exam-breakdown').textContent).not.toMatch(/ready to schedule/i);

    // Download Zero-Script Printable HiSET Coach Readiness Report HTML
    click('hiset-exam-report-btn');
    expect(downloads).toHaveLength(1);
    const html = await downloads[0].text();
    expect(html).toContain("script-src 'none'");
    expect(/<script\b/i.test(html)).toBe(false);
    expect(html).toContain('HiSET Coach Readiness Report');
    expect(html).toContain('Review your work with a teacher');
    expect(html).not.toMatch(/ready to schedule/i);
    expect(html).toContain('100%');
  });

  it('runs 6 ESOL Role-Plays, 12 Shadowing Drills with companion MP3 IDs, and private in-memory Voice Shadowing with immediate blob revocation', async () => {
    const createdAudios = [];
    const revokedUrls = [];
    const stopTrack = vi.fn();
    let mockRecorderInstance;

    const { $, click } = openV3({
      beforeParse(w) {
        w.Blob = Blob;
        w.Audio = class MockAudio {
          constructor(src) {
            this.src = src || '';
            this.playbackRate = 1;
            if (src) createdAudios.push(this);
          }
          canPlayType(type) { return type === 'audio/mpeg' ? 'probably' : ''; }
          pause() {}
          removeAttribute() {}
          play() { return Promise.resolve(); }
        };
        w.URL.createObjectURL = () => 'blob:voice-shadow-1';
        w.URL.revokeObjectURL = url => revokedUrls.push(url);
        w.navigator.mediaDevices = {
          getUserMedia: vi.fn(async () => ({ getTracks: () => [{ stop: stopTrack }] })),
        };
        w.MediaRecorder = class MockRecorder {
          constructor() {
            this.state = 'inactive';
            this.mimeType = 'audio/webm';
            mockRecorderInstance = this;
          }
          start() { this.state = 'recording'; }
          stop() {
            this.state = 'inactive';
            this.ondataavailable?.({ data: new Blob(['fake-audio'], { type: 'audio/webm' }) });
            this.onstop?.();
          }
        };
      },
    });

    click('studio-tab-esol');
    expect($('rp-scenario-list').children).toHaveLength(6);
    expect($('shadow-drills-grid').children).toHaveLength(12);

    // 1. Play Role-Play partner turn 1 -> ./pae_audio/roleplay-rp-clinic-t1.mp3
    click('rp-play-partner');
    expect(createdAudios.at(-1).src).toBe('./pae_audio/roleplay-rp-clinic-t1.mp3');
    click('rp-play-partner-slow');
    expect(createdAudios.at(-1).playbackRate).toBe(0.75);

    // 2. Pick best choice -> reveals warm coaching feedback, ideal model & cultural tip
    const turn1Best = data.esolRoleplays.roleplays[0].turns[0].choices.find(c => c.quality === 'best');
    $('rp-choices').querySelector(`[data-rp-choice="${turn1Best.id}"]`).click();
    expect($('rp-feedback').hidden).toBe(false);
    expect($('rp-fb-badge').textContent).toContain('Best Response');
    expect($('rp-cultural-tip').textContent.length).toBeGreaterThan(20);

    // 3. Record & compare voice shadowing -> creates blob URL and revokes immediately on Delete
    click('rp-record-btn');
    await vi.waitFor(() => expect(mockRecorderInstance?.state).toBe('recording'));
    click('rp-record-btn'); // stop recording
    expect($('rp-play-mine').hidden).toBe(false);
    expect($('rp-clear-mine').hidden).toBe(false);
    expect(stopTrack).toHaveBeenCalled();

    click('rp-clear-mine');
    expect(revokedUrls).toContain('blob:voice-shadow-1');
    expect($('rp-play-mine').hidden).toBe(true);

    // 4. Finish a role-play without adding an estimated time.
    for (let i = 0; i < 4; i += 1) click('rp-next-turn');
    expect($('rp-turn-pos').textContent).toBe('Turn 5 of 5');
    click('rp-finish-btn');
    expect($('rp-progress').textContent).toBe('1 of 6 scenarios completed');
    expect($('hours-total').textContent).toBe('0.00 hrs logged (0 min)');
    expect($('tvm-total-hours').textContent).toBe('0 of 26 units reviewed');

    // 5. Play Shadowing drill 1 -> ./pae_audio/shadow-sh-01.mp3
    $('shadow-drills-grid').querySelector('[data-shadow-id="sh-01"] button').click();
    expect(createdAudios.at(-1).src).toBe('./pae_audio/shadow-sh-01.mp3');

    // 6. Verify graceful unsupported-mic message in headless/no-mic environment
    const noMic = openV3();
    noMic.click('rp-record-btn');
    expect(noMic.$('rp-mic-note').textContent).toContain('unavailable');
  });

  it('filters the 16-Language Survival Phrasebook, handles Arabic RTL, and exports a Zero-Script Bilingual Pocket Study Card', async () => {
    const downloads = [];
    const { win, $, click } = openV3({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:pb-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    expect($('pb-grid').children).toHaveLength(60);
    expect(data.i18n.languages.en.strings.phrasebookTitle).toContain('16-Language');
    for (const code of data.i18n.order) {
      const title = data.i18n.languages[code].strings.phrasebookTitle;
      expect(title, `${code}.phrasebookTitle must reflect 16 languages`).toMatch(/(?:16|១៦|۱۶)/);
      expect(title, `${code}.phrasebookTitle must not have stale 12-language copy`).not.toMatch(/(?:12|១២|۱۲)/);
    }
    // Filter to Health & Clinic (12 phrases)
    $('pb-cat-filters').querySelector('[data-pb-cat="health-clinic"]').click();
    expect($('pb-grid').children).toHaveLength(12);

    // Switch phrasebook home language to Arabic -> RTL cell rendered
    $('pb-lang-select').value = 'ar';
    $('pb-lang-select').dispatchEvent(new win.Event('change'));
    const firstHome = $('pb-grid').querySelector('.pb-home');
    expect(firstHome.getAttribute('lang')).toBe('ar');
    expect(firstHome.getAttribute('dir')).toBe('rtl');

    // Print Bilingual Pocket Card (zero-script HTML)
    click('pb-print-pocket');
    expect(downloads).toHaveLength(1);
    const html = await downloads[0].text();
    expect(html).toContain("script-src 'none'");
    expect(/<script\b/i.test(html)).toBe(false);
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('Portland Survival Bilingual Pocket Study Card');
  });

  it('runs all 3 Interactive Digital Literacy Sandboxes (Email/Phishing + Reply, Job Form + Password Strength, File Organizer + Renaming)', () => {
    const { win, $, click } = openV3();
    click('studio-tab-diglit');

    // Sandbox 1: Email Inbox & Phishing Inspector + 5-Step Reply
    expect($('sb-email-list').children).toHaveLength(8);
    click('sb-mark-safe'); // first email is legitimate PAE reminder
    expect($('sb-email-feedback').textContent).toContain('Correct!');
    expect($('sb-email-score').textContent).toContain('1 of 8 inspected (1 correct)');

    // Click phishing email #5 (E-ZPass scam) and Report Phishing
    $('sb-email-list').children[4].click();
    click('sb-report-phish');
    expect($('sb-email-feedback').textContent).toContain('PHISHING / SCAM');
    expect($('sb-email-score').textContent).toContain('2 of 8 inspected (2 correct)');

    // Complete 5-step Professional Reply with optimal choices
    for (const step of data.diglitSandboxes.emailInbox.replyTask.steps) {
      $('sb-reply-steps').querySelector(`input[name="sb-reply-${step.id}"][value="${step.answer}"]`).click();
    }
    expect($('sb-reply-score').textContent).toBe('5 of 5 steps optimal');

    // Sandbox 2: Job Application Form Preset + Live Password Strength Meter
    click('sb-tab-portal');
    expect($('sb-panel-portal').hidden).toBe(false);
    click('sb-job-preset');
    expect($('sb-job-feedback').querySelectorAll('.metric-card.pass')).toHaveLength(6);

    $('sb-pw-input').value = '123456';
    $('sb-pw-input').dispatchEvent(new win.Event('input'));
    expect($('sb-pw-label').textContent).toContain('Weak');
    $('sb-pw-input').value = 'Maple*Lighthouse*48*Kayak';
    $('sb-pw-input').dispatchEvent(new win.Event('input'));
    expect($('sb-pw-label').textContent).toContain('Very Strong');

    // Sandbox 3: File & Folder Organizer + 3 Renaming Challenges
    click('sb-tab-files');
    expect($('sb-file-list').children).toHaveLength(12);
    for (const f of data.diglitSandboxes.fileOrganizer.files) {
      const sel = $('sb-file-list').querySelector(`[data-file-id="${f.id}"] select`);
      sel.value = f.targetFolder;
      sel.dispatchEvent(new win.Event('change'));
    }
    for (const r of data.diglitSandboxes.fileOrganizer.renamingChallenges) {
      $('sb-rename-list').querySelector(`input[name="sb-rename-${r.id}"][value="${r.answer}"]`).click();
    }
    expect($('sb-files-score').textContent).toBe('12 of 12 sorted · 3 of 3 renamed');
  });

  it('renders 18 pure-vector DOM SVG Maine Road Signs (zero image/script tags) and 18 CNA Clinical & Paycheck Math Drills', () => {
    const { $, click } = openV3();
    click('studio-tab-career');

    // 18 Pure-Vector SVG Road Signs
    const signCards = $('signs-study-grid').children;
    expect(signCards).toHaveLength(18);
    for (const card of signCards) {
      const svg = card.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg.querySelector('image')).toBeNull();
      expect(svg.querySelector('script')).toBeNull();
    }
    // Flip first sign (STOP)
    signCards[0].querySelector('button').click();
    expect(signCards[0].querySelector('.sign-rule').hidden).toBe(false);

    // Switch to Sign Quiz Mode and answer first question correctly
    click('signs-mode-quiz');
    expect($('signs-quiz-stage').hidden).toBe(false);
    const firstSign = data.workforceSpecials.roadSigns[0];
    $('signs-q-choices').children[firstSign.quiz.answer].click();
    expect($('signs-q-fb').textContent).toContain('Correct');
    expect($('signs-quiz-score').textContent).toBe('1 of 18 quizzed (1 correct)');

    // 18 CNA Clinical & Paycheck Math Drills
    expect($('cm-list').children).toHaveLength(18);
    $('cm-topic-filters').querySelector('[data-cm-topic="Military Time"]').click();
    expect($('cm-list').children).toHaveLength(4);
    const firstMath = data.workforceSpecials.clinicalMath[0];
    $('cm-list').querySelector(`input[name="cm-${firstMath.id}"][value="${firstMath.answer}"]`).click();
    expect($('cm-progress').textContent).toBe('1 of 18 answered (1 correct)');
    expect($('cm-list').querySelector('details ol').children.length).toBeGreaterThanOrEqual(2);
  });

  it('separates samples from imported practice, protects CSV formulas, and clears a borrowed device', async () => {
    const downloads = [];
    const { win, $, click } = openV3({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:rollup-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    click('studio-tab-hours');
    click('rollup-load-sample');
    expect($('rollup-output').hidden).toBe(false);
    expect($('rollup-status-badge').textContent).toBe('Sample · 5 files · 5 learners');
    expect($('rollup-honor-badges').textContent).toContain('PAE-Casco-42');
    expect($('rollup-honor-badges').textContent).toContain('★ 40 h');
    expect($('rollup-hiset-alerts').textContent).toContain('review practice with a teacher');
    expect($('rollup-output').textContent).not.toMatch(/post-test|ready to schedule/i);
    expect($('rollup-hiset-alerts-box').hidden).toBe(false);
    expect($('rollup-hiset-alerts').children).toHaveLength(2);

    click('rollup-export-csv');
    const sample = await downloads[0].text();
    expect(sample.match(/"Fictional sample"/g)).toHaveLength(5);
    expect(sample).toContain('PAE-Casco-42');

    // Loading a learner's file must remove every sample row.
    const evilCsv = 'learner_code,session_date,program_track,activity_note,minutes\r\n"=CMD|calc",2027-04-16,HiSET,HiSET Mock: 85%,600\r\n';
    const mockFile = new win.File([evilCsv], 'evil.csv', { type: 'text/csv' });
    Object.defineProperty($('rollup-file-input'), 'files', { value: [mockFile], configurable: true });
    $('rollup-file-input').dispatchEvent(new win.Event('change'));
    await vi.waitFor(() => expect($('rollup-status-badge').textContent).toMatch(/^1 file · 1 learner/));
    expect($('rollup-output').textContent).not.toContain('PAE-Casco-42');

    // Export combined formula-guarded CSV
    click('rollup-export-csv');
    expect(downloads).toHaveLength(2);
    const outCsv = await downloads[1].text();
    expect(outCsv).toContain('learner_code,sessions,reported_minutes,reported_practice_hours,top_study_area,milestone_tier,hiset_practice_pct,record_type');
    expect(outCsv.trim().split(/\r?\n/)).toHaveLength(2);
    expect(outCsv).toContain(',1,600,10.00,');
    expect(outCsv).toContain('85%,"Independent practice only"');
    expect(outCsv).toContain('"\'=CMD|calc"');
    expect(outCsv).not.toMatch(/PAE-Casco-42|Fictional sample|WIOA|proxy.hours|post-test/i);

    // Clear on borrowed device wipes Coordinator Rollup too!
    click('clear-hours');
    expect($('rollup-output').hidden).toBe(true);
    expect($('rollup-status-badge').textContent).toBe('0 files loaded');
  });
});

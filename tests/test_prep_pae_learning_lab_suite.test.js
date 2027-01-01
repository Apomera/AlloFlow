import { Blob } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const page = readFileSync(resolve(root, 'desktop/web-app/public/pae-library.html'), 'utf8');
const data = JSON.parse(page.match(/<script id="pae-bank" type="application\/json">(.*?)<\/script>/)[1]);
const sessions = [];

function openLab({ scores, beforeParse, html = page } = {}) {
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

describe('PAE Learning Lab 100% Instructional Suite', () => {
  it('ships 600 offline items, 25 ESOL/Workforce modules, 14 Digital Literacy modules, and zero network/storage APIs', () => {
    expect(data.bank).toHaveLength(3);
    expect(data.credentials).toHaveLength(3);
    expect(data.credentials.map(c => c.title)).toEqual(['Maine CNA', 'Driver & CDL-B', 'ACCUPLACER']);
    expect(data.credentials.reduce((s, p) => s + p.items.length, 0)).toBe(300);
    expect(data.esol.modules).toHaveLength(25);
    expect(data.esol.placementFinder).toHaveLength(5);
    expect(data.diglit.modules).toHaveLength(14);
    for (const module of data.diglit.modules) expect(module).not.toHaveProperty('tvmHours');
    expect(data.diglit.modules.reduce((s, m) => s + m.tasks.length, 0)).toBe(70);
    expect(data.diglit.typingPracticeLink).toBe('#diglit-typing-input');
    expect(page.includes("connect-src 'none'")).toBe(true);
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|<script[^>]+src=|\bfetch\(/i.test(page)).toBe(false);
  });

  it('runs Waitlist Self-Study Mode, filters ESOL 1-5 & Workforce tracks, plays local speech only, and logs completion', () => {
    const speak = vi.fn();
    const voices = [{ lang: 'en-US', localService: true }];
    const { $, click } = openLab({
      beforeParse(w) {
        w.speechSynthesis = { getVoices: () => voices, speak, cancel: vi.fn() };
        w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      },
    });
    expect($('esol-grid').children).toHaveLength(25);
    click('waitlist-toggle');
    expect($('waitlist-body').hidden).toBe(false);
    // Three correct answers narrow the practice choices without assigning a level.
    data.esol.placementFinder.forEach((q, idx) => {
      const pick = idx < 3 ? q.answerIndex : (q.answerIndex + 1) % q.choices.length;
      $('waitlist-quiz').querySelector(`input[name="wl-${q.id}"][value="${pick}"]`).click();
    });
    click('waitlist-score-btn');
    expect($('waitlist-result').textContent).toContain('3 of 5 correct');
    expect($('waitlist-result').textContent).toContain('Only your program can determine placement');
    expect($('waitlist-result').textContent).not.toMatch(/ESOL Level|NRS|EFL/i);
    expect($('esol-grid').children).toHaveLength(3);

    // Filter to Healthcare/CNA workforce track
    $('esol-filters').querySelector('[data-esol-filter="healthcare-cna"]').click();
    expect($('esol-grid').children).toHaveLength(2);
    $('esol-grid').querySelector('button').click();
    expect($('esol-view').hidden).toBe(false);
    expect($('esol-transcript').hidden).toBe(true);
    click('esol-play');
    expect(speak).toHaveBeenCalledOnce();
    expect(speak.mock.calls[0][0].voice).toBe(voices[0]);
    click('esol-toggle-script');
    expect($('esol-transcript').hidden).toBe(false);
    // Test shadowing local audio button
    $('esol-shadow-list').querySelector('button').click();
    expect(speak).toHaveBeenCalledTimes(2);
    click('esol-complete-btn');
    expect($('esol-progress').textContent).toBe('1 of 25 lessons completed');
    expect($('hours-total').textContent).toBe('0.00 hrs logged (0 min)');
    expect($('tvm-total-hours').textContent).toBe('0 of 26 units reviewed');
  });

  it('runs Digital Literacy Skills Lab tasks, links cleanly to Typing Practice, and logs module completion', () => {
    const { $, click } = openLab();
    expect($('diglit-grid').children).toHaveLength(14);
    expect($('typing-link').getAttribute('href')).toBe('#diglit-typing-input');
    expect($('typing-link').hasAttribute('target')).toBe(false);
    click('typing-link');
    expect($('diglit-typing-input').ownerDocument.activeElement).toBe($('diglit-typing-input'));
    $('diglit-grid').querySelector('[data-diglit-mod="dl-scam-safety"] button').click();
    expect($('diglit-view').hidden).toBe(false);
    expect($('diglit-mod-title').textContent).toBe('Internet & Scam Safety');
    expect($('diglit-checklist').querySelectorAll('input[type="checkbox"]')).toHaveLength(4);
    $('diglit-tasks').querySelector('input[name="dl-task-0"][value="0"]').click();
    expect($('diglit-tasks').querySelector('.quiz-fb').textContent).toContain('Correct');
    click('diglit-complete-btn');
    expect($('diglit-progress').textContent).toBe('1 of 14 modules completed');
    expect($('hours-total').textContent).toBe('0.00 hrs logged (0 min)');
    expect($('tvm-total-hours').textContent).toBe('0 of 26 units reviewed');
  });

  it('practices the 3 new PAE credential packs (Maine CNA, Driver/CDL-B, ACCUPLACER) and tracks accuracy', () => {
    const { $, click } = openLab();
    expect($('cred-tracks').children).toHaveLength(3);
    $('cred-tracks').children[1].click(); // Driver & CDL-B
    expect($('cred-coverage').textContent).toBe('0 of 100 tried');
    click('cred-practice-btn');
    const cdl = data.credentials[1];
    for (let i = 0; i < 5; i += 1) {
      const item = cdl.items.find(q => q.prompt === $('prompt').textContent);
      expect(item).toBeDefined();
      $('options').querySelector(`input[value="${item.answerIndex}"]`).click();
      click('check');
      click('advance');
    }
    expect($('result').textContent).toBe('5 of 5 correct');
    click('done');
    expect($('cred-coverage').textContent).toBe('5 of 100 tried');
    expect($('cred-domains').textContent).toContain('100%');
  });

  it('requires confirmation of legacy time and each manual entry before counting personal milestones', () => {
    const { $, click, win } = openLab({ scores: {
      studyLog: [{ minutes: 15, note: 'Earlier module estimate' }],
    } });
    expect($('hours-total').textContent).toBe('0.00 hrs logged (0 min)');
    expect($('hours-tbody').textContent).toContain('Earlier module estimate');
    $('hours-tbody').querySelector('button').click();
    expect($('hours-total').textContent).toBe('0.25 hrs logged (15 min)');
    for (const input of ['0', '-1', '1.5', '301']) {
      $('custom-min').value = input;
      click('add-custom-min');
      expect($('hours-total').textContent).toBe('0.25 hrs logged (15 min)');
    }
    for (const [entry, total, milestone] of [[15, 30, '30 min'], [30, 60, '1 h'], [60, 120, '1 h'], [60, 180, '3 h']]) {
      const before = $('hours-total').textContent;
      win.document.querySelector('[data-quick-min="' + entry + '"]').click();
      expect($('custom-min').value).toBe(String(entry));
      expect($('hours-total').textContent).toBe(before);
      click('add-custom-min');
      expect($('hours-total').textContent).toContain('(' + total + ' min)');
      expect($('milestone-badge').textContent).toBe('★ ' + milestone);
      expect($('custom-min').value).toBe('');
    }
    expect($('tvm-total-hours').textContent).toBe('0 of 26 units reviewed');
  });

  it('pauses the timer when hidden and logs only whole minutes on request, excluding older estimates', async () => {
    const downloads = [];
    const { $, click, win } = openLab({
      scores: { studyLog: [{ minutes: 30, note: 'Older estimate' }] },
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:timer'; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    const timer = vi.spyOn(win, 'setInterval').mockReturnValue(123);
    const pause = vi.spyOn(win, 'clearInterval');
    Object.defineProperty(win.document, 'hidden', { value: false, configurable: true });
    click('timer-toggle');
    const [tick, delay] = timer.mock.calls[0];
    expect(delay).toBe(1000);
    for (let i = 0; i < 59; i++) tick();
    expect($('timer-log').disabled).toBe(true);
    Object.defineProperty(win.document, 'hidden', { value: true, configurable: true });
    win.document.dispatchEvent(new win.Event('visibilitychange'));
    expect(pause).toHaveBeenCalledWith(123);
    expect($('hours-total').textContent).toBe('0.00 hrs logged (0 min)');

    Object.defineProperty(win.document, 'hidden', { value: false, configurable: true });
    win.document.dispatchEvent(new win.Event('visibilitychange'));
    expect(timer).toHaveBeenCalledOnce();
    click('timer-toggle');
    for (let i = 0; i < 32; i++) timer.mock.calls[1][0]();
    expect($('timer-log').disabled).toBe(false);
    expect($('hours-total').textContent).toBe('0.00 hrs logged (0 min)');
    click('timer-log');
    expect($('timer-display').textContent).toBe('00:31');
    expect($('timer-log').disabled).toBe(true);
    expect($('hours-total').textContent).toContain('(1 min)');
    expect(downloads).toHaveLength(0);

    click('export-csv');
    const csv = await downloads[0].text();
    expect(csv.trim().split(/\r?\n/)).toHaveLength(2);
    expect(csv).toContain(',1,"Learner timer","Independent practice only"');
    expect(csv).not.toContain('Older estimate');
  });

  it('celebrates 10 hours, guards learner-requested practice CSVs, persists a private copy, and clears a borrowed device', async () => {
    const downloads = [];
    const { win, $, click } = openLab({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:csv-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    // Inject formula-injection payloads into pseudonym code and activity note
    $('learner-code').value = '=CMD|" /C calc"!A0';
    $('learner-code').dispatchEvent(new win.Event('input'));
    $('log-note').value = '+SUM(A1:A5)';
    $('custom-min').value = '300';
    click('add-custom-min');
    $('log-note').value = '-2+3@HYPERLINK("http://evil")';
    $('custom-min').value = '300';
    click('add-custom-min');

    // 600 min = 10.00 hrs -> 10-hour milestone celebration triggered!
    expect($('hours-total').textContent).toContain('10.00 hrs logged (600 min)');
    expect($('milestone-box').classList.contains('celebrate')).toBe(true);
    expect($('milestone-badge').textContent).toBe('★ 10 h');
    expect(downloads).toHaveLength(0);
    expect($('tvm-total-hours').textContent).toBe('0 of 26 units reviewed');

    // Export only personal practice rows and check formula-injection protection.
    click('export-csv');
    expect(downloads).toHaveLength(1);
    const csv = await downloads[0].text();
    expect(csv).toContain('learner_code,session_date,program_track,activity_note,minutes,practice_source,record_type');
    expect(csv).toContain('"\'=CMD|"" /C calc""!A0"');
    expect(csv).toContain('"\'+SUM(A1:A5)"');
    expect(csv).toContain('"\'-2+3@HYPERLINK(""http://evil"")"');
    expect(csv.trim().split(/\r?\n/)).toHaveLength(3);
    expect(csv.match(/,300,"Self-reported","Independent practice only"/g)).toHaveLength(2);
    expect(csv).not.toMatch(/proxy_hours|attendance|WIOA|MaineSTARS/i);

    // Private text requires a fresh choice for each export. Minutes are retained by default.
    click('studio-tab-hiset');
    const sample = "Synthetic writing sample with $5, $$, $& and $'.";
    $('hiset-draft').value = sample;
    $('hiset-draft').dispatchEvent(new win.Event('input'));
    click('studio-tab-career');
    $('nmrc-star-s').value = 'Synthetic interview sample';
    $('nmrc-star-s').dispatchEvent(new win.Event('input'));
    click('save');
    expect($('pae-private-file').hasAttribute('open')).toBe(true);
    expect($('private-file-note').textContent).toContain('interview answers');
    expect($('include-private-text').checked).toBe(false);
    $('include-private-text').checked = true;
    click('cancel-private-file');
    expect(downloads).toHaveLength(1);
    click('save');
    expect($('include-private-text').checked).toBe(false);
    click('confirm-private-file');
    const savedHtml = await downloads[1].text();
    const seed = text => JSON.parse(text.match(/id="pae-start" type="application\/json">(.*?)<\/script>/)[1]);
    const minimal = seed(savedHtml);
    expect(minimal).not.toHaveProperty('learnerCode');
    expect(minimal).not.toHaveProperty('nmrcNotes');
    expect(minimal).not.toHaveProperty('hisetDraft');
    expect(JSON.stringify(minimal)).not.toMatch(/CMD|HYPERLINK|Synthetic|SUM\(/);
    expect(minimal.studyLog[0]).not.toHaveProperty('note');
    expect(minimal.studyLog[0]).not.toHaveProperty('code');
    click('save');
    $('include-private-text').checked = true;
    click('confirm-private-file');
    const full = seed(await downloads[2].text());
    expect(full.learnerCode).toContain('CMD');
    expect(full.studyLog[0].note).toContain('SUM');
    expect(full.hisetDraft).toBe(sample);
    expect(JSON.stringify(full.nmrcNotes)).toContain('Synthetic interview sample');
    expect($('include-private-text').checked).toBe(false);
    const reopened = openLab({ html: savedHtml });
    expect(reopened.$('hours-total').textContent).toContain('10.00 hrs logged (600 min)');
    expect(reopened.$('milestone-box').classList.contains('celebrate')).toBe(true);

    // Clear on borrowed device wipes everything immediately
    click('clear-hours');
    expect($('hours-total').textContent).toBe('0.00 hrs logged (0 min)');
    expect($('learner-code').value).toBe('');
    expect($('milestone-box').classList.contains('celebrate')).toBe(false);
  });
});

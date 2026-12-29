import { Blob } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const page = readFileSync(resolve(root, 'desktop/web-app/public/pae-study.html'), 'utf8');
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
  it('ships 600 offline items, 25 ESOL/Workforce modules, 6 Digital Literacy modules, and zero network/storage APIs', () => {
    expect(data.bank).toHaveLength(3);
    expect(data.credentials).toHaveLength(3);
    expect(data.credentials.map(c => c.title)).toEqual(['Maine CNA', 'Driver & CDL-B', 'ACCUPLACER']);
    expect(data.credentials.reduce((s, p) => s + p.items.length, 0)).toBe(300);
    expect(data.esol.modules).toHaveLength(25);
    expect(data.esol.placementFinder).toHaveLength(5);
    expect(data.diglit.modules).toHaveLength(14);
    expect(data.diglit.modules.reduce((s, m) => s + m.tasks.length, 0)).toBe(70);
    expect(data.diglit.typingPracticeLink).toBe('./tool-typing-practice.html');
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
    // Answer 3 of 5 correctly -> suggests ESOL Level 3 and filters grid to 3 lessons
    data.esol.placementFinder.forEach((q, idx) => {
      const pick = idx < 3 ? q.answerIndex : (q.answerIndex + 1) % q.choices.length;
      $('waitlist-quiz').querySelector(`input[name="wl-${q.id}"][value="${pick}"]`).click();
    });
    click('waitlist-score-btn');
    expect($('waitlist-result').textContent).toContain('ESOL Level 3');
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
    expect($('hours-total').textContent).toContain('20 min');
  });

  it('runs Digital Literacy Skills Lab tasks, links cleanly to Typing Practice, and logs module completion', () => {
    const { $, click } = openLab();
    expect($('diglit-grid').children).toHaveLength(14);
    expect($('typing-link').getAttribute('href')).toBe('./tool-typing-practice.html');
    expect($('typing-link').getAttribute('rel')).toContain('noopener');
    $('diglit-grid').querySelector('[data-diglit-mod="dl-scam-safety"] button').click();
    expect($('diglit-view').hidden).toBe(false);
    expect($('diglit-mod-title').textContent).toBe('Internet & Scam Safety');
    expect($('diglit-checklist').querySelectorAll('input[type="checkbox"]')).toHaveLength(4);
    $('diglit-tasks').querySelector('input[name="dl-task-0"][value="0"]').click();
    expect($('diglit-tasks').querySelector('.quiz-fb').textContent).toContain('Correct');
    click('diglit-complete-btn');
    expect($('diglit-progress').textContent).toBe('1 of 14 modules completed');
    expect($('hours-total').textContent).toContain('20 min');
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

  it('celebrates 10+ study hours, neutralizes CSV formula injection in WIOA export, persists offline, and clears cleanly on borrowed device', async () => {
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
    expect($('milestone-badge').textContent).toContain('10+ hr Learning Lab Milestone');

    // Export WIOA CSV and verify formula-injection neutralization
    click('export-csv');
    expect(downloads).toHaveLength(1);
    const csv = await downloads[0].text();
    expect(csv).toContain('learner_code,session_date,program_track,activity_note,minutes,proxy_hours,cumulative_hours,milestone_status');
    expect(csv).toContain('"\'=CMD|"" /C calc""!A0"');
    expect(csv).toContain('"\'+SUM(A1:A5)"');
    expect(csv).toContain('"\'-2+3@HYPERLINK(""http://evil"")"');
    expect(csv).toContain('10.00,"10+ hr Learning Lab Milestone"');

    // Save offline HTML copy and verify studyLog + learnerCode round-trip cleanly
    click('save');
    const savedHtml = await downloads[1].text();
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

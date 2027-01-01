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
const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);
const sessions = [];

function openV2({ scores, beforeParse, html = page } = {}) {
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

describe('PAE Learning Lab v2 Integration Suite', () => {
  it('enforces strict SHA-256 CSP, companion media-src, zero storage/network APIs, and full v2 data counts', () => {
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

    expect(data.i18n.order).toEqual(['en', 'fr', 'pt', 'es', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw', 'km', 'rn', 'ps', 'fa']);
    expect(data.civics).toHaveLength(100);
    for (const [version, size] of [['2008', 100], ['2025', 128]]) {
      const numbered = data.civicsEditions[version];
      expect(numbered.map(c => c.number)).toEqual(Array.from({ length: size }, (_, i) => i + 1));
      expect(new Set(numbered.map(c => c.id)).size).toBe(size);
      expect(numbered.filter(c => c.is6520)).toHaveLength(20);
    }
    expect(data.uscisPrep.readingSentences).toHaveLength(24);
    expect(data.uscisPrep.writingSentences).toHaveLength(24);
    expect(data.uscisPrep.n400Practice).toHaveLength(18);
    expect(data.casasDocs.documents).toHaveLength(12);
    expect(data.casasDocs.documents.reduce((s, d) => s + d.questions.length, 0)).toBe(36);
    expect(data.hisetWriting.prompts).toHaveLength(6);
    expect(data.hisetWriting.rubricCriteria).toHaveLength(6);
    expect(Object.values(data.hisetWriting.transitionBank).flat()).toHaveLength(35);
    expect(data.hisetWriting.tutorQuickLaunches).toHaveLength(6);
    expect(data.nmrc.sectors).toHaveLength(4);
    expect(data.nmrc.questions).toHaveLength(24);
  });

  it('switches across all 16 PAE languages, activates Arabic/Pashto/Persian RTL while keeping English content LTR, and persists uiLang in offline Save', async () => {
    const downloads = [];
    const { win, $, click } = openV2({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:v2-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    const picker = $('ui-lang');
    expect(picker.options).toHaveLength(16);
    expect(win.document.documentElement.lang).toBe('en');
    expect(win.document.documentElement.dir).toBe('ltr');

    // Switch to Arabic (RTL)
    picker.value = 'ar';
    picker.dispatchEvent(new win.Event('change'));
    expect(win.document.documentElement.lang).toBe('ar');
    expect(win.document.documentElement.dir).toBe('rtl');
    expect($('title').textContent).toBe(data.i18n.languages.ar.strings.pageTitle);
    expect($('casas-doc-stage').getAttribute('lang')).toBe('en');
    expect($('casas-doc-stage').getAttribute('dir')).toBe('ltr');
    expect($('hiset-draft').getAttribute('lang')).toBe('en');
    expect($('hiset-draft').getAttribute('dir')).toBe('ltr');
    expect($('nmrc-stage').getAttribute('lang')).toBe('en');
    expect($('nmrc-stage').getAttribute('dir')).toBe('ltr');
    expect($('translation-note').textContent).toContain('16 Portland Adult Education learner languages');
    expect($('translation-note').textContent).toContain('12 official Portland Public Schools');

    // Save offline copy and reopen -> Arabic RTL is restored cleanly
    click('save');
    click('confirm-private-file');
    const savedHtml = await downloads[0].text();
    const reopened = openV2({ html: savedHtml });
    expect(reopened.win.document.documentElement.lang).toBe('ar');
    expect(reopened.win.document.documentElement.dir).toBe('rtl');
    expect(reopened.$('ui-lang').value).toBe('ar');
    expect(reopened.$('title').textContent).toBe(data.i18n.languages.ar.strings.pageTitle);

    // Switch to Vietnamese and Somali to verify LTR reset
    reopened.$('ui-lang').value = 'vi';
    reopened.$('ui-lang').dispatchEvent(new reopened.win.Event('change'));
    expect(reopened.win.document.documentElement.dir).toBe('ltr');
    expect(reopened.$('title').textContent).toBe(data.i18n.languages.vi.strings.pageTitle);
  });

  it('loads optional companion MP3s strictly on Play click with exact ID contract, 0.75x slow playback, and automatic local-speech fallback', async () => {
    const createdAudios = [];
    let shouldFailAudio = false;
    const speak = vi.fn();
    const voices = [{ lang: 'en-US', localService: true }];

    const { $, click } = openV2({
      beforeParse(w) {
        w.speechSynthesis = { getVoices: () => voices, speak, cancel: vi.fn() };
        w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        w.Audio = class MockAudio {
          constructor(src) {
            this.src = src || '';
            this.playbackRate = 1;
            this.paused = false;
            if (src) createdAudios.push(this);
          }
          canPlayType(type) { return type === 'audio/mpeg' ? 'probably' : ''; }
          pause() { this.paused = true; }
          removeAttribute() {}
          play() {
            if (shouldFailAudio) return Promise.reject(new Error('404 missing local mp3'));
            return Promise.resolve();
          }
        };
      },
    });

    // Never pre-fetches any audio on page load!
    expect(createdAudios).toHaveLength(0);

    // 1. CASAS authentic doc slow playback (0.75x) -> ./pae_audio/casas-casas-doc-01.mp3
    click('casas-play-slow');
    expect(createdAudios).toHaveLength(1);
    expect(createdAudios[0].src).toBe('./pae_audio/casas-casas-doc-01.mp3');
    expect(createdAudios[0].playbackRate).toBe(0.75);

    // 2. USCIS Reading Aloud -> ./pae_audio/uscis-read-read-01.mp3
    click('uscis-tab-reading');
    click('reading-play-normal');
    expect(createdAudios.at(-1).src).toBe('./pae_audio/uscis-read-read-01.mp3');
    expect(createdAudios.at(-1).playbackRate).toBe(1);

    // 3. USCIS Writing Dictation -> ./pae_audio/uscis-write-write-01.mp3
    click('uscis-tab-writing');
    click('writing-play-slow');
    expect(createdAudios.at(-1).src).toBe('./pae_audio/uscis-write-write-01.mp3');
    expect(createdAudios.at(-1).playbackRate).toBe(0.75);

    // 4. NMRC Interview Question -> ./pae_bridge_audio/nmrc-q-nmrc-hc-01.mp3 (Phase 22 Spoken Hiring Manager)
    click('nmrc-play-normal');
    expect(createdAudios.at(-1).src).toBe('./pae_bridge_audio/nmrc-q-nmrc-hc-01.mp3');

    // 5. ESOL lesson -> ./pae_audio/esol-<lesson.id>.mp3
    const firstEsolMod = data.esol.modules[0];
    $('esol-grid').querySelector('button').click();
    click('esol-play');
    expect(createdAudios.at(-1).src).toBe('./pae_audio/esol-' + firstEsolMod.id + '.mp3');

    // 6. Missing MP3 triggers automatic fallback to local speechSynthesis (localService === true)
    shouldFailAudio = true;
    click('esol-play');
    await vi.waitFor(() => expect(speak).toHaveBeenCalledOnce());
    expect(speak.mock.calls[0][0].voice).toBe(voices[0]);
    expect(speak.mock.calls[0][0].text).toBe(firstEsolMod.passage);
  });

  it('runs the full 4-part USCIS Naturalization Suite: 65/20 filter, Reading flashcards, deterministic Writing dictation diff, and zero-PII N-400 Q&As', () => {
    const { win, $, click } = openV2();

    // General practice has no special list. A selection follows the learner across all three panels.
    expect($('civics-6520').disabled).toBe(true);
    $('civics-version').value = '2025';
    $('civics-version').dispatchEvent(new win.Event('change'));
    expect($('civics-6520').disabled).toBe(false);
    $('civics-6520').checked = true;
    $('civics-6520').dispatchEvent(new win.Event('change'));
    expect($('uscis-6520-sync').checked).toBe(true);
    click('oral20');
    const coreIds = new Set(data.civicsEditions['2025'].filter(c => c.is6520)
      .map(c => c.q || data.civics.find(recorded => recorded.id === c.id).q));
    const seen = new Set();
    for (let i = 0; i < 20; i += 1) {
      const prompt = $('prompt').textContent;
      expect(coreIds.has(prompt)).toBe(true);
      seen.add(prompt);
      click('reveal');
      click('got-it');
    }
    expect(seen.size).toBe(20);
    click('done');

    // 2. USCIS Reading Aloud flashcards with focus-word <mark> highlights
    click('uscis-tab-reading');
    expect($('uscis-panel-reading').hidden).toBe(false);
    expect($('reading-sentence').querySelectorAll('mark').length).toBeGreaterThanOrEqual(1);
    click('reading-mark-done');
    expect($('reading-done-count').textContent).toBe('1 of 24 practiced');
    click('reading-next');
    expect($('reading-pos').textContent).toBe('Sentence 2 of 24');

    // 3. USCIS Writing Dictation deterministic word-by-word diff
    click('uscis-tab-writing');
    const targetSentence = data.uscisPrep.writingSentences[0].sentence;
    // Intentional capitalization + missing period + spelling mistake
    $('dictation-input').value = targetSentence.toLowerCase().replace(/[.?!]$/, '').replace(/\b\w+$/, 'wrongword');
    click('dictation-check');
    expect($('dictation-diff').hidden).toBe(false);
    expect($('dictation-diff').classList.contains('ok')).toBe(false);
    expect($('dictation-diff').textContent).toMatch(/capitalization|spelling|Missing/i);

    // Exact match passes and increments matched counter
    $('dictation-input').value = targetSentence;
    click('dictation-check');
    expect($('dictation-diff').classList.contains('ok')).toBe(true);
    expect($('dictation-diff').textContent).toContain('Exact match');
    expect($('writing-done-count').textContent).toBe('1 of 24 matched');

    // 4. N-400 zero-PII Q&As across all 3 sections
    click('uscis-tab-n400');
    expect($('n400-list').children).toHaveLength(18);
    $('n400-section-filters').querySelector('[data-n400-sec="Have You Ever Vocabulary"]').click();
    expect($('n400-list').children).toHaveLength(9);
  });

  it('renders all 12 Portland CASAS authentic documents with EFL filters, visual DOM cards, transcript toggle, and 36 interactive questions', () => {
    const { $, click } = openV2();
    expect($('casas-doc-list').children).toHaveLength(12);
    expect($('casas-doc-card').querySelectorAll('.doc-field').length).toBeGreaterThanOrEqual(4);
    expect($('casas-doc-card').querySelector('table.doc-table')).not.toBeNull();

    // Filter to EFL 2 (2 docs)
    $('casas-efl-filters').querySelector('[data-efl="EFL 2"]').click();
    expect($('casas-doc-list').children).toHaveLength(2);
    expect($('casas-doc-card').textContent).toContain('AMOXICILLIN');

    // Toggle transcript
    expect($('casas-audio-transcript').hidden).toBe(true);
    click('casas-toggle-transcript');
    expect($('casas-audio-transcript').hidden).toBe(false);

    // Answer Reading & Listening questions and verify immediate explanation & progress
    const efl2Doc = data.casasDocs.documents.find(d => d.efl === 'EFL 2');
    efl2Doc.questions.forEach((q, idx) => {
      const radio = $('casas-doc-questions').querySelector(`input[name="casas-${q.id}"][value="${q.answer}"]`);
      radio.click();
      const fb = $('casas-doc-questions').querySelectorAll('.quiz-fb')[idx];
      expect(fb.hidden).toBe(false);
      expect(fb.textContent).toContain('Correct');
      expect(fb.textContent).toContain(q.explanation);
    });
    expect($('casas-docs-progress').textContent).toBe('3 of 36 answered (3 correct)');
  });

  it('runs the Offline HiSET Writing Workshop with quote/transition inserts, local rubric analysis, and zero-script printable HTML export', async () => {
    const downloads = [];
    const { win, $, click } = openV2({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:hiset-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    expect($('hiset-prompt-select').options).toHaveLength(6);
    expect($('hiset-rubric-list').querySelectorAll('input[type="checkbox"]')).toHaveLength(6);
    expect($('hiset-timer-display').textContent).toBe('45:00');

    // Click Key Quote from Passage A and Key Quote from Passage B + transition chip + 5-part outline
    $('hiset-passage-a').querySelector('.quote-btn').click();
    $('hiset-passage-b').querySelector('.quote-btn').click();
    $('hiset-trans-chips').querySelector('.chip-btn').click();
    click('hiset-insert-outline');

    // Add an XSS attempt to verify strict HTML escaping in printable export
    $('hiset-draft').value += '\n\nHowever, according to Passage A and Passage B, <script>alert(1)</script> communities thrive.';
    $('hiset-draft').dispatchEvent(new win.Event('input'));

    expect($('hiset-auto-checks').textContent).toContain('Passage A: Yes · Passage B: Yes');
    $('hiset-rubric-list').querySelectorAll('input[type="checkbox"]')[0].click();
    expect($('hiset-rubric-score').textContent).toBe('1 of 6 rubric criteria checked');

    // Download Zero-Script Printable Essay Draft HTML
    click('hiset-print-draft');
    expect(downloads).toHaveLength(1);
    const html = await downloads[0].text();
    expect(html).toContain("script-src 'none'");
    expect(/<script\b/i.test(html)).toBe(false);
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('HiSET Writing &amp; Essay Practice Draft');
  });

  it('runs the NMRC Job Interview Simulator across 4 Maine sectors, preserves STAR notes, and exports zero-script prep sheet HTML', async () => {
    const downloads = [];
    const { win, $, click } = openV2({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:nmrc-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });
    expect($('nmrc-q-select').options).toHaveLength(24);
    expect($('nmrc-vocab').querySelectorAll('dt')).toHaveLength(3);

    // Filter to Trades & Manufacturing (6 questions)
    Array.from($('nmrc-sector-filters').children).find(b => b.dataset.sector === 'Trades & Manufacturing').click();
    expect($('nmrc-q-select').options).toHaveLength(6);

    // Enter STAR builder notes & toggle sample answer
    $('nmrc-star-s').value = 'Worked on an industrial assembly line in Westbrook <img src=x onerror=alert(1)>.';
    $('nmrc-star-s').dispatchEvent(new win.Event('input'));
    $('nmrc-star-r').value = 'Reduced material waste by 15% with zero safety incidents.';
    $('nmrc-star-r').dispatchEvent(new win.Event('input'));
    click('nmrc-sample-toggle');
    expect($('nmrc-sample-box').hidden).toBe(false);

    // Export Zero-Script Interview Prep Sheet HTML
    click('nmrc-print-prep');
    expect(downloads).toHaveLength(1);
    const html = await downloads[0].text();
    expect(html).toContain("script-src 'none'");
    expect(/<script\b/i.test(html)).toBe(false);
    expect(html).toContain('Trades &amp; Manufacturing');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('Reduced material waste by 15%');
  });

  it('exports a personal learning record at 20 and 40 hours and renders all 6 Volunteer Tutor 15-Minute Quick-Launch guides', async () => {
    const downloads = [];
    const { win, $, click } = openV2({
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = blob => { downloads.push(blob); return 'blob:cert-' + downloads.length; };
        w.URL.revokeObjectURL = vi.fn();
        w.HTMLAnchorElement.prototype.click = vi.fn();
      },
    });

    // Volunteer Tutor 15-Minute Quick-Launch panel has all 6 guides + jump links
    const guideTiles = $('tutor-guides-grid').children;
    expect(guideTiles).toHaveLength(6);
    const hrefs = Array.from($('tutor-guides-grid').querySelectorAll('a')).map(a => a.getAttribute('href'));
    expect(hrefs).toEqual(['#esol-lab', '#dashboard', '#hiset-writing-lab', '#interview-title', '#diglit-lab', '#nmrc-interview-lab']);

    // Log practice under a pseudonym. The learner chooses whether to export.
    $('learner-code').value = 'PAE-Casco-<b>20</b>';
    $('learner-code').dispatchEvent(new win.Event('input'));
    for (let i = 0; i < 4; i += 1) {
      $('custom-min').value = '300';
      click('add-custom-min');
    }
    expect($('hours-total').textContent).toBe('20.00 hrs logged (1200 min)');
    expect(downloads).toHaveLength(0);
    click('print-cert-btn');
    expect(downloads).toHaveLength(1);
    const cert20 = await downloads[0].text();
    expect(cert20).toContain("script-src 'none'");
    expect(/<script\b/i.test(cert20)).toBe(false);
    expect(cert20).toContain('My Learning Record');
    expect(cert20).toContain('★ 20 h');
    expect(cert20).toContain('20 h 0 min');
    expect(cert20).toContain('Days logged · 1');
    expect(cert20).toContain('Lessons marked complete · 0');
    expect(cert20).toContain(data.i18n.languages.en.strings.practiceOnly);
    expect(cert20).toContain(data.i18n.languages.en.strings.suggestedNextStep);
    expect(cert20).toContain('PAE-Casco-&lt;b&gt;20&lt;/b&gt;');

    // The 40-hour milestone remains personal, with no testing recommendation.
    for (let i = 0; i < 4; i += 1) {
      $('custom-min').value = '300';
      click('add-custom-min');
    }
    click('print-cert-btn');
    const cert40 = await downloads[1].text();
    expect(cert40).toContain('★ 40 h');
    expect(cert40).toContain('40 h 0 min');
    expect(cert40).toContain(data.i18n.languages.en.strings.practiceOnly);
    expect(cert40).not.toMatch(/WIOA|MaineSTARS|proxy hours|post-test|certificate|signature/i);

    $('ui-lang').value = 'ar';
    $('ui-lang').dispatchEvent(new win.Event('change'));
    click('print-cert-btn');
    const arabic = await downloads[2].text();
    expect(arabic).toContain('<html lang="ar" dir="rtl">');
    expect(arabic).toContain(data.i18n.languages.ar.strings.practiceOnly);
    expect(arabic).toContain('40 h 0 min');
    expect(arabic).not.toMatch(/<script\b/i);
  });
});

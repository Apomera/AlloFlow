import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const make = require('../dev-tools/pae-study/bridge/welcome-cards.cjs');
const makeDeviceCheck = require('../dev-tools/pae-study/bridge/device-check.cjs');
const makePhraseSheets = require('../dev-tools/pae-study/bridge/phrase-sheets.cjs');
const makeTutorCompanion = require('../dev-tools/pae-study/bridge/tutor-companion.cjs');
const makeDeskTents = require('../dev-tools/pae-study/bridge/desk-tents.cjs');
const makeItBrief = require('../dev-tools/pae-study/bridge/it-privacy-brief.cjs');
const makeLobbyPoster = require('../dev-tools/pae-study/bridge/lobby-poster.cjs');
const makeDirectorBrief = require('../dev-tools/pae-study/bridge/director-brief.cjs');
const decode = require('../vendor/jsqr-1.4.0.js');
const guide = readFileSync(resolve(import.meta.dirname, '../pae-study.html'), 'utf8');
const { languages, ui } = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
const html = make(guide);
const url = 'https://school.example.org/learning/pae-study.html';
const open = [];

function readQr(svg) {
  // Read actual cells with the independent QR decoder already used by the
  // library tests. A correct caption alone cannot show where a scan goes.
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
function start(prepare) {
  const { window } = new JSDOM(html, {
    url: 'https://staff.example.org/pae-welcome-cards.html', runScripts: 'dangerously',
    beforeParse(w) { w.print = vi.fn(); prepare?.(w); }
  });
  open.push(window);
  const get = selector => window.document.querySelector(selector);
  function change(selector, value) {
    const el = get(selector);
    el.value = value;
    el.dispatchEvent(new window.Event(el.tagName === 'INPUT' ? 'input' : 'change'));
  }
  return { window, change, get };
}
afterEach(() => { for (const window of open.splice(0)) window.close(); });

describe('Waitlist Bridge take-home invitations', () => {
  it('keeps the staff start page usable offline with and without the optional print kit', () => {
    const build = require('../dev-tools/pae-study/bridge/pilot-start.cjs');
    const protocol = readFileSync(resolve(import.meta.dirname, '../docs/pae-waitlist-bridge-pilot.md'), 'utf8');
    for (const kit of [null, 'PAE-Waitlist-Bridge-Pilot-Kit.pdf']) {
      const startHtml = build(protocol, kit, !!kit, !!kit, !!kit, !!kit, !!kit, !!kit);
      expect(startHtml).toContain("connect-src 'none'");
      expect(startHtml).toContain("form-action 'none'");
      const styleBody = startHtml.match(/<style>([\s\S]*?)<\/style>/)[1];
      expect(startHtml).toContain("'sha256-" + createHash('sha256').update(styleBody).digest('base64') + "'");
      const { window } = new JSDOM(startHtml);
      open.push(window);
      const doc = window.document;
      expect(doc.querySelectorAll('script,iframe,[src],form')).toHaveLength(0);
      const links = [...doc.querySelectorAll('a')].map(a => a.getAttribute('href'));
      const local = links.filter(href => !href.startsWith('https:') && !href.startsWith('#'));
      for (const href of links.filter(href => href.startsWith('#'))) expect(doc.getElementById(href.slice(1))).toBeTruthy();
      expect([...new Set(local)].sort()).toEqual([
        'site/pae-study.html', 'site/pae-library.html', 'site/pae-library.html#tour=1', 'site/pae-study.html?shared=1',
        'staff/pae-director-brief.html', 'staff/pae-language-review.html',
        'staff/pae-welcome-cards.html', 'staff/pae-listening-cards.html',
        'staff/pae-waitlist-bridge-observation.html', 'staff/pae-waitlist-bridge-totals.html',
        'staff/pae-everyday-phrases.html', 'staff/pae-tutor-companion.html',
        'staff/pae-desk-tents.html', 'staff/pae-lobby-poster.html', 'staff/pae-it-privacy-brief.html', 'staff/pae-device-check.html',
        ...(kit ? [
          'staff/' + kit, 'staff/PAE-Everyday-Phrases.pdf', 'staff/PAE-Language-Guide.pdf',
          'staff/PAE-Tutor-Companion.pdf', 'staff/PAE-IT-Privacy-Accessibility-Brief.pdf',
          'staff/PAE-Lobby-Poster.pdf', 'staff/PAE-Director-Executive-Brief.pdf'
        ] : [])
      ].sort());
      expect(local.filter(href => href.includes('?'))).toEqual(['site/pae-study.html?shared=1']);
      expect(doc.querySelector('nav.preview a[href*="shared"]')).toBeNull();
      expect(doc.querySelector('nav.preview a[href="site/pae-library.html"]').textContent).toContain('16 languages');
      expect(doc.querySelector('nav.links a[href="site/pae-library.html#tour=1"]').textContent).toContain('2-Minute Director & Staff Tour');
      expect(doc.querySelector('nav.links a[href="staff/pae-director-brief.html"]').textContent).toContain('PAE Director Executive Brief');
      expect(doc.querySelector('nav.links a[href="staff/pae-welcome-cards.html"]').textContent).toContain('QR Starter Pack');
      expect(doc.querySelector('nav.links a[href="staff/pae-welcome-cards.html"]').textContent).toContain('16-language recorded sound board');
      expect(doc.querySelector('nav.links a[href="staff/pae-device-check.html"]').textContent).toContain('Multi-Device Pilot Readiness Matrix');
      expect(doc.querySelector('nav.links a[href="staff/pae-listening-cards.html"]').textContent).toContain('0.75× Slow');
      expect(doc.querySelector('nav.links a[href="staff/pae-waitlist-bridge-totals.html"]').textContent).toContain('working totals (.json)');
      expect(doc.querySelector('nav.links a[href="staff/pae-waitlist-bridge-totals.html"]').textContent).toContain('QR code (PAE1|)');
      expect(doc.querySelector('nav.links a[href*="shared"]').textContent).toContain('turns off automatic return');
      expect(doc.querySelector('nav.links a[href="staff/pae-everyday-phrases.html"]').textContent).toContain('six printable packs');
      expect(doc.querySelector('nav.links a[href="staff/pae-tutor-companion.html"]').textContent).toContain('1-on-1 Tutor Companion');
      expect(doc.querySelector('nav.links a[href="staff/pae-desk-tents.html"]').textContent).toContain('QR table tents');
      expect(doc.querySelector('nav.links a[href="staff/pae-lobby-poster.html"]').textContent).toContain('14 Locust St');
      expect(doc.querySelector('nav.links a[href="staff/pae-it-privacy-brief.html"]').textContent).toContain('WCAG 2.1 AA');
      expect(startHtml).toContain('4,719');
      expect(startHtml).toContain('3,234 bridge + 237 core + 720 multilingual + 528 pre-literate');
      expect(startHtml).toContain('2,123 library-only studio recordings');
      expect(startHtml).toContain('128 spoken 16-language library orientation guides');
      expect(startHtml).toContain('375 bilingual LESLLA Survival Numeracy prompts');
      expect(startHtml).toContain('292 localized UI keys');
      expect(startHtml).toContain('PPS Parent &amp; Family Digital Bridge');
      expect(startHtml).toContain('Pre → Post Diagnostic Growth Chart');
      expect(startHtml).toContain('Point, Tap &amp; Speak');
      expect(startHtml).toContain('PPS ClassLink / AppTrack &amp; NDPA/FERPA Readiness Checklist');
      expect(startHtml).toContain('984 audited MCQs');
      expect(startHtml).toContain('20 banks');
      expect(startHtml).toContain('152 Test Prep Hub packs');
      expect(startHtml).toContain('7 printable PDFs');
      expect(startHtml).toContain('~134 MB');
      expect(startHtml).toContain('~8–9 MB');
      expect(startHtml).toContain('~9–39 MB');
      expect(startHtml).toContain('~87 MB');
      expect(startHtml).toContain('Quick-Find');
      expect(startHtml).toContain('PAE Director Executive Brief');
      expect(startHtml).toContain('12 Leveled Read-Along Portland Stories (EFL 1–4)');
      expect(startHtml).toContain('60-Term Track Vocabulary Flashcard Deck');
      expect(startHtml).toContain('CASAS Listening STEPS Audio-First Studio');
      expect(startHtml).toContain('HiSET Science &amp; Social Studies Data &amp; Experiment Lab');
      expect(startHtml).toContain('HiSET Annotated Score 2 · 4 · 6 Model Essays');
      expect(startHtml).toContain('Maine Career Resume &amp; Cover Letter Workshop');
      expect(startHtml).toContain('Maine Paycheck, Overtime &amp; Monthly Budget Simulator');
      expect(startHtml).toContain('10-Question USCIS Oral Officer Mock (6/10 pass gate)');
      expect(startHtml).toContain('Language Bridge &amp; Cognates');
      expect(startHtml).toContain('4 interactive Visual Math Manipulatives');
      expect(startHtml).toContain('Projector Mode');
      expect(startHtml).toContain('PAE1|');
      expect(startHtml).toContain('Goal Launcher');
      expect(startHtml).toContain('Focus Mode');
      expect(startHtml).toContain('Zero-PII Printable Milestone Certificates');
      expect(startHtml).toContain('Reading Ruler');
      expect(startHtml).toContain('Soft Night');
      expect(startHtml).toContain('Dyslexia-Friendly Spacing');
      expect(startHtml).toContain('2-Minute Director &amp; Staff Showcase Tour');
      expect(startHtml).toContain('LESLLA Survival Numeracy');
      expect(startHtml).toContain('Pronunciation &amp; Voice Lab');
      expect(startHtml).toContain('Sentence Builder &amp; Grammar');
      expect(startHtml).toContain('30 Domain Quick Lessons');
      expect(startHtml).toContain('Exam Toolkit');
      expect(startHtml).toContain('My Personal Study Plan');
      expect(startHtml).toContain('Waitlist Study Summary Slip');
      expect(startHtml).toContain('PAE-XXXX-XXXX');
      expect(startHtml).not.toMatch(/3,?290|3,?972|3,?997|4,?092|4,?104|4,?180|4,?216|4,?344|710 library-only|1,?392 library-only|1,?417 library-only|1,?512 library-only|1,?524 library-only|1,?584 library-only|1,?620 library-only|1,?748 library-only|832 audited|857 audited|912 audited|936 audited|~63 MB|~73–75 MB|~80 MB|~9–35 MB|~9–36 MB|~113 MB|~115 MB|~120 MB|~35 MB|~10 MB/i);
      expect(doc.querySelectorAll('#evaluate-the-pilot ~ table')[0].querySelectorAll('tbody tr')).toHaveLength(7);
    }
  });

  it('generates codes locally from the exact page, with no web service or saved addresses', () => {
    expect(html.includes("connect-src 'none'")).toBe(true);
    for (const [, body] of html.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(html.includes("'sha256-" + createHash('sha256').update(body).digest('base64') + "'")).toBe(true);
    }
    expect(/\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|<script[^>]+src=/i.test(html)).toBe(false);
    const { get, window, change } = start();
    expect(get('.code svg')).toBeNull();
    expect(get('#print').disabled).toBe(true);
    change('#address', url);
    expect(readQr(get('.code svg'))).toBe(url);
    expect(get('.tips li').textContent).toBe(ui.en.language);
    expect(get('#print').disabled).toBe(false);
    expect(get('a')).toBeNull();
    expect(window.sessionStorage.length + window.localStorage.length).toBe(0);
  });

  it('offers a separate pointing board without an address and hands off only the language the learner picks', () => {
    const { window, get, change } = start();
    get('#find').click();
    expect(get('#board').hidden).toBe(false);
    expect(get('#work').hidden).toBe(true);
    expect(window.document.activeElement).toBe(get('#board-heading'));
    expect(get('#board a, #board .code, #board input')).toBeNull();
    get('#print-board').click();
    expect(window.print).toHaveBeenCalledOnce();
    expect(get('#print').disabled).toBe(true);
    get('#back').click();
    expect(window.document.activeElement).toBe(get('#find'));
    change('#address', url);
    expect(window.document.querySelectorAll('#board-grid .language')).toHaveLength(16);
    for (const { code, name, englishName, dir } of languages) {
      get('#find').click();
      const tile = get('#board .language[lang="' + code + '"]');
      expect(tile.dir).toBe(dir);
      expect(tile.querySelector('strong').textContent).toBe(name);
      expect(tile.querySelector('.pick-language').textContent).toContain(englishName);
      expect(tile.querySelector('.hear').getAttribute('aria-label')).toContain(ui[code].preview);
      tile.querySelector('.pick-language').click();
      expect(get('#work').hidden).toBe(false);
      expect(get('#board').hidden).toBe(true);
      expect(get('#language').value).toBe(code);
      expect(get('#language').selectedOptions[0].text).toContain(englishName);
      expect(window.document.activeElement).toBe(get('#language'));
      expect(readQr(get('.code svg'))).toBe(url + '?lang=' + code);
    }
    get('#find').click();
    window.document.dispatchEvent(new window.KeyboardEvent('keydown',{ key:'Escape' }));
    expect(get('#board').hidden).toBe(true);
    expect(get('#language').value).toBe(languages.at(-1).code);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  }, 30000);

  it('plays all 16 embedded local greetings without picking a language, stops on leaving and falls back strictly to local voices when audio fails', () => {
    const { window, get } = start();
    const { cards } = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
    const clips = [];
    window.Audio = function (url) {
      const item = { url, play: vi.fn().mockResolvedValue(), pause: vi.fn() };
      clips.push(item);
      return item;
    };
    get('#find').click();
    expect(languages.every(l => l.recorded)).toBe(true);
    for (const { code, recorded, previewAudio } of languages) {
      const tile = get('#board .language[lang="' + code + '"]');
      const hear = tile.querySelector('.hear');
      const count = clips.length;
      hear.click();
      expect(get('#language').value).toBe('');
      expect(tile.querySelector('.pick-language span').textContent).toBe(code === 'en' ? cards['pol-09'].en : cards['pol-09'].meaning[code]);
      if (recorded) {
        const last = clips.at(-1);
        const audioPath = previewAudio || ('pae_multilingual_audio/' + code + '/pb-pol-09.mp3');
        expect(last.play).toHaveBeenCalledOnce();
        expect(last.url === 'data:audio/mpeg;base64,' + readFileSync(resolve(import.meta.dirname, '..', audioPath)).toString('base64')).toBe(true);
        expect(hear.getAttribute('aria-pressed')).toBe('true');
        hear.click();
        expect(hear.hasAttribute('aria-pressed')).toBe(false);
        expect(last.pause).toHaveBeenCalledOnce();
      } else {
        expect(clips).toHaveLength(count);
        expect(tile.querySelector('.notice').textContent).toBe(ui[code].soundHelp);
      }
    }
    expect(clips).toHaveLength(16);
    const utterances = [];
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    const api = { getVoices: () => [{ localService:false, lang:'km-KH' }, { localService:true, lang:'fa-IR' }],
      speak: line => utterances.push(line), cancel: vi.fn() };
    window.speechSynthesis = api;
    // The selector holds its speech service from page initialization.
    // Force Audio playback failure to verify strict local-voice fallback (never cloud, never English).
    const { window: device } = new JSDOM(html, { runScripts:'dangerously', beforeParse(w) {
      w.Audio = function () { throw Error('Audio unavailable'); };
      w.speechSynthesis = api;
      w.SpeechSynthesisUtterance = window.SpeechSynthesisUtterance;
    } });
    open.push(device);
    const tap = selector => device.document.querySelector(selector).click();
    tap('#find');
    tap('.language[lang=km] .hear');
    expect(utterances).toHaveLength(0);
    expect(device.document.querySelector('.language[lang=km] .notice').textContent).toBe(ui.km.soundHelp);
    tap('.language[lang=fa] .hear');
    expect(utterances).toHaveLength(1);
    expect(utterances[0].text).toBe(cards['pol-09'].meaning.fa);
    expect(utterances[0].voice.localService).toBe(true);
    tap('#back');
    expect(api.cancel).toHaveBeenCalledOnce();
  });

  it('shows the optional offer in all languages before an address exists, without recording a decision', () => {
    const { get, change, window } = start();
    get('#offer').click();
    expect(get('#offer-copy').lang).toBe('en');
    expect(get('#offer-reference').hidden).toBe(true);
    expect(get('#invitation a, #invitation .code, #invitation input, #invitation select, #invitation form')).toBeNull();
    get('#offer-print').click();
    expect(window.print).toHaveBeenCalledOnce();
    get('#offer-back').click();
    expect(window.document.activeElement).toBe(get('#offer'));
    expect(get('#print').disabled).toBe(true);
    for (const { code, dir, name } of languages) {
      change('#language', code);
      get('#offer').click();
      expect(get('#work').hidden && get('#board').hidden && !get('#invitation').hidden).toBe(true);
      expect(window.document.activeElement).toBe(get('#offer-title'));
      expect(get('#offer-copy').dir).toBe(dir);
      expect(get('#offer-copy').lang).toBe(code);
      expect(get('#offer-language').textContent).toBe(name);
      expect(get('#offer-message').textContent).toBe(ui[code].lab);
      expect(get('#offer-choice').textContent).toBe(ui[code].privacyNotice);
      expect(get('#offer-reference').hidden).toBe(code === 'en');
      if (code !== 'en') expect(get('#offer-reference').textContent).toContain(ui.en.lab);
      window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
      expect(get('#invitation').hidden).toBe(true);
      expect(get('#language').value).toBe(code);
      expect(window.document.activeElement).toBe(get('#offer'));
    }
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  });


  it('indexes 16 print messages by language, keeps every page private and restores one-sheet printing', () => {
    const { window, change, get } = start(w => {
      w.Audio = function () { throw Error('Audio unavailable'); };
    });
    const doc = window.document;
    change('#address', url);
    change('#language', 'ar');
    change('#format', 'pair');
    get('#offer').click();
    get('#offer-play').click();
    expect(get('#offer-notice').textContent).toContain(ui.ar.soundHelp);
    get('#offer-back').click();
    get('#find').click();
    for (let run = 0; run < 2; run++) {
      get('#print-set').click();
      expect(window.print).toHaveBeenCalledTimes(run+1);
      expect(doc.body.classList.contains('print-set')).toBe(true);
      expect(get('#work').hidden).toBe(true);
      expect(get('#set-pages').textContent).not.toContain('https:');
      expect(get('#set-pages :is(button,input,select,.code,[role="status"])')).toBeNull();
      expect(doc.querySelectorAll('#set-pages article')).toHaveLength(16);
      const ids = Array.from(doc.querySelectorAll('[id]'), el => el.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const [i, {code, dir}] of languages.entries()) {
        const link = get('#board .language[lang="' + code + '"] a');
        expect(link.hash).toBe('#message-' + code);
        expect(link.textContent).toBe(String(i + 2));
        const sheet = get(link.hash);
        expect(sheet.querySelector('.folio a').hash).toBe('#board');
        expect(sheet.querySelector('.offer-copy').dir).toBe(dir);
        expect(sheet.querySelector('.offer-copy').lang).toBe(code);
        expect(sheet.querySelector('.offer-message').textContent).toBe(ui[code].lab);
        expect(sheet.querySelector('.offer-choice').textContent).toBe(ui[code].privacyNotice);
        const labels = Array.from(sheet.querySelectorAll('.offer-options strong'), item => item.textContent);
        expect(labels).toEqual(['english','listen','short','quiet'].map(key => ui[code][key]));
      }
      window.dispatchEvent(new window.Event('afterprint'));
      expect(get('#set-pages').childElementCount).toBe(0);
      expect(get('#board a')).toBeNull();
    }
    get('#print-board').click();
    expect(get('#set-pages').textContent).toBe('');
    get('#back').click();
    expect(get('#language').value).toBe('ar');
    expect(get('#format').value).toBe('pair');
    expect(readQr(get('.code svg'))).toBe(url + '?lang=ar');
  });

  it('plays all 16 embedded 3-part voluntary invitations sequentially, cancels cleanly and falls back strictly to local voices on audio failure', () => {
    const clips = [];
    const { window, change, get } = start(w => {
      w.Audio = function (src) {
        const item = { src, play: vi.fn().mockResolvedValue(), pause: vi.fn() };
        clips.push(item);
        return item;
      };
    });
    change('#address', url);
    for (const { code } of languages) {
      change('#language', code);
      get('#offer').click();
      expect(get('#invitation').textContent).not.toContain(url);
      expect(get('#offer-notice').textContent).toBe('');
      const startLen = clips.length;
      get('#offer-play').click();
      expect(get('#offer-play').getAttribute('aria-pressed')).toBe('true');
      const prefix = code === 'en' ? '' : code + '/';
      const expectedFiles = ['startintro.mp3', 'lab.mp3', 'privacynotice.mp3'];
      expectedFiles.forEach((name, idx) => {
        expect(clips).toHaveLength(startLen + idx + 1);
        const current = clips.at(-1);
        const diskBytes = readFileSync(resolve(import.meta.dirname, '../pae_bridge_audio', prefix + name));
        expect(current.src === 'data:audio/mpeg;base64,' + diskBytes.toString('base64')).toBe(true);
        expect(current.play).toHaveBeenCalledOnce();
        expect(get('#offer-play').getAttribute('aria-pressed')).toBe('true');
        current.onended();
      });
      expect(get('#offer-play').hasAttribute('aria-pressed')).toBe(false);
      get('#offer-back').click();
    }
    expect(clips).toHaveLength(48);

    // Mid-sequence cancellation on Stop, beforeprint, Escape, and Back
    change('#language', 'fa');
    get('#offer').click();
    get('#offer-play').click();
    const firstClip = clips.at(-1);
    get('#offer-play').click();
    expect(firstClip.pause).toHaveBeenCalledOnce();
    expect(get('#offer-play').hasAttribute('aria-pressed')).toBe(false);
    const countAfterStop = clips.length;
    firstClip.onended();
    expect(clips).toHaveLength(countAfterStop);

    get('#offer-play').click();
    const printClip = clips.at(-1);
    window.dispatchEvent(new window.Event('beforeprint'));
    expect(printClip.pause).toHaveBeenCalledOnce();
    expect(get('#work').hidden).toBe(true);

    get('#offer-play').click();
    const backClip = clips.at(-1);
    get('#offer-back').click();
    expect(backClip.pause).toHaveBeenCalledOnce();
    expect(get('#offer-play').hasAttribute('aria-pressed')).toBe(false);
    expect(readQr(get('.code svg'))).toBe(url + '?lang=fa');
    expect(window.sessionStorage.length + window.localStorage.length).toBe(0);

    // Fallback strictly to matching installed local voice when embedded Audio fails
    const spoken = [];
    const api = {
      getVoices: () => [{ lang: 'ar', localService: false }, { lang: 'en-US', localService: true }, { lang: 'fr-FR', localService: true }],
      speak: line => spoken.push(line), cancel: vi.fn()
    };
    const fallbackCtx = start(w => {
      w.Audio = function () { throw Error('Audio unavailable'); };
      w.speechSynthesis = api;
      w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    });
    fallbackCtx.change('#address', url);
    fallbackCtx.change('#language', 'ar');
    fallbackCtx.get('#offer').click();
    fallbackCtx.get('#offer-play').click();
    expect(spoken).toHaveLength(0);
    expect(fallbackCtx.get('#offer-notice').textContent).toContain(ui.ar.soundHelp);
    expect(fallbackCtx.get('#offer-notice [lang=en]').textContent).toContain('interpreter');
    fallbackCtx.get('#offer-back').click();
    fallbackCtx.change('#language', 'fr');
    fallbackCtx.get('#offer').click();
    expect(fallbackCtx.get('#offer-notice').textContent).toBe('');
    fallbackCtx.get('#offer-play').click();
    expect(spoken[0].text).toBe([ui.fr.intro, ui.fr.lab, ui.fr.privacyNotice].join('\n'));
    expect(spoken[0].voice.lang).toBe('fr-FR');
    fallbackCtx.get('#offer-play').click();
    expect(api.cancel).toHaveBeenCalledOnce();
    fallbackCtx.get('#offer-play').click();
    fallbackCtx.window.dispatchEvent(new fallbackCtx.window.Event('beforeprint'));
    expect(api.cancel).toHaveBeenCalledTimes(2);
    fallbackCtx.get('#offer-play').click();
    fallbackCtx.get('#offer-back').click();
    expect(api.cancel).toHaveBeenCalledTimes(3);
    expect(fallbackCtx.get('#offer-play').hasAttribute('aria-pressed')).toBe(false);
    expect(readQr(fallbackCtx.get('.code svg'))).toBe(url + '?lang=fr');
    expect(fallbackCtx.window.sessionStorage.length + fallbackCtx.window.localStorage.length).toBe(0);
  });

  it('decodes the 16 invitations and uses the learner’s actual first goal, instructions and writing direction', () => {
    const { change, get } = start();
    change('#address', url);
    expect(get('#language').options.length).toBe(1 + languages.length);
    for (const { code, name, dir } of languages) {
      change('#language', code);
      const target = url + '?lang=' + code;
      const card = get('.card');
      expect(card.lang).toBe(code);
      expect(card.dir).toBe(dir);
      expect(get('bdi').textContent).toBe(name);
      expect(get('.address').textContent).toBe(target);
      expect(get('.address').dir).toBe('ltr');
      expect(readQr(get('.code svg'))).toBe(target);
      for (const key of ['intro', 'english', 'listen', 'continue', 'short', 'quiet', 'lab']) {
        expect(card.textContent).toContain(ui[code][key]);
      }
    }
  }, 30000);

  it('matches each offline step to the guide in all 16 languages and never carries over a previous invitation', () => {
    const { window, get, change } = start();
    change('#format', 'offline');
    expect(get('#steps-note').hidden).toBe(false);
    expect(get('#print').disabled).toBe(true);
    change('#address', url);
    const labels = [['online', 'offline'], ['guide', 'download'], ['verify', 'ready'], ['audioTest', 'audioYes', 'audioNo']];
    for (const { code, dir } of [{code:'', dir:'ltr'}, ...languages]) {
      change('#language', code);
      const active = code || 'en';
      const sheet = get('.offline-sheet');
      expect(sheet.dir).toBe(dir);
      expect(sheet.lang).toBe(active);
      expect(readQr(get('.return .code svg'))).toBe(url + (code ? '?lang=' + code : ''));
      const rows = [...sheet.querySelectorAll('.path li')];
      expect(rows).toHaveLength(4);
      rows.forEach((row, i) => {
        expect([...row.querySelectorAll('.option span')].map(span => span.textContent)).toEqual(labels[i].map(key => ui[active][key]));
      });
      for (const key of ['offlineInvite', 'audioTips', 'continue', 'quiet', 'short', 'lab']) {
        expect(sheet.textContent).toContain(ui[active][key]);
      }
      expect(get('.path .i-wifi')).toBeTruthy();
      expect(get('.path .i-download')).toBeTruthy();
      expect(get('.path .i-listen')).toBeTruthy();
      expect(get('article + article')).toBeNull();
    }
    change('#format', 'pair');
    expect(get('.path')).toBeNull();
    expect(get('#steps-note').hidden).toBe(true);
    expect(get('article + article')).toBeTruthy();
    change('#format', 'offline');
    expect(get('article + article')).toBeNull();
    change('#address', url + '?shared=1');
    window.dispatchEvent(new window.Event('beforeprint'));
    expect(get('.code svg')).toBeNull();
    expect(get('.address')).toBeNull();
    expect(get('#print').disabled).toBe(true);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  }, 30000);

  it('drops the old code on incorrect, local or private links, including on both printed copies', () => {
    const { get, change, window } = start();
    change('#format', 'pair');
    change('#language', 'ps');
    change('#address', url);
    get('#print').click();
    expect(window.print).toHaveBeenCalledOnce();
    expect(window.document.querySelectorAll('.code svg')).toHaveLength(2);
    expect(readQr(get('article + article .code svg'))).toBe(url + '?lang=ps');
    for (const wrong of [
      '', 'file:///pae-study.html', 'http://school.example.org/pae-study.html',
      'https://localhost/pae-study.html', 'https://127.0.0.1:3030/pae-study.html',
      'https://[::1]/pae-study.html', 'https://192.168.1.4/pae-study.html',
      'https://teacher:password@school.example.org/pae-study.html',
      'https://school.example.org/pae-library.html', url + '?shared=1', url + '?lang=ar',
      url + '#coach', url + '#playlist=demo', url + '?student=demo', url + '?', url + '#'
    ]) {
      change('#address', wrong);
      expect(get('.code svg'), wrong).toBeNull();
      expect(get('article + article')).toBeNull();
      expect(get('.address')).toBeNull();
      expect(get('#print').disabled).toBe(true);
      expect(window.document.body.classList.contains('ready')).toBe(false);
    }
    change('#address', 'https://new.example.org/pae-study.html');
    expect(readQr(get('.code svg'))).toBe('https://new.example.org/pae-study.html?lang=ps');
    change('#format', 'single');
    expect(get('article + article')).toBeNull();
  });

  it('builds a multi-language 2-up QR starter pack with URL validation and preserves the 17-page book and existing formats', () => {
    const { window, get, change } = start();
    const doc = window.document;
    const all = selector => [...doc.querySelectorAll(selector)];
    const checked = () => all('#starter-grid input[type=checkbox]:checked').map(el => el.value);

    expect(get('#starter-langs').hidden).toBe(true);
    change('#format', 'starter');
    expect(get('#starter-langs').hidden).toBe(false);
    expect(doc.body.classList.contains('pair')).toBe(true);
    expect(doc.body.classList.contains('starter')).toBe(true);
    expect(checked()).toEqual(['pt', 'fr', 'ar', 'so']);
    expect(all('#sheet article.card')).toHaveLength(4);
    expect(all('#sheet .code svg')).toHaveLength(0);
    expect(get('#print').disabled).toBe(true);

    change('#address', url);
    expect(get('#print').disabled).toBe(false);
    expect(doc.body.classList.contains('ready')).toBe(true);
    const verifyCards = expectedCodes => {
      const cards = all('#sheet article.card');
      expect(cards).toHaveLength(expectedCodes.length);
      cards.forEach((card, i) => {
        const meta = languages.find(l => l.code === expectedCodes[i]);
        const target = url + '?lang=' + meta.code;
        expect(card.lang).toBe(meta.code);
        expect(card.dir).toBe(meta.dir);
        expect(card.querySelector('.brand bdi').textContent).toBe(meta.name);
        expect(card.querySelector('.address').textContent).toBe(target);
        expect(card.querySelector('.address').dir).toBe('ltr');
        expect(readQr(card.querySelector('.code svg'))).toBe(target);
      });
    };
    verifyCards(['pt', 'fr', 'ar', 'so']);

    // Quick preset buttons: All 12 library, All 16, and back to Top 4
    get('#starter-recorded').click();
    const libraryCodes = languages.filter(l => (typeof l.libraryRecorded === 'boolean' ? l.libraryRecorded : l.recorded)).map(l => l.code);
    expect(libraryCodes).toHaveLength(12);
    expect(checked()).toEqual(libraryCodes);
    verifyCards(libraryCodes);

    get('#starter-all').click();
    const allCodes = languages.map(l => l.code);
    expect(checked()).toEqual(allCodes);
    verifyCards(allCodes);

    get('#starter-top4').click();
    expect(checked()).toEqual(['pt', 'fr', 'ar', 'so']);
    verifyCards(['pt', 'fr', 'ar', 'so']);

    // Unchecking every language disables print and emits no QR SVGs
    for (const box of all('#starter-grid input[type=checkbox]')) box.checked = false;
    get('#starter-grid').dispatchEvent(new window.Event('change', { bubbles: true }));
    expect(all('#sheet article.card')).toHaveLength(0);
    expect(all('#sheet .code svg')).toHaveLength(0);
    expect(get('#print').disabled).toBe(true);
    expect(doc.body.classList.contains('ready')).toBe(false);

    // Custom subset including RTL + LTR unrecorded languages
    for (const code of ['km', 'fa']) {
      doc.querySelector('#starter-grid input[value="' + code + '"]').checked = true;
    }
    get('#starter-grid').dispatchEvent(new window.Event('change', { bubbles: true }));
    expect(get('#print').disabled).toBe(false);
    verifyCards(['km', 'fa']);

    // HTTPS URL validation holds in starter mode
    for (const wrong of [
      '', 'http://school.example.org/pae-study.html',
      'https://localhost/pae-study.html', 'https://192.168.1.5/pae-study.html',
      url + '?lang=ar', url + '#coach', 'https://school.example.org/pae-library.html'
    ]) {
      change('#address', wrong);
      expect(all('#sheet .code svg'), wrong).toHaveLength(0);
      expect(all('#sheet .address'), wrong).toHaveLength(0);
      expect(get('#print').disabled, wrong).toBe(true);
      expect(doc.body.classList.contains('ready'), wrong).toBe(false);
    }

    // 17-page book (#print-set) remains private and untouched after starter mode
    change('#address', url);
    get('#find').click();
    get('#print-set').click();
    expect(doc.querySelectorAll('#set-pages article')).toHaveLength(16);
    expect(doc.querySelectorAll('#board .page-number')).toHaveLength(16);
    expect(get('#set-pages').textContent).not.toContain('https:');
    expect(get('#set-pages :is(button,input,select,.code)')).toBeNull();
    window.dispatchEvent(new window.Event('afterprint'));
    get('#back').click();

    // Switching back to single, pair, and offline restores original layouts
    change('#language', 'es');
    change('#format', 'single');
    expect(get('#starter-langs').hidden).toBe(true);
    expect(doc.body.classList.contains('starter')).toBe(false);
    expect(all('#sheet article.card')).toHaveLength(1);
    expect(readQr(get('.code svg'))).toBe(url + '?lang=es');

    change('#format', 'pair');
    expect(all('#sheet article.card')).toHaveLength(2);
    expect(readQr(get('article + article .code svg'))).toBe(url + '?lang=es');

    change('#format', 'offline');
    expect(all('#sheet article.offline-sheet')).toHaveLength(1);
    expect(get('#steps-note').hidden).toBe(false);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  }, 45000);
});

describe('Staff device check zero-PII JSON summary export', () => {
  it('builds with strict CSP and exports a clean zero-PII JSON summary when setup is ready', async () => {
    const deviceHtml = makeDeviceCheck(guide);
    const expectedRelease = createHash('sha256').update(guide).digest('hex').slice(0, 12);
    expect(deviceHtml).toContain("connect-src 'none'");
    expect(deviceHtml).toContain("form-action 'none'");
    expect(/\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|userAgent/i.test(deviceHtml)).toBe(false);
    for (const [, body] of deviceHtml.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(deviceHtml).toContain("'sha256-" + createHash('sha256').update(body).digest('base64') + "'");
    }

    const downloads = [];
    const blobs = [];
    const revoke = vi.fn();
    const { window } = new JSDOM(deviceHtml, {
      url: 'https://staff.example.org/pae-device-check.html',
      runScripts: 'dangerously',
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = file => { blobs.push(file); return 'blob:https://staff.example.org/device-check'; };
        w.URL.revokeObjectURL = revoke;
        w.confirm = vi.fn(() => true);
        w.HTMLAnchorElement.prototype.click = function () {
          downloads.push({ download: this.download, href: this.href });
        };
      }
    });
    open.push(window);
    const doc = window.document;
    const get = selector => doc.querySelector(selector);
    const select = (id, index) => {
      const el = get('#' + id);
      el.selectedIndex = index;
      el.dispatchEvent(new window.Event('change', { bubbles: true }));
    };

    // Disabled until device + browser + language are all selected
    expect(get('a')).toBeNull();
    expect(get('#save-summary').disabled).toBe(true);
    get('#save-summary').click();
    expect(blobs).toHaveLength(0);

    select('device', 1); // Android phone
    expect(get('#save-summary').disabled).toBe(true);
    select('browser', 1); // Chrome
    expect(get('#save-summary').disabled).toBe(true);
    const arIndex = languages.findIndex(l => l.code === 'ar') + 1;
    select('language', arIndex);
    expect(get('#save-summary').disabled).toBe(false);

    // Mark mixed outcomes including privacy problem
    get('#start [value=worked]').click();
    get('#english-sound [value=problem]').click();
    get('#language-sound [value=skip]').click();
    get('#privacy [value=problem]').click();

    get('#save-summary').click();
    expect(blobs).toHaveLength(1);
    expect(downloads).toHaveLength(1);
    expect(downloads[0].download).toBe('PAE-device-check-android-phone-chrome-ar.json');
    expect(get('a')).toBeNull();
    expect(get('#export-notice').textContent).toContain('PAE-device-check-android-phone-chrome-ar.json');

    const exported = JSON.parse(await blobs[0].text());
    expect(Object.keys(exported).sort()).toEqual([
      'browser', 'caution', 'device', 'format', 'language', 'recorded', 'release', 'steps', 'summary', 'totals'
    ]);
    expect(exported.format).toBe('pae-device-check-v1');
    expect(exported.release).toBe(expectedRelease);
    expect(exported.device).toBe('Android phone');
    expect(exported.browser).toBe('Chrome');
    expect(exported.language).toBe('ar');
    expect(exported.recorded).toBe(true);
    expect(exported.totals).toEqual({ worked: 1, problem: 2, skip: 1, blank: 7 });
    expect(exported.summary).toBe('1 worked · 2 problems · 1 skipped · 7 untested');
    expect(exported.caution).toBe('Pause shared use until the privacy problem is resolved.');
    expect(exported.steps).toHaveLength(11);
    expect(exported.steps.find(s => s.id === 'start')).toEqual({ id: 'start', title: 'Start without help', result: 'worked' });
    expect(exported.steps.find(s => s.id === 'english-sound')).toEqual({ id: 'english-sound', title: 'Hear English', result: 'problem' });
    expect(exported.steps.find(s => s.id === 'language-sound')).toEqual({ id: 'language-sound', title: 'Hear the selected language', result: 'skip' });
    expect(exported.steps.find(s => s.id === 'privacy')).toEqual({ id: 'privacy', title: 'Lock and switch', result: 'problem' });
    expect(exported.steps.find(s => s.id === 'restore')).toEqual({ id: 'restore', title: 'Return the device', result: 'untested' });

    // Editing a result clears stale notice; reset disables save button again
    get('#privacy [value=worked]').click();
    expect(get('#export-notice').textContent).toBe('');
    get('#clear').click();
    expect(get('#save-summary').disabled).toBe(true);
    expect(get('#export-notice').textContent).toBe('');

    // Guided-only library language export (fa)
    select('device', 2); // iPhone
    select('browser', 2); // Safari
    const faIndex = languages.findIndex(l => l.code === 'fa') + 1;
    select('language', faIndex);
    const faLang = languages.find(l => l.code === 'fa');
    expect(get('#sound').textContent).toContain('recorded greetings, phrases and spoken guidance');
    get('#save-summary').click();
    expect(downloads[1].download).toBe('PAE-device-check-iphone-safari-fa.json');
    const faExport = JSON.parse(await blobs[1].text());
    expect(faExport.language).toBe('fa');
    expect(faExport.recorded).toBe(Boolean(faLang.recorded));
    expect(faExport.totals).toEqual({ worked: 0, problem: 0, skip: 0, blank: 11 });
    expect(faExport.steps.every(s => s.result === 'untested')).toBe(true);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  });


  it('restores a single saved check, builds a multi-device readiness matrix with privacy-blocker alerts, and rejects invalid files atomically', async () => {
    const deviceHtml = makeDeviceCheck(guide);
    const stepIds = ['start', 'access', 'retry', 'verify', 'open', 'english-sound', 'language-sound', 'resume', 'show', 'privacy', 'restore'];
    const makeCheck = (device, browser, language, overrides = {}) => {
      const totals = { worked: 0, problem: 0, skip: 0, blank: 0 };
      const steps = stepIds.map(id => {
        const res = overrides[id] ?? 'worked';
        totals[res === 'untested' || res === 'blank' ? 'blank' : res]++;
        return { id, title: id, result: res };
      });
      return { format: 'pae-device-check-v1', device, browser, language, recorded: true, totals, steps };
    };

    const { window } = new JSDOM(deviceHtml, {
      url: 'https://staff.example.org/pae-device-check.html',
      runScripts: 'dangerously',
      beforeParse(w) {
        w.print = vi.fn();
        w.confirm = vi.fn(() => true);
      }
    });
    open.push(window);
    const doc = window.document;
    const get = selector => doc.querySelector(selector);
    const openFiles = async list => {
      const input = get('#check-files');
      const files = list.map(entry => {
        const payload = entry && typeof entry === 'object' && 'raw' in entry ? entry.raw : JSON.stringify(entry);
        const size = entry && typeof entry === 'object' && 'size' in entry ? entry.size : 512;
        return { size, text: async () => payload };
      });
      Object.defineProperty(input, 'files', { value: files, configurable: true });
      input.dispatchEvent(new window.Event('change'));
      await new Promise(resolve => setImmediate(resolve));
      await new Promise(resolve => setImmediate(resolve));
    };

    // Single-file restore (including 'blank' alias for untested)
    const single = makeCheck('iPhone', 'Safari', 'ar', { 'english-sound': 'problem', 'language-sound': 'skip', restore: 'blank' });
    await openFiles([single]);
    expect(get('#rollup').hidden).toBe(true);
    expect(get('#check').hidden).toBe(false);
    expect(get('#device').selectedOptions[0].text).toBe('iPhone');
    expect(get('#browser').selectedOptions[0].text).toBe('Safari');
    expect(get('#language').value).toBe('ar');
    expect(get('#english-sound [value=problem]').checked).toBe(true);
    expect(get('#english-sound aside').hidden).toBe(false);
    expect(get('#language-sound [value=skip]').checked).toBe(true);
    expect(get('#restore :checked')).toBeNull();
    expect(get('#summary').textContent).toBe('8 worked · 1 problem · 1 skipped · 1 untested');
    expect(get('#save-summary').disabled).toBe(false);
    expect(get('#export-notice').textContent).toContain('Restored check for iPhone');

    // Atomic rejection of malformed, PII, tampered, oversized, or >12 files without mutating open marks
    const badCases = [
      [{ raw: 'not-json', size: 32 }],
      [{ ...single, format: 'wrong-v0' }],
      [{ ...single, learnerName: 'PII not allowed' }],
      [{ ...single, device: 'Unknown Tablet' }],
      [{ ...single, browser: 'Netscape' }],
      [{ ...single, language: 'xx' }],
      [{ ...single, steps: single.steps.slice(0, 10) }],
      [{ ...single, steps: single.steps.map(s => s.id === 'start' ? { ...s, result: 'pass' } : s) }],
      [{ ...single, totals: { ...single.totals, worked: 99 } }],
      [{ raw: JSON.stringify(single), size: 100001 }],
      Array.from({ length: 13 }, () => single),
      [single, { ...single, format: 'bad' }]
    ];
    for (const bad of badCases) {
      await openFiles(bad);
      expect(get('#export-notice').classList.contains('warning')).toBe(true);
      expect(get('#rollup').hidden).toBe(true);
      expect(get('#device').selectedOptions[0].text).toBe('iPhone');
      expect(get('#english-sound [value=problem]').checked).toBe(true);
    }

    // Multi-file readiness rollup matrix (3 devices: ready, non-privacy problem, privacy blocker)
    const androidReady = makeCheck('Android phone', 'Chrome', 'pt');
    const iphoneAudio = makeCheck('iPhone', 'Safari', 'ar', { 'english-sound': 'problem', 'language-sound': 'skip' });
    const chromebookPrivacy = makeCheck('Chromebook', 'Chrome', 'so', { privacy: 'problem', restore: 'untested' });
    await openFiles([androidReady, iphoneAudio, chromebookPrivacy]);
    expect(get('#check').hidden).toBe(true);
    expect(get('#rollup').hidden).toBe(false);
    expect(doc.activeElement).toBe(get('#rollup-heading'));
    expect(get('#rollup-summary').textContent).toContain('3 device checks loaded · 1 ready · 2 with problems · 0 incomplete.');
    expect(get('#rollup-privacy').hidden).toBe(false);
    expect(get('#rollup-privacy').textContent).toContain('Chromebook (Chrome, Somali)');
    expect(get('#rollup-privacy').textContent).toContain('Pause shared-device use');
    const rows = [...doc.querySelectorAll('#rollup-rows tr')];
    expect(rows).toHaveLength(3);
    expect(rows[0].textContent).toContain('Android phone');
    expect(rows[0].textContent).toContain('Ready for pilot');
    expect(rows[1].querySelector('bdi').dir).toBe('rtl');
    expect(rows[1].textContent).toContain('Hear English');
    expect(rows[2].classList.contains('has-privacy')).toBe(true);
    expect(rows[2].textContent).toContain('Pause shared use · Privacy problem');

    // Print readiness matrix & return cleanly to single check via Back / Escape
    get('#print-rollup').click();
    expect(window.print).toHaveBeenCalledOnce();
    get('#back-to-check').click();
    expect(get('#rollup').hidden).toBe(true);
    expect(get('#check').hidden).toBe(false);
    expect(doc.activeElement).toBe(get('#load-checks'));
    expect(get('#device').selectedOptions[0].text).toBe('iPhone');

    // Rollup without privacy problems hides #rollup-privacy alert; Escape closes rollup
    await openFiles([androidReady, iphoneAudio]);
    expect(get('#rollup').hidden).toBe(false);
    expect(get('#rollup-privacy').hidden).toBe(true);
    doc.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
    expect(get('#rollup').hidden).toBe(true);
    expect(get('#check').hidden).toBe(false);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  });

});

describe('Waitlist Bridge pilot totals zero-PII JSON save and reopen', () => {
  it('enforces strict CSP hashes, round-trips numeric/timing/tally JSON cleanly, and rejects malformed files without mutating open entries', async () => {
    const totalsHtml = readFileSync(resolve(import.meta.dirname, '../docs/pae-waitlist-bridge-totals.html'), 'utf8').replace(/\r\n/g, '\n');
    expect(totalsHtml).toContain("connect-src 'none'");
    expect(totalsHtml).toContain("form-action 'none'");
    expect(/\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB/i.test(totalsHtml)).toBe(false);
    for (const [, body] of totalsHtml.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(totalsHtml).toContain("'sha256-" + createHash('sha256').update(body).digest('base64') + "'");
    }

    const blobs = [];
    const downloads = [];
    const revoke = vi.fn();
    const { window } = new JSDOM(totalsHtml, {
      url: 'https://staff.example.org/staff/pae-waitlist-bridge-totals.html',
      runScripts: 'dangerously',
      beforeParse(w) {
        w.Blob = Blob;
        w.URL.createObjectURL = file => { blobs.push(file); return 'blob:https://staff.example.org/totals'; };
        w.URL.revokeObjectURL = revoke;
        w.confirm = vi.fn(() => true);
        w.HTMLAnchorElement.prototype.click = function () {
          downloads.push({ download: this.download, href: this.href });
        };
      }
    });
    open.push(window);
    const doc = window.document;
    const byId = id => doc.getElementById(id);
    const setValues = map => {
      for (const [id, val] of Object.entries(map)) byId(id).value = String(val);
      byId('observed').dispatchEvent(new window.Event('input', { bubbles: true }));
    };
    const importPayload = async (body, size = 512) => {
      const input = byId('totals-file');
      const raw = typeof body === 'string' ? body : JSON.stringify(body);
      Object.defineProperty(input, 'files', {
        value: [{ size, text: async () => raw }],
        configurable: true
      });
      input.dispatchEvent(new window.Event('change'));
      await new Promise(resolve => setImmediate(resolve));
      await new Promise(resolve => setImmediate(resolve));
    };

    // Empty save is rejected cleanly with no download
    byId('save-totals').click();
    expect(blobs).toHaveLength(0);
    expect(byId('file-notice').classList.contains('warning')).toBe(true);

    // Enter realistic counts, timings, sound/hour breakdowns, and paired bus tally
    setValues({
      observed: 10, started: 8, unaided: 8, short: 2, shortDone: 1, fullDone: 5,
      times: '10, 20, 30, 40, 60, 80, 100, 120',
      staff: '0 0 0 0 0 0 0 0 30 180',
      waiting: '45 60',
      returnKnown: 4, returned: 2,
      saidKnown: 3, saidHour: 1, shownKnown: 2, shownHour: 1,
      offline: 4, passed: 3,
      choseQuiet: 1, noSound: 0, soundUnknown: 0,
      busPair00: 0, busPair01: 2, busPair02: 1,
      busPair10: 0, busPair11: 1, busPair12: 0,
      busPair20: 0, busPair21: 0, busPair22: 0
    });
    byId('save-totals').click();
    expect(blobs).toHaveLength(1);
    expect(downloads).toHaveLength(1);
    expect(downloads[0].download).toBe('PAE-pilot-totals.json');
    expect(doc.querySelector('a')).toBeNull();
    expect(byId('file-notice').classList.contains('warning')).toBe(false);

    const saved = JSON.parse(await blobs[0].text());
    expect(Object.keys(saved).sort()).toEqual(['counts', 'format', 'tallies', 'timings']);
    expect(saved.format).toBe('pae-pilot-totals-v1');
    expect(saved.counts.observed).toBe(10);
    expect(saved.counts.choseQuiet).toBe(1);
    expect(saved.counts.saidKnown).toBe(3);
    expect(saved.timings).toEqual({
      times: [10, 20, 30, 40, 60, 80, 100, 120],
      staff: [0, 0, 0, 0, 0, 0, 0, 0, 30, 180],
      waiting: [45, 60]
    });
    expect(saved.tallies.bus.busPair01).toBe(2);
    expect(saved.tallies.bus.busPair02).toBe(1);

    // Clear all entries and verify blank state
    byId('clear').click();
    expect(byId('observed').value).toBe('');
    expect(byId('times').value).toBe('');
    expect(byId('busPair01').value).toBe('');

    // Reopen saved JSON and confirm exact restoration + section expansion
    await importPayload(saved);
    expect(byId('file-notice').classList.contains('warning')).toBe(false);
    expect(byId('observed').value).toBe('10');
    expect(byId('times').value).toBe('10 20 30 40 60 80 100 120');
    expect(byId('waiting').value).toBe('45 60');
    expect(byId('busPair01').value).toBe('2');
    expect(byId('soundBreakdown').open).toBe(true);
    expect(byId('hourBreakdown').open).toBe(true);
    expect(byId('breakdown').open).toBe(true);
    expect(byId('busTally').open).toBe(true);
    expect(byId('clockTally').open).toBe(false);
    expect(byId('errors').textContent).toBe('');
    expect(byId('tasks').textContent).toContain('Bus numbers (4 pairs)');

    // Reject malformed, wrong-format, extra-PII-field, negative, non-numeric, empty, and oversized files without altering open entries
    for (const [bad, size] of [
      ['not json', 100],
      [{ ...saved, format: 'wrong-v0' }, 512],
      [{ ...saved, learnerName: 'PII should fail' }, 512],
      [{ ...saved, counts: { ...saved.counts, unknownField: 1 } }, 512],
      [{ ...saved, counts: { ...saved.counts, observed: -1 } }, 512],
      [{ ...saved, timings: { ...saved.timings, times: ['bad'] } }, 512],
      [{ ...saved, tallies: { bus: { busPair01: 1.5 }, clock: {} } }, 512],
      [{ format: 'pae-pilot-totals-v1', counts: {}, timings: {}, tallies: {} }, 512],
      [saved, 100001]
    ]) {
      await importPayload(bad, size);
      expect(byId('file-notice').classList.contains('warning')).toBe(true);
      expect(byId('observed').value).toBe('10');
      expect(byId('busPair01').value).toBe('2');
    }
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  });

  it('imports and aggregates Zero-PII Study Summary Slips with SHA-256 verification and strict PII rejection', async () => {
    const totalsHtml = readFileSync(resolve(import.meta.dirname, '../docs/pae-waitlist-bridge-totals.html'), 'utf8');
    const { window } = new JSDOM(totalsHtml, { runScripts: 'dangerously', url: 'https://school.example.org/totals.html' });
    open.push(window);
    const doc = window.document;
    const byId = id => doc.getElementById(id);

    const canonicalJson = value => {
      if (value === null || typeof value !== 'object') return JSON.stringify(value);
      if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
      const keys = Object.keys(value).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      return '{' + keys.map(k => JSON.stringify(k) + ':' + canonicalJson(value[k])).join(',') + '}';
    };
    const signSlip = body => {
      const hex = createHash('sha256').update('pae-slip-v1|' + canonicalJson(body), 'utf8').digest('hex');
      return { ...body, verificationCode: 'PAE-' + hex.slice(0, 4).toUpperCase() + '-' + hex.slice(4, 8).toUpperCase() };
    };
    const importSlips = async files => {
      const input = byId('slip-files');
      Object.defineProperty(input, 'files', {
        value: files.map(([name, obj, size]) => {
          const raw = typeof obj === 'string' ? obj : JSON.stringify(obj);
          return { name, size: size ?? Buffer.byteLength(raw), text: async () => raw };
        }),
        configurable: true
      });
      input.dispatchEvent(new window.Event('change'));
      await new Promise(resolve => setImmediate(resolve));
      await new Promise(resolve => setImmediate(resolve));
    };

    const slipA = signSlip({
      type: 'pae-waitlist-summary-slip-v1',
      date: '2026-12-30',
      activeMinutes: 45,
      loggedMinutes: 15,
      totalMinutes: 60,
      sessions: 3,
      activeMinutesByTrack: { hiset: 20, casas: 15, uscis: 0, esol: 10, diglit: 0, career: 0, hours: 0 },
      tracks: {
        hiset: { tried: 10, correct: 8, mastered: 6, due: 2 },
        casas: { tried: 5, correct: 4, mastered: 3, due: 1 },
        uscis: { tried: 0, correct: 0, mastered: 0, due: 0 },
        cna: { tried: 0, correct: 0, mastered: 0, due: 0 },
        cdl: { tried: 0, correct: 0, mastered: 0, due: 0 },
        acc: { tried: 0, correct: 0, mastered: 0, due: 0 },
      },
      lessonsCompleted: 4,
      esolDrills: { lessons: 2, minimalPairs: 3, sentenceBuilder: 2, grammarCloze: 3, lesllaNumeracy: 4 },
      diglitCompleted: 1,
      diagnostic: { formA: 73, formB: null },
    });
    const slipB = signSlip({
      type: 'pae-waitlist-summary-slip-v1',
      date: '2026-12-31',
      activeMinutes: 30,
      loggedMinutes: 0,
      totalMinutes: 30,
      sessions: 2,
      activeMinutesByTrack: { hiset: 0, casas: 10, uscis: 15, esol: 0, diglit: 5, career: 0, hours: 0 },
      tracks: {
        hiset: { tried: 0, correct: 0, mastered: 0, due: 0 },
        casas: { tried: 15, correct: 12, mastered: 10, due: 1 },
        uscis: { tried: 10, correct: 9, mastered: 8, due: 1 },
        cna: { tried: 0, correct: 0, mastered: 0, due: 0 },
        cdl: { tried: 0, correct: 0, mastered: 0, due: 0 },
        acc: { tried: 0, correct: 0, mastered: 0, due: 0 },
      },
      lessonsCompleted: 2,
      esolDrills: { lessons: 1, minimalPairs: 0, sentenceBuilder: 1, grammarCloze: 2, lesllaNumeracy: 0, readAlongStories: 3 },
      diglitCompleted: 2,
      diagnostic: { formA: 60, formB: 80 },
    });

    expect(byId('slip-output').hidden).toBe(true);
    await importSlips([['slip-a.json', slipA], ['slip-b.json', slipB]]);
    expect(byId('slip-output').hidden).toBe(false);
    expect(byId('slip-privacy').textContent).toBe('');
    expect(byId('slip-notice').textContent).toContain('Verified and added 2 study summary slips');
    expect(byId('slip-kpis').textContent).toContain('75 min (1.3 hr)');
    expect(byId('slip-kpis').textContent).toContain('6');
    expect(byId('slip-kpis').textContent).toContain('21 ESOL · 3 DigLit');
    expect(byId('slip-tracks-body').textContent).toContain('CASAS');
    expect(byId('slip-tracks-body').textContent).toContain('80%');
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(2);
    expect(byId('slip-list').textContent).toContain(slipA.verificationCode);
    expect(byId('slip-list').textContent).toContain(slipB.verificationCode);

    // Duplicate slip skipped without inflating totals; status confirms existing slips kept
    await importSlips([['slip-a-dup.json', slipA]]);
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(2);
    expect(byId('slip-notice').textContent).toContain('Skipped 1 duplicate slip');
    expect(byId('slip-notice').textContent).toContain('0 new valid slips added (2 existing slips kept).');

    // Tampered checksum rejected; status confirms existing slips kept
    await importSlips([['tampered.json', { ...slipA, activeMinutes: 999 }]]);
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(2);
    expect(byId('slip-notice').classList.contains('warning')).toBe(true);
    expect(byId('slip-notice').textContent).toContain('Verification code mismatch');
    expect(byId('slip-notice').textContent).toContain('0 new valid slips added (2 existing slips kept).');

    // Personal-info fields rejected with alert regardless of valid code; kept-slips count reported clearly
    for (const piiKey of ['name', 'email', 'phone', 'dob', 'studentId']) {
      const badPii = signSlip({ ...slipA, [piiKey]: 'blocked' });
      delete badPii.verificationCode;
      const signedBad = signSlip(badPii);
      await importSlips([[piiKey + '.json', signedBad]]);
      expect(byId('slip-list').querySelectorAll('li')).toHaveLength(2);
      expect(byId('slip-privacy').textContent).toContain('Privacy block');
      expect(byId('slip-privacy').textContent).toContain(piiKey);
      expect(byId('slip-notice').classList.contains('warning')).toBe(true);
      expect(byId('slip-notice').textContent).toBe('0 new valid slips added (2 existing slips kept).');
    }

    // Clear imported slips resets cleanly; verify 0-existing and 1-existing (singular) status wording
    byId('clear-slips').click();
    expect(byId('slip-output').hidden).toBe(true);
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(0);

    const piiOnly = signSlip({ ...slipA, email: 'test@example.org' });
    await importSlips([['pii-only.json', piiOnly]]);
    expect(byId('slip-notice').textContent).toBe('No valid study summary slips imported.');

    await importSlips([['slip-a-one.json', slipA]]);
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(1);
    await importSlips([['pii-keep-one.json', piiOnly]]);
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(1);
    expect(byId('slip-notice').textContent).toBe('0 new valid slips added (1 existing slip kept).');

    // Compact PAE1| Slip QR decode, SHA-256 verification, duplicate check, PII rejection & camera fallback
    const toCompactQr = (slip, dropStories = false) => {
      const drills = [
        slip.esolDrills.lessons || 0,
        slip.esolDrills.minimalPairs || 0,
        slip.esolDrills.sentenceBuilder || 0,
        slip.esolDrills.grammarCloze || 0,
        slip.esolDrills.lesllaNumeracy || 0,
        ...(dropStories ? [] : [slip.esolDrills.readAlongStories || 0])
      ];
      return 'PAE1|' + JSON.stringify({
        d: slip.date,
        m: [slip.activeMinutes, slip.loggedMinutes, slip.totalMinutes, slip.sessions],
        a: ['hiset', 'casas', 'uscis', 'esol', 'diglit', 'career', 'hours'].map(k => slip.activeMinutesByTrack[k] || 0),
        t: ['hiset', 'casas', 'uscis', 'cna', 'cdl', 'acc'].map(k => {
          const r = slip.tracks[k];
          return [r.tried, r.correct, r.mastered, r.due];
        }),
        l: slip.lessonsCompleted,
        e: drills,
        g: slip.diglitCompleted,
        x: [slip.diagnostic.formA, slip.diagnostic.formB],
        c: slip.verificationCode
      });
    };
    const pasteQr = text => {
      byId('slip-qr-input').value = text;
      byId('import-slip-qr').click();
    };

    // Valid 6-key Phase 13 compact QR adds slipB alongside existing slipA
    pasteQr(toCompactQr(slipB));
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(2);
    expect(byId('slip-notice').textContent).toContain('Verified and added 1 study summary slip from pasted QR');
    expect(byId('slip-notice').textContent).toContain(slipB.verificationCode);
    expect(byId('slip-kpis').textContent).toContain('21 ESOL · 3 DigLit');
    expect(byId('slip-qr-input').value).toBe('');

    // Duplicate QR skipped cleanly while keeping 2 existing slips
    pasteQr(toCompactQr(slipB));
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(2);
    expect(byId('slip-notice').textContent).toContain('Skipped 1 duplicate slip.');
    expect(byId('slip-notice').textContent).toContain('0 new valid slips added (2 existing slips kept).');

    // 5-element e-array fallback expands readAlongStories: 0 and verifies cleanly
    const slipFiveKey = signSlip({
      ...slipA,
      date: '2026-12-29',
      esolDrills: { lessons: 1, minimalPairs: 1, sentenceBuilder: 0, grammarCloze: 0, lesllaNumeracy: 1, readAlongStories: 0 }
    });
    delete slipFiveKey.verificationCode;
    const signedFive = signSlip(slipFiveKey);
    pasteQr(toCompactQr(signedFive, true));
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(3);
    expect(byId('slip-notice').textContent).toContain(signedFive.verificationCode);

    // Tampered compact QR rejected cleanly
    const tamperedQr = toCompactQr(slipB).replace(slipB.date, '2099-01-01');
    pasteQr(tamperedQr);
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(3);
    expect(byId('slip-notice').classList.contains('warning')).toBe(true);
    expect(byId('slip-notice').textContent).toContain('Verification code mismatch');
    expect(byId('slip-notice').textContent).toContain('0 new valid slips added (3 existing slips kept).');

    // PII key inside compact QR rejected with privacy alert BEFORE expansion
    const piiCompactObj = JSON.parse(toCompactQr(slipB).slice(5));
    piiCompactObj.email = 'blocked@example.org';
    pasteQr('PAE1|' + JSON.stringify(piiCompactObj));
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(3);
    expect(byId('slip-privacy').textContent).toContain('Privacy block');
    expect(byId('slip-privacy').textContent).toContain('email');
    expect(byId('slip-notice').textContent).toBe('0 new valid slips added (3 existing slips kept).');

    // Extra unexpected compact key rejected cleanly
    const extraKeyObj = JSON.parse(toCompactQr(slipB).slice(5));
    extraKeyObj.z = 1;
    pasteQr('PAE1|' + JSON.stringify(extraKeyObj));
    expect(byId('slip-list').querySelectorAll('li')).toHaveLength(3);
    expect(byId('slip-notice').textContent).toContain('Unexpected QR field: z');

    // Camera QR button falls back gracefully when BarcodeDetector is unavailable and stays hidden via CSS
    expect(totalsHtml).toContain('.slip-qr-camera[hidden]{display:none}');
    byId('scan-slip-qr').click();
    expect(byId('slip-qr-camera').hidden).toBe(true);
    expect(byId('slip-notice').classList.contains('warning')).toBe(true);
    expect(byId('slip-notice').textContent).toContain('Paste a scanned PAE1| QR code below');

    byId('clear-slips').click();
    expect(byId('slip-output').hidden).toBe(true);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  });
});

describe('Everyday phrase sheets topic-pack selector', () => {
  it('stays script-free with strict CSP, preserves the default 16 starter sheets, and builds 5 verified 16-language topic packs', () => {
    const sheetsHtml = makePhraseSheets(guide);
    const phrasebook = JSON.parse(readFileSync(resolve(import.meta.dirname, '../dev-tools/pae-study/phrasebook_12lang.json'), 'utf8'));
    const byPhraseId = new Map(phrasebook.phrases.map(row => [row.id, row]));
    const { window } = new JSDOM(sheetsHtml);
    open.push(window);
    const doc = window.document;

    // Script-free, form-free, strict SHA-256 style CSP
    expect(doc.querySelector('script,iframe,[src],form,[href]:not([href^="#"])')).toBeNull();
    expect(sheetsHtml).toContain("default-src 'none'");
    expect(sheetsHtml).toContain("form-action 'none'");
    expect(sheetsHtml).toContain("'sha256-" + createHash('sha256').update(doc.querySelector('style').textContent).digest('base64') + "'");

    // Unique IDs across the entire document
    const ids = [...doc.querySelectorAll('[id]')].map(el => el.id);
    expect(new Set(ids).size).toBe(ids.length);

    // Pack selector radios: starter checked by default + 5 topic packs
    const radios = [...doc.querySelectorAll('#pack-picker input[type=radio][name=pack]')];
    expect(radios.map(r => r.value)).toEqual(['starter', 'school', 'health', 'work', 'transit', 'community']);
    expect(radios[0].checked).toBe(true);
    expect(radios.slice(1).every(r => !r.checked)).toBe(true);

    // Exact 16 default starter sheets preserved for PAE-Everyday-Phrases.pdf
    const starterOrder = ['hlth-01', 'lab-02', 'pol-07', 'pol-05', 'city-01', 'hlth-05', 'pol-12', 'pol-02'];
    expect(doc.querySelectorAll('.sheet')).toHaveLength(16);
    for (const { code } of languages) {
      const sheet = doc.getElementById('sheet-' + code);
      expect([...sheet.querySelectorAll('li')].map(li => li.dataset.key)).toEqual(starterOrder);
    }

    // All 5 topic packs x 16 languages = 80 topic sheets verified against phrasebook_12lang.json
    expect(doc.querySelectorAll('.topic-sheet')).toHaveLength(5 * 16);
    for (const pack of makePhraseSheets.topicPacks) {
      const group = doc.querySelector('.pack-group[data-pack="' + pack.id + '"]');
      expect(group).toBeTruthy();
      expect(group.querySelectorAll('.topic-sheet')).toHaveLength(16);
      for (const { code, dir, englishName } of languages) {
        const sheet = doc.getElementById('pack-' + pack.id + '-' + code);
        expect(sheet.dataset.lang).toBe(code);
        const rows = [...sheet.querySelectorAll('li')];
        expect(rows).toHaveLength(8);
        if (code !== 'en') {
          expect(rows[0].querySelector('.language').textContent).toBe(englishName);
          expect(sheet.querySelectorAll('.language')).toHaveLength(1);
        }
        pack.items.forEach(([phraseId], i) => {
          const phrase = byPhraseId.get(phraseId);
          expect(rows[i].dataset.key).toBe(phraseId.replace(/^pb-/, ''));
          expect(rows[i].querySelector('svg path')).toBeTruthy();
          expect(rows[i].querySelector('strong[lang=en][dir=ltr]').textContent).toBe(phrase.text.en);
          if (code === 'en') expect(rows[i].querySelector('.line')).toBeTruthy();
          else expect(rows[i].querySelector('p[lang=' + code + '][dir=' + dir + ']').textContent).toBe(phrase.text[code]);
        });
      }
    }
  });
});

describe('1-on-1 Volunteer Tutor Companion sheets', () => {
  it('stays script-free and form-free with strict SHA-256 CSP and builds all 6 printable track routines', () => {
    const companionHtml = makeTutorCompanion();
    const { window } = new JSDOM(companionHtml);
    open.push(window);
    const doc = window.document;

    // Script-free, form-free, no external links, strict SHA-256 style CSP
    expect(doc.querySelector('script,iframe,[src],form,a[href^="http"]')).toBeNull();
    expect(companionHtml).toContain("default-src 'none'");
    expect(companionHtml).toContain("form-action 'none'");
    const styleText = doc.querySelector('style').textContent;
    expect(companionHtml).toContain("'sha256-" + createHash('sha256').update(styleText).digest('base64') + "'");
    expect(styleText).toContain('@media print');
    expect(styleText).toContain('.intro { display:none }');

    // Unique IDs across document
    const ids = [...doc.querySelectorAll('[id]')].map(el => el.id);
    expect(new Set(ids).size).toBe(ids.length);

    // 7 pure-CSS track radios: All 6 tracks checked by default + 6 individual tracks
    const radios = [...doc.querySelectorAll('#track-picker input[type=radio][name=track]')];
    expect(radios.map(r => r.value)).toEqual(['all', 'leslla', 'esol', 'casas', 'hiset', 'uscis', 'workforce']);
    expect(radios[0].checked).toBe(true);
    expect(radios.slice(1).every(r => !r.checked)).toBe(true);

    // All 6 track sheets present with 4-part 15-minute routines & Phase 9/10 features
    const sheets = [...doc.querySelectorAll('section.sheet')];
    expect(sheets).toHaveLength(6);
    expect(sheets.map(s => s.dataset.track)).toEqual(['leslla', 'esol', 'casas', 'hiset', 'uscis', 'workforce']);
    for (const sheet of sheets) {
      expect(sheet.querySelectorAll('.step-card')).toHaveLength(4);
      const txt = sheet.textContent;
      expect(txt).toContain('15-Minute 1-on-1 Learning Lab Routine');
      expect(txt).toContain('Waitlist Study Summary Slip');
      expect(txt).toContain('Review due items');
      expect(txt).toContain('Strike out');
      expect(txt).toContain('About your choice');
      expect(txt).toContain('Clear all');
      expect(txt).toMatch(/~(?:8–9|9–10|13–15|19–21|21–22|34–36)\s*MB/);
      expect(txt).toContain('Keep off public site/ folder');
    }
    expect(doc.getElementById('sheet-leslla').textContent).toContain('LESLLA Survival Numeracy');
    expect(doc.getElementById('sheet-esol').textContent).toContain('Read-Along Portland Story');
    expect(doc.getElementById('sheet-casas').textContent).toContain('Listening STEPS');
    expect(doc.getElementById('sheet-hiset').textContent).toMatch(/~80\s*MB/);
    expect(doc.getElementById('sheet-hiset').textContent).toContain('Score 2 · 4 · 6 Model Essays');
    expect(doc.getElementById('sheet-workforce').textContent).toContain('Paycheck & Budget Simulator');
  });
});

describe('Learning Lab QR table tents', () => {
  it('enforces strict SHA-256 CSP, validates HTTPS URLs, and generates independently decodable station deep-link QRs', () => {
    const tentsHtml = makeDeskTents();
    expect(tentsHtml).toContain("connect-src 'none'");
    expect(tentsHtml).toContain("form-action 'none'");
    expect(/\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|innerHTML/i.test(tentsHtml)).toBe(false);
    for (const [, body] of tentsHtml.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(tentsHtml).toContain("'sha256-" + createHash('sha256').update(body).digest('base64') + "'");
    }

    const { window } = new JSDOM(tentsHtml, {
      url: 'https://staff.example.org/pae-desk-tents.html',
      runScripts: 'dangerously',
      beforeParse(w) { w.print = vi.fn(); }
    });
    open.push(window);
    const doc = window.document;
    const get = s => doc.querySelector(s);
    const all = s => [...doc.querySelectorAll(s)];
    const setAddr = val => {
      const inp = get('#address');
      inp.value = val;
      inp.dispatchEvent(new window.Event('input', { bubbles: true }));
    };

    expect(get('a')).toBeNull();
    expect(get('#print').disabled).toBe(true);
    expect(all('.tent')).toHaveLength(6);
    expect(all('.tent-qr svg')).toHaveLength(0);

    // Rejects non-HTTPS, localhost, LAN IP, query/hash, and wrong filenames
    for (const bad of [
      'http://school.example.org/pae-library.html',
      'https://localhost/pae-library.html',
      'https://192.168.1.5/pae-library.html',
      'https://school.example.org/pae-library.html?x=1',
      'https://school.example.org/pae-library.html#tab=esol',
      'https://school.example.org/index.html'
    ]) {
      setAddr(bad);
      expect(get('#print').disabled, bad).toBe(true);
      expect(all('.tent-qr svg'), bad).toHaveLength(0);
    }

    // Valid pae-library.html generates 6 decodable QR SVGs matching @lib-core deep-link hashes
    const libUrl = 'https://school.example.org/learning/pae-library.html';
    setAddr(libUrl);
    expect(get('#print').disabled).toBe(false);
    expect(doc.body.classList.contains('ready')).toBe(true);
    const expectedHashes = [
      '#tab=esol&sub=read-along',
      '#tab=esol&sub=numeracy',
      '#tab=hiset&lesson=hiset-math',
      '#tab=uscis',
      '#tab=career&sub=cna',
      '#tab=diglit'
    ];
    const svgs = all('.tent-qr svg');
    expect(svgs).toHaveLength(6);
    expect(svgs.map(readQr)).toEqual(expectedHashes.map(h => libUrl + h));

    // Pasting pae-study.html normalizes cleanly to pae-library.html
    setAddr('https://school.example.org/learning/pae-study.html');
    expect(get('#status').textContent).toContain('pae-library.html');
    expect(readQr(all('.tent-qr svg')[0])).toBe(libUrl + '#tab=esol&sub=read-along');

    // Projector Mode toggle appends &projector=1 to every station QR
    get('#include-projector').checked = true;
    get('#include-projector').dispatchEvent(new window.Event('change', { bubbles: true }));
    expect(all('.tent-qr svg').map(readQr)).toEqual(expectedHashes.map(h => libUrl + h + '&projector=1'));

    // Station filtering & clear/select-all controls
    get('#clear-all').click();
    expect(get('#print').disabled).toBe(true);
    expect(all('.tent')).toHaveLength(0);
    get('#select-all').click();
    expect(get('#print').disabled).toBe(false);
    expect(all('.tent')).toHaveLength(6);
    get('#print').click();
    expect(window.print).toHaveBeenCalledOnce();
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  }, 30000);
});

describe('1-Page IT Security, Privacy & Accessibility Brief', () => {
  it('stays script-free and form-free with strict SHA-256 CSP and documents zero-PII, CSP, WCAG 2.1 AA, and verification commands', () => {
    const briefHtml = makeItBrief();
    const { window } = new JSDOM(briefHtml);
    open.push(window);
    const doc = window.document;

    expect(doc.querySelector('script,iframe,[src],form,input,button,a')).toBeNull();
    expect(briefHtml).toContain("default-src 'none'");
    expect(briefHtml).toContain("form-action 'none'");
    const styleText = doc.querySelector('style').textContent;
    expect(briefHtml).toContain("'sha256-" + createHash('sha256').update(styleText).digest('base64') + "'");
    expect(styleText).toContain('@media print');
    expect(styleText).toContain('height:10.16in');

    const sheets = [...doc.querySelectorAll('section.sheet')];
    expect(sheets).toHaveLength(1);
    const txt = sheets[0].textContent;
    expect(txt).toContain('Zero PII');
    expect(txt).toContain('Zero localStorage');
    expect(txt).toContain("connect-src 'none'");
    expect(txt).toContain('Permissions-Policy: microphone=()');
    expect(txt).toContain('WCAG 2.1 AA');
    expect(txt).toContain('4,719');
    expect(txt).toContain('984');
    expect(txt).toContain('PPS ClassLink / AppTrack');
    expect(txt).toContain('NDPA / FERPA');
    expect(txt).toContain('0 Accounts / 0 Roster Sync');
    expect(txt).toContain('0 Third-Party Network Calls');
    expect(txt).toContain('0 Backend Server / 100% Self-Hostable');
    expect(txt).toContain('verify_pae_host_bundle.cjs');
    expect(txt).toContain('package_pae_pilot.cjs --check-extracted');
    expect(txt).toContain('audit_pae_mcq_quality.cjs');
  });
});

describe('Waiting-Room Lobby QR Poster', () => {
  it('enforces strict SHA-256 CSP, renders all 16 native-script/RTL languages, and generates independently decodable custom HTTPS QR codes', () => {
    const posterHtml = makeLobbyPoster(guide);
    expect(posterHtml).toContain("connect-src 'none'");
    expect(posterHtml).toContain("form-action 'none'");
    expect(/\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|innerHTML/i.test(posterHtml)).toBe(false);
    for (const [, body] of posterHtml.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(posterHtml).toContain("'sha256-" + createHash('sha256').update(body).digest('base64') + "'");
    }

    const { window } = new JSDOM(posterHtml, {
      url: 'https://staff.example.org/pae-lobby-poster.html',
      runScripts: 'dangerously',
      beforeParse(w) { w.print = vi.fn(); }
    });
    open.push(window);
    const doc = window.document;
    const get = s => doc.querySelector(s);
    const all = s => [...doc.querySelectorAll(s)];
    const setAddr = val => {
      const inp = get('#address');
      inp.value = val;
      inp.dispatchEvent(new window.Event('input', { bubbles: true }));
    };

    expect(get('a')).toBeNull();
    expect(get('#poster-sheet').textContent).toContain('Start Learning While You Wait');
    expect(get('#poster-sheet').textContent).toContain('14 Locust Street');
    expect(get('#poster-sheet').textContent).toContain('16 Languages');
    expect(get('#poster-sheet').textContent).toContain('No Login');
    expect(get('#poster-sheet').textContent).toContain('Works Offline');

    // All 16 languages rendered in native script with exact dir (RTL for ar/ps/fa)
    const chips = all('#lang-grid .lang-chip');
    expect(chips).toHaveLength(16);
    for (const { code, name, englishName, dir } of languages) {
      const chip = get('#lang-grid .lang-chip[lang="' + code + '"]');
      expect(chip, code).toBeTruthy();
      expect(chip.dir).toBe(dir);
      expect(chip.querySelector('.native').textContent).toBe(name);
      expect(chip.querySelector('.eng').textContent).toBe(englishName);
    }

    // Default preview mode prints cleanly without a URL and renders no QR SVG yet
    expect(get('#poster-qr svg')).toBeNull();
    expect(get('#print').disabled).toBe(false);

    // Rejects invalid/private/non-HTTPS URLs cleanly and disables print
    for (const bad of [
      'http://school.example.org/pae-study.html',
      'https://localhost/pae-study.html',
      'https://192.168.1.9/pae-study.html',
      'https://school.example.org/pae-study.html?lang=ar',
      'https://school.example.org/pae-study.html#coach',
      'https://school.example.org/index.html'
    ]) {
      setAddr(bad);
      expect(get('#poster-qr svg'), bad).toBeNull();
      expect(get('#print').disabled, bad).toBe(true);
      expect(get('#status').classList.contains('warning'), bad).toBe(true);
    }

    // Valid HTTPS link generates decodable SVG QR and switches cleanly between study and library
    const studyUrl = 'https://school.example.org/learning/pae-study.html';
    const libraryUrl = 'https://school.example.org/learning/pae-library.html';
    setAddr(studyUrl);
    expect(get('#print').disabled).toBe(false);
    expect(readQr(get('#poster-qr svg'))).toBe(studyUrl);
    expect(get('#qr-url').hidden).toBe(false);
    expect(get('#qr-url').textContent).toBe(studyUrl);

    get('#target-page').value = 'library';
    get('#target-page').dispatchEvent(new window.Event('change', { bubbles: true }));
    expect(readQr(get('#poster-qr svg'))).toBe(libraryUrl);
    expect(get('#qr-url').textContent).toBe(libraryUrl);

    get('#print').click();
    expect(window.print).toHaveBeenCalledOnce();
    get('#clear-url').click();
    expect(get('#poster-qr svg')).toBeNull();
    expect(get('#qr-url').hidden).toBe(true);
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  }, 30000);
});

describe('1-Page PAE Director Executive Brief & 3-Minute Demo Script', () => {
  it('stays script-free and form-free with strict SHA-256 CSP and presents proof points, Essential Ed/BurlingtonEnglish context, 3-minute demo script, and 6-week pilot checklist', () => {
    const briefHtml = makeDirectorBrief();
    const { window } = new JSDOM(briefHtml);
    open.push(window);
    const doc = window.document;

    expect(doc.querySelector('script,iframe,[src],form,input,button,a')).toBeNull();
    expect(briefHtml).toContain("default-src 'none'");
    expect(briefHtml).toContain("form-action 'none'");
    const styleText = doc.querySelector('style').textContent;
    expect(briefHtml).toContain("'sha256-" + createHash('sha256').update(styleText).digest('base64') + "'");
    expect(styleText).toContain('@media print');
    expect(styleText).toContain('height:10.16in');

    const sheets = [...doc.querySelectorAll('section.sheet')];
    expect(sheets).toHaveLength(1);
    const txt = sheets[0].textContent;
    expect(txt).toContain('PAE Director Executive Brief & 3-Minute Demo Script');
    expect(txt).toContain('16 Languages');
    expect(txt).toContain('4,719');
    expect(txt).toContain('128 tab guides');
    expect(txt).toContain('375 bilingual LESLLA');
    expect(txt).toContain('292 UI keys');
    expect(txt).toContain('PPS Parent Bridge');
    expect(txt).toContain('ClassLink/AppTrack');
    expect(txt).toContain('984 Audited MCQs');
    expect(txt).toContain('20 Banks');
    expect(txt).toContain('7 Staff PDFs');
    expect(txt).toContain('Essential Education');
    expect(txt).toContain('BurlingtonEnglish');
    expect(txt).toContain('3-Minute Live Demo Script');
    expect(txt).toContain('site/pae-library.html#tour=1');
    expect(txt).toContain('Airplane Mode');
    expect(txt).toContain('~87 MB');
    expect(txt).toContain('~9–39 MB');
    expect(txt).toContain('PAE1|');
    expect(txt).toContain('Clear all');
    expect(txt).toContain('6-Week Pilot Launch Checklist');
    expect(txt).toContain('14 Locust St');
  });
});

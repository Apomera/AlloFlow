import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const make = require('../dev-tools/pae-study/bridge/welcome-cards.cjs');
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
      const { window } = new JSDOM(build(protocol, kit, !!kit, !!kit));
      open.push(window);
      const doc = window.document;
      expect(doc.querySelectorAll('script,iframe,[src],form')).toHaveLength(0);
      const links = [...doc.querySelectorAll('a')].map(a => a.getAttribute('href'));
      const local = links.filter(href => !href.startsWith('https:') && !href.startsWith('#'));
      for (const href of links.filter(href => href.startsWith('#'))) expect(doc.getElementById(href.slice(1))).toBeTruthy();
      expect([...new Set(local)].sort()).toEqual([
        'site/pae-study.html', 'site/pae-library.html', 'site/pae-study.html?shared=1',
        'staff/pae-language-review.html',
        'staff/pae-welcome-cards.html', 'staff/pae-listening-cards.html',
        'staff/pae-waitlist-bridge-observation.html', 'staff/pae-waitlist-bridge-totals.html',
        'staff/pae-everyday-phrases.html', 'staff/pae-device-check.html',
        ...(kit ? ['staff/' + kit, 'staff/PAE-Everyday-Phrases.pdf', 'staff/PAE-Language-Guide.pdf'] : [])
      ].sort());
      expect(local.filter(href => href.includes('?'))).toEqual(['site/pae-study.html?shared=1']);
      expect(doc.querySelector('nav.preview a[href*="shared"]')).toBeNull();
      expect(doc.querySelector('nav.links a[href*="shared"]').textContent).toContain('turns off automatic return');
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

  it('plays the exact local greeting without picking a language, stops on leaving and never substitutes English', () => {
    const { window, get } = start();
    const { cards } = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
    const clips = [];
    window.Audio = function (url) {
      const item = { url, play: vi.fn().mockResolvedValue(), pause: vi.fn() };
      clips.push(item);
      return item;
    };
    get('#find').click();
    for (const { code, recorded } of languages) {
      const tile = get('#board .language[lang="' + code + '"]');
      const hear = tile.querySelector('.hear');
      const count = clips.length;
      hear.click();
      expect(get('#language').value).toBe('');
      expect(tile.querySelector('.pick-language span').textContent).toBe(code === 'en' ? cards['pol-09'].en : cards['pol-09'].meaning[code]);
      if (recorded) {
        const last = clips.at(-1);
        expect(last.play).toHaveBeenCalledOnce();
        expect(last.url === 'data:audio/mpeg;base64,' + readFileSync(resolve(import.meta.dirname, '../pae_multilingual_audio', code, 'pb-pol-09.mp3')).toString('base64')).toBe(true);
        expect(hear.getAttribute('aria-pressed')).toBe('true');
        hear.click();
        expect(hear.hasAttribute('aria-pressed')).toBe(false);
        expect(last.pause).toHaveBeenCalledOnce();
      } else {
        expect(clips).toHaveLength(count);
        expect(tile.querySelector('.notice').textContent).toBe(ui[code].soundHelp);
      }
    }
    expect(clips).toHaveLength(12);
    const utterances = [];
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    const api = { getVoices: () => [{ localService:false, lang:'km-KH' }, { localService:true, lang:'fa-IR' }],
      speak: line => utterances.push(line), cancel: vi.fn() };
    window.speechSynthesis = api;
    // The selector holds its speech service from page initialization.
    const { window: device } = new JSDOM(html, { runScripts:'dangerously', beforeParse(w) {
      w.speechSynthesis = api;
      w.SpeechSynthesisUtterance = window.SpeechSynthesisUtterance;
    } });
    open.push(device);
    const tap = selector => device.document.querySelector(selector).click();
    tap('#find');
    tap('.language[lang=km] .hear');
    expect(utterances).toHaveLength(0);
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
    const { window, change, get } = start();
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

  it('reads only the displayed invitation with a matching installed voice, stops on exit and leaves the code alone', () => {
    const spoken = [];
    const api = {
      getVoices: () => [{ lang: 'ar', localService: false }, { lang: 'en-US', localService: true }, { lang: 'fr-FR', localService: true }],
      speak: line => spoken.push(line), cancel: vi.fn()
    };
    const { window, change, get } = start(w => {
      w.speechSynthesis = api;
      w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    });
    change('#address', url);
    change('#language', 'ar');
    get('#offer').click();
    get('#offer-play').click();
    expect(spoken).toHaveLength(0);
    expect(get('#offer-notice').textContent).toContain(ui.ar.soundHelp);
    expect(get('#offer-notice [lang=en]').textContent).toContain('interpreter');
    get('#offer-back').click();
    change('#language', 'fr');
    get('#offer').click();
    expect(get('#offer-notice').textContent).toBe('');
    expect(get('#invitation').textContent).not.toContain(url);
    expect(spoken).toHaveLength(0);
    get('#offer-play').click();
    expect(spoken[0].text).toBe([ui.fr.intro, ui.fr.lab, ui.fr.privacyNotice].join('\n'));
    expect(spoken[0].voice.lang).toBe('fr-FR');
    get('#offer-play').click();
    expect(api.cancel).toHaveBeenCalledOnce();
    get('#offer-play').click();
    window.dispatchEvent(new window.Event('beforeprint'));
    expect(api.cancel).toHaveBeenCalledTimes(2);
    expect(get('#work').hidden).toBe(true);
    get('#offer-play').click();
    get('#offer-back').click();
    expect(api.cancel).toHaveBeenCalledTimes(3);
    expect(get('#offer-play').hasAttribute('aria-pressed')).toBe(false);
    expect(readQr(get('.code svg'))).toBe(url + '?lang=fr');
    expect(window.sessionStorage.length + window.localStorage.length).toBe(0);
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
});

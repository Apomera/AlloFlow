import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const readText = (rel) => readFileSync(resolve(root, rel), 'utf8').replace(/\r\n?/g, '\n');
const sha256 = (bytes, enc = 'hex') => createHash('sha256').update(bytes).digest(enc);

const paeHtml = readFileSync(resolve(root, 'pae-library.html'), 'utf8');
const paeData = JSON.parse(paeHtml.match(/<script id="pae-bank" type="application\/json">(.*?)<\/script>/)[1]);
const allopediaHtml = readText('allopedia-k3.html');
const allopediaScript = readText('allopedia_k3_articles.js');
const allopediaCss = readText('allopedia/reader.css');

const sessions = [];

function openPae(url = 'http://localhost/pae-library.html', { scores, beforeParse } = {}) {
  let html = paeHtml;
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
  const $ = (id) => win.document.getElementById(id);
  return { win, $ };
}

function openAllopediaStandalone(url = 'http://localhost/allopedia-k3.html', { beforeParse } = {}) {
  const createdAudios = [];
  const { window: win } = new JSDOM(allopediaHtml, {
    url,
    runScripts: 'dangerously',
    beforeParse(w) {
      w.scrollTo = vi.fn();
      w.Audio = class MockAudio {
        constructor(src = '') {
          this.src = src;
          this.preload = '';
          this.playbackRate = 1;
          this.currentTime = 0;
          this.duration = 10;
          this.paused = true;
          this.onended = null;
          this.onerror = null;
          this.ontimeupdate = null;
          if (src) createdAudios.push(this);
        }
        canPlayType(type) {
          return type === 'audio/mpeg' ? 'probably' : '';
        }
        play() {
          this.paused = false;
          return Promise.resolve();
        }
        pause() {
          this.paused = true;
        }
      };
      beforeParse?.(w);
    },
  });
  sessions.push(win);
  return { win, createdAudios, find: (sel) => win.document.querySelector(sel) };
}

afterEach(() => {
  for (const win of sessions.splice(0)) win.close();
  vi.restoreAllMocks();
});

describe('Wave I — Multilingual ?lang= Handoff for PAE Learning Lab & AlloPedia K–3', () => {
  describe('PAE Learning Lab (?lang= and #lang= receiver across all 16 UI_I18N languages)', () => {
    it.each(paeData.i18n.order)('boots the full library in %s and keeps the language on the guided return link', async code => {
      expect(paeData.i18n.order).toHaveLength(16);
      const expectedDir = paeData.i18n.languages[code].dir === 'rtl' ? 'rtl' : 'ltr';
      const expectedTitle = paeData.i18n.languages[code].strings.pageTitle;
      const { win, $ } = openPae(`http://localhost/pae-library.html?lang=${code}`);
      expect(win.document.documentElement.lang).toBe(code);
      expect(win.document.documentElement.dir).toBe(expectedDir);
      expect($('ui-lang').value).toBe(code);
      expect($('title').textContent).toBe(expectedTitle);
      expect($('pae-return-guided').href).toBe('http://localhost/pae-study.html?lang=' + code);
      // Yield between full bank renders so jsdom can release closed documents.
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    it('retains only the chosen language and dedicated loaner setting on return to the guide', () => {
      const {win, $} = openPae('http://localhost/app/pae-library.html?lang=fa&shared=1&extra=discard#coach');
      const target = 'http://localhost/app/pae-study.html?lang=';
      expect($('pae-return-guided').href).toBe(target + 'fa&shared=1');
      $('ui-lang').value = 'ar';
      $('ui-lang').dispatchEvent(new win.Event('change', {bubbles:true}));
      expect($('pae-return-guided').href).toBe(target + 'ar&shared=1');
      const normal = openPae('http://localhost/app/pae-library.html?lang=pt&shared=0');
      expect(normal.$('pae-return-guided').href).toBe(target + 'pt');
    });

    it('normalizes uppercase and BCP-47 region tags (?lang=AR, ?lang=pt-BR) and defaults safely to en on absent/unknown/proto inputs', async () => {
      const arUpper = openPae('http://localhost/pae-library.html?lang=AR');
      expect(arUpper.win.document.documentElement.lang).toBe('ar');
      expect(arUpper.win.document.documentElement.dir).toBe('rtl');
      expect(arUpper.$('ui-lang').value).toBe('ar');
      arUpper.win.close();

      const ptBr = openPae('http://localhost/pae-library.html?lang=pt-BR');
      expect(ptBr.win.document.documentElement.lang).toBe('pt');
      expect(ptBr.win.document.documentElement.dir).toBe('ltr');
      expect(ptBr.$('ui-lang').value).toBe('pt');
      ptBr.win.close();

      const faIr = openPae('http://localhost/pae-library.html?lang=FA-IR');
      expect(faIr.win.document.documentElement.lang).toBe('fa');
      expect(faIr.win.document.documentElement.dir).toBe('rtl');
      expect(faIr.$('ui-lang').value).toBe('fa');
      faIr.win.close();

      for (const url of [
        'http://localhost/pae-library.html',
        'http://localhost/pae-library.html?lang=',
        'http://localhost/pae-library.html?lang=zz',
        'http://localhost/pae-library.html?lang=__proto__',
        'http://localhost/pae-library.html?lang=constructor',
      ]) {
        const { win, $ } = openPae(url);
        expect(win.document.documentElement.lang, url).toBe('en');
        expect(win.document.documentElement.dir, url).toBe('ltr');
        expect($('ui-lang').value, url).toBe('en');
        win.close();
        await new Promise(resolve => setTimeout(resolve, 0));
      }
    });

    it('works seamlessly alongside #coach and #playlist= (both ?lang= query and hash fallback)', () => {
      // ?lang=ar#coach -> Arabic RTL Coach Mode
      const arCoach = openPae('http://localhost/pae-library.html?lang=ar#coach');
      expect(arCoach.win.document.documentElement.lang).toBe('ar');
      expect(arCoach.win.document.documentElement.dir).toBe('rtl');
      expect(arCoach.$('ui-lang').value).toBe('ar');
      expect(arCoach.win.document.documentElement.dataset.paeMode).toBe('coach');
      expect(arCoach.$('pae-mode-coach').getAttribute('aria-pressed')).toBe('true');
      expect(arCoach.$('pae-coach-banner-title').textContent).toBe(paeData.i18n.languages.ar.strings.coachBannerTitle);
      expect(arCoach.$('status').textContent).toBe(paeData.i18n.languages.ar.strings.coachBannerTitle);

      // ?lang=es#playlist=PAE-ESOL1 -> Spanish LTR + assigned playlist banner
      const esPlaylist = openPae('http://localhost/pae-library.html?lang=es#playlist=PAE-ESOL1');
      expect(esPlaylist.win.document.documentElement.lang).toBe('es');
      expect(esPlaylist.win.document.documentElement.dir).toBe('ltr');
      expect(esPlaylist.$('ui-lang').value).toBe('es');
      expect(esPlaylist.$('assigned-playlist-banner').hidden).toBe(false);
      expect(esPlaylist.$('assigned-playlist-code').textContent).toBe('PAE-ESOL1');

      // Hash fallback: #coach&lang=ar
      const hashCoach = openPae('http://localhost/pae-library.html#coach&lang=ar');
      expect(hashCoach.win.document.documentElement.lang).toBe('ar');
      expect(hashCoach.win.document.documentElement.dir).toBe('rtl');
      expect(hashCoach.win.document.documentElement.dataset.paeMode).toBe('coach');

      // Hash fallback: #playlist=PAE-USCIS4&lang=fr
      const hashPlaylist = openPae('http://localhost/pae-library.html#playlist=PAE-USCIS4&lang=fr');
      expect(hashPlaylist.win.document.documentElement.lang).toBe('fr');
      expect(hashPlaylist.win.document.documentElement.dir).toBe('ltr');
      expect(hashPlaylist.$('assigned-playlist-banner').hidden).toBe(false);
      expect(hashPlaylist.$('assigned-playlist-code').textContent).toBe('PAE-USCIS4');
    });

    it('updates language live on hashchange without clobbering manual #ui-lang selection on unrelated anchor hashes', () => {
      const { win, $ } = openPae('http://localhost/pae-library.html?lang=es');
      expect(win.document.documentElement.lang).toBe('es');

      // Live hashchange to Arabic RTL Coach Mode
      win.location.hash = '#coach&lang=ar';
      win.dispatchEvent(new win.HashChangeEvent('hashchange'));
      expect(win.document.documentElement.lang).toBe('ar');
      expect(win.document.documentElement.dir).toBe('rtl');
      expect($('ui-lang').value).toBe('ar');
      expect(win.document.documentElement.dataset.paeMode).toBe('coach');

      // Live hashchange to Somali LTR with playlist
      win.location.hash = '#playlist=PAE-MATH6&lang=so';
      win.dispatchEvent(new win.HashChangeEvent('hashchange'));
      expect(win.document.documentElement.lang).toBe('so');
      expect(win.document.documentElement.dir).toBe('ltr');
      expect($('ui-lang').value).toBe('so');
      expect($('assigned-playlist-banner').hidden).toBe(false);
      expect($('assigned-playlist-code').textContent).toBe('PAE-MATH6');

      // Manual dropdown selection to French, then unrelated anchor hash (#main) preserves French
      $('ui-lang').value = 'fr';
      $('ui-lang').dispatchEvent(new win.Event('change', { bubbles: true }));
      expect(win.document.documentElement.lang).toBe('fr');
      win.location.hash = '#main';
      win.dispatchEvent(new win.HashChangeEvent('hashchange'));
      expect(win.document.documentElement.lang).toBe('fr');
      expect($('ui-lang').value).toBe('fr');
    });
  });

  describe('AlloPedia K–3 (?lang= and #lang= receiver across all 6 supported languages)', () => {
    it('boots directly in each of the 6 supported languages (en, es, fr, pt, ar, so) before first render', () => {
      for (const code of ['en', 'es', 'fr', 'pt', 'ar', 'so']) {
        const expectedDir = code === 'ar' ? 'rtl' : 'ltr';
        const { win, find } = openAllopediaStandalone(`http://localhost/allopedia-k3.html?lang=${code}`);

        expect(win.document.documentElement.lang, code).toBe(code);
        expect(win.document.documentElement.dir, code).toBe(expectedDir);
        const reader = find('.ap-reader');
        expect(reader.lang, code).toBe(code);
        expect(reader.dir, code).toBe(expectedDir);
        expect(find('[data-setting="lang"]').value, code).toBe(code);
      }
    });

    it('opens Arabic immediately with lang="ar" dir="rtl" and Arabic Studio Voice MP3s ready', () => {
      const { win, find, createdAudios } = openAllopediaStandalone('http://localhost/allopedia-k3.html?lang=ar');

      expect(win.document.documentElement.lang).toBe('ar');
      expect(win.document.documentElement.dir).toBe('rtl');
      expect(find('.ap-reader').lang).toBe('ar');
      expect(find('.ap-reader').dir).toBe('rtl');
      expect(find('[data-setting="lang"]').value).toBe('ar');

      // Open Maine -> American Lobster and verify Arabic Studio Voice MP3 plays immediately
      find('[data-allopedia-category="maine"]').click();
      find('[data-allopedia-article="american-lobster"]').click();
      const badge = find('[data-testid="allopedia-voice-badge"]');
      expect(badge.hidden).toBe(false);
      expect(badge.dataset.voiceSource).toBe('studio');
      expect(badge.textContent).toBe('صوت الاستوديو');

      find('[data-do="read"]').click();
      expect(createdAudios).toHaveLength(1);
      expect(createdAudios[0].src).toBe('./allopedia_audio/american-lobster-ar.mp3');
      expect(createdAudios[0].paused).toBe(false);
    });

    it('gracefully falls back to en without throwing on unsupported, missing, or prototype-key ?lang= values', () => {
      for (const url of [
        'http://localhost/allopedia-k3.html',
        'http://localhost/allopedia-k3.html?lang=ln',
        'http://localhost/allopedia-k3.html?lang=uk',
        'http://localhost/allopedia-k3.html?lang=zz',
        'http://localhost/allopedia-k3.html?lang=__proto__',
        'http://localhost/allopedia-k3.html?lang=constructor',
      ]) {
        const { win, find } = openAllopediaStandalone(url);
        expect(win.document.documentElement.lang, url).toBe('en');
        expect(win.document.documentElement.dir, url).toBe('ltr');
        expect(find('.ap-reader').lang, url).toBe('en');
        expect(find('.ap-reader').dir, url).toBe('ltr');
        expect(find('[data-setting="lang"]').value, url).toBe('en');
      }

      // Case-insensitive & BCP-47 region tag normalization (?lang=ES-MX)
      const esMx = openAllopediaStandalone('http://localhost/allopedia-k3.html?lang=ES-MX');
      expect(esMx.find('.ap-reader').lang).toBe('es');
      expect(esMx.find('[data-setting="lang"]').value).toBe('es');
    });

    it('supports hash fallback (#lang=...) on initial boot and live hashchange without breaking on unsupported codes', () => {
      const bootHash = openAllopediaStandalone('http://localhost/allopedia-k3.html#lang=fr');
      expect(bootHash.find('.ap-reader').lang).toBe('fr');
      expect(bootHash.find('.ap-reader').dir).toBe('ltr');

      const { win, find } = openAllopediaStandalone('http://localhost/allopedia-k3.html');
      expect(find('.ap-reader').lang).toBe('en');

      win.location.hash = '#lang=ar';
      win.dispatchEvent(new win.HashChangeEvent('hashchange'));
      expect(win.document.documentElement.lang).toBe('ar');
      expect(win.document.documentElement.dir).toBe('rtl');
      expect(find('.ap-reader').lang).toBe('ar');
      expect(find('.ap-reader').dir).toBe('rtl');

      win.location.hash = '#topic=maine&lang=so';
      win.dispatchEvent(new win.HashChangeEvent('hashchange'));
      expect(find('.ap-reader').lang).toBe('so');
      expect(find('.ap-reader').dir).toBe('ltr');

      // Unsupported hash lang does not throw or corrupt current state
      win.location.hash = '#lang=ln';
      win.dispatchEvent(new win.HashChangeEvent('hashchange'));
      expect(find('.ap-reader').lang).toBe('so');
    });
  });

  describe('Security, CSP, SHA-256 Pinning & 3-Way Mirror Parity', () => {
    it('preserves strict CSP, exact SHA-256 hashes, 0 inline style=, 0 storage/network calls, and 3-way mirror parity', () => {
      // PAE CSP + hashes + 0 inline style= + 0 storage/network
      expect(paeHtml).toContain("connect-src 'none'");
      expect(paeHtml).toContain("worker-src 'self'");
      const paeStyle = paeHtml.match(/<style>([\s\S]*?)<\/style>/)[1];
      const paeScript = paeHtml.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];
      expect(paeHtml).toContain(`style-src 'sha256-${sha256(paeStyle, 'base64')}'`);
      expect(paeHtml).toContain(`script-src 'sha256-${sha256(paeScript, 'base64')}'`);
      const paeStaticMarkup = paeHtml
        .replace(/<script[\s\S]*?<\/script>/g, '')
        .replace(/<style[\s\S]*?<\/style>/g, '');
      expect(paeStaticMarkup).not.toMatch(/\sstyle\s*=/i);
      expect(paeHtml).not.toMatch(/SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|<script[^>]+src=|\bfetch\(/i);

      // AlloPedia CSP + hashes + 0 inline style= + 0 storage/network
      expect(allopediaHtml).toContain("connect-src 'none'");
      expect(allopediaHtml).toContain("worker-src 'self'");
      expect(allopediaHtml).toContain(`script-src 'sha256-${sha256(allopediaScript, 'base64')}'`);
      expect(allopediaHtml).toContain(`style-src 'sha256-${sha256(allopediaCss, 'base64')}'`);
      const alloStaticMarkup = allopediaHtml
        .replace(/<script[\s\S]*?<\/script>/g, '')
        .replace(/<style[\s\S]*?<\/style>/g, '');
      expect(alloStaticMarkup).not.toMatch(/\sstyle\s*=/i);
      expect(allopediaScript).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/i);

      // TEST_PREP_PAE_BUNDLE.librarySha256 pin matches rebuilt pae-library.html
      const expectedPaeSha = sha256(paeHtml);
      const hubMod = readFileSync(resolve(root, 'test_prep_hub_module.js'), 'utf8');
      expect(hubMod).toContain(`"librarySha256":"${expectedPaeSha}"`);

      // 3-way mirror parity for all 4 deliverables
      const mirrorDirs = ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'];
      for (const file of ['pae-study.html', 'pae-library.html', 'test_prep_hub_module.js', 'allopedia-k3.html', 'allopedia_k3_articles.js']) {
        const rootBytes = readFileSync(resolve(root, file));
        for (const dir of mirrorDirs) {
          const dest = resolve(root, dir, file);
          if (existsSync(dest)) {
            expect(readFileSync(dest).equals(rootBytes), `${dir}/${file}`).toBe(true);
          }
        }
      }
    });
  });
});

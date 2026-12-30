import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const html = readFileSync(resolve(root, 'desktop/web-app/public/pae-study.html'), 'utf8');
const sessions = [];

function open(seed = {}, url = 'file:///pae-study.html') {
  const files = [];
  const spoken = [];
  const source = html.replace('id="pae-start" type="application/json">{}', () =>
    'id="pae-start" type="application/json">' + JSON.stringify(seed).replace(/</g, '\\u003c'));
  const { window: win } = new JSDOM(source, {
    runScripts: 'dangerously', url,
    beforeParse(w) {
      w.scrollTo = vi.fn();
      w.print = vi.fn(() => w.dispatchEvent(new w.Event('beforeprint')));
      w.URL.createObjectURL = blob => { files.push(blob); return 'blob:local'; };
      w.document.addEventListener('click', event => { if (event.target.download) event.preventDefault(); });
      w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      w.speechSynthesis = {
        getVoices: () => [{ lang: 'en-US', localService: true }],
        speak: utterance => spoken.push(utterance.text),
        cancel: vi.fn(),
      };
    },
  });
  sessions.push(win);
  const q = css => win.document.querySelector(css);
  return { win, files, spoken, q, click: css => q(css).click() };
}

afterEach(() => { for (const win of sessions.splice(0)) win.close(); });

describe('PAE waitlist study on a shared phone', { timeout: 30000 }, () => {
  it('embeds the full quick path and reader with correct CSP hashes and no storage or remote dependency', () => {
    expect(readFileSync(resolve(root, 'pae-study.html')).equals(Buffer.from(html))).toBe(true);
    expect(html).toContain("connect-src 'none'");
    expect(/<script[^>]+src=|localStorage|sessionStorage|indexedDB|\bfetch\(|\sstyle\s*=|\.innerHTML\b|\.outerHTML\s*=|\.insertAdjacentHTML\b/i.test(html)).toBe(false);
    for (const [, code] of html.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(html.includes("'sha256-" + createHash('sha256').update(code).digest('base64') + "'")).toBe(true);
    }
    expect(html.includes('AlloPacketGuidedReader')).toBe(true);
    expect(html.includes('PaeWaitlist')).toBe(true);
  });

  it('offers native labels and a real, keyboard-focused activity on tap three, including RTL and fallback languages', () => {
    const { win, q, click } = open();
    const all = Array.from(win.document.querySelectorAll('[data-wl-lang]'));
    expect(all.map(btn => btn.lang)).toEqual(['en', 'pt', 'ln', 'es', 'fr', 'ar', 'so', 'rw', 'vi', 'km', 'rn', 'ps', 'fa', 'sw', 'ht', 'zh']);
    expect(all.every(btn => btn.textContent.trim() && btn.lang === btn.dataset.wlLang)).toBe(true);
    expect(q('#wl-explore').open).toBe(false);
    click('[data-wl-lang=ar]');
    expect(win.document.documentElement.dir).toBe('rtl');
    expect(q('#wl-heading').textContent).toContain('هدف');
    expect(win.document.activeElement).toBe(q('#wl-heading'));
    expect(q('#wl-stage').children[0].children).toHaveLength(4);
    click('[data-wl-goal=esol]');
    click('#wl-begin');
    expect(q('#wl-card').dataset.step).toBe('practice');
    expect(q('#wl-prompt').lang).toBe('en');
    expect(q('.wl-gloss').textContent).toBe('مفتوح');
    expect(q('.wl-gloss').dir).toBe('rtl');
    click('.wl-answers button');
    expect(q('#wl-feedback').textContent).toContain('حاول');
    expect(q('#wl-next').hidden).toBe(true);
    click('.wl-answers button:nth-child(2)');
    expect(win.document.activeElement).toBe(q('#wl-next'));
    click('#wl-next');
    expect(q('.wl-sign').textContent).toBe('CLOSED');
    expect(q('#hours-total').textContent).toContain('0 min');
    click('#pae-next-student-btn');
    for (const [lang, goal, first] of [['ps', 'hiset', '9 AM'], ['fa', 'uscis', 'highest law'], ['km', 'career', 'Monday']]) {
      click('[data-wl-lang=' + lang + ']');
      expect(q('#pae-waitlist').dir).toBe(lang === 'km' ? 'ltr' : 'rtl');
      expect(q('#pae-waitlist').lang).toBe(lang);
      click('[data-wl-goal=' + goal + ']');
      click('#wl-begin');
      expect(q('#wl-prompt').textContent).toContain(first);
      click('#pae-next-student-btn');
    }
    expect(q('#wl-stage').textContent).not.toContain('Monday');
    expect(q('#wl-shelf').querySelectorAll('li a[hidden]')).toHaveLength(7);
    expect(q('#wl-shelf').querySelectorAll('li > details > p')).toHaveLength(7);
    for (const a of q('#wl-shelf').querySelectorAll('a[href^="#"]')) {
      expect(q(a.getAttribute('href'))).toBeTruthy();
    }
  });

  it('opens the English recording on request in an extracted kit and falls back in a page-only copy', () => {
    const { win, click, spoken } = open();
    const played = [];
    win.Audio = class {
      constructor(src) { this.src = src; }
      canPlayType(type) { return type === 'audio/mpeg' ? 'probably' : ''; }
      play() { played.push(this); return Promise.resolve(); }
      pause() {}
    };
    click('#pae-sr-quiet');
    click('[data-wl-lang=ar]');
    click('[data-wl-goal=esol]');
    click('#wl-begin');
    expect(played).toHaveLength(0);
    expect(spoken).toHaveLength(0);
    click('#wl-hear');
    expect(played.map(audio => audio.src)).toEqual(['./pae_audio/prelit-sight-06.mp3']);
    const title = win.document.querySelector('.pae-mobile-audio-title');
    expect(title.lang).toBe('en');
    expect(title.dir).toBe('auto');
    expect(spoken).toHaveLength(0);
    played[0].onerror();
    expect(spoken).toEqual(["Open. The library is open until six o'clock."]);
  });

  it('supports deliberate listening while quiet mode silences automatic audio and turns off the guided reader', () => {
    const { win, q, click, spoken } = open();
    const reader = win.AlloPacketGuidedReader;
    reader.mount();
    expect(reader.isEnabled()).toBe(false);
    click('#gr-launch-btn');
    expect(reader.isEnabled()).toBe(true);
    click('#pae-sr-quiet');
    expect(reader.isEnabled()).toBe(false);
    expect(q('#auto').disabled).toBe(true);
    expect(win.AlloPacketUdl.isScreenReaderQuiet()).toBe(true);
    spoken.length = 0;
    click('[data-wl-lang=en]');
    click('[data-wl-goal=career]');
    click('#wl-begin');
    expect(spoken).toHaveLength(0);
    click('#wl-hear');
    expect(spoken).toHaveLength(1);
    const order = [...q('.wl-answers').children].map(n => n.textContent);
    expect(spoken[0]).toContain(order.join('. '));
    win.dispatchEvent(new win.CustomEvent('alloflow:udl-change', { detail: { srQuiet: false } }));
    expect(q('#pae-sr-quiet').getAttribute('aria-pressed')).toBe('false');
    expect(q('#auto').disabled).toBe(false);
    click('#pae-contrast');
    expect(win.document.documentElement.dataset.udlHc).toBe('1');
  });

  it('counts only confirmed minutes, protects private fields in both receipt formats, and keeps the regular scorecard', async () => {
    const { win, files, q, click } = open({
      learnerCode: 'PRIVATE-TEST',
      studyLog: [
        { track: 'HiSET', minutes: 50, code: 'PRIVATE-TEST', note: 'private note' },
        { track: 'private track', minutes: 5, code: 'PRIVATE-TEST', date: 'private' },
      ],
    });
    expect(q('#wl-explore').open).toBe(true);
    click('#wl-open');
    click('[data-wl-lang=en]');
    click('[data-wl-goal=esol]');
    click('#wl-begin');
    click('#wl-end');
    expect(q('#wl-minutes').value).toBe('');
    q('#wl-minutes').value = '601';
    click('#wl-log');
    expect(q('#hours-total').textContent).toContain('55 min');
    q('#wl-minutes').value = '8';
    const submit = q('#wl-log');
    submit.click();
    submit.click();
    expect(q('#hours-total').textContent).toContain('63 min');
    click('#wl-print-receipt');
    const receipt = q('#printed').textContent;
    expect(receipt).toContain('Waitlist Study Receipt');
    expect(receipt).toContain('1 h 3 min (63 min)');
    expect(receipt).toContain('ESOL · Everyday signs');
    expect(receipt).toContain('Other study');
    expect(receipt).not.toMatch(/private|score/i);
    expect(q('#printed th[scope="row"]')).toBeTruthy();
    win.dispatchEvent(new win.Event('afterprint'));
    click('#hours-save-receipt');
    const text = await new Promise((resolveText, reject) => {
      const reader = new win.FileReader();
      reader.onload = () => resolveText(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsText(files[0]);
    });
    expect(text).toContain('1 h 3 min (63 min)');
    expect(text).toContain('HiSET');
    expect(text).not.toMatch(/private|score/i);
    click('#print');
    expect(q('#printed h1').textContent).toContain('Study readiness scorecard');
    click('#pae-next-student-btn');
    expect(q('#hours-save-receipt').disabled).toBe(true);
    expect(q('#wl-save-receipt')).toBeNull();
    expect(q('#printed').textContent).toBe('');
  });

  it('keeps assigned playlists and coach tools immediately available', () => {
    const { win, q, click } = open({}, 'https://localhost/pae-study.html?lang=ar#playlist=waitlist-esol-beg');
    expect(q('#wl-explore').open).toBe(true);
    expect(q('#assigned-playlist-banner').hidden).toBe(false);
    expect(win.document.documentElement.dir).toBe('rtl');
    click('#wl-open');
    click('#pae-mode-coach');
    expect(q('#wl-explore').open).toBe(true);
    expect(win.document.body.dataset.paeMode).toBe('coach');
    expect(q('#wl-shelf').querySelectorAll('li a:not([hidden])')).toHaveLength(7);
    const jump = q('#wl-shelf a[href="#road-signs-lab"]');
    jump.click();
    expect(q('#tab-career').hidden).toBe(false);
    expect(q('#more-tools-career').open).toBe(true);
  });
});

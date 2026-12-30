import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const build = require('../dev-tools/pae-study/bridge/listening-cards.cjs');
const read = file => readFileSync(resolve(import.meta.dirname, '..', file), 'utf8');
const html = build(read('pae-study.html'));
const data = JSON.parse(html.match(/id="content">(.+?)<\/script>/)[1]);
const digest = (bytes, encoding = 'hex') => createHash('sha256').update(bytes).digest(encoding);
const open = [];
function page() {
  const clips = [];
  const { window } = new JSDOM(html, {
    url: 'https://example.test/staff/pae-listening-cards.html', runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(w) {
      w.scrollTo = vi.fn();
      w.Audio = class {
        constructor(src) { this.src = src; clips.push(this); }
        pause = vi.fn();
        play() { return Promise.resolve(); }
      };
    }
  });
  open.push(window);
  const all = query => [...window.document.querySelectorAll(query)];
  const get = query => window.document.querySelector(query);
  const click = (query, index = 0) => all(query)[index].click();
  return { window, clips, all, get, click };
}
afterEach(() => { for (const window of open.splice(0)) window.close(); });

describe('PAE staff listening cards', () => {
  it('fits in one offline document and verifies the same six recorded prompts as the paper kit', () => {
    const manifest = JSON.parse(read('dev-tools/pae-study/bridge/pilot-clips/manifest.json'));
    expect(html.includes("connect-src 'none'")).toBe(true);
    expect(html.includes('media-src data:')).toBe(true);
    expect(/<script[^>]+src=|\b(?:fetch|localStorage|sessionStorage|indexedDB|XMLHttpRequest|WebSocket|sendBeacon)\b/.test(html)).toBe(false);
    for (const [, body] of html.matchAll(/<(?:style|script)>([\s\S]+?)<\/(?:style|script)>/g)) {
      expect(html.includes("'sha256-" + digest(body, 'base64') + "'")).toBe(true);
    }
    expect(data.bus.cards.map(c => c.n)).toEqual([2, 5, 10]);
    expect(data.time.cards.map(c => c.n)).toEqual([10, 3, 9]);
    for (const [task, { cards }] of Object.entries(data)) {
      for (const card of cards) {
        const [prefix, encoded] = card.audio.split(',');
        expect(prefix).toBe('data:audio/mpeg;base64');
        const bytes = Buffer.from(encoded, 'base64');
        expect(manifest.clips[task + '-' + card.n + '.mp3']).toEqual({
          text: card.text, bytes: bytes.length, sha256: digest(bytes)
        });
      }
    }
  });

  it('plays the privately chosen cue, varies positions, and gives the same neutral response for every tap', () => {
    const { window, get, all, click, clips } = page();
    expect(all('#paper svg')).toHaveLength(6);
    expect(get('#paper').querySelector('button, input, [aria-pressed]')).toBeNull();
    for (const [index, group] of Object.values(data).entries()) {
      click('.topic', index);
      let last;
      group.cards.forEach((cue, n) => {
        click('.cue', n);
        expect(get('.cue[aria-pressed=true] span').textContent).toBe(cue.text);
        click('#show');
        expect(get('#setup').hidden).toBe(true);
        expect(window.document.activeElement.id).toBe('activity');
        expect(get('#round').textContent).not.toContain(cue.text);
        const labels = all('.card').map(c => c.getAttribute('aria-label'));
        expect(labels[0]).not.toBe(last);
        last = labels[0];
        expect(labels.sort()).toEqual(group.cards.map(c => c.label).sort());
        expect(all('.card[aria-pressed=false]')).toHaveLength(3);
        click('#listen');
        expect(clips.at(-1).src === cue.audio).toBe(true);
        expect(get('#action').textContent).toBe('Stop audio');
        clips.at(-1).onended();
        expect(get('#action').textContent).toBe('Listen again');
        const initial = get('#round').textContent;
        for (const card of all('.card')) {
          card.click();
          expect(all('.card[aria-pressed=true]')).toEqual([card]);
          expect(get('#round').textContent).toBe(initial);
          expect(card.className).toBe('card');
        }
        click('#back');
        expect(all('.card')).toHaveLength(0);
        expect(window.document.activeElement.id).toBe('show');
      });
    }
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  });

  it('clears taps and stops audio on app switching, page exit and keyboard return to staff', () => {
    const { window, clips, click, all, get } = page();
    click('#show');
    for (const hide of [
      () => {
        Object.defineProperty(window.document, 'hidden', { value: true, configurable: true });
        window.document.dispatchEvent(new window.Event('visibilitychange'));
      },
      () => window.dispatchEvent(new window.Event('pagehide')),
      () => window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }))
    ]) {
      click('.card');
      click('#listen');
      const previous = clips.at(-1);
      const stale = previous.onerror;
      hide();
      expect(previous.pause).toHaveBeenCalledOnce();
      expect(all('.playing, .card[aria-pressed=true]')).toHaveLength(0);
      stale();
      expect(get('#problem').hidden).toBe(true);
    }
    expect(get('#round').hidden).toBe(true);
  });

  it('leaves the cards usable for a staff read-aloud if audio is missing or blocked', async () => {
    const { window, click, get, all } = page();
    click('#show');
    for (const audio of [undefined, class { play() { return Promise.reject(Error('No decoder')); } pause() {} }]) {
      window.Audio = audio;
      click('#listen');
      await new Promise(resolve => setImmediate(resolve));
      expect(get('#problem').hidden).toBe(false);
      expect(get('#problem').textContent).toContain('read the sentence aloud');
      expect(all('.playing')).toHaveLength(0);
      click('.card', 2);
      expect(all('.card[aria-pressed=true]')).toHaveLength(1);
    }
  });
});

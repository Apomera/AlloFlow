// @vitest-environment node
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';

const read = file => readFileSync(file, 'utf8');
const sessions = [];
afterEach(() => {
  for (const w of sessions.splice(0)) w.close();
});

async function visit(page, route = page, session) {
  const { window: w } = new JSDOM(read(page), { url: 'https://school.test/' + route, runScripts: 'outside-only' });
  sessions.push(w);
  const d = w.document;
  const voice = { localService: true, lang: 'en-US' };
  const speak = vi.fn();
  w.speechSynthesis = { speak, cancel: vi.fn(), getVoices: () => [voice] };
  w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  w.HTMLElement.prototype.scrollIntoView = vi.fn();
  w.HTMLMediaElement.prototype.pause = vi.fn();
  if (session) w.sessionStorage.setItem('alloflow-packets-display/1', session);
  for (const tag of d.querySelectorAll('script[src]')) {
    const src = tag.getAttribute('src');
    if (['packets-page.js', 'packets_guided_reader.js'].includes(src)) {
      expect(tag.defer).toBe(true);
      w.eval(read(src));
    }
  }
  if (d.readyState === 'loading') await new Promise(resolve => d.addEventListener('DOMContentLoaded', resolve, { once: true }));
  return { w, d, speak, id: key => d.getElementById(key) };
}

describe('Reading a Packets entry and following a practice link', () => {
  it.each([
    ['packets.html', 'packets.html'], ['packets.html', ''], ['packets.html', 'index.html'],
    ['packets-literacy.html', 'literacy'], ['packets-math.html', 'math'],
    ['packets-make.html', 'packets-make'], ['packets-symbol-runner.html', 'packets-symbol-runner.html'],
  ])('offers one silent reader on %s at /%s and stops it in screen reader mode', async (file, route) => {
    const { w, d, id, speak } = await visit(file, route);
    expect(d.querySelectorAll('link[href="packets-guided-reader.css"]')).toHaveLength(1);
    expect(d.querySelectorAll('script[src="packets_guided_reader.js"]')).toHaveLength(1);
    expect(d.querySelectorAll('main #udl-comfort-bar #gr-launch-btn')).toHaveLength(1);
    expect(w.localStorage.length).toBe(0);
    expect(speak).not.toHaveBeenCalled();
    id('udl-comfort-bar').open = true;
    id('gr-launch-btn').click();
    expect(d.activeElement).toBe(id('gr-category-select'));
    id('gr-btn-next').click();
    expect(d.activeElement).toBe(d.querySelector('h1'));
    w.AlloPacketUdl.setLang('ar');
    expect(id('udl-comfort-bar').dir).toBe('rtl');
    w.AlloPacketUdl.setPref('srQuiet', true);
    expect(w.AlloPacketGuidedReader.isShortcutListenerBound()).toBe(false);
    expect(id('gr-launch-btn').hidden).toBe(true);
    if (file === 'packets.html' || file === 'packets-literacy.html') {
      expect(d.querySelector('main a[href^="pae-study.html"]')?.getAttribute('href')).toBe('pae-study.html?quiet=1');
    }
  });

  it('lets a keyboard user size, move and dismiss the ruler, then leave focus view', async () => {
    const { w, d, id } = await visit('packets.html');
    const toggle = id('packets-display-menu'), panel = id(toggle.getAttribute('aria-controls'));
    expect(panel.hidden).toBe(true);
    toggle.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(panel.hidden).toBe(false);
    const height = panel.querySelector('[data-packets-ruler-size-btn="1"]');
    height.click();
    expect(height.getAttribute('aria-pressed')).toBe('true');
    const top = id('packets-reading-ruler-top'), bottom = id('packets-reading-ruler-bottom');
    const key = (key, altKey = false) => d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key, altKey, bubbles: true }));
    expect(top.getAttribute('aria-hidden')).toBe('true');
    expect(bottom.hidden).toBe(false);
    id('packets-focus-toggle').click();
    height.focus();
    key('Escape');
    expect(panel.hidden).toBe(true);
    expect(d.activeElement).toBe(toggle);
    expect(top.hidden).toBe(false);
    d.dispatchEvent(new w.MouseEvent('mousemove', { clientY: 0 }));
    expect(top.dataset.at).toBe('00');
    key('ArrowDown', true);
    expect(Number(top.dataset.at)).toBeGreaterThan(0);
    expect(top.dataset.at).toBe(bottom.dataset.at);
    expect(top.hasAttribute('style')).toBe(false);
    expect(bottom.hasAttribute('style')).toBe(false);
    key('Escape');
    expect(top.hidden && bottom.hidden).toBe(true);
    expect(d.body.classList.contains('packets-focus-mode')).toBe(true);
    const exit = id('packets-focus-exit');
    exit.focus();
    exit.click();
    expect(d.activeElement).toBe(toggle);
    expect(d.body.classList.contains('packets-focus-mode')).toBe(false);
    toggle.click();
    const done = panel.querySelector('.packets-display-done');
    done.focus();
    done.click();
    expect(d.activeElement).toBe(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(w.localStorage.length).toBe(0);
  });

  it('never restores the screen shade on an activity without an off switch', async () => {
    const saved = JSON.stringify({ focus: true, ruler: true, rulerSize: '5' });
    for (const file of ['packets-typing.html', 'packets-open.html']) {
      const { id, d } = await visit(file, file, saved);
      expect(id('packets-display-menu')).toBeNull();
      expect(id('packets-reading-ruler-top')).toBeNull();
      expect(d.body.classList.contains('packets-focus-mode')).toBe(false);
    }
  });
});

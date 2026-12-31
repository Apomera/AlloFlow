import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 25 — Leg 1 (Companion Medallion Crests & Stop Landmark Crests)', () => {
  it('renders all 6 companion crests and all 4 stop landmark crests as accessible SVGs with zero inline style=', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = dom.window.document;

    const companions = ['pip', 'mina', 'bram', 'cora', 'tessa', 'oren'];
    companions.forEach((cid) => {
      const svg = trailEngine.buildCompanionPortraitFrameSvg(doc, cid);
      expect(svg, `Missing companion crest for ${cid}`).toBeTruthy();
      expect(svg.tagName.toLowerCase()).toBe('svg');
      expect(svg.getAttribute('class')).toBe('st-companion-crest');
      expect(svg.getAttribute('viewBox')).toBe('0 0 36 36');
      expect(svg.getAttribute('width')).toBe('28');
      expect(svg.getAttribute('height')).toBe('28');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.getAttribute('data-st-companion-crest')).toBe(cid);
      expect(svg.children.length).toBeGreaterThanOrEqual(2);
      expect(svg.outerHTML).not.toContain('style=');
    });

    // Prototype & unknown fallback to pip
    expect(trailEngine.buildCompanionPortraitFrameSvg(doc, 'unknown').getAttribute('data-st-companion-crest')).toBe('pip');
    expect(trailEngine.buildCompanionPortraitFrameSvg(doc, '__proto__').getAttribute('data-st-companion-crest')).toBe('pip');

    const stops = [
      { input: 'brook', expected: 'brook' },
      { input: 'orchard', expected: 'orchard' },
      { input: 'lantern', expected: 'lantern' },
      { input: 'cottage', expected: 'cottage' },
      { input: 'bridge', expected: 'brook' },
      { input: 'garden', expected: 'orchard' },
      { input: 'lighthouse', expected: 'lantern' },
      { input: '__proto__', expected: 'cottage' },
    ];
    stops.forEach(({ input, expected }) => {
      const svg = trailEngine.buildStopLandmarkCrestSvg(doc, input);
      expect(svg, `Missing stop crest for ${input}`).toBeTruthy();
      expect(svg.tagName.toLowerCase()).toBe('svg');
      expect(svg.getAttribute('class')).toBe('st-stop-crest');
      expect(svg.getAttribute('viewBox')).toBe('0 0 28 28');
      expect(svg.getAttribute('width')).toBe('22');
      expect(svg.getAttribute('height')).toBe('22');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.getAttribute('data-st-stop-crest')).toBe(expected);
      expect(svg.children.length).toBeGreaterThanOrEqual(2);
      expect(svg.outerHTML).not.toContain('style=');
    });
  });

  it('wires companion crests on Cottage Home & Trail Journal and stop landmark crests onto trail stop headings with zero speechSynthesis', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w25-crests-live',
      },
    });

    // Cottage Home companion crest
    const homeCrest = host.querySelector('.st-speech .st-companion-crest[data-st-companion-crest]');
    expect(homeCrest).toBeTruthy();
    expect(homeCrest.outerHTML).not.toContain('style=');

    // Trail Journal header companion crest
    const jBtn = host.querySelector('[data-st-open-journal="1"]');
    expect(jBtn).toBeTruthy();
    jBtn.click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const jCrest = dlg.querySelector('.st-journal-dialog .st-companion-crest[data-st-companion-crest]');
    expect(jCrest).toBeTruthy();
    expect(jCrest.outerHTML).not.toContain('style=');
    const closeBtn = dlg.querySelector('[data-st-close], .st-dialog-close, button[aria-label*="Close"]');
    if (closeBtn) closeBtn.click();

    // Start trail -> Stop 1 heading renders .st-stop-crest with zero inline style=
    host.querySelector('[data-st-action="start-trail"]').click();
    const stopHead = host.querySelector('[data-st-stop-heading="1"]');
    expect(stopHead).toBeTruthy();
    const stopCrest = stopHead.querySelector('.st-stop-crest[data-st-stop-crest="brook"]');
    expect(stopCrest).toBeTruthy();
    expect(stopCrest.outerHTML).not.toContain('style=');

    // M15 zero speechSynthesis invariant
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 25 — Leg 2 (Storybook Botanical Flourishes & Cottage Hero Picture-Book Matting)', () => {
  it('renders top & bottom Storybook botanical flourishes with zero inline SVG style=, wires them into Storybooks & Sound Stories, and adds .st-hero-frame on Cottage Home', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;

    // 1. Direct SVG unit checks for top, bottom & fallback
    ['top', 'bottom'].forEach((pos) => {
      const svg = trailEngine.buildStorybookFlourishSvg(doc, pos);
      expect(svg).toBeTruthy();
      expect(svg.tagName.toLowerCase()).toBe('svg');
      expect(svg.getAttribute('class')).toBe('st-book-flourish');
      expect(svg.getAttribute('viewBox')).toBe('0 0 180 20');
      expect(svg.getAttribute('width')).toBe('180');
      expect(svg.getAttribute('height')).toBe('20');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.getAttribute('data-st-book-flourish')).toBe(pos);
      expect(svg.children.length).toBeGreaterThanOrEqual(4);
      expect(svg.outerHTML).not.toContain('style=');
    });
    expect(trailEngine.buildStorybookFlourishSvg(doc, '__proto__').getAttribute('data-st-book-flourish')).toBe('top');

    // 2. Cottage Home hero picture-book frame
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w25-flourish-live',
      },
    });
    const heroFrame = host.querySelector('.st-svg-wrap.st-hero-frame[data-st-hero-frame="1"]');
    expect(heroFrame).toBeTruthy();
    expect(heroFrame.querySelector('.st-scene-svg')).toBeTruthy();

    // 3. Open Bookshelf -> Village Storybook -> verify top & bottom flourishes with zero inline style=
    const shelfBtn = host.querySelector('[data-st-action="bookshelf"]');
    expect(shelfBtn).toBeTruthy();
    shelfBtn.click();
    const shelfDlg = doc.querySelector('dialog[open]');
    expect(shelfDlg).toBeTruthy();
    const bookTrigger = shelfDlg.querySelector('[data-st-practice="open-book"][data-st-book="cora"]');
    expect(bookTrigger).toBeTruthy();
    bookTrigger.click();
    const bookDlg = doc.querySelector('dialog[open]');
    const topFl = bookDlg.querySelector('.st-book-flourish[data-st-book-flourish="top"]');
    const botFl = bookDlg.querySelector('.st-book-flourish[data-st-book-flourish="bottom"]');
    expect(topFl).toBeTruthy();
    expect(botFl).toBeTruthy();
    expect(topFl.outerHTML).not.toContain('style=');
    expect(botFl.outerHTML).not.toContain('style=');
    bookDlg.querySelector('[data-st-practice="close"]').click();

    // 4. Open Next Story (Sound Story) -> verify top & bottom flourishes with zero inline style=
    const nextBtn = host.querySelector('[data-st-open-next-story="1"]');
    expect(nextBtn).toBeTruthy();
    nextBtn.click();
    const soundDlg = doc.querySelector('dialog[open]');
    expect(soundDlg).toBeTruthy();
    const sTopFl = soundDlg.querySelector('.st-book-flourish[data-st-book-flourish="top"]');
    const sBotFl = soundDlg.querySelector('.st-book-flourish[data-st-book-flourish="bottom"]');
    expect(sTopFl).toBeTruthy();
    expect(sBotFl).toBeTruthy();
    expect(sTopFl.outerHTML).not.toContain('style=');
    expect(sBotFl.outerHTML).not.toContain('style=');
    soundDlg.querySelector('[data-st-practice="close"]').click();

    // 5. M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

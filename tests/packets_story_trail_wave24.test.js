import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 24 — Leg 1 (12 Zero-Inline-Style Illustrated SVG Icons & Layered Weather Atmosphere SVG)', () => {
  it('renders all 12 STORY_TRAIL_ICON_NAMES via buildStoryTrailIconSvg with aria-hidden="true" and zero inline SVG style=', () => {
    const expected12 = [
      'sound-wall', 'study-cards', 'journal', 'stampbook',
      'bookshelf', 'garden', 'goal', 'mood',
      'lantern', 'compass', 'sparkles', 'headphones',
    ];
    expect(trailEngine.STORY_TRAIL_ICON_NAMES).toEqual(expected12);

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = dom.window.document;

    expected12.forEach((name) => {
      const svg = trailEngine.buildStoryTrailIconSvg(doc, name);
      expect(svg, `Icon ${name} failed to render`).toBeTruthy();
      expect(svg.tagName.toLowerCase()).toBe('svg');
      expect(svg.getAttribute('class')).toBe('st-tile-icon');
      expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
      expect(svg.getAttribute('width')).toBe('20');
      expect(svg.getAttribute('height')).toBe('20');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.getAttribute('data-st-icon')).toBe(name);
      expect(svg.children.length).toBeGreaterThanOrEqual(2);
      expect(svg.outerHTML).not.toContain('style=');
    });

    // Unknown and prototype-pollution names fall back safely to sparkles with zero style=
    const fb1 = trailEngine.buildStoryTrailIconSvg(doc, 'unknown-icon');
    const fb2 = trailEngine.buildStoryTrailIconSvg(doc, '__proto__');
    expect(fb1.getAttribute('data-st-icon')).toBe('sparkles');
    expect(fb2.getAttribute('data-st-icon')).toBe('sparkles');
    expect(fb1.outerHTML).not.toContain('style=');
    expect(fb2.outerHTML).not.toContain('style=');
  });

  it('appends and cleanly replaces all 4 weather atmosphere SVG layers with zero inline style= and updates live Cottage Home hero SVG on weather switch', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 640 340');

    const modes = [
      { input: 'sunny', fx: 'sunny', shapeClass: '.st-weather-sunray' },
      { input: 'rainy', fx: 'rainy', shapeClass: '.st-weather-drop' },
      { input: 'snowy', fx: 'snowy', shapeClass: '.st-weather-flake' },
      { input: 'starry', fx: 'starry', shapeClass: '.st-weather-star' },
      { input: 'rainy-window', fx: 'rainy', shapeClass: '.st-weather-drop' },
      { input: 'snowy-evening', fx: 'snowy', shapeClass: '.st-weather-flake' },
      { input: 'golden-hour', fx: 'starry', shapeClass: '.st-weather-star' },
    ];

    modes.forEach(({ input, fx, shapeClass }) => {
      const layer = trailEngine.appendWeatherAtmosphereLayer(svg, doc, input);
      expect(layer).toBeTruthy();
      expect(svg.querySelectorAll('.st-weather-layer').length).toBe(1);
      expect(layer.getAttribute('data-st-weather-fx')).toBe(fx);
      expect(layer.getAttribute('aria-hidden')).toBe('true');
      expect(layer.querySelectorAll(shapeClass).length).toBeGreaterThanOrEqual(3);
      expect(layer.outerHTML).not.toContain('style=');
    });

    // Live Cottage Home hero SVG integrates appendWeatherAtmosphereLayer and switches via Valley Weather Picker
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w24-weather-live',
      },
    });

    const getHeroLayer = () => host.querySelector('.st-scene-svg .st-weather-layer');
    expect(getHeroLayer()).toBeTruthy();
    expect(host.querySelector('.st-scene-svg').outerHTML).not.toContain('style=');

    ['rainy', 'snowy', 'starry', 'sunny'].forEach((wId) => {
      const pickBtn = host.querySelector(`[data-st-weather-pref="${wId}"]`);
      expect(pickBtn).toBeTruthy();
      pickBtn.click();
      const layer = getHeroLayer();
      expect(layer).toBeTruthy();
      expect(layer.getAttribute('data-st-weather-fx')).toBe(wId);
      expect(host.querySelectorAll('.st-scene-svg .st-weather-layer').length).toBe(1);
      expect(host.querySelector('.st-scene-svg').outerHTML).not.toContain('style=');
    });

    // M15 zero speechSynthesis invariant
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 24 — Leg 2 (Illustrated 4-Tile Explorer Dock & Storybook Card Emblems)', () => {
  it('renders .st-explore-dock with all 4 illustrated explorer tiles, .st-rhythm-group, and card emblems with zero inline SVG style=, and opens all 4 modals cleanly', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;

    // Seed a due Review Garden item so the Review Garden card emblem renders on Cottage Home too
    trailEngine.saveCottageState(win, {
      day: 3,
      reviewGarden: [{ id: 'rg-1', word: 'ship', subject: 'phonics', dueDay: 2, box: 1 }],
    });

    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['cat', 'ship', 'cake', 'rain'],
        seed: 'w24-dock-live',
      },
    });

    // 1. Illustrated 4-tile Explorer Dock
    const dock = host.querySelector('.st-explore-dock[data-st-explore-dock="1"]');
    expect(dock).toBeTruthy();
    expect(dock.outerHTML).not.toContain('style=');

    const tileSpecs = [
      { sel: '.st-sound-wall-open-btn.st-explore-tile[data-st-open-sound-wall="1"]', icon: 'sound-wall', dlgCheck: '[data-st-sw-group]' },
      { sel: '.st-deck-open-btn.st-explore-tile[data-st-open-deck="1"]', icon: 'study-cards', dlgCheck: '[data-st-study-deck="1"]' },
      { sel: '.st-journal-open-btn.st-explore-tile[data-st-open-journal="1"]', icon: 'journal', dlgCheck: '[data-st-journal="1"]' },
      { sel: '.st-stampbook-open-btn.st-explore-tile[data-st-open-stampbook="1"]', icon: 'stampbook', dlgCheck: '[data-st-stamp-grid="1"]' },
    ];
    expect(dock.querySelectorAll('.st-explore-tile').length).toBe(4);

    tileSpecs.forEach(({ sel, icon, dlgCheck }) => {
      const btn = dock.querySelector(sel);
      expect(btn, `Missing explorer tile ${sel}`).toBeTruthy();
      const svg = btn.querySelector(`svg.st-tile-icon[data-st-icon="${icon}"]`);
      expect(svg, `Missing icon ${icon}`).toBeTruthy();
      expect(svg.outerHTML).not.toContain('style=');

      // Clicking opens the expected modal cleanly
      btn.click();
      const openDlg = doc.querySelector('dialog[open]');
      expect(openDlg).toBeTruthy();
      expect(openDlg.querySelector(dlgCheck)).toBeTruthy();
      openDlg.querySelector('[data-st-practice="close"]').click();
    });

    // 2. Storybook card emblems & rhythm group
    const rhythm = host.querySelector('.st-rhythm-group[data-st-rhythm-group="1"]');
    expect(rhythm).toBeTruthy();
    expect(rhythm.querySelector('.st-goal-strip[data-st-trail-goal-strip="1"] .st-card-emblem svg[data-st-icon="goal"]')).toBeTruthy();
    expect(rhythm.querySelector('.st-mood-strip[data-st-mood-strip="1"] .st-card-emblem svg[data-st-icon="mood"]')).toBeTruthy();
    expect(rhythm.outerHTML).not.toContain('style=');

    expect(host.querySelector('.st-next-story-card .st-card-emblem svg[data-st-icon="bookshelf"]')).toBeTruthy();
    expect(host.querySelector('.st-review-home-card .st-card-emblem svg[data-st-icon="garden"]')).toBeTruthy();
    expect(host.querySelector('.st-badge-progress-strip .st-card-emblem svg[data-st-icon="sparkles"]')).toBeTruthy();

    // Every card emblem SVG has zero inline style=
    host.querySelectorAll('.st-card-emblem svg').forEach((s) => {
      expect(s.outerHTML).not.toContain('style=');
    });

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const engine = require(path.join(ROOT, 'packets_story_trail.js'));

describe('Story Trail Wave 32 — Porch Living Garden Bed, Village Notice Post & 4 Aoede Keepsake/Rail Clips', () => {
  it('renders interactive Porch Garden Bed and Village Notice Post in buildPorchSvg with zero inline styles and hideCozyGarden guard', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'http://127.0.0.1/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const weather = engine.WEATHER_MOODS[0];
    let gardenOpened = 0;
    let noticeOpened = 0;

    const svg = engine.buildPorchSvg(doc, weather, {}, '', {
      companionId: 'pip',
      gardenPlots: [
        { cropId: 'clover', stage: 0 },
        { cropId: 'honeybell', stage: 1 },
        { cropId: 'lantern-fern', stage: 2 },
        { cropId: 'starberry', stage: 3 },
        null,
        null,
      ],
      readyNoticeCount: 2,
      onOpenGardenFromWindow: () => { gardenOpened += 1; },
      onOpenNoticeFromPorch: () => { noticeOpened += 1; },
    });

    expect(svg.outerHTML).not.toContain('style=');
    const bed = svg.querySelector('[data-st-porch-garden-bed="1"]');
    const post = svg.querySelector('[data-st-porch-notice-post="1"]');
    expect(bed).toBeTruthy();
    expect(post).toBeTruthy();
    expect(bed.getAttribute('data-st-planted-count')).toBe('4');
    expect(bed.getAttribute('data-st-ready-count')).toBe('1');
    expect(post.getAttribute('data-st-ready-notices')).toBe('2');

    bed.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    post.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(gardenOpened).toBe(1);
    expect(noticeOpened).toBe(1);

    const hiddenSvg = engine.buildPorchSvg(doc, weather, {}, '', {
      companionId: 'pip',
      hideCozyGarden: true,
      gardenPlots: [{ cropId: 'clover', stage: 3 }, null, null, null, null, null],
      readyNoticeCount: 2,
    });
    expect(hiddenSvg.querySelector('[data-st-porch-garden-bed="1"]')).toBeNull();
    expect(hiddenSvg.querySelector('[data-st-porch-notice-post="1"]')).toBeNull();
  });

  it('ships all 16 Aoede garden clips (including 3 keepsakes + blend_rail) in packets_story_trail_listening_ext.js (< 8 MiB) and plays them live', () => {
    const extPath = path.join(ROOT, 'packets_story_trail_listening_ext.js');
    expect(fs.statSync(extPath).size).toBeLessThan(8 * 1024 * 1024);
    const extPack = require(extPath);
    const w32Keys = [
      'garden:craft:pressed-garland',
      'garden:craft:herbal-kettle',
      'garden:craft:starlight-bouquet',
      'garden:blend_rail',
    ];
    expect(Object.keys(engine.GARDEN_AUDIO_LINES).length).toBeGreaterThanOrEqual(16);
    w32Keys.forEach((k) => {
      expect(typeof engine.GARDEN_AUDIO_LINES[k]).toBe('string');
      expect(extPack.gardenAudio[k]).toMatch(/^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/);
    });

    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://127.0.0.1/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const played = [];
    window.Audio = function MockAudio(src) {
      this.src = src;
      this.playbackRate = 1;
      this.play = () => { played.push(src); return Promise.resolve(); };
      this.pause = () => {};
    };
    window.AlloPacketStoryTrailVoices = {
      version: 3,
      words: {},
      phonemes: {},
      cues: {},
      gardenAudio: extPack.gardenAudio,
    };

    engine.saveCottageState(window, {
      unlockedIds: ['brass-lamp', 'tea-set', 'storybook-shelf'],
      unlockedRooms: { porch: true, observatory: false },
      storyGarden: {
        seeds: { clover: 1 },
        plots: [{ cropId: 'clover', stage: 3 }, null, null, null, null, null],
        harvested: {},
        hearts: {},
        noticesClaimed: [],
        crafted: ['pressed-garland', 'herbal-kettle', 'starlight-bouquet'],
      },
    });
    const host = doc.getElementById('host');
    const ctrl = engine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: 'ship, chip, shop, chop', seed: 'w32-live', stop1: 'brook', stop2: 'garden' },
    });

    // Clicking crafted keepsake plays its dedicated Aoede clip
    host.querySelector('[data-st-cottage-keepsake="herbal-kettle"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    expect(played).toContain(extPack.gardenAudio['garden:craft:herbal-kettle']);

    // Switching to Front Porch renders the live garden bed and notice post
    const porchTab = [...host.querySelectorAll('.st-room-tab')].find((b) => /Front Porch/i.test(b.textContent));
    expect(porchTab).toBeTruthy();
    porchTab.click();
    expect(host.querySelector('[data-st-porch-garden-bed="1"]')).toBeTruthy();
    expect(host.querySelector('[data-st-porch-notice-post="1"]')).toBeTruthy();

    // Active phonics sound boxes expose Hear sweep tip with aria-pressed="false" and play garden:blend_rail
    ctrl.startTrail();
    const tr0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const rightBtn = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr0.target);
    if (rightBtn) rightBtn.click();
    const tipBtn = host.querySelector('[data-st-hear-blend-rail="1"]');
    expect(tipBtn).toBeTruthy();
    expect(tipBtn.getAttribute('aria-pressed')).toBe('false');
    tipBtn.click();
    expect(played).toContain(extPack.gardenAudio['garden:blend_rail']);
    ctrl.destroy();
  });
});

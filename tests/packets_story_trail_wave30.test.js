import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 30 — Leg 1 (Farm-to-Cottage Craftable Keepsakes, Ready Counts & 12 Garden Audio Lines)', () => {
  it('supports GARDEN_CRAFT_RECIPES, craftGardenKeepsake bloom deduction/dedupe/persistence, and getStoryGardenReadyCounts', () => {
    const recipes = trailEngine.GARDEN_CRAFT_RECIPES;
    expect(Array.isArray(recipes)).toBe(true);
    expect(recipes.length).toBe(3);
    expect(recipes.map((r) => `${r.id}:${r.cost}`)).toEqual([
      'pressed-garland:2',
      'herbal-kettle:2',
      'starlight-bouquet:3',
    ]);

    // Default normalized garden has empty crafted array and zero ready counts
    const defG = trailEngine.normalizeStoryGarden(null);
    expect(defG.crafted).toEqual([]);
    expect(trailEngine.getStoryGardenReadyCounts(defG)).toEqual({
      readyPlots: 0,
      plantedPlots: 0,
      totalHarvested: 0,
      craftedCount: 0,
    });
    expect('storyGarden' in trailEngine.exportCottageBackup({}).cottage).toBe(false);

    // Reject crafting when blooms are insufficient or recipe is invalid
    expect(trailEngine.craftGardenKeepsake(defG, 'pressed-garland').ok).toBe(false);
    expect(trailEngine.craftGardenKeepsake(defG, 'unknown-recipe').ok).toBe(false);
    expect(trailEngine.craftGardenKeepsake(defG, '__proto__').ok).toBe(false);

    // Craft keepsake across multiple harvested bloom types
    const stocked = trailEngine.normalizeStoryGarden({
      plots: [
        { cropId: 'clover', stage: 3 },
        { cropId: 'honeybell', stage: 1 },
        { cropId: 'starberry', stage: 3 },
        null, null, null,
      ],
      harvested: { clover: 1, honeybell: 2, starberry: 1 },
    });
    expect(trailEngine.getStoryGardenReadyCounts(stocked)).toEqual({
      readyPlots: 2,
      plantedPlots: 3,
      totalHarvested: 4,
      craftedCount: 0,
    });

    const c1 = trailEngine.craftGardenKeepsake(stocked, 'pressed-garland');
    expect(c1.ok).toBe(true);
    expect(c1.recipe.id).toBe('pressed-garland');
    expect(c1.garden.crafted).toEqual(['pressed-garland']);
    expect(trailEngine.getStoryGardenReadyCounts(c1.garden).totalHarvested).toBe(2);
    expect(trailEngine.getStoryGardenReadyCounts(c1.garden).craftedCount).toBe(1);

    // Double-craft same recipe is cleanly rejected
    expect(trailEngine.craftGardenKeepsake(c1.garden, 'pressed-garland').ok).toBe(false);

    // Starlight bouquet costs 3 blooms -> only 2 left, rejected cleanly
    expect(trailEngine.craftGardenKeepsake(c1.garden, 'starlight-bouquet').ok).toBe(false);

    // Herbal kettle costs 2 blooms -> succeeds and consumes remaining 2 blooms
    const c2 = trailEngine.craftGardenKeepsake(c1.garden, 'herbal-kettle');
    expect(c2.ok).toBe(true);
    expect(c2.garden.crafted).toEqual(['pressed-garland', 'herbal-kettle']);
    expect(c2.garden.harvested).toEqual({});
    expect(trailEngine.getStoryGardenReadyCounts(c2.garden).craftedCount).toBe(2);

    // Backup & restore roundtrip preserves crafted keepsakes cleanly
    const bk = trailEngine.exportCottageBackup({ storyGarden: c2.garden });
    expect(bk.cottage.storyGarden.crafted).toEqual(['pressed-garland', 'herbal-kettle']);
    const restored = trailEngine.importCottageBackup(bk);
    expect(restored.ok).toBe(true);
    expect(restored.cottage.storyGarden.crafted).toEqual(['pressed-garland', 'herbal-kettle']);
  });

  it('exports all 12 GARDEN_AUDIO_LINES cleanly with zero speechSynthesis', () => {
    const expectedKeys = [
      'garden:gift:tessa', 'garden:gift:oren', 'garden:gift:linden',
      'garden:gift:bram', 'garden:gift:mina', 'garden:gift:cora',
      'garden:howto', 'garden:planted', 'garden:watered',
      'garden:harvest', 'garden:notice_howto', 'garden:notice_claim',
    ];
    const lines = trailEngine.GARDEN_AUDIO_LINES;
    expect(lines && typeof lines === 'object').toBe(true);
    expect(Object.keys(lines).length).toBeGreaterThanOrEqual(expectedKeys.length);
    expectedKeys.forEach((k) => {
      expect(Object.prototype.hasOwnProperty.call(lines, k)).toBe(true);
    });

    expectedKeys.forEach((k) => {
      const txt = lines[k];
      expect(typeof txt).toBe('string');
      expect(txt.length).toBeGreaterThan(40);
      expect(/[.!?]$/.test(txt)).toBe(true);
      expect(txt).not.toContain('..');
    });

    // M15 zero speechSynthesis invariant
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 30 — Leg 2 (Craft Shelf UI, Live Harvest-Ready Badge, hideCozyGarden & Garden Audio Hooks)', () => {
  it('renders live harvest-ready badge, crafts a keepsake in Story Garden Craft Shelf, wires Garden Audio Hooks, and hides cozy garden cleanly when hideCozyGarden is true', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div><div id="quiet"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;

    // Seed a stage-3 ready plot + 2 harvested blooms so both Ready Badge & Craft Shelf are active
    trailEngine.saveCottageState(win, {
      storyGarden: {
        seeds: { clover: 1 },
        plots: [{ cropId: 'clover', stage: 3 }, null, null, null, null, null],
        harvested: { clover: 2, honeybell: 1 },
        hearts: {},
        noticesClaimed: [],
        crafted: [],
      },
    });

    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w30-craft-live',
      },
    });

    // 1. Live Harvest-Ready Badge on Story Garden button
    const sgBtn = host.querySelector('[data-st-open-story-garden="1"]');
    expect(sgBtn).toBeTruthy();
    const badge = sgBtn.querySelector('.st-garden-ready-badge[data-st-garden-ready-badge="1"]');
    expect(badge).toBeTruthy();
    expect(badge.textContent).toContain('1 ready');

    // 2. Open Story Garden -> Craft Shelf + Audio Hook + Gifting audio hook + live badge refresh on harvest
    sgBtn.click();
    const dlg = doc.querySelector('dialog[data-st-story-garden="1"][open]');
    expect(dlg).toBeTruthy();
    expect(dlg.querySelector('[data-st-garden-hook="garden:howto"]')).toBeTruthy();

    const shelf = dlg.querySelector('.st-craft-shelf[data-st-craft-shelf="1"]');
    expect(shelf).toBeTruthy();
    expect(shelf.querySelectorAll('.st-craft-card[data-st-craft-id]').length).toBe(3);

    const garlandBtn = shelf.querySelector('.st-craft-btn[data-st-craft-recipe="pressed-garland"]');
    expect(garlandBtn).toBeTruthy();
    expect(garlandBtn.disabled).toBe(false);
    garlandBtn.click();

    const garlandCard = dlg.querySelector('.st-craft-card[data-st-craft-id="pressed-garland"]');
    expect(garlandCard.getAttribute('data-st-crafted')).toBe('1');
    expect(garlandCard.querySelector('.st-craft-btn').disabled).toBe(true);
    expect(trailEngine.loadCottageState(win).storyGarden.crafted).toContain('pressed-garland');

    // Gift remaining bloom to Tessa -> wires [data-st-garden-reply-audio="1"] with garden:gift:tessa
    const giftTessa = dlg.querySelector('.st-gift-btn[data-st-gift-neighbor="tessa"]');
    expect(giftTessa).toBeTruthy();
    giftTessa.click();
    const replyAudio = dlg.querySelector('[data-st-garden-reply-audio="1"]');
    expect(replyAudio).toBeTruthy();
    expect(replyAudio.getAttribute('data-st-garden-hook')).toBe('garden:gift:tessa');

    // Harvest plot 0 -> ready badge on Cottage Home disappears live!
    dlg.querySelector('.st-garden-plot[data-st-plot-idx="0"]').click();
    expect(sgBtn.querySelector('[data-st-garden-ready-badge="1"]')).toBeNull();
    dlg.querySelector('[data-st-practice="close"]').click();

    // 3. Notice Board header audio hook
    host.querySelector('[data-st-open-notice-board="1"]').click();
    const nbDlg = doc.querySelector('dialog[data-st-notice-board="1"][open]');
    expect(nbDlg).toBeTruthy();
    expect(nbDlg.querySelector('[data-st-garden-hook="garden:notice_howto"]')).toBeTruthy();
    nbDlg.querySelector('[data-st-practice="close"]').click();

    // 4. hideCozyGarden: true cleanly omits Story Garden, Notice Board & Hearth Summary
    const runQuiet = trailEngine.createStoryRun({
      subject: 'phonics',
      words: ['ship', 'chip', 'chin', 'shin'],
      hideCozyGarden: true,
      seed: 'w30-quiet-run',
    });
    expect(runQuiet.hideCozyGarden).toBe(true);

    const quietHost = doc.getElementById('quiet');
    trailEngine.mountStoryTrail(quietHost, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        hideCozyGarden: true,
        seed: 'w30-quiet-live',
      },
    });
    expect(quietHost.querySelector('[data-st-open-story-garden="1"]')).toBeNull();
    expect(quietHost.querySelector('[data-st-open-notice-board="1"]')).toBeNull();
    expect(quietHost.querySelector('[data-st-hearth-summary="1"]')).toBeNull();
    expect(quietHost.querySelector('[data-st-action="start-trail"]')).toBeTruthy();

    // 5. M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 30 — Phase 2 (12 Pre-Generated Aoede Garden Clips in listening_ext.js, Hear Playback & Standalone Subsetting)', () => {
  it('ships all 12 garden:* Aoede MP3 clips inside packets_story_trail_listening_ext.js (< 8 MiB) and plays them via .st-garden-hear-btn', () => {
    const extPath = path.join(ROOT, 'packets_story_trail_listening_ext.js');
    expect(fs.statSync(extPath).size).toBeLessThan(8 * 1024 * 1024);
    const extPack = require(extPath);
    expect(extPack && extPack.gardenAudio && typeof extPack.gardenAudio === 'object').toBe(true);

    const expectedKeys = Object.keys(trailEngine.GARDEN_AUDIO_LINES).sort();
    expect(Object.keys(extPack.gardenAudio).sort()).toEqual(expectedKeys);
    expectedKeys.forEach((k) => {
      expect(extPack.gardenAudio[k]).toMatch(/^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/);
    });

    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;

    const played = [];
    win.Audio = function MockAudio(src) {
      this.src = src;
      this.playbackRate = 1;
      this.play = () => { played.push(src); return Promise.resolve(); };
      this.pause = () => {};
    };
    win.AlloPacketStoryTrailVoices = {
      version: 3,
      words: {},
      phonemes: {},
      cues: {},
      gardenAudio: extPack.gardenAudio,
    };

    trailEngine.saveCottageState(win, {
      storyGarden: {
        seeds: { clover: 1 },
        plots: [null, null, null, null, null, null],
        harvested: { clover: 1 },
        hearts: {},
        noticesClaimed: [],
        crafted: [],
      },
    });

    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w30-audio-live',
      },
    });

    // Story Garden header Hear button
    host.querySelector('[data-st-open-story-garden="1"]').click();
    const sgDlg = doc.querySelector('dialog[data-st-story-garden="1"][open]');
    const howtoBtn = sgDlg.querySelector('.st-garden-hear-btn[data-st-hear-garden="garden:howto"]');
    expect(howtoBtn).toBeTruthy();
    expect(howtoBtn.getAttribute('data-st-garden-audio-key')).toBe('garden:howto');
    howtoBtn.click();
    expect(played).toContain(extPack.gardenAudio['garden:howto']);

    // Gift a bloom to Tessa -> renders Hear thank-you button & plays garden:gift:tessa
    sgDlg.querySelector('.st-gift-btn[data-st-gift-neighbor="tessa"]').click();
    const giftBtn = sgDlg.querySelector('[data-st-garden-reply-audio="1"] .st-garden-hear-btn[data-st-hear-garden="garden:gift:tessa"]');
    expect(giftBtn).toBeTruthy();
    giftBtn.click();
    expect(played).toContain(extPack.gardenAudio['garden:gift:tessa']);
    sgDlg.querySelector('[data-st-practice="close"]').click();

    // Notice Board header Hear button
    host.querySelector('[data-st-open-notice-board="1"]').click();
    const nbDlg = doc.querySelector('dialog[data-st-notice-board="1"][open]');
    const nbBtn = nbDlg.querySelector('.st-garden-hear-btn[data-st-hear-garden="garden:notice_howto"]');
    expect(nbBtn).toBeTruthy();
    nbBtn.click();
    expect(played).toContain(extPack.gardenAudio['garden:notice_howto']);
    nbDlg.querySelector('[data-st-practice="close"]').click();
  });

  it('subsets ONLY garden:howto and garden:notice_howto in standalone HTML (and omits them when hideCozyGarden is true)', () => {
    const voices = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    globalThis.AlloPacketStoryTrailVoices = voices;
    try {
      const htmlDefault = trailEngine.buildStandaloneStoryTrailHtml({
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w30-sa-default',
      });
      expect(htmlDefault).not.toMatch(/speechSynthesis/);
      const mDef = htmlDefault.match(/window\.AlloPacketStoryTrailVoices\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
      expect(mDef).toBeTruthy();
      const embDef = JSON.parse(mDef[1]);
      expect(embDef.gardenAudio && typeof embDef.gardenAudio === 'object').toBe(true);
      expect(Object.keys(embDef.gardenAudio).sort()).toEqual(['garden:howto', 'garden:notice_howto']);

      const htmlHidden = trailEngine.buildStandaloneStoryTrailHtml({
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        hideCozyGarden: true,
        seed: 'w30-sa-hidden',
      });
      const mHid = htmlHidden.match(/window\.AlloPacketStoryTrailVoices\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
      expect(mHid).toBeTruthy();
      const embHid = JSON.parse(mHid[1]);
      expect(embHid.gardenAudio).toBeUndefined();
      expect(htmlHidden).toContain('"hideCozyGarden":true');
    } finally {
      delete globalThis.AlloPacketStoryTrailVoices;
    }
  });
});

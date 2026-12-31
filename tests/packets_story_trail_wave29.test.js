import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 29 — Leg 1 (Stardew-Inspired Story Garden Engine, Notices, Persistence & Plot SVGs)', () => {
  it('runs the full plant -> water x3 -> zero-wilt -> harvest -> favorite/standard neighbor gift -> village notice loop', () => {
    // 1. 6 cozy valley crops paired with 6 villagers
    expect(Array.isArray(trailEngine.GARDEN_CROPS)).toBe(true);
    expect(trailEngine.GARDEN_CROPS.length).toBe(6);
    expect(trailEngine.GARDEN_CROPS.map((c) => c.id)).toEqual([
      'clover', 'honeybell', 'lantern-fern', 'starberry', 'sea-thrift', 'velvet-sage',
    ]);

    // 2. New learners start with starter seeds so they can plant immediately on Day 1
    let g = trailEngine.normalizeStoryGarden(null);
    expect(g.seeds).toEqual({ clover: 1, honeybell: 1 });
    expect(g.plots).toEqual([null, null, null, null, null, null]);
    expect(g.harvested).toEqual({});
    expect(g.hearts).toEqual({});
    expect(g.noticesClaimed).toEqual([]);

    // 3. Plant starter seeds into plot 0 & plot 1
    const p0 = trailEngine.plantGardenSeed(g, 0, 'clover');
    expect(p0.ok).toBe(true);
    expect(p0.garden.plots[0]).toEqual({ cropId: 'clover', stage: 0 });
    expect(p0.garden.seeds.clover).toBeUndefined();
    expect(trailEngine.plantGardenSeed(p0.garden, 0, 'honeybell').ok).toBe(false); // occupied
    expect(trailEngine.plantGardenSeed(p0.garden, 2, 'clover').ok).toBe(false); // no clover seeds left
    expect(trailEngine.plantGardenSeed(p0.garden, 9, 'honeybell').ok).toBe(false); // out of bounds

    const p1 = trailEngine.plantGardenSeed(p0.garden, 1, 'honeybell');
    expect(p1.ok).toBe(true);
    g = p1.garden;

    // 4. Water after 3 trail walks: stages advance 0 -> 1 -> 2 -> 3
    const w1 = trailEngine.waterGardenAfterTrail(g, { seasonId: 'spring' });
    expect(w1.ok).toBe(true);
    expect(w1.wateredCount).toBe(2);
    expect(w1.readyToHarvestCount).toBe(0);
    expect(w1.seedsEarned.length).toBe(1);
    expect(w1.garden.plots[0].stage).toBe(1);
    expect(w1.garden.plots[1].stage).toBe(1);

    const w2 = trailEngine.waterGardenAfterTrail(w1.garden, { companionId: 'linden', bonusSeed: true });
    expect(w2.wateredCount).toBe(2);
    expect(w2.seedsEarned.length).toBe(2);
    expect(w2.garden.plots[0].stage).toBe(2);

    // Harvesting before Full Bloom (stage < 3) is rejected cleanly
    expect(trailEngine.harvestGardenPlot(w2.garden, 0).ok).toBe(false);

    const w3 = trailEngine.waterGardenAfterTrail(w2.garden, { seasonId: 'autumn' });
    expect(w3.wateredCount).toBe(2);
    expect(w3.readyToHarvestCount).toBe(2);
    expect(w3.garden.plots[0].stage).toBe(3);
    expect(w3.garden.plots[1].stage).toBe(3);
    expect(w3.garden.lastWalkSummary.readyToHarvestCount).toBe(2);

    // 5. ZERO-WILT INVARIANT: additional watering never wilts or resets Full Bloom plots
    const w4 = trailEngine.waterGardenAfterTrail(w3.garden, {});
    expect(w4.wateredCount).toBe(0);
    expect(w4.readyToHarvestCount).toBe(2);
    expect(w4.garden.plots[0]).toEqual({ cropId: 'clover', stage: 3 });
    expect(w4.garden.plots[1]).toEqual({ cropId: 'honeybell', stage: 3 });

    // 6. Harvest both full-bloom plots
    const h0 = trailEngine.harvestGardenPlot(w4.garden, 0);
    expect(h0.ok).toBe(true);
    expect(h0.cropId).toBe('clover');
    expect(h0.garden.plots[0]).toBeNull();
    expect(h0.garden.harvested.clover).toBe(1);

    const h1 = trailEngine.harvestGardenPlot(h0.garden, 1);
    expect(h1.ok).toBe(true);
    expect(h1.cropId).toBe('honeybell');
    expect(h1.garden.harvested.honeybell).toBe(1);

    // 7. Gift to favorite neighbor (+2 hearts) vs standard neighbor (+1 heart), capped at 10
    const favGift = trailEngine.giftHarvestToNeighbor(h1.garden, 'tessa', 'clover');
    expect(favGift.ok).toBe(true);
    expect(favGift.isFavorite).toBe(true);
    expect(favGift.hearts).toBe(2);
    expect(favGift.reply).toContain('Tessa');
    expect(favGift.reply.toLowerCase()).toContain('favorite');
    expect(favGift.garden.harvested.clover).toBeUndefined();

    const stdGift = trailEngine.giftHarvestToNeighbor(favGift.garden, 'tessa', 'honeybell');
    expect(stdGift.ok).toBe(true);
    expect(stdGift.isFavorite).toBe(false);
    expect(stdGift.hearts).toBe(3); // 2 + 1
    expect(stdGift.reply).toContain('Tessa');

    // Heart cap at 10
    const capSeed = trailEngine.normalizeStoryGarden({ harvested: { clover: 2 }, hearts: { tessa: 9 } });
    const capped = trailEngine.giftHarvestToNeighbor(capSeed, 'tessa', 'clover');
    expect(capped.ok).toBe(true);
    expect(capped.hearts).toBe(10);

    // 8. Village Notices & Claiming +1 Reward Seed
    const emptyNotices = trailEngine.getVillageNotices({ stats: { trails: 0 }, completedStories: [], storyGarden: null });
    expect(emptyNotices.length).toBe(3);
    expect(emptyNotices.every((n) => !n.ready && !n.claimed)).toBe(true);

    const readyState = {
      stats: { trails: 1 },
      completedStories: ['sound:pup'],
      storyGarden: stdGift.garden,
    };
    const readyNotices = trailEngine.getVillageNotices(readyState);
    expect(readyNotices.every((n) => n.ready && !n.claimed)).toBe(true);

    const seedsBefore = readyState.storyGarden.seeds.honeybell || 0;
    const claimed = trailEngine.claimVillageNotice(readyState, 'trail-favor');
    expect(claimed.ok).toBe(true);
    expect(claimed.rewardCropId).toBe('honeybell');
    expect(claimed.storyGarden.seeds.honeybell).toBe(seedsBefore + 1);
    expect(claimed.storyGarden.noticesClaimed).toContain('trail-favor');
    // Double-claim is cleanly blocked
    expect(trailEngine.claimVillageNotice(claimed.cottage, 'trail-favor').ok).toBe(false);

    // 9. Cottage persistence: untouched default omitted from backup; modified storyGarden round-trips cleanly
    const defaultBackup = trailEngine.exportCottageBackup({});
    expect('storyGarden' in defaultBackup.cottage).toBe(false);

    const modBackup = trailEngine.exportCottageBackup({ storyGarden: claimed.storyGarden });
    expect(modBackup.cottage.storyGarden).toBeTruthy();
    expect(modBackup.cottage.storyGarden.hearts.tessa).toBe(3);
    const restored = trailEngine.importCottageBackup(modBackup);
    expect(restored.ok).toBe(true);
    expect(restored.cottage.storyGarden.hearts.tessa).toBe(3);
    expect(restored.cottage.storyGarden.noticesClaimed).toContain('trail-favor');
  });

  it('renders buildGardenPlotSvg across all 5 states (empty, 0..3) with zero inline SVG style= and zero speechSynthesis', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = dom.window.document;

    const states = [
      { plot: null, expectedStage: 'empty' },
      { plot: { cropId: 'clover', stage: 0 }, expectedStage: '0' },
      { plot: { cropId: 'honeybell', stage: 1 }, expectedStage: '1' },
      { plot: { cropId: 'lantern-fern', stage: 2 }, expectedStage: '2' },
      { plot: { cropId: 'starberry', stage: 3 }, expectedStage: '3' },
    ];
    states.forEach(({ plot, expectedStage }) => {
      const svg = trailEngine.buildGardenPlotSvg(doc, plot);
      expect(svg, `Missing SVG for stage ${expectedStage}`).toBeTruthy();
      expect(svg.tagName.toLowerCase()).toBe('svg');
      expect(svg.getAttribute('class')).toBe('st-plot-svg');
      expect(svg.getAttribute('viewBox')).toBe('0 0 64 64');
      expect(svg.getAttribute('width')).toBe('56');
      expect(svg.getAttribute('height')).toBe('56');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.getAttribute('data-st-plot-stage')).toBe(expectedStage);
      expect(svg.querySelector('.st-plot-soil')).toBeTruthy();
      if (expectedStage === '3') expect(svg.querySelector('.st-plot-bloom')).toBeTruthy();
      expect(svg.outerHTML).not.toContain('style=');
    });

    // M15 zero speechSynthesis invariant
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 29 — Leg 2 (Interactive Story Garden Modal, Village Notice Board, Auto-Watering & Hearth Summary)', () => {
  it('opens Story Garden modal, plants a starter seed with zero inline SVG style=, opens Notice Board to claim a ready notice, and renders End-of-Walk Hearth Summary after finishing a walk', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;
    const host = doc.getElementById('host');

    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w29-garden-live',
      },
    });

    // 1. Open Story Garden via [data-st-open-story-garden="1"] and plant a starter seed into plot 0
    const sgBtn = host.querySelector('.st-garden-open-btn[data-st-open-story-garden="1"]');
    expect(sgBtn).toBeTruthy();
    sgBtn.click();

    const gardenDlg = doc.querySelector('dialog.st-story-garden-dialog[data-st-story-garden="1"][open]');
    expect(gardenDlg).toBeTruthy();
    const plots = [...gardenDlg.querySelectorAll('.st-garden-plot[data-st-plot-idx]')];
    expect(plots.length).toBe(6);
    plots.forEach((p) => {
      const svg = p.querySelector('svg.st-plot-svg');
      expect(svg).toBeTruthy();
      expect(svg.outerHTML).not.toContain('style=');
    });

    // Starter seeds exist in pouch; click plot 0 to plant
    expect(gardenDlg.querySelector('.st-seed-chip[data-st-select-seed="clover"]')).toBeTruthy();
    plots[0].click();

    const plot0After = gardenDlg.querySelector('.st-garden-plot[data-st-plot-idx="0"]');
    expect(plot0After.querySelector('svg.st-plot-svg').getAttribute('data-st-plot-stage')).toBe('0');
    expect(plot0After.textContent).toContain('Clover Blossom');
    expect(plot0After.textContent).toContain('Seed (1/3)');
    expect(gardenDlg.querySelectorAll('.st-neighbor-heart-card[data-st-neighbor-heart]').length).toBe(6);
    gardenDlg.querySelectorAll('svg').forEach((s) => {
      expect(s.outerHTML).not.toContain('style=');
    });
    gardenDlg.querySelector('[data-st-practice="close"]').click();

    // 2. Open Village Notice Board via [data-st-open-notice-board="1"] and claim the now-ready garden-favor
    const nbBtn = host.querySelector('.st-notice-open-btn[data-st-open-notice-board="1"]');
    expect(nbBtn).toBeTruthy();
    nbBtn.click();

    const noticeDlg = doc.querySelector('dialog.st-notice-board-dialog[data-st-notice-board="1"][open]');
    expect(noticeDlg).toBeTruthy();
    const cards = [...noticeDlg.querySelectorAll('.st-notice-card[data-st-notice-id]')];
    expect(cards.length).toBe(3);
    noticeDlg.querySelectorAll('svg').forEach((s) => {
      expect(s.outerHTML).not.toContain('style=');
    });
    const claimGarden = noticeDlg.querySelector('[data-st-claim-notice="garden-favor"]');
    expect(claimGarden).toBeTruthy();
    claimGarden.click();
    expect(noticeDlg.querySelector('[data-st-notice-id="garden-favor"]').getAttribute('data-st-notice-done')).toBe('1');
    noticeDlg.querySelector('[data-st-practice="close"]').click();

    // 3. Complete a full trail walk -> verifies automatic watering (plot 0 advances 0 -> 1) + End-of-Walk Hearth Summary
    host.querySelector('[data-st-action="start-trail"]').click();
    for (let guard = 0; guard < 100; guard++) {
      if (host.querySelector('[data-st-hearth-summary="1"]')) break;
      const enterStop = host.querySelector('[data-st-action="enter-stop"]');
      if (enterStop) { enterStop.click(); continue; }
      const branchBtn = host.querySelector('[data-st-branch-choice]');
      if (branchBtn) { branchBtn.click(); continue; }
      const nextBtn = host.querySelector('[data-st-action="next-trial"]');
      if (nextBtn) { nextBtn.click(); continue; }
      const choices = [...host.querySelectorAll('.st-choice:not(:disabled)')];
      if (choices.length) {
        for (const cBtn of choices) {
          cBtn.click();
          if (host.querySelector('[data-st-action="next-trial"], [data-st-action="enter-stop"], [data-st-hearth-summary="1"]')) break;
        }
        continue;
      }
      break;
    }

    const hearth = host.querySelector('.st-hearth-summary[data-st-hearth-summary="1"]');
    expect(hearth).toBeTruthy();
    expect(hearth.textContent).toContain('1 plots watered');
    expect(hearth.querySelector('[data-st-hearth-open-garden="1"]')).toBeTruthy();
    expect(hearth.querySelector('[data-st-hearth-open-notices="1"]')).toBeTruthy();

    // Plot 0 was watered from stage 0 -> stage 1 automatically on trail finish!
    const saved = trailEngine.loadCottageState(win);
    expect(saved.storyGarden.plots[0].stage).toBe(1);

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

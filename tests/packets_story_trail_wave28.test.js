import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 28 — Consolidated Daily Checklist Tray, Walk Focus Clarity & Display/Pace Tooltip', () => {
  it('nests Daily Checklist inside [data-st-cottage-tray="1"] with distinct Walk Focus vs Daily Checklist labels, accessible Display & pace tooltip, and collapses cleanly in Focused Home & Calm mode', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const host = doc.getElementById('host');

    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w28-daily-checklist-tray',
      },
    });

    // 1. Daily Checklist lives INSIDE <details class="st-cottage-tray"> beneath badges
    const tray = host.querySelector('details.st-cottage-tray[data-st-cottage-tray="1"]');
    expect(tray).toBeTruthy();
    expect(tray.open).toBe(true);

    const dailyCard = tray.querySelector('section.st-daily-goals[data-st-daily-goals="1"]');
    expect(dailyCard).toBeTruthy();
    expect(host.querySelectorAll('[data-st-daily-goals="1"]').length).toBe(1);
    expect(dailyCard.querySelector('.st-daily-goals-title').textContent).toBe('Daily checklist (0/3)');
    expect(dailyCard.getAttribute('aria-label')).toBe('Daily checklist');

    // 2. Walk Focus uses clear distinct heading (no duplicate "Cozy walk goal" / "Today's cozy goals")
    const goalStrip = tray.querySelector('.st-goal-strip[data-st-trail-goal-strip="1"]');
    expect(goalStrip).toBeTruthy();
    expect(goalStrip.querySelector('.st-goal-strip-label').textContent).toContain('Today’s walk focus (optional):');
    expect(host.textContent).not.toContain('Cozy walk goal (optional):');
    expect(host.textContent).not.toContain('Today’s cozy goals (');

    // Order inside tray: rhythmGroup -> badgeProgress -> dailyCard
    const trayKids = [...tray.children];
    const badgeIdx = trayKids.findIndex((el) => el.matches('.st-badge-progress-strip[data-st-badge-progress="1"]'));
    const dailyIdx = trayKids.findIndex((el) => el.matches('.st-daily-goals[data-st-daily-goals="1"]'));
    expect(badgeIdx).toBeGreaterThan(-1);
    expect(dailyIdx).toBeGreaterThan(badgeIdx);

    // 3. Accessible Display & pace tooltip / aria-description
    const moreBtn = host.querySelector('[data-st-hud-more="1"]');
    expect(moreBtn).toBeTruthy();
    expect(moreBtn.getAttribute('title')).toBe('Adjust voice speed, theme, text size, and reading comfort');
    expect(moreBtn.getAttribute('aria-description')).toBe('Adjust voice speed, theme, text size, and reading comfort');

    // 4. Focused Home and Calm mode collapse the entire tray (Walk Focus + SEL + Badges + Daily Checklist)
    const focusBtn = host.querySelector('[data-st-home-focus-toggle="1"]');
    expect(focusBtn).toBeTruthy();
    focusBtn.click();
    expect(tray.open).toBe(false);
    focusBtn.click();
    expect(tray.open).toBe(true);

    const calmBtn = host.querySelector('[data-st-udl="calm"]');
    expect(calmBtn).toBeTruthy();
    calmBtn.click();
    expect(tray.open).toBe(false);

    // 5. Zero inline SVG style=, M15 & M98 invariants
    tray.querySelectorAll('svg').forEach((s) => {
      expect(s.outerHTML).not.toContain('style=');
    });
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

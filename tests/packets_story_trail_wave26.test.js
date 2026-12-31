import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 26 — Leg 1 (Adaptive Mid-Trail Scaffolding & 26 Custom Badge Emblem SVGs)', () => {
  it('computes supportive, stretch, and balanced adaptive scaffold plans and builds phonics/vocab/math bonus stretch challenges', () => {
    // Supportive via hints+models >= 2
    const supHints = trailEngine.computeAdaptiveScaffoldPlan([
      { hints: 1, models: 0, retries: 0, independent: false, firstTry: true },
      { hints: 0, models: 1, retries: 0, independent: false, firstTry: true },
    ]);
    expect(supHints.mode).toBe('supportive');
    expect(supHints.autoShowVisual).toBe(true);
    expect(supHints.autoShowClues).toBe(true);
    expect(supHints.offerStretch).toBe(false);
    expect(supHints.message).toBe('Visual helpers are ready for you on this stop.');

    // Supportive via retries >= 2 (live record format)
    const supRetries = trailEngine.computeAdaptiveScaffoldPlan([
      { hintUsed: false, modelUsed: false, attempts: 3, firstTry: false },
    ]);
    expect(supRetries.mode).toBe('supportive');
    expect(supRetries.autoShowVisual).toBe(true);

    // Stretch via >= 3 independent first-try trials with 0 hints/models/retries
    const stretchPlan = trailEngine.computeAdaptiveScaffoldPlan([
      { hints: 0, models: 0, retries: 0, independent: true, firstTry: true },
      { hints: 0, models: 0, retries: 0, independent: true, firstTry: true },
      { hints: 0, models: 0, retries: 0, independent: true, firstTry: true },
    ]);
    expect(stretchPlan.mode).toBe('stretch');
    expect(stretchPlan.offerStretch).toBe(true);
    expect(stretchPlan.autoShowVisual).toBe(false);
    expect(stretchPlan.message).toBe('Smooth sailing! Try an optional bonus stretch challenge.');

    // Balanced defaults
    expect(trailEngine.computeAdaptiveScaffoldPlan([]).mode).toBe('balanced');
    expect(trailEngine.computeAdaptiveScaffoldPlan([{ hints: 1, models: 0, retries: 0 }]).mode).toBe('balanced');
    expect(trailEngine.computeAdaptiveScaffoldPlan([{ firstTry: true }, { firstTry: true }]).mode).toBe('balanced');

    // Bonus stretch challenges across phonics, vocab, and math
    const phChal = trailEngine.buildBonusStretchChallenge('phonics', ['ship', 'chip', 'shop']);
    expect(phChal.kind).toBe('phonics-stretch');
    expect(phChal.choices.length).toBe(3);
    expect(phChal.choices).toContain(phChal.target);
    expect(new Set(phChal.choices).size).toBe(3);
    expect(phChal.hint.length).toBeGreaterThan(15);

    const voChal = trailEngine.buildBonusStretchChallenge('vocab', ['habitat', 'observe', 'evidence']);
    expect(voChal.kind).toBe('vocab-stretch');
    expect(voChal.choices.length).toBe(3);
    expect(voChal.choices).toContain(voChal.target);
    expect(new Set(voChal.choices).size).toBe(3);

    const maChal = trailEngine.buildBonusStretchChallenge('math', ['7 + 5', '8 + 4']);
    expect(maChal.kind).toBe('math-stretch');
    expect(maChal.target).toBe('5');
    expect(maChal.choices.length).toBe(3);
    expect(maChal.choices).toContain('5');
    expect(new Set(maChal.choices).size).toBe(3);

    const maMul = trailEngine.buildBonusStretchChallenge('math', ['3 * 4']);
    expect(maMul.target).toBe('4');
    expect(maMul.choices).toContain('4');
  });

  it('renders custom zero-inline-style SVG mini-emblems for all 26 STORY_BADGES IDs with zero speechSynthesis', () => {
    const badges = trailEngine.STORY_BADGES;
    expect(Array.isArray(badges)).toBe(true);
    expect(badges.length).toBe(26);

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = dom.window.document;

    badges.forEach((b) => {
      const svg = trailEngine.buildBadgeEmblemSvg(doc, b.id);
      expect(svg, `Missing emblem SVG for badge ${b.id}`).toBeTruthy();
      expect(svg.tagName.toLowerCase()).toBe('svg');
      expect(svg.getAttribute('class')).toBe('st-badge-emblem');
      expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
      expect(svg.getAttribute('width')).toBe('20');
      expect(svg.getAttribute('height')).toBe('20');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.getAttribute('data-st-badge-emblem')).toBe(b.id);
      expect(svg.children.length).toBeGreaterThanOrEqual(2);
      expect(svg.outerHTML).not.toContain('style=');
    });

    // Prototype & unknown badge fallback
    const fb = trailEngine.buildBadgeEmblemSvg(doc, '__proto__');
    expect(fb.getAttribute('data-st-badge-emblem')).toBe('star-gazer');
    expect(fb.outerHTML).not.toContain('style=');

    // M15 zero speechSynthesis invariant
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });

  it('renders supportive phonics Stop 2 with trial.clueWord cleanly without crashing or leaking target word', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w26-supportive-phonics-stop2',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();

    // Complete Stop 1 with >=2 hints so Stop 2 enters supportive mode
    const run = ctrl.getCurrentRun();
    const s0Len = run.scenes[0].trials.length;
    for (let i = 0; i < s0Len; i++) {
      const hintBtn = host.querySelector('[data-st-action="show-hint"]');
      if (hintBtn && !hintBtn.disabled) hintBtn.click();
      const target = run.scenes[0].trials[i].target;
      const rightBtn = [...host.querySelectorAll('.st-choice')].find(
        (b) => b.getAttribute('data-st-choice') === target
      );
      expect(rightBtn).toBeTruthy();
      rightBtn.click();
      const nextBtn = host.querySelector('[data-st-action="next-trial"]');
      expect(nextBtn).toBeTruthy();
      nextBtn.click();
    }

    // Advance past Stop 2 interlude into Stop 2 active trial (supportive mode)
    const goBtn = host.querySelector('[data-st-action="enter-stop"]');
    if (goBtn) goBtn.click();

    const banner = host.querySelector('.st-adaptive-banner[data-st-adaptive-mode="supportive"]');
    expect(banner).toBeTruthy();
    expect(banner.textContent).toContain('Visual helpers are ready');
    const clueBox = host.querySelector('[data-st-adaptive-clue="1"]');
    if (clueBox) {
      const s1Word = String(run.scenes[1].trials[0].word || '').toLowerCase();
      expect(clueBox.textContent.toLowerCase()).not.toContain(s1Word);
      expect(clueBox.outerHTML).not.toContain('style=');
    }
  });
});

describe('Story Trail Wave 26 — Leg 2 (Collapsible Cottage Home Tray, Focused Home Toggle, Badge Emblems & Solve Burst)', () => {
  it('persists cottage.homeFocused cleanly, toggles <details class="st-cottage-tray"> and collapses in Calm mode, renders badge emblems and zero-inline-style solve burst', () => {
    // 1. Persistence checks for homeFocused (omitted when false)
    const emptyBk = trailEngine.exportCottageBackup({ homeFocused: false });
    expect('homeFocused' in emptyBk.cottage).toBe(false);
    const focusedBk = trailEngine.exportCottageBackup({ homeFocused: true });
    expect(focusedBk.cottage.homeFocused).toBe(true);
    const restored = trailEngine.importCottageBackup(focusedBk);
    expect(restored.ok).toBe(true);
    expect(restored.cottage.homeFocused).toBe(true);

    // 2. Direct SVG unit check for buildSolveBurstSvg
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;

    const burstSvg = trailEngine.buildSolveBurstSvg(doc);
    expect(burstSvg).toBeTruthy();
    expect(burstSvg.tagName.toLowerCase()).toBe('svg');
    expect(burstSvg.getAttribute('class')).toBe('st-solve-burst');
    expect(burstSvg.getAttribute('data-st-solve-burst')).toBe('1');
    expect(burstSvg.getAttribute('aria-hidden')).toBe('true');
    expect(burstSvg.children.length).toBe(4);
    expect(burstSvg.outerHTML).not.toContain('style=');

    // 3. Live Cottage Home mount: tray starts open by default, holds rhythm group & badge emblems
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w26-tray-live',
      },
    });

    const tray = host.querySelector('details.st-cottage-tray[data-st-cottage-tray="1"]');
    expect(tray).toBeTruthy();
    expect(tray.open).toBe(true);
    const summary = tray.querySelector('summary.st-cottage-tray-summary[data-st-cottage-tray-toggle="1"]');
    expect(summary).toBeTruthy();
    expect(summary.textContent).toContain('Check-In, Goal & Badges');
    expect(tray.querySelector('.st-rhythm-group[data-st-rhythm-group="1"]')).toBeTruthy();
    expect(tray.querySelector('.st-badge-progress-strip[data-st-badge-progress="1"]')).toBeTruthy();

    // Custom badge emblems inside .st-badge-milestone-row with zero inline style=
    const milestoneRows = [...tray.querySelectorAll('.st-badge-milestone-row')];
    expect(milestoneRows.length).toBeGreaterThanOrEqual(1);
    milestoneRows.forEach((row) => {
      const emb = row.querySelector('svg.st-badge-emblem[data-st-badge-emblem]');
      expect(emb).toBeTruthy();
      expect(emb.outerHTML).not.toContain('style=');
    });

    // Focused Home toggle collapses tray and persists homeFocused=true
    const focusBtn = host.querySelector('.st-home-focus-btn[data-st-home-focus-toggle="1"]');
    expect(focusBtn).toBeTruthy();
    expect(focusBtn.getAttribute('aria-pressed')).toBe('false');
    focusBtn.click();
    expect(focusBtn.getAttribute('aria-pressed')).toBe('true');
    expect(tray.open).toBe(false);
    expect(trailEngine.loadCottageState(win).homeFocused).toBe(true);

    // Toggling Focused Home back off expands tray again
    focusBtn.click();
    expect(focusBtn.getAttribute('aria-pressed')).toBe('false');
    expect(tray.open).toBe(true);
    expect(trailEngine.loadCottageState(win).homeFocused).toBe(false);

    // Turning on Calm UDL mode collapses the tray automatically
    const calmBtn = host.querySelector('[data-st-udl="calm"]');
    expect(calmBtn).toBeTruthy();
    calmBtn.click();
    expect(tray.open).toBe(false);

    // 4. Solving a trail card renders celebratory .st-solve-burst SVG with zero inline style=
    host.querySelector('[data-st-action="start-trail"]').click();
    const run = trailEngine.createStoryRun({
      subject: 'phonics',
      words: ['ship', 'chip', 'chin', 'shin'],
      seed: 'w26-tray-live',
    });
    const firstTarget = String((run.scenes && run.scenes[0] && run.scenes[0].trials && run.scenes[0].trials[0] && run.scenes[0].trials[0].target) || '').toLowerCase();
    const choiceBtns = [...host.querySelectorAll('.st-choice')];
    const rightBtn = choiceBtns.find((b) => String(b.getAttribute('data-st-choice') || b.textContent || '').trim().toLowerCase() === firstTarget) || choiceBtns[0];
    for (const btn of [rightBtn, ...choiceBtns]) {
      if (host.querySelector('.st-reward-box[data-st-celebrating="1"]')) break;
      if (btn && !btn.disabled) btn.click();
    }
    const solvedBox = host.querySelector('.st-reward-box[data-st-celebrating="1"]');
    expect(solvedBox).toBeTruthy();
    const liveBurst = solvedBox.querySelector('svg.st-solve-burst[data-st-solve-burst="1"]');
    expect(liveBurst).toBeTruthy();
    expect(liveBurst.outerHTML).not.toContain('style=');

    // 5. M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 27 — Leg 1 (Plain-Language Stop Headers, Question Pill, Unified Helper Bar & Keycap Hints)', () => {
  it('returns plain-language Grade 1–5 instructions across all subjects and activity kinds via getPlainStopInstruction', () => {
    expect(trailEngine.getPlainStopInstruction('phonics', '')).toBe('Listen to the word, then pick the matching stone.');
    expect(trailEngine.getPlainStopInstruction('phonics', 'sound_swap')).toBe('Listen to the word. Change one sound.');
    expect(trailEngine.getPlainStopInstruction('phonics', 'missing_letter')).toBe('Listen to the word, then pick the missing spelling.');
    expect(trailEngine.getPlainStopInstruction('phonics', 'pattern_match')).toBe('Listen for the matching sound pattern, then pick the stone.');
    expect(trailEngine.getPlainStopInstruction('phonics', 'plank_build')).toBe('Build the word by matching each sound and spelling.');
    expect(trailEngine.getPlainStopInstruction('vocab', '')).toBe('Pick the word that fits best.');
    expect(trailEngine.getPlainStopInstruction('vocab', 'vocab_build')).toBe('Combine the word parts to build the matching word.');
    expect(trailEngine.getPlainStopInstruction('vocab', 'vocab_context')).toBe('Read the clue carefully and pick the word that fits best.');
    expect(trailEngine.getPlainStopInstruction('math', '')).toBe('Work out the problem, then pick the matching stone.');
    expect(trailEngine.getPlainStopInstruction('math', 'math_clock')).toBe('Read the clock hands, then pick the matching time.');
    expect(trailEngine.getPlainStopInstruction('math', 'math_fraction')).toBe('Compare the equal parts, then pick the matching fraction.');
    expect(trailEngine.getPlainStopInstruction('math', 'math_missing')).toBe('Find the missing number that completes the equation.');
    expect(trailEngine.getPlainStopInstruction('math', 'math_family')).toBe('Pick the equation that belongs in the same fact family.');
    expect(trailEngine.getPlainStopInstruction('math', 'math_bridge')).toBe('Bridge to ten in two smooth steps, then pick the total.');
    expect(trailEngine.getPlainStopInstruction('__proto__', '__proto__')).toBe('Listen to the word, then pick the matching stone.');
  });

  it('renders .st-q-pill, .st-stop-helper-bar, and .st-kbd-hint on active trail stops while preserving button contracts and zero speechSynthesis', () => {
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
        seed: 'w27-stop-ui',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();

    const run = ctrl.getCurrentRun();
    const s0Count = run.scenes[0].trials.length;
    const qPill = host.querySelector('.st-q-pill[data-st-q-pill="1"]');
    expect(qPill).toBeTruthy();
    expect(qPill.textContent).toBe(`Question 1 of ${s0Count}`);
    expect(qPill.outerHTML).not.toContain('style=');

    const helperBar = host.querySelector('.st-stop-helper-bar[data-st-stop-helper-bar="1"]');
    expect(helperBar).toBeTruthy();
    expect(helperBar.querySelector('[data-st-action="show-model"]')).toBeTruthy();
    const hintBtn = helperBar.querySelector('[data-st-action="show-hint"]');
    expect(hintBtn).toBeTruthy();
    const hintKbd = hintBtn.querySelector('kbd.st-kbd-hint[aria-hidden="true"]');
    expect(hintKbd).toBeTruthy();
    expect(hintKbd.textContent).toBe('H');

    // Primary Hear clue keeps exact 'Hear clue' textContent while showing sibling R keycap hint
    const clueBtn = host.querySelector('[data-st-read-clue="1"]');
    expect(clueBtn).toBeTruthy();
    expect(clueBtn.textContent).toBe('Hear clue');
    const allKbds = [...host.querySelectorAll('kbd.st-kbd-hint[aria-hidden="true"]')].map((k) => k.textContent);
    expect(allKbds).toContain('H');
    expect(allKbds).toContain('R');

    // Clicking Need a hint? still sets exact 'Hint shown' textContent
    hintBtn.click();
    expect(hintBtn.textContent).toBe('Hint shown');

    // M15 zero speechSynthesis invariant
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 27 — Leg 2 (Decluttered More Rooms Tray, Status/Controls Divider, Focused Home Calm Mode & Welcome Strip)', () => {
  it('declutters Explore with collapsed More Rooms tray (no duplicate top-level Trail Journal), adds HUD divider, syncs Focused Home data-st-home-focused, and dismisses Welcome Strip persistently', () => {
    // 1. Persistence checks for welcomeDismissed (omitted when false)
    const emptyBk = trailEngine.exportCottageBackup({ welcomeDismissed: false });
    expect('welcomeDismissed' in emptyBk.cottage).toBe(false);
    const dismissedBk = trailEngine.exportCottageBackup({ welcomeDismissed: true });
    expect(dismissedBk.cottage.welcomeDismissed).toBe(true);
    const restored = trailEngine.importCottageBackup(dismissedBk);
    expect(restored.ok).toBe(true);
    expect(restored.cottage.welcomeDismissed).toBe(true);

    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w27-home-clarity',
      },
    });

    const shell = host.querySelector('.st-shell');
    expect(shell).toBeTruthy();

    // 2. Top bar status vs controls divider
    const statusGrp = host.querySelector('[data-st-bar-group="status"]');
    const divider = host.querySelector('.st-bar-divider[aria-hidden="true"]');
    const ctrlGrp = host.querySelector('[data-st-bar-group="controls"]');
    expect(statusGrp).toBeTruthy();
    expect(divider).toBeTruthy();
    expect(ctrlGrp).toBeTruthy();

    // 3. Collapsed More Cottage Rooms tray + zero duplicate top-level Trail Journal pill
    const moreTray = host.querySelector('details.st-more-rooms-tray[data-st-more-rooms="1"]');
    expect(moreTray).toBeTruthy();
    expect(moreTray.open).toBe(false);
    expect(moreTray.querySelector('summary.st-more-rooms-summary[data-st-more-rooms-toggle="1"]')).toBeTruthy();

    // Secondary buttons tucked inside moreTray (still queryable & clickable)
    expect(moreTray.querySelector('[data-st-action="toggle-journal"]')).toBeTruthy();
    expect(moreTray.querySelector('[data-st-action="toggle-album"]')).toBeTruthy();
    expect(moreTray.querySelector('[data-st-action="open-crossovers"]')).toBeTruthy();
    expect(moreTray.querySelector('[data-st-action="open-postcard-studio"]')).toBeTruthy();
    expect(moreTray.querySelector('[data-st-action="open-morph-bench"]')).toBeTruthy();
    expect(moreTray.querySelector('[data-st-action="open-lantern-festival"]')).toBeTruthy();

    // Top-level ctaRow does NOT duplicate Trail Journal (My Trail Journal lives in Explorer Dock)
    const ctaRow = host.querySelector('.st-explore-actions');
    expect(ctaRow.querySelector('[data-st-action="toggle-journal"]')).toBeNull();
    expect(ctaRow.querySelector('[data-st-action="open-word-wall"]')).toBeTruthy();
    expect(ctaRow.querySelector('[data-st-action="bookshelf"]')).toBeTruthy();
    expect(host.querySelector('.st-explore-dock [data-st-open-journal="1"]')).toBeTruthy();

    // 4. Focused Home sets data-st-home-focused="1" on .st-shell and collapses Explore
    expect(shell.getAttribute('data-st-home-focused')).toBe('0');
    const focusBtn = host.querySelector('[data-st-home-focus-toggle="1"]');
    expect(focusBtn).toBeTruthy();
    focusBtn.click();
    expect(shell.getAttribute('data-st-home-focused')).toBe('1');
    expect(host.querySelector('details.st-explore').open).toBe(false);
    focusBtn.click();
    expect(shell.getAttribute('data-st-home-focused')).toBe('0');

    // 5. Dismissible 3-step first-time Welcome Strip
    const welcome = host.querySelector('.st-welcome-strip[data-st-welcome-strip="1"]');
    expect(welcome).toBeTruthy();
    expect(welcome.outerHTML).not.toContain('style=');
    expect(welcome.textContent).toContain('Start today');
    expect(welcome.textContent).toContain('Hear or Hint');
    expect(welcome.textContent).toContain('keepsake');
    const dismissBtn = welcome.querySelector('.st-welcome-dismiss[data-st-dismiss-welcome="1"]');
    expect(dismissBtn).toBeTruthy();
    dismissBtn.click();
    expect(host.querySelector('[data-st-welcome-strip="1"]')).toBeNull();
    expect(trailEngine.loadCottageState(win).welcomeDismissed).toBe(true);

    // 6. M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

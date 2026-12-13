// Nuclear & Radiation Lab — independent accessibility audit with axe-core.
//
// The science suite asserts the numbers are right. This one asserts a student
// who cannot see the screen, or cannot use a mouse, can still get at them.
//
// SCOPE, stated honestly: this runs axe-core against rendered SSR markup with no
// Tailwind stylesheet loaded, so every rule that needs computed style — colour
// contrast above all — would be judging default black-on-transparent rather than
// what a student sees. Those rules are DISABLED here rather than allowed to
// report a meaningless pass; contrast is checked separately, against the literal
// hex values the tool hard-codes, in nuclearlab_contrast_a11y.test.js.

import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import fs2 from 'node:fs';
import { loadTool, renderTool, resetStemLab } from './helpers/nuclear_lab_reference_harness.js';

const SRC = fs2.readFileSync('stem_lab/stem_tool_nuclearlab.js', 'utf8');

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
let axeSource;
let browser;
let axePage;
let host;
const renderedSurfaceCache = new Map();

async function openAxePage() {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  await page.setContent('<!doctype html><html><head><meta charset="utf-8"><title>Nuclear Lab a11y</title></head><body><div id="axe-target"></div></body></html>');
  await page.addScriptTag({ content: axeSource });
  return page;
}

async function ensureAxePage() {
  if (!axePage || axePage.isClosed()) axePage = await openAxePage();
  return axePage;
}

function getRenderedSurface(name, state, ctx) {
  if (!renderedSurfaceCache.has(name)) {
    renderedSurfaceCache.set(name, renderTool('nuclearLab', { _nuclearLab: state }, ctx));
  }
  return renderedSurfaceCache.get(name);
}

beforeAll(async () => {
  axeSource = require(resolve(process.cwd(), 'desktop/web-app/node_modules', 'axe-core')).source;
  resetStemLab();
  loadTool('stem_lab/stem_tool_nuclearlab.js', 'nuclearLab');
  browser = await chromium.launch();
  axePage = await openAxePage();
}, 60000);

afterAll(async () => {
  // On managed Windows runners Chromium exits, but Playwright's close promise
  // can remain pending after the process is gone (see allosheet_companion_a11y.test.js).
  // Give browser.close() a short bounded grace window so cleanup completes cleanly
  // without ever failing the suite on runner-specific transport delays.
  const closingBrowser = browser;
  axePage = null;
  browser = null;
  if (!closingBrowser) return;
  let timer = null;
  try {
    await Promise.race([
      closingBrowser.close().catch(() => {}),
      new Promise((resolve) => {
        timer = setTimeout(resolve, 3000);
        timer.unref?.();
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}, 15000);

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
});

afterEach(() => {
  host?.remove();
  host = null;
});

const DISABLED = {
  'color-contrast': { enabled: false },
  region: { enabled: false },
  'page-has-heading-one': { enabled: false },
  'landmark-one-main': { enabled: false },
  'html-has-lang': { enabled: false },
};

// Every section renders at once, so the states below vary what is EXPANDED or
// computed rather than which panel is showing.
const SURFACES = [
  ['first load, nothing touched', {}],
  ['light theme', {}, { theme: 'light' }],
  ['decay curve mid-run', { isoId: 'cs137', halves: 3.25 }],
  ['carbon date revealed', { c14Frac: 12, datedOnce: true }],
  ['chain step open', { chainPick: 6, chainSeen: ['U-238', 'Rn-222'] }],
  ['enrichment level open', { enrPick: 5 }],
  ['shielding — neutron through lead', { radId: 'neutron', shieldId: 'lead', thick: 12 }],
  ['criticality supercritical', { rods: 10 }],
  ['binding reaction open', { bePick: 'dt' }],
  ['weighting — alpha to lung', { wrId: 'alpha', wtId: 'lung', absorbedMGy: 4.5 }],
  ['weighting — whole body', { wrId: 'gamma', wtId: 'whole', absorbedMGy: 1 }],
  ['biohalf — caesium', { bioId: 'cs137', bioSeen: ['cs137'] }],
  ['biohalf — plutonium', { bioId: 'pu239' }],
  ['annual dose estimated', { dsAlt: 1200, dsFlights: 40, dsRadon: 'high', dsScans: { ctAbdo: 2 }, doseEstimated: true }],
  ['dose ladder row open', { dosePick: 7 }],
  ['detector — no counts yet', { cdSrc: 'cs137', cdDist: 10, cdTime: 10 }],
  ['detector — detected, precise', {
    cdSrc: 'cs137', cdDist: 5, cdTime: 600,
    cdRuns: [{ g: 4200, b: 250, t: 600, d: 5, s: 'cs137' }, { g: 4180, b: 262, t: 600, d: 5, s: 'cs137' }],
  }],
  ['detector — below detection limit', { cdSrc: 'kcl', cdDist: 40, cdTime: 10, cdRuns: [{ g: 5, b: 4, t: 10, d: 40, s: 'kcl' }] }],
  ['detector — background only, negative net', { cdSrc: 'none', cdTime: 30, cdRuns: [{ g: 10, b: 14, t: 30, d: 10, s: 'none' }] }],
  ['accident open', { incPick: 'chernobyl', incidentsRead: ['chernobyl'] }],
  ['reactor design open', { reactorPick: 'smr', reactorsSeen: ['smr'] }],
  ['station blackout start', { rxScenario: 'blackout' }],
  ['waste card open', { wastePick: 4, wasteSeen: ['How much there is'] }],
  ['topic index filtered', { nkQuery: 'radon', nkGroup: 'radiation' }],
  // jsdom reports a 1024 px viewport, so the index defaults to OPEN in every
  // surface above and the collapsed state went unaudited — including whether
  // the toggle's aria-controls still resolves once the body is gone.
  ['index collapsed', { nkOpen: false }],
  ['index collapsed, on a route', { nkOpen: false, nkPath: 'safe' }],
  ['index open, on a route', {
    nkOpen: true,
    nkPath: 'me',
    nkRouteSeen: { me: ['weighting', 'biohalf'] },
  }],
  ['topic index empty result', { nkQuery: 'zzzz' }],
  ['evidence challenge feedback', {
    evidenceIndex: 0,
    evidenceChoices: { 'reactor-bomb': 'supported' },
    evidenceChecked: { 'reactor-bomb': true },
  }],
  ['evidence challenge complete', {
    nkPath: 'know',
    nkRouteSeen: { know: ['detect', 'dating', 'chain', 'evidence'] },
    pathsCompleted: ['know'],
    evidenceIndex: 4,
    evidenceChoices: { 'short-count': 'uncertain' },
    evidenceChecked: { 'short-count': true },
    evidenceMastered: ['short-count'],
    nkReflections: {
      know: {
        confidence: 'growing',
        idea: 'A measurement needs both a value and an uncertainty.',
        question: 'How much counting time is enough?',
      },
    },
  }],
  ['chart data tables open', {
    nkShowChartData: true,
    isoId: 'cs137', halves: 3,
    bioId: 'cs137',
    cdSrc: 'cs137', cdDist: 12.5, cdTime: 600,
    cdRuns: [{ g: 4200, b: 250, t: 600, d: 5, s: 'cs137' }],
    ptSrc: 'cs137', ptDist: 2.5, ptShield: 'lead', ptThick: 1,
    shRate: 2, shPlume: 8, shEvac: 4, shPlace: 'masonry',
  }],
];

// Reusing one headless Chromium page with axe-core injected once avoids
// spinning up 30 separate jsdom VM contexts and re-evaluating axe-core 30 times
// (which previously took ~7-15s per surface and timed out under CI load).
// After each scan we clear #axe-target, and if a scan ever exceeds the budget
// we recycle the page so no stale axe lock can cascade into later surfaces.
const AXE_SCAN_BUDGET_MS = 30000;

async function runAxeGuarded(markup) {
  const page = await ensureAxePage();
  let timer = null;
  let timedOut = false;
  try {
    return await Promise.race([
      page.evaluate(async ({ html, disabled }) => {
        const target = document.getElementById('axe-target');
        target.innerHTML = html;
        try {
          return await window.axe.run(target, { rules: disabled, resultTypes: ['violations'] });
        } finally {
          target.innerHTML = '';
        }
      }, { html: markup, disabled: DISABLED }),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          timedOut = true;
          reject(new Error(
            'axe.run exceeded ' + AXE_SCAN_BUDGET_MS + 'ms on this surface. '
            + 'Inspect this surface before increasing the scan budget.'
          ));
        }, AXE_SCAN_BUDGET_MS);
      }),
    ]);
  } catch (err) {
    if (timedOut && axePage === page) {
      axePage = null;
      page.close().catch(() => {});
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function auditState(name, state, ctx) {
  const results = await runAxeGuarded(getRenderedSurface(name, state, ctx));
  return results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.slice(0, 3).map((n) => n.html.slice(0, 180)),
  }));
}

function report(violations) {
  if (!violations.length) return '';
  return '\n' + violations.map((v) =>
    `  [${v.impact}] ${v.id}: ${v.help}\n` + v.nodes.map((n) => `      ${n}`).join('\n')
  ).join('\n');
}

describe('nuclearLab — axe scan isolation', () => {
  it('detects planted violations and audits the next window independently', async () => {
    const broken = await runAxeGuarded('<button></button><img src="fixture.png">');
    expect(broken.violations.map((violation) => violation.id))
      .toEqual(expect.arrayContaining(['button-name', 'image-alt']));
    const repaired = await runAxeGuarded('<button>Measure</button><img src="fixture.png" alt="Decay curve">');
    expect(repaired.violations).toEqual([]);
  });
});

describe('nuclearLab — axe audit of every reachable surface', () => {
  for (const [name, state, ctx] of SURFACES) {
    it(name + ' has no axe violations', async () => {
      const violations = await auditState(name, state, ctx);
      expect(violations, name + report(violations)).toEqual([]);
    // Allow concurrent test files some headroom above the bounded scan.
    }, 60000);
  }
});

describe('nuclearLab — checks axe cannot make for us', () => {
  // Run the three 30-surface DOM sweeps inside the already-open Chromium page
  // rather than reparsing 1,227-element markup 90 times in jsdom (~31s -> <1s).
  it('every focusable element has an accessible name', async () => {
    const surfaces = SURFACES.map(([name, state, ctx]) => [name, getRenderedSurface(name, state, ctx)]);
    const page = await ensureAxePage();
    const unnamed = await page.evaluate((entries) => {
      const target = document.getElementById('axe-target');
      const issues = [];
      try {
        for (const [name, html] of entries) {
          target.innerHTML = html;
          const labelFor = new Set([...target.querySelectorAll('label[for]')].map((l) => l.getAttribute('for')));
          const focusables = target.querySelectorAll('button, [tabindex="0"], input, select, textarea, a[href]');
          for (const el of focusables) {
            const labelled = el.id && labelFor.has(el.id);
            const named = el.getAttribute('aria-label')
              || el.getAttribute('aria-labelledby')
              || el.getAttribute('title')
              || (el.textContent || '').trim()
              || labelled;
            if (!named) issues.push(`${name}: unnamed ${el.tagName} — ${el.outerHTML.slice(0, 140)}`);
          }
        }
      } finally {
        target.innerHTML = '';
      }
      return issues;
    }, surfaces);
    expect(unnamed, unnamed.join('\n')).toEqual([]);
  }, 30000);

  it('no id is emitted twice on any surface', async () => {
    const surfaces = SURFACES.map(([name, state, ctx]) => [name, getRenderedSurface(name, state, ctx)]);
    const page = await ensureAxePage();
    const dupesBySurface = await page.evaluate((entries) => {
      const target = document.getElementById('axe-target');
      const issues = [];
      try {
        for (const [name, html] of entries) {
          target.innerHTML = html;
          const seen = new Set();
          const dupes = [];
          for (const el of target.querySelectorAll('[id]')) {
            if (seen.has(el.id)) dupes.push(el.id);
            else seen.add(el.id);
          }
          if (dupes.length) issues.push(`${name}: duplicate ids ${dupes.join(', ')}`);
        }
      } finally {
        target.innerHTML = '';
      }
      return issues;
    }, surfaces);
    expect(dupesBySurface, dupesBySurface.join('\n')).toEqual([]);
  }, 30000);

  // Seventeen sections used to share exactly one heading element between them
  // (the tool title), so heading navigation — the primary way a screen reader
  // user moves around a long page — found nothing at all.
  it('gives every section a real heading, in a valid order', () => {
    host.innerHTML = renderTool('nuclearLab', {});
    const levels = [...host.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((el) => +el.tagName[1]);
    expect(levels.length, 'sections without heading elements').toBeGreaterThanOrEqual(17);
    expect(levels[0], 'the tool title should be the first heading').toBe(3);
    // No level may be skipped on the way down.
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] - levels[i - 1], `heading jumped from h${levels[i - 1]} to h${levels[i]}`).toBeLessThanOrEqual(1);
    }
    // And a heading must have text — a styled empty element helps nobody.
    for (const el of host.querySelectorAll('h1,h2,h3,h4,h5,h6')) {
      expect((el.textContent || '').trim().length, 'empty heading').toBeGreaterThan(2);
    }
  });

  // Jumping used to scroll the viewport and leave focus behind on the index,
  // so the next Tab went to the next index button and the section a keyboard
  // user asked for stayed out of reach.
  it('makes every jump target focusable so focus can follow the scroll', () => {
    host.innerHTML = renderTool('nuclearLab', {});
    const targets = [...host.querySelectorAll('[data-nk-sec]')];
    expect(targets.length).toBeGreaterThanOrEqual(17);
    for (const t of targets) {
      expect(t.getAttribute('tabindex'), `${t.id} cannot receive focus`).toBe('-1');
    }
    // -1, never 0: these are scroll destinations, not tab stops. Putting 17
    // panels into the tab order would bury every control inside them.
    expect(host.querySelectorAll('[data-nk-sec][tabindex="0"]').length).toBe(0);
  });

  it('names every focus destination without adding redundant all-topic landmarks', () => {
    const surfaces = [
      [{}, null],
      [{ nkPath: 'know' }, 'region'],
    ];
    for (const [state, role] of surfaces) {
      host.innerHTML = renderTool('nuclearLab', { _nuclearLab: state });
      const targets = [...host.querySelectorAll('[data-nk-sec]')];
      expect(targets.length).toBeGreaterThan(3);
      for (const target of targets) {
        const headingId = target.getAttribute('aria-labelledby');
        const heading = headingId && document.getElementById(headingId);
        expect(target.getAttribute('role'), target.id + ' has the wrong navigation role').toBe(role);
        expect(headingId, target.id + ' has no accessible name').toBeTruthy();
        expect(heading && heading.tagName, target.id + ' is not named by a heading').toBe('H4');
        expect((heading.textContent || '').trim().length).toBeGreaterThan(2);
      }
    }
  });

  // A panel that is both announced by hand and wrapped in a live region gets
  // read out twice.
  it('never puts a live region around content it also announces by hand', () => {
    host.innerHTML = renderTool('nuclearLab', {
      _nuclearLab: {
        datedOnce: true, c14Frac: 25,
        cdSrc: 'cs137', cdRuns: [{ g: 900, b: 250, t: 600, d: 5, s: 'cs137' }],
      },
    });
    const live = [...host.querySelectorAll('[role="status"], [aria-live]')];
    for (const el of live) {
      const txt = (el.textContent || '').trim();
      expect(txt.slice(0, 30), 'a live region duplicates the detector announcement')
        .not.toMatch(/^With the source/);
      expect(txt.slice(0, 40), 'a live region duplicates the dating announcement')
        .not.toMatch(/years old/);
    }
  });

  // Six canvases carry real quantitative content. A canvas with no accessible
  // name is a hole in the page for anyone not looking at it, and these are the
  // places the tool makes its arguments.
  it('every canvas states its content in words', async () => {
    const surfaces = SURFACES.map(([name, state, ctx]) => [name, getRenderedSurface(name, state, ctx)]);
    const page = await ensureAxePage();
    const canvasIssues = await page.evaluate((entries) => {
      const target = document.getElementById('axe-target');
      const issues = [];
      try {
        for (const [name, html] of entries) {
          target.innerHTML = html;
          for (const c of target.querySelectorAll('canvas')) {
            const label = c.getAttribute('aria-label') || '';
            if (c.getAttribute('role') !== 'img') issues.push(`${name}: canvas without role=img`);
            if (label.length <= 40) issues.push(`${name}: canvas label too thin — "${label}"`);
            if (/NaN|Infinity|undefined/.test(label)) issues.push(`${name}: canvas label leaks a bad number — "${label}"`);
          }
        }
      } finally {
        target.innerHTML = '';
      }
      return issues;
    }, surfaces);
    expect(canvasIssues, canvasIssues.join('\n')).toEqual([]);
  }, 30000);

  it('exposes reactor telemetry and objective progress as semantic text linked from the canvas', () => {
    host.innerHTML = renderTool('nuclearLab', {});
    const readings = host.querySelector('#rx-live-readings');
    expect(readings, 'semantic reactor readings are missing').toBeTruthy();
    expect(readings.tagName).toBe('DL');
    expect(readings.getAttribute('aria-label')).toBe('Live reactor readings');
    const metricGroups = [...readings.children];
    expect(metricGroups).toHaveLength(5);
    for (const group of metricGroups) {
      expect(group.tagName, 'each telemetry metric should use a div grouping inside the description list').toBe('DIV');
      const termsAndDescriptions = [...group.children].map((node) => node.tagName);
      expect(termsAndDescriptions[0], 'a telemetry group should begin with its term').toBe('DT');
      expect(termsAndDescriptions.filter((tag) => tag === 'DD').length).toBeGreaterThanOrEqual(1);
      expect(
        termsAndDescriptions.every((tag) => tag === 'DT' || tag === 'DD'),
        'telemetry groups may contain only dt/dd children',
      ).toBe(true);
    }
    for (const id of ['rx-live-power', 'rx-live-temperature', 'rx-live-reactivity', 'rx-live-xenon', 'rx-live-state']) {
      const output = readings.querySelector('#' + id);
      expect(output, id + ' is missing').toBeTruthy();
      expect(output.tagName).toBe('OUTPUT');
      expect((output.textContent || '').trim(), id + ' is empty').not.toBe('');
    }
    const canvas = host.querySelector('canvas[aria-label^="Reactor control panel"]');
    expect(canvas, 'reactor canvas is missing').toBeTruthy();
    expect(canvas.getAttribute('aria-describedby').split(/\s+/))
      .toEqual(expect.arrayContaining(['rx-live-readings', 'rx-objective-progress']));

    const objective = host.querySelector('#rx-objective-progress');
    expect(objective, 'reactor objective progress is missing').toBeTruthy();
    expect(objective.getAttribute('role')).toBe('group');
    expect(objective.getAttribute('aria-labelledby')).toBe('rx-objective-heading');
    expect((objective.querySelector('#rx-objective-step').textContent || '').trim()).not.toBe('');
    expect((objective.querySelector('#rx-objective-detail').textContent || '').trim()).not.toBe('');
    expect(objective.querySelector('[aria-live]'), 'continuous objective timer is a live region').toBeNull();
    const meter = objective.querySelector('progress');
    expect(meter, 'native objective progress is missing').toBeTruthy();
    expect(meter.getAttribute('aria-labelledby')).toBe('rx-objective-step');
    expect(meter.getAttribute('aria-describedby')).toBe('rx-objective-detail');
    expect(Number(meter.getAttribute('max'))).toBeGreaterThan(0);
    expect(Number(meter.getAttribute('value'))).toBeGreaterThanOrEqual(0);
    expect((meter.getAttribute('aria-valuetext') || '').trim()).not.toBe('');

    const statusSummary = host.querySelector('#rx-status-summary');
    expect(statusSummary, 'on-demand reactor status summary is missing').toBeTruthy();
    expect(statusSummary.hidden, 'status summary should stay hidden until requested').toBe(true);
    expect(statusSummary.getAttribute('role')).toBeNull();
    expect(statusSummary.getAttribute('aria-live')).toBeNull();
  });

  it('renders reactor details as a disclosure with content outside the button', () => {
    host.innerHTML = renderTool('nuclearLab', {
      _nuclearLab: { reactorPick: 'smr', reactorsSeen: ['smr'] },
    });
    const button = host.querySelector('button[aria-controls="nk-reactor-smr-body"]');
    expect(button, 'open SMR disclosure button is missing').toBeTruthy();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.hasAttribute('aria-pressed')).toBe(false);
    const bodyId = button.getAttribute('aria-controls');
    expect(bodyId).toBeTruthy();
    const body = host.querySelector('#' + bodyId);
    expect(body, 'disclosure body is missing').toBeTruthy();
    expect(button.contains(body), 'revealed prose is still swallowed by the button').toBe(false);
    expect(body.textContent).toMatch(/Safety:|The catch:/);
  });
});

// ── The collapsible index ──────────────────────────────────────────────────
// Measured on a 390 px phone, the expanded index took 48% of the viewport
// before the question routes were added and 55% after — half the screen,
// permanently, for navigation. It now folds: closed by default on a narrow
// viewport, closed automatically once a jump has been used, and always one tap
// from open.
describe('nuclearLab — the index folds without stranding anyone', () => {
  it('keeps the toggle and the search reachable while collapsed', () => {
    host.innerHTML = renderTool('nuclearLab', { _nuclearLab: { nkOpen: false } });
    const toggle = host.querySelector('[aria-controls], [aria-expanded]');
    expect(toggle, 'no disclosure control on the index').toBeTruthy();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(host.querySelector('#nk-index-body'), 'body still rendered while collapsed').toBeNull();
    // Search stays in the header row, so it survives the fold.
    expect(host.querySelector('#nk-topic-search'), 'search vanished with the body').toBeTruthy();
  });

  it('does not point aria-controls at an element that is not there', () => {
    const closed = renderTool('nuclearLab', { _nuclearLab: { nkOpen: false } });
    expect(closed).not.toContain('aria-controls="nk-index-body"');
    const open = renderTool('nuclearLab', { _nuclearLab: { nkOpen: true } });
    expect(open).toContain('aria-controls="nk-index-body"');
    expect(open).toContain('id="nk-index-body"');
  });

  it('names the active route in the collapsed header, so state is never hidden', () => {
    host.innerHTML = renderTool('nuclearLab', { _nuclearLab: { nkOpen: false, nkPath: 'safe' } });
    expect(host.textContent).toContain('Is nuclear power safe?');
    const toggle = host.querySelector('[aria-expanded]');
    expect(toggle.getAttribute('aria-label')).toMatch(/currently following the route/i);
  });

  it('folds itself once a jump has been used', () => {
    // The behaviour, asserted at the source: nkGoTo closes the index. Testing
    // it through a click would need a live root; this pins the intent.
    const start = SRC.indexOf('function nkGoTo');
    expect(start, 'nkGoTo not found').toBeGreaterThan(-1);
    const end = SRC.indexOf('function nkReviewTopic', start);
    expect(end, 'nkGoTo end not found').toBeGreaterThan(start);
    const body = SRC.slice(start, end);
    expect(body).toMatch(/nkPendingTargetRef\.current = s/);
    expect(body).toMatch(/nkOpen: false/);
  });

  it('still renders every section while the index is collapsed', () => {
    // Folding is navigation only. Nothing may become unreachable by scrolling.
    // No route here: a route is separately allowed to narrow the document to
    // its own steps, and the original fixture set one, so this was really
    // asserting that a route shows everything — which stopped being true when
    // routes became progressive disclosure. Folding alone must hide nothing.
    const html = renderTool('nuclearLab', { _nuclearLab: { nkOpen: false } });
    const ids = [...SRC.matchAll(/\{ id: '([a-z0-9]+)', grp: '[a-z]+', icon:/g)].map((m) => m[1]);
    for (const id of ids) expect(html, id + ' unreachable').toContain('id="nksec-' + id + '"');
  });

  it('still renders the route steps while the index is collapsed', () => {
    // The same guarantee inside a route: folding must not cost the reader the
    // steps the route is made of.
    const html = renderTool('nuclearLab', { _nuclearLab: { nkOpen: false, nkPath: 'know' } });
    for (const id of ['detect', 'dating', 'chain', 'evidence']) {
      expect(html, id + ' unreachable while folded').toContain('id="nksec-' + id + '"');
    }
  });
});

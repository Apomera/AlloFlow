// Real-browser WCAG A/AA, 320 px reflow, text spacing and target-size checks
// for the stage-C Area & Perimeter Lab surfaces: the "Start here" path, the
// grade-range teacher panel, the ruler marker for the circle roll, the new
// unit pictures (hectare blocks, acre strip) and the new hint ladders.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chromium } from 'playwright';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { axeSource, measureStemReflow, mountStemTool } from './helpers/stem_browser_shell.js';
import { auditTextSpacingReflow } from './helpers/stem_wcag_browser_checks.js';

const FILE = 'stem_lab/stem_tool_areaperimeter.js';
const ID = 'areaPerimeter';

const measuring = () => ({ mode: 'circles', circleClaim: 'same', circleObject: 'cup', circleRolled: { cup: true }, circleRead: { cup: { marker: 12.5, typed: '9', tries: 2, verdict: 'read_diameter', hint: 3 } } });
function irregularRevealed(P) {
  const blob = P.generateBlob(2, 31);
  const marks = {};
  for (const c of blob.cells) if (c.cover >= 0.97) marks[c.key] = 'full'; else if (c.cover >= 0.03) marks[c.key] = 'half';
  const own = P.blobMarkCounts(blob, marks);
  return { mode: 'irregular', blobLevel: 2, blobSeed: 31, blobMarks: { sig: blob.sig, marks }, blobEstimate: { sig: blob.sig, text: String(own.estimate) }, blobCheck: { sig: blob.sig, value: own.estimate, done: true, revealed: true }, blobAttempt: { sig: blob.sig, tries: 2, hint: 3 } };
}
function haDrill(P) {
  let seed = 1;
  while (seed < 500 && P.generateConversion(2, seed).pair !== 'ha_m') seed += 1;
  const p = P.generateConversion(2, seed);
  return { mode: 'units', unitLevel: 2, unitPair: 'ha_m', unitPredictChecked: { ha_m: 100 }, drills: { units: { seed, level: 2, sig: p.sig, answer: '1', attempts: 1, hintStep: 3, feedback: { sig: p.sig, kind: 'mistake', mistake: 'linear_factor', tries: 1 } } } };
}

const CASES = [
  { name: 'grade 3 path and tabs', state: () => ({ mode: 'explore', revealedBest: 20 }), overrides: { gradeLevel: '3rd Grade' } },
  { name: 'grade 6-7 path dark', state: () => ({ mode: 'challenge', circleAwarded: { claim: true } }), overrides: { gradeLevel: '7th Grade', isDark: true } },
  { name: 'grade 4-5 path contrast', state: () => ({ mode: 'units' }), overrides: { isContrast: true } },
  { name: 'teacher panel with grade range and old level note', state: () => ({ mode: 'units', teacherLevel: 2, teacherRange: { min: 4, max: 7 }, mistakeCounts: { read_diameter: 1, two_sides: 2 } }), overrides: { isTeacherMode: true }, openDetails: true },
  { name: 'circle ruler marker with reading feedback and hints', state: measuring },
  { name: 'circle ruler marker dark', state: measuring, overrides: { isDark: true } },
  { name: 'circle ruler marker contrast', state: measuring, overrides: { isContrast: true } },
  { name: 'acre strip picture dark', state: () => ({ mode: 'units', unitPair: 'acre_ft', unitPredictChecked: { acre_ft: 726 } }), overrides: { isDark: true } },
  { name: 'hectare drill with picture and hints', state: haDrill },
  { name: 'irregular shape revealed with hints', state: irregularRevealed },
  { name: 'mission with hint ladder', state: () => ({ mode: 'missions', missionLevel: 2, missions: { garden: { seed: 63, level: 2, sig: 'x', hint: 3 } } }) },
];

describe('Area & Perimeter Lab stage C in a real browser', () => {
  let browser;
  beforeAll(async () => { browser = await chromium.launch({ headless: true }); });
  afterAll(async () => { if (browser) await browser.close(); }, 30000);

  for (const testCase of CASES) {
    it(testCase.name + ' passes WCAG A/AA, 320px reflow, text spacing and 24px targets', async () => {
      resetStemLab();
      document.head.querySelectorAll('style').forEach((style) => style.remove());
      loadTool(FILE, ID);
      const P = window.AreaPerimeterPure;
      const raw = testCase.state(P);
      // The mission case needs its real signature to show the hints.
      if (raw.missions && raw.missions.garden && raw.missions.garden.sig === 'x') raw.missions.garden.sig = P.generateGardenMission(2, 63).sig;
      const page = await browser.newPage({ viewport: { width: 320, height: 760 } });
      const html = await mountStemTool(page, { file: FILE, id: ID, state: { _areaPerimeter: raw }, overrides: testCase.overrides });
      expect(html).not.toMatch(/undefined|NaN|\[object Object\]/);
      if (testCase.openDetails) await page.locator('#tool-root details').evaluateAll(nodes => nodes.forEach(d => { d.open = true; }));
      await page.addScriptTag({ content: axeSource });
      const audit = await page.evaluate(async () => axe.run('#tool-root', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
      expect(audit.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => ({ target: n.target, data: n.any && n.any[0] && n.any[0].data })) }))).toEqual([]);
      const reflow = await measureStemReflow(page);
      expect(reflow.scrollWidth).toBeLessThanOrEqual(reflow.clientWidth);
      const spacing = await auditTextSpacingReflow(page);
      expect(spacing.scrollWidth, JSON.stringify(spacing.offenders)).toBeLessThanOrEqual(spacing.clientWidth);
      const small = await page.evaluate(() => [...document.querySelectorAll('#tool-root button, #tool-root input, #tool-root select, #tool-root [role="button"], #tool-root [role="slider"]')]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => { const b = el.getBoundingClientRect(); return { el: el.outerHTML.slice(0, 80), w: b.width, h: b.height }; })
        .filter((b) => b.w < 24 || b.h < 24));
      expect(small).toEqual([]);
      if (testCase.state === measuring) {
        const marker = page.locator('#tool-root [data-ap-marker]');
        const track = page.locator('#tool-root [data-ap-ruler-hit]');
        expect((await track.boundingBox()).height).toBeGreaterThanOrEqual(24);
        for (const [key, edge] of [['Home', 'min'], ['End', 'max']]) {
          await marker.press(key);
          expect(await marker.getAttribute('aria-valuenow')).toBe(await marker.getAttribute('aria-value' + edge));
          const pad = await marker.boundingBox();
          const hit = await track.boundingBox();
          expect(pad.x).toBeGreaterThanOrEqual(hit.x - 0.5);
          expect(pad.x + pad.width).toBeLessThanOrEqual(hit.x + hit.width + 0.5);
        }
      }
      await page.close();
    }, 30000);
  }
});

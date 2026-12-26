// Angle Explorer deep rebuild (2026-11-03): the NEW surfaces (protractor read /
// draw / compare, puzzles at every level, benchmark estimate, teacher panel) in
// a real browser: axe WCAG 2.2 A/AA, 320px reflow and text spacing, light and
// dark, using the same React host and theme effects as the app.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chromium } from 'playwright';
import { axeSource, measureStemReflow, mountStemTool } from './helpers/stem_browser_shell.js';
import { auditTextSpacingReflow } from './helpers/stem_wcag_browser_checks.js';

const FILE = 'stem_lab/stem_tool_angles.js';

const P = (patch) => ({ protractor: patch });
const BASE_CASES = [
  ['protractor read', P({ activeTab: 'protractor', mMode: 'read' })],
  ['protractor read result', P({ activeTab: 'protractor', mMode: 'read', mResult: { code: 'wrong_scale' }, mTries: 1 })],
  ['protractor draw', P({ activeTab: 'protractor', mMode: 'draw' })],
  ['protractor compare', P({ activeTab: 'protractor', mMode: 'compare' })],
  ['puzzles grade 4', P({ activeTab: 'puzzles', level: 'g4' })],
  ['puzzles transversal', P({ activeTab: 'puzzles', level: 'g8', pz: { kind: 'trans', alpha: 60, given: { i: 0, p: 0 }, ask: { i: 1, p: 2 }, rel: 'alt_exterior', a: 60, answer: 60, id: 'trans:60:0012' }, pzHint: 2 })],
  ['puzzles triangle with reason step', P({ activeTab: 'puzzles', level: 'g57', pz: { kind: 'tri', angles: [50, 60, 70], which: 2, answer: 70, id: 'tri:50-60-70:2' }, pzResult: { code: 'ok', ok: true }, pzTries: 1 })],
  ['challenges benchmark estimate', P({ activeTab: 'challenges', estimateActive: true, estimateTarget: 100, estimateBase: 30 })],
  ['explore estimate', P({ activeTab: 'explore', estimateActive: true, estimateTarget: 100 })],
];
const CASES = [];
for (const [name, state] of BASE_CASES) {
  CASES.push({ name, state, overrides: {} });
  CASES.push({ name: name + ' (dark)', state, overrides: { isDark: true } });
}
CASES.push({ name: 'teacher panel', state: P({ activeTab: 'protractor', misTally: { wrong_scale: 2, ray_length: 1 }, missedLog: [{ kind: 'read', code: 'wrong_scale', item: '62°', ts: 1 }] }), overrides: { isTeacherMode: true } });

describe('Angle Explorer new surfaces pass WCAG in a real browser', () => {
  let browser;
  beforeAll(async () => { browser = await chromium.launch({ headless: true }); });
  afterAll(async () => { if (browser) await browser.close(); }, 30000);

  for (const testCase of CASES) {
    it(testCase.name, async () => {
      const page = await browser.newPage({ viewport: { width: 320, height: 760 } });
      await mountStemTool(page, { ...testCase, id: 'protractor', file: FILE, candidate: process.env.ANGLES_DEEP_SRC });
      await page.addScriptTag({ content: axeSource });
      const audit = await page.evaluate(async () => axe.run('#tool-root', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
      const violations = audit.violations.map((v) => ({ id: v.id, nodes: v.nodes.slice(0, 4).map((n) => ({ target: n.target, html: n.html.slice(0, 160), data: n.any && n.any[0] && n.any[0].data && n.any[0].data.contrastRatio ? [n.any[0].data.fgColor, n.any[0].data.bgColor, n.any[0].data.contrastRatio] : undefined })) }));
      const reflow = await measureStemReflow(page);
      const spacing = await auditTextSpacingReflow(page);
      expect.soft(violations).toEqual([]);
      expect.soft(reflow.scrollWidth).toBeLessThanOrEqual(reflow.clientWidth);
      expect.soft(spacing.scrollWidth, JSON.stringify(spacing.offenders || []).slice(0, 800)).toBeLessThanOrEqual(spacing.clientWidth);
      await page.close();
    }, 30000);
  }
});

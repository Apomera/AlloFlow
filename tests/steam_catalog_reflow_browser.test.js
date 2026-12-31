import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createRequire } from 'node:module';
import { mountStemTool, measureStemReflow } from './helpers/stem_browser_shell.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const REFLOW_TOOLS = [
  { id: 'printLab', file: 'stem_lab/stem_tool_printlab.js' },
  { id: 'oratory', file: 'stem_lab/stem_tool_oratory.js' },
  { id: 'diagnosisEligibility', file: 'stem_lab/stem_tool_eligibility.js' },
  { id: 'bakingScience', file: 'stem_lab/stem_tool_bakingscience.js' },
  { id: 'parentingLab', file: 'stem_lab/stem_tool_parentinglab.js' },
  { id: 'sourcebook', file: 'stem_lab/stem_tool_sourcebook.js' },
  { id: 'worldBuilder', file: 'stem_lab/stem_tool_worldbuilder.js' },
  { id: 'zoomGallery', file: 'stem_lab/stem_tool_zoomgallery.js' },
  { id: 'a11yAuditor', file: 'stem_lab/stem_tool_a11yauditor.js' },
  { id: 'economicsLab', file: 'stem_lab/stem_tool_economicslab.js' },
  { id: 'base10', file: 'stem_lab/stem_tool_manipulatives.js' },
  { id: 'alloBotSage', file: 'stem_lab/stem_tool_allobotsage.js' },
];

let browser;

describe('STEAM catalog-wide WCAG 1.4.10 & 1.4.12 reflow verification (12 tools at 390px and 320px @ 200% text spacing)', () => {
  beforeAll(async () => {
    browser = await chromium.launch({ headless: true });
  }, 30000);

  afterAll(async () => {
    if (browser) await browser.close();
  });

  for (const t of REFLOW_TOOLS) {
    it(`${t.id}: zero horizontal overflow at 390px and 320px @ 200% zoom + text spacing, zero page errors`, async () => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      try {
        await mountStemTool(page, { id: t.id, file: t.file, state: {} });
        await page.waitForTimeout(160);
        const ref390 = await measureStemReflow(page);
        expect(ref390.scrollWidth, `${t.id} 390px overflow`).toBeLessThanOrEqual(ref390.clientWidth + 1);

        await page.setViewportSize({ width: 320, height: 780 });
        await page.addStyleTag({
          content: 'html { font-size: 200% !important } body, button, input, select, p, div { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }'
        });
        await page.waitForTimeout(140);
        const ref320 = await measureStemReflow(page);
        expect(ref320.scrollWidth, `${t.id} 320px @ 200% overflow`).toBeLessThanOrEqual(ref320.clientWidth + 1);
        expect(errors).toEqual([]);
      } finally {
        await page.close();
      }
    }, 45000);
  }
});

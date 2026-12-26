import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chromium } from 'playwright';
import { mountStemTool } from './helpers/stem_browser_shell.js';

// axe can mark text over a gradient as incomplete. Sample the rendered
// background with just the glyphs hidden so the real card and theme remain.
async function paintedContrast(locator) {
  const { ink, style } = await locator.evaluate(async element => {
    await Promise.all(element.getAnimations().filter(a => a.effect?.getComputedTiming().endTime < 1000)
      .map(a => a.finished.catch(() => null)));
    const css = getComputedStyle(element);
    const rgb = (css.webkitTextFillColor || css.color).match(/[\d.]+/g).map(Number);
    let alpha = rgb[3] ?? 1;
    for (let node = element; node; node = node.parentElement) alpha *= Number(getComputedStyle(node).opacity);
    // The host's contrast hover rule outranks an ordinary screenshot stylesheet.
    const style = element.getAttribute('style');
    element.style.setProperty('-webkit-text-fill-color', 'transparent', 'important');
    element.style.setProperty('text-shadow', 'none', 'important');
    return { ink: { rgb: rgb.slice(0, 3), alpha }, style };
  });
  let png;
  try {
    expect(await locator.evaluate(el => getComputedStyle(el).webkitTextFillColor)).toBe('rgba(0, 0, 0, 0)');
    png = await locator.screenshot({ animations: 'disabled' });
  } finally {
    await locator.evaluate((el, oldStyle) => {
      if (oldStyle === null) el.removeAttribute('style');
      else el.setAttribute('style', oldStyle);
    }, style);
  }
  return locator.page().evaluate(async ({ png, ink }) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + png;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0);
    function luminance(rgb) {
      const [r, g, b] = rgb.map(channel => channel / 255)
        .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    let worst = { ratio: Infinity };
    for (let i = 1; i < 20; i++) {
      for (let j = 1; j < 4; j++) {
        const x = Math.floor(image.width * i / 20);
        const y = Math.floor(image.height * j / 4);
        const bg = [...ctx.getImageData(x, y, 1, 1).data].slice(0, 3);
        const fg = ink.rgb.map((channel, k) => channel * ink.alpha + bg[k] * (1 - ink.alpha));
        const a = luminance(fg);
        const b = luminance(bg);
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        if (ratio < worst.ratio) worst = { ratio, fg, bg, lightText: a > b };
      }
    }
    return worst;
  }, { png: png.toString('base64'), ink });
}

const TOPICS = [
  {
    id: 'protractor', file: 'stem_lab/stem_tool_angles.js',
    state: { protractor: { activeTab: 'puzzles', level: 'g57' } },
    container: '[data-angles-topic="puzzles"]', text: ['h3', 'p'],
  },
  {
    id: 'numberline', file: 'stem_lab/stem_tool_numberline.js',
    state: { _numberline: { tab: 'explore' } },
    container: '.nl-invite', text: ['h3', ':scope > p'], expanded: ['summary', 'details p'],
  },
  {
    id: 'volume', file: 'stem_lab/stem_tool_volume.js',
    container: '[data-volume-guide]', text: ['summary span:first-child'],
    expanded: ['p:first-child', 'p:nth-child(2)', 'li:first-child strong', 'li:first-child strong + span'],
  },
  {
    id: 'multtable', file: 'stem_lab/stem_tool_multtable.js',
    container: '[data-multtable-command]', text: ['h3', 'h3 + p', 'h3 + p + p', 'summary'],
    expanded: ['li:first-child strong', 'li:first-child strong + span'],
  },
  {
    id: 'geometryWorld', file: 'stem_lab/stem_tool_geometryworld.js',
    container: '.gwe-home', text: ['.gwe-subject-badge', '.gwe-home-starter-label'],
    expanded: ['.gwe-home-starter-chip:first-child'], summary: '.gwe-home-starter-label',
    // The builder has a white home panel even on the dark desk.
    lightPanel: true,
  },
];

describe('STEAM topic headings and instructions against their painted backgrounds', () => {
  let browser;
  beforeAll(async () => { browser = await chromium.launch({ headless: true }); });
  afterAll(async () => { await browser?.close(); }, 30000);
  it('keeps selected Print Lab tabs readable at rest, with keyboard focus and on hover', async () => {
    const page = await browser.newPage({ viewport: { width: 1024, height: 810 } });
    try {
      await mountStemTool(page, {
        id: 'printLab', file: 'stem_lab/stem_tool_printlab.js', overrides: { isContrast: true },
      });
      const tabs = page.locator('#tool-root [data-print-lab] [role="tablist"] [role="tab"]');
      const selected = page.locator('#tool-root [data-print-lab] [role="tab"][aria-selected="true"]');
      const count = await tabs.count();
      expect(count).toBeGreaterThan(1);
      async function checkTab() {
        expect(await selected.count()).toBe(1);
        const contrast = await paintedContrast(selected);
        expect.soft(contrast.ratio, (await selected.innerText()) + ' ' + JSON.stringify(contrast)).toBeGreaterThanOrEqual(4.5);
      }
      await page.mouse.move(1, 1);
      await checkTab();
      await selected.focus();
      for (let step = 0; step < count; step++) {
        if (step) await selected.press('ArrowRight');
        expect(await tabs.nth(step).getAttribute('aria-selected')).toBe('true');
        expect(await selected.evaluate(el => el === document.activeElement)).toBe(true);
        await checkTab();
      }
      await selected.hover();
      await checkTab();
    } finally {
      await page.close();
    }
  }, 30000);

  for (const topic of TOPICS) {
    for (const theme of ['light', 'dark', 'contrast']) {
      it(topic.id + ' in ' + theme, async () => {
        const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
        try {
          const overrides = { isDark: theme === 'dark', isContrast: theme === 'contrast' };
          await mountStemTool(page, { ...topic, overrides });
          const section = page.locator('#tool-root ' + topic.container);
          await section.waitFor({ state: 'visible', timeout: 12000 });
          async function check(selectors) {
            for (const selector of selectors) {
              const element = section.locator(selector);
              expect(await element.count(), selector).toBe(1);
              expect(await element.isVisible(), selector).toBe(true);
              expect((await element.innerText()).trim().length, selector).toBeGreaterThan(0);
              expect((await element.boundingBox()).height, selector).toBeGreaterThan(8);
              const result = await paintedContrast(element);
              const details = selector + ' ' + JSON.stringify(result);
              expect.soft(result.ratio, details).toBeGreaterThanOrEqual(4.5);
              if (theme === 'contrast' || (theme === 'dark' && !topic.lightPanel)) {
                expect.soft(result.lightText, details).toBe(true);
              }
            }
          }
          await check(topic.text);
          if (topic.expanded) {
            await section.locator(topic.summary || 'summary').click();
            await check(topic.expanded);
            if (topic.id === 'geometryWorld') {
              const button = section.locator(topic.expanded[0]);
              await button.hover();
              const hover = await paintedContrast(button);
              expect(hover.ratio, JSON.stringify(hover)).toBeGreaterThanOrEqual(4.5);
            }
          }
        } finally {
          await page.close();
        }
      }, 30000);
    }
  }
});

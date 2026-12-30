// The full STEAM shell installs theme and study-stage rules after the tool CSS.
// Test real focus, responsive layout, and the drawing surfaces together.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseExpressionAt } from 'acorn';
import { chromium } from 'playwright';
import { axeSource, measureStemReflow, mountStemTool } from './helpers/stem_browser_shell.js';

let browser;
beforeAll(async () => { browser = await chromium.launch({ headless: true }); }, 30000);
afterAll(async () => { await browser?.close(); });

// A fresh student session can have saved-looking values before any interaction.
// Read the app's literal initializers without executing the host or copying its defaults.
function initialTools() {
  const source = readFileSync('AlloFlowANTI.txt', 'utf8');
  const start = /\[\s*labToolData\s*,\s*setLabToolData\s*\]\s*=\s*useState\(\s*/.exec(source);
  if (!start) throw new Error('Missing initial labToolData');
  const initial = parseExpressionAt(source, start.index + start[0].length, { ecmaVersion: 'latest' });
  function literal(node) {
    if (node.type === 'Literal') return node.value;
    if (node.type === 'UnaryExpression' && node.operator === '-') return -literal(node.argument);
    if (node.type === 'ArrayExpression') return node.elements.map(literal);
    if (node.type === 'ObjectExpression') {
      return Object.fromEntries(node.properties.map(p => [p.key.name ?? p.key.value, literal(p.value)]));
    }
    throw new Error('Expected literal tool data, found ' + node.type);
  }
  return Object.fromEntries(initial.properties
    .filter(p => ['graphCalc', 'wave'].includes(p.key?.name ?? p.key?.value))
    .map(p => [p.key.name ?? p.key.value, literal(p.value)]));
}

// The shell sets text fill separately, so checking CSS color alone misses
// dark-on-dark labels. The graph thumbnail must follow the selected ink too.
async function checkSystemSelection(page, selector, thumbnail = false) {
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ forcedColors: 'active', colorScheme });
    const ink = await page.locator(selector).evaluate(button => {
      const s = getComputedStyle(button);
      return {
        color: s.color, fill: s.webkitTextFillColor, background: s.backgroundColor,
        strokes: [...button.querySelectorAll('svg path')].map(path => getComputedStyle(path).stroke),
      };
    });
    expect(ink.fill).toBe(ink.color);
    expect(ink.fill).not.toBe(ink.background);
    if (thumbnail) expect([...new Set(ink.strokes)]).toEqual([ink.fill]);
  }
  await page.emulateMedia({ forcedColors: 'none', colorScheme: 'light' });
}

const initial = initialTools();
const cases = [
  {
    file: 'graphcalc', id: 'graphCalc', initial: '.gc-plot',
    async run(page) {
      await page.locator('[data-gc-example="parab"]').press('Enter');
      await checkSystemSelection(page, '[data-gc-example="parab"][aria-pressed=true]', true);
      await page.locator('.gc-try input').press('End');
      // This visible x label repeats the slider's value and is hidden from axe.
      const probeContrast = await page.locator('.gc-probe-marker').evaluate(marker => {
        const luminance = color => {
          const [r, g, b] = color.match(/[\d.]+/g).slice(0, 3).map(c => Number(c) / 255)
            .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const s = getComputedStyle(marker);
        const ink = luminance(s.webkitTextFillColor);
        const panel = luminance(s.backgroundColor);
        return (Math.max(ink, panel) + 0.05) / (Math.min(ink, panel) + 0.05);
      });
      expect(probeContrast).toBeGreaterThanOrEqual(4.5);
      expect(await page.locator('.gc-try [role="status"]').textContent()).toContain('from 0 to 4');
      expect(await page.locator('[data-gc-row="0"]').inputValue()).toBe('');
      await page.locator('[data-gc-x="0"]').press('Enter');
      const probe = page.locator('#gc-preview-x');
      expect(await probe.getAttribute('aria-valuetext')).toContain('both curves have y = -4');
      await probe.press('ArrowRight');
      expect(await probe.getAttribute('aria-valuetext')).toContain('x = 0.5');
      expect(await page.locator('[data-gc-delta]').getAttribute('data-gc-delta')).toBe('0.25');
      await page.locator('[data-gc-x="2"]').tap();
      expect(await page.locator('[data-gc-delta]').getAttribute('data-gc-delta')).toBe('4');
      // A tap at x = 3 puts y = 14 beyond the grid. Only that marker
      // should become an arrow. At x = 0 the dot sits inside the ring.
      const plot = page.locator('.gc-plot');
      const tapPlot = async fraction => {
        const box = await plot.boundingBox();
        await plot.tap({ position: { x: box.width * fraction, y: box.height * 0.4 } });
      };
      await tapPlot(0.8);
      expect(await probe.getAttribute('aria-valuetext')).toContain('x = 3, y goes from 5 to 14');
      expect(await plot.locator('[data-gc-marker]').count()).toBe(1);
      expect(await plot.locator('svg[overflow=visible]').getAttribute('y')).toBe('0%');
      await tapPlot(0.5);
      expect(await probe.getAttribute('aria-valuetext')).toContain('both curves have y = -4');
      expect(await plot.locator('[data-gc-marker]').evaluateAll(points =>
        points.map(el => [el.getAttribute('cx'), el.getAttribute('cy')])
      )).toEqual([['50%', '70%'], ['50%', '70%']]);
      // A cropped endpoint can turn −10 into 0. Check the text bounds in
      // CSS pixels as the browser paints the actual graph, after transfer.
      await page.evaluate(() => {
        const draw = CanvasRenderingContext2D.prototype.fillText;
        window.axisEnds = [];
        CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...rest) {
          if (this.canvas.matches('[aria-describedby="graphcalc-canvas-desc"]') && Math.abs(Number(text)) === 10) {
            const ink = this.measureText(text);
            window.axisEnds.push([x - ink.actualBoundingBoxLeft, y - ink.actualBoundingBoxAscent,
              this.canvas.offsetWidth - x - ink.actualBoundingBoxRight, this.canvas.offsetHeight - y - ink.actualBoundingBoxDescent]);
          }
          return draw.call(this, text, x, y, ...rest);
        };
      });
      await page.locator('[data-gc-add="compare"]').press('Enter');
      expect(await page.locator('[data-gc-row="1"]').inputValue()).toBe('2*x^2 - 4');
      await page.waitForFunction(() => document.activeElement?.hasAttribute('data-gc-examples'));
      const margins = await page.evaluate(() => window.axisEnds);
      expect(margins.length).toBeGreaterThanOrEqual(4);
      expect(Math.min(...margins.flat())).toBeGreaterThanOrEqual(0);
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.activeElement?.hasAttribute('data-gc-example'));
    },
  },
  {
    file: 'heatlab', id: 'heatLab', initial: '[data-ht-first-race]',
    async run(page) {
      expect(await page.locator('[data-ht-fr-start]').isDisabled()).toBe(true);
      await page.locator('[data-ht-fr-opt="b"] input').press('Space');
      await page.locator('[data-ht-fr-start]').press('Enter');
      await page.waitForSelector('[data-ht-lane="b"]');
      await page.locator('[data-ht-fr-advance]').press('Enter');
      expect(await page.locator('#ht-compare-cm').count()).toBe(0);
      await page.locator('[data-ht-finish]').press('Enter');
      await page.waitForSelector('[data-ht-fr-result="wrong"]');
      expect(await page.locator('[data-ht-fr-result]').innerText()).toContain('Copper');
      const lens = page.locator('#ht-compare-cm');
      expect(await lens.getAttribute('aria-valuetext')).toContain('Copper 50 °C');
      expect(await page.locator('[data-ht-difference]').innerText()).toBe('Difference 30 °C');
      await lens.press('Home');
      expect(await page.locator('[data-ht-frozen] strong').allTextContents()).toEqual(['200 °C', '200 °C']);
      expect(await page.locator('[data-ht-difference]').innerText()).toBe('Difference 0 °C');
      await lens.press('End');
      expect(await page.locator('[data-ht-frozen] strong').allTextContents()).toEqual(['20 °C', '20 °C']);
      await page.locator('[data-ht-first-snapshot] button').press('Enter');
      expect(await lens.inputValue()).toBe('10');
      const why = page.locator('[data-ht-fr-result] summary');
      await why.press('Enter');
      expect(await why.evaluate(el => {
        const box = el.getBoundingClientRect();
        return Math.min(box.top - el.parentElement.previousElementSibling.getBoundingClientRect().bottom,
          el.nextElementSibling.getBoundingClientRect().top - box.bottom);
      })).toBeGreaterThanOrEqual(8);
      await page.locator('[data-ht-sensors] button').nth(1).press('Enter');
      expect(await page.evaluate(() => document.activeElement.id)).toBe('heat-probe-1');
      await page.keyboard.press('ArrowRight');
      expect(await page.locator('#heat-probe-1').inputValue()).toBe('11');
    },
  },
  {
    file: 'perception', id: 'perceptionLab', initial: '[data-perception-reveal]',
    async run(page) {
      await page.locator('[data-perception-choice="Left"]').press('Enter');
      expect(await page.locator('[data-perception-evidence]').count()).toBe(0);
      await page.locator('[data-perception-reveal]').press('Enter');
      expect(await page.locator('[data-perception-evidence] dd').allTextContents()).toEqual(['Left', 'Both squares: RGB 128, 128, 128.']);
      // The inherited, forced host ink can be the same colour as the panel.
      expect(await page.locator('[data-perception-evidence]').evaluate(el =>
        [...el.querySelectorAll('dt,dd')].every(child => getComputedStyle(child).color !== getComputedStyle(el).backgroundColor)
      )).toBe(true);
      await page.locator('[data-perception-look]').press('Enter');
      await page.locator('[data-perception-second-choice="Same"]').press('Space');
      expect(await page.locator('[data-perception-look-result]').innerText()).toMatch(/Left.*Same/);
      await page.locator('[data-perception-look-view="0"]').tap();
      expect(await page.locator('[data-perception-look-stage] [data-perception-context]').count()).toBe(2);
      await page.locator('[data-perception-look-view="1"]').press('Enter');
      expect(await page.locator('[data-perception-look-stage] [data-perception-context]').count()).toBe(0);
      expect(await page.locator('#perception-note').inputValue()).toBe('');
      await page.locator('[data-perception-keep-look]').press('Enter');
      expect(await page.locator('#perception-note').inputValue()).toMatch(/Left.*Same/);
    },
  },
  {
    file: 'cellular', id: 'cellularLab', initial: '[data-life-grid]',
    async run(page) {
      await page.locator('[data-life-starter="blinker"]').press('Enter');
      expect(await page.evaluate(() => document.activeElement.id)).toBe('cell-life-step');
      await page.keyboard.press('Enter');
      expect(await page.locator('[data-life-counted]').count()).toBe(3);
      // Scrolling the explanation into view must leave Step available for another press.
      const focusedStep = await page.locator('#cell-life-step').evaluate(async button => {
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const r = button.getBoundingClientRect();
        const report = document.querySelector('[data-life-review]').getBoundingClientRect();
        return button === document.activeElement && report.top >= r.bottom && report.bottom <= innerHeight &&
          [0.1, 0.5, 0.9].every(f => button.contains(document.elementFromPoint(r.left + r.width / 2, r.top + f * r.height)));
      });
      expect(focusedStep).toBe(true);
      const editCursor = page.locator('[data-life-cursor]').last();
      expect(await editCursor.isVisible()).toBe(false);
      await page.locator('[data-life-grid]').focus();
      expect(await editCursor.isVisible()).toBe(true);
      const move = page.locator('[aria-label="Next cell"]');
      await move.press('Enter');
      await move.press('Enter');
      expect(await page.locator('[data-life-counted]').count()).toBe(1);
      expect(await page.locator('[data-life-review]').innerText()).toContain('died');
      await page.locator('[data-life-outcome="survived"]').press('Enter');
      const before = await page.locator('#cell-life-grid-desc').textContent();
      await page.locator('#cell-life-inspect').press('Enter');
      await page.waitForFunction(() => document.activeElement.id === 'cell-life-grid');
      expect(await page.locator('[data-life-previous]').count()).toBe(2);
      await page.keyboard.press('Control+Home');
      await page.keyboard.press('Space');
      expect(await page.locator('#cell-life-active-cell').textContent()).toContain('stayed empty');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => document.activeElement.id === 'cell-life-inspect');
      expect(await page.locator('#cell-life-grid-desc').textContent()).toBe(before);
      expect(await page.locator('[data-life-grid]').getAttribute('aria-readonly')).toBeNull();
    },
  },
  {
    file: 'wave', id: 'wave', initial: '#wave-control-frequency',
    async run(page) {
      const diagram = page.locator('[data-wave-canvas]');
      expect(await diagram.getAttribute('data-amp')).toBe('50');
      expect(await diagram.getAttribute('data-freq')).toBe('2');
      expect(await diagram.getAttribute('data-paused')).toBe('true');
      await diagram.press('.');
      await page.locator('[data-wave-freeze]').press('Enter');
      await page.locator('#wave-control-frequency').press('ArrowRight');
      expect(await page.locator('[data-wave-measure="wavelength"]').innerText()).toContain('137.2 m');
      expect(await page.locator('[data-wave-tone]').innerText()).toBe('2.5 Hz × 100 = 250 Hz');
      expect(await diagram.evaluate(el => el._waveReference.tick)).toBe(8);
      // A full-size decorative overlay can be forced to an opaque system
      // background. The canvas pixels alone cannot detect that regression.
      await page.emulateMedia({ forcedColors: 'active' });
      expect(await diagram.isVisible()).toBe(true);
      expect(await page.locator('[data-wave-canvas] + [aria-hidden="true"]').isVisible()).toBe(false);
      await page.emulateMedia({ forcedColors: 'none' });
      await diagram.press('.');
      expect(await diagram.evaluate(el => el._waveReference.tick)).toBe(8);
      await page.locator('[data-wave-reset-sliders]').press('Enter');
      expect(await diagram.getAttribute('data-freq')).toBe('2');
      await page.locator('[data-wave-trial="amplitude"]').press('Space');
      expect(await diagram.getAttribute('data-amp')).toBe('100');
      await page.locator('[data-wave-trial="frequency"]').tap();
      expect(await diagram.getAttribute('data-amp')).toBe('50');
      expect(await diagram.getAttribute('data-freq')).toBe('4');
      expect(await page.locator('[data-wave-change]').textContent()).toContain('λ × 0.5');
      await checkSystemSelection(page, '[data-wave-trial="frequency"][aria-current=true]');
      const trials = await page.locator('[data-wave-trial]').evaluateAll(buttons =>
        buttons.map(button => button.getBoundingClientRect().toJSON()));
      expect(trials).toHaveLength(2);
      expect(Math.min(...trials.map(rect => rect.height))).toBeGreaterThanOrEqual(44);
      expect(Math.abs(trials[0].y - trials[1].y)).toBeLessThan(2);
      // Leave the key expanded for the high-contrast and text reflow checks.
      // The four samples must remain distinguishable even without color.
      await page.locator('details.wav-intro > summary').first().press('Enter');
      await page.locator('[data-cvd-toggle]').press('Enter');
      const patterns = await page.locator('[data-wave-cvd-legend] line').evaluateAll(lines =>
        lines.map(line => line.getAttribute('stroke-dasharray') || 'solid'));
      expect(patterns).toHaveLength(4);
      expect(new Set(patterns).size).toBe(4);
      expect(await diagram.getAttribute('data-wave-cvd')).toBe('true');
      expect(await diagram.evaluate(el => el._waveReference.tick)).toBe(8);
    },
  },
];

describe('STEAM experiments with the host stylesheet and reduced motion', () => {
  for (const item of cases) it(item.id + ' exposes its experiment at phone size and supports the keyboard', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(8000);
    try {
      await mountStemTool(page, {
        id: item.id, file: 'stem_lab/stem_tool_' + item.file + '.js',
        state: initial, overrides: { isContrast: true },
      });
      const box = await page.locator(item.initial).first().boundingBox();
      expect(box.y + box.height).toBeLessThanOrEqual(844);
      await item.run(page);
      await page.setViewportSize({ width: 320, height: 780 });
      if (item.file === 'wave') {
        const choices = page.locator('.wav-pickers select');
        expect(await choices.evaluateAll(fields => fields.every(el => {
          const c = document.createElement('canvas').getContext('2d');
          const s = getComputedStyle(el);
          c.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily;
          const available = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - 20;
          return [...el.options].every(o => c.measureText(o.text).width <= available);
        }))).toBe(true);
      }
      await page.addScriptTag({ content: axeSource });
      const contrast = await page.evaluate(async () => {
        const report = await window.axe.run(document.querySelector('#tool-root'), { runOnly: ['color-contrast'] });
        return report.violations.flatMap(v => v.nodes.map(n => [n.target, n.failureSummary]));
      });
      expect(contrast).toEqual([]);
      for (const width of [320, 1280]) {
        if (width === 1280) await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const size = await measureStemReflow(page);
        expect(size.scrollWidth).toBeLessThanOrEqual(size.clientWidth + 1);
      }
      if (item.file === 'heatlab') {
        // A sticky Topics bar sits below the host padding on wider screens.
        // Tab back to the selected mode after scrolling the race into view.
        const conduction = page.locator('button[aria-label="Show Conduction"]');
        await conduction.press('Tab');
        await conduction.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
        await page.keyboard.press('Shift+Tab');
        expect(await conduction.evaluate(el => el === document.activeElement)).toBe(true);
        const room = await conduction.evaluate(el => el.getBoundingClientRect().top
          - document.querySelector('[data-ht-topicbar]').getBoundingClientRect().bottom);
        expect(room).toBeGreaterThanOrEqual(5);
      }
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 60000);
});

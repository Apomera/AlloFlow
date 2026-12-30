// Exercise the shipped worksheet and lesson styles after the learner leaves
// full-page mode. The resize can affect the layout or just the visible area.
import { afterAll, beforeAll, expect, it } from 'vitest';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sliceBetween } from './helpers/anchored_slice.js';

let browser;
beforeAll(async () => { browser = await chromium.launch({ headless: true }); }, 40000);
afterAll(async () => { await browser?.close(); });

async function openWorksheet(page, withDiagrams = false) {
  const url = 'https://math-work.test/';
  await page.route('**/*', route => route.request().url() === url
    ? route.fulfill({ contentType: 'text/html', body: `<!doctype html>
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <div id="styles"></div>
        <div data-activity-notices-inline data-student-lesson-activity="math">
          <header style="height:7rem;flex:none"></header>
          <main id="main-content">
            <nav><div role="tablist"><button role="tab">Herramientas</button>
              <button role="tab" id="workspace-tab-preview">Vista previa</button>
              <button role="tab">Mis recursos</button></div></nav>
            <div id="workspace-preview-pane">
              <div data-lesson-resource-bar style="min-height:5rem;flex:none"></div>
              <div id="allo-resource"><div id="screenshot-target"></div></div>
              <div data-resource-clarity-footer style="height:3rem;flex:none"></div>
            </div>
          </main>
        </div>` })
    : route.abort());
  await page.goto(url);
  for (const lib of ['react/umd/react.production.min.js', 'react-dom/umd/react-dom.production.min.js']) {
    await page.addScriptTag({ path: resolve('desktop/web-app/node_modules', lib) });
  }
  // Only the host sizing and touch defaults needed to reproduce clipping.
  await page.addStyleTag({ content: `
    * {box-sizing:border-box} html {font-size:200%} body {margin:0}
    :where([data-activity-notices-inline],#main-content,#workspace-preview-pane) {display:flex;flex-direction:column}
    :where(#main-content,#workspace-preview-pane) {flex:1;overflow:hidden}
    :where(#allo-resource,[data-math-view]) {flex:1;overflow:auto}
    :where([data-math-view],#screenshot-target) {height:100%}
    :where([role=tablist]) {display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
    button,textarea {font:inherit} textarea {width:100%;font-size:16px!important}
    .sr-only {position:absolute;width:1px;height:1px;overflow:hidden}
    section {padding-block:5rem} .flex {display:flex} .flex-wrap {flex-wrap:wrap}
  ` });
  await page.evaluate(() => {
    window.AlloModules = {};
    window.AlloIcons = {};
    window.AlloLanguageContext = React.createContext({ t: () => '' });
  });
  for (const file of ['app_styles_module.js', 'math_helpers_module.js', 'view_math_module.js']) {
    await page.addScriptTag({ content: readFileSync(file, 'utf8') });
  }
  if (withDiagrams) {
    const source = readFileSync('AlloFlowANTI.txt', 'utf8');
    const policy = sliceBetween(source, '// __ALLO_SANITIZE_HTML_BEGIN__', '// __ALLO_SANITIZE_HTML_END__', { file: 'AlloFlowANTI.txt' });
    await page.addScriptTag({ content: '(function(){\n' + policy + '\nwindow.sanitizeSvgGraph = sanitizeSvgGraph;})();' });
    await page.addScriptTag({ content: readFileSync('utils_pure_module.js', 'utf8') });
  }
  await page.evaluate(withDiagrams => {
    document.documentElement.dir = 'rtl';
    const problems = [1, 2, 3].map(i => ({ id: 'part' + i, question: 'What goes with six to make ten?', answer: 4,
      steps: [{ explanation: 'Add the missing part.', hint: 'Draw a ten frame.' }] }));
    ReactDOM.createRoot(document.querySelector('#styles')).render(
      React.createElement(AlloModules.AppStyles.AppStyles, { baseFontSize: 32, disableAnimations: true }));
    const root = ReactDOM.createRoot(document.querySelector('#screenshot-target'));
    window.worksheetEvents = [];
    if (withDiagrams) problems[0].manipulativeSupport = { tool: 'base10', state: { mode: 'tenFrame', count: 6 } };
    const model = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 210"><rect width="400" height="210" fill="white"/>' +
      Array.from({ length: 10 }, (_, i) => '<rect width="70" height="70" x="' + (5 + i % 5 * 80) + '" y="' +
        (20 + Math.floor(i / 5) * 80) + '" stroke="black" fill="' + (i < 6 ? 'teal' : 'white') + '"/>').join('') + '</svg>';
    window.drawWorksheet = (id, invalid = false) => root.render(
      React.createElement(AlloModules.MathView, {
        generatedContent: { id, type: 'math', data: { problems, ...(withDiagrams && {
          graphData: invalid ? '<svg><foreignObject/></svg>' : model,
          graphAlt: 'Six of ten spaces contain counters.',
        }) } },
        studentResponses: { count: { part2: '6 + 4' } }, t: () => '',
        handleStudentInput() { window.worksheetEvents.push('input'); },
        handleCheckMathWork() { window.worksheetEvents.push('check'); },
        handleGetMathHint() { window.worksheetEvents.push('hint'); },
      }));
    window.drawWorksheet('count');
  }, withDiagrams);
  await page.locator('[data-math-practice-input]').first().waitFor();
}

it.each(['layout', 'visual'])('keeps the selected answer visible on a %s viewport resize', async mode => {
  const page = await browser.newPage({ viewport: { width: 320, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
  page.setDefaultTimeout(6000);
  try {
    await openWorksheet(page);
    const field = page.locator('[data-math-practice-input]').nth(1);
    expect(await field.evaluate(n => getComputedStyle(n).fontSize)).toBe('32px');
    expect(await page.locator('#allo-resource').evaluate(n => n.clientHeight)).toBeGreaterThan(350);
    expect(await page.locator('[role=tab]').evaluateAll(tabs => tabs.every(n => n.scrollWidth <= n.clientWidth + 1))).toBe(true);
    expect(await page.locator('[data-math-question] h3 [dir=auto]').first().evaluate(n => getComputedStyle(n).direction)).toBe('ltr');
    await field.evaluate(n => {
      n.focus();
      n.setSelectionRange(2, 3);
      n.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    expect(await field.inputValue()).toBe('6 + 4');
    expect((await field.boundingBox()).y + 70).toBeGreaterThan(360);
    if (mode === 'layout') await page.setViewportSize({ width: 320, height: 360 });
    else await page.evaluate(() => {
      Object.defineProperty(visualViewport, 'height', { value: 360 });
      visualViewport.dispatchEvent(new Event('resize'));
    });
    await page.waitForFunction(() => {
      const n = document.activeElement, r = n.getBoundingClientRect();
      return n.matches('[data-math-practice-input]') && r.top >= 0 && r.bottom <= visualViewport.height;
    });
    expect(await field.evaluate(n => [n.selectionStart, n.selectionEnd, n === document.activeElement])).toEqual([2, 3, true]);
    expect(await field.inputValue()).toBe('6 + 4');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await page.close(); }
}, 30000);

it('zooms one diagram by touch or keyboard, with readable descriptions and no effect on answers', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
  page.setDefaultTimeout(7000);
  try {
    await openWorksheet(page, true);
    const figure = page.locator('[data-math-diagram] [data-math-figure]');
    const drawing = figure.locator('[data-help-key=math_graph]');
    const zoom = figure.locator('[data-math-zoom-in]');
    const status = figure.locator('output');
    const support = page.locator('#math-problem-0 [data-math-figure]');
    const input = page.locator('[data-math-practice-input]').nth(1);
    const width = el => el.evaluate(n => n.getBoundingClientRect().width);
    const picture = drawing.locator('svg');
    const fit = await width(picture);
    expect(fit).toBeGreaterThan(215);
    expect(await drawing.getAttribute('aria-label')).toBe('Six of ten spaces contain counters.');
    expect(await zoom.getAttribute('aria-label')).toBe('Zoom in');
    await zoom.tap();
    await zoom.press('Enter');
    expect(await status.innerText()).toBe('200%');
    expect(await width(picture)).toBeCloseTo(2 * fit, 0);
    expect(await support.locator('output').innerText()).toBe('100%');
    await drawing.press('Home');
    expect(await drawing.evaluate(n => n.scrollLeft)).toBe(0);
    await drawing.press('ArrowRight');
    expect(await drawing.evaluate(n => n.scrollLeft)).toBeGreaterThan(12);
    await drawing.press('End');
    expect(await drawing.evaluate(n => n.scrollLeft + n.clientWidth)).toBe(await drawing.evaluate(n => n.scrollWidth));
    await page.setViewportSize({ width: 640, height: 360 });
    await page.waitForFunction(() => document.documentElement.clientWidth === 640);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    expect(await drawing.evaluate(n => n.scrollWidth - n.clientWidth - n.scrollLeft), 'right edge after rotating').toBeLessThanOrEqual(2);
    await page.setViewportSize({ width: 320, height: 844 });
    for (let i = 0; i < 4; i++) await drawing.press('+');
    expect(await status.innerText()).toBe('400%');
    expect(await zoom.getAttribute('aria-disabled')).toBe('true');
    await drawing.press('-');
    expect(await status.innerText()).toBe('300%');
    await page.setViewportSize({ width: 680, height: 360 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(680);
    await figure.locator('[data-math-fit]').press('Enter');
    expect(await status.innerText()).toBe('100%');
    expect(await drawing.evaluate(n => [n.scrollLeft, n.scrollTop])).toEqual([0, 0]);
    expect(await drawing.evaluate(n => n.scrollHeight - n.clientHeight), 'Fit shows the full height').toBeLessThanOrEqual(1);
    await page.setViewportSize({ width: 320, height: 844 });
    await figure.locator('summary').press('Space');
    expect(await figure.locator('details p').innerText()).toBe('Six of ten spaces contain counters.');
    await support.locator('summary').press('Enter');
    expect(await support.locator('details p').innerText()).toContain('Ten-frame');
    await support.locator('[data-math-zoom-in]').tap();
    expect(await support.locator('output').innerText()).toBe('150%');
    expect(await status.innerText()).toBe('100%');
    expect(await input.inputValue()).toBe('6 + 4');
    expect(await page.evaluate(() => window.worksheetEvents)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await drawing.press('+');
    await page.evaluate(() => window.drawWorksheet('another-copy'));
    await page.waitForFunction(() => document.querySelector('[data-math-diagram] output')?.textContent === '100%');
    expect(await page.locator('[data-math-graphic-text][open]').count()).toBe(0);
    await page.evaluate(() => window.drawWorksheet('no-graph', true));
    await figure.waitFor({ state: 'detached' });
    expect(await page.locator('[data-math-diagram] svg').count()).toBe(0);
    expect(await page.evaluate(() => window.worksheetEvents)).toEqual([]);
  } finally { await page.close(); }
}, 30000);

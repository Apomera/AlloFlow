// Test the shipped CSS in a browser. In forced colors a background alone
// cannot distinguish an active template from its neighbors.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chromium } from 'playwright';
import { resolve } from 'node:path';

let browser;
beforeAll(async () => { browser = await chromium.launch({ headless: true }); }, 40000);
afterAll(async () => { await browser?.close(); });

async function mount(colorScheme) {
  const page = await browser.newPage({ viewport: { width: 844, height: 720 }, colorScheme, reducedMotion: 'reduce' });
  await page.route('**/*', route => route.abort());
  await page.setContent('<div id="styles"></div><main id="app"></main>');
  for (const lib of ['react/umd/react.production.min.js', 'react-dom/umd/react-dom.production.min.js']) {
    await page.addScriptTag({ path: resolve('desktop/web-app/node_modules', lib) });
  }
  await page.evaluate(() => {
    window.AlloModules = {};
    window.AlloIcons = {};
    window.X = () => null;
    window.__alloT = key => key;
    window.AlloLanguageContext = React.createContext({ t: window.__alloT });
  });
  for (const file of ['app_styles_module.js', 'quiz_live_aggregators.js', 'communications_studio_module.js']) {
    await page.addScriptTag({ path: resolve('desktop/web-app/public', file) });
  }
  await page.evaluate(() => {
    const mountView = (id, view, props) => {
      const root = ReactDOM.createRoot(document.getElementById(id));
      ReactDOM.flushSync(() => root.render(React.createElement(view, props)));
    };
    mountView('styles', AlloModules.AppStyles.AppStyles, {});
    mountView('app', AlloModules.CommunicationsStudio.CommunicationsStudioPanel, {
      isOpen: true, onClose() {}, t: key => key, dashboardData: [],
    });
  });
  return page;
}

const mark = node => node.evaluate(async el => {
  // Reduced motion still has a 0.01 ms transition. A synchronous read can
  // return the previous focus offset until Chromium paints the next frame.
  await Promise.allSettled(el.getAnimations()
    .filter(a => a.transitionProperty?.startsWith('outline'))
    .map(a => a.finished));
  const css = getComputedStyle(el);
  return { line: css.textDecorationLine, edge: css.outlineStyle, offset: parseFloat(css.outlineOffset) };
});

describe('educator selection in forced colors', () => {
  it.each(['light', 'dark'])('follows the selected template separately from keyboard focus in %s mode', async scheme => {
    const page = await mount(scheme);
    try {
      const tabs = page.locator('[data-comms-editor] [role="tab"]');
      const selected = tabs.first();
      await selected.waitFor();
      expect(await selected.getAttribute('aria-selected')).toBe('true');
      expect((await mark(selected)).line).toBe('none');
      const size = await tabs.evaluateAll(nodes => nodes.map(n => [n.offsetWidth, n.offsetHeight]));
      await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme });
      expect(await mark(selected)).toMatchObject({ line: 'underline', edge: 'solid', offset: -3 });
      expect((await mark(tabs.nth(1))).line).toBe('none');
      expect(await tabs.evaluateAll(nodes => nodes.map(n => [n.offsetWidth, n.offsetHeight]))).toEqual(size);
      await selected.focus();
      await selected.press('ArrowRight');
      const next = tabs.nth(1);
      await page.waitForFunction(() => document.activeElement?.matches('[role="tab"][aria-selected="true"]'));
      expect(await next.evaluate(n => n === document.activeElement)).toBe(true);
      expect((await mark(selected)).line).toBe('none');
      expect((await mark(next)).line).toBe('underline');
      expect((await mark(next)).offset).toBeGreaterThan(0);
      await next.press('Tab');
      await page.waitForFunction(() => !document.activeElement?.matches('[role="tab"]'), null, { timeout: 3000 });
      expect(await mark(next)).toMatchObject({ line: 'underline', edge: 'solid', offset: -3 });
      await page.emulateMedia({ media: 'print', forcedColors: 'active' });
      expect((await mark(next)).line).toBe('none');
    } finally { await page.close(); }
  }, 45000);

  it('marks pressed buttons only within their educator or learner surface', async () => {
    const page = await mount('dark');
    try {
      await page.emulateMedia({ forcedColors: 'active' });
      const results = await page.evaluate(() => {
        // Minimal copies of the five other control containers, including
        // both the composer and the resource shown in the learner view.
        return ['aria-labelledby="sa-ac-title"', 'class="da-root"', 'data-teacher-surface="dashboard"',
          'data-directions-composer="true"', 'data-directions-result="true"', ''].map(attr => {
          const wrapper = document.createElement('div');
          wrapper.innerHTML = '<section ' + attr + '><button aria-pressed="true">A</button><button aria-pressed="false">B</button></section>';
          document.body.append(wrapper);
          return [...wrapper.querySelectorAll('button')].map(btn => getComputedStyle(btn).textDecorationLine);
        });
      });
      expect(results.slice(0, 5)).toEqual(Array(5).fill(['underline', 'none']));
      expect(results[5]).toEqual(['none', 'none']);
    } finally { await page.close(); }
  }, 45000);
});

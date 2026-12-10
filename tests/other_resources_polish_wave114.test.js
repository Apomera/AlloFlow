import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import axe from 'axe-core';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');

const cleanups = [];

function readRepoFile(relPath) {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

function assertMirrorsMatch(relPath) {
  const src = readRepoFile(relPath);
  for (const prefix of presentCopies(['desktop/web-app/public/', 'desktop/web-app/build/', 'desktop/app-build/'])) {
    expect(readRepoFile(prefix + relPath), prefix + relPath).toBe(src);
  }
  return src;
}

function assertZeroUntypedStaticButtons(html, label) {
  const staticMarkup = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  const buttons = staticMarkup.match(/<button\b[^>]*>/gi) || [];
  expect(buttons.length, `${label} button count`).toBeGreaterThan(0);
  const untyped = buttons.filter((tag) => !/\btype\s*=/i.test(tag));
  const dupType = buttons.filter((tag) => (tag.match(/\btype\s*=/gi) || []).length > 1);
  expect(untyped, `${label} untyped buttons`).toEqual([]);
  expect(dupType, `${label} duplicate type buttons`).toEqual([]);
  return buttons.length;
}

async function runAxe(container) {
  let target = container;
  let tempHost = null;
  if (container && container.ownerDocument !== document) {
    tempHost = document.createElement('div');
    tempHost.innerHTML = container.innerHTML;
    document.body.appendChild(tempHost);
    target = tempHost;
  }
  try {
    const result = await axe.run(target, {
      iframes: false,
      rules: {
        'color-contrast': { enabled: false },
        region: { enabled: false },
      },
    });
    expect(result.violations, JSON.stringify(result.violations, null, 2)).toEqual([]);
  } finally {
    if (tempHost) tempHost.remove();
  }
}

function loadPageDom(htmlFile, { execScripts = false, injectScripts = [], beforeParseExtra = null } = {}) {
  const raw = readRepoFile(htmlFile);
  let html = raw
    .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/gi, '')
    .replace(/<script\b[^>]*\bsrc="[^"]+"[^>]*>\s*<\/script>/gi, '');
  if (injectScripts.length) {
    const inlineTags = injectScripts
      .map((scriptPath) => `<script>${readRepoFile(scriptPath)}</script>`)
      .join('\n');
    html = html.replace(/<\/body>/i, (m) => `${inlineTags}\n${m}`);
  }
  const dom = new JSDOM(html, {
    url: 'https://alloflow-cdn.pages.dev/' + htmlFile,
    runScripts: (execScripts || injectScripts.length) ? 'dangerously' : undefined,
    beforeParse(win) {
      win.matchMedia = vi.fn(() => ({
        matches: false,
        addEventListener: () => {},
        removeEventListener: () => {},
      }));
      win.scrollTo = vi.fn();
      win.HTMLElement.prototype.scrollIntoView = vi.fn();
      win.requestAnimationFrame = () => 1;
      win.cancelAnimationFrame = () => {};
      if (beforeParseExtra) beforeParseExtra(win);
    },
  });
  cleanups.push(() => { dom.window.close(); });
  return { raw, dom, win: dom.window, doc: dom.window.document };
}

afterEach(() => {
  while (cleanups.length) {
    const fn = cleanups.pop();
    fn();
  }
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('Other resources polish wave 114 (Recipe Kitchen, Kitchen Skills Studio, Lesson Library, AlloSheet)', () => {
  it('polishes Kitchen Lab Recipe Kitchen (recipe_lab.html + recipe_lab.css + recipe_lab.js) across 4-way mirrors with no-referrer, noreferrer links, touch-action, animation-iteration-count, guarded cut-board Escape, 106 typed buttons, and 0 axe violations', async () => {
    const html = assertMirrorsMatch('stem_lab/kitchen_studio/recipe_lab.html');
    const css = assertMirrorsMatch('stem_lab/kitchen_studio/recipe_lab.css');
    const js = assertMirrorsMatch('stem_lab/kitchen_studio/recipe_lab.js');

    expect(assertZeroUntypedStaticButtons(html, 'recipe_lab.html')).toBe(106);
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).not.toMatch(/target="_blank"\s+rel="noopener"(?!\s)/i);
    expect(css).toContain(':where(button,a,summary,input,select,textarea,label){touch-action:manipulation}');
    expect(css).toContain('animation-iteration-count:1!important');
    expect(css).toContain('@media(forced-colors:active)');
    expect(js).toContain("if(e.defaultPrevented||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey)return;");

    const { doc } = loadPageDom('stem_lab/kitchen_studio/recipe_lab.html', { execScripts: false });
    await runAxe(doc.body);
  });

  it('polishes Kitchen Lab 3D Skills Studio (index.html + kitchen_studio.css) across 4-way mirrors with no-referrer, touch-action, full reduced-motion & forced-colors focus/borders, 67 typed buttons, and 0 axe violations', async () => {
    const html = assertMirrorsMatch('stem_lab/kitchen_studio/index.html');
    const css = assertMirrorsMatch('stem_lab/kitchen_studio/kitchen_studio.css');

    expect(assertZeroUntypedStaticButtons(html, 'kitchen_studio/index.html')).toBe(67);
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(css).toContain(':where(button,a,summary,input,select,textarea,label){touch-action:manipulation}');
    expect(css).toContain('animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important');
    expect(css).toContain(':focus-visible{outline:3px solid Highlight!important;outline-offset:3px!important}');
    expect(css).toContain('.scene-card,.coach,.progress-card,.service-card,.taskbar{border:1px solid CanvasText}');

    const { doc } = loadPageDom('stem_lab/kitchen_studio/index.html', { execScripts: false });
    await runAxe(doc.body);
  });

  it('polishes Lesson Library (library.html + allopack-library.css + allopack-library.js) across 4-way mirrors with touch-action, forced-colors, modifier/defaultPrevented-safe Escape clear & copy fallback, 102 typed buttons, and 0 axe violations', async () => {
    const html = assertMirrorsMatch('library.html');
    const css = assertMirrorsMatch('allopack-library.css');
    const js = assertMirrorsMatch('allopack-library.js');

    expect(assertZeroUntypedStaticButtons(html, 'library.html')).toBe(102);
    expect(html).toContain('touch-action: manipulation;');
    expect(html).toContain('@media (forced-colors: active)');
    expect(css).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action:manipulation; }');
    expect(css).toContain('animation-iteration-count:1 !important;');
    expect(js).toContain('event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey');

    const { win, doc } = loadPageDom('library.html', {
      injectScripts: ['allopack-library.js'],
      beforeParseExtra(w) {
        Object.defineProperty(w.navigator, 'clipboard', { value: undefined, configurable: true });
      },
    });
    const search = doc.getElementById('pack-search');
    search.value = 'fractions';
    search.dispatchEvent(new win.Event('input', { bubbles: true }));

    // Modifier-held and already-prevented Escape must NOT clear search
    for (const init of [
      { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true },
      { key: 'Escape', metaKey: true, bubbles: true, cancelable: true },
      { key: 'Escape', altKey: true, bubbles: true, cancelable: true },
    ]) {
      search.dispatchEvent(new win.KeyboardEvent('keydown', init));
      expect(search.value).toBe('fractions');
    }
    const prePrevented = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    prePrevented.preventDefault();
    search.dispatchEvent(prePrevented);
    expect(search.value).toBe('fractions');

    // Clean Escape clears search
    search.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(search.value).toBe('');

    await runAxe(doc.body);
  }, 20000);

  it('polishes AlloSheet (allo_sheet.html + allo_sheet.css + allo_sheet.js) across 4-way mirrors with touch-action, modifier/defaultPrevented-safe tab/scroller/Escape/dialog keyboard handlers, 43 typed buttons, and 0 axe violations', async () => {
    const html = assertMirrorsMatch('allo_sheet/allo_sheet.html');
    const css = assertMirrorsMatch('allo_sheet/allo_sheet.css');
    const js = assertMirrorsMatch('allo_sheet/allo_sheet.js');

    expect(assertZeroUntypedStaticButtons(html, 'allo_sheet.html')).toBe(43);
    expect(css).toContain('touch-action: manipulation;');
    expect(css).toContain('@media (forced-colors: active)');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(js).toContain("if (event.key !== 'Tab' || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;");

    const { win, doc } = loadPageDom('allo_sheet/allo_sheet.html', {
      injectScripts: [
        'allo_sheet/allo_sheet_adapter.js',
        'allo_sheet/allo_sheet_analysis.js',
        'allo_sheet/allo_sheet_workspace.js',
        'allo_sheet/allo_sheet_casebook.js',
        'allo_sheet/allo_sheet_casebook_ui.js',
        'allo_sheet/allo_sheet.js',
      ],
      beforeParseExtra(w) {
        w.fetch = vi.fn(async () => ({ ok: false, status: 503, json: async () => ({}) }));
      },
    });

    // Modifier-held Escape does NOT clear analysisFilterValue or close newSheetForm
    const filterVal = doc.getElementById('analysisFilterValue');
    filterVal.value = 'grade-5';
    filterVal.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(filterVal.value).toBe('grade-5');
    const prePrevented = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    prePrevented.preventDefault();
    filterVal.dispatchEvent(prePrevented);
    expect(filterVal.value).toBe('grade-5');
    filterVal.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(filterVal.value).toBe('');

    // Modifier-held ArrowRight does NOT switch workbook tabs
    const auditTab = doc.getElementById('auditTab');
    const analysisTab = doc.getElementById('analysisTab');
    auditTab.click();
    expect(auditTab.getAttribute('aria-selected')).toBe('true');
    auditTab.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(auditTab.getAttribute('aria-selected')).toBe('true');
    auditTab.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(analysisTab.getAttribute('aria-selected')).toBe('true');

    await runAxe(doc.body);
  });
});

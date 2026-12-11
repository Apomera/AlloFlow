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

function assertZeroUntypedStaticButtons(html, label, allowZero = false) {
  const staticMarkup = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  const buttons = staticMarkup.match(/<button\b[^>]*>/gi) || [];
  if (!allowZero) expect(buttons.length, `${label} button count`).toBeGreaterThan(0);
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

function loadPageDom(htmlFile, { execScripts = true, beforeParseExtra = null } = {}) {
  const raw = readRepoFile(htmlFile);
  const html = raw
    .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/gi, '')
    .replace(/<script\b[^>]*\bsrc="[^"]+"[^>]*>\s*<\/script>/gi, '');
  const dom = new JSDOM(html, {
    url: 'https://alloflow-cdn.pages.dev/' + htmlFile,
    runScripts: execScripts ? 'dangerously' : undefined,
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

describe('Other resources polish wave 118 (Launch, Sim Shelf, Geometry World Demo, Timeline Studio, School Rewards Quick Cards, veraPDF Validator)', () => {
  it('polishes launch.html across 4-way mirrors with touch-action, full reduced-motion clamping, no first-visit interstitial, typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('launch.html');
    // The first-visit interstitial and its keyboard handler were retired; only the copy button is left.
    expect(assertZeroUntypedStaticButtons(src, 'launch.html')).toBeGreaterThanOrEqual(1);
    expect(src).not.toContain('id="interstitial"');
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
    expect(src).toContain('animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important;');

    const { doc } = loadPageDom('launch.html', { execScripts: false });
    await runAxe(doc.body);
  });

  it('polishes sim_shelf/sim_shelf.html across 4-way mirrors with touch-action, modifier/defaultPrevented-safe tab navigation, 4 typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('sim_shelf/sim_shelf.html');
    expect(assertZeroUntypedStaticButtons(src, 'sim_shelf.html')).toBe(4);
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
    expect(src).toContain('if (e.isComposing || e.keyCode === 229) return;');
    expect(src).toContain('if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;');

    const { win, doc } = loadPageDom('sim_shelf/sim_shelf.html', { execScripts: true });
    const firstSim = doc.querySelector('#pickerGrid button.simcard');
    firstSim.click();
    const tabPredict = doc.getElementById('tabPredict');
    const tabExplore = doc.getElementById('tabExplore');
    tabPredict.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(tabPredict.getAttribute('aria-selected')).toBe('true');
    tabPredict.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(tabExplore.getAttribute('aria-selected')).toBe('true');

    await runAxe(doc.body);
  });

  it('polishes geometry_world_demo.html across 4-way mirrors with touch-action, forced-colors, reduced-motion, typed dynamic choice button, modifier/defaultPrevented-safe keydown, 3 typed static buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('geometry_world_demo.html');
    expect(assertZeroUntypedStaticButtons(src, 'geometry_world_demo.html')).toBe(3);
    expect(src).toContain(':where(button,a,summary,input,select,textarea,label){touch-action:manipulation}');
    expect(src).toContain('@media (forced-colors:active)');
    expect(src).toContain('animation-iteration-count:1!important;scroll-behavior:auto!important');
    expect(src).toContain("var btn = document.createElement('button');\n      btn.type = 'button';");
    expect(src).toContain('if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;');

    const { doc } = loadPageDom('geometry_world_demo.html', { execScripts: false });
    await runAxe(doc.body);
  });

  it('polishes timeline_studio/timeline_studio.html across 4-way mirrors with touch-action, full reduced-motion, modifier/defaultPrevented/Shift+Enter-safe drawer handlers, 3 typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('timeline_studio/timeline_studio.html');
    expect(assertZeroUntypedStaticButtons(src, 'timeline_studio.html')).toBeGreaterThanOrEqual(3);
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
    expect(src).toContain('animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important;');
    expect(src).toContain("if (ev.key === 'Enter' && !ev.shiftKey)");

    const { win, doc } = loadPageDom('timeline_studio/timeline_studio.html', { execScripts: true });
    const builderBtn = doc.getElementById('builderBtn');
    const drawer = doc.getElementById('drawer');
    builderBtn.click();
    expect(drawer.classList.contains('open')).toBe(true);

    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(drawer.classList.contains('open')).toBe(true);
    const prePrevented = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    prePrevented.preventDefault();
    doc.dispatchEvent(prePrevented);
    expect(drawer.classList.contains('open')).toBe(true);
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(drawer.classList.contains('open')).toBe(false);

    await runAxe(doc.body);
  });

  it('polishes school-rewards-quick-cards.html across 4-way mirrors with touch-action, forced-colors, prefers-reduced-motion, 1 typed button, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('school-rewards-quick-cards.html');
    expect(assertZeroUntypedStaticButtons(src, 'school-rewards-quick-cards.html')).toBe(1);
    expect(src).toContain(':where(button,a,summary,input,select,textarea,label){touch-action:manipulation;}');
    expect(src).toContain('@media (prefers-reduced-motion:reduce)');
    expect(src).toContain('@media (forced-colors:active)');

    const { doc } = loadPageDom('school-rewards-quick-cards.html', { execScripts: false });
    await runAxe(doc.body);
  });

  it('polishes verapdf/verapdf_validator.html across 4-way mirrors with touch-action, forced-colors button styling, reduced-motion, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('verapdf/verapdf_validator.html');
    assertZeroUntypedStaticButtons(src, 'verapdf_validator.html', true);
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
    expect(src).toContain('button { background: ButtonFace; color: ButtonText; border-color: ButtonText; }');
    expect(src).toContain('@media (prefers-reduced-motion: reduce)');

    const { doc } = loadPageDom('verapdf/verapdf_validator.html', { execScripts: false });
    await runAxe(doc.body);
  });
});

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

function loadPageDom(htmlFile, { execScripts = true, stripDataImages = false, fetchImpl = null, beforeParseExtra = null } = {}) {
  let raw = readRepoFile(htmlFile);
  if (stripDataImages) {
    raw = raw.replace(/(\bsrc=["']data:[^,"']+,)[^"']+/gi, '$1AA');
  }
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
      win.print = vi.fn();
      win.HTMLElement.prototype.scrollIntoView = vi.fn();
      win.requestAnimationFrame = () => 1;
      win.cancelAnimationFrame = () => {};
      if (fetchImpl) win.fetch = fetchImpl;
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

describe('Other Resources Polish — Wave 119 (final 8 standalone HTML pages: changelog, guide/offline, data_lab/tutor_plugin, manuals, educator-evaluation, Kitchen Studio Chef Station & Sauce Bench)', () => {
  it('maintains 4-way mirror parity, no-referrer, 0 untyped buttons, touch-action: manipulation, forced-colors, and prefers-reduced-motion across all 8 Wave 119 surfaces', () => {
    const mirrored = [
      'changelog.html',
      'guide/guide.css',
      'guide/offline.html',
      'data_lab/tutor_plugin.html',
      'educator-evaluation-manual.html',
      'educator-evaluation.html',
      'school-rewards-manual.html',
      'stem_lab/kitchen_studio/recipe_lab_avatar.css',
      'stem_lab/kitchen_studio/recipe_lab_avatar.js',
      'stem_lab/kitchen_studio/recipe_lab_investigation.css',
      'stem_lab/kitchen_studio/recipe_lab_investigation.js',
    ];
    for (const rel of mirrored) {
      assertMirrorsMatch(rel);
    }

    const norm = (s) => s.replace(/\r\n?/g, '\n');
    expect(norm(readRepoFile('guide/guide.css'))).toBe(norm(readRepoFile('docs/teacher-guide/guide.css')));
    expect(norm(readRepoFile('guide/guide-search.js'))).toBe(norm(readRepoFile('docs/teacher-guide/guide-search.js')));

    const surfaces = [
      { html: 'changelog.html', css: null },
      { html: 'guide/offline.html', css: null },
      { html: 'guide/tool-reference.html', css: 'guide/guide.css' },
      { html: 'data_lab/tutor_plugin.html', css: null },
      { html: 'educator-evaluation-manual.html', css: null },
      { html: 'educator-evaluation.html', css: null },
      { html: 'school-rewards-manual.html', css: null },
      { html: 'stem_lab/kitchen_studio/recipe_lab_avatar.html', css: 'stem_lab/kitchen_studio/recipe_lab_avatar.css' },
      { html: 'stem_lab/kitchen_studio/recipe_lab_investigation.html', css: 'stem_lab/kitchen_studio/recipe_lab_investigation.css' },
    ];

    for (const { html, css } of surfaces) {
      let src = readRepoFile(html);
      if (html === 'guide/offline.html') src = src.replace(/(\bsrc=["']data:[^,"']+,)[^"']+/gi, '$1AA');
      const styleSource = css ? readRepoFile(css) : src;
      const noComments = src.replace(/<!--[\s\S]*?-->/g, '');
      const noScripts = noComments.replace(/<script\b[\s\S]*?<\/script>/gi, '');
      const btns = [...noScripts.matchAll(/<button\b[^>]*>/gi)].map((m) => m[0]);
      expect(btns.filter((b) => !/\btype\s*=/i.test(b)), html + ' untyped buttons').toEqual([]);
      expect(btns.filter((b) => (b.match(/\btype\s*=/gi) || []).length > 1), html + ' duplicate button type').toEqual([]);
      expect(noComments, html + ' no-referrer').toMatch(/<meta\s+name=["']referrer["']\s+content=["']no-referrer["']/i);
      expect(styleSource, html + ' touch-action').toMatch(/touch-action\s*:\s*manipulation/i);
      expect(styleSource, html + ' forced-colors').toMatch(/@media\s*\(\s*forced-colors\s*:\s*active\s*\)/i);
      expect(styleSource, html + ' reduced-motion').toMatch(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i);
    }
  });

  it('hardens changelog.html Escape filter (modifier/IME/defaultPrevented-safe), data_lab/tutor_plugin.html, and educator-evaluation.html with 0 axe violations', async () => {
    const mockFetch = vi.fn(() => Promise.resolve({
      ok: true,
      text: () => Promise.resolve(JSON.stringify([
        { version: '2.0', released: '2026-11-20', notes: 'Accessibility polish and standalone studio upgrades.' },
        { version: '1.9', released: '2026-10-15', notes: 'Classroom workflow updates.' },
      ])),
    }));
    const cl = loadPageDom('changelog.html', { fetchImpl: mockFetch });
    if (cl.doc.readyState === 'loading') {
      await new Promise((r) => cl.doc.addEventListener('DOMContentLoaded', r, { once: true }));
    }
    await new Promise((r) => setTimeout(r, 30));

    const search = cl.doc.getElementById('release-search');
    expect(search).toBeTruthy();
    search.value = 'Accessibility';
    search.dispatchEvent(new cl.win.Event('input', { bubbles: true }));
    expect(cl.doc.querySelectorAll('#list li.release').length).toBe(1);

    // Ctrl+Escape, Alt+Escape, isComposing, and defaultPrevented Escape must NOT clear search
    search.dispatchEvent(new cl.win.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    search.dispatchEvent(new cl.win.KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true, cancelable: true }));
    search.dispatchEvent(new cl.win.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
    const dpEsc = new cl.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    dpEsc.preventDefault();
    search.dispatchEvent(dpEsc);
    expect(search.value).toBe('Accessibility');

    // Plain Escape clears search and restores all releases
    search.dispatchEvent(new cl.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(search.value).toBe('');
    expect(cl.doc.querySelectorAll('#list li.release').length).toBe(2);
    await runAxe(cl.doc.body);

    const tp = loadPageDom('data_lab/tutor_plugin.html', { execScripts: false });
    await runAxe(tp.doc.body);

    const ee = loadPageDom('educator-evaluation.html', { execScripts: false });
    await runAxe(ee.doc.body);
  });

  it('hardens educator-evaluation-manual.html and school-rewards-manual.html Reading Tools panel Escape & ruler keydowns with forced-colors and 0 axe violations', async () => {
    for (const file of ['educator-evaluation-manual.html', 'school-rewards-manual.html']) {
      const { win, doc } = loadPageDom(file, {
        beforeParseExtra(w) {
          w.HTMLElement.prototype.getBoundingClientRect = function () {
            return { top: 80, height: this.id === 'rtools' ? (w.document.querySelector('#rtools-panel')?.hidden ? 48 : 176) : 24 };
          };
        },
      });
      const toggle = doc.getElementById('rt-toggle');
      const panel = doc.getElementById('rtools-panel');
      const rulerBtn = doc.getElementById('rt-ruler');

      toggle.click();
      expect(panel.hasAttribute('hidden'), file).toBe(false);

      // Guarded Escape presses must not close panel
      panel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      panel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', metaKey: true, bubbles: true, cancelable: true }));
      panel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true, cancelable: true }));
      panel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
      const dpEsc = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      dpEsc.preventDefault();
      panel.dispatchEvent(dpEsc);
      expect(panel.hasAttribute('hidden'), file).toBe(false);

      // Guarded ArrowDown on ruler button must not activate ruler
      expect(doc.documentElement.getAttribute('data-allo-ruler')).toBeNull();
      rulerBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowDown', ctrlKey: true, bubbles: true, cancelable: true }));
      const dpArrow = new win.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true });
      dpArrow.preventDefault();
      rulerBtn.dispatchEvent(dpArrow);
      expect(doc.documentElement.getAttribute('data-allo-ruler')).toBeNull();

      // Plain ArrowDown activates ruler
      rulerBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
      expect(doc.documentElement.getAttribute('data-allo-ruler')).toBe('1');

      // Plain Escape closes panel and restores focus to toggle
      panel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(panel.hasAttribute('hidden'), file).toBe(true);
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      expect(doc.activeElement).toBe(toggle);

      await runAxe(doc.body);
    }
  }, 20000);

  it('hardens Teacher Guide offline.html & tool-reference.html keyboard handlers and Kitchen Studio Chef Station / Sauce Bench companions with 0 axe violations', async () => {
    const offline = loadPageDom('guide/offline.html', { execScripts: true, stripDataImages: true });
    await new Promise((r) => setTimeout(r, 30));

    const searchInput = offline.doc.querySelector('[data-guide-search-input]');
    expect(searchInput).toBeTruthy();
    searchInput.value = 'privacy';
    searchInput.dispatchEvent(new offline.win.Event('input', { bubbles: true }));
    searchInput.dispatchEvent(new offline.win.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    const dpSearchEsc = new offline.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    dpSearchEsc.preventDefault();
    searchInput.dispatchEvent(dpSearchEsc);
    expect(searchInput.value).toBe('privacy');
    searchInput.dispatchEvent(new offline.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(searchInput.value).toBe('');

    const toggle = offline.doc.getElementById('rt-toggle');
    const panel = offline.doc.getElementById('rtools-panel');
    const rulerBtn = offline.doc.getElementById('rt-ruler');
    toggle.click();
    expect(panel.hasAttribute('hidden')).toBe(false);
    panel.dispatchEvent(new offline.win.KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true, cancelable: true }));
    expect(panel.hasAttribute('hidden')).toBe(false);
    rulerBtn.dispatchEvent(new offline.win.KeyboardEvent('keydown', { key: 'ArrowDown', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(offline.doc.documentElement.getAttribute('data-allo-ruler')).toBeNull();
    rulerBtn.dispatchEvent(new offline.win.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(offline.doc.documentElement.getAttribute('data-allo-ruler')).toBe('1');
    panel.dispatchEvent(new offline.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(panel.hasAttribute('hidden')).toBe(true);
    expect(offline.doc.activeElement).toBe(toggle);

    // Run live axe on offline guide header + search section + path chooser + footer
    const offlineSample = document.createElement('div');
    for (const sel of ['header.site-header', 'section.guide-search', 'section.guide-paths', 'footer.site-footer']) {
      const node = offline.doc.querySelector(sel)?.cloneNode(true);
      if (node) offlineSample.appendChild(node);
    }
    document.body.appendChild(offlineSample);
    try {
      await runAxe(offlineSample);
    } finally {
      offlineSample.remove();
    }

    // Tool reference page Escape guard
    const toolRef = loadPageDom('guide/tool-reference.html', { execScripts: true });
    const toolInput = toolRef.doc.querySelector('[data-tool-reference-input]');
    expect(toolInput).toBeTruthy();
    toolInput.value = 'audio';
    toolInput.dispatchEvent(new toolRef.win.Event('input', { bubbles: true }));
    toolInput.dispatchEvent(new toolRef.win.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(toolInput.value).toBe('audio');
    toolInput.dispatchEvent(new toolRef.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(toolInput.value).toBe('');

    const toolRefSample = document.createElement('div');
    for (const sel of ['header.site-header', 'section.tool-reference-controls', 'footer.site-footer']) {
      const node = toolRef.doc.querySelector(sel)?.cloneNode(true);
      if (node) toolRefSample.appendChild(node);
    }
    document.body.appendChild(toolRefSample);
    try {
      await runAxe(toolRefSample);
    } finally {
      toolRefSample.remove();
    }

    // Kitchen Studio Chef Station & Sauce Bench companions
    const avatarJs = readRepoFile('stem_lab/kitchen_studio/recipe_lab_avatar.js');
    expect(avatarJs).toContain("if(event.defaultPrevented||event.isComposing||event.keyCode===229||event.ctrlKey||event.metaKey||event.altKey)return;if(event.key==='Escape'");
    const invJs = readRepoFile('stem_lab/kitchen_studio/recipe_lab_investigation.js');
    expect(invJs).toContain("if(event.defaultPrevented||event.isComposing||event.keyCode===229||event.ctrlKey||event.metaKey||event.altKey)return;if(event.key==='Escape'&&drawing)");

    const av = loadPageDom('stem_lab/kitchen_studio/recipe_lab_avatar.html', { execScripts: false });
    await runAxe(av.doc.body);
    const inv = loadPageDom('stem_lab/kitchen_studio/recipe_lab_investigation.html', { execScripts: false });
    await runAxe(inv.doc.body);
  }, 20000);
});

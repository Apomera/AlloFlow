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

function loadPageDom(htmlFile, { execScripts = true } = {}) {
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

const STUDIOS = [
  {
    name: 'Life Skills 3D Capstone',
    file: 'life_skills_capstone/life_skills_capstone.html',
    inputId: 'teachBackInput',
    feedbackId: 'debriefFeedback',
    isCapstone: true,
  },
  {
    name: 'Life Skills 3D Kitchen',
    file: 'life_skills_kitchen/life_skills_kitchen.html',
    inputId: 'reflectionInput',
    feedbackId: 'reflectionFeedback',
    isCapstone: false,
  },
  {
    name: 'Life Skills 3D Laundry',
    file: 'life_skills_laundry/life_skills_laundry.html',
    inputId: 'reflectionInput',
    feedbackId: 'reflectionFeedback',
    isCapstone: false,
  },
  {
    name: 'Life Skills 3D Repair',
    file: 'life_skills_repair/life_skills_repair.html',
    inputId: 'reflectionInput',
    feedbackId: 'reflectionFeedback',
    isCapstone: false,
  },
  {
    name: 'Life Skills 3D Safety',
    file: 'life_skills_safety/life_skills_safety.html',
    inputId: 'reflectionInput',
    feedbackId: 'reflectionFeedback',
    isCapstone: false,
  },
  {
    name: 'Life Skills 3D Transit',
    file: 'life_skills_transit/life_skills_transit.html',
    inputId: 'reflectionInput',
    feedbackId: 'reflectionFeedback',
    isCapstone: false,
  },
];

describe('Other resources polish wave 116 (All 6 Life Skills 3D Studios)', () => {
  for (const studio of STUDIOS) {
    it(`polishes ${studio.name} (${studio.file}) across 4-way mirrors with touch-action, animation-iteration-count reduced-motion, forced-colors pressed state, guarded Ctrl/Meta+Enter reflection save, 19 typed buttons, and 0 axe violations`, async () => {
      const src = assertMirrorsMatch(studio.file);
      expect(assertZeroUntypedStaticButtons(src, studio.file)).toBe(19);
      expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
      expect(src).toContain('animation-iteration-count: 1 !important;');
      expect(src).toContain('@media (forced-colors: active)');
      expect(src).toMatch(/button\[aria-pressed="true"\][^{]*\{\s*background:\s*Highlight\s*!important;\s*color:\s*HighlightText\s*!important;\s*border-color:\s*Highlight\s*!important;/);
      expect(src).toContain('if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.altKey) return;');

      const { win, doc } = loadPageDom(studio.file, { execScripts: true });
      const input = doc.getElementById(studio.inputId);
      expect(input, studio.inputId).not.toBeNull();

      const savedSnapshot = () => Array.from({ length: win.localStorage.length }, (_, i) => win.localStorage.getItem(win.localStorage.key(i)) || '').join('\n');
      const note = 'Check power, clear space, and verify the next step safely.';
      input.value = note;
      input.dispatchEvent(new win.Event('input', { bubbles: true }));
      expect(savedSnapshot()).not.toContain(note);

      // Alt+Ctrl+Enter, IME-composed Ctrl+Enter, and pre-prevented Ctrl+Enter must NOT save
      input.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, altKey: true, bubbles: true, cancelable: true }));
      expect(savedSnapshot()).not.toContain(note);

      const imeEvent = new win.KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true });
      Object.defineProperty(imeEvent, 'isComposing', { value: true });
      input.dispatchEvent(imeEvent);
      expect(savedSnapshot()).not.toContain(note);

      const prePrevented = new win.KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true });
      prePrevented.preventDefault();
      input.dispatchEvent(prePrevented);
      expect(savedSnapshot()).not.toContain(note);

      // Plain Ctrl+Enter saves reflection/teach-back
      input.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
      expect(savedSnapshot()).toContain(note);

      await runAxe(doc.body);
    });
  }
});

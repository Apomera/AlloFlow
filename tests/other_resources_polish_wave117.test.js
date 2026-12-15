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

describe('Other resources polish wave 117 (Classroom Import, Storage Bridge, Molecule Shelf, Whiteboard, Access Lens, Circuit Shelf)', () => {
  it('polishes classroom-import.html across 4-way mirrors with touch-action, 8 typed buttons, forced-colors, reduced-motion, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('classroom-import.html');
    // 2026-12-14: 311a3ff572 (12-13) added the typed "Load district OAuth config (.json)" button; 7 -> 8.
    expect(assertZeroUntypedStaticButtons(src, 'classroom-import.html')).toBe(8);
    expect(src).toContain('<button type="button" id="load-district-config" class="secondary">');
    expect(src).toContain(':where(button,a,summary,input,select,textarea,label){touch-action:manipulation}');
    expect(src).toContain('@media(forced-colors:active)');
    expect(src).toContain('@media(prefers-reduced-motion:reduce)');

    const { doc } = loadPageDom('classroom-import.html', { execScripts: false });
    await runAxe(doc.body);
  });

  it('polishes storage_bridge.html across 4-way mirrors with touch-action, guarded modal Escape/Tab handler, 7 typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('storage_bridge.html');
    expect(assertZeroUntypedStaticButtons(src, 'storage_bridge.html')).toBe(7);
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
    expect(src).toContain('if (ev.defaultPrevented || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;');

    const { doc } = loadPageDom('storage_bridge.html', { execScripts: false });
    await runAxe(doc.body);
  });

  it('polishes molecule_shelf/molecule_shelf.html across 4-way mirrors with touch-action, modifier/defaultPrevented-safe tab & askInput Escape handlers, 6 typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('molecule_shelf/molecule_shelf.html');
    expect(assertZeroUntypedStaticButtons(src, 'molecule_shelf.html')).toBe(6);
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');

    const { win, doc } = loadPageDom('molecule_shelf/molecule_shelf.html', { execScripts: true });
    const firstCard = doc.querySelector('#pickerGrid button.simcard');
    firstCard.click();

    const tabNotice = doc.getElementById('tabNotice');
    const tabWonder = doc.getElementById('tabWonder');
    tabNotice.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(tabNotice.getAttribute('aria-selected')).toBe('true');
    tabNotice.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(tabWonder.getAttribute('aria-selected')).toBe('true');

    const askInput = doc.getElementById('askInput');
    askInput.value = 'Inspect active site';
    askInput.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true, cancelable: true }));
    expect(askInput.value).toBe('Inspect active site');
    askInput.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(askInput.value).toBe('');

    await runAxe(doc.body);
  });

  it('polishes whiteboard/whiteboard.html across 4-way mirrors with touch-action, animation-iteration-count/scroll-behavior reduced-motion, modifier/Shift+Enter-safe input handlers, 6 typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('whiteboard/whiteboard.html');
    expect(assertZeroUntypedStaticButtons(src, 'whiteboard.html')).toBe(6);
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
    expect(src).toContain('animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important;');
    expect(src).toContain("if (ev.key === 'Enter' && !ev.shiftKey)");

    const { win, doc } = loadPageDom('whiteboard/whiteboard.html', {
      execScripts: true,
      beforeParseExtra(w) {
        w.React = { createElement: () => ({}) };
        w.ReactDOM = { createRoot: () => ({ render: () => {} }) };
        w.ExcalidrawLib = { Excalidraw: () => null };
      },
    });
    const nameInput = doc.getElementById('nameInput');
    nameInput.value = 'Cell cycle sketch';
    nameInput.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(nameInput.value).toBe('Cell cycle sketch');
    const prePrevented = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    prePrevented.preventDefault();
    nameInput.dispatchEvent(prePrevented);
    expect(nameInput.value).toBe('Cell cycle sketch');
    nameInput.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(nameInput.value).toBe('');

    const aiPrompt = doc.getElementById('aiPrompt');
    const aiStatus = doc.getElementById('aiStatus');
    aiPrompt.value = 'Draw mitosis';
    aiPrompt.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true, cancelable: true }));
    expect(aiStatus.textContent).toBe('');
    aiPrompt.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true, cancelable: true }));
    expect(aiPrompt.value).toBe('Draw mitosis');
    aiPrompt.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(aiPrompt.value).toBe('');

    await runAxe(doc.body);
  });

  it('polishes access_lens/access_lens.html across 4-way mirrors with touch-action, modifier/defaultPrevented-safe shutter & Escape retake handlers, 5 typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('access_lens/access_lens.html');
    expect(assertZeroUntypedStaticButtons(src, 'access_lens.html')).toBe(5);
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');

    const fakeStream = { getTracks: () => [{ stop: vi.fn() }] };
    const getUserMedia = vi.fn(async () => fakeStream);
    const { win, doc } = loadPageDom('access_lens/access_lens.html', {
      execScripts: true,
      beforeParseExtra(w) {
        Object.defineProperty(w.navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true });
        w.HTMLCanvasElement.prototype.getContext = vi.fn(() => ({ drawImage: vi.fn() }));
        w.HTMLCanvasElement.prototype.toDataURL = vi.fn(() => 'data:image/jpeg;base64,AAAA');
      },
    });
    await new Promise((r) => setTimeout(r, 20));
    const cam = doc.getElementById('cam');
    const reviewRow = doc.getElementById('reviewRow');
    Object.defineProperty(cam, 'videoWidth', { value: 640, configurable: true });
    Object.defineProperty(cam, 'videoHeight', { value: 480, configurable: true });

    cam.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(reviewRow.classList.contains('hidden')).toBe(true);
    cam.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(reviewRow.classList.contains('hidden')).toBe(false);

    const callsBefore = getUserMedia.mock.calls.length;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true, cancelable: true }));
    expect(getUserMedia.mock.calls.length).toBe(callsBefore);
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 20));
    expect(getUserMedia.mock.calls.length).toBeGreaterThan(callsBefore);

    await runAxe(doc.body);
  });

  it('polishes circuit_shelf/circuit_shelf.html across 4-way mirrors with touch-action, IME/modifier/defaultPrevented-safe tab navigation, 4 typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('circuit_shelf/circuit_shelf.html');
    expect(assertZeroUntypedStaticButtons(src, 'circuit_shelf.html')).toBe(4);
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');

    const { win, doc } = loadPageDom('circuit_shelf/circuit_shelf.html', { execScripts: true });
    const firstCard = doc.querySelector('#pickerGrid button.simcard');
    firstCard.click();

    const tabs = Array.from(doc.querySelectorAll('[role="tab"]'));
    expect(tabs.length).toBeGreaterThan(1);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');

    const imeRight = new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
    Object.defineProperty(imeRight, 'isComposing', { value: true });
    tabs[0].dispatchEvent(imeRight);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');

    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');

    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');

    await runAxe(doc.body);
  });
});

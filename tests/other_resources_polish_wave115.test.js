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

function loadPageDom(htmlFile, { execScripts = true, injectScripts = [], beforeParseExtra = null } = {}) {
  const raw = readRepoFile(htmlFile);
  let html = raw
    .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/gi, '')
    .replace(/<script\b[^>]*\bsrc="[^"]+"[^>]*>\s*<\/script>/gi, '');
  if (injectScripts.length) {
    const inlineTags = injectScripts
      .map((scriptPath) => `<script>${readRepoFile(scriptPath)}</script>`)
      .join('\n');
    if (/<script\b/i.test(html)) {
      html = html.replace(/<script\b/i, (m) => `${inlineTags}\n${m}`);
    } else {
      html = html.replace(/<\/body>/i, (m) => `${inlineTags}\n${m}`);
    }
  }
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

describe('Other resources polish wave 115 (IT Screen Coach, Data Lab, Text Inquiry, Zoom Gallery)', () => {
  it('polishes IT Screen Coach (it_coach/it_coach.html) across 4-way mirrors with touch-action, modifier/defaultPrevented-safe Escape guards, 34 typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('it_coach/it_coach.html');
    expect(assertZeroUntypedStaticButtons(src, 'it_coach.html')).toBe(34);
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
    expect(src).toContain('@media (forced-colors: active)');
    expect(src).toContain('@media (prefers-reduced-motion: reduce)');

    const { win, doc } = loadPageDom('it_coach/it_coach.html', {
      injectScripts: ['video_studio_module.js', 'ai_backend_module.js', 'it_coach/image_review.js'],
    });
    const goal = doc.getElementById('coachGoal');
    goal.value = 'Turn on live captions';
    goal.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(goal.value).toBe('Turn on live captions');
    const prePrevented = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    prePrevented.preventDefault();
    goal.dispatchEvent(prePrevented);
    expect(goal.value).toBe('Turn on live captions');
    goal.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(goal.value).toBe('');

    const chat = doc.getElementById('coachChatInput');
    chat.value = 'Keep my draft';
    chat.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true, cancelable: true }));
    expect(chat.value).toBe('Keep my draft');
    chat.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(chat.value).toBe('');

    await runAxe(doc.body);
  });

  it('polishes Data Lab (data_lab/data_lab.html) across 4-way mirrors with touch-action, animation-iteration-count reduced-motion, IME/modifier-safe survey Enter, 16 typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('data_lab/data_lab.html');
    expect(assertZeroUntypedStaticButtons(src, 'data_lab.html')).toBe(16);
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
    expect(src).toContain('animation-iteration-count: 1 !important;');
    expect(src).toContain('@media (forced-colors: active)');
    expect(src).toContain('if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;');

    const { doc } = loadPageDom('data_lab/data_lab.html', { execScripts: false });
    await runAxe(doc.body);
  });

  it('polishes Text Inquiry Studio (text_inquiry/text_inquiry.html) across 4-way mirrors with touch-action, animation-iteration-count reduced-motion, modifier/Shift+Enter/defaultPrevented-safe search & concordance handlers, 12 typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('text_inquiry/text_inquiry.html');
    expect(assertZeroUntypedStaticButtons(src, 'text_inquiry.html')).toBe(12);
    expect(src).toContain(':where(button,a,summary,input,select,textarea,label){touch-action:manipulation}');
    expect(src).toContain('animation-iteration-count:1!important');
    expect(src).toContain('@media(forced-colors:active)');

    const { win, doc } = loadPageDom('text_inquiry/text_inquiry.html', {
      injectScripts: [
        'annotation_inquiry_bridge.js',
        'tool_integration_sdk.js',
        'text_inquiry/text_inquiry_core.js',
        'text_inquiry/text_inquiry_search.js',
      ],
    });
    const queryTerm = doc.getElementById('queryTerm');
    doc.getElementById('sampleBtn').click();
    doc.getElementById('analyzeBtn').click();
    queryTerm.value = 'john';
    queryTerm.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true, cancelable: true }));
    expect(doc.getElementById('concordanceList').children.length).toBe(0);
    queryTerm.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(doc.getElementById('concordanceList').children.length).toBe(0);
    queryTerm.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', altKey: true, bubbles: true, cancelable: true }));
    expect(queryTerm.value).toBe('john');
    queryTerm.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(doc.getElementById('concordanceList').children.length).toBeGreaterThan(0);

    await runAxe(doc.body);
  });

  it('polishes Zoom Gallery (zoom_gallery/zoom_gallery.html) across 4-way mirrors with touch-action, modifier/defaultPrevented-safe tab/pin/custom-URL keyboard handlers, 9 typed buttons, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('zoom_gallery/zoom_gallery.html');
    expect(assertZeroUntypedStaticButtons(src, 'zoom_gallery.html')).toBe(9);
    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
    expect(src).toContain('@media (forced-colors: active)');
    expect(src).toContain('@media (prefers-reduced-motion: reduce)');

    const { win, doc } = loadPageDom('zoom_gallery/zoom_gallery.html', { execScripts: true });
    const customUrl = doc.getElementById('customUrl');
    customUrl.value = 'https://example.org/image.jpg';
    customUrl.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(customUrl.value).toBe('https://example.org/image.jpg');
    const prePrevented = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    prePrevented.preventDefault();
    customUrl.dispatchEvent(prePrevented);
    expect(customUrl.value).toBe('https://example.org/image.jpg');
    customUrl.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(customUrl.value).toBe('');

    await runAxe(doc.body);
  });
});

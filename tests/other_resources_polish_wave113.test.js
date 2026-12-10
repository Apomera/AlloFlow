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

function loadPageDom(htmlFile, { execScripts = false } = {}) {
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

describe('Other resources polish wave 113 (Video Studio, Life Skills Outing, Immersive Geometry, School Rewards Practice)', () => {
  it('polishes video_studio/video_studio.html with 210 typed static + 68 typed dynamic buttons, touch-action, guarded Escape handlers, VS_SHARED parity, 4-way mirrors, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('video_studio/video_studio.html');
    const mod = readRepoFile('video_studio_module.js');

    const vsBegin = '// [VS_SHARED_BEGIN]';
    const vsEnd = '// [VS_SHARED_END]';
    expect(src.slice(src.indexOf(vsBegin), src.indexOf(vsEnd) + vsEnd.length)).toBe(
      mod.slice(mod.indexOf(vsBegin), mod.indexOf(vsEnd) + vsEnd.length),
    );

    const staticCount = assertZeroUntypedStaticButtons(src, 'video_studio.html');
    expect(staticCount).toBe(210);

    const lines = src.split(/\r?\n/);
    const missingDyn = [];
    let dynTotal = 0;
    lines.forEach((line, idx) => {
      const m = line.match(/(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=\s*document\.createElement\(['"]button['"]\)/);
      if (!m) return;
      dynTotal += 1;
      const win = lines.slice(idx, Math.min(lines.length, idx + 10)).join('\n');
      const typeRe = new RegExp(`\\b${m[1]}\\.type\\s*=|\\b${m[1]}\\.setAttribute\\(['"]type['"]`);
      if (!typeRe.test(win)) missingDyn.push(`L${idx + 1}:${m[1]}`);
    });
    expect(dynTotal).toBe(68);
    expect(missingDyn).toEqual([]);

    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
    expect(src).toContain('@media (forced-colors: active)');
    expect(src).toContain('@media (prefers-reduced-motion: reduce)');
    expect(src).toContain("if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;");

    const { doc } = loadPageDom('video_studio/video_studio.html', { execScripts: false });
    await runAxe(doc.body);
  });

  it('polishes life_skills_outing (HTML + outing.css) with 92 typed buttons, touch-action, global forced-colors focus, 4-way mirrors, and 0 live axe violations', async () => {
    const html = assertMirrorsMatch('life_skills_outing/life_skills_outing.html');
    const css = assertMirrorsMatch('life_skills_outing/outing.css');

    const staticCount = assertZeroUntypedStaticButtons(html, 'life_skills_outing.html');
    expect(staticCount).toBe(92);
    expect((html.match(/<button\b[^>]*\btype="submit"[^>]*>/gi) || []).length).toBe(2);

    expect(css).toContain(':where(button,a,summary,input,select,textarea,label){touch-action:manipulation}');
    expect(css).toContain(':where(a,button,input,select,textarea,summary,[tabindex]):focus-visible{outline:3px solid Highlight!important;outline-offset:3px!important}');
    expect(css).toContain('@media(prefers-reduced-motion:reduce)');

    const dom = new JSDOM(html, {
      url: 'https://alloflow-cdn.pages.dev/life_skills_outing/life_skills_outing.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    cleanups.push(() => {
      dom.window.dispatchEvent(new dom.window.Event('beforeunload'));
      dom.window.close();
    });
    const w = dom.window;
    const motion = new w.EventTarget();
    motion.matches = false;
    w.matchMedia = () => motion;
    w.AFRAME = {};
    w.HTMLCanvasElement.prototype.getContext = () => ({
      fillRect() {},
      fillText() {},
      measureText: (text) => ({ width: text.length * 20 }),
    });
    for (const scriptName of ['engine.js', 'ai.js', 'outing.js']) {
      w.eval(readRepoFile('life_skills_outing/' + scriptName));
    }

    for (const id of ['settingsToggle', 'focusView', 'sceneToggle', 'reviewButton', 'replayButton', 'sameReplayButton', 'delayReplayButton', 'hintButton', 'introButton']) {
      expect(w.document.getElementById(id)?.getAttribute('type'), id).toBe('button');
    }
    await runAxe(w.document.body);
  });

  it('polishes immersive_geometry/immersive_geometry.html with 68 typed buttons, touch-action, forced-colors, reduced-motion, 4-way mirrors, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('immersive_geometry/immersive_geometry.html');
    const staticCount = assertZeroUntypedStaticButtons(src, 'immersive_geometry.html');
    expect(staticCount).toBe(68);

    expect(src).toContain(':where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }');
    expect(src).toContain('@media (forced-colors: active)');
    expect(src).toContain('@media (prefers-reduced-motion: reduce)');

    const { doc } = loadPageDom('immersive_geometry/immersive_geometry.html', { execScripts: false });
    for (const id of ['uiStretch', 'uiCollapse', 'uiGrow', 'uiShrink', 'uiAxis', 'uiUndo', 'uiRedo', 'uiReset']) {
      expect(doc.getElementById(id)?.getAttribute('type'), id).toBe('button');
    }
    await runAxe(doc.body);
  });

  it('rebuilds school-rewards-practice.html via dev-tools/build_school_rewards_practice.py with 73 typed buttons, preserved head metadata, touch-action, modifier/defaultPrevented-safe Escape, 4-way mirrors, and 0 axe violations', async () => {
    const src = assertMirrorsMatch('school-rewards-practice.html');
    const builder = readRepoFile('dev-tools/build_school_rewards_practice.py');

    const staticCount = assertZeroUntypedStaticButtons(src, 'school-rewards-practice.html');
    expect(staticCount).toBe(73);

    expect(builder).toContain('<link rel="icon" type="image/svg+xml" href="allobot.svg">');
    expect(builder).toContain('<link rel="apple-touch-icon" href="allobot.png">');
    expect(src).toContain('<meta name="theme-color" content="#f3f6fb" media="(prefers-color-scheme: light)">');
    expect(src).toContain('<link rel="icon" type="image/svg+xml" href="allobot.svg">');
    expect(src).toContain(':where(button,a,summary,input,select,textarea,label){touch-action:manipulation}');
    expect(src).toContain('@media (forced-colors: active)');
    expect(src).toContain('@media (prefers-reduced-motion: reduce)');

    const { win, doc } = loadPageDom('school-rewards-practice.html', { execScripts: true });
    const customizeBtn = doc.getElementById('practice-customize');
    const panel = doc.getElementById('practice-panel');
    customizeBtn.click();
    expect(panel.hidden).toBe(false);

    // Modifier-held, IME-composed, and already-prevented Escape events must NOT close panel
    for (const init of [
      { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true },
      { key: 'Escape', metaKey: true, bubbles: true, cancelable: true },
      { key: 'Escape', altKey: true, bubbles: true, cancelable: true },
    ]) {
      doc.dispatchEvent(new win.KeyboardEvent('keydown', init));
      expect(panel.hidden).toBe(false);
    }
    const prePrevented = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    prePrevented.preventDefault();
    doc.dispatchEvent(prePrevented);
    expect(panel.hidden).toBe(false);

    // Unmodified Escape closes customize panel and restores focus
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(panel.hidden).toBe(true);
    expect(customizeBtn.getAttribute('aria-expanded')).toBe('false');
    expect(doc.activeElement).toBe(customizeBtn);

    await runAxe(doc.body);
  });
});

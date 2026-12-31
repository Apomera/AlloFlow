// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(
  path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
  '..'
);
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const BUILD_ROOT = path.join(ROOT, 'desktop', 'web-app', 'build');
const APP_BUILD_ROOT = path.join(ROOT, 'desktop', 'app-build');

const OWNED_MIRRORED_CSS_6 = [
  'packets-check-print.css',
  'packets-math-practice-print.css',
  'packets-qr.css',
  'packets-read-along-print.css',
  'packets-vocab.css',
  'packets-voice.css',
];

const OWNED_ROOT_ONLY_CSS_3 = [
  'promo-accessibility-overrides.css',
  'promo-nav-breakpoint.css',
  'promotion-wave3-shell.css',
];

const OWNED_ALL_CSS_9 = [...OWNED_MIRRORED_CSS_6, ...OWNED_ROOT_ONLY_CSS_3];

const OWNED_MIRRORED_HTML_3 = [
  'packets-lesson.html',
  'packets-try.html',
  'public-stage.html',
];

const ALL_MIRRORED_9 = [...OWNED_MIRRORED_CSS_6, ...OWNED_MIRRORED_HTML_3];

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function assertThreeCopyParity(relPath) {
  const rootPath = path.join(ROOT, relPath);
  const pubPath = path.join(PUBLIC_ROOT, relPath);
  const buildPath = path.join(BUILD_ROOT, relPath);
  expect(fs.existsSync(rootPath), `missing root ${relPath}`).toBe(true);
  expect(fs.existsSync(pubPath), `missing public mirror ${relPath}`).toBe(true);
  const h = sha256(rootPath);
  expect(sha256(pubPath), `public mirror mismatch ${relPath}`).toBe(h);
  if (fs.existsSync(BUILD_ROOT)) {
    expect(fs.existsSync(buildPath), `missing build mirror ${relPath}`).toBe(true);
    expect(sha256(buildPath), `build mirror mismatch ${relPath}`).toBe(h);
  }
  if (fs.existsSync(APP_BUILD_ROOT)) {
    const appBuildPath = path.join(APP_BUILD_ROOT, relPath);
    expect(fs.existsSync(appBuildPath), `missing app-build mirror ${relPath}`).toBe(true);
    expect(sha256(appBuildPath), `app-build mirror mismatch ${relPath}`).toBe(h);
  }
}

function checkBalancedCssBraces(src) {
  let depth = 0;
  let inStr = null;
  let inComment = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    const n = src[i + 1];
    if (inComment) {
      if (c === '*' && n === '/') {
        inComment = false;
        i++;
      }
      continue;
    }
    if (inStr) {
      if (c === '\\') {
        i++;
        continue;
      }
      if (c === inStr) inStr = null;
      continue;
    }
    if (c === '/' && n === '*') {
      inComment = true;
      i++;
      continue;
    }
    if (c === '"' || c === "'") {
      inStr = c;
      continue;
    }
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth < 0) return false;
    }
  }
  return depth === 0 && !inStr && !inComment;
}

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try {
      openWindows.pop().close();
    } catch (_) {}
  }
});

describe('Wave 23: 100% Root CSS Parity (80/80), 64/64 Packets HTML Landmarks, & public-stage.html A11y', () => {
  it('A1. Global 80/80 root *.css files have balanced braces and contain prefers-reduced-motion, forced-colors, and :focus-visible', () => {
    const cssFiles = fs
      .readdirSync(ROOT)
      .filter((f) => /\.css$/i.test(f) && fs.statSync(path.join(ROOT, f)).isFile())
      .sort();
    expect(cssFiles.length).toBeGreaterThanOrEqual(80);

    const unbalanced = [];
    const missingRM = [];
    const missingFC = [];
    const missingFV = [];

    for (const f of cssFiles) {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      if (!checkBalancedCssBraces(src)) unbalanced.push(f);
      if (!/@media[^{]*prefers-reduced-motion\s*:\s*(?:reduce|no-preference)/i.test(src)) missingRM.push(f);
      if (!/@media[^{]*forced-colors\s*:\s*active/i.test(src)) missingFC.push(f);
      if (!src.includes(':focus-visible')) missingFV.push(f);
    }

    expect(unbalanced, 'unbalanced CSS braces').toEqual([]);
    expect(missingRM, 'missing prefers-reduced-motion').toEqual([]);
    expect(missingFC, 'missing forced-colors').toEqual([]);
    expect(missingFV, 'missing :focus-visible').toEqual([]);
  });

  it.each(OWNED_ALL_CSS_9)('A2. Owned root CSS %s has balanced braces and explicit :focus-visible outline', (file) => {
    const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
    expect(checkBalancedCssBraces(src), `unbalanced braces in ${file}`).toBe(true);
    expect(src).toMatch(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i);
    expect(src).toMatch(/@media\s*\(\s*forced-colors\s*:\s*active\s*\)/i);
    expect(src).toMatch(/:focus-visible[\s\S]*?outline:\s*3px\s+solid/i);
  });

  it.each(OWNED_ROOT_ONLY_CSS_3)('A3. Root-only promo CSS %s was not duplicated into desktop/web-app/', (file) => {
    expect(fs.existsSync(path.join(ROOT, file))).toBe(true);
    expect(fs.existsSync(path.join(PUBLIC_ROOT, file))).toBe(false);
    expect(fs.existsSync(path.join(BUILD_ROOT, file))).toBe(false);
  });

  it('B1. Global 64/64 packets-*.html pages (excl. story-trail/sel) have <html lang>, viewport meta, <main>, and a working skip-to-main link', () => {
    const packetHtml = fs
      .readdirSync(ROOT)
      .filter(
        (f) =>
          /^packets-.*\.html$/i.test(f) &&
          !/^packets-(story-trail|sel)/i.test(f) &&
          fs.statSync(path.join(ROOT, f)).isFile()
      )
      .sort();
    expect(packetHtml.length).toBeGreaterThanOrEqual(64);

    const failures = [];
    for (const f of packetHtml) {
      const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
      if (!/<html\b[^>]*\blang=/i.test(html)) failures.push(`${f}: missing <html lang=`);
      if (!/name=["']viewport["']/i.test(html)) failures.push(`${f}: missing name="viewport"`);
      if (!/<main\b/i.test(html)) failures.push(`${f}: missing <main`);
      if (!/(href=["']#main["']|skip-link)/i.test(html)) {
        failures.push(`${f}: missing href="#main" or skip-link`);
      }

      const dom = new JSDOM(html);
      const doc = dom.window.document;
      const skip = doc.querySelector('a.skip, a.skip-link');
      const main = doc.querySelector('main');
      if (!skip) {
        failures.push(`${f}: missing a.skip / a.skip-link element`);
      } else if (!main) {
        failures.push(`${f}: missing <main> element`);
      } else {
        const href = skip.getAttribute('href') || '';
        const targetId = href.startsWith('#') ? href.slice(1) : '';
        const target = targetId ? doc.getElementById(targetId) : null;
        if (!target || target !== main) {
          failures.push(`${f}: skip link href="${href}" does not target <main id="${main.id}">`);
        }
      }
      dom.window.close();
    }

    expect(failures).toEqual([]);
  });

  it('B2. packets-lesson.html and packets-try.html preserve runtime DOM hooks (#welcome, #try-main) alongside skip-link/landmark parity', () => {
    const lessonHtml = fs.readFileSync(path.join(ROOT, 'packets-lesson.html'), 'utf8');
    const lessonDom = new JSDOM(lessonHtml);
    const lessonDoc = lessonDom.window.document;
    const lessonSkip = lessonDoc.querySelector('a.skip.skip-link');
    expect(lessonSkip).toBeTruthy();
    expect(lessonSkip.getAttribute('href')).toBe('#welcome');
    expect(lessonDoc.getElementById('welcome')?.tagName).toBe('MAIN');
    expect(lessonDoc.getElementById('welcome')?.getAttribute('tabindex')).toBe('-1');
    lessonDom.window.close();

    const tryHtml = fs.readFileSync(path.join(ROOT, 'packets-try.html'), 'utf8');
    const tryDom = new JSDOM(tryHtml);
    const tryDoc = tryDom.window.document;
    const trySkip = tryDoc.querySelector('a.skip.skip-link');
    expect(trySkip).toBeTruthy();
    expect(trySkip.getAttribute('href')).toBe('#main');
    expect(tryDoc.getElementById('main')?.tagName).toBe('MAIN');
    expect(tryDoc.getElementById('main')?.getAttribute('tabindex')).toBe('-1');
    expect(tryDoc.getElementById('try-main')).toBeTruthy();
    expect(tryDoc.querySelectorAll('style, [style]')).toHaveLength(0);
    tryDom.window.close();
  });

  it('B3. public-stage.html has skip-link, main#main, #stage-sr-status polite live region, reduced-motion, forced-colors, :focus-visible, and live announcements', () => {
    const html = fs.readFileSync(path.join(ROOT, 'public-stage.html'), 'utf8');
    expect(html).toContain('class="skip-link"');
    expect(html).toContain('href="#main"');
    expect(html).toContain('id="main"');
    expect(html).toContain('id="stage-sr-status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toMatch(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i);
    expect(html).toMatch(/@media\s*\(\s*forced-colors\s*:\s*active\s*\)/i);
    expect(html).toContain(':focus-visible');

    // Verify inline <style> has balanced braces
    const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
    expect(styleMatch).toBeTruthy();
    expect(checkBalancedCssBraces(styleMatch[1])).toBe(true);

    // Mount in JSDOM with teaching_workspace_core_module.js to verify runtime live-region updates
    const coreSrc = fs.readFileSync(path.join(ROOT, 'teaching_workspace_core_module.js'), 'utf8');
    const dom = new JSDOM(html, {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://alloflow.test/public-stage.html?title=Science%20Demo',
    });
    const w = dom.window;
    const d = w.document;
    openWindows.push(w);

    const skip = d.querySelector('a.skip-link');
    const main = d.getElementById('main');
    const sr = d.getElementById('stage-sr-status');
    expect(skip?.getAttribute('href')).toBe('#main');
    expect(main?.tagName).toBe('MAIN');
    expect(main?.getAttribute('tabindex')).toBe('-1');
    expect(d.getElementById('stage-root')).toBeTruthy();
    expect(sr?.getAttribute('role')).toBe('status');
    expect(sr?.getAttribute('aria-live')).toBe('polite');
    expect(sr?.getAttribute('aria-atomic')).toBe('true');

    // Execute core module + inline stage script
    w.eval(coreSrc);
    const inlineScripts = [...d.querySelectorAll('script:not([src])')];
    expect(inlineScripts.length).toBeGreaterThanOrEqual(1);
    for (const s of inlineScripts) w.eval(s.textContent);

    // Clicking text-size, theme, and toolbar buttons updates #stage-sr-status politely
    d.getElementById('stage-font-inc').click();
    expect(sr.textContent).toContain('115%');

    d.getElementById('stage-theme-toggle').click();
    expect(sr.textContent).toContain('light');

    d.getElementById('stage-toolbar-toggle').click();
    expect(sr.textContent).toMatch(/hidden/i);
  });

  it.each(ALL_MIRRORED_9)('C1. Mirrored deliverable %s maintains 3-copy SHA-256 parity', (file) => {
    assertThreeCopyParity(file);
  });
});

// WCAG 2.2 layout probes (1.4.12 Text Spacing, 2.5.8 Target Size):
//  1. an element hidden from sighted users on purpose (the pipeline's own off-screen skip link) is not a
//     finding. Before, the 1x1px skip link counted as both "clips text" and "undersized target" on every
//     document, and the fixer spent rounds on it.
//  2. a real finding names the element that failed, so the fixer is not left to guess.
// Both tests run the shipped probe code against a mock layout, the same way
// remediation_wave6_track1_2_2026_11_21.test.js does.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const docSrc = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');

const probe = (() => {
  const start = docSrc.indexOf('const _runWcag22LayoutChecks = (iframe, iframeDoc) => {');
  const end = docSrc.indexOf('const runAxeAudit = async (htmlContent) => {', start);
  return new Function(`${docSrc.slice(start, end)}\nreturn _runWcag22LayoutChecks;`)();
})();

const frame = ({ textEls = [], controls = [] }) => {
  const styles = new Map();
  for (const item of [...textEls, ...controls]) styles.set(item.el, item.cs);
  const iframe = {
    style: { width: '1024px' },
    contentWindow: { getComputedStyle: (el) => styles.get(el) || { display: 'block', visibility: 'visible' } },
  };
  const width = () => (iframe.style.width === '320px' ? 320 : 1024);
  const iframeDoc = {
    head: { appendChild() {} },
    documentElement: { get clientWidth() { return width(); }, get scrollWidth() { return width(); } },
    body: {
      get clientWidth() { return width(); },
      get scrollWidth() { return width(); },
      querySelectorAll: (sel) => (sel.includes('button, input') ? controls : textEls).map((item) => item.el),
    },
    createElement: () => ({ setAttribute() {}, textContent: '', remove() {} }),
  };
  return { iframe, iframeDoc };
};

// The skip link exactly as the pipeline injects it: absolutely positioned, 1x1px, overflow hidden.
const skipLink = () => ({
  el: {
    tagName: 'A',
    textContent: 'Skip to main content',
    outerHTML: '<a href="#main-content" class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden">Skip to main content</a>',
    clientHeight: 1, scrollHeight: 24, clientWidth: 1, scrollWidth: 160,
    getAttribute: () => '',
    getBoundingClientRect: () => ({ width: 1, height: 1, right: -9998, bottom: 1 }),
  },
  cs: { display: 'block', visibility: 'visible', position: 'absolute', overflow: 'hidden', overflowX: 'hidden', overflowY: 'hidden' },
});

// A visible banner with a fixed height that really does clip its text.
const clippedBanner = () => ({
  el: {
    tagName: 'DIV',
    textContent: 'Rain in a Jar: a 4-H Friday Fun activity',
    outerHTML: '<div class="banner" style="height:40px;overflow:hidden">Rain in a Jar: a 4-H Friday Fun activity</div>',
    clientHeight: 40, scrollHeight: 70, clientWidth: 600, scrollWidth: 600,
    getAttribute: () => '',
    getBoundingClientRect: () => ({ width: 600, height: 40, right: 600, bottom: 40 }),
  },
  cs: { display: 'block', visibility: 'visible', position: 'static', overflow: 'hidden', overflowX: 'hidden', overflowY: 'hidden' },
});

// A visible standalone link smaller than 24x24px.
const tinyLink = () => ({
  el: {
    tagName: 'A',
    textContent: 'NASA cloud guide',
    outerHTML: '<a href="https://example.org/clouds">NASA cloud guide</a>',
    getAttribute: () => '',
    getBoundingClientRect: () => ({ width: 110, height: 16, right: 200, bottom: 300 }),
  },
  cs: { display: 'inline-block', visibility: 'visible', position: 'static' },
});

describe('WCAG 2.2 layout probes: hidden elements and named findings', () => {
  it('does not count the off-screen skip link as clipped text or as an undersized target', () => {
    const link = skipLink();
    const { iframe, iframeDoc } = frame({ textEls: [link], controls: [link] });
    const res = probe(iframe, iframeDoc);
    expect(res.skipped).toBe(false);
    expect(res.textSpacing.passed).toBe(true);
    expect(res.textSpacing.clippedCount).toBe(0);
    expect(res.targetSize.passed).toBe(true);
    expect(res.targetSize.undersizedCount).toBe(0);
  });

  it('still reports visible elements that clip text or are too small, and names them', () => {
    const link = skipLink();
    const { iframe, iframeDoc } = frame({ textEls: [link, clippedBanner()], controls: [link, tinyLink()] });
    const res = probe(iframe, iframeDoc);
    expect(res.textSpacing.passed).toBe(false);
    expect(res.textSpacing.clippedCount).toBe(1);
    expect(res.textSpacing.samples).toEqual([
      { tag: 'div', label: 'Rain in a Jar: a 4-H Friday Fun activity', openTag: '<div class="banner" style="height:40px;overflow:hidden">', axis: 'height' },
    ]);
    expect(res.targetSize.passed).toBe(false);
    expect(res.targetSize.undersizedCount).toBe(1);
    expect(res.targetSize.samples).toEqual([
      { tag: 'a', label: 'NASA cloud guide', openTag: '<a href="https://example.org/clouds">', width: 110, height: 16 },
    ]);
  });

  it('does not treat a visible absolutely positioned element as hidden', () => {
    const badge = clippedBanner();
    badge.cs = { ...badge.cs, position: 'absolute' };
    const { iframe, iframeDoc } = frame({ textEls: [badge] });
    expect(probe(iframe, iframeDoc).textSpacing.clippedCount).toBe(1);
  });

  it('builds fix requests that name each failing element and can be routed to its fragment', () => {
    const start = docSrc.indexOf('const _w22Entries = (line, count, samples, describe) => {');
    const end = docSrc.indexOf('const _fixEntries = []', start);
    expect(start).toBeGreaterThan(-1);
    const build = new Function('_w22', `const _wcag22Entries = []; { ${docSrc.slice(start, end)} return _wcag22Entries;`);
    const located = build({
      textSpacing: { passed: false, clippedCount: 1, samples: [{ tag: 'div', label: 'Rain in a Jar: a 4-H Friday Fun activity', openTag: '<div class="banner">', axis: 'height' }] },
      targetSize: { passed: false, undersizedCount: 1, samples: [{ tag: 'a', label: 'NASA cloud guide', openTag: '<a href="https://example.org/clouds">', width: 110, height: 16 }] },
    });
    expect(located).toHaveLength(2);
    expect(located[0].text).toContain('1 element(s) clip text');
    expect(located[0].text).toContain('Affected: <div class="banner"> "Rain in a Jar: a 4-H Friday Fun activity" (clipped height)');
    expect(located[0].snippet).toBe('Rain in a Jar: a 4-H Friday Fun activity');
    expect(located[1].text).toContain('Affected: <a href="https://example.org/clouds"> "NASA cloud guide" (110x16px)');
    expect(located[1].snippet).toBe('NASA cloud guide');

    // More failures than samples, or a label too short to locate: one request for the whole document.
    const unlocated = build({
      textSpacing: { passed: true, clippedCount: 0, samples: [] },
      targetSize: { passed: false, undersizedCount: 12, samples: [{ tag: 'button', label: 'Go', openTag: '<button>', width: 16, height: 16 }] },
    });
    expect(unlocated).toHaveLength(1);
    expect(unlocated[0].snippet).toBe(null);
    expect(unlocated[0].text).toContain('<button> "Go" (16x16px); and 11 more');
  });
});

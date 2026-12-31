// Wave 2 regression tests for:
// 1. 6 live Literacy DI studios quick-nav .sec-ribbon (with board-hide & print-hide classes).
// 2. Educator results workspace .sec-ribbon on packets-district-console.html and packets-qr.html.
// 3. Life skills & support tools .sec-ribbon on packets-life-skills.html, packets-aac.html, packets-sel.html.
// 4. Complete 92/92 <noscript> hygiene across all packets*.html pages (including the 4 newly completed pages).
import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');

function countPageAssets(doc) {
  return 1
    + doc.querySelectorAll('script[src]').length
    + doc.querySelectorAll('link[rel="stylesheet"]').length
    + doc.querySelectorAll('link[rel="icon"]').length;
}

function assertStrictStaticHygiene(html, doc, file) {
  const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
  expect(csp, `${file} has strict default-src CSP`).toContain("default-src 'none'");
  expect(csp, `${file} forbids inline scripts`).toContain("script-src 'self'");
  expect(csp, `${file} forbids inline styles`).toContain("style-src 'self'");
  expect(doc.querySelectorAll('script:not([src])'), `${file} zero inline scripts`).toHaveLength(0);
  expect(doc.querySelectorAll('style'), `${file} zero style blocks`).toHaveLength(0);
  expect(html, `${file} zero inline style attributes`).not.toMatch(/\sstyle\s*=/i);
  expect(html, `${file} zero inline event handlers`).not.toMatch(/\son[a-z]+\s*=/i);

  // Unique <nav aria-label> landmarks across the page
  const navLabels = [...doc.querySelectorAll('nav')].map((n) => n.getAttribute('aria-label') || '');
  expect(navLabels.every(Boolean), `${file} all nav landmarks labeled`).toBe(true);
  expect(new Set(navLabels).size, `${file} unique nav landmark labels`).toBe(navLabels.length);
}

describe('Wave 2 — Literacy Studios quick-nav .sec-ribbon', () => {
  const LITERACY_STUDIOS = [
    ['packets-chain-teach.html', 'wc-hide-board', 'packets-chain-teach.css', 'wc-board-mode', 15],
    ['packets-spelling-teach.html', 'st-hide-board', 'packets-spelling-teach.css', 'st-board-mode', 15],
    ['packets-morphology-teach.html', 'mt-hide-board', 'packets-morphology-teach.css', 'mt-board-mode', 16],
    ['packets-vocab-teach.html', 'vt-hide-board', 'packets-vocab-teach.css', 'vt-board-mode', 18],
    ['packets-fluency-teach.html', 'ft-hide-board', 'packets-fluency-teach.css', 'ft-board-mode', 15],
    ['packets-sentence-teach.html', 'se-hide-board', 'packets-sentence-teach.css', 'se-board-mode', 15],
  ];

  const EXPECTED_LINKS = [
    ['packets-literacy.html', 'Literacy Hub'],
    ['packets-chain-teach.html', 'Word Chaining'],
    ['packets-spelling-teach.html', 'Spelling & Dictation'],
    ['packets-morphology-teach.html', 'Morphology'],
    ['packets-vocab-teach.html', 'Vocabulary'],
    ['packets-fluency-teach.html', 'Fluency & Echo'],
    ['packets-sentence-teach.html', 'Sentence Building'],
    ['packets-reading-plan.html', 'Reading Plans'],
  ];

  it('renders the 8-link Literacy teaching studios ribbon inside <main> on all 6 live literacy studios with board-hide and valid aria-current', () => {
    for (const [file, hideCls, cssFile, boardCls, expectedAssets] of LITERACY_STUDIOS) {
      const html = read(file);
      const doc = new JSDOM(html).window.document;
      const ribbon = doc.querySelector('main nav.sec-ribbon.no-print[aria-label="Literacy teaching studios"]');
      expect(ribbon, `${file} missing literacy studio ribbon`).toBeTruthy();
      expect(ribbon.classList.contains(hideCls), `${file} ribbon carries ${hideCls}`).toBe(true);

      const links = [...ribbon.querySelectorAll('a[href]')];
      expect(links, `${file} ribbon link count`).toHaveLength(8);
      expect(links.map((a) => [a.getAttribute('href'), a.textContent.trim()])).toEqual(EXPECTED_LINKS);

      const current = links.filter((a) => a.getAttribute('aria-current') === 'page');
      expect(current, `${file} exactly one aria-current`).toHaveLength(1);
      expect(current[0].getAttribute('href'), `${file} aria-current matches self`).toBe(file);

      for (const [href] of EXPECTED_LINKS) {
        expect(existsSync(path.join(ROOT, href)), `${file} target ${href} exists`).toBe(true);
      }

      // Confirm CSS hides the board-hide class when board mode is toggled
      const css = read(cssFile);
      expect(css, `${cssFile} hides ${hideCls} in ${boardCls}`).toContain(`body.${boardCls} .${hideCls}`);

      expect(countPageAssets(doc), `${file} asset count unchanged`).toBe(expectedAssets);
      assertStrictStaticHygiene(html, doc, file);
    }
  });
});

describe('Wave 2 — Educator results workspace ribbon on Class progress & QR collect', () => {
  const RESULTS_PAGES = [
    ['packets-district-console.html', 18, 'eighteen'],
    ['packets-qr.html', 12, null],
  ];

  const EXPECTED_LINKS = [
    ['packets-results.html', 'Add up results'],
    ['packets-district-console.html', 'Class progress'],
    ['packets-rti.html', 'RTI & local norms'],
    ['packets-qr.html', 'Collect by QR'],
    ['packets-my-progress.html', 'My progress'],
  ];

  it('renders the 5-link Educator results workspace ribbon inside <main> with valid aria-current and unchanged file counts', () => {
    for (const [file, expectedAssets, expectedFileCountWord] of RESULTS_PAGES) {
      const html = read(file);
      const doc = new JSDOM(html).window.document;
      const ribbon = doc.querySelector('main nav.sec-ribbon.no-print[aria-label="Educator results workspace"]');
      expect(ribbon, `${file} missing Educator results workspace ribbon`).toBeTruthy();

      const links = [...ribbon.querySelectorAll('a[href]')];
      expect(links, `${file} ribbon link count`).toHaveLength(5);
      expect(links.map((a) => [a.getAttribute('href'), a.textContent.trim()])).toEqual(EXPECTED_LINKS);

      const current = links.filter((a) => a.getAttribute('aria-current') === 'page');
      expect(current, `${file} exactly one aria-current`).toHaveLength(1);
      expect(current[0].getAttribute('href'), `${file} aria-current matches self`).toBe(file);

      for (const [href] of EXPECTED_LINKS) {
        expect(existsSync(path.join(ROOT, href)), `${file} target ${href} exists`).toBe(true);
      }

      expect(countPageAssets(doc), `${file} asset count unchanged`).toBe(expectedAssets);
      if (expectedFileCountWord) {
        expect(doc.getElementById('file-count')?.textContent.trim(), `${file} #file-count preserved`).toBe(expectedFileCountWord);
      }
      assertStrictStaticHygiene(html, doc, file);
    }
  });
});

describe('Wave 2 — Life skills, communication & focus quick-nav ribbon', () => {
  const SUPPORT_PAGES = [
    ['packets-life-skills.html', 18, 'eighteen'],
    ['packets-aac.html', 23, 'twenty-three'],
    ['packets-sel.html', 20, 'twenty'],
  ];

  const EXPECTED_LINKS = [
    ['packets.html', 'Packets Home'],
    ['packets-life-skills.html', 'Life Skills & Transition'],
    ['packets-aac.html', 'AAC Boards'],
    ['packets-sel.html', 'Focus & Calm-Down Tools'],
  ];

  it('renders the 4-link Life skills and support tools ribbon inside <main> with valid aria-current and unchanged file counts', () => {
    for (const [file, expectedAssets, expectedFileCountWord] of SUPPORT_PAGES) {
      const html = read(file);
      const doc = new JSDOM(html).window.document;
      const ribbon = doc.querySelector('main nav.sec-ribbon.no-print[aria-label="Life skills and support tools"]');
      expect(ribbon, `${file} missing support tools ribbon`).toBeTruthy();

      const links = [...ribbon.querySelectorAll('a[href]')];
      expect(links, `${file} ribbon link count`).toHaveLength(4);
      expect(links.map((a) => [a.getAttribute('href'), a.textContent.trim()])).toEqual(EXPECTED_LINKS);

      const current = links.filter((a) => a.getAttribute('aria-current') === 'page');
      expect(current, `${file} exactly one aria-current`).toHaveLength(1);
      expect(current[0].getAttribute('href'), `${file} aria-current matches self`).toBe(file);

      for (const [href] of EXPECTED_LINKS) {
        expect(existsSync(path.join(ROOT, href)), `${file} target ${href} exists`).toBe(true);
      }

      expect(countPageAssets(doc), `${file} asset count unchanged`).toBe(expectedAssets);
      expect(doc.getElementById('file-count')?.textContent.trim(), `${file} #file-count preserved`).toBe(expectedFileCountWord);
      assertStrictStaticHygiene(html, doc, file);
    }
  });
});

describe('Wave 2 — Complete 92/92 <noscript> hygiene across all Packets pages', () => {
  const COMPLETED_PAGES = [
    ['packets-pilot-kit.html', 10],
    ['packets-projector.html', 8],
    ['packets-typing-vpat.html', 8],
    ['packets-vpat.html', 10],
  ];

  it('includes a plain-English <noscript><p class="note note-problem"> inside <main> on the 4 remaining pages with strict CSP and heading hygiene', () => {
    for (const [file, expectedAssets] of COMPLETED_PAGES) {
      const html = read(file);
      const doc = new JSDOM(html).window.document;

      const ns = doc.querySelector('main noscript');
      expect(ns, `${file} has <noscript> inside <main>`).toBeTruthy();
      expect(ns.innerHTML, `${file} uses note or note-problem`).toMatch(/class="note(?:\s+note-problem)?"/);
      expect(ns.textContent, `${file} mentions JavaScript`).toContain('JavaScript');
      expect(ns.textContent, `${file} no exclamation marks`).not.toContain('!');
      expect(ns.textContent, `${file} no AI mention`).not.toMatch(/\bAI\b/);
      expect(ns.textContent, `${file} no British spelling`).not.toMatch(/\b(practise|colour|centre|maths|licence|standardise|behaviour|favour|whilst)\b/i);

      const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
      expect(csp, `${file} strict connect-src none`).toContain("connect-src 'none'");

      expect(doc.querySelectorAll('h1'), `${file} single h1`).toHaveLength(1);
      const headings = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));
      for (let i = 1; i < headings.length; i++) {
        expect(headings[i], `${file} no skipped heading at index ${i}`).toBeLessThanOrEqual(headings[i - 1] + 1);
      }

      expect(countPageAssets(doc), `${file} asset count unchanged`).toBe(expectedAssets);
      assertStrictStaticHygiene(html, doc, file);
    }
  });

  it('verifies ALL packets-*.html (91+ non-index) and packets.html (92+ total) pages contain <noscript>', () => {
    const nonIndexPages = readdirSync(ROOT).filter((f) => /^packets-.+\.html$/i.test(f)).sort();
    expect(nonIndexPages.length).toBeGreaterThanOrEqual(91);
    for (const page of nonIndexPages) {
      expect(read(page), `${page} missing <noscript>`).toContain('<noscript');
    }

    const allPacketsPages = readdirSync(ROOT).filter((f) => /^packets.*\.html$/i.test(f)).sort();
    expect(allPacketsPages.length).toBeGreaterThanOrEqual(92);
    for (const page of allPacketsPages) {
      expect(read(page), `${page} missing <noscript>`).toContain('<noscript');
    }
  });
});

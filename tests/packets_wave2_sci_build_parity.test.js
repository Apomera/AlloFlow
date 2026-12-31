// Wave 2 verification suite:
// 1. Science labs quick-nav .sec-ribbon across all 6 standalone science labs (zero added CSS/JS assets).
// 2. Vanity redirects (/math, /literacy, /reading) in dev-tools/build_packets_site.cjs.
// 3. Automated WCAG 2.1 AA audit coverage for /packets-math.html and /packets-literacy.html in dev-tools/check_packets_a11y.cjs.
// 4. IT Guide (packets-it.html) parity for Math Hub & Tool Chooser and Literacy Hub & Tool Chooser while preserving strict invariants.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');

const SCIENCE_LAB_PAGES = [
  ['packets-optics.html', 13],
  ['packets-magnetism.html', 12],
  ['packets-physics.html', 13],
  ['packets-chemistry.html', 12],
  ['packets-genetics.html', 12],
  ['packets-dna.html', 13],
];

const EXPECTED_RIBBON_LINKS = [
  ['packets-stem-suite.html', 'All 10 STEM Labs'],
  ['packets-optics.html', 'Optics & Waves'],
  ['packets-magnetism.html', 'Magnetism'],
  ['packets-physics.html', 'Physics Mechanics'],
  ['packets-chemistry.html', 'Chemistry'],
  ['packets-genetics.html', 'Genetics'],
  ['packets-dna.html', 'DNA & CRISPR'],
  ['packets-graphcalc.html', 'Math Labs'],
];

describe('Wave 2 — 6 Science Labs quick-nav ribbon', () => {
  it('renders nav.sec-ribbon[aria-label="Science labs workspace"] inside <main> with 8 valid links, exact aria-current, and unchanged asset counts', () => {
    for (const [file, expectedTotalAssets] of SCIENCE_LAB_PAGES) {
      const html = read(file);
      const doc = new JSDOM(html).window.document;
      const ribbon = doc.querySelector('main nav.sec-ribbon.no-print[aria-label="Science labs workspace"]');
      expect(ribbon, `${file} missing Science labs ribbon`).toBeTruthy();
      expect(ribbon.querySelector('.sec-ribbon-label')?.textContent.trim(), `${file} ribbon label`).toBe('Science labs');

      const links = [...ribbon.querySelectorAll('a[href]')];
      expect(links, `${file} ribbon link count`).toHaveLength(8);
      expect(links.map((a) => [a.getAttribute('href'), a.textContent.trim()]), `${file} ribbon links`).toEqual(EXPECTED_RIBBON_LINKS);

      const current = links.filter((a) => a.getAttribute('aria-current') === 'page');
      expect(current, `${file} exactly one aria-current`).toHaveLength(1);
      expect(current[0].getAttribute('href'), `${file} aria-current href`).toBe(file);

      for (const [href] of EXPECTED_RIBBON_LINKS) {
        const clean = href.split('#')[0].split('?')[0];
        expect(existsSync(path.join(ROOT, clean)), `${file} broken link ${href}`).toBe(true);
      }

      const totalAssets = 1
        + doc.querySelectorAll('script[src]').length
        + doc.querySelectorAll('link[rel="stylesheet"]').length
        + doc.querySelectorAll('link[rel="icon"]').length;
      expect(totalAssets, `${file} asset count unchanged`).toBe(expectedTotalAssets);
      expect(html, `${file} has noscript`).toContain('<noscript>');
      expect(html, `${file} no inline style`).not.toMatch(/\sstyle=/i);
      expect(html, `${file} no inline handler`).not.toMatch(/\son[a-z]+=/i);
    }
  });
});

describe('Wave 2 — Build vanity redirects & a11y sweep parity', () => {
  it('emits /math, /literacy, and /reading vanity redirects only when those hub pages are included', () => {
    const site = require('../dev-tools/build_packets_site.cjs');

    const withHubs = site.redirectsText(['packets-math.html', 'packets-literacy.html']);
    expect(withHubs).toContain('/math /packets-math.html 302');
    expect(withHubs).toContain('/literacy /packets-literacy.html 302');
    expect(withHubs).toContain('/reading /packets-literacy.html 302');

    const mathOnly = site.redirectsText(['packets-math.html']);
    expect(mathOnly).toContain('/math /packets-math.html 302');
    expect(mathOnly).not.toContain('/literacy /packets-literacy.html 302');
    expect(mathOnly).not.toContain('/reading /packets-literacy.html 302');

    const litOnly = site.redirectsText(['packets-literacy.html']);
    expect(litOnly).not.toContain('/math /packets-math.html 302');
    expect(litOnly).toContain('/literacy /packets-literacy.html 302');
    expect(litOnly).toContain('/reading /packets-literacy.html 302');

    const withoutHubs = site.redirectsText(['packets.html']);
    expect(withoutHubs).not.toContain('/math /packets-math.html 302');
    expect(withoutHubs).not.toContain('/literacy /packets-literacy.html 302');
    expect(withoutHubs).not.toContain('/reading /packets-literacy.html 302');

    const allPages = readdirSync(ROOT).filter((f) => /^packets[\w-]*\.html$/.test(f)).sort();
    expect(allPages).toContain('packets-math.html');
    expect(allPages).toContain('packets-literacy.html');
    const fullRedir = site.redirectsText(allPages);
    expect(fullRedir).toContain('/math /packets-math.html 302');
    expect(fullRedir).toContain('/literacy /packets-literacy.html 302');
    expect(fullRedir).toContain('/reading /packets-literacy.html 302');
  });

  it('registers /packets-math.html (#mh-title) and /packets-literacy.html (#lh-title) in dev-tools/check_packets_a11y.cjs', () => {
    const a11ySrc = read('dev-tools/check_packets_a11y.cjs');
    expect(a11ySrc).toMatch(/\['math hub',\s*'\/packets-math\.html',\s*'#mh-title'\]/);
    expect(a11ySrc).toMatch(/\['literacy hub',\s*'\/packets-literacy\.html',\s*'#lh-title'\]/);

    const mathDoc = new JSDOM(read('packets-math.html')).window.document;
    const litDoc = new JSDOM(read('packets-literacy.html')).window.document;
    expect(mathDoc.querySelector('#mh-title')).toBeTruthy();
    expect(litDoc.querySelector('#lh-title')).toBeTruthy();
  });
});

describe('Wave 2 — IT Guide parity (packets-it.html)', () => {
  it('documents packets-math.html and packets-literacy.html while keeping strict CSP, proof count, single product name, and copy invariants intact', () => {
    const raw = read('packets-it.html');
    const doc = new JSDOM(raw).window.document;
    const text = doc.body.textContent.replace(/\s+/g, ' ');

    expect(raw).toContain('<code>packets-math.html</code>');
    expect(raw).toContain('<code>packets-literacy.html</code>');
    expect(text).toContain('Math Hub & Tool Chooser (packets-math.html)');
    expect(text).toContain('Literacy Hub & Tool Chooser (packets-literacy.html)');

    expect(doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content')).toBe(
      "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'"
    );
    expect(raw.split('AlloFlow Packets').length - 1).toBe(1);

    const loaded = [...doc.querySelectorAll('link[href], script[src]')].map((n) => n.getAttribute('href') || n.getAttribute('src'));
    expect(loaded).toEqual(['packets-mark.svg', 'packets.css', 'packets-verify.css', 'packets-page.js']);

    const PROMISES = /\b(?:safe|safely|safety|safer|unsafe|secure|securely|security|insecure|guarantee[ds]?|certif\w*|compliant|compliance|tamper-?proof|trusted|bulletproof)\b/i;
    const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
    const cleaned = raw.replace(/Content-Security-Policy/gi, '').replace(/unsafe-(?:inline|eval|hashes)/g, '');
    expect(PROMISES.exec(cleaned)).toBeNull();
    expect(BRITISH.exec(raw)).toBeNull();
    expect(text).not.toContain('!');

    const urls = raw.match(/(?:https?:|wss?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'<>)]*/gi) || [];
    expect(urls).toEqual([
      'https://github.com/Apomera/AlloFlow',
      'https://github.com/Apomera/AlloFlow/blob/main/docs/packets-file-formats.md',
    ]);

    const BLOCK = 'title, h1, h2, h3, p, li, span, legend, label, button, option, td, th';
    const aiSentences = (str) => str.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/).filter((s) => /\bAI\b/.test(s));
    const blocks = [...doc.querySelectorAll(BLOCK)].filter((node) => !node.querySelector(BLOCK));
    const foundAi = blocks.flatMap((node) => aiSentences(node.textContent)).concat(aiSentences(doc.querySelector('meta[name="description"]').getAttribute('content')));
    expect(foundAi).toHaveLength(4);
  });
});

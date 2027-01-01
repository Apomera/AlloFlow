// Tests for Math Hub & Tool Chooser (packets-math.html), Math workspace navigation,
// Home Wizard #math-checks branch, secondary headers, studio clarity, and count parity.
import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const CORE_MATH_RIBBON_PAGES = [
  ['packets-math.html', 'Math Hub'],
  ['packets-math-pathway.html', 'Guided Pathway'],
  ['packets-math-practice.html', 'Fact Practice'],
  ['packets-check.html', 'Math Check'],
  ['packets-manipulatives.html', 'Manipulatives'],
  ['packets-math-routines.html', 'Visual Lessons'],
  ['packets-math-studio.html', 'Intervention Studio'],
  ['packets-math-placement.html', '6–12 Placement'],
  ['packets-math-secondary.html', 'Secondary Maker'],
];

const EXPECTED_MATH_HREFS = [
  'packets-math-pathway.html',
  'packets-math-practice.html',
  'packets-check.html',
  'packets-manipulatives.html',
  'packets-math-routines.html',
  'packets-math-studio.html',
  'packets-math-placement.html',
  'packets-math-secondary.html',
  'packets-math-teach.html',
  'packets-place-value-teach.html',
  'packets-area-model-teach.html',
  'packets-fraction-teach.html',
  'packets-time-teach.html',
  'packets-balance-teach.html',
  'packets-number-line-teach.html',
  'packets-word-problem-teach.html',
  'packets-ratio-teach.html',
  'packets-coord-teach.html',
  'packets-geom-teach.html',
  'packets-data-teach.html',
  'packets-stem-suite.html',
  'packets-graphcalc.html',
  'packets-algebra.html',
  'packets-stats.html',
  'packets-calculus.html',
  'packets-stem-lab.html',
  'packets-symbol-runner.html#mode=math_make_10',
  'packets-story-trail.html#subject=math',
  'packets-life-skills.html',
  'packets-packs.html#subject=math',
  'packets-class.html',
  'packets-lesson-block.html',
  'packets-week-planner.html',
];

function openMathHub(url = 'https://packets.test/packets-math.html') {
  const dom = new JSDOM(read('packets-math.html'), {
    url,
    runScripts: 'outside-only',
  });
  opened.push(dom.window);
  dom.window.eval(read('packets-page.js'));
  dom.window.eval(read('packets-math.js'));
  return dom;
}

describe('Math Hub & Tool Chooser (packets-math.html): security, a11y, and completeness', () => {
  it('enforces strict zero-network CSP, zero inline scripts/styles/handlers, clean heading hierarchy, and accurate file counts', () => {
    const html = read('packets-math.html');
    const doc = new JSDOM(html).window.document;

    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content');
    expect(csp).toBe("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'");
    expect(doc.querySelector('meta[name="referrer"]')?.getAttribute('content')).toBe('no-referrer');

    expect(doc.querySelectorAll('script:not([src])')).toHaveLength(0);
    expect(doc.querySelectorAll('style')).toHaveLength(0);
    expect(doc.querySelectorAll('[style]')).toHaveLength(0);
    expect(html).not.toMatch(/\son[a-z]+\s*=/i);
    expect(html).not.toMatch(/https?:\/\//i);

    // Each hub includes the local Page Reader and its stylesheet.
    const scripts = doc.querySelectorAll('script[src]').length;
    const styles = doc.querySelectorAll('link[rel="stylesheet"]').length;
    const icons = doc.querySelectorAll('link[rel="icon"]').length;
    expect(scripts).toBe(3);
    expect(styles).toBe(3);
    expect(icons).toBe(1);
    expect(1 + scripts + styles + icons).toBe(8);
    expect(html).toContain('eight files');

    // Product name written once in #product-name; zero British spellings; clean headings
    expect((html.match(/AlloFlow Packets/g) || []).length).toBe(1);
    expect(doc.getElementById('product-name')?.textContent).toBe('AlloFlow Packets');
    expect(doc.querySelectorAll('h1')).toHaveLength(1);
    expect(doc.querySelector('main#main[tabindex="-1"]')).toBeTruthy();
    expect(doc.querySelector('a.skip[href="#main"]')).toBeTruthy();
    expect(html).toContain('<noscript>');

    const headings = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));
    for (let i = 1; i < headings.length; i++) {
      expect(headings[i], `heading jump at index ${i}`).toBeLessThanOrEqual(headings[i - 1] + 1);
    }

    const visibleText = doc.body.textContent || '';
    expect(visibleText).not.toMatch(/\b(colour|behaviour|favourite|organise|customise|practise|centre|programme)\b/i);

    // AI wording only in exact proof-line sentence
    const aiMatches = visibleText.match(/\bAI\b/g) || [];
    expect(aiMatches.length).toBe(1);
    expect(doc.querySelector('.proof-line')?.textContent).toBe('This page runs without AI. No account. Nothing you choose leaves your device.');

    // Comparison table structure
    const compareRows = doc.querySelectorAll('#compare table.mh-compare-table tbody tr');
    expect(compareRows.length).toBe(8);
  });

  it('links every math activity and cross-curricular math mode to an existing local file', () => {
    const doc = new JSDOM(read('packets-math.html')).window.document;
    const hrefs = [...doc.querySelectorAll('main a[href]')].map((a) => a.getAttribute('href'));
    for (const href of hrefs) {
      if (href.startsWith('#') || href === './') continue;
      const cleanPath = href.split('#')[0].split('?')[0];
      expect(existsSync(path.join(ROOT, cleanPath)), `missing target ${href}`).toBe(true);
    }
    for (const expected of EXPECTED_MATH_HREFS) {
      expect(hrefs, `expected math link ${expected}`).toContain(expected);
    }
  });

  it('has zero non-comment AI mentions in packets-math.js and zero external URLs in packets-math.css', () => {
    const jsNoComments = read('packets-math.js')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    expect(jsNoComments).not.toMatch(/\bAI\b/);
    const css = read('packets-math.css');
    expect(css).not.toMatch(/@import|url\(|@font-face/i);
  });
});

describe('Math Hub interactive filtering (packets-math.js)', () => {
  it('mounts the Reading Comfort bar and filters tools by goal, grade band, keyword, and hash preset', () => {
    const dom = openMathHub();
    const d = dom.window.document;

    // Reading Comfort bar mounted inside .mh-hero
    expect(d.querySelector('.mh-hero #udl-comfort-bar')).toBeTruthy();

    const visibleCards = () => [...d.querySelectorAll('[data-mh-card]')].filter((c) => !c.hidden);
    const totalCards = d.querySelectorAll('[data-mh-card]').length;
    expect(totalCards).toBeGreaterThanOrEqual(30);
    expect(visibleCards().length).toBe(totalCards);
    expect(d.getElementById('mh-clear').hidden).toBe(true);
    expect(d.getElementById('mh-empty').hidden).toBe(true);

    // Filter by Teach Live
    d.querySelector('[data-mh-role="teach"]').click();
    const teachCards = visibleCards();
    expect(teachCards.length).toBeGreaterThanOrEqual(14);
    expect(teachCards.length).toBeLessThan(totalCards);
    expect(teachCards.every((c) => (c.getAttribute('data-role') || '').split(/\s+/).includes('teach'))).toBe(true);
    expect(d.getElementById('mh-clear').hidden).toBe(false);

    // Combine with Grades 6-8
    d.querySelector('[data-mh-grade="68"]').click();
    const teach68 = visibleCards();
    expect(teach68.length).toBeGreaterThanOrEqual(5);
    expect(teach68.some((c) => c.getAttribute('href') === 'packets-ratio-teach.html' || c.querySelector('a[href="packets-ratio-teach.html"]'))).toBe(true);
    expect(teach68.some((c) => c.getAttribute('href') === 'packets-coord-teach.html' || c.querySelector('a[href="packets-coord-teach.html"]'))).toBe(true);

    // Reset via Clear button
    d.getElementById('mh-clear').click();
    expect(visibleCards().length).toBe(totalCards);
    expect(d.getElementById('mh-clear').hidden).toBe(true);

    // Keyword searches across cross-curricular and advanced math modes
    const search = d.getElementById('mh-search');
    const searchFor = (q) => {
      search.value = q;
      search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      return visibleCards().map((c) => c.getAttribute('href') || c.querySelector('a[href]')?.getAttribute('href'));
    };

    expect(searchFor('make 10')).toContain('packets-symbol-runner.html#mode=math_make_10');
    expect(searchFor('money')).toContain('packets-life-skills.html');
    expect(searchFor('riemann')).toContain('packets-calculus.html');
    expect(searchFor('sat')).toContain('packets-math-pathway.html#zen=1');
    expect(searchFor('fractions')).toContain('packets-fraction-teach.html');

    // Empty state + reset
    expect(searchFor('zzzznomatch999')).toEqual([]);
    expect(d.getElementById('mh-empty').hidden).toBe(false);
    d.getElementById('mh-empty-clear').click();
    expect(d.getElementById('mh-empty').hidden).toBe(true);
    expect(visibleCards().length).toBe(totalCards);
  });

  it('applies hash presets on load (#role=labs&grade=912 and #q=slope)', () => {
    const dom1 = openMathHub('https://packets.test/packets-math.html#role=labs&grade=912');
    const d1 = dom1.window.document;
    const shown1 = [...d1.querySelectorAll('[data-mh-card]')].filter((c) => !c.hidden);
    expect(shown1.length).toBeGreaterThanOrEqual(4);
    expect(shown1.some((c) => c.getAttribute('href') === 'packets-calculus.html' || c.querySelector('a[href="packets-calculus.html"]'))).toBe(true);
    expect(d1.querySelector('[data-mh-role="labs"]').getAttribute('aria-pressed')).toBe('true');
    expect(d1.querySelector('[data-mh-grade="912"]').getAttribute('aria-pressed')).toBe('true');

    const dom2 = openMathHub('https://packets.test/packets-math.html#q=slope');
    const d2 = dom2.window.document;
    expect(d2.getElementById('mh-search').value).toBe('slope');
    const shown2 = [...d2.querySelectorAll('[data-mh-card]')].filter((c) => !c.hidden);
    expect(shown2.some((c) => c.getAttribute('href') === 'packets-coord-teach.html' || c.querySelector('a[href="packets-coord-teach.html"]'))).toBe(true);
  });
});

describe('Home Wizard #math-checks, Quick-Find, unified Math workspace ribbon & count parity', () => {
  it('routes Give a quick check -> Math to #math-checks with 5 math check options and Math Hub shortcut', () => {
    const dom = new JSDOM(read('packets.html'), {
      url: 'https://packets.test/packets.html',
      runScripts: 'outside-only',
    });
    opened.push(dom.window);
    dom.window.eval(read('packets-page.js'));
    const d = dom.window.document;

    // Visit #progress -> Math goes to #math-checks
    dom.window.location.hash = '#progress';
    dom.window.dispatchEvent(new dom.window.HashChangeEvent('hashchange'));
    const mathLink = [...d.querySelectorAll('.guide-subjects a')].find((a) => a.textContent.includes('Math'));
    expect(mathLink?.getAttribute('href')).toBe('#math-checks');

    // Visit #math-checks -> 5 math check destinations + Math Hub shortcut
    dom.window.location.hash = '#math-checks';
    dom.window.dispatchEvent(new dom.window.HashChangeEvent('hashchange'));
    const hrefs = [...d.querySelectorAll('.guide-next a[href]')].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual([
      'packets-check.html?via=math-checks',
      'packets-math-placement.html?via=math-checks',
      'packets-math-secondary.html?via=math-checks#check-mode',
      'packets-manipulatives.html?via=math-checks#check-mode',
      'packets-symbol-runner.html?via=math-checks#check-mode&mode=math_make_10',
    ]);
    expect(d.querySelector('.guide-shortcut')?.getAttribute('href')).toBe('packets-math.html?via=math-checks');

    // Quick-Find resolves math concepts and Math Hub
    const qf = d.getElementById('home-quick-find-input');
    const findFirst = (query) => {
      qf.value = query;
      qf.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      return [...d.querySelectorAll('#home-quick-find a')].map((a) => a.pathname.replace(/^\//, ''));
    };
    expect(findFirst('math hub')).toContain('packets-math.html');
    expect(findFirst('riemann')).toContain('packets-calculus.html');
    expect(findFirst('make 10')).toContain('packets-symbol-runner.html');
    expect(findFirst('money')).toContain('packets-life-skills.html');
  });

  it('includes the unified Math workspace ribbon on all 9 core math pages and restores All tools on 6-12 pages', () => {
    for (const [file, currentLabel] of CORE_MATH_RIBBON_PAGES) {
      const doc = new JSDOM(read(file)).window.document;
      const ribbon = doc.querySelector('nav.sec-ribbon[aria-label="Math workspace"]');
      expect(ribbon, `${file} missing Math workspace ribbon`).toBeTruthy();
      const links = [...ribbon.querySelectorAll('a[href]')];
      expect(links.length, `${file} ribbon link count`).toBe(10);
      const current = links.filter((a) => a.getAttribute('aria-current') === 'page');
      expect(current, `${file} aria-current count`).toHaveLength(1);
      expect(current[0].getAttribute('href'), `${file} current href`).toBe(file);
      expect(current[0].textContent.trim(), `${file} current label`).toBe(currentLabel);
    }

    for (const secFile of ['packets-math-placement.html', 'packets-math-secondary.html']) {
      const doc = new JSDOM(read(secFile)).window.document;
      const menu = doc.querySelector('header details.top-menu');
      expect(menu, `${secFile} missing details.top-menu`).toBeTruthy();
      expect(menu.querySelector('a[href="packets-math.html"]')).toBeTruthy();
      expect(menu.textContent).toContain('Math teaching studios');
    }
  });

  it('clarifies Math Intervention Studio, links Quick Naming Math from Fact Practice, and fixes stale counts across files', () => {
    const studioDoc = new JSDOM(read('packets-math-studio.html')).window.document;
    expect(studioDoc.querySelectorAll('.math-role-compare .math-role-card')).toHaveLength(3);
    expect(studioDoc.querySelectorAll('.math-studio-groups .math-studio-group')).toHaveLength(3);
    expect(read('packets-math-studio.html')).toContain('Visual Math Lessons (23)');
    expect(read('packets-math-studio.html')).not.toContain('Visual Math Lessons (20)');
    expect(read('packets-math-studio.html')).not.toContain('20 visual math lessons');

    const factPractice = read('packets-math-practice.html');
    expect(factPractice).toContain('packets-symbol-runner.html#mode=math_make_10');

    const secondary = read('packets-math-secondary.html');
    const secondaryDoc = new JSDOM(secondary).window.document;
    expect(secondaryDoc.querySelector('.kicker').textContent).toContain('33 units');
    expect(secondaryDoc.querySelector('label[for="ms-unit-search"]').textContent).toContain('33 units');
    expect(secondary).toContain('Rational &amp; Integers (11)');
    expect(secondary).toContain('Proportions &amp; Algebra (11)');
    expect(secondary).toContain('Linear, Geometry &amp; Data (11)');
    expect(secondary).not.toContain('24 Developmental Units');

    expect(read('packets-math-routines.html')).toContain('Number (1–23)');
    expect(read('packets-math-routines.html')).not.toContain('Number (1–20)');

    expect(read('packets.html')).toContain('18 live');
    expect(read('packets.html')).not.toContain('14 live');
    expect(read('packets-about.html')).toContain('Eighteen live on-screen Direct Instruction teaching studios');
    expect(read('packets-about.html')).not.toContain('Fourteen live on-screen');

    const lb = require('../packets_lesson_block.js');
    expect(lb.STUDIO_CATALOG.visual_math.label).toBe('Visual Math Lessons (23)');
    const wp = require('../packets_week_planner.js');
    expect(wp.STUDIO_MAP.visual_math.label).toBe('Visual Math Lessons (23)');

    const sw = read('packets-offline-sw.js');
    expect(sw).toContain("'packets-math.html'");
    expect(sw).toContain("'packets-math.css'");
    expect(sw).toContain("'packets-math.js'");
    expect(sw).toContain("'math': 'packets-math.html'");

    const css = read('packets.css');
    expect(css).toMatch(/@media \(max-width:\s*44rem\)\s*\{\s*\.sec-ribbon\s*\{[^}]*flex-wrap:\s*nowrap;[^}]*overflow-x:\s*auto;/);
  });

  it('syncs active filters to URL hash via replaceState while preserving query params', () => {
    const dom = openMathHub('https://packets.test/packets-math.html?via=math-checks');
    const d = dom.window.document;
    d.querySelector('[data-mh-role="teach"]').click();
    d.querySelector('[data-mh-grade="68"]').click();
    expect(dom.window.location.search).toBe('?via=math-checks');
    expect(dom.window.location.hash).toBe('#role=teach&grade=68');

    const search = d.getElementById('mh-search');
    search.value = 'slope';
    search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    expect(dom.window.location.hash).toBe('#role=teach&grade=68&q=slope');

    d.getElementById('mh-clear').click();
    expect(dom.window.location.search).toBe('?via=math-checks');
    expect(dom.window.location.hash).toBe('');
    expect(d.getElementById('mh-copy-link').hidden).toBe(true);
  });

  it('shows Copy link when filtered, copies URL to clipboard, and wires STEM Suite compare + Results-to-Hub follow-ups', async () => {
    const dom = openMathHub('https://packets.test/packets-math.html');
    const d = dom.window.document;
    const copyBtn = d.getElementById('mh-copy-link');
    expect(copyBtn.hidden).toBe(true);
    let copied = '';
    Object.defineProperty(dom.window.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (txt) => { copied = txt; return Promise.resolve(); } },
    });
    d.querySelector('[data-mh-role="teach"]').click();
    d.querySelector('[data-mh-grade="68"]').click();
    expect(copyBtn.hidden).toBe(false);
    copyBtn.click();
    await Promise.resolve();
    expect(copied).toBe('https://packets.test/packets-math.html#role=teach&grade=68');
    expect(d.getElementById('mh-status').textContent).toContain('copied');

    // STEM Suite collapsible comparison guide
    const suiteDoc = new JSDOM(read('packets-stem-suite.html')).window.document;
    expect(suiteDoc.querySelectorAll('#suite-compare table.suite-compare-table tbody tr')).toHaveLength(5);
    const suiteHrefs = [...suiteDoc.querySelectorAll('#suite-compare a[href]')].map((a) => a.getAttribute('href'));
    expect(suiteHrefs).toContain('packets-stem-lab.html');
    expect(suiteHrefs).toContain('packets-math.html#role=teach&grade=68');

    // Results-to-Hub contextual follow-up links in packets_followup.js
    const fu = require('../packets_followup.js');
    expect(fu.hubFilterLinkForSpec({ target: 'math_fractions', name: 'Fraction Comparison', href: 'packets-fraction-teach.html' }))
      .toMatchObject({ hub: 'math', href: 'packets-math.html#role=teach&q=fractions' });
    expect(fu.hubFilterLinkForSpec({ target: 'morphology', name: 'Multisyllabic Words & Morphology', href: 'packets-morphology.html' }))
      .toMatchObject({ hub: 'literacy', href: 'packets-literacy.html#role=teach&q=morphology' });

    const card = fu.renderFollowupCard(d, {
      hasAny: true,
      scope: 'group',
      scopeLabel: '3 students',
      list: [
        { target: 'math_facts', name: 'Math Facts', missedCount: 4, reviewCount: 2, items: ['7x8'], buttonLabel: 'Practice Math Facts', href: 'packets-math-practice.html' },
        { target: 'math_fractions', name: 'Fractions', missedCount: 3, reviewCount: 1, items: ['3/4'], buttonLabel: 'Practice Fractions', href: 'packets-manipulatives.html' },
        { target: 'morphology', name: 'Morphology', missedCount: 2, reviewCount: 1, items: ['unhappy'], buttonLabel: 'Practice Morphology', href: 'packets-morphology.html' },
      ],
    });
    const hubLinks = [...card.querySelectorAll('a.followup-hub-link')];
    expect(hubLinks).toHaveLength(2);
    expect(hubLinks.map((a) => [a.getAttribute('data-followup-hub'), a.getAttribute('href')])).toEqual([
      ['math', 'packets-math.html#role=teach&q=facts'],
      ['literacy', 'packets-literacy.html#role=teach&q=morphology'],
    ]);
  });
});

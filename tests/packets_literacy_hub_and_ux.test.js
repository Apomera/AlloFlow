// Tests for Literacy Hub & Tool Chooser (packets-literacy.html), client-side filtering & hash presets
// (packets-literacy.js), unified Reading workspace ribbons, and Screener wayfinding ribbons.
import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const READING_RIBBON_LINKS = [
  ['packets-literacy.html', 'Literacy Hub'],
  ['packets-pathway.html', 'Guided Pathway'],
  ['packets-make.html', 'Phonics'],
  ['packets-vocab.html', 'Vocabulary'],
  ['packets-read-along.html', 'Read-Along'],
  ['packets-maze.html', 'Maze'],
  ['packets-sound-check.html', 'Screeners'],
  ['packets-morphology.html', '6–12 Word Study'],
  ['packets-comprehension.html', 'Comprehension'],
  ['packets-grammar.html', 'Grammar & Writing'],
];

const CORE_LITERACY_RIBBON_PAGES = [
  ['packets-literacy.html', 'Literacy Hub'],
  ['packets-pathway.html', 'Guided Pathway'],
  ['packets-make.html', 'Phonics'],
  ['packets-vocab.html', 'Vocabulary'],
  ['packets-read-along.html', 'Read-Along'],
  ['packets-maze.html', 'Maze'],
  ['packets-morphology.html', '6–12 Word Study'],
  ['packets-comprehension.html', 'Comprehension'],
  ['packets-grammar.html', 'Grammar & Writing'],
];

const COMPANION_LITERACY_RIBBON_PAGES = [
  'packets-choice.html',
  'packets-reading-plan.html',
  'packets-story-trail.html',
];

const SCREENER_RIBBON_PAGES = [
  ['packets-sound-check.html', 'Sound Skills (K–2 Phonemic)'],
  ['packets-cat.html', 'Word Reading (K–5 Decoding)'],
  ['packets-literacy-cbm.html', 'Fluency CBM (ORF · NWF · LNF · RAN)'],
];

const EXPECTED_LITERACY_HREFS = [
  // Section 1: Student self-paced
  'packets-pathway.html#zen=1',
  'packets-pathway.html',
  'packets-story-trail.html',
  'packets-story-trail.html#subject=vocab',
  'packets-symbol-runner.html#mode=letter_sounds',
  'packets-symbol-runner.html#check-mode',
  'packets-typing.html#zen=1',
  'allopedia-k3.html',
  'pae-study.html',
  'packets-packs.html#subject=reading',
  // Section 2: Teach live + 6 studios
  'packets-chain-teach.html',
  'packets-spelling-teach.html',
  'packets-morphology-teach.html',
  'packets-vocab-teach.html',
  'packets-fluency-teach.html',
  'packets-sentence-teach.html',
  'packets-make.html#teach=1',
  'packets-make.html#help=dynamic',
  'packets-reading-plan.html',
  'packets-present-export.html',
  'packets-pictures.html',
  'packets-lesson-block.html',
  'packets-week-planner.html',
  // Section 3: Build file or screener
  'packets-make.html#help=standard',
  'packets-vocab.html#practice-mode',
  'packets-vocab.html#check-mode',
  'packets-read-along.html',
  'packets-maze.html#check-mode',
  'packets-choice.html',
  'packets-choice.html#mode=writing',
  'packets-sound-check.html',
  'packets-cat.html',
  'packets-literacy-cbm.html',
  'packets-sound-skills-guide.html',
  'packets-voice.html',
  'packets-class.html',
  // Section 4: Grades 6-12 Reading, Writing & Word Study
  'packets-morphology.html',
  'packets-comprehension.html',
  'packets-grammar.html',
  'packets-packs.html#path=path_912_reading',
  // Results & cross-hub strip
  'packets-my-progress.html',
  'packets-results.html',
  'packets-district-console.html',
  'packets-rti.html',
  'packets-math.html',
];

function openLiteracyHub(url = 'https://packets.test/packets-literacy.html') {
  const dom = new JSDOM(read('packets-literacy.html'), {
    url,
    runScripts: 'outside-only',
  });
  opened.push(dom.window);
  dom.window.eval(read('packets-page.js'));
  dom.window.eval(read('packets-literacy.js'));
  return dom;
}

describe('Literacy Hub & Tool Chooser (packets-literacy.html): security, a11y, and completeness', () => {
  it('enforces strict zero-network CSP, zero inline scripts/styles/handlers, clean headings, and accurate file counts', () => {
    const html = read('packets-literacy.html');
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

    // Product name once in #product-name; zero in CSS/JS
    expect((html.match(/AlloFlow Packets/g) || []).length).toBe(1);
    expect(doc.getElementById('product-name')?.textContent).toBe('AlloFlow Packets');
    expect(read('packets-literacy.css')).not.toContain('AlloFlow Packets');
    expect(read('packets-literacy.js')).not.toContain('AlloFlow Packets');

    // Structural landmarks & hero hook for comfort bar
    expect(doc.querySelectorAll('h1')).toHaveLength(1);
    expect(doc.querySelector('main#main[tabindex="-1"]')).toBeTruthy();
    expect(doc.querySelector('a.skip[href="#main"]')).toBeTruthy();
    expect(doc.querySelector('section.lh-hero')).toBeTruthy();
    expect(doc.querySelector('header details.top-menu > summary')?.textContent.trim()).toBe('All tools');
    expect(doc.querySelector('header details.top-menu > nav[aria-label="Other Packets tools"]')).toBeTruthy();
    expect(html).toContain('<noscript>');

    // No skipped heading levels
    const headings = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));
    for (let i = 1; i < headings.length; i++) {
      expect(headings[i], `heading jump at index ${i}`).toBeLessThanOrEqual(headings[i - 1] + 1);
    }

    // Zero British spellings
    const visibleText = doc.body.textContent || '';
    expect(visibleText).not.toMatch(/\b(colour|behaviour|favourite|organise|customise|practise|centre|programme|standardise|licence|whilst|maths|marking|marked)\b/i);

    // Exact 1 AI mention in HTML body inside .proof-line
    const aiMatches = visibleText.match(/\bAI\b/g) || [];
    expect(aiMatches.length).toBe(1);
    expect(doc.querySelector('.proof-line')?.textContent).toBe('This page runs without AI. No account. Nothing you choose leaves your device.');

    // Comparison table structure (8-9 rows contrasting core literacy tools)
    const compareRows = doc.querySelectorAll('#compare table.lh-compare-table tbody tr');
    expect(compareRows.length).toBeGreaterThanOrEqual(8);
    expect(compareRows.length).toBeLessThanOrEqual(9);
  });

  it('links all 27+ literacy destinations and results strip targets to existing local files', () => {
    const doc = new JSDOM(read('packets-literacy.html')).window.document;
    const hrefs = [...doc.querySelectorAll('main a[href]')].map((a) => a.getAttribute('href'));
    for (const href of hrefs) {
      if (href.startsWith('#') || href === './') continue;
      const cleanPath = href.split('#')[0].split('?')[0];
      expect(existsSync(path.join(ROOT, cleanPath)), `missing target ${href}`).toBe(true);
    }
    for (const expected of EXPECTED_LITERACY_HREFS) {
      expect(hrefs, `expected literacy link ${expected}`).toContain(expected);
    }
  });

  it('has zero non-comment AI mentions in packets-literacy.js and zero external URLs in packets-literacy.css', () => {
    const jsNoComments = read('packets-literacy.js')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    expect(jsNoComments).not.toMatch(/\bAI\b/);
    const css = read('packets-literacy.css');
    expect(css).not.toMatch(/@import|url\(|@font-face/i);
  });
});

describe('Literacy Hub interactive filtering (packets-literacy.js)', () => {
  it('filters tools by goal, grade band, keyword searches, keyboard shortcuts, and empty reset', () => {
    const dom = openLiteracyHub();
    const d = dom.window.document;

    // Reading Comfort bar mounted inside .lh-hero by packets-page.js
    expect(d.querySelector('.lh-hero #udl-comfort-bar')).toBeTruthy();

    const visibleCards = () => [...d.querySelectorAll('[data-lh-card]')].filter((c) => !c.hidden);
    const cardHrefs = (cards) => cards.flatMap((c) => [...c.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')));
    const totalCards = d.querySelectorAll('[data-lh-card]').length;
    expect(totalCards).toBeGreaterThanOrEqual(30);
    expect(visibleCards().length).toBe(totalCards);
    expect(d.getElementById('lh-clear').hidden).toBe(true);
    expect(d.getElementById('lh-empty').hidden).toBe(true);
    expect(d.getElementById('lh-status').textContent).toContain(`Showing all ${totalCards} literacy tools`);

    // Filter by Teach Live
    d.querySelector('[data-lh-role="teach"]').click();
    const teachCards = visibleCards();
    expect(teachCards.length).toBeGreaterThanOrEqual(12);
    expect(teachCards.length).toBeLessThan(totalCards);
    expect(teachCards.every((c) => (c.getAttribute('data-role') || '').split(/\s+/).includes('teach'))).toBe(true);
    expect(cardHrefs(teachCards)).toContain('packets-chain-teach.html');
    expect(cardHrefs(teachCards)).toContain('packets-sentence-teach.html');
    expect(d.getElementById('lh-clear').hidden).toBe(false);

    // Combine with K-2
    d.querySelector('[data-lh-grade="k2"]').click();
    const teachK2 = visibleCards();
    expect(teachK2.length).toBeGreaterThanOrEqual(5);
    expect(cardHrefs(teachK2)).toContain('packets-chain-teach.html');
    expect(cardHrefs(teachK2)).toContain('packets-spelling-teach.html');
    expect(cardHrefs(teachK2)).toContain('packets-make.html#teach=1');

    // Reset via Clear button
    d.getElementById('lh-clear').click();
    expect(visibleCards().length).toBe(totalCards);
    expect(d.getElementById('lh-clear').hidden).toBe(true);

    // Keyword searches across all core literacy topics
    const search = d.getElementById('lh-search');
    const searchFor = (q) => {
      search.value = q;
      search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      return cardHrefs(visibleCards());
    };

    expect(searchFor('phonics')).toContain('packets-make.html#help=standard');
    expect(searchFor('fluency')).toContain('packets-literacy-cbm.html');
    expect(searchFor('comprehension')).toContain('packets-comprehension.html');
    expect(searchFor('writing')).toContain('packets-choice.html#mode=writing');
    expect(searchFor('spelling')).toContain('packets-spelling-teach.html');
    expect(searchFor('typing')).toContain('packets-typing.html#zen=1');
    expect(searchFor('vocabulary')).toContain('packets-vocab.html#practice-mode');
    expect(searchFor('orf')).toContain('packets-literacy-cbm.html');
    expect(searchFor('maze')).toContain('packets-maze.html#check-mode');
    expect(searchFor('morphology')).toContain('packets-morphology.html');
    expect(searchFor('grammar')).toContain('packets-grammar.html');
    expect(searchFor('adult')).toContain('pae-study.html');

    // Escape clears search input
    search.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(search.value).toBe('');
    expect(visibleCards().length).toBe(totalCards);

    // '/' keyboard shortcut focuses #lh-search
    d.body.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: '/', bubbles: true }));
    expect(d.activeElement).toBe(search);

    // Empty state + reset
    expect(searchFor('zzzznomatch999')).toEqual([]);
    expect(d.getElementById('lh-empty').hidden).toBe(false);
    d.getElementById('lh-empty-clear').click();
    expect(d.getElementById('lh-empty').hidden).toBe(true);
    expect(visibleCards().length).toBe(totalCards);
  });

  it('applies hash presets on load (#role=secondary&grade=912, #q=orf) and hashchange', () => {
    const dom1 = openLiteracyHub('https://packets.test/packets-literacy.html#role=secondary&grade=912');
    const d1 = dom1.window.document;
    const shown1 = [...d1.querySelectorAll('[data-lh-card]')].filter((c) => !c.hidden);
    expect(shown1.length).toBeGreaterThanOrEqual(5);
    const hrefs1 = shown1.flatMap((c) => [...c.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')));
    expect(hrefs1).toContain('packets-morphology.html');
    expect(hrefs1).toContain('packets-comprehension.html');
    expect(hrefs1).toContain('packets-grammar.html');
    expect(d1.querySelector('[data-lh-role="secondary"]').getAttribute('aria-pressed')).toBe('true');
    expect(d1.querySelector('[data-lh-grade="912"]').getAttribute('aria-pressed')).toBe('true');

    // Dynamic hashchange updates filter state
    dom1.window.location.hash = '#role=student&grade=k2';
    dom1.window.dispatchEvent(new dom1.window.HashChangeEvent('hashchange'));
    expect(d1.querySelector('[data-lh-role="student"]').getAttribute('aria-pressed')).toBe('true');
    expect(d1.querySelector('[data-lh-grade="k2"]').getAttribute('aria-pressed')).toBe('true');

    const dom2 = openLiteracyHub('https://packets.test/packets-literacy.html#q=orf');
    const d2 = dom2.window.document;
    expect(d2.getElementById('lh-search').value).toBe('orf');
    const shown2 = [...d2.querySelectorAll('[data-lh-card]')].filter((c) => !c.hidden);
    const hrefs2 = shown2.flatMap((c) => [...c.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')));
    expect(hrefs2).toContain('packets-literacy-cbm.html');

    // Interactive filter clicks sync cleanly to URL hash and clear back to empty
    const dom3 = openLiteracyHub('https://packets.test/packets-literacy.html?via=reading');
    const d3 = dom3.window.document;
    d3.querySelector('[data-lh-role="teach"]').click();
    d3.querySelector('[data-lh-grade="k2"]').click();
    expect(dom3.window.location.search).toBe('?via=reading');
    expect(dom3.window.location.hash).toBe('#role=teach&grade=k2');
    expect(d3.getElementById('lh-copy-link').hidden).toBe(false);
    d3.getElementById('lh-clear').click();
    expect(dom3.window.location.search).toBe('?via=reading');
    expect(dom3.window.location.hash).toBe('');
    expect(d3.getElementById('lh-copy-link').hidden).toBe(true);
  });
});

describe('Unified Reading workspace & Screener wayfinding ribbons across literacy pages', () => {
  it('includes the unified 10-link Reading workspace ribbon with accurate aria-current across all 12 literacy pages', () => {
    for (const [file, currentLabel] of CORE_LITERACY_RIBBON_PAGES) {
      const html = read(file);
      const doc = new JSDOM(html).window.document;
      const ribbon = doc.querySelector('nav.sec-ribbon[aria-label="Reading workspace"]');
      expect(ribbon, `${file} missing Reading workspace ribbon`).toBeTruthy();
      expect(ribbon.classList.contains('no-print'), `${file} ribbon missing no-print`).toBe(true);
      const links = [...ribbon.querySelectorAll('a[href]')];
      expect(links.map((a) => [a.getAttribute('href'), a.textContent.trim()]), `${file} ribbon links`).toEqual(READING_RIBBON_LINKS);
      const current = links.filter((a) => a.getAttribute('aria-current') === 'page');
      expect(current, `${file} aria-current count`).toHaveLength(1);
      expect(current[0].getAttribute('href'), `${file} current href`).toBe(file);
      expect(current[0].textContent.trim(), `${file} current label`).toBe(currentLabel);
    }

    for (const file of COMPANION_LITERACY_RIBBON_PAGES) {
      const html = read(file);
      const doc = new JSDOM(html).window.document;
      const ribbon = doc.querySelector('nav.sec-ribbon[aria-label="Reading workspace"]');
      expect(ribbon, `${file} missing Reading workspace ribbon`).toBeTruthy();
      expect(ribbon.classList.contains('no-print'), `${file} ribbon missing no-print`).toBe(true);
      const links = [...ribbon.querySelectorAll('a[href]')];
      expect(links.map((a) => [a.getAttribute('href'), a.textContent.trim()]), `${file} ribbon links`).toEqual(READING_RIBBON_LINKS);
      expect(links.filter((a) => a.getAttribute('aria-current') === 'page'), `${file} should not falsely mark another page current`).toHaveLength(0);
    }

    // Preserve exact class="sec-ribbon no-print" contract asserted by packets_secondary_deep_enhance.test.js
    for (const secPage of ['packets-morphology.html', 'packets-comprehension.html', 'packets-grammar.html']) {
      expect(read(secPage), secPage).toContain('class="sec-ribbon no-print"');
    }
  });

  it('preserves the Choose a literacy screener ribbon and prepends Literacy Hub on all 3 screener pages', () => {
    for (const [file, currentLabel] of SCREENER_RIBBON_PAGES) {
      const doc = new JSDOM(read(file)).window.document;
      const ribbon = doc.querySelector('nav.sec-ribbon[aria-label="Choose a literacy screener"][data-screener-wayfinding="1"]');
      expect(ribbon, `${file} missing screener ribbon`).toBeTruthy();
      const links = [...ribbon.querySelectorAll('a[href]')];
      expect(links.map((a) => [a.getAttribute('href'), a.textContent.trim()]), `${file} screener links`).toEqual([
        ['packets-literacy.html', 'Literacy Hub'],
        ['packets-sound-check.html', 'Sound Skills (K–2 Phonemic)'],
        ['packets-cat.html', 'Word Reading (K–5 Decoding)'],
        ['packets-literacy-cbm.html', 'Fluency CBM (ORF · NWF · LNF · RAN)'],
      ]);
      const current = links.filter((a) => a.getAttribute('aria-current') === 'page');
      expect(current, `${file} aria-current count`).toHaveLength(1);
      expect(current[0].getAttribute('href'), `${file} current href`).toBe(file);
      expect(current[0].textContent.trim(), `${file} current label`).toBe(currentLabel);
    }
  });
});

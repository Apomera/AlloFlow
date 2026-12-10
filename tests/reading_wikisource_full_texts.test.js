import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const LIB = path.join(ROOT, 'reading_library');
const importer = require(path.join(LIB, 'import_wikisource_full_texts.js'));
const wikibooks = require(path.join(LIB, 'import_wikibooks_full_texts.js'));
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const words = (text) => (String(text || '').trim().match(/\S+/g) || []).length;

describe('Wikisource cards promoted to public-domain full texts', () => {
  const index = readJson(path.join(LIB, 'index.json'));
  const slugs = Object.keys(importer.DOCUMENTS);

  it('promotes exactly the audited documents, keeping slug, file, and core index placement', () => {
    expect(slugs).toHaveLength(13);
    for (const slug of slugs) {
      const entry = index.books.find((b) => b.slug === slug);
      expect(entry, slug).toBeTruthy();
      expect(entry.file).toBe('books/' + slug + '.json');
      expect(entry.contentType).toBe('public-domain-full-text');
      expect(entry.indexTier).toBeUndefined();
      const book = readJson(path.join(LIB, entry.file));
      expect(book.slug).toBe(slug);
      expect(entry.wordCount).toBe(book.stats.words);
      expect(entry.pageCount).toBe(book.pages.length);
      // A promoted excerpt card drops "(Excerpt)" from its title.
      expect(book.title).not.toMatch(/excerpt/i);
    }
  });

  it('records a passed public-domain check and a pinned revision for every text', () => {
    for (const slug of slugs) {
      const book = readJson(path.join(LIB, 'books', slug + '.json'));
      expect(book.sourceId).toBe('wikisource');
      expect(book.license).toBe('Public Domain');
      expect(book.usagePolicy).toMatchObject({ access: 'mirrored', ai: true, attributionRequired: true, shareAlike: false });
      expect(book.mirror.licenseCheckedOn.templates.every((t) => /^Template:(PD-|Pd-)/.test(t))).toBe(true);
      expect(book.mirror.licenseCheckedOn.templates.length).toBeGreaterThan(0);
      expect(book.source.url).toMatch(/^https:\/\/en\.wikisource\.org\/w\/index\.php\?title=.+&oldid=\d+$/);
      expect(book.source.url).toContain('oldid=' + book.pinnedRevision);
      expect(book.pages.every((p) => p.sourceUrl === book.source.url)).toBe(true);
      expect(book.pages[0].text).toMatch(/^Source note: /);
      expect(book.pages[0].text).toMatch(/public domain: /);
      expect(['5', '6']).toContain(book.level);
      const text = book.pages.map((p) => p.text).join('\n');
      // No Wikisource chrome, scan furniture, or dashes added by AlloFlow text.
      expect(text).not.toMatch(/\[sig\]|↑|This work was published before January 1|Public domainPublic domain/);
      expect(book.pages[0].text).not.toMatch(/[–—]/);
      expect(book.description).not.toMatch(/[–—]/);
    }
  });

  it('fails closed on a page without a public-domain license', () => {
    const { JSDOM } = require(require.resolve('jsdom', { paths: [path.join(ROOT, 'desktop/web-app/node_modules')] }));
    const check = (html, templates) => {
      const dom = new JSDOM(html);
      try { return importer.licenseCheck({ templates }, dom.window.document); } finally { dom.window.close(); }
    };
    const pdBox = '<div class="licenseContainer">This work is in the public domain in the United States.</div>';
    expect(check(pdBox, ['Template:PD-US']).ok).toBe(true);
    expect(check('<p>No license here.</p>', []).ok).toBe(false);
    expect(check(pdBox, []).ok).toBe(false);
    expect(check('<div class="licenseContainer">Creative Commons Attribution-ShareAlike</div>', ['Template:CC-BY-SA-4.0']).ok).toBe(false);
    expect(check('<div class="licenseContainer">Public domain in the US; Creative Commons elsewhere</div>', ['Template:PD-US']).ok).toBe(false);
  });

  it('points to the Monroe Doctrine and Four Freedoms passages on the right pages', () => {
    for (const [slug, phrase] of [
      ['wikisource-monroe-doctrine-source-card', 'not to be considered as subjects for future colonization'],
      ['wikisource-monroe-doctrine-source-card', 'dangerous to our peace and safety'],
      ['wikisource-four-freedoms-speech-source-card', 'four essential human freedoms'],
    ]) {
      const book = readJson(path.join(LIB, 'books', slug + '.json'));
      const page = book.pages.findIndex((p) => p.text.includes(phrase)) + 1;
      expect(page, phrase).toBeGreaterThan(1);
      expect(book.pages[0].text).toContain('is on page ' + page + '.');
    }
  });

  it('gives Rights of Man a chapter menu for both parts', () => {
    const book = readJson(path.join(LIB, 'books', 'wikisource-rights-of-man-source-card.json'));
    const tops = book.pages.map((p) => p.text.split('\n')[0]);
    expect(tops.filter((line) => /^Part (One|Two): /.test(line)).length).toBeGreaterThanOrEqual(15);
    expect(tops).toContain('Part Two: Chapter V. Ways and means of improving the condition of Europe, interspersed with miscellaneous observations');
  });

  it('keeps every clause of Magna Carta', () => {
    const book = readJson(path.join(LIB, 'books', 'wikisource-magna-carta-source-card.json'));
    const text = book.pages.map((p) => p.text).join('\n\n');
    for (let n = 1; n <= 63; n++) expect(text, 'clause ' + n).toMatch(new RegExp('(^|\\n)' + n + '\\. '));
  });

  it('the card generator does not turn a promoted text back into a card', () => {
    const source = fs.readFileSync(path.join(LIB, 'import_open_source_cards.js'), 'utf8');
    expect(source).toMatch(/const promoted = fs\.existsSync\(target\) && !\/card\|excerpt\//);
  });
});

describe('chapter pagination keeps every block', () => {
  it('keeps a page that holds one long paragraph on its own', () => {
    const long = (n) => Array.from({ length: n }, (_, i) => 'word' + i).join(' ') + '.';
    const blocks = [
      { kind: 'text', text: long(500) },
      { kind: 'text', text: long(600) },
      { kind: 'text', text: long(500) },
      { kind: 'text', text: long(40) },
    ];
    const pages = wikibooks.chapterPages('Chapter 1: Test', blocks);
    const total = pages.reduce((sum, page) => sum + words(page), 0);
    expect(total).toBe(words('Chapter 1: Test') + 500 + 600 + 500 + 40);
  });
});

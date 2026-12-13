import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = resolve(process.cwd());
const LIB = path.join(ROOT, 'reading_library');
const index = JSON.parse(fs.readFileSync(path.join(LIB, 'index.json'), 'utf8'));
const cardIndex = JSON.parse(fs.readFileSync(path.join(LIB, 'index_cards.json'), 'utf8'));
const entries = index.books.concat(cardIndex.books);
const importer = require(path.join(LIB, 'import_extended_catalog_sources.js'));

const PROVIDERS = new Set([
  'open-textbook-library',
  'wikibooks',
  'core-knowledge',
  'pressbooks',
  'standard-ebooks',
  'book-dash',
  'oapen',
  'doab',
  'mit-ocw',
  'ncbi-bookshelf',
]);
const extended = entries.filter((entry) => PROVIDERS.has(entry.sourceId));

const bookCache = new Map();
function readBook(entry) {
  if (!bookCache.has(entry.file)) {
    bookCache.set(entry.file, JSON.parse(fs.readFileSync(path.join(LIB, entry.file), 'utf8')));
  }
  return bookCache.get(entry.file);
}

// Featured Wikibooks promoted to text-only in-app books (2026-12-08).
const wikibooksImporter = require(path.join(LIB, 'import_wikibooks_full_texts.js'));
const promotedWikibooks = new Set(extended
  .filter((entry) => entry.sourceId === 'wikibooks' && entry.contentType === 'open-textbook-full-text')
  .map((entry) => entry.slug));
// Open Textbook Library titles promoted to text-only books (Pressbooks pilot,
// import_pressbooks_full_texts.js).
const promotedOtl = new Set(extended
  .filter((entry) => entry.sourceId === 'open-textbook-library' && entry.contentType === 'open-textbook-full-text')
  .map((entry) => entry.slug));

describe('extended reading source catalog', () => {
  it('publishes the complete OTL metadata snapshot and curated discovery sources', () => {
    const counts = Object.fromEntries([...PROVIDERS].map((provider) => [
      provider,
      extended.filter((entry) => entry.sourceId === provider).length,
    ]));
    expect(counts['open-textbook-library']).toBeGreaterThanOrEqual(1000);
    expect(counts.wikibooks).toBe(50);
    expect(counts['core-knowledge']).toBe(4);
    for (const provider of [
      'pressbooks',
      'standard-ebooks',
      'oapen',
      'doab',
      'mit-ocw',
      'ncbi-bookshelf',
    ]) {
      expect(counts[provider]).toBe(1);
    }
    expect(counts['book-dash']).toBeGreaterThanOrEqual(1001);
  });

  it('keeps the original discovery hubs link-only and outside mirroring and AI workflows', () => {
    const discoveryHubs = extended.filter((entry) => !/^book-dash-\d+-/.test(entry.slug) &&
      !promotedWikibooks.has(entry.slug) && !promotedOtl.has(entry.slug));
    expect(discoveryHubs.length).toBeGreaterThanOrEqual(1061 - promotedWikibooks.size - promotedOtl.size);
    for (const entry of discoveryHubs) {
      const book = readBook(entry);
      expect(book.usagePolicy).toMatchObject({
        access: 'link-only',
        mirror: false,
        adapt: false,
        ai: false,
        commercial: false,
      });
      expect(book.pages).toHaveLength(3);
      expect(book.pages.every((page) => page.img === null)).toBe(true);
      expect(book.source.url).toMatch(/^https:\/\//);
      expect(book.licenseAudit.source).toMatch(/^https:\/\//);
    }
  }, 30000);

  it('records OTL CC0 metadata separately from each linked title license', () => {
    const otl = extended.filter((entry) => entry.sourceId === 'open-textbook-library');
    for (const entry of otl) {
      const book = readBook(entry);
      expect(book.externalRecordId).toMatch(/^\d+$/);
      if (promotedOtl.has(entry.slug)) {
        // A promoted title opens the book's own site and keeps its catalog record.
        expect(book.source.catalogUrl).toMatch(/^https:\/\/open\.umn\.edu\/opentextbooks\/textbooks\//);
        expect(book.usagePolicy).toMatchObject({ access: 'mirrored', attributionRequired: true });
        expect(book.language).toBe('English');
        continue;
      }
      expect(book.source.url).toMatch(/^https:\/\/open\.umn\.edu\/opentextbooks\/textbooks\//);
      expect(book.usagePolicy.metadataLicense).toBe('CC0 1.0');
      expect(book.usagePolicy.linkedContentLicense).toBeTruthy();
      expect(book.language).toBe('Not specified');
      expect(book.langCode).toBe('und');
    }
  }, 30000);

  it('pins every featured Wikibooks card to an exact attributed revision', () => {
    const wikibooks = extended.filter((entry) => entry.sourceId === 'wikibooks');
    expect(wikibooks).toHaveLength(50);
    for (const entry of wikibooks) {
      const book = readBook(entry);
      expect(book.pinnedRevision).toMatch(/^\d+$/);
      expect(book.source.url).toMatch(/[?&]oldid=\d+$/);
      expect(book.usagePolicy.pinnedRevision).toBe(book.pinnedRevision);
      expect(book.license).toMatch(/CC BY-SA 4\.0/);
    }
  }, 30000);

  it('promotes exactly the audited Wikibooks to credited, share-alike, revision-pinned texts', () => {
    const idOf = (slug) => Number(/^wikibooks-featured-(\d+)-/.exec(slug)[1]);
    const included = Object.keys(wikibooksImporter.INCLUDE).map(Number).sort((a, b) => a - b);
    expect([...promotedWikibooks].map(idOf).sort((a, b) => a - b)).toEqual(included);
    expect(included.length).toBeGreaterThan(0);
    for (const entry of extended.filter((e) => e.sourceId === 'wikibooks')) {
      const book = readBook(entry);
      if (!promotedWikibooks.has(entry.slug)) {
        // Code, notation and third-party quotations stay link-only.
        expect(book.usagePolicy.access).toBe('link-only');
        continue;
      }
      expect(wikibooksImporter.KEEP_AS_CARD[idOf(entry.slug)]).toBeUndefined();
      expect(book.license).toBe('CC BY-SA 4.0');
      expect(book.licenseUrl).toBe('https://creativecommons.org/licenses/by-sa/4.0/');
      expect(book.authors).toEqual(['Wikibooks contributors']);
      expect(book.usagePolicy).toMatchObject({ access: 'mirrored', attributionRequired: true, shareAlike: true });
      expect(book.mirror.siteLicense).toMatch(/creativecommons\.org\/licenses\/by-sa\/4\.0/);
      expect(book.mirror.chapterRevisions.length).toBeGreaterThan(0);
      expect(book.source.attributionUrl).toMatch(/action=history$/);
      // The first page credits contributors, states the license, and says what was left out.
      expect(book.pages[0].text).toMatch(/^Source note: .*Wikibooks contributors.*CC BY-SA 4\.0/);
      for (const page of book.pages) {
        expect(page.img).toBeNull();
        expect(page.sourceUrl).toMatch(/^https:\/\/en\.wikibooks\.org\/w\/index\.php\?title=.+&oldid=\d+$/);
      }
      expect(book.stats.pages).toBe(book.pages.length);
      expect(entry.pageCount).toBe(book.pages.length);
      expect(entry.wordCount).toBe(book.stats.words);
    }
  }, 30000);

  it('parses quoted OTL CSV records and confines alternate catalog outputs', () => {
    expect(importer.parseCsv('A,B\n1,"two, ""quoted"" words"\n')).toEqual([
      ['A', 'B'],
      ['1', 'two, "quoted" words'],
    ]);
    expect(importer.catalogOutputPath(['--catalog-output', 'catalog-test.json']))
      .toBe(path.join(LIB, 'catalog-test.json'));
    expect(() => importer.catalogOutputPath(['--catalog-output', '../outside.json'])).toThrow();
  });
});

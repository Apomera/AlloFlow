import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const LIB = path.join(ROOT, 'reading_library');
const importer = require(path.join(LIB, 'import_government_full_texts.js'));
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

describe('U.S. government cards promoted to full texts', () => {
  const index = readJson(path.join(LIB, 'index.json'));
  const slugs = Object.keys(importer.DOCUMENTS);

  it('promotes only pages whose site states the text may be copied', () => {
    expect(slugs.sort()).toEqual([
      'noaa-estuaries-card', 'noaa-marine-debris-card', 'noaa-tides-and-water-levels-card', 'usgs-groundwater-science-card',
      'usgs-plate-tectonics-card', 'usgs-science-of-earthquakes-excerpt', 'usgs-volcanoes-affect-climate-excerpt',
      'usgs-water-cycle-excerpt',
    ]);
    for (const slug of slugs) {
      const doc = importer.DOCUMENTS[slug];
      const rights = importer.RIGHTS[doc.rights];
      expect(rights.url).toMatch(/^https:\/\/(www\.usgs\.gov|oceanservice\.noaa\.gov)\//);
      // Every page comes from a site its rights statement covers.
      expect(rights.hosts).toContain(new URL(rights.url).host);
      for (const url of doc.pages) expect(rights.hosts).toContain(new URL(url).host);
    }
  });

  it('writes credited, mirrored texts that keep slug, file, and index placement', () => {
    for (const slug of slugs) {
      const entry = index.books.find((b) => b.slug === slug);
      expect(entry, slug).toBeTruthy();
      expect(entry.contentType).toBe('science-article');
      const book = readJson(path.join(LIB, entry.file));
      expect(entry.wordCount).toBe(book.stats.words);
      expect(book.usagePolicy).toMatchObject({ access: 'mirrored', ai: true, attributionRequired: true });
      expect(book.pages[0].text).toMatch(/^Source note: /);
      expect(book.pages[0].text).toContain(importer.RIGHTS[importer.DOCUMENTS[slug].rights].statement);
      expect(book.mirror.rightsStatement.url).toBe(book.licenseUrl);
      const text = book.pages.map((p) => p.text).join('\n');
      expect(text).not.toMatch(/©|all rights reserved|Sources\/Usage:|icon made by/i);
      expect(book.pages.every((p) => !p.img)).toBe(true);
    }
  });

  it('gives each multi-page tutorial a chapter per web page', () => {
    for (const slug of ['noaa-estuaries-card', 'noaa-tides-and-water-levels-card']) {
      const book = readJson(path.join(LIB, 'books', slug + '.json'));
      const chapters = book.pages.map((p) => p.text.split('\n')[0]).filter((line) => /^Chapter \d+: /.test(line));
      expect(chapters).toHaveLength(12);
      expect(chapters.some((line) => /^Chapter \d+: Tides and Water Levels$/.test(line))).toBe(false);
    }
  });

  it('keeps NASA and www.noaa.gov education pages as link-only cards (no text license)', () => {
    for (const slug of ['nasa-space-place-comets-card', 'nasa-climate-kids-water-cycle-card', 'nasa-black-holes-science-card',
      'noaa-ocean-acidification-card', 'noaa-el-nino-la-nina-card']) {
      const entry = index.books.find((b) => b.slug === slug) || readJson(path.join(LIB, 'index_cards.json')).books.find((b) => b.slug === slug);
      expect(entry.contentType, slug).toMatch(/card/);
    }
  });

  it('points the three repaired cards at live official pages', () => {
    const urls = {
      'noaa-severe-weather-card': 'https://www.nssl.noaa.gov/education/svrwx101/',
      'noaa-satellites-card': 'https://www.nesdis.noaa.gov/about/k-12-education',
      'usgs-plate-tectonics-card': 'https://pubs.usgs.gov/gip/dynamic/dynamic.html',
    };
    for (const [slug, url] of Object.entries(urls)) {
      expect(readJson(path.join(LIB, 'books', slug + '.json')).source.url).toBe(url);
      expect(index.books.find((b) => b.slug === slug).source.url).toBe(url);
    }
  });

  it('reads 1990s pages: keeps body text and headings, drops italic captions and figure links', () => {
    const JSDOM = require(path.join(LIB, 'import_wikibooks_full_texts.js')).loadJsdom();
    const html = '<html><body><img src="t.gif" alt="Title"><P>Body text with a <I>term</I> in it,<BR>\nsplit by one break.<BR><BR>' +
      'Second paragraph.<BR><IMG SRC="f.gif"><BR><P><I>A caption. (Photograph courtesy of someone.)</I>' +
      '<H5><A HREF="fig.html">Figure [55 k]</A></H5><H2><I>A section</I></H2><UL><LI>One point</UL></body></html>';
    const { blocks } = importer.extractPage(html, { container: 'body', legacyHtml: true }, JSDOM);
    expect(blocks).toEqual([
      { kind: 'text', text: 'Body text with a term in it, split by one break.' },
      { kind: 'text', text: 'Second paragraph.' },
      { kind: 'heading', text: 'A section' },
      { kind: 'text', text: '• One point' },
    ]);
  });

  it('keeps lowered and raised text', () => {
    const text = (slug) => readJson(path.join(LIB, 'books', slug + '.json')).pages.map((p) => p.text).join('\n');
    expect(text('usgs-volcanoes-affect-climate-excerpt')).toContain('CO₂');
    expect(text('noaa-tides-and-water-levels-card')).toContain('390³');
  });
});

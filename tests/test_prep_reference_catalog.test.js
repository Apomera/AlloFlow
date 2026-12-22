import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = path.resolve(import.meta.dirname, '..');
const require = createRequire(import.meta.url);
const { collectReferences } = require(path.join(root, 'dev-tools', 'build_test_prep_reference_catalog.cjs'));
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'test_prep', 'reference_catalog.json'), 'utf8'));
const source = fs.readFileSync(path.join(root, 'test_prep_hub_source.jsx'), 'utf8');
const standardBuilder = fs.readFileSync(path.join(root, '_build_test_prep_hub_module.js'), 'utf8');
const releaseBuilder = fs.readFileSync(path.join(root, 'dev-tools', 'build_test_prep_hub_release.cjs'), 'utf8');

describe('test prep reference catalog', () => {
  it('provides readable publication metadata for the DOI collection', () => {
    const doiRecords = Object.entries(catalog).filter(([url]) => url.startsWith('https://doi.org/'));
    // 4486e116ec added curated 'explicit-override' records (45), replacing 12 fallbacks.
    const resolved = doiRecords.filter(([, detail]) => ['Crossref', 'pack-authored', 'explicit-override'].includes(detail.metadataSource));
    const crossrefResolved = doiRecords.filter(([, detail]) => detail.metadataSource === 'Crossref');
    const fallback = doiRecords.filter(([, detail]) => detail.metadataSource === 'fallback');
    expect(doiRecords.length).toBeGreaterThanOrEqual(200);
    expect(resolved.length).toBeGreaterThanOrEqual(280);
    expect(crossrefResolved.length).toBeGreaterThanOrEqual(100);
    expect(fallback.length).toBeLessThanOrEqual(20);
    for (const [, detail] of resolved) {
      expect(detail.title.length).toBeGreaterThan(8);
      expect(detail.summary.length).toBeGreaterThan(40);
      expect(detail.credibility.length).toBeGreaterThan(40);
    }
  });

  it('renders the title, organization, brief summary, and credibility explanation', () => {
    // 1f75aef80a: own-property lookup by a stringified key.
    expect(source).toContain("Object.prototype.hasOwnProperty.call(TEST_PREP_REFERENCE_CATALOG, refKey)) return TEST_PREP_REFERENCE_CATALOG[refKey];");
    expect(source).toContain('Brief source summary:');
    expect(source).toContain('Why this source is credible:');
    expect(source).toContain('source.organization');
  });

  it('lazy-loads the mirrored reference catalog instead of embedding it in the hub bundle', () => {
    // The standard entry point delegates to the release builder. Keep the
    // validated catalog on disk in test_prep/reference_catalog.json and hydrate
    // TEST_PREP_REFERENCE_CATALOG on demand instead of inlining ~1.36 MB.
    expect(standardBuilder).toContain('build_test_prep_hub_release.cjs');
    expect(releaseBuilder).toContain("const referenceCatalogPath = path.join(root, 'test_prep', 'reference_catalog.json');");
    expect(releaseBuilder).toContain("const TEST_PREP_REFERENCE_CATALOG = {};");
    expect(releaseBuilder).not.toContain('JSON.stringify(referenceCatalog)');
    expect(source).toContain("const TEST_PREP_REFERENCE_CATALOG_URL = './test_prep/reference_catalog.json';");
    expect(source).toContain('function testPrepLoadReferenceCatalog(options)');
  });

  it('preserves item-bank metadata while retaining asset-authored fallback behavior', () => {
    const protectedUrl = 'https://example.test/item-bank-source';
    const assetUrl = 'https://example.test/asset-only-source';
    const richUrl = 'https://example.test/richer-existing-source';
    const canonicalDetail = {
      title: 'Canonical item-bank title',
      organization: 'Canonical item-bank organization',
      summary: 'Canonical item-bank summary',
      credibility: 'Canonical item-bank credibility',
      metadataSource: 'pack-authored',
    };
    const syntheticCatalog = {
      [protectedUrl]: canonicalDetail,
      [assetUrl]: { title: 'Earlier fallback title' },
      [richUrl]: {
        title: 'Existing detailed scholarly title',
        organization: 'Existing complete scholarly organization',
        summary: 'Existing complete scholarly summary that must not be discarded.',
        credibility: 'Existing complete scholarly credibility explanation that must not be discarded.',
        metadataSource: 'pack-authored',
      },
    };
    const references = new Set();

    collectReferences({
      sourceDetails: [
        {
          url: protectedUrl,
          title: 'Duplicate asset title',
          organization: 'Duplicate asset organization',
          summary: 'Duplicate asset summary',
          credibility: 'Duplicate asset credibility',
        },
        {
          url: assetUrl,
          title: 'Asset-authored title',
          organization: 'Asset-authored organization',
          summary: 'Asset-authored summary',
          credibility: 'Asset-authored credibility',
        },
        {
          url: richUrl,
          title: 'Short replacement',
          organization: '',
          summary: 'Short summary',
          credibility: 'Short credibility',
        },
      ],
    }, references, syntheticCatalog, new Set([protectedUrl]));

    expect(syntheticCatalog[protectedUrl]).toEqual(canonicalDetail);
    expect(syntheticCatalog[assetUrl]).toMatchObject({
      title: 'Asset-authored title',
      organization: 'Asset-authored organization',
      metadataSource: 'pack-authored',
    });
    expect(syntheticCatalog[richUrl]).toMatchObject({
      title: 'Existing detailed scholarly title',
      organization: 'Existing complete scholarly organization',
      summary: 'Existing complete scholarly summary that must not be discarded.',
      metadataSource: 'pack-authored',
    });
    expect(references).toEqual(new Set([protectedUrl, assetUrl, richUrl]));
  });
});

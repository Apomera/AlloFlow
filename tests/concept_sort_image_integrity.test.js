import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { checkPackConceptSortImages } = require('../dev-tools/check_concept_sort_image_integrity.cjs');

it('restores the exact image and description for each replacement card', () => {
  const read = file => JSON.parse(readFileSync(file, 'utf8'));
  let checked = 0;
  for (const slug of readdirSync('allopacks/media')) {
    const dir = 'allopacks/media/' + slug + '/';
    if (!existsSync(dir + 'current-sort')) continue;
    const pack = read('allopacks/current/' + slug + '.allopack.json');
    const items = pack.history.find(r => r.type === 'concept-sort').data.items;
    const records = read(dir + 'embedded-assets.json').filter(r => r.kind === 'sort');
    expect(records, slug).toHaveLength(items.length);
    const files = [];
    records.forEach((record, i) => {
      if (!record.file.startsWith('current-sort/')) return;
      const item = items[i];
      expect(record.itemId, record.id).toBe(item.id);
      expect(record.alt, record.id).toBe(item.imageAlt);
      expect(record.altHash, record.id).toBe(item.imageAltHash);
      const bytes = readFileSync(dir + record.file);
      expect(item.image === 'data:image/webp;base64,' + bytes.toString('base64'), record.id).toBe(true);
      files.push(record.file.slice('current-sort/'.length));
      checked++;
    });
    expect(files.sort(), slug).toEqual(readdirSync(dir + 'current-sort').filter(f => f.endsWith('.webp')).sort());
  }
  expect(checked).toBeGreaterThanOrEqual(63);
});

describe('check_concept_sort_image_integrity guard', () => {
  it('flags duplicate images stamped across all concept-sort cards', () => {
    const img = 'data:image/webp;base64,AAAA';
    const pack = {
      allopack: { resourceIllustrations: { conceptSortCardImages: 3, pendingSortImages: 0 } },
      history: [{
        id: 'sort-1',
        type: 'concept-sort',
        data: {
          categories: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
          items: [
            { id: 'i1', content: 'One', categoryId: 'a', image: img },
            { id: 'i2', content: 'Two', categoryId: 'b', image: img },
            { id: 'i3', content: 'Three', categoryId: 'a', image: img },
          ],
        },
      }],
    };
    const res = checkPackConceptSortImages(pack, 'dup.allopack.json');
    expect(res.ok).toBe(false);
    expect(res.errors.some(e => e.code === 'concept-sort-duplicate-image')).toBe(true);
  });

  it('flags category-leaking images that appear exclusively within one category', () => {
    const pack = {
      history: [{
        id: 'sort-2',
        type: 'concept-sort',
        data: {
          categories: [{ id: 'ones', label: 'Ones' }, { id: 'tens', label: 'Tens' }],
          items: [
            { id: 'i1', content: '4 in 24', categoryId: 'ones', image: 'data:image/webp;base64,ONES' },
            { id: 'i2', content: '4 in 84', categoryId: 'ones', image: 'data:image/webp;base64,ONES' },
            { id: 'i3', content: '4 in 41', categoryId: 'tens', image: 'data:image/webp;base64,TENS' },
            { id: 'i4', content: '4 in 49', categoryId: 'tens', image: 'data:image/webp;base64,TENS' },
          ],
        },
      }],
    };
    const res = checkPackConceptSortImages(pack, 'leak.allopack.json');
    expect(res.ok).toBe(false);
    expect(res.errors.filter(e => e.code === 'concept-sort-category-image-leak').length).toBe(2);
  });

  it('flags metadata drift between declared resourceIllustrations and actual card images', () => {
    const pack = {
      allopack: { resourceIllustrations: { conceptSortCardImages: 2, pendingSortImages: 0 } },
      history: [{
        id: 'sort-3',
        type: 'concept-sort',
        data: {
          categories: [{ id: 'a', label: 'A' }],
          items: [
            { id: 'i1', content: 'One', categoryId: 'a', image: 'data:image/webp;base64,IMG1' },
            { id: 'i2', content: 'Two', categoryId: 'a' },
          ],
        },
      }],
    };
    const res = checkPackConceptSortImages(pack, 'drift.allopack.json');
    expect(res.ok).toBe(false);
    expect(res.errors.some(e => e.code === 'concept-sort-count-metadata-drift')).toBe(true);
    expect(res.errors.some(e => e.code === 'concept-sort-pending-metadata-drift')).toBe(true);
  });

  it('passes when every illustrated card is unique and on the cultural_traditions draft packs', () => {
    for (const rel of [
      'allopacks/cultural_traditions/welcoming_shabbat_hebrew_roots_grade2_4.allopack.json',
      'allopacks/cultural_traditions/tikkun_olam_jewish_values_hebrew_roots_grade5_7.allopack.json',
      'allopacks/cultural_traditions/arabic_roots_hospitality_knowledge_art_grade4_7.allopack.json',
    ]) {
      const draft = JSON.parse(readFileSync(rel, 'utf8'));
      const res = checkPackConceptSortImages(draft, rel);
      expect(res.ok, rel).toBe(true);
      expect(res.errors, rel).toEqual([]);
    }
  });
});

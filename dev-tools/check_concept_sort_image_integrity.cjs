#!/usr/bin/env node
'use strict';
/**
 * Concept-Sort Image Integrity Guard (check_concept_sort_image_integrity.cjs)
 *
 * Enforces two pedagogical & quality invariants across AlloPack concept-sort resources:
 *   1. Uniqueness: Every illustrated concept-sort card in a resource must use a unique image
 *      (no repeated placeholder/generic thumbnails stamped across multiple sort items).
 *   2. No Visual Answer-Key Leakage: An identical image must never cluster exclusively inside
 *      a single categoryId (which lets learners sort by matching pictures instead of concepts).
 *   3. Metadata Coherence: If allopack.resourceIllustrations declares conceptSortCardImages or
 *      pendingSortImages, those counts must match actual illustrated vs. unillustrated sort items.
 *
 * Usage:
 *   node dev-tools/check_concept_sort_image_integrity.cjs [--dir allopacks/current] [--json] [--file path]
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');

function hashImage(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.trim()) return null;
  return crypto.createHash('sha256').update(dataUrl.trim()).digest('hex').slice(0, 16);
}

function checkPackConceptSortImages(pack, fileLabel) {
  const errors = [];
  const warnings = [];
  const history = Array.isArray(pack && pack.history) ? pack.history : [];
  const sorts = history.filter(r => r && r.type === 'concept-sort');

  let totalSortItems = 0;
  let totalIllustratedItems = 0;

  for (const sort of sorts) {
    const items = (sort.data && Array.isArray(sort.data.items)) ? sort.data.items : [];
    totalSortItems += items.length;
    const byHash = new Map();

    items.forEach((item, idx) => {
      const h = hashImage(item && item.image);
      if (!h) return;
      totalIllustratedItems++;
      if (!byHash.has(h)) byHash.set(h, []);
      byHash.get(h).push({
        index: idx,
        id: item.id || ('item-' + idx),
        categoryId: item.categoryId || '',
        alt: String(item.imageAlt || '').trim(),
      });
    });

    for (const [hash, occurrences] of byHash.entries()) {
      if (occurrences.length <= 1) continue;
      const distinctCats = [...new Set(occurrences.map(o => o.categoryId).filter(Boolean))];
      const allSameCardImage = byHash.size === 1 && totalIllustratedItems === items.length;
      const isCategoryLeak = !allSameCardImage && distinctCats.length === 1;
      errors.push({
        file: fileLabel,
        resourceId: sort.id || 'concept-sort',
        code: isCategoryLeak ? 'concept-sort-category-image-leak' : 'concept-sort-duplicate-image',
        hash,
        count: occurrences.length,
        itemCount: items.length,
        categories: distinctCats,
        items: occurrences.map(o => o.id),
        message: isCategoryLeak
          ? `${fileLabel} (${sort.id}): image ${hash} is reused ${occurrences.length}x exclusively in category "${distinctCats[0]}" (visual answer-key leak).`
          : `${fileLabel} (${sort.id}): image ${hash} is duplicated across ${occurrences.length}/${items.length} concept-sort items (${occurrences.map(o => o.id).join(', ')}).`,
      });
    }
  }

  // Metadata coherence check (when resourceIllustrations is declared)
  const ri = pack && pack.allopack && pack.allopack.resourceIllustrations;
  if (ri && typeof ri === 'object' && sorts.length > 0) {
    if (typeof ri.conceptSortCardImages === 'number' && ri.conceptSortCardImages !== totalIllustratedItems) {
      errors.push({
        file: fileLabel,
        resourceId: 'allopack.resourceIllustrations',
        code: 'concept-sort-count-metadata-drift',
        expected: totalIllustratedItems,
        actual: ri.conceptSortCardImages,
        message: `${fileLabel}: allopack.resourceIllustrations.conceptSortCardImages=${ri.conceptSortCardImages}, actual=${totalIllustratedItems}.`,
      });
    }
    const expectedPending = totalSortItems - totalIllustratedItems;
    if (typeof ri.pendingSortImages === 'number' && ri.pendingSortImages !== expectedPending) {
      errors.push({
        file: fileLabel,
        resourceId: 'allopack.resourceIllustrations',
        code: 'concept-sort-pending-metadata-drift',
        expected: expectedPending,
        actual: ri.pendingSortImages,
        message: `${fileLabel}: allopack.resourceIllustrations.pendingSortImages=${ri.pendingSortImages}, actual=${expectedPending}.`,
      });
    }
  }

  return {
    file: fileLabel,
    sortResources: sorts.length,
    totalSortItems,
    totalIllustratedItems,
    ok: errors.length === 0,
    errors,
    warnings,
  };
}

function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const dirIdx = args.indexOf('--dir');
  const fileIdx = args.indexOf('--file');

  let files = [];
  if (fileIdx >= 0 && args[fileIdx + 1]) {
    files = [path.resolve(ROOT, args[fileIdx + 1])];
  } else {
    const targetDir = path.resolve(ROOT, dirIdx >= 0 && args[dirIdx + 1] ? args[dirIdx + 1] : 'allopacks/current');
    if (!fs.existsSync(targetDir)) {
      console.error(`Directory not found: ${targetDir}`);
      process.exit(2);
    }
    files = fs.readdirSync(targetDir)
      .filter(f => f.endsWith('.allopack.json'))
      .sort()
      .map(f => path.join(targetDir, f));
  }

  const results = [];
  const allErrors = [];

  for (const fullPath of files) {
    const rel = path.relative(ROOT, fullPath).split(path.sep).join('/');
    const pack = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    const res = checkPackConceptSortImages(pack, rel);
    results.push(res);
    allErrors.push(...res.errors);
  }

  if (asJson) {
    console.log(JSON.stringify({
      ok: allErrors.length === 0,
      packsChecked: files.length,
      sortResourcesChecked: results.reduce((a, r) => a + r.sortResources, 0),
      errorCount: allErrors.length,
      errors: allErrors,
    }, null, 2));
  } else if (allErrors.length === 0) {
    const totalSorts = results.reduce((a, r) => a + r.sortResources, 0);
    console.log(`✓ check_concept_sort_image_integrity: ${files.length} pack(s), ${totalSorts} concept-sort resource(s) — 0 duplicate or category-leaking images.`);
  } else {
    console.error(`✗ check_concept_sort_image_integrity: ${allErrors.length} issue(s) across ${new Set(allErrors.map(e => e.file)).size} pack(s):`);
    for (const err of allErrors) console.error('  - ' + err.message);
  }

  process.exit(allErrors.length === 0 ? 0 : 1);
}

if (require.main === module) {
  main();
}

module.exports = { checkPackConceptSortImages, hashImage };

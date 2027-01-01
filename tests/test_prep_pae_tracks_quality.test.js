import { createHash, webcrypto } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const root = resolve(import.meta.dirname, '..');
const registry = JSON.parse(readFileSync(resolve(root, 'test_prep/pack_registry.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(resolve(root, 'test_prep/pack_manifest.json'), 'utf8'));
const publicFile = rel => readFileSync(resolve(root, 'desktop/web-app/public', rel));
const sha256 = buf => createHash('sha256').update(buf).digest('hex');

const PAE_PACKS = [
  { id: 'hiset-complete-foundation-pilot', stem: 'hiset_complete_foundation_pilot', prefix: 'hiset', category: 'k12-college-readiness' },
  { id: 'casas-nrs-efl-foundation-pilot', stem: 'casas_nrs_efl_foundation_pilot', prefix: 'casas', category: 'workforce-vocational' },
  { id: 'uscis-citizenship-foundation-pilot', stem: 'uscis_citizenship_foundation_pilot', prefix: 'uscis', category: 'workforce-vocational' },
  { id: 'maine-cna-medical-foundation-pilot', stem: 'maine_cna_medical_foundation_pilot', prefix: 'cna', category: 'workforce-vocational' },
  { id: 'maine-driver-cdl-b-foundation-pilot', stem: 'maine_driver_cdl_b_foundation_pilot', prefix: 'cdl', category: 'workforce-vocational' },
  { id: 'accuplacer-college-transitions-foundation-pilot', stem: 'accuplacer_college_transitions_foundation_pilot', prefix: 'acc', category: 'k12-college-readiness' },
];

let Hub;

beforeAll(() => {
  const React = require(resolve(root, 'desktop/web-app/node_modules/react'));
  global.React = window.React = React;
  loadAlloModule('test_prep_hub_module.js');
  Hub = window.AlloModules.TestPrepHub;
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Portland Adult Education (PAE) six-pack credential quality & integrity', () => {
  it.each(PAE_PACKS)('verifies registry, manifest SHA-256, deploy parity, QA pass, and Hub validation for $id', async ({ id, stem, prefix, category }) => {
    const regEntry = registry.entries.find(e => e.id === id);
    expect(regEntry).toMatchObject({
      id,
      sourcePath: `test_prep/${stem}.json`,
      pipelineFamily: 'ap-native',
      loadMode: 'lazy',
      visibility: 'public',
      portfolioCategories: [category],
    });

    const manEntry = manifest.entries.find(e => e.id === id);
    expect(manEntry).toBeDefined();
    expect(manEntry.itemCount).toBe(100);
    expect(manEntry.domainCount).toBe(5);

    const packPath = resolve(root, `test_prep/${stem}.json`);
    const libPath = resolve(root, `test_prep/${stem}_learning_library.json`);
    const qaPath = resolve(root, `test_prep/${stem}_qa.json`);
    for (const p of [packPath, libPath, qaPath]) expect(existsSync(p)).toBe(true);

    const packBytes = readFileSync(packPath);
    const libBytes = readFileSync(libPath);
    const qaBytes = readFileSync(qaPath);

    expect(manEntry.sha256).toBe(sha256(packBytes));
    expect(manEntry.learningLibrarySha256).toBe(sha256(libBytes));
    expect(manEntry.nativeQaSha256).toBe(sha256(qaBytes));

    // Mirror parity in desktop/web-app/public
    expect(publicFile(`test_prep/${stem}.json`).equals(packBytes)).toBe(true);
    expect(publicFile(`test_prep/${stem}_learning_library.json`).equals(libBytes)).toBe(true);
    expect(publicFile(`test_prep/${stem}_qa.json`).equals(qaBytes)).toBe(true);

    const qa = JSON.parse(qaBytes.toString('utf8'));
    expect(qa.status).toBe('pass');
    expect(qa.findings).toEqual([]);
    expect(qa.metrics.itemCount).toBe(100);
    expect(qa.metrics.answerDistribution).toEqual([25, 25, 25, 25]);
    expect(qa.metrics.nearDuplicatePromptPairs).toBe(0);
    expect(qa.metrics.crossPackOverlaps).toBe(0);
    expect(qa.metrics.blueprintCoreStatus).toBe('pass');
    expect(qa.metrics.verifiedRoutinesPassed).toBeGreaterThanOrEqual(10);

    vi.stubGlobal('crypto', webcrypto);
    vi.stubGlobal('fetch', async url => new Response(publicFile(new URL(url, 'https://localhost/').pathname.slice(1))));
    const loaded = await Hub.loadManifestPack(manEntry, { register: false });
    expect(Hub.validatePack(loaded).valid).toBe(true);
    expect(loaded.items).toHaveLength(100);
    expect(loaded.items.every(item => item.id.startsWith(`${prefix}-`))).toBe(true);
    expect(loaded.capabilities.handsFreeContentCompatible).toBe(true);
    expect(loaded.accessibilityGate.essentialVisualItems).toBe(0);
  });

  it('compares the terms in short equations as well as their instructions', () => {
    const { tokenSet, jaccardSets } = require('../dev-tools/pae_foundation_core.cjs');
    const first = tokenSet('Solve the quadratic equation 2x^2 + 5x − 3 = 0.');
    const same = tokenSet('Solve the quadratic equation `2 x^2 + 5 x - 3 = 0`.');
    const other = tokenSet('Solve the quadratic equation `3x^2 + 10x - 8 = 0`.');
    expect(jaccardSets(first, same)).toBe(1);
    expect(jaccardSets(first, other)).toBeLessThan(0.8);
    // Keep the original prose comparison for questions without equations.
    expect(tokenSet('A train is 15 minutes late.')).toEqual(new Set(['train', 'minutes', 'late']));
  });

  it('checks key domain-factual accuracy on Maine CNA, Maine Driver/CDL-B, and ACCUPLACER packs', () => {
    const readPack = stem => JSON.parse(readFileSync(resolve(root, `test_prep/${stem}.json`), 'utf8'));
    const keyedOf = (pack, id) => {
      const it = pack.items.find(q => q.id === id);
      expect(it, id).toBeDefined();
      return it.choices[it.answerIndex];
    };

    const cna = readPack('maine_cna_medical_foundation_pilot');
    expect(keyedOf(cna, 'cna-044')).toContain('390 mL');
    expect(keyedOf(cna, 'cna-045')).toBe('70 kg');
    expect(keyedOf(cna, 'cna-091')).toBe('14:15');
    expect(keyedOf(cna, 'cna-092')).toBe('11:40 p.m.');
    expect(keyedOf(cna, 'cna-095')).toBe('00:35');

    const cdl = readPack('maine_driver_cdl_b_foundation_pilot');
    expect(keyedOf(cdl, 'cdl-021')).toContain('3 seconds');
    expect(keyedOf(cdl, 'cdl-066')).toContain('45 seconds');
    expect(keyedOf(cdl, 'cdl-067')).toContain('2 psi');
    expect(keyedOf(cdl, 'cdl-087')).toContain('4 tie-downs');
    expect(keyedOf(cdl, 'cdl-090')).toContain('5,000 pounds');
    expect(keyedOf(cdl, 'cdl-097')).toContain('20:00');

    const acc = readPack('accuplacer_college_transitions_foundation_pilot');
    expect(keyedOf(acc, 'acc-041')).toBe('19/24');
    expect(keyedOf(acc, 'acc-047')).toBe('0.028');
    expect(keyedOf(acc, 'acc-054')).toBe('$168.80');
    expect(keyedOf(acc, 'acc-062')).toBe('48 mph');
    expect(keyedOf(acc, 'acc-066')).toBe('x = 7');
    expect(keyedOf(acc, 'acc-091')).toBe('$11,025');
    expect(keyedOf(acc, 'acc-099')).toBe('5/12');
    expect(keyedOf(acc, 'acc-100')).toBe('10 feet');
  });
});

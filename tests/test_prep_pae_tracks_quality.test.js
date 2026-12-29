import { describe, expect, it } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const PAE_TRACKS = [
  {
    id: 'hiset-complete-foundation-pilot',
    stem: 'hiset_complete_foundation_pilot',
    category: 'k12-college-readiness',
    disclaimerPattern: /PSI|HiSET/i,
  },
  {
    id: 'casas-nrs-efl-foundation-pilot',
    stem: 'casas_nrs_efl_foundation_pilot',
    category: 'workforce-vocational',
    disclaimerPattern: /CASAS|OCTAE/i,
  },
  {
    id: 'uscis-citizenship-foundation-pilot',
    stem: 'uscis_citizenship_foundation_pilot',
    category: 'workforce-vocational',
    disclaimerPattern: /USCIS|uscis\.gov/i,
  },
];

describe('PAE Adult Education Test Prep Tracks (HiSET, CASAS NRS EFL 1-6, USCIS Citizenship)', () => {
  const manifest = JSON.parse(readFileSync(resolve(root, 'test_prep/pack_manifest.json'), 'utf8'));
  const deployManifest = JSON.parse(readFileSync(resolve(root, 'desktop/web-app/public/test_prep/pack_manifest.json'), 'utf8'));
  const registry = JSON.parse(readFileSync(resolve(root, 'test_prep/pack_registry.json'), 'utf8'));

  it('registers all 3 PAE tracks as public ap-native lazy packs in both root and deploy manifests', () => {
    expect(deployManifest).toEqual(manifest);
    for (const track of PAE_TRACKS) {
      const reg = registry.entries.find((e) => e.id === track.id);
      expect(reg, track.id).toBeTruthy();
      expect(reg.pipelineFamily).toBe('ap-native');
      expect(reg.sourcePath).not.toMatch(/_pack\.json$/i);
      const entry = manifest.entries.find((e) => e.id === track.id);
      expect(entry, track.id).toBeTruthy();
      expect(entry.loadMode).toBe('lazy');
      expect(entry.visibility).toBe('public');
      expect(entry.portfolioCategories).toContain(track.category);
      expect(entry.packUrl).toBe(`./test_prep/${track.stem}.json`);
    }
  });

  for (const track of PAE_TRACKS) {
    it(`verifies 100-item bank, full Learning Library, 0 QA findings, and mirror parity for ${track.id}`, () => {
      const packPath = resolve(root, `test_prep/${track.stem}.json`);
      const libPath = resolve(root, `test_prep/${track.stem}_learning_library.json`);
      const qaPath = resolve(root, `test_prep/${track.stem}_qa.json`);
      const deployPackPath = resolve(root, `desktop/web-app/public/test_prep/${track.stem}.json`);
      const deployLibPath = resolve(root, `desktop/web-app/public/test_prep/${track.stem}_learning_library.json`);

      expect(existsSync(packPath)).toBe(true);
      expect(existsSync(libPath)).toBe(true);
      expect(existsSync(qaPath)).toBe(true);
      expect(existsSync(deployPackPath)).toBe(true);
      expect(existsSync(deployLibPath)).toBe(true);

      expect(readFileSync(deployPackPath, 'utf8')).toBe(readFileSync(packPath, 'utf8'));
      expect(readFileSync(deployLibPath, 'utf8')).toBe(readFileSync(libPath, 'utf8'));

      const pack = JSON.parse(readFileSync(packPath, 'utf8'));
      const lib = JSON.parse(readFileSync(libPath, 'utf8'));
      const qa = JSON.parse(readFileSync(qaPath, 'utf8'));

      expect(pack.id).toBe(track.id);
      expect(pack.items).toHaveLength(100);
      expect(pack.disclaimer).toMatch(/independent|unofficial|not affiliated/i);
      expect(pack.disclaimer).toMatch(track.disclaimerPattern);
      expect(pack.capabilities?.handsFreeContentCompatible).toBe(true);
      expect(pack.accessibilityGate?.essentialVisualItems).toBe(0);

      // Exact A-D [25, 25, 25, 25] answer balance
      const dist = [0, 0, 0, 0];
      pack.items.forEach((it) => { dist[it.answerIndex] += 1; });
      expect(dist).toEqual([25, 25, 25, 25]);

      // Full Learning Library structure
      expect(lib.chapters).toHaveLength(5);
      expect(lib.summary.sections).toBe(20);
      expect(lib.summary.knowledgeChecks).toBe(20);
      expect(lib.glossary.length).toBeGreaterThanOrEqual(25);
      expect(lib.constructedResponseWorkshops.length).toBeGreaterThanOrEqual(3);

      // QA report passes with 0 findings and 0 blueprint advisories
      expect(qa.status).toBe('pass');
      expect(qa.findings).toEqual([]);
      expect(qa.metrics.blueprintCoreStatus).toBe('pass');
      expect(qa.metrics.nearDuplicatePromptPairs).toBe(0);
      expect(qa.metrics.crossPackOverlaps).toBe(0);
    });
  }

  it('surfaces the Adult ESOL & Citizenship Prep cross-link card in Lingua Practice and syncs its mirror', () => {
    const src = readFileSync(resolve(root, 'lingua_practice_module.js'), 'utf8');
    const pub = readFileSync(resolve(root, 'desktop/web-app/public/lingua_practice_module.js'), 'utf8');
    expect(src).toContain('data-lingua-pae-prep-card');
    expect(src).toContain('casas-nrs-efl-foundation-pilot');
    expect(src).toContain('uscis-citizenship-foundation-pilot');
    expect(src).toContain('hiset-complete-foundation-pilot');
    expect(pub).toBe(src);
  });
});

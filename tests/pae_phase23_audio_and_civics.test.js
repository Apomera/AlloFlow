// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const civicsEditions = require('../dev-tools/pae-study/civics_editions.cjs');
const readAlongPath = path.join(ROOT, 'dev-tools', 'pae-study', 'read_along_stories.json');
const esolWorkforcePath = path.join(ROOT, 'dev-tools', 'pae-study', 'esol_workforce.json');
const manifestPath = path.join(ROOT, 'pae_bridge_audio', 'manifest.json');
const audioBuilder = require('../dev-tools/build_pae_bridge_audio.cjs');

function collectPhase23Specs() {
  const supEntries = Object.entries(civicsEditions.supplemental || {});
  const civicsSupQ = [];
  const civicsSupA = [];
  for (const [key, pair] of supEntries) {
    const slug = civicsEditions.supplementalSlug(key);
    const [qText, aText] = pair || [];
    civicsSupQ.push({
      id: `uscis-civics-sup-${slug}`,
      category: 'library-uscis-civics-sup',
      text: String(qText || '').trim(),
    });
    civicsSupA.push({
      id: `uscis-civics-sup-ans-${slug}`,
      category: 'library-uscis-civics-sup-ans',
      text: String(aText || '').trim(),
    });
  }

  const readAlongData = JSON.parse(fs.readFileSync(readAlongPath, 'utf8'));
  const seenStoryVocab = new Map();
  for (const story of (readAlongData.stories || [])) {
    for (const v of (story.vocab || [])) {
      const raw = String(v?.word || '').trim();
      const slug = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (slug && !seenStoryVocab.has(slug)) {
        const spoken = raw.charAt(0).toUpperCase() + raw.slice(1) + '.';
        seenStoryVocab.set(slug, spoken);
      }
    }
  }
  const readAlongVocab = [...seenStoryVocab.entries()].map(([slug, spoken]) => ({
    id: `story-vocab-${slug}`,
    category: 'library-read-along-vocab',
    text: spoken,
  }));

  const esolData = JSON.parse(fs.readFileSync(esolWorkforcePath, 'utf8'));
  const esolShadow = [];
  for (const mod of (esolData.modules || [])) {
    (mod.shadowing || []).forEach((phrase, idx) => {
      esolShadow.push({
        id: `esol-shadow-${mod.id}-${idx + 1}`,
        category: 'library-esol-shadow',
        text: String(phrase || '').trim(),
      });
    });
  }

  return { civicsSupQ, civicsSupA, readAlongVocab, esolShadow };
}

describe('Phase 23 supplemental USCIS civics, Read-Along vocab, and ESOL shadowing audio', () => {
  it('registers exact ID parity for all 72 supplemental civics Q, 72 supplemental civics A, 52 Read-Along vocab, and 75 ESOL shadowing clips', () => {
    const { civicsSupQ, civicsSupA, readAlongVocab, esolShadow } = collectPhase23Specs();
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const catalog = audioBuilder.buildClipCatalog();

    expect(civicsSupQ).toHaveLength(72);
    expect(civicsSupA).toHaveLength(72);
    expect(readAlongVocab).toHaveLength(52);
    expect(esolShadow).toHaveLength(75);
    expect(catalog.length).toBeGreaterThanOrEqual(3652);
    expect(Object.keys(manifest.clips).length).toBe(catalog.length);

    const all271 = [...civicsSupQ, ...civicsSupA, ...readAlongVocab, ...esolShadow];
    expect(all271).toHaveLength(271);
    expect(new Set(all271.map((c) => c.id)).size).toBe(271);

    const catalogById = new Map(catalog.map((c) => [c.id, c]));
    for (const spec of all271) {
      const cat = catalogById.get(spec.id);
      const entry = manifest.clips[spec.id];
      expect(cat, `Missing catalog entry ${spec.id}`).toBeTruthy();
      expect(entry, `Missing manifest entry ${spec.id}`).toBeTruthy();
      expect(entry.file).toBe(`${spec.id}.mp3`);
      expect(entry.lang).toBe('en');
      expect(entry.core).toBe(0);
      expect(entry.category).toBe(spec.category);
      expect(cat.text).toBe(spec.text);
      expect(entry.text).toBe(spec.text);
    }
  });

  it('verifies all 271 Phase 23 MP3 files exist on disk, match manifest SHA-256/bytes, and are mirrored across all 3 desktop trees', () => {
    const { civicsSupQ, civicsSupA, readAlongVocab, esolShadow } = collectPhase23Specs();
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const all271 = [...civicsSupQ, ...civicsSupA, ...readAlongVocab, ...esolShadow];

    const mirrorDirs = [
      path.join(ROOT, 'desktop', 'web-app', 'public', 'pae_bridge_audio'),
      path.join(ROOT, 'desktop', 'web-app', 'build', 'pae_bridge_audio'),
      path.join(ROOT, 'desktop', 'app-build', 'pae_bridge_audio'),
    ];
    for (const dir of mirrorDirs) {
      expect(fs.existsSync(dir), `Missing mirror directory ${dir}`).toBe(true);
    }

    for (const spec of all271) {
      const entry = manifest.clips[spec.id];
      expect(entry, `Missing manifest clip ${spec.id}`).toBeTruthy();
      expect(entry.bytes).toBeGreaterThan(1024);

      const filePath = path.join(ROOT, 'pae_bridge_audio', entry.file);
      expect(fs.existsSync(filePath), `Missing MP3 ${entry.file}`).toBe(true);
      const buf = fs.readFileSync(filePath);
      expect(buf.length).toBe(entry.bytes);
      expect(audioBuilder.isValidMp3Buffer(buf)).toBe(true);
      const sha = crypto.createHash('sha256').update(buf).digest('hex');
      expect(sha).toBe(entry.sha256);

      for (const dir of mirrorDirs) {
        const mirrorPath = path.join(dir, entry.file);
        expect(fs.existsSync(mirrorPath), `Missing mirrored clip ${mirrorPath}`).toBe(true);
        const mBuf = fs.readFileSync(mirrorPath);
        expect(mBuf.length).toBe(buf.length);
        expect(crypto.createHash('sha256').update(mBuf).digest('hex')).toBe(sha);
      }
    }
  });
});

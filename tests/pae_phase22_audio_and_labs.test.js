// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const esolPronPath = path.join(ROOT, 'dev-tools', 'pae-study', 'esol_pronunciation_grammar.json');
const nmrcPath = path.join(ROOT, 'dev-tools', 'pae-study', 'nmrc_interview.json');
const manifestPath = path.join(ROOT, 'pae_bridge_audio', 'manifest.json');
const audioBuilder = require('../dev-tools/build_pae_bridge_audio.cjs');

describe('Phase 22 dual minimal-pair & spoken NMRC hiring-manager studio audio', () => {
  it('registers exact ID parity for all 40 minimal-pair A/B clips and 24 NMRC spoken hiring-manager questions', () => {
    const esolData = JSON.parse(fs.readFileSync(esolPronPath, 'utf8'));
    const nmrcData = JSON.parse(fs.readFileSync(nmrcPath, 'utf8'));
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const catalog = audioBuilder.buildClipCatalog();

    expect(esolData.minimalPairs).toHaveLength(20);
    expect(nmrcData.questions).toHaveLength(24);
    expect(catalog.length).toBeGreaterThanOrEqual(3381);
    expect(Object.keys(manifest.clips).length).toBe(catalog.length);

    const expectedPairIds = [];
    for (const pair of esolData.minimalPairs) {
      expectedPairIds.push(`pron-${pair.id}-a`, `pron-${pair.id}-b`);
    }
    expect(expectedPairIds).toHaveLength(40);

    const expectedNmrcIds = nmrcData.questions.map((q) => `nmrc-q-${q.id}`);
    expect(expectedNmrcIds).toHaveLength(24);

    const all64 = [...expectedPairIds, ...expectedNmrcIds];
    expect(all64).toHaveLength(64);
    expect(new Set(all64).size).toBe(64);

    const catalogById = new Map(catalog.map((c) => [c.id, c]));
    for (const id of expectedPairIds) {
      const cat = catalogById.get(id);
      const entry = manifest.clips[id];
      expect(cat, `Missing catalog entry ${id}`).toBeTruthy();
      expect(entry, `Missing manifest entry ${id}`).toBeTruthy();
      expect(entry.file).toBe(`${id}.mp3`);
      expect(entry.lang).toBe('en');
      expect(entry.core).toBe(0);
      expect(entry.category).toBe('library-pronunciation-word');
      expect(entry.text).toBe(cat.text);
    }

    for (const q of nmrcData.questions) {
      const id = `nmrc-q-${q.id}`;
      const entry = manifest.clips[id];
      expect(entry, `Missing manifest entry ${id}`).toBeTruthy();
      expect(entry.file).toBe(`${id}.mp3`);
      expect(entry.lang).toBe('en');
      expect(entry.core).toBe(0);
      expect(entry.category).toBe('library-nmrc-question');
      expect(entry.text).toBe(q.question.trim());
    }
  });

  it('verifies all 64 Phase 22 MP3 files exist on disk, match manifest SHA-256/bytes, and are mirrored across all 3 desktop trees', () => {
    const esolData = JSON.parse(fs.readFileSync(esolPronPath, 'utf8'));
    const nmrcData = JSON.parse(fs.readFileSync(nmrcPath, 'utf8'));
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    const all64 = [
      ...esolData.minimalPairs.flatMap((pair) => [`pron-${pair.id}-a`, `pron-${pair.id}-b`]),
      ...nmrcData.questions.map((q) => `nmrc-q-${q.id}`),
    ];

    const mirrorDirs = [
      path.join(ROOT, 'desktop', 'web-app', 'public', 'pae_bridge_audio'),
      path.join(ROOT, 'desktop', 'web-app', 'build', 'pae_bridge_audio'),
      path.join(ROOT, 'desktop', 'app-build', 'pae_bridge_audio'),
    ];

    for (const id of all64) {
      const entry = manifest.clips[id];
      expect(entry, `Missing manifest clip ${id}`).toBeTruthy();
      expect(entry.bytes).toBeGreaterThan(1024);

      const filePath = path.join(ROOT, 'pae_bridge_audio', entry.file);
      expect(fs.existsSync(filePath), `Missing MP3 ${entry.file}`).toBe(true);
      const buf = fs.readFileSync(filePath);
      expect(buf.length).toBe(entry.bytes);
      expect(audioBuilder.isValidMp3Buffer(buf)).toBe(true);
      const sha = crypto.createHash('sha256').update(buf).digest('hex');
      expect(sha).toBe(entry.sha256);

      for (const dir of mirrorDirs) {
        if (!fs.existsSync(dir)) continue;
        const mirrorPath = path.join(dir, entry.file);
        expect(fs.existsSync(mirrorPath), `Missing mirrored clip ${mirrorPath}`).toBe(true);
        const mBuf = fs.readFileSync(mirrorPath);
        expect(mBuf.length).toBe(buf.length);
        expect(crypto.createHash('sha256').update(mBuf).digest('hex')).toBe(sha);
      }
    }
  });
});

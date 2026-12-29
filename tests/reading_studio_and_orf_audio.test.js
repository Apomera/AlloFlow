import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = resolve(__dirname, '..');
const builder = require(resolve(ROOT, 'dev-tools', 'build_reading_studio_audio.cjs'));

describe('PHS PowerUp Hi-Lo (30 MP3s) & Grades 1-6 ORF Model Fluency (18 MP3s) Studio Audio', () => {
  it('verifies all 30 PHS Hi-Lo MP3s and 18 ORF Model MP3s exist with valid manifests and 3-way SHA-256 mirror parity', () => {
    const hiLoClips = builder.loadHiLoPassages();
    const orfClips = builder.loadBenchmarkOrfPassages();
    expect(hiLoClips.length).toBe(30);
    expect(orfClips.length).toBe(18);

    const r1 = builder.verifyBank('phs_hilo_audio', resolve(ROOT, 'phs_hilo_audio'), hiLoClips);
    expect(r1.errors, 'phs_hilo_audio verification errors').toEqual([]);
    expect(r1.ok).toBe(true);
    expect(r1.count).toBe(30);

    const r2 = builder.verifyBank('orf_model_audio', resolve(ROOT, 'orf_model_audio'), orfClips);
    expect(r2.errors, 'orf_model_audio verification errors').toEqual([]);
    expect(r2.ok).toBe(true);
    expect(r2.count).toBe(18);
  });

  it('contains zero sensitive paths, project IDs, or credentials in builder or manifests', () => {
    const targets = [
      resolve(ROOT, 'dev-tools', 'build_reading_studio_audio.cjs'),
      resolve(ROOT, 'phs_hilo_audio', 'manifest.json'),
      resolve(ROOT, 'orf_model_audio', 'manifest.json'),
    ];
    for (const file of targets) {
      expect(existsSync(file), `Missing ${file}`).toBe(true);
      const raw = readFileSync(file, 'utf8');
      expect(raw).not.toMatch(/allo-518703|gserviceaccount\.com|BEGIN PRIVATE KEY|C:\\Users\\/i);
    }
  });

  it('wires Studio MP3 playback cleanly into packets-pathway.html/.js and packets-literacy-cbm.html/.js with strict CSP', () => {
    const pwHtml = readFileSync(resolve(ROOT, 'packets-pathway.html'), 'utf8');
    expect(pwHtml).toContain("media-src data: blob:");
    expect(pwHtml).toContain("connect-src 'self'");
    const pwJs = readFileSync(resolve(ROOT, 'packets-pathway.js'), 'utf8');
    expect(pwJs).toContain("'phs_hilo_audio/' + activePassage.id + '.mp3'");
    expect(pwJs).toContain('Studio MP3');

    const cbmHtml = readFileSync(resolve(ROOT, 'packets-literacy-cbm.html'), 'utf8');
    expect(cbmHtml).toContain("media-src 'self' blob:");
    expect(cbmHtml).toContain('id="lit-cbm-model-audio-panel"');
    expect(cbmHtml).toContain('id="lit-cbm-model-audio"');
    const cbmJs = readFileSync(resolve(ROOT, 'packets-literacy-cbm.js'), 'utf8');
    expect(cbmJs).toContain("'orf_model_audio/' + activeBm.id + '.mp3'");
  });
});

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const site = require('../dev-tools/build_packets_site.cjs');

const MIRROR_DIRS = [
  '.',
  'desktop/web-app/public',
  'desktop/web-app/build',
  'desktop/app-build',
];

const NEW_PACKS = [
  'packets_story_trail_companion.js',
  'packets_story_trail_listening_ext.js',
  'packets_story_trail_passages_ext.js',
  'packets_story_trail_vocab_apply.js',
  'packets_story_trail_riddles.js',
  'packets_story_trail_glossary.js',
];

const SIBLING_LAZY_PACKS = [
  'packets_story_trail_kokoro_bank.js',
  'packets_story_trail_sounds.js',
  'packets_story_trail_companion.js',
  'packets_story_trail_examples.js',
  'packets_story_trail_vocab_apply.js',
  'packets_story_trail_riddles.js',
  'packets_story_trail_glossary.js',
  'packets_story_trail_listening.js',
  'packets_story_trail_listening_ext.js',
  'packets_story_trail_passages_ext.js',
  'packets_story_trail_books.js',
  'packets_story_trail_readback.js',
];

function sha256(filePath) {
  return createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

describe('Story Trail Stage A packaging, site manifest, and proof parity', () => {
  it('ships both new lazy audio packs and packets-story-trail.html with 4-copy SHA-256 mirror parity', () => {
    for (const rel of [...NEW_PACKS, 'packets-story-trail.html']) {
      const hashes = MIRROR_DIRS.map((dir) => {
        const full = path.join(ROOT, dir, rel);
        expect(fs.existsSync(full), `missing ${dir}/${rel}`).toBe(true);
        expect(fs.statSync(full).size, `empty ${dir}/${rel}`).toBeGreaterThan(0);
        return sha256(full);
      });
      expect(new Set(hashes).size, `mirror SHA-256 mismatch for ${rel}`).toBe(1);
    }
  });

  it('registers companion and listening_ext packs in dev-tools/build_packets_site.cjs runtime plan', () => {
    const planned = site.plan({ pages: ['packets.html', 'packets-story-trail.html'] });
    for (const pack of SIBLING_LAZY_PACKS) {
      expect(planned.files.has(pack), `build_packets_site plan missing ${pack}`).toBe(true);
    }
  });

  it('lists both new lazy audio packs in the packets-story-trail.html proof details under strict script-src self CSP', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-story-trail.html'), 'utf8');
    expect(html).toContain("script-src 'self'");
    const proofStart = html.indexOf('<div class="wrap proof-body">');
    const proofEnd = html.indexOf('</details>', proofStart);
    expect(proofStart).toBeGreaterThan(-1);
    expect(proofEnd).toBeGreaterThan(proofStart);
    const proofBlock = html.slice(proofStart, proofEnd);
    for (const pack of SIBLING_LAZY_PACKS) {
      expect(proofBlock, `proof details missing ${pack}`).toContain(`<code>${pack}</code>`);
    }
  });

  it('keeps opt-in offline service workers tightly scoped without unexpected Story Trail audio bloat', () => {
    const offlineSw = fs.readFileSync(path.join(ROOT, 'packets-offline-sw.js'), 'utf8');
    const openSw = fs.readFileSync(path.join(ROOT, 'packets-open-sw.js'), 'utf8');
    expect(offlineSw).not.toContain('packets_story_trail_');
    expect(openSw).not.toContain('packets_story_trail_');
  });
});

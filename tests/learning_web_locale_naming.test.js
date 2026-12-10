import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Learning Web locale naming', () => {
  it('uses the Unit Path product name consistently in every locale pack', () => {
    const directory = resolve(process.cwd(), 'lang');
    const files = readdirSync(directory).filter((name) => name.endsWith('.js'));
    expect(files.length).toBeGreaterThan(50);
    // 2026-12-09: the product name "Learning Web" stays English in every pack; the
    // descriptive part around it ("Unit Path", "Open", "opened") may be translated.
    for (const name of files) {
      const pack = JSON.parse(readFileSync(resolve(directory, name), 'utf8'));
      const values = [
        pack.educator_hub && pack.educator_hub.throughline_title,
        pack.learning_hub && pack.learning_hub.throughline_title,
        pack.cmd && pack.cmd.open_mind_map,
        pack.cmd && pack.cmd.open_mind_map_done,
      ].filter((value) => typeof value === 'string');
      for (const value of values) {
        expect(value, name).toContain('Learning Web');
        expect(value, name).not.toMatch(/Throughline/);
      }
    }
  }, 30000);
});

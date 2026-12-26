import { afterEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';

const { csv, inventory } = createRequire(import.meta.url)('../dev-tools/review_kit_permissions.cjs');
const scratch = [];
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'alloflow-kit-inventory-'));
  scratch.push(root);
  return { root, put(name, contents = '') {
    const file = join(root, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, contents);
  } };
}
afterEach(() => {
  for (const root of scratch.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe('review kit permissions inventory', () => {
  it('joins portfolio and folder data and keeps separate uses in other kits', () => {
    const { root, put } = fixture();
    const doc = { showcase: 'science', id: 'river', title: 'A river', sourceUrl: 'https://example.org/river' };
    put('overview/test_portfolio_manifest.json', JSON.stringify({ documents: [doc] }));
    put('science/remediated_documents/river/03_VALIDATION_SUMMARY.json', '{"title":"Different title"}');
    put('science/remediated_documents/river/02_accessible.html');
    const rows = inventory(root, [
      'science/remediated_documents/river/01_ORIGINAL_source.pdf',
      'science/remediated_documents/river/02_accessible.html',
      'geography/remediated_documents/river/01_ORIGINAL_source.pdf',
      'geography/00_brief.mp3', 'geography/index.html',
    ]);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({ kit: 'science', id: 'river', source: doc.sourceUrl,
      kind: 'Local folder', title: doc.title, formats: 'HTML, PDF', committed: true });
    expect(rows[1]).toMatchObject({ kit: 'geography', kind: 'Committed folder', source: '01_ORIGINAL_source.pdf' });
    expect(rows[2]).toMatchObject({ kit: 'geography', kind: 'Committed file', formats: 'MP3' });
  });
  it('keeps local-only items and unconfirmed index entries separate from committed items', () => {
    const { root, put } = fixture();
    put('kit/guide.pdf');
    put('index/test_portfolio_manifest.json', JSON.stringify({ documents: [{ showcase: 'kit', id: 'lesson' }] }));
    const rows = inventory(root);
    expect(rows.map(row => row.kind)).toEqual(['Standalone file', 'Index reference']);
    const lines = csv(rows).trim().split('\r\n');
    expect(lines).toHaveLength(3);
    for (const line of lines.slice(1)) {
      expect(line).toContain('"Unverified"');
      expect(line.endsWith('"Unconfirmed"')).toBe(true);
    }
  });
  it('escapes cells, quotes and line breaks without turning metadata into spreadsheet formulas', () => {
    const row = { kit: '+kit', id: ' -1', title: '\t=SUM(1,2) "x"\nmore', source: '@source' };
    const output = csv([row]);
    expect(output.trim().split('\r\n')).toHaveLength(2);
    for (const marker of ['+kit', '-1', '=SUM', '@source']) expect(output).toContain("'" + marker);
    expect(output).toContain('""x"" more');
  });
  it('reports duplicate identities instead of discarding an item', () => {
    const { root, put } = fixture();
    const doc = { showcase: 'kit', id: 'lesson' };
    put('kit/test_portfolio_manifest.json', JSON.stringify({ documents: [doc, doc] }));
    expect(() => inventory(root)).toThrow(/Duplicate portfolio/);
  });
});

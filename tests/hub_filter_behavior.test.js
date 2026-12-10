import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();

function read(name) {
  return readFileSync(resolve(root, name), 'utf8');
}

describe('hub filtered section behavior', () => {
  it('reveals matches from collapsed sections without changing saved collapse state', () => {
    for (const name of ['view_educator_hub_modal_source.jsx', 'view_learning_hub_modal_source.jsx']) {
      const source = read(name);
      expect(source).toContain('const sectionCollapsed = hubCollapsedSections.includes(shell.dataset.hubSection);');
      // 1f75aef80a: the section filter also reveals collapsed sections, via one `filtered` flag.
      expect(source).toContain("const filtered = Boolean(query || hubFavoritesOnly || hubSectionFilter !== 'all');");
      expect(source).toContain('(!sectionCollapsed || filtered)');
      expect(source).toContain('const effectiveCollapsed = collapsed && !filtered;');
    }
  });
});

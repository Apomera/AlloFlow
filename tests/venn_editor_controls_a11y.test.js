import { describe, expect, it } from 'vitest';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';

const source = readFileSync('view_renderers_source.jsx', 'utf8');

describe('Venn editor control semantics', () => {
  it('does not expose editable text fields as modal dialogs or nest them in a simulated button', () => {
    expect(source).not.toContain('role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}');
    expect(source).not.toContain('<div role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ")');
    expect(source).toContain('className="flex flex-col gap-1 min-w-[120px]"');
  });

  it('uses native, item-specific Add and Remove controls for all three regions', () => {
    // 2026-12-14: 15ca477574 renders the three regions from one column list (vennSetupCols.map), so each
    // control is written once and the region title comes from the column.
    const setup = sliceBetween(source, 'const vennSetupCols = [', '{colItems.length === 0 &&');
    const columns = setup.slice(0, indexOfOrThrow(setup, '];'));
    expect([...columns.matchAll(/key: '(\w+)',\s*title: ([^\n]+),\n/g)].map(m => [m[1], m[2]])).toEqual([
      ['setA', 'setA.title'],
      ['shared', 'shared.title || _alloW2T("renderers.ui.shared", "Shared")'],
      ['setB', 'setB.title'],
    ]);
    expect(setup).toContain('{vennSetupCols.map((col) => {');
    expect(setup.match(/<button type="button" onClick=\{\(\) => handleAddVennItem\(col\.key\)\}/g)?.length).toBe(1);
    expect(setup.match(/<button type="button" onClick=\{\(\) => handleRemoveVennItem\(col\.key, i\)\}/g)?.length).toBe(1);
    expect(setup).toContain("aria-label={`${t('common.add')}: ${col.title}`}");
    expect(setup).toContain("const itemTextVal = typeof item === 'object' ? (item?.text || '') : String(item || '');");
    expect(setup).toContain("aria-label={`${t('common.remove')}: ${itemTextVal}`}");
    expect(setup).not.toMatch(/role="button"/);
  });

  it('provides 44px targets and strong focus indicators for all six actions', () => {
    expect(source.match(/min-h-11 min-w-11/g)?.length).toBeGreaterThanOrEqual(6);
    expect(source.match(/focus-visible:ring-2/g)?.length).toBeGreaterThanOrEqual(6);
  });

  it('keeps generated renderer modules synchronized', () => {
    expect(readFileSync('desktop/web-app/public/view_renderers_module.js', 'utf8'))
      .toBe(readFileSync('view_renderers_module.js', 'utf8'));
  });
});

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const checker = require('../dev-tools/manual_claim_check.cjs');

describe('manual_claim_check preset and object-map verification', () => {
  it('extracts WATER_CYCLE_PRESETS=5 and React wcScenarioPreset=6 from Water Cycle source', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab/stem_tool_watercycle.js'), 'utf8');
    const ev = checker.toolEvidence(src);
    expect(ev.arrays.WATER_CYCLE_PRESETS).toBe(5);
    expect(ev.arrays.WC_MASS_BALANCE_PRESETS).toBe(4);
    expect(ev.arrays.wcScenarioPreset).toBe(6);
  });

  it('still flags genuine preset count mismatches as suspect (no weakened checks)', () => {
    const mapOnlySrc = [
      'var WATER_CYCLE_PRESETS = {',
      '  balanced: { label: "Balanced" },',
      '  heatwave: { label: "Heatwave" },',
      '  storm: { label: "Heavy storm" },',
      '  forest: { label: "Forest" },',
      '  urban: { label: "Urban" }',
      '};',
    ].join('\n');
    const mapEv = checker.toolEvidence(mapOnlySrc);
    expect(mapEv.arrays.WATER_CYCLE_PRESETS).toBe(5);
    expect(checker.judgeLocal({ kind: 'count', n: 5, noun: 'preset', heading: '' }, mapEv).verdict).toBe('supported');
    expect(checker.judgeLocal({ kind: 'count', n: 7, noun: 'preset', heading: '' }, mapEv).verdict).toBe('suspect');

    const reactSelectOnlySrc = [
      'var ITEMS = [ { id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }, { id: "e" } ];',
      'React.createElement("select", { id: "scenarioPreset" },',
      '  React.createElement("option", { value: "custom" }, "Custom"),',
      '  ITEMS.map(function(x) { return React.createElement("option", { key: x.id, value: x.id }, x.id); })',
      ');',
    ].join('\n');
    const selEv = checker.toolEvidence(reactSelectOnlySrc);
    expect(selEv.arrays.scenarioPreset).toBe(6);
    expect(checker.judgeLocal({ kind: 'count', n: 6, noun: 'preset', heading: '' }, selEv).verdict).toBe('supported');
    expect(checker.judgeLocal({ kind: 'count', n: 3, noun: 'preset', heading: '' }, selEv).verdict).toBe('suspect');
  });

  it('ignores local camelCase lookup objects and unresolved dynamic select maps', () => {
    const src = [
      'var moduleNames = { a: { name: "A" }, b: { name: "B" }, c: { name: "C" } };',
      'React.createElement("select", { id: "dynamicPreset" },',
      '  React.createElement("option", { value: "all" }, "All"),',
      '  unknownRuntimeList.map(function(x) { return React.createElement("option", { key: x }, x); })',
      ');',
    ].join('\n');
    const ev = checker.toolEvidence(src);
    expect(ev.arrays.moduleNames).toBeUndefined();
    expect(ev.arrays.dynamicPreset).toBeUndefined();
  });

  it('reports 0 suspects across every catalogued STEM manual and positively supports Water Cycle 6 presets', async () => {
    const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/manuals/catalog.json'), 'utf8'));
    const items = catalog.items.filter((i) => i.format === 'STEM tool teacher manual');
    expect(items.length).toBeGreaterThanOrEqual(5);

    for (const item of items) {
      const res = await checker.checkOne(item);
      expect(res.error, item.id).toBeUndefined();
      const suspects = res.claims.filter((c) => c.verdict === 'suspect');
      expect(suspects, `${item.id} suspects`).toEqual([]);
      if (item.id === 'manual-water-cycle') {
        const sixPreset = res.claims.find((c) => c.kind === 'count' && c.noun === 'preset' && c.n === 6);
        expect(sixPreset).toBeDefined();
        expect(sixPreset.verdict).toBe('supported');
      }
    }
  });
});

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const GUARDED_STEM_TOOLS = [
  'stem_tool_algebracas.js',
  'stem_tool_anatomy.js',
  'stem_tool_angles.js',
  'stem_tool_areamodel.js',
  'stem_tool_astronomy.js',
  'stem_tool_calculus.js',
  'stem_tool_chembalance.js',
  'stem_tool_coordgrid.js',
  'stem_tool_echotrainer.js',
  'stem_tool_inequality.js',
  'stem_tool_manipulatives.js',
  'stem_tool_numberline.js',
  'stem_tool_schoolbehaviortoolkit.js',
  'stem_tool_statslab.js',
  'stem_tool_trajectorycomputing.js',
  'stem_tool_unitconvert.js',
  'stem_tool_volume.js',
];

describe('UI Complexity D4 Step 1 — STEM Lab host owns tool back navigation', () => {
  it('stem_lab_module.js passes hostOwnsBack: true in tool ctx', () => {
    const host = readFileSync(resolve('stem_lab/stem_lab_module.js'), 'utf8');
    expect(host).toContain('hostOwnsBack: true,');
  });

  it('guarded STEM tools hide their duplicate back button when ctx.hostOwnsBack is true', () => {
    for (const file of GUARDED_STEM_TOOLS) {
      const src = readFileSync(resolve('stem_lab', file), 'utf8');
      expect(src, file).toContain('hostOwnsBack');
    }
  });
});

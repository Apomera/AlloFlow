import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const GUARDED_STEM_TOOLS = [
  'stem_tool_a11yauditor.js',
  'stem_tool_algebracas.js',
  'stem_tool_allobotsage.js',
  'stem_tool_anatomy.js',
  'stem_tool_angles.js',
  'stem_tool_applab.js',
  'stem_tool_aquarium.js',
  'stem_tool_areamodel.js',
  'stem_tool_areaperimeter.js',
  'stem_tool_arithmetic.js',
  'stem_tool_astronomy.js',
  'stem_tool_beehive.js',
  'stem_tool_behaviorlab.js',
  'stem_tool_brainatlas.js',
  'stem_tool_calculus.js',
  'stem_tool_cell.js',
  'stem_tool_cellatlas.js',
  'stem_tool_chembalance.js',
  'stem_tool_circuit.js',
  'stem_tool_climateExplorer.js',
  'stem_tool_coding.js',
  'stem_tool_companionplanting.js',
  'stem_tool_coordgrid.js',
  'stem_tool_cyberdefense.js',
  'stem_tool_dataplot.js',
  'stem_tool_datastudio.js',
  'stem_tool_decomposer.js',
  'stem_tool_dinolab.js',
  'stem_tool_dna.js',
  'stem_tool_echolocation.js',
  'stem_tool_echotrainer.js',
  'stem_tool_economicslab.js',
  'stem_tool_ecosystem.js',
  'stem_tool_fireecology.js',
  'stem_tool_flightsim.js',
  'stem_tool_fractions.js',
  'stem_tool_funcgrapher.js',
  'stem_tool_galaxy.js',
  'stem_tool_gamestudio.js',
  'stem_tool_geo.js',
  'stem_tool_geologyexplorer.js',
  'stem_tool_geosandbox.js',
  'stem_tool_graphcalc.js',
  'stem_tool_heatlab.js',
  'stem_tool_inequality.js',
  'stem_tool_logiclab.js',
  'stem_tool_manipulatives.js',
  'stem_tool_migration.js',
  'stem_tool_molecule.js',
  'stem_tool_moonmission.js',
  'stem_tool_multtable.js',
  'stem_tool_music.js',
  'stem_tool_nuclearlab.js',
  'stem_tool_numberline.js',
  'stem_tool_oratory.js',
  'stem_tool_physics.js',
  'stem_tool_platetectonics.js',
  'stem_tool_playlab.js',
  'stem_tool_probability.js',
  'stem_tool_punnett.js',
  'stem_tool_ratios.js',
  'stem_tool_rocks.js',
  'stem_tool_scaleexplorer.js',
  'stem_tool_schoolbehaviortoolkit.js',
  'stem_tool_semiconductor.js',
  'stem_tool_singing.js',
  'stem_tool_skatelab.js',
  'stem_tool_solarsystem.js',
  'stem_tool_statslab.js',
  'stem_tool_stewardship.js',
  'stem_tool_throwlab.js',
  'stem_tool_timeschedule.js',
  'stem_tool_titration.js',
  'stem_tool_trajectorycomputing.js',
  'stem_tool_unitconvert.js',
  'stem_tool_universe.js',
  'stem_tool_volume.js',
  'stem_tool_watercycle.js',
  'stem_tool_wave.js',
  'stem_tool_weathersystems.js',
  'stem_tool_worldbuilder.js',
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

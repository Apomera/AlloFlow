import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();

describe('STEM UI progressive disclosure simplifications (Wave, Life Skills, Optics)', () => {
  it('Wave Lab folds Physical Medium Presets and Young-Helmholtz Pluck into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_wave.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-wave-media-presets':\s*'true'/);
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-wave-pluck-sculptor':\s*'true'/);
    expect(src).toContain("React.createElement(\"summary\"");
  });

  it('Life Skills folds 5-Domain Heatmap, 18 Quick Checks, and Portable Readiness Summary into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_lifeskills.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*className:\s*glassCard,\s*'data-lifeskills-domain-heatmap':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*className:\s*glassCard,\s*'data-lifeskills-quick-checks':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*className:\s*glassCard,\s*'data-lifeskills-readiness-export':\s*'true'/);
    expect(src).toContain("'data-lifeskills-action-plan': 'true'");
  });

  it('Optics Lab folds Home topic shortcuts and Topic quick setups into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_optics.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-optics-topic-shortcuts':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-optics-quick-setups':\s*'true'/);
    expect(src).toContain("className: 'opticslab-preset-bar'");
    expect(src).toContain("className: 'opticslab-topic-shortcut'");
  });

  it('Music Lab folds EDM Presets/Engine bar and Play-tab Chord panel into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_music.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-music-preset-bar':\s*'true'/);
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-music-chords-panel':\s*'true'/);
    expect(src).toContain('applyPreset(preset)');
    expect(src).toContain('playChord(chordRoot, chType, chordInversion)');
  });

  it('Economics Lab folds Key Concepts definitions and Advanced Market Lab into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_economicslab.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\('details',\s*\{\s*'data-economicslab-key-concepts':\s*'true'/);
    expect(src).toMatch(/React\.createElement\('details',\s*\{\s*'data-economicslab-advanced-lab':\s*'true'/);
    expect(src).toContain("'data-economicslab-externality': 'true'");
    expect(src).toContain("'data-economicslab-monopoly-toggle': 'true'");
  });

  it('Coding Lab folds Challenges, Badges, and Variable Inspector into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_coding.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-coding-challenges':\s*'true'/);
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-coding-badges':\s*'true'/);
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-coding-var-inspector':\s*'true'/);
    expect(src).toContain('coding-challenges');
  });

  it('Geo Lab folds Badge shelf into <details> while keeping badge labels intact', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_geo.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\('details',\s*\{\s*'data-geo-badge-shelf':\s*'true'/);
    expect(src).toContain('GEO_BADGES.map');
  });

  it('Oratory Lab folds Pause Detection and SLP privacy note into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_oratory.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*className:\s*cardClass,\s*'data-oratory-pause-panel':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*className:\s*cardClass,\s*'data-oratory-slp-footer':\s*'true'/);
    expect(src).toContain('pauseCanvasRef');
  });

  it('Volume Lab folds Units/Save/Export tools row and Keyboard shortcuts into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_volume.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-volume-tools-panel':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-volume-shortcuts':\s*'true'/);
    expect(src).toContain('exportConstructionPNG');
  });

  it('Logic Lab folds Truth Table Preset Formulas into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_logiclab.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-logic-presets':\s*'true'/);
    expect(src).toContain('PRESETS.map');
  });

  it('Inequality Explorer folds Quick Examples presets and Keyboard Shortcuts into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_inequality.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-inequality-presets':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-inequality-shortcuts':\s*'true'/);
    expect(src).toContain('PRESETS.map');
  });

  it('A11y Auditor folds New in WCAG 2.2 guide into <details> while preserving aria-labelledby', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_a11yauditor.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*className:\s*'rounded-2xl border-2 border-indigo-300 bg-white p-4',\s*'data-a11yaud-wcag22':\s*'true'/);
    expect(src).toContain("id: 'a11yaud-wcag22-h'");
    expect(src).toContain("'aria-labelledby': 'a11yaud-wcag22-h'");
    expect(src).toContain('WCAG22_NEW.map');
  });

  it('Lumen folds Quick-launch practice canvas starter presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_lumen.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-lumen-quick-starters':\s*'true'/);
    expect(src).toContain('launchHomeSample');
  });

  it('GraphCalc folds Study panels and Zoom Presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_graphcalc.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-graphcalc-study-panels':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-graphcalc-zoom-presets':\s*'true'/);
    expect(src).toContain('ZOOM_PRESETS.map');
  });

  it('AlloBot Sage folds Quick Launch Studio Modes into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_allobotsage.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-allobotsage-quick-modes':\s*'true'/);
    expect(src).toContain("className: 'abs-preset-bar mt-2'");
  });

  it('School Behavior Toolkit folds PBIS reference guide and Token Economy pitfalls into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_schoolbehaviortoolkit.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-sbt-pbis-reference':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-sbt-token-pitfalls':\s*'true'/);
    expect(src).toContain('PBIS_TIERS.map');
  });

  it('Paper Trail folds Quick Start guided paths into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_papertrail.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-papertrail-quick-start':\s*'true'/);
    expect(src).toContain('starters.map');
  });

  it('Freeforms folds Shape studio into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_freeforms.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-freeforms-shape-studio':\s*'true'/);
    expect(src).toContain('P3D.PRESETS');
  });

  it('RoadReady folds Maine rules strip and Progress Dashboard summary into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_roadready.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-roadready-maine-facts':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-roadready-progress-summary':\s*'true'/);
    expect(src).toContain('MAINE_RULES.permitAge');
  });

  it('Learning Lab folds Evidence-Based Learning Science Architecture diagram into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_learning_lab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-ll-science-stage':\s*'true'/);
    expect(src).toContain('ll-arch-bus');
  });

  it('Solar System folds Teacher Progress Export & quick stats into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_solarsystem.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-solarsystem-progress-export':\s*'true'/);
    expect(src).toContain('exportProgressCSV');
  });

  it('Scale Explorer folds Atlas model methodology note into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_scaleexplorer.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-scale-model-note':\s*'true'/);
    expect(src).toContain('atlas_galcentre_model_note');
  });

  it('Assessment Literacy folds Measurement Reliability Spectrum into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_assessmentliteracy.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-al-reliability-spectrum':\s*'true'/);
    expect(src).toContain('al-spectrum-track');
  });

  it('Calculus folds quadratic curve presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_calculus.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-calculus-presets':\s*'true'/);
    expect(src).toContain('PRESETS.map');
  });

  it('Molecule Lab folds viewer preset library into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_molecule.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\('details',\s*\{\s*'data-molecule-library':\s*'true'/);
    expect(src).toContain('mol-preset-grid');
  });

  it('LLM Literacy folds Badges earned and Pipeline overview into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_llm_literacy.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-llmlit-badges':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-llmlit-pipeline':\s*'true'/);
  });

  it('StatsLab folds secondary data editors (Multi-group, One-col, Chi-gof) into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_statslab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-statslab-multigroup':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-statslab-onecol':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-statslab-chigof':\s*'true'/);
  });

  it('Data Studio folds Preset Datasets bar into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_datastudio.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-datastudio-presets':\s*'true'/);
    expect(src).toContain('PRESETS.map');
  });

  it('Heat Lab folds Energy ledger into <details> preserving data-ht-ledger', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_heatlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{[^}]*'data-ht-ledger':\s*'true'/);
  });

  it('Probability Lab folds Did You Know insights into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_probability.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-prob-did-you-know':\s*'true'/);
    expect(src).toContain('stem.probability.did_you_know');
  });

  it('Singing folds Breathing for Singing and Singing Posture into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_singing.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-singing-breathing':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-singing-posture':\s*'true'/);
  });

  it('Titration folds setup presets and indicator selector into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_titration.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-titration-presets':\s*'true'/);
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-titration-indicators':\s*'true'/);
  });

  it('ChemBalance folds auto-balancer and Predict Before You Balance into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_chembalance.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-chembalance-autobalancer':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-chembalance-predict':\s*'true'/);
    expect(src).toContain('chem-predict-balance-title');
    expect(src).toContain('chem-predict-balance');
  });

  it('Area Model folds Quick arrays into <details> preserving presets', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_areamodel.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-areamodel-quick-arrays':\s*'true'/);
    expect(src).toContain('arrayPresets.map');
  });

  it('Cephalopod Lab folds Remarkable cards and Hanlon display patterns into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_cephalopodlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-cephalopod-remarkable':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-cephalopod-display-patterns':\s*'true'/);
  });

  it('Arithmetic folds Related tools and Starter problems into <details> preserving links', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_arithmetic.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-arithmetic-related-tools':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-arithmetic-starters':\s*'true'/);
    expect(src).toContain('data-arithmetic-link');
  });

  it('Kitchen Lab folds Safety and Maillard reference grids into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_kitchenlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-kitchenlab-cross-contam':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-kitchenlab-allergens':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-kitchenlab-browning-examples':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-kitchenlab-ph-effects':\s*'true'/);
  });

  it('Geology Explorer folds hero investigation pathway and scene starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_geologyexplorer.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-geology-pathway':\s*'true'/);
    expect(src).toContain('geo-starter-bar');
    expect(src).toContain('geo-cycle-strip');
  });

  it('CyberDefense folds mission transfer cues and Defense metrics discovery into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_cyberdefense.js'), 'utf8');
    expect(src).toMatch(/el\('details',\s*\{\s*'data-cyberd-brief-details':\s*'true'/);
    expect(src).toMatch(/el\('details',\s*\{\s*'data-cyberd-defense-metrics':\s*'true'/);
    expect(src).toContain('cyberd-learning-brief-decision');
  });

  it('Climate Explorer folds Keeling milestones and source records into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_climateExplorer.js'), 'utf8');
    expect(src).toMatch(/el\('details',\s*\{\s*'data-climate-keeling-milestones':\s*'true'/);
    expect(src).toMatch(/el\('details',\s*\{\s*'data-climate-keeling-sources':\s*'true'/);
    expect(src).toContain('ce-keeling-noaa-source');
    expect(src).toContain('ce-keeling-nasa-source');
  });

  it('Game Studio folds Quick-Load Level starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_gamestudio.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-gamestudio-quick-load':\s*'true'/);
    expect(src).toContain('STARTERS.map');
  });

  it('Decomposer folds Badges grid into <details> keeping goal details as sibling', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_decomposer.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-decomposer-badges':\s*'true'/);
    expect(src).toContain("renderGoalDetails('badges')");
  });

  it('Space Explorer folds Quick start steps into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_spaceexplorer.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-spaceexplorer-quickstart-panel':\s*'true'/);
    expect(src).toContain("'data-spaceexplorer-quickstart': 'true'");
  });

  it('Function Grapher folds preset chips into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_funcgrapher.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-funcgrapher-presets':\s*'true'/);
    expect(src).toContain('allo-fg-preset-chip');
  });

  it('World Builder folds World Inquiry presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_worldbuilder.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-worldbuilder-presets':\s*'true'/);
    expect(src).toContain('iqPresets.map');
  });

  it('Algebra CAS folds badge bar into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_algebracas.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-algebracas-badges':\s*'true'/);
    expect(src).toContain('BADGES.map');
  });

  it('Coaster Lab folds Quick Views bar into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_coasterlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-coasterlab-quick-views':\s*'true'/);
    expect(src).toContain('clab-starter-chip');
  });

  it('Arc City folds earned badge chips into <details> keeping legend as sibling', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_arccity.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*key:\s*'bchips',\s*'data-arccity-badges':\s*'true'/);
    expect(src).toContain("key: 'blegend'");
  });

  it('Law Navigator folds starter search terms into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_lawnavigator.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-lawnav-quick-terms':\s*'true'/);
    expect(src).toContain('quickQueries.map');
  });

  it('Timeline Studio folds Chronology Labs and privacy/credit notes into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_timeline.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-timeline-chronology-labs':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-timeline-privacy-notes':\s*'true'/);
  });

  it('Epidemic Lab folds quick scenario presets and model boundary into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_epidemic.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-epidemic-quick-scenarios':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-epidemic-model-boundary':\s*'true'/);
  });

  it('BikeLab folds Hand Signal Reference into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_bikelab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-bikelab-signal-reference-details':\s*'true'/);
    expect(src).toContain('data-bikelab-signal-reference');
    expect(src).toContain('bikelab-disclosure');
  });

  it('Cell Atlas folds scale journey and evidence boundary into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_cellatlas.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-cellatlas-journey':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-cellatlas-evidence-boundary':\s*'true'/);
    expect(src).toContain('cal-journey-title');
  });

  it('Punnett Lab folds trait example presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_punnett.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-punnett-trait-presets':\s*'true'/);
    expect(src).toContain('PRESETS_BY_MODE');
  });

  it('Behavior Lab folds Behavior Probability Weights into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_behaviorlab.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-behaviorlab-weights':\s*'true'/);
    expect(src).toContain('stem.behaviorlab.behavior_probability_weights');
  });

  it('Echolocation folds wave presets, Doppler presets, and sound facts into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_echolocation.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-echolocation-wave-presets':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-echolocation-doppler-presets':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-echolocation-sound-facts':\s*'true'/);
  });

  it('Consciousness folds Quick pairs into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_consciousness.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-consciousness-quick-pairs':\s*'true'/);
  });

  it('Data Lab folds Sensitivity comparison data table into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_datalab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-datalab-sensitivity-table':\s*'true'/);
    expect(src).toContain('data-wb-sensitivity-table');
  });

  it('Time & Schedule Lab folds quick times and elapsed presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_timeschedule.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-timeschedule-quick-times':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-timeschedule-elapsed-presets':\s*'true'/);
  });

  it('Zoom Gallery folds custom URL loader into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_zoomgallery.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-zoomgallery-custom-url':\s*'true'/);
    expect(src).toContain("W('custom_heading')");
  });

  it('Cellular Automata Lab folds Run log into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_cellular.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-cellular-run-log':\s*'true'/);
    expect(src).toContain('stem.cellular.log_title');
  });

  it('Parenting Lab folds badge legend into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_parentinglab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-parentinglab-badge-legend':\s*'true'/);
    expect(src).toContain('stem.parentingLab.legend_title');
  });

  it('AlphaFold Explorer folds investigation route cards and guardrail copy into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_alphafold.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-alphafold-route':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-alphafold-guardrail':\s*'true'/);
    expect(src).toContain('af-route-heading');
    expect(src).toContain('af-guardrail-heading');
  });

  it('ArchStudio folds Wave 34 buckling, cantilever, and offline coach labs into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_archstudio.js'), 'utf8');
    expect(src).toMatch(/el\('details',\s*\{\s*'data-arch-buckling-details':\s*'true'/);
    expect(src).toMatch(/el\('details',\s*\{\s*'data-arch-cantilever-details':\s*'true'/);
    expect(src).toMatch(/el\('details',\s*\{\s*'data-arch-offline-coach-details':\s*'true'/);
    expect(src).toContain('data-arch-buckling-lab');
    expect(src).toContain('data-arch-cantilever-lab');
    expect(src).toContain('data-arch-offline-coach');
  });

  it('Money Math folds Wave 42 offline coach, compound lab, and unit-tax lab into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_money.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-money-w42-coach-details':\s*slotId/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-money-w42-compound-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-money-w42-unit-tax-details':\s*'true'/);
    expect(src).toContain('data-money-w42-coach');
    expect(src).toContain('data-money-w42-lab');
  });

  it('Math Manipulatives folds quick models, sources, and privacy into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_manipulatives.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-manipulatives-quick-models':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-manipulatives-sources':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-manipulatives-privacy':\s*'true'/);
    expect(src).toContain('manip-starter-bar');
  });

  it('Physics Lab folds cross-tool bridges and offline coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_physics.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\('details',\s*\{\s*'data-physics-bridges-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-physics-offline-coach-details':\s*'true'/);
    expect(src).toContain('data-physics-mastery-count');
    expect(src).toContain('physics-offline-coach-heading');
  });

  it('Space Colony folds first-sol milestones and weather/fate forecast into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_spacecolony.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\('details',\s*\{\s*'data-spacecolony-milestones':\s*'true'/);
    expect(src).toMatch(/React\.createElement\('details',\s*\{\s*'data-spacecolony-forecast':\s*'true'/);
    expect(src).toContain('data-spacecolony-first-sol');
  });

  it('Angles Lab folds benchmark presets and offline coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_angles.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-angles-benchmarks':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-angles-coach-details':\s*'true'/);
    expect(src).toContain('ang-bench-bar');
    expect(src).toContain('data-angles-offline-coach');
  });

  it('Multiplication Table folds offline coach Q&A and related tools into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_multtable.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-mt-offline-coach-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-mt-related-tools':\s*'true'/);
    expect(src).toContain('data-mt-offline-coach');
  });

  it('Coordinate Grid folds quadrant sign key and starter figures into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_coordgrid.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-coordgrid-legend-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-coordgrid-starters-details':\s*'true'/);
    expect(src).toContain('data-coordgrid-legend');
    expect(src).toContain('data-coordgrid-starters');
  });

  it('Fire Ecology folds Wave 50 benches, offline coach, and regime presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_fireecology.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-fe-burn-window-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-fe-offline-coach-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-fe-watershed-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-fe-regime-presets':\s*'true'/);
    expect(src).toContain('data-fe-bench');
    expect(src).toContain('data-fe-coach');
  });

  it('SwimLab folds offline coach, rip-current lab, and cold-water simulator into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_swimlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-swimlab-coach-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-swimlab-rip-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-swimlab-cold-details':\s*'true'/);
    expect(src).toContain('data-swimlab-coach');
    expect(src).toContain('data-swimlab-bench');
  });

  it('Print Lab folds optional AI modeling assistant body into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_printlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-print-ai-assistant':\s*'true'/);
    expect(src).toContain('print-lab-ai-title');
    expect(src).toContain('Edit this model in Sculpt 3D');
  });

  it('Unit Convert folds quick conversion presets and real-world reference into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_unitconvert.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-unitconvert-quick-presets':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-unitconvert-reference':\s*'true'/);
  });

  it('Wheel and Fire folds starter studies into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_wheelandfire.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-wf-starter-studies':\s*'true'/);
    expect(src).toContain('wf-preset-bar');
    expect(src).toContain('wf-preset-chip');
  });

  it('Ratios Lab folds Wave 43 offline coach, scaling lab, and weighted mixture lab into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_ratios.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-ratio-w43-coach-details':\s*scopeId/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-ratio-w43-scale-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-ratio-w43-mix-details':\s*'true'/);
    expect(src).toContain('data-ratio-offline-coach');
    expect(src).toContain('data-ratio-w43-scale-lab');
    expect(src).toContain('data-ratio-w43-mix-lab');
  });

  it('App Lab folds Quick Templates and Prompt-Craft Inquiry into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_applab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-applab-quick-templates':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-applab-prompt-inquiry':\s*'true'/);
  });

  it('Play Lab folds field diagram key and quick matchups into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_playlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-playlab-stage-legend':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-playlab-quick-matchups':\s*'true'/);
    expect(src).toContain('playlab-stage-legend');
    expect(src).toContain('playlab-starter-bar');
  });

  it('Echo Trainer folds echo timing discovery lab into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_echotrainer.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-echotrainer-lab-details':\s*'true'/);
    expect(src).toContain('stem.echotrainer.echo_timing_discovery');
  });

  it('Stewardship Lab folds offline coach and starter inquiry profiles into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_stewardship.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-stewardship-coach-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-stewardship-starter-profiles':\s*'true'/);
    expect(src).toContain('data-stewardship-offline-coach');
    expect(src).toContain('stewardship-preset-row');
  });

  it('Tool Forge folds starter prompt ideas into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_forge.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-forge-starter-ideas':\s*'true'/);
    expect(src).toContain('AI_PROMPTS');
  });

  it('Eligibility Guide folds documents guide and federal source trail into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_eligibility.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-elig-documents':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-elig-sources':\s*'true'/);
    expect(src).toContain('elig-documents-title');
    expect(src).toContain('elig-sources-title');
  });

  it('Particle Lab 3D folds offline coach, Bench A, and Bench B into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_particlelab3d.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-pl3d-offline-coach-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-pl3d-bench-a-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-pl3d-bench-b-details':\s*'true'/);
    expect(src).toContain('pl3d-offline-coach');
    expect(src).toContain('pl3d-bench-a');
    expect(src).toContain('pl3d-bench-b');
  });

  it('Printing Press folds shop dashboard cards and typeface presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_printingpress.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-pp-shop-dashboard':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-pp-typeface-presets':\s*'true'/);
    expect(src).toContain('data-printingpress-command');
    expect(src).toContain('data-pp-craft-pipeline');
  });

  it('Cell Simulator folds Wave 28 labs, offline coach, and quick presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_cell.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-cell-w28-sav-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-cell-w28-atp-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-cell-w28-coach-details':\s*'true'/);
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*"data-cell-quick-presets":\s*"true"/);
    expect(src).toContain('data-cell-sav-lab');
    expect(src).toContain('data-cell-atp-knockout-lab');
    expect(src).toContain('data-cell-offline-coach');
    expect(src).toContain('cell-preset-bar');
  });

  it('Fractions Lab folds Wave 32 mediant/decimal labs, offline coach, and quick starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_fractions.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-frac-mediant-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-frac-decimal-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-frac-coach-details':\s*slotId/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-frac-quick-starters':\s*'true'/);
    expect(src).toContain('frac-mediant-lab');
    expect(src).toContain('frac-decimal-lab');
    expect(src).toContain('frac-preset-bar');
  });

  it('GIS Studio folds data provenance manifest and quick starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_gisstudio.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-gis-provenance-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-gis-quick-starters':\s*'true'/);
    expect(src).toContain('gis-provenance-heading');
    expect(src).toContain('gis-starter-bar');
  });

  it('Weather Systems folds teacher reference cards into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_weathersystems.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*className:\s*panelClass\s*\+\s*' overflow-hidden',\s*'data-weather-grade-progression':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*className:\s*panelClass\s*\+\s*' p-4',\s*'data-weather-discussion-prompts':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*className:\s*panelClass\s*\+\s*' p-4',\s*'data-weather-model-boundaries':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*className:\s*panelClass\s*\+\s*' p-4',\s*'data-weather-standards':\s*'true'/);
    expect(src).toContain('Model boundaries');
  });

  it('Auto Repair folds Wave 44 labs and offline coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_autorepair.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-ar-vd-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-ar-gr-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-ar-coach-details':\s*contextView/);
    expect(src).toContain('ar-w44-vd-heading');
    expect(src).toContain('ar-w44-gr-heading');
    expect(src).toContain('data-ar-vd-status');
  });

  it('Magnetism Lab folds quick station starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_magnetism.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-mag-quick-stations':\s*'true'/);
    expect(src).toContain('mag-starter-bar');
    expect(src).toContain('mag-starter-chip');
  });

  it('Typing Practice folds accommodation presets and quick date ranges into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_typingpractice.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-tp-quick-acc-presets':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-tp-quick-date-ranges':\s*'true'/);
    expect(src).toContain('tp-s-presets-heading');
    expect(src).toContain('ACC_PRESETS');
  });

  it('Data Plot folds worked examples and comparison presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_dataplot.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-dataplot-worked-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-dataplot-compare-presets':\s*'true'/);
    expect(src).toContain('dp-we-title');
    expect(src).toContain('COMPARE_PRESETS');
  });

  it('Geometry World folds Wave 36 labs and offline coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_geometryworld.js'), 'utf8');
    expect(src).toMatch(/el\('details',\s*\{\s*'data-gw-w36-coach-details':\s*mode/);
    expect(src).toMatch(/el\('details',\s*\{\s*'data-gw-w36-packing-details':\s*'true'/);
    expect(src).toMatch(/el\('details',\s*\{\s*'data-gw-w36-det-details':\s*'true'/);
    expect(src).toContain('gw-w36-packing-title');
    expect(src).toContain('gw-w36-det-title');
  });

  it('Art Studio folds quick launch chips into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_artstudio.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-art-quick-launch':\s*'true'/);
    expect(src).toContain('art-starter-bar');
    expect(src).toContain('art-starter-chip');
  });

  it('Weld Lab folds coach chip decks and metallurgy source strips into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_weldlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-crystal-sources-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-stainless-sources-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-weld-coach-defects-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-weld-coach-topics-details':\s*'true'/);
    expect(src).toContain('data-crystal-sources');
    expect(src).toContain('data-stainless-sources');
  });

  it('Companion Planting folds quick launch starter presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_companionplanting.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*"data-cp-quick-launch":\s*"true"/);
    expect(src).toContain('cp-starter-bar');
    expect(src).toContain('cp-starter-chip');
  });

  it('Pets Lab folds quick station launchers and food label decoder into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_pets.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-pets-quick-stations':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-pets-label-decoder-details':\s*'true'/);
    expect(src).toContain('petslab-quick-presets');
    expect(src).toContain('pets-food-label-heading');
    expect(src).toContain('data-pets-poison-protocol');
  });

  it('Bird Lab folds wingbeat phase and optics example presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_birdlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-birdlab-wingbeat-presets-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-birdlab-optics-presets-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-birdlab-optics-eye-details':\s*'true'/);
    expect(src).toContain('birdlab-3d-wingbeat-presets');
    expect(src).toContain('birdlab-equipment-presets');
  });

  it('Nutrition Lab folds quick launch starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_nutritionlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-nl-quick-launch':\s*'true'/);
    expect(src).toContain('nl-starter-bar');
    expect(src).toContain('nl-starter-chip');
  });

  it('Sourcebook folds example search starters and coverage guide into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_sourcebook.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-sourcebook-starters':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-sourcebook-coverage-details':\s*'true'/);
    expect(src).toContain('sourcebook-coverage-guide-title');
    expect(src).toContain('Inspire me');
  });

  it('Brain Atlas folds quick view starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_brainatlas.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-ba-quick-views':\s*'true'/);
    expect(src).toContain('ba-starter-bar');
    expect(src).toContain('ba-starter-chip');
  });

  it('Number Line Studio folds range presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_numberline.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-nl-range-presets':\s*'true'/);
    expect(src).toContain('nl-preset-bar');
    expect(src).toContain('nl-preset-chip');
  });

  it('Geometry World Builder folds quick launch chips into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_geometryworld_builder.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-gwe-quick-launch':\s*'true'/);
    expect(src).toContain('gwe-home-starters');
    expect(src).toContain('gwe-home-starter-chip');
  });

  it('DNA Lab folds Wave 31 degeneracy, offline coach, and HWE labs into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_dna.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-dna-degeneracy-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-dna-offline-coach-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-dna-hwe-details':\s*'true'/);
    expect(src).toContain('dna-degeneracy-heading');
    expect(src).toContain('dna-offline-coach-heading');
    expect(src).toContain('dna-hwe-heading');
  });

  it('Galaxy Simulator folds quick explorations into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_galaxy.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-gx-quick-explorations':\s*'true'/);
    expect(src).toContain('gx-starter-bar');
    expect(src).toContain('gx-starter-chip');
  });

  it('Space Station folds component guide model notes and primary sources into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_spacestation.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-iss-guide-model-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-iss-guide-sources-details':\s*'true'/);
    expect(src).toContain('iss-guide-model');
    expect(src).toContain('iss-guide-sources');
  });

  it('City Lab folds all four About & Sources panels into native <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_citylab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-citylab-about-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-citylab-sources-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-citylab-keyboard-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-citylab-links-details':\s*'true'/);
  });

  it('Anatomy Explorer folds mastery legend and 3D camera presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_anatomy.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-anatomy-mastery-legend-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-anatomy-camera-presets-details':\s*'true'/);
    expect(src).toContain('anatomy-mastery-legend');
    expect(src).toContain('anatomy-camera-presets');
  });

  it('Rocks & Minerals Explorer folds Wave 53 offline coach and quick stations into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_rocks.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-rk-offline-coach-details':\s*'true'/);
    expect(src).toMatch(/React\.createElement\('details',\s*\{\s*'data-rk-quick-stations':\s*'true'/);
    expect(src).toContain('rk-offline-coach-title');
    expect(src).toContain('rk-starter-bar');
  });

  it('Migration Tracker folds 3D scene guide details into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_migration.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-scene-guide-details':\s*'true'/);
    expect(src).toContain('data-scene-guide');
    expect(src).toContain('data-scene-announce');
  });

  it('Fisher Lab folds quick launch starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_fisherlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-fl-quick-launch':\s*'true'/);
    expect(src).toContain('fl-starter-bar');
    expect(src).toContain('fl-starter-chip');
  });

  it('Throw Lab folds Wave 44 offline sports ballistics coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_throwlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-throwlab-offline-coach-details':\s*'true'/);
    expect(src).toContain('throwlab-offline-coach-heading');
    expect(src).toContain('data-offline-coach-submit');
  });

  it('Ecosystem Simulator folds scenario picker cards into <details> while keeping energy pathway visible', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_ecosystem.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-eco-scenario-picker-details':\s*'true'/);
    expect(src).toContain('eco-scenario-picker-title');
    expect(src).toContain('data-eco-trophic-key');
  });

  it('Universe Timeline folds quick jump observatory presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_universe.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*"data-uni-quick-jump":\s*"true"/);
    expect(src).toContain('uni-starter-bar');
    expect(src).toContain('uni-starter-chip');
  });

  it('Raptor Hunt folds behavior evidence launchpad sources into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_raptorhunt.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-rh-behavior-sources-details':\s*'true'/);
    expect(src).toContain('rh-behavior-sources-title');
    expect(src).toContain('BEHAVIOR_REPERTOIRE.sources');
  });

  it('Coral Reef Lab folds quick dive site chips into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_coralreef.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-coralreef-quick-sites-details':\s*'true'/);
    expect(src).toContain('data-coralreef-quick-sites');
  });

  it('Aquarium Lab folds quick launch starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_aquarium.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-aq-quick-launch':\s*'true'/);
    expect(src).toContain('aq-starter-bar');
    expect(src).toContain('aq-starter-chip');
  });

  it('Baking Science folds Science Q&A Coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_bakingscience.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-baking-qa-coach-details':\s*'true'/);
    expect(src).toContain('data-baking-qa-coach');
  });

  it('First Response folds quick launch core module chips into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_firstresponse.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-firstresponse-quick-launch':\s*'true'/);
    expect(src).toContain('firstresponse-quick-chips');
  });

  it('Skate Lab folds Wave 34 drag, braking, and offline coach labs into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_skatelab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-sk-w34-drag-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-sk-w34-brake-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-sk-w34-coach-details':\s*'true'/);
    expect(src).toContain('sk-w34-drag-title');
    expect(src).toContain('sk-w34-brake-title');
    expect(src).toContain('sk-w34-coach-title');
  });

  it('Flight Sim folds keyboard and touch control legends into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_flightsim.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-flightsim-key-legend-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-flightsim-touch-legend-details':\s*'true'/);
    expect(src).toContain('data-flightsim-key-legend');
    expect(src).toContain('data-flightsim-touch-legend');
  });

  it('Circuit Lab folds starter circuit chips and offline circuit coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_circuit.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-ckt-quick-circuits':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-circuit-offline-coach-details':\s*'true'/);
    expect(src).toContain('ckt-starter-bar');
    expect(src).toContain('circuit-offline-coach-heading');
  });

  it('Geo Sandbox folds quick solid geometry starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_geosandbox.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-geo-quick-starters':\s*'true'/);
    expect(src).toContain('geo-starter-bar');
    expect(src).toContain('geo-starter-chip');
  });

  it('Plate Tectonics folds offline coach and quick sim starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_platetectonics.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-pt-offline-coach-details':\s*'true'/);
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*'data-pt-quick-starters':\s*'true'/);
    expect(src).toContain('data-pt-offline-coach');
    expect(src).toContain('pt-starter-bar');
  });

  it('Bridge Lab folds starter benchmark presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_bridgelab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-bl-quick-presets':\s*'true'/);
    expect(src).toContain('bl-preset-bar');
    expect(src).toContain('bl-preset-chip');
  });

  it('Microbiology Lab folds resistance history and shape legends into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_microbiology.js'), 'utf8');
    expect(src).toMatch(/hh\('details',\s*\{\s*'data-resistance-history-legend-details':\s*'true'/);
    expect(src).toMatch(/hh\('details',\s*\{\s*'data-resistance-shape-legend-details':\s*'true'/);
    expect(src).toContain('data-resistance-history-legend');
    expect(src).toContain('data-resistance-shape-legend');
  });

  it('ATC Tower folds flight path legend into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_atctower.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-atc-flight-legend-details':\s*'true'/);
    expect(src).toContain('atc-flight-legend');
  });

  it('EvoLab folds quick launch starter chips into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_evolab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-evo-quick-launch':\s*'true'/);
    expect(src).toContain('evo-starter-bar');
    expect(src).toContain('evo-starter-chip');
  });

  it('Astronomy Lab folds quick station launcher chips into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_astronomy.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-astr-quick-stations':\s*'true'/);
    expect(src).toContain('astr-starter-bar');
    expect(src).toContain('astr-starter-chip');
  });

  it('Nuclear Lab folds quick lab benches and reference offline coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_nuclearlab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-nk-quick-launch':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-nk-offline-coach-ref-details':\s*'true'/);
    expect(src).toContain('nk-quick-bar');
    expect(src).toContain('data-nk-offline-coach');
  });

  it('Dino Lab folds 3D removal guide legend and quick era filters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_dinolab.js'), 'utf8');
    expect(src).toMatch(/e\('details',\s*\{\s*'data-dino-preview-legend-details':\s*'true'/);
    expect(src).toMatch(/el\('details',\s*\{\s*'data-dinolab-quick-era-filters':\s*'true'/);
    expect(src).toContain('dino-preview-volume-legend');
    expect(src).toContain('dinolab-era-presets');
  });

  it('Dissection Lab folds quick specimen presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_dissection.js'), 'utf8');
    expect(src).toMatch(/React\.createElement\("details",\s*\{\s*"data-diss-quick-bench-details":\s*"true"/);
    expect(src).toContain('diss-quick-bench');
    expect(src).toContain('diss-quick-chip');
  });

  it('Water Cycle folds offline hydrology coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_watercycle.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-wc-offline-coach-details':\s*'true'/);
    expect(src).toContain('data-wc-offline-coach');
    expect(src).toContain('wc-w45-coach-heading-');
  });

  it('Beehive Lab folds field guide search chips and brood chart legend into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_beehive.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-beehive-guide-quick-chips-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-bee-brood-legend-details':\s*'true'/);
    expect(src).toContain('data-guide-quick-chips');
    expect(src).toContain('bee-brood-legend');
  });

  it('Semiconductor Lab folds photonic lab, CMOS power lab, and offline coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_semiconductor.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-semi-photonic-lab-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-semi-cmos-lab-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*'data-semi-offline-coach-details':\s*'true'/);
    expect(src).toContain('data-learn-offline-coach');
  });

  it('Machine Lab folds offline mechanics coach into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_machinelab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*key:\s*'coach-det',\s*'data-ml-offline-coach-details':\s*'true'/);
    expect(src).toContain('w45-coach-');
  });

  it('Moon Mission folds pre-launch flight profile presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_moonmission.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-mm-quick-profiles':\s*'true'/);
    expect(src).toContain('mm-starter-bar');
    expect(src).toContain('mm-starter-chip');
  });

  it('Renewables Lab folds microgrid starter system presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_renewables.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-rn-mg-presets-details':\s*'true'/);
    expect(src).toContain('rn-mg-presets');
  });

  it('Aquaculture Lab folds quick launch workflow starters into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_aquaculture.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-aqc-quick-launch':\s*'true'/);
    expect(src).toContain('aqc-starter-bar');
    expect(src).toContain('aqc-starter-chip');
  });

  it('Trajectory Computing folds comparison chart legend into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_trajectorycomputing.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-tc-chart-legend-details':\s*'true'/);
    expect(src).toContain('tc-chart-legend');
  });

  it('Tree Lab folds spread map and compare chart legends into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_treelab.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*key:\s*'leg',\s*'data-tree-spread-legend-details':\s*'true'/);
    expect(src).toMatch(/h\('details',\s*\{\s*key:\s*'legend',\s*'data-tree-compare-legend-details':\s*'true'/);
    expect(src).toContain('allo-tree-spread-map-legend');
    expect(src).toContain('allo-tree-compare-legend');
  });

  it('Perception Lab folds quick setup preset chips into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_perception.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-perception-quick-presets':\s*'true'/);
    expect(src).toContain('perception-preset-bar');
  });

  it('Butterfly Lab folds quick station jump chips into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_butterfly.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-bf-quick-stations':\s*'true'/);
    expect(src).toContain('bf-quick-nav');
    expect(src).toContain('bf-quick-chip');
  });

  it('Area & Perimeter folds starter rectangle presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_areaperimeter.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*key:\s*'det',\s*'data-ap-starter-presets-details':\s*'true'/);
    expect(src).toContain('starter-presets');
  });

  it('Organism ID folds hazard tier legend into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_organismid.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-oid-legend-details':\s*'true'/);
    expect(src).toContain('oid-legend');
  });

  it('Sim Shelf folds quick-launch starter simulations into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_simshelf.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-simshelf-quick-starters':\s*'true'/);
    expect(src).toContain('stem.simShelf.starters_label');
  });

  it('Access Lens folds quick-pick language chips into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_accesslens.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-accesslens-quick-langs':\s*'true'/);
    expect(src).toContain('accesslens-chip');
  });

  it('OpenBIM folds quick floor study presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_openbim.js'), 'utf8');
    expect(src).toMatch(/el\('details',\s*\{\s*'data-openbim-study-presets-details':\s*'true'/);
    expect(src).toContain('stem.openbim.floor_study_presets');
  });

  it('Molecule Shelf folds quick-launch PDB specimen presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_moleculeshelf.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-moleculeshelf-quick-starters':\s*'true'/);
    expect(src).toContain('stem.moleculeShelf.starters_label');
  });

  it('Circuit Shelf folds starter build challenge presets into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_circuitshelf.js'), 'utf8');
    expect(src).toMatch(/h\('details',\s*\{\s*'data-circuitshelf-quick-starters':\s*'true'/);
    expect(src).toContain('stem.circuitShelf.starters_label');
  });

  it('Field Journeys folds world seed options and empty saved journeys into <details>', () => {
    const src = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_fieldjourneys.js'), 'utf8');
    expect(src).toContain('data-fj-world-seed-details');
    expect(src).toContain('data-fj-saved-journeys-details');
  });
});

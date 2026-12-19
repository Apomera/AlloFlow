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
});

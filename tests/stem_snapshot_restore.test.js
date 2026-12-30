import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const read = file => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const source = read('stem_lab/stem_lab_module.js');
const generator = sliceBetween(read('generation_helpers_source.jsx'), 'const newSnaps = [];', 'if (newSnaps.length');
const generate = new Function('normalizedContent', 'mathResourceId', generator + '\nreturn newSnaps;');

// Exercise the catalog's actual Load button handler, including tool selection and legacy setters.
const button = sliceBetween(source, '"aria-label": "Open " + snap.label + " snapshot"', '\n            },');
const load = new Function('entry', 'ui',
  sliceBetween(source, 'function _stemSafeJsonParse(', 'function _stemAiUsable(') +
  sliceBetween(source, 'function _formatStemToolId(', 'function _getActiveStemToolMeta(') +
  sliceBetween(source, 'function _stemTraySnapshot(', 'function _openStemTool(') +
  'const {setStemLabTab, _openStemTool, setLabToolData, setAngleValue, setGridPoints, setBase10Value,' +
  'setCubeBuilderMode, setCubeDims, setCubePositions, setCubeRotation} = ui;\n' +
  'const snap = _stemTraySnapshot(entry); if (!snap) return;\n' +
  '(' + sliceBetween(button, '() => {', null) + '\n})();');

function reopen(entry, previous = {}) {
  const result = { data: previous };
  const noop = () => {};
  load(entry, {
    setStemLabTab: noop, setGridPoints: noop, setBase10Value: noop, setCubeBuilderMode: noop,
    setCubeDims: noop, setCubePositions: noop, setCubeRotation: noop,
    _openStemTool(tool, label) { Object.assign(result, { tool, label }); },
    setAngleValue(value) { result.angle = value; },
    setLabToolData(fn) { result.data = fn(result.data); },
  });
  return result;
}

let root;
afterEach(async () => {
  if (root) await React.act(async () => root.unmount());
  root = undefined;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('STEAM snapshot round trips', () => {
  it('appends an Anatomy snapshot to the existing array and restores its selected model', async () => {
    resetStemLab();
    const config = loadTool('stem_lab/stem_tool_anatomy.js', 'anatomy');
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const anatomy = { system: 'skeletal', selectedStructure: 'femur', view: 'anterior', complexity: 3, _startHereDismissed: true };
    const first = { tool: 'dnaLab', label: 'DNA', data: {} };
    const second = { tool: 'unitConvert', label: 'Length', data: { value: 1 } };
    let saved = [first, second];
    const host = document.createElement('div');
    root = ReactDOMClient.createRoot(host);
    function App() {
      return config.render(makeCtx({ gradeLevel: '9', toolData: { anatomy }, toolSnapshots: saved,
        setToolSnapshots(update) { saved = update(saved); } }));
    }
    await React.act(async () => root.render(React.createElement(App)));
    await React.act(async () => host.querySelector('[aria-label="Snapshot"]').click());
    expect(saved).toEqual([first, second, expect.objectContaining({
      tool: 'anatomy', id: expect.any(String), label: expect.any(String), timestamp: expect.any(Number),
    })]);
    expect(reopen(saved[2], { anatomy: { system: 'muscular', quizMode: true } }).data.anatomy)
      .toMatchObject({ system: 'skeletal', selectedStructure: 'femur', view: 'anterior', complexity: 3, quizMode: false });
  });

  it('uses the active grid fields, retains every edge and leaves the saved figure independent', () => {
    const points = [{ x: -3, y: -5 }, { x: 0, y: 2 }, { x: 3, y: 0 }];
    const lines = [[0, 1], [1, 2], [2, 0]];
    const snap = { tool: 'coordinate', data: { points, lines, q1View: false } };
    const { data } = reopen(snap, { _coordGrid: { q1View: true, gridPoints: [], connectMode: true } });
    expect(data._coordGrid).toMatchObject({ gridPoints: points, gridLines: lines, q1View: false, connectMode: false });
    data._coordGrid.gridPoints[0].x = 9;
    data._coordGrid.gridLines.pop();
    expect(points[0].x).toBe(-3);
    expect(lines).toHaveLength(3);
  });

  it('preserves zero degrees and falls back only for a missing angle', () => {
    expect(reopen({ tool: 'protractor', data: { angle: 0 } }).angle).toBe(0);
    expect(reopen({ tool: 'protractor', data: {} }).angle).toBe(45);
  });

  it('reopens a filtered Heat notebook without discarding other experiments', () => {
    const other = { kind: 'wall', at: 2 };
    const rows = [{ kind: 'mug', at: 3 }];
    const snap = { tool: 'heatLab', data: { kind: 'mug', rows } };
    const { data } = reopen(snap, { _heatLab: { log: [{ kind: 'mug', at: 1 }, other] } });
    expect(data._heatLab).toMatchObject({ log: [other, ...rows], htTopic: 'notebook', nbKind: 'mug' });
    expect(reopen(snap, data).data._heatLab.log).toEqual([other, ...rows]);
  });

  it('reopens a saved Plate Tectonics explanation with its own observations and keeps the live trials', () => {
    const cer = { claim: 'Earlier claim', evidence: 'Earlier measurement', reasoning: 'Earlier reasoning',
      savedAt: 100, evidenceContext: { availableEvidence: ['depths'] } };
    const revised = { claim: 'Revision', evidence: 'New measurement', reasoning: 'New reasoning' };
    const current = { ptCER: { ...revised, savedAt: 200 }, ptCERDraft: revised, simTab: 'forces',
      ptDepthTrials: { convergent: { depth: 500 } }, _ptSearch: 'maps', _ptCategory: 'world' };
    const snap = { tool: 'plateTectonics', data: { cer, question: 'Why?', earthquakeDepthTrials: [] } };
    const loaded = reopen(snap, { plateTectonics: current }).data.plateTectonics;
    expect(loaded).toMatchObject({ simTab: 'explain', _ptCategory: 'sim_quiz', _ptPicked: true, _ptSearch: '',
      ptCER: cer, ptDepthTrials: current.ptDepthTrials });
    expect(loaded.ptCERDraft || loaded.ptCER).toMatchObject({ claim: cer.claim, evidence: cer.evidence, reasoning: cer.reasoning });
    expect(loaded.ptCER.evidenceContext).not.toBe(cer.evidenceContext);
    expect(current.ptCER.claim).toBe('Revision');
  });

  it('preserves an unsaved Plate Tectonics revision and ignores incomplete explanations', () => {
    const draft = { claim: 'Still editing', evidence: 'Revised evidence', reasoning: '' };
    const original = { claim: 'First', evidence: 'First observations', reasoning: 'First explanation', savedAt: 100 };
    const current = { plateTectonics: { ptCER: { ...original, claim: 'Second' }, ptCERDraft: draft } };
    const snap = { tool: 'plateTectonics', data: { cer: original } };
    const { plateTectonics } = reopen(snap, current).data;
    expect(plateTectonics).toMatchObject({ ptCER: original, ptCERDraft: draft, simTab: 'explain' });
    for (const cer of [null, {}, { claim: 'Incomplete' }, { ...original, claim: {} }]) {
      expect(reopen({ ...snap, data: { cer } }, current).data).toBe(current);
    }
  });

  it('understands both synth IDs, restores the correct tab and keeps playback off', () => {
    const old = { musicSynth: { waveType: 'triangle', bpm: 150 } };
    expect(reopen({ tool: 'synth', id: 'sy-1', data: {} }, old))
      .toMatchObject({ tool: 'musicSynth', data: { musicSynth: { waveType: 'sine', synthTab: 'play' } } });
    const beat = reopen({ tool: 'musicSynth', id: 'bp-2', data: { bpm: 95, seqPlaying: true } }, old);
    expect(beat.data.musicSynth).toMatchObject({ synthTab: 'beatpad', seqPlaying: false, songPlaying: false, bpm: 95 });
  });

  it('opens legacy Bird Lab summaries with their title and preserves earned progress', () => {
    const snap = { toolId: 'birdLab', title: 'Bird count', id: 'birdlab-summary' };
    expect(reopen(snap, { birdLab: { xp: 7 } }))
      .toMatchObject({ tool: 'birdLab', label: 'Bird count', data: { birdLab: { xp: 7, view: 'lifeList' } } });
  });

  it('uses the original defaults for an empty DNA model and restores a saved converter problem', () => {
    expect(reopen({ tool: 'dnaLab', data: {} }, { dnaLab: { dnaSequence: 'GGG' } }).data.dnaLab).toEqual({});
    const data = { wordProblem: { text: 'Convert 1 m' }, solved: true, hintLevel: 2 };
    expect(reopen({ tool: 'unitConvert', id: 'ucwp-1', data }).data.unitConvert)
      .toMatchObject({ tab: 'wordproblem', wordProblem: data.wordProblem, wordProblemSolved: true, wordProblemHintLevel: 2 });
  });

  it.each([
    ['aquarium', '_aquarium', { mode: 'tank', fishNames: { one: 'Example' } }],
    ['decomposer', 'decomposer', { selected: 'Water' }],
    ['galaxy', 'galaxy', { selectedStar: null }],
    ['graphCalc', 'graphCalc', { funcs: [{ expr: 'x+7' }] }],
    ['probability', 'probability', { mode: 'coin', trials: 0, results: [] }],
    ['rocks', 'rocks', { mode: 'landscape' }],
    ['solarSystem', 'solarSystem', { selectedPlanet: 'Mars' }],
    ['universe', 'universe', { isPlaying: false }],
    ['waterCycle', 'waterCycle', { selectedStage: null }],
    ['weatherSystems', 'weatherSystems', { simHour: 4 }],
    ['companionPlanting', 'companionPlanting', { gardenMode: 'sisters' }],
  ])('replaces the later %s model with the complete saved state', (tool, key, data) => {
    const result = reopen({ tool, data }, { [key]: { changedSinceSave: true }, other: { score: 5 } });
    expect(result.data[key]).toMatchObject(data);
    expect(result.data[key]).not.toHaveProperty('changedSinceSave');
    expect(result.data[key]).not.toBe(data);
    expect(result.data.other.score).toBe(5);
  });

  it('restores the proof and the titration controls without reusing a stale selection', () => {
    const proof = { points: [{ x: 0, y: 0 }, { x: 2, y: 1 }], segments: [{ from: 0, to: 1 }] };
    expect(reopen({ tool: 'geometryProver', data: proof }, { geometryProver: { dragging: 4 } }).data.geometryProver)
      .toMatchObject({ ...proof, tab: 'build', dragging: null });
    const titration = { presetId: 'sa_sb', indicatorId: 'phenolphthalein', volumeAdded: 18 };
    expect(reopen({ tool: 'titrationLab', data: titration }).data.titrationLab)
      .toMatchObject({ indicator: 'phenolphthalein', volumeAdded: 18, labTab: 'titrate' });
  });

  it('restores a garden comparison without replacing the working garden', () => {
    const trial = { cropId: 'radish', duration: 14, conclusion: 'example', samples: [{ day: 1 }] };
    const snap = { tool: 'companionPlanting', data: { controlledExperiment: trial } };
    const garden = reopen(snap, { companionPlanting: { communityGarden: { day: 5 } } }).data.companionPlanting;
    expect(garden.communityGarden).toMatchObject({
      day: 5, showExperimentBench: true, experimentBench: { focusCrop: 'radish', result: trial },
    });
  });

  it('keeps the evidence summary and editable trajectory program independent', () => {
    const workspace = { stage: 'program', worksheet: { angle: '35' }, code: 'program', deck: [2, 1] };
    const snap = { tool: 'trajectoryComputing', workspace, data: { completedStations: ['briefing'] } };
    const restored = reopen(snap).data._trajectoryComputing;
    expect(restored).toEqual(workspace);
    restored.worksheet.angle = '75';
    expect(workspace.worksheet.angle).toBe('35');
    expect(snap.data.completedStations).toEqual(['briefing']);
  });

  it('restores recorded Ecosystem samples without sharing their objects', () => {
    const settings = { prey0: 70, data: [{ step: 0, prey: 70 }, { step: 1, prey: 76 }] };
    const restored = reopen({ tool: 'ecosystem', data: settings }).data.ecosystem;
    expect(restored).toEqual(settings);
    expect(restored.data[0]).not.toBe(settings.data[0]);
  });

  it('does not replace other tools with malformed snapshot data', () => {
    const previous = { _heatLab: { log: [{ kind: 'wall' }] } };
    for (const entry of [null, { tool: 'heatLab', data: {} }, { tool: 'unknownTool', data: {} }, { tool: 'wave', data: [] }]) {
      expect(reopen(entry, previous).data).toBe(previous);
    }
  });
});

const activities = [
  ['base10', { hundreds: 3, tens: 2, ones: 1 }, '_manipulatives', s => ({ mode: 'blocks', b10: s })],
  ['volume', { dims: { l: 5, w: 3, h: 4 } }, '_volume', s => ({ mode: 'slider', dims: s.dims })],
  ['numberline', { markers: [{ value: 9 }], range: { min: 0, max: 15 } }, '_numberline'],
  ['fractions', { numerator: 6, denominator: 7 }, '_fractions'],
  ['coordinate', { points: [{ x: -3, y: 2, label: 'A' }, { x: 2, y: 1, label: 'B' }] }, '_coordGrid', s => ({ gridPoints: s.points, gridLines: [] })],
  ['protractor', { angle: 0 }, 'protractor', () => ({ activeTab: 'explore' })],
  ['physics', { angle: 25, velocity: 34, gravity: 9.8 }],
  ['punnett', { parent1: ['B', 'B'], parent2: ['b', 'b'] }],
  ['wave', { amplitude: 3, frequency: 3, wavelength: 4 }, 'wave', s => ({ ...s, waveSpeed: 12, waveMode: 'free' })],
  ['inequality', { expr: 'x>7', variable: 'x' }],
  ['funcGrapher', { eq: '2x+7', type: 'linear', a: 2, b: 7, c: 0 }],
  ['chemBalance', { equation: 'H2+O2->H2O', coefficients: [2, 1, 2] }],
  ['dataPlot', { points: [{ x: 2, y: 7 }, { x: 3, y: 11 }] }],
  ['molecule', { formula: 'H2O', atoms: [{ element: 'O', x: 0, y: 0 }] }],
  ['calculus', { func: 'x^2', a: 3, b: 0, c: 2, xMin: 1, xMax: 5, n: 11, mode: 'riemann' }],
  ['cell', { type: 'animal', selectedOrganelle: 'nucleus' }],
  ['circuit', { components: [{ type: 'resistor', value: 100 }], voltage: 9 }, '_circuit'],
];

describe('generated math activities in the STEAM tray', () => {
  it('opens the exercise even if the last selection was in a different lab section', () => {
    const before = {
      physics: { targetMode: true, targetConstraint: { type: 'fixedAngle', value: 55, fixedGravity: 3.7 },
        airResist: true, tab: 'notebook', runCount: 4 },
      dataPlot: { activeTab: 'quiz', chartType: 'pie', tableMode: true },
      calculus: { tab: 'series', fnMode: 'typed', fnText: 'sin(x)' },
      inequality: { graphMode: '2d', oneDMode: 'read' },
      chemBalance: { subtool: 'periodic', _activeCategory: 'reference', _chemSearch: 'pH', tierFilter: 'advanced' },
      punnett: { subtool: 'quiz', inheritMode: 'sexLinked', _activePreset: { p1: ['X'], p2: ['Y'] } },
      molecule: { moleculeMode: 'table', bonds: [{ from: 0, to: 3 }] },
    };
    const entries = generate({ problems: activities.filter(([tool]) => tool in before)
      .map(([tool, state]) => ({ manipulativeSupport: { tool, state } })) }, 'sample');
    const after = entries.reduce((prev, item) => reopen(item, prev).data, before);
    expect(after.physics).toMatchObject({ angle: 25, velocity: 34, gravity: 9.8, targetMode: false, targetConstraint: null, airResist: false, runCount: 4 });
    expect(after.dataPlot).toMatchObject({ activeTab: 'chart', chartType: 'scatter', tableMode: false });
    expect(after.calculus).toMatchObject({ tab: 'integral', fnMode: 'quad', a: 3, c: 2, n: 11 });
    expect(after.inequality).toMatchObject({ graphMode: '1d', oneDMode: 'explore', expr: 'x>7' });
    expect(after.chemBalance).toMatchObject({ subtool: 'balance', _activeCategory: 'core', _chemSearch: '', tierFilter: 'all', coefficients: [2, 1, 2] });
    expect(after.punnett).toMatchObject({ subtool: 'cross', inheritMode: 'complete', _activePreset: null });
    expect(after.molecule).toMatchObject({ moleculeMode: 'viewer', bonds: [], formula: 'H2O' });
    expect(before.molecule.bonds).toHaveLength(1);
  });

  it('opens the requested organelle once per exercise and preserves the two study records', async () => {
    resetStemLab();
    const config = loadTool('stem_lab/stem_tool_cell.js', 'cell');
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const host = document.createElement('div');
    root = ReactDOMClient.createRoot(host);
    let model = {
      _persisted: true, cellProgress: { schemaVersion: 1, byCellType: {
        plant: { selected: 'nucleus', mastered: ['nucleus'] },
        animal: { selected: 'mitochondria', quizAttempts: 4, quizCorrect: 3 },
      } },
    };
    function App() {
      return config.render(makeCtx({ gradeLevel: '9', toolData: model,
        setToolData(fn) { model = typeof fn === 'function' ? fn(model) : fn; } }));
    }
    for (const [type, selectedOrganelle, expected] of [
      ['plant', 'chloroplast', 'chloroplast'], ['animal', 'nucleus', 'nucleus'], ['animal', 'chloroplast', null],
    ]) {
      const state = { type, selectedOrganelle };
      const [entry] = generate({ problems: [{ manipulativeSupport: { tool: 'cell', state } }] }, 'sample');
      model = reopen(entry, model).data;
      await React.act(async () => root.render(React.createElement(App)));
      expect(host.querySelector('[data-cell-interior-workspace]')).toBeTruthy();
      expect(model.cell).toMatchObject({ mode: 'interior', interiorCellType: type, interiorSel: expected });
      expect(model.cell._interiorPreset).toBeUndefined();
      expect(model.cellProgress.byCellType.plant.mastered).toEqual(['nucleus']);
      expect(model.cellProgress.byCellType.animal).toMatchObject({ quizAttempts: 4, quizCorrect: 3 });
    }
  });

  it.each(activities)('opens %s with the requested values on first use', (tool, state, key = tool, expected = s => s) => {
    const [entry] = generate({ problems: [{ manipulativeSupport: { tool, state } }] }, 'sample');
    const result = reopen(entry, { other: { untouched: true } });
    expect(result.tool).toBe(tool);
    expect(result.data[key]).toMatchObject(expected(state));
    expect(result.data.other).toEqual({ untouched: true });
    expect(entry.data).toEqual(state);
    if (tool === 'protractor') expect(result.angle).toBe(0);
  });
});

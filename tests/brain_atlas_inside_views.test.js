// Plates, slices, white matter tracts and the 3D side/name corrections of the Brain Atlas.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadTool, makeCtx, newStore, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const source = readFileSync('stem_lab/stem_tool_brainatlas.js', 'utf8').replace(/\r\n/g, '\n');
const atlas = new Function(sliceBetween(source, 'var BRAIN_ATLAS_MODEL_NAME_FIXES', '\nvar BA_ANATOMY_LANDMARKS') + `;return { BRAIN_ATLAS_MODEL_NAME_FIXES, BRAIN_ATLAS_PLATES, BA_PLATE_REGIONS, BA_TRACTS,
  modelKey: __alloBrainModelKey, items: __alloBrainPlateItems, contains: __alloBrainPlateContains, hit: __alloBrainPlateHit,
  grooveLines: __alloBrainGrooveLines, regionItems: __alloBrainRegionItems, fibres: __alloBrainTractFibres, tractHit: __alloBrainTractHit, direction: __alloBrainTractDirection };`)();
const plateKeys = Object.keys(atlas.BRAIN_ATLAS_PLATES.plates);
const sectionKeys = Object.entries(atlas.BRAIN_ATLAS_PLATES.sections).flatMap(([plane, levels]) => levels.map((level, index) => `${plane}:${index}`));

const flatten = node => !node || typeof node !== 'object' ? [] : (Array.isArray(node) ? node.flatMap(flatten) : [node, ...flatten(node.props?.children)]);
const text = node => node == null || typeof node === 'boolean' ? '' : (Array.isArray(node) ? node.map(text).join('') : (typeof node === 'object' ? text(node.props?.children) : String(node)));
function setup(state) {
  const tool = loadTool('stem_lab/stem_tool_brainatlas.js', 'brainAtlas');
  const store = newStore({ brainAtlas: state });
  const announceToSR = vi.fn();
  const nodes = () => flatten(tool.render(makeCtx({ announceToSR }, store)));
  const all = (attribute, value) => nodes().filter(el => el.props?.[attribute] !== undefined && (value === undefined || String(el.props[attribute]) === String(value)));
  return { store, nodes, all, get: (attribute, value) => all(attribute, value)[0], announceToSR, data: () => store.toolData.brainAtlas };
}
beforeEach(() => resetStemLab());

describe('3D model corrections', () => {
  it('takes the hemisphere from position in the bundled file: with front at +Z and up at +Y, left is +X', () => {
    expect(atlas.modelKey('Allen_putamen_L', -4, true)).toBe('Allen_putamen_R');
    expect(atlas.modelKey('Allen_putamen_R', 4, true)).toBe('Allen_putamen_L');
    expect(atlas.modelKey('Allen_putamen_L', 4, true)).toBe('Allen_putamen_L');
    expect(atlas.modelKey('Allen_putamen_R.001', 4, true)).toBe('Allen_putamen_L.001');
    expect(atlas.modelKey('Allen_putamen_L', 0, true)).toBe('Allen_putamen_L');
    expect(atlas.modelKey('Allen_putamen_L', -4, false)).toBe('Allen_putamen_L');
    expect(atlas.modelKey('VH_M_optic_chiasm', -1, true)).toBe('VH_M_optic_chiasm');
  });

  it('renames the eight mislabelled structures one-to-one, and only when asked', () => {
    const from = Object.keys(atlas.BRAIN_ATLAS_MODEL_NAME_FIXES), to = Object.values(atlas.BRAIN_ATLAS_MODEL_NAME_FIXES);
    expect(from).toHaveLength(8);
    expect([...to].sort()).toEqual([...from].sort());
    expect(from.some(name => atlas.BRAIN_ATLAS_MODEL_NAME_FIXES[name] === name)).toBe(false);
    expect(atlas.modelKey('Allen_frontal_pole_L', 1, true)).toBe('Allen_optic_radiation_L');
    expect(atlas.modelKey('Allen_frontal_pole_L', 1, false)).toBe('Allen_frontal_pole_L');
  });
});

describe('plates and slices drawn from the model', () => {
  it('has four outside views, twelve front-to-back slices, nine level slices and eight side-on slices', () => {
    expect(plateKeys.sort()).toEqual(['inferior', 'lateral', 'medial', 'superior']);
    expect(atlas.BRAIN_ATLAS_PLATES.sections.coronal).toHaveLength(12);
    expect(atlas.BRAIN_ATLAS_PLATES.sections.axial).toHaveLength(9);
    expect(atlas.BRAIN_ATLAS_PLATES.sections.sagittal).toHaveLength(8);
  });

  it.each([...plateKeys, ...sectionKeys])('%s: every label point sits on its own structure', key => {
    const items = atlas.items(key);
    expect(items.length).toBeGreaterThan(10);
    for (const item of items) expect(atlas.contains(item, ...item.c), `${item.name} ${item.side}`).toBe(true);
  });

  it.each(sectionKeys.filter(key => !key.startsWith('sagittal')))('%s: right half mirrors the left', key => {
    const items = atlas.items(key), left = items.filter(item => item.side === 'L'), right = items.filter(item => item.side === 'R');
    expect(right).toHaveLength(left.length);
    left.forEach((item, index) => { expect(right[index].name).toBe(item.name); expect(right[index].c[0] + item.c[0]).toBeCloseTo(1000, 1); });
  });

  it.each([
    ['lateral', 'motor_cortex', /precentral/], ['lateral', 'brocas', /inferior_frontal_gyrus_(triangular|opercular)/], ['lateral', 'wernickes', /superior_temporal/], ['lateral', 'insular', /insular/],
    ['lateral', 'cerebellum', /cerebellum/], ['medial', 'corpus_callosum', /corpus_callosum/], ['medial', 'pineal_brain', /pineal/], ['medial', 'fornix', /fornix/], ['medial', 'mammillary', /mammillary/],
    ['medial', 'cingulate', /cingulate/], ['medial', 'hippocampus', /hippocampus/], ['inferior', 'optic_chiasm', /optic_chiasm/], ['inferior', 'olfactory', /olfactory_tract/], ['inferior', 'temporal_inf', /inferior_temporal/]
  ])('%s: the %s dot is on the right structure', (view, id, name) => {
    expect(atlas.hit(view, ...atlas.BA_PLATE_REGIONS[view][id].at)?.name).toMatch(name);
  });

  it('shows the corrected structures where they belong', () => {
    const at = (key, name) => atlas.items(key).find(item => item.name === `Allen_${name}`);
    expect(at('lateral', 'frontal_pole').c[0]).toBeLessThan(100);
    const radiation = at('coronal:10', 'optic_radiation');
    expect(radiation).toBeTruthy();
    expect(atlas.BRAIN_ATLAS_PLATES.sections.coronal[10].f).toBeGreaterThan(0.7);
    expect(at('coronal:0', 'optic_radiation')).toBeUndefined();
  });

  it('draws the main grooves as real lines', () => {
    for (const [view, id] of [['lateral', 'central'], ['lateral', 'lateral_fissure'], ['medial', 'calcarine'], ['superior', 'central']]) {
      const lines = atlas.grooveLines(view, id);
      expect(lines.length, `${view} ${id}`).toBeGreaterThan(0);
      expect(Math.max(...lines.map(line => line.length))).toBeGreaterThan(15);
    }
  });
});

describe('Slice Explorer', () => {
  it('moves with the slider, the step buttons and the plane toggle, and announces each slice', () => {
    const s = setup({ view: 'sectionExplorer' });
    expect(s.get('data-brainatlas-section-panel', 'coronal')).toBeTruthy();
    s.get('data-brainatlas-section-range').props.onChange({ target: { value: '2' } });
    expect(s.data().sectionLevel.coronal).toBe(2);
    expect(s.announceToSR).toHaveBeenLastCalledWith(expect.stringMatching(/slice 3 of 12: Head of the caudate/));
    s.get('data-brainatlas-section-step', 1).props.onClick();
    expect(s.data().sectionLevel.coronal).toBe(3);
    s.get('data-brainatlas-section-plane', 'axial').props.onClick();
    s.get('data-brainatlas-section-range').props.onChange({ target: { value: '8' } });
    expect(s.data().sectionLevel).toEqual({ coronal: 3, axial: 8 });
    expect(s.get('data-brainatlas-section-step', 1).props.disabled).toBe(true);
    expect(s.get('data-brainatlas-section-range').props['aria-valuetext']).toMatch(/9 of 9: Pons and cerebellum/);
  });

  it('lists the slices that contain the selected structure, even when this one does not', () => {
    const s = setup({ view: 'sectionExplorer', sectionLevel: { coronal: 11 }, selectedRegion: 'structure:Allen_putamen' });
    const follow = s.get('data-brainatlas-section-follow', 'Allen_putamen');
    expect(text(follow)).toMatch(/not in this slice/);
    const expected = sectionKeys.filter(key => key.startsWith('coronal') && atlas.items(key).some(item => item.name === 'Allen_putamen')).map(key => Number(key.split(':')[1]) + 1);
    const buttons = flatten(follow).filter(el => el.type === 'button');
    expect(buttons.map(button => Number(text(button)))).toEqual(expected);
    buttons[0].props.onClick();
    expect(s.data().sectionLevel.coronal).toBe(expected[0] - 1);
    expect(text(s.get('data-brainatlas-section-follow'))).toMatch(/outlined here/);
  });

  it.each([['coronal', 4], ['axial', 6]])('opens the same %s cut in the 3D model', (plane, index) => {
    const s = setup({ view: 'sectionExplorer', sectionPlane: plane, sectionLevel: { [plane]: index }, selectedRegion: 'structure:Allen_putamen' });
    s.get('data-brainatlas-section-3d').props.onClick();
    expect(s.data()).toMatchObject({ atlasDisplayMode: '3d', brain3DSliceAxis: plane, brain3DSlicePosition: Math.round(100 * (1 - atlas.BRAIN_ATLAS_PLATES.sections[plane][index].f)), brain3DSliceFlip: plane === 'axial', selected3DStructure: 'Allen_putamen_L' });
  });
});

describe('White Matter Tracts', () => {
  const ids = Object.keys(atlas.BA_TRACTS);

  it('gives every tract a course, two ends, a name and a colour that is unique in its view', () => {
    const s = setup({ view: 'whiteMatterTracts' });
    expect(s.all('data-brainatlas-tract').map(el => el.props['data-brainatlas-tract']).sort()).toEqual([...ids].sort());
    for (const plane of new Set(ids.map(id => atlas.BA_TRACTS[id].on))) {
      const colours = ids.filter(id => atlas.BA_TRACTS[id].on === plane).map(id => atlas.BA_TRACTS[id].color);
      expect(new Set(colours).size).toBe(colours.length);
    }
    for (const id of ids) {
      expect(atlas.BA_TRACTS[id].ends).toHaveLength(2);
      s.get('data-brainatlas-tract', id).props.onClick();
      expect(s.data().selectedRegion).toBe(`tract_${id}`);
      expect(s.announceToSR).toHaveBeenLastCalledWith(expect.stringMatching(/: from .+ to .+\./));
    }
  });

  it('draws the same fibres every time and lets each bundle be picked', () => {
    for (const id of ids) {
      const strands = atlas.fibres(id);
      expect(atlas.fibres(id)).toBe(strands);
      const line = strands[0].line, middle = line[Math.floor(line.length / 2)];
      expect(atlas.tractHit([id], middle[0], middle[1])).toBe(id);
      expect(atlas.tractHit([id], -500, -500)).toBe('');
      for (const fibre of strands.flatMap(strand => strand.fibres)) for (const point of fibre) expect(Number.isFinite(point[0]) && Number.isFinite(point[1])).toBe(true);
    }
  });

  it('keeps the anatomy straight: commissures cross the midline, the corticospinal tract crosses at its lower end', () => {
    const ends = id => { const line = atlas.fibres(id)[0].line; return [line[0][0], line[line.length - 1][0]]; };
    for (const id of ids.filter(key => atlas.BA_TRACTS[key].family === 'commissural')) { const [a, b] = ends(id); expect(a + b).toBeCloseTo(1000, 0); expect(a).toBeLessThan(500); }
    const cst = atlas.fibres('corticospinal')[0].line;
    expect(cst.findIndex(point => point[0] > 500) / cst.length).toBeGreaterThan(0.85);
    expect(atlas.hit('coronal:6', cst[0][0], cst[0][1])?.name).toMatch(/precentral|white_matter|middle_frontal/);
  });

  it('uses the scanner convention for direction colours', () => {
    expect(atlas.direction('lateral', 1, 0)).toBe('rgb(64,255,64)');
    expect(atlas.direction('lateral', 0, 1)).toBe('rgb(64,64,255)');
    expect(atlas.direction('coronal:6', 1, 0)).toBe('rgb(255,64,64)');
  });

  it('cuts and restores the selected tract', () => {
    const s = setup({ view: 'whiteMatterTracts' });
    expect(s.get('data-brainatlas-tract-cut').props.disabled).toBe(true);
    s.get('data-brainatlas-tract', 'fornix').props.onClick();
    s.get('data-brainatlas-tract-cut').props.onClick();
    expect(s.data().tractCut).toBe(true);
    expect(s.announceToSR).toHaveBeenLastCalledWith(expect.stringMatching(/^Connection cut\. New events can be hard to keep/));
    expect(text(s.get('data-brainatlas-tract-tools'))).toMatch(/If only this connection were lost/);
    s.get('data-brainatlas-tract', 'optic').props.onClick();
    expect(s.data().tractCut).toBe(false);
  });

  it('runs the six cases, counts first answers only, and never reveals before an answer', () => {
    const s = setup({ view: 'whiteMatterTracts', tractCasesOpen: true });
    const cases = () => s.get('data-brainatlas-tract-cases');
    let right = 0;
    for (let step = 0; step < 6; step++) {
      expect(text(cases())).toContain(`Case ${step + 1} of 6`);
      expect(flatten(cases()).some(el => el.props?.['data-result'])).toBe(false);
      s.all('data-brainatlas-tract-option')[0].props.onClick();
      const options = s.all('data-brainatlas-tract-option'), answer = options.find(el => el.props['data-result'] === 'right');
      expect(answer).toBeTruthy();
      if (answer === options[0]) right++;
      options[1].props.onClick();
      expect(s.data().tractCase.score).toBe(right);
      s.get('data-brainatlas-tract-next').props.onClick();
    }
    expect(text(cases())).toContain(`You matched ${right} of 6.`);
  });
});

describe('Find it on the brain', () => {
  it('starts, accepts keyboard answers and reports the result', () => {
    const s = setup({ view: 'lateral' });
    const starter = s.nodes().find(el => el.type === 'button' && /Find it on the brain/.test(text(el)));
    starter.props.onClick();
    expect(s.data().plateFind.queue).toHaveLength(6);
    expect(new Set(s.data().plateFind.queue).size).toBe(6);
    for (const name of s.data().plateFind.queue) expect(atlas.items('lateral').some(item => item.name === name)).toBe(true);
    expect(s.get('data-brainatlas-find')).toBeTruthy();
    expect(s.get('data-brainatlas-plate-directory')).toBeUndefined();
  });
});

describe('theme-safe drawing and titles', () => {
  it('paints slices on their own opaque paper, because their label inks do not follow the UI theme', () => {
    const paper = sliceBetween(source, '} else if (currentView.isSection) {', '} else if (currentView.isTracts) {');
    expect(paper).toMatch(/ctx\.fillStyle = sectionMode === 'mri' \? '#050507' : '#f8f8fd'; ctx\.fillRect\(0, 0, W, H\);/);
    expect(paper.indexOf('ctx.fillRect(0, 0, W, H)')).toBeLessThan(paper.indexOf('__alloBrainPlateDraw('));
  });

  it('gives every view band title 4.5:1 contrast in dark and light themes', () => {
    const inkSource = sliceBetween(source, 'var BA_INK_DARK', '// Match the anatomical plate\'s lobe tints');
    const luminance = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const bands = sliceBetween(source, 'var VIEW_META =', '"data-brainatlas-mode-card": "true"');
    const accents = [...new Set([...bands.matchAll(/accent: '(#[0-9a-f]{6})'/g)].map(match => match[1]))];
    expect(accents.length).toBeGreaterThan(15);
    for (const [dark, panel] of [[true, '#1e293b'], [false, '#f8fafc']]) {
      const ink = new Function('document', inkSource + ';return __alloBrainAtlasInk;')({ querySelector: () => dark ? {} : null });
      for (const accent of accents) expect(ratio(ink(accent), panel), `${accent} ${dark ? 'dark' : 'light'}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

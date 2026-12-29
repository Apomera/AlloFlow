// Shared slice space: side-on slices, linked crosshair, bundles in 3D, injuries, colour groups and routes.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadTool, makeCtx, newStore, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';
import { mountBrainAtlasScene, THREE } from './helpers/brain_atlas_3d_scene.js';

const source = readFileSync('stem_lab/stem_tool_brainatlas.js', 'utf8').replace(/\r\n/g, '\n');
const atlas = new Function(sliceBetween(source, 'var BRAIN_ATLAS_MODEL_NAME_FIXES', '\nvar BA_ANATOMY_LANDMARKS') + `;return { plates: BRAIN_ATLAS_PLATES, BA_TRACTS, BA_TRACT_COURSES, BA_PLATE_GROUPS, BA_ROUTE_LINKS, hit: __alloBrainPlateHit, items: __alloBrainPlateItems,
  group: __alloBrainPlateGroup, at: __alloBrainSectionAt, near: __alloBrainSectionNear, course: __alloBrainCourse, cuts: __alloBrainSectionCuts, injury: __alloBrainInjury, route: __alloBrainRoute, share: __alloBrainDiscShare, meshes: __alloBrainTractMeshes };`)();
const tracts = Object.keys(atlas.BA_TRACTS), planes = ['coronal', 'axial', 'sagittal'], axis = { sagittal: 0, coronal: 1, axial: 2 };
const flatten = node => !node || typeof node !== 'object' ? [] : (Array.isArray(node) ? node.flatMap(flatten) : [node, ...flatten(node.props?.children)]);
const text = node => node == null || typeof node === 'boolean' ? '' : (Array.isArray(node) ? node.map(text).join('') : (typeof node === 'object' ? text(node.props?.children) : String(node)));
function setup(state) {
  const tool = loadTool('stem_lab/stem_tool_brainatlas.js', 'brainAtlas'), store = newStore({ brainAtlas: state }), announceToSR = vi.fn();
  const nodes = () => flatten(tool.render(makeCtx({ announceToSR }, store)));
  const all = (attribute, value) => nodes().filter(el => el.props?.[attribute] !== undefined && (value === undefined || String(el.props[attribute]) === String(value)));
  return { store, nodes, all, get: (attribute, value) => all(attribute, value)[0], announceToSR, data: () => store.toolData.brainAtlas };
}
beforeEach(() => resetStemLab());
afterEach(() => { document.body.innerHTML = ''; });

describe('one coordinate space for every slice', () => {
  it('has eight side-on slices, from the midline outward, that are not mirrored', () => {
    const levels = atlas.plates.sections.sagittal.map((level, index) => atlas.at('sagittal', index));
    expect(levels).toHaveLength(8);
    expect([...levels].sort((a, b) => b - a)).toEqual(levels);
    expect(levels[0]).toBeLessThan(500);
    expect(new Set(atlas.items('sagittal:3').map(item => item.side))).toEqual(new Set(['L']));
    expect(atlas.items('sagittal:0').map(item => item.name)).toEqual(expect.arrayContaining(['Allen_corpus_callosum', 'Allen_cerebellar_vermis', 'Allen_third_ventricle']));
  });

  it('agrees across planes: a deep nucleus sits at the same point in all three', () => {
    for (const name of ['Allen_putamen', 'Allen_corpus_callosum', 'Allen_precentral_gyrus']) {
      const spans = planes.map(plane => atlas.plates.sections[plane].map((level, index) => atlas.items(`${plane}:${index}`).some(item => item.name === name) ? atlas.at(plane, index) : null).filter(value => value !== null));
      const boxes = planes.map(plane => atlas.plates.sections[plane].flatMap((level, index) => atlas.items(`${plane}:${index}`).filter(item => item.name === name && item.side === 'L').map(item => item.box)));
      const range = (list, i) => [Math.min(...list.map(box => box[i])), Math.max(...list.map(box => box[i + 2]))];
      const inside = (values, [low, high]) => values.forEach(value => { expect(value).toBeGreaterThan(low - 25); expect(value).toBeLessThan(high + 25); });
      inside(spans[0], range(boxes[1], 1)); inside(spans[0], range(boxes[2], 0));
      inside(spans[1], range(boxes[0], 1)); inside(spans[1], range(boxes[2], 1));
      inside(spans[2], range(boxes[0], 0)); inside(spans[2], range(boxes[1], 0));
    }
  });

  it('finds the nearest slice of each direction, on either side', () => {
    for (const plane of planes) atlas.plates.sections[plane].forEach((level, index) => {
      const point = [430, 510, 480]; point[axis[plane]] = atlas.at(plane, index);
      expect(atlas.near(plane, point)).toBe(index);
      if (plane === 'sagittal') { point[0] = atlas.at(plane, index, 'R'); expect(point[0]).toBeGreaterThan(500); expect(atlas.near(plane, point)).toBe(index); }
    });
  });
});

describe('bundle courses in the model', () => {
  it('has a 3D course for every tract, inside the head', () => {
    expect(Object.keys(atlas.BA_TRACT_COURSES).sort()).toEqual([...tracts].sort());
    expect(new Set(tracts.map(id => atlas.BA_TRACTS[id].color)).size).toBe(tracts.length);
    for (const id of tracts) for (const line of atlas.course(id, 'L')) for (const point of line) for (const value of point) { expect(Number.isFinite(value)).toBe(true); expect(value).toBeGreaterThan(0); expect(value).toBeLessThan(1000); }
  });

  it('runs through fitting tissue wherever it meets a slice', () => {
    const allowed = { arcuate: /white/, aslant: /white/, optic: /white/, slf: /white|frontal|parietal/, uncinate: /white|frontal|temporal/, corticospinal: /white|frontal|brainstem/, cerebellar: /white|brainstem|thalamus|cerebellum/, lemniscus: /white|brainstem|thalamus|parietal/, pontine: /white|brainstem|cerebellum/, cingulum: /white|limbic|occipital/, fornix: /white|hippocampus|hypothalamus|basal/ };
    let landed = 0, total = 0;
    for (const plane of ['coronal', 'axial']) atlas.plates.sections[plane].forEach((level, index) => atlas.cuts(`${plane}:${index}`, 'L').forEach(cut => {
      const kind = atlas.hit(`${plane}:${index}`, cut.c[0], cut.c[1])?.kind; total++;
      if (kind) landed++;
      if (kind && allowed[cut.id]) expect(kind, `${cut.id} in ${plane} ${index}`).toMatch(allowed[cut.id]);
      expect(kind, cut.id).not.toBe('ventricle');
    }));
    expect(total).toBeGreaterThan(300); expect(landed / total).toBeGreaterThan(0.98);
  });

  it('crosses the midline where the real bundles do', () => {
    const crossing = id => atlas.course(id, 'L')[0].find((point, index, line) => index && (line[index - 1][0] - 500) * (point[0] - 500) <= 0);
    expect(crossing('corticospinal')[2]).toBeGreaterThan(860);
    expect(crossing('lemniscus')[2]).toBeGreaterThan(800);
    expect(atlas.hit('axial:7', crossing('cerebellar')[0] - 20, crossing('cerebellar')[1])?.kind).toBe('brainstem');
    for (const id of ['arcuate', 'slf', 'ilf', 'optic', 'fornix']) expect(crossing(id)).toBeUndefined();
  });

  it('builds finite, indexed tubes: one mesh for a commissure, two for a paired bundle', () => {
    const meshes = atlas.meshes(THREE, ['callosum', 'arcuate'], { motion: true });
    expect(meshes.map(mesh => mesh.userData.brainAtlasTract)).toEqual([{ id: 'callosum', half: '' }, { id: 'arcuate', half: 'L' }, { id: 'arcuate', half: 'R' }]);
    for (const mesh of meshes) {
      const position = mesh.geometry.getAttribute('position'), index = mesh.geometry.getIndex();
      expect(position.array.every(Number.isFinite)).toBe(true);
      expect(Math.max(...Array.from(index.array.slice(0, 3000)))).toBeLessThan(position.count);
      expect(mesh.material.uniforms.uMotion.value).toBe(1);
    }
    const every = atlas.meshes(THREE, tracts, {}).reduce((sum, mesh) => sum + mesh.geometry.getIndex().count / 3, 0);
    expect(every).toBeLessThan(140000);
  });
});

describe('linked crosshair and side-on view', () => {
  it('brings the other two directions to a chosen structure', () => {
    const s = setup({ view: 'sectionExplorer', sectionLevel: { coronal: 4 }, plateDirectoryOpen: true });
    expect(s.all('data-brainatlas-companion').map(el => el.props['data-brainatlas-companion'])).toEqual(['axial', 'sagittal']);
    s.get('data-brainatlas-plate-structure', 'Allen_putamen').props.onClick();
    const spot = atlas.items('coronal:4').find(item => item.name === 'Allen_putamen').c, point = s.data().sectionPoint;
    expect(point[0]).toBeCloseTo(spot[0], -1); expect(point[2]).toBeCloseTo(spot[1], -1);
    expect(s.data().sectionLevel).toEqual({ coronal: 4, axial: atlas.near('axial', point), sagittal: atlas.near('sagittal', point) });
    expect(s.data().selectedRegion).toBe('structure:Allen_putamen');
    s.get('data-brainatlas-companion', 'sagittal').props.onClick();
    expect(s.get('data-brainatlas-section-panel').props['data-brainatlas-section-panel']).toBe('sagittal');
    expect(atlas.items(`sagittal:${s.data().sectionLevel.sagittal}`).some(item => item.name === 'Allen_putamen')).toBe(true);
  });

  it.each([['L', '_L', true], ['R', '_R', false]])('opens the %s side-on cut in 3D facing the same way', (side, suffix, flip) => {
    const s = setup({ view: 'sectionExplorer', sectionPlane: 'sagittal', sectionSide: side, sectionLevel: { sagittal: 3 }, selectedRegion: 'structure:Allen_putamen' }), f = atlas.plates.sections.sagittal[3].f;
    s.get('data-brainatlas-section-3d').props.onClick();
    expect(s.data()).toMatchObject({ atlasDisplayMode: '3d', brain3DSliceAxis: 'sagittal', brain3DSliceFlip: flip, brain3DSlicePosition: Math.round(100 * (side === 'R' ? f : 1 - f)), selected3DStructure: 'Allen_putamen' + suffix });
  });

  it('survives damaged saved values', () => {
    for (const bad of [{ sectionPoint: 'x', sectionLevel: 7 }, { sectionPoint: [NaN, 1, 2], sectionPlane: 'oblique' }, { sectionPoint: [1, 2], sectionTract: 'nope', sectionTool: 'tracts' }, { injurySize: 9, sectionTool: 'injury', sectionPoint: [5000, 5, 5] }, { plateGroup: {}, sectionMode: 'blood' }]) {
      expect(() => setup({ view: 'sectionExplorer', ...bad }).nodes()).not.toThrow();
    }
    expect(() => setup({ view: 'lateral', atlasDisplayMode: '3d', brain3DTracts: ['nope', 3, 'optic'] }).nodes()).not.toThrow();
    expect(() => setup({ view: 'whiteMatterTracts', connectFrom: 'constructor', connectTo: null }).nodes()).not.toThrow();
  });
});

describe('bundles on slices', () => {
  it('lists each bundle that crosses, follows one, and opens it elsewhere', () => {
    const s = setup({ view: 'sectionExplorer', sectionPlane: 'axial', sectionLevel: { axial: 5 }, sectionTool: 'tracts' });
    const listed = s.all('data-brainatlas-cut').map(el => el.props['data-brainatlas-cut']);
    expect(listed.sort()).toEqual([...new Set(atlas.cuts('axial:5', 'L').map(cut => cut.id))].sort());
    expect(listed).toContain('corticospinal');
    s.get('data-brainatlas-cut', 'corticospinal').props.onClick();
    expect(s.data().sectionTract).toBe('corticospinal');
    expect(text(s.get('data-brainatlas-slice-report', 'tracts'))).toMatch(/Corticospinal tract Carries signals/);
    s.get('data-brainatlas-bundle-3d', 'corticospinal').props.onClick();
    expect(s.data()).toMatchObject({ view: 'lateral', atlasDisplayMode: '3d', brain3DTracts: ['corticospinal'], brain3DPathway: 'off' });
  });
});

describe('injury model', () => {
  const at = (plane, point, radius) => atlas.injury(`${plane}:${atlas.near(plane, point)}`, point, radius);
  const find = (result, id, half) => result.bundles.find(item => item.id === id && item.half === half)?.share || 0;

  it('shows that place can matter more than size', () => {
    const small = at('axial', [392, 482, 491], 15), large = at('axial', [330, 190, 448], 56);
    expect(find(small, 'corticospinal', 'L')).toBeGreaterThan(0.66);
    expect(find(large, 'corticospinal', 'L')).toBe(0);
  });

  it('is symmetric, grows with size, and never reports more than a whole bundle', () => {
    for (const point of [[392, 482, 491], [288, 560, 350], [446, 484, 672], [300, 700, 540]]) {
      const left = at('axial', point, 30), right = at('axial', [1000 - point[0], point[1], point[2]], 30);
      for (const item of left.bundles) { expect(item.share).toBeLessThanOrEqual(1); expect(find(right, item.id, item.half ? (item.half === 'L' ? 'R' : 'L') : '')).toBeCloseTo(item.share, 5); }
      for (const item of at('axial', point, 15).bundles) expect(find(left, item.id, item.half) + 1e-9).toBeGreaterThanOrEqual(item.share);
      expect(left.structures.reduce((sum, item) => sum + item.share, 0)).toBeLessThanOrEqual(1.0001);
    }
    expect(atlas.share(10, 10, 20)).toBe(0); expect(atlas.share(10, 30, 5)).toBe(1); expect(atlas.share(20, 10, 0)).toBeCloseTo(0.25); expect(atlas.share(10, 10, 0)).toBe(1);
  });

  it('reports the opposite side of the body and says it is not a diagnosis', () => {
    const s = setup({ view: 'sectionExplorer', sectionTool: 'injury' });
    s.get('data-brainatlas-injury-spot', 'capsule').props.onClick();
    expect(s.data()).toMatchObject({ sectionPlane: 'axial', injurySize: 's' });
    expect(s.announceToSR).toHaveBeenLastCalledWith(expect.stringMatching(/Corticospinal tract \(left\)/));
    expect(text(s.get('data-brainatlas-injured', 'corticospinal'))).toMatch(/right side of the body/);
    expect(text(s.get('data-brainatlas-slice-report', 'injury'))).toMatch(/not a diagnosis/);
    s.get('data-brainatlas-injury-spot', 'frontal').props.onClick();
    expect(s.get('data-brainatlas-injured', 'corticospinal')).toBeUndefined();
    s.get('data-brainatlas-injury-size', 's').props.onClick();
    expect(s.data().injurySize).toBe('s');
  });
});

describe('colour by function and blood supply', () => {
  it('puts well-known areas in the right group', () => {
    const facts = { function: { precentral_gyrus: 'movement', postcentral_gyrus: 'touch', cuneus: 'vision', precuneus: 'planning', transverse_temporal_gyrus_Heschls_gyrus: 'hearing', head_of_hippocampus: 'memory', nucleus_accumbens: 'emotion', supraoptic_region_of_HTH: 'body', subcallosal_gyrus_parolfactory_gyrus: 'emotion', white_matter_of_forebrain: '' },
      blood: { paracentral_lobule_rostral_part: 'anterior', precuneus: 'anterior', precentral_gyrus: 'middle', short_insular_gyri: 'middle', cuneus: 'posterior', pulvinar_of_thalamus: 'posterior', putamen: 'deep', hypothalamus: 'deep', basilar_part_of_pons: 'vertebral', cerebellar_vermis: 'vertebral', third_ventricle: '' } };
    for (const mode of Object.keys(facts)) for (const [name, group] of Object.entries(facts[mode])) expect(atlas.group(mode, 'Allen_' + name), `${mode} ${name}`).toBe(group);
    for (const mode of ['function', 'blood']) for (const name of atlas.plates.names) { const group = atlas.group(mode, name); expect(group === '' || !!atlas.BA_PLATE_GROUPS[mode].colors[group], name).toBe(true); }
  });

  it.each([['lateral', 'data-brainatlas-plate-map', 'function', 'language'], ['sectionExplorer', 'data-brainatlas-section-mode', 'blood', 'middle']])('%s: opens a key that can show one group alone', (view, attribute, mode, group) => {
    const s = setup({ view });
    expect(s.get('data-brainatlas-group-legend')).toBeUndefined();
    s.get(attribute, mode).props.onClick();
    expect(s.get('data-brainatlas-group-legend', mode)).toBeTruthy();
    s.get('data-brainatlas-group', group).props.onClick();
    expect(s.data().plateGroup).toBe(group);
    expect(s.get('data-brainatlas-group', group).props['aria-pressed']).toBe('true');
    s.get('data-brainatlas-group', group).props.onClick();
    expect(s.data().plateGroup).toBe('');
  });
});

describe('connect two areas', () => {
  const areas = [...new Set(atlas.BA_ROUTE_LINKS.flatMap(link => [link[0], link[1]]))];

  it('finds a route for every pair, only along real links and never against a one-way bundle', () => {
    for (const from of areas) for (const to of areas.filter(id => id !== from)) {
      const steps = atlas.route(from, to);
      expect(steps[0].from).toBe(from); expect(steps[steps.length - 1].to).toBe(to);
      for (const step of steps) expect(atlas.BA_ROUTE_LINKS.some(link => link[2] === step.tract && ((link[0] === step.from && link[1] === step.to) || (!link[3] && link[0] === step.to && link[1] === step.from)))).toBe(true);
    }
    expect(atlas.route('motor', 'cord')).toEqual([{ from: 'motor', to: 'cord', tract: 'corticospinal' }]);
    expect(atlas.route('motor', 'cerebellum').map(step => step.to)).toEqual(['pons', 'cerebellum']);
    for (const link of atlas.BA_ROUTE_LINKS) expect(link[2] === '' || tracts.includes(link[2])).toBe(true);
  });

  it('offers every area, shows the steps, swaps them and opens them in 3D', () => {
    const s = setup({ view: 'whiteMatterTracts', connectFrom: 'cord', connectTo: 'touch' });
    expect(flatten(s.get('data-brainatlas-connect', 'connectFrom')).filter(el => el.type === 'option').map(el => el.props.value).sort()).toEqual([...areas].sort());
    expect(s.all('data-brainatlas-connect-step').map(el => el.props['data-brainatlas-connect-step'])).toEqual(['lemniscus', 'thalamic']);
    s.get('data-brainatlas-connect-3d').props.onClick();
    expect(s.data().brain3DTracts).toEqual(['lemniscus', 'thalamic']);
    const other = setup({ view: 'whiteMatterTracts', connectFrom: 'cord', connectTo: 'touch' });
    other.get('data-brainatlas-connect-swap').props.onClick();
    expect(other.data()).toMatchObject({ connectFrom: 'touch', connectTo: 'cord' });
    other.get('data-brainatlas-connect', 'connectTo').props.onChange({ target: { value: 'touch' } });
    expect(text(other.get('data-brainatlas-connect-tool'))).toMatch(/Pick two different areas/);
  });
});

describe('bundles inside the 3D model', () => {
  function root() {
    const group = new THREE.Group();
    [['Allen_precentral_gyrus_L', 0.05], ['Allen_precentral_gyrus_R', -0.05]].forEach(([name, x]) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), new THREE.MeshStandardMaterial()); mesh.name = name; mesh.position.x = x; group.add(mesh); });
    return group;
  }

  it('turns the brain to glass, follows the side filter, and goes solid for a cutaway', async () => {
    const view = await mountBrainAtlasScene(root(), { initialState: { brain3DTracts: ['callosum', 'arcuate'] } }), { state, canvas, nodes } = view;
    const render = patch => { Object.assign(view.store.toolData.brainAtlas, patch); nodes().find(node => node.props?.['data-brainatlas-3d-canvas'] === 'true').ref(canvas); };
    expect(state.tractGroup.children.map(mesh => mesh.userData.brainAtlasTract.id)).toEqual(['arcuate', 'arcuate', 'callosum']);
    expect(state.meshes.every(mesh => mesh.material.opacity < 0.1)).toBe(true);
    render({ brain3DLayer: 'left' });
    expect(state.tractGroup.children.filter(mesh => mesh.visible).map(mesh => mesh.userData.brainAtlasTract.half)).toEqual(['L', '']);
    render({ brain3DLayer: 'all', brain3DSliceAxis: 'coronal' });
    expect(state.meshes.every(mesh => mesh.material.opacity === 1)).toBe(true);
    const old = state.tractGroup.children[0].geometry, dispose = vi.spyOn(old, 'dispose');
    render({ brain3DSliceAxis: 'off', brain3DTracts: [] });
    expect(dispose).toHaveBeenCalled(); expect(state.tractGroup).toBeNull();
    expect(state.meshes.every(mesh => mesh.material.opacity === 1)).toBe(true);
    state.cleanup();
  });

  it('places left bundles on the model\'s left (+X), front at +Z, top at +Y', async () => {
    const { state } = await mountBrainAtlasScene(root(), { initialState: { brain3DTracts: ['ifof', 'corticospinal'] } });
    const centre = (id, half, pick) => { const mesh = state.tractGroup.children.find(item => item.userData.brainAtlasTract.id === id && item.userData.brainAtlasTract.half === half), position = mesh.geometry.getAttribute('position'), v = new THREE.Vector3().fromBufferAttribute(position, pick === 'end' ? position.count - 1 : 0); return v.applyMatrix4(state.tractGroup.matrix); };
    expect(centre('ifof', 'L').x).toBeGreaterThan(centre('ifof', 'R').x);
    expect(centre('ifof', 'L').z).toBeGreaterThan(centre('ifof', 'L', 'end').z);
    expect(centre('corticospinal', 'L').y).toBeGreaterThan(centre('corticospinal', 'L', 'end').y);
    state.cleanup();
  });

  it('clears for a guided pathway and lists every bundle as a toggle', () => {
    const s = setup({ view: 'lateral', atlasDisplayMode: '3d', brain3DTracts: ['optic'] });
    expect(s.all('data-brainatlas-3d-tract')).toHaveLength(tracts.length);
    s.get('data-brainatlas-3d-tract', 'fornix').props.onClick();
    expect(s.data().brain3DTracts).toEqual(['optic', 'fornix']);
    s.get('data-brainatlas-3d-tract', 'optic').props.onClick();
    expect(s.data().brain3DTracts).toEqual(['fornix']);
    Object.assign(s.data(), { brain3DPathway: 'papez' });
    expect(s.get('data-brainatlas-3d-tractbar')).toBeUndefined();
  });
});

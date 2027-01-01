import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderTab, setupDinoLab } from './helpers/dino_lab_harness.js';

// Exercise real parent callbacks, including restore after a fresh render. Browser
// coverage drives the child components, their WebGL stages and the download.
function session(initial) {
  const { React, tool } = setupDinoLab();
  let data = initial;
  function find(predicate) {
    const root = tool.cfg.render({
      React, toolData: { dinoLab: data },
      updateMulti(id, patch) {
        expect(id).toBe('dinoLab');
        data = { ...data, ...patch };
      }
    });
    function visit(node) {
      if (Array.isArray(node)) {
        for (const child of node) { const v = visit(child); if (v) return v; }
      }
      if (!node?.props) return;
      return predicate(node.props) ? node.props : visit(node.props.children);
    }
    const found = visit(root);
    if (!found) throw new Error('Missing action in ' + data.tab + ': ' + predicate);
    return found;
  }
  return {
    data: () => data, find,
    field: () => find(p => p.onVisualLayerSelect),
    compare: () => find(p => p.onRecord && p.onPrefs),
    changeSpecies: value => find(p => p['aria-label'] === 'Choose species for 3D field station').onChange({ target: { value } }),
    resume: () => find(p => p['data-journal-action'] === 'resume').onClick(),
    explain: value => find(p => p.id?.startsWith('dino-reflect-')).onChange({ target: { value } })
  };
}

describe('Field Station and notebook integration', () => {
  it('resumes independent scans and cutaways without rolling back another animal’s notes', () => {
    const s = session({ tab: 'field3d', selected: 'tyrannosaurus', livingPrefs: { notes: { tyrannosaurus: ['inside'] } } });
    s.field().onLogScanTarget();
    s.field().onVisualLayerSelect('skin', { cutaway: 42, axis: 'side', cutawayOrgans: true, scaleProp: 'cat' });
    s.changeSpecies('triceratops');
    expect(s.field().loggedAnchors).toEqual({});
    expect(s.field().livingPrefs.cutaway).toBeUndefined();
    s.field().onLogScanTarget();
    s.field().onLivingPrefs({ notes: { tyrannosaurus: ['inside'], triceratops: ['plants'] } });
    s.changeSpecies('tyrannosaurus');
    expect(s.field().loggedAnchors).toEqual({ skull: true });
    expect(s.field().scanTarget).toBe('shoulder');
    expect(s.field().livingPrefs).toMatchObject({ cutaway: 42, axis: 'side', cutawayOrgans: true, scaleProp: 'cat', notes: { triceratops: ['plants'] } });
    s.field().onNotebook();
    const html = renderTab(s.data());
    expect(html).toContain('data-dino-journal="2"');
    expect(html).toContain('Half-body 42% + Organs');
    expect(html).toContain('Scan anchors (1/3)');
    expect(html).toContain('Look inside');
    expect(html).not.toContain('undefined');
    const resumed = session(JSON.parse(JSON.stringify(s.data())));
    resumed.resume();
    expect(resumed.field().species.id).toBe('tyrannosaurus');
    expect(resumed.field().livingPrefs.cutaway).toBe(42);
    resumed.changeSpecies('triceratops');
    expect(resumed.field().loggedAnchors).toEqual({ skull: true });
  });

  it('launches a playable specimen and restores its ongoing scan after recording a round', () => {
    const s = session({ tab: 'field3d', selected: 'tyrannosaurus', field3dSelected: 'tyrannosaurus',
      valley: { place: 'gobi', lab: { 'gobi.hunters': { best: 'less', said: 'more', n: 7 } } } });
    s.field().onLogScanTarget();
    s.field().onVisualLayerSelect('skin', { cutaway: 48, axis: 'side', cutawayOrgans: true });
    s.field().onPlay();
    expect(s.data()).toMatchObject({ tab: 'valley', valleyStart: 'tyrannosaurus', valley: { place: 'hell' } });
    const valley = () => s.find(p => typeof p.onLaunched === 'function');
    valley().onLaunched();
    valley().onRecord('hell', {
      kind: { id: 'tyrannosaurus' }, animal: { fuel: .73, water: .96 },
      elapsed: 16.25, distance: 26.37, initial: { food: .82, water: .54 },
      goals: { food: false, water: true, safe: true }, metAt: { water: 6.2, safe: 15.1 }, end: ''
    });
    s.explain('Drinking made the water level rise.');
    expect(s.data().survivalRounds[0]).toMatchObject({ species: 'tyrannosaurus', meters: 26, seconds: 16.3,
      startWater: 54, water: 96, reflection: 'Drinking made the water level rise.' });
    expect(s.data().valley.lab['gobi.hunters'].n).toBe(7);
    s.resume();
    expect(valley().startAs).toBe('tyrannosaurus');
    valley().onLaunched();
    valley().onOpen('tyrannosaurus');
    expect(s.field().loggedAnchors).toEqual({ skull: true });
    expect(s.field().livingPrefs).toMatchObject({ cutaway: 48, cutawayOrgans: true });
    s.changeSpecies('mosasaurus');
    expect(s.field().onPlay).toBeNull();
  });

  it('makes the requested part layer visible over a previous cutaway without clearing the scan', () => {
    const s = session({ tab: 'field3d', field3dSelected: 'tyrannosaurus',
      field3dScanLogged: { skull: true }, field3dScanSpecies: 'tyrannosaurus',
      livingPrefs: { notes: { tyrannosaurus: ['inside'] }, clock: 'night', scaleProp: 'cat',
        layer: 'skin', cutaway: 52, axis: 'side', cutawayOrgans: true, evidenceMap: true } });
    s.field().onPartLayerInspect('bone', 'Teeth', 'See tooth row.');
    expect(s.field().showSkeleton).toBe(true);
    expect(s.field().livingPrefs.cutaway).toBeUndefined();
    expect(s.field().livingPrefs.layer).toBe('skeleton');
    s.field().onPartLayerInspect('life', 'Teeth', 'See life surface.');
    expect(s.field().livingPrefs.evidenceMap).toBeUndefined();
    expect(s.field().livingPrefs).toMatchObject({ layer: 'skin', clock: 'night', scaleProp: 'cat', notes: { tyrannosaurus: ['inside'] } });
    expect(s.data().field3dViewChanged).toBeUndefined();
    s.changeSpecies('triceratops');
    s.changeSpecies('tyrannosaurus');
    expect(s.field().loggedAnchors).toEqual({ skull: true });
    expect(s.field().showSkeleton).toBe(false);
    expect(s.field().livingPrefs.clock).toBe('night');
  });

  it('keeps a field-only entry downloadable with no typing or WebGL', () => {
    const s = session({ tab: 'field3d' });
    s.field().onNotebook();
    expect(s.data()).toMatchObject({ tab: 'notes', notebookSpecies: 'tyrannosaurus' });
    expect(s.find(p => p['data-journal-action'] === 'download').disabled).toBeFalsy();
    s.resume();
    expect(s.field().showBody).toBe(true);
    expect(s.field().showSkeleton).toBe(false);
  });

  it('keeps exploratory view changes separate from saved work and restores labels without changing layers', () => {
    const s = session({ tab: 'field3d', field3dSelected: 'stegosaurus' });
    s.field().onLabelModeChange('anatomy');
    expect(s.field()).toMatchObject({ showSkeleton: false, stage: 'habitat', labelMode: 'anatomy' });
    s.field().onVisualLayerSelect('skin', { cutaway: 72, axis: 'side' });
    s.changeSpecies('triceratops');
    expect(s.field().livingPrefs.cutaway).toBeUndefined();
    expect(s.field().labelMode).toBe('key');
    expect(renderTab({ ...s.data(), tab: 'notes' })).not.toContain('data-dino-journal');
    s.changeSpecies('stegosaurus');
    expect(s.field().livingPrefs.cutaway).toBe(72);
    expect(s.field().labelMode).toBe('anatomy');
    s.field().onNotebook();
    const home = session({ ...s.data(), tab: 'explore' });
    home.find(p => p['data-resume-journal']).onClick();
    expect(home.data().tab).toBe('notes');
    expect(renderTab(home.data())).toContain('data-dino-journal="1"');
  });

  it('only offers the field link after a dig is solved and opens that find', () => {
    const initial = { tab: 'dig', digSeed: 12, field3dSelected: 'stegosaurus' };
    expect(renderTab(initial)).not.toContain('data-dig-open-field');
    const s = session({ ...initial, digSolvedFor: 12 });
    const link = s.find(p => p['data-dig-open-field']);
    link.onClick();
    expect(s.field().species.id).toBe(link['data-dig-open-field']);
  });

  it('links a selected region, then keeps the chicken and learner text when the same comparison is updated', () => {
    const s = session({ tab: 'field3d', field3dSelected: 'velociraptor', compareB: 'triceratops' });
    s.field().onCompare('forelimb', 'skeleton');
    expect(s.compare().prefs.region).toBe('arm');
    expect(s.compare().a.id).toBe('velociraptor');
    expect(s.compare().b.id).toBe('triceratops');
    s.compare().onRecord('velociraptor', 'chicken', { layer: 'half', region: 'arm', cutaway: 48, scale: 'true' });
    expect(renderTab(s.data())).toContain('Arm length ÷ leg length');
    s.explain('I compared the two arms.');
    s.resume();
    expect(s.compare().prefs).toMatchObject({ chicken: true, region: 'arm', scale: 'true', cutaway: 48 });
    s.compare().onRecord('velociraptor', 'chicken', { layer: 'skeleton', region: 'arm' });
    expect(s.data().modelComparisons).toHaveLength(1);
    expect(s.data().modelComparisons[0].reflection).toBe('I compared the two arms.');
    expect(renderTab(s.data())).toContain('Velociraptor / Chicken');
  });

  it('opens the selected Ecosystems animal even when a different field species was active', () => {
    const s = session({ tab: 'ecosystem', ecoOpen: 'Hell Creek', field3dSelected: 'velociraptor', field3dScanSpecies: 'velociraptor', field3dScanLogged: { hip: true } });
    s.find(p => p.onValley).onOpen('edmontosaurus');
    expect(s.field().species.id).toBe('edmontosaurus');
    expect(s.field().loggedAnchors).toEqual({});
    s.changeSpecies('velociraptor');
    expect(s.field().loggedAnchors).toEqual({ hip: true });
  });

  it('keeps fair-test counts, separates predictions from explanations, and reopens the same place and test', () => {
    const trial = { said: 'same', best: 'less', n: 4, count: { more: 3, same: 1, less: 4 } };
    const s = session({ tab: 'notes', valley: { place: 'hell', lab: { 'gobi.drought': trial } } });
    const html = renderTab(s.data());
    expect(html).toContain('Djadochta');
    expect(html).toContain('My prediction · About the same');
    expect(html).toContain('more in 3, about the same in 1, lower in 4 of 8');
    expect(html).toContain('No outcome occurred in more than half');
    s.explain('These valleys varied.');
    s.resume();
    expect(s.data()).toMatchObject({ tab: 'valley', valley: { place: 'gobi', test: 'drought', lab: { 'gobi.drought': { ...trial, reflection: 'These valleys varied.' } } } });
    expect(renderTab(s.data())).toContain('data-valley-lab="drought"');
  });

  it('handles older summaries, unknown species, impossible activities and malformed saved views', () => {
    const html = renderTab({
      tab: 'notes', fieldArchive: { missing: { version: 1, hasProgress: true, speciesId: 'missing' } },
      livingPrefs: { notes: { mosasaurus: ['tracks'], fake: ['inside'], velociraptor: ['teeth', 'teeth'] } },
      modelComparisons: [{ a: 'tyrannosaurus', b: 'missing' }, { a: 'spinosaurus', b: 'mosasaurus', view: { region: 'constructor', cutaway: 888, layer: 'organs', organ: 'bogus' } }],
      valley: { lab: { 'hell.dark': { said: 'more', best: 'less', n: 8 }, 'gobi.dark': { said: ['more'], best: 'less', n: 6 } } }
    });
    expect(html).toContain('data-dino-journal="3"');
    expect(html).not.toMatch(/undefined|NaN|\[object Object\]|This section could not open|888%|field-mosasaurus/);
  });
});

describe('regional fossil evidence', () => {
  const src = readFileSync('stem_lab/stem_tool_dinolab.js', 'utf8');
  const map = new Function(src.slice(src.indexOf('  var DINO_LIVING_COVERAGE_REGIONS'), src.indexOf('  function dinoLivingFieldCardMeta')) + '\nreturn dinoLivingCoverageMap;')();
  it('does not assign arbitrary bones from a general coverage grade', () => {
    for (const coverage of ['strong', 'moderate', 'limited']) {
      expect(map({ howKnow: 'A partial skeleton.' }, { coverage }).known).toEqual([]);
      expect(map({ howKnow: 'Dozens of skulls; a tail restored from relatives.' }, { coverage }).known).toEqual(['skull']);
    }
    expect(map({ howKnow: 'Teeth and jaw fragments, no legs or arms.', uncertain: 'Arms are unknown.' }).known).toEqual(['skull']);
  });
  it('distinguishes documented parts from regions reconstructed for display', () => {
    const { byId, DINOS } = setupDinoLab().internals();
    expect(map(byId('borealopelta')).inferred).toContain('tail');
    expect(map(byId('brachiosaurus')).known).not.toContain('skull');
    expect(map(byId('brachiosaurus')).source.label).toContain('FMNH P 25107');
    expect(map(byId('argentinosaurus')).known).toEqual(['spine']);
    for (const dn of DINOS) {
      const m = map(dn);
      expect(new Set([...m.known, ...m.inferred]).size, dn.id).toBe(7);
      expect(m.knownCount + m.inferred.length).toBe(m.totalCount);
    }
  });
});

describe('switching 3D scenes', () => {
  function modelQueue() {
    const src = readFileSync('stem_lab/stem_tool_dinolab.js', 'utf8');
    const code = src.slice(src.indexOf('  var dinoLivingJobs ='), src.indexOf('  // ── Living animals: things to investigate'));
    const workers = [], timers = new Map();
    let tick = 0;
    class FakeWorker {
      constructor() { workers.push(this); }
      postMessage(request) { this.request = request; }
      finish() { this.onmessage({ data: { id: this.request.id, packed: { shape: this.request.entry.key } } }); }
      terminate() { this.stopped = true; }
    }
    const queue = new Function('window', 'navigator', 'Worker', 'URL', 'Blob', `
      function dinoLivingWorkerSource() { return ''; }
      function dinoLivingBuffers() { return [{ byteLength: 1024 }]; }
      function dinoLivingHydrate(entry, p) { return [entry.scale, p.shape]; }
      function dinoLivingSculpt(entry) { return { shape: entry.key }; }
      function dinoLivingPack(p) { return p; }
      ${code}
      return dinoLivingRequest;
    `)({
      setTimeout(fn) { timers.set(++tick, fn); return tick; },
      clearTimeout(id) { timers.delete(id); }
    }, { hardwareConcurrency: 4 }, FakeWorker, { createObjectURL() { return 'blob:local'; }, revokeObjectURL() {} }, class {});
    const results = [];
    return { workers, results,
      flush() { for (const [id, fn] of [...timers]) { timers.delete(id); fn(); } },
      load(key, scale) { return queue({ key, scale, plan: {} }, { quality: 'low' }, (err, value) => results.push(err || value)); }
    };
  }
  it('shares an in-flight sculpture without sharing scale, then releases idle workers and serves the cache', () => {
    const q = modelQueue();
    q.load('raptor', 1);
    const cancel = q.load('raptor', 2);
    q.load('raptor', 3);
    cancel();
    expect(q.workers).toHaveLength(1);
    q.workers[0].finish();
    expect(q.results).toEqual([[1, 'raptor'], [3, 'raptor']]);
    q.flush();
    expect(q.workers[0].stopped).toBe(true);
    q.load('raptor', 4);
    q.flush();
    expect(q.workers).toHaveLength(1);
    expect(q.results.at(-1)).toEqual([4, 'raptor']);
  });
  it('cancels obsolete work and recovers when workers are unavailable', () => {
    const q = modelQueue();
    const first = q.load('raptor', 1);
    const second = q.load('horned', 2);
    q.load('bird', 3);
    second();
    first();
    expect(q.workers[0].stopped).toBe(true);
    expect(q.workers[1].request.entry.key).toBe('bird');
    q.workers[1].onerror({});
    q.flush();
    expect(q.results).toEqual([[3, 'bird']]);
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
const TOOL_FILE = 'stem_lab/stem_tool_organismid.js';
const TOOL_ID = 'organismId';

let config;
let hooks;

beforeEach(() => {
  resetStemLab();
  config = loadTool(TOOL_FILE, TOOL_ID);
  hooks = config.testHooks;
});

describe('The grown tree agrees with GBIF', () => {
  // GBIF_RANKS was generated from the GBIF backbone. For every pair of genera the
  // tree's smallest shared group must be the smallest rank GBIF says they share.
  // The first version of the tree failed this: it skipped Araneae and Pezizales,
  // so "what do a widow and a recluse share?" would have come out wrong.
  const DELIBERATE = {
    // Puffballs: this tree follows the engine data, which files them in Agaricaceae.
    'Agaricus|Lycoperdon': 'Agaricaceae', 'Chlorophyllum|Lycoperdon': 'Agaricaceae', 'Lepiota|Lycoperdon': 'Agaricaceae',
    // GBIF draws no suborder for snakes and no class for ray-finned fishes.
    'Crotalus|Micrurus': 'Serpentes', 'Pterois|Salmo': 'Actinopterygii',
    // GBIF keeps whales in an order of their own. DNA puts them with hippos.
    'Balaenoptera|Hippopotamus': 'Artiodactyla', 'Hippopotamus|Tursiops': 'Artiodactyla',
  };

  it('puts every pair of genera in the group GBIF puts them in, except where it says otherwise on purpose', () => {
    const leaves = hooks.leafNames();
    expect(leaves.length).toBeGreaterThanOrEqual(80);
    const differences = {};
    let compared = 0;
    for (let i = 0; i < leaves.length; i++) {
      for (let j = i + 1; j < leaves.length; j++) {
        const pair = [leaves[i], leaves[j]].sort();
        const [kingdomA, kingdomB] = pair.map((name) => hooks.lineageOf(name).find((g) => hooks.nodeByName(g).rank === 'kingdom'));
        if (!kingdomA || kingdomA !== kingdomB) continue;
        const [a, b] = pair.map((name) => hooks.gbifRanks[name].split('|'));
        let expected = kingdomA;
        for (let rank = 0; rank < 4; rank++) {
          if (!a[rank] || !b[rank]) continue; // GBIF leaves this rank blank
          if (a[rank] !== b[rank]) break;
          expected = a[rank];
        }
        compared += 1;
        const actual = hooks.sharedGroup(pair[0], pair[1]).group.name;
        if (actual !== expected) differences[pair.join('|')] = actual;
      }
    }
    expect(compared).toBeGreaterThan(1000);
    expect(differences).toEqual(DELIBERATE);
  });

  it('gives every node a unique name, a unique DOM id, a known rank, and a parent of a bigger rank', () => {
    const names = hooks.nodeNames();
    expect(new Set(names).size).toBe(names.length);
    expect(new Set(names.map(hooks.treeDomId)).size).toBe(names.length);
    const order = ['root', 'domain', 'kingdom', 'phylum', 'class', 'order', 'suborder', 'infraorder', 'family', 'genus'];
    for (const name of names) {
      const path = hooks.lineageOf(name).map((n) => order.indexOf(hooks.nodeByName(n).rank));
      expect(path.every((r) => r >= 0), name).toBe(true);
      expect(path.every((r, i) => i === 0 || r > path[i - 1]), `${name}: ${path}`).toBe(true);
    }
  });

  it('adds no hazard tier to new organisms, because hazard copy needs expert review first', () => {
    const added = hooks.nodeNames().map(hooks.nodeByName).filter((n) => n.added);
    expect(added.length).toBeGreaterThan(60);
    expect(added.filter((n) => n.tier || n.rule)).toEqual([]);
  });

  it('opens on a short tree that still shows the Amanita and Agaricus split', () => {
    const shown = hooks.visibleTreeNames(hooks.defaultCollapsed);
    expect(shown.length).toBeLessThan(45);
    expect(shown).toEqual(expect.arrayContaining(['Bacteria', 'Archaea', 'Amanita', 'Agaricus', 'Plantae']));
    for (const name of Object.keys(hooks.defaultCollapsed)) expect(hooks.nodeByName(name), name).toBeTruthy();
  });

  it('shows the GBIF ranks it does not draw, in rank order', () => {
    expect(hooks.fullLineage('Falco').map((r) => r.name + (r.drawn ? '' : '*'))).toEqual(
      ['Life', 'Eukarya', 'Animalia', 'Chordata', 'Aves', 'Falconiformes*', 'Falconidae*', 'Falco']);
    expect(hooks.fullLineage('Mammalia').every((r) => r.drawn)).toBe(true);
  });

  it('points every curated pair at two real genera', () => {
    for (const pair of hooks.relativePairs) {
      expect(hooks.nodeByName(pair.a)?.rank, pair.id).toBe('genus');
      expect(hooks.nodeByName(pair.b)?.rank, pair.id).toBe('genus');
    }
  });
});

describe('Search', () => {
  const names = (q) => hooks.searchTaxa(q).map((n) => n.name);
  it('finds taxa by scientific name, common name, species, and undrawn rank', () => {
    expect(names('canis')[0]).toBe('Canis');
    expect(names('whale')).toEqual(expect.arrayContaining(['Cetacea', 'Balaenoptera']));
    expect(names('axolotl')).toEqual(['Ambystoma']);
    expect(names('Falconiformes')).toEqual(['Falco']);
  });
  it('treats punctuation as text and ignores empty or odd input', () => {
    for (const q of ['(', '[a', '\\', '*+', '', 'a', null, undefined, {}, 5]) expect(() => hooks.searchTaxa(q)).not.toThrow();
    expect(names('((')).toEqual([]);
  });
});

describe('Clade Lab classifies groups correctly', () => {
  const kind = (...ids) => hooks.classifyClade(ids).kind;

  it('matches the textbook answers', () => {
    expect(kind('shark', 'salmon', 'lungfish')).toBe('paraphyletic'); // fish
    expect(kind('gecko', 'iguana', 'snake', 'turtle', 'crocodile')).toBe('paraphyletic'); // reptiles without birds
    expect(kind('gecko', 'iguana')).toBe('paraphyletic'); // lizards without snakes
    expect(kind('frog', 'gecko', 'iguana', 'snake', 'turtle', 'crocodile')).toBe('paraphyletic'); // "herps"
    expect(kind('bird', 'bat')).toBe('polyphyletic'); // fliers
    expect(kind('bird', 'platypus', 'human', 'bat', 'dog', 'hippo', 'whale')).toBe('polyphyletic'); // warm-blooded
    expect(kind('shark', 'salmon', 'lungfish', 'whale')).toBe('polyphyletic'); // fish-shaped
    expect(kind('platypus', 'human', 'bat', 'dog', 'hippo', 'whale')).toBe('clade'); // mammals
    expect(kind('crocodile', 'bird')).toBe('clade');
    expect(kind('hippo', 'whale')).toBe('clade');
    expect(kind('snake', 'iguana')).toBe('clade');
  });

  it('calls a set a clade exactly when it is every tip below some fork, for all 65,536 sets', () => {
    const tips = hooks.cladeTips.map((t) => t.id);
    expect(tips).toHaveLength(16);
    const real = new Set(hooks.cladeNodes.map((n) => n.tips.reduce((mask, id) => mask | (1 << tips.indexOf(id)), 0)));
    expect(real.size).toBe(15);
    let wrong = 0;
    const seen = {};
    for (let mask = 0; mask < 65536; mask++) {
      const result = hooks.classifyClade(tips.filter((_, i) => mask & (1 << i)));
      seen[result.kind] = (seen[result.kind] || 0) + 1;
      if ((result.kind === 'clade') !== real.has(mask)) wrong += 1;
      // What was chosen plus what is missing must rebuild the whole branch.
      if (result.ids.length > 1 && result.ids.length + result.missing.length !== result.ancestor.tips.length) wrong += 1;
    }
    expect(wrong).toBe(0);
    expect(seen).toMatchObject({ none: 1, single: 16, clade: 15 });
    expect(seen.paraphyletic).toBeGreaterThan(100);
    expect(seen.polyphyletic).toBeGreaterThan(100);
  }, 20000);

  it('names the missing members as whole branches where it can', () => {
    expect(hooks.explainClade(hooks.classifyClade(['shark', 'salmon', 'lungfish']))).toMatch(/missing: Tetrapods\./);
    expect(hooks.explainClade(hooks.classifyClade(['gecko', 'iguana']))).toMatch(/missing: Snake\./);
  });

  it('drops unknown and repeated ids', () => {
    expect(hooks.classifyClade(['dog', 'dog', 'dragon', null, {}]).kind).toBe('single');
    for (const bad of [null, undefined, 'dog', 7, {}]) expect(hooks.classifyClade(bad).kind).toBe('none');
  });

  it('has missions that can be done, and that no preset button completes', () => {
    const solutions = {
      lizards: ['gecko', 'iguana', 'snake'], croc: ['bird', 'crocodile'], swim: ['whale', 'shark'],
      five: ['human', 'bat', 'dog', 'hippo', 'whale'], reptiles: ['gecko', 'iguana', 'snake', 'turtle', 'crocodile', 'bird'],
      fish: hooks.cladeTips.map((t) => t.id),
    };
    for (const mission of hooks.cladeMissions) {
      expect(mission.check(hooks.classifyClade(solutions[mission.id])), mission.id).toBe(true);
      for (const preset of hooks.cladePresets) expect(mission.check(hooks.classifyClade(preset.ids)), `${preset.id} gives away ${mission.id}`).toBe(false);
    }
  });
});

describe('Key Builder', () => {
  const perfect = { q: 'wings', qy: 'antennae', qn: 'antennae', qyy: 'oneEye', qyn: 'oneEye', qny: 'oneEye', qnn: 'oneEye' };

  it('gives every member of a set its own mix of traits, and one question that sorts nobody', () => {
    for (const set of Object.values(hooks.keySets)) {
      expect(new Set(set.items.map((item) => JSON.stringify(item.traits))).size).toBe(8);
      expect(set.traits.filter((trait) => new Set(set.items.map((item) => item.traits[trait])).size === 1)).toHaveLength(1);
    }
  });

  it('scores a key and knows the best possible average', () => {
    expect(hooks.bestAverage('critters')).toBe(3);
    expect(hooks.bestAverage('living')).toBe(3);
    expect(hooks.scoreKey('critters', perfect)).toMatchObject({ complete: true, average: 3, longest: 3, isBest: true });
    // Same eight critters, but a first question that peels off a single one.
    const lopsided = { q: 'tail', qn: 'wings', qny: 'antennae', qnn: 'antennae', qnyy: 'oneEye', qnyn: 'oneEye', qnny: 'oneEye' };
    const score = hooks.scoreKey('critters', lopsided);
    expect(score.complete).toBe(true);
    expect(score.average).toBeCloseTo((1 + 3 + 4 * 6) / 8, 10);
    expect(score.isBest).toBe(false);
  });

  it('never beats its own best, whatever the student picks', () => {
    for (const setId of Object.keys(hooks.keySets)) {
      const { traits } = hooks.keySets[setId];
      let n = 7;
      const roll = () => (n = (n * 48271) % 2147483647) % traits.length;
      let finished = 0;
      for (let round = 0; round < 300; round++) {
        const plan = {};
        for (let guard = 0; guard < 200; guard++) {
          const open = [];
          (function walk(node) { if (node.kind === 'open' || node.kind === 'stuck') open.push(node.path); if (node.kind === 'split') { walk(node.yes); walk(node.no); } })(hooks.scoreKey(setId, plan).tree);
          if (!open.length) break;
          plan['q' + open[0]] = traits[roll()];
        }
        const score = hooks.scoreKey(setId, plan);
        if (!score.complete) continue;
        finished += 1;
        expect(score.average).toBeGreaterThanOrEqual(score.best);
      }
      expect(finished).toBeGreaterThan(250);
    }
  });

  it('leads each organism to its own name when the answers are true', () => {
    for (const item of hooks.keySets.critters.items) {
      let answers = [];
      let walk = hooks.followKey('critters', perfect, answers);
      while (walk.node.kind === 'split') {
        answers = answers.concat(item.traits[walk.node.trait] ? 'y' : 'n');
        walk = hooks.followKey('critters', perfect, answers);
      }
      expect(walk.node.ids).toEqual([item.id]);
    }
  });

  it('prints numbered couplets whose directions lead somewhere', () => {
    const rows = hooks.keyCouplets('critters', perfect);
    expect(rows.map((r) => r.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    const targets = rows.flatMap((r) => [r.yes, r.no]);
    expect(targets.filter((t) => t.go).map((t) => t.go).sort()).toEqual([2, 3, 4, 5, 6, 7]);
    expect(new Set(targets.filter((t) => t.name).map((t) => t.name)).size).toBe(8);
  });

  it('stops at a question that sorts nobody, and ignores invalid plans', () => {
    expect(hooks.scoreKey('critters', { q: 'mouth' })).toMatchObject({ stuck: 1, sorted: 0, complete: false, average: null });
    for (const bad of [null, 'x', 5, [], { q: 'constructor' }, { q: {} }]) expect(hooks.scoreKey('critters', bad).tree.kind).toBe('open');
  });
});

describe('Practice questions are always answerable and always right', () => {
  const every = (skill, check) => { for (let seed = 1; seed <= 250; seed++) check(hooks.makeQuestion(skill, seed * 7919)); };

  it('offers distinct options that include the answer, and replays from its seed', () => {
    for (const skill of hooks.practiceSkills) {
      every(skill, (q) => {
        const ids = q.options.map((o) => o.id);
        expect(ids).toContain(q.answer);
        expect(new Set(ids).size).toBe(ids.length);
        expect(q.prompt + q.why).not.toMatch(/\{|\bundefined\b|\bnull\b/);
      });
      expect(hooks.makeQuestion(skill, 42)).toEqual(hooks.makeQuestion(skill, 42));
    }
  });

  it('closer relatives: the answer really shares a smaller GBIF group', () => {
    const shared = (x, y) => {
      const [a, b] = [x, y].map((n) => hooks.fullLineage(n).map((r) => r.name));
      return a.filter((g) => b.includes(g)).length;
    };
    every('closer', (q) => {
      const asked = q.why.split(' ')[0];
      const other = q.options.find((o) => o.id !== q.answer).id;
      expect(shared(asked, q.answer), q.prompt).toBeGreaterThan(shared(asked, other));
    });
  });

  it('names: only one option follows the naming rules', () => {
    every('names', (q) => {
      const valid = q.options.filter((o) => /^[A-Z][a-z]+ [a-z][a-z-]+$/.test(o.id));
      expect(valid.map((o) => o.id)).toEqual([q.answer]);
    });
  });

  it('ranks: only one option is forced by the nesting of ranks', () => {
    const order = ['kingdom', 'phylum', 'class', 'order', 'family', 'genus', 'species'];
    every('ranks', (q) => {
      const asked = order.indexOf(q.prompt.match(/same (\w+)|below (\w+)/).slice(1).find(Boolean));
      const right = q.prompt.startsWith('Two')
        ? q.options.filter((o) => order.indexOf(o.id) < asked)
        : q.options.filter((o) => order.indexOf(o.id) === asked + 1);
      expect(right.map((o) => o.id), q.prompt).toEqual([q.answer]);
    });
  });

  it('clades: every kind of answer turns up, and none dominates', () => {
    const counts = {};
    every('clades', (q) => {
      expect(hooks.classifyClade(q.tips).kind).toBe(q.answer);
      counts[q.answer] = (counts[q.answer] || 0) + 1;
    });
    for (const answer of ['clade', 'paraphyletic', 'polyphyletic']) expect(counts[answer]).toBeGreaterThan(25);
  });

  it('leans towards weak skills and never repeats the last one', () => {
    const log = { closer: { tries: 10, right: 10 }, shared: { tries: 10, right: 10 }, ranks: { tries: 10, right: 0 }, names: { tries: 10, right: 10 }, clades: { tries: 10, right: 10 } };
    const picks = {};
    for (let seed = 1; seed <= 600; seed++) {
      const skill = hooks.nextSkill(log, seed * 104729, 'closer');
      picks[skill] = (picks[skill] || 0) + 1;
    }
    expect(picks.closer).toBeUndefined();
    expect(picks.ranks).toBeGreaterThan(picks.names * 2);
  });
});

describe('Using the new views', () => {
  let host; let root; let data; let xp;
  function mount(initial) {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    xp = [];
    function Host() {
      const [toolData, setToolData] = React.useState({ organismId: initial });
      data = toolData.organismId;
      return config.render({ React, toolData, setToolData, t: (key, fallback) => fallback, announceToSR() {}, awardXP: (...args) => xp.push(args) });
    }
    act(() => { root.render(React.createElement(Host)); });
  }
  afterEach(() => { if (root) act(() => root.unmount()); if (host) host.remove(); root = host = null; });
  const button = (text) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(text));
  const click = (el) => act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  const choose = (id, value) => act(() => {
    const el = document.getElementById(id);
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('hides the verdict until the student predicts, then says whether the prediction held', () => {
    mount({ activeView: 'relatives', relMode: 'clades' });
    const verdict = () => host.querySelector('[data-verdict]');
    expect(verdict().dataset.verdict).toBe('hidden');
    expect(host.textContent).not.toMatch(/left out ?Gecko|paraphyletic group/);
    click(button('Pieces of separate branches'));
    expect(verdict().dataset.verdict).toBe('paraphyletic');
    expect(verdict().textContent).toMatch(/You predicted: Pieces of separate branches/);
    // A new group needs a new prediction.
    click(button('Animals that fly'));
    expect(verdict().dataset.verdict).toBe('hidden');
  });

  it('pays for a mission once', () => {
    mount({ activeView: 'relatives', relMode: 'clades', cladeTips: ['gecko', 'iguana'] });
    const snake = () => [...host.querySelectorAll('.oid-clade-tip')].find((l) => l.textContent.includes('Snake')).querySelector('input');
    click(snake()); click(snake()); click(snake());
    expect(data.cladeTips).toEqual(['gecko', 'iguana', 'snake']);
    expect(data.cladeDone).toEqual({ lizards: true });
    expect(xp).toHaveLength(1);
  });

  it('forgets the questions below one that changes, because the groups below it changed', () => {
    mount({ activeView: 'keys', keyPlans: { critters: { q: 'wings', qy: 'antennae', qyy: 'oneEye', qn: 'legs' } } });
    choose('oid-key-qy', 'spots');
    expect(data.keyPlans.critters).toEqual({ q: 'wings', qy: 'spots', qn: 'legs' });
    choose('oid-key-qstart', 'legs');
    expect(data.keyPlans.critters).toEqual({ q: 'legs' });
  });

  it('counts a practice answer once, however often it is clicked', () => {
    mount({ activeView: 'practice', practice: { seed: 5, skill: 'names', round: [], chosen: null }, practiceLog: { names: { tries: 3, right: 3, streak: 3 } } });
    const question = hooks.makeQuestion('names', 5);
    const right = [...host.querySelectorAll('.oid-stack button')].find((b) => b.textContent === question.answer);
    act(() => { for (let i = 0; i < 3; i++) right.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    click([...host.querySelectorAll('.oid-stack button')][0]);
    expect(data.practiceLog.names).toEqual({ tries: 4, right: 4, streak: 4 });
    expect(data.practice.round).toHaveLength(1);
    expect(data.practiceMastered).toEqual({ names: true });
    expect(xp).toEqual([['organismId', 10, 'Four in a row: Writing scientific names']]);
  });

  it('keeps the first answer when a different one lands in the same instant', () => {
    mount({ activeView: 'practice', practice: { seed: 5, skill: 'names', round: [], chosen: null } });
    const { answer } = hooks.makeQuestion('names', 5);
    const options = [...host.querySelectorAll('.oid-stack button')];
    const wrong = options.find((b) => b.textContent !== answer);
    const right = options.find((b) => b.textContent === answer);
    const first = wrong.textContent;
    act(() => { for (const b of [wrong, right]) b.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(data.practice.chosen).toBe(first);
    expect(data.practiceLog.names).toEqual({ tries: 1, right: 0, streak: 0 });
  });

  it('runs a whole practice round to a score', () => {
    mount({ activeView: 'practice' });
    click(button('Start practicing'));
    for (let i = 0; i < 8; i++) {
      const question = hooks.makeQuestion(data.practice.skill, data.practice.seed);
      click([...host.querySelectorAll('.oid-stack button')][question.options.findIndex((o) => o.id === question.answer)]);
      click(button(i < 7 ? 'Next question' : 'See how it went'));
    }
    expect(host.textContent).toMatch(/8 of 8 correct/);
    expect(data.practiceRounds).toBe(1);
  });

  it('opens a search result in the tree with its branch unfolded', () => {
    mount({ treeQuery: 'dolphin' });
    expect(document.getElementById('oid-node-Tursiops')).toBeNull();
    click([...host.querySelectorAll('.oid-result')].find((b) => b.textContent.includes('Tursiops')));
    expect(document.getElementById('oid-node-Tursiops')).toBeTruthy();
    expect(data).toMatchObject({ selected: 'Tursiops', treeQuery: '' });
  });

  it('keeps the lesson quest done after the lesson is folded away', () => {
    const quest = config.questHooks.find((q) => q.id === 'read_explainer');
    mount({ activeView: 'learn', openSection: -1 });
    expect(quest.check(data)).toBe(false);
    click(document.getElementById('oid-lesson-toggle-2'));
    click(document.getElementById('oid-lesson-toggle-2'));
    expect(data.openSection).toBe(-1);
    expect(quest.check(data)).toBe(true);
  });
});

describe('Saved data, safety, and translation', () => {
  const render = (state) => renderTool(TOOL_ID, { organismId: state }, {});
  const VIEWS = ['tree', 'relatives', 'evidence', 'keys', 'groups', 'lookalikes', 'learn', 'practice', 'observe', 'photo'];

  it.each(VIEWS)('survives damaged saved data in the view: %s', (activeView) => {
    const KEYS = ['treeQuery', 'collapsed', 'seen', 'selected', 'relA', 'relB', 'relSeen', 'relMode', 'cladeTips', 'cladeGuess', 'cladeDone', 'cladeShow', 'keySet', 'keyPlans', 'keyTest', 'keyDone', 'practice', 'practiceLog', 'practiceMastered', 'practiceRounds', 'readSections', 'evMode', 'evPuzzle', 'evTrees', 'evDone', 'evPick', 'evSet', 'evGuess', 'evMiss'];
    const BAD = [null, 'abc', 9999, -1, true, [], [null], { x: null }, NaN];
    for (const relMode of activeView === 'relatives' ? ['finder', 'clades'] : [undefined]) {
      for (const key of KEYS) for (const bad of BAD) {
        const state = { relMode, [key]: bad, activeView };
        expect(() => render(state), `${activeView} ${key}=${JSON.stringify(bad)}`).not.toThrow();
        for (const quest of config.questHooks) expect(() => [quest.check(state), quest.progress(state)]).not.toThrow();
      }
    }
  }, 60000);

  it('survives damaged practice and key-test details', () => {
    for (const practice of [{ seed: 'x', skill: 'names' }, { seed: Infinity, skill: 'names' }, { seed: 5, skill: 'toString' }, { seed: 5, skill: 'names', round: [null, 3, { skill: 'zz' }], chosen: {} }, { finished: true, round: 'no' }]) {
      expect(() => render({ activeView: 'practice', practice })).not.toThrow();
    }
    for (const keyTest of [{ set: 'critters', target: 'nobody' }, { set: 'critters', target: 'blip', answers: ['z', null] }]) {
      expect(() => render({ activeView: 'keys', keyTest, keyPlans: { critters: { q: 'wings', qy: 'antennae', qn: 'antennae', qyy: 'oneEye', qyn: 'oneEye', qny: 'oneEye', qnn: 'oneEye' } } })).not.toThrow();
    }
  });

  it('counts only taxa that exist', () => {
    expect(hooks.seenTaxa({ seen: { Amanita: true, Canis: true, Dragon: true, constructor: true } })).toBe(2);
    expect(render({ seen: { Dragon: true } })).toMatch(/>0\/\d+ taxa explored/);
  });

  it('keeps the field rule and makes no unnegated safety claim in the new views', () => {
    for (const state of [{ activeView: 'relatives' }, { activeView: 'relatives', relMode: 'clades' }, { activeView: 'evidence' }, { activeView: 'evidence', evMode: 'protein' }, { activeView: 'keys' }, { activeView: 'practice' }, ...hooks.leafNames().map((selected) => ({ selected }))]) {
      const html = render(state);
      expect(html).toMatch(/Never eat, taste, or handle a wild organism/);
      expect(html).not.toMatch(/is safe to (eat|touch|handle)|you can eat|is edible\b(?! )/i);
    }
  });

  it('registers every string it asks to translate, with the same words', () => {
    const source = readFileSync(resolve(process.cwd(), TOOL_FILE), 'utf8');
    const registry = JSON.parse(readFileSync(resolve(process.cwd(), 'i18n_src/en/stem/organismid.json'), 'utf8')).organismid;
    const calls = [...source.matchAll(/__alloT\('stem\.organismid\.([A-Za-z0-9_]+)',\s*('(?:[^'\\]|\\.)*')/g)];
    expect(calls.length).toBeGreaterThan(200);
    for (const [, key, literal] of calls) expect(registry[key], key).toBe(new Function(`return ${literal}`)());
  });
});

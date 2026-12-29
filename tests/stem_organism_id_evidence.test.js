import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
const TOOL_ID = 'organismId';
let config;
let lab;

beforeEach(() => {
  resetStemLab();
  config = loadTool('stem_lab/stem_tool_organismid.js', TOOL_ID);
  lab = config.testHooks.evidence;
});

// Every rooted tree for a list of tips, grown one tip at a time.
function* graft(tree, tip) {
  yield [tree, tip];
  if (typeof tree === 'string') return;
  for (const left of graft(tree[0], tip)) yield [left, tree[1]];
  for (const right of graft(tree[1], tip)) yield [tree[0], right];
}
const everyTree = (tips) => tips.slice(1).reduce((trees, tip) => trees.flatMap((tree) => [...graft(tree, tip)]), [tips[0]]);
const shape = (tree) => lab.clades(tree).sort().join('|');

describe('Trait puzzles', () => {
  it('each have exactly one shortest tree out of all 105, and it is the accepted one', () => {
    const accepted = {
      agree: ['shark', ['salmon', ['frog', ['gecko', 'dog']]]],
      wings: ['frog', [['gecko', 'bird'], ['bat', 'dog']]],
      croc: ['frog', ['dog', ['gecko', ['crocodile', 'bird']]]],
      whale: ['shark', ['dog', ['cow', ['hippo', 'whale']]]],
    };
    expect(lab.puzzles.map((p) => p.id)).toEqual(Object.keys(accepted));
    for (const puzzle of lab.puzzles) {
      const trees = everyTree(puzzle.taxa);
      expect(new Set(trees.map(shape)).size).toBe(105);
      const totals = trees.map((tree) => lab.score(tree, puzzle).total);
      const best = Math.min(...totals);
      expect(best, puzzle.id).toBe(puzzle.best);
      const winners = trees.filter((_, i) => totals[i] === best);
      expect(winners.map(shape), puzzle.id).toEqual([shape(accepted[puzzle.id])]);
      expect(shape(puzzle.answer)).toBe(shape(accepted[puzzle.id]));
    }
  });

  it('count changes as few as any assignment of ancestors could need', () => {
    // Try every way to fill in the ancestors, and compare with the quick method.
    const slowest = (tree, holders) => {
      const cost = (node, before) => Math.min(...[0, 1].map((now) => {
        if (typeof node === 'string') return holders.includes(node) === !!now ? Math.abs(now - before) : Infinity;
        return Math.abs(now - before) + cost(node[0], now) + cost(node[1], now);
      }));
      return cost(tree, 0);
    };
    for (const puzzle of lab.puzzles) for (const tree of everyTree(puzzle.taxa)) {
      lab.score(tree, puzzle).rows.forEach((row, i) => expect(row.changes.length).toBe(slowest(tree, puzzle.traits[i][1])));
    }
  });

  it('tell the truth about the whale without its DNA rows', () => {
    const whale = lab.puzzles.find((p) => p.id === 'whale');
    const plain = { ...whale, traits: whale.traits.filter(([id]) => !id.startsWith('jump')) };
    const trees = everyTree(whale.taxa);
    const totals = trees.map((tree) => lab.score(tree, plain).total);
    const best = Math.min(...totals);
    expect(lab.score(whale.answer, plain).total).toBeGreaterThan(best);
    for (const tree of trees.filter((_, i) => totals[i] === best)) expect(lab.clades(tree)).toContain('cow-hippo');
  });

  it('give hints that lead all the way to the answer', () => {
    for (const puzzle of lab.puzzles) {
      let forest = puzzle.taxa.slice();
      for (let i = 0; i < 10; i++) {
        const hint = lab.hint(forest, puzzle);
        if (!hint) break;
        expect(lab.clades(puzzle.answer)).toContain(hint.key);
        const inside = () => forest.filter((tree) => lab.tips(tree).every((id) => hint.tips.includes(id)));
        while (inside().length > 1) forest = lab.join(forest, lab.key(inside()[0]), lab.key(inside()[1]));
      }
      while (forest.length > 1) forest = lab.join(forest, lab.key(forest[0]), lab.key(forest[1]));
      expect(lab.score(forest[0], puzzle).total, puzzle.id).toBe(puzzle.best);
    }
  });
});

describe('Protein numbers', () => {
  it('line up: ten species, 103 letters, and the counts the lessons quote', () => {
    const ids = Object.keys(lab.protein);
    expect(ids).toHaveLength(10);
    for (const id of ids) expect(lab.protein[id][1], id).toMatch(/^[ACDEFGHIKLMNPQRSTVWY]{103}$/);
    // The heme group hangs on C-x-x-C-H, so a wrong cut would move it.
    for (const id of ids) expect(lab.protein[id][1].search(/C..CH/), id).toBe(13);
    const count = (a, b) => lab.spots(a, b).length;
    expect([count('human', 'monkey'), count('human', 'horse'), count('horse', 'chicken')]).toEqual([1, 12, 10]);
    expect([count('horse', 'tuna'), count('human', 'tuna'), count('monkey', 'tuna')]).toEqual([17, 20, 20]);
    expect(lab.neverChanged()).toBe(50);
  });

  it('joining the smallest number gives the accepted tree in table 1 and the surprise in table 2', () => {
    for (const set of lab.sets) {
      let forest = set.taxa.slice();
      while (forest.length > 1) {
        const least = lab.smallest(forest);
        const pairs = forest.flatMap((a, i) => forest.slice(i + 1).map((b) => [a, b])).filter(([a, b]) => Math.abs(lab.distance(a, b) - least) < 1e-9);
        expect(pairs, 'no ties, so there is one right answer').toHaveLength(1);
        forest = lab.join(forest, lab.key(pairs[0][0]), lab.key(pairs[0][1]));
      }
      if (set.id === 'steps') expect(shape(forest[0])).toBe(shape(set.accepted));
      else expect(lab.clades(forest[0])).toContain('chicken-horse');
    }
  });
});

describe('Evidence Lab on screen', () => {
  let root; let host; let data; let xp; let said;
  function mount(state) {
    data = { ...state }; xp = []; said = [];
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    function Host() {
      const [toolData, setToolData] = React.useState({ organismId: data });
      data = toolData.organismId;
      return config.render({ React, toolData, setToolData, t: (key, fallback) => fallback, announceToSR: (text) => said.push(text), awardXP: (...args) => xp.push(args) });
    }
    act(() => { root.render(React.createElement(Host)); });
  }
  afterEach(() => { if (root) act(() => root.unmount()); if (host) host.remove(); root = host = null; });
  const click = (el) => act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  const button = (text) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(text));
  const group = (key) => document.getElementById(`oid-ev-g-${key}`);
  const join = (a, b) => { click(group(a)); click(group(b)); };
  const result = () => document.getElementById('oid-ev-result');
  const frame = () => act(() => new Promise((done) => setTimeout(done, 40)));

  it('solves the wings puzzle after a wrong first tree, pays once, and moves focus to the result', async () => {
    mount({ activeView: 'evidence', evPuzzle: 'wings' });
    join('bat', 'bird'); join('bat-bird', 'dog'); join('bat-bird-dog', 'gecko'); join('bat-bird-dog-gecko', 'frog');
    expect(result().dataset.solved).toBe('false');
    expect(host.textContent).toMatch(/A shorter tree exists\. It needs 6\./);
    expect(xp).toEqual([]);
    click(button('Start over'));
    expect(data.evTrees.wings).toHaveLength(5);
    const solve = () => { join('bat', 'dog'); join('gecko', 'bird'); join('bat-dog', 'bird-gecko'); join('bat-bird-dog-gecko', 'frog'); };
    solve();
    await frame();
    expect(document.activeElement).toBe(result());
    expect(result().dataset.solved).toBe('true');
    expect(said.at(-1)).toBe('Your tree needs 6 changes.');
    const wings = host.querySelector('[data-how="wings"]');
    expect(wings.textContent).toMatch(/Gained by: Bat\. Gained by: Bird\./);
    expect(host.querySelector('[data-how="milk"]').textContent).toMatch(/Gained by the ancestor of: Bat, Dog\./);
    click(button('Start over')); solve();
    expect(xp).toEqual([['organismId', 10, 'The wings question']]);
    const quest = config.questHooks.find((q) => q.id === 'evidence_trees');
    expect([quest.check(data), quest.progress(data)]).toEqual([false, '1/2']);
    expect(quest.check({ evDone: { wings: true, croc: true, steps: true } })).toBe(true);
  });

  it('keeps focus on the new branch, splits it, and can cancel a choice', async () => {
    mount({ activeView: 'evidence' });
    click(group('dog'));
    expect(group('dog').getAttribute('aria-pressed')).toBe('true');
    click(group('dog'));
    expect(group('dog').getAttribute('aria-pressed')).toBe('false');
    join('dog', 'gecko');
    await frame();
    expect(document.activeElement).toBe(group('dog-gecko'));
    expect(host.querySelector('[role="img"][aria-label="Tree: (Dog with Gecko)"]')).toBeTruthy();
    click(host.querySelector('[aria-label="Split Dog + Gecko"]'));
    expect(group('dog')).toBeTruthy();
    click(button('Give me a hint'));
    expect(host.textContent).toMatch(/Look at row 3, .*These share it: Gecko, Dog\./);
  });

  it('asks for a guess before it shows the letters', () => {
    mount({ activeView: 'evidence', evMode: 'protein' });
    expect(host.querySelector('.oid-ev-letters')).toBeNull();
    click(button('0 to 5'));
    expect(host.textContent).toMatch(/Human and Horse differ at 12 of 103 places\./);
    expect(host.textContent).toMatch(/You guessed 0 to 5\./);
    expect(host.querySelectorAll('.oid-ev-pairing.is-different')).toHaveLength(12);
  });

  it('joins only the smallest number, shows the average, and ends in the question about the horse', () => {
    mount({ activeView: 'evidence', evMode: 'protein', evSet: 'clash' });
    const cell = (value) => [...host.querySelectorAll('.oid-ev-cell')].find((b) => b.textContent === value);
    click(cell('12'));
    expect(host.textContent).toMatch(/12 is not the smallest number/);
    expect(data.evTrees).toBeUndefined();
    click(cell('1'));
    expect(host.textContent).not.toMatch(/not the smallest number/);
    expect(host.textContent).toMatch(/A joined group uses averages\. Human \+ Rhesus monkey to Horse: \(12 \+ 11\) ÷ 2 = 11\.5\./);
    for (const value of ['10', '11.5', '18.3']) click(cell(value));
    expect(host.querySelectorAll('.oid-ev-cell')).toHaveLength(0);
    expect(xp).toEqual([['organismId', 5, 'Table 2: a surprise']]);
    click(button('Trust this protein'));
    expect(host.querySelector('[data-ev-quiz]').dataset.evQuiz).toBe('protein');
    click(button('Compare many more')); click(button('Compare many more'));
    expect(xp).toHaveLength(2);
    expect(data.evDone).toEqual({ clash: true, quiz: true });
  });

  it('starts over when saved trees are damaged', () => {
    const loop = ['dog', 'frog']; loop[1] = loop;
    const bad = [null, 'x', 7, {}, [], ['dog'], ['dog', 'dog', 'shark', 'gecko', 'salmon'], [['dog', 'shark', 'gecko']], ['dog', 'shark', 'gecko', 'salmon', 'constructor'], [loop, 'shark', 'gecko', 'salmon'], [['dog', 'shark'], 'gecko', 'salmon', 'frog', 'cow']];
    for (const saved of bad) {
      for (const state of [{ evTrees: { agree: saved } }, { evMode: 'protein', evTrees: { steps: saved } }, { evTrees: saved }, { evDone: saved, evGuess: saved, evMiss: saved, evPick: saved, evMode: saved, evPuzzle: saved, evSet: saved, evNewest: saved, evQuiz: saved, evHintFor: saved, evA: saved, evB: saved, evShow: saved }]) {
        const html = renderTool(TOOL_ID, { organismId: { activeView: 'evidence', ...state } }, {});
        expect(html).toMatch(state.evMode === 'protein' ? /Skipjack tuna: 16|oid-ev-cell/ : /Groups left: 5/);
      }
    }
  });
});

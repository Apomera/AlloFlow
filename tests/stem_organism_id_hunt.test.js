// Mystery hunt: the sixteen can always be told apart, the advice is true, both sides of the game work,
// and the math panel is still there for older students.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
const TOOL_ID = 'organismId';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let config;
let hunt;

beforeEach(() => {
  resetStemLab();
  config = loadTool('stem_lab/stem_tool_organismid.js', TOOL_ID);
  hunt = config.testHooks.hunt;
});

// Play the best question every time, for one hidden living thing.
function bestPlay(target) {
  const steps = [];
  for (let i = 0; i < 20 && hunt.left(steps).length > 1; i++) {
    const q = hunt.best(hunt.left(steps));
    steps.push({ q, a: hunt.yes(hunt.items.find((item) => item.id === target), q) ? 1 : 0 });
  }
  return steps;
}

describe('the sixteen living things', () => {
  it('all have a different set of facts, so every one can be found', () => {
    expect(hunt.items).toHaveLength(16);
    expect(new Set(hunt.items.map((item) => hunt.traits.map((t) => item.traits[t]).join(''))).size).toBe(16);
  });

  it('the facts fit each other', () => {
    for (const { id, traits: t } of hunt.items) {
      if (t.feathers) expect([t.backbone, t.eggs], id).toEqual([1, 1]);
      if (t.milk) expect([t.backbone, t.feathers], id).toEqual([1, 0]);
      if (t.manyLegs) expect([t.legs, t.backbone], id).toEqual([1, 0]);
      if (t.light) expect([t.legs, t.flies, t.backbone, t.milk], id).toEqual([0, 0, 0, 0]);
      if (t.seeds) expect(t.light, id).toBe(1);
    }
  });

  it('the best plan finds each one, and never needs more than the five questions we promise', () => {
    const used = hunt.items.map((item) => {
      const steps = bestPlay(item.id);
      expect(hunt.left(steps)).toEqual([item.id]);
      return steps.length;
    });
    expect(Math.max(...used)).toBe(5);
    expect(used.reduce((a, b) => a + b, 0) / 16).toBeCloseTo(hunt.par(), 10);
  });

  it('judges a question by its cut, not by luck', () => {
    const grade = (q, a, before = []) => hunt.review([...before, { q, a }]).at(-1).grade;
    expect(grade('is:bee', 1)).toBe('weak'); // a lucky first guess is still a guess
    expect(grade('is:bee', 0)).toBe('weak');
    expect(grade('backbone', 1)).toBe('best');
    expect(grade('feathers', 0, [{ q: 'backbone', a: 0 }])).toBe('empty');
    // With two left, any question that parts them is as good as it gets.
    expect(hunt.left([{ q: 'feathers', a: 1 }])).toHaveLength(2);
    expect(grade('is:crow', 1, [{ q: 'feathers', a: 1 }])).toBe('best');
  });
});

describe('Mystery hunt on screen', () => {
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
  const click = (el) => { expect(el).toBeTruthy(); act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); };
  const button = (text) => [...host.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(text));
  const left = () => Number(host.querySelector('[data-hunt-left]').dataset.huntLeft);
  const frame = () => act(() => new Promise((done) => setTimeout(done, 40)));

  it('opens from the Key Builder, asks, narrows down and ends with a review', async () => {
    mount({ activeView: 'keys' });
    click(button('Mystery hunt')); expect(data.keyMode).toBe('hunt');
    click(button('Hide one and start')); expect(left()).toBe(16);
    // The hidden one is not in the page before it is found.
    expect(host.textContent).not.toMatch(/Found it/);
    act(() => { root.unmount(); }); host.remove();

    mount({ activeView: 'keys', keyMode: 'hunt', hunt: { target: 'horse', steps: [] } });
    click(button('Does it have a backbone'));
    expect(said.at(-1)).toMatch(/Yes\. 8 left\.$/);
    expect(left()).toBe(8);
    await frame(); expect(document.activeElement.id).toBe('oid-hunt-status');
    expect(host.querySelectorAll('[data-hunt-pick]')).toHaveLength(8);
    expect(host.querySelectorAll('.oid-hunt-out')).toHaveLength(8);
    expect(button('Does it have a backbone')).toBeUndefined(); // no question twice
    const words = hunt.words((k, fb) => fb);
    while (left() > 1) {
      const q = hunt.best(hunt.left(data.hunt.steps));
      click(q.startsWith('is:') ? host.querySelector('[data-hunt-pick="' + q.slice(3) + '"]') : [...host.querySelectorAll('.oid-hunt-asks button')].find((b) => b.textContent.startsWith(words[q][0])));
    }
    expect(left()).toBe(1);
    expect(host.textContent).toMatch(/Found it: Horse/);
    expect(host.querySelectorAll('[data-hunt-grade]').length).toBe(data.hunt.steps.length);
    expect(xp.filter((x) => x[1] === 10)).toHaveLength(1);
    expect(data.huntLog).toEqual({ n: 1, q: data.hunt.steps.length });
    click(button('Hide another one')); expect(left()).toBe(16); expect(data.hunt.target).not.toBe('horse');
  });

  it('a guess counts as a question, and points are paid only once', () => {
    mount({ activeView: 'keys', keyMode: 'hunt', hunt: { target: 'crow', steps: [{ q: 'feathers', a: 1 }] } });
    expect(left()).toBe(2);
    click(host.querySelector('[data-hunt-pick="ostrich"]'));
    expect(host.textContent).toMatch(/Found it: Crow\. Questions used: 2/);
    act(() => { root.unmount(); }); host.remove();
    mount({ activeView: 'keys', keyMode: 'hunt', huntDone: true, huntSharp: true, huntLog: { n: 1, q: 4 }, hunt: { target: 'crow', steps: [{ q: 'feathers', a: 1 }] } });
    click(host.querySelector('[data-hunt-pick="crow"]'));
    expect(xp).toEqual([]); expect(data.huntLog).toEqual({ n: 2, q: 6 });
  });

  it('shows how a question would cut the list only when asked to', () => {
    mount({ activeView: 'keys', keyMode: 'hunt', hunt: { target: 'bat', steps: [] } });
    expect(host.querySelector('.oid-hunt-cut')).toBeNull();
    click(host.querySelector('.oid-hunt-peek input'));
    const cuts = [...host.querySelectorAll('.oid-hunt-cut')].map((e) => /yes (\d+), no (\d+)/.exec(e.textContent));
    expect(cuts).toHaveLength(10);
    cuts.forEach((m) => expect(Number(m[1]) + Number(m[2])).toBe(16));
  });

  it('the tool finds what the student hides, and names the answer that did not fit', () => {
    mount({ activeView: 'keys', keyMode: 'hunt', huntRole: 'answer' });
    const plan = bestPlay('python');
    for (const step of plan) click(button(step.a ? 'Yes' : 'No'));
    expect(host.textContent).toMatch(new RegExp(`You chose: Python\\. Questions used: ${plan.length}`));
    const pick = host.querySelector('#oid-hunt-claim');
    act(() => { pick.value = 'salmon'; pick.dispatchEvent(new Event('change', { bubbles: true })); });
    const salmon = hunt.items.find((i) => i.id === 'salmon');
    const wrong = plan.filter((s) => hunt.yes(salmon, s.q) !== !!s.a);
    expect(wrong.length).toBeGreaterThan(0);
    expect(host.querySelectorAll('[role="status"] .oid-facts li')).toHaveLength(wrong.length);
    click(button('Go back one question')); expect(data.huntYou).toHaveLength(plan.length - 1);
  });

  it('starts clean when the saved hunt is damaged', () => {
    for (const bad of [null, 7, 'x', [], {}, { target: 'constructor', steps: 'x' }, { target: 'bee', steps: [null, { q: 5 }, { q: 'is:__proto__' }, { q: 'legs' }, { q: 'legs' }] }]) {
      const html = renderTool(TOOL_ID, { organismId: { activeView: 'keys', keyMode: 'hunt', hunt: bad, huntLog: bad, huntYou: bad, huntRole: bad, huntClaim: bad, huntPeek: bad } }, {});
      expect(html).toMatch(/Mystery hunt/); expect(html).not.toMatch(/NaN|undefined/);
      const other = renderTool(TOOL_ID, { organismId: { activeView: 'keys', keyMode: 'hunt', huntRole: 'answer', huntYou: bad, huntClaim: bad } }, {});
      expect(other).toMatch(/Question 1:/);
    }
  });
});

describe('the math of a good question', () => {
  it('is folded away in the tree view, in words, and leads to the hunt', () => {
    const html = renderTool(TOOL_ID, { organismId: { activeView: 'tree' } }, {});
    const box = document.createElement('div'); box.innerHTML = html;
    const fold = box.querySelector('details[data-oid-question-math]');
    expect(fold.hasAttribute('open')).toBe(false);
    expect(fold.querySelector('summary').textContent).toMatch(/For older students/);
    expect(fold.querySelector('[data-organism-entropy-lab="true"]')).toBeTruthy();
    expect([...fold.querySelectorAll('button')].some((b) => /Mystery hunt/.test(b.textContent))).toBe(true);
  });
});

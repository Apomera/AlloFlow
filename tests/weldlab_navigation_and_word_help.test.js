// WeldLab navigation strip, in-unit progression, and Word Help drawer.
// Verifies old routes, quizMode/teacherLock restrictions, keyboard focus return,
// fault-game answer hiding, and high-contrast SVG diagram compliance.
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { change, click, freshTool, mountState, node as host, unmountState } from './helpers/weldlab_interaction_mount.js';

const SRC = process.env.WELDLAB_SRC || 'stem_lab/stem_tool_weldlab.js';
const page = (data = {}, ctx = {}) => {
  const root = document.createElement('div');
  root.innerHTML = renderTool('weldLab', { weldLab: data }, ctx);
  return root;
};
const node = (selector) => host().querySelector(selector);
const all = (root, selector) => [...root.querySelectorAll(selector)];
const fresh = () => { localStorage.clear(); delete window.__alloflowWeldLab; resetStemLab(); loadTool(SRC, 'weldLab'); };

const MODULES = [
  'heatInput', 'beadLab', 'speedChallenge', 'metallurgy', 'processCompare', 'processSleuth',
  'consumables', 'jointCatalog', 'symbolsReader', 'mathBlueprint', 'defectHunt', 'defectDiagnose',
  'defectCatalog', 'careerStories', 'ppeSafety', 'careerPaths', 'underwater', 'qualPrep',
  'pipeWelding', 'robotic', 'inspection', 'maineEcosystem', 'safetyHealth', 'codes'
];
const STRONG = new Set(['#000000', '#ffffff', '#ffff00', '#00ffff', '#00ff00', '#003300', 'none']);
const words = () => all(host(), '[data-weld-word]').map((li) => li.dataset.weldWord);

describe('WeldLab Word Help drawer', () => {
  beforeEach(freshTool);
  afterEach(unmountState);

  it('is one press away in every module, closed until asked for, and explains each word once', async () => {
    const meaning = {};
    for (const view of MODULES) {
      await mountState({ view });
      const toggle = node('[data-weld-words-toggle]');
      expect(toggle, view).toBeTruthy();
      expect(toggle.getAttribute('aria-expanded'), view).toBe('false');
      expect(node('[data-weld-words]'), view).toBeNull();
      await click(toggle);
      expect(toggle.getAttribute('aria-expanded'), view).toBe('true');
      const panel = node('[data-weld-words]');
      expect(toggle.getAttribute('aria-controls'), view).toBe(panel.id);
      expect(words().length, view).toBeGreaterThanOrEqual(5);
      expect(new Set(words()).size, view).toBe(words().length);
      all(panel, '[data-weld-word]').forEach((li) => {
        const term = li.querySelector('strong').textContent;
        const says = li.querySelector('strong + span').textContent;
        expect(term.length, view).toBeGreaterThan(1);
        expect(says, term).toMatch(/^[A-Z0-9].{12,130}\.$/);
        if (meaning[term]) expect(meaning[term]).toBe(says);
        else meaning[term] = says;
      });
      await unmountState();
    }
    expect(Object.keys(meaning).length).toBeGreaterThan(90);
  });

  it('finds any word from any module, announces results, returns keyboard focus, and does not mutate state', async () => {
    const app = await mountState({ view: 'robotic' });
    const before = JSON.stringify(app.latest());
    await click(node('[data-weld-words-toggle]'));
    const own = words();
    const find = node('[data-weld-words-find]');
    expect(own).not.toContain('porosity');
    expect(node('label[for="' + find.id + '"]').textContent.length).toBeGreaterThan(5);
    await change(find, '  PoroSity ');
    expect(words()[0]).toBe('porosity');
    expect(node('[data-weld-words] [role="status"]').textContent).toContain(String(words().length));
    await change(find, 'zzzz');
    expect(words()).toEqual([]);
    expect(node('[data-weld-words] [role="status"]').textContent).toMatch(/No word matches/);
    await change(find, '');
    expect(words()).toEqual(own);
    await click(node('[data-weld-words-close]'));
    expect(node('[data-weld-words]')).toBeNull();
    expect(document.activeElement).toBe(node('[data-weld-words-toggle]'));
    expect(JSON.stringify(app.latest())).toBe(before);
  });

  it('never lists fault answers in the fault-finding games', async () => {
    for (const view of ['defectHunt', 'defectDiagnose', 'processSleuth']) {
      await mountState({ view });
      await click(node('[data-weld-words-toggle]'));
      for (const fault of ['porosity', 'undercut', 'fusion', 'burnThrough', 'slagIncl', 'hCrack']) {
        expect(words(), view).not.toContain(fault);
      }
      await unmountState();
    }
  });

  it('marks the named concept in yellow in every small diagram and uses strong contrast colors', async () => {
    const seen = {};
    for (const [contrast, yellow] of [[false, '#fde68a'], [true, '#ffff00']]) {
      for (const view of MODULES) {
        await mountState({ view }, contrast);
        await click(node('[data-weld-words-toggle]'));
        all(host(), '[data-weld-word-art]').forEach((art) => {
          seen[art.dataset.weldWordArt] = 1;
          expect(art.getAttribute('aria-hidden')).toBe('true');
          expect(art.outerHTML).not.toMatch(/NaN|undefined|Infinity/);
          expect(all(art, '*').some((part) => part.getAttribute('fill') === yellow || part.getAttribute('stroke') === yellow), art.dataset.weldWordArt).toBe(true);
          if (contrast) {
            all(art, '*').forEach((part) => [part.getAttribute('fill'), part.getAttribute('stroke')]
              .filter(Boolean)
              .forEach((colour) => expect(STRONG.has(colour), art.dataset.weldWordArt + ' ' + colour).toBe(true)));
          }
        });
        await unmountState();
      }
    }
    expect(Object.keys(seen).length).toBeGreaterThanOrEqual(30);
  });
});

describe('WeldLab unit navigation and route preservation', () => {
  beforeEach(freshTool);
  afterEach(unmountState);

  it('keeps the unit location strip during quizMode and teacherLock while hiding Word Help and module jumps', () => {
    for (const view of MODULES) {
      fresh();
      const normal = page({ view });
      expect(normal.querySelector('[data-weld-unit-strip]'), view).toBeTruthy();
      expect(normal.querySelector('[data-weld-words-toggle]'), view).toBeTruthy();
      expect(normal.querySelector('[data-weld-unit-nav]'), view).toBeTruthy();

      const quiz = page({ view }, { quizMode: true });
      expect(quiz.querySelector('[data-weld-unit-strip]'), view).toBeTruthy();
      expect(quiz.querySelector('[data-weld-words-toggle]'), view).toBeNull();
      expect(quiz.querySelector('[data-weld-unit-nav]'), view).toBeNull();

      const locked = page({ view }, { teacherLock: true });
      expect(locked.querySelector('[data-weld-unit-strip]'), view).toBeTruthy();
      expect(locked.querySelector('[data-weld-unit-nav]'), view).toBeNull();
    }
    const menu = page({ view: 'menu' });
    expect(menu.querySelector('[data-weld-unit-strip]')).toBeNull();
    expect(menu.querySelector('[data-weld-words-toggle]')).toBeNull();
    expect(menu.querySelector('[data-weld-unit-nav]')).toBeNull();
  });

  it('routes between unit siblings and advances through Next without breaking existing routes', async () => {
    await mountState({ view: 'ppeSafety', weldBadges: { safetyHealth: true } });
    expect(node('[data-weld-unit-strip="safety"]').textContent).toContain('module 1 of 2');
    const curBtn = node('[data-weld-unit-module="ppeSafety"]');
    expect(curBtn.getAttribute('aria-current')).toBe('page');
    const siblingBtn = node('[data-weld-unit-module="safetyHealth"]');
    expect(siblingBtn.textContent).toContain('(explored)');

    await click(node('[data-weld-next-module="safetyHealth"]'));
    expect(node('[data-weld-view]').getAttribute('data-weld-view')).toBe('safetyHealth');
    expect(node('[data-weld-unit-strip="safety"]').textContent).toContain('module 2 of 2');

    // Last module in the learning path returns to the main menu
    await unmountState();
    await mountState({ view: 'careerStories' });
    const doneBtn = node('[data-weld-next-module="menu"]');
    expect(doneBtn).toBeTruthy();
    await click(doneBtn);
    expect(node('[data-weld-view]').getAttribute('data-weld-view')).toBe('menu');
  });
});

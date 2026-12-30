// Fourth pass on "show it, don't tell it". The calculators and lists here had their picture
// far below the controls, or none. Each drawing is measured against the same numbers and
// sentences the page prints, so a picture can never tell a different story.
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
const num = (el, name) => Number(el.getAttribute(name));
const follows = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
const fresh = () => { localStorage.clear(); delete window.__alloflowWeldLab; resetStemLab(); loadTool(SRC, 'weldLab'); };
const core = () => window.__WeldLabCore;

describe('Heat Input: the weld beside the sliders', () => {
  beforeEach(freshTool);
  afterEach(unmountState);
  const cutWidth = (root) => {
    const [, x0, x1] = root.querySelector('[data-weld-heat-cut]').getAttribute('d').match(/^M([\d.]+) .*? ([\d.]+) 138 Q/);
    return Number(x1) - Number(x0);
  };

  it('draws the bead at the width and depth the bead model gives, for every process', () => {
    for (const [V, A, TS, P, th] of [[22, 180, 12, 'mig', 0.25], [14, 120, 5, 'tig', 0.25], [30, 300, 6, 'stick', 0.1875], [20, 90, 14, 'oxy', 0.25]]) {
      const root = page({ view: 'heatInput', hi_V: V, hi_A: A, hi_TS: TS, hi_process: P, tech2_hi_th: th });
      const bead = core().beadGeometry(V, A, TS, P, 'steel', th), art = root.querySelector('[data-weld-heat-live]');
      expect(art.dataset.weldHeatLive).toBe(P);
      expect(root.querySelector('[data-weld-heat-torch]').dataset.weldHeatTorch).toBe(P);
      expect(cutWidth(root), P).toBeCloseTo(bead.width * 170, 3);
      const through = bead.penetration >= th;
      expect(art.textContent.includes('Melts through'), P).toBe(through);
      if (!through) expect(art.textContent).toContain('Melts ' + Math.round(100 * bead.penetration / th) + '% deep');
      expect(art.getAttribute('aria-label')).toContain(V + ' volts, ' + A + ' amps and ' + TS + ' inches a minute');
      expect(art.outerHTML).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it('lays the sum out so each step really gives the next one', () => {
    for (const [V, A, TS, P] of [[22, 180, 12, 'mig'], [14, 120, 5, 'tig'], [28, 240, 13, 'stick'], [25, 100, 7.5, 'oxy']]) {
      const root = page({ view: 'heatInput', hi_V: V, hi_A: A, hi_TS: TS, hi_process: P });
      const steps = all(root, '[data-weld-heat-step]'), value = (i) => parseFloat(steps[i].querySelector('.text-xl').textContent);
      expect(steps).toHaveLength(5);
      expect(steps.map((s) => s.firstElementChild.tagName === 'SPAN' ? s.firstElementChild.textContent : '')).toEqual(['', '×', '=', '×', '=']);
      // Printed, rounded numbers must still multiply out: that is the point of showing them.
      expect(Math.abs(value(0) * value(1) - value(2)), P).toBeLessThanOrEqual(0.12);
      expect(Math.abs(value(2) * value(3) / 100 - value(4)), P).toBeLessThanOrEqual(0.12);
      expect(value(4)).toBeCloseTo(core().heatInputNet(V, A, TS, P), 1);
    }
  });

  it('changes the picture as a slider moves, and writes nothing but that setting', async () => {
    const app = await mountState({ view: 'heatInput', hi_V: 22, hi_A: 180, hi_TS: 12, hi_process: 'mig' });
    const before = cutWidth(host());
    const bench = node('[data-weld-heat-bench]'), travel = bench.querySelector('input[aria-label="Travel Speed"]');
    expect(all(bench, 'input[type="range"]').map((i) => i.getAttribute('aria-label'))).toEqual(['Voltage', 'Amperage', 'Travel Speed']);
    await change(travel, '6');
    expect(cutWidth(host())).toBeGreaterThan(before);
    expect(node('[data-weld-heat-live]').textContent).toContain('1 inch takes 10.0 s');
    expect(app.latest()).toMatchObject({ hi_V: 22, hi_A: 180, hi_TS: 6, hi_process: 'mig' });
    expect(app.writes).toHaveLength(1);
  });

  it('puts the picture before the controls and both before the detailed sections', () => {
    const root = page({ view: 'heatInput' });
    const art = root.querySelector('[data-weld-heat-live]'), slider = root.querySelector('[data-weld-heat-bench] input'), chain = root.querySelector('[data-weld-heat-chain]'), gauge = root.querySelector('[data-hi-tier-gauge]');
    expect(follows(art, slider) && follows(slider, chain) && follows(chain, gauge)).toBe(true);
  });
});

describe('Live Bead Run: the joint you are about to weld', () => {
  beforeEach(fresh);
  const thick = (id, half) => ({ 0: 0.25, 1: 0.125 }[half]);

  it('draws each level from its own numbers, with a thinner pass band at every step up', () => {
    const T = core().liveRun.TIERS, root = page({ view: 'speedChallenge' });
    const cards = all(root, '[aria-label="Difficulty tier"] [data-weld-run-joint]');
    expect(cards.map((c) => c.dataset.weldRunJoint)).toEqual(['apprentice', 'pro', 'biw']);
    const seen = cards.map((art) => {
      const t = T[art.dataset.weldRunJoint], bands = all(art, '[data-run-band]');
      expect(bands).toHaveLength(2);
      bands.forEach((b, half) => expect(num(b, 'height')).toBeCloseTo(2 * t.tolFrac * thick(t.id, half) * 144, 6));
      expect(all(art, '[data-run-tack]')).toHaveLength(t.tack ? 1 : 0);
      expect(Number(art.querySelector('[data-run-gap]').dataset.runGap)).toBe(t.gap);
      expect(num(bands[0], 'width') * 2).toBeCloseTo(t.L * 23.6, 6);
      return num(bands[0], 'height');
    });
    expect(seen[0]).toBeGreaterThan(seen[1]); expect(seen[1]).toBeGreaterThan(seen[2]);
  });

  it('numbers the briefing picture to match the numbered list beside it', () => {
    const root = page({ view: 'speedChallenge' });
    const art = root.querySelector('[data-weld-run-joint][role="img"]'), list = art.closest('section').querySelector('ol');
    expect(list.children).toHaveLength(4);
    const marks = all(art, 'text').map((t) => Number(t.textContent));
    expect(new Set(marks)).toEqual(new Set([1, 2, 3, 4]));
    expect(marks.filter((m) => m === 2)).toHaveLength(core().liveRun.TIERS[art.dataset.weldRunJoint].tack ? 2 : 1);
    const says = [/thins.*halfway/, /gap.*tack welds/, /Stickout/, /green band/];
    [...list.children].forEach((li, i) => expect(li.textContent).toMatch(says[i]));
  });
});

describe('PPE Safety: pictures of the jobs and the shop floor', () => {
  beforeEach(freshTool);
  afterEach(unmountState);
  const ORDER = ['cardboard', 'ragBin', 'solventCan', 'sawdust', 'curtain', 'extinguisher', 'fireWatch', 'extractor'];

  it('gives all six jobs a different picture without changing what each choice says', () => {
    const root = page({ view: 'ppeSafety', ps_view: 'gear' });
    const jobs = all(root, '[aria-label="Welding jobs"] [role="radio"]'), art = jobs.map((j) => j.querySelector('[data-weld-job-art]'));
    expect(jobs).toHaveLength(6);
    expect(new Set(art.map((a) => a.innerHTML)).size).toBe(6);
    art.forEach((a) => { expect(a.getAttribute('aria-hidden')).toBe('true'); expect(a.textContent).toBe(''); });
  });

  it('puts the same eight pieces on the plan and in the list, in the same order', () => {
    const root = page({ view: 'ppeSafety', ps_view: 'floor' });
    const plan = root.querySelector('svg[viewBox="0 0 500 300"]');
    expect(all(plan, '[data-plan-piece]').map((p) => p.dataset.planPiece)).toEqual(ORDER);
    const rows = all(root, '[aria-label="Pick an item to move"] [role="radio"]');
    expect(rows.map((r) => r.querySelector('[data-plan-piece]').dataset.planPiece)).toEqual(ORDER);
    rows.forEach((r, i) => expect(r.textContent.startsWith(i + 1 + '.')).toBe(true));
    // The legend promises squares for things that burn and circles for safety items.
    all(plan, 'g').filter((g) => g.style.cursor === 'grab').forEach((g, i) => expect(g.firstElementChild.tagName, ORDER[i]).toBe(i < 5 ? 'rect' : 'circle'));
  });

  it('moves the picture with the item, and keeps the numbers readable when the boxes are covered', async () => {
    await mountState({ view: 'ppeSafety', ps_view: 'floor' });
    const at = () => node('svg[viewBox="0 0 500 300"] [data-plan-piece="cardboard"]').getAttribute('transform');
    expect(at()).toBe('translate(240 60)');
    await click(node('[aria-label="Move right 5 ft"]'));
    expect(at()).toBe('translate(265 60)');
    await click(all(host(), 'button').find((b) => b.textContent === 'Cover with a fire blanket'));
    const group = node('svg[viewBox="0 0 500 300"] [data-plan-piece="cardboard"]').parentElement;
    expect(group.lastElementChild.textContent).toBe('1');
  });
});

describe('Career earnings: three paths before the guess', () => {
  beforeEach(fresh);
  const EARN = { view: 'careerPaths', cp_view: 'earnings' };

  it('draws school, work and loan years from the same defaults as the question', () => {
    const root = page(EARN), art = root.querySelector('[data-weld-paths]');
    const year = 27.2, bar = (kind, id) => art.querySelector(`[data-weld-path-${kind}="${id}"]`);
    expect(bar('school', 'apprentice')).toBeNull(); expect(bar('loan', 'apprentice')).toBeNull();
    for (const [id, years] of [['college', 2], ['degree', 4]]) {
      expect(num(bar('school', id), 'width')).toBeCloseTo(years * year, 6);
      expect(num(bar('loan', id), 'width')).toBeCloseTo(10 * year, 6);
      expect(num(bar('loan', id), 'x')).toBeCloseTo(num(bar('work', id), 'x'), 6);
      expect(num(bar('work', id), 'x')).toBeCloseTo(14 + years * year, 6);
    }
    const question = art.closest('figure').previousElementSibling.textContent;
    for (const pay of ['$20/hr', '$24/hr', '$28.85/hr']) { expect(art.textContent).toContain(pay); expect(question).toContain(pay); }
  });

  it('comes before the choices and never hints at who is ahead', () => {
    const ask = page(EARN), art = ask.querySelector('[data-weld-paths]');
    expect(follows(art, ask.querySelector('[role="radiogroup"]'))).toBe(true);
    expect(art.outerHTML + art.closest('figure').textContent).not.toMatch(/ahead|most|\$\d+K|\$\d+\.\d+M/i);
    expect(page({ ...EARN, car2_pred: { a25: 'degree', a35: 'college' } }).querySelector('[data-weld-paths]').outerHTML).toBe(art.outerHTML);
    // Changing the sliders later must not rewrite the question.
    expect(page({ ...EARN, car2_earn: { college: { years: 4, wage: 60 } } }).querySelector('[data-weld-paths]').outerHTML).toBe(art.outerHTML);
  });
});

describe('Pictures on cards that were words only', () => {
  beforeEach(fresh);

  it('shows the working end of all seven processes, each one different', () => {
    const root = page({ view: 'processCompare' });
    const cards = all(root, '[aria-label="Choose a process to look inside"] [role="radio"]'), art = cards.map((c) => c.querySelector('[data-weld-process-art]'));
    expect(art.map((a) => a.dataset.weldProcessArt)).toEqual(['mig', 'tig', 'stick', 'fcawg', 'fcaws', 'oxy', 'spot']);
    expect(new Set(art.map((a) => a.innerHTML)).size).toBe(7);
    art.forEach((a) => { expect(a.getAttribute('aria-hidden')).toBe('true'); expect(a.textContent).toBe(''); });
  });

  it('marks posture cards only, leaving the study drawing free of strain claims', () => {
    const root = page({ view: 'safetyHealth', sh_sect: 'ergonomics' });
    const art = all(root, '[data-weld-posture-card]');
    expect(art.map((a) => a.dataset.weldPostureCard)).toEqual(['overhead', 'vertical', 'pipe', 'confined', 'flat']);
    expect(new Set(art.map((a) => a.innerHTML)).size).toBe(5);
    expect(root.querySelector('[data-posture-study] [data-weld-posture-card]')).toBeNull();
    // Each mark is about something its own card says in words.
    const says = [/Neck.*shoulder|shoulder/i, /Lower back.*Shoulder/i, /twists/, /heat \+ fume/, /wrist \+ forearm/];
    art.forEach((a, i) => { expect(a.getAttribute('aria-hidden')).toBe('true'); expect(a.parentElement.textContent).toMatch(says[i]); });
  });

  it('gives each electrical hazard its own icon and the tank steps the order of the rule', () => {
    const root = page({ view: 'safetyHealth', sh_sect: 'electrical' });
    const says = { ocv: /Open-circuit voltage/, wet: /Wet/, ground: /grounding/, cable: /Cable damage/, cylinder: /Cylinder/ };
    for (const [id, words] of Object.entries(says)) expect(root.querySelector(`[data-weld-safe-icon="${id}"]`).parentElement.textContent).toMatch(words);
    const strip = root.querySelector('[data-weld-tank-steps]'), rule = strip.nextElementSibling.textContent.replace('PROTOCOL: ', '').split(/, (?=\(\d\))/);
    expect(strip.children).toHaveLength(7); expect(rule).toHaveLength(7);
    const same = [/permit/i, /test/i, /ventilation/i, /attendant/i, /communication/i, /never alone/i, /outside/i], short = [/permit/i, /test/i, /fresh air/i, /attendant/i, /touch/i, /never alone/i, /outside/i];
    [...strip.children].forEach((step, i) => { const label = step.lastElementChild.textContent; expect(label).toMatch(short[i]); expect(label.startsWith(i + 1 + '.')).toBe(true); expect(rule[i]).toMatch(same[i]); });
  });

  it('pairs the three stainless pictures with the three numbered fixes', () => {
    const root = page({ view: 'metallurgy', met_sect: 'stainless' });
    const fixes = root.querySelector('[data-weld-stainless-fixes]'), rule = fixes.nextElementSibling.textContent.split(/\((?=\d\))/).slice(1);
    expect(all(fixes, '[data-weld-stainless-fix]').map((f) => f.dataset.weldStainlessFix)).toEqual(['1', '2', '3']);
    [[/heat/i, /heat/i], [/carbon/i, /low carbon/i], [/Ti or Nb/, /Ti or Nb/]].forEach(([short, long], i) => { expect(fixes.children[i].textContent).toMatch(short); expect(rule[i]).toMatch(long); });
  });
});

describe('Round four drawings hold up', () => {
  beforeEach(fresh);

  // Page rules flatten every ordinary grid to one column on a phone, which turned these
  // arrow pads into a stack of four wide buttons.
  it('keeps both arrow pads in a cross that the phone rules cannot flatten', () => {
    const rule = document.getElementById('weldlab-guide-css').textContent;
    expect(rule).toMatch(/\.weldlab-dpad\{display:grid;grid-template-columns:repeat\(3,56px\)/);
    for (const [state, up] of [[{ view: 'ppeSafety', ps_view: 'floor' }, 'Move up 5 ft'], [{ view: 'robotic', rob_sect: 'pendant' }, 'Cursor up']]) {
      const pad = page(state).querySelector('[aria-label="' + up + '"]').parentElement;
      expect(pad.classList.contains('weldlab-dpad'), up).toBe(true);
      expect(pad.classList.contains('grid'), up).toBe(false);
      expect(pad.querySelectorAll('button')).toHaveLength(4);
    }
  });
  const VIEWS = [{ view: 'heatInput' }, { view: 'speedChallenge' }, { view: 'ppeSafety', ps_view: 'floor' }, { view: 'ppeSafety', ps_view: 'gear' }, { view: 'careerPaths', cp_view: 'earnings' }, { view: 'processCompare' }, { view: 'safetyHealth', sh_sect: 'ergonomics' }, { view: 'safetyHealth', sh_sect: 'electrical' }, { view: 'metallurgy', met_sect: 'stainless' }];
  const MINE = '[data-weld-heat-live],[data-weld-run-joint],[data-weld-job-art] svg,[data-weld-paths],[data-weld-process-art],[data-weld-posture-card],[data-weld-safe-icon],[data-weld-stainless-fix]';

  it('names or hides every drawing, in every theme, with no broken numbers', () => {
    for (const ctx of [{}, { isDark: true }, { isContrast: true }]) for (const view of VIEWS) {
      const arts = all(page(view, ctx), view.ps_view === 'floor' ? '[data-plan-piece]' : MINE);
      expect(arts.length, JSON.stringify(view)).toBeGreaterThan(0);
      for (const art of arts) {
        expect(art.outerHTML).not.toMatch(/NaN|undefined|Infinity/);
        const box = art.closest('svg[role="img"],svg[aria-hidden="true"]');
        expect(box, JSON.stringify(view)).toBeTruthy();
        if (box.getAttribute('role') === 'img') expect(box.getAttribute('aria-label').length).toBeGreaterThan(20);
      }
    }
  });

  it('uses only strong colours in the contrast theme', () => {
    const strong = new Set(['#000000', '#ffffff', '#ffff00', '#00ffff', '#00ff00', 'none']);
    for (const view of VIEWS.filter((v) => v.ps_view !== 'floor')) {
      const arts = all(page(view, { isContrast: true }), MINE);
      expect(arts.length, JSON.stringify(view)).toBeGreaterThan(0);
      const colours = arts.flatMap((art) => all(art, '*')).flatMap((part) => [part.getAttribute('fill'), part.getAttribute('stroke')]).filter(Boolean);
      expect([...new Set(colours)].filter((c) => !strong.has(c)), JSON.stringify(view)).toEqual([]);
    }
  });
});

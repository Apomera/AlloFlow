// Fifth pass on "show it, don't tell it": plain meanings one press away in every module,
// and pictures for the screens that were still mostly words. A picture or a chart here is
// always measured against the sentence beside it, so the two cannot drift apart.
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
const core = () => window.__WeldLabCore;
const MODULES = ['heatInput', 'beadLab', 'speedChallenge', 'metallurgy', 'processCompare', 'processSleuth', 'consumables', 'jointCatalog', 'symbolsReader', 'mathBlueprint', 'defectHunt', 'defectDiagnose',
  'defectCatalog', 'careerStories', 'ppeSafety', 'careerPaths', 'underwater', 'qualPrep', 'pipeWelding', 'robotic', 'inspection', 'maineEcosystem', 'safetyHealth', 'codes'];
const STRONG = new Set(['#000000', '#ffffff', '#ffff00', '#00ffff', '#00ff00', '#003300', 'none']);
const words = () => all(host(), '[data-weld-word]').map((li) => li.dataset.weldWord);

describe('Word help', () => {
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
        const term = li.querySelector('strong').textContent, says = li.querySelector('strong + span').textContent;
        expect(term.length, view).toBeGreaterThan(1);
        expect(says, term).toMatch(/^[A-Z0-9].{12,130}\.$/);
        if (meaning[term]) expect(meaning[term]).toBe(says); else meaning[term] = says;
      });
      await unmountState();
    }
    expect(Object.keys(meaning).length).toBeGreaterThan(90);
  });

  it('finds any word from any module, says so when there is none, and hands the keyboard back', async () => {
    const app = await mountState({ view: 'robotic' });
    const before = JSON.stringify(app.latest());
    await click(node('[data-weld-words-toggle]'));
    const own = words(), find = node('[data-weld-words-find]');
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

  it('never lists the answers in the fault-finding games', async () => {
    for (const view of ['defectHunt', 'defectDiagnose', 'processSleuth']) {
      await mountState({ view });
      await click(node('[data-weld-words-toggle]'));
      for (const fault of ['porosity', 'undercut', 'fusion', 'burnThrough', 'slagIncl', 'hCrack']) expect(words(), view).not.toContain(fault);
      await unmountState();
    }
  });

  it('stays away during a class quiz and on the home page, but keeps the location line', () => {
    for (const view of MODULES) {
      fresh();
      expect(page({ view }).querySelector('[data-weld-words-toggle]'), view).toBeTruthy();
      const quiz = page({ view }, { quizMode: true });
      expect(quiz.querySelector('[data-weld-unit-strip]'), view).toBeTruthy();
      expect(quiz.querySelector('[data-weld-words-toggle]'), view).toBeNull();
    }
    expect(page({ view: 'menu' }).querySelector('[data-weld-words-toggle]')).toBeNull();
  });

  it('marks the named thing in yellow in every small picture', async () => {
    const seen = {};
    for (const [contrast, yellow] of [[false, '#fde68a'], [true, '#ffff00']]) for (const view of MODULES) {
      await mountState({ view }, contrast);
      await click(node('[data-weld-words-toggle]'));
      all(host(), '[data-weld-word-art]').forEach((art) => {
        seen[art.dataset.weldWordArt] = 1;
        expect(art.getAttribute('aria-hidden')).toBe('true');
        expect(art.outerHTML).not.toMatch(/NaN|undefined|Infinity/);
        expect(all(art, '*').some((part) => part.getAttribute('fill') === yellow || part.getAttribute('stroke') === yellow), art.dataset.weldWordArt).toBe(true);
        if (contrast) all(art, '*').forEach((part) => [part.getAttribute('fill'), part.getAttribute('stroke')].filter(Boolean).forEach((colour) => expect(STRONG.has(colour), art.dataset.weldWordArt + colour).toBe(true)));
      });
      await unmountState();
    }
    expect(Object.keys(seen).length).toBeGreaterThanOrEqual(30);
  });
});

describe('Maine routes', () => {
  beforeEach(fresh);
  const YEAR = { week: 1 / 52, month: 1 / 12, yr: 1, year: 1 };

  it('draws each training route as long as its card says, with the same number and the same cost', () => {
    const root = page({ view: 'maineEcosystem', me_sect: 'training' });
    const rows = all(root, '[data-weld-train]'), list = root.querySelector('[data-weld-train-race]').nextElementSibling, cards = [...list.children];
    expect(rows).toHaveLength(8);
    expect(cards).toHaveLength(8);
    rows.forEach((row, i) => {
      const card = cards[i], line = card.children[1].textContent, [, length, cost] = line.match(/^Length: (.*?) · Cost: (.*)$/);
      expect(row.querySelector('[data-weld-card-number]').textContent).toBe(String(i + 1));
      expect(card.querySelector('[data-weld-card-number]').textContent).toBe(String(i + 1));
      const spans = [...length.matchAll(/(\d+)(?:-(\d+))?[- ](week|month|year|yr)/g)].flatMap((m) => [m[1], m[2] || m[1]].map((n) => Number(n) * YEAR[m[3]]));
      expect(Number(row.dataset.lo), length).toBeCloseTo(Math.min(...spans), 5);
      expect(Number(row.dataset.hi), length).toBeCloseTo(Math.max(...spans), 5);
      expect(row.dataset.money, cost).toBe(/^FREE/.test(cost) ? (/paid/.test(cost) ? 'earn' : 'free') : 'pay');
      if (row.dataset.money === 'pay') { expect(cost).toContain('$3,500/yr'); expect(row.textContent).toContain('$3,500 a year'); }
      expect(parseFloat(row.querySelector('[data-weld-train-bar]').style.width)).toBeCloseTo(Number(row.dataset.lo) * 20, 1);
    });
    const map = root.querySelector('[data-weld-train-race]').previousElementSibling.textContent;
    expect(map).toContain('Numbers match the cards below');
  });

  it('counts out the apprenticeship years each union names, and none where there is no apprenticeship', () => {
    const cards = all(page({ view: 'maineEcosystem', me_sect: 'unions' }), '[data-weld-trade]').map((art) => art.parentElement);
    expect(cards).toHaveLength(5);
    cards.forEach((card) => {
      const entry = card.textContent.match(/Entry: (.*)$/)[1], named = entry.match(/(\d)(?:-(\d))?-?\s?year apprenticeship/), boxes = card.querySelector('[data-weld-years]');
      expect(!!boxes, entry).toBe(!!named);
      if (named) {
        expect(boxes.dataset.weldYears).toBe(named[1] + '-' + (named[2] || named[1]));
        expect(card.querySelector('[data-weld-apprentice-years]').textContent).toContain(named[2] ? named[1] + ' to ' + named[2] : named[1]);
      }
    });
  });
});

describe('Pipe and test pictures', () => {
  beforeEach(fresh);

  it('fills the pipeline joint one welder at a time, in the order of the list', () => {
    const arts = all(page({ view: 'pipeWelding', pipe_sect: 'pipeline' }), '[data-weld-crew]');
    expect(arts.map((art) => art.dataset.weldCrew)).toEqual(['0', '1', '2', '3', '4']);
    [/^Stringer bead/, /^Hot pass/, /^Filler hands/, /^Cap hand/, /^Tie-in welder/].forEach((name, i) => {
      expect(arts[i].parentElement.textContent).toMatch(name);
      const count = (fill) => all(arts[i], 'path,rect').filter((part) => part.getAttribute('fill') === fill).length;
      expect(count('#fb923c'), 'new metal ' + i).toBe(1);
      if (i < 4) expect(count('#46546a'), 'metal already there ' + i).toBe(i);
    });
  });

  it('puts every pay range inside its bar and the ring only on the 6GR pipe', () => {
    const root = page({ view: 'qualPrep', qp_view: 'overview' }), arts = all(root, '[data-weld-qual-art]');
    expect(arts.map((art) => art.dataset.weldQualArt)).toEqual(['6g', '6gr', '4g', 'asme']);
    expect(all(root, '[data-weld-restrict]')).toHaveLength(1);
    arts.forEach((art) => {
      const card = art.parentElement, [, lo, hi] = card.textContent.match(/\$(\d+)-(\d+)\/hr/), bar = card.querySelector('[data-weld-wage-bar]'), fill = bar.firstElementChild.firstElementChild;
      expect([bar.dataset.lo, bar.dataset.hi]).toEqual([lo, hi]);
      expect(Math.abs(parseFloat(fill.style.left) - Number(lo) / 80 * 100)).toBeLessThan(0.11);
      expect(Math.abs(parseFloat(fill.style.left) + parseFloat(fill.style.width) - Number(hi) / 80 * 100)).toBeLessThan(0.21);
      expect(bar.textContent).toBe('$0$20$40$60$80');
    });
    expect(root.querySelector('[data-weld-qual-key]').textContent).toContain('$0 to $80');
    // Every other pay page keeps its own scale.
    expect(page({ view: 'maineEcosystem', me_sect: 'unions' }).querySelector('[data-weld-wage-bar]').textContent).toBe('$0$20$40$60');
  });
});

describe('Safety pictures', () => {
  beforeEach(fresh);

  it('heads each group of shades with its process and gets darker as the number rises', () => {
    const root = page({ view: 'safetyHealth', sh_sect: 'eyes' }), { SAFE2_SHADE_TABLE: T } = core(), procs = all(root, '[data-weld-shade-proc]');
    expect(procs.map((th) => th.dataset.weldShadeProc).sort()).toEqual(Object.keys(T).sort());
    const light = {};
    procs.forEach((th) => {
      const rows = [...th.closest('tbody').rows].slice(1), bands = T[th.dataset.weldShadeProc].bands;
      expect(th.getAttribute('scope')).toBe('rowgroup');
      expect(rows).toHaveLength(bands.length);
      rows.forEach((row, i) => {
        expect(row.cells).toHaveLength(3);
        expect(row.cells[1].textContent).toBe(String(bands[i][1]));
        const swatch = row.querySelector('[data-weld-shade-swatch]');
        expect(row.cells[2].textContent).toBe(bands[i][2] == null ? '—' : String(bands[i][2]));
        expect(!!swatch).toBe(bands[i][2] != null);
        if (swatch) { expect(swatch.getAttribute('aria-hidden')).toBe('true'); light[bands[i][2]] = swatch.style.background.match(/\d+/g).reduce((sum, n) => sum + Number(n), 0); }
      });
    });
    const order = Object.keys(light).map(Number).sort((a, b) => a - b);
    expect(order.length).toBeGreaterThan(5);
    order.slice(1).forEach((shade, i) => expect(light[shade], 'shade ' + shade).toBeLessThan(light[order[i]]));
    expect(root.querySelector('[data-weld-shade-key]').textContent).toMatch(/never look at an arc through them/);
  });

  it('numbers the five parts of the hood the way the list does', () => {
    const art = page({ view: 'safetyHealth', sh_sect: 'eyes' }).querySelector('[data-weld-helmet]');
    expect(all(art, 'text').map((t) => t.textContent)).toEqual(['1', '2', '3', '4', '5']);
    const items = all(art.nextElementSibling, 'p').filter((p) => p.querySelector('[data-weld-card-number]'));
    [/^1Switching speed/, /^2Viewing area/, /^3Sensor count/, /^4Variable shade/, /^5Solar/].forEach((name, i) => expect(items[i].textContent).toMatch(name));
    [/1 is the lens that goes dark/, /2 is the size of the window/, /3 is one of four sensors/, /4 is the shade knob/, /5 is the solar strip/].forEach((say) => expect(art.getAttribute('aria-label')).toMatch(say));
  });

  it('stops the light at the screen, and lets it reach the bystander when there is none', () => {
    const art = page({ view: 'safetyHealth', sh_sect: 'eyes' }).querySelector('[data-weld-screen]'), wall = art.querySelector('[data-weld-screen-up]');
    const rays = all(art, 'line').filter((line) => line.getAttribute('stroke-dasharray')).map((line) => Number(line.getAttribute('x2')));
    expect(rays).toHaveLength(6);
    rays.slice(0, 3).forEach((x) => expect(x).toBeGreaterThan(165));
    rays.slice(3).forEach((x) => expect(x).toBe(Number(wall.getAttribute('x'))));
  });

  it('numbers the burn and storage cards like the picture above them', () => {
    for (const [state, picture, pairs] of [
      [{ view: 'safetyHealth', sh_sect: 'burns' }, 'burns', [[/spatter/i, /spatter/i], [/light on skin/i, /UV skin/i], [/eye flash/i, /eye flash/i], [/hot metal/i, /hot metal/i], [/backfire/i, /backfire/i], [/cylinder/i, /cylinder/i]]],
      [{ view: 'consumables', cons_sect: 'storage' }, 'storage', [[/E7018/, /E7018/], [/E6010/, /E6010/], [/MIG wire/, /MIG wire/], [/TIG/, /TIG/], [/Tungsten/, /Tungsten/], [/cylinder/i, /cylinder/i]]]]) {
      const root = page(state), parts = all(root, '[data-weld-big-picture="' + picture + '"] li'), key = root.querySelector('[data-weld-match-key]'), cards = [...key.nextElementSibling.children];
      expect(cards).toHaveLength(pairs.length);
      pairs.forEach(([part, card], i) => {
        expect(parts[i].textContent).toMatch(part);
        expect(cards[i].textContent).toMatch(card);
        expect(cards[i].querySelector('[data-weld-card-number]').textContent).toBe(String(i + 1));
      });
    }
  });

  it('gives each part of working life a picture and keeps every help line in full', () => {
    const root = page({ view: 'safetyHealth', sh_sect: 'mental' });
    expect(all(root, '[data-weld-mind]').map((art) => art.dataset.weldMind)).toEqual(['0', '1', '2', '3', '4', '5', '6']);
    for (const line of ['988', '1-800-662-4357', '211', 'EAP']) expect(root.querySelector('[data-weld-help="' + line + '"]').textContent).toContain(line);
    expect(root.querySelector('.weldlab-help').style.gridTemplateColumns).toContain('50%');
  });
});

describe('Which consumable?', () => {
  beforeEach(fresh);

  it('shows eight different jobs and never names a filler in the picture', () => {
    const drawn = new Set();
    for (let i = 0; i < 8; i++) {
      const root = page({ view: 'consumables', cons_mode: 'scenarios', cons_sc_idx: i, cons_sc_score: 0, cons_sc_picked: null }), art = root.querySelector('[data-weld-cons-job]');
      expect(art.dataset.weldConsJob).toBe(String(i));
      expect(art.getAttribute('aria-hidden')).toBe('true');
      all(art, 'text').forEach((t) => expect(root.querySelector('[data-weld-cons-job]').parentElement.querySelector('p').textContent).toContain(t.textContent));
      drawn.add(art.innerHTML);
    }
    expect(drawn.size).toBe(8);
  });
});

describe('Round five drawings hold up', () => {
  beforeEach(fresh);
  const VIEWS = [{ view: 'pipeWelding', pipe_sect: 'pipeline' }, { view: 'qualPrep', qp_view: 'overview' }, { view: 'safetyHealth', sh_sect: 'eyes' }, { view: 'safetyHealth', sh_sect: 'mental' }, { view: 'maineEcosystem', me_sect: 'unions' },
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ view: 'consumables', cons_mode: 'scenarios', cons_sc_idx: i, cons_sc_score: 0, cons_sc_picked: null }))];
  const MINE = '[data-weld-crew],[data-weld-qual-art],[data-weld-helmet],[data-weld-screen],[data-weld-mind],[data-weld-trade],[data-weld-cons-job]';

  it('names or hides every drawing, in every theme, with no broken numbers', () => {
    for (const ctx of [{}, { isDark: true }, { isContrast: true }]) for (const view of VIEWS) {
      const arts = all(page(view, ctx), MINE);
      expect(arts.length, JSON.stringify(view)).toBeGreaterThan(0);
      for (const art of arts) {
        expect(art.outerHTML).not.toMatch(/NaN|undefined|Infinity/);
        if (art.getAttribute('role') === 'img') expect(art.getAttribute('aria-label').length).toBeGreaterThan(20); else expect(art.getAttribute('aria-hidden')).toBe('true');
      }
    }
  });

  it('uses only strong colours in the contrast theme, and never draws black lines on black', () => {
    for (const view of VIEWS) for (const art of all(page(view, { isContrast: true }), MINE)) for (const part of all(art, '*')) {
      const fill = part.getAttribute('fill'), stroke = part.getAttribute('stroke');
      for (const colour of [fill, stroke].filter(Boolean)) expect(STRONG.has(colour), JSON.stringify(view) + colour).toBe(true);
      if (part.tagName === 'line') expect(stroke, JSON.stringify(view)).not.toBe('#000000');
    }
    const bars = all(page({ view: 'maineEcosystem', me_sect: 'training' }, { isContrast: true }), '[data-weld-train-bar]').map((bar) => bar.style.background);
    expect(new Set(bars).size).toBe(3);
    // White and black fills are both repainted black by the contrast page rules.
    bars.forEach((colour) => expect(colour).not.toMatch(/255, 255, 255|0, 0, 0/));
  });

  it('keeps card numbers round where phones drop min-width', () => {
    const badge = page({ view: 'maineEcosystem', me_sect: 'training' }).querySelector('[data-weld-card-number]');
    expect(badge.style.width).toBe('24px');
    expect(badge.style.height).toBe('24px');
  });
});

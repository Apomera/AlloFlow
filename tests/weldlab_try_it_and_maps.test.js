// Third pass on "show it, don't tell it": the health, consumables, pay and Maine tabs were
// lists of paragraphs. Every new drawing is checked against the words it sits beside,
// because a picture that disagrees with its own caption is worse than no picture.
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
const follows = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
const fresh = () => { localStorage.clear(); delete window.__alloflowWeldLab; resetStemLab(); loadTool(SRC, 'weldLab'); };

describe('WeldLab fume lab', () => {
  beforeEach(freshTool);
  afterEach(unmountState);
  const FUME = { view: 'safetyHealth', sh_sect: 'fume' };

  it('keeps the ring broken for every choice that leaves fume in the air the welder breathes', async () => {
    await mountState(FUME);
    const ring = () => all(node('[data-weld-fume-art]'), 'circle').find((c) => c.getAttribute('r') === '40');
    const seen = {};
    for (const button of all(host(), '[data-fume-control]')) {
      await click(button);
      const id = button.dataset.fumeControl, art = node('[data-weld-fume-art]');
      expect(art.dataset.weldFumeArt).toBe(id);
      expect(button.getAttribute('aria-pressed')).toBe('true');
      expect(all(host(), '[data-fume-control][aria-pressed="true"]')).toHaveLength(1);
      expect(art.getAttribute('aria-label')).toContain(node('[data-fume-reading]').textContent);
      seen[id] = !ring().hasAttribute('stroke-dasharray');
    }
    expect(seen).toEqual({ none: false, fan: false, table: true, gun: true, hood: true, papr: true });
  });

  it('does not let the air-fed helmet pass as a fix for the room', async () => {
    await mountState(FUME);
    await click(node('[data-fume-control="papr"]'));
    expect(node('[data-weld-fume-art]').dataset.air).toBe('filtered');
    expect(node('[data-fume-reading]').textContent).toContain('people around you are not protected');
  });

  it('shows, for each metal, the same facts as the full list and the body parts they name', async () => {
    await mountState(FUME);
    const rows = all(node('[data-weld-fume-all]'), 'summary ~ div > div');
    const buttons = all(host(), '[data-fume-metal]');
    expect(buttons).toHaveLength(7); expect(rows).toHaveLength(7);
    const says = { lungs: /lung|respirat|pulmon|asthma|chronic beryllium|pneumon/i, nerves: /neuro/i, skin: /dermatitis|skin/i, blood: /blood/i, body: /fever/i };
    for (const button of buttons) {
      await click(button);
      const i = Number(button.dataset.fumeMetal), card = node('[data-fume-metal-card]');
      const risk = card.lastElementChild.textContent;
      expect(rows[i].textContent, 'metal ' + i).toContain(risk);
      const hits = node('[data-weld-body-art]').dataset.weldBodyArt.split(' ');
      hits.forEach((part) => expect(risk + card.textContent, 'metal ' + i + ' ' + part).toMatch(says[part]));
    }
  });
});

describe('WeldLab numbered scenes', () => {
  beforeEach(fresh);
  it.each([['safetyHealth', { sh_sect: 'burns' }, 'burns', 6], ['consumables', { cons_sect: 'storage' }, 'storage', 6], ['inspection', { insp_sect: 'exam' }, 'cwiExam', 3]])(
    '%s %j: the %s picture explains every number on it', (view, extra, id, count) => {
      const pic = page({ view, ...extra }).querySelector('[data-weld-big-picture="' + id + '"]');
      const badges = all(pic, '[data-weld-picture-badge]').map((b) => b.getAttribute('data-weld-picture-badge'));
      expect(badges).toHaveLength(count);
      const parts = all(pic, 'ol [data-weld-picture-part]');
      expect(parts.map((p) => p.getAttribute('data-weld-picture-part'))).toEqual(badges);
      parts.forEach((p) => expect(p.textContent.length).toBeGreaterThan(20));
    });
});

describe('WeldLab health tabs', () => {
  beforeEach(fresh);

  it('puts the help numbers before anything else on the mental health tab', () => {
    const root = page({ view: 'safetyHealth', sh_sect: 'mental' });
    const help = root.querySelector('[data-weld-help-first]');
    expect(all(help, '[data-weld-help]').map((n) => n.dataset.weldHelp)).toEqual(['988', '1-800-662-4357', '211', 'EAP']);
    const topic = all(root, 'h4').find((n) => /Mental \+ emotional realities/.test(n.textContent));
    expect(follows(help, topic)).toBe(true);
    expect(root.textContent.split('no stigma needed')).toHaveLength(2); // moved, not repeated
  });

  it('draws every noise level from the number printed on its row', () => {
    const bars = all(page({ view: 'safetyHealth', sh_sect: 'noise' }), '[data-weld-noise-bar]');
    expect(bars.length).toBeGreaterThan(10);
    bars.forEach((bar) => {
      const [lo, hi] = bar.dataset.weldNoiseBar.split('-').map(Number), text = bar.parentElement.textContent;
      expect(text).toMatch(lo === hi ? new RegExp('(^|\\D)' + lo + ' dBA') : new RegExp(lo + '-' + hi + ' dBA'));
      const [fill, action, limit] = bar.children;
      expect(parseFloat(action.style.left)).toBeCloseTo((85 - 50) / 80 * 100, 3);
      expect(parseFloat(limit.style.left)).toBeCloseTo((90 - 50) / 80 * 100, 3);
      if (lo !== hi) expect(parseFloat(fill.style.left)).toBeCloseTo((lo - 50) / 80 * 100, 3);
    });
  });

  it('asks the 18 audit questions once in sight, with the plain checklist one click away', () => {
    const root = page({ view: 'safetyHealth', sh_mode: 'audit' });
    const list = root.querySelector('[data-weld-audit-list]');
    expect(list.tagName).toBe('DETAILS'); expect(list.hasAttribute('open')).toBe(false);
    expect(all(list, '[data-shop-checklist-item]')).toHaveLength(18);
    expect(all(root, '[data-shop-checklist-item]')).toHaveLength(18);
  });

  it('gives every row of the locker card its own icon and keeps the words beside it', () => {
    const icons = all(page({ view: 'ppeSafety', ps_view: 'reference' }), '[data-weld-ref-icon]');
    expect(new Set(icons.map((n) => n.dataset.weldRefIcon)).size).toBe(9);
    icons.forEach((icon) => {
      expect(icon.innerHTML, icon.dataset.weldRefIcon).not.toBe('');
      expect(icon.parentElement.style.flexWrap).toBe('nowrap');
      expect(icon.nextElementSibling.style.minWidth).toBe('0px'); // the text column may shrink, the icon may not push it out
    });
  });
});

describe('WeldLab rods and wires', () => {
  beforeEach(fresh);

  it('draws each rod as deep, and in the positions, that its own card says', () => {
    const arts = all(page({ view: 'consumables', cons_sect: 'sticks' }), '[data-weld-rod-art]');
    expect(arts).toHaveLength(8);
    arts.forEach((art) => {
      const card = art.parentElement.parentElement.textContent, name = card.match(/E\d{4,5}(-\w+)?/)[0], crossed = all(art, 'rect[stroke-dasharray]').length;
      expect(crossed, name).toBe(/Flat \+ horizontal only/.test(card) ? 2 : 0);
      if (art.dataset.weldRodArt === 'deep') expect(card, name).toMatch(/deep-penetrat|Slightly less penetration than 6010/);
      if (name === 'E6013') { expect(art.dataset.weldRodArt).toBe('shallow'); expect(card).toMatch(/Less penetration|mild penetration/i); }
    });
  });

  it('labels a wire "no gas needed" only when its own card says it is self-shielded', () => {
    const arts = all(page({ view: 'consumables', cons_sect: 'mig_wires' }), '[data-weld-wire-art]');
    expect(arts).toHaveLength(13);
    const by = {};
    arts.forEach((art) => {
      const card = art.nextElementSibling, kind = art.dataset.weldWireArt, body = card.querySelector('p').textContent;
      (by[kind] = by[kind] || []).push(card.firstElementChild.textContent);
      expect(card.querySelector('[data-weld-wire-for]').dataset.weldWireFor).toBe(kind);
      expect(/self-shielded/i.test(body), card.textContent).toBe(kind === 'self');
      if (kind === 'stainless') expect(body).toMatch(/stainless/i);
      if (kind === 'aluminum') expect(body).toMatch(/aluminum/i);
    });
    expect(by.self).toEqual(['E70T-11', 'E71T-GS']); expect(by.gas).toEqual(['E70T-1', 'E71T-1']);
  });

  it('draws the four wire sizes to one scale', () => {
    const art = page({ view: 'consumables', cons_sect: 'mig_wires' }).querySelector('[data-weld-wire-sizes]');
    expect(all(art, 'circle').map((c) => Number(c.getAttribute('r')) * 2)).toEqual([24, 30, 35, 45]);
  });
});

describe('WeldLab Maine maps and pay', () => {
  beforeEach(fresh);

  it.each([['maineEcosystem', { me_sect: 'shipyards' }, 6], ['maineEcosystem', { me_sect: 'training' }, 5], ['maineEcosystem', { me_sect: 'employers' }, 8], ['careerPaths', { cp_view: 'employers' }, 6]])(
    '%s %j: each number on the map is the card that names that town', (view, extra, stops) => {
      const root = page({ view, ...extra }), map = root.querySelector('[data-weld-maine-map]');
      expect(Number(map.dataset.weldMaineMap)).toBe(stops);
      const pairs = all(map, '.weldlab-map-list > span').flatMap((s) => {
        const numbers = s.querySelector('strong').textContent; return numbers.split(', ').map((n) => [Number(n), s.textContent.slice(numbers.length).trim()]);
      });
      const cards = all(root, '[data-weld-card-number]').map((n) => n.closest('.rounded-xl, .rounded-2xl').textContent);
      const plain = view === 'maineEcosystem' && extra.me_sect === 'training' ? all(root, '.bg-purple-50').map((n) => n.textContent) : cards;
      pairs.forEach(([n, town]) => {
        const card = plain[n - 1]; expect(card, town).toBeTruthy();
        expect(card.includes(town) || (town === 'Bath' && /BIW|Bath/.test(card)), n + ' ' + town + ' | ' + card.slice(0, 120)).toBe(true);
      });
      // Phone view swaps the names on the map for this list, so both must hold the same towns.
      expect(all(map, '.weldlab-map-name text').map((t) => t.textContent).sort()).toEqual(all(map, '.weldlab-map-list > span').map((s) => s.textContent.replace(/^[\d, ]+/, '')).sort());
    });

  it('puts every pin inside the drawing and no two labels in the same place', () => {
    for (const me_sect of ['shipyards', 'training', 'employers']) {
      const map = page({ view: 'maineEcosystem', me_sect }).querySelector('[data-weld-maine-map]');
      const ys = { start: [], end: [] };
      all(map, '.weldlab-map-name text').forEach((t) => ys[t.getAttribute('text-anchor')].push(Number(t.getAttribute('y'))));
      Object.values(ys).forEach((list) => { list.sort((a, b) => a - b).forEach((y, i) => { expect(y).toBeGreaterThan(14); expect(y).toBeLessThan(408); if (i) expect(y - list[i - 1]).toBeGreaterThanOrEqual(20); }); });
    }
  });

  it.each([[{ view: 'maineEcosystem', me_sect: 'shipyards' }, 'hour', 8], [{ view: 'maineEcosystem', me_sect: 'unions' }, 'hour', 5], [{ view: 'pipeWelding', pipe_sect: 'specialty' }, 'year', 6], [{ view: 'robotic', rob_sect: 'careers' }, 'year', 6]])(
    '%j: every pay bar shows the pay printed on its card', (state, scale, count) => {
      const root = page(state), bars = all(root, '[data-weld-wage-bar]');
      expect(bars).toHaveLength(count);
      expect(root.querySelector('[data-weld-wage-key="' + scale + '"]')).toBeTruthy();
      bars.forEach((bar) => {
        const [, lo, hi, k] = bar.parentElement.textContent.match(/\$(\d+)\s*[-–]\s*(\d+)(K?)/), f = scale === 'year' && !k ? 2.08 : 1, max = scale === 'year' ? 200 : 60;
        expect(bar.dataset.weldWageBar).toBe(scale);
        expect(Number(bar.dataset.lo)).toBe(Math.round(lo * f)); expect(Number(bar.dataset.hi)).toBe(Math.round(hi * f));
        const fill = bar.firstElementChild.firstElementChild;
        expect(Math.abs(parseFloat(fill.style.left) - lo * f / max * 100)).toBeLessThan(0.1);
        expect(parseFloat(fill.style.left) + parseFloat(fill.style.width)).toBeLessThanOrEqual(100.1);
      });
    });
});

describe('WeldLab shop budget', () => {
  beforeEach(freshTool);
  afterEach(unmountState);
  const budget = () => node('[data-weld-shop-budget]');
  const answer = () => node('[data-shop-answer]').textContent;

  it('divides what you buy by what you charge, and rounds up to a whole hour', async () => {
    await mountState({ view: 'maineEcosystem', me_sect: 'startup' });
    expect(budget().dataset).toMatchObject({ weldShopBudget: '2425', hours: '33' });
    expect(answer()).toBe('$2,425 ÷ $75 an hour = 33 billed hours');
    await change(node('#weld-shop-rate'), '95');
    expect(budget().dataset.hours).toBe('26');
    await click(node('[data-shop-item="tig"]'));
    expect(budget().dataset).toMatchObject({ weldShopBudget: '4925', hours: '52' });
  });

  it('takes the used discount off machines only, never off insurance or filing', async () => {
    await mountState({ view: 'maineEcosystem', me_sect: 'startup' });
    await click(node('[data-shop-used]'));
    expect(budget().dataset.weldShopBudget).toBe(String(1350 * 0.6 + 900 + 175));
  });

  it('asks for a choice instead of showing zero hours when nothing is picked', async () => {
    await mountState({ view: 'maineEcosystem', me_sect: 'startup' });
    for (const id of ['mig', 'ins', 'llc']) await click(node('[data-shop-item="' + id + '"]'));
    expect(answer()).toBe('Pick at least one thing to buy.');
    expect(node('[data-shop-bar]').children[0].children).toHaveLength(0);
  });
});

describe('WeldLab underwater drawings', () => {
  beforeEach(fresh);

  it('places each job at the depth its own card gives, and does not mark where wet welding stops', () => {
    const root = page({ view: 'underwater', uw_view: 'decide' });
    const figure = root.querySelector('[data-weld-dive-figure]'), art = figure.querySelector('[data-weld-dive-jobs]');
    const ends = all(art, 'circle[r="5"]').map((c) => Number(c.getAttribute('cy')));
    expect(ends).toHaveLength(4);
    const feet = ends.map((y) => Math.round((y - 44) / 0.66)), said = [8, 300, 40, 50];
    feet.forEach((ft, i) => expect(Math.abs(ft - said[i])).toBeLessThanOrEqual(5));
    const cards = root.textContent.slice(root.textContent.indexOf('How deep is each job?'));
    said.forEach((ft) => expect(cards).toMatch(new RegExp('\\b' + ft + '[ -]?(ft|feet|foot)')));
    expect(figure.textContent + art.getAttribute('aria-label')).not.toMatch(/wet|dry|habitat|limit|hyperbaric/i);
  });

  it('numbers the stairs like the list under them and repeats its pay', () => {
    const root = page({ view: 'underwater', uw_view: 'career' });
    const stairs = root.querySelector('[data-weld-dive-stairs]'), list = [...stairs.closest('.weldlab-picture').nextElementSibling.children];
    const words = all(stairs, 'text').map((t) => t.textContent);
    expect(words.filter((w) => /^\d$/.test(w))).toEqual(['1', '2', '3', '4', '5', '6']);
    expect(list).toHaveLength(6);
    expect(follows(stairs, list[0])).toBe(true);
    [['$45–60K', 3], ['$70–100K', 4]].forEach(([pay, i]) => { expect(words).toContain(pay); expect(list[i].textContent).toContain(pay.replace('–', '-')); });
    expect(words).toContain('$150K+'); expect(list[5].textContent).toContain('$150-250K+');
  });
});

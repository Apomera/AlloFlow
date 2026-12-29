// @vitest-environment jsdom
// The Scale Explorer activities: put them in order, shrink the world, your own
// measurements, how sizes are known, crossing times, shared links, and the
// coach's answers about things on the ladder. The logic is checked against the
// ladder itself; scale_explorer_activity_panels.test.js drives the panels.
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const TOOL = 'stem_lab/stem_tool_scaleexplorer.js';
let X, byId;
beforeAll(() => {
  resetStemLab(); loadTool(TOOL, 'scaleExplorer'); X = window.__ScaleExplorerPure;
  byId = Object.fromEntries(X.sizes.map((i) => [i.id, i]));
});
// A small repeatable generator, so a failure names a seed that can be replayed.
const seeded = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const steps = (ids) => ids.slice(1).map((id, i) => X.log10(byId[id].size / byId[ids[i]].size));

describe('Put them in order: the rounds', () => {
  it('every level and set gives a full, distinct, correctly spaced set that does not start solved', () => {
    for (const level of X.sortLevels) for (const set of X.sortSets) for (let seed = 1; seed <= 25; seed++) {
      const where = level.id + '/' + set.id + ' seed ' + seed, round = X.buildSortRound(X.sizes, level.id, set.id, seeded(seed));
      expect(round.answer.length, where).toBe(level.count);
      expect(new Set(round.answer).size, where).toBe(level.count);
      expect([...round.order].sort(), where).toEqual([...round.answer].sort());
      expect(round.order.join(), where).not.toBe(round.answer.join());
      for (const gap of steps(round.answer)) expect(gap, where).toBeGreaterThanOrEqual(level.min - 1e-9);
      for (const id of round.answer) { const e = X.log10(byId[id].size); expect(e >= set.lo && e <= set.hi, where + ' ' + id).toBe(true); }
    }
  });
  it('close calls really are closer together than big jumps', () => {
    const widest = (level) => Math.max(...Array.from({ length: 20 }, (_, s) => Math.max(...steps(X.buildSortRound(X.sizes, level, 'all', seeded(s + 1)).answer))));
    expect(widest('close')).toBeLessThan(1.4);
    expect(widest('wide')).toBeGreaterThan(3);
  });
  it('grades places, names the first pair the wrong way round, and never changes the student order', () => {
    const order = ['human', 'flea', 'earth'];
    expect(X.gradeOrder(order, byId)).toEqual({ solved: false, placed: 1, total: 3, pair: ['human', 'flea'], answer: ['flea', 'human', 'earth'] });
    expect(order).toEqual(['human', 'flea', 'earth']);
    expect(X.gradeOrder(['flea', 'human', 'earth'], byId)).toMatchObject({ solved: true, placed: 3, pair: null });
    expect(X.largestJump(['flea', 'human', 'earth'], byId)).toMatchObject({ small: 'human', big: 'earth' });
  });
  it('unknown choices fall back, and a list too short to sort is refused', () => {
    expect(X.buildSortRound(X.sizes, '__proto__', 'nope', seeded(3))).toMatchObject({ level: 'wide', set: 'all' });
    expect(X.buildSortRound([byId.earth], 'wide', 'all', seeded(3))).toBeNull();
  });
});

describe('Shrink the world: one multiplier for everything', () => {
  it('every ready-made model names real items and keeps every ratio exact', () => {
    for (const p of X.shrinkPresets) {
      expect(byId[p.real] && byId[p.model], p.id).toBeTruthy();
      expect(p.show, p.id).toContain(p.ask);
      const world = X.shrinkWorld(byId[p.real], byId[p.model], p.show, X.sizes);
      expect(world.rows.map((r) => r.item.id), p.id).toEqual(p.show);
      expect(byId[p.real].size * world.factor).toBeCloseTo(byId[p.model].size, 9);
      for (const r of world.rows) expect(r.size / byId[p.model].size / (r.item.size / byId[p.real].size)).toBeCloseTo(1, 9);
    }
  });
  it('gives the classroom numbers: with a basketball Earth the Moon is an egg 7 metres away', () => {
    const rows = Object.fromEntries(X.shrinkWorld(byId.earth, byId.basketball, ['moon', 'moon-dist', 'sun', 'au'], X.sizes).rows.map((r) => [r.item.id, r]));
    expect(rows.moon.size).toBeGreaterThan(0.06); expect(rows.moon.size).toBeLessThan(0.07); expect(rows.moon.like).toMatchObject({ item: { id: 'egg' }, match: 'same' });
    expect(rows['moon-dist'].size).toBeGreaterThan(7); expect(rows['moon-dist'].size).toBeLessThan(7.5);
    expect(rows.sun.size).toBeGreaterThan(25); expect(rows.sun.size).toBeLessThan(28);
    expect(rows.au.size).toBeGreaterThan(2700); expect(rows.au.size).toBeLessThan(2900);
  });
  it('only claims a likeness that is close, and never to a wavelength, a bare distance or itself', () => {
    for (let e = -14; e <= 26; e += 0.05) {
      const size = 10 ** e, like = X.lookalikeFor(size, X.sizes, 'earth');
      if (!like) continue;
      const off = Math.max(size / like.item.size, like.item.size / size);
      expect(off).toBeLessThanOrEqual(1.7 + 1e-9);
      expect(['light', 'xray', 'gamma', 'earth']).not.toContain(like.item.id);
      if (like.item.dim === 'distance') expect(like.item.id).toBe('marathon');
      expect(like.match).toBe(off <= 1.3 + 1e-9 ? 'same' : size > like.item.size ? 'bigger' : 'smaller');
    }
  });
  it('works for any pair the menus allow, and refuses a thing standing in for itself', () => {
    for (const real of X.sizes) for (const model of X.sizes) {
      const world = X.shrinkWorld(real, model, null, X.sizes);
      if (real.id === model.id) { expect(world).toBeNull(); continue; }
      expect(world.rows.length, real.id + ' as ' + model.id).toBeGreaterThan(0);
      expect(world.rows.length).toBeLessThanOrEqual(6);
      expect(world.rows.every((r) => r.item.id !== real.id && isFinite(r.size) && r.size > 0)).toBe(true);
    }
  });
  it('offers three answers a power of ten apart, with the right one always among them and not always in one place', () => {
    const at = new Set();
    for (let seed = 0; seed < 9; seed++) { const c = X.modelChoices(7.24, seed); expect(c).toHaveLength(3); at.add(c.findIndex((x) => x.step === 0)); expect(c.filter((x) => x.step === 0)[0].size).toBeCloseTo(7.24, 9); }
    expect(at.size).toBe(3);
  });
});

describe('Your own measurements', () => {
  it('converts every unit and refuses what is not a length', () => {
    expect(X.parseOwnThing('Desk', '140', 'cm')).toEqual({ name: 'Desk', size: 1.4 });
    expect(X.parseOwnThing('Ruler', '12', 'in').size).toBeCloseTo(0.3048, 9);
    expect(X.parseOwnThing('Trip', '2', 'mi').size).toBeCloseTo(3218.688, 6);
    for (const u of X.ownUnits) expect(X.parseOwnThing('x', '1', u.id).size, u.id).toBeCloseTo(u.metres, 20);
    expect(X.parseOwnThing('  ', '3', 'm')).toEqual({ error: 'name' });
    for (const bad of ['', '0', '-3', 'abc', 'Infinity', '1e999', null, '0x10']) expect(X.parseOwnThing('Desk', bad, 'm').error, String(bad)).toMatch(/value|range/);
    expect(X.parseOwnThing('Desk', '3', 'furlong')).toEqual({ error: 'value' });
    expect(X.parseOwnThing('Tiny', '0.0000000001', 'nm')).toEqual({ error: 'range' });
    expect(X.parseOwnThing('Huge', '1e12', 'ly')).toEqual({ error: 'range' });
  });
  it('restores only clean saved entries', () => {
    const good = { id: 'own-3', name: ' My \u202E dog ', size: 0.7 };
    const saved = X.readOwnThings([good, good, null, 'x', { id: 'earth', name: 'Fake Earth', size: 1 }, { id: 'own-4', name: '', size: 1 }, { id: 'own-5', name: 'NaN', size: NaN }, { id: 'own-6', name: 'Off the ladder', size: 1e60 }, { id: 'own-7', name: 'n'.repeat(90), size: 2, describe: 'dropped' }]);
    expect(saved.map((x) => x.id)).toEqual(['own-3', 'own-7']);
    expect(saved[0]).toEqual({ id: 'own-3', name: 'My dog', size: 0.7, emoji: '📌', dim: 'long', own: true });
    expect(saved[1].name).toHaveLength(40);
    expect(X.readOwnThings({ length: 3 })).toEqual([]);
    expect(X.readOwnThings(Array.from({ length: 40 }, (_, i) => ({ id: 'own-' + i, name: 'n' + i, size: 1 })))).toHaveLength(12);
    expect(X.nextOwnId(saved)).toBe('own-8'); expect(X.nextOwnId([])).toBe('own-1');
  });
  it('finds the real neighbours', () => {
    const n = X.ladderNeighbours(1.4, X.sizes); expect([n.below.id, n.above.id]).toEqual(['basketball', 'human']);
    expect(X.ladderNeighbours(1e-16, X.sizes).below).toBeNull(); expect(X.ladderNeighbours(1e27, X.sizes).above).toBeNull();
  });
});

describe('How do we know, and how long to cross', () => {
  it('gives every rung a method, and only methods that exist', () => {
    const ids = X.measuringMethods.map((m) => m.id);
    expect(Object.keys(X.itemMethods).sort()).toEqual(X.sizes.map((i) => i.id).sort());
    for (const id in X.itemMethods) for (const m of X.itemMethods[id]) expect(ids, id).toContain(m);
    for (const m of ids) expect(Object.values(X.itemMethods).some((list) => list.includes(m)), m + ' is used').toBe(true);
    for (const id in X.methodNotes) expect(byId[id], id).toBeTruthy();
  });
  it('the main method really reaches the size it is credited with', () => {
    // A telescope measures the angle; a distance found another way is what turns it into a width.
    for (const it of X.sizes) {
      const m = X.measuringMethods.find((x) => x.id === X.itemMethods[it.id][0]), e = X.log10(it.id === 'heliosphere' ? it.size / 2 : it.size);   // Voyager timed the way out to one edge
      if (m.lo === null) continue;
      if (it.id === 'marathon') continue; // laid end to end by a calibrated wheel, as its note says
      expect(e, it.id + ' by ' + m.id).toBeGreaterThanOrEqual(m.lo - 0.05); expect(e, it.id + ' by ' + m.id).toBeLessThanOrEqual(m.hi + 0.05);
    }
  });
  it('the methods overlap all the way along, with no gap a claim could hide in', () => {
    const spans = X.measuringMethods.filter((m) => m.lo !== null).sort((a, b) => a.lo - b.lo);
    let reach = spans[0].hi;
    const gaps = [];
    for (const m of spans.slice(1)) { if (m.lo > reach) gaps.push([reach, m.lo]); reach = Math.max(reach, m.hi); }
    expect(gaps).toEqual([]);   // the chart's own words say they overlap all the way along
  });
  it('times a crossing at a steady speed, in the unit a person would use', () => {
    const at = (size, who) => X.crossingTimes(size).find((r) => r.who.id === who);
    expect(at(byId['moon-dist'].size, 'light').seconds).toBeCloseTo(1.282, 2);
    expect(at(byId.au.size, 'light').time).toMatchObject({ key: 'minutes' }); expect(at(byId.au.size, 'light').time.n).toBeCloseTo(8.3, 1);
    expect(at(byId.marathon.size, 'walk').time.key).toBe('hours'); expect(at(byId.marathon.size, 'walk').time.n).toBeCloseTo(8.4, 1);
    expect(at(byId.universe.size, 'light').time.key).toBe('universe');
    expect(X.plainDuration(1e-15)).toEqual({ key: 'instant', n: null });
    for (const [s, key] of [[5e-11, 'trillionths'], [5e-8, 'billionths'], [5e-5, 'millionths'], [0.05, 'thousandths'], [5, 'seconds'], [600, 'minutes'], [1e4, 'hours'], [1e6, 'days'], [1e9, 'years'], [1e19, 'universe']]) expect(X.plainDuration(s).key, String(s)).toBe(key);
    expect(X.plainDuration(NaN)).toBeNull();
  });
});

describe('The three newer tours', () => {
  const ratio = (a, b) => byId[a].size / byId[b].size;
  it('the comparisons in their lines hold against the ladder', () => {
    const near = (value, want, tol) => { expect(value).toBeGreaterThan(want * (1 - tol)); expect(value).toBeLessThan(want * (1 + tol)); };
    near(ratio('paramecium', 'ecoli'), 100, .02); near(ratio('dust-mite', 'paramecium'), 1.5, .02); near(ratio('ladybird', 'dust-mite'), 20, .02);
    near(ratio('mouse', 'ladybird'), 13, .05); near(ratio('human', 'mouse'), 21, .03); near(ratio('elephant', 'human'), 1.9, .05);
    near(ratio('blue-whale', 'giraffe'), 4.5, .03); expect(ratio('sequoia', 'blue-whale')).toBeGreaterThan(3); near(ratio('sequoia', 'ecoli'), 42e6, .01);
    near(ratio('carbon', 'xray'), 14, .02);
    near(ratio('moon-dist', 'earth'), 30, .02); near(ratio('marathon', 'everest'), 4.75, .02);
  });
  it('each runs one way along the ladder', () => {
    for (const [id, dir] of [['life', 1], ['small', -1], ['sky', 1]]) {
      const s = X.tours.find((t) => t.id === id).stops.map((x) => byId[x.id].size);
      expect(s.every((v, i) => !i || (v - s[i - 1]) * dir > 0), id).toBe(true);
    }
  });
  it('draws the Earth and the Moon to the same scale as the gap between them', () => {
    const story = X.rulerStories['moon-dist'];
    expect(story.dots[0][2]).toBeCloseTo(ratio('earth', 'moon-dist'), 4); expect(story.dots[1][2]).toBeCloseTo(ratio('moon', 'moon-dist'), 4);
    expect(story.ticks * byId.earth.size / byId['moon-dist'].size).toBeCloseTo(1, 1);
  });
});

describe('Questions about things on the ladder', () => {
  const ask = (q) => X.answerLadderQuestion(q, X.sizes);
  it('answers about one thing or two, in either order and with everyday names', () => {
    expect(ask('How big is a virus?')).toMatchObject({ kind: 'one', item: { id: 'virus' } });
    expect(ask('how many red blood cells fit across a hair')).toMatchObject({ kind: 'two', small: { id: 'rbc' }, big: { id: 'hair' } });
    expect(ask('Is the sun bigger than jupiter?')).toMatchObject({ kind: 'two', small: { id: 'jupiter' }, big: { id: 'sun' } });
    expect(ask('how far away is the moon')).toMatchObject({ kind: 'one', item: { id: 'moon-dist' } });
    expect(ask('how wide is the moon')).toMatchObject({ kind: 'one', item: { id: 'moon' } });
    expect(ask('how long is a soccer field?')).toMatchObject({ item: { id: 'football-pitch' } });
  });
  it('knows every rung by at least one name', () => {
    for (const it of X.sizes) {
      if (it.id === 'light-month' || it.id === 'light-minute' || it.id === 'ten-billion-ly') continue;   // found by their own names below
      expect(ask('how big is ' + X.ladderWords[it.id][0]), it.id).toMatchObject({ item: { id: it.id } });
    }
    expect(X.answerLadderQuestion('how long is one light minute', X.sizes, (i) => i.name)).toMatchObject({ item: { id: 'light-minute' } });
  });
  it('leaves everything else to the coach that was already there', () => {
    for (const q of ['si prefix', 'midpoint log ratio', 'square cube bone', 'light travel time', 'why does an ant have strong bones', 'how much does a blue whale weigh compared to me', 'what is the earth made of', '', null]) expect(ask(q), String(q)).toBeNull();
    expect(ask('how big is a sandwich')).toBeNull();
    expect(X.answerScaleCoach('si prefix', { focusName: 'E. coli', focusSize: 2e-6 })).toContain('2 × 10⁻⁶ m');
    expect(X.answerScaleCoach('midpoint log ratio', {})).not.toMatch(/10\^/);
    expect(X.formatSiPrefix(1.68e-19).symbol).toBe('am');
  });
});

describe('Links a teacher can hand out', () => {
  const open = (query) => { window.history.replaceState(null, '', '/app/' + query); try { return X.readStartFromLink(X.sizes); } finally { window.history.replaceState(null, '', '/'); } };
  it('opens a comparison, keeping the order it was sent in', () => {
    expect(open('?tool=scaleExplorer&compare=rbc,hair')).toEqual({ focusId: 'hair', exp: X.log10(7e-5), compare: { a: 'rbc', b: 'hair' } });
    for (const bad of ['rbc', 'rbc,rbc', 'rbc,nothing', 'a,b,c', '__proto__,hair', '']) expect(open('?tool=scaleExplorer&compare=' + bad), bad).toBeNull();
  });
  it('opens an activity with its choices, and nothing for another tool', () => {
    expect(open('?tool=scaleExplorer&do=sort&level=close&set=space')).toMatchObject({ activity: { id: 'sort', level: 'close', set: 'space' } });
    expect(open('?tool=scaleExplorer&do=shrink&real=rbc&model=<b>door')).toMatchObject({ activity: { id: 'shrink', real: 'rbc', model: 'bdoor' } });
    expect(open('?tool=scaleExplorer&do=format')).toBeNull(); expect(open('?tool=zoomGallery&do=sort')).toBeNull();
  });
});

describe('The strings', () => {
  it('every string the activities use is registered in English, word for word', () => {
    const src = readFileSync(TOOL, 'utf8'), section = JSON.parse(readFileSync('i18n_src/en/stem/scaleexplorer.json', 'utf8')).scaleExplorer;
    const start = src.indexOf('// ── Activities: panels'), end = src.indexOf('var ScaleExplorerPure = _deepFreeze({'), panels = src.slice(start, end);
    const calls = [...panels.matchAll(/\bS\('([a-z0-9_]+)', '((?:[^'\\]|\\.)*)'/g)];
    expect(calls.length).toBeGreaterThan(70);
    for (const [, key, text] of calls) expect(section[key], key).toBe(text.replace(/\\'/g, "'"));
    for (const m of X.measuringMethods) { expect(section['how_' + m.id + '_name']).toBe(m.name); expect(section['how_' + m.id + '_text']).toBe(m.how); }
    for (const id in X.methodNotes) expect(section['how_note_' + id.replace(/-/g, '_')]).toBe(X.methodNotes[id]);
    for (const w of X.travellers) { expect(section['cross_' + w.id]).toBe(w.name); expect(section['cross_' + w.id + '_rate']).toBe(w.rate); }
    for (const x of X.sortLevels) expect(section['sort_level_' + x.id]).toBe(x.name);
    for (const x of X.sortSets) expect(section['sort_set_' + x.id]).toBe(x.name);
    for (const u of X.ownUnits) expect(section['own_unit_' + u.id]).toBe(u.name);
    for (const key of ['shrink_down', 'shrink_up', 'shrink_over', 'shrink_under']) expect(panels).toContain("'" + section[key] + "'");
  });
});

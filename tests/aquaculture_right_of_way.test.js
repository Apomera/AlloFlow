// Right of Way: the encounters must be fair to judge, agree with the Navigation Rules, and keep the learner's work.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, createLab, saved } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
let R;
beforeAll(async () => { R = (await lab.mount('rightofway')).rightOfWay; lab.unmount(); });
afterEach(() => { vi.useRealTimers(); lab.unmount(); });
const MOVES = ['hold', 'starboard', 'port', 'slow'];
const COUNT = 720;
const turn = (angle) => ((angle + 180) % 360 + 360) % 360 - 180;
const start = (at, extra = {}) => ({ rightOfWay: { at, looks: 2, ...extra } });
const choose = (name, value) => lab.click(lab.host.querySelector(`input[name="${name}"][value="${value}"]`));

// Works out the rule from what a skipper can see: positions, headings, the other boat's type. It never reads `kind`.
function ruleFromTheWater(encounter) {
  const run = R.run(encounter, [], 12), first = run.track[0];
  const toHer = Math.atan2(first.her.x - first.me.x, first.her.y - first.me.y) * 180 / Math.PI;
  const bearing = turn(toHer), aspect = turn(toHer + 180 - encounter.heading);
  if (encounter.type === 'unseen') return ['fog', 'slow'];
  const steady = [0, 1, 2].map((minute) => run.track[minute * 20]).map((item) => turn(Math.atan2(item.her.x - item.me.x, item.her.y - item.me.y) * 180 / Math.PI));
  if (Math.abs(turn(steady[2] - steady[0])) > 5) return ['none', 'stay'];
  if (encounter.speed > 0 && Math.abs(aspect) > 112.5) return ['overtaking', 'give'];
  if (Math.abs(bearing) > 112.5) return ['overtaking', 'stay'];
  if (encounter.type !== 'motor') return ['type', 'give'];
  if (Math.abs(turn(encounter.heading - 180)) < 6 && Math.abs(bearing) < 6) return ['headon', 'starboard'];
  return ['crossing', bearing > 0 ? 'give' : 'stay'];
}

describe('Right of Way encounters', () => {
  it('names the rule and the boat that keeps clear exactly as the geometry says', () => {
    const seen = new Set();
    for (let number = 0; number < COUNT; number++) {
      const encounter = R.encounter(number), [rule, duty] = ruleFromTheWater(encounter);
      seen.add(encounter.kind);
      expect(encounter.rule, `encounter ${number} ${encounter.kind}`).toBe(rule);
      const right = MOVES.filter((move) => R.right(encounter, move, R.run(encounter, [{ at: 1, act: move }])));
      if (duty === 'stay') expect(right, encounter.kind).toEqual(['hold']);
      else if (duty === 'starboard') expect(right).toEqual(['starboard']);
      else if (duty === 'slow') expect(right).toEqual(['slow']);
      else { expect(right, encounter.kind).not.toContain('hold'); expect(right).toContain('slow'); expect(right.length).toBeGreaterThan(1); }
    }
    expect(seen.size).toBe(12);
  });

  it('shows evidence that can be judged: steady bearings on a collision course, moving ones when clear', () => {
    for (let number = 0; number < COUNT; number++) {
      const encounter = R.encounter(number);
      if (encounter.kind === 'fog') continue;
      const looks = [0, 1, 2].map((minute) => R.sighting(encounter, minute, []));
      const change = Math.abs(turn(looks[2].bearing - looks[0].bearing));
      if (encounter.kind === 'clear') expect(change).toBeGreaterThanOrEqual(9); else expect(change).toBeLessThanOrEqual(2);
      expect(looks[2].distance).toBeLessThan(looks[0].distance);
      looks.forEach((look) => expect(Math.abs(look.bearing)).toBeLessThanOrEqual(180));
    }
  });

  it('lets a right action really clear the other boat, and shows what waiting too long does', () => {
    for (let number = 0; number < COUNT; number++) {
      const encounter = R.encounter(number);
      for (const at of encounter.kind === 'fog' ? [0] : [1, 2]) for (const move of MOVES) {
        const run = R.run(encounter, [{ at, act: move }]);
        if (R.right(encounter, move, run) && encounter.kind !== 'late') expect(run.closest, `${number} ${encounter.kind} ${move}`).toBeGreaterThanOrEqual(.1);
        if (move === 'hold' && ['crossGive', 'overtaking', 'sail', 'fishing', 'working', 'late'].includes(encounter.kind)) expect(run.closest).toBeLessThan(.02);
        if (encounter.kind === 'late') {
          const second = R.run(encounter, [{ at, act: 'hold' }, { at: 4, act: move, hard: true }]).closest;
          if (move === 'starboard' || move === 'slow') expect(second).toBeGreaterThanOrEqual(.1);
          if (move === 'hold') expect(second).toBeLessThan(.02);
        }
      }
    }
  });
});

describe('Right of Way page', () => {
  it('asks for a second bearing before it lets the learner act, then explains all three answers', async () => {
    await lab.mount('rightofway');
    await choose('aq-row-risk', 'yes'); await choose('aq-row-rule', 'crossing'); await choose('aq-row-act', 'hold');
    expect(lab.host.querySelector('.aq-row-play').disabled).toBe(true);
    expect(lab.host.textContent).toContain('One bearing cannot show a risk.');
    await lab.click(lab.host.querySelector('.aq-row-look'));
    await lab.click(lab.host.querySelector('.aq-row-play'));
    expect(lab.host.textContent).toContain('You held on, but keeping clear was your job. Closest distance: 0.00 nautical miles.');
    expect(lab.host.textContent).toContain('the other boat is on your starboard side');
    expect(saved().rightOfWay.log).toEqual([{ n: 0, r: 1, u: 1, a: 0 }]);
  });

  it('counts only the first answer to an encounter', async () => {
    await lab.mount('rightofway', start(0, { risk: 'yes', rule: 'crossing', act: 'starboard', log: [{ n: 0, r: 1, u: 1, a: 0 }] }));
    await lab.click(lab.host.querySelector('.aq-row-play'));
    expect(lab.host.textContent).toContain('Well handled');
    expect(saved().rightOfWay.log).toEqual([{ n: 0, r: 1, u: 1, a: 0 }]);
  });

  it('gives the stand-on boat a second decision when the other boat does not turn', async () => {
    await lab.mount('rightofway', start(8, { risk: 'yes', rule: 'crossing', act: 'hold' }));
    await lab.click(lab.host.querySelector('.aq-row-play'));
    expect(lab.host.textContent).toContain('The other boat has not turned');
    expect(saved().rightOfWay.log).toEqual([]);
    await lab.click(lab.host.querySelector('[data-act="port"]'));
    expect(lab.host.textContent).toContain('do not turn to port for a boat on your port side');
    expect(saved().rightOfWay.log).toEqual([{ n: 8, r: 1, u: 1, a: 0 }]);
  });

  it('moves the keyboard on to the questions when the last bearing is taken', async () => {
    await lab.mount('rightofway');
    await lab.click(lab.host.querySelector('.aq-row-look')); await lab.click(lab.host.querySelector('.aq-row-look'));
    await act(async () => { await new Promise((done) => setTimeout(done, 20)); });
    expect(lab.host.querySelector('.aq-row-look')).toBeNull();
    expect(document.activeElement.getAttribute('aria-label')).toBe('Your decision');
  });

  it('hides the other boat in fog and accepts slowing down without a bearing', async () => {
    await lab.mount('rightofway', { rightOfWay: { at: 11 } });
    expect(lab.host.querySelector('.aq-row-look')).toBeNull();
    expect(lab.host.querySelector('.aq-right-of-way svg').getAttribute('aria-label')).toMatch(/Thick fog/);
    await choose('aq-row-risk', 'yes'); await choose('aq-row-rule', 'fog'); await choose('aq-row-act', 'slow');
    await lab.click(lab.host.querySelector('.aq-row-play'));
    expect(lab.host.textContent).toContain('Well handled');
  });

  it('stops its replay clock when the learner leaves', async () => {
    await lab.mount('rightofway', start(0, { risk: 'yes', rule: 'crossing', act: 'slow' }));
    vi.useFakeTimers();
    await lab.click(lab.host.querySelector('.aq-row-play'));
    await act(async () => { vi.advanceTimersByTime(300); });
    expect(Number(lab.host.querySelector('#aq-row-minute').value)).toBeGreaterThan(0);
    lab.unmount();
    vi.runOnlyPendingTimers();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('opens the same numbered encounter for a whole class', async () => {
    await lab.mount('rightofway');
    await lab.type(lab.host.querySelector('#aq-row-go'), '250');
    await lab.click(lab.host.querySelector('.aq-row-go'));
    expect(saved().rightOfWay.at).toBe(249);
    expect(lab.host.textContent).toContain('Encounter 250');
    expect(R.encounter(249)).toEqual(R.encounter(249));
  });
});

describe('Right of Way records', () => {
  it('repairs damaged saves', () => {
    for (const bad of [null, 5, 'x', [], { at: 'NaN', looks: -4, risk: 'maybe', log: 'no' }, { at: 1e9, stage: 'done' }, { log: [null, { n: -1 }, { n: 1.5 }, { n: 3 }, { n: 3 }] }]) {
      const clean = R.sanitize(bad);
      expect(clean.stage).toBe('look');
      expect(clean.at).toBeLessThanOrEqual(9999);
      expect(clean.log.length).toBeLessThanOrEqual(1);
    }
    // "Done" without its answers, or without the second decision, goes back to the open question.
    expect(R.sanitize({ at: 8, looks: 2, risk: 'yes', rule: 'crossing', act: 'hold', stage: 'done' }).stage).toBe('late');
  });

  it('keeps every answer from this device when a backup is imported', () => {
    const list = (from, count, a) => Array.from({ length: count }, (_, i) => ({ n: from + i, r: 1, u: 1, a }));
    const merged = R.merge(R.sanitize({ at: 4, log: list(0, 40, 1) }), R.sanitize({ at: 90, log: list(30, 60, 0) }));
    expect(merged.at).toBe(4);
    expect(merged.log).toHaveLength(60);
    expect(merged.log.filter((item) => item.n < 40).every((item) => item.a === 1)).toBe(true);
    expect(R.merge(R.sanitize(null), R.sanitize({ at: 90, log: list(30, 3, 0) })).at).toBe(90);
  });

  it('reaches the portfolio, the printed report and the achievements', async () => {
    const log = Array.from({ length: 12 }, (_, n) => ({ n, r: 1, u: 1, a: n < 10 ? 1 : 0 }));
    const H = await lab.mount('achievements', { rightOfWay: { log } });
    const portfolio = H.buildLearningPortfolio({ rightOfWay: { log } }, [], [], 1);
    expect(portfolio.learning.rightOfWay.log).toHaveLength(12);
    expect(H.portfolioToHtml(portfolio)).toContain('Fog (Rule 19): 0 of 1 fully right');
    expect(lab.host.textContent).toMatch(/Good Seamanship/);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { loadHub } from './helpers/math_review3_autosave_fixtures.js';

let root, tool, pure;
const get = selector => document.querySelector(selector);
const result = () => get('[data-elapsed-result]')?.textContent;
const status = () => get('[data-jump-progress]')?.textContent;
const panel = () => get('.ts-elapsed').textContent;
const button = name => [...document.querySelectorAll('button')].find(el => el.textContent.trim() === name);
const next = () => click('Show next jump');

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  resetStemLab();
  document.body.innerHTML = '<div id="root"></div>';
  tool = loadTool('stem_lab/stem_tool_timeschedule.js', 'timeSchedule');
  pure = window.TimeSchedulePure;
});
afterEach(async () => {
  if (root) await React.act(() => root.unmount());
  root = null;
  vi.unstubAllGlobals();
});

async function mount(initial = {}) {
  let state;
  const awardXP = vi.fn();
  function App() {
    const [data, setToolData] = React.useState({ _timeSchedule: { tab: 'elapsed', elapsedMode: 'duration', ...initial } });
    state = data._timeSchedule;
    return tool.render(makeCtx({ toolData: data, setToolData, awardXP }));
  }
  root = ReactDOMClient.createRoot(get('#root'));
  await React.act(() => root.render(React.createElement(App)));
  return { state: () => state, awardXP };
}
async function click(name) {
  const el = button(name);
  expect(el, name).toBeTruthy();
  await React.act(() => el.click());
}
async function enter(id, value) {
  const el = get('#ts-' + id);
  expect(el, id).toBeTruthy();
  await React.act(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}
async function range(from, to) {
  await enter('duration-from', from);
  await enter('duration-to', to);
}

describe('Elapsed Timeline duration practice', () => {
  it('groups adjacent full hours only and keeps the original model intact in both directions', () => {
    for (const [origin, sign, partial] of [[1370, 1, 10], [80, -1, 20]]) {
      const hourly = pure.makeJumps(origin, partial + 135, sign);
      const original = JSON.stringify(hourly);
      const grouped = pure.groupHourJumps(hourly);
      expect(grouped.map(jump => jump.amount)).toEqual([partial, 120, 15]);
      expect(grouped[1].from).toBe(grouped[0].to);
      expect(grouped[1].to).toBe(grouped[2].from);
      expect(grouped[2].to).toBe(pure.norm(origin + sign * (partial + 135)));
      expect(JSON.stringify(hourly)).toBe(original);
    }
  });

  it('offers saved activities, true gaps and overnight ends without inventing gaps inside overlaps', () => {
    const events = [['Night', 1400, 10], ['Long', 480, 600], ['Inside', 500, 545], ['More', 580, 620]];
    const options = pure.dayPracticeOptions(events);
    expect(options.map(o => [o.name, o.from, o.to])).toEqual([
      ['Long', 480, 600], ['Inside', 500, 545], ['More', 580, 620], [null, 620, 1400], ['Night', 1400, 1450]
    ]);
    expect(events[0][0]).toBe('Night');
    expect(pure.dayPracticeOptions([['Empty', 0, 0]])).toEqual([]);
  });

  it('accepts exact whole minutes or hours and minutes without normalizing invalid guesses', () => {
    for (const [raw, expected] of [['0', 0], ['04', 4], [' 125 ', 125], ['2:05', 125], ['23:59', 1439]]) {
      expect(pure.parseElapsedGuess(raw)).toBe(expected);
    }
    for (const raw of ['', ' ', '-5', '24:00', '2:60', '1:2', '1.4', '1440', '1 PM']) {
      expect(pure.parseElapsedGuess(raw)).toBeNull();
    }
  });

  it('withholds the duration through midnight, explains the jumps and compares a prediction only at the end', async () => {
    await mount();
    await range('22:50', '01:15');
    await enter('el-prediction', '2:15');
    expect(result()).toBe('?');
    expect(get('#ts-jump-desc').textContent).toContain('1:15 AM next day');
    expect(get('#ts-jump-desc').textContent).not.toContain('2 hours 25 minutes');
    expect(panel()).not.toContain('145 minutes');
    await next();
    expect(panel()).toContain('60 − 50 = 10');
    await next();
    expect(panel()).toContain('2 × 60 = 120');
    expect(get('[data-el-sum]').textContent).toBe('10 + 120 = 130 minutes');
    expect(status()).not.toContain('short by');
    expect(result()).toBe('?');
    await next();
    expect(result()).toBe('2 hours 25 minutes');
    expect(get('[data-el-sum]').textContent).toBe('10 + 120 + 15 = 145 minutes');
    expect(status()).toContain('short by 10 minutes');
    await click('Step back');
    expect(result()).toBe('?');
    expect(status()).not.toContain('short by');
    await enter('el-prediction', '145');
    await next();
    expect(status()).toContain('matches the duration');
    await click('Restart jumps');
    expect(get('#ts-el-prediction').value).toBe('');
    expect(get('[data-el-sum]')).toBeNull();
    expect(result()).toBe('?');
  });

  it('supports a 23-hour 59-minute interval with and without grouping, retaining completed landings', async () => {
    await mount();
    await range('08:59', '08:58');
    await next();
    await next();
    expect(status()).toContain('2/3');
    await click('Group whole hours');
    expect(status()).toContain('24/25');
    expect(result()).toBe('?');
    await next();
    expect(result()).toBe('23 hours 59 minutes');
    expect(document.querySelectorAll('.ts-el-steps li')).toHaveLength(25);
    await click('Group whole hours');
    expect(result()).toBe('23 hours 59 minutes');
    expect(get('[data-el-sum]').textContent).toBe('1 + 1380 + 58 = 1439 minutes');
    await click('24-hour');
    expect(status()).toContain('08:58 next day');
  });

  it('keeps blanks empty, handles equal times and does not count a malformed prediction', async () => {
    await mount();
    await enter('duration-from', '');
    expect(get('#ts-duration-from').value).toBe('');
    expect(result()).toBeUndefined();
    expect(get('#ts-duration-from').getAttribute('aria-invalid')).toBe('true');
    await range('00:00', '00:00');
    expect(result()).toBe('0 minutes');
    expect(panel()).toContain('The interval is zero');
    expect(button('Show next jump')).toBeUndefined();
    await range('23:59', '00:00');
    await enter('el-prediction', '1:75');
    await next();
    expect(result()).toBe('?');
    expect(get('#ts-el-prediction').getAttribute('aria-invalid')).toBe('true');
    await enter('el-prediction', '2');
    await next();
    expect(status()).toContain('over by 1 minute.');
    expect(get('[data-el-sum]').textContent).toBe('1 minute');
    await enter('duration-to', '00:01');
    expect(get('#ts-el-prediction').value).toBe('');
    expect(status()).toMatch(/^0\//);
  });

  it('links My Day to a selected gap and back without overwriting the unsaved edit or preset answers', async () => {
    const app = await mount({ tab: 'schedule', scheduleMode: 'custom', scheduleAnswer: '42', customDraftName: 'New task',
      customScheduleEvents: [['Reading', 535, 560], ['Art', 580, 610]] });
    await React.act(() => get('[aria-label="Edit Art"]').click());
    await enter('custom-name', 'Painting');
    await click('Practice with my schedule');
    expect(app.state().modesUsed.elapsed).toBe(true);
    expect(result()).toBe('?');
    expect(get('#ts-day-choice').selectedOptions[0].textContent).toContain('Reading');
    await enter('day-choice', get('#ts-day-choice').options[2].value);
    expect(get('#ts-duration-from').value).toBe('09:20');
    expect(get('#ts-duration-to').value).toBe('09:40');
    expect(panel()).not.toContain('20 minutes');
    await next();
    expect(result()).toBe('20 minutes');
    await click('Open My Day Builder');
    expect(get('#ts-custom-name').value).toBe('Painting');
    await click('Cancel');
    expect(get('#ts-custom-name').value).toBe('New task');
    expect(app.state().scheduleAnswer).toBe('42');
    expect(app.awardXP).not.toHaveBeenCalled();
  });

  it('preserves an unfinished backwards problem independently of a duration prediction', async () => {
    await mount({ elapsedMode: 'time', elapsedStart: 20, elapsedDirection: -1, elapsedDuration: 100, elapsedStepMode: true });
    await enter('el-prediction', '22:40');
    await next();
    expect(status()).toContain('1/3');
    await click('Find a duration');
    await enter('el-prediction', '1:35');
    await next();
    await click('Find a time');
    expect(get('#ts-el-prediction').value).toBe('22:40');
    expect(status()).toContain('1/3');
    await next();
    expect(status()).toContain('previous day');
    await next();
    expect(result()).toBe('10:40 PM');
    await click('Find a duration');
    expect(get('#ts-el-prediction').value).toBe('1:35');
    expect(status()).toContain('1/2');
  });

  it('leaves the learner’s times, labels and guesses out of shared-device progress', async () => {
    const app = await mount({ tab: 'schedule', scheduleMode: 'custom', customScheduleEvents: [['Orchestra', 1370, 75]],
      elapsedModelSignatures: { '495|95|1': true } });
    await click('Practice with my schedule');
    await enter('el-prediction', '2:15');
    await next();
    const saved = loadHub().payload({ _persisted: true, _timeSchedule: app.state() });
    expect(saved._timeSchedule.elapsedModelSignatures).toEqual({ '495|95|1': true });
    expect(saved._timeSchedule.modesUsed.elapsed).toBe(true);
    expect(JSON.stringify(saved)).not.toMatch(/Orchestra|2:15|22:50|1370|durationPractice|elapsedPrediction/);
    expect(app.awardXP).not.toHaveBeenCalled();
  });
});

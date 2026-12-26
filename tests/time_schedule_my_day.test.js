import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { loadHub } from './helpers/math_review3_autosave_fixtures.js';

let root, tool, pure;
const get = selector => document.querySelector(selector);
const buttons = () => [...document.querySelectorAll('button')];
const totals = () => [...document.querySelectorAll('[data-ts-minutes]')].map(el => Number(el.dataset.tsMinutes));
const preview = () => get('#ts-day-preview').textContent;
const action = name => buttons().find(b => (b.getAttribute('aria-label') || b.textContent.trim()) === name);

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
  let latest;
  const awardXP = vi.fn();
  function App() {
    const [data, setToolData] = React.useState({ _timeSchedule: { tab: 'schedule', scheduleMode: 'custom', ...initial } });
    latest = data._timeSchedule;
    return tool.render(makeCtx({ toolData: data, setToolData, awardXP }));
  }
  root = ReactDOMClient.createRoot(get('#root'));
  await React.act(() => root.render(React.createElement(App)));
  return { state: () => latest, awardXP };
}

async function click(element) {
  const button = typeof element === 'string' ? action(element) : element;
  expect(button, String(element)).toBeTruthy();
  await React.act(() => button.click());
}

async function fill(field, value) {
  const input = get('#ts-custom-' + field);
  await React.act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('My Day timing', () => {
  it('finds the first full opening, allows touching edges, and never advances a start to tomorrow', () => {
    const { timeline } = pure.schedulePlan([['First', 480, 540], ['Second', 550, 600], ['Night', 1380, 30]], true);
    expect(pure.customBlockFit(timeline, 520, 565)).toMatchObject({ overlap: 20, next: 600 });
    expect(pure.customBlockFit(timeline, 540, 550).conflict).toBeNull();
    expect(pure.customBlockFit(timeline, 480, 540, 0).conflict).toBeNull();
    expect(pure.customBlockFit(timeline, 1375, 1405)).toMatchObject({ overlap: 25, next: null });
    expect(pure.customBlockFit(timeline, 1410, 5)).toMatchObject({ overlap: 35, next: null });
  });

  it('keeps older overlapping blocks, counts each minute once, and places a gap after the entire group', async () => {
    const events = [['Lunch', 720, 750], ['Lab', 480, 600], ['Notes', 510, 525], ['Music', 580, 630]];
    await mount({ customScheduleEvents: events });
    expect(totals()).toEqual([180, 90, 270]);
    expect(get('[data-ts-block="1"]').textContent).toContain('Overlaps Lab');
    expect(get('[data-ts-block="3"] button').getAttribute('aria-label')).toBe('Use gap 10:30 AM – 12:00 PM');
    expect(events[0][0]).toBe('Lunch');
    const copy = vi.fn();
    window.StemLab.writeClipboard = copy;
    await click(get('[data-ts-export="copy"]'));
    const summary = copy.mock.calls[0][0];
    expect(summary).toContain('Total span: 4 hours 30 minutes | Scheduled: 3 hours | Free time: 1 hour 30 minutes');
    expect(summary).toContain('overlaps Lab');
    expect(summary).not.toContain('next day');
  });

  it('explains an overlap, suggests a shift without saving, then commits exactly once', async () => {
    const app = await mount({ customDraftName: 'Reading', customDraftStart: '09:00', customDraftEnd: '09:45' });
    expect(totals()).toEqual([195, 255, 450]);
    expect(preview()).toContain('Overlaps Focus study (8:30 AM – 9:30 AM) by 30 minutes.');
    await click(get('[data-ts-add-block]'));
    expect(app.state().customScheduleEvents).toBeUndefined();
    await click('Use 9:30 AM – 10:15 AM');
    expect(get('#ts-custom-name').value).toBe('Reading');
    expect(preview()).toContain('3 hours 30 minutes');
    expect(totals()).toEqual([195, 255, 450]);
    await click(get('[data-ts-add-block]'));
    expect(app.state().customScheduleEvents[2].slice(0, 3)).toEqual(['Reading', 570, 615]);
    expect(totals()).toEqual([240, 210, 450]);
    expect(get('#ts-custom-start').getAttribute('aria-invalid')).toBe('false');
    expect(app.awardXP).not.toHaveBeenCalled();
  });

  it('keeps empty time fields empty and rejects blank names and zero-length blocks', async () => {
    const app = await mount();
    await click(get('[data-ts-add-block]'));
    expect(get('#ts-custom-name').getAttribute('aria-invalid')).toBe('true');
    await fill('name', 'Reading');
    await fill('start', '');
    expect(get('#ts-custom-start').value).toBe('');
    expect(preview()).toContain('Choose valid start and end times');
    await click(get('[data-ts-add-block]'));
    await fill('start', '16:15');
    expect(preview()).toContain('0 minutes');
    await click(get('[data-ts-add-block]'));
    expect(app.state().customScheduleEvents).toBeUndefined();
  });

  it('labels a real overnight end in the preview, schedule and export', async () => {
    const app = await mount({ use24: true, customScheduleEvents: [['Evening', 1350, 1380]] });
    await fill('name', 'Stargazing');
    await fill('start', '23:30');
    await fill('end', '00:15');
    expect(preview()).toContain('00:15 next day');
    await click(get('[data-ts-add-block]'));
    expect(totals()).toEqual([75, 30, 105]);
    expect(get('[data-ts-block="1"]').textContent).toContain('00:15 next day');
    expect(pure.buildStudySummary(app.state(), null, true)).toContain('23:30 - 00:15 next day (45 minutes)');
    expect(pure.schedulePlan(pure.schedules.overnight.events, false).span).toBe(210);
  });
});

describe('My Day editing', () => {
  it('keeps block names, undo history and the edit draft out of shared-device autosave', async () => {
    const app = await mount({ clockAdjustments: 7, customScheduleEvents: [['Practice', 480, 510], ['Painting', 600, 630]] });
    await click('Remove Painting');
    await click('Edit Practice');
    await fill('name', 'Writing');
    expect(app.state().customUndoEvents[1][0]).toBe('Painting');
    expect(app.state().customEdit.customDraftName).toBe('Writing');
    const saved = loadHub().payload({ _persisted: true, _timeSchedule: app.state() });
    expect(saved._timeSchedule.clockAdjustments).toBe(7);
    expect(JSON.stringify(saved)).not.toMatch(/Practice|Painting|Writing|customEdit|customUndoEvents|customScheduleEvents/);
  });

  it('prepares a gap, preserves the unsaved draft on cancel and reorders a moved block', async () => {
    const app = await mount({ customDraftName: 'Reading' });
    await click('Use gap 8:00 AM – 8:30 AM');
    expect(get('#ts-custom-start').value).toBe('08:00');
    expect(get('#ts-custom-end').value).toBe('08:30');
    await click('Edit Focus study');
    await fill('name', 'Changed');
    await click('Cancel');
    expect(get('#ts-custom-name').value).toBe('Reading');
    expect(get('#ts-custom-start').value).toBe('08:00');
    expect(action('Edit Focus study')).toBeTruthy();
    await click('Edit Creative project');
    await click('Use gap 8:00 AM – 8:30 AM');
    await fill('name', 'Sketching');
    await click('Blue');
    await click('Save changes');
    expect(app.state().customScheduleEvents[1]).toEqual(['Sketching', 480, 510, '#0ea5e9']);
    expect(app.state().customScheduleEvents).toHaveLength(4);
    expect(totals()).toEqual([165, 150, 315]);
    expect(get('#ts-custom-name').value).toBe('Reading');
    expect(pure.defaultCustomEvents[3][0]).toBe('Creative project');
  });

  it('can edit at the 12-block limit, undo removal and undo reset', async () => {
    const events = Array.from({ length: 12 }, (_, i) => ['Block ' + i, 60 * i, 60 * i + 30]);
    const app = await mount({ customScheduleEvents: events });
    expect(get('[data-ts-add-block]').disabled).toBe(true);
    await click('Edit Block 11');
    await fill('name', 'Renamed');
    await click('Save changes');
    expect(app.state().customScheduleEvents[11][0]).toBe('Renamed');
    await click('Remove Block 2');
    expect(app.state().customScheduleEvents).toHaveLength(11);
    await click('Undo');
    expect(app.state().customScheduleEvents).toHaveLength(12);
    await click('Reset starter day');
    expect(app.state().customScheduleEvents).toEqual(pure.defaultCustomEvents);
    await click('Undo');
    expect(app.state().customScheduleEvents[11][0]).toBe('Renamed');
  });

  it('keeps preset answers separate and preserves the edited target when earlier blocks are removed', async () => {
    const app = await mount({ scheduleMode: 'preset', scheduleKey: 'overnight', scheduleAnswer: '42' });
    await click(get('[data-ts-my-day-toggle]'));
    await click('Edit Lunch break');
    await click('Remove Focus study');
    await fill('name', 'Snack');
    await click('Save changes');
    expect(app.state().customScheduleEvents.map(e => e[0])).toEqual(['Morning routine', 'Snack', 'Creative project']);
    await click('Back to questions');
    expect(get('#ts-schedule-answer').value).toBe('42');
    expect(get('[data-schedule-model]').textContent).toContain('11:30 PM');
    expect(app.state().scheduleSolvedKeys).toBeUndefined();
  });
});

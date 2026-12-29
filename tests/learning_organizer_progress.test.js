// Classroom check histories must distinguish examples, revisions and first checks.
// Run against the delivered bundle so the host path and keyboard controls stay covered.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, mountGame } from './helpers/games_live_harness.js';

let mounted;
afterEach(() => { mounted?.unmount(); mounted = null; });

const steps = () => ({
  progressionLabel: 'Time',
  items: [{ date: '1', event: 'Plant a seed' }, { date: '2', event: 'Roots grow' }],
});
const cards = () => ({
  categories: [{ id: 'fur', label: 'Mammals' }, { id: 'feathers', label: 'Birds' }],
  items: [
    { id: 'fox', content: 'Fox', categoryId: 'fur' },
    { id: 'owl', content: 'Owl', categoryId: 'feathers' },
  ],
});
function play(name, data, extra = {}) {
  const done = vi.fn(), score = vi.fn();
  const props = { data, onClose: vi.fn(), onGameComplete: done, onScoreUpdate: score, playSound: vi.fn(), ...extra };
  mounted = mountGame(name, props);
  const host = mounted.container;
  const find = selector => host.querySelector(selector);
  function click(el) {
    expect(el, 'expected a visible control').toBeTruthy();
    expect(el.disabled).not.toBe(true);
    act(() => el.click());
  }
  const label = name => click(find('button[aria-label="' + name + '"]'));
  const help = key => click(find('button[data-help-key="' + key + '"]'));
  const place = (text, bucket) => {
    click([...host.querySelectorAll('[role="button"][aria-label]')].find(b => b.getAttribute('aria-label').startsWith(text + '.')));
    click(host.querySelectorAll('button[data-move-here]')[bucket]);
  };
  const review = () => find('[data-game-review]');
  return { host, find, click, label, help, place, done, score, review, props };
}

describe('Sequence Builder progress', () => {
  it('shows an example without correct marks, a win, or earned points', () => {
    const { host, find, label, review, done, score } = play('TimelineGame', steps());
    label('timeline.game.reveal_aria');
    label('timeline.game.confirm_reveal_aria');
    expect(done).not.toHaveBeenCalled();
    expect(score).not.toHaveBeenCalled();
    expect(review().textContent).not.toContain('2/2');
    expect(find('[data-review-row="correct"], [data-org-state="won"], [data-org-complete-status]')).toBeNull();
    expect(review().querySelectorAll('[data-review-row="example"]')).toHaveLength(2);
    expect(review().textContent).toMatch(/example/i);
    expect(review().textContent).not.toContain('0/2');
    expect(document.activeElement).toBe(review().querySelector('h3'));
    expect(host.textContent).toContain('Roots grow');
  });

  it('clears feedback as soon as the order changes, and retains the submitted baseline', () => {
    const { host, label, review, done } = play('TimelineGame', steps(), { onExplainIncorrect: vi.fn() });
    label('common.check_order');
    expect(host.textContent).toContain('timeline.game.in_correct_position');
    label('move_down');
    expect(host.textContent).not.toContain('timeline.game.in_correct_position');
    label('common.check_order');
    expect(done).toHaveBeenCalledTimes(1);
    expect(done.mock.calls[0][1]).toMatchObject({
      firstCheck: { correct: 0, total: 2, hintsUsed: 0, answerRevealed: false },
      eventsOrdered: 2, totalEvents: 2, attempts: 2,
    });
    expect(review().textContent).toMatch(/first check.*0\/2/i);
    expect(review().textContent).toContain('2/2');
  });

  it('does not count a reset or viewing a model as a submitted answer', () => {
    const { label, done, score, review } = play('TimelineGame', steps());
    label('timeline.game.reset_aria');
    label('timeline.game.reveal_aria');
    label('timeline.game.confirm_reveal_aria');
    label('timeline.game.reset_aria');
    label('move_down');
    label('common.check_order');
    expect(done.mock.calls[0][1]).toMatchObject({
      attempts: 1, answerRevealed: true,
      firstCheck: { correct: 2, total: 2, answerRevealed: true },
    });
    expect(score).toHaveBeenCalledTimes(1);
    expect(review().textContent).toMatch(/example/i);
  });
});

describe('Concept Sort progress', () => {
  it('shows the original group and the corrected group without erasing the first check', () => {
    const { place, help, done, review } = play('ConceptSortGame', cards());
    place('Fox', 0);
    place('Owl', 0);
    help('concept_sort_check_answers');
    help('concept_sort_retry_incorrect');
    place('Owl', 1);
    help('concept_sort_check_answers');
    expect(done.mock.calls.map(c => c[0])).toEqual(['conceptSortAttempt', 'conceptSort']);
    const corrected = [...review().querySelectorAll('[data-review-row]')].find(row => row.textContent.includes('Owl'));
    expect(corrected.textContent).toContain('Mammals');
    expect(corrected.textContent).toContain('Birds');
    expect(review().textContent).toMatch(/first check.*1\/2/i);
    expect(review().textContent).toContain('2/2');
    expect(done.mock.calls[1][1]).toMatchObject({
      firstCheck: { correct: 1, total: 2 },
      correctPlacements: 2, totalItems: 2, isPerfect: false, attempts: 2,
    });
    expect(done.mock.calls[1][1].incorrectPlacements[0].itemText).toBe('Owl');
  });
});

describe('Practice from memory', () => {
  const choice = (p, text) => p.click([...p.host.querySelectorAll('[data-recall-choice]')].find(el => el.textContent.includes(text)));
  const reveal = p => {
    p.label('timeline.game.reveal_aria');
    p.label('timeline.game.confirm_reveal_aria');
    p.click(p.find('[data-recall-start]'));
  };
  it('revisits the mistaken contrast, gives another try, and keeps both answers out of the grade', () => {
    const p = play('ConceptSortGame', cards(), { resourceInstanceId: 'copy-2' });
    p.place('Fox', 0); p.place('Owl', 0); p.help('concept_sort_check_answers');
    p.help('concept_sort_retry_incorrect'); p.place('Owl', 1); p.help('concept_sort_check_answers');
    const before = p.review().textContent;
    expect(p.done.mock.calls[1][1].resourceInstanceId).toBe('copy-2');
    p.click(p.find('[data-recall-start]'));
    expect(p.find('[data-organizer-recall] h3').textContent).toContain('Owl');
    expect(p.find('[data-help-key="concept_sort_bucket"]').closest('[hidden]')).toBeTruthy();
    expect(document.activeElement).toBe(p.find('[data-organizer-recall] h3'));
    choice(p, 'Mammals');
    expect(p.find('[data-recall-feedback]').textContent).toMatch(/try again/i);
    choice(p, 'Birds');
    expect(p.find('[data-recall-feedback]').textContent).toMatch(/another example.*Birds/i);
    p.click(p.find('[data-recall-back]'));
    expect(p.review().textContent).toBe(before);
    expect(p.done).toHaveBeenCalledTimes(2);
    expect(p.score).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(p.review().querySelector('h3'));
  });

  it('can practice from the model without awarding a win and go back with Escape', () => {
    const p = play('TimelineGame', steps());
    reveal(p);
    expect(p.find('[data-sequence-step-id]').closest('[hidden]')).toBeTruthy();
    choice(p, 'Roots grow');
    expect(p.find('[data-recall-feedback]').textContent).toMatch(/try again/i);
    choice(p, 'Plant a seed');
    expect(p.find('[data-recall-feedback]').textContent).toMatch(/swapped/i);
    act(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
    expect(p.find('[data-organizer-recall]')).toBeNull();
    expect(p.props.onClose).not.toHaveBeenCalled();
    expect(p.done).not.toHaveBeenCalled();
    expect(p.score).not.toHaveBeenCalled();
  });

  it('accepts independent branches instead of enforcing a single artificial order', () => {
    const p = play('TimelineGame', { structureType: 'branching', items: [
      { id: 'soil', event: 'Add soil', nextStepIds: ['join'] },
      { id: 'cup', event: 'Measure water', nextStepIds: ['join'] },
      { id: 'join', event: 'Water the soil' },
    ] });
    reveal(p);
    choice(p, 'Either order works');
    expect(p.find('[data-recall-feedback]').textContent).toMatch(/both paths/i);
  });

  it('uses the next cycle stage, never a fixed first step', () => {
    const p = play('TimelineGame', { structureType: 'cycle', items: [
      { id: 'a', event: 'Evaporation' }, { id: 'b', event: 'Condensation' }, { id: 'c', event: 'Precipitation' },
    ] });
    reveal(p);
    expect(p.find('[data-organizer-recall] h3').textContent).toContain('Evaporation');
    choice(p, 'Condensation');
    expect(p.find('[data-recall-feedback]').textContent).toMatch(/starting point/i);
  });

  it('omits ambiguous text-only prompts and resets the check history when data changes', () => {
    const p = play('TimelineGame', steps());
    p.label('common.check_order');
    const data = { items: [{ event: 'Grow' }, { event: ' grow ' }] };
    mounted.rerender({ ...p.props, data });
    p.label('move_down'); p.label('common.check_order');
    expect(p.find('[data-recall-start]')).toBeNull();
    expect(p.done.mock.calls[0][1]).toMatchObject({ attempts: 1, firstCheck: { correct: 2 } });
  });
});

describe('Checks belong to the current board', () => {
  it('does not count repeated presses or resets, and records hints across a replay', () => {
    const p = play('TimelineGame', steps(), { resourceInstanceId: 'sequence-b' });
    p.label('common.check_order');
    expect(p.find('[data-help-key="timeline_check_btn"]').disabled).toBe(true);
    p.help('timeline_hint_btn');
    expect(p.host.textContent).not.toContain('timeline.game.in_correct_position');
    p.label('timeline.game.reset_aria');
    p.label('move_down'); p.label('common.check_order');
    expect(p.done.mock.calls[0][1]).toMatchObject({
      attempts: 2, sessionHintsUsed: 1, hintsUsed: 0, resourceInstanceId: 'sequence-b',
      firstCheck: { correct: 0, hintsUsed: 0, answerRevealed: false },
    });
  });

  it('keeps earned credit and the first check after reset, including card 0', () => {
    const data = cards();
    data.items[0].id = 0;
    const p = play('ConceptSortGame', data);
    p.help('concept_sort_reset');
    p.place('Fox', 0); p.place('Owl', 0); p.help('concept_sort_check_answers');
    p.help('concept_sort_reset');
    p.place('Fox', 0); p.place('Owl', 1); p.help('concept_sort_check_answers');
    expect(p.done.mock.calls[1][1]).toMatchObject({
      attempts: 2, firstCheck: { correct: 1, total: 2 }, score: 20, isPerfect: false,
    });
  });

  it('withdraws new card controls and drops a pending response when the teacher disables additions', async () => {
    let finish;
    const p = play('ConceptSortGame', cards(), { onGenerateItem: () => new Promise(resolve => { finish = resolve; }) });
    const input = p.find('[data-help-key="concept_sort_add_item"]');
    act(() => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, 'Otter');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    p.help('concept_sort_add_btn');
    mounted.rerender({ ...p.props, allowAddItems: false });
    expect(p.find('[data-cs-add-card]')).toBeNull();
    mounted.rerender(p.props);
    await act(async () => finish({ id:'resumed', content:'Otter', categoryId:'fur' }));
    expect(p.find('[data-concept-sort-item-id="resumed"]')).toBeNull();
    expect(p.find('[data-help-key="concept_sort_add_item"]').value).toBe('');
  });

  it('hides card generation for offline students without taking away the authored sort', () => {
    const before = window.__alloStudentAiDisabled;
    window.__alloStudentAiDisabled = true;
    try {
      const generate = vi.fn();
      const p = play('ConceptSortGame', cards(), { onGenerateItem:generate });
      expect(p.find('[data-cs-add-card]')).toBeNull();
      p.place('Fox',0); p.place('Owl',1); p.help('concept_sort_check_answers');
      expect(generate).not.toHaveBeenCalled();
      expect(p.done).toHaveBeenCalledExactlyOnceWith('conceptSort', expect.objectContaining({isPerfect:true}));
    } finally {
      if (before === undefined) delete window.__alloStudentAiDisabled;
      else window.__alloStudentAiDisabled = before;
    }
  });

  it('ignores a generated card arriving after a new sort has opened', async () => {
    let finish;
    const p = play('ConceptSortGame', cards(), { onGenerateItem: () => new Promise(resolve => { finish = resolve; }) });
    const input = p.find('[data-help-key="concept_sort_add_item"]');
    act(() => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, 'Otter');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    p.help('concept_sort_add_btn');
    mounted.rerender({ ...p.props, data: cards() });
    await act(async () => finish({ id: 'late', categoryId: 'fur', content: 'Otter' }));
    expect(p.host.textContent).not.toContain('Otter');
    expect(p.find('[data-help-key="concept_sort_add_item"]').value).toBe('');
  });
});

describe('Imported cards, visible controls and keyboard recovery', () => {
  it('can sort cards with missing or duplicate ids even when a category is called deck', () => {
    const data = cards();
    data.categories[0].id = 'deck';
    data.items[0].categoryId = 'deck';
    data.items.push({ id: 'fox', content: 'Dog', categoryId: 'deck' }, { content: 'Robin', categoryId: 'feathers' });
    const p = play('ConceptSortGame', data);
    expect(p.host.querySelectorAll('[data-concept-sort-item-id]')).toHaveLength(4);
    for (const [label, bucket] of [['Fox', 0], ['Owl', 1], ['Dog', 0], ['Robin', 1]]) p.place(label, bucket);
    p.help('concept_sort_check_answers');
    expect(p.done.mock.calls[0][1]).toMatchObject({ correctPlacements: 4, totalItems: 4, score: 80 });
  });

  const escape = el => act(() => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
  it('labels the focused destination and returns to the chosen card on Escape', () => {
    const p = play('ConceptSortGame', cards());
    p.click(p.find('[data-concept-sort-item-id="owl"]'));
    expect(document.activeElement.textContent).toMatch(/Owl.*Mammals/);
    escape(document.activeElement);
    expect(p.props.onClose).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(p.find('[data-concept-sort-item-id="owl"]'));
    expect(p.find('[data-move-here]')).toBeNull();
  });

  it('keeps step selection and revision focus in the game, and isolates both counts in RTL', () => {
    const p = play('TimelineGame', steps());
    const select = p.find('[data-org-card-btn]');
    p.click(select);
    expect(select.getAttribute('aria-pressed')).toBe('true');
    escape(select);
    expect(p.props.onClose).not.toHaveBeenCalled();
    expect(select.getAttribute('aria-pressed')).toBe('false');
    p.label('common.check_order');
    expect(document.activeElement).toBe(p.find('[data-sequence-revise]'));
    expect(p.find('[data-sequence-revise] bdi[dir="ltr"]').textContent).toBe('0 / 2');
    p.label('move_down');
    expect(document.activeElement.textContent).toContain('Roots grow');
    p.label('common.check_order');
    expect(p.find('[data-review-first] bdi').textContent).toBe('0/2');
    expect(p.find('[data-review-first] bdi').dir).toBe('ltr');
  });

  it('discards an explanation requested for an earlier arrangement', async () => {
    let finish;
    const p = play('TimelineGame', steps(), { onExplainIncorrect: () => new Promise(resolve => { finish = resolve; }) });
    p.label('common.check_order');
    p.click(p.find('[data-org-why-btn]'));
    p.label('move_down'); p.label('move_down'); p.label('common.check_order');
    await act(async () => finish('Stale explanation'));
    expect(p.host.textContent).not.toContain('Stale explanation');
  });
});

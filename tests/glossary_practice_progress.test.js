import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { act, mountGame } from './helpers/games_live_harness.js';

// Exercise the learner view, its real completion writer and the Directions
// evaluator together. No network, saved project or active classroom is needed.
const handlers = readFileSync('host_handlers_source.jsx', 'utf8');
const app = readFileSync('AlloFlowANTI.txt', 'utf8');
const section = (s, start, end) => {
  const i = s.indexOf(start), j = s.indexOf(end, i + 1);
  if (i < 0 || j < 0) throw Error('Missing helper ' + start);
  return s.slice(i, j);
};
const create = new Function('__d', [
  section(handlers, 'const handleGameCompletion =', 'const handleAnnotationUndo ='),
  section(handlers, 'const recordGameCompletion =', 'const closeOrganizerPreview ='),
  'return { handleGameCompletion, recordGameCompletion };'
].join('\n'));
const evaluate = new Function(section(app, 'function _alloEvaluateObjectives(', 'let globalAudioCtx') +
  '\nreturn _alloEvaluateObjectives;')();

const words = [{ term: 'Leaf', def: 'A green plant part' }, { term: 'Root', def: 'Takes up water' }, { term: 'Seed', def: 'Grows into a plant' }];
let game, celebrate;
afterEach(() => {
  game?.unmount();
  game = null;
  if (celebrate) window.removeEventListener('alloflow:bot-celebrate', celebrate);
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function start(name, data = words) {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.999);
  let events = {};
  const deps = { generatedContent: { id: 'garden' }, setGameCompletions: update => { events = update(events); } };
  Object.assign(deps, create(deps));
  celebrate = vi.fn();
  window.addEventListener('alloflow:bot-celebrate', celebrate);
  const onGameComplete = vi.fn(deps.handleGameCompletion);
  const onScoreUpdate = vi.fn(), props = { data, onGameComplete, onScoreUpdate, onClose: vi.fn() };
  const gameType = name === 'MatchingGame' ? 'matching' : 'wordScramble';
  game = mountGame(name, props);
  const c = game.container;
  const find = s => c.querySelector(s);
  const control = key => find('[data-help-key="' + key + '"]');
  const click = el => { expect(el).toBeTruthy(); act(() => el.click()); };
  const button = text => [...c.querySelectorAll('button')].find(b => b.textContent.trim() === text);
  const choose = el => { expect(el).toBeTruthy(); act(() => el.dispatchEvent(new KeyboardEvent('keydown', { key:'Enter', bubbles:true }))); };
  const pair = (word, definition, occurrence = 0) => {
    choose([...c.querySelectorAll('[data-help-key="matching_term_item"]')].filter(e => e.textContent === word)[occurrence]);
    choose([...c.querySelectorAll('[data-help-key="matching_def_item"]')].find(e => e.getAttribute('aria-label').endsWith(': ' + definition)));
  };
  const spell = word => {
    const field = find('input');
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field, word);
      field.dispatchEvent(new Event('input', {bubbles:true}));
    });
    click([...c.querySelectorAll('button')].find(b => b.textContent.trim() === 'games.scramble.submit' && !b.hasAttribute('aria-label')));
    act(() => vi.advanceTimersByTime(1100));
  };
  const goal = (resourceRef = 'garden', progress = {}) => evaluate([
    { id:'one', kind:'game', label:'Finish', gameType, resourceRef }
  ], { gameCompletions:events }, progress)[0].done;
  return {
    c, props, goal, pair, spell, find, click, control, onScoreUpdate, onGameComplete, deps,
    entries: () => events[gameType] || [],
    check: () => click(control('matching_check_btn')),
    skip: () => click(find('[aria-label="common.skip"]')),
    hint: () => click(find('[aria-label="games.scramble.get_hint_aria"]')),
    retry: () => click(find('[data-game-review-practice]')),
    restart: () => click(button(gameType === 'matching' ? 'Restart all pairs' : 'Restart all words'))
  };
}

describe('Matching checks across one full set', () => {
  it('reserves completion until every pair has a response while keeping first and latest accuracy', () => {
    const h = start('MatchingGame');
    h.pair('Leaf', words[0].def);
    h.pair('Root', words[2].def);
    h.check();
    expect(h.goal()).toBe(false);
    expect(celebrate).not.toHaveBeenCalled();
    expect(h.onScoreUpdate).not.toHaveBeenCalled();
    expect(h.find('[data-vocabulary-left]').textContent).toContain('1');
    expect(h.find('[data-game-review]').textContent).toContain('Your match');
    h.retry();
    h.pair('Root', words[1].def);
    h.check();
    expect(h.goal()).toBe(false);
    expect(h.find('[data-vocabulary-total]').textContent).toContain('2/3');
    h.retry();
    h.pair('Seed', words[2].def);
    h.check();
    expect(h.goal()).toBe(true);
    expect(h.goal('another')).toBe(false);
    expect(h.goal('garden', { startedAt:'2999-01-01T00:00:00.000Z' })).toBe(false);
    expect(h.find('[data-review-first]').textContent).toContain('1/3');
    expect(h.find('[data-vocabulary-total]').textContent).toContain('3/3');
    expect(h.entries()).toEqual([expect.objectContaining({
      totalPairs:3, correctMatches:3, score:75, isPerfect:false,
      roundProgress: expect.objectContaining({ firstCorrect:1, firstAttempted:2, checks:3 })
    })]);
    expect(h.onScoreUpdate).toHaveBeenCalledExactlyOnceWith(75, 'Matching Worksheet Complete');
  });

  it('accepts a fully answered imperfect round, then improves one existing record without changing its date', () => {
    const h = start('MatchingGame');
    h.pair('Leaf', words[0].def);
    h.pair('Root', words[2].def);
    h.pair('Seed', words[1].def);
    h.check();
    expect(h.goal()).toBe(true);
    const first = h.entries()[0];
    expect(first.correctMatches).toBe(1);
    act(() => vi.advanceTimersByTime(2000));
    h.retry();
    h.pair('Root', words[1].def);
    h.pair('Seed', words[2].def);
    h.check();
    expect(h.entries()).toHaveLength(1);
    expect(h.entries()[0]).toMatchObject({ completedAt:first.completedAt, totalPairs:3, correctMatches:3, isPerfect:false });
    expect(h.goal('garden', {startedAt:new Date().toISOString()})).toBe(false);
    h.restart();
    words.forEach(w => h.pair(w.term, w.def));
    h.check();
    expect(h.entries()).toHaveLength(2);
    expect(h.entries()[1]).toMatchObject({ isPerfect:true, score:75 });
  });

  it('counts one mistaken duplicate label once and tracks correctly swapped meanings on retry', () => {
    const data = [{ term:'bank', def:'A river edge' }, { term:'bank', def:'A money service' }, words[0]];
    const h = start('MatchingGame', data);
    h.pair('bank', words[0].def); h.check();
    expect(h.find('[data-game-review]').textContent.match(/Your match/g)).toHaveLength(1);
    expect(h.find('[data-vocabulary-left]').textContent).toContain('2');
    h.retry();
    h.pair('bank', 'A money service');
    h.pair('bank', 'A river edge', 1);
    h.check();
    expect(h.goal()).toBe(false);
    h.retry();
    h.pair('Leaf', words[0].def); h.check();
    expect(h.entries()[0]).toMatchObject({ correctMatches:3, totalPairs:3, roundProgress:{firstAttempted:1} });
    expect(JSON.stringify(h.entries())).not.toMatch(/bank|money service|river edge/);
  });


  it('provides one tab stop per word and meaning and handles Escape without abandoning an answer', () => {
    const h = start('MatchingGame');
    const focusTerm = h.control('matching_term_item');
    const terms = h.c.querySelectorAll('[data-match-row] [role="button"][tabindex="0"]');
    expect(terms).toHaveLength(6);
    act(() => { focusTerm.focus(); focusTerm.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter',bubbles:true})); });
    expect(document.activeElement).toBe(h.control('matching_def_item'));
    act(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape',bubbles:true})));
    expect(h.props.onClose).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(focusTerm);
    expect(focusTerm.getAttribute('aria-pressed')).toBe('false');
    h.pair('Leaf', words[0].def);
    expect(focusTerm.getAttribute('aria-description')).toContain(words[0].def);
    expect(document.activeElement.textContent).toBe('Root');
    h.pair('Root', words[1].def); h.pair('Seed', words[2].def);
    expect(document.activeElement).toBe(h.control('matching_check_btn'));
    h.check();
    expect(h.find('[data-match-footer]').hidden).toBe(true);
    expect(h.find('[data-match-row] [tabindex="0"]')).toBeNull();
  });

  it('leaves a paired word in place if a drag is cancelled', () => {
    const h = start('MatchingGame');
    h.pair('Leaf', words[0].def);
    const dot = h.control('matching_term_item').parentElement.querySelector('[data-match-dot]');
    act(() => dot.dispatchEvent(new MouseEvent('mousedown', {bubbles:true})));
    act(() => window.dispatchEvent(new Event('touchcancel')));
    expect(h.find('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('1');
    h.check();
    expect(h.find('[data-vocabulary-total]').textContent).toContain('1/3');
  });

  it('clears pending credit on new data and retains the fresh pair count', () => {
    const h = start('MatchingGame');
    h.pair('Leaf', words[0].def); h.check(); h.retry();
    game.rerender({...h.props, data:[{term:'Sun', def:'A star'}]});
    h.pair('Sun','A star'); h.check();
    expect(h.entries()).toEqual([expect.objectContaining({ isPerfect:true, score:25, totalPairs:1 })]);
    expect(h.find('[data-game-practice-round]')).toBeNull();
  });
});

describe('Word Scramble practice evidence', () => {
  it('allows skips without a completion or celebration and lets practice finish the set', () => {
    const h = start('WordScrambleGame');
    h.skip(); h.skip(); h.skip();
    expect(h.goal()).toBe(false);
    expect(h.find('[data-vocabulary-left]').textContent).toContain('3');
    expect(h.c.textContent).not.toContain('games.syntax.complete');
    expect(celebrate).not.toHaveBeenCalled();
    expect(h.onScoreUpdate).not.toHaveBeenCalled();
    h.retry(); h.spell('Leaf'); h.skip(); h.spell('Seed');
    expect(h.goal()).toBe(false);
    h.retry(); h.spell('Root');
    expect(h.goal()).toBe(true);
    expect(h.entries()).toEqual([expect.objectContaining({ correctCount:3, totalItems:3, score:30, isPerfect:false })]);
    expect(h.onScoreUpdate.mock.calls.map(([p]) => p)).toEqual([20,10]);
    expect(h.find('[data-review-first]').textContent).toContain('0/3');
  });

  it('distinguishes independent spelling, hint use and revisions without awarding points twice', () => {
    const h = start('WordScrambleGame');
    h.spell('Leaf'); h.hint(); h.spell('Root'); h.spell('sde'); h.spell('Seed');
    expect(h.goal()).toBe(true);
    expect(h.find('[data-vocabulary-independent]').textContent).toContain('1/3');
    expect(h.entries()[0]).toMatchObject({ isPerfect:false, score:27, roundProgress:{ firstIndependent:1 } });
    h.retry();
    expect(h.c.textContent).toContain('You already solved this word');
    h.spell('Root'); h.spell('Seed');
    expect(h.entries()).toHaveLength(1);
    expect(h.entries()[0]).toMatchObject({ score:27, totalItems:3, roundProgress:{ checks:2, firstIndependent:1 } });
    expect(h.onScoreUpdate).toHaveBeenCalledExactlyOnceWith(27,'Word Scramble Complete');
    expect(h.find('[data-vocabulary-total]').textContent).toContain('3/3');
    expect(h.find('[data-review-first]').textContent).toContain('3/3');
  });

  it('counts a submitted try followed by Skip once, and treats identical display words as different clues', () => {
    const h = start('WordScrambleGame', [{term:'bank',def:'A river edge'}, {term:'bank',def:'A money service'}]);
    h.spell('bank'); h.spell('back'); h.skip();
    expect(h.goal()).toBe(true);
    expect(h.entries()[0]).toMatchObject({ totalItems:2, correctCount:1, roundProgress:{firstAttempted:2} });
    h.retry(); h.spell('bank');
    expect(h.entries()).toHaveLength(1);
    expect(h.entries()[0]).toMatchObject({ totalItems:2, correctCount:2, isPerfect:false, score:20 });
  });

  it('keeps older game callbacks and other resource completion rules intact', () => {
    const h = start('MatchingGame');
    h.deps.handleGameCompletion('matching', {totalPairs:3, correctMatches:3, isPerfect:true});
    expect(h.goal()).toBe(true);
    h.deps.handleGameCompletion('conceptSortAttempt', {totalItems:4, correctPlacements:2});
    expect(h.entries()).toHaveLength(1);
    expect(h.goal('elsewhere')).toBe(false);
  });
});

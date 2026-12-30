import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

let root;
beforeEach(() => {
  const drawing = new Proxy({}, { get: (target, key) => key in target ? target[key] : /create.*Gradient/.test(key) ? () => ({ addColorStop() {} }) : key === 'measureText' ? () => ({ width: 20 }) : () => {} });
  vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockReturnValue(drawing);
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  resetStemLab();
  document.body.innerHTML = '<div id="root"></div>';
  loadTool('stem_lab/stem_tool_fractions.js', 'fractionViz');
  window.__fracTabTracked = true;
});
afterEach(async () => {
  if (root) await React.act(() => root.unmount());
  root = null;
  window.removeEventListener('keydown', window._fracKbHandler);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
async function mount(patch = {}, overrides = {}) {
  let latest;
  function App() {
    const [state, setState] = React.useState({ _fractions: patch });
    latest = state._fractions;
    return window.StemLab._registry.fractionViz.render(makeCtx({ toolData: state, setToolData: setState, ...overrides }));
  }
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(() => root.render(React.createElement(App)));
  return () => latest;
}
const tabs = () => [...document.querySelectorAll('#fraction-activity-list [role="tab"]')];
const more = () => document.querySelector('.fraction-lab-more');
const selected = () => document.querySelector('#fraction-activity-list [aria-selected="true"]');
async function click(element) { expect(element).toBeTruthy(); await React.act(() => element.click()); }
async function key(element, value, options = {}) {
  await React.act(() => element.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true, ...options })));
}

describe('Fraction Lab activity navigation', () => {
  it('offers four starting activities and retains every activity in each mode', async () => {
    await mount({}, { isTeacherMode: true });
    for (const [mode, count] of [['learn',10], ['practice',6], ['apply',10], ['teacher',5]]) {
      await click(document.getElementById('fraction-mode-tab-' + mode));
      expect(tabs()).toHaveLength(mode === 'teacher' ? 5 : 4);
      if (mode !== 'teacher') {
        expect(more().getAttribute('aria-expanded')).toBe('false');
        await click(more());
        expect(more().getAttribute('aria-expanded')).toBe('true');
      }
      expect(tabs()).toHaveLength(count);
      for (const id of tabs().map(button => button.id)) {
        await click(document.getElementById(id));
        expect(selected().id).toBe(id);
        const panel = document.getElementById('fraction-section-panel');
        expect(panel.getAttribute('aria-labelledby')).toBe(id);
        expect(panel.textContent.trim().length).toBeGreaterThan(10);
      }
    }
  });

  it('keeps selected secondary activities visible and leaves saved math work intact', async () => {
    const state = await mount({ navMode: 'learn', tab: 'cra', num1: 7, den1: 4, score: { correct: 3, total: 5 }, opInputDraft: { values: { den2: '' } } });
    expect(selected().textContent).toContain('Build, draw & write');
    expect(tabs()).toHaveLength(5);
    await click(more());
    await click(more());
    expect(selected().id).toBe('fraction-section-tab-cra');
    expect(state()).toMatchObject({ num1: 7, den1: 4, score: { correct: 3, total: 5 }, opInputDraft: { values: { den2: '' } } });
    expect(document.getElementById('root').textContent).toContain('Practice score: 3/5');
  });

  it('moves keyboard focus through the currently visible activities and expanded list', async () => {
    await mount({}, { isTeacherMode: true });
    await key(selected(), 'End');
    expect(selected().id).toBe('fraction-section-tab-wall');
    expect(document.activeElement).toBe(selected());
    await click(more());
    await key(selected(), 'End');
    expect(selected().id).toBe('fraction-section-tab-sliderMixer');
    await key(selected(), 'ArrowRight');
    expect(selected().id).toBe('fraction-section-tab-practice');
    await key(document.getElementById('fraction-mode-tab-learn'), 'End');
    expect(selected().id).toBe('fraction-section-tab-standardsPlanning');
    expect(document.activeElement.id).toBe('fraction-mode-tab-teacher');
  });

  it('number shortcuts switch both the focus and activity', async () => {
    const state = await mount({ navMode: 'teacher', tab: 'myAccount' });
    for (const [number, mode, tab] of [['3','practice','operations'],['6','learn','wall'],['2','practice','compare'],['1','learn','practice'],['4','practice','equivalents'],['5','practice','converter']]) {
      // WCAG 2.1.4: shortcuts act only while focus is inside the tool.
      await key(document.querySelector('[data-fractions-root]'), number);
      expect(state()).toMatchObject({ navMode: mode, tab });
      expect(selected().id).toBe('fraction-section-tab-' + tab);
    }
  });

  it('does not intercept editing fields or modified browser shortcuts', async () => {
    const state = await mount({ navMode: 'learn', tab: 'practice' });
    for (const tag of ['input','textarea','select']) {
      const field = document.createElement(tag);
      document.body.appendChild(field);
      await key(field, '3');
      expect(state().tab).toBe('practice');
    }
    await key(document.body, '3', { ctrlKey: true });
    await key(document.body, '3', { altKey: true });
    await key(document.body, '3', { metaKey: true });
    expect(state().tab).toBe('practice');
  });

  it('keeps guidance relevant and preserves the optional learning path', async () => {
    await mount();
    await click(more());
    await click(document.getElementById('fraction-section-tab-reference'));
    expect(document.querySelector('[data-fraction-guidance]')).toBeNull();
    expect(document.getElementById('fraction-section-panel').textContent).toContain('Vocabulary');
    const path = [...document.querySelectorAll('details')].find(item => item.querySelector('summary')?.textContent === 'Follow a learning path');
    expect(path).toBeTruthy();
    await click([...path.querySelectorAll('button')].find(button => button.textContent === '4. Explore operations'));
    expect(selected().id).toBe('fraction-section-tab-operations');
    expect(document.querySelector('[data-fraction-guidance]').textContent).toContain('Choose an operation and enter two fractions');
  });
});

describe('Fraction Lab checked progress', () => {
  const find = selector => document.querySelector(selector);
  const button = name => find('[data-frv-btn="' + name + '"]');
  const choice = name => find('[data-fraction-choice="' + name + '"]');
  const row = id => find('[data-fraction-skill="' + id + '"]').textContent;
  const byText = text => [...document.querySelectorAll('button')].find(b => b.textContent.includes(text));
  const seeReport = async () => {
    await click(find('#fraction-mode-tab-teacher'));
    await click(find('#fraction-section-tab-printAssess'));
    await click(byText('Reports'));
    return find('#fraction-section-panel pre').textContent;
  };
  const enter = async text => {
    const input = find('[aria-label="Word problem answer"]');
    await React.act(() => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, text);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await click([...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Check'));
  };

  const listen = () => find('[data-fraction-listen]');
  const words = () => find('[data-fraction-words]');
  const storyText = () => find('[data-word-story]').textContent;
  const speechPlayer = () => {
    let id = 0;
    const player = {
      speak: vi.fn(() => Promise.resolve(++id)),
      getCurrentId: () => id,
      stop: vi.fn(() => { id = null; }),
      update(currentId, status) {
        id = currentId;
        window.dispatchEvent(new CustomEvent('allo-speech-state', {
          detail: { currentId, status, isPlaying: status === 'playing' },
        }));
      },
    };
    vi.stubGlobal('AlloSpeechPlayer', player);
    return player;
  };

  it('reads only the printed comparison, without hinting, simplifying or recording an attempt', async () => {
    const voice = speechPlayer();
    const state = await mount({ navMode: 'practice', tab: 'compare' });
    await click(button('practice-pairs'));
    const before = JSON.stringify(state());
    await click(words());
    expect(find('[data-fraction-reader]').textContent).toContain('two thirds and three eighths');
    expect(find('[data-fraction-pair]').textContent.match(/Which fraction is greater/g)).toHaveLength(1);
    await click(listen());
    expect(voice.speak).toHaveBeenCalledWith(
      'Compare two thirds and three eighths. Which fraction is greater, or are they equal?',
      { language: 'English', locale: 'en-US' });
    expect(listen().textContent).toBe('Stop reading');
    expect(find('[data-frv-benchmark]')).toBeNull();
    expect(JSON.stringify(state())).toBe(before);
    await click(choice('a'));
    expect(state().skillChecks.compare.first).toBe(1);
    await click(button('next-pair'));
    expect(voice.stop).toHaveBeenCalledTimes(1);
    expect(words().textContent).toBe('In words');
    await click(listen());
    expect(voice.speak.mock.calls[1][0]).toContain('two fifths and five eighths');
    await click(listen());
    expect(voice.stop).toHaveBeenCalledTimes(2);
    await click(choice('b'));
    await click(button('next-pair'));
    await click(choice('b'));
    await click(button('next-pair'));
    await click(listen());
    expect(voice.speak.mock.calls[2][0]).toBe('Compare three fourths and six eighths. Which fraction is greater, or are they equal?');
  });

  it('keeps mixed numbers, money and percentages intact in the words for every printed story', async () => {
    const voice = speechPlayer();
    const state = await mount({ navMode: 'apply', tab: 'wordproblems' });
    for (let i = 0; i < 55; ++i) {
      const printed = storyText();
      const before = JSON.stringify(state());
      if (words()) await click(words());
      const verbal = storyText();
      expect(verbal, printed).not.toMatch(/[0-9$%/]|NaN|undefined/);
      if (i === 0) expect(verbal).toContain('three fourths of a cup of sugar');
      if (i === 10) expect(verbal).toContain('one dollar and fifty cents');
      if (i === 11) expect(verbal).toContain('two and one third cups');
      if (i === 29) expect(verbal).toContain('twenty-five percent');
      await click(listen());
      expect(voice.speak.mock.calls[i][0]).toBe(verbal);
      if (words()) await click(words());
      expect(storyText()).toBe(printed);
      expect(JSON.stringify(state())).toBe(before);
      await click(find('[aria-label="Next problem"]'));
    }
    expect(voice.stop).toHaveBeenCalledTimes(55);
    expect(state().wpHistory || {}).toEqual({});
  }, 30000);

  it('keeps typed answers, hints and solutions out of audio and stops only the current reader', async () => {
    const voice = speechPlayer();
    const state = await mount({ tab: 'wordproblems', navMode: 'apply', wpAnswer: 'private scratch answer' });
    await click(byText('Show hint'));
    await click(listen());
    expect(voice.speak.mock.calls[0][0]).toBe('A cookie recipe calls for three fourths of a cup of sugar. If you want to make half the recipe, how much sugar do you need?');
    expect(state().wpAnswer).toBe('private scratch answer');
    await React.act(() => voice.update(97, 'playing'));
    expect(listen().textContent).toBe('Listen');
    await click(find('[aria-label="Next problem"]'));
    await React.act(() => root.unmount());
    root = null;
    expect(voice.stop).not.toHaveBeenCalled();
  });

  it('can retry a failed voice without revealing the solution, scoring a hint or reacting to a late failure', async () => {
    const voice = speechPlayer();
    let reject;
    voice.speak.mockImplementationOnce(() => {
      voice.update(14, 'playing');
      return new Promise((_, fail) => { reject = fail; });
    });
    const state = await mount({ navMode: 'apply', tab: 'wordproblems' });
    await click(listen());
    await React.act(() => voice.update(14, 'error'));
    expect(storyText()).toContain('three fourths');
    expect(find('[data-fraction-reader] [role="status"]').textContent).toContain('Audio is unavailable');
    await click(listen());
    await React.act(() => reject(new Error('older failure')));
    expect(listen().textContent).toBe('Stop reading');
    await React.act(() => voice.update(null, 'idle'));
    expect(listen().textContent).toBe('Listen');
    expect(find('[data-fraction-reader] [role="status"]').textContent).toBe('');
    expect(state().wpHistory || {}).toEqual({});
    await enter('3/8');
    expect(state().skillChecks.word.first).toBe(1);
  });

  it('keeps the story readable without a player or when muted and honors a mute during playback', async () => {
    vi.stubGlobal('AlloSpeechPlayer', undefined);
    const state = await mount({ navMode: 'apply', tab: 'wordproblems' });
    await click(listen());
    expect(storyText()).toContain('three fourths');
    const voice = speechPlayer();
    vi.stubGlobal('__alloIsGlobalMuted', () => true);
    await click(listen());
    expect(find('[data-fraction-reader] [role="status"]').textContent).toContain('muted');
    expect(voice.speak).not.toHaveBeenCalled();
    vi.stubGlobal('__alloIsGlobalMuted', () => false);
    await click(listen());
    await React.act(() => window.dispatchEvent(new CustomEvent('alloflow-mute-changed', { detail: { muted: true } })));
    expect(voice.stop).toHaveBeenCalledTimes(1);
    expect(listen().textContent).toBe('Listen');
    expect(state().wpHistory || {}).toEqual({});
  });

  it('keeps a retry visible when strips appear above the focused comparison choice', async () => {
    await mount({ navMode: 'practice', tab: 'compare', comparisonLesson: { open: true } });
    const answer = choice('b');
    answer.scrollIntoView = vi.fn();
    answer.focus();
    await click(answer);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(find('[data-frv-benchmark]')).toBeTruthy();
    expect(document.activeElement).toBe(answer);
    expect(answer.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
    expect(answer.disabled).toBe(false);
  });

  it('does not pull the learner back to a choice after they leave it', async () => {
    await mount({ navMode: 'practice', tab: 'compare', comparisonLesson: { open: true } });
    const answer = choice('b');
    answer.scrollIntoView = vi.fn();
    answer.focus();
    await React.act(() => {
      answer.click();
      button('leave-pairs').focus();
    });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(answer.scrollIntoView).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(button('leave-pairs'));
  });

  it('offers another pair at the same level and distinguishes first, hinted, revised and worked responses', async () => {
    const state = await mount({ navMode: 'practice', tab: 'compare' }, { isTeacherMode: true });
    await click(button('practice-pairs'));
    expect(find('[data-fraction-pair]').textContent).not.toContain('above half');
    expect(find('[data-frv-benchmark]')).toBeNull();
    await click(choice('b'));
    expect(find('[data-fraction-pair]').textContent).toContain('First choice 3/8');
    expect(find('[data-frv-benchmark]')).toBeTruthy();
    expect(find('[data-fraction-pair]').textContent).not.toContain('above half');
    await click(button('leave-pairs'));
    await click(button('practice-pairs'));
    await click(choice('a'));
    expect(find('[data-fraction-pair]').textContent).toContain('2/3 is above half');
    expect(choice('b').disabled).toBe(true);
    await click(button('next-pair'));
    await click(button('show-pair'));
    await click(choice('b'));
    await click(button('next-pair'));
    expect([choice('a').textContent, choice('b').textContent]).toEqual(['3/5', '3/4']);
    await click(choice('a'));
    await click(choice('equal'));
    expect(find('[data-fraction-pair]').textContent).toContain('3/4 is greater');
    await click(choice('b'));
    await click(button('next-pair'));
    await React.act(() => { choice('equal').click(); choice('equal').click(); });
    expect(find('[data-comparison-review]').querySelectorAll('li')).toHaveLength(4);
    expect(find('[data-comparison-next]').textContent).toContain('shaded pieces');
    expect(state().skillChecks.compare).toEqual({ checked: 4, first: 1, supported: 1, revised: 1, worked: 1 });
    expect(state().score).toBeUndefined();
    await click(button('next-pair'));
    expect(choice('a').textContent).toBe('5/12');
    expect(choice('b').textContent).toBe('6/10');
    expect(find('[data-frv-benchmark]')).toBeNull();
    const text = await seeReport();
    expect(row('compare')).toContain('1 of 4 correct on the first try without help');
    expect(text).toContain('Compare fractions — 1 of 4');
    expect(text).toContain('1 corrected before seeing the answer');
    expect(text).toContain('1 solved after seeing the steps or answer');
    expect(text).not.toContain('Standards linked to checked word problems — 5.NF.B.6');
    expect(text).toContain('First chose 3/8, then 2/3');
    expect(text).toContain('shaded pieces');
  });

  it('keeps models, ordering, tutor questions and old totals separate in learner progress', async () => {
    const state = await mount({ tab: 'myAccount', navMode: 'practice', maSub: 'mastery',
      score: { correct: 19, total: 20 }, aiAsked: 10, convertCount: 30, opsSolved: 14,
      skillChecks: { ordering: { first: 2, checked: 3 }, compare: { supported: 1, checked: 1 } } });
    for (const id of ['identify', 'word', 'toDecimal']) expect(row(id)).toContain('No checks yet');
    expect(row('compare')).toContain('0 of 1 correct');
    expect(row('compare')).toContain('1 correct on the first try with a model');
    expect(row('ordering')).toContain('2 of 3 correct');
    await click(button('review-compare'));
    expect(state().tab).toBe('compare');
    expect(choice('a')).toBeTruthy();
  });

  it('keeps one first score when revising a mixed challenge with identical numerators', async () => {
    const state = await mount({ tab: 'practice', navMode: 'learn',
      challenge: { type: 'compare', pair: [2, 3, 2, 5], answer: 'a' } });
    expect(find('input[aria-label="Your answer"]')).toBeNull();
    await click(choice('b'));
    await click(choice('a'));
    expect(state().skillChecks.compare).toMatchObject({ checked: 1, first: 0, revised: 1 });
    expect(state().score).toEqual({ correct: 0, total: 1 });
    expect(state().challenge.turn.first).toBe('b');
  });

  it.each([
    [['a', 'a', 'b', 'equal'], 'Mark one half'],
    [['a', 'b', 'b', 'a'], 'on the same number line'],
    [['b', 'b', 'b', 'equal'], 'two other fractions']
  ])('chooses the next explanation using the later example (%j)', async (answers, expected) => {
    await mount({ tab: 'compare', navMode: 'practice' });
    await click(button('practice-pairs'));
    for (const [i, answer] of answers.entries()) {
      const key = ['a', 'b', 'b', 'equal'][i];
      await click(choice(answer));
      if (answer !== key) await click(choice(key));
      if (i < answers.length - 1) await click(button('next-pair'));
    }
    expect(find('[data-comparison-next]').textContent).toContain(expected);
    if (answers[0] === 'b') expect(find('[data-comparison-review]').textContent).toContain('before a hint');
  });

  it('records the always-visible comparison model as support, separately from ordering', async () => {
    const state = await mount({ tab: 'compare', navMode: 'practice', opsSolved: 99,
      quiz: { n1: 1, d1: 2, n2: 1, d2: 3, answer: '1/2', opts: ['1/2', '1/3', 'They are equal'], answered: false } });
    await click([...document.querySelectorAll('button')].find(b => b.textContent === '1/2'));
    expect(state().skillChecks.compare).toMatchObject({ checked: 1, first: 0, supported: 1 });
    expect(state().skillChecks.ordering?.checked || 0).toBe(0);
    expect(state().badges?.operations5).toBeFalsy();
  });

  it('awards the existing ordering badge for the fifth independent ordering check', async () => {
    const state = await mount({ tab: 'practice', navMode: 'learn', answer: '3',
      skillChecks: { ordering: { first: 4, checked: 4 } },
      challenge: { type: 'ordering', question: 'Which numerator comes first?', answer: 3 } });
    await click(find('[data-mixed-challenge-answer]').parentElement.querySelector('button'));
    expect(state().skillChecks.ordering).toMatchObject({ checked: 5, first: 5 });
    expect(state().skillChecks.compare?.checked || 0).toBe(0);
    expect(state().badges.operations5).toBe(true);
  });

  it('returns from progress to the next unfinished check without revealing a cue or losing the first score', async () => {
    const state = await mount({ tab: 'myAccount', navMode: 'practice', maSub: 'mastery',
      wpIdx: 3, wpFilter: 'all', wpGrade: 'easy',
      wpHistory: { 'cookie-recipe-half': { checked: true }, 'pizza-leftover': { checked: true }, 'other-item': { checked: true } },
      score: { total: 2, correct: 0 }, skillChecks: { word: { checked: 2, first: 0 } } });
    expect(row('word')).toContain('Half the cookie recipe');
    expect(row('word')).toContain('2 to revisit');
    expect(row('word')).not.toContain('Split each quarter');
    await click(button('review-word'));
    expect(state()).toMatchObject({ wpFilter: 'all', wpGrade: 'easy', wpIdx: 0, wpAnswer: '' });
    expect(storyText()).toContain('cookie recipe');
    expect(find('[data-word-model]')).toBeNull();
    await enter('3/8');
    expect(state().wpHistory['cookie-recipe-half'].result).toBe('revised');
    expect(button('word-retry').textContent).toContain('Pizza leftover');
    await click(button('word-retry'));
    expect(storyText()).toContain('Maria');
    await enter('5/8');
    expect(button('word-retry')).toBeNull();
    expect(state().score).toEqual({ total: 2, correct: 0 });
    expect(state().skillChecks.word).toMatchObject({ checked: 2, revised: 2 });
  });

  it('labels an out-of-filter retry before clearing filters and preserves the wrong first check', async () => {
    const state = await mount({ tab: 'myAccount', navMode: 'practice', maSub: 'mastery',
      wpFilter: 'cooking', wpGrade: 'hard', wpHistory: { 'reading-book': { checked: true } } });
    expect(row('word')).toContain('No first-try score is available');
    expect(row('word')).not.toContain('No checks yet');
    expect(button('review-word').textContent).toMatch(/Clear filters/);
    expect(state().wpFilter).toBe('cooking');
    await click(button('review-word'));
    expect(state()).toMatchObject({ wpFilter: 'all', wpGrade: 'all', wpIdx: 16 });
    expect(storyText()).toContain('200 pages');
    expect(find('[data-word-progress]').textContent).toContain('first try');
    await click(byText('Show hint'));
    expect(find('[data-fraction-word]').textContent).not.toContain('120 pages');
    await click(byText('Show worked step'));
    await click(byText('Show worked step'));
    expect(find('[data-fraction-word]').textContent).toContain('read 120 pages');
    expect(find('[data-fraction-word]').textContent).not.toContain('80 pages left');
    await enter('120');
    expect(state().wpHistory['reading-book'].result).toBe('worked');
  });

  it('keeps a partially written answer instead of jumping to another story', async () => {
    const state = await mount({ tab: 'myAccount', navMode: 'practice', maSub: 'mastery',
      wpIdx: 1, wpAnswer: '5/', wpHistory: { 'cookie-recipe-half': { checked: true } } });
    expect(button('review-word').textContent).toBe('Continue my answer');
    await click(button('review-word'));
    expect(storyText()).toContain('Maria');
    expect(find('[data-word-answer]').value).toBe('5/');
    await enter('5/8');
    expect(button('word-retry').textContent).toContain('Half the cookie recipe');
    expect(state().wpHistory['pizza-leftover'].result).toBe('first');
    expect(JSON.stringify(state().wpHistory)).not.toContain('5/8');
  });

  it('suggests new quantities after a worked example and retires the suggestion after an independent check', async () => {
    const state = await mount({ tab: 'myAccount', navMode: 'practice', maSub: 'mastery',
      wpHistory: { 'cookie-recipe-half': { worked: true, hint: true } } }, { isTeacherMode: true });
    expect(find('[data-word-next="fresh"]').textContent).toContain('Movie running time');
    expect(row('word')).not.toContain('half-hour blocks');
    await click(button('review-word'));
    expect(storyText()).toContain('movie');
    expect(find('[data-word-model]')).toBeNull();
    await enter('1');
    expect(state().wpHistory['movie-time'].result).toBe('first');
    expect(state().score).toEqual({ correct: 1, total: 1 });
    const report = await seeReport();
    expect(report).not.toContain('It uses the same idea');
    expect(report).not.toContain('to revisit');
    expect(find('[data-word-next]')).toBeNull();
  });

  it('offers a teacher a specific first cue without putting a student response in the report', async () => {
    const state = await mount({ tab: 'wordproblems', navMode: 'apply', wpIdx: 16 }, { isTeacherMode: true });
    await enter('193');
    const report = await seeReport();
    expect(find('[data-word-next="retry"]').textContent).toContain('Divide the book into five equal groups');
    expect(report).toContain('Reading progress');
    expect(report).toContain('Divide the book into five equal groups');
    expect(report).not.toMatch(/\b193\b/);
    expect(report).not.toContain('120 pages');
    expect(state().wpHistory['reading-book']).toMatchObject({ checked: true, solved: false });
  });

  it('keeps earlier solved-only history as activity without inferring support or an independent example', async () => {
    await mount({ tab: 'myAccount', navMode: 'practice', maSub: 'mastery',
      wpHistory: { 'cookie-recipe-half': { checked: true, solved: true }, 'movie-time': { hint: true } } });
    expect(button('review-word').textContent).toBe('Practice word problems');
    expect(row('word')).not.toContain('to revisit');
    expect(row('word')).not.toContain('different numbers');
  });

  it('offers a picture before worked steps and a fresh story that uses the same strategy', async () => {
    const state = await mount({ tab: 'wordproblems', navMode: 'apply' });
    const story = () => find('[data-word-story]').textContent;
    expect(find('[data-fraction-word]').textContent).not.toContain('5.NF.');
    await enter('3/4');
    expect(find('[data-fraction-word]').textContent).toContain('two half batches');
    await click(byText('Show hint'));
    expect(find('[data-word-model]').textContent).toContain('splits each column in half');
    expect(find('[data-word-model]').querySelectorAll('[data-frv-piece="filled"]')).toHaveLength(3);
    expect(find('[data-fraction-word]').textContent).not.toContain('3/8');
    await enter('3/8');
    expect(state().skillChecks.word).toMatchObject({ checked: 1, first: 0, revised: 1, worked: 0 });
    await click(button('word-related'));
    expect(story()).toContain('movie');
    expect(find('[aria-label="Word problem answer"]').value).toBe('');
    expect(find('[data-word-model]')).toBeNull();
    await enter('1');
    expect(state().skillChecks.word).toMatchObject({ checked: 2, first: 1, revised: 1 });
    expect(button('word-related')).toBeNull();
  });

  it('keeps the active context and level instead of silently dropping an empty filter', async () => {
    const state = await mount({ tab: 'wordproblems', navMode: 'apply', wpFilter: 'cooking', wpGrade: 'hard' });
    expect(find('[data-word-story]')).toBeNull();
    expect(find('[data-fraction-word]').textContent).toContain('No problems match');
    await click(button('word-reset'));
    expect(state().wpFilter).toBe('all');
    expect(state().wpGrade).toBe('all');
    const selector = find('[aria-label="Context filter"]');
    await React.act(() => {
      selector.value = 'cooking';
      selector.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await enter('3/8');
    expect(button('word-related')).toBeNull();
    await click(find('[aria-label="Next problem"]'));
    expect(find('[data-word-story]').textContent).toContain('muffin');
  });

  it('matches each story to a visual hint without advancing a score or revealing a worked answer', async () => {
    const state = await mount({ tab: 'wordproblems', navMode: 'apply' }, { isTeacherMode: true });
    const stories = new Set();
    const count = find('[data-word-picker]').options.length;
    expect(count).toBe(55);
    for (let i = 0; i < count; i++) {
      const text = find('[data-fraction-word]').textContent;
      const story = find('[data-word-story]').textContent;
      stories.add(story);
      if (/ribbon|pitcher/.test(story)) expect(text).toContain('6.NS.A.1');
      if (/apples/.test(story)) expect(text).toContain('5.NF.B.7');
      if (/bathroom|area of the garden/.test(story)) expect(text).toContain('5.NF.B.4.b');
      if (/planting row|painters|feet of rope/.test(story)) expect(text).toContain('6.NS.A.1');
      expect(story.match(/\?/g)).toHaveLength(1);
      await click(byText('Show hint'));
      const diagram = find('[data-word-model] svg');
      expect(diagram.getAttribute('role')).toBe('img');
      expect(diagram.getAttribute('aria-label')).toBe(find('[data-word-model] figcaption').textContent);
      expect(diagram.outerHTML).not.toMatch(/NaN|Infinity|undefined|\{\w+\}/);
      await click(find('[aria-label="Next problem"]'));
    }
    expect(stories.size).toBe(count);
    expect(new Set(Object.keys(state().wpHistory)).size).toBe(count);
    expect(find('[data-word-picker]').selectedIndex).toBe(0);
    expect(Object.values(state().wpHistory).every(row => row.hint && !row.worked && !row.checked)).toBe(true);
    expect(state().score).toBeUndefined();
  });

  const chooseStory = async title => {
    const picker = find('[data-word-picker]');
    const option = [...picker.options].find(item => item.textContent.split(' · ')[0].endsWith('. ' + title));
    expect(option, title).toBeTruthy();
    await React.act(() => {
      picker.value = option.value;
      picker.dispatchEvent(new Event('change', { bubbles: true }));
    });
  };

  it('keeps feedback with the selected problem and can retry an earlier miss from the list', async () => {
    const state = await mount({ tab: 'wordproblems', navMode: 'apply' }, { isTeacherMode: true });
    expect(find('[data-word-picker]').options.length).toBe(55);
    await chooseStory('Sale discount');
    expect(find('[data-word-story]').textContent).toContain('25%');
    await enter('$60');
    expect(find('[data-fraction-word]').textContent).toContain('sale price');
    expect(find('[data-word-picker]').selectedOptions[0].textContent).toContain('Try again');
    await chooseStory('Birthday money');
    expect(find('[aria-label="Word problem answer"]').value).toBe('');
    expect(find('[data-fraction-word]').textContent).not.toContain('sale price');
    await enter('20');
    expect(find('[data-fraction-word]').textContent).toContain('amount spent');
    await chooseStory('Sale discount');
    expect(find('[data-word-progress]').textContent).toContain('first try');
    await enter('$20.00');
    expect(find('[data-word-picker]').selectedOptions[0].textContent).toContain('Solved');
    await click(button('word-related'));
    expect(find('[data-word-story]').textContent).toContain('tip');
    await enter('$9.60');
    expect(state().score).toMatchObject({ total: 3, correct: 1 });
    expect(state().skillChecks.word).toMatchObject({ checked: 3, first: 1, revised: 1 });
    const report = await seeReport();
    expect(report).toContain('6.RP.A.3.c');
    expect(report).toContain('5.NF.B.6');
    expect(report).not.toContain('6.NS.A.1');
  });

  it('distinguishes sharing an amount among people from measuring how many groups fit', async () => {
    const state = await mount({ tab: 'wordproblems', navMode: 'apply' });
    await chooseStory('Cookie split');
    await click(byText('Show hint'));
    expect(find('[data-word-model="equal-shares"]').textContent).toContain('3 whole bars');
    expect(document.querySelectorAll('[data-word-model] [data-frv-piece]')).toHaveLength(12);
    await enter('3/4');
    await click(button('word-related'));
    expect(find('[data-word-story]').textContent).toContain('painters');
    await enter('3/8');
    expect(find('[data-fraction-word]').textContent).toContain('Multiply your share');
    await click(byText('Show hint'));
    expect(document.querySelectorAll('[data-word-model] [data-frv-piece="filled"]')).toHaveLength(3);
    await enter('1/8');
    await chooseStory('Rope cuts');
    await enter('13 1/2');
    expect(find('[data-fraction-word]').textContent).toContain('more than one whole');
    await click(byText('Show hint'));
    expect(find('[data-word-model="groups"]').textContent).toContain('9 wholes');
    await enter('6');
    expect(state().skillChecks.word).toMatchObject({ checked: 3, first: 0, supported: 1, revised: 2 });
  });

  it('models the actual starting amount and handles collections that do not fit four rows', async () => {
    await mount({ tab: 'wordproblems', navMode: 'apply' });
    await chooseStory('Water jug');
    await enter('7/10');
    expect(find('[data-fraction-word]').textContent).toContain('between the ends');
    await click(byText('Show hint'));
    expect(find('[data-word-model="difference"]').textContent).toContain('7/10');
    expect(document.querySelectorAll('[data-word-model] [data-frv-piece]')).toHaveLength(20);
    await enter('2/5');
    await chooseStory('Basketball shots');
    await click(byText('Show hint'));
    const dots = [...document.querySelectorAll('[data-word-model] circle')];
    expect(dots).toHaveLength(25);
    expect(new Set(dots.map(dot => dot.getAttribute('cx'))).size).toBe(5);
    expect(new Set(dots.map(dot => dot.getAttribute('cy'))).size).toBe(5);
    await enter('15/25');
    await chooseStory('Class period');
    await click(byText('Show hint'));
    expect(find('[data-word-model="time-part"]').textContent).toContain('ten minutes');
    expect(document.querySelectorAll('[data-word-model] [data-frv-piece]')).toHaveLength(6);
  });

  it('uses targeted feedback for a known error and scores only the requested quantity', async () => {
    const state = await mount({ tab: 'wordproblems', navMode: 'apply', wpIdx: 16 });
    expect(find('[data-word-story]').textContent).toMatch(/How many pages have you read\?$/);
    await enter('80');
    expect(find('[data-fraction-word]').textContent).toContain('how many pages are left');
    await enter('120');
    expect(state().skillChecks.word).toMatchObject({ checked: 1, first: 0, revised: 1 });
  });

  it('scores a keyboard fraction and a localized money entry without scoring ambiguous input', async () => {
    const state = await mount({ tab: 'wordproblems', navMode: 'apply' });
    await enter('½½');
    expect(state().score).toBeUndefined();
    await enter('⅜');
    expect(state().skillChecks.word).toMatchObject({ checked: 1, first: 1 });
    expect(state().wpAnswer).toBe('⅜');
    await chooseStory('Restaurant tip');
    await enter('$9,600');
    expect(state().score).toEqual({ correct: 1, total: 1 });
    await enter('$٩٫٦٠');
    expect(state().score).toEqual({ correct: 2, total: 2 });
    expect(state().skillChecks.word).toMatchObject({ checked: 2, first: 2 });
  });

  it('persists a prior check across navigation and only reports the standards that were checked', async () => {
    const state = await mount({ tab: 'wordproblems', navMode: 'apply' }, { isTeacherMode: true });
    await enter('1/0');
    expect(state().skillChecks).toBeUndefined();
    await enter('2/8');
    await click(find('[aria-label="Next problem"]'));
    await click(find('[aria-label="Previous problem"]'));
    await enter('3/8');
    await enter('6/16');
    expect(state().score).toEqual({ correct: 0, total: 1 });
    expect(state().skillChecks.word).toMatchObject({ checked: 1, revised: 1, worked: 0 });
    const report = await seeReport();
    expect(report).toContain('Standards linked to checked word problems — 5.NF.B.6');
    expect(report).not.toContain('3.NF.A.1');
    expect(report).toContain('Word problems — 0 of 1');
  });

  it('remembers worked answers even if the learner types invalid input and changes problems', async () => {
    const xp = vi.fn();
    const state = await mount({ tab: 'wordproblems', navMode: 'apply' }, { awardXP: xp });
    await click(byText('Show solution'));
    await enter('3/');
    await click(find('[aria-label="Next problem"]'));
    await click(find('[aria-label="Previous problem"]'));
    await enter('3/8');
    expect(state().score).toBeUndefined();
    expect(state().skillChecks.word).toMatchObject({ checked: 0, worked: 1, first: 0 });
    expect(xp.mock.calls.some(args => args.includes('fractionWordProblem'))).toBe(false);
    await click(find('[aria-label="Next problem"]'));
    await click(byText('Show hint'));
    await enter('5/8');
    expect(state().skillChecks.word).toMatchObject({ checked: 1, worked: 1, first: 0, supported: 1 });
  });
});

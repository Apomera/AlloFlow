// Fill the Gap: glossary words go back into sentences from the source passage (no AI).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, afterEach, describe, it, expect, vi } from 'vitest';
import { React, ReactDOMClient, act, mountGame, loadGames } from './helpers/games_live_harness.js';
const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require('./helpers/glossary_media_fixture.cjs');

// ALLO_GLOSSARY_VIEW_CANDIDATE lets a mutation check load another build of the view.
function loadView() {
  if (window.AlloModules?.GlossaryView) return;
  const file = process.env.ALLO_GLOSSARY_VIEW_CANDIDATE || 'view_glossary_module.js';
  new Function(readFileSync(resolve(process.cwd(), file), 'utf8'))();
}

const PASSAGE = [
  '# The Water Cycle',
  '',
  'The sun warms the ocean every single day. Warm water **evaporates** into the air as invisible vapor.',
  'High in the sky, the vapor cools and condensation forms tiny droplets. Many droplets together make clouds that float overhead.',
  '- When clouds get heavy, precipitation falls back to the ground as rain or snow.',
  'A [rainbow](https://example.com) can appear after the storm passes by.',
  '| Stage | Meaning |',
].join('\n');

let cleanup;
beforeAll(() => { window.React = React; loadGames(); loadView(); });
afterEach(() => { cleanup?.(); cleanup = null; vi.restoreAllMocks(); });

const fillGap = () => window.AlloModules.GlossaryFillGap;

describe('Fill the Gap sentence matching', () => {
  it('finds whole-word, case-insensitive matches with simple inflections and leaves out unmatched words', () => {
    const items = fillGap().buildItems([
      { term: 'Evaporate' }, { term: 'cloud' }, { term: 'Condensation' }, { term: 'precipitation' }, { term: 'glacier' }, { term: 'rain' }, { term: 'bow' },
    ], PASSAGE);
    const byTerm = Object.fromEntries(items.map(item => [item.term, item]));
    expect(byTerm.Evaporate.forms).toEqual(['evaporates']);
    expect(byTerm.Evaporate.sentence).toBe('Warm water evaporates into the air as invisible vapor.');
    expect(byTerm.cloud.forms[0].toLowerCase()).toBe('clouds');
    expect(byTerm.Condensation.forms).toEqual(['condensation']);
    expect(byTerm.glacier).toBeUndefined();
    // "bow" must not match inside "rainbow"; "rain" matches the whole word only.
    expect(byTerm.bow).toBeUndefined();
    expect(byTerm.rain.sentence).toContain('as rain or snow');
    // Markdown and list markers are removed from the sentence.
    expect(byTerm.precipitation.sentence.startsWith('When clouds get heavy')).toBe(true);
    for (const item of items) {
      expect(item.parts).toHaveLength(item.forms.length + 1);
      expect(item.parts.join('') + item.forms.join('')).not.toMatch(/[*#|]/);
    }
  });

  it('handles -ed, -ing, -ies and doubled-consonant forms and prefers the shorter sentence', () => {
    const passage = 'The farmer studied the soil carefully last spring. Studies show soil matters. The kids were stopping to look at it for a long time today. We are planting seeds in the garden today.';
    const items = fillGap().buildItems([{ term: 'study' }, { term: 'stop' }, { term: 'plant' }], passage);
    const byTerm = Object.fromEntries(items.map(item => [item.term, item]));
    expect(byTerm.study.sentence).toBe('Studies show soil matters.');
    expect(byTerm.stop.forms).toEqual(['stopping']);
    expect(byTerm.plant.forms).toEqual(['planting']);
  });

  it('falls back to the source sentence saved on the entry and returns nothing for an empty passage', () => {
    expect(fillGap().buildItems([{ term: 'erosion' }], '')).toEqual([]);
    const items = fillGap().buildItems([{ term: 'erosion', contextSentence: 'Over time, erosion wears the rock away.' }], '');
    expect(items[0].forms).toEqual(['erosion']);
    expect(fillGap().minimum).toBe(3);
  });

  it('never makes a gap in a title, heading or label: a sentence must end like one and not shout the word', () => {
    // 2026-11-30: a source fetched from a dictionary page gave "SCRIVENER Definition & Meaning" as the gap sentence.
    const passage = [
      'SCRIVENER Definition & Meaning',
      'Scrivener: a professional copyist',
      'SCRIVENER WORK WAS SLOW AND CAREFUL.',
      'Before printing, a scrivener copied deeds and letters by hand for people who could not write.',
    ].join('\n');
    expect(fillGap().sentences(passage)).not.toContain('SCRIVENER Definition & Meaning');
    expect(fillGap().sentences(passage)).not.toContain('Scrivener: a professional copyist');
    const [item] = fillGap().buildItems([{ term: 'scrivener' }], passage);
    expect(item.sentence).toBe('Before printing, a scrivener copied deeds and letters by hand for people who could not write.');
    // Only titles in the passage: no item, rather than a gap in a heading.
    expect(fillGap().buildItems([{ term: 'scrivener' }], 'SCRIVENER Definition & Meaning\nScrivener Synonyms')).toEqual([]);
    // An all-caps term (an acronym) may still appear in capitals.
    const [nasa] = fillGap().buildItems([{ term: 'NASA' }], 'NASA sent the rover to Mars in 2020.');
    expect(nasa.forms).toEqual(['NASA']);
  });
});

const ITEMS = [
  { term: 'evaporate', sentence: 'Warm water evaporates into the air.', parts: ['Warm water ', ' into the air.'], forms: ['evaporates'] },
  { term: 'cloud', sentence: 'Many droplets make a cloud overhead.', parts: ['Many droplets make a ', ' overhead.'], forms: ['cloud'] },
  { term: 'precipitation', sentence: 'Then precipitation falls to the ground.', parts: ['Then ', ' falls to the ground.'], forms: ['precipitation'] },
];
const click = el => { expect(el).toBeTruthy(); act(() => { el.click(); }); };
const currentItem = container => {
  const text = container.querySelector('[data-fill-gap-sentence]').textContent;
  return ITEMS.find(item => text.startsWith(item.parts[0].trim()));
};

describe('Fill the Gap game', () => {
  it('shows a fixed-width blank that does not reveal the word length or first letter', () => {
    const game = mountGame('FillTheGapGame', { data: ITEMS, onClose: vi.fn() });
    cleanup = game.unmount;
    const seen = new Set();
    for (let i = 0; i < ITEMS.length; i++) {
      const item = currentItem(game.container);
      const sentence = game.container.querySelector('[data-fill-gap-sentence]');
      const blank = sentence.querySelector('[data-fill-gap-blank]');
      expect(blank.getAttribute('aria-hidden')).toBe('true');
      expect(blank.textContent).toBe(' ');
      seen.add(blank.outerHTML);
      expect(sentence.textContent.toLowerCase()).not.toContain(item.forms[0].toLowerCase());
      expect(sentence.textContent).not.toMatch(new RegExp('\\b' + item.forms[0][0] + '_', 'i'));
      click(game.container.querySelector(`[data-fill-gap-word="${item.term}"]`));
      click(game.container.querySelector('[data-fill-gap-next]'));
    }
    expect(seen.size).toBe(1);
  });

  it('gives aria-live feedback, offers Show answer only after two wrong tries, and ends with a score and Play again', () => {
    const onGameComplete = vi.fn(), onScoreUpdate = vi.fn();
    const game = mountGame('FillTheGapGame', { data: ITEMS, onClose: vi.fn(), onGameComplete, onScoreUpdate });
    cleanup = game.unmount;
    const c = game.container;
    const live = c.querySelector('[data-fill-gap-feedback]');
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(c.querySelector('[data-fill-gap-progress]').textContent).toBe('1 of 3');
    expect(c.querySelectorAll('[data-fill-gap-bank] button')).toHaveLength(3);
    // Round 1: two wrong picks, then Show answer.
    let item = currentItem(c);
    const wrong = ITEMS.filter(other => other !== item);
    click(c.querySelector(`[data-fill-gap-word="${wrong[0].term}"]`));
    expect(live.textContent).toMatch(/Not quite/);
    expect(c.querySelector('[data-fill-gap-show-answer]')).toBeNull();
    expect(c.querySelector('[data-fill-gap-filled]')).toBeNull();
    click(c.querySelector(`[data-fill-gap-word="${wrong[1].term}"]`));
    expect(c.querySelector('[data-fill-gap-filled]')).toBeNull();
    click(c.querySelector('[data-fill-gap-show-answer]'));
    expect(c.querySelector('[data-fill-gap-filled]').textContent).toBe(item.forms[0]);
    expect(live.textContent).toContain(item.term);
    click(c.querySelector('[data-fill-gap-next]'));
    // Rounds 2 and 3: correct picks.
    expect(c.querySelector('[data-fill-gap-progress]').textContent).toBe('2 of 3');
    for (let round = 0; round < 2; round++) {
      item = currentItem(c);
      click(c.querySelector(`[data-fill-gap-word="${item.term}"]`));
      expect(live.textContent).toMatch(/^Correct!/);
      click(c.querySelector('[data-fill-gap-next]'));
    }
    const summary = c.querySelector('[data-fill-gap-summary]');
    expect(summary.querySelector('[data-fill-gap-score]').textContent).toBe('2 of 3 correct');
    expect(onGameComplete).toHaveBeenCalledTimes(1);
    expect(onGameComplete).toHaveBeenCalledWith('fillTheGap', expect.objectContaining({ correctCount: 2, totalItems: 3, score: 20, isPerfect: false }));
    expect(onScoreUpdate).toHaveBeenCalledWith(20, 'Fill the Gap Complete');
    click(c.querySelector('[data-help-key="fill_gap_play_again"]'));
    expect(c.querySelector('[data-fill-gap-progress]').textContent).toBe('1 of 3');
  });
});

describe('Fill the Gap as a lesson goal', () => {
  it('is offered with the other glossary games and its completion is seeded, labelled and counted', () => {
    const read = file => readFileSync(resolve(process.cwd(), file), 'utf8');
    const glossaryGames = /'glossary':\s*\{\s*games:\s*\[([^\]]*)\]/;
    for (const file of ['AlloFlowANTI.txt', 'agent_core_resource_pack_module.js', 'udl_chat_module.js']) {
      expect(glossaryGames.exec(read(file))[1]).toContain("'fillTheGap'");
    }
    const anti = read('AlloFlowANTI.txt');
    expect(anti).toContain("fillTheGap: 'Fill the Gap'");
    expect(anti).toMatch(/definitionDetective: \[\],\s*fillTheGap: \[\],/);
    const analytics = read('student_analytics_module.js');
    expect(analytics).toContain("fillTheGap: 'fillTheGap'");
    expect(analytics).toContain("key: 'fillTheGap'");
  });
});

describe('Fill the Gap tile in the glossary', () => {
  const words = ['evaporate', 'cloud', 'condensation', 'precipitation', 'glacier'].map((term, i) => ({ entryId: 'w' + i, term, def: 'Meaning ' + i }));
  function mountView(overrides = {}) {
    const rootElement = document.createElement('div'); document.body.append(rootElement);
    const root = ReactDOMClient.createRoot(rootElement);
    const props = glossaryMediaProps({ generatedContent: { id: 'fill-gap', type: 'glossary', language: 'English', data: words }, filteredGlossaryData: words.slice(0, 2).map((w, i) => ({ ...w, _originalIdx: i })), inputText: PASSAGE, ErrorBoundary: ({ children }) => children, ...overrides });
    act(() => root.render(React.createElement(window.AlloModules.GlossaryView, props)));
    cleanup = () => { act(() => root.unmount()); rootElement.remove(); };
    const openGames = () => click(rootElement.querySelector('button[aria-controls="glossary-games-tools"]') || [...rootElement.querySelectorAll('button')].find(b => /common\.start_game|Start game/i.test(b.textContent)));
    return { container: rootElement, openGames };
  }

  it('adds the tile after Word Scramble and launches the game with sentences from the passage', () => {
    const v = mountView();
    v.openGames();
    const tiles = [...v.container.querySelectorAll('[data-glossary-game-grid] > button')];
    const tile = v.container.querySelector('[data-glossary-fill-gap]');
    expect(tile.getAttribute('data-help-key')).toBe('glossary_fill_gap');
    expect(tiles.indexOf(tile)).toBe(tiles.findIndex(b => b.getAttribute('data-help-key') === 'glossary_scramble') + 1);
    expect(tile.disabled).toBe(false);
    expect(tile.textContent).toContain('Fill the Gap');
    expect(tile.textContent).toContain('Put each word back into a sentence from the passage');
    click(tile);
    const dialog = document.querySelector('[data-fill-gap-game]');
    expect(dialog).toBeTruthy();
    const bank = [...dialog.querySelectorAll('[data-fill-gap-bank] button')].map(b => b.textContent).sort();
    expect(bank).toEqual(['cloud', 'condensation', 'evaporate', 'precipitation']);
  });

  it('is disabled with a visible reason when fewer than 3 words appear in the passage, following Words for games', () => {
    const v = mountView({ inputText: 'Warm water evaporates into the air today. Many clouds float over the hills.' });
    v.openGames();
    const tile = v.container.querySelector('[data-glossary-fill-gap]');
    expect(tile.disabled).toBe(true);
    expect(v.container.querySelector('#glossary-activity-fillGap-help').textContent).toBe('Needs at least 3 glossary words that appear in the passage');
    cleanup(); cleanup = null;
    const filtered = mountView();
    filtered.openGames();
    act(() => { const select = filtered.container.querySelector('[data-glossary-activity-settings] select'); select.value = 'filtered'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(filtered.container.querySelector('[data-glossary-fill-gap]').disabled).toBe(true);
  });
});

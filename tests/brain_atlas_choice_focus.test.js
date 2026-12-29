// Keyboard focus survives answering a choice.
//
// A `disabled` button leaves the tab order. For a keyboard or screen-reader
// user that means the element under focus vanishes at the moment they answer,
// focus falls to the document, and the feedback that just appeared below is
// only reachable by tabbing from the top of the tool again. The authored-card
// checks in this same file already use aria-disabled to avoid that; the
// headline check and the Stimulation Lab did not, and now do.
//
// These widgets are ungraded practice, so the guard also has to make a second
// click a no-op rather than letting a locked answer be overwritten.
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resetStemLab, loadTool, renderTool } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween, indexOfOrThrow } from './helpers/anchored_slice.js';

const FILE = 'stem_lab/stem_tool_brainatlas.js';
const render = (state) => renderTool('brainAtlas', { brainAtlas: state || {} });

const answeredHeadline = () => render({
  view: 'neuromyths',
  mythHeadlineIdx: 0,
  mythHeadlineFeedback: { id: 'hl_styles', chosen: 'promising', correct: false },
});

describe('brainAtlas choices keep keyboard focus after answering', () => {
  beforeAll(() => { resetStemLab(); vi.spyOn(Math, 'random').mockReturnValue(0.4242); });
  afterAll(() => vi.restoreAllMocks());
  beforeEach(() => { resetStemLab(); loadTool(FILE, 'brainAtlas'); });

  it('headline choices are aria-disabled, never removed from the tab order', () => {
    const html = answeredHeadline();
    // four choices, all still focusable
    const choices = html.match(/data-brainatlas-headline-choice="[a-z_]+"/g) || [];
    expect(choices.length).toBe(4);
    expect(html).toMatch(/aria-disabled="true"[^>]*data-brainatlas-headline-choice/);
    // the answered row must not carry the HTML disabled attribute
    const upToFeedback = sliceBetween(html, 'data-brainatlas-headline-choice', 'data-brainatlas-headline-feedback', { label: 'answered headline choices' });
    expect(upToFeedback).not.toMatch(/\sdisabled(=|\s|>)/);
  });

  it('unanswered headline choices are not aria-disabled', () => {
    const html = render({ view: 'neuromyths' });
    expect(html).toMatch(/aria-disabled="false"[^>]*data-brainatlas-headline-choice/);
  });

  it('stimulation lab options are aria-disabled rather than disabled once answered', () => {
    const html = render({ view: 'stimulate', stimIdx: 0, stimFeedback: { chosen: 0, correct: false } });
    expect(html).toMatch(/role="radio"/);
    expect(html).toMatch(/aria-disabled="true"/);
    const panel = sliceBetween(html, 'Predict the effect of stimulation', null, { label: 'stimulation lab panel' });
    expect(panel.slice(0, 2000)).not.toMatch(/\sdisabled(=|\s|>)/);
  });

  it('a second click cannot overwrite a locked answer', () => {
    const src = readFileSync(FILE, 'utf8');
    // headline: guard runs before the state write
    const headline = sliceBetween(src, 'data-brainatlas-headline-choice', 'data-brainatlas-headline-feedback', { file: FILE });
    expect(headline).toMatch(/if \(hlShow\) return;[\s\S]{0,120}mythHeadlineFeedback/);
    // stimulation lab: same shape
    const stimAt = indexOfOrThrow(src, "upd('stimFeedback', { chosen", { file: FILE });
    const stim = src.slice(Math.max(0, stimAt - 200), stimAt + 80);
    expect(stim).toContain('if (show) return;');
  });

  it('touching an answered electrode place again keeps its answer; another place starts fresh', () => {
    const src = readFileSync(FILE, 'utf8');
    const body = sliceBetween(src, 'function brainAtlasStimSites() {', '// Split-brain test', { file: FILE });
    const place = (d, index) => {
      const writes = {};
      new Function('d', 'upd', 't', 'announceToSR', `${body}\nplaceBrainAtlasElectrode(${index});`)(d, (key, value) => { writes[key] = value; }, (key, fallback) => fallback, () => {});
      return writes;
    };
    const answered = { stimIdx: 3, stimFeedback: { chosen: 1, correct: false } };
    expect(place(answered, 3)).toEqual({});
    expect(place(answered, 4)).toEqual({ stimIdx: 4, stimFeedback: null, selectedRegion: null });
    expect(place({ stimIdx: 3 }, 3)).toMatchObject({ stimIdx: 3, stimFeedback: null });
  });
});

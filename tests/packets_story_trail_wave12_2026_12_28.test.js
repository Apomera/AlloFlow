import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (f) => readFileSync(resolve(ROOT, f), 'utf8');

function makeDom() {
  const dom = new JSDOM('<!doctype html><html><head></head><body><div id="app"></div></body></html>', {
    runScripts: 'outside-only',
    url: 'https://example.test/'
  });
  dom.window.eval(read('packets_story_trail.js'));
  return dom;
}

describe('Story Trail Wave 12 — Audio, Seasonal Worldbuilding, Storybook, Teacher Zine & Deeper Export Pruning', () => {
  let dom;
  let win;
  let api;

  beforeAll(() => {
    dom = makeDom();
    win = dom.window;
    api = win.AlloPacketStoryTrail;
  }, 60000);

  it('A1: provides Simpler wording scaffolds across all 7 high-vocabulary Fluent passages, Echo Reading, and Print Reading Sheet', () => {
    const fluentScaffoldIds = ['read16', 'read17', 'read18', 'read19', 'read20', 'read24', 'read25'];
    for (const id of fluentScaffoldIds) {
      expect(api.SIMPLE_READ_SENTENCES[id], id).toHaveLength(4);
      expect(api.SIMPLE_READ_SENTENCES[id]).not.toEqual(api.listeningTask(id).data.sentences);
    }
    // Print reading sheet honors simpleWording option cleanly
    const htmlSimple = api.buildPrintablePassageHtml('read19', win.document, { simpleWording: true });
    expect(htmlSimple).toContain('data-st-print-simple="1"');
    expect(htmlSimple).toContain('nature diary');
    const htmlOrig = api.buildPrintablePassageHtml('read19', win.document, { simpleWording: false });
    expect(htmlOrig).toContain('biological archive');

    // Echo reading reflects simpler wording toggle when enabled
    const d = makeDom();
    const host = d.window.document.getElementById('app');
    d.window.AlloPacketStoryTrail.mountStoryTrail(host, { initialConfig: { listening: 'read17' } });
    host.querySelector('[data-st-action="listen-library"]').click();
    d.window.document.querySelector('[data-st-simple-words="1"]').click();
    d.window.document.querySelector('[data-st-practice="listen-echo"]').click();
    const echoPage = d.window.document.querySelector('[data-st-echo-simple="1"]');
    expect(echoPage).toBeTruthy();
    expect(echoPage.textContent).toContain('city blocks with no trees');
  });

  it('A2: sanitizes optional local teacher audioDataUri on custom passages and rejects unsafe URIs', () => {
    const validUri = 'data:audio/mpeg;base64,SUQzBAAAAAA=';
    const clean = api.sanitizeCustomPassage({ title: 'Porch Rain', scene: 'pond', text: 'Warm rain taps the roof.', audioDataUri: validUri });
    expect(clean.audioDataUri).toBe(validUri);
    const bad = api.sanitizeCustomPassage({ title: 'Bad Audio', scene: 'pond', text: 'Warm rain taps.', audioDataUri: 'javascript:alert(1)' });
    expect(bad.audioDataUri).toBeUndefined();
    const task = api.buildCustomPassageTask(clean, 0);
    expect(task.data.audioDataUri).toBe(validUri);
  });

  it('B1: paints seasonal Cottage and Porch SVG decor for all 4 seasons', () => {
    for (const season of ['spring', 'summer', 'autumn', 'winter']) {
      const cottageSvg = api.buildCottageSvg(win.document, api.WEATHER_MOODS[0], {}, '', { seasonId: season }, 'parchment');
      expect(cottageSvg.querySelector(`[data-st-season-decor="${season}"]`), 'cottage ' + season).toBeTruthy();
      const porchSvg = api.buildPorchSvg(win.document, api.WEATHER_MOODS[0], {}, '', { seasonId: season });
      expect(porchSvg.querySelector(`[data-st-season-decor="${season}"]`), 'porch ' + season).toBeTruthy();
    }
    expect(Object.keys(api.SEASON_GREETINGS)).toEqual(['spring', 'summer', 'autumn', 'winter']);
  });

  it('B2: tracks seasonsSeen and awards the 3 new Story Badges (Crossover Friend, Season Wanderer, Trail Chronicler)', () => {
    const badgeIds = api.STORY_BADGES.map((b) => b.id);
    expect(badgeIds).toContain('crossover-friend');
    expect(badgeIds).toContain('four-season-explorer');
    expect(badgeIds).toContain('trail-chronicler');

    const richState = {
      crossovers: ['oren_cora', 'bram_tessa', 'linden_tessa'],
      seasonsSeen: ['spring', 'autumn'],
      postcards: [{ id: 'pc-1', scene: 'lighthouse', caption: 'Glowing lantern in the fog.' }]
    };
    const earnedIds = api.getEarnedStoryBadges(richState).map((b) => b.id);
    expect(earnedIds).toContain('crossover-friend');
    expect(earnedIds).toContain('four-season-explorer');
    expect(earnedIds).toContain('trail-chronicler');
  });

  it('B3: includes Friendship Stamps & Trail Postcards in Scrapbook and Valley Passport, plus builds strict-CSP My Trail Storybook', () => {
    const state = {
      day: 4,
      seasonPref: 'autumn',
      crossovers: ['oren_cora', 'cora_mina'],
      postcards: [
        { id: 'pc-1', scene: 'pond', caption: 'A green frog splashed by the lilies.' },
        { id: 'pc-2', scene: 'lighthouse', caption: 'The beacon swept across the bay.' }
      ]
    };
    const scrap = api.buildPrintableScrapbookHtml(state, win.document);
    expect(scrap).toContain('data-st-scrapbook-stamps="1"');
    expect(scrap).toContain('Beacon Bread Stamp');
    expect(scrap).toContain('data-st-scrapbook-postcards="1"');
    expect(scrap).toContain('A green frog splashed');

    const passport = api.buildValleyPassportHtml(state, null, win.document);
    expect(passport).toContain('data-st-passport-crossovers="1"');
    expect(passport).toContain('Harbor Signal Stamp');
    expect(passport).toContain('Autumn Harvest');

    const book = api.buildPrintableMyTrailBookHtml(state, win.document);
    expect(book).toContain("default-src 'none'; script-src 'none'");
    expect(book).not.toContain('<script');
    expect(book).toContain('data-st-printable-mybook="1"');
    expect(book).toContain('data-st-mybook-page="1"');
    expect(book).toContain('data-st-mybook-page="2"');
    expect(book).toContain('Beacon Bread Stamp');
    expect(book).toContain('Zero student personal data');
  });

  it('B4: adapts Daily Cozy Quest Board prompts and includes spoken read-aloud buttons in Neighbor Crossovers', () => {
    const d = makeDom();
    const host = d.window.document.getElementById('app');
    d.window.AlloPacketStoryTrail.mountStoryTrail(host, {});
    const exploreGoal = host.querySelector('[data-st-daily-goal="explore"]');
    expect(exploreGoal).toBeTruthy();
    expect(exploreGoal.textContent).toContain('Neighbor Crossover');
    exploreGoal.click();
    // Clicking opens Neighbor Crossovers with spoken story + question buttons
    const dlg = d.window.document.querySelector('dialog[data-st-phase="crossovers"]');
    expect(dlg).toBeTruthy();
    expect(dlg.textContent).toContain('Hear the story');
    expect(dlg.textContent).toContain('Hear question');
  });

  it('C3: prunes CLASSROOM_TOPICS and unused spelling/division/verb tables so trail-only standalone HTML drops below 2.75 MB and runs cleanly', () => {
    const lesson = { subject: 'phonics', words: ['cat', 'sat', 'mat', 'hat'], listening: '' };
    const htmlNone = api.buildStandaloneStoryTrailHtml(lesson);
    const justTrail = api.buildStandaloneStoryTrailHtml({ ...lesson, focusTrail: true });
    expect(Buffer.byteLength(justTrail, 'utf8')).toBeLessThan(2750000);
    expect(Buffer.byteLength(htmlNone, 'utf8')).toBeLessThanOrEqual(3646126);
    expect(justTrail).toContain('var CLASSROOM_TOPICS = {};');
    expect(htmlNone).toContain('var CLASSROOM_TOPICS = {};');
    const dNone = new JSDOM(htmlNone, { runScripts: 'dangerously', url: 'https://example.test/' });
    expect(dNone.window.document.querySelector('#st-student-app .st-shell')).toBeTruthy();
    // Lesson words still retain full sound tiles in the pruned offline build
    expect(dNone.window.AlloPacketStoryTrail.soundLabels('cat').length).toBeGreaterThan(0);
    dNone.window.close();
    const focused = new JSDOM(justTrail, { runScripts: 'dangerously', url: 'https://example.test/' });
    expect(focused.window.document.querySelector('[data-st-focus-trail] [data-st-action="start-trail"]')).toBeTruthy();
    focused.window.close();
  });
});

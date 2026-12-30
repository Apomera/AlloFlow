// Round 4 (2026-11-29 late) for Water Cycle: Storm Lab controls sit right under the chamber
// (DOM order, so phones and keyboards meet them there too), Explore's first screen leads with
// one invite and the picture, and the remaining Explore caveats live in "About this model".
// These render the real tool (SSR) and read the HTML order.
import { vi, describe, expect, it } from 'vitest';
// Browser and simulation tests here run past vitest's 5 s default, on CI too.
vi.setConfig({ testTimeout: 60000 });
import { readFileSync } from 'node:fs';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const FILE = 'stem_lab/stem_tool_watercycle.js';
const source = readFileSync(FILE, 'utf8');

function render(waterCycle, overrides) {
  resetStemLab();
  loadTool(FILE, 'waterCycle');
  return renderTool('waterCycle', { waterCycle }, overrides);
}
const at = (html, needle) => { const i = html.indexOf(needle); expect(i, needle).toBeGreaterThanOrEqual(0); return i; };

describe('Storm Lab: controls follow the chamber', () => {
  it('renders chamber, then Storm challenges and sliders, then the long readings', () => {
    const html = render({ wcMode: 'precipHunt' });
    const chamber = at(html, 'class="wc-precip-chamber"');
    const controls = at(html, '<div class="wc-precip-controls"');
    const challenges = at(html, 'id="wcStormChallenges"');
    const sliders = at(html, 'Cloud engine');
    const rest = at(html, 'class="wc-precip-visual wc-precip-visual-rest"');
    const lifecycle = at(html, 'id="wcStormLifecycleTitle"');
    expect(chamber).toBeLessThan(controls);
    expect(controls).toBeLessThan(challenges);
    expect(challenges).toBeLessThan(sliders);
    expect(sliders).toBeLessThan(rest);
    expect(rest).toBeLessThan(lifecycle);
    // Both halves keep the readout theme hook the scoped CSS keys on.
    expect(html.match(/class="wc-precip-visual wc-precip-visual-(top|rest)" data-wc-storm-readout-theme="light"/g)).toHaveLength(2);
  });
  it('keeps the two-column look on wide screens and one column on narrow ones', () => {
    const html = render({ wcMode: 'precipHunt' });
    expect(html).toContain('.wc-precip-layout&gt;.wc-precip-controls{grid-column:2;grid-row:1/span 2}');
    expect(html).toMatch(/@media\(max-width:820px\)\{[^}]*grid-template-rows:none\}/);
    expect(html).toContain('@container storm-lab (max-width:820px)');
  });
  it('still renders in 3D view and with hostile storm state', () => {
    expect(() => render({ wcMode: 'precipHunt', precipHunt: { viewMode: '3d' } })).not.toThrow();
    expect(() => render({ wcMode: 'precipHunt', precipHunt: { tempC: 'x', stormChallenge: 7 } })).not.toThrow();
  });
});

describe('Explore: the first screen leads with one action', () => {
  it('tucks readings, the cycle strip and the scenario presets into one closed disclosure', () => {
    const html = render({});
    const deck = html.match(/<details class="wc-deck-more" data-wc-deck-more="true"( open="")?>/);
    expect(deck).not.toBeNull();
    expect(deck[1]).toBeUndefined();
    const inside = html.slice(indexOfOrThrow(html, 'class="wc-deck-more"'), indexOfOrThrow(html, 'class="wc-mode-bar'));
    for (const text of ['Quick scenarios and live readings', 'wc-studio-telemetry', 'wc-studio-cycle-strip', 'Heatwave Surge', 'Balanced Baseline']) expect(inside, text).toContain(text);
    expect(render({ wcDeckMoreOpen: true })).toMatch(/<details class="wc-deck-more" data-wc-deck-more="true" open="">/);
  });
  it('writes the cycle strip labels as real text, with the current stage marked', () => {
    const html = render({ activeStage: 'infiltration' });
    const strip = html.slice(indexOfOrThrow(html, 'wc-studio-cycle-strip'), indexOfOrThrow(html, 'wc-studio-presets'));
    expect(strip).not.toContain('<text');
    expect(strip).toContain('<span class="is-current">Infil.</span>');
    expect(strip.match(/<span[^>]*>(Evap\.|Cond\.|Precip\.|Infil\.|Transp\.|Collect\.)<\/span>/g)).toHaveLength(6);
  });
  it('puts the drop invite above the picture and the storm-to-stream invite under it', () => {
    const html = render({});
    const drop = at(html, 'data-wcdt-entry="true"');
    const canvas = at(html, 'id="wcCanvas"');
    const invite = at(html, 'Where will the stormwater go?');
    expect(drop).toBeLessThan(canvas);
    expect(invite).toBeGreaterThan(canvas);
    expect(html.split('Where will the stormwater go?').length).toBe(2);
    // Other modes keep the invite under the mode bar.
    const storm = render({ wcMode: 'precipHunt' });
    expect(at(storm, 'Where will the stormwater go?')).toBeLessThan(at(storm, 'id="wcPrecipLabTitle"'));
  });
  it('keeps an investigation already under way at the top of Explore', () => {
    const inv = { version: 1, step: 'observe', prediction: 'less', reason: '', reflection: '', storm: { config: {}, label: 'Steady rain', rain: 40 }, baseline: null, comparison: null };
    const html = render({ wcInvestigation: inv, landRainIntensity: 40 });
    expect(at(html, 'id="wcInvestigationTitle"')).toBeLessThan(at(html, 'id="wcCanvas"'));
    expect(html.split('id="wcInvestigationTitle"').length).toBe(2);
  });
  it('moves the water-path figure into Read more, while the canvas guide keeps From and To', () => {
    const html = render({ activeStage: 'evaporation' });
    const more = at(html, 'id="wcReadMore"');
    const figure = html.indexOf('<figure', at(html, 'id="wcStageFocusDescription"'));
    expect(figure).toBeGreaterThan(more);
    const guide = html.slice(at(html, 'id="wcCanvasGuideDescription"'), more);
    expect(guide).toContain('From: ');
    expect(guide).toContain('To: ');
    expect(source).toContain('renderWcLiveWaterTransfer(),');
  });
  it('moves the two check-your-thinking puzzles into Check yourself, hooks intact', () => {
    const html = render({});
    expect(html).not.toContain('data-wc-process-compare="true"');
    expect(html).not.toContain('data-wc-phase-map="true"');
    const check = render({ wcSection: 'check' });
    const section = at(check, 'data-wc-check="true"');
    expect(at(check, 'data-wc-process-compare="true"')).toBeGreaterThan(section);
    expect(at(check, 'data-wc-phase-map="true"')).toBeGreaterThan(section);
    expect(check).toContain('Quiz, myths, and process puzzles');
  });
  it('renders focus mode, the 3D view and hostile saved state', () => {
    expect(render({ wcFocusMode: true })).toContain('data-wc-deck-more="true"');
    expect(() => render({ journeyView: '3d' })).not.toThrow();
    expect(() => render({ wcDeckMoreOpen: 'yes', wcSection: 42, wcInvestigation: { version: 2 } })).not.toThrow();
  });
  it('hides the 2D canvas badges on phones and moves them off the touch targets on wider screens', () => {
    const html = render({});
    expect(html).toContain('@media(max-width:560px){.wc-canvas-shell[data-watercycle-view=&quot;2d&quot;] .wc-canvas-topbar{display:none}}');
  });
});

describe('Explore: About this model holds the remaining caveats once', () => {
  it('moves the scale note and the state-change diagram caveats verbatim', () => {
    const html = render({});
    const about = html.slice(at(html, 'id="wcExploreAboutModel"'));
    for (const text of ['Markers are enlarged; the scene is not to scale.', 'This concept diagram is independent of the current scene.', 'This diagram shows possibilities, not amounts, rates, or temperature thresholds.']) {
      expect(about, text).toContain(text);
      expect(html.split(text).length, text).toBe(2);
    }
    const check = render({ wcSection: 'check' });
    expect(check).toContain('Choose a route between water states, then predict its heat direction.');
    expect(check).toContain('water can also warm or cool without changing state.');
    for (const text of ['This concept diagram is independent of the current scene.', 'This diagram shows possibilities, not amounts, rates, or temperature thresholds.']) {
      expect(check.split(text).length, text).toBe(2);
    }
  });
});

describe('Round 4b: Storm readings, Be the Water card, Steward title, sky that matches its number', () => {
  it('keeps the storm result and readouts visible and tucks the long readings into one remembered disclosure', () => {
    const html = render({ wcMode: 'precipHunt' });
    const more = html.match(/<details class="wc-precip-more" data-wc-precip-more="true"( open="")?>/);
    expect(more).not.toBeNull();
    expect(more[1]).toBeUndefined();
    const at0 = html.indexOf('data-wc-precip-more="true"');
    expect(html.indexOf('class="wc-precip-result"')).toBeLessThan(at0);
    expect(html.indexOf('class="wc-precip-metrics"')).toBeLessThan(at0);
    for (const hook of ['id="wcStormLifecycleTitle"', 'class="wc-precip-path-strip"', 'wc-thunder-lesson']) expect(html.indexOf(hook), hook).toBeGreaterThan(at0);
    expect(html).toContain('Look closer: drop growth, storm life cycle, ground effects, and lightning');
    expect(render({ wcMode: 'precipHunt', precipHunt: { readingsOpen: true } })).toMatch(/<details class="wc-precip-more" data-wc-precip-more="true" open="">/);
    expect(source).toContain('open: iq.readingsOpen === true || !!lightningStudyActive');
  });
  it('shows a compact Be the Water launch card with the steps under How to play', () => {
    const html = render({ wcMode: 'pilot' });
    const how = indexOfOrThrow(html, '<details class="wc-pilot-launch-how">');
    expect(how).toBeGreaterThan(0);
    const end = indexOfOrThrow(html, '</details>', { from: how });
    expect(html.slice(how, end)).toContain('Drag the world to look around.');
    expect(html.slice(how, end)).toContain('Your goal is not to win quickly.');
    expect(html.indexOf('Begin - see your parcel')).toBeGreaterThan(end);
  });
  it('gives Steward one title and starts its map key closed (remembered when opened)', () => {
    const html = render({ wcMode: 'steward' });
    expect(html.split('Watershed Steward: 10-year Maine campaign').length).toBe(2);
    expect(html).not.toContain('Watershed Steward: Maine campaign');
    expect(html).toMatch(/<details class="wc-swmap-key">/);
    expect(render({ wcMode: 'steward', wcStewardMapKeyOpen: true })).toMatch(/<details class="wc-swmap-key" open="">/);
  });
  it('puts the Sun ring where the sunlight number says, in light and dark themes alike', () => {
    const top = (html) => (html.match(/data-wc-touch="sun" style="left:[^;]+;top:([0-9.]+)%"/) || [])[1];
    const lightDay = top(render({ climSolar: 1 }));
    expect(lightDay).toBeDefined();
    expect(top(render({ climSolar: 1 }, { isDark: true }))).toBe(lightDay);
    expect(top(render({ climSolar: 0.2 }, { isDark: true }))).toBe('8');
    expect(source).toContain('var nightScene2d = skyBright < WC_SUN_ELEV_FLOOR;');
    expect(source).not.toContain('var nightScene2d = isDark ||');
  });
});
// Round 5 (2026-11-30) for Water Cycle: a shorter Storm Lab phone page (the experiment bench and
// the notebook sit behind one remembered "Investigate" disclosure, readouts become compact rows
// on narrow screens, the air-profile caveat joins About this model), plus forced-colors fixes.
// These render the real tool (SSR) and read the HTML.
import { describe, expect, it } from 'vitest';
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
const INV = /<details id="wcStormInvestigate" class="wc-storm-investigate" data-wc-storm-investigate="true"( open="")?>/;

describe('Storm Lab: one Investigate disclosure', () => {
  it('starts closed and holds the experiment bench, the range test and the notebook', () => {
    const html = render({ wcMode: 'precipHunt' });
    const m = html.match(INV);
    expect(m).not.toBeNull();
    expect(m[1]).toBeUndefined();
    const open = at(html, 'id="wcStormInvestigate"');
    const about = at(html, 'id="wcPrecipAboutModel"');
    const inside = html.slice(open, about);
    for (const hook of ['Investigate: compare two storms, test a range, keep a notebook', 'id="wcStormExperimentTitle"', 'One change, two storms',
      'id="wcStormSweep"', 'class="wc-precip-notebook"', 'id="wcPrecipHypothesis"', 'id="wcStormVariable"']) expect(inside, hook).toContain(hook);
  });
  it('keeps the chamber, challenges, controls, result and readouts above it', () => {
    const html = render({ wcMode: 'precipHunt' });
    const inv = at(html, 'id="wcStormInvestigate"');
    for (const hook of ['class="wc-precip-chamber"', 'id="wcStormChallenges"', '<div class="wc-precip-controls"', 'class="wc-precip-result"', 'class="wc-precip-metrics"', 'data-wc-precip-more="true"']) {
      expect(at(html, hook), hook).toBeLessThan(inv);
    }
  });
  it('is remembered only when the saved value is exactly true', () => {
    expect(render({ wcMode: 'precipHunt', precipHunt: { investigateOpen: true } })).toMatch(/<details id="wcStormInvestigate" class="wc-storm-investigate" data-wc-storm-investigate="true" open="">/);
    for (const bad of ['yes', 1, {}, null]) {
      const html = render({ wcMode: 'precipHunt', precipHunt: { investigateOpen: bad } });
      expect(html.match(INV)[1], String(bad)).toBeUndefined();
    }
  });
  it('lets the head buttons open it before they move focus inside', () => {
    expect(source).toContain("'aria-controls': 'wcStormInvestigate', onClick: function() { openStormInvestigate(); stormExperimentFocus(); }");
    expect(source).toContain("'aria-controls':'wcStormInvestigate',onClick:function(){openStormInvestigate();var panel=document.getElementById('wcStormSweep');");
    expect(source).toContain("if (panel && !panel.open) panel.open = true;\n              if (iq.investigateOpen !== true) setIQ({ investigateOpen: true });");
    const html = render({ wcMode: 'precipHunt' });
    expect(html.match(/aria-controls="wcStormInvestigate"/g)).toHaveLength(2);
  });
  it('moves the air-profile caveat, word for word, into About this model', () => {
    const html = render({ wcMode: 'precipHunt' });
    const text = 'These markers describe air temperature. A particle does not necessarily melt or freeze as soon as it crosses 0°C. The chamber uses schematic transition bands. Positions do not measure altitude or fall time.';
    expect(html.split(text).length).toBe(2);
    expect(html.indexOf(text)).toBeGreaterThan(at(html, 'id="wcPrecipAboutModel"'));
  });
  it('lays the six readouts out as compact rows only in a narrow readout column', () => {
    expect(source).toContain('@container wc-storm-readouts (max-width:399px)');
    expect(source).toContain('.wc-precip-metrics>.wc-precip-metric{grid-template-columns:minmax(0,8.5em) minmax(0,1fr)');
  });
  it('shows a broken saved notebook log as empty instead of crashing', () => {
    const html = render({ wcMode: 'precipHunt', precipHunt: { log: [null, 7, { moisture: 50, result: 'Rain' }] } });
    expect(html).toContain('Investigation notebook · 1 observations');
    expect(render({ wcMode: 'precipHunt', precipHunt: { log: 'bad' } })).toContain('Investigation notebook · 0 observations');
  });
  it('still renders with the disclosure open, in 3D, and with odd saved values', () => {
    expect(() => render({ wcMode: 'precipHunt', precipHunt: { investigateOpen: true, viewMode: '3d', experiment: 'x', log: 'bad' } })).not.toThrow();
  });
});

describe('Forced colors: the host contract no longer hides meaning', () => {
  const block = source.slice(indexOfOrThrow(source, "wcFcStyle.id = 'wc-forced-colors-r5'"), indexOfOrThrow(source, 'document.head.appendChild(wcFcStyle)'));
  it('injects one forced-colors style for every mode', () => {
    expect(block.length).toBeGreaterThan(100);
    expect(block).toContain('@media(forced-colors:active){');
    expect(source.split("getElementById('wc-forced-colors-r5')").length).toBe(2);
  });
  it('keeps unpressed buttons off the backplate and leaves pressed states to the host', () => {
    expect(block).toContain(':is(button,[role=tab],[role=button]):not([aria-pressed=true],[aria-selected=true],[aria-current=step]):not(#wcFcR5){forced-color-adjust:none!important;-webkit-text-fill-color:currentColor!important}');
    expect(block).toContain('.wc-steward-difficulty button[aria-pressed=true]>div:last-child:not(#wcFcR5){color:inherit!important}');
  });
  it('keeps layers over pictures see-through, bar fills visible, and the Steward map in its own colors', () => {
    expect(block).toContain(':is(.wc-touch-layer,.wc-touch-ring,.wc-pilot-launch):not(#wcFcR5){background:transparent!important');
    expect(block).toContain(':empty[style*=\\"width:\\"][style*=\\"%\\"]:not(#wcFcR5){forced-color-adjust:none!important;background:Highlight!important');
    expect(block).toContain('.wc-swmap-svg:not(#wcFcR5){forced-color-adjust:none!important}');
  });
  it('really applies in a DOM: the style element exists once after loading the tool', () => {
    resetStemLab();
    loadTool(FILE, 'waterCycle');
    loadTool(FILE, 'waterCycle');
    expect(document.querySelectorAll('#wc-forced-colors-r5')).toHaveLength(1);
  });
});

describe('Be the Water: the science card and stage ledger sit behind one remembered disclosure', () => {
  const pilot = (extra) => ({ wcMode: 'pilot', pilot: { onboardingComplete: true, paused: true, ...extra } });
  const TAG = /<details id="wcPilotProgress" class="wc-pilot-investigate wc-pilot-progress" data-wc-pilot-progress="true"( open="")?>/;
  it('starts closed, keeps the live form and stage count in its summary, and holds both panels', () => {
    const html = render(pilot());
    const m = html.match(TAG);
    expect(m).not.toBeNull();
    expect(m[1]).toBeUndefined();
    const at0 = indexOfOrThrow(html, 'id="wcPilotProgress"');
    const inside = html.slice(at0, indexOfOrThrow(html, 'id="wcPilotInvestigate"'));
    expect(inside).toMatch(/Now: [^.<]+\. Stages: \d+ of \d+\. Open for the science numbers and the landings you tried\./);
    for (const hook of ['class="wc-pilot-learning-dashboard"', 'id="wcPilotScienceTitle"', 'id="wcPilotLedgerTitle"', 'class="wc-pilot-ledger-progress"', 'Landing pathways tried']) expect(inside, hook).toContain(hook);
  });
  it('keeps the stage, mission board and setup above it, and Investigate after it', () => {
    const html = render(pilot());
    const prog = html.indexOf('id="wcPilotProgress"');
    expect(html.indexOf('id="wcPilotMissionBoard"')).toBeLessThan(prog);
    expect(html.indexOf('wc-pilot-setup-row')).toBeLessThan(prog);
    expect(html.indexOf('id="wcPilotInvestigate"')).toBeGreaterThan(prog);
  });
  it('opens only for a saved true', () => {
    expect(render(pilot({ progressOpen: true })).match(TAG)[1]).toBe(' open=""');
    for (const bad of ['yes', 1, {}, null]) expect(render(pilot({ progressOpen: bad })).match(TAG)[1], String(bad)).toBeUndefined();
  });
});

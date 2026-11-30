// Weather Systems visuals pass (2026-11-30). Every new picture is drawn from the model that prints the readout beside it.
// - Atmosphere Lab "Lift the parcel": the moving parcel sits on sampleProfileAt(profile, height), its dew-point gap closes
//   at the model's own cloud base, and the last frame is the top of the profile.
// - Phone-width pictures: the saturation strip, the atmosphere profile and the cross-section measured 4-6 px text at
//   390 px wide (and the saturation strip 5.9 px in the 1280 px Forecast desk column). Measured frames now keep 12 px.
// - Static markup (no measurement) keeps the desktop geometry, so the existing pinned tests read the same pictures.
// Fail-first: WS_VIS_SRC=C:/tmp/steam_visuals_1129/weathersystems/start.js runs this file against the copy saved before
// the pass (the helpers, the lift button and the measured frames do not exist there).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const SRC = process.env.WS_VIS_SRC || 'stem_lab/stem_tool_weathersystems.js';
const mounted = [];
afterEach(() => {
  for (const { root, host } of mounted.splice(0)) { act(() => root.unmount()); host.remove(); }
  vi.restoreAllMocks();
  delete window.matchMedia;
});

function api() {
  resetStemLab();
  loadTool(SRC, 'weatherSystems');
  return { vis: window.WeatherSystemsVisuals1129 || {}, kernel: window.WeatherSystemsKernel };
}

function setReducedMotion(reduce) {
  window.matchMedia = (query) => ({ matches: reduce && /reduce/.test(query), media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
}

async function mount(weatherSystems, extra = {}) {
  resetStemLab();
  const tool = loadTool(SRC, 'weatherSystems');
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host); mounted.push({ root, host });
  const announce = vi.fn(), awardXP = vi.fn();
  function Host() {
    const [data, setData] = React.useState({ weatherSystems });
    return tool.render({
      React, toolData: data, setToolData: setData, setStemLabTool() {}, addToast() {}, awardXP, announceToSR: announce,
      gradeLevel: extra.gradeLevel || '7th Grade', isDark: false, isContrast: false, t: (k, f) => f || k, toolSnapshots: [], setToolSnapshots() {},
    });
  }
  await act(async () => root.render(React.createElement(Host)));
  return { host, announce, awardXP };
}

// Rendered pixel size of every <text> in an svg whose viewBox is drawn `renderedWidth` px wide.
function renderedTextPx(svg, renderedWidth) {
  const vbw = Number(svg.getAttribute('viewBox').split(/\s+/)[2]);
  return [...svg.querySelectorAll('text')].map((t) => ({ text: t.textContent, px: Number(t.getAttribute('font-size')) * renderedWidth / vbw }));
}

describe('saturation strip geometry', () => {
  it('keeps the desktop strip unchanged when nothing has been measured', () => {
    const { vis } = api();
    const g = vis.saturationGeometry(19.7, 24.5, 0);
    expect(g).toMatchObject({ width: 700, height: 96, left: 40, right: 660, fit: false });
    // Same placement rule as before the pass: a marker sits at its share of the axis.
    expect(g.dewX).toBeCloseTo(40 + (19.7 - g.axisLow) / (g.axisHigh - g.axisLow) * 620, 6);
  });

  it('draws one unit per pixel below 840 px, so every label is at least 12 px', () => {
    const { vis } = api();
    for (const width of [300, 358, 411, 600]) {
      for (const [dew, air] of [[19.7, 24.5], [-12.4, -11.9], [2, 31], [10, 10]]) {
        const g = vis.saturationGeometry(dew, air, width);
        expect(g.fit).toBe(true);
        expect(g.width).toBe(width);
        expect(Math.min(g.tickFont, g.labelFont, g.coolFont)).toBeGreaterThanOrEqual(12);
        expect(g.dewX).toBeLessThanOrEqual(g.tempX);
        expect(g.left).toBeLessThanOrEqual(g.dewX);
        expect(g.tempX).toBeLessThanOrEqual(g.right);
        // The "cool" label never runs into the "warmer" label that shares its line.
        expect(g.coolX + 52).toBeLessThan(g.warmer.x - 56);
        // A tick label never prints under a marker.
        g.ticks.forEach((tick) => expect(Math.min(Math.abs(tick.x - g.dewX), Math.abs(tick.x - g.tempX))).toBeGreaterThanOrEqual(g.tickClear));
      }
    }
  });
});

describe('atmosphere profile frame', () => {
  it('keeps the 620 x 400 desktop frame and fits a phone column one unit per pixel', () => {
    const { vis } = api();
    expect(vis.profileFrame(0)).toMatchObject({ width: 620, height: 400, left: 58, right: 572, top: 34, bottom: 350 });
    expect(vis.profileFrame(844).width).toBe(620);
    const phone = vis.profileFrame(300);
    expect(phone.width).toBe(300);
    expect(phone.font).toBeGreaterThanOrEqual(12);
    expect(phone.right).toBeLessThanOrEqual(phone.width);
    expect(phone.bottom).toBeLessThan(phone.height - 30);
  });
});

describe('pressure-centre panel layout', () => {
  it('keeps the side-by-side desktop panel and stacks two non-overlapping panels on a phone', () => {
    const { vis } = api();
    const wide = vis.pressurePanelLayout(0);
    expect(wide).toMatchObject({ width: 720, height: 250, k: 1, titleFont: 13, captionFont: 11 });
    expect([wide.low.cx, wide.high.cx, wide.low.cy]).toEqual([186, 534, 128]);
    for (const width of [300, 358, 540]) {
      const L = vis.pressurePanelLayout(width);
      expect(L.fit).toBe(true);
      expect(L.width).toBe(width);
      expect(Math.min(L.titleFont, L.captionFont)).toBeGreaterThanOrEqual(12);
      expect(L.low.box.y + L.low.box.height).toBeLessThanOrEqual(L.high.box.y);
      expect(L.high.captionY).toBeLessThanOrEqual(L.height);
      // The outer ring fits across the column.
      expect(136 * L.k * 2).toBeLessThanOrEqual(width - 20);
    }
    // A measured desktop panel that is narrower than 720 px enlarges its labels to 12 px.
    expect(vis.pressurePanelLayout(600).captionFont * 600 / 720).toBeGreaterThanOrEqual(11.99);
  });
});

describe('parcel lift frames come from the profile model', () => {
  const profiles = (kernel) => [
    kernel.atmosphericProfile(kernel.resolvedState({ scenario: 'coldFront' }), { station: 'central' }),
    kernel.atmosphericProfile(kernel.resolvedState({ scenario: 'fair' }), { station: 'west' }),
    kernel.atmosphericProfile(kernel.resolvedState({ scenario: 'winterStorm' }), { station: 'coast', humidity: 100 }),
    // Hot and very dry: the only kind of air that stays below its dew point for all 6 km.
    kernel.atmosphericProfile(kernel.resolvedState({ scenario: 'fair', temp: 50, simHour: 12 }), { station: 'central', humidity: 5 }),
  ];

  it('puts the parcel on sampleProfileAt at every step and ends at the top of the profile', () => {
    const { vis, kernel } = api();
    profiles(kernel).forEach((profile) => {
      let lastAltitude = -1;
      for (let i = 0; i <= 40; i += 1) {
        const frame = vis.parcelLiftFrame(profile, i / 40);
        expect(frame.altitudeKm).toBeGreaterThan(lastAltitude);
        lastAltitude = frame.altitudeKm;
        expect(frame.sample).toEqual(kernel.sampleProfileAt(profile, frame.altitudeKm));
        expect(frame.saturated).toBe(frame.altitudeKm >= profile.cloudBaseKm);
        if (!frame.saturated) expect(frame.gap).toBeCloseTo(Math.round((frame.sample.parcelTemperature - frame.sample.parcelDewPoint) * 10) / 10, 6);
        else expect(frame.gap).toBe(0);
      }
      const last = vis.parcelLiftFrame(profile, 1);
      expect(last.done).toBe(true);
      expect(last.altitudeKm).toBe(profile.maxAltitudeKm);
      // Cloud is drawn only from the model's cloud base, and only when the parcel got there.
      expect(last.cloudFromKm).toBe(profile.cloudBaseKm <= profile.maxAltitudeKm ? profile.cloudBaseKm : null);
      // Out-of-range progress is clamped rather than extrapolated.
      expect(vis.parcelLiftFrame(profile, 4).altitudeKm).toBe(profile.maxAltitudeKm);
      expect(vis.parcelLiftFrame(profile, -1).altitudeKm).toBe(0);
    });
  });

  it('gives the climb to a low cloud base time to be seen, and always ends at the top', () => {
    const { vis } = api();
    const fake = (cloudBaseKm) => ({ maxAltitudeKm: 6, cloudBaseKm });
    [0, 0.05, 0.59, 2.4, 3, 5.9, 6, 7.5].forEach((base) => {
      const profile = fake(base);
      let last = -1;
      for (let i = 0; i <= 50; i += 1) {
        const share = vis.parcelLiftHeightShare(profile, i / 50);
        expect(share).toBeGreaterThanOrEqual(last);
        last = share;
      }
      expect(vis.parcelLiftHeightShare(profile, 0)).toBe(0);
      expect(vis.parcelLiftHeightShare(profile, 1)).toBeCloseTo(1, 9);
      // A cloud base inside the view is reached no sooner than 40% of the run.
      if (base > 0 && base < 6) expect(vis.parcelLiftHeightShare(profile, 0.4 - 1e-6)).toBeLessThan(base / 6 + 1e-9);
    });
  });

  it('states the same heights and temperatures the profile readouts print', () => {
    const { vis, kernel } = api();
    const [cold, dry] = [profiles(kernel)[0], profiles(kernel)[3]];
    const text = vis.parcelLiftSummary(cold, 'Central School');
    expect(text).toContain(kernel.sampleProfileAt(cold, 0).parcelTemperature + '°C');
    expect(text).toContain(kernel.sampleProfileAt(cold, 6).parcelTemperature + '°C');
    expect(text).toContain(Math.round(cold.cloudBaseKm * 100) / 100 + ' km');
    expect(dry.cloudBaseKm).toBeGreaterThan(6);
    expect(vis.parcelLiftSummary(dry, 'Central School')).toMatch(/did not reach its dew point/);
  });
});

describe('Atmosphere Lab lift simulation (mounted)', () => {
  it('plays from the ground, cancels its frame on unmount, and gives no XP for watching', async () => {
    setReducedMotion(false);
    const frames = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { frames.push(cb); return frames.length; });
    const cancel = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    const { host, awardXP } = await mount({ tab: 'atmosphere', scenario: 'coldFront', selectedStation: 'central' });
    const button = [...host.querySelectorAll('button')].find((b) => /Lift the parcel/.test(b.textContent));
    expect(button).toBeTruthy();
    expect(host.querySelector('[data-ws-parcel-lift]')).toBeNull();
    await act(async () => { button.click(); });
    expect(host.querySelector('[data-ws-parcel-lift]').getAttribute('data-ws-parcel-lift')).toBe('rising');
    // First frame sets the clock, the next one is 1.0 s later: still below the 6 km top.
    // Every queued callback runs at each tick (other parts of the tool may queue frames too).
    const tick = async (now) => act(async () => { frames.splice(0).forEach((cb) => cb(now)); });
    await tick(1000);
    await tick(2000);
    const layer = host.querySelector('[data-ws-parcel-lift]');
    expect(Number(layer.getAttribute('data-ws-parcel-km'))).toBeGreaterThan(0);
    expect(Number(layer.getAttribute('data-ws-parcel-km'))).toBeLessThan(6);
    expect(awardXP).not.toHaveBeenCalled();
    act(() => { mounted[0].root.unmount(); });
    mounted.length = 0; host.remove();
    expect(cancel).toHaveBeenCalled();
  });

  it('shows the settled top-of-profile state at once with reduced motion and announces it', async () => {
    setReducedMotion(true);
    const raf = vi.spyOn(window, 'requestAnimationFrame');
    const { host, announce, awardXP } = await mount({ tab: 'atmosphere', scenario: 'coldFront', selectedStation: 'central' });
    const button = [...host.querySelectorAll('button')].find((b) => /Lift the parcel/.test(b.textContent));
    await act(async () => { button.click(); });
    const layer = host.querySelector('[data-ws-parcel-lift]');
    expect(layer.getAttribute('data-ws-parcel-lift')).toBe('done');
    expect(Number(layer.getAttribute('data-ws-parcel-km'))).toBe(6);
    expect(raf).not.toHaveBeenCalled();
    const said = announce.mock.calls.map((c) => c[0]).join(' ');
    expect(said).toMatch(/reached its dew point at [\d.]+ km/);
    expect(host.querySelector('[data-ws-parcel-summary]').textContent).toMatch(/reached its dew point/);
    expect(awardXP).not.toHaveBeenCalled();
  });
});

describe('measured pictures stay readable at phone width', () => {
  it('saturation strip, atmosphere profile and cross-section print 12 px text in a 300 px column', async () => {
    setReducedMotion(false);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ width: 300, height: 120, top: 0, left: 0, right: 300, bottom: 120, x: 0, y: 0 }));
    const { host } = await mount({ tab: 'map', scenario: 'coldFront', selectedStation: 'central' });
    const sat = host.querySelector('[data-weather-saturation-diagram] svg');
    expect(sat.getAttribute('viewBox')).toBe('0 0 300 104');
    const cross = host.querySelector('[data-weather-cross-section] svg');
    for (const svg of [sat, cross]) {
      const sizes = renderedTextPx(svg, 300);
      expect(sizes.length).toBeGreaterThan(2);
      sizes.forEach((s) => expect(s.px, s.text).toBeGreaterThanOrEqual(11.95));
    }
    // Pressure centres stack on a phone; the spiral directions are the same physics as on desktop.
    const press = host.querySelector('[data-weather-pressure-wind] svg');
    expect(press.getAttribute('viewBox').startsWith('0 0 300 ')).toBe(true);
    renderedTextPx(press, 300).filter((s) => s.text.length > 1).forEach((s) => expect(s.px, s.text).toBeGreaterThanOrEqual(11.95));
    const arrows = (id) => [...press.querySelectorAll('line[marker-end="url(#weather-pressure-arrow-' + id + ')"]')]
      .map((l) => ({ x1: Number(l.getAttribute('x1')), y1: Number(l.getAttribute('y1')), x2: Number(l.getAttribute('x2')) }));
    const topmost = (list) => list.slice().sort((a, b) => a.y1 - b.y1)[0];
    expect(topmost(arrows('low')).x2).toBeLessThan(topmost(arrows('low')).x1);
    expect(topmost(arrows('high')).x2).toBeGreaterThan(topmost(arrows('high')).x1);
    const atm = await mount({ tab: 'atmosphere', scenario: 'coldFront', selectedStation: 'central' });
    const chart = atm.host.querySelector('[data-weather-atmosphere-chart]');
    expect(chart.getAttribute('viewBox').startsWith('0 0 300 ')).toBe(true);
    renderedTextPx(chart, 300).forEach((s) => expect(s.px, s.text).toBeGreaterThanOrEqual(11.95));
  });

  it('keeps the unmeasured (static) markup on the desktop geometry the older tests pin', () => {
    api();
    const html = renderTool('weatherSystems', { weatherSystems: { tab: 'map', scenario: 'coldFront', simHour: 0 } }, { gradeLevel: '8th Grade' });
    expect(html).toContain('viewBox="0 0 700 96"');
    expect(html).toContain('viewBox="0 0 720 262"');
    expect(html).toMatch(/<text x="[\d.]+"[^>]*>▲ boundary at T \+0 h<\/text>/);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const { act, Simulate } = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/test-utils'));
vi.setConfig({ testTimeout: 30000, hookTimeout: 45000 });
const origAct = globalThis.IS_REACT_ACT_ENVIRONMENT;
const start = { tab: 'tonight', obsSite: 'portland', obsLive: false, obsDate: '2026-11-09', obsTime: '12:00', observingList: [] };
let sky, host, root, state;
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal('fetch', undefined);
  resetStemLab();
  loadTool('stem_lab/stem_tool_astronomy.js', 'astronomy');
  sky = window.__alloAstroPure;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  if (host) host.remove();
  root = host = state = null;
  vi.unstubAllGlobals();
  globalThis.IS_REACT_ACT_ENVIRONMENT = origAct;
});
const find = selector => host.querySelector(selector);
const click = selector => act(() => Simulate.click(find(selector)));
function mount(extra = {}, keyed = false) {
  host = document.createElement('div');
  host.setAttribute('data-stem-lab', 'true');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  function App() {
    const [data, setData] = React.useState({ astronomy: { ...start, ...extra } });
    state = data.astronomy;
    // Stop at the tab boundary so a 3D handoff never needs WebGL in jsdom.
    if (!keyed && state.tab !== 'tonight') return null;
    const content = window.StemLab._registry.astronomy.render(makeCtx({ toolData: data, setToolData: setData, hostOwnsBack: true, isContrast: keyed }));
    return keyed ? React.createElement(React.Fragment, { key: state.tab }, content) : content;
  }
  act(() => root.render(React.createElement(App)));
}
function render(extra, props = {}) {
  return new DOMParser().parseFromString(renderTool('astronomy', { astronomy: { ...start, ...extra } }, props), 'text/html');
}

describe('Evening finder', () => {
  it('uses the evening at the selected site, even when the saved clock is noon', () => {
    mount();
    const place = sky.observatoryResolve(start);
    const plan = sky.tonightPlan(place.utcMs, place);
    expect(find('.astr-finder').dataset.finderSelection).toBe('planet:saturn');
    expect(find('.astr-finder-clock').textContent).toContain(plan.evening.timeText);
    expect(find('#astronomy-tonight-plan').open).toBe(false);
    expect(find('#astronomy-tonight-plan #astronomy-tonight-things')).toBeTruthy();
    expect(find('.astr-brand')).toBeNull();
    expect(find('.astr-telemetry-ribbon')).toBeNull();
    const img = find('.astr-finder-chart');
    for (const attribute of ['aria-labelledby', 'aria-describedby']) {
      const id = img.getAttribute(attribute);
      expect(find('#' + id).textContent).toContain(attribute === 'aria-labelledby' ? 'Saturn' : 'Portland');
    }
    for (const hour of [0, 1, 2, 0]) {
      const selector = '[data-finder-time="' + hour + '"]';
      const button = find(selector);
      button.focus();
      click(selector);
      expect(document.activeElement).toBe(button);
      expect(button.getAttribute('aria-pressed')).toBe('true');
      expect(host.querySelectorAll('[data-finder-time][aria-pressed=true]')).toHaveLength(1);
      const at = plan.evening.utcMs + hour * 3600000;
      const target = sky.observatoryBodies(at, place.lat, place.lon).planets.find(p => p.id === 'saturn');
      const radius = 140 * (90 - target.alt) / 90;
      const ring = find('[data-finder-ring] circle');
      expect(+ring.getAttribute('cx')).toBeCloseTo(180 - radius * Math.sin(target.az * Math.PI / 180), 1);
      expect(+ring.getAttribute('cy')).toBeCloseTo(172 - radius * Math.cos(target.az * Math.PI / 180), 1);
      const words = find('.astr-finder-reading').textContent;
      expect(words).toContain(sky.utcMsToWallTime(at, place.timeZone).timeText);
      expect(words).toContain(Math.round(target.alt) + '° above the horizon');
    }
  });

  it('draws a bounded catalogue layer from the bundled stars and reprojects it as the clock moves', async () => {
    const stars = JSON.parse(readFileSync('stem_lab/assets/astronomy/hyg-v41-naked-eye.json', 'utf8'));
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => stars });
    vi.stubGlobal('fetch', fetch);
    mount();
    await act(async () => {});
    const layer = find('.astr-finder-chart [data-catalog-stars]');
    const dots = [...layer.querySelectorAll('circle')];
    expect(dots.length).toBeGreaterThan(0);
    expect(dots.length).toBeLessThanOrEqual(200);
    expect(dots.every(point => Math.hypot(+point.getAttribute('cx') - 180, +point.getAttribute('cy') - 172) <= 140.01)).toBe(true);
    const snapshot = layer.innerHTML;
    click('[data-finder-time="1"]');
    expect(find('.astr-finder-chart [data-catalog-stars]').innerHTML).not.toBe(snapshot);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toContain('/assets/astronomy/hyg-v41-naked-eye.json');
  });

  it('opens the chosen star on the map without carrying stale days or losing other layers', () => {
    mount({ skyHourOffset: -6, skyDayOffset: 120, skyLayers: { stars: false, planets: false } });
    const star = find('[data-finder-pick^="star:"]').dataset.finderPick;
    click('[data-finder-pick^="star:"]');
    click('[data-finder-time="2"]');
    expect(find('.astr-finder').dataset.finderSelection).toBe(star);
    expect(host.querySelectorAll('[data-finder-pick][aria-pressed=true]')).toHaveLength(1);
    const base = state.eveningChoice.base;
    click('#astronomy-finder-open-map');
    expect(state).toMatchObject({ tab: 'skymap', skyTarget: star, skyAnchorUtc: base, skyAnchorSrc: 'tonight', skyHourOffset: 2, skyDayOffset: 0, skyLayers: { stars: true, planets: false } });
    expect(render(state).querySelector('#astronomy-sky-target').value).toBe(star);
  });

  it('opens the same Moon and instant in the Observatory, with existing settings preserved', () => {
    mount({ obsDate: '2026-12-21', obsDrift: 10000, obsFocusSerial: 23, obsLayers: { stars: false, sunMoon: false } });
    expect(find('.astr-finder').dataset.finderSelection).toBe('moon');
    click('[data-finder-time="1"]');
    const instant = state.eveningChoice.base + 3600000;
    click('#astronomy-finder-open-3d');
    expect(state).toMatchObject({ tab: 'observatory', obsFocusRequest: { kind: 'moon', id: 'moon', serial: 24 }, obsDrift: 0, obsPlaying: false, obsLive: false, obsLayers: { stars: false, sunMoon: true } });
    expect(sky.observatoryResolve(state).utcMs).toBe(instant);
  });

  it('keeps the site chooser, daily radio labels and Escape focus usable', () => {
    mount();
    const trigger = find('#astronomy-your-sky');
    click('#astronomy-your-sky');
    const place = find('#astronomy-your-sky-place');
    expect(find('.astr-telemetry-ribbon')).toBeTruthy();
    act(() => Simulate.change(place, { target: { value: 'sydney' } }));
    expect(find('.astr-finder-location').textContent).toContain('Sydney');
    place.focus();
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    act(() => { place.dispatchEvent(event); });
    expect(event.defaultPrevented).toBe(true);
    expect(find('#astronomy-your-sky-panel')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    const choices = [...host.querySelectorAll('input[name=astronomy-daily-choice]')];
    expect(choices.length).toBeGreaterThan(1);
    for (const radio of choices) expect(radio.getAttribute('aria-label')).toBe(find('label[for="' + radio.id + '"]').textContent);
  });

  it('accepts a custom location without opening 3D and keeps incomplete coordinates out of the sky', () => {
    mount();
    click('#astronomy-your-sky');
    const instant = sky.observatoryResolve(state).utcMs;
    const change = (selector, value) => act(() => Simulate.change(find(selector), { target: { value } }));
    change('#astronomy-your-sky-place', 'custom');
    const lat = 'input[aria-describedby="astronomy-your-sky-latitude-help"]';
    const lon = 'input[aria-describedby="astronomy-your-sky-longitude-help"]';
    change(lat, '-');
    expect(state.obsLat).toBe(sky.observatoryResolve(start).lat);
    change(lat, '-33.85');
    change(lon, '151.25');
    change('#astronomy-your-sky-zone', 'Australia/Sydney');
    expect(state).toMatchObject({ tab: 'tonight', obsSite: 'custom', obsLat: -33.85, obsLon: 151.25,
      skyCustomLocation: { lat: -33.85, lon: 151.25, timeZone: 'Australia/Sydney' } });
    expect(sky.observatoryResolve(state).utcMs).toBe(instant);
    expect(find('#astronomy-your-sky-zone').value).toBe('Australia/Sydney');
    expect(find('.astr-finder-clock').textContent).toContain(
      sky.tonightPlan(instant, sky.observatoryResolve(state)).evening.timeText);
  });

  it('keeps tab and picker focus when the host remounts the entire tool by section', () => {
    mount({}, true);
    const first = find('#astronomy-tab-tonight');
    first.focus();
    for (const [key, id] of [['End', 'print'], ['ArrowLeft', 'quiz'], ['Home', 'tonight']]) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      act(() => { document.activeElement.dispatchEvent(event); });
      expect(event.defaultPrevented).toBe(true);
      expect(state.tab).toBe(id);
      expect(document.activeElement).toBe(find('#astronomy-tab-' + id));
      expect(document.activeElement.getAttribute('aria-selected')).toBe('true');
    }
    expect(first.isConnected).toBe(false);
    const picker = find('#astronomy-sections');
    picker.focus();
    act(() => Simulate.change(picker, { target: { value: 'quiz' } }));
    expect(find('#astronomy-sections').value).toBe('quiz');
    expect(document.activeElement).toBe(find('#astronomy-sections'));
  });

  it('describes midnight sun without offering a misleading target or fake trail', () => {
    const page = render({ obsSite: 'custom', obsLat: 69.65, obsLon: 18.96, obsTz: 'Europe/Oslo', obsDate: '2026-06-21' }, { isContrast: true });
    expect(page.querySelector('.astr-finder').textContent).toContain('The sky stays bright');
    expect(page.querySelector('[data-finder-ring], [data-finder-time], [data-finder-pick]')).toBeNull();
    expect(page.querySelector('[data-finder-track]').getAttribute('d')).toBe('');
    expect(page.querySelector('.astr-finder-chart').outerHTML).not.toMatch(/NaN|Infinity|undefined/);
  });

  it('ignores forged picker state and restores an overview when opening all targets', () => {
    const place = sky.observatoryResolve(start);
    const plan = sky.tonightPlan(place.utcMs, place);
    mount({ skyTarget: 'moon', eveningChoice: { site: 'portland', base: plan.evening.utcMs, key: '__proto__', hour: Infinity } });
    expect(find('.astr-finder').dataset.finderHour).toBe('0');
    expect(find('.astr-finder').dataset.finderSelection).toBe('planet:saturn');
    click('#astronomy-tonight-open-map');
    expect(state).toMatchObject({ tab: 'skymap', skyTarget: '', skyAnchorUtc: plan.evening.utcMs, skyHourOffset: 0, skyDayOffset: 0 });
  });
});

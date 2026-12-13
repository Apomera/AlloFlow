// Round 6 (2026-11-30) visual pass for Water Cycle: one shared drawing set (WC_ART),
// the redrawn "Where will your drop be?" cross-section, route strips on the Be the
// Water mission board, goal / result scenes in Storm challenges, and drawn A/B scenes
// for the mystery cases. Pictures must stay true to the models, so these tests read
// the models and compare what is drawn with what they say.
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

const FILE = 'stem_lab/stem_tool_watercycle.js';
const source = readFileSync(FILE, 'utf8');
let W;

beforeAll(() => {
  const element = () => ({ style: {}, appendChild() {}, setAttribute() {} });
  W = { StemLab: { registerTool() {} } };
  vm.runInNewContext(source, {
    window: W,
    document: { head: element(), body: element(), createElement: element, getElementById: () => null },
    console, Math, Date, Object, Array, Number, String, Boolean, JSON, isFinite,
    setTimeout, clearTimeout, setInterval, clearInterval,
  }, { filename: FILE });
});

function render(waterCycle, ctx) {
  resetStemLab();
  loadTool(FILE, 'waterCycle');
  return renderTool('waterCycle', { waterCycle }, ctx);
}

function lum(hex) {
  const v = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const attrs = (html, name) => [...html.matchAll(new RegExp(name + '="([^"]*)"', 'g'))].map((m) => m[1]);

describe('shared drawing set', () => {
  it('defines one palette per theme with the same keys', () => {
    const A = W.WaterCycleArt.art.themes;
    const keys = Object.keys(A.light).sort();
    expect(Object.keys(A.dark).sort()).toEqual(keys);
    expect(Object.keys(A.contrast).sort()).toEqual(keys);
    for (const t of ['light', 'dark', 'contrast']) for (const k of keys) expect(A[t][k], t + '.' + k).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('keeps every drop dot at 3:1 or more on each fill its field can sit on', () => {
    const A = W.WaterCycleArt.art.themes;
    const dots = {
      light: { ocean: '#ffffff', air: '#1e3a8a', river: '#ffffff', lake: '#ffffff', snow: '#1e3a8a', plants: '#ffffff', soil: '#1e3a8a', shallow: '#0c2d6b', deep: '#ffffff' },
      dark: { ocean: '#ffffff', air: '#e0f2fe', river: '#ffffff', lake: '#ffffff', snow: '#1e3a8a', plants: '#ffffff', soil: '#fde68a', shallow: '#e0f2fe', deep: '#e5e7eb' },
    };
    const grounds = (P) => ({ ocean: [P.seaTop, P.seaBottom], air: [P.cloud, P.cloudShade], river: [P.lake], lake: [P.lake], snow: [P.snow, P.snowShade],
      plants: [P.crown], soil: [P.soil, P.soilMark], shallow: [P.ground, P.groundMark], deep: [P.deep, P.deepMark] });
    for (const t of ['light', 'dark']) {
      const g = grounds(A[t]);
      for (const [place, fills] of Object.entries(g)) for (const f of fills) expect(ratio(dots[t][place], f), t + ' ' + place + ' on ' + f).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('"Where will your drop be?" cross-section', () => {
  it('still draws exactly the model counts, with a key line under the picture', () => {
    const M = W.WaterCycleDropTime;
    const html = render({ wcMode: 'explorer', wcSection: 'journey', wcDrop: { start: 'gulf', n: 1000, seed: 1129, pick: 'ocean', locked: true, tIdx: 4 } });
    const want = M.counts(M.run('gulf', 1000, 1129), M.JUMPS[4].days);
    for (const p of M.PLACES) expect((html.match(new RegExp('data-wcdt-dot="' + p.id + '"', 'g')) || []).length, p.id).toBe(want[p.id]);
    expect(html).toContain('Each dot is one drop. The ringed dot is yours.');
    expect(html).toContain('wcdtSoilTex');
  });

  it('draws no textures or gradients in high contrast', () => {
    const html = render({ wcMode: 'explorer', wcSection: 'journey', wcDrop: { start: 'gulf', n: 1, seed: 7, pick: 'yes', locked: true, tIdx: 2 } }, { isContrast: true });
    const pic = sliceBetween(html, 'data-wcdt-picture', '</svg>', { file: FILE, label: 'wcdt picture' });
    expect(pic).not.toContain('url(#wcdt');
    expect(html).toContain('The dot is your drop.');
  });
});

describe('Be the Water mission board route strips', () => {
  it('draws each mission route from the kernel, start first unless the route already starts there', () => {
    const K = W.WaterCyclePilotKernel;
    const html = render({ wcMode: 'pilot' });
    const cards = html.split('class="wc-pilot-board-card"').slice(1);
    expect(cards.length).toBe(K.missionOrder.length);
    K.missionOrder.forEach((id, i) => {
      const card = cards[i];
      expect(card).toContain('data-mission="' + id + '"');
      const start = K.missionStartForm(id), route = K.missionRoute(id);
      const expected = route[0] === start ? route : [start].concat(route);
      const routeEnd = indexOfOrThrow(card, '</div>', { from: indexOfOrThrow(card, 'wc-art-route', { file: FILE, label: 'wc-art-route' }), file: FILE, label: 'wc-art-route end' });
      expect(attrs(card.slice(0, routeEnd + 6), 'data-wc-form-glyph')).toEqual(expected);
      const joins = attrs(card, 'data-wc-route-join');
      expect(joins.length).toBe(expected.length - 1);
      expect(joins[0]).toBe(route[0] === start ? 'step' : 'free');
    });
  });
});

describe('Storm challenges scenes', () => {
  const last = { id: 'freezingRain', solved: false, usedPreset: false, visualType: 'sleet', lightning: false, label: 'Sleet', description: '', hintKind: '', hintKeys: [], setup: '' };
  it('shows only the goal before a check, and the model result type after one', () => {
    const fresh = render({ wcMode: 'precipHunt', precipHunt: { stormChallenge: { id: 'hail' } } });
    expect(attrs(sliceBetween(fresh, 'id="wcStormChallenges"', '</section>', { file: FILE, label: 'storm challenge fresh' }), 'data-wc-precip-glyph')).toEqual(['hail']);
    const checked = render({ wcMode: 'precipHunt', precipHunt: { stormChallenge: { id: 'freezingRain', last } } });
    expect(attrs(sliceBetween(checked, 'id="wcStormChallenges"', '</section>', { file: FILE, label: 'storm challenge checked' }), 'data-wc-precip-glyph')).toEqual(['freezing-rain', 'sleet']);
  });

  it('marks the lightning goal with a bolt and draws a hostile saved type as no precipitation', () => {
    const html = render({ wcMode: 'precipHunt', precipHunt: { stormChallenge: { id: 'lightning', last: { ...last, id: 'lightning', visualType: '<img src=x>', lightning: 'yes' } } } });
    expect(attrs(sliceBetween(html, 'id="wcStormChallenges"', '</section>', { file: FILE, label: 'storm challenge lightning' }), 'data-wc-precip-glyph')).toEqual(['rain+bolt', 'clear']);
  });

  it('records the model lightning flag with each check', () => {
    expect(source).toContain("lightning: verdict.lightningEligible === true");
  });
});

describe('Mystery case scenes', () => {
  it('draw each side from the case settings and the model run, only after the test', () => {
    const MC = W.WaterCycleMysteryCases;
    for (const c of MC.cases) {
      const before = render({ wcMode: 'explorer', wcSection: 'check', wcMystery: { caseId: c.id, picks: { [c.id]: c.answer }, locked: { [c.id]: true } } });
      expect(before).not.toContain('data-wc-mystery-scene');
      const html = render({ wcMode: 'explorer', wcSection: 'check', wcMystery: { caseId: c.id, picks: { [c.id]: c.answer }, locked: { [c.id]: true }, tested: { [c.id]: true } } });
      const run = MC.run(c.id);
      const scenes = html.split('data-wc-mystery-scene="').slice(1);
      expect(scenes.map((s) => s[0])).toEqual(['a', 'b']);
      ['a', 'b'].forEach((side, i) => {
        const s = scenes[i].slice(0, indexOfOrThrow(scenes[i], '</svg>', { file: FILE, label: 'mystery scene svg' }));
        if (c.model === 'land') {
          expect(attrs(s, 'data-scene-runoff')[0]).toBe(String(run[side].runoff));
          expect(attrs(s, 'data-scene-soak')[0]).toBe(String(run[side].infiltration));
          const streaks = (s.match(/stroke="#1d5fa8" stroke-width="1.6"/g) || []).length;
          expect(streaks, c.id + ' ' + side).toBe(Math.round(c[side].landRainIntensity / 10));
        } else {
          expect((s.match(/data-scene-vapor/g) || []).length).toBe(Math.round(run[side].evaporation * 3));
        }
      });
      expect(html).toContain('<svg class="wc-mystery-chart"');
      expect(html).toContain('wcMysteryHatch');
    }
  });
});

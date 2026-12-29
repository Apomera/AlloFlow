import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, expect, it, beforeAll, afterEach } from 'vitest';

// Canvas is the blind spot none of this repo's other checks reach. axe treats a
// <canvas> as one opaque element; an aria-label sweep reads attributes; a prose
// sweep reads DOM text nodes. Nothing reads fillText, and nothing notices a
// requestAnimationFrame loop ignoring prefers-reduced-motion, because the
// reduced-motion stylesheet only silences CSS animation and transition.
//
// So these mount the tool with an instrumented 2D context and drive frames.
const require_ = createRequire(import.meta.url);
const ROOT = process.cwd();
const WEBAPP = path.join(ROOT, 'desktop/web-app', 'node_modules');
const MARK = '«';

let React;
let ReactDOM;
let act;
let tool;
let paints;
let draws;
let pending;
let reduceMotion;

beforeAll(() => {
  React = require_(path.join(WEBAPP, 'react'));
  ReactDOM = require_(path.join(WEBAPP, 'react-dom/client'));
  act = React.act;
  global.IS_REACT_ACT_ENVIRONMENT = true;

  paints = { n: 0 };
  draws = [];
  pending = [];
  reduceMotion = { on: false };

  window.matchMedia = (q) => ({
    matches: reduceMotion.on && /prefers-reduced-motion/.test(q),
    media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}
  });
  if (!window.ResizeObserver) {
    window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
    global.ResizeObserver = window.ResizeObserver;
  }

  const noop = () => {};
  function makeCtx() {
    const state = { fillStyle: '#000', strokeStyle: '#000', globalAlpha: 1, font: '10px sans-serif' };
    const target = {
      clearRect: () => { paints.n++; },
      fillText: (txt) => { if (txt != null && String(txt).trim()) draws.push(String(txt)); },
      strokeText: noop, fillRect: noop,
      measureText: (s) => ({ width: String(s).length * 6 }),
      createLinearGradient: () => ({ addColorStop: noop }),
      createRadialGradient: () => ({ addColorStop: noop }),
      createPattern: () => null,
      getImageData: () => ({ data: new Uint8ClampedArray(4) }),
      putImageData: noop, drawImage: noop, setTransform: noop,
      getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), canvas: null
    };
    return new Proxy(target, {
      get(t, k) { return k in t ? t[k] : (k in state ? state[k] : noop); },
      set(t, k, v) { state[k] = v; return true; }
    });
  }
  window.HTMLCanvasElement.prototype.getContext = function (kind) {
    if (kind !== '2d') return null;
    if (!this.__ctx) { this.__ctx = makeCtx(); this.__ctx.canvas = this; }
    return this.__ctx;
  };
  Object.defineProperty(window.HTMLElement.prototype, 'clientWidth', { get() { return 620; }, configurable: true });

  window.requestAnimationFrame = (cb) => { pending.push(cb); return pending.length; };
  window.cancelAnimationFrame = () => {};
  global.requestAnimationFrame = window.requestAnimationFrame;
  global.cancelAnimationFrame = window.cancelAnimationFrame;

  require_(path.join(ROOT, 'stem_lab/stem_tool_migration.js'));
  tool = window.StemLab._registry.migration;
});

afterEach(() => { reduceMotion.on = false; });

function drive(n) {
  for (let i = 0; i < n && pending.length; i++) {
    const cb = pending.shift();
    try { act(() => cb(i * 16)); } catch (e) { /* frames needing real pixels */ }
  }
}

function mount(tab, opts = {}) {
  let store = { migration: Object.assign({ tab, selectedSpecies: 'canada_goose' }, opts.state || {}) };
  let rerender = null;
  const ctx = {
    React,
    get toolData() { return store; },
    update: (t, k, v) => { store = { ...store, [t]: { ...store[t], [k]: v } }; rerender && rerender(); },
    updateMulti: (t, o) => { store = { ...store, [t]: { ...store[t], ...o } }; rerender && rerender(); },
    addToast: () => {}, announceToSR: () => {}, celebrate: () => {}, beep: () => {},
    t: opts.t || (opts.mark ? (k, fb) => MARK + (fb == null ? k : fb) : (k, fb) => (fb == null ? k : fb)),
    isDark: true, setStemLabTool: () => {}, awardXP: () => {}
  };
  function Host() {
    const [, force] = React.useState(0);
    rerender = () => force((n) => n + 1);
    return tool.render(ctx);
  }
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOM.createRoot(host);
  pending.length = 0; paints.n = 0; draws.length = 0;
  act(() => { root.render(React.createElement(Host)); });
  return {
    ctx,
    host,
    teardown: () => { act(() => root.unmount()); host.remove(); }
  };
}

// Tabs with a canvas animation loop, and a control on each whose change must
// still force a repaint when motion is reduced. The night sky on the navigate
// tab repaints when a star is picked, which rings that star.
const LOOPS = {
  vformation: { vBirdCount: 13 },
  wind: { windSpeed: 33 },
  routes: { selectedSpecies: 'arctic_tern' },
  aero: { aoa: 11 },
  navigate: { sky: { pick: 'b', watched: true } }
};

describe('Migration Lab canvas loops and prefers-reduced-motion', () => {
  for (const tab of Object.keys(LOOPS)) {
    it(tab + ': animates when no preference is set', () => {
      const m = mount(tab);
      drive(6);
      paints.n = 0;
      drive(20);
      expect(paints.n).toBeGreaterThan(10);
      m.teardown();
    });

    it(tab + ': goes still when motion is reduced', () => {
      reduceMotion.on = true;
      const m = mount(tab);
      drive(6);
      paints.n = 0;
      drive(20);
      expect(paints.n).toBeLessThanOrEqual(2);
      m.teardown();
    });

    if (LOOPS[tab]) {
      it(tab + ': still redraws for a control when motion is reduced', () => {
        // Going still must not mean going dead. V-Formation used to return out
        // of its loop here, which left the canvas frozen AND deaf to every
        // control, for exactly the users who asked for less motion.
        reduceMotion.on = true;
        const m = mount(tab);
        drive(8);
        paints.n = 0;
        act(() => { m.ctx.updateMulti('migration', LOOPS[tab]); });
        drive(6);
        expect(paints.n).toBeGreaterThan(0);
        m.teardown();
      });
    }
  }
});

describe('Migration Lab visible prose reaches the translator', () => {
  it('renders no untranslated prose on any tab', () => {
    // 181 visible strings once shipped English to every locale, most of them
    // because the data tables are built at module scope where t() cannot
    // reach. A sentinel locale marks everything that went through t(); a text
    // node that comes back unmarked never did.
    //
    // This reads TEXT NODES, which is the only way to see the ones that are
    // neither attributes nor canvas draws.
    // Several strings only exist in a state: a species detail card, an expanded
    // accordion, a running challenge, a recorded trial. Rendering each tab once
    // in its default state misses them -- three were found only because the
    // mount happens to select a species.
    const CASES = [
      ['flight3d', {}], ['flight3d', { flightSpecies: 'monarch', flightPaused: true, flightSeason: 'spring' }],
      ['vformation', {}], ['vformation', { expandedFact: 'Upwash Zone', perfectVFormed: true }],
      ['wind', {}], ['wind', { showStreamlines: true, windSpeed: 44 }],
      ['routes', {}], ['routes', { selectedSpecies: 'arctic_tern' }],
      ['world', {}], ['world', { worldFlyway: 'central_asian', worldMigrant: 'globe_skimmer' }],
      ['aero', {}], ['aero', { aoa: 19, selectedWing: 'hovering' }],
      ['why', {}], ['why', { whyRuns: { north: 5, south: 108, move: 150 }, whyPlan: 'move', poe: { why: { pick: 0, first: 0, saw: 0 } } }],
      ['why', { poe: { why: { pick: 2, first: 2, saw: 1, open: true, seen: true } } }],
      ['routes', { selectedSpecies: 'sandhill_crane', routeDry: { sandhill_crane: [1] }, routeTrips: [{ n: 1, id: 'sandhill_crane', dry: [] }, { n: 2, id: 'sandhill_crane', dry: [1] }] }],
      ['vformation', { vPlaces: { behind: 1, side: 1, beside: 1 }, vTrips: [{ n: 1, all: 9, lift: 8, turns: true, miles: 1230, swaps: 6, first: 1, led: 1 }] }],
      ['aero', { aoa: 15, aeroTried: { flapping: [0, 4, 8, 14, 15], soaring: [16, 17], speed: [12, 13] }, aeroSolved: true }],
      ['wind', { windObjects: [{ type: 'mountain', x: 300, y: 120 }], windRuns: [{ n: 1, what: ['mountain'], from: 'left', mph: 15, start: 1300, peak: 2030, far: 100, rides: 1, sank: true, landed: false }] }],
      ['navigate', {}], ['navigate', { expandedNav: 'magnetic' }],
      ['navigate', { sky: { pick: 'c', watched: true }, cage: { bird: 'one', season: 'fall', stars: 'hidden', field: 'normal', trials: [{ bird: 'one', season: 'fall', stars: 'normal', field: 'normal' }, { bird: 'one', season: 'fall', stars: 'hidden', field: 'normal' }], claims: { one: 'both' }, solved: ['one'] } }],
      ['journey', {}], ['journey', { challengeActive: true, challengeChoices: null, challengeComplete: false }],
      ['journey', { challengeActive: true, challengeComplete: true, challengeDistRemaining: 0, challengeFlockSize: 46, challengeEnergy: 24, challengeLog: [{ step: 1, day: 1, weather: 'Tailwind', choice: 'x', energy: 75, remaining: 2380, flock: 49, miles: 620, spent: 25, change: -25 }], challengeTrips: [{ n: 1, home: 46, days: 13, rests: 5, energy: 24 }] }],
      ['inquiry', {}],
      ['inquiry', { inquiry: { wingspan: 1.2, mass: 0.8, headwind: 4, vMode: 'V', distance: 4000, testVar: 'mass', understood: true, stuckRevealed: true,
        trials: [{ n: 1, testVar: 'mass', wingspan: 1.2, mass: 0.4, headwind: 0, vMode: 'V', distance: 4000, ratio: 2.9, state: 'Comfortable', stateKey: 'comfortable', energyPerKm: 0.5, totalKJ: 2000, fatBudget: 5800 },
                 { n: 2, testVar: 'mass', wingspan: 1.2, mass: 1.6, headwind: 4, vMode: 'V', distance: 4000, ratio: 2.5, state: 'Comfortable', stateKey: 'comfortable', energyPerKm: 1.6, totalKJ: 6300, fatBudget: 18720 }] } }]
    ];
    const bad = new Set();
    for (const [tab, state] of CASES) {
      const m = mount(tab, { mark: true, state });
      const walk = document.createTreeWalker(m.host, 4 /* TEXT_NODE */);
      let n;
      while ((n = walk.nextNode())) {
        const txt = (n.nodeValue || '').trim();
        if (!txt || txt.indexOf(MARK) !== -1) continue;
        // Prose only: needs two runs of four letters. Numbers, units, symbols
        // and single short words are not translation targets.
        if (!/[A-Za-z]{4}[\s\S]*?[A-Za-z]{4}/.test(txt)) continue;
        bad.add(tab + ': ' + txt.slice(0, 70));
      }
      m.teardown();
    }
    expect(Array.from(bad)).toEqual([]);
  });
});

describe('Migration Lab challenge without an AI backend', () => {
  // startChallenge() set the game active and cleared the choices, then
  // generateDecision() opened with `if (!callGemini) return`. The panel drew
  // its status bar -- Energy 100%, 3000 mi left, Step 1 -- and nothing under
  // it. No choices, no loading state, no error. The two offline decks that
  // would have rescued it lived inside catch blocks the guard returned before.
  //
  // The mount harness deliberately provides no callGemini, so this is the
  // no-AI path by construction.
  function playChallenge(pick, maxSteps) {
    const m = mount('journey');
    drive(3);
    const start = m.host.querySelector('[data-journey-start]');
    expect(start, 'Start the journey control').toBeTruthy();
    act(() => start.dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
    drive(2);

    const scenarios = new Set();
    let steps = 0;
    let stuck = false;
    for (let i = 0; i < (maxSteps || 30); i++) {
      const st = m.ctx.toolData.migration;
      if (st.challengeComplete || st.challengeDistRemaining <= 0 || st.challengeEnergy <= 0) break;
      const ch = st.challengeChoices;
      if (!ch || !ch.choices || !ch.choices.length) { stuck = true; break; }
      scenarios.add(ch.scenario);
      const choice = pick(ch.choices, st);
      const b = Array.from(m.host.querySelectorAll('button')).find((x) => (x.textContent || '').includes(choice.label));
      if (!b) { stuck = true; break; }
      act(() => b.dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
      drive(2);
      steps++;
    }
    const final = m.ctx.toolData.migration;
    m.teardown();
    return { stuck, steps, scenarios, final };
  }

  it('offers choices immediately with no AI backend', () => {
    const r = playChallenge((c) => c[0], 3);
    expect(r.stuck, 'the game must not stall with no choices').toBe(false);
    expect(r.steps).toBeGreaterThan(0);
  });

  it('varies the scenario rather than repeating one screen', () => {
    const r = playChallenge((c) => c[0], 6);
    expect(r.scenarios.size).toBeGreaterThan(1);
  });

  it('is winnable by good play and not by naive play', () => {
    // A game the student cannot win teaches nothing, and one they cannot lose
    // teaches nothing either. Taking whichever choice covers the most ground
    // should run the flock out of energy; budgeting it should get them home.
    const naive = playChallenge((c) => c.reduce((a, b) => ((b.distance_gain || 0) > (a.distance_gain || 0) ? b : a)));
    expect(naive.final.challengeDistRemaining, 'naive play should not arrive').toBeGreaterThan(0);

    const thoughtful = playChallenge((choices, st) => {
      const recover = choices.find((c) => (c.energy_cost || 0) > 0);
      if (st.challengeEnergy < 25 && recover) return recover;
      return choices.reduce((a, b) => {
        const ra = (a.distance_gain || 0) / Math.max(1, -(a.energy_cost || 0));
        const rb = (b.distance_gain || 0) / Math.max(1, -(b.energy_cost || 0));
        return rb > ra ? b : a;
      });
    });
    expect(thoughtful.final.challengeDistRemaining, 'budgeting energy should get the flock home').toBe(0);
  });
});

describe('Migration Lab formation readout', () => {
  it('never claims more energy saved than the model allows', () => {
    // The canvas computed this as `efficiency * 0.3`, a bare constant that made
    // a perfect formation claim 30% saved -- the top of the documented range,
    // where the model, the 3D deck, the inquiry tab and the prose all say 22%.
    const m = mount('vformation', { state: { vBirdCount: 9 } });
    drive(4);
    const autoV = Array.from(m.host.querySelectorAll('button')).find((b) => /Auto-Form V/i.test(b.textContent || ''));
    expect(autoV, 'Auto-Form V control').toBeTruthy();
    act(() => { autoV.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
    draws.length = 0;
    drive(10);

    const value = m.host.querySelector('[data-formation-saving]');
    expect(value, 'the visible semantic readout reports follower savings').toBeTruthy();
    const shown = Number(value.textContent.replace('%', '').trim());
    expect(value.closest('figcaption')).not.toBeNull();
    expect(draws.some(text => /Energy saved/.test(text)), 'readout prose should not remain in the bitmap').toBe(false);
    const modelV = Math.round(tool._testing.savingFor('v') * 100);
    expect(Number.isFinite(shown)).toBe(true);
    // A perfect V is the best case, so it should reach the documented saving
    // and never exceed it.
    expect(shown).toBeLessThanOrEqual(modelV);
    expect(shown).toBe(modelV);
    m.teardown();
  });
});

describe('Migration Lab spoken narration', () => {
  // A TTS string is an ARGUMENT to a function, not a DOM text node and not an
  // attribute, so neither the prose gate nor the accessible-name gate can see
  // it. That is how the read-aloud came to be teaching a number the screen had
  // stopped claiming.
  const source = () => require_('node:fs').readFileSync(path.join(ROOT, 'stem_lab/stem_tool_migration.js'), 'utf8');

  it('routes every spoken string through the translator', () => {
    // A raw literal as the first argument is the defect shape.
    const raw = source().match(/callTTS\(\s*['"]/g) || [];
    expect(raw).toEqual([]);
  });

  it('does not narrate a formation saving the screen no longer claims', () => {
    // The Read aloud button speaks the question card at the top of an activity.
    const cards = tool._testing.lab.stations((key, fallback) => fallback);
    const words = (value) => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(words) : [];
    const spoken = cards.flatMap(words).filter((line) => /\s/.test(line));
    expect(spoken.length).toBeGreaterThan(100);
    for (const line of spoken) {
      // 65% is the theoretical per-position maximum. The prose is allowed to
      // name it AS a theoretical bound; a narration stating it as the saving is
      // what this catches.
      expect(line, 'narration states 65% as the saving').not.toMatch(/(up to\s+)?65\s*(percent|%)/i);
      if (/saving|saves|energy/i.test(line) && /percent|%/.test(line)) {
        const nums = [...line.matchAll(/(\d+)\s*(?:to\s*(\d+)\s*)?(?:percent|%)/gi)]
          .flatMap((m) => [Number(m[1]), m[2] ? Number(m[2]) : null])
          .filter((n) => n != null);
        for (const n of nums) {
          expect(n, 'narrated saving ' + n + '% is outside the 10-30% the tool documents').toBeLessThanOrEqual(30);
        }
      }
    }
  });
});

describe('Migration Lab canvas text reaches the translator', () => {
  it('paints no untranslated prose on any animated canvas', () => {
    const known = [
      // A species name, part of the tool's wider content-i18n gap: the data
      // tables of species, wing types, records and threats are a hand
      // translation job, tracked separately.
      /Canada Goose/,
      // A unit symbol on the wind readout. Converting mph to km/h is a units
      // decision, not a translation one.
      /^\d+(\.\d+)? mph$/
    ];
    const bad = new Set();
    for (const tab of Object.keys(LOOPS)) {
      const m = mount(tab, { mark: true });
      drive(10);
      for (const s of draws) {
        if (s.indexOf(MARK) !== -1) continue;
        if (!/[A-Za-z]{3}/.test(s)) continue;
        if (known.some((re) => re.test(s))) continue;
        bad.add(tab + ': ' + s.slice(0, 60));
      }
      m.teardown();
    }
    expect(Array.from(bad)).toEqual([]);
  });
});

describe('Migration Lab texts reach the language files', () => {
  it('has every text it asks for in the English file the packs are made from', () => {
    // A text that is only in the code stays English in every language, and no
    // translator ever sees it. 21 did: their keys sat in tables, not in t() calls.
    const read = (file) => require_('node:fs').readFileSync(path.join(ROOT, file), 'utf8');
    const known = JSON.parse(read('i18n_src/en/stem/migration.json')).migration;
    const asked = new Map();
    const t = (key, text) => { if (String(key).startsWith('stem.migration.')) asked.set(key.slice(15), text ?? asked.get(key.slice(15))); return text == null ? key : text; };
    const winds = [0, 2, 6, 10, 15, 22, 28, 35, 42, 50].map((windSpeed) => ['wind', { windSpeed }]);
    const pages = ['why', 'world', 'routes', 'flight3d', 'aero', 'vformation', 'inquiry', 'journey'].map((tab) => [tab, {}]);
    for (const [tab, state] of [...winds, ...pages, ['navigate', { sky: { pick: 'c', watched: true } }]]) {
      const m = mount(tab, { state, t });
      drive(4);
      m.teardown();
    }
    for (const key of ['force_word', 'beaufort_calm', 'beaufort_strong_gale', 'sky_use_below']) expect(asked.has(key), key).toBe(true);
    expect([...asked.keys()].filter((key) => key.startsWith('place_')).length, 'names on the map').toBeGreaterThan(2);
    // The app shows the text of the file, so a correction in the code alone would never be seen.
    expect([...asked].filter(([key, text]) => text != null && key in known && known[key] !== text)).toEqual([]);
    const code = read('stem_lab/stem_tool_migration.js');
    const pairs = [...code.matchAll(/'stem\.migration\.([a-z0-9_]+)'\s*,\s*('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")/g)].map((one) => [one[1], new Function('return ' + one[2])()]);
    expect(pairs.length).toBeGreaterThan(2000);
    expect(pairs.filter(([key, text]) => key in known && known[key] !== text)).toEqual([]);
    const written = [...code.matchAll(/'stem\.migration\.([a-z0-9_]+)'|key: '((?:beaufort|place)_[a-z_]+)'/g)].map((one) => one[1] || one[2]);
    expect(written.length).toBeGreaterThan(1500);
    expect([...new Set([...asked.keys(), ...written])].filter((key) => !/_$/.test(key) && !(key in known))).toEqual([]);
  });
});

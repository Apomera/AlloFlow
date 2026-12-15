// Bird Lab visuals and motion: sky, light conditions, habitat art, the menu
// hero, and the animated secondary views (wing planform, Iconic Maine
// vignettes, Field Observation tracking).
//
// The keyframe check exists because `.birdlab-leaf-sway` shipped for months
// naming an animation that was never defined, so the foliage it was applied to
// never moved and no test noticed.
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SOURCE_PATH = process.env.BIRDLAB_SOURCE || 'stem_lab/stem_tool_birdlab.js';
const source = fs.readFileSync(SOURCE_PATH, 'utf8');

beforeAll(() => {
  resetStemLab();
  loadTool(SOURCE_PATH, 'birdLab');
});

function ispy(habitat, condition) {
  const host = document.createElement('div');
  host.innerHTML = renderTool('birdLab', { birdLab: { view: 'ispy', activeHabitat: habitat, blFieldCondition: condition } });
  return host;
}

function cssRule(selectorStart) {
  const at = source.indexOf("'" + selectorStart);
  expect(at, selectorStart + ' rule').toBeGreaterThan(-1);
  return source.slice(at, source.indexOf('\n', at));
}

describe('Bird Lab animation integrity', () => {
  it('defines a @keyframes block for every animation it names', () => {
    const used = new Set([...source.matchAll(/animation(?:-name)?:\s*['"]?(birdlab-[a-z0-9-]+)/g)].map((m) => m[1]));
    const defined = new Set([...source.matchAll(/@keyframes\s+(birdlab-[a-z0-9-]+)/g)].map((m) => m[1]));
    expect(used.size).toBeGreaterThan(40);
    expect([...used].filter((name) => !defined.has(name))).toEqual([]);
  });

  it('sways foliage about its own base, and stops it for reduced motion', () => {
    const rule = cssRule('.birdlab-leaf-sway   {');
    expect(rule).toContain('transform-box: fill-box');
    expect(rule).toContain('transform-origin: bottom center');
    expect(source).toMatch(/prefers-reduced-motion: reduce\)[^\n]*\.birdlab-leaf-sway \{ animation: none !important; \}/);
  });

  it('keeps every new scene ambient slow, pausable and reduced-motion safe', () => {
    for (const name of ['cloud-drift', 'cloud-drift-far', 'star-twinkle', 'firefly', 'surf-wash']) {
      const rule = cssRule('.birdlab-' + name + ' {');
      const seconds = Number((rule.match(/([0-9.]+)s/) || [])[1]);
      expect(seconds, name + ' duration').toBeGreaterThanOrEqual(5);
    }
    // Everything that loops in the scene carries the ambient class, which the
    // motion toggle pauses and reduced motion removes.
    const dusk = ispy('forest', 'dusk');
    for (const el of dusk.querySelectorAll('.birdlab-firefly, .birdlab-star-twinkle, .birdlab-cloud-drift, .birdlab-cloud-drift-far')) {
      expect(el.classList.contains('birdlab-ambient-motion')).toBe(true);
    }
  });
});

describe('Bird Lab sky and light conditions', () => {
  it('draws cumulus at two depths in every habitat', () => {
    for (const habitat of ['forest', 'marsh', 'backyard', 'coast', 'mountain']) {
      const host = ispy(habitat, 'day');
      const layer = host.querySelector('[data-birdlab-cloud-layer="foreground-of-sky"]');
      expect(layer, habitat).toBeTruthy();
      expect(layer.querySelectorAll('[data-birdlab-cloud="far"]').length, habitat + ' far clouds').toBeGreaterThan(0);
      expect(layer.querySelectorAll('[data-birdlab-cloud="near"]').length, habitat + ' near clouds').toBeGreaterThan(0);
      expect(layer.querySelector('.birdlab-cloud-drift-far')).toBeTruthy();
    }
  });

  it('keeps coast clouds out from behind the white-headed eagle and the pale gull', () => {
    const start = source.indexOf('var HABITAT_CLOUD_BANKS = {');
    const coast = source.slice(start, source.indexOf('};', start)).match(/coast:\s*(\[[^\r\n]+\]),?\r?\n/); // CRLF checkouts (core.autocrlf) end lines in \r\n
    const banks = JSON.parse(coast[1].replace(/'/g, '"'));
    // Soar loop plus art half-width around the gull at (350, 80); the eagle's
    // head at (800, 83). Cloud extents include their drift.
    const windows = [[300, 460, 45, 120], [770, 830, 55, 110]];
    for (const [x, y, w, hgt, , , depth] of banks) {
      const drift = depth === 'far' ? [-16, 18] : [-34, 38];
      const box = [x + drift[0], x + w + drift[1], y - hgt * 2.2, y];
      for (const win of windows) {
        const overlaps = box[0] < win[1] && box[1] > win[0] && box[2] < win[3] && box[3] > win[2];
        expect(overlaps, 'cloud at ' + x + ',' + y + ' overlaps ' + win).toBe(false);
      }
    }
  });

  it('gives dusk a moon, scintillating stars and an afterglow, and fireflies over land', () => {
    const forest = ispy('forest', 'dusk');
    expect(forest.querySelector('[data-birdlab-moon="crescent"]')).toBeTruthy();
    expect(forest.querySelectorAll('[data-birdlab-dusk-sky] circle').length).toBeGreaterThan(12);
    expect(forest.querySelectorAll('.birdlab-star-twinkle').length).toBeGreaterThan(3);
    expect(forest.querySelector('[fill="url(#blScene-forest-afterglow)"]')).toBeTruthy();
    expect(forest.querySelector('#blScene-forest-afterglow')).toBeTruthy();
    expect(forest.querySelectorAll('[data-birdlab-condition-air="fireflies"] .birdlab-firefly').length).toBeGreaterThan(4);
    // Fireflies are a land-and-marsh summer sight, not an offshore one.
    expect(ispy('coast', 'dusk').querySelector('[data-birdlab-condition-air="fireflies"]')).toBeNull();
    // None of it exists at midday.
    const day = ispy('forest', 'day');
    expect(day.querySelector('[data-birdlab-moon]')).toBeNull();
    expect(day.querySelector('[data-birdlab-condition-air]')).toBeNull();
  });

  it('lays thin drifting mist at dawn, behind every bird layer', () => {
    const marsh = ispy('marsh', 'dawn');
    const mist = marsh.querySelector('[data-birdlab-condition-air="dawn-mist"]');
    expect(mist).toBeTruthy();
    for (const band of mist.querySelectorAll('path')) {
      expect(Number(band.getAttribute('opacity'))).toBeLessThanOrEqual(0.25);
      expect(band.classList.contains('birdlab-mist-drift')).toBe(true);
    }
    const svg = marsh.querySelector('svg[data-birdlab-realistic-scene]');
    const kids = [...svg.children];
    const mistIndex = kids.indexOf(mist);
    const firstBird = kids.findIndex((el) => el.matches('[class*="birdlab-scene-subject"]') || !!el.querySelector('[class*="birdlab-scene-subject"]'));
    expect(mistIndex).toBeGreaterThan(-1);
    expect(firstBird).toBeGreaterThan(-1);
    expect(mistIndex).toBeLessThan(firstBird);
  });

  it('warms cloud bases and lights windows and the lighthouse by condition, in CSS', () => {
    expect(source).toContain('.birdlab-scene-card[data-birdlab-condition="dusk"] .birdlab-cloud-shade');
    expect(source).toContain('.birdlab-scene-card[data-birdlab-condition="dusk"] .birdlab-yard-window');
    expect(source).toContain('.birdlab-scene-card[data-birdlab-condition="dusk"] .birdlab-lighthouse-lamp');
    expect(ispy('backyard', 'day').querySelectorAll('.birdlab-yard-window').length).toBeGreaterThanOrEqual(4);
    expect(ispy('coast', 'day').querySelector('[data-birdlab-coast="lighthouse"] .birdlab-lighthouse-lamp')).toBeTruthy();
  });
});

describe('Bird Lab habitat art', () => {
  it('draws the mountain as two shaded, snow-capped ranges over a fall foothill', () => {
    const host = ispy('mountain', 'day').querySelector('svg[data-birdlab-realistic-scene]');
    const ranges = host.querySelector('[data-birdlab-mountain-ranges="two"]');
    expect(ranges).toBeTruthy();
    expect(ranges.children.length).toBe(2);
    expect(host.querySelectorAll('[data-birdlab-fall-color="hardwoods"] path').length).toBeGreaterThan(20);
    expect(host.querySelector('[data-birdlab-fall-color="blueberry"]')).toBeTruthy();
    // The old three flat white triangles are gone.
    expect(source).not.toContain("h('path', { d: 'M 290 195 L 320 180 L 350 195', fill: '#fff' })");
    // The pileated woodpecker still has its trunk to brace on.
    expect(host.querySelector('[data-birdlab-trunk-anchor="mountain-pileated"]')).toBeTruthy();
  });

  it('adds floor, garden, island and water detail without moving any perch', () => {
    // Scoped to the live scene: the habitat-picker thumbnails reuse this art.
    const scene = (habitat) => ispy(habitat, 'day').querySelector('svg[data-birdlab-realistic-scene]');
    expect(scene('forest').querySelectorAll('[data-birdlab-forest-floor="fern"]').length).toBe(2);
    expect(scene('forest').querySelector('[data-birdlab-forest-floor="log"]')).toBeTruthy();
    expect(scene('backyard').querySelector('[data-birdlab-yard="flower-border"]')).toBeTruthy();
    expect(scene('marsh').querySelectorAll('[data-birdlab-marsh="lily"]').length).toBe(3);
    // Perch coordinates the birds are placed against.
    for (const perch of ["species: 'pileated',    x: 60,  y: 200", "species: 'nuthatch',    x: 760, y: 180", "species: 'baldEagle', x: 800, y: 83", "species: 'junco', x: 450, y: 362"]) {
      expect(source).toContain(perch);
    }
  });
});

describe('Bird Lab animated views', () => {
  it('flies the menu hero, and holds it still for reduced motion', () => {
    const host = document.createElement('div');
    host.innerHTML = renderTool('birdLab', { birdLab: { view: 'menu' } });
    expect(host.querySelectorAll('[data-birdlab-hero-flock] .birdlab-hero-flyer .birdlab-hero-flap').length).toBe(7);
    expect(host.querySelector('.birdlab-hero-skein')).toBeTruthy();
    expect(host.querySelector('[data-birdlab-hero-singer]')).toBeTruthy();
    expect(source).toMatch(/prefers-reduced-motion: reduce\) \{ \.birdlab-hero-flyer, \.birdlab-hero-flap, \.birdlab-track-flap, \.birdlab-hero-skein[^}]*animation: none !important/);
  });

  it('draws a wing planform, to scale, whose shape follows the sliders', () => {
    // Real units since the Wing Loading Lab rebuild (2026-09-27): the old
    // pins (a 60 g "soarer" with a 12.6 m span) held the widget's wrong model.
    const planform = (wingHunt) => {
      const host = document.createElement('div');
      host.innerHTML = renderTool('birdLab', { birdLab: { view: 'wingHunt', wingHunt } });
      return host.querySelector('[data-birdlab-wing-planform]');
    };
    // A Wandering Albatross: 0.60 m² at aspect ratio 16.0 spans 3.10 m.
    const alb = planform({ v: 2, pick: 'albatross', massG: 8500, areaCm2: 6000, ar: 3.1 * 3.1 / 0.6 });
    expect(alb.getAttribute('data-birdlab-wing-planform')).toBe('wind');
    expect(alb.querySelector('.birdlab-wh-glide')).toBeTruthy();
    expect(alb.getAttribute('aria-label')).toContain('pointed tips');
    expect(alb.getAttribute('aria-label')).toContain('span 3.10 m');
    expect(Number(alb.getAttribute('data-span-px')) / Number(alb.getAttribute('data-px-per-m'))).toBeCloseTo(3.1, 2);
    // A made-up broad wing: 0.60 m² at aspect ratio 3.5 spans sqrt(2.1) = 1.45 m.
    const broad = planform({ v: 2, pick: null, massG: 400, areaCm2: 6000, ar: 3.5 });
    expect(broad.getAttribute('data-birdlab-wing-planform')).toBe('custom');
    expect(broad.getAttribute('aria-label')).toContain('slotted tips');
    expect(broad.getAttribute('aria-label')).toContain('span 1.45 m');
    expect(source).toMatch(/prefers-reduced-motion: reduce\) \{ \.birdlab-wh-body, \.birdlab-wh-wings, \.birdlab-wh-thermal, \.birdlab-wh-streaks/);
  });

  it('sets each iconic Maine bird in its own scene', () => {
    const host = document.createElement('div');
    host.innerHTML = renderTool('birdLab', { birdLab: { view: 'iconic' } });
    const scene = host.querySelector('[data-birdlab-iconic-scene]');
    expect(scene.getAttribute('data-birdlab-iconic-scene')).toBe('Black-capped Chickadee');
    expect(scene.querySelector('svg[data-bird-art="chickadee"]')).toBeTruthy();
    const namesStart = source.indexOf('var ICONIC_MAINE = [');
    const names = [...source.slice(namesStart, source.indexOf('\n  ];', namesStart)).matchAll(/\{ name: '([^']+)'/g)].map((m) => m[1].replace(/\s*\(.*\)\s*$/, ''));
    expect(names).toHaveLength(10);
    const scenesStart = source.indexOf('var ICONIC_SCENES = {');
    const scenes = source.slice(scenesStart, source.indexOf('};', scenesStart));
    for (const name of names) expect(scenes, name).toContain("'" + name + "':");
  });

  it('tracks the chosen species, calmly under reduced motion', () => {
    expect(source).toContain("'data-birdlab-track-art': sessionBird.speciesKey");
    // 2026-12-14: since 311a3ff572 (12-13) calm also follows the host's reduce-motion setting, not only the OS one.
    expect(source).toMatch(/var calm = effectiveReduceMotion \|\| !!\(window\.matchMedia && window\.matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches\);/);
    expect(source).toMatch(/var effectiveReduceMotion = !!\(ctx\.reduceMotion \|\| /);
    expect(source).toContain('b.dartCdMs -= calm ? 0 : dt;');
  });
});

describe('Bird Lab illustrated reference views', () => {
  const view = (name, extra) => {
    const host = document.createElement('div');
    host.innerHTML = renderTool('birdLab', { birdLab: Object.assign({ view: name }, extra || {}) });
    return host;
  };

  it('never repeats an element id on a page (gradients, filters and clips are scoped)', () => {
    for (const name of ['ispy', 'habitatMatch', 'feeder', 'physiology', 'art', 'behaviors', 'iconic', 'wingHunt', 'menu']) {
      const ids = [...view(name).querySelectorAll('[id]')].map((el) => el.id);
      const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
      expect(dupes, name + ' duplicate ids').toEqual([]);
    }
  });

  it('shows real habitat thumbnails instead of emoji in the habitat pickers', () => {
    const match = view('habitatMatch');
    const thumbs = [...match.querySelectorAll('[data-birdlab-habitat-thumb]')].map((el) => el.getAttribute('data-birdlab-habitat-thumb'));
    expect(thumbs).toEqual(['forest', 'marsh', 'backyard', 'coast', 'mountain']);
    for (const thumb of match.querySelectorAll('[data-birdlab-habitat-thumb]')) {
      expect(thumb.getAttribute('aria-hidden')).toBe('true');
      expect(thumb.querySelectorAll('path').length, 'thumbnail carries the scene art').toBeGreaterThan(10);
    }
    expect(view('ispy').querySelectorAll('[role="tab"] [data-birdlab-habitat-thumb]').length).toBe(5);
  });

  it('keeps responsive habitat illustration dimensions valid', () => {
    for (const name of ['ispy', 'habitatMatch']) {
      const thumbs = view(name).querySelectorAll('[data-birdlab-habitat-thumb]');
      expect(thumbs.length, name).toBeGreaterThan(0);
      for (const thumb of thumbs) {
        expect(thumb.outerHTML, name).not.toContain('NaN');
        expect(thumb.getAttribute('viewBox')).toBe('0 0 900 500');
      }
    }
  });

  it('draws every feeder type, each with its own illustration', () => {
    const kinds = [...view('feeder').querySelectorAll('[data-birdlab-feeder-art]')].map((el) => el.getAttribute('data-birdlab-feeder-art'));
    expect(kinds).toHaveLength(10);
    expect(new Set(kinds).size).toBe(10);
    // Visitors are birds the guide lists for that feeder.
    const html = view('feeder').innerHTML;
    expect(html).toContain('data-birdlab-feeder-art="suet"');
    expect(source).toContain("feederBird(h, 'nuthatch', 102, 60, 1.25, true, 90)");
  });

  it('gives each physiology topic a diagram of its own mechanism', () => {
    const host = view('physiology');
    const diagrams = [...host.querySelectorAll('[data-birdlab-physiology-diagram]')];
    expect(diagrams).toHaveLength(7);
    const text = diagrams.map((d) => d.textContent);
    expect(text[2]).toContain('grit');
    expect(text[4]).toContain('four bird cone types');
    expect(text[5]).toContain('1 to 4 kHz');
    const respiratory = host.querySelector('[data-birdlab-breath-study]');
    expect(respiratory.querySelectorAll('[data-breath-sac]')).toHaveLength(2);
    expect(respiratory.querySelectorAll('[data-breath-route]')).toHaveLength(4);
    expect(respiratory.querySelector('[data-breath-lung]')).toBeTruthy();
    expect(respiratory.querySelector('[data-breath-packet]')).toBeTruthy();
    expect(respiratory.querySelectorAll('[data-breath-preset]')).toHaveLength(4);
    expect(respiratory.getAttribute('data-playing')).toBe('false');
    expect(respiratory.textContent).toContain('more than one transit time');
  });

  it('paints the chickadee in each art era, and leaves the Indigenous era unimitated', () => {
    const host = view('art');
    const eras = [...host.querySelectorAll('[data-birdlab-art-era]')].map((el) => el.getAttribute('data-birdlab-art-era'));
    expect(eras).toEqual(['audubon', 'peterson', 'photo', 'app', 'print', 'tattoo']);
    const firstCard = host.querySelector('.space-y-3 > div');
    expect(firstCard.textContent).toContain('Indigenous');
    expect(firstCard.querySelector('[data-birdlab-art-era]')).toBeNull();
  });

  it('illustrates every behavior topic', () => {
    expect(view('behaviors').querySelector('[data-birdlab-behavior-vignette="Courtship Displays"]')).toBeTruthy();
    const start = source.indexOf('function renderBehaviorVignette');
    const fn = source.slice(start, source.indexOf('// ── Light-condition atmosphere', start));
    for (const key of ['courtship', 'territor', 'parental', 'pair', 'migration', 'communication', 'mobbing']) {
      expect(fn, key).toContain("t.indexOf('" + key + "')");
    }
  });
});

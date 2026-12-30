import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// Every named site on a solid world used to be a glowing ball on bare ground, and the
// rover started on a hillside (up to 40 degrees on Venus, where 38 stops it). These tests
// build the real terrain from the tool's own code and walk it.
const PATHS = process.env.SOLAR_SOURCE ? [process.env.SOLAR_SOURCE] : [
  'stem_lab/stem_tool_solarsystem.js',
  'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js',
];
const WORLDS = { Mercury: 'cratered', Venus: 'volcanic', Mars: 'desert', Pluto: 'iceworld' };

function slice(source, from, to, after = 0) {
  const start = source.indexOf(from, after);
  expect(start, from).toBeGreaterThan(-1);
  const end = source.indexOf(to, start);
  expect(end, to).toBeGreaterThan(-1);
  return source.slice(start, end);
}

function loadTerrain(source, terrainType, sculpt = true) {
  const helpers = slice(source, '// ═══ Solid-world sites ═══', 'function solarCragRock(');
  const fbm = slice(source, 'var fbm = function(x, z, octaves', 'var oceanSceneryResources');
  const rocky = source.indexOf('var terrainWorldSize = 250;');
  const build = slice(source, 'var terrainWorldSize = 250;', 'terrainGeo.computeVertexNormals();', rocky);
  const sample = slice(source, '_terrainHeightAt = function(x, z) {', '// Add scattered rocks', rocky);
  // Three r128's PlaneGeometry vertex order: rows run from +y down, columns from -x up.
  const THREE = { PlaneGeometry: function (w, h, nx, ny) {
    const array = new Float32Array((nx + 1) * (ny + 1) * 3);
    for (let iy = 0, k = 0; iy <= ny; iy++) for (let ix = 0; ix <= nx; ix++, k += 3) { array[k] = ix * w / nx - w / 2; array[k + 1] = h / 2 - iy * h / ny; }
    this.attributes = { position: { array } };
  } };
  // eslint-disable-next-line no-new-func
  return new Function('THREE', 'sel', `var _terrainHeightAt; ${helpers} ${sculpt ? '' : 'solarSculptTerrain = function () {};'} ${fbm} ${build} ${sample}
    return { at: _terrainHeightAt, sites: SOLAR_SITES[sel.terrainType], clear: solarClearOfSites, mesh: posArr, grid: heightMap };`)(THREE, { terrainType });
}
const grade = (at, x, z) => Math.hypot(at(x + 1.15, z) - at(x - 1.15, z), at(x, z + 1.15) - at(x, z - 1.15)) / 2.3;
const degrees = (g) => Math.atan(g) * 180 / Math.PI;

// Flood fill over ground the rover's own limit (0.78) lets it cross.
function reachable(at) {
  const seen = new Set(['0,0']), queue = [[0, 0]];
  while (queue.length) {
    const [x, z] = queue.pop();
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz, key = nx + ',' + nz;
      if (Math.abs(nx) > 60 || Math.abs(nz) > 60 || seen.has(key) || grade(at, nx, nz) > 0.78) continue;
      seen.add(key); queue.push([nx, nz]);
    }
  }
  return seen;
}

describe('solid-world sites', () => {
  for (const path of PATHS) {
    const source = readFileSync(path, 'utf8');

    it(path + ': site shapes stand where the markers are', () => {
      const poiData = slice(source, 'var POI_DATA', 'var pois = POI_DATA');
      for (const [world, type] of Object.entries(WORLDS)) {
        const block = poiData.slice(poiData.indexOf("'" + world + "': ["), poiData.indexOf('],', poiData.indexOf("'" + world + "': [")));
        const markers = [...block.matchAll(/\{ x: (-?\d+), z: (-?\d+), name/g)].map((m) => [+m[1], +m[2]]);
        expect(markers.length, world).toBeGreaterThan(2);
        expect(loadTerrain(source, type).sites.map((s) => s.site), world).toEqual(markers);
      }
    });

    for (const [world, type] of Object.entries(WORLDS)) {
      it(`${path}: ${world} opens on gentle ground and every site can be driven to`, () => {
        const t = loadTerrain(source, type);
        for (let a = 0; a < 6.28; a += 0.5) for (const r of [0, 2, 5]) expect(degrees(grade(t.at, Math.cos(a) * r, Math.sin(a) * r)), `slope at start, r=${r}`).toBeLessThan(8);
        const seen = reachable(t.at);
        for (const s of t.sites) expect(seen.has(s.site.join(',')), `${world} site ${s.site}`).toBe(true);
        expect(t.grid.every(Number.isFinite)).toBe(true);
        // The rover drives on exactly what is drawn.
        for (let i = 0; i < t.grid.length; i += 97) expect(t.mesh[i * 3 + 2]).toBe(t.grid[i]);
      });
    }

    it(path + ': each feature has its real shape', () => {
      const mercury = loadTerrain(source, 'cratered'), mars = loadTerrain(source, 'desert'), venus = loadTerrain(source, 'volcanic'), pluto = loadTerrain(source, 'iceworld');
      const ring = (t, s, k) => { let sum = 0; for (let a = 0; a < 24; a++) sum += t.at(s.x + Math.cos(a / 24 * 6.283) * s.r * k, s.z + Math.sin(a / 24 * 6.283) * s.r * k); return sum / 24; };
      for (const crater of mercury.sites.slice(0, 2)) expect(ring(mercury, crater, 1) - mercury.at(crater.x, crater.z), 'a rim above a floor').toBeGreaterThan(crater.depth * 0.85); // the rim wavers by about 7% on purpose
      const beyond = (t, s, d) => { const l = Math.hypot(...s.site); return t.at(s.site[0] * (1 + d / l), s.site[1] * (1 + d / l)); };
      expect(beyond(mercury, mercury.sites[2], 10) - beyond(mercury, mercury.sites[2], 2), 'scarp steps up').toBeGreaterThan(2.5);
      const canyon = mars.sites[1];
      expect(beyond(mars, canyon, 0) - beyond(mars, canyon, canyon.offset), 'canyon floor far below the rim').toBeGreaterThan(7);
      expect(ring(mars, mars.sites[2], 0.3) - ring(mars, mars.sites[2], 1.25), 'ice stands above the plain').toBeGreaterThan(3);
      const dome = venus.sites[1];
      expect(ring(venus, dome, 0.2) - ring(venus, dome, 1.2), 'dome height').toBeGreaterThan(1.8);
      expect(Math.abs(ring(venus, dome, 0.2) - ring(venus, dome, 0.6)), 'dome top is flat').toBeLessThan(0.8);
      let steepest = 0; const ice = pluto.sites[0];
      for (let a = 0; a < 6.28; a += 0.3) for (const k of [0, 0.3, 0.5]) steepest = Math.max(steepest, degrees(grade(pluto.at, ice.x + Math.cos(a) * ice.r * k, ice.z + Math.sin(a) * ice.r * k)));
      expect(steepest, 'Sputnik Planitia is a plain').toBeLessThan(6);
    });

    it(path + ': loose rocks are moved off the start, the markers and the spacecraft', () => {
      for (const type of Object.values(WORLDS)) {
        const t = loadTerrain(source, type);
        for (const [x, z] of [[0, 0], [1, -2], ...t.sites.map((s) => s.site), ...t.sites.filter((s) => s.model).map((s) => [s.x, s.z])]) {
          const [nx, nz] = t.clear(type, x, z, 2);
          expect(Math.hypot(nx - x, nz - z), `${type} ${x},${z}`).toBeGreaterThan(1.9);
        }
        // Nothing blocks the view straight past a marker either.
        for (const s of t.sites) { const l = Math.hypot(...s.site), vx = s.site[0] * (1 + 9 / l), vz = s.site[1] * (1 + 9 / l), [nx, nz] = t.clear(type, vx + 1, vz, 3); expect(Math.hypot(nx - vx, nz - vz), `${type} view at ${s.site}`).toBeGreaterThan(5); }
        expect(t.clear(type, 100, 100, 2)).toEqual([100, 100]);
      }
    });
  }
});

describe('arriving at a site', () => {
  for (const path of PATHS) {
    const source = readFileSync(path, 'utf8');

    // Runs the tool's own card code against a tiny page.
    function card(world, terrainType, isOcean = false) {
      const sites = slice(source, 'var SOLAR_SITES = {', 'function solarSiteRamp') + slice(source, 'var SOLAR_CLOUD_LOOKS = {', '// Where the tall clouds');
      const body = slice(source, "discCard.setAttribute('data-drone-discovery'", '// Award XP');
      const host = document.createElement('div');
      host.innerHTML = '<canvas tabindex="0"></canvas>';
      document.body.replaceChildren(host);
      const said = [];
      // eslint-disable-next-line no-new-func
      const api = new Function('canvasEl', 'announceToSR', 'sel', 'isOcean', '__alloT', '__alloFillExact', 'droneEscapeHtml', `
        var droneReduceMotion = false, discoveredPOIs = {}, totalPOIs = 4, tick3d = 100, discCard = document.createElement('div');
        var buildDroneCER = function () { return {}; };
        ${sites} ${body} }
        return { show: showDiscovery, hide: hideDiscovery, card: discCard, site: function () { return discSite; } };`)(host.firstChild, (t) => said.push(t), { terrainType, key: world }, isOcean,
        (key, english) => english, (text, values) => text.replace(/\{(\w+)\}/g, (m, name) => values[name]), String);
      return { ...api, said, canvas: host.firstChild };
    }
    const poi = { x: -25, z: 12, name: 'Valles Marineris Rim', desc: 'A canyon system.', fact: 'It is long.' };

    it(path + ': the card says what to look for, in readable text, and is announced', () => {
      const c = card('Mars', 'desert');
      expect(c.card.style.visibility).toBe('hidden');
      c.show(poi, 1);
      expect(c.card.style.visibility).toBe('visible');
      expect(c.card.textContent).toContain('What to look for');
      expect(c.card.textContent).toContain('bands in the far wall');
      expect(c.said.join()).toContain('Valles Marineris Rim');
      for (const el of c.card.querySelectorAll('[style*="font-size"]')) expect(parseFloat(el.style.fontSize), el.outerHTML.slice(0, 90)).toBeGreaterThanOrEqual(12);
    });

    it(path + ': the card has no countdown; it closes from its button and hands focus back', () => {
      expect(source).not.toContain('discTimeout');
      const c = card('Mars', 'desert');
      c.show(poi, 1);
      const button = c.card.querySelector('button');
      expect(button.getAttribute('aria-label')).toBe('Close site card');
      expect(parseInt(button.style.width, 10)).toBeGreaterThanOrEqual(44);
      button.click();
      expect(c.card.style.visibility).toBe('hidden');
      expect(document.activeElement).toBe(c.canvas);
      // A site is announced once, however often it is passed.
      c.show(poi, 1);
      expect(c.card.style.visibility).toBe('hidden');
      // On a phone it keeps to the corner, so the thing to look for stays in view.
      expect(source).toMatch(/@media\(max-width:640px\)\{\.solar-cosmos \[data-drone-discovery\]\{top:auto!important;bottom:\d+px!important/);
      expect(source).toContain('if (discSite && tick3d - discShownAt > 480 &&');
    });

    it(path + ': ocean cards explain diving, and worlds without a prompt still get a card', () => {
      const ocean = card('Earth', 'earthlike', true);
      ocean.show({ ...poi, name: 'Shipwreck' }, 3);
      expect(ocean.card.textContent).toContain('Hold E to dive, Q to climb');
      const gas = card('Jupiter', 'gasgiant');
      gas.show({ ...poi, name: 'Lightning Alley' }, 2);
      expect(gas.card.textContent).toContain('Lightning Alley');
      expect(gas.card.textContent).toContain('What to look for');
      expect(gas.card.textContent).toContain('That is where the lightning starts');
      const plain = card('Somewhere', 'gasgiant');
      plain.show({ ...poi, name: 'Lightning Alley' }, 2);
      expect(plain.card.textContent).toContain('Lightning Alley');
      expect(plain.card.textContent).not.toContain('What to look for');
    });

    it(path + ': ocean features and beacons stand on the ground beside their markers', () => {
      const vent = /var ventX = (-?\d+), ventZ = (-?\d+)/.exec(source);
      expect(Math.hypot(+vent[1] + 22, +vent[2] - 15)).toBeLessThan(9);
      const reef = [...slice(source, 'var centers = [[', ']]').matchAll(/(-?\d+), (-?\d+)/g)].map((m) => [+m[1], +m[2]]);
      expect(reef.length).toBe(3);
      for (const [x, z] of reef) expect(Math.hypot(x - 42, z - 2)).toBeLessThan(9);
      // Beacons used to stand on top of site markers.
      const beacons = [...source.matchAll(/\{ x: (-?\d+), z: (-?\d+), name: __alloT\('stem\.solarsystem\.beacon_/g)].map((m) => [+m[1], +m[2]]);
      const markers = [...slice(source, 'var POI_DATA', 'var pois = POI_DATA').matchAll(/\{ x: (-?\d+), z: (-?\d+), name/g)].map((m) => [+m[1], +m[2]]);
      expect(beacons.length).toBe(3);
      expect(markers.length).toBeGreaterThan(20);
      for (const b of beacons) for (const m of markers) expect(Math.hypot(b[0] - m[0], b[1] - m[1]), `${b} and ${m}`).toBeGreaterThan(9);
      expect(source).toContain('tower.position.set(bc.x, isGas ? 0 : _terrainHeightAt(bc.x, bc.z), bc.z);');
    });
  }
});

describe('sunlit ice', () => {
  for (const path of PATHS) it(path + ': the glow fades in on solid worlds instead of switching on', () => {
    // With the stock 0.01-wide cutoff, a slope one shade too bright became a solid white patch.
    const block = slice(readFileSync(path, 'utf8'), 'if (!isFluid && bp.highPassUniforms', 'droneBloomPass = bp;');
    const pass = () => ({ highPassUniforms: { smoothWidth: { value: 0.01 } }, threshold: 0.8 });
    // eslint-disable-next-line no-new-func
    const run = (terrainType, isFluid) => { const bp = pass(); new Function('bp', 'sel', 'isFluid', block)(bp, { terrainType }, isFluid); return bp; };
    expect(run('iceworld', false).highPassUniforms.smoothWidth.value).toBeGreaterThan(0.1);
    expect(run('iceworld', false).threshold).toBeGreaterThan(run('desert', false).threshold);
    expect(run('gasgiant', true)).toEqual(pass());
  });
});

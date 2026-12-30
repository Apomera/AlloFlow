import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// The labs used to show thin outlines on empty panels. Painted worlds, light and sky now sit behind
// the measured marks. Where a picture carries science, these tests check the science.
const PATHS = process.env.SOLAR_SOURCE ? [process.env.SOLAR_SOURCE] : [
  'stem_lab/stem_tool_solarsystem.js',
  'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js',
];
const slice = (source, from, to) => { const a = source.indexOf(from), b = source.indexOf(to, a); if (a < 0 || b < 0) throw new Error('missing ' + (a < 0 ? from : to)); return source.slice(a, b); };
const React = { createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity).filter(Boolean) }) };
const flat = (node) => (node && node.type ? [node, ...node.children.flatMap(flat)] : []);

// A canvas that only keeps the pixels handed to it.
function fakeDocument(seen, broken = false) {
  return { createElement: () => ({ setAttribute() {}, width: 0, height: 0, toDataURL() { return 'data:' + seen.length; }, getContext() {
    if (broken) throw new Error('no canvas');
    return { createImageData: (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }), putImageData(picture) { seen.push(picture); } };
  } }) };
}

for (const path of PATHS) {
  const source = readFileSync(path, 'utf8');
  const load = (doc, cache = {}) => new Function('React', 'document', 'SOLAR_LAB_ART_CACHE', 'solarWorldPortrait', 'solarOrtho', // eslint-disable-line no-new-func
    `${slice(source, 'var solarNoiseGrid = null;', '// Bright filaments where the noise folds')}
     ${slice(source, 'function solarLabSky(', '// Moon tints, keyed by planet')}
     return { stops: SOLAR_AIRY_STOPS, well: solarLagrangeArt, albedo: solarAlbedoArt, waves: solarWaveArt, air: solarAirColumnArt, globe: solarGlobeArt, picture: solarLabPicture, rainbow: solarLabRainbow, sky: SOLAR_LAB_SKY, key: SOLAR_LAB_KEY, art: solarLabArt };`)(React, doc, cache, () => null, () => ({ x: 0, y: 0, z: 1 }));
  const kit = load(fakeDocument([]));

  describe('lab pictures: ' + path, () => {
    it('blurs a star the way a round opening does: bright centre, dark ring, faint ring', () => {
      const at = (x) => kit.stops.reduce((best, stop) => (Math.abs(stop[0] * 3 - x) < Math.abs(best[0] * 3 - x) ? stop : best))[2];
      expect(at(0)).toBe(1);
      expect(at(1), 'the first dark ring sits on the drawn outline').toBeLessThan(0.02);
      const ring = Math.max(...kit.stops.filter((stop) => stop[0] * 3 > 1.1 && stop[0] * 3 < 1.8).map((stop) => stop[2]));
      expect(ring / 0.0175 ** 0.6).toBeGreaterThan(0.9); // 1.75% of the centre, with the stated stretch
      expect(ring / 0.0175 ** 0.6).toBeLessThan(1.05);
      expect(kit.stops.at(-1)[2]).toBe(0);
    });
    it('says what the pair would look like, and agrees with the measured ratio', () => {
      const rule = /'data-ts-seen': (resolutionRatio[^,]+),/.exec(source)[1];
      const seen = new Function('resolutionRatio', 'return ' + rule); // eslint-disable-line no-new-func
      expect([0.3, 0.77, 0.9, 1, 1.4, 3].map(seen)).toEqual(['one', 'one', 'stretched', 'touching', 'touching', 'two']);
    });
    it('covers the albedo planet with the chosen share of cloud, and caps it with the chosen ice', () => {
      const shares = (ice, cloud) => {
        const seen = [], art = load(fakeDocument(seen)); art.albedo(ice, cloud);
        const { width, height, data } = seen[0]; let disc = 0, white = 0, lowest = 1;
        for (let i = 0; i < width * height; i++) if (data[i * 4 + 3]) {
          const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]], y = Math.abs((Math.floor(i / width) + 0.5 - height / 2) / (height / 2 - 1));
          disc++; if (r / b > 1.1) continue; // green and brown land
          if (r / b > 0.9) white++; else if (r / b > 0.6 && g / b > 0.8) lowest = Math.min(lowest, y);
        }
        return { cloud: white / disc, iceEdge: lowest };
      };
      for (const cloud of [0, 25, 60, 100]) expect(shares(0, cloud).cloud, cloud + '% cloud').toBeCloseTo(cloud / 100, 1);
      expect(shares(0, 60).cloud).toBeGreaterThan(0.58); expect(shares(0, 60).cloud).toBeLessThan(0.62);
      expect(shares(30, 0).iceEdge, 'two caps that hold 30% of the globe start at 0.7 of its radius').toBeCloseTo(0.7, 1);
      expect(shares(100, 0).iceEdge).toBeLessThan(0.02);
    });
    it('stretches the crests behind a moving source and crowds them ahead, by the stated amount', () => {
      const rings = (beta) => flat(kit.waves(beta)).filter((node) => node.type === 'circle').map(({ props }) => ({ left: props.cx - props.r, right: props.cx + props.r }));
      for (const beta of [-0.1, 0, 0.1]) {
        const set = rings(beta);
        expect(set[4].left - set[5].left, 'toward the observer').toBeCloseTo(23 * (1 + 3 * beta), 6);
        expect(set[5].right - set[4].right, 'away from the observer').toBeCloseTo(23 * (1 - 3 * beta), 6);
      }
      expect(source).toContain('Their spacing changes 3 times more here than in reality');
    });
    it('puts L4 and L5 on the highest ground of the Lagrange picture', () => {
      const seen = []; load(fakeDocument(seen)).well(0.0121505);
      const { width, data } = seen[0], glow = (x, y) => { const px = Math.floor((300 + 170 * x) / 2), py = Math.floor((220 - 170 * y) / 2); return data[(py * width + px) * 4]; };
      const top = glow(0.48785, 0.8660254);
      expect(top).toBeGreaterThan(170); expect(glow(0.48785, -0.8660254)).toBeCloseTo(top, -1);
      for (const [x, y] of [[0, 0.3], [0.98, 0.1], [0.5, 0], [1.6, 0], [0, 1.25]]) expect(top, `${x}, ${y}`).toBeGreaterThan(glow(x, y) + 40);
    });
    it('paints the air column at the heights in its caption', () => {
      const heights = [], y = (km) => { heights.push(km); return 470 - 444 * Math.log(1 + km) / Math.log(701); };
      const parts = flat(kit.air(y)), by = (key) => parts.find((node) => node.props.key === key).props;
      expect(by('mountain').d).toContain(' ' + y(8.8)); expect(by('plane').transform).toContain(String(y(11))); expect(by('balloon').transform).toContain(String(y(35)));
      for (const km of [96, 90, 86, 100]) expect(heights).toContain(km);
      expect(source).toContain('Mount Everest reaches 8.8 km, airliners cruise near 11 km, weather balloons rise to about 35 km');
    });
    it('knocks down the pegs that the swing plane has crossed, at both ends, in the right direction', () => {
      const rule = /passed = (.+?), a = place \* Math\.PI/.exec(source)[1];
      const passed = new Function('place', 'rotation', 'return ' + rule); // eslint-disable-line no-new-func
      const down = (rotation) => Array.from({ length: 24 }, (_, i) => 7.5 + i * 15).filter((place) => passed(place, rotation));
      expect(down(0)).toEqual([]);
      expect(down(30), 'clockwise from north and from south').toEqual([7.5, 22.5, 187.5, 202.5]);
      expect(down(-30), 'counterclockwise in the southern hemisphere').toEqual([157.5, 172.5, 337.5, 352.5]);
      expect(down(180)).toHaveLength(24); expect(down(-400)).toHaveLength(24);
    });
    it('puts each colour of the rainbow at its own wavelength, in the full view and zoomed in', () => {
      const read = (stop) => [...stop.props.stopColor.matchAll(/\d+/g)].map(Number);
      const near = (nm) => kit.rainbow(380, 780, (value) => value).reduce((best, stop) => (Math.abs(stop.props.offset - nm) < Math.abs(best.props.offset - nm) ? stop : best));
      const [violet, green, red] = [450, 530, 680].map((nm) => read(near(nm)));
      expect(violet[2]).toBeGreaterThan(Math.max(violet[0], violet[1])); expect(green[1]).toBeGreaterThan(Math.max(green[0], green[2])); expect(red[0]).toBeGreaterThan(3 * Math.max(red[1], red[2]));
      expect(near(380).props.stopOpacity, 'the eye fades out at both ends').toBeLessThan(0.5); expect(near(780).props.stopOpacity).toBeLessThan(0.2);
      const sodium = kit.rainbow(586, 592, (nm) => (nm - 586) / 6); // the sodium pair near 589 nm is yellow-orange
      expect(sodium.map((stop) => stop.props.offset)).toEqual([0, 1]);
      for (const stop of sodium) { const [r, g, b] = read(stop); expect(r).toBeGreaterThan(g); expect(g).toBeGreaterThan(3 * b); }
    });
    it('paints the gravity world to match its density', () => {
      const rule = /looks=(mass===0\?null:.+?rocky planet we know'\]);/.exec(source)[1];
      const look = (bulk, mass = 1) => new Function('bulk', 'mass', 'return ' + rule)(bulk, mass); // eslint-disable-line no-new-func
      // Real densities in g/cm3 pick the real worlds.
      expect(look(1.64)[0]).toBe('Neptune'); expect(look(3.93)[0]).toBe('Mars'); expect(look(5.51)[0]).toBe('Earth'); expect(look(9)[1]).toMatch(/metal/); expect(look(88)[1]).toMatch(/denser than any/);
      expect(look(0, 0), 'no mass, no world').toBeNull();
    });
    it('stands the bow shock ahead of the magnetic boundary, never behind it', () => {
      const [, ratio] = /shockNose=nose===null\?null:190\+14\*distance\*([\d.]+)/.exec(source);
      expect(Number(ratio)).toBeGreaterThan(1.2); expect(Number(ratio), 'about 13 to 14 radii when the boundary is at 10').toBeLessThan(1.45);
    });
    it('does not pile up pictures while a slider is dragged', () => {
      const cache = {}, art = load(fakeDocument([]), cache);
      for (let ice = 0; ice <= 100; ice++) art.albedo(ice, 50);
      expect(Object.keys(cache).length).toBeLessThan(65);
      expect(cache['albedo|100|50'], 'the newest picture stays').toBeTruthy();
    });
    it('is decoration only, and the lab still works without a canvas', () => {
      expect(kit.art('x').props['aria-hidden']).toBe(true);
      const plain = load(fakeDocument([], true));
      expect(plain.globe('Earth', 0, 0, null)).toBeNull(); expect(plain.picture(null, 1, 1, 1)).toBeNull();
      expect(plain.well(0.01)).toBeNull(); expect(plain.albedo(30, 60)).toBeNull();
      expect(source).toContain('@media(forced-colors:active){.solar-cosmos [data-lab-art]{display:none}');
    });
    it('hands every mark back to the system colours in high-contrast mode', () => {
      // These two labs have no high-contrast rule of their own, so pale marks chosen for a dark sky would vanish on white.
      for (const [name, prefix, hook] of [['tides', 'tides', 'accent'], ['pair', 'ems', 'earth'], ['sunpath', 'sunpath', 'sun']]) {
        const rule = slice(source, `.solar-cosmos ${name === 'sunpath' ? 'svg' : ''}[style*="--${prefix}-${hook}"]{`, '}');
        for (const colour of Object.keys(kit.sky[name]).filter((k) => k.startsWith('--') && !/-(bg|panel)$/.test(k))) expect(rule, colour).toMatch(new RegExp(colour + ':(Canvas(Text)?|Highlight)!important'));
      }
    });
    it('draws each legend in the same colours as its picture', () => {
      for (const name of Object.keys(kit.sky)) for (const colour of Object.keys(kit.sky[name]).filter((k) => k.startsWith('--'))) expect(kit.key[name][colour]).toBe(kit.sky[name][colour]);
      expect((source.match(/style: SOLAR_LAB_KEY\./g) || []).length).toBe(7);
    });
  });
}

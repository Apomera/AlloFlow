// Field labs in the Solar System surface views. These check the science the labs show
// students, and the few interface promises a screenshot cannot prove.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const PATHS = process.env.SOLAR_SOURCE ? [process.env.SOLAR_SOURCE] : [
  'stem_lab/stem_tool_solarsystem.js',
  'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js',
];
const slice = (source, from, to) => {
  const start = source.indexOf(from), end = source.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error('not found: ' + from);
  return source.slice(start, end);
};
const degreesBetween = (a, b) => Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) * 180 / Math.PI;

describe.each(PATHS)('field labs: %s', (path) => {
  const source = readFileSync(path, 'utf8');
  // eslint-disable-next-line no-new-func
  const lab = new Function(slice(source, 'function solarRoverSkyPalette', 'function solarRoverSkyHorizon')
    + slice(source, '// ═══ Field labs ═══', '// ═══ Solid-world sites ═══')
    + ';return { SOLAR_FIELD_WORLDS, SOLAR_FIELD_START, SOLAR_FIELD_STARS, SOLAR_FIELD_FIGURES, SOLAR_CLOUD_WORLDS, solarFallPath, solarJump, solarFieldSun, solarFieldTemperature, solarFieldClock, solarSkyNote, solarSkyAt, solarFieldStarAt, solarDiveBalloon, solarDiveLight, solarDivePaint, solarCloudKelvin, solarCloudDepth, solarPanelPower, SOLAR_ROCKS, solarRockLight, SOLAR_REACH, solarSignalMinutes, solarStopDistance, solarSpan };')();
  const fall = (world, body) => lab.solarFallPath(lab.SOLAR_FIELD_WORLDS[world].g, lab.SOLAR_FIELD_WORLDS[world].air, body, 5).time;

  it('drops objects at the speed real gravity gives', () => {
    for (const world of ['cratered', 'desert', 'iceworld']) {
      expect(fall(world, 'ball')).toBeCloseTo(Math.sqrt(10 / lab.SOLAR_FIELD_WORLDS[world].g), 1);
    }
    expect(lab.solarFallPath(9.81, 1.225, 'ball', 5).time).toBeCloseTo(1.01, 1);
    // Hammer and feather: together without air, a little apart on Mars, far apart on Venus and Earth.
    for (const world of ['cratered', 'iceworld']) expect(fall(world, 'feather') - fall(world, 'hammer')).toBeLessThan(0.06);
    expect(fall('desert', 'feather') - fall('desert', 'hammer')).toBeGreaterThan(0.1);
    expect(fall('desert', 'feather') - fall('desert', 'hammer')).toBeLessThan(1);
    expect(fall('volcanic', 'feather')).toBeGreaterThan(30);
    expect(lab.solarFallPath(9.81, 1.225, 'feather', 5).time).toBeGreaterThan(4);
  });

  it('gives every world the jump its gravity allows', () => {
    expect(lab.solarJump(9.81).top).toBeCloseTo(0.45, 3);
    expect(lab.solarJump(3.72).top).toBeCloseTo(0.45 * 9.81 / 3.72, 3);
    expect(lab.solarJump(0.62).time).toBeGreaterThan(9);
  });

  it('opens each day at the light the scene has always used', () => {
    const sun = lab.solarFieldSun(lab.SOLAR_FIELD_START), length = Math.hypot(50, 30, 20);
    expect([sun.x, sun.y, sun.z].map((v) => +v.toFixed(4))).toEqual([50, 30, 20].map((v) => +(v / length).toFixed(4)));
    expect(lab.solarFieldSun(0.5).altitude).toBeGreaterThan(50);
    expect(lab.solarFieldSun(0.3).x).toBeGreaterThan(0); // up in the east (+x)
    expect(lab.solarFieldSun(0.7).x).toBeLessThan(0); // down in the west
    expect(lab.solarFieldSun(1).altitude).toBeLessThan(-50);
    expect(lab.solarFieldClock(0.5)).toBe('12:00 pm');
  });

  it('shows the real range of ground temperatures', () => {
    const noon = (w) => lab.solarFieldTemperature(w, 0.5), dawn = (w) => lab.solarFieldTemperature(w, 0.245);
    expect(noon('cratered')).toBeGreaterThan(380); expect(noon('cratered')).toBeLessThan(430);
    expect(dawn('cratered')).toBeLessThan(-165); expect(dawn('cratered')).toBeGreaterThan(-185);
    expect(noon('volcanic')).toBe(dawn('volcanic'));
    const mars = Array.from({ length: 97 }, (_, i) => lab.solarFieldTemperature('desert', i / 96));
    expect(Math.max(...mars)).toBeLessThan(5); expect(Math.min(...mars)).toBeGreaterThan(-90);
    expect(mars.indexOf(Math.min(...mars)) / 4).toBeCloseTo(6, 0); // coldest near sunrise
    for (let i = 1; i < mars.length; i++) expect(Math.abs(mars[i] - mars[i - 1])).toBeLessThan(8); // no jumps
  });

  it('makes Mars sunsets blue, its days butterscotch, and leaves Mercury black', () => {
    const noon = lab.solarSkyAt('desert', 50), low = lab.solarSkyAt('desert', 5), night = lab.solarSkyAt('desert', -40);
    expect(noon.bands[7][0]).toBeGreaterThan(noon.bands[7][2] * 1.2); // red over blue by day
    expect(low.glow[2]).toBeGreaterThan(low.glow[0] * 1.2); // blue round the low Sun
    expect(Math.max(...night.bands.flat())).toBeLessThan(25);
    for (const altitude of [60, 5, -40]) expect(Math.max(...lab.solarSkyAt('cratered', altitude).bands.flat())).toBeLessThan(12);
    for (const world of Object.keys(lab.SOLAR_FIELD_WORLDS)) for (const altitude of [50, 5, -8, -40]) {
      expect(lab.solarSkyNote(world, altitude).length).toBeGreaterThan(30);
      expect(lab.solarSkyAt(world, altitude).bands.flat().every((v) => v >= 0 && v <= 255)).toBe(true);
    }
  });

  it('draws real constellations at their true size, not mirrored', () => {
    const at = (n) => lab.solarFieldStarAt(lab.SOLAR_FIELD_STARS[n][0], lab.SOLAR_FIELD_STARS[n][1]);
    expect(degreesBetween(at(0), at(2))).toBeCloseTo(18.6, 0); // Betelgeuse to Rigel
    expect(degreesBetween(at(9), at(10))).toBeCloseTo(5.4, 0); // the Big Dipper's pointers
    // Seen from inside the sky, Betelgeuse, Rigel and Sirius run one way round only.
    const [a, b, c] = [at(0), at(2), at(7)];
    const turn = a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
    const real = [[5.919, 7.41], [5.242, -8.2], [6.752, -16.72]].map(([h, d]) => { const r = h * Math.PI / 12, u = d * Math.PI / 180; return [Math.cos(u) * Math.cos(r), Math.cos(u) * Math.sin(r), Math.sin(u)]; });
    const [p, q, s] = real;
    const realTurn = p[0] * (q[1] * s[2] - q[2] * s[1]) - p[1] * (q[0] * s[2] - q[2] * s[0]) + p[2] * (q[0] * s[1] - q[1] * s[0]);
    expect(Math.sign(turn)).toBe(Math.sign(realTurn));
    for (const figure of lab.SOLAR_FIELD_FIGURES) for (const pair of figure.lines) expect(degreesBetween(at(pair[0]), at(pair[1]))).toBeLessThan(18);
  });

  it('squeezes the balloon and takes red light first', () => {
    expect(lab.solarDiveBalloon(0)).toBeCloseTo(30, 5);
    expect(lab.solarDiveBalloon(100)).toBeCloseTo(13.5, 1);
    expect(lab.solarDiveLight(0, 10)).toBeLessThan(0.05);
    expect(lab.solarDiveLight(4, 100)).toBeGreaterThan(0.1);
    const red = lab.solarDivePaint(0, 30, false), lit = lab.solarDivePaint(0, 30, true);
    expect(red[0]).toBeLessThan(40); expect(lit[0]).toBeGreaterThan(100); // the lamp brings it back
  });

  it('warms the giant planets with depth, close to what Galileo measured', () => {
    expect(Math.abs(lab.solarCloudKelvin('Jupiter', 22) - 273 - 153)).toBeLessThan(15);
    expect(Math.abs(lab.solarCloudDepth('Jupiter', 22) - 132)).toBeLessThan(10);
    for (const [world, facts] of Object.entries(lab.SOLAR_CLOUD_WORLDS)) {
      expect(lab.solarCloudKelvin(world, 10)).toBeGreaterThan(lab.solarCloudKelvin(world, 1));
      expect(facts.decks.map((d) => d[0])).toEqual([...facts.decks.map((d) => d[0])].sort((x, y) => x - y));
    }
  });

  it('starves solar panels at night, far from the Sun, and in dust', () => {
    const power = lab.solarPanelPower;
    expect(power('desert', 90, 0)).toBeCloseTo(0.43, 2); // Mars gets 43% of Earth's sunlight
    expect(power('desert', -5, 0)).toBe(0);
    expect(power('desert', 50, 1) / power('desert', 50, 0)).toBeLessThan(0.06); // Opportunity, June 2018
    expect(power('iceworld', 90, 0)).toBeLessThan(0.001);
    expect(power('volcanic', 90, 0)).toBeLessThan(0.05);
    expect(power('cratered', 90, 0)).toBeGreaterThan(6);
  });

  it('gives each rock the dips its minerals really make', () => {
    const rock = (world, name) => lab.SOLAR_ROCKS[world].samples.find((s) => s.name === name);
    // How far the light falls below a straight line drawn across the dip.
    const dip = (sample, at, reach) => 1 - lab.solarRockLight(sample, at) / ((lab.solarRockLight(sample, at - reach) + lab.solarRockLight(sample, at + reach)) / 2);
    const clay = rock('desert', 'Clay'), basalt = rock('desert', 'Volcanic basalt'), water = rock('iceworld', 'Water ice'), nitrogen = rock('iceworld', 'Nitrogen ice');
    expect(dip(clay, 1.92, 0.16)).toBeGreaterThan(0.25); expect(dip(clay, 2.3, 0.12)).toBeGreaterThan(0.15); expect(dip(clay, 1, 0.2)).toBeLessThan(0.03);
    expect(dip(basalt, 1, 0.3)).toBeGreaterThan(0.2); expect(dip(basalt, 1.92, 0.1)).toBeLessThan(0.05);
    expect(dip(water, 1.5, 0.25)).toBeGreaterThan(0.5); expect(dip(water, 2.02, 0.3)).toBeGreaterThan(0.6);
    expect(dip(nitrogen, 2.15, 0.1)).toBeGreaterThan(0.25); expect(dip(nitrogen, 1.5, 0.25)).toBeLessThan(0.02);
    // Graphite is dark at every wavelength; fresh lava still has olivine and weathered lava does not.
    const [plain, hollow, graphite] = lab.SOLAR_ROCKS.cratered.samples;
    for (let micron = 0.4; micron <= 2.5; micron += 0.1) { const dark = lab.solarRockLight(graphite, micron); expect(dark).toBeLessThan(lab.solarRockLight(plain, micron)); expect(dark).toBeLessThan(lab.solarRockLight(hollow, micron)); expect(dark).toBeGreaterThan(0); }
    expect(dip(rock('volcanic', 'Fresh lava'), 1.05, 0.5)).toBeGreaterThan(0.3); expect(dip(rock('volcanic', 'Weathered lava'), 1.05, 0.2)).toBeLessThan(0.05);
  });

  it('keeps every rock scan on its graph, with one answer and a different place for it', () => {
    const answers = Object.values(lab.SOLAR_ROCKS).map((world) => {
      expect(world.samples.map((s) => s.id)).toEqual(['a', 'b', 'c']);
      for (const sample of world.samples) for (let micron = 0.4; micron <= 2.5; micron += 0.01) { const light = lab.solarRockLight(sample, micron); expect(light).toBeGreaterThan(0); expect(light).toBeLessThanOrEqual(world.top); }
      return world.answer;
    });
    expect(new Set(answers).size).toBe(3);
    expect(Object.keys(lab.SOLAR_ROCKS).sort()).toEqual(['cratered', 'desert', 'iceworld', 'volcanic']);
  });

  it('delays a stop signal by the real light travel time, there and back', () => {
    expect(lab.solarSignalMinutes(149.6)).toBeCloseTo(8.32, 1); // one Earth to Sun distance
    const [near, far] = lab.SOLAR_REACH.desert.map(lab.solarSignalMinutes);
    expect(near).toBeCloseTo(3.1, 1); expect(far).toBeCloseTo(22.3, 1);
    expect(lab.solarStopDistance(228)).toBeCloseTo(2 * 12.68 * 60 * 0.042, 0);
    expect(lab.solarSignalMinutes(lab.SOLAR_REACH.iceworld[0]) / 60).toBeGreaterThan(3.9);
    // Every choice stays right wherever the distance slider sits.
    expect(lab.solarStopDistance(lab.SOLAR_REACH.iceworld[0])).toBeGreaterThan(1000);
    for (const world of ['cratered', 'volcanic', 'desert']) { expect(lab.solarStopDistance(lab.SOLAR_REACH[world][1])).toBeLessThan(1000); expect(lab.solarStopDistance(lab.SOLAR_REACH[world][0])).toBeGreaterThan(9); }
    expect(lab.solarSpan(12.68)).toBe('12.7 minutes'); expect(lab.solarSpan(330)).toBe('5.5 hours');
  });

  it('keeps the weather honest', () => {
    const weather = slice(source, '// ═══ Ambient particle wind animation ═══', '// Frost falls slowly');
    // Mars's air is far too thin to shove a rover, and Venus's acid rain never reaches the ground.
    expect(weather).not.toMatch(/playerPos\.[xz] \+= [^;]*(wind|storm)/i);
    expect(weather).not.toMatch(/fast rain fall|rainArr/);
    expect(source).toContain('It blocks sunlight, but air this thin hardly pushes.');
    // A storm belongs to Mars alone, and reduced motion never starts one by itself.
    expect(source).toContain("if (sel.terrainType === 'desert') updateDustStorm();");
    expect(source).toContain('natural = droneReduceMotion ? 0 :');
  });

  it('asks for a prediction first, then lets students work without a mouse or a deadline', () => {
    const body = slice(source, '// ═══ Field labs: predict, test, explain ═══', '// Keep the opt-in motor control');
    expect(body.match(/'Predict first'|>Predict first</g).length).toBeGreaterThanOrEqual(4);
    expect(body).toContain("if (e.key === 'Escape') { e.preventDefault(); closeFieldLab(true); }");
    expect(body).toContain("setAttribute('role', 'region')");
    expect(body).not.toMatch(/setTimeout|setInterval/);
    // The rock scan stays locked until a rock is chosen, and its rocks and sightline are freed with the scene.
    expect(body).toContain('data-lab-go disabled>Predict first<'); expect(body).toContain('rockySceneryResources.push(geo, stone)'); expect(body).toContain('rockySceneryResources.push(ringGeo, beamGeo, glow, beamGlow)');
    // Wrong guesses earn the same credit as right ones, once.
    expect(slice(body, 'function labVerdict', '// One small line graph')).not.toMatch(/right\s*&&\s*typeof awardStemXP|if \(right\) .*awardStemXP/);
    expect(source).toMatch(/\[data-drone-lab\] button\{min-height:44px;min-width:44px/);
    expect(source).toContain('disposeFieldLabs();\n');
    for (const size of [...slice(body, 'function labGraph', 'function labDot').matchAll(/font-size="(\d+)"/g)]) expect(+size[1]).toBeGreaterThanOrEqual(12);
  });
});

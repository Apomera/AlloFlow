import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// Every rover used to carry solar panels, even under Venus's clouds and out at Pluto.
const PATHS = process.env.SOLAR_SOURCE ? [process.env.SOLAR_SOURCE] : [
  'stem_lab/stem_tool_solarsystem.js',
  'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js',
];
const slice = (source, from, to) => { const a = source.indexOf(from), b = source.indexOf(to, a); if (a < 0 || b < 0) throw new Error('missing ' + (a < 0 ? from : to)); return source.slice(a, b); };

for (const path of PATHS) {
  const source = readFileSync(path, 'utf8');
  const kit = new Function(slice(source, 'var SOLAR_FIELD_WORLDS = {', '\n};') + '\n};\n' + slice(source, 'function solarPanelPower(', '// Sky colours for any height of the Sun') + // eslint-disable-line no-new-func
    '\nreturn { power: solarRoverPower, panel: solarPanelPower };')();

  describe('rover power: ' + path, () => {
    it('picks a supply that could work on each world, and says why', () => {
      expect(['cratered', 'desert', 'volcanic', 'iceworld'].map((world) => kit.power(world, 40, 0).kind)).toEqual(['solar', 'solar', 'wind', 'nuclear']);
      expect(kit.power('volcanic', 40, 0).why).toMatch(/2% of the sunlight/); expect(kit.power('iceworld', 40, 0).why).toMatch(/over 1,000 times weaker/);
      expect([kit.power('volcanic', 40, 0).now, kit.power('iceworld', 40, 0).now], 'the short line gives the reason too, because phones leave out the long one').toEqual(['Wind turbine, too dim for solar', 'Nuclear battery, too dim for solar']);
      // The claim about Pluto must agree with the sunlight figure used by the sky lab.
      expect(1 / kit.panel('iceworld', 90, 0)).toBeGreaterThan(1000);
    });
    it('follows the Sun and the dust', () => {
      const share = (altitude, storm) => Number((/(\d+)%/.exec(kit.power('desert', altitude, storm).now) || [0, 0])[1]);
      expect(share(90, 0), 'Mars gets about 43% of Earth’s sunlight').toBeGreaterThan(40); expect(share(90, 0)).toBeLessThan(46);
      expect(share(29, 0)).toBeLessThan(share(60, 0)); expect(kit.power('desert', 60, 1).now).toMatch(/Solar, (under )?[12]%/);
      expect(kit.power('desert', -5, 0).now).toBe('Solar, nothing at night');
      expect(kit.power('cratered', 90, 0).now, 'over six times Earth’s noon on Mercury').toMatch(/Solar, 6\d\d% of Earth’s noon/);
    });
    it('shows the reading, and updates it when the sky lab moves the Sun', () => {
      expect(source).toContain('id="hud-power"'); expect(source).toContain('id="hud-power-why"');
      expect(source).toMatch(/showRoverPower\(sun\.altitude, fieldStorm\);/);
      expect(source).toMatch(/if \(roverSupply === 'solar'\) for \(var row = 0/);
      expect(source, 'the rotor stands still for reduced motion').toMatch(/if \(roverTurbine && !droneReduceMotion\) roverTurbine\.rotation\.y/);
    });
  });
}

// The registration gate reads literal keys only. The solar system tool also builds keys from its tables
// (rock names, radar stories, site prompts), so this checks that each of those is registered with the same English.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const PATHS = ['stem_lab/stem_tool_solarsystem.js', 'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js'];
const registered = JSON.parse(readFileSync('i18n_src/en/stem/solarsystem.json', 'utf8')).solarsystem;
const TABLES = ['ROCKS', 'RADAR', 'DRILL', 'CLOUD_WORLDS', 'GIANT_FACTS', 'EXPEDITIONS', 'FIELD_FIGURES', 'FIELD_WORLDS', 'DIVE_COLOURS', 'SITES', 'CLOUD_LOOKS'];

function table(source, name) {
  const start = source.indexOf(`\nvar SOLAR_${name} = `);
  const line = source.slice(start + 1, source.indexOf('\n', start + 1));
  return line.endsWith(';') ? line : source.slice(start, source.indexOf(line.endsWith('[') ? '\n];' : '\n};', start) + 3);
}

describe.each(PATHS)('%s', (path) => {
  const source = readFileSync(path, 'utf8');
  const start = source.indexOf('function solarWorded(');
  // eslint-disable-next-line no-new-func
  const tool = new Function(`${TABLES.map((name) => table(source, name)).join('\n')}\n${source.slice(start, source.indexOf('\n}\n', start) + 2)}
    return { worded: solarWorded, ${TABLES.map((name) => `${name}: SOLAR_${name}`).join(', ')} };`)();

  it('registers every key built from a table, in the same words', () => {
    const asked = {}, say = (key, english) => { asked[key.replace('stem.solarsystem.', '')] = english; return english; };
    const each = (name, prefix) => Object.entries(tool[name]).forEach(([world, part]) => {
      expect(tool.worded(part, prefix + world.toLowerCase(), say), 'the copy reads the same').toEqual(part);
    });
    each('ROCKS', 'rocks_'); each('RADAR', 'radar_'); each('DRILL', 'drill_'); each('CLOUD_WORLDS', 'clouds_'); each('GIANT_FACTS', 'giant_');
    for (const trip of tool.EXPEDITIONS) { asked[`expedition_${trip.world.toLowerCase()}_title`] = trip.title; asked[`expedition_${trip.world.toLowerCase()}_line`] = trip.line; }
    for (const figure of tool.FIELD_FIGURES) asked[`star_pattern_${figure.name.toLowerCase().replace(' ', '_')}`] = figure.name;
    for (const [world, facts] of Object.entries(tool.FIELD_WORLDS)) asked[`field_day_${world}`] = facts.dayText;
    for (const [colour] of tool.DIVE_COLOURS) asked[`dive_colour_${colour}`] = colour;
    for (const [world, sites] of Object.entries(tool.SITES)) sites.forEach((site, i) => { if (site.look) asked[`site_look_${world}_${i}`] = site.look; });
    for (const [world, looks] of Object.entries(tool.CLOUD_LOOKS)) looks.forEach((look, i) => { asked[`site_look_${world.toLowerCase()}_${i}`] = look; });
    for (const [, reason] of source.match(/looks=mass===0\?null:(.*?)\];/)[1].matchAll(/'(it would be [^']+)'/g)) asked[reason.replace(/ /g, '_')] = reason;
    expect(Object.keys(asked).length).toBeGreaterThan(200);
    expect(Object.entries(asked).filter(([key, english]) => registered[key] !== english)).toEqual([]);
  });

  it('gives ids, kinds and colours back unchanged, and works with no translator', () => {
    const shout = (key, english) => english.toUpperCase(), rock = tool.ROCKS.desert, heard = tool.worded(rock, 'rocks_desert', shout);
    expect(heard.ask).toBe(rock.ask.toUpperCase()); expect(heard.samples[0].dips[0][3]).toBe('IRON');
    expect(heard.answer).toBe(rock.answer); expect(heard.samples.map((s) => s.id)).toEqual(rock.samples.map((s) => s.id));
    const radar = tool.worded(tool.RADAR.volcanic, 'radar_volcanic', shout);
    expect(radar.layers.map((l) => l.kind)).toEqual(tool.RADAR.volcanic.layers.map((l) => l.kind)); expect(radar.hidden).toEqual(tool.RADAR.volcanic.hidden);
    expect(radar.choices.map((c) => c[0])).toEqual(tool.RADAR.volcanic.choices.map((c) => c[0]));
    expect(tool.worded(rock, 'rocks_desert')).toBe(rock);
  });
});

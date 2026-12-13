#!/usr/bin/env node
// Build the 3D Explorer's small coastline / elevation map from AlloFlow's
// local Natural Earth and NOAA ETOPO 2022 data. No runtime asset fetches.
// Run with --check to verify the embedded bytes, or --write to refresh them.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => JSON.parse(fs.readFileSync(path.join(root, 'vendor', name), 'utf8'));
const map = read('skyschool-geography/land-water-mask.json');
const grid = read('skyschool-elevation/elevation-grid.json').grids.find(g => g.id === 'global-5min');
if (map.format !== 'skyschool-land-water-rle-v1' || map.width !== 36000 || map.height !== 18000 ||
    !grid || grid.width !== 4320 || grid.height !== 2160 || grid.lat0 >= 0 || grid.lon0 >= 0) {
  throw Error('Unexpected registration of the land mask or elevation grid');
}
const rows = map.rle.split(';');
const width = 1024, height = 512;
const surface = new Uint8Array(width * height);
const land = new Uint8Array(map.width);
const elevations = new Int16Array(grid.width);
function decodeRow(encoded) {
  const data = Buffer.from(encoded, 'base64');
  let i = 0, x = 0, previous = 0;
  function token() {
    let value = 0;
    for (let shift = 0; shift < 28 && i < data.length; shift += 7) {
      const next = data[i++];
      value |= (next & 127) << shift;
      if (next < 128) return value;
    }
    throw Error('Invalid elevation token');
  }
  while (i < data.length) {
    const n = token();
    if (n === 0) {
      const count = token();
      elevations.fill(previous, x, x + count);
      x += count;
    } else {
      previous += ((n - 1) >>> 1) ^ -((n - 1) & 1);
      elevations[x++] = previous;
    }
  }
  if (x !== grid.width) throw Error('Unexpected elevation row length');
}
for (let y = 0; y < height; y++) {
  // The mask starts in the north. Elevation rows start in the south.
  const v = (y + 0.5) / height;
  let offset = 0;
  rows[Math.floor(v * map.height)].split(',').forEach((run, i) => {
    const end = offset + parseInt(run, 36);
    land.fill(i % 2, offset, end);
    offset = end;
  });
  if (offset !== map.width) throw Error('Unexpected land mask row length');
  decodeRow(grid.rows[Math.floor((1 - v) * grid.height)]);
  for (let x = 0; x < width; x++) {
    const u = (x + 0.5) / width;
    if (!land[Math.floor(u * map.width)]) continue;
    const m = elevations[Math.floor(u * grid.width)];
    surface[y * width + x] = m < 300 ? 1 : m < 800 ? 2 : m < 1500 ? 3 : m < 2400 ? 4 : m < 3400 ? 5 : m < 4500 ? 6 : 7;
  }
}
// A byte per run. Three high bits for the class, five for length minus one.
const bytes = [];
for (let start = 0, end; start < surface.length; start = end) {
  end = start + 1;
  while (end - start < 32 && surface[end] === surface[start]) end++;
  bytes.push((surface[start] << 5) | (end - start - 1));
}
const encoded = Buffer.from(bytes).toString('base64');
const target = path.join(root, 'stem_lab/stem_tool_solarsystem.js');
const source = fs.readFileSync(target, 'utf8');
const marker = /const solarEarthRuns = '([A-Za-z0-9+/=]*)';/g;
const matches = [...source.matchAll(marker)];
if (matches.length !== 1) throw Error('Expected one Solar System relief map');
if (process.argv[2] === '--write') {
  const updated = source.replace(marker, "const solarEarthRuns = '" + encoded + "';");
  if (source !== fs.readFileSync(target, 'utf8')) throw Error('Lab changed while building the relief map');
  if (updated !== source) fs.writeFileSync(target, updated);
} else if (process.argv[2] !== '--check') {
  throw Error('Expected --check or --write');
} else if (matches[0][1] !== encoded) throw Error('Solar System relief map is stale');
console.log('Verified Solar System relief map (' + width + ' by ' + height + ', ' + bytes.length + ' runs)');

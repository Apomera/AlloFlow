// GIS Studio visuals pass, 2026-11-29: projection world grid + Tissot close-up (Snyder 1987 scale factors),
// remote-sensing spectral signature, index calculator and change map, the timeline slope chart, and the
// offline schematic map (honest scale bar, true-size geodesic buffer ring, click/keyboard map tools).
// Every picture must equal the numbers beside it, and both must come from the tool's own model.
// Run against the pre-pass file with
//   GIS_VIS_CANDIDATE=C:/tmp/steam_visuals_1129/gisstudio/start.js
// to see the fail-first state.
import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import axe from 'axe-core';
import { React, ReactDOMClient, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

async function mountAndAxe(toolData) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const config = window.StemLab._registry.gisStudio;
  function Host() {
    const [td, setTd] = React.useState(toolData);
    const setToolData = React.useCallback((arg) => setTd((prev) => (typeof arg === 'function' ? arg(prev) : arg)), []);
    return config.render(makeCtx({ toolData: td, setToolData }, { toolData: td, labToolData: {}, dirty: false }));
  }
  const root = ReactDOMClient.createRoot(host);
  await React.act(async () => { root.render(React.createElement(Host)); });
  let result;
  await React.act(async () => {
    result = await axe.run(host, { iframes: false, rules: { 'color-contrast': { enabled: false }, region: { enabled: false }, 'page-has-heading-one': { enabled: false }, 'landmark-one-main': { enabled: false }, 'html-has-lang': { enabled: false }, 'heading-order': { enabled: false } } });
  });
  const html = host.innerHTML;
  await React.act(async () => { root.unmount(); });
  host.remove();
  return { violations: result.violations.map((v) => v.id + ': ' + v.nodes.slice(0, 2).map((n) => n.html.slice(0, 100)).join(' | ')), html };
}

const FILE = process.env.GIS_VIS_CANDIDATE || 'stem_lab/stem_tool_gisstudio.js';
const SRC = readFileSync(resolve(process.cwd(), FILE), 'utf8');
const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

let T;
beforeEach(() => {
  resetStemLab();
  new Function(SRC)();
  T = window.StemLab._registry.gisStudio.testing;
});

function readoutFactor(projection, latitude) {
  // The projection readout's own formula (projectionView): the number the student reads.
  const scale = 1 / Math.max(0.05, Math.cos(latitude * Math.PI / 180));
  return projection === 'mercator' ? scale * scale : projection === 'equirectangular' ? scale : 1;
}

describe('projection lab pictures (h, k from the readout model)', () => {
  const projections = ['mercator', 'equirectangular', 'equalarea'];
  it('scale factors multiply to the visual-area readout at every slider latitude', () => {
    for (const p of projections) {
      for (let lat = -80; lat <= 80; lat += 5) {
        const s = T.gisProjectionScales(p, lat);
        expect(close(s.area, readoutFactor(p, lat), 1e-9), p + ' ' + lat).toBe(true);
      }
    }
  });
  it('uses the textbook h and k: Mercator h = k = sec, equirectangular h = 1, equal-area h = cos', () => {
    const sec = 1 / Math.cos(60 * Math.PI / 180);
    expect(close(T.gisProjectionScales('mercator', 60).h, sec)).toBe(true);
    expect(close(T.gisProjectionScales('mercator', 60).k, sec)).toBe(true);
    expect(T.gisProjectionScales('equirectangular', 60).h).toBe(1);
    expect(close(T.gisProjectionScales('equirectangular', 60).k, sec)).toBe(true);
    expect(close(T.gisProjectionScales('equalarea', 60).h, 0.5)).toBe(true);
    expect(close(T.gisProjectionScales('mercator', 45).y, Math.log(Math.tan(Math.PI / 4 + Math.PI / 8)))).toBe(true);
  });
  it('close-up draws the slider patch as exactly k wide and h tall times the equator patch, and always fits', () => {
    for (const p of projections) {
      for (let lat = -80; lat <= 80; lat += 5) {
        const f = T.gisTissotCloseup(p, lat);
        expect(close(f.rx / f.r0, f.k)).toBe(true);
        expect(close(f.ry / f.r0, f.h)).toBe(true);
        expect(Math.max(f.rx, f.ry)).toBeLessThanOrEqual(118 + 1e-9);
        expect(close((f.rx * f.ry) / (f.r0 * f.r0), readoutFactor(p, lat), 1e-9)).toBe(true);
      }
    }
  });
  it('equirectangular stretches only east-west (the old picture drew it as a bigger circle)', () => {
    const f = T.gisTissotCloseup('equirectangular', 60);
    expect(close(f.rx / f.ry, 2, 1e-9)).toBe(true);
  });
  it('world grid: one scale for all projections, rings are the same ground circle, the selected ring matches h and k', () => {
    for (const p of projections) {
      const f = T.gisProjectionWorldFrame(p, 60);
      expect(close(f.right - f.left, 2 * Math.PI * (300 / (2 * Math.PI)))).toBe(true);
      const eq = f.rings.filter((r) => r.lat === 0);
      eq.forEach((r) => { expect(close(r.rx, f.ringPx)).toBe(true); expect(close(r.ry, f.ringPx)).toBe(true); });
      const s = T.gisProjectionScales(p, 60);
      expect(close(f.selected.rx, f.ringPx * s.k)).toBe(true);
      expect(close(f.selected.ry, f.ringPx * s.h)).toBe(true);
      // parallels symmetric about the equator, north drawn above south
      const n = f.parallels.find((q) => q.lat === 45).y, sth = f.parallels.find((q) => q.lat === -45).y;
      expect(close(n + sth, 2 * f.equatorY, 1e-9)).toBe(true);
      expect(n).toBeLessThan(sth);
      expect(f.top).toBeGreaterThanOrEqual(0);
      expect(f.bottom).toBeLessThanOrEqual(f.height);
    }
  });
});

describe('remote sensing pictures', () => {
  it('spectral signature points sit at the band reflectances', () => {
    const cell = T.remoteScene.cells[0];
    const f = T.gisSpectralSignatureFrame(cell.beforeBands, cell.afterBands);
    f.before.forEach((pt) => expect(close(pt.y, f.bottom - cell.beforeBands[pt.band] * (f.bottom - f.top))).toBe(true));
    expect(f.before.map((pt) => pt.band)).toEqual(['green', 'red', 'nir', 'swir']);
    expect(T.gisSpectralSignatureFrame(cell.beforeBands, null).after).toBeNull();
  });
  it('index calculator: value = (first - second) / (first + second) = calculateSpectralIndex, for every pixel and index', () => {
    for (const cell of T.remoteScene.cells) {
      for (const idx of ['ndvi', 'ndwi', 'ndbi']) {
        const parts = T.gisIndexParts(cell.beforeBands, idx);
        expect(close(parts.diff / parts.sum, parts.value, 1e-12)).toBe(true);
        expect(close(parts.value, T.calculateSpectralIndex(cell.beforeBands, idx), 1e-12)).toBe(true);
        const f = T.gisIndexFrame(cell.beforeBands, cell.afterBands, idx);
        expect(close(f.beforeBars.a.w, parts.a * f.unit)).toBe(true);
        expect(close(f.beforeBars.sum.w, parts.sum * f.unit)).toBe(true);
        expect(close(f.beforeBars.diff.w, Math.abs(parts.diff) * f.unit)).toBe(true);
        expect(close(f.beforeX, f.lineLeft + (parts.value + 1) / 2 * (f.lineRight - f.lineLeft))).toBe(true);
      }
    }
  });
  it('NDVI uses NIR and red, NDWI green and NIR, NDBI SWIR and NIR', () => {
    const b = T.remoteScene.cells[0].beforeBands;
    expect([T.gisIndexParts(b, 'ndvi').first, T.gisIndexParts(b, 'ndvi').second]).toEqual(['nir', 'red']);
    expect([T.gisIndexParts(b, 'ndwi').first, T.gisIndexParts(b, 'ndwi').second]).toEqual(['green', 'nir']);
    expect([T.gisIndexParts(b, 'ndbi').first, T.gisIndexParts(b, 'ndbi').second]).toEqual(['swir', 'nir']);
  });
  it('index scale colors come from remoteIndexColor and cover -1..+1 without gaps', () => {
    for (const idx of ['ndvi', 'ndwi', 'ndbi']) {
      const segs = T.gisIndexColorSegments(idx);
      expect(segs[0].from).toBe(-1);
      expect(segs[segs.length - 1].to).toBe(1);
      for (let i = 1; i < segs.length; i++) expect(segs[i].from).toBe(segs[i - 1].to);
      segs.forEach((s) => expect(T.remoteIndexColor((s.from + s.to) / 2, idx)).toBe(s.color));
    }
  });
  it('change map agrees with the change measurement stats', () => {
    const f = T.gisChangeMapFrame(T.remoteScene);
    const summary = T.summarizeRemoteChange(T.remoteScene, 'ndvi', T.remoteScene.resolutionMeters);
    expect(f.changed).toBe(summary.changed);
    expect(f.masked).toBe(summary.masked);
    expect(close(f.changedHa, summary.changedAreaHa)).toBe(true);
    expect(close(f.pixelHa, 0.09)).toBe(true);
    expect(f.scaleBar.px).toBe(3 * f.size);
    expect(f.scaleBar.meters).toBe(3 * T.remoteScene.resolutionMeters);
    expect(f.gridMetersWide).toBe(T.remoteScene.width * T.remoteScene.resolutionMeters);
  });
});

describe('timeline slope chart', () => {
  const csv = ['name,latitude,longitude,year,value',
    'A,44,-70,2015,10', 'A,44,-70,2025,30',
    'B,44.1,-70,2015,50', 'B,44.1,-70,2025,40',
    'C,44.2,-70,2015,20', 'C,44.2,-70,2025,20',
    'D,44.3,-70,2015,25'].join('\n');
  it('draws each complete pair from its baseline value to its focus value on one scale', () => {
    const data = T.parseTimeCSV(csv);
    const rows = T.calculateTemporalChange(data.rows, 2015, 2025).rows;
    const f = T.gisSlopeChartFrame(rows, 12);
    expect(f.complete).toBe(3);
    expect(f.missing).toBe(1);
    const y = (v) => f.bottom - (v - f.low) / (f.high - f.low) * (f.bottom - f.top);
    f.lines.forEach((line) => {
      expect(close(line.y1, y(line.start))).toBe(true);
      expect(close(line.y2, y(line.end))).toBe(true);
      expect(close(line.end - line.start, line.change)).toBe(true);
    });
    const a = f.lines.find((l) => l.name === 'A');
    expect(a.y2).toBeLessThan(a.y1); // increase goes up
  });
  it('keeps at most `limit` lines, biggest changes first, and spaces labels apart', () => {
    const rows = Array.from({ length: 20 }, (_, i) => ({ name: 'P' + i, startValue: 50, endValue: 50 + i, change: i, trend: 'Increase' }));
    const f = T.gisSlopeChartFrame(rows, 12);
    expect(f.shown).toBe(12);
    expect(Math.min(...f.lines.map((l) => Math.abs(l.change)))).toBe(8);
    const ys = f.lines.map((l) => l.rightLabelY).sort((p, q) => p - q);
    for (let i = 1; i < ys.length; i++) expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(16 - 1e-9);
  });
  it('gisSpreadLabels keeps order and a minimum gap', () => {
    const out = T.gisSpreadLabels([100, 101, 102, 40], 16, 0, 200);
    expect(out[3]).toBe(40);
    expect(out[1] - out[0]).toBeGreaterThanOrEqual(16);
    expect(out[2] - out[1]).toBeGreaterThanOrEqual(16);
    const squeezed = T.gisSpreadLabels([195, 196, 197], 16, 0, 200);
    expect(squeezed[2]).toBeLessThanOrEqual(200);
    expect(squeezed[1] - squeezed[0]).toBeGreaterThanOrEqual(16);
  });
});

describe('offline schematic map', () => {
  const pts = [{ lat: 43.6, lon: -70.3 }, { lat: 46.7, lon: -68.0 }, { lat: 44.3, lon: -69.8 }];
  it('unproject undoes project (a click lands where the student clicked)', () => {
    const proj = T.schematicProjection(pts, 640, 390, 44);
    for (const p of pts) {
      const xy = proj.project(p.lon, p.lat);
      const back = proj.unproject(xy.x, xy.y);
      expect(close(back.lat, p.lat, 1e-9)).toBe(true);
      expect(close(back.lon, p.lon, 1e-9)).toBe(true);
    }
  });
  it('a click west of the data is drawn where it was clicked (project would wrap it a full turn east)', () => {
    const proj = T.schematicProjection(pts, 640, 390, 44);
    const west = proj.unproject(10, 200);
    expect(west.lon).toBeLessThan(proj.bounds.minLon);
    const back = proj.projectNear(west.lon, west.lat);
    expect(close(back.x, 10, 1e-6)).toBe(true);
    expect(close(back.y, 200, 1e-6)).toBe(true);
    // the old projection sends it off the right edge
    expect(proj.project(west.lon, west.lat).x).toBeGreaterThan(640);
    // inside the data, projectNear equals project
    const inside = proj.projectNear(-69.8, 44.3), same = proj.project(-69.8, 44.3);
    expect(close(inside.x, same.x)).toBe(true);
  });
  it('scale bar length equals its label times the map scale (no clamp)', () => {
    const proj = T.schematicProjection(pts, 640, 390, 44);
    const pxPerKm = T.gisSchematicPxPerKm(proj);
    const mid = (proj.bounds.minLat + proj.bounds.maxLat) / 2;
    const a = proj.project(-70, mid), b = proj.project(-70, mid + 1);
    const km = T.haversineKm({ lat: mid, lon: -70 }, { lat: mid + 1, lon: -70 });
    expect(close(Math.abs(b.y - a.y) / km, pxPerKm, 1e-9)).toBe(true);
    const bar = T.gisHonestScaleBar(pxPerKm, 150);
    expect(close(bar.px, bar.km * pxPerKm)).toBe(true);
    expect(bar.px).toBeLessThanOrEqual(150);
  });
  it('buffer ring vertices are exactly the buffer radius from the center', () => {
    for (const r of [1, 25, 100, 500]) {
      const ring = T.gisGeodesicCircle({ lat: 44.5, lon: -69.5 }, r, 72);
      expect(ring.length).toBe(72);
      ring.forEach((p) => expect(close(T.haversineKm({ lat: 44.5, lon: -69.5 }, p), r, 1e-6)).toBe(true));
    }
  });
  it('draws at the measured width so labels keep their size on a phone, and falls back to 640 x 390', () => {
    expect(T.gisSchematicSize(0)).toEqual({ width: 640, height: 390 });
    expect(T.gisSchematicSize(330).width).toBe(330);
    expect(T.gisSchematicSize(800)).toEqual({ width: 800, height: 390 });
  });
});

describe('mounted workspaces pass axe (jsdom, same rule set as the Wave 67 polish test)', () => {
  const marker = { map: 'data-gis-schematic-keys', remote: 'data-gis-fig="change-map"', projection: 'data-gis-fig="projection-world"', timeline: 'data-gis-fig="slope-chart"', composer: 'data-gis-scale-km' };
  for (const tab of ['map', 'remote', 'projection', 'timeline', 'composer']) {
    it(tab, async () => {
      const errSpy = [];
      const orig = console.error;
      console.error = (...a) => errSpy.push(a.join(' ').slice(0, 200));
      try {
        const out = await mountAndAxe({ gisTab: tab, gisBasemap: 'none' });
        expect(out.violations).toEqual([]);
        expect(out.html).toContain(marker[tab]);
      } finally { console.error = orig; }
      expect(errSpy).toEqual([]);
    }, 60000);
  }
});

describe('rendered workspaces carry the new pictures', () => {
  it('remote sensing: signature, index calculator and change map with text alternatives', () => {
    const html = renderTool('gisStudio', { gisTab: 'remote', gisBasemap: 'none' });
    for (const fig of ['spectral-signature', 'index-calculator', 'change-map']) expect(html).toContain('data-gis-fig="' + fig + '"');
    expect(html).toContain('11 changed pixels × 0.09 ha = 0.99 ha');
  });
  it('a cloud pixel with the mask on draws no after values', () => {
    const html = renderTool('gisStudio', { gisTab: 'remote', gisBasemap: 'none', gisRemoteSensing: { selectedPixel: 'A6', cloudMask: true } });
    expect(html).toContain('After: masked by cloud');
  });
  it('survives hostile saved remote-sensing state', () => {
    const html = renderTool('gisStudio', { gisTab: 'remote', gisBasemap: 'none', gisRemoteSensing: { selectedPixel: null, viewMode: 5, analysisIndex: {}, swipe: 'x' } });
    expect(html).toContain('data-gis-fig="index-calculator"');
  });
  it('projection lab: close-up and world grid, keeping the Tissot caption', () => {
    const html = renderTool('gisStudio', { gisTab: 'projection', gisBasemap: 'none' });
    expect(html).toContain('data-gis-fig="tissot-closeup"');
    expect(html).toContain('data-gis-fig="projection-world"');
    expect(html).toContain('Tissot indicatrix');
  });
  it('timeline: slope chart of the example series', () => {
    const html = renderTool('gisStudio', { gisTab: 'timeline', gisBasemap: 'none' });
    expect(html).toContain('data-gis-fig="slope-chart"');
  });
  it('map: offline schematic has an honest scale bar and keyboard access', () => {
    const html = renderTool('gisStudio', { gisTab: 'map', gisBasemap: 'none' });
    expect(html).toContain('data-gis-schematic-keys="true"');
    const m = /data-gis-scale-km="([\d.]+)" data-gis-scale-px="([\d.]+)"/.exec(html);
    expect(m).not.toBeNull();
  });
});

import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const sourcePath = path.join(process.cwd(), 'stem_lab', 'stem_tool_migration.js');
const publicPath = path.join(process.cwd(), 'desktop', 'web-app', 'public', 'stem_lab', 'stem_tool_migration.js');
const catalogPath = path.join(process.cwd(), 'stem_lab', 'stem_lab_module.js');
const publicCatalogPath = path.join(process.cwd(), 'desktop', 'web-app', 'public', 'stem_lab', 'stem_lab_module.js');
const compatibilityCatalogPath = path.join(process.cwd(), 'desktop', 'web-app', 'public', 'stem_lab_module.js');

describe('Migration Lab 3D flight experience', () => {
  beforeEach(() => resetStemLab());

  it('opens on the first question, keeps the 3D flight deck one click away, and keeps the broad lab icon', () => {
    const source = fs.readFileSync(sourcePath, 'utf8');
    const catalog = fs.readFileSync(catalogPath, 'utf8');
    expect(source).toContain("icon: '\\uD83E\\uDDED'");
    expect(catalog).toContain("{ id: 'migration', icon: '\\uD83E\\uDDED'");
    expect(catalog).not.toContain("{ id: 'migration', icon: '" + String.fromCodePoint(0x1F98B) + "'");
    // Pin the INVARIANT, not the spelling: "why" (why do animals migrate at all?)
    // is the default tab, because a learner needs the reason before the details,
    // and an unknown persisted id resolves to it rather than an empty body.
    expect(source).toMatch(/var tab = [^\n]*'why'/);
    expect(source).toContain("'data-migration-3d-flight': 'true'");
    // The order is the teaching order: why, where to, how, which way, can they
    // make it. The 3D deck keeps its name and opens the "how do they fly" group.
    loadTool('stem_lab/stem_tool_migration.js', 'migration');
    const bar = renderTool('migration', {});
    const order = ['why', 'world', 'routes', 'flight3d', 'aero', 'wind', 'vformation', 'navigate', 'inquiry', 'journey'];
    expect(Array.from(bar.matchAll(/data-migration-tab="([a-z0-9]+)"/g), m => m[1])).toEqual(order);
    const deck = bar.indexOf('data-migration-tab="flight3d"');
    expect(bar.slice(deck, deck + 900)).toContain('3D Flight');
    // An unknown PERSISTED tab id must resolve to the first question, not render
    // the chrome over an empty body (every view is a `tab === '<id>'` branch).
    expect(renderTool('migration', { migration: { tab: 'zzz_not_a_tab' } }).length)
      .toBe(renderTool('migration', { migration: {} }).length);
  });

  it('renders species, formation, wind, season, camera, pause, and fullscreen controls', () => {
    loadTool('stem_lab/stem_tool_migration.js', 'migration');
    const html = renderTool('migration', { migration: { tab: 'flight3d' } });
    expect(html).toContain('data-migration-3d-flight="true"');
    expect(html).toContain('3D migration focus species');
    expect(html).toContain('3D migration flight pattern');
    expect(html).toContain('Wind along the route');
    expect(html).toContain('Season and direction');
    expect(html).toContain('Chase');
    expect(html).toContain('Aerial');
    expect(html).toContain('Side');
    expect(html).toContain('Pause flight');
    expect(html).toContain('Fullscreen');
  });

  it('implements a real Monarch swarm model and explains its multigenerational relay', () => {
    const source = fs.readFileSync(sourcePath, 'utf8');
    expect(source).toContain("species.id === 'monarch'");
    expect(source).toContain("return 'swarm'");
    expect(source).toContain("'data-monarch-simulation': species.id === 'monarch' ? 'active' : 'available'");
    expect(source).toContain('Monarch relay migration:');
    expect(source).toContain('The trip back north in spring takes multiple generations.');
    expect(source).toContain('createMigrationFlyer(THREE, species, fi)');
  });

  it('uses the shared 3D loader with visible fallback, responsive resize, and teardown', () => {
    const source = fs.readFileSync(sourcePath, 'utf8');
    expect(source).toContain("window.StemLab.ensureThree({");
    expect(source).toContain("new THREE.WebGLRenderer({");
    expect(source).toContain("engine.resizeObserver = new ResizeObserver(engine.resizeHandler)");
    expect(source).toContain("renderer.domElement.addEventListener('webglcontextlost'");
    expect(source).toContain('destroyMigrationFlightEngine();');
    // No WebGL, a failed download, no loader: each says what still works on this page.
    expect(source.split("t('stem.migration.fs_no_3d', 'The 3D picture could not start here. The wind slider and the speeds on this page still work")).toHaveLength(4);
  });

  it('provides keyboard camera and pause commands plus an accessible scene summary', () => {
    const source = fs.readFileSync(sourcePath, 'utf8');
    expect(source).toContain("if (event.key === '1')");
    expect(source).toContain("else if (event.key === '2')");
    expect(source).toContain("else if (event.key === '3')");
    expect(source).toContain("else if (event.key === ' ')");
    expect(source).toContain("'aria-label': stageLabel");
    expect(source).toContain("role: 'status', 'aria-live': 'polite'");
    expect(source).toContain('.migration-flight-stage:focus-visible');
    expect(source).toContain("window.__alloStemFS(deck)");
    expect(source).toContain('.migration-flight-deck[data-allo-fullscreen-active="true"]');
  });

  it('keeps source and deploy mirrors byte-identical', () => {
    expect(fs.readFileSync(sourcePath, 'utf8')).toBe(fs.readFileSync(publicPath, 'utf8'));
    expect(fs.readFileSync(catalogPath, 'utf8')).toBe(fs.readFileSync(publicCatalogPath, 'utf8'));
    expect(fs.readFileSync(catalogPath, 'utf8')).toBe(fs.readFileSync(compatibilityCatalogPath, 'utf8'));
  });
});

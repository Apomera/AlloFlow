import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const SRC_PATH = resolve(process.cwd(), 'stem_lab/stem_tool_organismid.js');
const JSON_PATH = resolve(process.cwd(), 'i18n_src/en/stem/organismid.json');

let React;
let ReactDOMClient;
let act;
let tool;
let host;
let root;

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = React);
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.StemLab = {
    _registry: {},
    registerTool(id, cfg) { this._registry[id] = cfg; },
    isRegistered(id) { return !!this._registry[id]; }
  };
  new Function(readFileSync(SRC_PATH, 'utf8'))();
  tool = window.StemLab._registry.organismId;
});

afterEach(async () => {
  if (root) { await act(async () => root.unmount()); root = null; }
  if (host) { host.remove(); host = null; }
  document.body.innerHTML = '';
});

async function mountTool(initial = {}) {
  let latest = initial;
  const xp = [];
  function Wrapper() {
    const [d, setD] = React.useState(initial);
    latest = d;
    return tool.render({
      React,
      toolData: { organismId: d },
      setToolData: (updater) => setD((prev) => {
        const res = typeof updater === 'function' ? updater({ organismId: prev }) : updater;
        return (res && res.organismId) || prev;
      }),
      theme: 'light',
      isDark: false,
      isContrast: false,
      t: (k, fb) => (fb != null ? fb : k),
      announceToSR: () => {},
      awardXP: (toolId, pts, msg) => xp.push({ toolId, pts, msg })
    });
  }
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  await act(async () => { root.render(React.createElement(Wrapper)); });
  return { getLatest: () => latest, xp };
}

describe('Taxonomy Explorer Open-Citation Time Tree', () => {
  it('uses exclusively open peer-reviewed literature with zero timetree.org references and keeps PHOTO_ID_ENABLED false', () => {
    const js = readFileSync(SRC_PATH, 'utf8');
    const en = readFileSync(JSON_PATH, 'utf8');
    expect(js).not.toMatch(/timetree\.org/i);
    expect(en).not.toMatch(/timetree\.org/i);
    expect(tool.testHooks.photoIdEnabled()).toBe(false);
    const { splits, fossils, lines, of } = tool.testHooks.time;
    expect(Object.keys(splits)).toHaveLength(15);
    for (const [id, row] of Object.entries(splits)) {
      expect(row[0], id).toBeGreaterThanOrEqual(row[1]);
      expect(row[0], id).toBeLessThanOrEqual(row[2]);
      expect(typeof row[3], id + ' citation').toBe('string');
      expect(row[3]).toMatch(/Benton|Simoes|Foley/);
    }
    // Every fossil age must fall on an active branch at that geological age
    for (const f of fossils) {
      const active = lines(f.age).map((n) => n.id);
      expect(active, f.id + ' at ' + f.age + ' Ma').toContain(f.line);
    }
    expect(of({ id: 'jawed', kids: [] })).toBe(445);
  });

  it('renders Travel through time, molecular clock chart, and open-literature citations', async () => {
    await mountTool({ activeView: 'relatives', relMode: 'time', timeMode: 'travel' });
    expect(host.querySelector('[data-oid-time="travel"]')).toBeTruthy();
    expect(host.querySelector('[data-time-split]')).toBeTruthy();
    expect(host.querySelector('[data-time-clock="true"] svg')).toBeTruthy();
    expect(host.querySelector('[data-time-dates="true"]').textContent).toContain('Benton et al. (2015)');
    expect(host.textContent).not.toMatch(/timetree\.org/i);
  });

  it('runs the 5-split Date the Tree game with ancestor-order validation', async () => {
    const ctx = await mountTool({ activeView: 'relatives', relMode: 'time', timeMode: 'guess', timeGame: { seed: 42, done: [], seen: false }, timePick: 470 });
    expect(host.querySelector('[data-time-step="ask"]')).toBeTruthy();
    const checkBtn = [...host.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Check');
    await act(async () => { checkBtn.click(); });
    // 470 Ma is older than jawed (445 Ma) so ancestor validation rejects it
    expect(host.querySelector('[data-time-no="old"]')).toBeTruthy();
    expect(ctx.getLatest().timeGame.done).toHaveLength(0);
  });

  it('runs Place the Fossils with hints on wrong lines and XP + quest progress on right lines', async () => {
    const ctx = await mountTool({ activeView: 'relatives', relMode: 'time', timeMode: 'fossils', fossilAt: 'tiktaalik' });
    const wrongBtn = host.querySelector('[data-fossil-line="shark"]');
    await act(async () => { wrongBtn.click(); });
    expect(host.textContent).toContain('Not that line.');
    const rightBtn = host.querySelector('[data-fossil-line="tetrapod"]');
    await act(async () => { rightBtn.click(); });
    expect(host.querySelector('[data-fossil-done="yes"]')).toBeTruthy();
    expect(ctx.xp.some((x) => x.pts === 5 && x.msg.includes('Tiktaalik'))).toBe(true);
    const quest = tool.questHooks.find((q) => q.id === 'place_fossils');
    expect(quest.progress(ctx.getLatest())).toBe('1/3');
  });
});

// Wave 111 verification (2026-12-03):
// - 10-language live localization (data-bi-label / data-bi-dir / aria-description) for worked-example, hint,
//   and read-aloud buttons across student runtimes (packets_station_bilingual.js)
// - Dedicated worked_examples_used and udl_supports columns appended to Class UDL CSV in packets-results.js
//   (preserving all 11 leading columns in exact order)
// - RTL Arabic (ar) parity upgrade on 4 earlier Spanish-only Bilingual Family Kits (still 64 packs, 50/64 Kits)
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

function loadModules(files) {
  const ctx = vm.createContext({
    console,
    TextEncoder,
    TextDecoder,
    URL,
    Blob,
    crypto: webcrypto,
    btoa,
    atob,
    setTimeout,
    clearTimeout,
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  for (const f of files) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  return ctx;
}

const waitUntil = async (fn, ms = 3000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (fn()) return true;
    await new Promise((r) => setTimeout(r, 15));
  }
  return false;
};

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 111 Task 1: 10-Language Live Localization for Worked-Example Buttons', () => {
  it('defines show_worked_example, hide_worked_example, and read_aloud in all 10 languages and live-localizes student toggle buttons', async () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_station_bilingual.js',
      'packet_maze_builder.js',
      'packets_verify_core.js',
    ]);
    const TH = ctx.AlloWordSoundsTakeHome;
    const SB = ctx.AlloPacketStationBilingual;
    const MAZE = ctx.AlloPacketMaze;
    const VERIFY = ctx.AlloPacketVerify;

    const all10 = ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa'];
    for (const code of all10) {
      const s = SB.LANGUAGES[code] && SB.LANGUAGES[code].strings;
      expect(s && s.show_worked_example, `${code} show_worked_example`).toBeTruthy();
      expect(s && s.hide_worked_example, `${code} hide_worked_example`).toBeTruthy();
      expect(s && s.read_aloud, `${code} read_aloud`).toBeTruthy();
    }

    const psg = MAZE.passageById('g4_5_monarch_journey');
    const built = MAZE.buildMazePacket({
      loader: TH,
      title: psg.title,
      passage: psg.passage,
      everyN: psg.everyN,
      mode: 'practice',
      homeLanguages: ['es', 'ar', 'fa'],
      stationBilingual: SB,
    });
    const rep = VERIFY.verifyPacket(built.html);
    expect([rep.ok, rep.result]).toEqual([true, 'closed']);
    expect(rep.counts).toMatchObject({ notExpected: 0, look: 0 });

    const dom = new JSDOM(built.html, {
      url: 'https://packets.local/maze-bi.html',
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      beforeParse(w) {
        w.URL.createObjectURL = () => 'blob:w111';
        w.URL.revokeObjectURL = () => {};
      },
    });
    openWindows.push(dom.window);
    const d = dom.window.document;
    d.getElementById('learner-name').value = 'Dove2';
    d.querySelector('#app button.primary').click();

    const exBtn = d.querySelector('[data-mz-example-btn]');
    expect(exBtn).toBeTruthy();
    expect(exBtn.textContent).toBe('See worked example');

    // Switch live student language pill to Spanish
    d.querySelector('[data-bilingual-lang="es"]').click();
    expect(exBtn.textContent).toBe('See worked example');
    expect(exBtn.getAttribute('data-bi-label')).toBe('Ver ejemplo paso a paso');
    expect(exBtn.getAttribute('data-bi-dir')).toBe('ltr');
    expect(exBtn.getAttribute('aria-description')).toBe('Ver ejemplo paso a paso');

    // Open worked example -> MutationObserver updates subtitle to hide_worked_example
    exBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(exBtn.textContent).toBe('Hide worked example');
    expect(exBtn.getAttribute('data-bi-label')).toBe('Ocultar ejemplo');

    // Switch to Arabic (RTL) -> RTL dir & Arabic hide label
    d.querySelector('[data-bilingual-lang="ar"]').click();
    expect(exBtn.getAttribute('data-bi-label')).toBe(SB.LANGUAGES.ar.strings.hide_worked_example);
    expect(exBtn.getAttribute('data-bi-dir')).toBe('rtl');

    // Close worked example while in Farsi (RTL) -> Farsi show label
    d.querySelector('[data-bilingual-lang="fa"]').click();
    exBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(exBtn.textContent).toBe('See worked example');
    expect(exBtn.getAttribute('data-bi-label')).toBe(SB.LANGUAGES.fa.strings.show_worked_example);
    expect(exBtn.getAttribute('data-bi-dir')).toBe('rtl');
  });
});

describe('Wave 111 Task 2: worked_examples_used & udl_supports Columns in Results UDL CSV', () => {
  it('appends worked_examples_used and udl_supports columns while preserving all 11 leading columns', async () => {
    const html = read('packets-results.html');
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
    const dom = new JSDOM(html, {
      url: 'https://packets.local/packets-results.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    openWindows.push(w);
    const downloads = [];
    const blobs = new Map();
    let seq = 1;
    w.URL.createObjectURL = (blob) => { const u = 'blob:w111-' + (seq++); blobs.set(u, blob); return u; };
    w.URL.revokeObjectURL = () => {};
    w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    w.HTMLAnchorElement.prototype.click = function () {
      const name = this.getAttribute('download');
      const href = this.getAttribute('href');
      if (name && href && blobs.has(href)) downloads.push({ name, blob: blobs.get(href) });
    };
    for (const src of scripts) {
      w.eval(read(src));
    }
    if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));

    const payload = JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'w111-maze-p1',
      revision: '1',
      lessonTitle: 'Monarch Journey Practice',
      learnerName: 'Cedar4',
      sessionId: 'sess-w111-1',
      activityTitles: { maze_reading: 'Maze Reading' },
      startedLocal: '2026-12-03T10:00:00-05:00',
      finishedLocal: '2026-12-03T10:05:00-05:00',
      durationMs: 300000,
      activeMs: 280000,
      summary: { items: 4, done: 4, firstTry: 3, afterRetry: 1, missed: 0, practised: 0 },
      items: [
        { n: 1, itemId: 'm1', activity: 'maze_reading', word: 'Blank 1', target: 'south', responses: ['south'], attempts: 1, correct: true, firstTry: true, done: true, ms: 4000, supports: { workedExample: 2, hints: 1, bilingualBridge: 1, slowAudio: 1 }, flag: '' },
        { n: 2, itemId: 'm2', activity: 'maze_reading', word: 'Blank 2', target: 'warm', responses: ['warm'], attempts: 1, correct: true, firstTry: true, done: true, ms: 3500, supports: { workedExample: 1 }, flag: '' },
      ],
    });
    const f = new w.File([payload], 'maze-cedar4.json', { type: 'application/json' });
    Object.defineProperty(d.getElementById('files'), 'files', { configurable: true, value: [f] });
    d.getElementById('files').dispatchEvent(new w.Event('change'));

    expect(await waitUntil(() => !d.getElementById('state-results').hidden)).toBe(true);
    d.getElementById('save-udl-csv').click();
    expect(downloads).toHaveLength(1);
    const csvText = (await downloads[0].blob.text()).replace(/^\uFEFF/, '');
    const lines = csvText.trim().split(/\r?\n/);
    expect(lines[0]).toBe('"student_code","sessions","date_range","choice_pathways","pathway_switch_sessions","maze_net_latest","reading_tools","scaffolds_and_supports","untimed_checks","directions_heard_sessions","next_focus","worked_examples_used","udl_supports"');
    expect(lines[1]).toContain('"Cedar4"');
    expect(lines[1]).toContain(',"3",');
    expect(lines[1]).toContain('Worked example (3)');
    expect(lines[1]).toContain('Worked hint (1)');
    expect(lines[1]).toContain('Bilingual bridge (1)');
    expect(lines[1]).toContain('Supports: Worked example (3)');
  });
});

describe('Wave 111 Task 3: RTL Arabic Parity Upgrade on 4 Earlier Spanish-Only Bilingual Family Kits', () => {
  it('upgrades 4 earlier Spanish-only kits to ES + AR (RTL) while keeping 64 packs and 50/64 Bilingual Family Kits', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_station_bilingual.js',
      'packets_verify_core.js',
      'packet_sort_write_adapters.js',
      'packet_choice_builder.js',
      'packet_life_skills_builder.js',
      'packet_stem_lab_builder.js',
      'packet_sel_builder.js',
      'packet_playlist_builder.js',
      'packets_starter_packs.js',
    ]);
    const SP = ctx.AlloPacketStarterPacks;
    const VERIFY = ctx.AlloPacketVerify;
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    expect(SP.filterPacks({ features: ['Bilingual Family Kit'] }).length).toBeGreaterThanOrEqual(50);

    const upgradedIds = [
      'oer_choice_ecosystems_g35',
      'oer_writing_cer_g68',
      'oer_life_skills_transition',
      'oer_unit_playlist_sci_lit',
    ];
    for (const id of upgradedIds) {
      const p = SP.packById(id);
      expect(p, id).toBeTruthy();
      expect(p.features, id).toContain('Bilingual Family Kit');
      expect(p.buildConfig.homeLanguages, id).toEqual(['es', 'ar']);
      const terms = Object.keys(p.buildConfig.bilingualGlossary || {});
      expect(terms, id).toHaveLength(6);
      for (const t of terms) {
        expect(p.buildConfig.bilingualGlossary[t].es, `${id}:${t}:es`).toBeTruthy();
        expect(p.buildConfig.bilingualGlossary[t].ar, `${id}:${t}:ar`).toBeTruthy();
      }
      const built = SP.buildPackFile(p);
      const rep = VERIFY.verifyPacket(built.html);
      expect([rep.ok, rep.result], id).toEqual([true, 'closed']);
      expect(rep.counts, id).toMatchObject({ notExpected: 0, look: 0 });
    }

    // Preserve Wave 97 Spanish-only regression pins
    expect(SP.packById('oer_manip_fractions_g45').buildConfig.homeLanguages).toEqual(['es']);
    expect(SP.packById('oer_stem_plant_growth_g35').buildConfig.homeLanguages).toEqual(['es']);
    expect(SP.packById('oer_sel_calm_reset').buildConfig.homeLanguages).toEqual(['es']);
  });
});

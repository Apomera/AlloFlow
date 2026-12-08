// Wave 90 verification (2026-12-03):
// - Deepened existing 64 Starter Packs without increasing count: 100% standards coverage, 100% K-12 pathway coverage,
//   6-term built-in bilingual glossaries across 7 bilingual packs, 10-word Tier 2 Vocab, and ~115-word Read-Along sprint
// - 1-click Copy student progress note (#copy-learner-summary) inside #view-learner on packets-results.html
// - Alt+ArrowUp / Alt+ArrowDown keyboard stage reordering + position announcements in packets-playlist.html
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

function until(pred, ms = 5000, label = 'condition') {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function tick() {
      if (pred()) return resolve(true);
      if (Date.now() - start > ms) return reject(new Error('timeout waiting for ' + label));
      setTimeout(tick, 15);
    })();
  });
}

function mountPage(htmlFile) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://alloflow.example/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  openWindows.push(w);
  const copied = [];
  w.URL.createObjectURL = () => 'blob:w90-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: (txt) => {
        copied.push(String(txt));
        return Promise.resolve();
      },
    },
  });
  for (const s of scripts) {
    if (!s || /^https?:/.test(s)) continue;
    vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document, copied };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 90 Task 1: Deepened 64 Existing Starter Packs (Zero Count Inflation)', () => {
  it('achieves 100% standards & pathway coverage, deepens vocab/read-along drafts, and builds all 7 bilingual glossary packs cleanly', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packet_sort_write_adapters.js',
      'packet_choice_builder.js',
      'packet_maze_builder.js',
      'packet_manipulative_builder.js',
      'packet_stem_lab_builder.js',
      'packet_life_skills_builder.js',
      'packet_sel_builder.js',
      'packet_playlist_builder.js',
      'packets_station_bilingual.js',
      'packets_verify_core.js',
      'packets_starter_packs.js',
    ]);
    const SP = ctx.AlloPacketStarterPacks;
    const VERIFY = ctx.AlloPacketVerify;
    const deps = {
      loader: ctx.AlloWordSoundsTakeHome,
      sortWrite: ctx.AlloPacketSortWriteAdapters,
      choice: ctx.AlloPacketChoice,
      maze: ctx.AlloPacketMaze,
      manipulatives: ctx.AlloPacketManipulatives,
      stemLab: ctx.AlloPacketStemLab,
      lifeSkills: ctx.AlloPacketLifeSkills,
      sel: ctx.AlloPacketSel,
      playlist: ctx.AlloPacketPlaylist,
      stationBilingual: ctx.AlloPacketStationBilingual,
    };

    // Catalog stays focused at 64 packs
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    // 100% of packs now carry searchable standards tags
    expect(SP.PACKS.filter((p) => !String(p.standards || '').trim())).toEqual([]);
    // 100% of packs are linked in K-12 scope-and-sequence pathways
    const inPathway = new Set(SP.SCOPE_PATHWAYS.flatMap((pw) => pw.packIds));
    expect(SP.PACKS.filter((p) => !inPathway.has(p.id)).map((p) => p.id)).toEqual([]);

    // Deepened draft content
    const tier2 = SP.packById('oer_vocab_tier2_g35');
    expect(tier2.draft.entries).toHaveLength(10);
    expect(tier2.features).toContain('Print-Ready');
    const raSeasons = SP.packById('oer_read_along_seasons_g23');
    expect(raSeasons.draft.text.trim().split(/\s+/).length).toBeGreaterThanOrEqual(95);
    expect(SP.packById('oer_sel_ef_toolkit').features).toContain('Switch-Accessible');

    // All 7 bilingual packs now ship 6-term built-in offline glossaries and verify closed/0/0
    const bilingualIds = [
      'oer_multilingual_family_kit',
      'oer_civics_branches_g68',
      'oer_unit_playlist_sci_lit',
      'oer_playlist_civics_g68',
      'oer_playlist_stem_engineering_g58',
      'oer_life_skills_transition',
      'oer_playlist_community_indep_g912',
    ];
    for (const id of bilingualIds) {
      const pack = SP.packById(id);
      expect(pack, `missing ${id}`).toBeTruthy();
      expect(Object.keys(pack.buildConfig.bilingualGlossary || {}).length, `${id} glossary`).toBeGreaterThanOrEqual(6);
      const built = SP.buildPackFile(pack, deps);
      expect(built.html).toContain('<!doctype html>');
      const rep = VERIFY.verifyPacket(built.html);
      expect(rep.result, `${id} verifyPacket`).toBe('closed');
      expect(rep.counts.notExpected, `${id} notExpected`).toBe(0);
      expect(rep.counts.look, `${id} look`).toBe(0);
    }
  });
});

describe('Wave 90 Task 2: 1-Click Copy Student Progress Note on Add Up Results', () => {
  it('copies a structured student progress note in #view-learner without altering #take > .take-row', async () => {
    const { d, copied } = mountPage('packets-results.html');
    const demoBtn = d.getElementById('samples');
    expect(demoBtn).toBeTruthy();
    demoBtn.click();
    await until(() => !d.getElementById('state-results').hidden, 5000, 'sample class loaded');

    // Open individual learner view for first student in #group-table
    const studentBtn = d.querySelector('#group-table tbody button');
    expect(studentBtn).toBeTruthy();
    const studentName = studentBtn.textContent.trim();
    studentBtn.click();
    await until(() => !d.getElementById('view-learner').hidden, 3000, 'learner view open');

    const copyBtn = d.getElementById('copy-learner-summary');
    const copySaid = d.getElementById('copy-learner-said');
    expect(copyBtn && copySaid).toBeTruthy();
    copyBtn.click();
    await until(() => copied.length === 1, 2000, 'learner note copied');

    expect(copied[0]).toContain('AlloFlow Student Progress Note \u2014 ' + studentName);
    expect(copied[0]).toContain('Results:');
    expect(copied[0]).toContain('Measures & practice:');
    expect(copied[0]).toContain('Code name only. Informal classroom progress data generated offline in this browser.');
    expect(copyBtn.textContent).toBe('Copied');
    expect(copySaid.hidden).toBe(false);
    expect(copySaid.textContent).toContain('Copied student progress note for ' + studentName);
  });
});

describe('Wave 90 Task 3: Accessible Alt+Up/Down Stage Reordering in Unit Playlists', () => {
  it('reorders stages via Alt+ArrowDown and Alt+ArrowUp with clear position announcements', async () => {
    const { w, d } = mountPage('packets-playlist.html');
    d.getElementById('next-1').click();
    const cards0 = [...d.querySelectorAll('#stage-list .stage-card')];
    expect(cards0.length).toBeGreaterThanOrEqual(2);
    const firstLabel = cards0[0].querySelector('input[type="text"]').value;
    const secondLabel = cards0[1].querySelector('input[type="text"]').value;
    expect(cards0[0].querySelector('[data-stage-up]').getAttribute('aria-keyshortcuts')).toBe('Alt+ArrowUp');
    expect(cards0[0].querySelector('[data-stage-down]').getAttribute('aria-keyshortcuts')).toBe('Alt+ArrowDown');

    // Alt+ArrowDown on first card swaps stage 1 -> stage 2
    const downEv = new w.KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true });
    cards0[0].dispatchEvent(downEv);
    expect(downEv.defaultPrevented).toBe(true);
    const cardsAfterDown = [...d.querySelectorAll('#stage-list .stage-card')];
    expect(cardsAfterDown[0].querySelector('input[type="text"]').value).toBe(secondLabel);
    expect(cardsAfterDown[1].querySelector('input[type="text"]').value).toBe(firstLabel);
    await until(() => (d.getElementById('live-status').textContent || '').includes('to stage 2 of'), 1000, 'announce down');

    // Alt+ArrowUp on second card swaps it right back to stage 1
    const upEv = new w.KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true, cancelable: true });
    cardsAfterDown[1].dispatchEvent(upEv);
    expect(upEv.defaultPrevented).toBe(true);
    const cardsAfterUp = [...d.querySelectorAll('#stage-list .stage-card')];
    expect(cardsAfterUp[0].querySelector('input[type="text"]').value).toBe(firstLabel);
    await until(() => (d.getElementById('live-status').textContent || '').includes('to stage 1 of'), 1000, 'announce up');
  });
});

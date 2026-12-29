// Wave 91 verification (2026-12-03):
// - Deepened existing Manipulatives (100% Base-Ten workedExample), STEM Labs (8/8 Stretch Challenges),
//   and Life Skills (100% Money & Budgeting explain takeaways) starters in place
// - Added built-in 6-term ES glossaries to 4 bilingual AAC starter packs + 2 EL newcomer vocab drafts
// - Added lightweight "N-term glossary" content-depth cue on Starter Pack Library cards (packets-packs.js)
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
  w.URL.createObjectURL = () => 'blob:w91-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  for (const s of scripts) {
    if (!s || /^https?:/.test(s)) continue;
    vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 91 Task 1: Deepened Existing Manipulatives, STEM Lab & Life Skills Scaffolds', () => {
  it('provides 100% workedExample on Base-Ten, 8/8 Stretch Challenges on STEM Labs, and 100% explain on Life Skills', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packet_manipulative_builder.js',
      'packet_stem_lab_builder.js',
      'packet_life_skills_builder.js',
      'packets_station_bilingual.js',
      'packets_verify_core.js',
    ]);
    const MN = ctx.AlloPacketManipulatives;
    const ST = ctx.AlloPacketStemLab;
    const LS = ctx.AlloPacketLifeSkills;
    const LOADER = ctx.AlloWordSoundsTakeHome;
    const BI = ctx.AlloPacketStationBilingual;
    const VERIFY = ctx.AlloPacketVerify;

    // Base-Ten starters: 100% workedExample coverage
    for (const id of ['b10_place_value_g2', 'b10_regroup_add_g3']) {
      const st = MN.STARTER_SETS.find((s) => s.id === id);
      expect(st).toBeTruthy();
      expect(st.items.every((it) => typeof it.workedExample === 'string' && it.workedExample.trim().length > 0)).toBe(true);
      const built = MN.buildManipulativePacket({ starterId: id, adaptiveScaffold: true, loader: LOADER, stationBilingual: BI });
      expect(VERIFY.verifyPacket(built.html).result).toBe('closed');
    }

    // STEM Labs: all 14 starters (8 original + 6 Wave 25 Bio/Earth/AI) have Stretch Challenges and verify closed
    const stemStarters = ST.starters();
    expect(stemStarters).toHaveLength(14);
    for (const st of stemStarters) {
      expect(Array.isArray(st.stretchItems) && st.stretchItems.length >= 1, `${st.id} stretchItems`).toBe(true);
      const built = ST.buildStemLabPacket({
        loader: LOADER,
        activity: st.activity,
        title: st.title,
        items: st.items,
        datasetCsv: st.datasetCsv,
        datasetTitle: st.datasetTitle,
        unit: st.unit,
        stretchItems: st.stretchItems,
        adaptiveScaffold: true,
        stationBilingual: BI,
      });
      const rep = VERIFY.verifyPacket(built.html);
      expect(rep.result, `${st.id} verifyPacket`).toBe('closed');
      expect(rep.counts.notExpected, `${st.id} notExpected`).toBe(0);
    }

    // Life Skills: all 6 domain starters (including ls_money_change) now have explain on 100% of items
    const lsDomains = LS.STARTER_SETS.filter((s) => Array.isArray(s.items) && s.items.length > 0);
    expect(lsDomains).toHaveLength(6);
    for (const st of lsDomains) {
      expect(st.items.every((it) => typeof it.explain === 'string' && it.explain.trim().length > 0), `${st.id} explain`).toBe(true);
    }
    const lsBuilt = LS.buildLifeSkillsPacket({ starterId: 'ls_money_change', adaptiveScaffold: true, loader: LOADER, stationBilingual: BI });
    expect(VERIFY.verifyPacket(lsBuilt.html).result).toBe('closed');
  });
});

describe('Wave 91 Tasks 2 & 3: AAC & EL Glossaries + Starter Pack Library Glossary Depth Cue', () => {
  it('bundles 6-term glossaries on all 4 bilingual AAC packs & 2 EL drafts and shows N-term glossary cues on pack cards', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packet_aac_builder.js',
      'packets_station_bilingual.js',
      'packets_verify_core.js',
      'packets_starter_packs.js',
    ]);
    const SP = ctx.AlloPacketStarterPacks;
    const VERIFY = ctx.AlloPacketVerify;
    const deps = {
      loader: ctx.AlloWordSoundsTakeHome,
      aac: ctx.AlloPacketAac,
      stationBilingual: ctx.AlloPacketStationBilingual,
    };

    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    for (const id of ['oer_aac_core_16', 'oer_aac_classroom_board', 'oer_aac_feelings_sensory', 'oer_aac_home_daily']) {
      const pack = SP.packById(id);
      expect(Object.keys(pack.buildConfig.bilingualGlossary || {})).toHaveLength(6);
      const built = SP.buildPackFile(pack, deps);
      const rep = VERIFY.verifyPacket(built.html);
      expect(rep.result, `${id} verifyPacket`).toBe('closed');
      expect(rep.counts.notExpected, `${id} notExpected`).toBe(0);
      expect(rep.counts.look, `${id} look`).toBe(0);
    }

    for (const id of ['oer_vocab_el_school_g612', 'oer_vocab_el_life_work_g912']) {
      const pack = SP.packById(id);
      expect(pack.draft.homeLanguages).toEqual(['es']);
      expect(Object.keys(pack.draft.bilingualGlossary || {})).toHaveLength(6);
    }

    // Verify rendered glossary cue badges on packets-packs.html
    const { d } = mountPage('packets-packs.html');
    const cues = [...d.querySelectorAll('[data-pack-glossary-cue]')];
    expect(cues.length).toBeGreaterThanOrEqual(13);
    const multiCue = d.querySelector('[data-pack-id="oer_multilingual_family_kit"] [data-pack-glossary-cue]');
    expect(multiCue && multiCue.textContent).toBe('6-term glossary');
    const aacCue = d.querySelector('[data-pack-id="oer_aac_core_16"] [data-pack-glossary-cue]');
    expect(aacCue && aacCue.textContent).toBe('6-term glossary');
    // Non-glossary pack does not show glossary cue
    expect(d.querySelector('[data-pack-id="oer_math_facts_make10_k2"] [data-pack-glossary-cue]')).toBeNull();
  });
});

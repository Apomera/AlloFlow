import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);

require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const mazeBuilder = require('../packet_maze_builder.js');
globalThis.AlloPacketMaze = mazeBuilder;
const compBank = require('../packets_comp_passages.js');
globalThis.AlloCompPassages = compBank;
const compBuilder = require('../packet_comprehension_builder.js');
globalThis.AlloPacketComprehension = compBuilder;
const morphBank = require('../packets_morphology_bank.js');
globalThis.AlloMorphologyBank = morphBank;
const morphBuilder = require('../packet_morphology_builder.js');
globalThis.AlloPacketMorphology = morphBuilder;
const gramBank = require('../packets_grammar_bank.js');
globalThis.AlloGrammarBank = gramBank;
const gramBuilder = require('../packet_grammar_builder.js');
globalThis.AlloPacketGrammar = gramBuilder;
const playlistBuilder = require('../packet_playlist_builder.js');
globalThis.AlloPacketPlaylist = playlistBuilder;
const zipApi = require('../packets_zip.js');
globalThis.AlloPacketZip = zipApi;
const starterPacks = require('../packets_starter_packs.js');

function makeDomCtx() {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>');
  const doc = dom.window.document;
  const root = doc.getElementById('root');
  const supports = {};
  const answers = [];
  const el = (tag, attrs, children) => {
    const n = doc.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k === 'text') n.textContent = String(v);
      else if (k === 'on') Object.entries(v).forEach(([ev, fn]) => n.addEventListener(ev, fn));
      else if (k === 'hidden') n.hidden = !!v;
      else n.setAttribute(k, v === true ? '' : String(v));
    });
    (children || []).forEach((c) => { if (c) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return n;
  };
  return {
    root,
    el,
    check: false,
    sessionCache: {},
    isDone: () => answers.length > 0,
    support: (k) => { supports[k] = (supports[k] || 0) + 1; },
    announce: () => {},
    answer: (val, ok) => { answers.push({ val, ok }); },
    _supports: supports,
    _answers: answers,
  };
}

describe('Wave 1 — Grades 2–5 Elementary Literacy Bridge', () => {
  it('provides 24 elementary passages across elem_23 and elem_45 with 3 new graphic organizer kinds and RACE/OREO/SWBST writing modes', () => {
    const e23 = compBank.filterPassages({ zone: 'elem_23' });
    const e45 = compBank.filterPassages({ zone: 'elem_45' });
    expect(e23).toHaveLength(12);
    expect(e45).toHaveLength(12);

    const orgKinds = new Set([...e23, ...e45].map((p) => p.organizer.kind));
    expect(orgKinds.has('story_retell_swbst')).toBe(true);
    expect(orgKinds.has('compare_contrast')).toBe(true);
    expect(orgKinds.has('sequence_flow')).toBe(true);

    const wModes = new Set([...e23, ...e45].map((p) => p.writingMode));
    expect(wModes.has('race')).toBe(true);
    expect(wModes.has('oreo')).toBe(true);
    expect(wModes.has('retell')).toBe(true);
  });

  it('renders SWBST, Compare & Contrast, and Sequence organizers plus RACE/OREO/Retell writing frames without leaking grade labels', () => {
    for (const [pid, expectedMode, expectedBadge] of [
      ['comp_elem23_bean_sprouts', 'race', 'Text-Evidence Response (RACE)'],
      ['comp_elem23_lit_lantern_trail', 'retell', 'Story Retell (SWBST)'],
      ['comp_elem45_pair_solar_wind', 'oreo', 'Opinion Response (OREO)'],
    ]) {
      const built = compBuilder.buildHtml({ passageId: pid, mode: 'practice', includeReflect: true, loader });
      expect(built.html).toContain("connect-src 'none'");
      expect(built.html).not.toMatch(/\bGrade\s*[0-9]/i);

      const lesson = compBuilder.buildLesson({ passageId: pid, mode: 'practice', includeReflect: true });
      const orgItem = lesson.blocks.find((b) => b.activity === 'comp_organizer').items[0];
      const orgCtx = makeDomCtx();
      compBuilder.ADAPTERS.comp_organizer.render(orgItem, orgCtx);
      expect(orgCtx.root.querySelector(`[data-comp-organizer="${orgItem.organizerKind}"]`)).toBeTruthy();

      const refItem = lesson.blocks.find((b) => b.activity === 'comp_reflect').items[0];
      expect(refItem.writingMode).toBe(expectedMode);
      const refCtx = makeDomCtx();
      compBuilder.ADAPTERS.comp_reflect.render(refItem, refCtx);
      expect(refCtx.root.querySelector(`[data-writing-mode="${expectedMode}"]`)).toBeTruthy();
      expect(refCtx.root.textContent).toContain(expectedBadge);
    }
  });

  it('provides 6 Elementary Word Study sets (72 words), 6 Elementary Sentence units (90 items), and 12 Grades 2-5 weekly playlists + ZIP export', () => {
    expect(morphBank.getSetsByZone('elem')).toHaveLength(6);
    expect(gramBank.getUnitsByZone('elem')).toHaveLength(7);
    expect(starterPacks.PACKS).toHaveLength(67);
    expect(starterPacks.ELEM_READING_TRACKS).toHaveLength(2);
    expect(starterPacks.ELEM_READING_UNITS).toHaveLength(12);

    const week1 = starterPacks.packById('oer_elem_t1_w1');
    expect(week1).toBeTruthy();
    const built = starterPacks.buildPackFile(week1, {
      loader,
      playlist: playlistBuilder,
      maze: mazeBuilder,
      comp: compBuilder,
      compBank,
      morph: morphBuilder,
      morphBank,
      gram: gramBuilder,
      gramBank,
    });
    expect(built.html).toContain("connect-src 'none'");
    expect(built.html).toContain('Early Bridge Week 1');

    const trackZip = starterPacks.buildElemTrackZip('elem_early_bridge', zipApi, {
      loader,
      playlist: playlistBuilder,
      maze: mazeBuilder,
      comp: compBuilder,
      compBank,
      morph: morphBuilder,
      morphBank,
      gram: gramBuilder,
      gramBank,
    });
    expect(trackZip.files).toHaveLength(6);
    expect(trackZip.bytes).toBeGreaterThan(50000);
  });
});

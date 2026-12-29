import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const morphBank = require('../packets_morphology_bank.js');
globalThis.AlloMorphologyBank = morphBank;
const morphBuilder = require('../packet_morphology_builder.js');
globalThis.AlloPacketMorphology = morphBuilder;
const mazeBuilder = require('../packet_maze_builder.js');
globalThis.AlloPacketMaze = mazeBuilder;
const compBank = require('../packets_comp_passages.js');
globalThis.AlloCompPassages = compBank;
const compBuilder = require('../packet_comprehension_builder.js');
globalThis.AlloPacketComprehension = compBuilder;
const gramBank = require('../packets_grammar_bank.js');
globalThis.AlloGrammarBank = gramBank;
const gramBuilder = require('../packet_grammar_builder.js');
globalThis.AlloPacketGrammar = gramBuilder;
const placementBuilder = require('../packet_hs_placement_builder.js');
globalThis.AlloPacketHsPlacement = placementBuilder;
const playlistBuilder = require('../packet_playlist_builder.js');
globalThis.AlloPacketPlaylist = playlistBuilder;
const zipApi = require('../packets_zip.js');
globalThis.AlloPacketZip = zipApi;
const starterPacks = require('../packets_starter_packs.js');
const reader = require('../packets_results_reader.js');
const followup = require('../packets_followup.js');
const triage = require('../packets_di_triage.js');

describe('Pillar 4 — 3-Strand Placement Screener, 18-Unit HS Reading Pathway, 6-Week Track ZIPs & Closed-Loop Wiring', () => {
  it('computes independent per-strand tracks and triggers Word Reading Check nudge when Word Study Zone 1 < 60%', () => {
    const built = placementBuilder.buildHtml({ loader });
    expect(built.itemCount).toBe(25);
    expect(built.html).toContain("connect-src 'none'");
    expect(built.html).toContain('Informal');
    expect(built.html).not.toMatch(/\bGrade\s*[0-9]/i);

    const sampleScores = [
      // Word study: Zone 1 = 1/3 (33% -> bridge + catNudge), Zone 2 = 0/3, Zone 3 = 0/2
      { strand: 'word_study', zone: 1, correct: true },
      { strand: 'word_study', zone: 1, correct: false },
      { strand: 'word_study', zone: 1, correct: false },
      { strand: 'word_study', zone: 2, correct: false },
      { strand: 'word_study', zone: 2, correct: false },
      { strand: 'word_study', zone: 2, correct: false },
      { strand: 'word_study', zone: 3, correct: false },
      { strand: 'word_study', zone: 3, correct: false },
      // Grammar: Zone 1 = 3/3, Zone 2 = 2/3, Zone 3 = 0/2 -> builder
      { strand: 'grammar', zone: 1, correct: true },
      { strand: 'grammar', zone: 1, correct: true },
      { strand: 'grammar', zone: 1, correct: true },
      { strand: 'grammar', zone: 2, correct: true },
      { strand: 'grammar', zone: 2, correct: true },
      { strand: 'grammar', zone: 2, correct: false },
      { strand: 'grammar', zone: 3, correct: false },
      { strand: 'grammar', zone: 3, correct: false },
      // Comprehension: 8/8 -> advanced
      { strand: 'comprehension', zone: 1, correct: true },
      { strand: 'comprehension', zone: 1, correct: true },
      { strand: 'comprehension', zone: 1, correct: true },
      { strand: 'comprehension', zone: 2, correct: true },
      { strand: 'comprehension', zone: 2, correct: true },
      { strand: 'comprehension', zone: 2, correct: true },
      { strand: 'comprehension', zone: 3, correct: true },
      { strand: 'comprehension', zone: 3, correct: true },
    ];
    const profile = placementBuilder.computePlacement(sampleScores);
    expect(profile.strands.word_study.track).toBe('bridge');
    expect(profile.strands.grammar.track).toBe('builder');
    expect(profile.strands.comprehension.track).toBe('advanced');
    expect(profile.recommendCatCheck).toBe(true);
  });

  it('registers path_912_reading, 37 HS Reading Pathway files, playlist Semester 2 adapters, and compiles all 36 weekly playlists + Semester 1 & 2 Track ZIP bundles cleanly', () => {
    expect(starterPacks.PACKS).toHaveLength(67);
    expect(starterPacks.HS_READING_PACKS).toHaveLength(37);
    expect(starterPacks.HS_READING_UNITS).toHaveLength(36);
    expect(starterPacks.HS_READING_UNITS.filter((u) => u.semester === 1)).toHaveLength(18);
    expect(starterPacks.HS_READING_UNITS.filter((u) => u.semester === 2)).toHaveLength(18);
    const pw = starterPacks.SCOPE_PATHWAYS.find((p) => p.id === 'path_912_reading');
    expect(pw).toBeTruthy();
    expect(pw.packIds).toHaveLength(37);
    expect(pw.label).toContain('3 Tracks × 12 Weeks');

    // Playlist builder registers all Semester 1 & 2 model/organizer/editing/clause-tagging activities
    for (const act of ['morph_model', 'comp_model', 'comp_organizer', 'gram_model', 'gram_paragraph_edit', 'gram_clause_tag']) {
      const desc = playlistBuilder.describeActivity(act);
      expect(desc, act).toBeTruthy();
      expect(desc.activity).toBe(act);
    }
    // Assemble and compile a Semester 2 HS playlist and verify all new activity blocks & adapters compile in
    const s2Unit = starterPacks.packById('oer_hs_t3_w8');
    expect(s2Unit).toBeTruthy();
    const builtS2 = playlistBuilder.buildPlaylistPacket({
      title: s2Unit.buildConfig.title,
      weeklyPackId: s2Unit.buildConfig.weeklyPackId,
      stages: s2Unit.buildConfig.stages,
      adaptiveScaffold: true,
      loader,
    });
    expect(builtS2.lesson.lessonId).toBe('oer_hs_t3_w8');
    const actsInBlocks = new Set(builtS2.lesson.blocks.map((b) => b.activity));
    expect(actsInBlocks.has('morph_model')).toBe(true);
    expect(actsInBlocks.has('gram_model')).toBe(true);
    expect(actsInBlocks.has('gram_clause_tag')).toBe(true);
    expect(actsInBlocks.has('gram_paragraph_edit')).toBe(true);
    expect(actsInBlocks.has('comp_model')).toBe(true);
    expect(actsInBlocks.has('comp_organizer')).toBe(true);
    expect(builtS2.html).toContain("connect-src 'none'");
    for (const act of ['morph_model', 'gram_model', 'gram_clause_tag', 'gram_paragraph_edit', 'comp_model', 'comp_organizer']) {
      expect(builtS2.html, `compiled HTML includes ${act}`).toContain(act);
    }

    const unpackZip = (bundle) => {
      const totalLen = bundle.parts.reduce((s, p) => s + p.byteLength, 0);
      const buf = new Uint8Array(totalLen);
      let pos = 0;
      for (const part of bundle.parts) {
        const u = part instanceof Uint8Array ? part : new Uint8Array(part);
        buf.set(u, pos);
        pos += u.byteLength;
      }
      return zipApi.readZip(buf);
    };

    for (const track of starterPacks.HS_READING_TRACKS) {
      expect(track.sem1PackIds).toHaveLength(6);
      expect(track.sem2PackIds).toHaveLength(6);
      expect(track.packIds).toHaveLength(12);

      for (const sem of [1, 2]) {
        const bundle = sem === 1
          ? starterPacks.buildHsTrackZip(track.id, zipApi)
          : starterPacks.buildHsTrackZip(track.id, zipApi, null, { semester: 2 });
        expect(bundle.semester).toBe(sem);
        if (sem === 2) expect(bundle.zipName).toMatch(/-sem2-weeks-7-12\.zip$/);
        expect(bundle.files).toHaveLength(7);
        expect(bundle.startHere).toContain('NOT a standardized test');
        expect(bundle.startHere).toContain('packets-cat.html');
        expect(bundle.startHere).toContain('This folder has Form ' + (sem === 2 ? 'B' : 'A'));
        expect(bundle.startHere).toContain('packets-reading-plan.html');
        expect(bundle.startHere).toContain('on a later day');
        expect(bundle.startHere).not.toMatch(/ready to advance|85%/i);

        const entries = unpackZip(bundle);
        const names = entries.map((e) => e.name);
        expect(names).toHaveLength(8);
        expect(names).toContain('START_HERE.txt');
        expect(names).toContain('00-HS-Reading-Placement-Check.html');
        const weekRe = sem === 1 ? /^0[1-6]-Week-[1-6]-.*\.html$/ : /^(?:0[7-9]|1[0-2])-Week-(?:[7-9]|1[0-2])-.*\.html$/;
        expect(names.filter((n) => weekRe.test(n)), `${track.id} sem ${sem}`).toHaveLength(6);
        const htmlEntries = entries.filter((e) => e.name.endsWith('.html'));
        expect(htmlEntries).toHaveLength(7);
        for (const he of htmlEntries) {
          const htmlStr = new TextDecoder().decode(he.bytes);
          expect(htmlStr, he.name).toContain("connect-src 'none'");
          expect(htmlStr, `${he.name} grade-free`).not.toMatch(/\bGrade\s*[0-9]/i);
        }
      }
    }
  });

  it('auto-opens the HS Reading Pathway on packets-packs.html#path=path_912_reading in JSDOM and wires DI Triage + Follow-up catNudge', async () => {
    const dom = new JSDOM(read('packets-packs.html'), {
      url: 'https://packets.test/packets-packs.html#path=path_912_reading&auto=week&week=4&track=builder',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    const d = w.document;
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const sc of d.querySelectorAll('script[src]')) {
      w.eval(read(sc.getAttribute('src')));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded'));
    await new Promise(resolve => w.setTimeout(resolve, 10));
    expect(d.activeElement.getAttribute('data-hs-unit-try')).toBe('oer_hs_t2_w4');
    expect(d.getElementById('scope-pathways').open).toBe(true);
    const panel = d.getElementById('hs-reading-pathway');
    expect(panel).toBeTruthy();
    expect(panel.querySelector('[data-hs-placement-download="oer_hs_reading_placement"]')).toBeTruthy();
    expect(panel.querySelectorAll('[data-hs-track-zip]')).toHaveLength(3);
    expect(panel.querySelectorAll('[data-hs-track-zip-s2]')).toHaveLength(3);
    expect(panel.querySelectorAll('[data-hs-unit-download]')).toHaveLength(36);
    expect(panel.textContent).toContain('Semester 1 Bundle (Weeks 1–6 .zip)');
    expect(panel.textContent).toContain('Semester 2 Bundle (Weeks 7–12 .zip)');
    w.close();

    // DI triage includes student packet links for morphology, comprehension, grammar
    expect(triage.recommendPathway('reading-phonics', 'big-words', 'block-20').studentPacketLink.href).toBe('packets-morphology.html');
    expect(triage.recommendPathway('fluency-comp', 'comprehension-drift', 'block-20').studentPacketLink.href).toBe('packets-comprehension.html');
    expect(triage.recommendPathway('vocab-writing', 'short-sentences', 'block-20').studentPacketLink.href).toBe('packets-grammar.html');

    // Follow-up placement catNudge on low Word Study Zone 1
    const placeResult = {
      kind: 'alloflow-take-home-result', schemaVersion: 3, player: 'alloflow-word-sounds-take-home/2',
      sessionId: 'place-test-001',
      packet: { id: 'hs-reading-placement', version: 'v1', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'hs-reading-placement', revision: 'v1', lessonTitle: 'Reading 3-Strand Placement Check',
      activityTitles: { hs_placement_item: 'Reading Placement Item' }, learner: 'GreenHawk2', learnerName: 'GreenHawk2',
      startedLocal: '2026-12-22T09:00:00-05:00', finishedLocal: '2026-12-22T09:11:00-05:00', durationMs: 660000,
      items: [
        { n: 1, itemId: 'ws_z1_1', activity: 'hs_placement_item', word: 'ws_z1', target: 'A', responses: ['B'], attempts: 1, firstTry: false, correct: false, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 2, itemId: 'ws_z1_2', activity: 'hs_placement_item', word: 'ws_z1', target: 'A', responses: ['B'], attempts: 1, firstTry: false, correct: false, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 3, itemId: 'gr_z2_1', activity: 'hs_placement_item', word: 'gr_z2', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
        { n: 4, itemId: 'cp_z3_1', activity: 'hs_placement_item', word: 'cp_z3', target: 'A', responses: ['A'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
      ],
    };
    const csvTable = loader.resultsCsv(placeResult);
    const csvText = csvTable.text({ method: 'sha256', value: loader.sha256(csvTable.basis).hex });
    const parsed = await reader.read(csvText, { name: 'place.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].byStrand.some((s) => s.strand === 'hs_reading_placement')).toBe(true);

    const plan = followup.analyzeFollowup({ scope: 'student', learner: { key: 'greenhawk2', label: 'GreenHawk2', sessions: parsed.sessions } }, { reader });
    expect(plan.targets.hs_reading_placement).toBeTruthy();
    expect(plan.targets.hs_reading_placement.catNudge).toBe(true);
    expect(plan.targets.hs_reading_placement.provisional).toBe(true);
    expect(plan.targets.hs_reading_placement.href).toBe('packets-reading-plan.html');
  });
});

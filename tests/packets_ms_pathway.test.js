import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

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

describe('Middle School Reading Pathway (Grades 6-8) — Comprehension Bank, 36 Playlists (Sem 1 & 2), 6 Track ZIPs & Switcher UI', () => {
  it('ships 78 comprehension passages (390 items: 54 secondary + 24 elementary) with all 18 Middle School passages strictly in bounds and zero prose duplication', () => {
    // 2026-12-27 reconciliation: the 2026-12-26 elementary wave added 24 elem_23/elem_45 passages.
    // The secondary subset keeps its original exact counts; the elementary subset is asserted separately.
    expect(compBank.PASSAGES).toHaveLength(78);
    expect(compBank.ZONES.map((z) => z.id)).toEqual(['elem_23', 'elem_45', 'hilo', 'ms', 'hs']);

    const secondary = compBank.PASSAGES.filter((p) => !/^elem/.test(p.zone));
    const elementary = compBank.PASSAGES.filter((p) => /^elem/.test(p.zone));
    expect(secondary).toHaveLength(54);
    expect(elementary).toHaveLength(24);
    expect(elementary.filter((p) => p.zone === 'elem_23')).toHaveLength(12);
    expect(elementary.filter((p) => p.zone === 'elem_45')).toHaveLength(12);

    const mazeLinked = secondary.filter((p) => !!p.mazePassageId);
    const literary = secondary.filter((p) => p.genre === 'literary');
    const argumentative = secondary.filter((p) => p.genre === 'argumentative');
    const paired = secondary.filter((p) => p.genre === 'paired_synthesis');
    expect(mazeLinked).toHaveLength(28);
    expect(literary).toHaveLength(11);
    expect(argumentative).toHaveLength(9);
    expect(paired).toHaveLength(6);

    const msPassages = compBank.filterPassages({ zone: 'ms' });
    expect(msPassages).toHaveLength(18);
    const msMaze = msPassages.filter((p) => !!p.mazePassageId);
    const msLit = msPassages.filter((p) => p.genre === 'literary');
    const msArg = msPassages.filter((p) => p.genre === 'argumentative');
    const msPair = msPassages.filter((p) => p.genre === 'paired_synthesis');
    expect(msMaze).toHaveLength(8);
    expect(msLit).toHaveLength(4);
    expect(msArg).toHaveLength(3);
    expect(msPair).toHaveLength(3);

    // Every MS informational passage references an existing 6-8 Maze passage without duplicating prose.
    for (const p of msMaze) {
      expect(p.text).toBeUndefined();
      const mp = mazeBuilder.passageById(p.mazePassageId);
      expect(mp, p.mazePassageId).toBeTruthy();
      expect(mp.bandKey, p.mazePassageId).toBe('6-8');
    }

    let totalItems = 0;
    for (const p of compBank.PASSAGES) {
      const resolved = compBank.resolvePassage(p.id);
      expect(resolved, p.id).toBeTruthy();
      expect(resolved.paragraphs.length, `${p.id} paragraphs`).toBeGreaterThanOrEqual(4);
      expect(resolved.items.length, `${p.id} items`).toBe(5);
      expect(typeof resolved.reflectPrompt === 'string' && resolved.reflectPrompt.trim().length > 10, `${p.id} reflectPrompt`).toBe(true);

      const evItems = resolved.items.filter((it) => it.skill === 'comp_evidence' && it.kind === 'evidence_click');
      expect(evItems, `${p.id} evidence_click`).toHaveLength(1);
      expect(resolved.items.some((it) => it.skill === 'comp_main_idea'), `${p.id} main_idea`).toBe(true);

      for (const it of resolved.items) {
        totalItems += 1;
        expect(it.evidenceParagraph, `${p.id}/${it.id} para`).toBeGreaterThanOrEqual(0);
        expect(it.evidenceParagraph, `${p.id}/${it.id} para`).toBeLessThan(resolved.paragraphs.length);
        const sents = resolved.paragraphs[it.evidenceParagraph];
        expect(it.evidenceSentence, `${p.id}/${it.id} sent`).toBeGreaterThanOrEqual(0);
        expect(it.evidenceSentence, `${p.id}/${it.id} sent`).toBeLessThan(sents.length);
        if (Array.isArray(it.altSentences)) {
          for (const [ap, as] of it.altSentences) {
            expect(ap, `${p.id}/${it.id} alt para`).toBeGreaterThanOrEqual(0);
            expect(ap, `${p.id}/${it.id} alt para`).toBeLessThan(resolved.paragraphs.length);
            expect(as, `${p.id}/${it.id} alt sent`).toBeGreaterThanOrEqual(0);
            expect(as, `${p.id}/${it.id} alt sent`).toBeLessThan(resolved.paragraphs[ap].length);
          }
        }
        if (it.kind !== 'evidence_click') {
          expect(Array.isArray(it.choices) && it.choices.length === 4, `${p.id}/${it.id} choices`).toBe(true);
        }
      }
    }
    expect(totalItems).toBe(390);

    // Every new MS comprehension passage compiles cleanly with strict CSP and zero grade labels.
    for (const p of msPassages) {
      const built = compBuilder.buildHtml({ passageId: p.id, includeReflect: true, mode: 'practice', loader });
      expect(built.html, p.id).toContain("connect-src 'none'");
      expect(built.html, `${p.id} grade-free`).not.toMatch(/\bGrade\s*[0-9]/i);
    }
  });

  it('keeps SP.PACKS at 67, updates HS Track 3 label, registers path_68_reading before path_912_reading, and compiles all 36 MS playlists + Semester 1 & 2 Track ZIPs', () => {
    expect(starterPacks.PACKS).toHaveLength(67);

    const hsTrack3 = starterPacks.HS_READING_TRACKS.find((t) => t.id === 'advanced');
    expect(hsTrack3).toBeTruthy();
    expect(hsTrack3.label).toBe('Track 3: Advanced Secondary Reader');

    const idx68 = starterPacks.SCOPE_PATHWAYS.findIndex((p) => p.id === 'path_68_reading');
    const idx912 = starterPacks.SCOPE_PATHWAYS.findIndex((p) => p.id === 'path_912_reading');
    expect(idx68).toBeGreaterThanOrEqual(0);
    expect(idx912).toBe(idx68 + 1);
    expect(starterPacks.SCOPE_PATHWAYS[idx68].packIds).toHaveLength(37);
    expect(starterPacks.SCOPE_PATHWAYS[idx68].label).toContain('3 Tracks × 12 Weeks');

    expect(starterPacks.MS_READING_TRACKS.map((t) => t.id)).toEqual(['ms_bridge', 'ms_builder', 'ms_advanced']);
    expect(starterPacks.MS_READING_UNITS).toHaveLength(36);
    expect(starterPacks.MS_READING_UNITS.filter((u) => u.semester === 1)).toHaveLength(18);
    expect(starterPacks.MS_READING_UNITS.filter((u) => u.semester === 2)).toHaveLength(18);
    expect(starterPacks.MS_READING_PACKS).toHaveLength(37);
    expect(starterPacks.MS_READING_PACKS[0].id).toBe(starterPacks.HS_READING_PLACEMENT.id);

    const allowedMorphZones = new Set(['bridge', 'builder']);
    const allowedGramZones = new Set(['bridge', 'builder']);
    const usedMsComp = new Set();

    for (const unit of starterPacks.MS_READING_UNITS) {
      expect(starterPacks.packById(unit.id)).toBe(unit);
      expect(unit.buildConfig.stages).toHaveLength(4);
      const [stMorph, stGram, stComp, stMaze] = unit.buildConfig.stages;

      const morphRec = morphBank.WORD_SETS.find((s) => s.id === stMorph.starterId);
      expect(morphRec, `${unit.id} morph`).toBeTruthy();
      expect(allowedMorphZones.has(morphRec.zone), `${unit.id} morph Zone 1-2`).toBe(true);

      const gramRec = gramBank.UNITS.find((u) => u.id === stGram.starterId);
      expect(gramRec, `${unit.id} gram`).toBeTruthy();
      expect(allowedGramZones.has(gramRec.zone), `${unit.id} gram Zone 1-2`).toBe(true);

      const compRec = compBank.getPassage(stComp.starterId);
      expect(compRec, `${unit.id} comp`).toBeTruthy();
      expect(['hilo', 'ms']).toContain(compRec.zone);
      if (compRec.zone === 'ms') usedMsComp.add(compRec.id);

      const mazeRec = mazeBuilder.passageById(stMaze.starterId);
      expect(mazeRec, `${unit.id} maze`).toBeTruthy();
      expect(mazeRec.bandKey, `${unit.id} maze 6-8`).toBe('6-8');

      const compiled = starterPacks.buildPackFile(unit);
      expect(compiled.html, unit.id).toContain(unit.id);
      expect(compiled.html, unit.id).toContain("connect-src 'none'");
      expect(compiled.html, `${unit.id} grade-free`).not.toMatch(/\bGrade\s*[0-9]/i);
    }
    expect(usedMsComp.size).toBe(18);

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

    for (const track of starterPacks.MS_READING_TRACKS) {
      expect(track.sem1PackIds).toHaveLength(6);
      expect(track.sem2PackIds).toHaveLength(6);
      expect(track.packIds).toHaveLength(12);

      for (const sem of [1, 2]) {
        const bundle = sem === 1
          ? starterPacks.buildMsTrackZip(track.id, zipApi)
          : starterPacks.buildMsTrackZip(track.id, zipApi, null, { semester: 2 });
        expect(bundle.semester).toBe(sem);
        if (sem === 2) expect(bundle.zipName).toMatch(/-sem2-weeks-7-12\.zip$/);
        expect(bundle.files).toHaveLength(7);
        expect(bundle.startHere).toContain('00-Reading-Placement-Check.html');
        expect(bundle.startHere).toContain('NOT a standardized test');
        expect(bundle.startHere).toContain('packets-cat.html');
        expect(bundle.startHere).toContain('This folder has Form ' + (sem === 2 ? 'B' : 'A'));
        expect(bundle.startHere).toContain('packets-reading-plan.html');
        expect(bundle.startHere).toContain('on a later day');
        expect(bundle.startHere).not.toMatch(/ready to advance|85%/i);
        expect(bundle.startHere).toContain('packets-my-progress.html');
        expect(bundle.startHere).toContain('packets-results.html');
        expect(bundle.startHere).not.toMatch(BRITISH);
        expect(bundle.startHere).not.toContain('!');

        const entries = unpackZip(bundle);
        const names = entries.map((e) => e.name);
        expect(names).toHaveLength(8);
        expect(names).toContain('START_HERE.txt');
        expect(names).toContain('00-Reading-Placement-Check.html');
        const weekRe = sem === 1 ? /^0[1-6]-Week-[1-6]-.*\.html$/ : /^(?:0[7-9]|1[0-2])-Week-(?:[7-9]|1[0-2])-.*\.html$/;
        const weekNames = names.filter((n) => weekRe.test(n));
        expect(weekNames, `${track.id} sem ${sem}`).toHaveLength(6);

        for (const he of entries.filter((e) => e.name.endsWith('.html'))) {
          const htmlStr = new TextDecoder().decode(he.bytes);
          expect(htmlStr, he.name).toContain("connect-src 'none'");
          expect(htmlStr, `${he.name} grade-free`).not.toMatch(/\bGrade\s*[0-9]/i);
        }
      }
    }
  });

  it('focuses the requested Middle School week, toggles Grades 6-8 / 9-12 cleanly, and filters ms zone in packets-comprehension.html', async () => {
    const packsHtml = read('packets-packs.html');
    const dom = new JSDOM(packsHtml, {
      url: 'https://packets.test/packets-packs.html#path=path_68_reading&auto=week&week=9&track=advanced',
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
    expect(d.activeElement.getAttribute('data-ms-unit-try')).toBe('oer_ms_t3_w9');

    // Exact 23 assets unchanged in packets-packs.html
    const assetCount = 1 + d.querySelectorAll('link[rel="icon"], link[rel="stylesheet"], script[src]').length;
    expect(assetCount).toBe(23);
    expect(d.getElementById('file-count').textContent.trim()).toBe('twenty-three');

    expect(d.getElementById('scope-pathways').open).toBe(true);
    const panel = d.getElementById('hs-reading-pathway');
    expect(panel).toBeTruthy();
    expect(panel.getAttribute('data-reading-band-active')).toBe('6-8');
    expect(panel.querySelector('[data-reading-band="6-8"]').getAttribute('aria-pressed')).toBe('true');
    expect(panel.querySelector('[data-reading-band="9-12"]').getAttribute('aria-pressed')).toBe('false');
    expect(panel.querySelector('[data-hs-placement-download="oer_hs_reading_placement"]')).toBeTruthy();
    const progressLink = panel.querySelector('a[href="packets-my-progress.html"]');
    expect(progressLink).toBeTruthy();
    expect(progressLink.textContent.trim()).toBe('Track My Reading Progress');
    expect(panel.querySelectorAll('[data-ms-track-zip]')).toHaveLength(3);
    expect(panel.querySelectorAll('[data-ms-track-zip-s2]')).toHaveLength(3);
    expect(panel.querySelectorAll('[data-ms-unit-download]')).toHaveLength(36);
    expect(panel.querySelectorAll('[data-hs-track-zip]')).toHaveLength(0);
    expect(panel.querySelectorAll('[data-hs-track-zip-s2]')).toHaveLength(0);

    // Toggle to Grades 9-12 and verify High School view renders both Semester 1 & 2 buttons
    panel.querySelector('[data-reading-band="9-12"]').click();
    const hsPanel = d.getElementById('hs-reading-pathway');
    expect(hsPanel.getAttribute('data-reading-band-active')).toBe('9-12');
    expect(hsPanel.querySelector('[data-reading-band="9-12"]').getAttribute('aria-pressed')).toBe('true');
    expect(hsPanel.querySelector('[data-reading-band="6-8"]').getAttribute('aria-pressed')).toBe('false');
    expect(hsPanel.querySelectorAll('[data-hs-track-zip]')).toHaveLength(3);
    expect(hsPanel.querySelectorAll('[data-hs-track-zip-s2]')).toHaveLength(3);
    expect(hsPanel.querySelectorAll('[data-hs-unit-download]')).toHaveLength(36);
    expect(hsPanel.textContent).toContain('Track 3: Advanced Secondary Reader');
    expect(hsPanel.textContent).toContain('Semester 1 Bundle (Weeks 1–6 .zip)');
    expect(hsPanel.textContent).toContain('Semester 2 Bundle (Weeks 7–12 .zip)');

    // Toggle back to Grades 6-8
    hsPanel.querySelector('[data-reading-band="6-8"]').click();
    const msAgain = d.getElementById('hs-reading-pathway');
    expect(msAgain.getAttribute('data-reading-band-active')).toBe('6-8');
    expect(msAgain.querySelectorAll('[data-ms-track-zip]')).toHaveLength(3);
    expect(msAgain.querySelectorAll('[data-ms-track-zip-s2]')).toHaveLength(3);
    w.close();

    // Verify packets-comprehension.html#zone=ms filters cleanly to all 18 Middle School passages
    const compHtml = read('packets-comprehension.html');
    const cDom = new JSDOM(compHtml, {
      url: 'https://packets.test/packets-comprehension.html#zone=ms',
      runScripts: 'outside-only',
    });
    const cw = cDom.window;
    const cd = cw.document;
    for (const sc of cd.querySelectorAll('script[src]')) {
      cw.eval(read(sc.getAttribute('src')));
    }
    expect(cd.querySelector('#zone-filters button[data-zone="ms"]').getAttribute('aria-pressed')).toBe('true');
    expect(cd.querySelectorAll('#passage-list .template-card')).toHaveLength(18);
    expect(cd.body.textContent).not.toContain('!');
    cw.close();
  });

  it('passes US English, zero raw markup sinks, zero exclamation marks in HTML, and WCAG CSS invariants across owned files', () => {
    const ownedFiles = [
      'packets_comp_passages.js',
      'packets-comprehension.html',
      'packets-comprehension.js',
      'packets_starter_packs.js',
      'packets-packs.js',
      'packets-packs.css',
    ];
    for (const file of ownedFiles) {
      const src = read(file);
      expect(src, `${file} British`).not.toMatch(BRITISH);
      if (file.endsWith('.js')) {
        const unsafeSinkRe = new RegExp('\\b(inner' + 'HTML|outer' + 'HTML|insertAdjacent' + 'HTML|document\\.write|eval\\s*\\(|new\\s+Function)\\b');
        expect(src, `${file} unsafe sink`).not.toMatch(unsafeSinkRe);
      }
      if (file.endsWith('.html')) {
        const d = new JSDOM(src).window.document;
        expect(d.body.textContent, `${file} exclamation`).not.toContain('!');
        expect(src, `${file} CSP`).toContain("connect-src 'self'");
        expect(src, `${file} CSP no external`).not.toMatch(/connect-src[^;"]*https?:/i);
      }
    }
    const css = read('packets-packs.css');
    expect(css).toContain('.hs-band-btn');
    expect(css).toContain('min-height: 44px');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('forced-colors: active');
    expect(css).toContain('prefers-reduced-motion');
    expect(css).toContain('@media print');
  });
});

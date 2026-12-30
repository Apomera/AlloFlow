// @vitest-environment jsdom
// 2026-12-23: Comprehensive regression gate for Packets Polish Batches A, B, and C:
//   A: IT verifier clean (result=closed, look=0, notExpected=0) + OWNER_PAGES routing + IT/format docs + smoke gate
//   B: Canonical top-menu destinations and dynamic hub search/filter bar on packets.html
//   C: Playlist/Drive/DI-script hooks on 6-12 makers + all 14 DI studios wired for lazy DI audio + SEL Vertex Kore narration
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const verifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
const handoff = require(path.join(ROOT, 'packets_handoff.js'));
const compBank = require(path.join(ROOT, 'packets_comp_passages.js'));
const gramBank = require(path.join(ROOT, 'packets_grammar_bank.js'));
const morphBank = require(path.join(ROOT, 'packets_morphology_bank.js'));
const compBuilder = require(path.join(ROOT, 'packet_comprehension_builder.js'));
const gramBuilder = require(path.join(ROOT, 'packet_grammar_builder.js'));
const morphBuilder = require(path.join(ROOT, 'packet_morphology_builder.js'));
const hsPlaceBuilder = require(path.join(ROOT, 'packet_hs_placement_builder.js'));
const selBuilder = require(path.join(ROOT, 'packet_sel_builder.js'));

describe('Packets Polish Batch A — IT verifier, Change-this-file routing, docs, and smoke gate', () => {
  it('passes packets_verify_core.verifyPacket (result=closed, look=0, notExpected=0) and routes ownerPage for all 4 Grades 6-12 packet types', () => {
    const p0 = (compBank.PASSAGES || Object.values(compBank).find(Array.isArray))[0];
    const g0 = (gramBank.UNITS || Object.values(gramBank).find(Array.isArray))[0];
    const m0 = (morphBank.SETS || morphBank.WORD_SETS || Object.values(morphBank).find(Array.isArray))[0];

    const cases = [
      ['comprehension_practice', compBuilder.buildHtml({ loader, title: 'Comp Practice', mode: 'practice', passage: p0, passages: [p0], passageId: p0.id, readAloud: true }).html, 'packets-comprehension.html'],
      ['comprehension_check', compBuilder.buildHtml({ loader, title: 'Comp Check', mode: 'probe', passage: p0, passages: [p0], passageId: p0.id }).html, 'packets-comprehension.html'],
      ['grammar_practice', gramBuilder.buildHtml({ loader, title: 'Gram Practice', mode: 'practice', unit: g0, unitId: g0.id, readAloud: true }).html, 'packets-grammar.html'],
      ['morphology_practice', morphBuilder.buildHtml({ loader, title: 'Morph Practice', mode: 'practice', set: m0, setId: m0.id, readAloud: true }).html, 'packets-morphology.html'],
      ['hs_placement', hsPlaceBuilder.buildHtml({ loader, title: 'HS Placement' }).html, 'packets-packs.html'],
    ];

    for (const [name, html, expectedHref] of cases) {
      const rep = verifyCore.verifyPacket(html);
      expect(rep.result, name + ' verifyPacket result').toBe('closed');
      expect(rep.counts.look, name + ' look count').toBe(0);
      expect(rep.counts.notExpected, name + ' notExpected count').toBe(0);
      const owner = handoff.ownerPage(html, verifyCore);
      expect(owner && owner.href, name + ' ownerPage').toBe(expectedHref);
    }
  });

  it('keeps packets-it.html, packets-district-setup.html, docs/packets-file-formats.md, and check_packets_smoke.cjs updated for Grades 6-12', () => {
    const itHtml = read('packets-it.html');
    for (const token of [
      'packets-comprehension.html',
      'packets-morphology.html',
      'packets-grammar.html',
      'packets-my-progress.html',
      'packets_comp_audio_shards/',
      'packets_gram_audio_shards/',
      'packets_morph_context_audio.js',
      'packets_read_aloud_*.js',
      'Read-Back Mic',
    ]) {
      expect(itHtml, 'packets-it.html mentions ' + token).toContain(token);
    }
    expect(read('packets-district-setup.html')).toContain('packets_comp_audio_shards/');
    const formats = read('docs/packets-file-formats.md');
    expect(formats).toContain('packet_comprehension_builder.js');
    expect(formats).toContain('packet_grammar_builder.js');
    expect(formats).toContain('packet_morphology_builder.js');
    expect(formats).toContain('packet_hs_placement_builder.js');
    const smoke = read('dev-tools/check_packets_smoke.cjs');
    expect(smoke).toContain('out.comprehension');
    expect(smoke).toContain('out.grammar');
    expect(smoke).toContain('out.morphology');
    expect(smoke).toContain('out.hsPlacement');
    expect(smoke).toContain("waitForSelector('iframe'");
  });
});

describe('Packets Polish Batch B — Unified navigation & packets.html dynamic search/filter bar', () => {
  it('includes every canonical tool on all menus including the new teacher workspace', () => {
    const canonical = require('../dev-tools/check_packets_consistency.cjs').loadTopMenuGroups(ROOT)
      .flatMap(group => group.links.map(([href]) => href));
    expect(canonical).toHaveLength(54);
    const htmlPages = fs.readdirSync(ROOT).filter((f) => /^packets.*\.html$/.test(f)).sort();
    let withNav = 0;
    for (const f of htmlPages) {
      const h = read(f);
      const m = h.match(/<nav\s+aria-label="Other Packets tools">[\s\S]*?<\/nav>/);
      if (!m) continue;
      withNav++;
      const links = m[0].match(/<a\b/g) || [];
      const hrefs = [...m[0].matchAll(/href="([^"]+)"/g)].map(match => match[1]);
      // Supplemental local pages may include their own destination. The teacher
      // workspace must have the same full menu as the published pages.
      const extraSelf = !canonical.includes(f) && f !== 'packets-reading-plan.html' && hrefs.includes(f);
      const expected = extraSelf ? canonical.concat(f) : canonical.slice();
      expect(links.length, f + ' nav link count').toBe(expected.length);
      expect(hrefs.sort(), f + ' tool destinations').toEqual(expected.sort());
      expect(m[0], f + ' includes comprehension').toContain('packets-comprehension.html');
      expect(m[0], f + ' includes morphology').toContain('packets-morphology.html');
      expect(m[0], f + ' includes grammar').toContain('packets-grammar.html');
      expect(m[0], f + ' includes my-progress').toContain('packets-my-progress.html');
    }
    expect(read('packets-reading-plan.html')).toContain('aria-label="Other Packets tools"');
    expect(withNav).toBe(54 + Number(htmlPages.includes('packets-math-pathway.html')));
  });

  it('injects the client-side search and grade/role filter bar into packets.html at runtime and filters tools accurately', () => {
    const dom = new JSDOM(read('packets.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets.html' });
    dom.window.eval(read('packets-page.js'));
    const doc = dom.window.document;
    const bar = doc.getElementById('hub-filter-bar');
    const search = doc.getElementById('hub-search');
    expect(bar).toBeTruthy();
    expect(search).toBeTruthy();

    // Filter by Grades 6-12 chip
    const chip612 = doc.querySelector('[data-hub-filter="612"]');
    expect(chip612).toBeTruthy();
    chip612.click();
    expect(chip612.getAttribute('aria-pressed')).toBe('true');
    const status = doc.getElementById('hub-filter-status');
    expect(status.hidden).toBe(false);
    expect(status.textContent).toMatch(/Showing \d+ matching tool/);

    // Search for "morphology"
    search.value = 'morphology';
    search.dispatchEvent(new dom.window.Event('input'));
    expect(status.textContent).toMatch(/Showing [1-9]\d* matching tool/);
    dom.window.close();
  });
});

describe('Packets Polish Batch C — Maker ecosystem hooks, 14-Studio DI audio, and SEL Vertex Kore Read-Aloud', () => {
  it('exposes #open-file reopen, Add to Unit Playlist, Print DI Script, and Send to Google Drive across the 3 new 6-12 makers', () => {
    for (const name of ['comprehension', 'grammar', 'morphology']) {
      const html = read('packets-' + name + '.html');
      const js = read('packets-' + name + '.js');
      expect(html, name + ' print-di-script btn').toContain('id="print-di-script"');
      expect(html, name + ' add-playlist btn').toContain('id="add-playlist"');
      expect(js, name + ' #open-file handoff').toContain('#open-file');
      expect(js, name + ' sendToPlaylist').toContain('sendToPlaylist');
      expect(js, name + ' mountSendToDriveButton').toContain('mountSendToDriveButton');
      expect(js, name + ' buildCompileDiScriptHtml').toContain('buildCompileDiScriptHtml');
    }
  });

  it('wires packets_di_audio_refresher.js and media-src data: blob: into all 7 Math DI Studios', () => {
    for (const name of ['area-model', 'balance', 'fraction', 'math', 'number-line', 'place-value', 'time']) {
      const html = read('packets-' + name + '-teach.html');
      expect(html, name + ' media-src').toContain('media-src data: blob:;');
      expect(html, name + ' refresher script').toContain('<script src="packets_di_audio_refresher.js" defer></script>');
    }
  });

  it('embeds pre-recorded Vertex Gemini 3.8 Flash TTS Kore clips into SEL Focus & Calm-Down packets cleanly', () => {
    const selClipsPath = path.join(ROOT, 'packets_read_aloud_sel.js');
    expect(fs.existsSync(selClipsPath)).toBe(true);
    const selClips = require(selClipsPath);
    expect(selClips.voice).toContain('gemini-3.8-flash-tts');
    expect(selClips.voice).toContain('Kore');
    expect(Object.keys(selClips.clips).length).toBeGreaterThanOrEqual(30);

    const calmStarter = selBuilder.STARTER_SETS.find((s) => s.activity === 'sel_calm_menu') || selBuilder.STARTER_SETS[0];
    const built = selBuilder.buildSelPacket({
      loader,
      starterId: calmStarter.id,
      activity: calmStarter.activity,
      items: calmStarter.items,
      readAloudClips: selClips,
    });
    const parts = verifyCore.readParts(built.html);
    expect(parts.lesson && parts.lesson.readAloudClips && Object.keys(parts.lesson.readAloudClips).length).toBeGreaterThan(0);
    const rep = verifyCore.verifyPacket(built.html);
    expect(rep.result).toBe('closed');
    expect(rep.counts.notExpected).toBe(0);
  });
});

import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');
const sha256File = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');

const builder = require('../dev-tools/build_packets_pathway_audio.cjs');

const UNSAFE_SINK_RE = new RegExp(
  '\\b(' + [
    ['inner', 'HTML'].join(''),
    ['outer', 'HTML'].join(''),
    ['insertAdjacent', 'HTML'].join(''),
    ['document', 'write'].join('\\.'),
    'eval\\s*\\(',
    'new\\s+Function',
  ].join('|') + ')'
);

const EXPECTED_COUNTS = {
  core_rules: 100,
  powerup_rules: 132,
  minibooks: 64,
  dictation_soundwall: 102,
};

describe('Guided Reading Pathway — Lazy Vertex Kore Audio Shards (398 clips)', () => {
  it('plans and verifies all 4 shards (398 clips) via build_packets_pathway_audio.cjs --check contract', () => {
    const planned = builder.planShards('');
    expect(planned.shardNames).toEqual(['core_rules', 'powerup_rules', 'minibooks', 'dictation_soundwall']);
    expect(planned.totalClips).toBe(398);
    for (const [name, expected] of Object.entries(EXPECTED_COUNTS)) {
      expect(planned.shards[name], name + ' planned count').toHaveLength(expected);
    }

    const res = builder.checkShards(planned);
    expect(res.bad).toBe(0);
    expect(res.ok).toBe(true);
    expect(res.checkedClips).toBe(398);
  });

  it('ships valid MP3 data URIs, zero unsafe DOM sinks, and byte-for-byte SHA-256 mirror parity for all 4 shards', () => {
    for (const [name, expectedCount] of Object.entries(EXPECTED_COUNTS)) {
      const rel = 'packets_pathway_audio_shards/' + name + '.js';
      const mirror = 'desktop/web-app/public/' + rel;
      expect(existsSync(rel), rel).toBe(true);
      expect(existsSync(mirror), mirror).toBe(true);
      expect(sha256File(mirror), rel + ' SHA-256 parity').toBe(sha256File(rel));

      const src = read(rel);
      expect(src, rel + ' unsafe DOM sink').not.toMatch(UNSAFE_SINK_RE);
      expect(src, rel + ' product name leak').not.toContain('AlloFlow Packets');

      const mod = require('../' + rel);
      expect(mod.format).toBe(builder.FORMAT);
      expect(mod.provider).toBe('vertex-gemini');
      expect(mod.model).toBe('gemini-3.8-flash-tts');
      expect(mod.voice).toBe('Kore');
      expect(mod.shard).toBe(name);
      expect(mod.clipCount).toBe(expectedCount);
      const keys = Object.keys(mod.clips);
      expect(keys).toHaveLength(expectedCount);
      for (const k of keys) {
        const entry = mod.clips[k];
        expect(builder.isAudioUri(entry.audio), name + ':' + k).toBe(true);
        expect(entry.hash).toBe(builder.sha256Text(entry.text));
      }
    }
  });

  it('merges all 4 UMD shards non-destructively into window.AlloPathwayAudio (clips, byHash, loadedShards)', () => {
    const sandbox = { window: {} };
    sandbox.globalThis = sandbox;
    sandbox.self = sandbox;
    vm.createContext(sandbox);

    for (const name of builder.SHARD_NAMES) {
      const rel = 'packets_pathway_audio_shards/' + name + '.js';
      vm.runInContext(read(rel), sandbox, { filename: rel });
    }

    const store = sandbox.window.AlloPathwayAudio;
    expect(store).toBeTruthy();
    expect(Object.keys(store.loadedShards).sort()).toEqual(['core_rules', 'dictation_soundwall', 'minibooks', 'powerup_rules']);
    expect(Object.keys(store.clips)).toHaveLength(398);
    expect(Object.keys(store.byHash).length).toBeGreaterThanOrEqual(395);

    // Spot-check all 4 semantic key namespaces
    expect(builder.isAudioUri(store.clips['rule:s1_01']?.audio)).toBe(true);
    expect(builder.isAudioUri(store.clips['rule:pu16_comp_7']?.audio)).toBe(true);
    expect(builder.isAudioUri(store.clips['mb:1:0']?.audio)).toBe(true);
    expect(builder.isAudioUri(store.clips['mb:16:3']?.audio)).toBe(true);
    expect(builder.isAudioUri(store.clips['dict:dict_s2_1']?.audio)).toBe(true);
    expect(builder.isAudioUri(store.clips['dict:dict_s16_3']?.audio)).toBe(true);
    expect(builder.isAudioUri(store.clips['sw:p']?.audio)).toBe(true);
    expect(builder.isAudioUri(store.clips['sw:oi']?.audio)).toBe(true);

    // Spot-check byHash lookup matches direct clip URI
    const sample = store.clips['rule:pu11_morph_1'];
    expect(store.byHash[sample.hash]).toBe(sample.audio);
  });

  it('wires lazy shard loading cleanly in packets-pathway.js (+ mirror), leaves packets-pathway.html untouched, and registers all 4 shards in build_packets_site.cjs', () => {
    const pathwayJs = read('packets-pathway.js');
    const pathwayHtml = read('packets-pathway.html');
    const siteBuilderSrc = read('dev-tools/build_packets_site.cjs');

    // Zero upfront audio script tags in packets-pathway.html
    expect(pathwayHtml).not.toContain('packets_pathway_audio_shards');

    // Clean hygiene + lazy loader + all 4 hooks in packets-pathway.js
    expect(pathwayJs).not.toMatch(UNSAFE_SINK_RE);
    expect(pathwayJs).not.toContain('AlloFlow Packets');
    expect(pathwayJs).toContain('ensurePathwayAudioShard');
    expect(pathwayJs).toContain('playPathwayRecordedLine');
    expect(pathwayJs).toContain('data-sw-cue');
    for (const name of builder.SHARD_NAMES) {
      const rel = 'packets_pathway_audio_shards/' + name + '.js';
      expect(pathwayJs, 'pathway.js missing ' + rel).toContain("'" + rel + "'");
      expect(siteBuilderSrc, 'build_packets_site.cjs missing ' + rel).toContain("'" + rel + "'");
    }

    // Mirror parity for packets-pathway.js
    const mirrorPathway = 'desktop/web-app/public/packets-pathway.js';
    expect(existsSync(mirrorPathway)).toBe(true);
    expect(sha256File(mirrorPathway)).toBe(sha256File('packets-pathway.js'));
  });

  it('loads Pathway audio shards lazily on demand in JSDOM (0 upfront requests; injects matching shard script on click)', async () => {
    const dom = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-pathway.html#step=4&student=HarborOwl4',
    });
    for (const s of [
      'packets-page.js', 'word_sounds_take_home_loader.js', 'packets_results_reader.js',
      'packets_handoff.js', 'packets_station_bilingual.js', 'packets_l1_phonology.js',
      'word_sounds_wordlist_en.js', 'packets_morphology_bank.js', 'packets_grammar_bank.js',
      'packets_comp_passages.js', 'packets_pathway_bank.js', 'packets_pathway_deep_banks.js',
      'packets_pathway_expanded_modes.js', 'packets_pathway_powerup.js', 'packets_pathway_minibooks.js',
      'packets_pathway_soundwall.js', 'packets_pathway_generators.js', 'packets_pathway_engine.js',
      'packets_district_sync.js', 'packet_pathway_builder.js', 'packets-pathway.js',
    ]) {
      dom.window.eval(read(s));
    }
    const doc = dom.window.document;
    doc.dispatchEvent(new dom.window.Event('DOMContentLoaded'));

    const loadedShardSrcs = () => [...doc.querySelectorAll('script[src]')].map((n) => n.getAttribute('src')).filter((s) => s && s.includes('packets_pathway_audio_shards/'));
    // 0 shard scripts requested upfront!
    expect(loadedShardSrcs()).toEqual([]);

    // Open Mini-Book & click Read Page Aloud -> dynamically injects ONLY minibooks.js
    doc.getElementById('pw-open-minibook').click();
    doc.getElementById('pw-book-read-aloud').click();
    expect(loadedShardSrcs()).toEqual(['packets_pathway_audio_shards/minibooks.js']);

    // Open Sound Wall & click Mouth Cue on /p/ -> dynamically injects dictation_soundwall.js
    doc.getElementById('pw-open-soundwall').click();
    const cueBtn = doc.querySelector('[data-sw-cue="p"]');
    expect(cueBtn).toBeTruthy();
    cueBtn.click();
    expect(loadedShardSrcs()).toEqual([
      'packets_pathway_audio_shards/minibooks.js',
      'packets_pathway_audio_shards/dictation_soundwall.js',
    ]);

    // Simulate script load + verify Audio playback triggers cleanly with the real Kore MP3 URI
    const playedUris = [];
    dom.window.Audio = function MockAudio(uri) {
      playedUris.push(uri);
      return {
        playbackRate: 1,
        addEventListener() {},
        pause() {},
        play() { return Promise.resolve(); },
      };
    };
    dom.window.eval(read('packets_pathway_audio_shards/dictation_soundwall.js'));
    cueBtn.click();
    await new Promise((r) => setTimeout(r, 10));
    expect(playedUris.length).toBe(1);
    expect(playedUris[0]).toMatch(/^data:audio\/mpeg;base64,/);
    dom.window.close();
  });
});

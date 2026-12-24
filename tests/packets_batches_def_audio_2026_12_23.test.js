// @vitest-environment jsdom
// 2026-12-23: Batches D, E & F combined regression gate:
//   D1: Choice, Sort & Write Vertex Kore Read-Aloud (packets_read_aloud_choice.js)
//   D2: 6 Visual Math DI Teaching Studios Vertex Kore Audio (packets_di_audio_shards/math.js)
//   E:  18 Universal Check Directions Vertex Kore + Print CSS parity (Math Practice, Read-Along, Symbol Runner) + #mt-speak
//   F:  Branching Sound Skills Check sound:y resync + 80 Vertex Kore spoken prompts (packets_sound_check_audio.js)
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const verifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
const sortWrite = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
const choiceBuilder = require(path.join(ROOT, 'packet_choice_builder.js'));
const { MATH_DI_PROMPTS } = require(path.join(ROOT, 'dev-tools/build_math_di_audio.cjs'));

describe('Batch D1 — Choice, Sort & Write Vertex Kore Read-Aloud', () => {
  it('ships packets_read_aloud_choice.js with Vertex Kore clips, SHA-256 mirror parity, and embeds cleanly into all 7 templates', () => {
    const file = 'packets_read_aloud_choice.js';
    expect(fs.existsSync(path.join(ROOT, file))).toBe(true);
    expect(sha(file)).toBe(sha('desktop/web-app/public/' + file));

    const store = require(path.join(ROOT, file));
    expect(store.voice).toContain('gemini-3.8-flash-tts');
    expect(store.voice).toContain('Kore');
    expect(Object.keys(store.clips).length).toBeGreaterThanOrEqual(40);

    for (const tmpl of choiceBuilder.templates()) {
      const built = choiceBuilder.buildChoicePacket({
        loader,
        adapters: sortWrite,
        lesson: choiceBuilder.lessonFromChoice({
          loader, adapters: sortWrite, title: tmpl.title, activity: tmpl.activity, items: [tmpl.item], mode: 'practice',
        }),
        readAloudClips: store,
      });
      const parts = verifyCore.readParts(built.html);
      expect(parts.lesson && parts.lesson.readAloudClips && Object.keys(parts.lesson.readAloudClips).length, tmpl.id).toBeGreaterThan(0);
      const rep = verifyCore.verifyPacket(built.html);
      expect(rep.result, tmpl.id).toBe('closed');
      expect(rep.counts.notExpected, tmpl.id).toBe(0);
    }
  });

  it('plays recorded Vertex Kore MP3 (zero OS speechSynthesis) on Read Aloud in Choice packets', () => {
    const store = require(path.join(ROOT, 'packets_read_aloud_choice.js'));
    const tmpl = choiceBuilder.templates().find((t) => t.activity === 'concept_sort') || choiceBuilder.templates()[0];
    const built = choiceBuilder.buildChoicePacket({
      loader,
      adapters: sortWrite,
      lesson: choiceBuilder.lessonFromChoice({
        loader, adapters: sortWrite, title: tmpl.title, activity: tmpl.activity, items: [tmpl.item], mode: 'practice',
      }),
      readAloudClips: store,
    });
    const spoken = [];
    const played = [];
    const dom = new JSDOM(built.html, {
      url: 'https://packets.local/choice.html',
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      beforeParse(win) {
        win.speechSynthesis = {
          speaking: false, pending: false,
          getVoices: () => [{ name: 'Local', lang: 'en-US', localService: true }],
          speak: (u) => spoken.push(u.text), cancel: () => {}, addEventListener: () => {}, removeEventListener: () => {},
        };
        win.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
        win.Audio = class { constructor(src) { this.src = src; played.push(this); } play() { return Promise.resolve(); } pause() {} };
        win.URL.createObjectURL = () => 'blob:x';
        win.URL.revokeObjectURL = () => {};
      },
    });
    const doc = dom.window.document;
    const nameEl = doc.getElementById('learner-name');
    if (nameEl) nameEl.value = 'Tester';
    doc.querySelector('#app button.primary').click();
    const raBtn = doc.querySelector('[data-read-aloud-btn]');
    expect(raBtn).toBeTruthy();
    raBtn.click();
    expect(played.length).toBeGreaterThan(0);
    expect(played[0].src).toMatch(/^data:audio\/mpeg;base64,/);
    expect(spoken).toEqual([]);
    dom.window.close();
  });

  it('wires packets_read_aloud_choice.js into packets-choice.js, packets-packs.js, packets-playlist.js, and build_packets_site.cjs', () => {
    for (const f of ['packets-choice.js', 'packets-packs.js', 'packets-playlist.js', 'dev-tools/build_packets_site.cjs']) {
      expect(read(f), f).toContain('packets_read_aloud_choice.js');
    }
  });
});

describe('Batch D2 — 6 Visual Math Direct Instruction Studios Vertex Kore Audio (math shard)', () => {
  it('stores all 34 Visual Math DI prompts in packets_di_audio_shards/math.js + index.js with refresher lookup and < 1.6 MiB cap', () => {
    const mathShard = require(path.join(ROOT, 'packets_di_audio_shards/math.js'));
    const shardIndex = require(path.join(ROOT, 'packets_di_audio_shards/index.js'));
    const refresher = require(path.join(ROOT, 'packets_di_audio_refresher.js'));

    const mathSize = fs.statSync(path.join(ROOT, 'packets_di_audio_shards/math.js')).size;
    expect(mathSize).toBeLessThan(Math.floor(1.6 * 1024 * 1024));
    expect(sha('packets_di_audio_shards/math.js')).toBe(sha('desktop/web-app/public/packets_di_audio_shards/math.js'));
    expect(sha('packets_di_audio_shards/index.js')).toBe(sha('desktop/web-app/public/packets_di_audio_shards/index.js'));

    expect(MATH_DI_PROMPTS.length).toBe(34);
    for (const p of MATH_DI_PROMPTS) {
      expect(typeof mathShard.directions[p.id], p.id).toBe('string');
      expect(mathShard.directions[p.id], p.id).toMatch(/^data:audio\/mpeg;base64,/);
      const shards = refresher.findShardIdsForTexts([p.text], shardIndex);
      expect(shards, p.id + ' shard lookup').toContain('math');
    }
  });
});

describe('Batch E — Universal Check Directions Vertex Kore, Print CSS parity, and Math Teach studio audio hook', () => {
  it('verifies print CSS and clean verifyPacket (result=closed) on Math Practice, Read-Along, and Symbol Runner, plus Math Teach hook and 18 Kore directions', () => {
    const MP = require(path.join(ROOT, 'packet_math_practice_builder.js'));
    const RA = require(path.join(ROOT, 'packet_read_along_builder.js'));
    const SR = require(path.join(ROOT, 'packet_symbol_runner_builder.js'));

    const mpHtml = MP.buildMathPracticePacket({ lesson: MP.lessonFromMathPractice({ loader, mode: 'ccc', factSet: 'mul-7' }), loader }).html;
    const raSentences = RA.splitPassage('The wind moved across the field. Birds rose above the trees.');
    const raClip = 'data:audio/mpeg;base64,' + Buffer.from([0xff, 0xf3, 0x44, 0xc4]).toString('base64');
    const raHtml = RA.buildReadAlongPacket({
      made: RA.lessonFromReadAlong({ loader, title: 'Print Test', sentences: raSentences, clips: Object.fromEntries(raSentences.map((s) => [RA.clipKey(s.text), raClip])) }),
      loader,
    }).html;
    const srHtml = SR.buildSymbolRunnerPacket({ loader, symbolMode: 'confusable_letters', packetMode: 'practice', control: 'direct', count: 6, title: 'Print SR' }).html;

    for (const [label, html] of [['math_practice', mpHtml], ['read_along', raHtml], ['symbol_runner', srHtml]]) {
      expect(html, label + ' @media print').toContain('@media print');
      const rep = verifyCore.verifyPacket(html);
      expect(rep.result, label + ' verifyPacket').toBe('closed');
      expect(rep.counts.notExpected, label + ' notExpected').toBe(0);
    }

    expect(read('packets-math-teach.html')).toContain('id="mt-speak" data-speak-prompt="1" data-speak-targets="mt-prompt"');
    const cd = require(path.join(ROOT, 'packets_check_directions.js'));
    expect(cd.voice).toContain('gemini-3.8-flash-tts');
    expect(cd.voice).toContain('Kore');
    expect(Object.keys(cd.clips)).toHaveLength(18);
  });
});

describe('Batch F — Branching Sound Skills Check sound:y resync & 80 Vertex Kore spoken prompts', () => {
  it('resyncs sound:y (~264 ms trimmed consonant glide), upgrades all 80 say: prompts to Kore, preserves all 150 word: clips, and matches mirror', () => {
    const file = 'packets_sound_check_audio.js';
    expect(sha(file)).toBe(sha('desktop/web-app/public/' + file));
    const sc = require(path.join(ROOT, file));
    expect(sc.voice).toContain('gemini-3.8-flash-tts');
    expect(sc.voice).toContain('Kore');
    expect(sc.ms['sound:y']).toBeGreaterThanOrEqual(200);
    expect(sc.ms['sound:y']).toBeLessThanOrEqual(290);
    expect(sc.from['sound:y']).toBe('audio_bank.json phonemes');

    const keys = Object.keys(sc.clips);
    const sayKeys = keys.filter((k) => k.startsWith('say:'));
    const soundKeys = keys.filter((k) => k.startsWith('sound:'));
    const wordKeys = keys.filter((k) => k.startsWith('word:'));
    expect(sayKeys).toHaveLength(80);
    expect(soundKeys).toHaveLength(23);
    expect(wordKeys).toHaveLength(150);
    for (const k of sayKeys) {
      expect(sc.from[k], k).toBe('vertex-gemini-3.8-flash-tts-kore');
      expect(sc.clips[k], k).toMatch(/^data:audio\/mpeg;base64,/);
    }
    for (const k of soundKeys) {
      expect(sc.from[k], k).toBe('audio_bank.json phonemes');
    }
  });
});

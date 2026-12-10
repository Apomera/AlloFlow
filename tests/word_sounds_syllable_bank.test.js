import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const teachLines = require('../packets_sound_teach_lines_en.js');
const phonDict = require('../word_sounds_phonemes_en.js');
const sylTable = require('../syllable_table_en.js');

let WS_CORE;
let teachBank;
let sylBank;
let audioBank;

beforeAll(() => {
  const coreSrc = readFileSync(resolve(ROOT, 'word_sounds_core.js'), 'utf8');
  // eslint-disable-next-line no-new-func
  WS_CORE = new Function(coreSrc + '\nreturn createWordSoundsCore();')();
  teachBank = JSON.parse(readFileSync(resolve(ROOT, 'audio_bank_teach.json'), 'utf8'));
  sylBank = JSON.parse(readFileSync(resolve(ROOT, 'audio_bank_syllables.json'), 'utf8'));
  audioBank = JSON.parse(readFileSync(resolve(ROOT, 'audio_bank.json'), 'utf8'));
});

const MIRRORS = presentCopies([
  'desktop/web-app/public',
  'desktop/web-app/build',
  'desktop/app-build',
]);

describe('audio_bank_teach.json (ear-audited Gemini Aoede teach lines)', () => {
  it('carries provenance metadata and valid MP3 data URIs for all 96/96 canonical teach lines', () => {
    expect(teachBank._meta.engine).toMatch(/gemini/i);
    expect(teachBank._meta.voice).toBe('Aoede');
    expect(teachBank._meta.humanReviewed).toBe(true);
    expect(teachBank._meta.format).toBe('audio/mpeg');
    expect(teachBank._meta.loudnessDbfs).toBeCloseTo(-18.88, 1);

    const canonical = teachLines.audioTexts();
    expect(teachBank._meta.excluded || []).toEqual([]);

    for (const text of canonical) {
      expect(teachBank.clips[text], text).toMatch(/^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/);
    }
    expect(canonical).toHaveLength(96);
    expect(Object.keys(teachBank.clips).sort()).toEqual([...canonical].sort());
    expect(teachBank.clips.thumb).toMatch(/^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/);
  });

  it('mirrors byte-identically into all desktop trees', () => {
    const rootRaw = readFileSync(resolve(ROOT, 'audio_bank_teach.json'), 'utf8');
    for (const dir of MIRRORS) {
      expect(readFileSync(resolve(ROOT, dir, 'audio_bank_teach.json'), 'utf8'), dir).toBe(rootRaw);
    }
  });
});

describe('audio_bank_syllables.json (ear-audited + harvested Aoede spoken syllables)', () => {
  it('ships 256 verified Aoede syllables and excludes all failed/ambiguous clips', () => {
    expect(sylBank._meta.voice).toBe('Aoede');
    expect(sylBank._meta.humanReviewed).toBe(true);
    expect(Object.keys(sylBank.clips).length).toBe(256);
    for (const [k, uri] of Object.entries(sylBank.clips)) {
      expect(k).toMatch(/^[a-z0-9_]+$/);
      expect(uri, k).toMatch(/^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/);
    }
    // Dedicated verified recordings + zero-API harvested Aoede syllables must be present
    for (const good of [
      'schwa_n', 'n_schwa', 'p_schwa', 'l_schwa', 'd_i_f', 'd_i_s', 'e_k', 'k_ar', 't_oa', 's_oa', 'ch_er', 't_ay', 'm_ay', 'n_oa', 'd_oo', 'l_ay', 'v_ee', 'i_t', 'i_m',
      'b_ee', 'k_ay', 'e_n', 'k_or', 'b_u_t', 'b_i_t', 'a_n', 'y_oo', 'h_er', 't_r_ee', 'd_r_o_p', 't_o_p', 'k_or_n', 'k_ow', 'b_oy', 'k_u_p', 'k_ay_k',
      'k_y_oo', 'ay_ch', 'k_o_p', 'ch_o_p', 'k_r_o_p', 'd_o_t', 'b_o_g', 'k_l_o_t', 'f_or',
    ]) {
      expect(sylBank.clips[good], good + ' should be shipped').toMatch(/^data:audio\/mpeg;base64,/);
    }
    // Failed / drifted / L-colored syllables must never slip into the shipped bank
    for (const bad of ['b_i', 'i', 'm_a', 'a', 'd_i', 'r_i', 'w_i', 's_i', 'm_i', 'l_i', 'm_er', 'f_er', 'u_n', 's_schwa_z', 'z_i_ng', 'f_schwa', 'v_schwa', 'k_aw_m']) {
      expect(sylBank.clips[bad], bad + ' must stay excluded').toBeUndefined();
    }
  });

  it('mirrors byte-identically into all desktop trees', () => {
    const rootRaw = readFileSync(resolve(ROOT, 'audio_bank_syllables.json'), 'utf8');
    for (const dir of MIRRORS) {
      expect(readFileSync(resolve(ROOT, dir, 'audio_bank_syllables.json'), 'utf8'), dir).toBe(rootRaw);
    }
  });
});

describe('WS_CORE.syllabifyPhonemesForBlending (closed-lax + double-consonant phonology)', () => {
  const split = (w, formIdx = 0) => {
    const forms = phonDict.lookup(w);
    const ortho = sylTable.lookup(w)?.parts || null;
    return WS_CORE.syllabifyPhonemesForBlending(w, forms[formIdx], ortho);
  };

  it('returns null for single-syllable words', () => {
    expect(split('cat')).toBeNull();
    expect(split('ship')).toBeNull();
  });

  it('closes strict short lax vowels instead of forming unnatural open C+lax syllables', () => {
    expect(split('sister')).toEqual({ sylKeys: ['s_i_s', 't_er'], displayParts: ['sis', 'ter'] });
    expect(split('habitat')).toEqual({ sylKeys: ['h_a_b', 'schwa', 't_a_t'], displayParts: ['hab', 'i', 'tat'] });
    expect(split('elephant')).toEqual({ sylKeys: ['e_l', 'schwa', 'f_schwa_n_t'], displayParts: ['el', 'e', 'phant'] });
    expect(split('singing')).toEqual({ sylKeys: ['s_i_ng', 'i_ng'], displayParts: ['sing', 'ing'] });
  });

  it('duplicates doubled orthographic consonants across blending pauses', () => {
    expect(split('rabbit', 1)).toEqual({ sylKeys: ['r_a_b', 'b_i_t'], displayParts: ['rab', 'bit'] });
    expect(split('butterfly')).toEqual({ sylKeys: ['b_u_t', 't_er', 'f_l_ie'], displayParts: ['but', 'ter', 'fly'] });
    expect(split('little')).toEqual({ sylKeys: ['l_i_t', 't_schwa_l'], displayParts: ['lit', 'tle'] });
    expect(split('middle')).toEqual({ sylKeys: ['m_i_d', 'd_schwa_l'], displayParts: ['mid', 'dle'] });
    expect(split('dropper')).toEqual({ sylKeys: ['d_r_o_p', 'p_er'], displayParts: ['drop', 'per'] });
    expect(split('copper')).toEqual({ sylKeys: ['k_o_p', 'p_er'], displayParts: ['cop', 'per'] });
  });

  it('guards open orthographic syllables from stealing the next syllable onset', () => {
    expect(split('begin')).toEqual({ sylKeys: ['b_i', 'g_i_n'], displayParts: ['be', 'gin'] });
    expect(split('below')).toEqual({ sylKeys: ['b_i', 'l_oa'], displayParts: ['be', 'low'] });
    expect(split('addition')).toEqual({ sylKeys: ['schwa', 'd_i', 'sh_schwa_n'], displayParts: ['ad', 'di', 'tion'] });
    expect(split('colony')).toEqual({ sylKeys: ['k_o_l', 'schwa', 'n_ee'], displayParts: ['col', 'o', 'ny'] });
  });

  it('handles longer academic multisyllabic words cleanly', () => {
    expect(split('volcano')).toEqual({ sylKeys: ['v_o_l', 'k_ay', 'n_oa'], displayParts: ['vol', 'ca', 'no'] });
    expect(split('chlorophyll')).toEqual({ sylKeys: ['k_l_or', 'schwa', 'f_i_l'], displayParts: ['chlo', 'ro', 'phyll'] });
    expect(split('photosynthesis')).toEqual({
      sylKeys: ['f_oa', 't_oa', 's_i_n', 'th_schwa', 's_i_s'],
      displayParts: ['pho', 'to', 'syn', 'the', 'sis'],
    });
  });
});

describe('WS_CORE.resolveSyllableTask precedence and pure-vowel reuse', () => {
  it('stays backward-compatible when no syllable bank is provided', () => {
    expect(WS_CORE.resolveSyllableTask('singing', null, 'en').supported).toBe(false);
    expect(WS_CORE.resolveSyllableTask('sunshine', null, 'en').contentStatus).toBe('curated_compound');
  });

  it('resolves covered teacher words using syllable_bank + verified pure-vowel phonemes', () => {
    const opts = (w) => ({
      syllableBank: sylBank.clips,
      phonemeBank: new Set(Object.keys(audioBank.phonemes)),
      phonemes: phonDict.lookup(w)[0],
      orthoParts: sylTable.lookup(w)?.parts,
    });

    const singing = WS_CORE.resolveSyllableTask('singing', null, 'en', opts('singing'));
    expect(singing.supported).toBe(true);
    expect(singing.contentStatus).toBe('syllable_bank');
    expect(singing.syllables).toEqual(['sing', 'ing']);
    expect(singing.audioUnits).toEqual([
      { key: 'syl:s_i_ng', sylKey: 's_i_ng', text: 'sing', bankSource: 'syllables' },
      { key: 'syl:i_ng', sylKey: 'i_ng', text: 'ing', bankSource: 'syllables' },
    ]);
    expect(WS_CORE.syllableReady(singing)).toBe(true);

    const able = WS_CORE.resolveSyllableTask('able', null, 'en', opts('able'));
    expect(able.supported).toBe(true);
    expect(able.contentStatus).toBe('syllable_bank');
    expect(able.audioUnits).toEqual([
      { key: 'syl:ay', sylKey: 'ay', text: 'a', bankSource: 'phonemes' },
      { key: 'syl:b_schwa_l', sylKey: 'b_schwa_l', text: 'ble', bankSource: 'syllables' },
    ]);

    const over = WS_CORE.resolveSyllableTask('over', null, 'en', opts('over'));
    expect(over.supported).toBe(true);
    expect(over.audioUnits.map((u) => u.bankSource)).toEqual(['phonemes', 'syllables']);

    // Unlocked multisyllabic K-5 words across dedicated + zero-API harvested clips
    for (const w of [
      'teacher', 'cereal', 'ceiling', 'civic', 'carpeting', 'tomato', 'table', 'citation',
      'butter', 'better', 'acorn', 'ability', 'beaver', 'cabin', 'cable', 'camel',
      'candy', 'cattle', 'chapter', 'cookie', 'corner', 'cowboy', 'daisy', 'dinner',
      'dragon', 'dropper', 'elevator', 'energy', 'topping',
      'copper', 'copy', 'dotted', 'chopping', 'chopper', 'cropping', 'clotting', 'cubit', 'cuing',
      'forty', 'foreign', 'forces', 'formation', 'foresee', 'foresaw', 'affordable',
    ]) {
      const t = WS_CORE.resolveSyllableTask(w, null, 'en', opts(w));
      expect(t.supported, w).toBe(true);
      expect(t.contentStatus, w).toBe('syllable_bank');
      expect(WS_CORE.syllableReady(t), w).toBe(true);
    }

    // 1-syllable words and consonant-only abbreviations never resolve as multisyllabic via acronym alternates
    for (const mono of ['am', 'aisle', 'hp', 'ph', 'th']) {
      const forms = phonDict.lookup(mono) || [];
      const orthoEntry = sylTable.lookup(mono);
      for (const form of forms) {
        const t = WS_CORE.resolveSyllableTask(mono, null, 'en', {
          syllableBank: sylBank.clips,
          phonemeBank: new Set(Object.keys(audioBank.phonemes)),
          phonemes: form,
          orthoParts: orthoEntry?.parts,
        });
        expect(t.supported, mono).toBe(false);
      }
    }

    // Curated compounds still keep priority over syllable_bank
    for (const compoundWord of ['baseball', 'cupcake']) {
      const t = WS_CORE.resolveSyllableTask(compoundWord, null, 'en', opts(compoundWord));
      expect(t.supported, compoundWord).toBe(true);
      expect(t.contentStatus, compoundWord).toBe('curated_compound');
    }

    // Open-syllable words without a verified open-lax clip stay cleanly gated instead of mispronouncing
    for (const gated of ['begin', 'below', 'addition']) {
      expect(WS_CORE.resolveSyllableTask(gated, null, 'en', opts(gated)).supported, gated).toBe(false);
    }
  });

  it('keeps curated_compound ahead of syllable_bank, and excludes syllable_bank units from TTS inventory', () => {
    const compound = WS_CORE.resolveSyllableTask('sunshine', null, 'en', {
      syllableBank: sylBank.clips,
      phonemes: phonDict.lookup('sunshine')[0],
      orthoParts: sylTable.lookup('sunshine')?.parts,
    });
    expect(compound.contentStatus).toBe('curated_compound');

    const singingTask = WS_CORE.resolveSyllableTask('singing', null, 'en', {
      syllableBank: sylBank.clips,
      phonemes: phonDict.lookup('singing')[0],
      orthoParts: sylTable.lookup('singing')?.parts,
    });
    const inv = WS_CORE.packAudioInventory([{
      word: 'singing',
      targetWord: 'singing',
      syllables: singingTask.syllables,
      activityItems: {
        syllable_blending: { ...singingTask, options: ['singing', 'able'], answer: 'singing' },
      },
    }], 'Aoede', 'en-US');
    const keys = inv.map((r) => r.key);
    expect(keys).not.toContain('sing');
    expect(keys).not.toContain('ing');
    expect(keys).toContain('singing');
  });
});

describe('host lazy loaders and Word Sounds playback wiring', () => {
  it('exposes lazy teach and syllable audio loaders in all 3 host shells', () => {
    for (const file of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = readFileSync(resolve(ROOT, file), 'utf8');
      expect(src, file).toContain('window.loadTeachAudioBank = loadTeachAudioBank;');
      expect(src, file).toContain('window.getTeachAudio = getTeachAudio;');
      expect(src, file).toContain('window.loadSyllableAudioBank = loadSyllableAudioBank;');
      expect(src, file).toContain('window.getSyllableAudio = getSyllableAudio;');
      expect(src, file).toContain('window.getSyllableAudioKeys = getSyllableAudioKeys;');
    }
  });

  it('runSyllableSequence plays syllable_bank units from offline bank URIs without live TTS', async () => {
    const modSrc = readFileSync(resolve(ROOT, 'word_sounds_module.js'), 'utf8');
    const start = modSrc.indexOf('async function resolveSyllableBankUnitSource(unit)');
    const end = modSrc.indexOf('const SyllableBlendingView = React.memo', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const fnBody = modSrc.slice(start, end) + '\nreturn { runSyllableSequence, runSingleSyllable };';
    const fakeWin = {
      _CACHE_SYLLABLE_AUDIO_BANK: sylBank.clips,
      getSyllableAudio: (k) => sylBank.clips[k] || null,
      getAudio: (cat, k) => (cat === 'phonemes' ? audioBank.phonemes[k] || null : null),
    };
    // eslint-disable-next-line no-new-func
    const { runSyllableSequence, runSingleSyllable } = new Function('window', 'WS_CORE', fnBody)(fakeWin, WS_CORE);

    const task = WS_CORE.resolveSyllableTask('able', null, 'en', {
      syllableBank: sylBank.clips,
      phonemes: phonDict.lookup('able')[0],
      orthoParts: sylTable.lookup('able')?.parts,
    });
    const played = [];
    const highlights = [];
    const waits = [];
    const ok = await runSyllableSequence(
      task,
      async (src) => { played.push(src); return { ok: true }; },
      (idx) => highlights.push(idx),
      () => false,
      async (ms) => { waits.push(ms); },
    );
    expect(ok).toBe(true);
    expect(played).toHaveLength(2);
    expect(played[0]).toEqual({ audioSrc: audioBank.phonemes.ay });
    expect(played[1]).toEqual({ audioSrc: sylBank.clips.b_schwa_l });
    expect(highlights).toEqual([0, 1, null]);
    expect(waits).toEqual([350]);

    // Custom spacing (More=650 ms, Less=180 ms) and Speech Speed (0.75x / 1.25x) propagate cleanly
    const playedSlow = [];
    const waitsSlow = [];
    const okSlow = await runSyllableSequence(
      task,
      async (src) => { playedSlow.push(src); return { ok: true }; },
      () => {},
      () => false,
      async (ms) => { waitsSlow.push(ms); },
      { gapMs: 650, playbackRate: 0.75 },
    );
    expect(okSlow).toBe(true);
    expect(playedSlow[0]).toEqual({ audioSrc: audioBank.phonemes.ay, playbackRate: 0.75 });
    expect(playedSlow[1]).toEqual({ audioSrc: sylBank.clips.b_schwa_l, playbackRate: 0.75 });
    expect(waitsSlow).toEqual([650]);

    const compoundTask = WS_CORE.resolveSyllableTask('sunshine', null, 'en');
    const playedFast = [];
    const waitsFast = [];
    const okFast = await runSyllableSequence(
      compoundTask,
      async (src) => { playedFast.push(src); return { ok: true }; },
      () => {},
      () => false,
      async (ms) => { waitsFast.push(ms); },
      { gapMs: 180, playbackRate: 1.25 },
    );
    expect(okFast).toBe(true);
    expect(playedFast).toEqual([
      { word: 'sun', playbackRate: 1.25 },
      { word: 'shine', playbackRate: 1.25 },
    ]);
    expect(waitsFast).toEqual([180]);

    // Interactive per-syllable playback (runSingleSyllable) plays only the tapped pill with highlight + speed
    const singlePlayed = [];
    const singleHighlights = [];
    const okSingle = await runSingleSyllable(
      task,
      1,
      async (src) => { singlePlayed.push(src); return { ok: true }; },
      (idx) => singleHighlights.push(idx),
      () => false,
      { playbackRate: 0.75 },
    );
    expect(okSingle).toBe(true);
    expect(singlePlayed).toEqual([{ audioSrc: sylBank.clips.b_schwa_l, playbackRate: 0.75 }]);
    expect(singleHighlights).toEqual([1, null]);

    // Cold-start generateSyllableData ensures syllable_table_en.js loads alongside syllable bank
    expect(modSrc).toContain('window.__alloLoadPlugin("syllable_table_en.js")');
    expect(modSrc).toContain('data-ws-syllable-bank-preview');
    // Present Mode, Offline Present HTML, Printable Teacher Say-Aloud, and DI sound popup coach wiring
    expect(modSrc).toContain('step.text || step.sayText');
    expect(modSrc).toContain('presentSyllableBankEpoch');
    expect(modSrc).toContain('data-ws-di-sound-teach');
    expect(modSrc).toContain('data-ws-di-sound-teach-tip');
  });

  it('wires 94/94 ear-verified teach lines into the offline Word Sounds phoneme coach', async () => {
    const modSrc = readFileSync(resolve(ROOT, 'word_sounds_module.js'), 'utf8');
    const start = modSrc.indexOf('const WS_SOUND_TEACH_LINES = Object.freeze(');
    const end = modSrc.indexOf('// Render the persistent anchor strip above an activity drill.', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);

    let lazyLoaded = 0;
    const fakeWin = {
      _CACHE_TEACH_AUDIO_BANK: null,
      loadTeachAudioBank: async () => {
        lazyLoaded++;
        fakeWin._CACHE_TEACH_AUDIO_BANK = teachBank.clips;
        return teachBank.clips;
      },
      getTeachAudio: (text) => (fakeWin._CACHE_TEACH_AUDIO_BANK ? fakeWin._CACHE_TEACH_AUDIO_BANK[text] || null : null),
      getAudio: (cat, k) => (cat === 'phonemes' ? audioBank.phonemes[k] || null : null),
    };
    // eslint-disable-next-line no-new-func
    const { WS_SOUND_TEACH_LINES, resolveTeachSoundEntry, runSoundTeachCoachSequence } = new Function(
      'window',
      modSrc.slice(start, end) + '\nreturn { WS_SOUND_TEACH_LINES, resolveTeachSoundEntry, runSoundTeachCoachSequence };',
    )(fakeWin);

    // Embedded teach lines must match canonical packets_sound_teach_lines_en.js verbatim (46/46)
    expect(WS_SOUND_TEACH_LINES).toEqual(teachLines.LINES);

    // Direct labels + grapheme aliases resolve cleanly; multi-phoneme "x" returns null
    expect(resolveTeachSoundEntry('sh')).toEqual({
      label: 'sh',
      say: 'Lips forward. Make a quiet sound, like you are shushing.',
      key: 'ship',
    });
    expect(resolveTeachSoundEntry('c').label).toBe('k');
    expect(resolveTeachSoundEntry('ph').label).toBe('f');
    expect(resolveTeachSoundEntry('wh').label).toBe('w');
    expect(resolveTeachSoundEntry('ai').label).toBe('ay');
    expect(resolveTeachSoundEntry('ou').label).toBe('ow');
    expect(resolveTeachSoundEntry('ue').label).toBe('oo');
    expect(resolveTeachSoundEntry('x')).toBeNull();

    // Coaching sequence lazily loads audio_bank_teach.json and plays all 4 verified Aoede clips
    const played = [];
    const waits = [];
    const ok = await runSoundTeachCoachSequence(
      'sh',
      async (clip) => { played.push(clip); return { ok: true }; },
      () => false,
      async (ms) => { waits.push(ms); },
      { playbackRate: 0.75 },
    );
    expect(ok).toBe(true);
    expect(lazyLoaded).toBe(1);
    expect(played).toEqual([
      { audioSrc: audioBank.phonemes.sh, playbackRate: 0.75 },
      { audioSrc: teachBank.clips['Lips forward. Make a quiet sound, like you are shushing.'], playbackRate: 0.75 },
      { audioSrc: teachBank.clips.like, playbackRate: 0.75 },
      { audioSrc: teachBank.clips.ship, playbackRate: 0.75 },
    ]);
    expect(waits).toEqual([260, 200, 110]);

    // Staleness cancels mid-sequence cleanly
    let cancelAfter = 0;
    const cancelled = [];
    const okStale = await runSoundTeachCoachSequence(
      'a',
      async (clip) => { cancelled.push(clip); cancelAfter++; return { ok: true }; },
      () => cancelAfter >= 2,
      async () => {},
    );
    expect(okStale).toBe(false);
    expect(cancelled).toHaveLength(2);
  });

  it('pre-fills recording templates from SyllableTableEn, feeds DI scripts, and wires Voice Pack teach coach', () => {
    const prevAlloModules = globalThis.AlloModules;
    const prevCache = globalThis._CACHE_SYLLABLE_AUDIO_BANK;
    const prevPhon = globalThis.AlloWordSoundsPhonemesEn;
    try {
      globalThis.AlloModules = { ...(prevAlloModules || {}), SyllableTableEn: sylTable };
      globalThis._CACHE_SYLLABLE_AUDIO_BANK = sylBank.clips;
      globalThis.AlloWordSoundsPhonemesEn = phonDict;

      // syllableRecordingTemplate pre-fills written hints from SyllableTableEn for unlisted words
      const tmpl = WS_CORE.syllableRecordingTemplate('formation', 'en');
      expect(tmpl.syllables).toEqual(['for', 'ma', 'tion']);
      expect(tmpl.source).toBe('syllable_table');

      const elev = WS_CORE.syllableRecordingTemplate('elevator', 'en');
      expect(elev.syllables).toEqual(['el', 'e', 'va', 'tor']);

      // Direct Instruction lesson script resolves spoken syllable_bank parts cleanly
      const DI = require('../word_sounds_di_loader.js');
      const analysis = DI.analyzeWordSet([
        { word: 'formation', phonemes: ['f', 'or', 'm', 'ay', 'sh', 'schwa', 'n'], graphemes: ['f', 'or', 'm', 'a', 'ti', 'o', 'n'], syllables: [] },
        { word: 'elevator', phonemes: ['e', 'l', 'schwa', 'v', 'ay', 't', 'er'], graphemes: ['e', 'l', 'e', 'v', 'a', 't', 'or'], syllables: [] },
      ], { language: 'en', grade: 'Grade 2' });
      const script = DI.buildLessonScript(analysis, { masteryThreshold: 3, activities: [{ id: 'syllable_blending', count: 2 }] });
      const sayLines = script.sections.flatMap((s) => s.teacherSays || []).join('\n');
      expect(sayLines).toContain('for - ma - tion');
      expect(sayLines).toContain('el - e - va - tor');
      expect(sayLines).toContain('My turn. For - ma - tion. Formation.');
    } finally {
      globalThis.AlloModules = prevAlloModules;
      globalThis._CACHE_SYLLABLE_AUDIO_BANK = prevCache;
      globalThis.AlloWordSoundsPhonemesEn = prevPhon;
    }

    // Voice Pack Editor wires Aoede teach coach + Safari WebM transcoding + Setup cold-start preload
    const setupSrc = readFileSync(resolve(ROOT, 'word_sounds_setup_source.jsx'), 'utf8');
    expect(setupSrc).toContain('data-voice-pack-teach={key}');
    expect(setupSrc).toContain('playTeachCoach(key)');
    expect(setupSrc).toMatch(/\^data:audio\\\/webm\/i\.test\(rawSrc\)\)\s*\? await window\.ensurePlayableAudioUrl\(rawSrc\) : rawSrc;/);
    expect(setupSrc).toContain('const wantsSyllableBank = syllableBlendingSelected || (!includeLessonPlan && sessionType !== \'assessment\');');
    expect(setupSrc).toContain('const sylPreloadTasks = [];');
  });

  it('classifies syllable_bank units as app-audio-bank clips in readiness contract v10 (zero false missing speech)', async () => {
    const prevAlloModules = globalThis.AlloModules;
    const prevCache = globalThis._CACHE_SYLLABLE_AUDIO_BANK;
    const prevPhon = globalThis.AlloWordSoundsPhonemesEn;
    let task;
    let acornTask;
    try {
      globalThis.AlloModules = { ...(prevAlloModules || {}), SyllableTableEn: sylTable };
      globalThis._CACHE_SYLLABLE_AUDIO_BANK = sylBank.clips;
      globalThis.AlloWordSoundsPhonemesEn = phonDict;
      task = WS_CORE.resolveSyllableBankTask('elevator');
      acornTask = WS_CORE.resolveSyllableBankTask('acorn');
    } finally {
      globalThis.AlloModules = prevAlloModules;
      globalThis._CACHE_SYLLABLE_AUDIO_BANK = prevCache;
      globalThis.AlloWordSoundsPhonemesEn = prevPhon;
    }
    expect(task && task.supported).toBe(true);
    expect(task.contentStatus).toBe('syllable_bank');
    expect(acornTask && acornTask.supported).toBe(true);
    expect(acornTask.audioUnits.some((u) => u.bankSource === 'phonemes')).toBe(true);

    // Minimal valid WAV for embedded whole-word speech assets
    const wavBytes = Buffer.alloc(204);
    wavBytes.write('RIFF', 0); wavBytes.writeUInt32LE(196, 4); wavBytes.write('WAVEfmt ', 8);
    wavBytes.writeUInt32LE(16, 16); wavBytes.writeUInt16LE(1, 20); wavBytes.writeUInt16LE(1, 22);
    wavBytes.writeUInt32LE(8000, 24); wavBytes.writeUInt32LE(16000, 28); wavBytes.writeUInt16LE(2, 32); wavBytes.writeUInt16LE(16, 34);
    wavBytes.write('data', 36); wavBytes.writeUInt32LE(160, 40);
    const wavClip = { mime: 'audio/wav', base64: wavBytes.toString('base64') };

    const lesson = {
      type: 'word-sounds',
      id: 'syl-bank-readiness',
      isProbeMode: true,
      lessonPlanSequence: ['syllable_blending'],
      sessionConfig: { wordSoundsLanguage: 'en' },
      data: [{
        word: 'elevator',
        activityItems: {
          syllable_blending: { ...task, options: ['elevator', 'sunshine'], answer: 'elevator' },
        },
        _ttsAssets: { elevator: wavClip, sunshine: wavClip, acorn: wavClip },
      }, {
        word: 'acorn',
        activityItems: {
          syllable_blending: { ...acornTask, options: ['acorn', 'sunshine'], answer: 'acorn' },
        },
      }],
    };

    const audioFactory = () => {
      const a = {
        readyState: 2, duration: 0.2, canPlayType: () => 'probably', pause() {},
        removeAttribute() { a.src = ''; },
        load() { if (a.src) queueMicrotask(() => a.oncanplay?.()); },
        play() { throw new Error('readiness must not play audio'); },
      };
      return a;
    };

    for (const file of ['word_sounds_readiness_contract.js', 'view_word_sounds_preview_module.js']) {
      const staleV9 = { VERSION: 9, portable: (v) => v, inspect: () => ({ complete: true }) };
      const host = {
        React: { createElement() {}, Fragment: null },
        AlloModules: { WordSoundsReadiness: staleV9 },
        _CACHE_SYLLABLE_AUDIO_BANK: sylBank.clips,
        __ALLO_PHONEME_AUDIO_BANK: audioBank.phonemes,
        __ALLO_INSTRUCTION_AUDIO: audioBank.instructions,
      };
      // eslint-disable-next-line no-new-func
      new Function('window', 'globalThis', 'module', readFileSync(resolve(ROOT, file), 'utf8'))(host, { window: host }, { exports: {} });
      const api = host.AlloModules.WordSoundsReadiness;
      expect(api).not.toBe(staleV9);
      expect(api.VERSION).toBe(10);

      const req = api.requirements(lesson);
      expect(req.contentIssues).toEqual([]);
      const ids = req.entries.map((e) => e.id);
      // Must NOT register internal syl:* keys as speech clips
      expect(ids.some((id) => id.startsWith('speech:syl:'))).toBe(false);
      expect(ids).toEqual(expect.arrayContaining(['syllable:e_l', 'syllable:v_ay', 'syllable:t_er', 'phoneme:ay', 'syllable:k_or_n', 'instruction:inst_syllable_blending']));

      const inspected = api.inspect(lesson);
      expect(inspected.missing).toBe(0);
      expect(inspected.missingLabels).toEqual([]);

      const checked = await api.check(lesson, { audioFactory });
      expect(checked.missing).toBe(0);
      for (const unit of [...task.audioUnits, ...acornTask.audioUnits]) {
        const expectedId = (unit.bankSource === 'phonemes' ? 'phoneme:' : 'syllable:') + unit.sylKey;
        const clip = checked.clips.find((c) => c.id === expectedId);
        expect(clip, expectedId).toMatchObject({ source: 'app-audio-bank', status: 'device-only', locallyChecked: true });
      }
    }
  });

  it('exposes touch-accessible mouth cues and Aoede coach playback in Review Phoneme Bank', async () => {
    const React = require(resolve(ROOT, 'desktop/web-app/node_modules/react'));
    const { createRoot } = require(resolve(ROOT, 'desktop/web-app/node_modules/react-dom/client'));
    const act = React.act || require(resolve(ROOT, 'desktop/web-app/node_modules/react-dom/test-utils')).act;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;

    const prevReact = window.React;
    const prevAnchor = window.__alloAnchor;
    const prevMiscFlag = window.AlloModules && window.AlloModules.MiscComponentsModule;
    window.React = React;
    window.AlloModules = window.AlloModules || {};
    window.__alloAnchor = {
      getAnchor: (k) => (k === 'sh' ? { ipa: 'ʃ', graphemes: ['sh', 'ti'], keyWord: 'ship' } : { ipa: 'b', graphemes: ['b'], keyWord: 'bat' }),
      resolveTeachSoundEntry: (p) => {
        const row = teachLines.LINES[p];
        return row ? { label: p, say: row.say, key: row.key } : null;
      },
    };
    const stub = () => null;
    const miscSrc = readFileSync(resolve(ROOT, 'misc_components_module.js'), 'utf8');
    for (const m of miscSrc.matchAll(/createElement\(([A-Z][A-Za-z0-9]+)[,)]/g)) {
      if (!globalThis[m[1]] && !window[m[1]]) globalThis[m[1]] = stub;
    }
    delete window.AlloModules.MiscComponentsModule;
    // eslint-disable-next-line no-new-func
    new Function(miscSrc)();
    const Panel = window.WordSoundsReviewPanel;

    const taught = [];
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    try {
      await act(async () => {
        root.render(React.createElement(Panel, {
          preloadedWords: [{ word: 'ship', targetWord: 'ship', phonemes: ['sh', 'i', 'p'], ttsReady: true }],
          t: () => '',
          onClose: () => {},
          onStartActivity: () => {},
          onUpdateWord: () => {},
          onPlayAudio: async () => {},
          onTeachSound: (p) => taught.push(p),
          activitySequence: ['blending'],
        }));
      });
      // Expand first word row and open Phoneme Bank
      const wordSpan = [...container.querySelectorAll('span')].find((s) => s.textContent === 'ship');
      await act(async () => wordSpan.click());
      const addBtn = container.querySelector('[data-help-key="word_sounds_review_phoneme_bank"]');
      await act(async () => addBtn.click());

      // Even single-spelling sound (/b/) now exposes details expander + mouth cue + Say the sound button
      const bExpander = container.querySelector('button[aria-label="Show spellings for /b/"]');
      expect(bExpander).not.toBeNull();
      await act(async () => bExpander.click());
      const bTip = container.querySelector('[data-ws-bank-teach-tip="b"]');
      expect(bTip && bTip.textContent).toBe(teachLines.LINES.b.say);
      const bTeachBtn = container.querySelector('[data-ws-bank-teach="b"]');
      expect(bTeachBtn).not.toBeNull();
      await act(async () => bTeachBtn.click());
      expect(taught).toEqual(['b']);

      // Re-render without onTeachSound (non-English gating): coach button hides cleanly
      await act(async () => {
        root.render(React.createElement(Panel, {
          preloadedWords: [{ word: 'ship', targetWord: 'ship', phonemes: ['sh', 'i', 'p'], ttsReady: true }],
          t: () => '',
          onClose: () => {},
          onStartActivity: () => {},
          onUpdateWord: () => {},
          onPlayAudio: async () => {},
          activitySequence: ['blending'],
        }));
      });
      expect(container.querySelector('[data-ws-bank-teach="b"]')).toBeNull();
    } finally {
      act(() => root.unmount());
      container.remove();
      window.React = prevReact;
      window.__alloAnchor = prevAnchor;
      if (prevMiscFlag !== undefined) window.AlloModules.MiscComponentsModule = prevMiscFlag;
    }
  });
});

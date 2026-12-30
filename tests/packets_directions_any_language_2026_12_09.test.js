// 2026-12-09: the import tool takes spoken directions in any listed language (--mode=directions --lang=<code>),
// not only Brazilian Portuguese. Spanish is the second: its 48 lines live in the Canvas recording app
// dev-tools/es_directions_canvas.jsx, AI-drafted and awaiting a Spanish speaker's review. What this file holds:
// --mode=directions-pt-br writes the same bank, byte for byte, as the tool did before; the Spanish lines are the
// Portuguese set line for line; and a Spanish export becomes a bank of its own that the maker and builder can use
// the same way as the Portuguese one. No network, no real recording: the clips are made-up tones.
// INGEST_UNDER_TEST=<file> runs these checks against another copy of the import tool (e.g. the one from before).
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8');
const UNDER_TEST = process.env.INGEST_UNDER_TEST ? path.resolve(process.env.INGEST_UNDER_TEST) : path.join(ROOT, 'dev-tools/ingest_gemini_audio_export.cjs');
const ingest = require(UNDER_TEST);
// The lines themselves are read through the repo's own tool, so a check run against another copy still has them.
const repoIngest = require('../dev-tools/ingest_gemini_audio_export.cjs');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const teachLines = require('../packets_sound_teach_lines_en.js');
const HAS_FFMPEG = tool.ffmpegOnPath();

// The import tool as it was before this change (the commit that brought in the Portuguese bank). INGEST_REFERENCE
// may name a saved copy instead. Without either (a shallow clone), the byte-for-byte check is skipped.
const REFERENCE_COMMIT = 'fec534c0da';
const referenceSource = (() => {
  if (process.env.INGEST_REFERENCE) return fs.readFileSync(process.env.INGEST_REFERENCE, 'utf8');
  try {
    return execFileSync('git', ['show', REFERENCE_COMMIT + ':dev-tools/ingest_gemini_audio_export.cjs'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (_) {
    return null;
  }
})();

// A throwaway copy of the repo, cut down to what the import tool reads for directions, with the given tool in it.
const NEEDS = ['Phoneme app.txt', 'packets_sound_teach_lines_en.js', 'dev-tools/pt_br_directions_canvas.jsx', 'dev-tools/es_directions_canvas.jsx'];
const stage = (toolSource) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-dir-lang-'));
  fs.mkdirSync(path.join(root, 'dev-tools'));
  NEEDS.forEach((rel) => { if (fs.existsSync(path.join(ROOT, rel))) fs.copyFileSync(path.join(ROOT, rel), path.join(root, rel)); });
  fs.writeFileSync(path.join(root, 'dev-tools/ingest_gemini_audio_export.cjs'), toolSource);
  return root;
};
const run = (root, args) => {
  try {
    return { code: 0, out: execFileSync('node', [path.join(root, 'dev-tools/ingest_gemini_audio_export.cjs')].concat(args), { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) };
  } catch (error) {
    return { code: error.status, out: String(error.stdout) + String(error.stderr) };
  }
};

// A tiny WAV (24 kHz mono PCM16): a short tone between two silences, as base64.
const wav = (ms, hz) => {
  const rate = 24000, lead = Math.floor(rate * 0.05), n = Math.floor(rate * ms / 1000), pcm = Buffer.alloc((lead * 2 + n) * 2);
  for (let i = 0; i < n; i++) pcm.writeInt16LE(Math.round(Math.sin(2 * Math.PI * hz * i / rate) * 6000 * Math.min(1, i / 200, (n - i) / 200)), (lead + i) * 2);
  const head = Buffer.alloc(44);
  head.write('RIFF', 0, 'ascii'); head.writeUInt32LE(36 + pcm.length, 4); head.write('WAVE', 8, 'ascii');
  head.write('fmt ', 12, 'ascii'); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34);
  head.write('data', 36, 'ascii'); head.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([head, pcm]).toString('base64');
};
// An export shaped as the Canvas apps write it: { key: { base64, sampleRate, text, category, ... } }.
const exportOf = (rows, opts = {}) => {
  const out = {};
  rows.forEach((row, i) => { out[row.key] = { base64: wav(220 + i * 40, 220 + i * 30), sampleRate: 24000, text: opts.staleKey === row.key ? 'otras palabras' : row.text, category: row.category, voice: 'Aoede' }; });
  return out;
};

const ES = () => repoIngest.loadDirectionsPreset('es');
const PT = () => repoIngest.loadPtBrDirectionsPreset();
const nameOf = (key) => key.slice(indexOfOrThrow(key, ':') + 1);
const canvasLines = (rel) => {
  const m = read(rel).match(/\nconst INITIAL_LINES = (\[[\s\S]*?\n\]);/);
  return require('node:vm').runInNewContext('(' + m[1] + ')', Object.create(null));
};

describe('the Spanish lines (dev-tools/es_directions_canvas.jsx)', () => {
  it('the import tool reads 48 Spanish lines, each with an _es key, and the same Portuguese lines as before', () => {
    const es = ingest.loadDirectionsPreset('es');
    expect(es.length).toBe(48);
    expect(new Set(es.map((row) => row.key)).size).toBe(48);
    const sections = ingest.directionLanguage('es').sections;
    expect(sections).toEqual({ instructions_es: 'instructions', isolation_es: 'isolation', teach_lines_es: 'teach' });
    es.forEach((row) => {
      expect([row.key, /^(instructions|isolation|teach)_es:[A-Za-z0-9_]+$/.test(row.key)]).toEqual([row.key, true]);
      expect([row.key, sections[row.category]]).toEqual([row.key, expect.any(String)]);
      expect([row.key, String(row.text).trim().length > 1]).toEqual([row.key, true]);
    });
    // The Portuguese preset is still read from the Phoneme app, unchanged, under both names.
    expect(ingest.loadDirectionsPreset('pt-br')).toEqual(ingest.loadPtBrDirectionsPreset());
    expect(ingest.PT_BR_SECTIONS).toEqual({ instructions_pt_br: 'instructions', isolation_pt_br: 'isolation', teach_lines_pt_br: 'teach' });
    expect(ingest.PT_BR_BANK_FILE).toBe('audio_bank_directions_pt_br.json');
  });

  it('every Portuguese line has its Spanish twin and no more: same name, same section, same English line', () => {
    const twin = (key) => key.replace(/_pt_br:/, '_es:');
    const pt = PT(), es = ES();
    expect(es.map((row) => row.key).sort()).toEqual(pt.map((row) => twin(row.key)).sort());
    const ptSections = repoIngest.PT_BR_SECTIONS, esSections = repoIngest.directionLanguage('es').sections;
    pt.forEach((row) => {
      const other = es.find((r) => r.key === twin(row.key));
      expect([row.key, esSections[other.category]]).toEqual([row.key, ptSections[row.category]]);
    });
    // The English column of the two Canvas apps is the same, line for line, and so is which lines join another clip.
    const ptCanvas = canvasLines('dev-tools/pt_br_directions_canvas.jsx'), esCanvas = canvasLines('dev-tools/es_directions_canvas.jsx');
    expect(esCanvas.map((row) => [nameOf(row.key), row.group, row.english, row.joins])).toEqual(ptCanvas.map((row) => [nameOf(row.key), row.group, row.english, row.joins]));
    // Each teaching line is named after a teaching frame line, so the builder finds it.
    const taught = es.filter((row) => row.category === 'teach_lines_es').map((row) => repoIngest.directionBankKey('teach', nameOf(row.key)));
    expect(taught.sort()).toEqual(Object.keys(teachLines.FRAME).sort());
  });

  it('a line said before another clip ends open, and the text is Spanish, not left-over Portuguese', () => {
    const esCanvas = canvasLines('dev-tools/es_directions_canvas.jsx');
    esCanvas.forEach((row) => {
      if (row.joins) expect([row.key, /[.!?]$/.test(row.text)]).toEqual([row.key, false]);
      else expect([row.key, /[.!?]$/.test(row.text)]).toEqual([row.key, true]);
      expect([row.key, /[ãõç]|você|palavra|\bsom\b/i.test(row.text)]).toEqual([row.key, false]);
      expect([row.key, /Spanish/.test(row.hint)]).toEqual([row.key, true]);
    });
  });

  it('the Canvas app says it is AI-drafted and awaiting review, keeps Aoede, and keeps its clips apart from the Portuguese app', () => {
    const app = read('dev-tools/es_directions_canvas.jsx');
    expect(app).toMatch(/AI-DRAFTED, AWAITING REVIEW/);
    expect(app).toContain('--mode=directions --lang=es');
    expect(app).toContain("const [voice, setVoice] = useState('Aoede');");
    expect(app).toContain("const DB_NAME = 'alloflow_es_tts_studio_v1';");
    expect(read('dev-tools/pt_br_directions_canvas.jsx')).toContain("const DB_NAME = 'alloflow_pt_br_tts_studio_v1';");
    expect(app).not.toMatch(/pt_br|pt-BR|Portugu|Brazil/);
    // The sample lines are real lines.
    const keys = canvasLines('dev-tools/es_directions_canvas.jsx').map((row) => row.key);
    const sample = JSON.parse(app.match(/const SAMPLE_TEST_KEYS = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
    expect(sample.length).toBe(5);
    sample.forEach((key) => expect(keys).toContain(key));
  });

  it('the lines a reviewer reads in the draft document are the lines that get recorded', () => {
    const doc = read('docs/packets-word-sounds-directions-es-draft.md');
    expect(doc).toMatch(/AI-drafted/);
    expect(doc).toMatch(/[Nn]ot (yet )?(been )?(reviewed|checked) by a Spanish speaker/);
    const rows = [...doc.matchAll(/\{ "key": "([^"]+)", "category": "([^"]+)", "text": "([^"]+)"/g)].map((m) => m[1] + ' | ' + m[2] + ' | ' + m[3]);
    expect(rows.length).toBe(48);
    expect(rows.sort()).toEqual(ES().map((row) => row.key + ' | ' + row.category + ' | ' + row.text).sort());
  });

  it('a language the tool does not know is refused by name', () => {
    expect(() => ingest.directionLanguage('xx')).toThrow(/No direction language "xx"/);
    expect(ingest.directionLanguage('pt_br')).toBe(ingest.DIRECTION_LANGUAGES['pt-br']);
    expect([ingest.directionLanguage('es').bankFile, ingest.directionLanguage('es').language]).toEqual(['audio_bank_directions_es.json', 'es-419']);
  });
});

describe.skipIf(!HAS_FFMPEG)('the import tool, run on a made-up export (dev-tools/ingest_gemini_audio_export.cjs)', () => {
  it.skipIf(!referenceSource)('--mode=directions-pt-br writes the same bank, byte for byte, and says the same, as the tool did before', () => {
    const before = stage(referenceSource), now = stage(fs.readFileSync(UNDER_TEST, 'utf8'));
    try {
      const pt = PT();
      const pick = (...keys) => keys.map((k) => pt.find((r) => r.key === k));
      const first = exportOf(pick('instructions_pt_br:inst_blending', 'isolation_pt_br:1st', 'teach_pt_br:say_with_me', 'instructions_pt_br:as_in'), { staleKey: 'instructions_pt_br:as_in' });
      first['instructions:as_in'] = { base64: wav(300, 300), sampleRate: 24000, text: 'as in' };
      // A second export on top of the first: lines it lacks are kept from the bank already there.
      const second = exportOf(pick('teach_pt_br:picked', 'isolation_pt_br:last'));
      const results = [before, now].map((root) => {
        fs.writeFileSync(path.join(root, 'first.json'), JSON.stringify(first));
        fs.writeFileSync(path.join(root, 'second.json'), JSON.stringify(second));
        const out = path.join(root, 'bank.json');
        const a = run(root, ['--mode=directions-pt-br', '--input=' + path.join(root, 'first.json'), '--out=' + out, '--voice=Aoede']);
        const bankA = fs.readFileSync(out, 'utf8');
        const b = run(root, ['--mode=directions-pt-br', '--input=' + path.join(root, 'second.json'), '--out=' + out, '--exclude=isolation_pt_br:1st']);
        const bankB = fs.readFileSync(out, 'utf8');
        const said = (r) => [r.code, r.out.split(root).join('<root>')];
        return { a: said(a), b: said(b), bankA, bankB };
      });
      expect(results[0].a[0]).toBe(0);
      expect(results[0].b[0]).toBe(0);
      expect(results[1].a).toEqual(results[0].a);
      expect(results[1].b).toEqual(results[0].b);
      expect(results[1].bankA === results[0].bankA).toBe(true);
      expect(results[1].bankB === results[0].bankB).toBe(true);
      const bank = JSON.parse(results[1].bankB);
      expect([bank._meta.language, bank._meta.voice, bank._meta.clipCount, bank._meta.sourcePreset]).toEqual(['pt-BR', 'Aoede', 4, 'Phoneme app.txt ALLOFLOW_PT_BR_DIRECTIONS_PRESET']);
    } finally {
      fs.rmSync(before, { recursive: true, force: true });
      fs.rmSync(now, { recursive: true, force: true });
    }
  }, 120000);

  it('--mode=directions --lang=es writes a Spanish bank of its own, shaped like the Portuguese one', () => {
    const root = stage(fs.readFileSync(UNDER_TEST, 'utf8'));
    try {
      const es = ES();
      const pick = (...keys) => keys.map((k) => es.find((r) => r.key === k));
      const rows = pick('instructions_es:inst_blending', 'isolation_es:1st', 'teach_es:say_with_me', 'instructions_es:fb_nice');
      const exported = exportOf(rows, { staleKey: 'instructions_es:fb_nice' });
      // A Portuguese clip in a Spanish export is not taken for a Spanish one.
      exported['instructions_pt_br:inst_blending'] = { base64: wav(300, 300), sampleRate: 24000, text: 'Junte estes sons!' };
      const input = path.join(root, 'export.json'), out = path.join(root, 'bank_es.json');
      fs.writeFileSync(input, JSON.stringify(exported));

      const dry = run(root, ['--mode=directions', '--lang=es', '--input=' + input, '--out=' + out, '--dry-run']);
      expect(dry.code).toBe(0);
      expect(fs.existsSync(out)).toBe(false);

      const made = run(root, ['--mode=directions', '--lang=es', '--input=' + input, '--out=' + out, '--voice=Aoede']);
      expect(made.code).toBe(0);
      expect(made.out).toContain('Spanish directions: 3/48 lines have a clip');
      expect(made.out).toMatch(/LEFT OUT, recorded from different words[^\n]*instructions_es:fb_nice/);
      expect(made.out).toMatch(/Ignored, not a Spanish direction line: instructions_pt_br:inst_blending/);
      expect(made.out).toContain('a Spanish speaker has to hear the clips first');
      const text = fs.readFileSync(out, 'utf8');
      const bank = JSON.parse(text);
      expect(Object.keys(bank)).toEqual(['_meta', 'texts', 'instructions', 'isolation', 'teach', 'teachEnglish']);
      expect([bank._meta.language, bank._meta.voice, bank._meta.humanReviewed, bank._meta.clipCount, bank._meta.lineCount, bank._meta.format])
        .toEqual(['es-419', 'Aoede', false, 3, 48, 'audio/mpeg']);
      expect(bank._meta.sourcePreset).toBe('dev-tools/es_directions_canvas.jsx INITIAL_LINES');
      expect(bank._meta.missing.length).toBe(45);
      expect(Object.keys(bank.instructions)).toEqual(['inst_blending']);
      expect(Object.keys(bank.isolation)).toEqual(['1st']);
      expect(Object.keys(bank.teach)).toEqual(['sayWithMe']);
      expect(bank.teachEnglish).toEqual(teachLines.FRAME);
      expect(bank.texts.instructions.inst_blending).toBe(rows[0].text);
      expect(Object.keys(bank.texts.instructions).length + Object.keys(bank.texts.isolation).length + Object.keys(bank.texts.teach).length).toBe(48);
      [bank.instructions.inst_blending, bank.isolation['1st'], bank.teach.sayWithMe].forEach((uri) => expect(uri).toMatch(/^data:audio\/mpeg;base64,/));
      // What the maker page asks of a bank before listing it (tests/packets_spoken_directions_language_2026_12_07.test.js):
      // its language starts with the home-language code, and an unreviewed bank is listed as reviewed: false.
      expect(bank._meta.language.toLowerCase().indexOf('es')).toBe(0);
      expect(bank._meta.humanReviewed === true).toBe(false);

      // --mode=directions-es is the same thing.
      const out2 = path.join(root, 'bank_es2.json');
      expect(run(root, ['--mode=directions-es', '--input=' + input, '--out=' + out2, '--voice=Aoede']).code).toBe(0);
      expect(fs.readFileSync(out2, 'utf8') === text).toBe(true);

      // Refused: no language, an unknown language, and an export with no Spanish line in it. No file is written.
      const out3 = path.join(root, 'bank_es3.json');
      const noLang = run(root, ['--mode=directions', '--input=' + input, '--out=' + out3]);
      expect(noLang.code).not.toBe(0);
      expect(noLang.out).toMatch(/needs --lang=/);
      const unknown = run(root, ['--mode=directions', '--lang=xx', '--input=' + input, '--out=' + out3]);
      expect(unknown.code).not.toBe(0);
      expect(unknown.out).toMatch(/No direction language "xx"/);
      const ptOnly = path.join(root, 'pt_only.json');
      fs.writeFileSync(ptOnly, JSON.stringify({ 'instructions_pt_br:inst_blending': exported['instructions_pt_br:inst_blending'] }));
      const refused = run(root, ['--mode=directions', '--lang=es', '--input=' + ptOnly, '--out=' + out3]);
      expect(refused.code).not.toBe(0);
      expect(refused.out).toContain('No Spanish direction clip in this export');
      expect(fs.existsSync(out3)).toBe(false);
      // Nothing was written into the Portuguese bank's name or any English bank in the staged copy.
      expect(fs.readdirSync(root).filter((f) => /^audio_bank/.test(f))).toEqual([]);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  }, 120000);

  it('the builder uses a Spanish bank exactly as it uses the Portuguese one', async () => {
    const root = stage(fs.readFileSync(UNDER_TEST, 'utf8'));
    try {
      const es = ES();
      const rows = ['instructions_es:inst_blending', 'instructions_es:which_word_did_you_hear', 'isolation_es:1st', 'teach_es:say_with_me'].map((k) => es.find((r) => r.key === k));
      const input = path.join(root, 'export.json'), out = path.join(root, 'bank_es.json');
      fs.writeFileSync(input, JSON.stringify(exportOf(rows)));
      expect(run(root, ['--mode=directions', '--lang=es', '--input=' + input, '--out=' + out, '--voice=Aoede']).code).toBe(0);
      const bank = JSON.parse(fs.readFileSync(out, 'utf8'));
      const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
      const BANKS = tool.loadBanks({ shards: false });
      // The same stand-in converters as tests/packets_spoken_directions_language_2026_12_07.test.js.
      const sha = (text) => crypto.createHash('sha256').update(text).digest('hex');
      const toWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(sha(uri))]).toString('base64');
      const toMp3 = async (uri) => 'data:audio/mpeg;base64,' + Buffer.from('mp3 of ' + sha(uri)).toString('base64');
      const speak = async (word) => 'data:audio/webm;base64,' + Buffer.from('spoken ' + word).toString('base64');
      const make = (directions) => builder.buildPacket({ seed: 1, createdAt: '2026-12-09', core, dictionary, banks: directions ? Object.assign({}, BANKS, { directions }) : BANKS,
        loader, wordlist, toWav, toMp3, speak, showLetters: true, words: ['ship', 'cat', 'sun', 'map'], activities: ['blending', 'isolation'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
      const clipsOf = (built) => { const o = {}; built.manifest.audio.list.forEach((e) => { o[e.kind + '|' + e.key] = built.lesson.audio[e.id]; }); return o; };
      const en = clipsOf(await make(null)), sp = clipsOf(await make(bank));
      expect(Object.keys(sp)).toEqual(Object.keys(en));
      expect(sp['instruction|inst_blending']).toBe(bank.instructions.inst_blending);
      expect(sp['instruction|which_word_did_you_hear']).toBe(bank.instructions.which_word_did_you_hear);
      expect(sp['position question|1st']).toBe(bank.isolation['1st']);
      expect(sp['teaching line|' + teachLines.FRAME.sayWithMe]).toBe(bank.teach.sayWithMe);
      // A line with no Spanish clip yet is said in English.
      expect(sp['instruction|fb_try_again_listen']).toBe(en['instruction|fb_try_again_listen']);
      expect(sp['teaching line|' + teachLines.FRAME.listen]).toBe(en['teaching line|' + teachLines.FRAME.listen]);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  }, 240000);
});

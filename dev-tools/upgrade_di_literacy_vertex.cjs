#!/usr/bin/env node
'use strict';
// Upgrades all remaining legacy (non-Gemini-3.8-Flash-Kore) Direct Instruction audio clips
// in audio_bank_di_teach.json (words + directions/sentences/stories/passages across chain,
// spelling, vocab, morphology, word_problem, sentence, fluency, and math) to Vertex AI
// Gemini 3.8 Flash TTS (voice Kore) using the shared v5 atomic cache & pacing lock,
// encodes crisp 32 kbps mono 24 kHz loudnorm MP3s, rebuilds packets_di_audio_bank.js +
// packets_di_audio_shards/*.js via dev-tools/build_di_audio_bank.cjs, and mirrors deliverables.
//
// Security: reads credentials strictly at runtime via GOOGLE_APPLICATION_CREDENTIALS or
// ~/.alloflow/vertex-sa.json; never embeds or logs keys, emails, project IDs, or user paths.
//
// Usage:
//   node dev-tools/upgrade_di_literacy_vertex.cjs --plan
//   node dev-tools/upgrade_di_literacy_vertex.cjs --check
//   node dev-tools/upgrade_di_literacy_vertex.cjs --concurrency=3
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const BANK_PATH = path.join(ROOT, 'audio_bank_di_teach.json');
const MODEL = 'gemini-3.8-flash-tts';
const VOICE = 'Kore';
const STYLE_BY_KIND = {
  word: 'Speak this single English vocabulary or phonics word clearly, naturally, and calmly for a K-12 student, with crisp final consonants and no extra words.',
  direction: 'Read in a warm, clear, calm K-12 classroom teacher voice with crisp pronunciation and natural instructional phrasing.',
  sentence: 'Read this classroom example sentence in a warm, clear, calm K-12 teacher voice at a natural steady pace.',
  story: 'Read this short math story problem clearly and warmly for an elementary student, pausing naturally at punctuation.',
  passage: 'Read this short reading fluency passage smoothly, warmly, and expressively at a steady K-5 instructional pace.',
};
const STATE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache');
const DEFAULT_CONCURRENCY = 3;

function resolveVertexPipeline() {
  const candidates = [
    process.env.ALLOFLOW_VERTEX_TTS_ROOT ? path.join(process.env.ALLOFLOW_VERTEX_TTS_ROOT, 'dev-tools', 'run_gemini_tts_pipeline.cjs') : '',
    path.join(ROOT, 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
    path.join(os.homedir(), 'OneDrive', 'Desktop', 'UDL-Tool-Updated', 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
    path.join(os.homedir(), 'Desktop', 'UDL-Tool-Updated', 'dev-tools', 'run_gemini_tts_pipeline.cjs'),
  ].filter(Boolean);
  for (const c of candidates) if (fs.existsSync(c)) return require(c);
  throw new Error('Could not locate dev-tools/run_gemini_tts_pipeline.cjs.');
}

function collectLegacyItems(bank, force) {
  const out = [];
  const meta = bank.metadata || {};
  for (const [id, m] of Object.entries(meta)) {
    if (!m || !m.text) continue;
    const isWord = m.kind === 'word';
    const wordKey = String(m.text).toLowerCase();
    const uri = isWord ? (bank.words && bank.words[wordKey]) : (bank.directions && bank.directions[id]);
    const alreadyGemini = typeof uri === 'string' && uri.startsWith('data:audio/mpeg;base64,') && String(m.voice || '').includes(MODEL);
    if (!force && alreadyGemini) continue;
    out.push({
      id,
      kind: m.kind || 'direction',
      isWord,
      wordKey,
      text: String(m.text),
      spoken: String(m.spoken || m.text),
      style: STYLE_BY_KIND[m.kind] || STYLE_BY_KIND.direction,
    });
  }
  return out;
}

async function synthRetry(pipeline, item, tmpDir) {
  let lastErr = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const textToSpeak = attempt >= 4 && item.isWord ? `${item.spoken}.` : item.spoken;
      return await pipeline.ensureSentenceClip({
        text: textToSpeak,
        language: 'en',
        structural: false,
        model: MODEL,
        voice: VOICE,
        style: item.style,
        stateDir: STATE_DIR,
        provider: 'vertex',
        tmpDir,
      });
    } catch (err) {
      lastErr = err;
      const msg = String((err && err.message) || err || '');
      if (!/terminated|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|fetch failed|429|500|502|503|504|aborted|empty|SAFETY/i.test(msg) || attempt >= 5) throw err;
      const waitMs = Math.min(30000, Math.round(1500 * Math.pow(2, attempt - 1) + Math.random() * 800));
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastErr;
}

async function main() {
  const args = process.argv.slice(2);
  const planOnly = args.includes('--plan');
  const checkOnly = args.includes('--check');
  const force = args.includes('--force');
  const concArg = args.find((a) => a.startsWith('--concurrency='));
  const concurrency = Math.max(1, Math.min(6, Math.floor(Number(concArg ? concArg.slice('--concurrency='.length) : DEFAULT_CONCURRENCY)) || DEFAULT_CONCURRENCY));

  const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
  const totalMeta = Object.keys(bank.metadata || {}).length;
  const todo = collectLegacyItems(bank, force);

  if (planOnly) {
    const byKind = todo.reduce((acc, it) => { acc[it.kind] = (acc[it.kind] || 0) + 1; return acc; }, {});
    console.log(`DI Audio Gemini Plan: ${todo.length} legacy / ${totalMeta} total metadata entries (${totalMeta - todo.length} already ${MODEL})`, byKind);
    return;
  }
  if (checkOnly) {
    if (todo.length > 0) {
      console.error(`[FAIL] DI audio bank still has ${todo.length}/${totalMeta} non-${MODEL} entries.`);
      process.exit(1);
    }
    console.log(`[PASS] DI audio bank 100% Vertex ${MODEL} (${VOICE}): ${totalMeta}/${totalMeta} entries verified.`);
    return;
  }
  if (!todo.length) {
    console.log(`All ${totalMeta} DI audio bank entries are already ${MODEL} (${VOICE}).`);
    return;
  }

  const pipeline = resolveVertexPipeline();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'di-lit-tts-'));
  const merge = { kind: 'alloflow-di-audio-bank', version: 1, words: {}, directions: {}, metadata: {} };
  let cursor = 0;
  let done = 0;
  let cacheHits = 0;
  const t0 = Date.now();

  try {
    console.log(`Vertex AI Gemini DI Literacy Upgrade: ${todo.length} to synthesize / ${totalMeta} total (model=${MODEL}, voice=${VOICE}, concurrency=${concurrency})`);
    async function worker() {
      while (cursor < todo.length) {
        const item = todo[cursor++];
        const res = await synthRetry(pipeline, item, tmpDir);
        if (res.cached) cacheHits++;
        const safeId = item.id.replace(/[^a-z0-9_-]/gi, '_');
        const inWav = path.join(tmpDir, safeId + '.wav');
        const outMp3 = path.join(tmpDir, safeId + '.mp3');
        fs.mkdirSync(tmpDir, { recursive: true });
        fs.writeFileSync(inWav, res.buf);
        execFileSync('ffmpeg', [
          '-y', '-loglevel', 'error', '-i', inWav,
          '-af', 'silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,loudnorm=I=-16:TP=-1.5:LRA=11',
          '-ac', '1', '-ar', '24000', '-b:a', '32k', outMp3,
        ]);
        const uri = 'data:audio/mpeg;base64,' + fs.readFileSync(outMp3).toString('base64');
        if (item.isWord) merge.words[item.wordKey] = uri;
        else merge.directions[item.id] = uri;
        merge.metadata[item.id] = {
          kind: item.kind,
          text: item.text,
          spoken: item.spoken,
          voice: `Vertex AI ${MODEL} (${VOICE})`,
        };
        done++;
        if (done === 1 || done % 15 === 0 || done === todo.length) {
          const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
          console.log(`  [${done}/${todo.length}] ${item.id} (${item.kind}, cacheHits=${cacheHits}, ${elapsed}s)`);
        }
      }
    }
    const workers = [];
    for (let i = 0; i < Math.min(concurrency, todo.length); i++) workers.push(worker());
    await Promise.all(workers);

    const mergePath = path.join(tmpDir, 'di_literacy_merge.json');
    fs.writeFileSync(mergePath, JSON.stringify(merge), 'utf8');
    execFileSync(process.execPath, [path.join(ROOT, 'dev-tools/build_di_audio_bank.cjs'), mergePath], { stdio: 'inherit' });

    const shardFiles = fs.readdirSync(path.join(ROOT, 'packets_di_audio_shards'))
      .filter((f) => f.endsWith('.js'))
      .map((f) => 'packets_di_audio_shards/' + f);
    execFileSync(process.execPath, [path.join(ROOT, 'dev-tools/mirror_deliverables.cjs'), 'packets_di_audio_bank.js', ...shardFiles], { stdio: 'inherit' });
    console.log(`Done: upgraded ${done} DI clips to Vertex AI ${MODEL} (${VOICE}) and mirrored ${shardFiles.length + 1} files.`);
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err && err.stack ? err.stack : String(err));
    process.exitCode = 1;
  });
}

module.exports = { collectLegacyItems, MODEL, VOICE };

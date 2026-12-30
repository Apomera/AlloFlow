#!/usr/bin/env node
'use strict';
// Synthesizes the 34 fixed teacher prompts across all 6 Visual Math Direct Instruction Studios
// (Area Model, Balance Scale, Fraction Comparison, Number Line, Place Value, Clocks & Time)
// using AlloFlow's Vertex AI Gemini 3.8 Flash TTS (voice Kore) + shared v5 atomic clip cache,
// then merges them into audio_bank_di_teach.json + packets_di_audio_bank.js + packets_di_audio_shards/math.js
// via dev-tools/build_di_audio_bank.cjs.
// Public non-FERPA classroom instruction strings ONLY (containsStudentRecords: false).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');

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

const MODEL = 'gemini-3.8-flash-tts';
const VOICE = 'Kore';
const STYLE = 'Read in a warm, clear, calm K-12 math teacher voice with crisp pronunciation and natural instructional phrasing.';
const STATE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache');
const CONCURRENCY = 3;

// Every prompt's `text` matches the exact DOM textContent set in the 6 Visual Math DI studios
// (so packets_di_audio_refresher.js matches it automatically via normLookup).
// Optional `spoken` cleans up math symbols (+, −, <, =, >, :00, 1/2, (V)) for natural pronunciation.
const MATH_DI_PROMPTS = [
  // Area Model Teach Studio (packets_area_model_teach_studio.js)
  {
    id: 'di_math_am_s1',
    text: 'Ask students how each factor breaks into tens/hundreds and ones, and how many boxes the area model will need.',
    spoken: 'Ask students how each factor breaks into tens, hundreds, and ones, and how many boxes the area model will need.',
  },
  {
    id: 'di_math_am_s2a',
    text: 'Check every box’s partial product together before summing.',
  },
  {
    id: 'di_math_am_s2b',
    text: 'Compute each box’s product aloud, then press "Show partial products (V)".',
    spoken: 'Compute each box’s product aloud, then press Show partial products.',
  },
  {
    id: 'di_math_am_s3a',
    text: 'Total product revealed. Mark Got it or Not yet.',
  },
  {
    id: 'di_math_am_s3b',
    text: 'Students add all partial products on boards and check trailing zeros.',
  },
  {
    id: 'di_math_am_fix',
    text: 'Point to every box in the area model and verify each partial product before adding.',
  },

  // Balance Scale Equations Studio (packets_balance_teach_studio.js)
  {
    id: 'di_math_bs_s1',
    text: 'Inspect both balanced pans. Ask: What inverse move isolates x while keeping both pans level?',
  },
  {
    id: 'di_math_bs_s2',
    text: 'Trace the identical inverse move on BOTH pans so equality stays true.',
  },
  {
    id: 'di_math_bs_s3a',
    text: 'Solution and substitution check revealed. Mark Got it or Not yet.',
  },
  {
    id: 'di_math_bs_s3b',
    text: 'Students solve for x on boards and plug x back in to prove both sides match.',
  },
  {
    id: 'di_math_bs_fix',
    text: 'Check that the inverse move happened on BOTH sides, then verify by substitution.',
  },

  // Fraction Comparison Studio (packets_fraction_teach_studio.js)
  {
    id: 'di_math_fr_s1',
    text: 'I compare fractions of the same whole. I look at the size of one piece and how many pieces are shaded. What do you predict?',
  },
  {
    id: 'di_math_fr_s2',
    text: 'Point out that both bars represent the same 1 whole, and locate both fractions relative to 1/2 on the number line.',
    spoken: 'Point out that both bars represent the same one whole, and locate both fractions relative to one half on the number line.',
  },
  {
    id: 'di_math_fr_s3a',
    text: 'Symbol revealed. Mark Got it or Not yet.',
  },
  {
    id: 'di_math_fr_s3b',
    text: 'Students write <, =, or > on boards and explain their reasoning.',
    spoken: 'Students write less than, equals, or greater than on boards and explain their reasoning.',
  },
  {
    id: 'di_math_fr_fix',
    text: 'Trace both shaded equal-whole bars together from left to right.',
  },

  // Open Number Line & Integers Studio (packets_number_line_teach_studio.js)
  {
    id: 'di_math_nl_s1',
    text: 'Ask: Do we jump right (+) or left (−)? Will we cross a friendly ten, a whole number, or zero?',
    spoken: 'Ask: Do we jump right for plus, or left for minus? Will we cross a friendly ten, a whole number, or zero?',
  },
  {
    id: 'di_math_nl_s2',
    text: 'Trace every jump arc together — notice how jumping to the friendly ten, whole, or 0 makes the rest easy!',
    spoken: 'Trace every jump arc together. Notice how jumping to the friendly ten, whole, or zero makes the rest easy.',
  },
  {
    id: 'di_math_nl_s3a',
    text: 'Landing value revealed. Mark Got it or Not yet.',
  },
  {
    id: 'di_math_nl_s3b',
    text: 'Students write the landing number on boards and explain their jumps.',
  },
  {
    id: 'di_math_nl_fix',
    text: 'Point to the start dot, confirm direction, and step through each landmark jump together.',
  },

  // Place Value & Regrouping Studio (packets_place_value_teach_studio.js)
  {
    id: 'di_math_pv_s1',
    text: 'Read the expanded form aloud. Ask students: Do we need a 10-for-1 trade in the ones or tens place?',
    spoken: 'Read the expanded form aloud. Ask students: Do we need a ten-for-one trade in the ones or tens place?',
  },
  {
    id: 'di_math_pv_s2a',
    text: 'Trace the 10-for-1 trade together before solving.',
    spoken: 'Trace the ten-for-one trade together before solving.',
  },
  {
    id: 'di_math_pv_s2b',
    text: 'Inspect the starting Base-10 blocks, then press "Show 10-for-1 trade (V)" together.',
    spoken: 'Inspect the starting Base-ten blocks, then press Show ten-for-one trade together.',
  },
  {
    id: 'di_math_pv_s3a',
    text: 'Answer and regrouping proof revealed. Mark Got it or Not yet.',
  },
  {
    id: 'di_math_pv_s3b',
    text: 'Students solve on boards and explain any 10-for-1 trade.',
    spoken: 'Students solve on boards and explain any ten-for-one trade.',
  },
  {
    id: 'di_math_pv_fix',
    text: 'Walk through each place-value column starting with ones.',
  },

  // Clocks & Elapsed Time Studio (packets_time_teach_studio.js)
  {
    id: 'di_math_tm_s1a',
    text: 'Look at the shorter cobalt hour hand first. Ask: which hour zone is it inside?',
  },
  {
    id: 'di_math_tm_s1b',
    text: 'Estimate whether the answer crosses a new hour, then plan your jump to the friendly :00 hour.',
    spoken: "Estimate whether the answer crosses a new hour, then plan your jump to the friendly o'clock hour.",
  },
  {
    id: 'di_math_tm_s2a',
    text: 'Trace the shaded hour zone and skip-count by 5s around the crimson minute ring together.',
    spoken: 'Trace the shaded hour zone and skip-count by fives around the crimson minute ring together.',
  },
  {
    id: 'di_math_tm_s2b',
    text: 'Trace each Mountain (+1 hr), Hill (+5/+10m), and Rock (+1m) jump together along the open number line.',
    spoken: 'Trace each Mountain plus one hour, Hill plus five or ten minutes, and Rock plus one minute jump together along the open number line.',
  },
  {
    id: 'di_math_tm_s3a',
    text: 'Answer and visual proof revealed. Mark Got it or Not yet.',
  },
  {
    id: 'di_math_tm_s3b',
    text: 'Students write the exact time or duration on boards and explain how they checked the hour.',
  },
  {
    id: 'di_math_tm_fix',
    text: 'Walk through the hour zone or each friendly-hour jump together.',
  },
];

async function synthRetry(pipeline, spoken, id, tmpDir) {
  let lastErr = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      return await pipeline.ensureSentenceClip({
        text: spoken,
        language: 'en',
        structural: false,
        model: MODEL,
        voice: VOICE,
        style: STYLE,
        stateDir: STATE_DIR,
        provider: 'vertex',
        tmpDir,
      });
    } catch (err) {
      lastErr = err;
      const msg = String((err && err.message) || err || '');
      if (!/terminated|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|fetch failed|429|500|502|503|504|aborted/i.test(msg) || attempt >= 5) {
        throw err;
      }
      const waitMs = Math.min(30000, Math.round(1500 * Math.pow(2, attempt - 1) + Math.random() * 800));
      console.warn(`  [${id}] transient error (${attempt}/5): ${msg} — retrying in ${waitMs}ms`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastErr;
}

async function main() {
  const pipeline = resolveVertexPipeline();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-di-tts-'));
  const merge = { kind: 'alloflow-di-audio-bank', version: 1, words: {}, directions: {}, metadata: {} };
  let cursor = 0;
  let done = 0;
  let cacheHits = 0;

  try {
    console.log(`Vertex AI Gemini TTS Math DI Studio Recording (${MATH_DI_PROMPTS.length} prompts, voice ${VOICE}, concurrency ${CONCURRENCY})`);
    async function worker() {
      while (cursor < MATH_DI_PROMPTS.length) {
        const item = MATH_DI_PROMPTS[cursor++];
        const spoken = item.spoken || item.text;
        const res = await synthRetry(pipeline, spoken, item.id, tmpDir);
        if (res.cached) cacheHits++;
        const inWav = path.join(tmpDir, item.id + '.wav');
        const outMp3 = path.join(tmpDir, item.id + '.mp3');
        fs.writeFileSync(inWav, res.buf);
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', inWav, '-ac', '1', '-ar', '24000', '-b:a', '32k', outMp3]);
        const mp3B64 = fs.readFileSync(outMp3).toString('base64');
        merge.directions[item.id] = 'data:audio/mpeg;base64,' + mp3B64;
        merge.metadata[item.id] = {
          kind: 'direction',
          text: item.text,
          spoken,
          voice: `Vertex AI ${MODEL} (${VOICE})`,
        };
        done++;
        if (done === 1 || done % 10 === 0 || done === MATH_DI_PROMPTS.length) {
          console.log(`  [${done}/${MATH_DI_PROMPTS.length}] ${item.id} (cache hits: ${cacheHits})`);
        }
      }
    }
    const workers = [];
    for (let i = 0; i < CONCURRENCY; i++) workers.push(worker());
    await Promise.all(workers);

    const mergePath = path.join(tmpDir, 'math_di_merge.json');
    fs.writeFileSync(mergePath, JSON.stringify(merge), 'utf8');
    execFileSync(process.execPath, [path.join(ROOT, 'dev-tools/build_di_audio_bank.cjs'), mergePath], { stdio: 'inherit' });
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

if (require.main === module) {
  main().catch((err) => { console.error(err); process.exitCode = 1; });
}
module.exports = { MATH_DI_PROMPTS };

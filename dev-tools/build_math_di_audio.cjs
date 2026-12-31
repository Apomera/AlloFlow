#!/usr/bin/env node
'use strict';
// Synthesizes the fixed teacher prompts & Secondary preset cues across all 10 Visual Math Direct Instruction Studios
// (6 elementary + 4 secondary: Ratio, Coordinate Plane, Geometry, Data/Stats)
// using Vertex AI Gemini 3.8 Flash TTS (voice Kore) + shared v5 atomic clip cache,
// encodes at 32 kbps mono 24 kHz MP3, and merges into audio_bank_di_teach.json +
// packets_di_audio_bank.js + packets_di_audio_shards/math.js via dev-tools/build_di_audio_bank.cjs.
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
  { id: 'di_math_am_s1', text: 'Ask students how each factor breaks into tens/hundreds and ones, and how many boxes the area model will need.', spoken: 'Ask students how each factor breaks into tens, hundreds, and ones, and how many boxes the area model will need.' },
  { id: 'di_math_am_s2a', text: 'Check every box’s partial product together before summing.' },
  { id: 'di_math_am_s2b', text: 'Compute each box’s product aloud, then press "Show partial products (V)".', spoken: 'Compute each box’s product aloud, then press Show partial products.' },
  { id: 'di_math_am_s3a', text: 'Total product revealed. Mark Got it or Not yet.' },
  { id: 'di_math_am_s3b', text: 'Students add all partial products on boards and check trailing zeros.' },
  { id: 'di_math_am_fix', text: 'Point to every box in the area model and verify each partial product before adding.' },
  { id: 'di_math_bs_s1', text: 'Inspect both balanced pans. Ask: What inverse move isolates x while keeping both pans level?' },
  { id: 'di_math_bs_s2', text: 'Trace the identical inverse move on BOTH pans so equality stays true.' },
  { id: 'di_math_bs_s3a', text: 'Solution and substitution check revealed. Mark Got it or Not yet.' },
  { id: 'di_math_bs_s3b', text: 'Students solve for x on boards and plug x back in to prove both sides match.' },
  { id: 'di_math_bs_fix', text: 'Check that the inverse move happened on BOTH sides, then verify by substitution.' },
  { id: 'di_math_fr_s1', text: 'I compare fractions of the same whole. I look at the size of one piece and how many pieces are shaded. What do you predict?' },
  { id: 'di_math_fr_s2', text: 'Point out that both bars represent the same 1 whole, and locate both fractions relative to 1/2 on the number line.', spoken: 'Point out that both bars represent the same one whole, and locate both fractions relative to one half on the number line.' },
  { id: 'di_math_fr_s3a', text: 'Symbol revealed. Mark Got it or Not yet.' },
  { id: 'di_math_fr_s3b', text: 'Students write <, =, or > on boards and explain their reasoning.', spoken: 'Students write less than, equals, or greater than on boards and explain their reasoning.' },
  { id: 'di_math_fr_fix', text: 'Trace both shaded equal-whole bars together from left to right.' },
  { id: 'di_math_nl_s1', text: 'Ask: Do we jump right (+) or left (−)? Will we cross a friendly ten, a whole number, or zero?', spoken: 'Ask: Do we jump right for plus, or left for minus? Will we cross a friendly ten, a whole number, or zero?' },
  { id: 'di_math_nl_s2', text: 'Trace every jump arc together — notice how jumping to the friendly ten, whole, or 0 makes the rest easy!', spoken: 'Trace every jump arc together. Notice how jumping to the friendly ten, whole, or zero makes the rest easy.' },
  { id: 'di_math_nl_s3a', text: 'Landing value revealed. Mark Got it or Not yet.' },
  { id: 'di_math_nl_s3b', text: 'Students write the landing number on boards and explain their jumps.' },
  { id: 'di_math_nl_fix', text: 'Point to the start dot, confirm direction, and step through each landmark jump together.' },
  { id: 'di_math_pv_s1', text: 'Read the expanded form aloud. Ask students: Do we need a 10-for-1 trade in the ones or tens place?', spoken: 'Read the expanded form aloud. Ask students: Do we need a ten-for-one trade in the ones or tens place?' },
  { id: 'di_math_pv_s2a', text: 'Trace the 10-for-1 trade together before solving.', spoken: 'Trace the ten-for-one trade together before solving.' },
  { id: 'di_math_pv_s2b', text: 'Inspect the starting Base-10 blocks, then press "Show 10-for-1 trade (V)" together.', spoken: 'Inspect the starting Base-ten blocks, then press Show ten-for-one trade together.' },
  { id: 'di_math_pv_s3a', text: 'Answer and regrouping proof revealed. Mark Got it or Not yet.' },
  { id: 'di_math_pv_s3b', text: 'Students solve on boards and explain any 10-for-1 trade.', spoken: 'Students solve on boards and explain any ten-for-one trade.' },
  { id: 'di_math_pv_fix', text: 'Walk through each place-value column starting with ones.' },
  { id: 'di_math_tm_s1a', text: 'Look at the shorter cobalt hour hand first. Ask: which hour zone is it inside?' },
  { id: 'di_math_tm_s1b', text: 'Estimate whether the answer crosses a new hour, then plan your jump to the friendly :00 hour.', spoken: "Estimate whether the answer crosses a new hour, then plan your jump to the friendly o'clock hour." },
  { id: 'di_math_tm_s2a', text: 'Trace the shaded hour zone and skip-count by 5s around the crimson minute ring together.', spoken: 'Trace the shaded hour zone and skip-count by fives around the crimson minute ring together.' },
  { id: 'di_math_tm_s2b', text: 'Trace each Mountain (+1 hr), Hill (+5/+10m), and Rock (+1m) jump together along the open number line.', spoken: 'Trace each Mountain plus one hour, Hill plus five or ten minutes, and Rock plus one minute jump together along the open number line.' },
  { id: 'di_math_tm_s3a', text: 'Answer and visual proof revealed. Mark Got it or Not yet.' },
  { id: 'di_math_tm_s3b', text: 'Students write the exact time or duration on boards and explain how they checked the hour.' },
  { id: 'di_math_tm_fix', text: 'Walk through the hour zone or each friendly-hour jump together.' },
  // --- Ratio & Double Number Line Studio (16 preset cues) ---
  { id: 'di_math_rt_p01', text: 'Scale BOTH lines multiplicatively (never add the same number!). Unit rate: 1.5 cups per 1 batche, then multiply by 6.', spoken: 'Scale both lines multiplicatively, never add the same number. Unit rate: one point five cups per one batch, then multiply by six.' },
  { id: 'di_math_rt_p02', text: 'Scale BOTH lines multiplicatively (never add the same number!). Unit rate: 0.8 green per 1 blue, then multiply by 15.', spoken: 'Scale both lines multiplicatively, never add the same number. Unit rate: zero point eight green per one blue, then multiply by fifteen.' },
  { id: 'di_math_rt_p03', text: 'Scale BOTH lines multiplicatively (never add the same number!). Unit rate: 0.667 scoops per 1 bowl, then multiply by 12.', spoken: 'Scale both lines multiplicatively, never add the same number. Unit rate: two thirds, or zero point six six seven scoops per one bowl, then multiply by twelve.' },
  { id: 'di_math_rt_p04', text: 'Scale BOTH lines multiplicatively (never add the same number!). Unit rate: 2.5 stickers per 1 pack, then multiply by 8.', spoken: 'Scale both lines multiplicatively, never add the same number. Unit rate: two point five stickers per one pack, then multiply by eight.' },
  { id: 'di_math_rt_p05', text: 'Scale BOTH lines multiplicatively (never add the same number!). Unit rate: 60 miles per 1 hour, then multiply by 5.', spoken: 'Scale both lines multiplicatively, never add the same number. Unit rate: sixty miles per one hour, then multiply by five.' },
  { id: 'di_math_rt_p06', text: 'Scale BOTH lines multiplicatively (never add the same number!). Unit rate: 6 dollars per 1 ticket, then multiply by 7.', spoken: 'Scale both lines multiplicatively, never add the same number. Unit rate: six dollars per one ticket, then multiply by seven.' },
  { id: 'di_math_rt_p07', text: 'Scale BOTH lines multiplicatively (never add the same number!). Unit rate: 15 pages per 1 day, then multiply by 8.', spoken: 'Scale both lines multiplicatively, never add the same number. Unit rate: fifteen pages per one day, then multiply by eight.' },
  { id: 'di_math_rt_p08', text: 'Scale BOTH lines multiplicatively (never add the same number!). Unit rate: 6 apples per 1 bag, then multiply by 9.', spoken: 'Scale both lines multiplicatively, never add the same number. Unit rate: six apples per one bag, then multiply by nine.' },
  { id: 'di_math_rt_p09', text: 'Align 0% with 0 and 100% with 80. Find 10% (8) or 1% (0.8), then scale to 40%.', spoken: 'Align zero percent with zero and one hundred percent with eighty. Find ten percent, which is eight, or one percent, zero point eight, then scale to forty percent.' },
  { id: 'di_math_rt_p10', text: 'Align 0% with 0 and 100% with 60. Find 10% (6) or 1% (0.6), then scale to 25%.', spoken: 'Align zero percent with zero and one hundred percent with sixty. Find ten percent, which is six, or one percent, zero point six, then scale to twenty-five percent.' },
  { id: 'di_math_rt_p11', text: 'Align 0% with 0 and 100% with 48. Find 10% (4.8) or 1% (0.48), then scale to 75%.', spoken: 'Align zero percent with zero and one hundred percent with forty-eight. Find ten percent, four point eight, or one percent, zero point four eight, then scale to seventy-five percent.' },
  { id: 'di_math_rt_p12', text: 'Align 0% with 0 and 100% with 150. Find 10% (15) or 1% (1.5), then scale to 30%.', spoken: 'Align zero percent with zero and one hundred percent with one hundred fifty. Find ten percent, fifteen, or one percent, one point five, then scale to thirty percent.' },
  { id: 'di_math_rt_p13', text: 'Draw 2 + 3 = 5 equal tape boxes. Divide total 25 by 5 boxes to find 1 box = 5.', spoken: 'Draw two plus three equals five equal tape boxes. Divide the total twenty-five by five boxes to find one box equals five.' },
  { id: 'di_math_rt_p14', text: 'Draw 3 + 4 = 7 equal tape boxes. Divide total 35 by 7 boxes to find 1 box = 5.', spoken: 'Draw three plus four equals seven equal tape boxes. Divide the total thirty-five by seven boxes to find one box equals five.' },
  { id: 'di_math_rt_p15', text: 'Draw 2 + 5 = 7 equal tape boxes. Divide total 28 by 7 boxes to find 1 box = 4.', spoken: 'Draw two plus five equals seven equal tape boxes. Divide the total twenty-eight by seven boxes to find one box equals four.' },
  { id: 'di_math_rt_p16', text: 'Draw 1 + 4 = 5 equal tape boxes. Divide total 30 by 5 boxes to find 1 box = 6.', spoken: 'Draw one plus four equals five equal tape boxes. Divide the total thirty by five boxes to find one box equals six.' },
  // --- Coordinate Plane & Linear Slope Studio (12 preset cues) ---
  { id: 'di_math_cp_p01', text: 'Start at the origin (0, 0): walk horizontally along the x-axis first (3), then vertically along y (4).', spoken: 'Start at the origin, zero comma zero. Walk horizontally along the x-axis first to three, then vertically along y to four.' },
  { id: 'di_math_cp_p02', text: 'Start at the origin (0, 0): walk horizontally along the x-axis first (−4), then vertically along y (2).', spoken: 'Start at the origin, zero comma zero. Walk horizontally along the x-axis first to negative four, then vertically along y to two.' },
  { id: 'di_math_cp_p03', text: 'Start at the origin (0, 0): walk horizontally along the x-axis first (−3), then vertically along y (−5).', spoken: 'Start at the origin, zero comma zero. Walk horizontally along the x-axis first to negative three, then vertically along y to negative five.' },
  { id: 'di_math_cp_p04', text: 'Start at the origin (0, 0): walk horizontally along the x-axis first (5), then vertically along y (−2).', spoken: 'Start at the origin, zero comma zero. Walk horizontally along the x-axis first to five, then vertically along y to negative two.' },
  { id: 'di_math_cp_p05', text: 'Start at the origin (0, 0): walk horizontally along the x-axis first (0), then vertically along y (6).', spoken: 'Start at the origin, zero comma zero. Stay at zero along the x-axis, then walk vertically along y to six.' },
  { id: 'di_math_cp_p06', text: 'Plot both points, draw the right triangle between them, and compute slope m = rise (Δy) ÷ run (Δx) — vertical over horizontal!', spoken: 'Plot both points, draw the right triangle between them, and compute slope m equals rise, delta y, divided by run, delta x — vertical over horizontal.' },
  { id: 'di_math_cp_p07', text: 'Plot the y-intercept (0, −1) first, then step rise 2 and run 1 to find the next point.', spoken: 'Plot the y-intercept at zero comma negative one first, then step rise two and run one to find the next point.' },
  { id: 'di_math_cp_p08', text: 'Plot the y-intercept (0, 3) first, then step rise −1 and run 1 to find the next point.', spoken: 'Plot the y-intercept at zero comma three first, then step rise negative one and run one to find the next point.' },
  { id: 'di_math_cp_p09', text: 'Plot the y-intercept (0, 2) first, then step rise 1 and run 2 to find the next point.', spoken: 'Plot the y-intercept at zero comma two first, then step rise one and run two to find the next point.' },
  { id: 'di_math_cp_p10', text: 'Plot the y-intercept (0, 4) first, then step rise −2 and run 1 to find the next point.', spoken: 'Plot the y-intercept at zero comma four first, then step rise negative two and run one to find the next point.' },
  { id: 'di_math_cp_p11', text: 'Plot the y-intercept (0, −3) first, then step rise 3 and run 1 to find the next point.', spoken: 'Plot the y-intercept at zero comma negative three first, then step rise three and run one to find the next point.' },
  { id: 'di_math_cp_p12', text: 'Graph both lines using their y-intercepts and rise/run slopes, then locate the intersection point (x, y) where both equations are true.', spoken: 'Graph both lines using their y-intercepts and rise over run slopes, then locate the intersection point x comma y where both equations are true.' },
  // --- Geometry, Angles & Volume Studio (12 preset cues) ---
  { id: 'di_math_gm_p01', text: 'Area counts unit squares INSIDE (l × w). Perimeter walks ALL FOUR sides OUTSIDE (2l + 2w). Toggle Grid vs Perimeter to compare!', spoken: 'Area counts unit squares inside: length times width. Perimeter walks all four sides outside: two l plus two w. Toggle Grid versus Perimeter to compare.' },
  { id: 'di_math_gm_p02', text: 'A triangle is exactly half of a b × h rectangle: Area = 1/2 × base × height.', spoken: 'A triangle is exactly half of a base times height rectangle: Area equals one half times base times height.' },
  { id: 'di_math_gm_p03', text: 'Complementary angles form a right corner (90°). Subtract 35° from 90°.', spoken: 'Complementary angles form a right corner of ninety degrees. Subtract thirty-five degrees from ninety degrees.' },
  { id: 'di_math_gm_p04', text: 'Supplementary angles form a straight line (180°). Subtract 118° from 180°.', spoken: 'Supplementary angles form a straight line of one hundred eighty degrees. Subtract one hundred eighteen degrees from one hundred eighty degrees.' },
  { id: 'di_math_gm_p05', text: 'Interior angles of every triangle sum to 180°. Add 45° + 65° = 110°, then subtract from 180°.', spoken: 'Interior angles of every triangle sum to one hundred eighty degrees. Add forty-five degrees plus sixty-five degrees to get one hundred ten degrees, then subtract from one hundred eighty degrees.' },
  { id: 'di_math_gm_p06', text: 'Supplementary angles form a straight line (180°). Subtract 72° from 180°.', spoken: 'Supplementary angles form a straight line of one hundred eighty degrees. Subtract seventy-two degrees from one hundred eighty degrees.' },
  { id: 'di_math_gm_p07', text: 'One bottom layer holds 6 × 4 = 24 unit cubes. Stack 3 identical layers!', spoken: 'One bottom layer holds six times four, equals twenty-four unit cubes. Stack three identical layers.' },
  { id: 'di_math_gm_p08', text: 'One bottom layer holds 5 × 3 = 15 unit cubes. Stack 4 identical layers!', spoken: 'One bottom layer holds five times three, equals fifteen unit cubes. Stack four identical layers.' },
  { id: 'di_math_gm_p09', text: 'Find the circular base area B = πr² (9π), then multiply by height h = 8.', spoken: 'Find the circular base area, B equals pi r squared, which is nine pi, then multiply by height h equals eight.' },
  { id: 'di_math_gm_p10', text: 'Find the circular base area B = πr² (16π), then multiply by height h = 5.', spoken: 'Find the circular base area, B equals pi r squared, which is sixteen pi, then multiply by height h equals five.' },
  { id: 'di_math_gm_p11', text: 'Build side squares on legs a and b: a² + b² = c². Do not forget the final square root!', spoken: 'Build side squares on legs a and b: a squared plus b squared equals c squared. Do not forget the final square root.' },
  { id: 'di_math_gm_p12', text: 'Hypotenuse c is the longest side across from 90°. Subtract a² from c² to find b², then take √b².', spoken: 'Hypotenuse c is the longest side across from ninety degrees. Subtract a squared from c squared to find b squared, then take the square root of b squared.' },
  // --- Data, Statistics & Probability Studio (7 preset cues) ---
  { id: 'di_math_dt_p01', text: 'Always SORT values least-to-greatest before picking the middle Median, then compare Median to Mean.', spoken: 'Always sort values from least to greatest before picking the middle Median, then compare the Median to the Mean.' },
  { id: 'di_math_dt_p02', text: 'The Mean is the balance point where distances left of the fulcrum equal distances right of the fulcrum (sum ÷ n).', spoken: 'The Mean is the balance point where distances left of the fulcrum equal distances right of the fulcrum: the sum divided by n.' },
  { id: 'di_math_dt_p03', text: 'Sort first, find the overall Median, then split into lower half (Q1) and upper half (Q3) to compute IQR = Q3 − Q1.', spoken: 'Sort first, find the overall Median, then split into the lower half Q1 and upper half Q3 to compute the interquartile range, Q3 minus Q1.' },
  { id: 'di_math_dt_p04', text: 'Count total equally likely outcomes first (10), then write favorable / total.', spoken: 'Count the total equally likely outcomes first, ten, then write favorable over total.' },
  { id: 'di_math_dt_p05', text: 'Count total equally likely outcomes first (12), then write favorable / total.', spoken: 'Count the total equally likely outcomes first, twelve, then write favorable over total.' },
  { id: 'di_math_dt_p06', text: 'For conditional relative frequency given Row 1, divide cell (Row 1, Col A) by the Row 1 total (20), NOT the grand total (40).', spoken: 'For conditional relative frequency given Row one, divide the cell in Row one, Column A by the Row one total of twenty, not the grand total of forty.' },
  { id: 'di_math_dt_p07', text: 'For conditional relative frequency given Row 1, divide cell (Row 1, Col A) by the Row 1 total (20), NOT the grand total (50).', spoken: 'For conditional relative frequency given Row one, divide the cell in Row one, Column A by the Row one total of twenty, not the grand total of fifty.' },
  // --- Secondary Math DI Check-phase coaching cues (4 fixed cues) ---
  { id: 'di_math_rt_chk', text: 'Find the multiplicative scale factor or unit rate, then press Reveal (R).', spoken: 'Find the multiplicative scale factor or unit rate, then press Reveal.' },
  { id: 'di_math_cp_chk', text: 'Plot points on the board or your grid, then press Reveal (R).', spoken: 'Plot points on the board or your grid, then press Reveal.' },
  { id: 'di_math_gm_chk', text: 'Write the matching formula and unit label (units, sq units, or cubic units), then press Reveal (R).', spoken: 'Write the matching formula and unit label: units, square units, or cubic units, then press Reveal.' },
  { id: 'di_math_dt_chk', text: 'Sort values or verify the denominator, then press Reveal (R).', spoken: 'Sort values or verify the denominator, then press Reveal.' },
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
  const force = process.argv.includes('--force');
  const concArg = process.argv.find((a) => a.startsWith('--concurrency='));
  const concurrency = Math.max(1, Math.min(6, Math.floor(Number(concArg ? concArg.slice('--concurrency='.length) : CONCURRENCY)) || 2));
  const bankPath = path.join(ROOT, 'audio_bank_di_teach.json');
  const existingBank = fs.existsSync(bankPath) ? JSON.parse(fs.readFileSync(bankPath, 'utf8')) : { directions: {}, metadata: {} };
  const todo = force
    ? MATH_DI_PROMPTS.slice()
    : MATH_DI_PROMPTS.filter((item) => {
        const uri = existingBank.directions && existingBank.directions[item.id];
        const meta = existingBank.metadata && existingBank.metadata[item.id];
        return !(typeof uri === 'string' && uri.startsWith('data:audio/mpeg;base64,') && meta && meta.text === item.text && String(meta.voice || '').includes(MODEL));
      });
  if (!todo.length) {
    console.log(`All ${MATH_DI_PROMPTS.length} Math DI Studio prompts are already current in audio_bank_di_teach.json.`);
    return;
  }
  const pipeline = resolveVertexPipeline();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'math-di-tts-'));
  const merge = { kind: 'alloflow-di-audio-bank', version: 1, words: {}, directions: {}, metadata: {} };
  let cursor = 0;
  let done = 0;
  let cacheHits = 0;

  try {
    console.log(`Vertex AI Gemini TTS Math DI Studio Recording (${todo.length} new / ${MATH_DI_PROMPTS.length} total, voice ${VOICE}, concurrency ${concurrency})`);
    async function worker() {
      while (cursor < todo.length) {
        const item = todo[cursor++];
        const spoken = item.spoken || item.text;
        const res = await synthRetry(pipeline, spoken, item.id, tmpDir);
        if (res.cached) cacheHits++;
        const inWav = path.join(tmpDir, item.id + '.wav');
        const outMp3 = path.join(tmpDir, item.id + '.mp3');
        fs.writeFileSync(inWav, res.buf);
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', inWav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ac', '1', '-ar', '24000', '-b:a', '32k', outMp3]);
        merge.directions[item.id] = 'data:audio/mpeg;base64,' + fs.readFileSync(outMp3).toString('base64');
        merge.metadata[item.id] = { kind: 'direction', text: item.text, spoken, voice: `Vertex AI ${MODEL} (${VOICE})` };
        done++;
        if (done === 1 || done % 10 === 0 || done === todo.length) {
          console.log(`  [${done}/${todo.length}] ${item.id} (cache hits: ${cacheHits})`);
        }
      }
    }
    const workers = [];
    for (let i = 0; i < Math.min(concurrency, todo.length); i++) workers.push(worker());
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

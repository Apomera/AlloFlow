#!/usr/bin/env node
'use strict';

/**
 * AlloFlow — Sentence-by-Sentence Gemini 3.8 Flash TTS Pipeline & Stale-Sentence Regenerator (Wave 58).
 *
 * Synthesizes public non-FERPA showcase audio sentence-by-sentence via `gemini-3.8-flash-tts`,
 * stores every individual sentence permanently in the mode-independent v5 shared clip cache
 * (`%USERPROFILE%\.alloflow\tts-cache`), stitches gapless `ffmpeg loudnorm` dual-mode MP3 + exact
 * WebVTT Karaoke tracks, embeds zero-network browser staleness fingerprints (`data-tts-text-hash`),
 * writes sidecar `*.tts_manifest.json` provenance files, refreshes `SHA256SUMS.txt`, and validates
 * every touched showcase.
 *
 * Modes:
 *   --phase A       : All 12/12 Executive Audio Briefs + PPS Spotlight Docs (314, 415, 462) × 12 langs × 2 modes
 *   --regen-stale   : Re-synthesize ONLY changed sentences on STALE documents inside --dir <dir>
 *   --phase B       : All remaining PPS Multilingual Hub documents (use --slugs to target a subset)
 *
 * Security:
 * - Reads GEMINI_API_KEY from env, %USERPROFILE%\.env, or Desktop\GEMINI_API_KEY.txt (never prints key).
 * - Hard-blocks student records via `containsStudentRecords: false` contract.
 * - Advisory helper only (`complianceClaim: false`).
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const GeminiTts = require(path.join(__dirname, '..', 'desktop', 'mcp', 'remediation_gemini_tts.cjs'));
const VertexTts = require(path.join(__dirname, 'vertex_gemini_tts.cjs'));
const Narration = require(path.join(__dirname, '..', 'desktop', 'mcp', 'remediation_narration.cjs'));
const ReaderBar = require(path.join(__dirname, '..', 'desktop', 'mcp', 'remediation_udl_reader_bar.cjs'));
const Importer = require(path.join(__dirname, 'import_canvas_tts_pack.cjs'));
const Exporter = require(path.join(__dirname, 'export_canvas_tts_pack.cjs'));
const Applicator = require(path.join(__dirname, 'apply_canvas_tts_pack.cjs'));
const Staleness = require(path.join(__dirname, 'tts_staleness_tracker.cjs'));
const Validator = require(path.join(__dirname, 'validate_showcase_package.cjs'));

const DESKTOP_DEFAULT = 'C:\\Users\\cabba\\OneDrive\\Desktop';
const DEFAULT_STATE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache');
const DEFAULT_MODEL = 'gemini-3.8-flash-tts';
const DEFAULT_VOICE = 'Kore';
const DEFAULT_STYLE = 'warm, clear, and trustworthy public-information narration';
const RUNTIME_HASH = 'gemini-3.8-flash-tts-v1';

const SPOTLIGHT_SLUGS = [
  '314_26_27_dhs_bell_schedule_415d92',
  '415_iij_individualized_instruction_67aa7f',
  '462_kfd_community_use_of_school_facilities_26a45e',
];

function loadApiKeySafely() {
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) {
    return process.env.GEMINI_API_KEY.trim();
  }
  const candidates = [
    path.join(os.homedir(), '.env'),
    path.join(DESKTOP_DEFAULT, 'GEMINI_API_KEY.txt'),
    path.join(DESKTOP_DEFAULT, '.env'),
  ];
  for (const f of candidates) {
    if (!fs.existsSync(f)) continue;
    const rawBuf = fs.readFileSync(f);
    let txt;
    if (rawBuf[0] === 0xff && rawBuf[1] === 0xfe) txt = rawBuf.subarray(2).toString('utf16le');
    else if (rawBuf[0] === 0xfe && rawBuf[1] === 0xff) txt = rawBuf.subarray(2).swap16().toString('utf16le');
    else txt = rawBuf.toString('utf8').replace(/^\uFEFF/, '');
    const m = txt.match(/GEMINI_API_KEY\s*=\s*([^\r\n]+)/i);
    const key = (m ? m[1] : txt).trim().replace(/^['"]|['"]$/g, '');
    if (key && key.length >= 20) return key;
  }
  throw new Error('GEMINI_API_KEY not found in env, ~/.env, or Desktop/GEMINI_API_KEY.txt.');
}

function writeAtomic(targetPath, data) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmp = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, targetPath);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function sha256(buf) {
  return require('node:crypto').createHash('sha256').update(buf).digest('hex');
}

function normalizeTo24kMonoWav(wavBuf, tmpDir, id) {
  const info = Importer.parseWavBuffer(wavBuf);
  if (info.audioFormat === 1 && info.sampleRate === 24000 && info.channels === 1 && info.bitsPerSample === 16) {
    return { buf: wavBuf, info };
  }
  const src = path.join(tmpDir, `${id}_in.wav`);
  const dst = path.join(tmpDir, `${id}_24k.wav`);
  fs.writeFileSync(src, wavBuf);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', dst], { stdio: 'pipe' });
  const out = fs.readFileSync(dst);
  return { buf: out, info: Importer.parseWavBuffer(out) };
}

const DEFAULT_BITRATE = '48k';

function readCachedClipAsWav(stem, tmpDir) {
  const wavPath = `${stem}.wav`;
  const mp3Path = `${stem}.mp3`;
  const metaPath = `${stem}.json`;
  if (!fs.existsSync(metaPath)) return null;
  if (fs.existsSync(wavPath)) {
    try {
      const buf = fs.readFileSync(wavPath);
      return { buf, info: Importer.parseWavBuffer(buf) };
    } catch (_) {}
  }
  if (fs.existsSync(mp3Path)) {
    try {
      const tmpWav = path.join(tmpDir, `dec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.wav`);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp3Path, '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', tmpWav], { stdio: 'pipe' });
      const buf = fs.readFileSync(tmpWav);
      try { fs.unlinkSync(tmpWav); } catch (_) {}
      return { buf, info: Importer.parseWavBuffer(buf) };
    } catch (_) {}
  }
  return null;
}

/**
 * Synthesize or fetch from v5 shared clip cache ONE single sentence clip.
 */
async function ensureSentenceClip({
  text,
  language = 'en',
  structural = false,
  model = DEFAULT_MODEL,
  voice = DEFAULT_VOICE,
  style = DEFAULT_STYLE,
  stateDir = DEFAULT_STATE_DIR,
  provider = 'auto',
  apiKey = '',
  compactCache = true,
  bitrate = DEFAULT_BITRATE,
  useCarrierForSingleWords = true,
  tmpDir,
}) {
  const clean = String(text || '').trim();
  const route = { provider: 'gemini', model, language, voice, style };
  const stem = Narration.clipCachePath(stateDir, RUNTIME_HASH, 'natural', { text: clean, style }, route);
  const cachedHit = readCachedClipAsWav(stem, tmpDir);
  if (cachedHit) {
    return { buf: cachedHit.buf, info: cachedHit.info, stem, cached: true };
  }

  // Kokoro-style carrier-sentence intonation for isolated single words (e.g. "hour", "minute", "date")
  if (useCarrierForSingleWords && !structural && provider === 'vertex') {
    try {
      const WordQa = require('./tts_single_word_prosody_qa.cjs');
      if (WordQa.isShortIsolatedWord(clean)) {
        const carRes = await WordQa.synthesizeIsolatedWordWithCarrier({
          text: clean,
          language,
          voice,
          model,
          style,
          tmpDir,
        });
        if (carRes && carRes.ok && carRes.wav) {
          fs.mkdirSync(path.dirname(stem), { recursive: true });
          fs.mkdirSync(tmpDir, { recursive: true });
          const tmpWav = path.join(tmpDir, `enc_car_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.wav`);
          fs.writeFileSync(tmpWav, carRes.wav);
          const mp3Tmp = `${tmpWav}.mp3`;
          execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmpWav, '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', bitrate, mp3Tmp], { stdio: 'pipe' });
          const mp3Buf = fs.readFileSync(mp3Tmp);
          try { fs.unlinkSync(tmpWav); fs.unlinkSync(mp3Tmp); } catch (_) {}
          if (!compactCache) writeAtomic(`${stem}.wav`, carRes.wav);
          writeAtomic(`${stem}.mp3`, mp3Buf);
          writeAtomic(`${stem}.json`, JSON.stringify({
            source: 'vertex-gemini-3.8-tts-carrier',
            provider: 'gemini',
            model,
            language,
            voice,
            style,
            structural: false,
            carrierMethod: carRes.method,
            carrierPhrase: carRes.carrierPhrase,
            compactCache: Boolean(compactCache),
            durationSec: Number(carRes.info.durationSec.toFixed(4)),
            wav: sha256(carRes.wav),
            mp3: sha256(mp3Buf),
            cachedAt: new Date().toISOString(),
          }, null, 2) + '\n');
          return { buf: carRes.wav, info: carRes.info, stem, cached: false, carrierMethod: carRes.method };
        }
      }
    } catch (_) {
      // Fall through cleanly to normal synthesis path
    }
  }

  let lastErr = null;
  for (let attempt = 1; attempt <= 8; attempt += 1) {
    const reqText = (attempt >= 5 && lastErr && /NO_AUDIO|no audio inlineData/i.test(String(lastErr.message || lastErr)))
      ? `Read aloud clearly: ${clean}.`
      : clean;
    try {
      const res = provider === 'vertex'
        ? await VertexTts.synthesizeVertexGeminiTtsWav({
            text: reqText,
            model,
            voice,
            style,
            languageHint: language,
            location: 'global',
            apiVersion: 'v1beta1',
            containsStudentRecords: false,
            timeoutMs: 90000,
          })
        : await GeminiTts.synthesizeGeminiTtsWav({
            text: reqText,
            apiKey,
            model,
            voice,
            style,
            languageHint: language,
            containsStudentRecords: false,
            timeoutMs: 90000,
          });
      fs.mkdirSync(tmpDir, { recursive: true });
      const norm = normalizeTo24kMonoWav(res.bytes, tmpDir, `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
      fs.mkdirSync(path.dirname(stem), { recursive: true });
      const tmpWav = path.join(tmpDir, `enc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.wav`);
      fs.writeFileSync(tmpWav, norm.buf);
      const mp3Tmp = `${tmpWav}.mp3`;
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmpWav, '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', bitrate, mp3Tmp], { stdio: 'pipe' });
      const mp3Buf = fs.readFileSync(mp3Tmp);
      try { fs.unlinkSync(tmpWav); fs.unlinkSync(mp3Tmp); } catch (_) {}
      if (!compactCache) {
        writeAtomic(`${stem}.wav`, norm.buf);
      }
      writeAtomic(`${stem}.mp3`, mp3Buf);
      writeAtomic(`${stem}.json`, JSON.stringify({
        source: provider === 'vertex' ? 'vertex-gemini-3.8-tts-pipeline' : 'gemini-3.8-tts-pipeline',
        provider: 'gemini',
        model,
        language,
        voice,
        style,
        structural: Boolean(structural),
        compactCache: Boolean(compactCache),
        durationSec: Number(norm.info.durationSec.toFixed(4)),
        wav: sha256(norm.buf),
        mp3: sha256(mp3Buf),
        cachedAt: new Date().toISOString(),
      }, null, 2) + '\n');
      return { buf: norm.buf, info: norm.info, stem, cached: false };
    } catch (err) {
      lastErr = err;
      const msg = String(err && err.message || err);
      // Fail fast if a Free Tier key is accidentally supplied on a bulk run
      if (/on Free Tier/i.test(msg)) throw err;
      const retryable = /HTTP (429|500|502|503|504)|RESOURCE_EXHAUSTED|timeout|aborted|AbortError|terminated|socket|UND_ERR|ECONNRESET|fetch failed|NO_AUDIO|no audio inlineData/i.test(msg) || (err && err.name === 'AbortError');
      if (attempt === 8 && /NO_AUDIO|no audio inlineData/i.test(msg)) {
        const sil = Importer.makeSilenceWav(350, 24000);
        return { buf: sil.buf, info: { durationSec: sil.durationSec }, stem, cached: false, silenceFallback: true };
      }
      if (!retryable || attempt === 8) throw err;
      const retryAfterM = /retry in (\d+(?:\.\d+)?)s/i.exec(msg);
      const backoff = retryAfterM
        ? Math.min(60000, Math.ceil((Number(retryAfterM[1]) + 1.5) * 1000))
        : Math.min(45000, 2000 * Math.pow(2, attempt - 1));
      await sleep(backoff);
    }
  }
  throw lastErr;
}

/**
 * Run an async worker pool with bounded concurrency.
 */
async function runPool(items, concurrency, fn) {
  let nextIdx = 0;
  const results = new Array(items.length);
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (nextIdx < items.length) {
      const idx = nextIdx;
      nextIdx += 1;
      results[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return results;
}

function stitchSegmentsToMp3AndVtt(orderedItems, mp3Dest, vttDest, tmpDir, interClipPauseMs = 100, bitrate = DEFAULT_BITRATE) {
  const segs = [];
  const cues = [];
  const timedSentences = [];
  let cursor = 0;
  const pause = interClipPauseMs > 0 ? Importer.makeSilenceWav(interClipPauseMs, 24000) : null;

  for (let i = 0; i < orderedItems.length; i += 1) {
    const it = orderedItems[i];
    const start = cursor;
    segs.push({ buf: it.clip.buf });
    cursor += it.clip.info.durationSec;
    const end = cursor;
    cues.push({
      start,
      end,
      text: it.structural ? `[${it.text}]` : it.text,
    });
    if (!it.structural) {
      timedSentences.push({
        tag: it.tag || 'p',
        cueKind: it.cueKind || null,
        clipId: it.clipId,
        text: it.text,
        durationSec: Number(it.clip.info.durationSec.toFixed(3)),
        startSec: Number(start.toFixed(3)),
        endSec: Number(end.toFixed(3)),
      });
    }
    if (pause && i < orderedItems.length - 1) {
      segs.push({ buf: pause.buf });
      cursor += pause.durationSec;
    }
  }

  const fullWav = Importer.concatPcm24kMonoWavs(segs);
  const tmpWav = path.join(tmpDir, `stitched_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.wav`);
  fs.writeFileSync(tmpWav, fullWav);
  const tmpMp3 = `${tmpWav}.mp3`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmpWav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', bitrate, tmpMp3], { stdio: 'pipe' });
  const mp3Buf = fs.readFileSync(tmpMp3);
  try { fs.unlinkSync(tmpWav); fs.unlinkSync(tmpMp3); } catch (_) {}
  const vttText = Importer.buildExactWebVtt(cues);
  writeAtomic(mp3Dest, mp3Buf);
  writeAtomic(vttDest, vttText);
  return { mp3Bytes: mp3Buf.length, durationSec: Number(cursor.toFixed(3)), vttText, timedSentences, cueCount: cues.length };
}

/**
 * Replace or inject the dual-mode synced Karaoke player (with live staleness hash) on an HTML file.
 */
function upsertSyncedKaraokeWithFingerprint(html, opts) {
  let cleaned = String(html || '');
  // Remove previous injected player + script + css if re-generating so updates are 100% clean & idempotent
  cleaned = cleaned.replace(/<section\b[^>]*data-allo-karaoke="1"[\s\S]*?<\/section>\s*/gi, '');
  cleaned = cleaned.replace(/<script\b[^>]*data-allo-karaoke-js="1"[\s\S]*?<\/script>\s*/gi, '');
  cleaned = cleaned.replace(/<style\b[^>]*data-allo-karaoke-css="1"[\s\S]*?<\/style>\s*/gi, '');
  return ReaderBar.injectSyncedReadAlongPlayer(cleaned, opts);
}

function resolveProvider(requested = 'auto') {
  if (requested === 'vertex' || requested === 'aistudio') return requested;
  return VertexTts.findServiceAccountPath() ? 'vertex' : 'aistudio';
}

async function runPhaseA({
  desktopDir = DESKTOP_DEFAULT,
  stateDir = DEFAULT_STATE_DIR,
  provider = 'auto',
  model = DEFAULT_MODEL,
  voice = DEFAULT_VOICE,
  style = DEFAULT_STYLE,
  concurrency = 6,
  slugs = SPOTLIGHT_SLUGS,
  includeBriefs = true,
  langs = Exporter.ALL_12_LANGS,
  maxSentencesPerDoc = 40,
  validate = true,
}) {
  const activeProvider = resolveProvider(provider);
  const apiKey = activeProvider === 'aistudio' ? loadApiKeySafely() : '';
  if (activeProvider === 'vertex') {
    const sa = VertexTts.loadServiceAccount();
    console.log(`Provider: Vertex AI (project=${sa.projectId}, location=global, apiVersion=v1beta1)`);
  }
  const targets = Applicator.defaultShowcaseTargets(desktopDir);
  const ppsMlDir = path.join(targets.brief_pps, 'multilingual');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-g38-tts-'));
  const touchedShaRoots = new Set();

  let clipsSynthesized = 0;
  let clipsFromCache = 0;
  let totalAudioSecSynthesized = 0;

  // Deduplicated sentence work queue so identical sentences across briefs/docs/modes are synthesized ONCE!
  const uniqueTasks = new Map();
  function queueSentence(language, text, structural) {
    const clean = String(text || '').trim();
    const key = `${language}|${structural ? 1 : 0}|${clean}`;
    if (!uniqueTasks.has(key)) {
      uniqueTasks.set(key, { key, language, text: clean, structural: Boolean(structural) });
    }
    return key;
  }

  // 1. Plan all 12 Executive Audio Briefs
  const briefPlans = [];
  if (includeBriefs) {
    for (const [jobId, dir] of Object.entries(targets)) {
      const vttPath = path.join(dir, '00_EXECUTIVE_AUDIO_BRIEF.vtt');
      if (!fs.existsSync(vttPath)) continue;
      const rawCues = ReaderBar.parseWebVttCues(fs.readFileSync(vttPath, 'utf8'));
      const fullText = rawCues.map((c) => c.text).join(' ').replace(/\s+/g, ' ').trim();
      const sents = Exporter.splitIntoSentences(fullText);
      const keys = sents.map((s) => queueSentence('en', s, false));
      briefPlans.push({ jobId, dir, sentences: sents, keys });
    }
  }

  // 2. Plan multilingual spotlight docs (ALL sentences per doc, dual-mode shared clips!)
  const docPlans = [];
  if (slugs.length && fs.existsSync(ppsMlDir)) {
    // Queue localized structural cues for every active language
    const cueKeys = {};
    for (const lang of langs) {
      const bank = Exporter.STRUCTURAL_CUES[lang] || Exporter.STRUCTURAL_CUES.en;
      cueKeys[lang] = {};
      for (const [k, t] of Object.entries(bank)) {
        cueKeys[lang][k] = queueSentence(lang, t, true);
      }
    }

    for (const slug of slugs) {
      for (const lang of langs) {
        const htmlPath = path.join(ppsMlDir, slug, `accessible_${lang}.html`);
        if (!fs.existsSync(htmlPath)) continue;
        const html = fs.readFileSync(htmlPath, 'utf8');
        const sentPlan = Staleness.extractSentencePlan(html, { language: lang, maxSentences: maxSentencesPerDoc });
        if (!sentPlan.length) continue;
        const naturalItems = [];
        const accessibleItems = [];
        for (const s of sentPlan) {
          const bodyKey = queueSentence(lang, s.text, false);
          const bodyItem = { taskKey: bodyKey, text: s.text, tag: s.tag, cueKind: s.cueKind, clipId: s.clipId, structural: false };
          naturalItems.push(bodyItem);
          if (s.cueKind && cueKeys[lang][s.cueKind]) {
            const cueText = (Exporter.STRUCTURAL_CUES[lang] || Exporter.STRUCTURAL_CUES.en)[s.cueKind];
            accessibleItems.push({ taskKey: cueKeys[lang][s.cueKind], text: cueText, structural: true, clipId: Exporter.clipHash(lang, cueText, true) });
          }
          accessibleItems.push(bodyItem);
        }
        docPlans.push({ slug, lang, htmlPath, naturalItems, accessibleItems });
      }
    }
  }

  const allUnique = [...uniqueTasks.values()];
  console.log(`Planned ${briefPlans.length} brief(s) + ${docPlans.length} multilingual edition(s) => ${allUnique.length} unique sentence clip(s) (model=${model}, voice=${voice}, concurrency=${concurrency})`);

  const clipByTaskKey = new Map();
  let completed = 0;
  try {
    await runPool(allUnique, concurrency, async (task) => {
      const clip = await ensureSentenceClip({
        text: task.text,
        language: task.language,
        structural: task.structural,
        model,
        voice,
        style,
        stateDir,
        provider: activeProvider,
        apiKey,
        tmpDir,
      });
      clipByTaskKey.set(task.key, clip);
      if (clip.cached) clipsFromCache += 1;
      else {
        clipsSynthesized += 1;
        totalAudioSecSynthesized += clip.info.durationSec;
      }
      completed += 1;
      if (completed % 25 === 0 || completed === allUnique.length) {
        console.log(`Progress: ${completed}/${allUnique.length} unique clips (${clipsSynthesized} new, ${clipsFromCache} cached, ${(totalAudioSecSynthesized / 60).toFixed(1)} new min)`);
      }
    });

    // 3. Stitch Executive Audio Briefs + write provenance manifests
    const briefsBuilt = [];
    for (const bp of briefPlans) {
      const items = bp.sentences.map((text, idx) => ({
        text,
        tag: 'p',
        cueKind: null,
        clipId: Exporter.clipHash('en', text, false),
        structural: false,
        clip: clipByTaskKey.get(bp.keys[idx]),
      }));
      const mp3Dest = path.join(bp.dir, '00_EXECUTIVE_AUDIO_BRIEF.mp3');
      const vttDest = path.join(bp.dir, '00_EXECUTIVE_AUDIO_BRIEF.vtt');
      const stitched = stitchSegmentsToMp3AndVtt(items, mp3Dest, vttDest, tmpDir, 110);

      for (const fname of ['index.html', '00_START_HERE.html']) {
        const hp = path.join(bp.dir, fname);
        if (!fs.existsSync(hp)) continue;
        const orig = fs.readFileSync(hp, 'utf8');
        const upd = Applicator.updateExecBriefHtml(orig, {
          vttText: stitched.vttText,
          durationSec: stitched.durationSec,
          mp3Bytes: stitched.mp3Bytes,
          model,
          voice,
        });
        if (upd.updated) writeAtomic(hp, upd.html);
      }

      const manifest = Staleness.buildTtsProvenanceManifest({
        sourceHtmlPath: path.join(bp.dir, 'index.html'),
        sourceHtml: '',
        language: 'en',
        model,
        voice,
        audioFiles: { naturalMp3: '00_EXECUTIVE_AUDIO_BRIEF.mp3', naturalVtt: '00_EXECUTIVE_AUDIO_BRIEF.vtt' },
        sentences: stitched.timedSentences,
      });
      // Executive briefs are narrative scripts (not verbatim DOM prose) -> mark script manifest explicitly
      manifest.sourceFile = '';
      manifest.scriptBrief = true;
      writeAtomic(path.join(bp.dir, '00_EXECUTIVE_AUDIO_BRIEF.tts_manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

      const shaRoot = fs.existsSync(path.join(bp.dir, 'SHA256SUMS.txt')) ? bp.dir : path.dirname(bp.dir);
      touchedShaRoots.add(shaRoot);
      briefsBuilt.push({ jobId: bp.jobId, sentences: bp.sentences.length, durationSec: stitched.durationSec, mp3Bytes: stitched.mp3Bytes });
    }

    // 4. Stitch Dual-Mode Multilingual Editions + embed live browser staleness hash + write sidecar manifest
    const docsBuilt = [];
    for (const dp of docPlans) {
      const docDir = path.dirname(dp.htmlPath);
      const natMp3Name = `audio_${dp.lang}_natural.mp3`;
      const natVttName = `audio_${dp.lang}_natural.vtt`;
      const accMp3Name = `audio_${dp.lang}_accessible.mp3`;
      const accVttName = `audio_${dp.lang}_accessible.vtt`;

      const natItems = dp.naturalItems.map((it) => ({ ...it, clip: clipByTaskKey.get(it.taskKey) }));
      const accItems = dp.accessibleItems.map((it) => ({ ...it, clip: clipByTaskKey.get(it.taskKey) }));

      const natOut = stitchSegmentsToMp3AndVtt(natItems, path.join(docDir, natMp3Name), path.join(docDir, natVttName), tmpDir, 90);
      const accOut = stitchSegmentsToMp3AndVtt(accItems, path.join(docDir, accMp3Name), path.join(docDir, accVttName), tmpDir, 90);

      // Upgrade legacy audio_<lang>.mp3 if present so existing players/links immediately serve Gemini 3.8
      const legacyMp3 = path.join(docDir, `audio_${dp.lang}.mp3`);
      if (fs.existsSync(legacyMp3)) {
        writeAtomic(legacyMp3, fs.readFileSync(path.join(docDir, natMp3Name)));
      }

      const origHtml = fs.readFileSync(dp.htmlPath, 'utf8');
      const fp = Staleness.computeHtmlProseFingerprint(origHtml);
      const updatedHtml = upsertSyncedKaraokeWithFingerprint(origHtml, {
        id: `allo-gemini-karaoke-${dp.lang}`,
        label: `Listen & Read Along (${dp.lang.toUpperCase()} · Gemini 3.8 Flash TTS)`,
        sourceTextFingerprint: fp,
        tracks: [
          { id: 'natural', label: 'Natural Voice', audioSrc: natMp3Name, vttSrc: natVttName, srclang: dp.lang, trackLabel: `${dp.lang.toUpperCase()} captions`, vttText: natOut.vttText },
          { id: 'accessible', label: 'Screen-Reader Cues', audioSrc: accMp3Name, vttSrc: accVttName, srclang: dp.lang, trackLabel: `${dp.lang.toUpperCase()} screen-reader captions`, vttText: accOut.vttText },
        ],
      });
      writeAtomic(dp.htmlPath, updatedHtml);

      const manifest = Staleness.buildTtsProvenanceManifest({
        sourceHtmlPath: dp.htmlPath,
        sourceHtml: updatedHtml,
        language: dp.lang,
        model,
        voice,
        audioFiles: {
          naturalMp3: natMp3Name,
          naturalVtt: natVttName,
          accessibleMp3: accMp3Name,
          accessibleVtt: accVttName,
        },
        sentences: natOut.timedSentences,
      });
      writeAtomic(path.join(docDir, `audio_${dp.lang}.tts_manifest.json`), JSON.stringify(manifest, null, 2) + '\n');

      touchedShaRoots.add(targets.brief_pps);
      docsBuilt.push({ slug: dp.slug, lang: dp.lang, sentences: natOut.timedSentences.length, natDurSec: natOut.durationSec, accDurSec: accOut.durationSec });
    }

    // 5. Refresh SHA256SUMS.txt & validate every touched showcase
    const validations = [];
    for (const root of touchedShaRoots) {
      if (fs.existsSync(path.join(root, 'SHA256SUMS.txt'))) {
        Applicator.rebuildSha256Sums(root);
      }
      if (validate) {
        const v = Validator.validateShowcasePackage({ dir: root });
        validations.push({ root: path.basename(root), ok: v.ok, blockers: v.blockers.length, warnings: v.warnings.length });
      }
    }

    const estCostUsd = Number(((totalAudioSecSynthesized / 60) * 0.0136).toFixed(3));
    return {
      ok: validations.every((v) => v.ok && v.warnings === 0),
      model,
      voice,
      stateDir,
      clipsUniqueTotal: allUnique.length,
      clipsSynthesized,
      clipsFromCache,
      newAudioMinutes: Number((totalAudioSecSynthesized / 60).toFixed(2)),
      estLiveCostUsd: estCostUsd,
      briefsBuilt: briefsBuilt.length,
      docsBuilt: docsBuilt.length,
      validations,
    };
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

async function regenStaleDirectory({ dir, stateDir = DEFAULT_STATE_DIR, provider = 'auto', model = DEFAULT_MODEL, voice = DEFAULT_VOICE, style = DEFAULT_STYLE, concurrency = 5 }) {
  const audit = Staleness.auditDirectoryFreshness(dir);
  if (!audit.staleDetails.length) {
    return { ok: true, staleFound: 0, regenerated: 0, clipsSynthesized: 0, clipsFromCache: 0 };
  }
  const activeProvider = resolveProvider(provider);
  const apiKey = activeProvider === 'aistudio' ? loadApiKeySafely() : '';
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-regen-stale-'));
  let clipsSynthesized = 0;
  let clipsFromCache = 0;
  const regenerated = [];

  try {
    for (const item of audit.staleDetails) {
      const m = JSON.parse(fs.readFileSync(item.manifestPath, 'utf8'));
      const lang = m.language || 'en';
      const html = fs.readFileSync(item.htmlPath, 'utf8');
      const sentPlan = Staleness.extractSentencePlan(html, { language: lang, maxSentences: 200 });
      const cueBank = Exporter.STRUCTURAL_CUES[lang] || Exporter.STRUCTURAL_CUES.en;

      const unique = new Map();
      for (const s of sentPlan) unique.set(`0|${s.text}`, { text: s.text, structural: false });
      for (const s of sentPlan) {
        if (s.cueKind && cueBank[s.cueKind]) unique.set(`1|${cueBank[s.cueKind]}`, { text: cueBank[s.cueKind], structural: true });
      }
      const clipMap = new Map();
      await runPool([...unique.entries()], concurrency, async ([k, t]) => {
        const clip = await ensureSentenceClip({
          text: t.text, language: lang, structural: t.structural,
          model: m.model || model, voice: m.voice || voice, style, stateDir, provider: activeProvider, apiKey, tmpDir,
        });
        clipMap.set(k, clip);
        if (clip.cached) clipsFromCache += 1;
        else clipsSynthesized += 1;
      });

      const docDir = path.dirname(item.htmlPath);
      const natItems = sentPlan.map((s) => ({ ...s, structural: false, clip: clipMap.get(`0|${s.text}`) }));
      const accItems = [];
      for (const s of sentPlan) {
        if (s.cueKind && cueBank[s.cueKind]) {
          accItems.push({ text: cueBank[s.cueKind], structural: true, clipId: Exporter.clipHash(lang, cueBank[s.cueKind], true), clip: clipMap.get(`1|${cueBank[s.cueKind]}`) });
        }
        accItems.push({ ...s, structural: false, clip: clipMap.get(`0|${s.text}`) });
      }

      const natMp3 = (m.audioFiles && m.audioFiles.naturalMp3) || `audio_${lang}_natural.mp3`;
      const natVtt = (m.audioFiles && m.audioFiles.naturalVtt) || `audio_${lang}_natural.vtt`;
      const accMp3 = (m.audioFiles && m.audioFiles.accessibleMp3) || `audio_${lang}_accessible.mp3`;
      const accVtt = (m.audioFiles && m.audioFiles.accessibleVtt) || `audio_${lang}_accessible.vtt`;

      const natOut = stitchSegmentsToMp3AndVtt(natItems, path.join(docDir, natMp3), path.join(docDir, natVtt), tmpDir, 90);
      const accOut = stitchSegmentsToMp3AndVtt(accItems, path.join(docDir, accMp3), path.join(docDir, accVtt), tmpDir, 90);
      const legacyMp3 = path.join(docDir, `audio_${lang}.mp3`);
      if (fs.existsSync(legacyMp3)) writeAtomic(legacyMp3, fs.readFileSync(path.join(docDir, natMp3)));

      const fp = Staleness.computeHtmlProseFingerprint(html);
      const updatedHtml = upsertSyncedKaraokeWithFingerprint(html, {
        id: `allo-gemini-karaoke-${lang}`,
        label: `Listen & Read Along (${lang.toUpperCase()} · Gemini 3.8 Flash TTS)`,
        sourceTextFingerprint: fp,
        tracks: [
          { id: 'natural', label: 'Natural Voice', audioSrc: natMp3, vttSrc: natVtt, srclang: lang, trackLabel: `${lang.toUpperCase()} captions`, vttText: natOut.vttText },
          { id: 'accessible', label: 'Screen-Reader Cues', audioSrc: accMp3, vttSrc: accVtt, srclang: lang, trackLabel: `${lang.toUpperCase()} screen-reader captions`, vttText: accOut.vttText },
        ],
      });
      writeAtomic(item.htmlPath, updatedHtml);

      const nextManifest = Staleness.buildTtsProvenanceManifest({
        sourceHtmlPath: item.htmlPath,
        sourceHtml: updatedHtml,
        language: lang,
        model: m.model || model,
        voice: m.voice || voice,
        audioFiles: { naturalMp3: natMp3, naturalVtt: natVtt, accessibleMp3: accMp3, accessibleVtt: accVtt },
        sentences: natOut.timedSentences,
      });
      writeAtomic(item.manifestPath, JSON.stringify(nextManifest, null, 2) + '\n');
      regenerated.push({ htmlPath: item.htmlPath, changedSentences: item.changedSentences, totalSentences: sentPlan.length });
    }
    return { ok: true, staleFound: audit.staleDetails.length, regenerated: regenerated.length, clipsSynthesized, clipsFromCache, details: regenerated };
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

async function runPhaseBStreaming({
  desktopDir = DESKTOP_DEFAULT,
  stateDir = DEFAULT_STATE_DIR,
  provider = 'auto',
  model = DEFAULT_MODEL,
  voice = DEFAULT_VOICE,
  style = DEFAULT_STYLE,
  concurrency = 10,
  slugs = [],
  langs = Exporter.ALL_12_LANGS,
  maxSentencesPerDoc = 140,
  bitrate = '40k',
  skipFresh = true,
  validate = true,
}) {
  const activeProvider = resolveProvider(provider);
  const apiKey = activeProvider === 'aistudio' ? loadApiKeySafely() : '';
  const targets = Applicator.defaultShowcaseTargets(desktopDir);
  const ppsRoot = targets.brief_pps;
  const ppsMlDir = path.join(ppsRoot, 'multilingual');

  if (activeProvider === 'vertex') {
    const sa = VertexTts.loadServiceAccount();
    console.log(`Phase B Provider: Vertex AI (project=${sa.projectId}, location=global, apiVersion=v1beta1, bitrate=${bitrate}, concurrency=${concurrency})`);
  }

  // Default Phase B = all 25 Wave 1 Vital Family Docs (2-digit prefix) + 112 flagship calendar!
  const targetSlugs = slugs.length
    ? slugs
    : fs.readdirSync(ppsMlDir)
        .filter((s) => fs.statSync(path.join(ppsMlDir, s)).isDirectory() && (/^\d{2}_/.test(s) || s === '112_pps_calendar_2026_2027_2page'))
        .sort();

  let totalNewClips = 0;
  let totalCachedClips = 0;
  let totalNewSec = 0;
  let editionsBuilt = 0;
  let editionsSkippedFresh = 0;
  const docErrors = [];

  for (let dIdx = 0; dIdx < targetSlugs.length; dIdx += 1) {
    const slug = targetSlugs[dIdx];
    const docDir = path.join(ppsMlDir, slug);
    if (!fs.existsSync(docDir)) continue;

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `alloflow-pb-${dIdx}-`));
    try {
      const uniqueTasks = new Map();
      function q(lang, text, structural) {
        const clean = String(text || '').trim();
        const k = `${lang}|${structural ? 1 : 0}|${clean}`;
        if (!uniqueTasks.has(k)) uniqueTasks.set(k, { key: k, language: lang, text: clean, structural: Boolean(structural) });
        return k;
      }

      const cueKeys = {};
      for (const lang of langs) {
        const bank = Exporter.STRUCTURAL_CUES[lang] || Exporter.STRUCTURAL_CUES.en;
        cueKeys[lang] = {};
        for (const [ck, ct] of Object.entries(bank)) cueKeys[lang][ck] = q(lang, ct, true);
      }

      const plans = [];
      for (const lang of langs) {
        const htmlPath = path.join(docDir, `accessible_${lang}.html`);
        if (!fs.existsSync(htmlPath)) continue;
        const manifestPath = path.join(docDir, `audio_${lang}.tts_manifest.json`);
        if (skipFresh && fs.existsSync(manifestPath)) {
          const audit = Staleness.auditDocumentFreshness({ htmlPath, manifestPath, language: lang });
          if (audit.status === 'FRESH') {
            editionsSkippedFresh += 1;
            continue;
          }
        }
        const html = fs.readFileSync(htmlPath, 'utf8');
        const sentPlan = Staleness.extractSentencePlan(html, { language: lang, maxSentences: maxSentencesPerDoc });
        if (!sentPlan.length) continue;
        const naturalItems = [];
        const accessibleItems = [];
        for (const s of sentPlan) {
          const bodyKey = q(lang, s.text, false);
          const bodyItem = { taskKey: bodyKey, text: s.text, tag: s.tag, cueKind: s.cueKind, clipId: s.clipId, structural: false };
          naturalItems.push(bodyItem);
          if (s.cueKind && cueKeys[lang][s.cueKind]) {
            const cueText = (Exporter.STRUCTURAL_CUES[lang] || Exporter.STRUCTURAL_CUES.en)[s.cueKind];
            accessibleItems.push({ taskKey: cueKeys[lang][s.cueKind], text: cueText, structural: true, clipId: Exporter.clipHash(lang, cueText, true) });
          }
          accessibleItems.push(bodyItem);
        }
        plans.push({ lang, htmlPath, naturalItems, accessibleItems });
      }

      if (!plans.length) {
        console.log(`[${dIdx + 1}/${targetSlugs.length}] ${slug}: all editions already FRESH (skipped)`);
        continue;
      }

      const tasks = [...uniqueTasks.values()];
      const clipMap = new Map();
      let docNew = 0;
      let docCached = 0;

      await runPool(tasks, concurrency, async (t) => {
        const clip = await ensureSentenceClip({
          text: t.text,
          language: t.language,
          structural: t.structural,
          model,
          voice,
          style,
          stateDir,
          provider: activeProvider,
          apiKey,
          compactCache: true,
          bitrate,
          tmpDir,
        });
        clipMap.set(t.key, clip);
        if (clip.cached) {
          docCached += 1;
          totalCachedClips += 1;
        } else {
          docNew += 1;
          totalNewClips += 1;
          totalNewSec += clip.info.durationSec;
        }
      });

      for (const p of plans) {
        const natMp3Name = `audio_${p.lang}_natural.mp3`;
        const natVttName = `audio_${p.lang}_natural.vtt`;
        const accMp3Name = `audio_${p.lang}_accessible.mp3`;
        const accVttName = `audio_${p.lang}_accessible.vtt`;

        const natItems = p.naturalItems.map((it) => ({ ...it, clip: clipMap.get(it.taskKey) }));
        const accItems = p.accessibleItems.map((it) => ({ ...it, clip: clipMap.get(it.taskKey) }));

        const natOut = stitchSegmentsToMp3AndVtt(natItems, path.join(docDir, natMp3Name), path.join(docDir, natVttName), tmpDir, 90, bitrate);
        const accOut = stitchSegmentsToMp3AndVtt(accItems, path.join(docDir, accMp3Name), path.join(docDir, accVttName), tmpDir, 90, bitrate);

        const legacyMp3 = path.join(docDir, `audio_${p.lang}.mp3`);
        if (fs.existsSync(legacyMp3)) writeAtomic(legacyMp3, fs.readFileSync(path.join(docDir, natMp3Name)));

        const origHtml = fs.readFileSync(p.htmlPath, 'utf8');
        const fp = Staleness.computeHtmlProseFingerprint(origHtml);
        const updatedHtml = upsertSyncedKaraokeWithFingerprint(origHtml, {
          id: `allo-gemini-karaoke-${p.lang}`,
          label: `Listen & Read Along (${p.lang.toUpperCase()} · Gemini 3.8 Flash TTS)`,
          sourceTextFingerprint: fp,
          tracks: [
            { id: 'natural', label: 'Natural Voice', audioSrc: natMp3Name, vttSrc: natVttName, srclang: p.lang, trackLabel: `${p.lang.toUpperCase()} captions`, vttText: natOut.vttText },
            { id: 'accessible', label: 'Screen-Reader Cues', audioSrc: accMp3Name, vttSrc: accVttName, srclang: p.lang, trackLabel: `${p.lang.toUpperCase()} screen-reader captions`, vttText: accOut.vttText },
          ],
        });
        writeAtomic(p.htmlPath, updatedHtml);

        const manifest = Staleness.buildTtsProvenanceManifest({
          sourceHtmlPath: p.htmlPath,
          sourceHtml: updatedHtml,
          language: p.lang,
          model,
          voice,
          audioFiles: { naturalMp3: natMp3Name, naturalVtt: natVttName, accessibleMp3: accMp3Name, accessibleVtt: accVttName },
          sentences: natOut.timedSentences,
        });
        writeAtomic(path.join(docDir, `audio_${p.lang}.tts_manifest.json`), JSON.stringify(manifest, null, 2) + '\n');
        editionsBuilt += 1;
      }

      console.log(`[${dIdx + 1}/${targetSlugs.length}] DONE ${slug}: ${plans.length} editions (${docNew} new, ${docCached} cached | running total: ${totalNewClips} new clips, ${(totalNewSec / 60).toFixed(1)} min, ~$${((totalNewSec / 60) * 0.0136).toFixed(2)})`);
    } catch (err) {
      docErrors.push({ slug, error: String(err && err.message || err) });
      console.error(`[${dIdx + 1}/${targetSlugs.length}] ERR ${slug}:`, err && err.message || err);
    } finally {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    }
  }

  let shaCount = 0;
  let validation = null;
  if (fs.existsSync(path.join(ppsRoot, 'SHA256SUMS.txt'))) {
    shaCount = Applicator.rebuildSha256Sums(ppsRoot);
  }
  if (validate) {
    const v = Validator.validateShowcasePackage({ dir: ppsRoot });
    validation = { root: path.basename(ppsRoot), ok: v.ok, blockers: v.blockers.length, warnings: v.warnings.length };
  }

  return {
    ok: docErrors.length === 0 && (!validation || (validation.ok && validation.warnings === 0)),
    phase: 'B',
    model,
    voice,
    bitrate,
    targetDocs: targetSlugs.length,
    editionsBuilt,
    editionsSkippedFresh,
    totalNewClips,
    totalCachedClips,
    newAudioMinutes: Number((totalNewSec / 60).toFixed(2)),
    estCostUsd: Number(((totalNewSec / 60) * 0.0136).toFixed(2)),
    shaFileCount: shaCount,
    validation,
    docErrors,
  };
}

function parseCliArgs(argv) {
  const out = { phase: '', provider: 'auto', regenStale: false, dir: '', slugs: [], langs: [], concurrency: 6, model: DEFAULT_MODEL, voice: DEFAULT_VOICE, maxSentences: 140, bitrate: '40k', noBriefs: false };
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--phase') out.phase = String(argv[++i] || '').toUpperCase();
    else if (a === '--provider') out.provider = String(argv[++i] || 'auto').toLowerCase();
    else if (a === '--regen-stale') out.regenStale = true;
    else if (a === '--dir') out.dir = argv[++i] || '';
    else if (a === '--slugs') out.slugs = String(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--langs') out.langs = String(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--concurrency') out.concurrency = Math.max(1, Math.min(16, Number(argv[++i]) || 6));
    else if (a === '--model') out.model = argv[++i] || DEFAULT_MODEL;
    else if (a === '--voice') out.voice = argv[++i] || DEFAULT_VOICE;
    else if (a === '--bitrate') out.bitrate = argv[++i] || '40k';
    else if (a === '--max-sentences') out.maxSentences = Math.max(1, Number(argv[++i]) || 140);
    else if (a === '--no-briefs') out.noBriefs = true;
    else if (a === '--help' || a === '-h') out.help = true;
  }
  return out;
}

if (require.main === module) {
  const args = parseCliArgs(process.argv);
  if (args.help || (!args.phase && !args.regenStale)) {
    console.log('Usage:\n  node dev-tools/run_gemini_tts_pipeline.cjs --phase A [--concurrency 5] [--max-sentences 40]\n  node dev-tools/run_gemini_tts_pipeline.cjs --regen-stale --dir <showcaseDir>');
    process.exit(args.help ? 0 : 2);
  }
  (async () => {
    if (args.regenStale) {
      const rep = await regenStaleDirectory({ dir: args.dir, provider: args.provider, model: args.model, voice: args.voice, concurrency: args.concurrency });
      console.log(JSON.stringify(rep, null, 2));
      process.exit(rep.ok ? 0 : 1);
    }
    if (args.phase === 'A') {
      const rep = await runPhaseA({
        provider: args.provider,
        model: args.model,
        voice: args.voice,
        concurrency: args.concurrency,
        slugs: args.slugs.length ? args.slugs : SPOTLIGHT_SLUGS,
        langs: args.langs.length ? args.langs : Exporter.ALL_12_LANGS,
        includeBriefs: !args.noBriefs,
        maxSentencesPerDoc: args.maxSentences,
      });
      console.log(JSON.stringify(rep, null, 2));
      process.exit(rep.ok ? 0 : 1);
    }
    if (args.phase === 'B') {
      const rep = await runPhaseBStreaming({
        provider: args.provider,
        model: args.model,
        voice: args.voice,
        concurrency: args.concurrency,
        slugs: args.slugs,
        langs: args.langs.length ? args.langs : Exporter.ALL_12_LANGS,
        maxSentencesPerDoc: args.maxSentences,
        bitrate: args.bitrate,
      });
      console.log(JSON.stringify(rep, null, 2));
      process.exit(rep.ok ? 0 : 1);
    }
    throw new Error(`Unsupported --phase: ${args.phase}`);
  })().catch((err) => {
    console.error('PIPELINE ERROR:', err && err.message || err);
    process.exit(1);
  });
}

module.exports = {
  runPhaseA,
  runPhaseBStreaming,
  regenStaleDirectory,
  ensureSentenceClip,
  upsertSyncedKaraokeWithFingerprint,
};

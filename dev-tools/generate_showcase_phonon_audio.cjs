#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Showcase v10.5 — Fast Local ONNX Neural Audio & Exact Sentence Karaoke Generator.
 *
 * Uses AlloFlow's exact pure-JS English G2P (`runtime_assets/tts/us.plx2` + `misaki-lite` +
 * `tokenizer.json` extracted directly from `kokoro_fast_tts_loader.js`) paired with native
 * Python `onnxruntime` + `ffmpeg` to synthesize sentence-by-sentence neural audio using any
 * of the 10 Apache-2.0 local ONNX fast voices in `runtime_assets/tts/`:
 *   - af_wren_fast   (~5.3 MB, Phonon / Pocket-TTS, DEFAULT — Clear, articulate US female)
 *   - af_heart_fast  (~2.3 MB, Paradee-8M / Kokoro-82M)
 *   - af_hadley_fast, af_everly_fast, am_trevor_fast, am_miles_fast,
 *     bf_bryony_fast, bf_maeve_fast, bm_hugh_fast (~5.3 MB), bm_edwin_fast (~6.5 MB)
 *
 * Writes `06_AUDIO_PHONON_EN.mp3` and embeds exact millisecond karaoke cues directly into
 * the accessible HTML via `UdlBar.injectSyncedReadAlongPlayer` (`--embed-cues-only`, ON by
 * default so large showcases like PPS do not add 990 extra `.vtt` files toward Cloudflare
 * Pages' 20,000-file deployment cap). Fully resumable in batches and shardable via
 * `--slice-start <n>` / `--slice-end <n>` (half-open `[start, end)` on sorted doc folders).
 *
 * Usage:
 *   node dev-tools/generate_showcase_phonon_audio.cjs --dir <showcase-dir> [options]
 *     --voice af_wren_fast|wren|af_hadley_fast|...      (default: af_wren_fast)
 *     --speed 1.0                                       (0.5–2.0, default: 1.0)
 *     --slice-start 0                                   (inclusive index on sorted doc folders)
 *     --slice-end 330                                   (exclusive index on sorted doc folders)
 *     --max-docs 0                                      (0 = all English docs in slice)
 *     --max-sents 45                                    (default: 45)
 *     --max-chars 7000                                  (default: 7000)
 *     --batch-size 25                                   (resumable batch size, default: 25)
 *     --write-vtt                                       (also write .vtt; default embed-cues-only)
 *     --skip-sums                                       (skip refreshing SHA256SUMS.txt)
 *     --force                                           (overwrite existing PHONON / GEMINI38 audio)
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const UdlBar = require(path.join(REPO_ROOT, 'desktop', 'mcp', 'remediation_udl_reader_bar.cjs'));
const ReaderV10 = require('./showcase-core/reader_v10_injector.cjs');

const DEFAULT_VOICE_ID = 'af_wren_fast';
const OUTPUT_MP3_NAME = '06_AUDIO_PHONON_EN.mp3';
const OUTPUT_VTT_NAME = '06_AUDIO_PHONON_EN.vtt';

let _g2pRuntimePromise = null;

async function loadG2pRuntime() {
  if (_g2pRuntimePromise) return _g2pRuntimePromise;
  _g2pRuntimePromise = (async () => {
    const loaderPath = path.join(REPO_ROOT, 'kokoro_fast_tts_loader.js');
    const loaderSrc = fs.readFileSync(loaderPath, 'utf8');
    let workerSrc = null;
    const win = {
      location: { href: 'http://localhost/' },
      __alloCreateVerifiedWorker: async (_id, src) => {
        workerSrc = src;
        throw new Error('__CAPTURED_WORKER__');
      },
    };
    vm.runInNewContext(loaderSrc, {
      window: win,
      navigator: { userAgent: 'Node' },
      document: { documentElement: { dataset: {} } },
      URL,
      console,
      setTimeout,
      clearTimeout,
      performance,
      TextDecoder,
      TextEncoder,
      Uint8Array,
      Int32Array,
      Float32Array,
      BigInt64Array,
      ArrayBuffer,
      DataView,
      Blob: class {},
      DOMException: Error,
    });
    const api = win._kokoroFastTTS;
    try {
      await api.init(null, 'af_heart_fast');
    } catch (e) {
      if (!e || e.message !== '__CAPTURED_WORKER__') throw e;
    }
    if (!workerSrc) throw new Error('Failed to extract pure-JS G2P worker from kokoro_fast_tts_loader.js');

    const exposed = {};
    vm.runInNewContext(
      `${workerSrc}\n;__expose({ parsePlx2, loadTokenizer, useFullLexicon, g2p, tokenize, splitPhonemes, splitSentences, normalizeK12SpeechText, ASSETS, SR });`,
      {
        self: { postMessage: () => {}, addEventListener: () => {} },
        console,
        performance,
        TextDecoder,
        TextEncoder,
        Uint8Array,
        Int32Array,
        Float32Array,
        Float64Array,
        BigInt64Array,
        ArrayBuffer,
        DataView,
        URL,
        Math,
        JSON,
        Map,
        Set,
        Promise,
        Error,
        Number,
        String,
        Array,
        Object,
        RegExp,
        BigInt,
        __expose: (obj) => Object.assign(exposed, obj),
      }
    );

    const tokJson = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'runtime_assets', 'tts', 'tokenizer.json'), 'utf8'));
    const lexBuf = fs.readFileSync(path.join(REPO_ROOT, 'runtime_assets', 'tts', 'us.plx2'));
    await exposed.loadTokenizer(tokJson);
    const lex = exposed.parsePlx2(new Uint8Array(lexBuf), { wasmBytes: null });
    exposed.useFullLexicon(lex, { get: () => undefined, has: () => false, raw: () => undefined });

    return {
      ...exposed,
      voicesList: api.voices,
      resolveVoice: api.resolveVoice,
    };
  })();
  return _g2pRuntimePromise;
}

function resolveVoiceSpec(rt, requestedVoice) {
  const raw = String(requestedVoice || DEFAULT_VOICE_ID).trim().toLowerCase();
  const id = rt.resolveVoice(raw || DEFAULT_VOICE_ID);
  const spec = rt.ASSETS.voices[id];
  if (!spec) throw new Error(`Unknown fast ONNX voice: ${requestedVoice}`);
  const meta = (rt.voicesList || []).find((v) => v.id === id) || {};
  return {
    ...spec,
    label: meta.label || `${spec.name} (${spec.sizeLabel})`,
    modelAbsPath: path.join(REPO_ROOT, spec.path),
  };
}

const PY_BATCH_PHONON = `
import json, math, os, subprocess, sys, tempfile, time, wave
import numpy as np
import onnxruntime as ort

manifest_path = sys.argv[1]
payload = json.loads(open(manifest_path, 'r', encoding='utf-8').read())
jobs = payload['jobs']
sr = int(payload.get('sampleRate', 24000))
pause_sec = float(payload.get('pauseSec', 0.22))
fade_in_ms = 2.0
fade_out_ms = 6.0

sessions = {}
def get_session(model_path, opt_level):
    key = (model_path, opt_level)
    if key not in sessions:
        so = ort.SessionOptions()
        so.intra_op_num_threads = max(1, min(4, os.cpu_count() or 2))
        so.inter_op_num_threads = 1
        so.graph_optimization_level = (
            ort.GraphOptimizationLevel.ORT_ENABLE_ALL
            if opt_level == 'all'
            else ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
        )
        sessions[key] = ort.InferenceSession(model_path, sess_options=so, providers=['CPUExecutionProvider'])
    return sessions[key]

def apply_voice_level_and_edges(samples, gain_db, sample_rate):
    g = math.pow(10.0, float(gain_db) / 20.0)
    x = np.asarray(samples, dtype=np.float32).reshape(-1) * np.float32(g)
    ax = np.abs(x)
    over = ax > 0.9
    if np.any(over):
        x = np.where(over, np.sign(x) * (0.9 + 0.1 * np.tanh((ax - 0.9) / 0.1)), x)
    n = len(x)
    if n > 3:
        half = n // 2
        fi = min(int(sample_rate * (fade_in_ms / 1000.0)), half)
        fo = min(int(sample_rate * (fade_out_ms / 1000.0)), half)
        if fi > 0:
            idx = np.arange(fi, dtype=np.float32)
            x[:fi] *= 0.5 * (1.0 - np.cos(math.pi * idx / fi))
        if fo > 0:
            idx = np.arange(fo, dtype=np.float32)
            x[n - fo:] *= 0.5 * (1.0 - np.cos(math.pi * (fo - 1 - idx) / fo))
    x = np.clip(x, -1.0, 1.0)
    return (np.where(x < 0, x * 32768.0, x * 32767.0)).astype(np.int16)

def fmt_vtt(sec):
    ms = int(round(max(0.0, sec) * 1000))
    h = ms // 3600000
    m = (ms % 3600000) // 60000
    s = (ms % 60000) // 1000
    r = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d}.{r:03d}"

pause_pcm = np.zeros(int(round(sr * pause_sec)), dtype=np.int16).tobytes()
results = []
errors = 0

for job in jobs:
    t0 = time.time()
    try:
        sess = get_session(job['modelPath'], job.get('optLevel', 'basic'))
        speed_arr = np.array([float(job.get('speed', 1.0))], dtype=np.float32)
        gain_db = float(job.get('gainDb', 0.0))
        cues = []
        pcm_parts = []
        cursor = 0.0

        for sent in job['sentences']:
            sent_waves = []
            for id_chunk in sent['chunks']:
                if not id_chunk:
                    continue
                ids = np.array([id_chunk], dtype=np.int64)
                out = sess.run(None, {'input_ids': ids, 'speed': speed_arr})[0]
                wav = np.asarray(out, dtype=np.float32).reshape(-1)
                if len(wav) > 0:
                    sent_waves.append(wav)
            if not sent_waves:
                continue
            combined = np.concatenate(sent_waves) if len(sent_waves) > 1 else sent_waves[0]
            pcm16 = apply_voice_level_and_edges(combined, gain_db, sr)
            dur = len(pcm16) / float(sr)
            start = round(cursor, 3)
            end = round(cursor + dur, 3)
            cues.append({'start': start, 'end': end, 'text': sent['text']})
            pcm_parts.append(pcm16.tobytes())
            if len(job['sentences']) > 1:
                pcm_parts.append(pause_pcm)
                cursor = cursor + dur + pause_sec
            else:
                cursor = cursor + dur

        if not cues:
            raise RuntimeError('No audio synthesized')

        os.makedirs(os.path.dirname(os.path.abspath(job['mp3Path'])), exist_ok=True)
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tf:
            wav_path = tf.name
        try:
            with wave.open(wav_path, 'wb') as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(sr)
                for chunk in pcm_parts:
                    wf.writeframes(chunk)
            subprocess.run([
                'ffmpeg', '-v', 'error', '-y', '-i', wav_path,
                '-map_metadata', '-1', '-ac', '1', '-ar', str(sr),
                '-codec:a', 'libmp3lame', '-b:a', '48k', job['mp3Path']
            ], check=True)
        finally:
            if os.path.exists(wav_path):
                os.remove(wav_path)

        if job.get('vttPath'):
            vtt_lines = ['WEBVTT', '']
            for idx, c in enumerate(cues, 1):
                vtt_lines.append(str(idx))
                vtt_lines.append(f"{fmt_vtt(c['start'])} --> {fmt_vtt(c['end'])}")
                vtt_lines.append(c['text'].replace('\\n', ' '))
                vtt_lines.append('')
            with open(job['vttPath'], 'w', encoding='utf-8') as fv:
                fv.write('\\n'.join(vtt_lines))

        results.append({
            'id': job.get('id') or job.get('slug'),
            'ok': True,
            'mp3Path': job['mp3Path'],
            'bytes': os.path.getsize(job['mp3Path']),
            'durationSec': round(cursor, 2),
            'elapsedSec': round(time.time() - t0, 3),
            'cues': cues,
        })
    except Exception as e:
        errors += 1
        results.append({
            'id': job.get('id') or job.get('slug'),
            'ok': False,
            'error': str(e),
        })

out_path = payload['outPath']
with open(out_path, 'w', encoding='utf-8') as fo:
    json.dump({'generated': sum(1 for r in results if r['ok']), 'errors': errors, 'results': results}, fo)
print(json.dumps({'generated': sum(1 for r in results if r['ok']), 'errors': errors}))
`;

async function tokenizeSentences(rt, sentences) {
  const prepared = [];
  for (const raw of sentences) {
    const text = String(raw || '').trim();
    if (!text) continue;
    const cleaned = rt.normalizeK12SpeechText(text);
    if (!cleaned) continue;
    const subSents = rt.splitSentences(cleaned);
    const chunks = [];
    for (const sub of subSents) {
      const ps = await rt.g2p(sub);
      if (!ps) continue;
      for (const pc of rt.splitPhonemes(ps)) {
        const ids = Array.from(rt.tokenize(pc));
        if (ids.length) chunks.push(ids);
      }
    }
    if (chunks.length) prepared.push({ text, chunks });
  }
  return prepared;
}

function runPythonBatch(jobs, sampleRate = 24000, pauseSec = 0.22) {
  const stamp = `${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const manifestPath = path.join(os.tmpdir(), `alloflow_phonon_in_${stamp}.json`);
  const outPath = path.join(os.tmpdir(), `alloflow_phonon_out_${stamp}.json`);
  fs.writeFileSync(manifestPath, JSON.stringify({ jobs, sampleRate, pauseSec, outPath }), 'utf8');
  try {
    execFileSync('py', ['-3', '-c', PY_BATCH_PHONON, manifestPath], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
      windowsHide: true,
    });
    return JSON.parse(fs.readFileSync(outPath, 'utf8'));
  } finally {
    try { fs.unlinkSync(manifestPath); } catch {}
    try { fs.unlinkSync(outPath); } catch {}
  }
}

async function synthesizePassagesBatch(items) {
  const rt = await loadG2pRuntime();
  const jobs = [];
  for (const item of items) {
    const spec = resolveVoiceSpec(rt, item.voiceId || DEFAULT_VOICE_ID);
    const sents = Array.isArray(item.sentences)
      ? item.sentences
      : rt.splitSentences(String(item.text || '').trim());
    const prepared = await tokenizeSentences(rt, sents);
    jobs.push({
      id: item.id || spec.id,
      slug: item.id || spec.id,
      voiceId: spec.id,
      modelPath: spec.modelAbsPath,
      optLevel: spec.optLevel || 'basic',
      gainDb: spec.gainDb || 0,
      speed: item.speed || 1.0,
      sentences: prepared,
      mp3Path: item.mp3Path,
      vttPath: item.vttPath || null,
    });
  }
  return runPythonBatch(jobs, rt.SR || 24000, 0.22);
}

function extractSentences(html, maxSents = 45, maxChars = 7000) {
  const s = String(html || '');
  const mainMatch = s.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let body = mainMatch ? mainMatch[1] : s;
  body = body
    .replace(/<(?:script|style|nav|aside)\b[^>]*>[\s\S]*?<\/(?:script|style|nav|aside)>/gi, ' ')
    .replace(/<(?:section|div)\b[^>]*(?:data-allo-(?:udl-bar|karaoke|recorded-audio|v10-speech|review-chrome|low-vision-bar)|class="[^"]*\b(?:allo-translation-draft-banner|allo-udl-bar|allo-karaoke)\b[^"]*")[^>]*>[\s\S]*?<\/(?:section|div)>/gi, ' ')
    .replace(/<\/(?:h[1-6]|p|li|tr|div|section|blockquote|figcaption)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&mdash;|&ndash;/gi, ' - ')
    .replace(/https?:\/\/\S+/gi, 'link')
    .replace(/[ \t]+/g, ' ');

  const rawLines = body.split(/\n+/).map((l) => l.trim()).filter((l) => l.length >= 6);
  const sents = [];
  let chars = 0;
  for (const line of rawLines) {
    const parts = line.split(/(?<=[.!?])\s+/).map((p) => p.trim()).filter((p) => p.length >= 5);
    for (const p of parts) {
      const clipped = p.length > 260 ? p.slice(0, 257).trim() + '...' : p;
      if (chars + clipped.length > maxChars || sents.length >= maxSents) break;
      sents.push(clipped);
      chars += clipped.length;
    }
    if (chars >= maxChars || sents.length >= maxSents) break;
  }
  return sents;
}

function findWebHtml(docDir) {
  const files = fs.readdirSync(docDir);
  const slugHtml = `${path.basename(docDir).toLowerCase()}.html`;
  return files.find((f) => /^03_ACCESSIBLE_WEB_VERSION\.html$/i.test(f))
    || files.find((f) => /^0[13]_.*(?:ACCESSIBLE|REMEDIATED).*\.html$/i.test(f))
    || files.find((f) => f.toLowerCase() === slugHtml)
    || files.find((f) => /\.html$/i.test(f) && !/^(?:04_|05_|08_SPEECH_WALKTHROUGH|03_VALIDATION)|before_after|audit|review/i.test(f))
    || null;
}

function collectDocDirs(showcaseDir) {
  const out = [];
  for (const sub of ['remediated_documents', 'docs']) {
    const sp = path.join(showcaseDir, sub);
    if (!fs.existsSync(sp) || !fs.lstatSync(sp).isDirectory()) continue;
    for (const e of fs.readdirSync(sp, { withFileTypes: true })) {
      if (!e.isSymbolicLink() && e.isDirectory()) out.push(path.join(sp, e.name));
    }
  }
  return out.sort();
}

function wireEmbeddedKaraokeHtml(webPath, { mp3File, engineLabel, cues, lang = 'en' }) {
  const orig = fs.readFileSync(webPath, 'utf8');
  let html = orig;
  if (!html.includes('data-allo-udl-bar="1"') && !html.includes('id="allo-lv-bar"')) {
    html = ReaderV10.ensureInteractiveCsp(html, true);
    html = UdlBar.injectUdlReaderToolbar(html, { includeReadingRuler: true });
  }
  html = ReaderV10.stripSpeechFallback(html);
  html = ReaderV10.stripRecordedAudioPlayer(html);
  if (html.includes('data-allo-karaoke="1"')) {
    html = UdlBar.removeSyncedReadAlongPlayer(html);
  }
  html = ReaderV10.ensureInteractiveCsp(html, true);
  html = UdlBar.injectSyncedReadAlongPlayer(html, {
    id: 'allo-v10-karaoke',
    label: `Listen & Read Along (${lang.toUpperCase()} · ${engineLabel})`,
    audioSrc: mp3File,
    cues,
    srclang: lang,
  });
  if (html !== orig) {
    fs.writeFileSync(webPath, html, 'utf8');
    return true;
  }
  return false;
}

function refreshSha256Sums(showcaseDir) {
  const sumsPath = path.join(showcaseDir, 'SHA256SUMS.txt');
  if (!fs.existsSync(sumsPath)) return 0;
  const files = [];
  const stack = [showcaseDir];
  while (stack.length) {
    const cur = stack.pop();
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      if (ent.isSymbolicLink()) continue;
      const fp = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        if (['.git', 'node_modules', '.wrangler'].includes(ent.name)) continue;
        stack.push(fp);
      } else if (ent.isFile() && fp !== sumsPath && !/\.tmp-\d+-\d+$/.test(ent.name)) {
        files.push(fp);
      }
    }
  }
  files.sort((a, b) => a.localeCompare(b));
  const lines = files.map((fp) => `${crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex')}  ${path.relative(showcaseDir, fp).replace(/\\/g, '/')}`);
  fs.writeFileSync(sumsPath, lines.join('\n') + '\n', 'utf8');
  return lines.length;
}

async function processShowcase(showcaseDir, opts = {}) {
  const rt = await loadG2pRuntime();
  const spec = resolveVoiceSpec(rt, opts.voice || DEFAULT_VOICE_ID);
  const engineLabel = `${spec.name} Neural TTS`;
  const absDir = path.resolve(showcaseDir);
  const allDocs = collectDocDirs(absDir);
  const hasStart = opts.sliceStart != null && Number.isFinite(Number(opts.sliceStart));
  const hasEnd = opts.sliceEnd != null && Number.isFinite(Number(opts.sliceEnd));
  const sliceStart = hasStart ? Math.max(0, Math.floor(Number(opts.sliceStart))) : 0;
  const sliceEnd = hasEnd ? Math.min(allDocs.length, Math.max(sliceStart, Math.floor(Number(opts.sliceEnd)))) : allDocs.length;
  const docs = allDocs.slice(sliceStart, sliceEnd);
  const embedCuesOnly = opts.embedCuesOnly !== false;
  const maxDocs = Number(opts.maxDocs) || 0;
  const batchSize = Math.max(1, Number(opts.batchSize) || 25);

  const pending = [];
  let skippedExisting = 0;
  let skippedNonEn = 0;

  for (const d of docs) {
    const webFile = findWebHtml(d);
    if (!webFile) continue;
    const fl = fs.readdirSync(d);
    const hasGemini = fl.some((f) => /GEMINI38.*\.mp3$/i.test(f));
    const mp3Path = path.join(d, OUTPUT_MP3_NAME);
    const webPath = path.join(d, webFile);
    const html = fs.readFileSync(webPath, 'utf8');
    const alreadyWired = fs.existsSync(mp3Path) && fs.statSync(mp3Path).size > 2048
      && html.includes('data-allo-karaoke="1"') && html.includes(OUTPUT_MP3_NAME);

    if (!opts.force && (hasGemini || alreadyWired)) {
      skippedExisting++;
      continue;
    }

    const langMatch = html.match(/<html\b[^>]*\blang\s*=\s*["']([^"']+)["']/i);
    const lang = (langMatch ? langMatch[1] : 'en').toLowerCase();
    if (!lang.startsWith('en')) {
      skippedNonEn++;
      continue;
    }

    const sentences = extractSentences(html, opts.maxSents || 45, opts.maxChars || 7000);
    if (!sentences.length) continue;

    pending.push({
      dir: d,
      slug: path.basename(d),
      webPath,
      mp3Path,
      vttPath: embedCuesOnly ? null : path.join(d, OUTPUT_VTT_NAME),
      sentences,
    });
    if (maxDocs > 0 && pending.length >= maxDocs) break;
  }

  let generated = 0;
  let wired = 0;
  let errors = 0;

  for (let i = 0; i < pending.length; i += batchSize) {
    const slice = pending.slice(i, i + batchSize);
    const pyJobs = [];
    for (const item of slice) {
      const prepared = await tokenizeSentences(rt, item.sentences);
      if (!prepared.length) continue;
      pyJobs.push({
        id: item.slug,
        slug: item.slug,
        modelPath: spec.modelAbsPath,
        optLevel: spec.optLevel || 'basic',
        gainDb: spec.gainDb || 0,
        speed: Number(opts.speed) || 1.0,
        sentences: prepared,
        mp3Path: item.mp3Path,
        vttPath: item.vttPath,
      });
    }
    if (!pyJobs.length) continue;
    const batchRes = runPythonBatch(pyJobs, rt.SR || 24000, 0.22);
    const byId = new Map((batchRes.results || []).map((r) => [r.id, r]));
    for (const item of slice) {
      const r = byId.get(item.slug);
      if (!r || !r.ok) {
        errors++;
        continue;
      }
      generated++;
      wireEmbeddedKaraokeHtml(item.webPath, {
        mp3File: OUTPUT_MP3_NAME,
        engineLabel,
        cues: r.cues || [],
        lang: 'en',
      });
      wired++;
    }
    console.log(`[PHONON-TTS] ${path.basename(absDir)} batch ${Math.min(i + batchSize, pending.length)}/${pending.length}: generated=${generated} wired=${wired} errors=${errors}`);
  }

  if (wired > 0 && !opts.skipSums) {
    refreshSha256Sums(absDir);
  }

  return {
    showcase: path.basename(absDir),
    voice: spec.id,
    engineLabel,
    embedCuesOnly,
    sliceStart,
    sliceEnd,
    totalDocsInShowcase: allDocs.length,
    sliceDocs: docs.length,
    attempted: pending.length,
    generated,
    wired,
    skippedExisting,
    skippedNonEn,
    errors,
  };
}

async function main() {
  const opts = {
    dirs: [],
    voice: DEFAULT_VOICE_ID,
    speed: 1.0,
    sliceStart: null,
    sliceEnd: null,
    maxDocs: 0,
    maxSents: 45,
    maxChars: 7000,
    batchSize: 25,
    embedCuesOnly: true,
    skipSums: false,
    force: false,
  };
  for (let i = 2; i < process.argv.length; i++) {
    const a = process.argv[i];
    if (a === '--dir' && i + 1 < process.argv.length) opts.dirs.push(process.argv[++i]);
    else if (a === '--voice' && i + 1 < process.argv.length) opts.voice = process.argv[++i];
    else if (a === '--speed' && i + 1 < process.argv.length) opts.speed = Number(process.argv[++i]) || 1.0;
    else if (a === '--slice-start' && i + 1 < process.argv.length) opts.sliceStart = Number(process.argv[++i]);
    else if (a === '--slice-end' && i + 1 < process.argv.length) opts.sliceEnd = Number(process.argv[++i]);
    else if (a === '--max-docs' && i + 1 < process.argv.length) opts.maxDocs = Number(process.argv[++i]) || 0;
    else if (a === '--max-sents' && i + 1 < process.argv.length) opts.maxSents = Number(process.argv[++i]) || 45;
    else if (a === '--max-chars' && i + 1 < process.argv.length) opts.maxChars = Number(process.argv[++i]) || 7000;
    else if (a === '--batch-size' && i + 1 < process.argv.length) opts.batchSize = Number(process.argv[++i]) || 25;
    else if (a === '--write-vtt') opts.embedCuesOnly = false;
    else if (a === '--embed-cues-only') opts.embedCuesOnly = true;
    else if (a === '--skip-sums') opts.skipSums = true;
    else if (a === '--force') opts.force = true;
  }
  if (!opts.dirs.length) {
    console.error('Usage: node dev-tools/generate_showcase_phonon_audio.cjs --dir <showcase-dir> [--voice af_wren_fast] [--slice-start 0 --slice-end 330] [--max-docs 0] [--embed-cues-only|--write-vtt]');
    process.exit(1);
  }
  for (const d of opts.dirs) {
    const t0 = Date.now();
    const res = await processShowcase(d, opts);
    console.log(JSON.stringify({ ...res, elapsedSec: +((Date.now() - t0) / 1000).toFixed(2) }, null, 2));
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = {
  loadG2pRuntime,
  resolveVoiceSpec,
  synthesizePassagesBatch,
  processShowcase,
  extractSentences,
  wireEmbeddedKaraokeHtml,
  DEFAULT_VOICE_ID,
  OUTPUT_MP3_NAME,
};

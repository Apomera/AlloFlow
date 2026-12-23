#!/usr/bin/env node
'use strict';

/**
 * AlloFlow — Local Gemini Canvas Free-Quota TTS Pack Importer (Wave 57).
 *
 * Consumes a portable `alloflow.canvas_tts_pack.v1` JSON file exported from
 * `AlloFlow_Canvas_TTS_Studio.jsx`, validates every RIFF/WAVE clip, populates
 * the Wave 57 mode-independent shared narration cache (`narration-cache/clips-v1/`),
 * and stitches gapless ffmpeg loudness-normalized (`loudnorm`) MP3 + exact-timing
 * WebVTT (.vtt) karaoke files for BOTH `natural` and `accessible` modes.
 *
 * Zero external npm dependencies. Uses local `ffmpeg` + built-in Node crypto/fs.
 * Advisory helper only (`complianceClaim: false`).
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const Narration = require(path.join(__dirname, '..', 'desktop', 'mcp', 'remediation_narration.cjs'));

const PACK_SCHEMA = 'alloflow.canvas_tts_pack.v1';
const REPORT_SCHEMA = 'alloflow.canvas_tts_import_report.v1';
const MAX_PACK_BYTES = 250 * 1024 * 1024;
const MAX_CLIP_BYTES = 25 * 1024 * 1024;
const DEFAULT_SAMPLE_RATE = 24000;
const DEFAULT_FFMPEG = 'ffmpeg';

function safeReviver(key, value) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
  return value;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function sanitizeRelOut(raw) {
  const s = String(raw || '').trim().replace(/\\/g, '/').replace(/^\/+/, '');
  if (!s || /[\u0000-\u001f\u007f]/.test(s)) return '';
  if (/^[A-Za-z]:/.test(s)) return '';
  const parts = s.split('/').filter(Boolean);
  if (!parts.length || parts.some((p) => p === '.' || p === '..')) return '';
  if (!parts.every((p) => /^[A-Za-z0-9._-]+$/.test(p))) return '';
  return parts.join('/');
}

function resolveInside(baseDir, relPath) {
  const base = path.resolve(baseDir);
  const full = path.resolve(base, relPath);
  const rel = path.relative(base, full);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Refusing output path outside target directory: ${relPath}`);
  }
  return full;
}

/**
 * Strictly parse a RIFF/WAVE PCM buffer and compute exact duration.
 * @param {Buffer} buf
 * @returns {{ sampleRate: number, channels: number, bitsPerSample: number, audioFormat: number, dataOffset: number, dataBytes: number, durationSec: number }}
 */
function parseWavBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 44) {
    throw new Error('WAV buffer too short (< 44 bytes).');
  }
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error('Invalid WAV header (missing RIFF/WAVE signature).');
  }
  let offset = 12;
  let fmt = null;
  let dataOffset = -1;
  let dataBytes = 0;
  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    const bodyStart = offset + 8;
    const bodyEnd = bodyStart + chunkSize;
    if (bodyEnd > buf.length) {
      throw new Error(`Truncated WAV chunk "${chunkId}" (declared ${chunkSize} B).`);
    }
    if (chunkId === 'fmt ' && chunkSize >= 16) {
      fmt = {
        audioFormat: buf.readUInt16LE(bodyStart),
        channels: buf.readUInt16LE(bodyStart + 2),
        sampleRate: buf.readUInt32LE(bodyStart + 4),
        bitsPerSample: buf.readUInt16LE(bodyStart + 14),
      };
    } else if (chunkId === 'data') {
      dataOffset = bodyStart;
      dataBytes = chunkSize;
    }
    offset = bodyEnd + (chunkSize % 2);
  }
  if (!fmt || dataOffset < 0 || dataBytes <= 0) {
    throw new Error('WAV missing required fmt or non-empty data chunk.');
  }
  if (fmt.sampleRate < 8000 || fmt.sampleRate > 96000 || fmt.channels < 1 || fmt.channels > 2 || fmt.bitsPerSample < 8) {
    throw new Error(`Unsupported WAV format: ${fmt.sampleRate}Hz ${fmt.channels}ch ${fmt.bitsPerSample}bit.`);
  }
  const bytesPerSec = fmt.sampleRate * fmt.channels * (fmt.bitsPerSample / 8);
  const durationSec = bytesPerSec > 0 ? dataBytes / bytesPerSec : 0;
  if (!(durationSec > 0)) throw new Error('WAV has zero duration.');
  return { ...fmt, dataOffset, dataBytes, durationSec };
}

function formatVttTimestamp(sec) {
  const clamped = Math.max(0, Number(sec) || 0);
  const totalMs = Math.round(clamped * 1000);
  const h = Math.floor(totalMs / 3600000);
  const m = Math.floor((totalMs % 3600000) / 60000);
  const s = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
}

function buildExactWebVtt(cueList) {
  const lines = ['WEBVTT', ''];
  let idx = 1;
  for (const c of cueList) {
    const cleanText = String(c.text || '').replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanText || !(c.end >= c.start)) continue;
    lines.push(String(idx++));
    lines.push(`${formatVttTimestamp(c.start)} --> ${formatVttTimestamp(c.end)}`);
    lines.push(cleanText);
    lines.push('');
  }
  return lines.join('\n');
}

function makeSilenceWav(durationMs, sampleRate = DEFAULT_SAMPLE_RATE) {
  const samples = Math.max(0, Math.round((sampleRate * durationMs) / 1000));
  const dataBytes = samples * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  return { buf, durationSec: samples / sampleRate };
}

function normalizeClipTo24kMonoWav(wavBuf, tmpDir, id, ffmpegBin) {
  const info = parseWavBuffer(wavBuf);
  if (info.audioFormat === 1 && info.sampleRate === DEFAULT_SAMPLE_RATE && info.channels === 1 && info.bitsPerSample === 16) {
    return { buf: wavBuf, info };
  }
  const srcPath = path.join(tmpDir, `${id}_in.wav`);
  const dstPath = path.join(tmpDir, `${id}_24k.wav`);
  fs.writeFileSync(srcPath, wavBuf);
  execFileSync(ffmpegBin, ['-y', '-loglevel', 'error', '-i', srcPath, '-ar', String(DEFAULT_SAMPLE_RATE), '-ac', '1', '-c:a', 'pcm_s16le', dstPath], { stdio: 'pipe' });
  const normBuf = fs.readFileSync(dstPath);
  return { buf: normBuf, info: parseWavBuffer(normBuf) };
}

function encodeWavToMp3(wavPath, mp3Path, ffmpegBin, { loudnorm = false, bitrate = '64k' } = {}) {
  fs.mkdirSync(path.dirname(mp3Path), { recursive: true });
  const args = ['-y', '-loglevel', 'error', '-i', wavPath];
  if (loudnorm) {
    args.push('-af', 'loudnorm=I=-16:TP=-1.5:LRA=11');
  }
  args.push('-ar', String(DEFAULT_SAMPLE_RATE), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', bitrate, mp3Path);
  execFileSync(ffmpegBin, args, { stdio: 'pipe' });
  return fs.readFileSync(mp3Path);
}

/**
 * Stitch ordered PCM16 24kHz mono WAV buffers directly in memory (gapless, deterministic).
 */
function concatPcm24kMonoWavs(segments) {
  const chunks = [];
  let totalDataBytes = 0;
  for (const seg of segments) {
    const info = parseWavBuffer(seg.buf);
    if (info.audioFormat !== 1 || info.sampleRate !== DEFAULT_SAMPLE_RATE || info.channels !== 1 || info.bitsPerSample !== 16) {
      throw new Error(`Expected normalized 24kHz mono PCM16 WAV for stitching.`);
    }
    const pcm = seg.buf.subarray(info.dataOffset, info.dataOffset + info.dataBytes);
    chunks.push(pcm);
    totalDataBytes += pcm.length;
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + totalDataBytes, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(DEFAULT_SAMPLE_RATE, 24);
  header.writeUInt32LE(DEFAULT_SAMPLE_RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(totalDataBytes, 40);
  return Buffer.concat([header, ...chunks], 44 + totalDataBytes);
}

function writeAtomic(targetPath, data) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmp = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, targetPath);
}

function importCanvasTtsPack(opts = {}) {
  const packData = opts.packData || (() => {
    if (!opts.packPath) throw new Error('importCanvasTtsPack requires packPath or packData.');
    const abs = path.resolve(opts.packPath);
    const st = fs.statSync(abs);
    if (!st.isFile() || st.size > MAX_PACK_BYTES) {
      throw new Error(`Pack file missing or exceeds ${MAX_PACK_BYTES} bytes.`);
    }
    return JSON.parse(fs.readFileSync(abs, 'utf8'), safeReviver);
  })();

  if (!packData || typeof packData !== 'object' || packData.schema !== PACK_SCHEMA) {
    throw new Error(`Unsupported pack schema: expected "${PACK_SCHEMA}".`);
  }
  const clips = Array.isArray(packData.clips) ? packData.clips : [];
  const jobs = Array.isArray(packData.jobs) ? packData.jobs : [];
  const outDir = path.resolve(String(opts.outDir || path.join(os.tmpdir(), 'alloflow-canvas-tts-out')));
  const stateDir = path.resolve(String(opts.stateDir || path.join(outDir, '_state')));
  const runtimeHash = String(opts.runtimeHash || 'canvas-tts-v1').trim();
  const ffmpegBin = String(opts.ffmpegBin || DEFAULT_FFMPEG);
  const loudnorm = opts.loudnorm !== false;
  const interClipPauseMs = Number.isFinite(Number(opts.interClipPauseMs)) ? Math.max(0, Math.min(2000, Number(opts.interClipPauseMs))) : 90;
  const defaultModel = String(packData.model || 'gemini-3.8-flash-tts');
  const defaultVoice = String(packData.voice || 'Kore');

  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(stateDir, { recursive: true });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-canvas-imp-'));
  const clipMap = new Map();
  let clipsImported = 0;
  let clipsReused = 0;
  const clipsInvalid = [];

  try {
    // 1. Validate & populate mode-independent shared clip cache (v5)
    for (let i = 0; i < clips.length; i += 1) {
      const c = clips[i];
      if (!c || typeof c !== 'object') { clipsInvalid.push({ index: i, reason: 'not-object' }); continue; }
      const clipId = String(c.clipId || '').trim();
      const text = String(c.text || '').trim();
      const b64 = String(c.wavBase64 || '').replace(/^data:audio\/[a-z0-9.+-]+;base64,/i, '').trim();
      if (!clipId || !text || !b64) {
        clipsInvalid.push({ clipId: clipId || `#${i}`, reason: 'missing-fields' });
        continue;
      }
      const language = String(c.language || 'en').trim() || 'en';
      const model = String(c.model || defaultModel).trim() || defaultModel;
      const voice = String(c.voice || defaultVoice).trim() || defaultVoice;
      const style = c.style ? String(c.style) : null;
      const isStructural = Boolean(c.structural);

      let rawWav;
      try {
        rawWav = Buffer.from(b64, 'base64');
        if (rawWav.length > MAX_CLIP_BYTES) throw new Error('clip exceeds MAX_CLIP_BYTES');
      } catch (err) {
        clipsInvalid.push({ clipId, reason: `base64-decode: ${err.message}` });
        continue;
      }

      const route = { provider: 'gemini', model, language, voice, style };
      const stem = Narration.clipCachePath(stateDir, runtimeHash, 'natural', { text, style }, route);
      const existing = Narration.readClipCache(stem);
      let normBuf;
      let info;
      if (existing) {
        normBuf = fs.readFileSync(`${stem}.wav`);
        info = existing.fmt ? parseWavBuffer(normBuf) : parseWavBuffer(normBuf);
        clipsReused += 1;
      } else {
        try {
          const norm = normalizeClipTo24kMonoWav(rawWav, tmpDir, `c${i}`, ffmpegBin);
          normBuf = norm.buf;
          info = norm.info;
        } catch (err) {
          clipsInvalid.push({ clipId, reason: `invalid-wav: ${err.message}` });
          continue;
        }
        const wavPath = `${stem}.wav`;
        const mp3Path = `${stem}.mp3`;
        const metaPath = `${stem}.json`;
        fs.mkdirSync(path.dirname(stem), { recursive: true });
        writeAtomic(wavPath, normBuf);
        const mp3Buf = encodeWavToMp3(wavPath, mp3Path, ffmpegBin, { loudnorm: false, bitrate: '64k' });
        const metaObj = {
          source: 'canvas-tts-pack',
          clipId,
          provider: 'gemini',
          model,
          language,
          voice,
          style,
          structural: isStructural,
          durationSec: Number(info.durationSec.toFixed(4)),
          wav: sha256(normBuf),
          mp3: sha256(mp3Buf),
          cachedAt: new Date().toISOString(),
        };
        writeAtomic(metaPath, JSON.stringify(metaObj, null, 2) + '\n');
        clipsImported += 1;
      }
      clipMap.set(clipId, {
        clipId,
        text,
        language,
        model,
        voice,
        structural: isStructural,
        cacheStem: stem,
        buf: normBuf,
        durationSec: info.durationSec,
      });
    }

    // 2. Stitch gapless loudnorm MP3 + exact-timing WebVTT per completed job
    const outputs = [];
    const jobsSkipped = [];
    for (let j = 0; j < jobs.length; j += 1) {
      const job = jobs[j];
      if (!job || typeof job !== 'object') { jobsSkipped.push({ index: j, reason: 'not-object' }); continue; }
      const jobId = String(job.jobId || `job_${j}`).trim();
      const refs = Array.isArray(job.clipRefs) ? job.clipRefs.map((r) => String(r || '').trim()).filter(Boolean) : [];
      if (!refs.length) { jobsSkipped.push({ jobId, reason: 'no-clip-refs' }); continue; }
      const missing = refs.filter((r) => !clipMap.has(r));
      if (missing.length) {
        jobsSkipped.push({ jobId, reason: 'incomplete-clips', missingCount: missing.length, missingSample: missing.slice(0, 3) });
        continue;
      }
      const safeRel = sanitizeRelOut(job.outRel || jobId);
      if (!safeRel) { jobsSkipped.push({ jobId, reason: 'unsafe-outRel' }); continue; }
      const mp3Out = resolveInside(outDir, `${safeRel}.mp3`);
      const vttOut = resolveInside(outDir, `${safeRel}.vtt`);

      const stitchSegs = [];
      const cues = [];
      let cursor = 0;
      const pause = interClipPauseMs > 0 ? makeSilenceWav(interClipPauseMs, DEFAULT_SAMPLE_RATE) : null;
      for (let k = 0; k < refs.length; k += 1) {
        const entry = clipMap.get(refs[k]);
        const start = cursor;
        stitchSegs.push({ buf: entry.buf });
        cursor += entry.durationSec;
        const end = cursor;
        // Include spoken cues verbatim; label structural cues cleanly in accessible captions
        cues.push({
          start,
          end,
          text: entry.structural ? `[${entry.text}]` : entry.text,
          structural: entry.structural,
        });
        if (pause && k < refs.length - 1) {
          stitchSegs.push({ buf: pause.buf });
          cursor += pause.durationSec;
        }
      }

      const fullWav = concatPcm24kMonoWavs(stitchSegs);
      const jobWavTmp = path.join(tmpDir, `job_${j}.wav`);
      fs.writeFileSync(jobWavTmp, fullWav);
      const mp3Buf = encodeWavToMp3(jobWavTmp, mp3Out, ffmpegBin, { loudnorm, bitrate: '64k' });
      const vttText = buildExactWebVtt(cues);
      writeAtomic(vttOut, vttText);

      outputs.push({
        jobId,
        title: String(job.title || jobId),
        group: String(job.group || ''),
        language: String(job.language || 'en'),
        mode: String(job.mode || 'natural'),
        mp3Path: mp3Out,
        vttPath: vttOut,
        mp3Bytes: mp3Buf.length,
        durationSec: Number(cursor.toFixed(3)),
        cueCount: cues.length,
        sharedCacheRefs: refs.map((r) => clipMap.get(r).cacheStem),
      });
    }

    const report = {
      ok: true,
      schema: REPORT_SCHEMA,
      packSchema: PACK_SCHEMA,
      stateDir,
      outDir,
      runtimeHash,
      loudnorm,
      clipsTotal: clips.length,
      clipsImported,
      clipsReused,
      clipsInvalid,
      jobsTotal: jobs.length,
      jobsRendered: outputs.length,
      jobsSkipped,
      outputs,
      advisoryOnly: true,
      complianceClaim: false,
    };
    return report;
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

function parseCliArgs(argv) {
  const out = { packPath: '', outDir: '', stateDir: '', runtimeHash: 'canvas-tts-v1', loudnorm: true, json: false };
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--pack') out.packPath = argv[++i] || '';
    else if (a === '--out-dir') out.outDir = argv[++i] || '';
    else if (a === '--state-dir') out.stateDir = argv[++i] || '';
    else if (a === '--runtime-hash') out.runtimeHash = argv[++i] || out.runtimeHash;
    else if (a === '--skip-loudnorm') out.loudnorm = false;
    else if (a === '--json') out.json = true;
    else if (a === '--help' || a === '-h') out.help = true;
  }
  return out;
}

if (require.main === module) {
  const args = parseCliArgs(process.argv);
  if (args.help || !args.packPath || !args.outDir) {
    console.log('Usage: node dev-tools/import_canvas_tts_pack.cjs --pack <pack.json> --out-dir <dir> [--state-dir <dir>] [--runtime-hash <str>] [--skip-loudnorm] [--json]');
    process.exit(args.help ? 0 : 2);
  }
  const rep = importCanvasTtsPack(args);
  if (args.json) {
    console.log(JSON.stringify(rep, null, 2));
  } else {
    console.log(`Imported ${rep.clipsImported} clip(s) (${rep.clipsReused} reused, ${rep.clipsInvalid.length} invalid); rendered ${rep.jobsRendered}/${rep.jobsTotal} job(s) -> ${rep.outDir}`);
  }
}

module.exports = {
  PACK_SCHEMA,
  REPORT_SCHEMA,
  parseWavBuffer,
  formatVttTimestamp,
  buildExactWebVtt,
  makeSilenceWav,
  concatPcm24kMonoWavs,
  importCanvasTtsPack,
};

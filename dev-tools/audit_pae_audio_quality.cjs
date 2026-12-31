#!/usr/bin/env node
'use strict';

/**
 * PAE Waitlist Bridge — 16-Language Studio Audio Quality & Anomaly Auditor
 *
 * Zero-dependency Node CJS + ffmpeg/ffprobe quality gate for PAE MP3 audio banks
 * (default: `pae_bridge_audio/` across all 16 guide languages).
 *
 * Checks every MP3 clip for:
 *   1. Missing / unreadable / undersized / invalid MP3 header
 *   2. Corrupt or unreadable audio streams (`ffmpeg -xerror` + `ffprobe` verification)
 *   3. Zero or tiny duration (`< 0.35s`)
 *   4. Silent or ultra-low-volume output (`max_volume <= -40.0 dB`)
 *   5. Digital clipping (`max_volume > -0.5 dB`)
 *   6. Excessive silence, internal stalls, or trailing dead air (`silencedetect`)
 *   7. Script-calibrated duration-per-character outliers (empirical per-language
 *      median/MAD + script-family priors across all 16 PAE languages, with explicit
 *      focus on `km`, `rn`, `ps`, `so`, `ln`, `rw`, `ht`, `fa`, `ar`, `zh`, `vi`)
 *
 * Security & hygiene invariants:
 *   - 100% offline: zero network requests, zero credential reads, zero repo writes.
 *   - Refuses to write `--report-json` inside any deployable `site/` directory.
 *
 * Usage:
 *   node dev-tools/audit_pae_audio_quality.cjs
 *   node dev-tools/audit_pae_audio_quality.cjs --bank=bridge|core|multilingual|prelit|all
 *   node dev-tools/audit_pae_audio_quality.cjs --report-json=<scratch-path.json>
 *   node dev-tools/audit_pae_audio_quality.cjs --lang=km --concurrency=4
 *   node dev-tools/audit_pae_audio_quality.cjs --bank=all --json
 *   node dev-tools/audit_pae_audio_quality.cjs --strict-warnings
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);

const DEFAULT_ROOT = path.resolve(__dirname, '..');
const SUPPORTED_BANKS = Object.freeze([
  'pae_bridge_audio',
  'pae_audio',
  'pae_multilingual_audio',
  'pae_prelit_audio',
]);
const BANK_ALIASES = Object.freeze({
  bridge: 'pae_bridge_audio',
  pae_bridge_audio: 'pae_bridge_audio',
  core: 'pae_audio',
  pae_audio: 'pae_audio',
  multilingual: 'pae_multilingual_audio',
  pae_multilingual_audio: 'pae_multilingual_audio',
  prelit: 'pae_prelit_audio',
  pae_prelit_audio: 'pae_prelit_audio',
  all: 'all',
});
const SUBPROCESS_TIMEOUT_MS = 30000;
const PRIORITY_LOW_RESOURCE_LANGS = Object.freeze(['km', 'rn', 'ps', 'so', 'ln', 'rw', 'ht', 'fa']);

// Script-family duration-per-grapheme priors (seconds per non-space grapheme, after ~0.40s onset/offset overhead).
// Used when a language slice has fewer than 10 clips; otherwise empirical per-language medians are used.
const SCRIPT_PRIORS = Object.freeze({
  zh: { family: 'logographic', secPerUnit: 0.30, overheadSec: 0.45 },
  km: { family: 'abugida', secPerUnit: 0.13, overheadSec: 0.45 },
  ar: { family: 'abjad', secPerUnit: 0.10, overheadSec: 0.45 },
  ps: { family: 'abjad', secPerUnit: 0.10, overheadSec: 0.45 },
  fa: { family: 'abjad', secPerUnit: 0.10, overheadSec: 0.45 },
  vi: { family: 'latin-diacritic', secPerUnit: 0.095, overheadSec: 0.42 },
  en: { family: 'latin', secPerUnit: 0.075, overheadSec: 0.42 },
  pt: { family: 'latin', secPerUnit: 0.080, overheadSec: 0.42 },
  fr: { family: 'latin', secPerUnit: 0.080, overheadSec: 0.42 },
  es: { family: 'latin', secPerUnit: 0.080, overheadSec: 0.42 },
  so: { family: 'latin', secPerUnit: 0.085, overheadSec: 0.42 },
  sw: { family: 'latin', secPerUnit: 0.085, overheadSec: 0.42 },
  ht: { family: 'latin', secPerUnit: 0.085, overheadSec: 0.42 },
  ln: { family: 'latin', secPerUnit: 0.085, overheadSec: 0.42 },
  rw: { family: 'latin', secPerUnit: 0.085, overheadSec: 0.42 },
  rn: { family: 'latin', secPerUnit: 0.085, overheadSec: 0.42 },
});

const THRESHOLDS = Object.freeze({
  minBytes: 1025,
  minDurationSec: 0.35,
  minMaxVolumeDb: -40.0,
  hardClippingDb: -0.1,
  hotPeakDb: -0.5,
  hotPeakErrorSamples: 25,
  silenceNoiseDb: -45,
  silenceMinDurSec: 0.45,
  trailingSilenceErrorSec: 3.5,
  trailingSilenceWarnSec: 1.5,
  leadingSilenceWarnSec: 1.2,
  internalSilenceErrorSec: 3.5,
  internalSilenceWarnSec: 1.8,
  silenceRatioError: 0.70,
  silenceRatioWarn: 0.50,
  silenceRatioMinClipSec: 2.0,
  truncatedMinUnits: 14,
  truncatedRatioError: 0.32,
  runawayMinDurationSec: 7.0,
  runawayRatioError: 3.2,
  runawayExcessErrorSec: 4.5,
  paceWarnMinUnits: 10,
  paceFastWarnRatio: 0.42,
  paceSlowWarnRatio: 2.45,
  paceRobustZWarn: 4.5,
});

const segmenterCache = new Map();

function getGraphemeSegmenter(lang) {
  const key = lang || 'en';
  if (!segmenterCache.has(key)) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      try {
        segmenterCache.set(key, new Intl.Segmenter(key, { granularity: 'grapheme' }));
      } catch (_) {
        segmenterCache.set(key, new Intl.Segmenter('en', { granularity: 'grapheme' }));
      }
    } else {
      segmenterCache.set(key, null);
    }
  }
  return segmenterCache.get(key);
}

function measureTextUnits(text, lang) {
  const clean = String(text || '').normalize('NFC').trim();
  if (!clean) {
    return { rawChars: 0, nonSpaceChars: 0, graphemeUnits: 0, spokenUnits: 0 };
  }
  const nonSpaceChars = clean.replace(/\s+/g, '').length;
  const seg = getGraphemeSegmenter(lang);
  let graphemeUnits = 0;
  if (seg) {
    for (const part of seg.segment(clean)) {
      if (/[\p{L}\p{N}]/u.test(part.segment)) {
        graphemeUnits += 1;
      }
    }
  } else {
    graphemeUnits = clean.replace(/[^\p{L}\p{N}]/gu, '').length;
  }
  // Fallback if a prompt is purely numeric/symbolic
  if (graphemeUnits === 0) graphemeUnits = nonSpaceChars;
  // Digits & spoken math/currency symbols expand to multiple spoken syllables (e.g. "$1,280.00", "°C = (°F − 32) ÷ 1.8").
  const digitCount = (clean.match(/\p{N}/gu) || []).length;
  const mathCurrencyCount = (clean.match(/[$%+=−÷×°€£]/g) || []).length;
  const spokenUnits = Number((graphemeUnits + digitCount * 1.5 + mathCurrencyCount * 4).toFixed(2));
  return { rawChars: clean.length, nonSpaceChars, graphemeUnits, spokenUnits };
}

function isValidMp3Buffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < THRESHOLDS.minBytes) return false;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true; // ID3
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true; // MPEG frame sync
  return false;
}

function parseHmsToSeconds(hms) {
  const m = /^(\d+):(\d{2}):(\d{2}(?:\.\d+)?)$/.exec(String(hms || '').trim());
  if (!m) return NaN;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

function parseFfmpegAnalysis(stderrText) {
  const text = String(stderrText || '');
  const streamMatch = /Stream #\d+:\d+[^\n]*Audio:\s*([a-z0-9_]+)(?:\s*\([^)]*\))?,\s*(\d+)\s*Hz,\s*([^,\n]+)/i.exec(text);
  const codec = streamMatch ? streamMatch[1].toLowerCase() : null;
  const sampleRate = streamMatch ? Number(streamMatch[2]) : NaN;
  const channelDesc = streamMatch ? streamMatch[3].trim().toLowerCase() : '';
  let channels = NaN;
  if (channelDesc === 'mono' || channelDesc === '1 channels') channels = 1;
  else if (channelDesc === 'stereo' || channelDesc === '2 channels') channels = 2;
  else {
    const chNum = /^(\d+)\s*channels?/i.exec(channelDesc);
    if (chNum) channels = Number(chNum[1]);
  }

  const durHeaderMatch = /Duration:\s*(\d+:\d{2}:\d{2}(?:\.\d+)?)/i.exec(text);
  const headerDurationSec = durHeaderMatch ? parseHmsToSeconds(durHeaderMatch[1]) : NaN;

  let progressDurationSec = NaN;
  const timeMatches = [...text.matchAll(/time=(\d+:\d{2}:\d{2}(?:\.\d+)?)/g)];
  if (timeMatches.length > 0) {
    progressDurationSec = parseHmsToSeconds(timeMatches[timeMatches.length - 1][1]);
  }

  // Note: ffmpeg logs an initial n_samples: 0 summary line for some filters; take the last occurrence.
  const nSamplesMatches = [...text.matchAll(/n_samples:\s*(\d+)/gi)];
  const nSamples = nSamplesMatches.length > 0 ? Number(nSamplesMatches[nSamplesMatches.length - 1][1]) : NaN;

  const meanVolMatches = [...text.matchAll(/mean_volume:\s*([-\d.]+)\s*dB/gi)];
  const meanVolumeDb = meanVolMatches.length > 0 ? Number(meanVolMatches[meanVolMatches.length - 1][1]) : NaN;

  const maxVolMatches = [...text.matchAll(/max_volume:\s*([-\d.]+)\s*dB/gi)];
  const maxVolumeDb = maxVolMatches.length > 0 ? Number(maxVolMatches[maxVolMatches.length - 1][1]) : NaN;

  const hist0Matches = [...text.matchAll(/histogram_0db:\s*(\d+)/gi)];
  const histogram0db = hist0Matches.length > 0 ? Number(hist0Matches[hist0Matches.length - 1][1]) : 0;

  let durationSec = NaN;
  if (Number.isFinite(nSamples) && nSamples > 0 && Number.isFinite(sampleRate) && sampleRate > 0 && Number.isFinite(channels) && channels > 0) {
    durationSec = nSamples / (sampleRate * channels);
  } else if (Number.isFinite(progressDurationSec)) {
    durationSec = progressDurationSec;
  } else if (Number.isFinite(headerDurationSec)) {
    durationSec = headerDurationSec;
  }

  // Parse silencedetect intervals
  const silenceIntervals = [];
  let openStart = null;
  for (const line of text.split(/\r?\n/)) {
    const startMatch = /silence_start:\s*([-\d.]+)/i.exec(line);
    if (startMatch) {
      openStart = Math.max(0, Number(startMatch[1]));
      continue;
    }
    const endMatch = /silence_end:\s*([-\d.]+)\s*\|\s*silence_duration:\s*([-\d.]+)/i.exec(line);
    if (endMatch) {
      const end = Math.max(0, Number(endMatch[1]));
      const dur = Math.max(0, Number(endMatch[2]));
      const start = openStart != null ? openStart : Math.max(0, end - dur);
      silenceIntervals.push({ start, end, duration: dur });
      openStart = null;
    }
  }
  if (openStart != null && Number.isFinite(durationSec) && durationSec > openStart) {
    silenceIntervals.push({
      start: openStart,
      end: durationSec,
      duration: Math.max(0, durationSec - openStart),
      openEnded: true,
    });
  }

  // Detect decode warnings/errors
  const decodeErrors = [];
  for (const line of text.split(/\r?\n/)) {
    if (/(?:Header missing|Error submitting packet|Invalid data found|corrupt|Could not find codec|Error while decoding|invalid frame)/i.test(line)) {
      decodeErrors.push(line.trim());
    }
  }

  // Summarize silence metrics
  let leadingSilenceSec = 0;
  let trailingSilenceSec = 0;
  let maxInternalSilenceSec = 0;
  let totalSilenceSec = 0;
  for (const iv of silenceIntervals) {
    totalSilenceSec += iv.duration;
    const isLeading = iv.start <= 0.05;
    const isTrailing = Boolean(iv.openEnded) || (Number.isFinite(durationSec) && iv.end >= durationSec - 0.08);
    if (isLeading && !isTrailing) {
      leadingSilenceSec = Math.max(leadingSilenceSec, iv.duration);
    } else if (isTrailing && !isLeading) {
      trailingSilenceSec = Math.max(trailingSilenceSec, iv.duration);
    } else if (isLeading && isTrailing) {
      leadingSilenceSec = Math.max(leadingSilenceSec, iv.duration);
      trailingSilenceSec = Math.max(trailingSilenceSec, iv.duration);
    } else {
      maxInternalSilenceSec = Math.max(maxInternalSilenceSec, iv.duration);
    }
  }
  if (Number.isFinite(durationSec) && totalSilenceSec > durationSec) {
    totalSilenceSec = durationSec;
  }
  const silenceRatio = Number.isFinite(durationSec) && durationSec > 0 ? totalSilenceSec / durationSec : 0;
  const speechDurationSec = Number.isFinite(durationSec) ? Math.max(0, durationSec - totalSilenceSec) : NaN;

  return {
    codec,
    sampleRate,
    channels,
    nSamples,
    durationSec,
    headerDurationSec,
    progressDurationSec,
    meanVolumeDb,
    maxVolumeDb,
    histogram0db,
    silenceIntervals,
    leadingSilenceSec,
    trailingSilenceSec,
    maxInternalSilenceSec,
    totalSilenceSec,
    silenceRatio,
    speechDurationSec,
    decodeErrors,
  };
}

async function runFfprobe(mp3Path) {
  const { stdout } = await execFileAsync(
    'ffprobe',
    [
      '-v', 'error',
      '-show_entries', 'format=duration,size,bit_rate:stream=codec_type,codec_name,sample_rate,channels,bit_rate',
      '-of', 'json',
      mp3Path,
    ],
    { windowsHide: true, maxBuffer: 4 * 1024 * 1024, timeout: SUBPROCESS_TIMEOUT_MS }
  );
  const parsed = JSON.parse(stdout || '{}');
  const audioStream = Array.isArray(parsed.streams)
    ? parsed.streams.find((s) => s && s.codec_type === 'audio') || parsed.streams[0] || null
    : null;
  const durationSec = parsed.format && parsed.format.duration != null ? Number(parsed.format.duration) : NaN;
  const bitRate = parsed.format && parsed.format.bit_rate != null ? Number(parsed.format.bit_rate) : NaN;
  return {
    codec: audioStream ? String(audioStream.codec_name || '').toLowerCase() : null,
    sampleRate: audioStream && audioStream.sample_rate != null ? Number(audioStream.sample_rate) : NaN,
    channels: audioStream && audioStream.channels != null ? Number(audioStream.channels) : NaN,
    bitRate,
    durationSec,
  };
}

async function inspectClipFile(clip, { probeAll = false } = {}) {
  const record = {
    bank: clip.bank,
    id: clip.id,
    file: clip.file,
    relPath: `${clip.bank}/${clip.file}`,
    lang: clip.lang,
    category: clip.category || 'unknown',
    core: clip.core == null ? null : clip.core,
    text: clip.text || '',
    ...measureTextUnits(clip.text || '', clip.lang),
    exists: false,
    bytes: 0,
    validHeader: false,
    inManifest: Boolean(clip.inManifest),
    manifestMatches: clip.manifestMatches == null ? null : clip.manifestMatches,
    codec: null,
    sampleRate: null,
    channels: null,
    durationSec: null,
    speechDurationSec: null,
    meanVolumeDb: null,
    maxVolumeDb: null,
    histogram0db: 0,
    leadingSilenceSec: 0,
    trailingSilenceSec: 0,
    maxInternalSilenceSec: 0,
    totalSilenceSec: 0,
    silenceRatio: 0,
    silenceIntervals: [],
    decodeErrors: [],
    probeVerified: false,
    ffmpegFailed: false,
    ffmpegError: null,
  };

  if (!fs.existsSync(clip.absPath)) {
    return record;
  }
  let buf;
  try {
    const st = fs.statSync(clip.absPath);
    if (!st.isFile()) return record;
    buf = fs.readFileSync(clip.absPath);
  } catch (err) {
    record.ffmpegFailed = true;
    record.ffmpegError = `read failed: ${err && err.message ? err.message : String(err)}`;
    return record;
  }

  record.exists = true;
  record.bytes = buf.length;
  record.validHeader = isValidMp3Buffer(buf);

  if (clip.manifestBytes != null && clip.manifestSha256) {
    const sha = crypto.createHash('sha256').update(buf).digest('hex');
    record.manifestMatches = buf.length === clip.manifestBytes && sha === clip.manifestSha256;
  }

  if (!record.validHeader) {
    return record;
  }

  const filterExpr = `silencedetect=noise=${THRESHOLDS.silenceNoiseDb}dB:d=${THRESHOLDS.silenceMinDurSec},volumedetect`;
  let analysis = null;
  try {
    const res = await execFileAsync(
      'ffmpeg',
      ['-hide_banner', '-nostdin', '-xerror', '-i', clip.absPath, '-af', filterExpr, '-f', 'null', '-'],
      { windowsHide: true, maxBuffer: 4 * 1024 * 1024, timeout: SUBPROCESS_TIMEOUT_MS }
    );
    analysis = parseFfmpegAnalysis(`${res.stderr || ''}\n${res.stdout || ''}`);
  } catch (err) {
    record.ffmpegFailed = true;
    const combined = `${err && err.stderr ? err.stderr : ''}\n${err && err.message ? err.message : String(err)}`;
    analysis = parseFfmpegAnalysis(combined);
    record.ffmpegError = (analysis.decodeErrors[0] || String(err && err.message ? err.message : err)).slice(0, 240);
  }

  if (analysis) {
    record.codec = analysis.codec;
    record.sampleRate = Number.isFinite(analysis.sampleRate) ? analysis.sampleRate : null;
    record.channels = Number.isFinite(analysis.channels) ? analysis.channels : null;
    record.durationSec = Number.isFinite(analysis.durationSec) ? Number(analysis.durationSec.toFixed(4)) : null;
    record.speechDurationSec = Number.isFinite(analysis.speechDurationSec) ? Number(analysis.speechDurationSec.toFixed(4)) : null;
    record.meanVolumeDb = Number.isFinite(analysis.meanVolumeDb) ? analysis.meanVolumeDb : null;
    record.maxVolumeDb = Number.isFinite(analysis.maxVolumeDb) ? analysis.maxVolumeDb : null;
    record.histogram0db = Number.isFinite(analysis.histogram0db) ? analysis.histogram0db : 0;
    record.leadingSilenceSec = Number(analysis.leadingSilenceSec.toFixed(3));
    record.trailingSilenceSec = Number(analysis.trailingSilenceSec.toFixed(3));
    record.maxInternalSilenceSec = Number(analysis.maxInternalSilenceSec.toFixed(3));
    record.totalSilenceSec = Number(analysis.totalSilenceSec.toFixed(3));
    record.silenceRatio = Number(analysis.silenceRatio.toFixed(4));
    record.silenceIntervals = analysis.silenceIntervals.map((iv) => ({
      start: Number(iv.start.toFixed(3)),
      end: Number(iv.end.toFixed(3)),
      duration: Number(iv.duration.toFixed(3)),
      ...(iv.openEnded ? { openEnded: true } : {}),
    }));
    record.decodeErrors = analysis.decodeErrors;
  }

  const headerMismatch =
    analysis &&
    Number.isFinite(analysis.headerDurationSec) &&
    Number.isFinite(analysis.durationSec) &&
    Math.abs(analysis.headerDurationSec - analysis.durationSec) > 0.25;

  const needsProbe =
    probeAll ||
    record.ffmpegFailed ||
    record.decodeErrors.length > 0 ||
    record.codec !== 'mp3' ||
    record.durationSec == null ||
    record.durationSec < 0.5 ||
    record.maxVolumeDb == null ||
    record.maxVolumeDb <= THRESHOLDS.minMaxVolumeDb ||
    record.maxVolumeDb > THRESHOLDS.hotPeakDb ||
    record.trailingSilenceSec >= THRESHOLDS.trailingSilenceWarnSec ||
    record.maxInternalSilenceSec >= THRESHOLDS.internalSilenceWarnSec ||
    headerMismatch;

  if (needsProbe) {
    try {
      const probed = await runFfprobe(clip.absPath);
      record.probeVerified = true;
      if (!record.codec && probed.codec) record.codec = probed.codec;
      if (!record.sampleRate && Number.isFinite(probed.sampleRate)) record.sampleRate = probed.sampleRate;
      if (!record.channels && Number.isFinite(probed.channels)) record.channels = probed.channels;
      if (record.durationSec == null && Number.isFinite(probed.durationSec)) {
        record.durationSec = Number(probed.durationSec.toFixed(4));
      }
      record.ffprobe = {
        codec: probed.codec,
        sampleRate: Number.isFinite(probed.sampleRate) ? probed.sampleRate : null,
        channels: Number.isFinite(probed.channels) ? probed.channels : null,
        bitRate: Number.isFinite(probed.bitRate) ? probed.bitRate : null,
        durationSec: Number.isFinite(probed.durationSec) ? Number(probed.durationSec.toFixed(4)) : null,
      };
    } catch (err) {
      record.ffmpegFailed = true;
      record.decodeErrors.push(`ffprobe failed: ${err && err.message ? err.message : String(err)}`);
    }
  }

  return record;
}

function median(values) {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function percentile(values, p) {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * p)));
  return sorted[idx];
}

function computeLanguageBaselines(records) {
  const byLang = new Map();
  for (const r of records) {
    if (!byLang.has(r.lang)) byLang.set(r.lang, []);
    byLang.get(r.lang).push(r);
  }

  const baselines = {};
  for (const [lang, list] of byLang.entries()) {
    const prior = SCRIPT_PRIORS[lang] || { family: 'latin', secPerUnit: 0.085, overheadSec: 0.42 };
    const validForPace = list.filter(
      (r) =>
        r.exists &&
        r.validHeader &&
        !r.ffmpegFailed &&
        Number.isFinite(r.durationSec) &&
        r.durationSec >= THRESHOLDS.minDurationSec &&
        r.spokenUnits >= 8
    );

    const overheadSec = prior.overheadSec;
    const rawRates = validForPace.map((r) => r.durationSec / r.spokenUnits);
    const netRates = validForPace
      .map((r) => Math.max(0.005, (r.durationSec - overheadSec) / r.spokenUnits))
      .filter((v) => Number.isFinite(v) && v > 0);

    const useEmpirical = netRates.length >= 10;
    const medianSecPerUnit = useEmpirical ? median(netRates) : prior.secPerUnit;
    const rawMedianSecPerUnit = rawRates.length > 0 ? median(rawRates) : prior.secPerUnit;

    const absDevs = netRates.map((v) => Math.abs(v - medianSecPerUnit));
    const madSecPerUnit = absDevs.length >= 5 ? Math.max(0.008, median(absDevs)) : Math.max(0.015, medianSecPerUnit * 0.25);

    const durations = list.filter((r) => Number.isFinite(r.durationSec)).map((r) => r.durationSec);
    const maxVols = list.filter((r) => Number.isFinite(r.maxVolumeDb)).map((r) => r.maxVolumeDb);
    const trailSilences = list.filter((r) => Number.isFinite(r.trailingSilenceSec)).map((r) => r.trailingSilenceSec);

    baselines[lang] = {
      lang,
      scriptFamily: prior.family,
      clipCount: list.length,
      paceSampleCount: netRates.length,
      empirical: useEmpirical,
      overheadSec,
      medianSecPerUnit: Number(medianSecPerUnit.toFixed(4)),
      rawMedianSecPerUnit: Number(rawMedianSecPerUnit.toFixed(4)),
      madSecPerUnit: Number(madSecPerUnit.toFixed(4)),
      p05SecPerUnit: rawRates.length ? Number(percentile(rawRates, 0.05).toFixed(4)) : null,
      p95SecPerUnit: rawRates.length ? Number(percentile(rawRates, 0.95).toFixed(4)) : null,
      minDurationSec: durations.length ? Number(Math.min(...durations).toFixed(3)) : null,
      medianDurationSec: durations.length ? Number(median(durations).toFixed(3)) : null,
      maxDurationSec: durations.length ? Number(Math.max(...durations).toFixed(3)) : null,
      maxPeakDb: maxVols.length ? Number(Math.max(...maxVols).toFixed(1)) : null,
      minPeakDb: maxVols.length ? Number(Math.min(...maxVols).toFixed(1)) : null,
      maxTrailingSilenceSec: trailSilences.length ? Number(Math.max(...trailSilences).toFixed(3)) : 0,
    };
  }
  return baselines;
}

function evaluateClipAnomalies(records, baselines) {
  const defects = [];
  const warnings = [];

  for (const r of records) {
    const issues = [];
    const base = baselines[r.lang] || {
      overheadSec: 0.42,
      medianSecPerUnit: 0.085,
      madSecPerUnit: 0.025,
    };

    const units = r.spokenUnits || r.graphemeUnits || 0;
    const expectedSec = units > 0
      ? Number((base.overheadSec + units * base.medianSecPerUnit).toFixed(3))
      : null;
    const durationRatio = expectedSec && Number.isFinite(r.durationSec)
      ? Number((r.durationSec / expectedSec).toFixed(3))
      : null;
    const netRate = units > 0 && Number.isFinite(r.durationSec)
      ? (r.durationSec - base.overheadSec) / units
      : null;
    const robustZ = netRate != null && base.madSecPerUnit > 0
      ? Number(((0.6745 * (netRate - base.medianSecPerUnit)) / base.madSecPerUnit).toFixed(2))
      : null;

    r.expectedDurationSec = expectedSec;
    r.durationRatio = durationRatio;
    r.secPerUnit = units > 0 && Number.isFinite(r.durationSec)
      ? Number((r.durationSec / units).toFixed(4))
      : null;
    r.robustZ = robustZ;

    if (!r.exists) {
      issues.push({ severity: 'error', code: 'missing_file', detail: `MP3 file missing on disk: ${r.relPath}` });
    } else if (!r.validHeader) {
      issues.push({
        severity: 'error',
        code: 'invalid_mp3_header',
        detail: `Undersized or invalid MP3 header (${r.bytes} B)`,
      });
    } else {
      if (r.ffmpegFailed || r.decodeErrors.length > 0 || r.codec !== 'mp3') {
        issues.push({
          severity: 'error',
          code: 'corrupt_stream',
          detail: r.decodeErrors[0] || r.ffmpegError || `Unexpected audio codec: ${r.codec || 'none'}`,
        });
      }

      if (!Number.isFinite(r.durationSec) || r.durationSec < THRESHOLDS.minDurationSec) {
        issues.push({
          severity: 'error',
          code: 'tiny_duration',
          detail: `Duration ${r.durationSec == null ? 'NaN' : r.durationSec.toFixed(3) + 's'} < ${THRESHOLDS.minDurationSec}s`,
        });
      }

      if (!Number.isFinite(r.maxVolumeDb) || r.maxVolumeDb <= THRESHOLDS.minMaxVolumeDb) {
        issues.push({
          severity: 'error',
          code: 'silent_audio',
          detail: `Max volume ${r.maxVolumeDb == null ? 'missing' : r.maxVolumeDb + ' dB'} <= ${THRESHOLDS.minMaxVolumeDb} dB`,
        });
      } else if (
        r.maxVolumeDb >= THRESHOLDS.hardClippingDb ||
        (r.maxVolumeDb > THRESHOLDS.hotPeakDb && r.histogram0db >= THRESHOLDS.hotPeakErrorSamples)
      ) {
        issues.push({
          severity: 'error',
          code: 'clipping',
          detail: `Digital clipping detected: max_volume=${r.maxVolumeDb} dB, histogram_0db=${r.histogram0db}`,
        });
      } else if (r.maxVolumeDb > THRESHOLDS.hotPeakDb) {
        issues.push({
          severity: 'warning',
          code: 'hot_peak',
          detail: `Hot transient peak (> ${THRESHOLDS.hotPeakDb} dB, non-saturated MP3 overshoot): max_volume=${r.maxVolumeDb} dB, histogram_0db=${r.histogram0db}`,
        });
      }

      // Silence / dead air checks
      if (r.trailingSilenceSec >= THRESHOLDS.trailingSilenceErrorSec) {
        issues.push({
          severity: 'error',
          code: 'excessive_trailing_silence',
          detail: `Excessive trailing dead air: ${r.trailingSilenceSec.toFixed(2)}s (>= ${THRESHOLDS.trailingSilenceErrorSec}s)`,
        });
      } else if (r.trailingSilenceSec >= THRESHOLDS.trailingSilenceWarnSec) {
        issues.push({
          severity: 'warning',
          code: 'trailing_silence',
          detail: `Notable trailing silence: ${r.trailingSilenceSec.toFixed(2)}s`,
        });
      }

      if (r.leadingSilenceSec >= THRESHOLDS.leadingSilenceWarnSec) {
        issues.push({
          severity: 'warning',
          code: 'leading_silence',
          detail: `Notable leading silence: ${r.leadingSilenceSec.toFixed(2)}s`,
        });
      }

      if (r.maxInternalSilenceSec >= THRESHOLDS.internalSilenceErrorSec) {
        issues.push({
          severity: 'error',
          code: 'excessive_internal_silence',
          detail: `Excessive internal pause/stall: ${r.maxInternalSilenceSec.toFixed(2)}s (>= ${THRESHOLDS.internalSilenceErrorSec}s)`,
        });
      } else if (r.maxInternalSilenceSec >= THRESHOLDS.internalSilenceWarnSec) {
        issues.push({
          severity: 'warning',
          code: 'internal_silence',
          detail: `Long internal pause: ${r.maxInternalSilenceSec.toFixed(2)}s`,
        });
      }

      if (Number.isFinite(r.durationSec) && r.durationSec >= THRESHOLDS.silenceRatioMinClipSec) {
        if (r.silenceRatio >= THRESHOLDS.silenceRatioError) {
          issues.push({
            severity: 'error',
            code: 'mostly_silence',
            detail: `${Math.round(r.silenceRatio * 100)}% of clip is silence (${r.totalSilenceSec.toFixed(2)}s / ${r.durationSec.toFixed(2)}s)`,
          });
        } else if (r.silenceRatio >= THRESHOLDS.silenceRatioWarn) {
          issues.push({
            severity: 'warning',
            code: 'high_silence_ratio',
            detail: `${Math.round(r.silenceRatio * 100)}% of clip is silence (${r.totalSilenceSec.toFixed(2)}s / ${r.durationSec.toFixed(2)}s)`,
          });
        }
      }

      // Script-calibrated duration-per-character checks
      if (expectedSec && Number.isFinite(r.durationSec)) {
        if (
          r.graphemeUnits >= THRESHOLDS.truncatedMinUnits &&
          durationRatio < THRESHOLDS.truncatedRatioError &&
          r.durationSec < expectedSec - 1.0
        ) {
          issues.push({
            severity: 'error',
            code: 'truncated_speech',
            detail: `Likely truncated speech: ${r.durationSec.toFixed(2)}s vs expected ~${expectedSec.toFixed(2)}s (${Math.round(durationRatio * 100)}% for ${r.graphemeUnits} units in ${r.lang})`,
          });
        } else if (
          r.durationSec >= THRESHOLDS.runawayMinDurationSec &&
          durationRatio > THRESHOLDS.runawayRatioError &&
          r.durationSec - expectedSec > THRESHOLDS.runawayExcessErrorSec
        ) {
          issues.push({
            severity: 'error',
            code: 'runaway_speech',
            detail: `Likely runaway/hallucinated speech: ${r.durationSec.toFixed(2)}s vs expected ~${expectedSec.toFixed(2)}s (${durationRatio.toFixed(2)}x for ${r.graphemeUnits} units in ${r.lang})`,
          });
        } else if (r.graphemeUnits >= THRESHOLDS.paceWarnMinUnits) {
          if (durationRatio < THRESHOLDS.paceFastWarnRatio || (robustZ != null && robustZ < -THRESHOLDS.paceRobustZWarn && durationRatio < 0.6)) {
            issues.push({
              severity: 'warning',
              code: 'pace_outlier_fast',
              detail: `Unusually fast clip: ${r.durationSec.toFixed(2)}s vs expected ~${expectedSec.toFixed(2)}s (${durationRatio.toFixed(2)}x, z=${robustZ})`,
            });
          } else if (durationRatio > THRESHOLDS.paceSlowWarnRatio || (robustZ != null && robustZ > THRESHOLDS.paceRobustZWarn && durationRatio > 1.75 && r.durationSec >= 4.0)) {
            issues.push({
              severity: 'warning',
              code: 'pace_outlier_slow',
              detail: `Unusually slow/long clip: ${r.durationSec.toFixed(2)}s vs expected ~${expectedSec.toFixed(2)}s (${durationRatio.toFixed(2)}x, z=${robustZ})`,
            });
          }
        }
      }
    }

    r.issues = issues;
    const errors = issues.filter((i) => i.severity === 'error');
    const warns = issues.filter((i) => i.severity === 'warning');
    if (errors.length > 0) {
      defects.push({
        bank: r.bank,
        id: r.id,
        file: r.file,
        relPath: r.relPath,
        lang: r.lang,
        category: r.category,
        durationSec: r.durationSec,
        expectedDurationSec: r.expectedDurationSec,
        durationRatio: r.durationRatio,
        maxVolumeDb: r.maxVolumeDb,
        trailingSilenceSec: r.trailingSilenceSec,
        maxInternalSilenceSec: r.maxInternalSilenceSec,
        silenceRatio: r.silenceRatio,
        graphemeUnits: r.graphemeUnits,
        textPreview: r.text.slice(0, 120),
        errors,
        warnings: warns,
      });
    } else if (warns.length > 0) {
      warnings.push({
        bank: r.bank,
        id: r.id,
        file: r.file,
        relPath: r.relPath,
        lang: r.lang,
        category: r.category,
        durationSec: r.durationSec,
        expectedDurationSec: r.expectedDurationSec,
        durationRatio: r.durationRatio,
        maxVolumeDb: r.maxVolumeDb,
        trailingSilenceSec: r.trailingSilenceSec,
        maxInternalSilenceSec: r.maxInternalSilenceSec,
        silenceRatio: r.silenceRatio,
        graphemeUnits: r.graphemeUnits,
        textPreview: r.text.slice(0, 120),
        warnings: warns,
      });
    }
  }

  return { defects, warnings };
}

function loadBridgeDesiredClips(root) {
  const buildPath = path.join(root, 'dev-tools', 'pae-study', 'bridge', 'build.cjs');
  if (!fs.existsSync(buildPath)) return [];
  try {
    const bridgeBuild = require(buildPath);
    if (typeof bridgeBuild.desiredBridgeClips !== 'function') return [];
    const content = typeof bridgeBuild.loadBridgeContent === 'function' ? bridgeBuild.loadBridgeContent() : undefined;
    const raw = bridgeBuild.desiredBridgeClips(content);
    return Array.isArray(raw) ? raw : [];
  } catch (_) {
    return [];
  }
}

function loadCoreAudioTextMap(root) {
  const map = new Map();
  const builderPath = path.join(root, 'dev-tools', 'build_pae_audio.cjs');
  if (!fs.existsSync(builderPath)) return map;
  try {
    const builder = require(builderPath);
    if (typeof builder.buildClipCatalog !== 'function') return map;
    const rows = builder.buildClipCatalog();
    if (!Array.isArray(rows)) return map;
    for (const row of rows) {
      if (row && row.file && row.text) {
        const rel = String(row.file).replace(/\\/g, '/').replace(/^\.\//, '').replace(/^pae_audio\//, '');
        map.set(rel, String(row.text));
      }
      if (row && row.id && row.text) {
        map.set(String(row.id), String(row.text));
      }
    }
  } catch (_) {}
  return map;
}

function resolveBankArg(bank) {
  const key = String(bank || 'bridge').trim().toLowerCase();
  const resolved = BANK_ALIASES[key];
  if (!resolved) {
    throw new Error(`Unsupported bank "${bank}". Expected one of: bridge, core, multilingual, prelit, all (or full bank folder name)`);
  }
  return resolved;
}

function loadAudioCatalog({ root = DEFAULT_ROOT, bank = 'bridge', source = 'auto', langFilter = null } = {}) {
  const resolvedBank = resolveBankArg(bank);
  const bankList = resolvedBank === 'all' ? [...SUPPORTED_BANKS] : [resolvedBank];
  const coreTextMap = bankList.includes('pae_audio') ? loadCoreAudioTextMap(root) : new Map();

  const clips = [];
  for (const b of bankList) {
    const bankDir = path.join(root, b);
    const manifestPath = path.join(bankDir, 'manifest.json');
    const byFile = new Map();

    if (source !== 'catalog' && fs.existsSync(manifestPath)) {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const fallbackLang = String(manifest.language || 'en').toLowerCase();
      for (const [id, entry] of Object.entries(manifest.clips || {})) {
        if (!entry || typeof entry !== 'object') continue;
        const relFile = String(entry.file || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(new RegExp(`^${b}/`), '');
        if (!relFile) continue;
        const inferredLang = String(entry.lang || (relFile.includes('/') ? relFile.split('/')[0] : fallbackLang)).toLowerCase();
        const resolvedText = String(entry.text || (b === 'pae_audio' ? (coreTextMap.get(relFile) || coreTextMap.get(id) || '') : ''));
        byFile.set(relFile, {
          bank: b,
          id,
          file: relFile,
          absPath: path.join(bankDir, relFile),
          lang: inferredLang,
          category: String(entry.category || 'unknown'),
          core: entry.core == null ? null : entry.core,
          text: resolvedText,
          inManifest: true,
          manifestBytes: typeof entry.bytes === 'number' ? entry.bytes : null,
          manifestSha256: typeof entry.sha256 === 'string' ? entry.sha256 : null,
        });
      }
    }

    if (b === 'pae_bridge_audio' && source !== 'manifest') {
      const desired = loadBridgeDesiredClips(root);
      for (const row of desired) {
        const relFile = String(row.file || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^pae_bridge_audio\//, '');
        if (!relFile) continue;
        const existing = byFile.get(relFile);
        const lang = String(row.lang || (relFile.includes('/') ? relFile.split('/')[0] : 'en')).toLowerCase();
        byFile.set(relFile, {
          bank: b,
          id: String(row.id || (existing && existing.id) || relFile.replace(/\.mp3$/i, '')),
          file: relFile,
          absPath: path.join(bankDir, relFile),
          lang,
          category: String(row.category || (existing && existing.category) || 'prompt'),
          core: row.core == null ? (existing ? existing.core : null) : row.core,
          text: String(row.text || (existing && existing.text) || ''),
          inManifest: Boolean(existing && existing.inManifest),
          manifestBytes: existing ? existing.manifestBytes : null,
          manifestSha256: existing ? existing.manifestSha256 : null,
        });
      }
    }

    for (const item of byFile.values()) {
      if (langFilter && item.lang !== langFilter) continue;
      clips.push(item);
    }
  }

  clips.sort((a, b) => (a.bank === b.bank ? a.file.localeCompare(b.file) : a.bank.localeCompare(b.bank)));
  return clips;
}

async function auditAudioBank({
  root = DEFAULT_ROOT,
  bank = 'bridge',
  source = 'auto',
  langFilter = null,
  concurrency = 4,
  probeAll = false,
  onProgress = null,
} = {}) {
  const startedAt = Date.now();
  const resolvedBank = resolveBankArg(bank);
  const catalog = loadAudioCatalog({ root, bank: resolvedBank, source, langFilter });
  const workerCount = Math.max(1, Math.min(8, Number(concurrency) || 4));
  const records = new Array(catalog.length);
  let nextIdx = 0;
  let completed = 0;

  async function worker() {
    while (nextIdx < catalog.length) {
      const i = nextIdx;
      nextIdx += 1;
      records[i] = await inspectClipFile(catalog[i], { probeAll });
      completed += 1;
      if (typeof onProgress === 'function' && (completed % 250 === 0 || completed === catalog.length)) {
        onProgress(completed, catalog.length);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(workerCount, Math.max(1, catalog.length)) }, () => worker()));

  const baselines = computeLanguageBaselines(records);
  const { defects, warnings } = evaluateClipAnomalies(records, baselines);

  // Build defect/warning breakdowns by code, language, and bank
  const errorCountsByCode = {};
  const warningCountsByCode = {};
  const defectsByLang = {};
  const warningsByLang = {};
  const byBank = {};
  for (const r of records) {
    if (!byBank[r.bank]) {
      byBank[r.bank] = {
        bank: r.bank,
        totalClips: 0,
        passedClips: 0,
        defectCount: 0,
        warningCount: 0,
        totalBytes: 0,
        totalDurationSec: 0,
        minDurationSec: null,
        maxDurationSec: null,
        minPeakDb: null,
        maxPeakDb: null,
        maxTrailingSilenceSec: 0,
        languages: new Set(),
        errorCountsByCode: {},
        warningCountsByCode: {},
      };
    }
    const bs = byBank[r.bank];
    bs.totalClips += 1;
    bs.totalBytes += r.bytes || 0;
    bs.languages.add(r.lang);
    if (Number.isFinite(r.durationSec)) {
      bs.totalDurationSec += r.durationSec;
      bs.minDurationSec = bs.minDurationSec == null ? r.durationSec : Math.min(bs.minDurationSec, r.durationSec);
      bs.maxDurationSec = bs.maxDurationSec == null ? r.durationSec : Math.max(bs.maxDurationSec, r.durationSec);
    }
    if (Number.isFinite(r.maxVolumeDb)) {
      bs.minPeakDb = bs.minPeakDb == null ? r.maxVolumeDb : Math.min(bs.minPeakDb, r.maxVolumeDb);
      bs.maxPeakDb = bs.maxPeakDb == null ? r.maxVolumeDb : Math.max(bs.maxPeakDb, r.maxVolumeDb);
    }
    if (Number.isFinite(r.trailingSilenceSec)) {
      bs.maxTrailingSilenceSec = Math.max(bs.maxTrailingSilenceSec, r.trailingSilenceSec);
    }
  }
  for (const d of defects) {
    defectsByLang[d.lang] = (defectsByLang[d.lang] || 0) + 1;
    if (byBank[d.bank]) byBank[d.bank].defectCount += 1;
    for (const e of d.errors) {
      errorCountsByCode[e.code] = (errorCountsByCode[e.code] || 0) + 1;
      if (byBank[d.bank]) byBank[d.bank].errorCountsByCode[e.code] = (byBank[d.bank].errorCountsByCode[e.code] || 0) + 1;
    }
  }
  for (const w of warnings) {
    warningsByLang[w.lang] = (warningsByLang[w.lang] || 0) + 1;
    if (byBank[w.bank]) byBank[w.bank].warningCount += 1;
    for (const item of w.warnings) {
      warningCountsByCode[item.code] = (warningCountsByCode[item.code] || 0) + 1;
      if (byBank[w.bank]) byBank[w.bank].warningCountsByCode[item.code] = (byBank[w.bank].warningCountsByCode[item.code] || 0) + 1;
    }
  }
  for (const bs of Object.values(byBank)) {
    bs.passedClips = bs.totalClips - bs.defectCount;
    bs.totalDurationSec = Number(bs.totalDurationSec.toFixed(2));
    bs.minDurationSec = bs.minDurationSec == null ? null : Number(bs.minDurationSec.toFixed(3));
    bs.maxDurationSec = bs.maxDurationSec == null ? null : Number(bs.maxDurationSec.toFixed(3));
    bs.minPeakDb = bs.minPeakDb == null ? null : Number(bs.minPeakDb.toFixed(1));
    bs.maxPeakDb = bs.maxPeakDb == null ? null : Number(bs.maxPeakDb.toFixed(1));
    bs.maxTrailingSilenceSec = Number(bs.maxTrailingSilenceSec.toFixed(3));
    bs.languages = [...bs.languages].sort();
  }

  const elapsedMs = Date.now() - startedAt;
  const totalBytes = records.reduce((s, r) => s + (r.bytes || 0), 0);
  const totalDurationSec = Number(records.reduce((s, r) => s + (Number.isFinite(r.durationSec) ? r.durationSec : 0), 0).toFixed(2));

  return {
    format: 'pae-audio-quality-audit-v1',
    generatedAt: new Date().toISOString(),
    bank: resolvedBank,
    source,
    langFilter: langFilter || null,
    elapsedMs,
    thresholds: THRESHOLDS,
    summary: {
      totalClips: records.length,
      existingClips: records.filter((r) => r.exists).length,
      missingClips: records.filter((r) => !r.exists).length,
      passedClips: records.length - defects.length,
      defectCount: defects.length,
      warningCount: warnings.length,
      languagesAudited: Object.keys(baselines).length,
      totalBytes,
      totalDurationSec,
      errorCountsByCode,
      warningCountsByCode,
      defectsByLang,
      warningsByLang,
      byBank,
    },
    languageBaselines: baselines,
    defects,
    warnings,
    clips: records,
  };
}

function assertSafeReportPath(reportPath) {
  const normalized = path.resolve(reportPath).replace(/\\/g, '/').toLowerCase();
  if (/(?:^|\/)output\/pae-waitlist-bridge\/site(?:\/|$)/i.test(normalized) || /(?:^|\/)site\/[^/]*audit/i.test(normalized)) {
    throw new Error(`Refusing to write audio audit report inside deployable site/ directory: ${reportPath}`);
  }
}

function parseCliArgs(argv) {
  const opts = {
    root: DEFAULT_ROOT,
    bank: 'bridge',
    source: 'auto',
    langFilter: null,
    reportJson: null,
    concurrency: 4,
    probeAll: false,
    strictWarnings: false,
    json: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--probe-all') opts.probeAll = true;
    else if (arg === '--strict-warnings') opts.strictWarnings = true;
    else if (arg.startsWith('--root=')) opts.root = path.resolve(arg.slice('--root='.length));
    else if (arg.startsWith('--bank=')) opts.bank = arg.slice('--bank='.length).trim();
    else if (arg.startsWith('--source=')) opts.source = arg.slice('--source='.length).trim();
    else if (arg.startsWith('--lang=')) opts.langFilter = arg.slice('--lang='.length).trim().toLowerCase();
    else if (arg.startsWith('--report-json=')) opts.reportJson = path.resolve(arg.slice('--report-json='.length));
    else if (arg.startsWith('--concurrency=')) opts.concurrency = Number(arg.slice('--concurrency='.length));
    else if (arg === '--report-json' && argv[i + 1]) { opts.reportJson = path.resolve(argv[i + 1]); i += 1; }
    else if (arg === '--bank' && argv[i + 1]) { opts.bank = argv[i + 1].trim(); i += 1; }
    else if (arg === '--lang' && argv[i + 1]) { opts.langFilter = argv[i + 1].trim().toLowerCase(); i += 1; }
    else if (arg === '--source' && argv[i + 1]) { opts.source = argv[i + 1].trim(); i += 1; }
    else if (arg === '--concurrency' && argv[i + 1]) { opts.concurrency = Number(argv[i + 1]); i += 1; }
    else {
      throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }
  if (!['auto', 'manifest', 'catalog'].includes(opts.source)) {
    throw new Error(`Invalid --source value "${opts.source}". Expected auto, manifest, or catalog.`);
  }
  opts.bank = resolveBankArg(opts.bank);
  return opts;
}

function formatHelp() {
  return [
    'Usage: node dev-tools/audit_pae_audio_quality.cjs [options]',
    '',
    'Options:',
    '  --bank=<name>         bridge (default, pae_bridge_audio), core (pae_audio),',
    '                        multilingual (pae_multilingual_audio), prelit (pae_prelit_audio), or all',
    '  --lang=<code>         Limit audit to one language code (e.g. km, rn, ps, so)',
    '  --source=<mode>       auto (default: catalog+manifest union), manifest, or catalog',
    '  --report-json=<path>  Write full JSON report to <path> (never inside site/)',
    '  --concurrency=<n>     Parallel ffmpeg workers (1-8, default 4)',
    '  --probe-all           Run ffprobe on every clip (default: verifies all anomalies & edge cases)',
    '  --strict-warnings     Exit non-zero on warnings as well as hard defects',
    '  --json                Emit compact summary JSON on stdout',
    '  --root=<dir>          Alternate workspace root (default: repo root)',
    '  --help                Show this help text',
  ].join('\n');
}

function formatHumanSummary(result) {
  const s = result.summary;
  const lines = [
    `PAE Audio Quality Audit (${result.bank}, source=${result.source}${result.langFilter ? `, lang=${result.langFilter}` : ''})`,
    `  Clips: ${s.totalClips} audited · ${s.passedClips} passed · ${s.defectCount} defects · ${s.warningCount} warnings (${(result.elapsedMs / 1000).toFixed(1)}s)`,
    `  Volume & size: ${(s.totalBytes / (1024 * 1024)).toFixed(2)} MB · ${s.totalDurationSec.toFixed(1)}s total audio across ${s.languagesAudited} language(s)`,
  ];

  const bankKeys = Object.keys(s.byBank || {});
  if (bankKeys.length > 0) {
    lines.push('  Per-bank summary (bank | clips | size | dur min-max | peak dB | max trail sil | defects/warns):');
    for (const bk of bankKeys) {
      const bs = s.byBank[bk];
      const durSpan = bs.minDurationSec != null ? `${bs.minDurationSec.toFixed(2)}-${bs.maxDurationSec.toFixed(2)}s` : 'n/a';
      const peakSpan = bs.maxPeakDb != null ? `${bs.minPeakDb}..${bs.maxPeakDb} dB` : 'n/a';
      lines.push(
        `    ${bk.padEnd(23)} | ${String(bs.totalClips).padStart(4)} | ${String((bs.totalBytes / (1024 * 1024)).toFixed(2) + ' MB').padStart(8)} | ${durSpan.padEnd(13)} | ${peakSpan.padEnd(15)} | trail ${bs.maxTrailingSilenceSec.toFixed(2)}s | ${bs.defectCount} err / ${bs.warningCount} warn`
      );
    }
  }

  const langCodes = Object.keys(result.languageBaselines).sort((a, b) => {
    const pa = PRIORITY_LOW_RESOURCE_LANGS.includes(a) ? 0 : 1;
    const pb = PRIORITY_LOW_RESOURCE_LANGS.includes(b) ? 0 : 1;
    return pa !== pb ? pa - pb : a.localeCompare(b);
  });

  lines.push('  Per-language baselines (lang | clips | med s/unit | dur min-med-max | peak dB | max trail sil | defects/warns):');
  for (const code of langCodes) {
    const b = result.languageBaselines[code];
    const dCount = s.defectsByLang[code] || 0;
    const wCount = s.warningsByLang[code] || 0;
    const durSpan = b.minDurationSec != null ? `${b.minDurationSec.toFixed(2)}-${b.medianDurationSec.toFixed(2)}-${b.maxDurationSec.toFixed(2)}s` : 'n/a';
    const peakSpan = b.maxPeakDb != null ? `${b.minPeakDb}..${b.maxPeakDb} dB` : 'n/a';
    lines.push(
      `    ${code.padEnd(3)} | ${String(b.clipCount).padStart(4)} | ${String(b.medianSecPerUnit.toFixed(3)).padStart(6)} (${b.scriptFamily.slice(0, 7).padEnd(7)}) | ${durSpan.padEnd(18)} | ${peakSpan.padEnd(15)} | trail ${b.maxTrailingSilenceSec.toFixed(2)}s | ${dCount} err / ${wCount} warn`
    );
  }

  if (result.defects.length > 0) {
    lines.push(`  Hard defects (${result.defects.length}):`);
    for (const d of result.defects.slice(0, 40)) {
      const codes = d.errors.map((e) => `${e.code}: ${e.detail}`).join('; ');
      lines.push(`    [ERROR] ${d.relPath} (${d.lang}, ${d.category}): ${codes}`);
    }
    if (result.defects.length > 40) {
      lines.push(`    ... and ${result.defects.length - 40} more (see --report-json)`);
    }
  } else {
    lines.push('  Hard defects: 0 (PASS)');
  }

  if (result.warnings.length > 0) {
    lines.push(`  Advisory warnings (${result.warnings.length}):`);
    for (const w of result.warnings.slice(0, 25)) {
      const codes = w.warnings.map((e) => `${e.code}: ${e.detail}`).join('; ');
      lines.push(`    [WARN]  ${w.relPath} (${w.lang}, ${w.category}): ${codes}`);
    }
    if (result.warnings.length > 25) {
      lines.push(`    ... and ${result.warnings.length - 25} more (see --report-json)`);
    }
  }

  return lines.join('\n');
}

async function runCli(argv = process.argv.slice(2)) {
  const opts = parseCliArgs(argv);
  if (opts.help) {
    console.log(formatHelp());
    return { exitCode: 0, ok: true };
  }
  if (opts.reportJson) {
    assertSafeReportPath(opts.reportJson);
  }

  const result = await auditAudioBank({
    root: opts.root,
    bank: opts.bank,
    source: opts.source,
    langFilter: opts.langFilter,
    concurrency: opts.concurrency,
    probeAll: opts.probeAll,
  });

  if (opts.reportJson) {
    fs.mkdirSync(path.dirname(opts.reportJson), { recursive: true });
    fs.writeFileSync(opts.reportJson, JSON.stringify(result, null, 2) + '\n', 'utf8');
  }

  const ok = result.summary.defectCount === 0 && (!opts.strictWarnings || result.summary.warningCount === 0);

  if (opts.json) {
    const compact = {
      ok,
      format: result.format,
      bank: result.bank,
      source: result.source,
      langFilter: result.langFilter,
      elapsedMs: result.elapsedMs,
      summary: result.summary,
      languageBaselines: result.languageBaselines,
      defects: result.defects,
      warningsCount: result.warnings.length,
      reportJson: opts.reportJson || null,
    };
    console.log(JSON.stringify(compact, null, 2));
  } else {
    console.log(formatHumanSummary(result));
    if (opts.reportJson) {
      console.log(`  Report written: ${opts.reportJson}`);
    }
  }

  return { exitCode: ok ? 0 : 1, ok, result };
}

if (require.main === module) {
  runCli().then(
    (res) => {
      process.exitCode = res.exitCode;
    },
    (err) => {
      console.error(`audit_pae_audio_quality error: ${err && err.message ? err.message : err}`);
      process.exitCode = 2;
    }
  );
}

module.exports = {
  SUPPORTED_BANKS,
  BANK_ALIASES,
  PRIORITY_LOW_RESOURCE_LANGS,
  SCRIPT_PRIORS,
  THRESHOLDS,
  resolveBankArg,
  measureTextUnits,
  isValidMp3Buffer,
  parseFfmpegAnalysis,
  loadAudioCatalog,
  inspectClipFile,
  computeLanguageBaselines,
  evaluateClipAnomalies,
  auditAudioBank,
  assertSafeReportPath,
  parseCliArgs,
  formatHumanSummary,
  runCli,
};

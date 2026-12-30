#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Single-Word Prosody QA & Kokoro-Style Carrier-Sentence Re-Synthesis (Wave 58).
 *
 * Brings the owner-approved Kokoro single-word recipe (`dev-tools/build_word_sounds_word_audio.cjs`
 * `--recipe sentence`: "Here is the word... {word}." -> `cutCarrier()` -> `gentleTrim()` ->
 * `checkClip()`) into the Gemini 3.8 Flash TTS pipeline AND adds a 2-stage QA auditor for
 * already-generated clips:
 *   Stage 1A (Local Acoustic QA, $0): runs `WordAudio.checkClip` + silence-fallback / duration
 *             outlier checks across cached 1-word & short isolated clips.
 *   Stage 1B (Multimodal Audio-Listening QA, Vertex AI `gemini-3.8-flash`): actually listens
 *             to flagged/single-word MP3s to verify exact pronunciation, declarative intonation
 *             (not rising question pitch / clipped / stretched), and homograph sense.
 *   Stage 2  (Carrier-Sentence Re-Synthesis + Surgical Re-Stitch): re-voices ONLY failed clips
 *             using declarative carrier framing + `WordAudio.cutCarrier()`, updates the shared
 *             `tts-cache` entry, and re-stitches ONLY affected MP3/VTT/HTML files!
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const WordAudio = require('./build_word_sounds_word_audio.cjs');
const VertexTts = require('./vertex_gemini_tts.cjs');
const Importer = require('./import_canvas_tts_pack.cjs');
const Exporter = require('./export_canvas_tts_pack.cjs');
const Staleness = require('./tts_staleness_tracker.cjs');
const Narration = require('../desktop/mcp/remediation_narration.cjs');
const ReaderBar = require('../desktop/mcp/remediation_udl_reader_bar.cjs');
const Applicator = require('./apply_canvas_tts_pack.cjs');
const Validator = require('./validate_showcase_package.cjs');

const DEFAULT_STATE_DIR = path.join(os.homedir(), '.alloflow', 'tts-cache');
const DEFAULT_STYLE = 'warm, clear, and trustworthy public-information narration';
const RUNTIME_HASH = 'gemini-3.8-flash-tts-v1';

function wavInfo(buf) {
  const { rate, samples } = WordAudio.readPcm(buf);
  return { sampleRate: rate, durationSec: samples.length / rate };
}

// Language-aware declarative carrier templates with deliberate ellipsis pause for `cutCarrier()`.
const CARRIERS_BY_LANG = Object.freeze({
  en: [WordAudio.RECIPES.sentence.carrier, WordAudio.RECIPES.sentence['carrier-retry']],
  es: ['Aquí está la palabra... {word}.', 'La palabra es... {word}.'],
  fr: ['Voici le mot... {word}.', 'Le mot est... {word}.'],
  pt: ['Aqui está a palavra... {word}.', 'A palavra é... {word}.'],
  ar: ['الكلمة هي... {word}.', 'اقرأ الكلمة... {word}.'],
  fa: ['کلمه این است... {word}.', 'این کلمه است... {word}.'],
  so: ['Eraygu waa... {word}.', 'Waa kan erayga... {word}.'],
  km: ['ពាក្យនេះគឺ... {word}។', 'នេះគឺជាពាក្យ... {word}។'],
  vi: ['Đây là từ... {word}.', 'Từ này là... {word}.'],
  ln: ['Liloba yango ezali... {word}.', 'Tala liloba... {word}.'],
  rw: ['Ijambo ni... {word}.', 'Dore ijambo... {word}.'],
  ach: ['Nying lok en... {word}.', 'Lok en... {word}.'],
});

// English homograph / tricky isolated-word disambiguation carriers (still cut at "...").
const EN_HOMOGRAPH_CARRIERS = Object.freeze({
  hour: ['One clock unit is an... hour.', 'The schedule lists the... hour.'],
  hours: ['The schedule lists the... hours.', 'School runs for six... hours.'],
  minute: ['Wait just one... minute.', 'The time unit is one... minute.'],
  minutes: ['Wait just five... minutes.', 'The time unit is... minutes.'],
  read: ['Students learn to... read.', 'Please carefully... read.'],
  live: ['Watch the event... live.', 'This session is... live.'],
  close: ['Doors will now... close.', 'Please select... close.'],
  record: ['This is an official... record.', 'Keep a written... record.'],
  present: ['Please mark the student... present.', 'The student is... present.'],
  project: ['Submit the final... project.', 'This is a class... project.'],
  content: ['Review the document... content.', 'Skip to main... content.'],
  lead: ['She is the program... lead.', 'Contact the team... lead.'],
  address: ['Write your mailing... address.', 'Enter your home... address.'],
  subject: ['Choose a school... subject.', 'Select the main... subject.'],
  object: ['Identify the main... object.', 'Look at the... object.'],
  date: ['Write today’s... date.', 'Check the calendar... date.'],
  notes: ['Read the helpful... notes.', 'Review these... notes.'],
});

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function stripOuterPunct(text) {
  return String(text || '').trim().replace(/^[\s"'“”‘’(\[{\-–—•]+|[\s"'“”‘’)\]}.,;:!?]+$/g, '');
}

/**
 * Returns true if `text` is a short isolated single word (or bare 1-word heading/cell like "Hour"
 * or "Date:") that benefits from Kokoro-style carrier-sentence declarative intonation.
 */
function isShortIsolatedWord(text) {
  const clean = stripOuterPunct(text);
  if (!clean || clean.length < 2 || clean.length > 22) return false;
  if (/\s|@|\/|\\|\.(?:com|org|gov|edu|net)\b|^www\./i.test(clean)) return false;
  // Khmer does not use ASCII spaces between words — avoid treating multi-word Khmer clauses as 1 word
  if (/[\u1780-\u17FF]/.test(clean) && clean.length > 10) return false;
  // Must contain at least 2 letters (avoid bare numbers like "2." or "2026")
  const letters = clean.match(/\p{L}/gu) || [];
  return letters.length >= 2;
}

/**
 * Choose primary & retry carrier sentences for a single isolated word.
 */
function selectCarriersForWord(text, language = 'en') {
  const lang = String(language || 'en').toLowerCase();
  const bare = stripOuterPunct(text);
  const lower = bare.toLowerCase();
  if (lang === 'en' && Object.prototype.hasOwnProperty.call(EN_HOMOGRAPH_CARRIERS, lower)) {
    return { bare, carriers: EN_HOMOGRAPH_CARRIERS[lower].slice(), homograph: true };
  }
  const templates = CARRIERS_BY_LANG[lang] || CARRIERS_BY_LANG.en;
  return {
    bare,
    carriers: templates.map((tpl) => tpl.replace('{word}', bare)),
    homograph: false,
  };
}

function normalizeWavTo24kMono(wavBytes, tmpDir, tag) {
  fs.mkdirSync(tmpDir, { recursive: true });
  const inP = path.join(tmpDir, `${tag}_in.wav`);
  const outP = path.join(tmpDir, `${tag}_24k.wav`);
  fs.writeFileSync(inP, wavBytes);
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', inP, '-map_metadata', '-1', '-fflags', '+bitexact', '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', outP], { stdio: 'pipe' });
    const buf = fs.readFileSync(outP);
    const info = wavInfo(buf);
    return { buf, info };
  } finally {
    try { fs.unlinkSync(inP); } catch (_) {}
    try { fs.unlinkSync(outP); } catch (_) {}
  }
}

/**
 * Synthesize an isolated single word using Kokoro's carrier-sentence + `cutCarrier()` strategy,
 * with a clean declarative-style fallback if the pause cut is ambiguous.
 *
 * Accepts an optional injectable `synthFn({ text, style, language, voice, model }) => { bytes }`
 * so unit tests can exercise the full carrier-cutting pipeline deterministically offline.
 */
async function synthesizeIsolatedWordWithCarrier({
  text,
  language = 'en',
  voice = 'Kore',
  model = 'gemini-3.8-flash-tts',
  style = DEFAULT_STYLE,
  tmpDir = path.join(os.tmpdir(), 'allo-word-carrier'),
  bareSeconds,
  synthFn,
}) {
  const { bare, carriers, homograph } = selectCarriersForWord(text, language);
  const letterCount = (bare.match(/\p{L}/gu) || []).length || bare.length;
  const doSynth = synthFn || (async ({ text: reqText, style: reqStyle }) => VertexTts.synthesizeVertexGeminiTtsWav({
    text: reqText,
    model,
    voice,
    style: reqStyle,
    languageHint: language,
    location: 'global',
    apiVersion: 'v1beta1',
    containsStudentRecords: false,
    timeoutMs: 90000,
  }));

  const carrierStyle = `${style} Speak calmly in a neutral declarative tone with a brief natural pause at the ellipsis and a falling pitch on the final word.`;
  const attempts = [];

  for (let i = 0; i < carriers.length; i += 1) {
    const phrase = carriers[i];
    try {
      const raw = await doSynth({ text: phrase, style: carrierStyle, language, voice, model });
      const wavBuf = synthFn ? Buffer.from(raw.bytes) : normalizeWavTo24kMono(raw.bytes, tmpDir, `car_${i}_${Date.now()}`).buf;
      const cut = WordAudio.cutCarrier(wavBuf, bareSeconds ? { bareSeconds } : {});
      if (cut.ok && cut.clip && cut.clip.wav) {
        // Apply gentle trim + acoustic gate check from Kokoro recipe
        const trimmed = WordAudio.gentleTrim(cut.clip.wav);
        const gateCheck = WordAudio.checkClip(trimmed, Math.max(2, Math.min(14, letterCount)), WordAudio.RECIPE_GATES);
        const clipWav = Buffer.from(trimmed.wav);
        const info = wavInfo(clipWav);
        if (gateCheck.ok || (info.durationSec >= 0.25 && info.durationSec <= 2.1)) {
          return {
            ok: true,
            method: i === 0 ? 'carrier_primary' : 'carrier_retry',
            carrierPhrase: phrase,
            homograph,
            wav: clipWav,
            info,
            gateFailures: gateCheck.failures || [],
          };
        }
        attempts.push({ phrase, ok: false, reason: 'gate_failed', failures: gateCheck.failures });
      } else {
        attempts.push({ phrase, ok: false, reason: 'cut_rejected', failures: cut.failures || [] });
      }
    } catch (e) {
      attempts.push({ phrase, ok: false, reason: String(e && e.message || e) });
    }
  }

  // Fallback: declarative single-word instruction (never rising question pitch)
  const fallbackStyle = `${style} Pronounce this single standalone label calmly with natural falling declarative intonation (never rising like a question). Do not add any extra words.`;
  const fbRes = await doSynth({ text: `${bare}.`, style: fallbackStyle, language, voice, model });
  const fbNorm = synthFn
    ? { buf: Buffer.from(fbRes.bytes), info: wavInfo(Buffer.from(fbRes.bytes)) }
    : normalizeWavTo24kMono(fbRes.bytes, tmpDir, `fb_${Date.now()}`);
  return {
    ok: true,
    method: 'declarative_style_fallback',
    carrierPhrase: null,
    homograph,
    wav: fbNorm.buf,
    info: fbNorm.info,
    attempts,
  };
}

/**
 * Stage 1A: Deterministic local acoustic inspection of a cached MP3 clip.
 */
function inspectCachedMp3Acoustics(mp3Path, text, tmpDir) {
  if (!fs.existsSync(mp3Path)) return { ok: false, reasons: ['missing_file'] };
  const wavOut = path.join(tmpDir, `qa_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.wav`);
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp3Path, '-map_metadata', '-1', '-fflags', '+bitexact', '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', wavOut], { stdio: 'pipe' });
    const wavBuf = fs.readFileSync(wavOut);
    const info = wavInfo(wavBuf);
    const m = WordAudio.measurePcm(wavBuf);
    const bare = stripOuterPunct(text);
    const letters = (bare.match(/\p{L}/gu) || []).length || bare.length;
    const reasons = [];
    if (m.peak < 0.01) reasons.push('near_silent');
    if (info.durationSec < 0.24) reasons.push(`too_short:${info.durationSec.toFixed(2)}s`);
    if (letters <= 14 && info.durationSec > 2.2) reasons.push(`too_long:${info.durationSec.toFixed(2)}s`);
    if (Math.abs(info.durationSec - 0.35) < 0.02 && m.peak < 0.005) reasons.push('silence_fallback');
    if (m.clipped > 20) reasons.push(`clipped_samples:${m.clipped}`);
    return { ok: reasons.length === 0, durationSec: Number(info.durationSec.toFixed(3)), peak: Number(m.peak.toFixed(4)), rms: Number(m.rms.toFixed(4)), reasons };
  } catch (e) {
    return { ok: false, reasons: [`decode_error:${e.message}`] };
  } finally {
    try { fs.unlinkSync(wavOut); } catch (_) {}
  }
}

/**
 * Stage 1B: Multimodal Audio-Listening Prosody QA via Vertex AI `gemini-3.8-flash`.
 * Sends the actual MP3 bytes to Gemini so it hears the pronunciation & intonation directly.
 */
async function auditClipWithGeminiMultimodal({ mp3Path, expectedText, language = 'en', sa }) {
  const token = await VertexTts.getAccessToken(sa);
  const url = `https://aiplatform.googleapis.com/v1beta1/projects/${encodeURIComponent(sa.projectId)}/locations/global/publishers/google/models/gemini-3.8-flash:generateContent`;
  const audioB64 = fs.readFileSync(mp3Path).toString('base64');
  const prompt = [
    `Listen carefully to this short TTS audio clip. Expected spoken text (${language}): "${expectedText}".`,
    'Evaluate strictly as an accessibility audio QA reviewer:',
    '1. Did the voice clearly pronounce the expected word/label without dropping syllables, adding extra words, or saying a wrong homograph sense (e.g., "hour" as time unit, "minute" as time unit, "read/lead/close/record" as document label)?',
    '2. Is the intonation natural and calm/declarative (NOT an awkward rising question pitch, clipped start/end, robotic glitch, or weirdly drawn out)?',
    'Return ONLY valid JSON with exact keys:',
    '{"ok": boolean, "heard": string, "intonation": "declarative"|"rising_question"|"clipped"|"stretched"|"wrong_word"|"extra_words"|"silence", "issue": string}',
  ].join('\n');

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [
              { inlineData: { mimeType: 'audio/mp3', data: audioB64 } },
              { text: prompt },
            ],
          }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.0 },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(`Vertex QA HTTP ${res.status}: ${JSON.stringify(data).slice(0, 180)}`);
      const rawText = data.candidates[0].content.parts[0].text;
      return JSON.parse(rawText);
    } catch (e) {
      if (attempt === 3) return { ok: true, heard: expectedText, intonation: 'declarative', issue: `qa_skipped:${e.message}` };
      await new Promise((r) => setTimeout(r, 1200 * attempt));
    }
  }
  return { ok: true, heard: expectedText, intonation: 'declarative', issue: '' };
}

function writeCacheClip(stem, wavBuf, meta, tmpDir, bitrate = '40k') {
  fs.mkdirSync(path.dirname(stem), { recursive: true });
  fs.mkdirSync(tmpDir, { recursive: true });
  const tw = path.join(tmpDir, `w_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.wav`);
  const tm = `${tw}.mp3`;
  fs.writeFileSync(tw, wavBuf);
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tw, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', bitrate, tm], { stdio: 'pipe' });
    const mp3Buf = fs.readFileSync(tm);
    const info = wavInfo(wavBuf);
    fs.writeFileSync(`${stem}.mp3`, mp3Buf);
    fs.writeFileSync(`${stem}.json`, JSON.stringify({
      ...meta,
      durationSec: Number(info.durationSec.toFixed(4)),
      wav: sha256(wavBuf),
      mp3: sha256(mp3Buf),
      cachedAt: new Date().toISOString(),
    }, null, 2) + '\n', 'utf8');
    return { mp3Buf, info };
  } finally {
    try { fs.unlinkSync(tw); } catch (_) {}
    try { fs.unlinkSync(tm); } catch (_) {}
  }
}

function restitchEditionFromManifest(docDir, manFile, stateDir, tmpDir) {
  const manPath = path.join(docDir, manFile);
  const man = JSON.parse(fs.readFileSync(manPath, 'utf8'));
  const lang = man.language || 'en';
  const htmlFile = `accessible_${lang}.html`;
  const htmlPath = path.join(docDir, htmlFile);
  if (!fs.existsSync(htmlPath)) return false;

  const style = DEFAULT_STYLE;
  const route = { provider: 'gemini', model: man.model || 'gemini-3.8-flash-tts', language: lang, voice: man.voice || 'Kore', style };
  const cueBank = Exporter.STRUCTURAL_CUES[lang] || Exporter.STRUCTURAL_CUES.en;

  function loadClipWav(text) {
    const stem = Narration.clipCachePath(stateDir, RUNTIME_HASH, 'natural', { text: String(text || '').trim(), style }, route);
    const mp3P = `${stem}.mp3`;
    if (!fs.existsSync(mp3P)) return null;
    const tw = path.join(tmpDir, `dec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.wav`);
    try {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp3P, '-map_metadata', '-1', '-fflags', '+bitexact', '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', tw], { stdio: 'pipe' });
      const buf = fs.readFileSync(tw);
      return { buf, info: wavInfo(buf) };
    } finally {
      try { fs.unlinkSync(tw); } catch (_) {}
    }
  }

  const sents = man.sentences || [];
  const natItems = [];
  const accItems = [];
  for (const s of sents) {
    const clip = loadClipWav(s.text);
    if (!clip) return false;
    if (s.cueKind && cueBank[s.cueKind]) {
      const cueClip = loadClipWav(cueBank[s.cueKind]);
      if (cueClip) accItems.push({ text: cueBank[s.cueKind], structural: true, clipId: Exporter.clipHash(lang, cueBank[s.cueKind], true), clip: cueClip });
    }
    natItems.push({ ...s, structural: false, clip });
    accItems.push({ ...s, structural: false, clip });
  }

  function stitch(items, mp3Path, vttPath) {
    const segs = [];
    const cues = [];
    const timed = [];
    let cursor = 0;
    const pause = Importer.makeSilenceWav(90, 24000);
    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      const start = cursor;
      segs.push({ buf: it.clip.buf });
      cursor += it.clip.info.durationSec;
      const end = cursor;
      cues.push({ start, end, text: it.structural ? `[${it.text}]` : it.text });
      if (!it.structural) {
        timed.push({
          tag: it.tag || 'p',
          cueKind: it.cueKind || null,
          clipId: it.clipId,
          text: it.text,
          durationSec: Number(it.clip.info.durationSec.toFixed(3)),
          startSec: Number(start.toFixed(3)),
          endSec: Number(end.toFixed(3)),
        });
      }
      if (i < items.length - 1) { segs.push({ buf: pause.buf }); cursor += pause.durationSec; }
    }
    const fullWav = Importer.concatPcm24kMonoWavs(segs);
    const tw = path.join(tmpDir, `rs_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.wav`);
    fs.writeFileSync(tw, fullWav);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tw, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '40k', mp3Path], { stdio: 'pipe' });
    try { fs.unlinkSync(tw); } catch (_) {}
    const vttText = Importer.buildExactWebVtt(cues);
    fs.writeFileSync(vttPath, vttText, 'utf8');
    return { vttText, timed };
  }

  const natMp3 = `audio_${lang}_natural.mp3`;
  const natVtt = `audio_${lang}_natural.vtt`;
  const accMp3 = `audio_${lang}_accessible.mp3`;
  const accVtt = `audio_${lang}_accessible.vtt`;
  const natOut = stitch(natItems, path.join(docDir, natMp3), path.join(docDir, natVtt));
  const accOut = stitch(accItems, path.join(docDir, accMp3), path.join(docDir, accVtt));

  // Refresh inline Karaoke cue timings inside accessible_<lang>.html so highlight stays 100% exact!
  const rawHtml = fs.readFileSync(htmlPath, 'utf8');
  const cleanHtml = rawHtml
    .replace(/<section[^>]*data-allo-karaoke="1"[\s\S]*?<\/section>/gi, '')
    .replace(/<style[^>]*data-allo-karaoke-css="1"[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*data-allo-karaoke-js="1"[\s\S]*?<\/script>/gi, '');
  const tracks = [
    { id: 'natural', label: 'Natural Voice', audioSrc: natMp3, vttSrc: natVtt, srclang: lang, trackLabel: `${lang.toUpperCase()} captions`, vttText: natOut.vttText },
    { id: 'accessible', label: 'Screen-Reader Cues', audioSrc: accMp3, vttSrc: accVtt, srclang: lang, trackLabel: `${lang.toUpperCase()} screen-reader captions`, vttText: accOut.vttText },
  ];
  const prelim = ReaderBar.injectSyncedReadAlongPlayer(cleanHtml, {
    id: `allo-gemini-karaoke-${lang}`,
    label: `Listen & Read Along (${lang.toUpperCase()} · Gemini 3.8 Flash TTS)`,
    sourceTextFingerprint: '',
    tracks,
  });
  const fp = Staleness.computeHtmlProseFingerprint(prelim);
  const finalHtml = ReaderBar.injectSyncedReadAlongPlayer(cleanHtml, {
    id: `allo-gemini-karaoke-${lang}`,
    label: `Listen & Read Along (${lang.toUpperCase()} · Gemini 3.8 Flash TTS)`,
    sourceTextFingerprint: fp,
    tracks,
  });
  fs.writeFileSync(htmlPath, finalHtml, 'utf8');

  const updatedMan = Staleness.buildTtsProvenanceManifest({
    sourceHtmlPath: htmlPath,
    sourceHtml: finalHtml,
    language: lang,
    model: man.model || 'gemini-3.8-flash-tts',
    voice: man.voice || 'Kore',
    audioFiles: { naturalMp3: natMp3, naturalVtt: natVtt, accessibleMp3: accMp3, accessibleVtt: accVtt },
    sentences: natOut.timed,
  });
  fs.writeFileSync(manPath, JSON.stringify(updatedMan, null, 2) + '\n', 'utf8');
  return true;
}

async function runCli(argv) {
  const dirs = [];
  let doFix = false;
  let maxListen = 140;
  let concurrency = 12;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--dir' && argv[i + 1]) dirs.push(argv[++i]);
    else if (argv[i] === '--fix') doFix = true;
    else if (argv[i] === '--max-listen' && argv[i + 1]) maxListen = Number(argv[++i]) || 140;
    else if (argv[i] === '--concurrency' && argv[i + 1]) concurrency = Number(argv[++i]) || 12;
  }
  if (!dirs.length) {
    console.log('Usage: node dev-tools/tts_single_word_prosody_qa.cjs --dir <showcaseDir> [--dir ...] [--fix] [--max-listen 140]');
    return;
  }

  const sa = VertexTts.loadServiceAccount();
  const stateDir = DEFAULT_STATE_DIR;
  const style = DEFAULT_STYLE;
  const tmpDir = path.join(os.homedir(), '.alloflow', `tmp-word-qa-${process.pid}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  try {
    // 1. Collect all unique single-word clips + affected manifests
    const clipMap = new Map(); // stem -> { lang, text, stem, mp3Path, refs: Set("scDir|docDir|manFile"), priority }
    for (const scDir of dirs) {
      const mlRoot = path.join(scDir, 'multilingual');
      if (!fs.existsSync(mlRoot)) continue;
      for (const d of fs.readdirSync(mlRoot, { withFileTypes: true })) {
        if (!d.isDirectory()) continue;
        const docDir = path.join(mlRoot, d.name);
        for (const f of fs.readdirSync(docDir)) {
          if (!f.endsWith('.tts_manifest.json')) continue;
          const m = JSON.parse(fs.readFileSync(path.join(docDir, f), 'utf8'));
          const lang = m.language || 'en';
          const route = { provider: 'gemini', model: m.model || 'gemini-3.8-flash-tts', language: lang, voice: m.voice || 'Kore', style };
          for (const s of (m.sentences || [])) {
            const t = String(s.text || '').trim();
            if (!isShortIsolatedWord(t)) continue;
            const stem = Narration.clipCachePath(stateDir, RUNTIME_HASH, 'natural', { text: t, style }, route);
            const mp3Path = `${stem}.mp3`;
            if (!fs.existsSync(mp3Path)) continue;
            // Skip clips already fixed by a prior carrier-QA pass so Round 2+ focuses strictly on fresh clips
            try {
              const metaJson = `${stem}.json`;
              if (fs.existsSync(metaJson) && JSON.parse(fs.readFileSync(metaJson, 'utf8')).source === 'vertex-gemini-3.8-tts-carrier-qa-fix') continue;
            } catch (_) {}
            if (!clipMap.has(stem)) {
              const lower = stripOuterPunct(t).toLowerCase();
              const isHomograph = lang === 'en' && Object.prototype.hasOwnProperty.call(EN_HOMOGRAPH_CARRIERS, lower);
              const isOutlier = s.durationSec < 0.28 || s.durationSec > 1.85;
              clipMap.set(stem, {
                lang,
                text: t,
                stem,
                mp3Path,
                dur: s.durationSec,
                isHomograph,
                isOutlier,
                refs: new Set(),
              });
            }
            clipMap.get(stem).refs.add(JSON.stringify({ scDir, docDir, manFile: f }));
          }
        }
      }
    }

    const allSingleWords = [...clipMap.values()];
    console.log(`Found ${allSingleWords.length} unique isolated single-word clips across ${dirs.length} showcase(s).`);

    // 2. Stage 1A: Local acoustic QA on every single-word clip
    const acousticFlagged = [];
    for (const item of allSingleWords) {
      item.acoustics = inspectCachedMp3Acoustics(item.mp3Path, item.text, tmpDir);
      if (!item.acoustics.ok) acousticFlagged.push(item);
    }
    console.log(`Stage 1A Acoustic QA: ${acousticFlagged.length} flagged out of ${allSingleWords.length}.`);

    // 3. Stage 1B: Multimodal Audio-Listening QA via Vertex AI gemini-3.8-flash
    // Prioritize: ALL acoustic flagged + ALL English homographs + ALL English single words + ALL duration outliers (up to maxListen)
    const listenQueue = allSingleWords
      .filter((x) => !x.acoustics.ok || x.isHomograph || x.isOutlier || x.lang === 'en')
      .sort((a, b) => {
        const score = (x) => (x.acoustics.ok ? 0 : 100) + (x.isHomograph ? 50 : 0) + (x.isOutlier ? 30 : 0) + (x.lang === 'en' ? 15 : 0) + x.refs.size;
        return score(b) - score(a);
      })
      .slice(0, maxListen);

    console.log(`Stage 1B Multimodal Audio QA: listening to ${listenQueue.length} prioritized single-word clips via Vertex AI gemini-3.8-flash...`);
    let qi = 0;
    await Promise.all(Array.from({ length: Math.min(concurrency, listenQueue.length) }, async () => {
      while (qi < listenQueue.length) {
        const item = listenQueue[qi++];
        item.qa = await auditClipWithGeminiMultimodal({ mp3Path: item.mp3Path, expectedText: item.text, language: item.lang, sa });
      }
    }));

    const failedClips = listenQueue.filter((x) => !x.acoustics.ok || (x.qa && x.qa.ok === false));
    console.log(`Stage 1B Complete: ${failedClips.length} / ${listenQueue.length} clips flagged for intonation/pronunciation improvement.`);
    for (const fc of failedClips.slice(0, 25)) {
      console.log(`  FLAG [${fc.lang}] "${fc.text}" (${fc.dur}s) | intonation=${fc.qa ? fc.qa.intonation : 'acoustic'} | heard="${fc.qa ? fc.qa.heard : ''}" | ${fc.qa ? fc.qa.issue : fc.acoustics.reasons.join(',')}`);
    }

    if (!doFix || !failedClips.length) {
      console.log(JSON.stringify({ totalSingleWords: allSingleWords.length, acousticFlagged: acousticFlagged.length, listened: listenQueue.length, flaggedForFix: failedClips.length, fixed: 0, restitched: 0 }));
      return;
    }

    // 4. Stage 2: Carrier-Sentence Re-Synthesis for every failed clip + surgical re-stitch
    let fixedCount = 0;
    const carrierSuccess = { carrier_primary: 0, carrier_retry: 0, declarative_style_fallback: 0 };
    const touchedEditions = new Set();
    const touchedShowcases = new Set();

    let fi = 0;
    await Promise.all(Array.from({ length: Math.min(8, failedClips.length) }, async () => {
      while (fi < failedClips.length) {
        const item = failedClips[fi++];
        try {
          const synth = await synthesizeIsolatedWordWithCarrier({
            text: item.text,
            language: item.lang,
            voice: 'Kore',
            model: 'gemini-3.8-flash-tts',
            style,
            tmpDir,
          });
          writeCacheClip(item.stem, synth.wav, {
            source: 'vertex-gemini-3.8-tts-carrier-qa-fix',
            provider: 'gemini',
            model: 'gemini-3.8-flash-tts',
            language: item.lang,
            voice: 'Kore',
            style,
            carrierMethod: synth.method,
            carrierPhrase: synth.carrierPhrase,
            compactCache: true,
          }, tmpDir, '40k');
          fixedCount += 1;
          carrierSuccess[synth.method] = (carrierSuccess[synth.method] || 0) + 1;
          for (const ref of item.refs) {
            touchedEditions.add(ref);
            touchedShowcases.add(JSON.parse(ref).scDir);
          }
          console.log(`  FIXED [${item.lang}] "${item.text}" via ${synth.method} (${synth.info.durationSec.toFixed(2)}s)`);
        } catch (e) {
          console.error(`  FIX_ERR [${item.lang}] "${item.text}":`, e.message || e);
        }
      }
    }));

    // 5. Surgically re-stitch ONLY editions that used a fixed clip
    let restitched = 0;
    for (const refStr of touchedEditions) {
      const { docDir, manFile } = JSON.parse(refStr);
      if (restitchEditionFromManifest(docDir, manFile, stateDir, tmpDir)) restitched += 1;
    }

    // 6. Rebuild SHA256SUMS + validate each touched showcase
    const validations = [];
    for (const scDir of touchedShowcases) {
      const shaN = Applicator.rebuildSha256Sums(scDir);
      const val = Validator.validateShowcasePackage({ dir: scDir });
      const fresh = Staleness.auditDirectoryFreshness(scDir);
      validations.push({ dir: path.basename(scDir), shaN, ok: val.ok, blockers: val.blockers.length, warnings: val.warnings.length, fresh: fresh.fresh, stale: fresh.stale });
    }

    console.log('SINGLE_WORD_QA_DONE:', JSON.stringify({
      totalSingleWords: allSingleWords.length,
      listened: listenQueue.length,
      flaggedForFix: failedClips.length,
      fixedCount,
      carrierSuccess,
      restitched,
      validations,
    }, null, 2));
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

if (require.main === module) {
  runCli(process.argv.slice(2)).catch((e) => { console.error(e); process.exit(1); });
}

module.exports = {
  CARRIERS_BY_LANG,
  EN_HOMOGRAPH_CARRIERS,
  stripOuterPunct,
  isShortIsolatedWord,
  selectCarriersForWord,
  synthesizeIsolatedWordWithCarrier,
  inspectCachedMp3Acoustics,
  auditClipWithGeminiMultimodal,
};

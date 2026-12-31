#!/usr/bin/env node
'use strict';

/**
 * Story Trail Wave 33 — Synthesize Gemini Aoede narration for read31..read45
 * (15 rich decodable, Growing informational, and Fluent 3-paragraph passages)
 * into dev-tools/story_trail_passages_ext_en.json (resumable, 24kHz mono 32kbps MP3).
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const VertexTts = require('./vertex_gemini_tts.cjs');
const engine = require('../packets_story_trail.js');

const OUT_PATH = path.join(__dirname, 'story_trail_passages_ext_en.json');
const STYLE_EARLY = 'Speak warmly, clearly, and gently at a natural early-elementary read-aloud pace with crisp phrasing and friendly expression.';
const STYLE_UPPER = 'Speak clearly, warmly, and engagingly like an elementary science and history storyteller with natural pauses at punctuation.';

function loadExisting() {
  if (fs.existsSync(OUT_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'));
      if (parsed && typeof parsed === 'object' && parsed.passages) return parsed;
    } catch (_) {}
  }
  return {
    version: 1,
    model: 'gemini-3.8-flash-tts',
    voice: 'Aoede',
    bitrate: '32k',
    passages: {},
  };
}

function saveStore(store) {
  fs.writeFileSync(OUT_PATH, JSON.stringify(store, null, 2) + '\n', 'utf8');
}

function wavDurationMs(wavBuf) {
  if (!wavBuf || wavBuf.length < 44) return 0;
  try {
    const byteRate = wavBuf.readUInt32LE(28);
    if (!byteRate) return 0;
    const dataIdx = wavBuf.indexOf('data');
    const dataBytes = dataIdx >= 0 && dataIdx + 8 <= wavBuf.length ? wavBuf.readUInt32LE(dataIdx + 4) : (wavBuf.length - 44);
    return Math.round((dataBytes / byteRate) * 1000);
  } catch (_) {
    return 0;
  }
}

async function main() {
  const store = loadExisting();
  let generated = 0;
  let skipped = 0;

  for (let idx = 31; idx <= 45; idx++) {
    const pid = 'read' + idx;
    const task = engine.listeningTask(pid);
    if (!task || !task.data || !Array.isArray(task.data.sentences)) {
      throw new Error('Missing READING_TASKS entry for ' + pid);
    }
    const sents = task.data.sentences;
    const existing = store.passages[pid];
    if (existing && Array.isArray(existing.clips) && existing.clips.length === sents.length && existing.clips.every((c) => typeof c === 'string' && c.startsWith('data:audio/mpeg;base64,'))) {
      skipped += sents.length;
      continue;
    }

    const clips = Array.isArray(existing && existing.clips) ? existing.clips.slice() : [];
    const marks = Array.isArray(existing && existing.marks) ? existing.marks.slice() : [];
    const durationsMs = Array.isArray(existing && existing.durationsMs) ? existing.durationsMs.slice() : [];
    const style = idx <= 35 ? STYLE_EARLY : STYLE_UPPER;

    for (let si = 0; si < sents.length; si++) {
      if (typeof clips[si] === 'string' && clips[si].startsWith('data:audio/mpeg;base64,')) {
        skipped += 1;
        continue;
      }
      const text = sents[si];
      let res = null;
      for (let outer = 0; outer < 6; outer++) {
        try {
          res = await VertexTts.synthesizeVertexGeminiTtsWav({
            text,
            model: 'gemini-3.8-flash-tts',
            voice: 'Aoede',
            style,
            containsStudentRecords: false,
            maxRetries: 6,
            baseRetryMs: 3000,
          });
          break;
        } catch (err) {
          const st = err && err.status;
          if ((st === 429 || st === 503 || st === 500) && outer < 5) {
            const waitMs = Math.min(75000, 15000 * (outer + 1));
            console.log(`Rate-limited on ${pid}[${si}] (HTTP ${st}); waiting ${Math.round(waitMs / 1000)}s before retry ${outer + 2}/6...`);
            await new Promise((r) => setTimeout(r, waitMs));
            continue;
          }
          throw err;
        }
      }
      const wavBuf = res && (res.bytes || res.wavBuffer || res.buffer || (Buffer.isBuffer(res) ? res : null));
      if (!wavBuf || !wavBuf.length) throw new Error('Empty WAV for ' + pid + '[' + si + ']');
      const durMs = wavDurationMs(wavBuf);
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'st-w33-'));
      const wavFile = path.join(tmpDir, 'in.wav');
      const mp3File = path.join(tmpDir, 'out.mp3');
      try {
        fs.writeFileSync(wavFile, wavBuf);
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wavFile, '-ac', '1', '-ar', '24000', '-b:a', '32k', mp3File]);
        const mp3Buf = fs.readFileSync(mp3File);
        clips[si] = 'data:audio/mpeg;base64,' + mp3Buf.toString('base64');
        durationsMs[si] = durMs || Math.round((mp3Buf.length * 8) / 32);
        marks[si] = engine.computeWordKaraokeSchedule(text, durationsMs[si] / 1000);
        generated += 1;
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
      store.passages[pid] = { clips, marks, durationsMs };
      saveStore(store);
      await new Promise((r) => setTimeout(r, 2500));
    }
    console.log('Done', pid, '(' + sents.length + ' sentences, total generated:', generated + ')');
  }

  console.log('ALL COMPLETE! generated=' + generated + ' skipped=' + skipped + ' passages=' + Object.keys(store.passages).length);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

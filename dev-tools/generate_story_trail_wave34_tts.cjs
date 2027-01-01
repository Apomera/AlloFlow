#!/usr/bin/env node
'use strict';

/**
 * Story Trail Wave 34 — Resumable Vertex AI Gemini Aoede synthesizer for:
 *  1) 150 read31..read45 comprehension question/hint/answer/retell clips -> dev-tools/story_trail_passages_q_ext_en.json (24kHz mono 24kbps MP3)
 *  2) 39 Tier-2/domain STORY_GLOSSARY clips -> dev-tools/story_trail_glossary_ext_en.json (24kHz mono 24kbps MP3)
 *  3) 1 garden:fluency_howto coaching clip -> dev-tools/story_trail_garden_en.json (24kHz mono 32kbps MP3)
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const VertexTts = require('./vertex_gemini_tts.cjs');
const engine = require('../packets_story_trail.js');

const Q_OUT = path.join(__dirname, 'story_trail_passages_q_ext_en.json');
const GL_OUT = path.join(__dirname, 'story_trail_glossary_ext_en.json');
const GARDEN_OUT = path.join(__dirname, 'story_trail_garden_en.json');

const STYLE_COACH = 'Speak warmly, clearly, and encouragingly like a patient elementary reading teacher with crisp phrasing.';
const STYLE_GLOSSARY = 'Speak clearly and warmly like a friendly children dictionary guide: pause gently after the vocabulary word, then read its meaning smoothly.';

function readJsonOr(filePath, fallback) {
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (parsed && typeof parsed === 'object') return parsed;
    } catch (_) {}
  }
  return fallback;
}

function saveJson(filePath, obj) {
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2) + '\n', 'utf8');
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

async function synthesizeMp3(text, style, bitrate, label) {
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
        console.log(`Rate-limited on ${label} (HTTP ${st}); waiting ${Math.round(waitMs / 1000)}s before retry ${outer + 2}/6...`);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      throw err;
    }
  }
  const wavBuf = res && (res.bytes || res.wavBuffer || res.buffer || (Buffer.isBuffer(res) ? res : null));
  if (!wavBuf || !wavBuf.length) throw new Error('Empty WAV for ' + label);
  const durMs = wavDurationMs(wavBuf);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'st-w34-'));
  const wavFile = path.join(tmpDir, 'in.wav');
  const mp3File = path.join(tmpDir, 'out.mp3');
  try {
    fs.writeFileSync(wavFile, wavBuf);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wavFile, '-ac', '1', '-ar', '24000', '-b:a', bitrate, mp3File]);
    const mp3Buf = fs.readFileSync(mp3File);
    const ms = durMs || Math.round((mp3Buf.length * 8) / parseInt(bitrate, 10));
    return {
      uri: 'data:audio/mpeg;base64,' + mp3Buf.toString('base64'),
      marks: engine.computeWordKaraokeSchedule(text, ms / 1000),
      durationMs: ms,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  let generated = 0;
  let skipped = 0;

  // 1) garden:fluency_howto in dev-tools/story_trail_garden_en.json
  const gardenStore = readJsonOr(GARDEN_OUT, { version: 1, model: 'gemini-3.8-flash-tts', voice: 'Aoede', clips: {} });
  if (!gardenStore.clips) gardenStore.clips = {};
  const fluencyKey = 'garden:fluency_howto';
  const fluencyText = engine.GARDEN_AUDIO_LINES[fluencyKey];
  if (!fluencyText) throw new Error('Missing GARDEN_AUDIO_LINES[' + fluencyKey + ']');
  if (typeof gardenStore.clips[fluencyKey] === 'string' && gardenStore.clips[fluencyKey].startsWith('data:audio/mpeg;base64,')) {
    skipped += 1;
  } else {
    const out = await synthesizeMp3(fluencyText, STYLE_COACH, '32k', fluencyKey);
    gardenStore.clips[fluencyKey] = out.uri;
    saveJson(GARDEN_OUT, gardenStore);
    generated += 1;
    console.log('Done garden clip:', fluencyKey);
    await new Promise((r) => setTimeout(r, 2500));
  }

  // 2) 39 Tier-2/domain glossary clips -> dev-tools/story_trail_glossary_ext_en.json
  const glStore = readJsonOr(GL_OUT, { version: 1, model: 'gemini-3.8-flash-tts', voice: 'Aoede', bitrate: '24k', clips: {} });
  if (!glStore.clips) glStore.clips = {};
  const glWords = engine.PASSAGES_EXT_GLOSSARY_KEYS || [];
  for (let i = 0; i < glWords.length; i++) {
    const w = glWords[i];
    const key = 'gl:' + w;
    if (typeof glStore.clips[key] === 'string' && glStore.clips[key].startsWith('data:audio/mpeg;base64,')) {
      skipped += 1;
      continue;
    }
    const entry = engine.STORY_GLOSSARY[w];
    if (!entry || !entry.def) throw new Error('Missing STORY_GLOSSARY entry for ' + w);
    const spoken = w + '. ' + String(entry.def).trim().replace(/([^.!?])$/, '$1.');
    const out = await synthesizeMp3(spoken, STYLE_GLOSSARY, '24k', key);
    glStore.clips[key] = out.uri;
    saveJson(GL_OUT, glStore);
    generated += 1;
    if (generated % 10 === 0 || i === glWords.length - 1) {
      console.log(`Glossary progress: ${i + 1}/${glWords.length} (total generated=${generated})`);
    }
    await new Promise((r) => setTimeout(r, 2500));
  }

  // 3) All read31..read45 question, hint, answer, and retell clips -> dev-tools/story_trail_passages_q_ext_en.json
  const baseBank = require('../packets_story_trail_listening.js');
  const baseQ = (baseBank && baseBank.listeningQuestions) || {};
  const qStore = readJsonOr(Q_OUT, { version: 1, model: 'gemini-3.8-flash-tts', voice: 'Aoede', bitrate: '24k', clips: {}, marks: {} });
  if (!qStore.clips) qStore.clips = {};
  if (!qStore.marks) qStore.marks = {};

  const needed = [];
  const seen = new Set();
  for (let pidNum = 31; pidNum <= 45; pidNum++) {
    const task = engine.listeningTask('read' + pidNum);
    const lines = engine.listeningExtQuestionScriptsForTask(task);
    for (const s of lines) {
      if (!s || seen.has(s) || baseQ[s]) continue;
      seen.add(s);
      needed.push({ pid: 'read' + pidNum, text: s });
    }
  }
  console.log('Total read31..read45 unique question/hint/answer/retell clips needed:', needed.length);

  for (let i = 0; i < needed.length; i++) {
    const item = needed[i];
    if (typeof qStore.clips[item.text] === 'string' && qStore.clips[item.text].startsWith('data:audio/mpeg;base64,')) {
      skipped += 1;
      continue;
    }
    const out = await synthesizeMp3(item.text, STYLE_COACH, '24k', `${item.pid}[${i + 1}/${needed.length}]`);
    qStore.clips[item.text] = out.uri;
    qStore.marks[item.text] = out.marks;
    saveJson(Q_OUT, qStore);
    generated += 1;
    if (generated % 10 === 0 || i === needed.length - 1) {
      console.log(`Questions progress: ${i + 1}/${needed.length} (${item.pid}, total generated=${generated})`);
    }
    await new Promise((r) => setTimeout(r, 2500));
  }

  console.log(`ALL WAVE 34 AUDIO COMPLETE! generated=${generated} skipped=${skipped} glClips=${Object.keys(glStore.clips).length} qClips=${Object.keys(qStore.clips).length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

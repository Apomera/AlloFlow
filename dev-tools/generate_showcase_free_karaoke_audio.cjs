#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Showcase v10 — 100% Offline, $0 Local Neural Audio & Exact Sentence Karaoke Generator.
 *
 * Uses local Python `piper-tts` (`PiperVoice` ONNX models in ~/.alloflow/piper-voices or
 * tts-server/piper-voices) + `ffmpeg` to synthesize sentence-by-sentence neural audio with
 * EXACT millisecond WebVTT (.vtt) cues, then auto-wires the synced karaoke read-along player
 * (`reader_v10_injector.cjs`) into `03_ACCESSIBLE_WEB_VERSION.html` and refreshes `SHA256SUMS.txt`.
 *
 * Zero cloud APIs, zero network egress, $0 cost, deterministic sentence-level karaoke sync.
 *
 * Usage:
 *   node dev-tools/generate_showcase_free_karaoke_audio.cjs --dir <showcase-dir> [--max-docs 25] [--max-sents 45]
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const ReaderV10 = require('./showcase-core/reader_v10_injector.cjs');

const REPO_ROOT = path.resolve(__dirname, '..');

function resolveVoiceModel(lang = 'en') {
  const userDir = path.join(os.homedir(), '.alloflow', 'piper-voices');
  const repoDir = path.join(REPO_ROOT, 'tts-server', 'piper-voices');
  const base = String(lang || 'en').toLowerCase().split(/[-_]/)[0];
  const map = {
    en: [path.join(userDir, 'en_US-lessac-medium.onnx'), path.join(repoDir, 'en_US-amy-medium.onnx')],
    es: [path.join(userDir, 'es_MX-ald-medium.onnx')],
    fr: [path.join(userDir, 'fr_FR-siwis-medium.onnx')],
    pt: [path.join(userDir, 'pt_BR-faber-medium.onnx')],
    ar: [path.join(userDir, 'ar_JO-kareem-medium.onnx')],
    sw: [path.join(userDir, 'sw_CD-lanfrica-medium.onnx')],
    zh: [path.join(userDir, 'zh_CN-huayan-x_low.onnx')],
  };
  const cands = (map[base] || []).concat(map.en);
  for (const c of cands) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No local Piper ONNX voice model found in ~/.alloflow/piper-voices or tts-server/piper-voices.');
}

const PY_BATCH_PIPER = `
import json, os, subprocess, sys, tempfile, wave
from piper import PiperVoice

manifest_path = sys.argv[1]
jobs = json.loads(open(manifest_path, 'r', encoding='utf-8').read())

voices = {}
def get_voice(model_path):
    if model_path not in voices:
        voices[model_path] = PiperVoice.load(model_path)
    return voices[model_path]

def fmt_vtt(sec):
    ms = int(round(max(0.0, sec) * 1000))
    h = ms // 3600000
    m = (ms % 3600000) // 60000
    s = (ms % 60000) // 1000
    r = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d}.{r:03d}"

done = 0
errs = 0
for job in jobs:
    try:
        voice = get_voice(job['model'])
        sents = job['sentences']
        if not sents:
            continue
        sr = voice.config.sample_rate
        pause_frames = b'\\x00\\x00' * int(sr * 0.22)
        cues = []
        pcm_chunks = []
        cursor = 0.0
        for s in sents:
            buf = bytearray()
            for chunk in voice.synthesize(s):
                buf.extend(chunk.audio_int16_bytes)
            if not buf:
                continue
            dur = (len(buf) / 2.0) / sr
            start = cursor
            end = cursor + dur
            cues.append((start, end, s))
            pcm_chunks.append(bytes(buf))
            pcm_chunks.append(pause_frames)
            cursor = end + 0.22
        if not cues:
            continue
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tf:
            wav_path = tf.name
        try:
            with wave.open(wav_path, 'wb') as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(sr)
                for c in pcm_chunks:
                    wf.writeframes(c)
            subprocess.run([
                'ffmpeg', '-v', 'error', '-y', '-i', wav_path,
                '-map_metadata', '-1', '-ac', '1', '-ar', '24000',
                '-codec:a', 'libmp3lame', '-b:a', '48k', job['mp3Path']
            ], check=True)
            vtt_lines = ['WEBVTT', '']
            for idx, (st, en, txt) in enumerate(cues, 1):
                vtt_lines.append(str(idx))
                vtt_lines.append(f"{fmt_vtt(st)} --> {fmt_vtt(en)}")
                vtt_lines.append(txt.replace('\\n', ' '))
                vtt_lines.append('')
            with open(job['vttPath'], 'w', encoding='utf-8') as fv:
                fv.write('\\n'.join(vtt_lines))
            done += 1
        finally:
            if os.path.exists(wav_path):
                os.remove(wav_path)
    except Exception as e:
        errs += 1
        print(f"ERR {job.get('slug')}: {e}", file=sys.stderr)

print(json.dumps({"generated": done, "errors": errs}))
`;

function extractSentences(html, maxSents = 45, maxChars = 7000) {
  const s = String(html || '');
  const mainMatch = s.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let body = mainMatch ? mainMatch[1] : s;
  body = body
    .replace(/<(?:script|style|nav|aside)\b[^>]*>[\s\S]*?<\/(?:script|style|nav|aside)>/gi, ' ')
    .replace(/<(?:section|div)\b[^>]*(?:data-allo-(?:udl-bar|karaoke|v10-speech|review-chrome|low-vision-bar)|class="[^"]*\b(?:allo-translation-draft-banner|allo-udl-bar|allo-karaoke)\b[^"]*")[^>]*>[\s\S]*?<\/(?:section|div)>/gi, ' ')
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

function refreshSha256Sums(showcaseDir) {
  const sumsPath = path.join(showcaseDir, 'SHA256SUMS.txt');
  if (!fs.existsSync(sumsPath)) return;
  const files = [];
  const stack = [showcaseDir];
  while (stack.length) {
    const cur = stack.pop();
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      if (ent.isSymbolicLink()) continue;
      const fp = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === '.wrangler') continue;
        stack.push(fp);
      } else if (ent.isFile() && fp !== sumsPath && !/\.tmp-\d+-\d+$/.test(ent.name)) {
        files.push(fp);
      }
    }
  }
  files.sort((a, b) => a.localeCompare(b));
  const lines = files.map((fp) => `${crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex')}  ${path.relative(showcaseDir, fp).replace(/\\/g, '/')}`);
  fs.writeFileSync(sumsPath, lines.join('\n') + '\n', 'utf8');
}

function processShowcase(showcaseDir, opts) {
  const absDir = path.resolve(showcaseDir);
  const docs = collectDocDirs(absDir);
  const jobs = [];
  for (const d of docs) {
    const fl = fs.readdirSync(d);
    const webFile = fl.find((f) => /^03_ACCESSIBLE_WEB_VERSION\.html$/i.test(f))
      || fl.find((f) => /\.html$/i.test(f) && !/04_|05_|03b_|before_after|audit|review/i.test(f));
    if (!webFile) continue;
    const hasMp3 = fl.some((f) => /\.mp3$/i.test(f));
    const hasVtt = fl.some((f) => /\.vtt$/i.test(f));
    if (hasMp3 && hasVtt && !opts.force) continue;
    const html = fs.readFileSync(path.join(d, webFile), 'utf8');
    const langMatch = html.match(/<html\b[^>]*\blang\s*=\s*["']([^"']+)["']/i);
    const lang = langMatch ? langMatch[1] : 'en';
    const sentences = extractSentences(html, opts.maxSents, opts.maxChars);
    if (!sentences.length) continue;
    jobs.push({
      dir: d,
      slug: path.basename(d),
      model: resolveVoiceModel(lang),
      sentences,
      mp3Path: path.join(d, '06_AUDIO_READ_ALONG_LOCAL.mp3'),
      vttPath: path.join(d, '06_AUDIO_READ_ALONG_LOCAL.vtt'),
    });
    if (jobs.length >= opts.maxDocs) break;
  }

  if (!jobs.length) {
    return { showcase: path.basename(absDir), attempted: 0, generated: 0, errors: 0 };
  }

  const manifestPath = path.join(os.tmpdir(), `alloflow_piper_jobs_${process.pid}_${Date.now()}.json`);
  fs.writeFileSync(manifestPath, JSON.stringify(jobs), 'utf8');
  let res = { generated: 0, errors: 0 };
  try {
    const stdout = execFileSync('py', ['-3', '-c', PY_BATCH_PIPER, manifestPath], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
      windowsHide: true,
    });
    const lastLine = stdout.trim().split(/\r?\n/).pop();
    res = JSON.parse(lastLine);
  } finally {
    try { fs.unlinkSync(manifestPath); } catch {}
  }

  let wired = 0;
  for (const job of jobs) {
    if (fs.existsSync(job.mp3Path) && fs.existsSync(job.vttPath)) {
      ReaderV10.upgradeDocReaderExperience(job.dir, { refreshKaraoke: true });
      wired++;
    }
  }
  if (wired > 0) refreshSha256Sums(absDir);
  return { showcase: path.basename(absDir), attempted: jobs.length, generated: res.generated, wired, errors: res.errors };
}

function main() {
  const opts = { dirs: [], maxDocs: 20, maxSents: 40, maxChars: 6500, force: false };
  for (let i = 2; i < process.argv.length; i++) {
    const a = process.argv[i];
    if (a === '--dir' && i + 1 < process.argv.length) opts.dirs.push(process.argv[++i]);
    else if (a === '--max-docs' && i + 1 < process.argv.length) opts.maxDocs = Number(process.argv[++i]) || 20;
    else if (a === '--max-sents' && i + 1 < process.argv.length) opts.maxSents = Number(process.argv[++i]) || 40;
    else if (a === '--max-chars' && i + 1 < process.argv.length) opts.maxChars = Number(process.argv[++i]) || 6500;
    else if (a === '--force') opts.force = true;
  }
  if (!opts.dirs.length) {
    console.error('Usage: node dev-tools/generate_showcase_free_karaoke_audio.cjs --dir <dir> [--max-docs 20] [--max-sents 40]');
    process.exit(1);
  }
  for (const d of opts.dirs) {
    const t0 = Date.now();
    const r = processShowcase(d, opts);
    console.log(`[LOCAL-PIPER-TTS] ${r.showcase}: generated=${r.generated}/${r.attempted} wired=${r.wired || 0} errors=${r.errors} (${Date.now() - t0}ms)`);
  }
}

if (require.main === module) main();
module.exports = { processShowcase, extractSentences, resolveVoiceModel };

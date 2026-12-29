'use strict';
// Local narration adapter. Document semantics, synthesis orchestration, MP3
// encoding, and EPUB overlays are shared with the app. Only durable IO is here.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Planner = require('./remediation_narration_plan.cjs');
const GeminiTts = require('./remediation_gemini_tts.cjs');
const EpubValidation = require('./remediation_epub_validation.cjs');
const { OFFLINE_REACT_STUB, resolveExportModule } = require('./offline_export_shims.cjs');
let NodeExporters = null;
try { NodeExporters = require('./remediation_node_exporters.cjs'); } catch (_) { NodeExporters = null; }
const { CHROMIUM_PRIVACY_ARGS } = require('./remediation_pdf_core.cjs');
const { zipFileMap } = require('./zip_writer.cjs');
const ASSETS = ['accessibility_evidence_module.js', 'verification_policy_module.js', 'doc_builder_renderer_module.js',
  'doc_pipeline_module.js', 'document_exporters_module.js', 'audio_helpers_module.js',
  'karaoke_audio_store_module.js', 'read_aloud_audio_service_module.js',
  'document_narration_text_module.js', 'read_aloud_artifact_audio_module.js', 'kokoro_tts_loader.js', 'piper_tts_loader.js'];
function resolveNarrationAssets(assetsRoot) {
  const exp = resolveExportModule(assetsRoot);
  return {
    exportMod: exp,
    assets: ASSETS.map(f => f === 'document_exporters_module.js' ? exp.fileName : f),
  };
}
// React/ReactDOM are satisfied offline by OFFLINE_REACT_STUB; lamejs is loaded locally
// from the vendored asset (or fetched as a last resort) and strictly SHA-256 verified
// before executing inside the narration browser context.
const LAMEJS_URL = 'https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js';
const LAMEJS_SHA256 = 'e6c8ed1c4855deb6705d167a819d4bdeec9a90b250962f7c8ffbcfb8a6adcde8';
const DEPENDENCIES = [LAMEJS_URL];
const CLIP_CACHE_DEFAULT_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const CLIP_CACHE_DEFAULT_MAX_BYTES = 512 * 1024 * 1024;
let _verifiedLameJsSource = null;

async function loadVerifiedLameJs(assetsRoot, fetchImpl = fetch) {
  if (_verifiedLameJsSource) return _verifiedLameJsSource;
  const localCandidates = [
    assetsRoot && path.join(assetsRoot, 'lame.min.js'),
    path.resolve(__dirname, '..', '..', 'lame.min.js'),
    path.resolve(__dirname, '..', 'assets', 'lame.min.js'),
  ].filter(Boolean);
  for (const candidate of localCandidates) {
    try {
      if (!fs.existsSync(candidate)) continue;
      const bytes = readRegularBounded(candidate, 2 * 1024 * 1024);
      const actual = hash(bytes);
      if (actual !== LAMEJS_SHA256) {
        throw Error('Local lame.min.js failed SHA-256 verification (expected ' + LAMEJS_SHA256.slice(0, 12) + ', got ' + actual.slice(0, 12) + ').');
      }
      _verifiedLameJsSource = bytes.toString('utf8');
      return _verifiedLameJsSource;
    } catch (err) {
      if (/SHA-256 verification/.test(String(err && err.message || ''))) throw err;
    }
  }
  const MAX_LAMEJS_BYTES = 2 * 1024 * 1024;
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(new Error('lamejs download timed out')), 30000) : null;
  if (timer && typeof timer.unref === 'function') timer.unref();
  let buf;
  try {
    const res = await fetchImpl(LAMEJS_URL, Object.assign({ redirect: 'error', credentials: 'omit' }, controller ? { signal: controller.signal } : {}));
    if (!res || !res.ok) throw Error('Could not fetch lamejs dependency (HTTP ' + (res ? res.status : 0) + ').');
    const contentLen = res.headers && typeof res.headers.get === 'function' ? Number(res.headers.get('content-length') || 0) : 0;
    if (Number.isFinite(contentLen) && contentLen > MAX_LAMEJS_BYTES) {
      throw Error('Downloaded lame.min.js exceeds 2 MiB size limit (' + contentLen + ' bytes).');
    }
    if (res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      const chunks = [];
      let total = 0;
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const piece = Buffer.from(value);
          total += piece.length;
          if (total > MAX_LAMEJS_BYTES) {
            try { await reader.cancel(); } catch (_) {}
            throw Error('Downloaded lame.min.js exceeds 2 MiB size limit.');
          }
          chunks.push(piece);
        }
      } finally {
        try { reader.releaseLock(); } catch (_) {}
      }
      buf = Buffer.concat(chunks, total);
    } else {
      buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > MAX_LAMEJS_BYTES) {
        throw Error('Downloaded lame.min.js exceeds 2 MiB size limit (' + buf.length + ' bytes).');
      }
    }
  } finally {
    if (timer) clearTimeout(timer);
  }
  const actual = hash(buf);
  if (actual !== LAMEJS_SHA256) {
    throw Error('Downloaded lame.min.js failed SHA-256 verification (expected ' + LAMEJS_SHA256.slice(0, 12) + ', got ' + actual.slice(0, 12) + ').');
  }
  _verifiedLameJsSource = buf.toString('utf8');
  return _verifiedLameJsSource;
}

function pruneClipCache(stateDir, options = {}) {
  const result = { removedClips: 0, removedBytes: 0, remainingBytes: 0 };
  if (!stateDir) return result;
  const cacheRoot = path.join(stateDir, 'narration-cache', 'clips-v1');
  if (!fs.existsSync(cacheRoot)) return result;
  const maxAgeMs = Number.isFinite(options.maxAgeMs) ? Math.max(0, options.maxAgeMs) : CLIP_CACHE_DEFAULT_MAX_AGE_MS;
  const maxTotalBytes = Number.isFinite(options.maxTotalBytes) ? Math.max(0, options.maxTotalBytes) : CLIP_CACHE_DEFAULT_MAX_BYTES;
  const now = Number.isFinite(options.now) ? options.now : Date.now();
  const entries = [];
  let namespaces = [];
  try { namespaces = fs.readdirSync(cacheRoot, { withFileTypes: true }); } catch (_) { return result; }
  for (const ns of namespaces) {
    if (!ns.isDirectory()) continue;
    const nsDir = path.join(cacheRoot, ns.name);
    let files = [];
    try { files = fs.readdirSync(nsDir, { withFileTypes: true }); } catch (_) { continue; }
    const stems = new Map();
    for (const f of files) {
      if (!f.isFile()) continue;
      const full = path.join(nsDir, f.name);
      if (/\.tmp$/i.test(f.name)) {
        try {
          const stTmp = fs.lstatSync(full);
          if (!stTmp.isSymbolicLink() && stTmp.isFile() && (now - stTmp.mtimeMs) > 3600000) {
            fs.unlinkSync(full);
            result.removedBytes += stTmp.size;
          }
        } catch (_) {}
        continue;
      }
      const m = /^([a-f0-9]{64})\.(json|wav|mp3)$/i.exec(f.name);
      if (!m) continue;
      const stem = path.join(nsDir, m[1]);
      let st;
      try { st = fs.lstatSync(full); } catch (_) { continue; }
      if (st.isSymbolicLink() || !st.isFile()) continue;
      let rec = stems.get(stem);
      if (!rec) { rec = { stem, files: [], bytes: 0, mtimeMs: 0 }; stems.set(stem, rec); }
      rec.files.push(full);
      rec.bytes += st.size;
      if (st.mtimeMs > rec.mtimeMs) rec.mtimeMs = st.mtimeMs;
    }
    for (const rec of stems.values()) entries.push(rec);
  }
  const removeRec = (rec) => {
    for (const f of rec.files) { try { fs.unlinkSync(f); } catch (_) {} }
    result.removedClips += 1;
    result.removedBytes += rec.bytes;
  };
  const kept = [];
  for (const rec of entries) {
    if (maxAgeMs > 0 && now - rec.mtimeMs > maxAgeMs) removeRec(rec);
    else kept.push(rec);
  }
  let totalBytes = kept.reduce((acc, r) => acc + r.bytes, 0);
  if (totalBytes > maxTotalBytes) {
    kept.sort((a, b) => a.mtimeMs - b.mtimeMs);
    while (kept.length && totalBytes > maxTotalBytes) {
      const oldest = kept.shift();
      totalBytes -= oldest.bytes;
      removeRec(oldest);
    }
  }
  for (const ns of namespaces) {
    if (!ns.isDirectory()) continue;
    const nsDir = path.join(cacheRoot, ns.name);
    try { if (fs.readdirSync(nsDir).length === 0) fs.rmdirSync(nsDir); } catch (_) {}
  }
  result.remainingBytes = totalBytes;
  return result;
}
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const Pronunciation = require('./remediation_spoken_codes.cjs');
function implementationHash(){
  return hash(Buffer.concat([fs.readFileSync(__filename),fs.readFileSync(require.resolve('./remediation_spoken_codes.cjs'))]));
}
const IMPLEMENTATION_HASH = implementationHash();
// Rendering changes invalidate the completed HTML, not individual speech clips.
function readerDigest() {
  return hash(Buffer.concat(['remediation_udl_reader_bar.cjs','remediation_seek.cjs','remediation_seek.css']
    .map(file=>fs.readFileSync(path.join(__dirname,file)))));
}
const READER_HASH = readerDigest();
const PLAN_HASH = hash(fs.readFileSync(require.resolve('./remediation_narration_plan.cjs')));
const GEMINI_TTS_HASH = hash(fs.readFileSync(require.resolve('./remediation_gemini_tts.cjs')));
const MAX_SOURCE_HTML_BYTES = 32 * 1024 * 1024;
const MAX_CLIP_META_BYTES = 16 * 1024;
const MAX_CLIP_AUDIO_BYTES = 64 * 1024 * 1024;
function writeAllSync(fd, buf) {
  const data = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  let off = 0;
  while (off < data.length) {
    const n = fs.writeSync(fd, data, off, data.length - off);
    if (n <= 0) throw Error('Short write while writing narration output');
    off += n;
  }
}
function readRegularBounded(file, maxBytes) {
  const ls = fs.lstatSync(file);
  if (ls.isSymbolicLink() || !ls.isFile()) throw Error('Refusing non-regular or symlinked narration file');
  if (ls.size > maxBytes) throw Error('Narration file exceeds size limit');
  const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) throw Error('Narration file exceeds size limit');
    const out = Buffer.alloc(st.size);
    let off = 0;
    while (off < st.size) {
      const n = fs.readSync(fd, out, off, st.size - off, off);
      if (n <= 0) break;
      off += n;
    }
    return off === st.size ? out : out.subarray(0, off);
  } finally { fs.closeSync(fd); }
}
function samePathDir(a, b) {
  const ra = path.resolve(a), rb = path.resolve(b);
  return process.platform === 'win32' ? ra.toLowerCase() === rb.toLowerCase() : ra === rb;
}
function atomic(file, bytes) {
  const tmp = file + '.' + crypto.randomUUID() + '.tmp';
  try {
    const fd = fs.openSync(tmp, 'wx', 0o600);
    try { writeAllSync(fd, bytes); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    fs.renameSync(tmp, file);
  } finally { try { fs.unlinkSync(tmp); } catch (_) {} }
}
function wavInfo(bytes) {
  if (bytes.length < 44 || bytes.toString('ascii',0,4) !== 'RIFF' || bytes.toString('ascii',8,12) !== 'WAVE') throw Error('Invalid narration WAV');
  let fmt, start, length;
  for (let p=12;p+8<=bytes.length;) {
    const size=bytes.readUInt32LE(p+4), end=p+8+size;
    if(end>bytes.length) throw Error('Truncated narration WAV');
    const tag=bytes.toString('ascii',p,p+4);
    if(tag==='fmt ' && size>=16) fmt=Buffer.from(bytes.subarray(p+8,end));
    if(tag==='data') {start=p+8; length=size;}
    p=end+(size%2);
  }
  const sampleRate = fmt ? fmt.readUInt32LE(4) : 0;
  const byteRate = fmt ? fmt.readUInt32LE(8) : 0;
  const blockAlign = fmt ? fmt.readUInt16LE(12) : 0;
  if(!fmt || fmt.length < 16 || !length || (length % 2 !== 0) || fmt.readUInt16LE(0)!==1 || fmt.readUInt16LE(2)!==1 || blockAlign !== 2 || fmt.readUInt16LE(14)!==16 || !sampleRate || byteRate !== sampleRate * 2) throw Error('Unsupported or empty narration WAV');
  return {fmt,start,length,duration:length/byteRate};
}
function wavInfoFromFile(file) {
  const ls = fs.lstatSync(file);
  if (ls.isSymbolicLink() || !ls.isFile()) throw Error('Refusing non-regular or symlinked narration WAV');
  const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size < 44) throw Error('Invalid narration WAV');
    const riff = Buffer.alloc(12);
    if (fs.readSync(fd, riff, 0, 12, 0) !== 12 || riff.toString('ascii', 0, 4) !== 'RIFF' || riff.toString('ascii', 8, 12) !== 'WAVE') {
      throw Error('Invalid narration WAV');
    }
    const hdr = Buffer.alloc(8);
    let fmt = null, start = null, length = null;
    for (let p = 12; p + 8 <= st.size;) {
      if (fs.readSync(fd, hdr, 0, 8, p) !== 8) throw Error('Truncated narration WAV');
      const tag = hdr.toString('ascii', 0, 4);
      const size = hdr.readUInt32LE(4);
      const end = p + 8 + size;
      if (end > st.size) throw Error('Truncated narration WAV');
      if (tag === 'fmt ' && size >= 16) {
        if (size > 4096) throw Error('Unsupported or empty narration WAV');
        fmt = Buffer.alloc(size);
        if (fs.readSync(fd, fmt, 0, size, p + 8) !== size) throw Error('Truncated narration WAV');
      } else if (tag === 'data') {
        start = p + 8;
        length = size;
      }
      p = end + (size % 2);
    }
    const sampleRate = fmt ? fmt.readUInt32LE(4) : 0;
    const byteRate = fmt ? fmt.readUInt32LE(8) : 0;
    const blockAlign = fmt ? fmt.readUInt16LE(12) : 0;
    if (!fmt || fmt.length < 16 || !length || (length % 2 !== 0) || fmt.readUInt16LE(0) !== 1 || fmt.readUInt16LE(2) !== 1 || blockAlign !== 2 || fmt.readUInt16LE(14) !== 16 || !sampleRate || byteRate !== sampleRate * 2) {
      throw Error('Unsupported or empty narration WAV');
    }
    return { fmt, start, length, duration: length / byteRate };
  } finally {
    fs.closeSync(fd);
  }
}
function mergeWavs(files, target) {
  // Truly stream PCM from disk (O(1) RAM): pass 1 parses only WAV chunk headers;
  // pass 2 copies PCM payloads in bounded 1 MiB slices without loading full clips.
  const infos = files.map((file) => wavInfoFromFile(file));
  const first = infos[0]; if (!first) throw Error('No audio to merge');
  if (infos.some((i) => !i.fmt.equals(first.fmt))) throw Error('Narration WAV formats differ');
  const total = infos.reduce((n, i) => n + i.length, 0);
  if (total > 0xffffffff - 36) throw Error('Narration exceeds WAV size limit; split the document');
  const header = Buffer.alloc(44);
  header.write('RIFF'); header.writeUInt32LE(total + 36, 4); header.write('WAVEfmt ', 8); header.writeUInt32LE(16, 16);
  first.fmt.copy(header, 20, 0, 16); header.write('data', 36); header.writeUInt32LE(total, 40);
  const fd = fs.openSync(target, 'wx', 0o600);
  const chunkBuf = Buffer.allocUnsafe(1024 * 1024);
  let mergeOk = false;
  try {
    writeAllSync(fd, header);
    for (let k = 0; k < files.length; k++) {
      const info = infos[k];
      const srcFd = fs.openSync(files[k], fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
      try {
        let pos = info.start;
        let remaining = info.length;
        while (remaining > 0) {
          const want = Math.min(chunkBuf.length, remaining);
          const got = fs.readSync(srcFd, chunkBuf, 0, want, pos);
          if (got <= 0) throw Error('Narration WAV changed or truncated during merge');
          writeAllSync(fd, got === chunkBuf.length ? chunkBuf : chunkBuf.subarray(0, got));
          pos += got;
          remaining -= got;
        }
      } finally {
        fs.closeSync(srcFd);
      }
    }
    fs.fsyncSync(fd);
    mergeOk = true;
  } finally {
    fs.closeSync(fd);
    if (!mergeOk) { try { fs.unlinkSync(target); } catch (_) {} }
  }
  return infos.reduce((n, i) => n + i.duration, 0);
}

// Completed packages survive restarts. Reuse requires the same source, options,
// implementation and output directory, plus every artifact's current file hash.
function hashFileWithSize(file) {
  const ls = fs.lstatSync(file);
  if (ls.isSymbolicLink() || !ls.isFile()) throw Error('Refusing non-regular or symlinked narration file');
  const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  const digest = crypto.createHash('sha256');
  const buffer = Buffer.alloc(1024 * 1024);
  let totalBytes = 0;
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) throw Error('Refusing non-regular narration file');
    let size;
    while ((size = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) {
      totalBytes += size;
      digest.update(buffer.subarray(0, size));
    }
    return { sha256: digest.digest('hex'), sizeBytes: totalBytes };
  } finally { fs.closeSync(fd); }
}
function hashFile(file) {
  return hashFileWithSize(file).sha256;
}
function mp3DurationFromBytes(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 4) return 0;
  let i = 0;
  if (buf.length >= 10 && buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) {
    const tagSize = ((buf[6] & 0x7f) << 21) | ((buf[7] & 0x7f) << 14) | ((buf[8] & 0x7f) << 7) | (buf[9] & 0x7f);
    i = 10 + tagSize + ((buf[5] & 0x10) ? 10 : 0);
  }
  const MPEG1_BR = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
  const MPEG2_BR = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
  const SR_TABLE = {
    3: [44100, 48000, 32000, 0], // MPEG 1
    2: [22050, 24000, 16000, 0], // MPEG 2
    0: [11025, 12000, 8000, 0],  // MPEG 2.5
  };
  let totalSec = 0;
  let frames = 0;
  while (i + 4 <= buf.length) {
    if (buf[i] !== 0xff || (buf[i + 1] & 0xe0) !== 0xe0) { i++; continue; }
    const ver = (buf[i + 1] >> 3) & 0x03;
    const layer = (buf[i + 1] >> 1) & 0x03;
    const brIdx = (buf[i + 2] >> 4) & 0x0f;
    const srIdx = (buf[i + 2] >> 2) & 0x03;
    const pad = (buf[i + 2] >> 1) & 0x01;
    const channelMode = (buf[i + 3] >> 6) & 0x03;
    if (ver === 1 || layer !== 1 || brIdx === 0 || brIdx === 15 || srIdx === 3) { i++; continue; }
    const sr = SR_TABLE[ver][srIdx];
    const kbps = ver === 3 ? MPEG1_BR[brIdx] : MPEG2_BR[brIdx];
    if (!sr || !kbps) { i++; continue; }
    const samplesPerFrame = ver === 3 ? 1152 : 576;
    const frameSize = Math.floor(((samplesPerFrame / 8) * kbps * 1000) / sr) + pad;
    if (frameSize < 4 || i + frameSize > buf.length) { i++; continue; }
    const nextPos = i + frameSize;
    if (frames === 0 && nextPos + 2 <= buf.length) {
      const nextSync = buf[nextPos] === 0xff && (buf[nextPos + 1] & 0xe0) === 0xe0;
      const nextTag = (nextPos + 3 <= buf.length) && (buf.toString('ascii', nextPos, nextPos + 3) === 'TAG' || buf.toString('ascii', nextPos, nextPos + 3) === 'ID3');
      if (!nextSync && !nextTag) { i++; continue; }
    }
    const sideInfoLen = ver === 3 ? (channelMode === 3 ? 17 : 32) : (channelMode === 3 ? 9 : 17);
    const xingOff = i + 4 + sideInfoLen;
    const xingTag = (xingOff + 4 <= i + frameSize) ? buf.toString('ascii', xingOff, xingOff + 4) : '';
    const vbriTag = (i + 36 + 4 <= i + frameSize) ? buf.toString('ascii', i + 36, i + 40) : '';
    const isMetaFrame = frames === 0 && (xingTag === 'Xing' || xingTag === 'Info' || vbriTag === 'VBRI');
    if (!isMetaFrame) {
      totalSec += samplesPerFrame / sr;
      frames++;
    }
    i += frameSize;
  }
  return frames > 0 && Number.isFinite(totalSec) ? totalSec : 0;
}

function canonicalLexiconKey(lexiconOpt) {
  if (lexiconOpt === false || lexiconOpt === 'none') return 'none';
  if (lexiconOpt === undefined || lexiconOpt === null || lexiconOpt === 'maine-k12-ada') return 'maine-k12-ada';
  if (typeof lexiconOpt === 'string') return lexiconOpt;
  if (typeof lexiconOpt === 'object') {
    const normalized = Array.isArray(lexiconOpt)
      ? lexiconOpt
      : Object.keys(lexiconOpt).sort().map((k) => [k, lexiconOpt[k]]);
    return 'custom:' + hash(JSON.stringify(normalized));
  }
  return 'none';
}

function completionFingerprint(o, sourceHash, runtimeHash) {
  if(readerDigest()!==READER_HASH)throw Error('Reader implementation changed. Restart narration before exporting.');
  return hash(JSON.stringify({sourceHash,runtimeHash,implementationHash:IMPLEMENTATION_HASH,planHash:PLAN_HASH,readerHash:READER_HASH,geminiTtsHash:GEMINI_TTS_HASH,epubValidationHash:o.epub!==false?EpubValidation.fingerprint():null,
    sourceCoverage:o.sourceCoverage||null,sourcePath:path.resolve(o.filePath),outputDir:path.resolve(o.outputDir),mode:o.mode||'accessible',
    language:Planner.normalizeLanguage(o.language),provider:o.provider||'auto',voice:o.voice||'auto',epub:o.epub!==false,repeatTableHeaders:Boolean(o.repeatTableHeaders||o.announceTableHeaders),lexicon:canonicalLexiconKey(o.lexicon)}));
}
function loadCompletion(file, fingerprint, outputDir, epub) {
  try {
    const raw = readRegularBounded(file, 16 * 1024 * 1024).toString('utf8');
    const record=JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    if(record.version!==1||record.fingerprint!==fingerprint||record.result?.status!=='completed')return null;
    const required=['audioWav','audioMp3','narratedHtml','narrationReport',...(epub?['readalongEpub']:[])];
    const validatorRoles=['epubcheckReport','epubAccessibilityReport'];
    for(const [index,role] of validatorRoles.entries())if(epub){
      const check=record.result.epubValidation?.checks?.[index===0?'epubcheck':'ace'];
      if(check&&['passed','failed','review-required'].includes(check.status)&&!record.result.files[role])return null;
      if(record.result.files[role])required.push(role);
    }
    if(JSON.stringify(Object.keys(record.result.files).sort())!==JSON.stringify(required.sort())||record.artifacts.length!==required.length)return null;
    const root=fs.realpathSync(outputDir),roles=new Set();
    for(const artifact of record.artifacts){
      if(roles.has(artifact.role)||!required.includes(artifact.role)||artifact.path!==record.result.files[artifact.role])return null;
      roles.add(artifact.role);
      if(!samePathDir(path.dirname(path.resolve(artifact.path)),path.resolve(outputDir))||!samePathDir(path.dirname(fs.realpathSync(artifact.path)),root)||fs.lstatSync(artifact.path).isSymbolicLink())return null;
      const info=hashFileWithSize(artifact.path);if(info.sizeBytes!==artifact.sizeBytes||info.sha256!==artifact.sha256)return null;
    }
    return {...record.result,reused:true};
  }catch(_){return null;}
}
function saveCompletion(file, fingerprint, result) {
  const artifacts=Object.entries(result.files).map(([role,artifactPath])=>{const info=hashFileWithSize(artifactPath);return {role,path:artifactPath,sizeBytes:info.sizeBytes,sha256:info.sha256};});
  fs.mkdirSync(path.dirname(file),{recursive:true});atomic(file,JSON.stringify({version:1,fingerprint,result,artifacts}));
}

function resolveNarrationLexicon(lexiconOpt, language) {
  if (lexiconOpt === false || lexiconOpt === 'none') return null;
  const safeLang = String(language || 'en').trim() || 'en';
  if (lexiconOpt === 'edu-stem') return Planner.getStarterEduStemLexicon(safeLang);
  if (lexiconOpt === 'maine-k12-ada' || lexiconOpt === undefined || lexiconOpt === null) {
    return Planner.getDefaultAcronymAndPlaceLexicon(safeLang);
  }
  return typeof lexiconOpt === 'object' ? lexiconOpt : null;
}

function prepareSegmentSpeechText(text, { language = 'en', lexicon } = {}) {
  const raw = String(text == null ? '' : text);
  const resolved = resolveNarrationLexicon(lexicon, language);
  if (!resolved) return { text: raw, replacements: 0 };
  const entries = Array.isArray(resolved)
    ? resolved
    : Object.entries(resolved).map(([term, alias]) => ({
      term,
      alias,
      caseSensitive: /^[A-Z0-9/]+$/.test(term),
    }));
  return Planner.applyPronunciationLexicon(raw, entries, { mode: 'plain' });
}

function applySegmentLexicon(rawSeg, route, lexiconOpt) {
  if (!rawSeg || typeof rawSeg.text !== 'string') return rawSeg;
  const lexRes = prepareSegmentSpeechText(rawSeg.text, { language: route && route.language, lexicon: lexiconOpt });
  return lexRes.replacements > 0 ? { ...rawSeg, text: lexRes.text } : rawSeg;
}

function buildNarrationSsml(segments, { lang = 'en-US', lexicon, pauseMs = 350 } = {}) {
  let safeLang = 'en-US';
  try {
    const norm = Planner.normalizeLanguage(lang);
    safeLang = norm && norm !== 'auto' ? norm : 'en-US';
  } catch (_) {
    safeLang = 'en-US';
  }
  const resolved = resolveNarrationLexicon(lexicon, safeLang);
  const entries = Array.isArray(resolved)
    ? resolved
    : (resolved
      ? Object.entries(resolved).map(([term, alias]) => ({
        term,
        alias,
        caseSensitive: /^[A-Z0-9/]+$/.test(term),
      }))
      : null);
  return Planner.buildSsmlSnippet(segments, { lang: safeLang, lexicon: entries, pauseMs });
}

function clipCachePath(stateDir,runtimeHash,_mode,segment,route) {
  // Wave 57: mode-independent shared clip cache (v5) so identical paragraphs/sentences
  // are synthesized once and reused across both `natural` and `accessible` modes.
  const namespace=hash(JSON.stringify({runtimeHash,implementationHash:IMPLEMENTATION_HASH,sampleRate:24000,speed:1,version:5}));
  const key=hash(JSON.stringify({
    text:segment&&segment.text,
    provider:route&&route.provider,
    model:(route&&route.model)||null,
    language:route&&route.language,
    voice:route&&route.voice,
    style:(route&&route.style)||(segment&&segment.style)||null,
  }));
  return path.join(stateDir,'narration-cache','clips-v1',namespace,key);
}
function legacyClipCachePath(stateDir,runtimeHash,mode,segment,route) {
  const namespace=hash(JSON.stringify({runtimeHash,implementationHash:IMPLEMENTATION_HASH,mode,sampleRate:24000,speed:1,version:4}));
  return path.join(stateDir,'narration-cache','clips-v1',namespace,hash(JSON.stringify({text:segment.text,provider:route.provider,language:route.language,voice:route.voice})));
}
function resolveClipCacheHit(stateDir,runtimeHash,mode,segment,route) {
  const sharedStem=clipCachePath(stateDir,runtimeHash,mode,segment,route);
  const sharedInfo=readClipCache(sharedStem);
  if(sharedInfo)return {stem:sharedStem,info:sharedInfo,legacyFallback:false};
  const legacyStem=legacyClipCachePath(stateDir,runtimeHash,mode,segment,route);
  const legacyInfo=readClipCache(legacyStem);
  if(legacyInfo)return {stem:legacyStem,info:legacyInfo,legacyFallback:true};
  return null;
}
function readClipCache(stem) {
  try{
    const m=JSON.parse(readRegularBounded(stem+'.json',MAX_CLIP_META_BYTES).toString('utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }),wav=readRegularBounded(stem+'.wav',MAX_CLIP_AUDIO_BYTES),mp3=readRegularBounded(stem+'.mp3',MAX_CLIP_AUDIO_BYTES);
    if(m.wav!==hash(wav)||m.mp3!==hash(mp3)||mp3.length<32||!(mp3DurationFromBytes(mp3)>0))return null;
    const info=wavInfo(wav);
    if (info.fmt.readUInt32LE(4)!==24000) return null;
    try {
      const st = fs.lstatSync(stem + '.json');
      if (Date.now() - st.mtimeMs > 6 * 3600 * 1000) {
        const nowDate = new Date();
        for (const ext of ['.json', '.wav', '.mp3']) { try { fs.utimesSync(stem + ext, nowDate, nowDate); } catch (_) {} }
      }
    } catch (_) {}
    return info;
  }catch(_){return null;}
}
function narrationRuntimeHash(assetsRoot){const { assets } = resolveNarrationAssets(assetsRoot); return hash(assets.map(f=>hashFile(path.join(assetsRoot,f))).join(':'));}

// Planning uses only bundled scripts, with all network requests blocked.
// Fast path: run Planner.planDocument in-process via the cached React-free jsdom runtime
// (zero Chromium launch, zero 5.5 MB script reload). Falls back transparently to Chromium
// when preferChromium/disableNodeFastPath is set or jsdom is unavailable.
async function preflight(o) {
  if(implementationHash()!==IMPLEMENTATION_HASH || hashFile(require.resolve('./remediation_narration_plan.cjs'))!==PLAN_HASH || hashFile(require.resolve('./remediation_gemini_tts.cjs'))!==GEMINI_TTS_HASH)throw Error('Narration adapter changed; restart the MCP server');
  if(o.signal?.aborted)throw Error('Narration cancelled');
  const catalog=Planner.voiceCatalog(o.assetsRoot),voices=Planner.kokoroVoiceIds(o.assetsRoot),runtimeHash=o.stateDir?narrationRuntimeHash(o.assetsRoot):null;
  const rows=[];
  const useNodeFast = o.preferChromium !== true
    && o.disableNodeFastPath !== true
    && process.env.ALLOFLOW_MCP_DISABLE_NODE_EXPORTERS !== '1'
    && NodeExporters
    && typeof NodeExporters.planDocumentNode === 'function'
    && NodeExporters.isNodeExporterAvailable({ assetsRoot: o.assetsRoot });
  if (useNodeFast) {
    for (const file of o.filePaths) {
      if (o.signal?.aborted) throw Error('Narration cancelled');
      try {
        const bytes = typeof o.readSource === 'function' ? o.readSource(file) : readRegularBounded(file, MAX_SOURCE_HTML_BYTES);
        const sourceSha256 = hash(bytes);
        const planned = NodeExporters.planDocumentNode({
          html: bytes.toString('utf8'),
          mode: o.mode || 'accessible',
          language: Planner.normalizeLanguage(o.language),
          labels: Planner.ALL_LABELS || Planner.LABELS,
          repeatTableHeaders: Boolean(o.repeatTableHeaders || o.announceTableHeaders),
          assetsRoot: o.assetsRoot,
        });
        if (!planned || !planned.supported) { rows.length = 0; break; }
        const plan = planned.plan;
        if (plan.contentCoverage.status === 'blocked') {
          rows.push({ file, ready: false, sourceSha256, contentCoverage: plan.contentCoverage, error: 'Narration coverage is incomplete: ' + plan.contentCoverage.missingUnits + ' text units omitted; ' + plan.contentCoverage.unresolvedVisuals + ' visuals need spoken descriptions. Check contentCoverage.issues.', modelsTested: false });
          continue;
        }
        const routing = Planner.routePlan(plan, o, catalog, voices);
        const usesGemini = routing.voices.some(v => v.provider === 'gemini');
        if (usesGemini && o.containsStudentRecords === true) {
          rows.push({ file, ready: false, sourceSha256, contentCoverage: plan.contentCoverage, language: plan.lang, languages: plan.languages, sections: plan.segments.length, characters: routing.characters, voices: routing.voices, cloudEgressRequired: true, error: 'Gemini cloud TTS is blocked when containsStudentRecords === true. Use offline local Piper TTS for student records (FERPA fail-closed).', modelsTested: false });
          continue;
        }
        const allGemini = usesGemini && routing.voices.every(v => v.provider === 'gemini');
        const hasGeminiKey = Boolean(String(o.geminiApiKey || process.env.GEMINI_API_KEY || '').trim() || typeof o.synthesizeGeminiTts === 'function');
        const cachedSections = o.stateDir ? plan.segments.filter((segment, index) => resolveClipCacheHit(o.stateDir, runtimeHash, o.mode || 'accessible', applySegmentLexicon(segment, routing.routes[index], o.lexicon), routing.routes[index])).length : null;
        if (usesGemini && !hasGeminiKey && (cachedSections === null || cachedSections < plan.segments.length)) {
          rows.push({ file, ready: false, sourceSha256, contentCoverage: plan.contentCoverage, cachedSections, sectionsToSynthesize: cachedSections === null ? null : plan.segments.length - cachedSections, language: plan.lang, languages: plan.languages, sections: plan.segments.length, characters: routing.characters, voices: routing.voices, cloudEgressRequired: true, error: 'GEMINI_API_KEY is required when narration_provider is "gemini". Configure GEMINI_API_KEY or switch narration_provider to "auto" for local Kokoro/Piper narration.', modelsTested: false });
          continue;
        }
        const rowWarnings = usesGemini ? [...plan.warnings, 'Opt-in Gemini TTS sends narration segment text to Google\'s Gemini API under your configured GEMINI_API_KEY.'] : plan.warnings;
        rows.push({ file, ready: true, sourceSha256, contentCoverage: plan.contentCoverage, cachedSections, sectionsToSynthesize: cachedSections === null ? null : plan.segments.length - cachedSections, language: plan.lang, languages: plan.languages, sections: plan.segments.length, characters: routing.characters, voices: routing.voices, estimatedSpokenMinutes: routing.estimatedSpokenMinutes, warnings: rowWarnings, modelsTested: false, downloadsMayBeRequired: !allGemini, ...(usesGemini ? { cloudEgressRequired: true } : {}), ...(o.includePlan ? { plan, routing } : {}) });
      } catch (error) {
        if (o.signal?.aborted) throw Error('Narration cancelled');
        rows.push({ file, ready: false, error: error.message || String(error), modelsTested: false });
      }
    }
    if (rows.length === o.filePaths.length) {
      return { epubVerification: await EpubValidation.capabilitiesAsync({ signal: o.signal }), executionEngine: 'node-fast', files: rows, total: rows.length, ready: rows.filter(row => row.ready).length, blocked: rows.filter(row => !row.ready).length, note: 'Local planning only: no model downloads, synthesis or accessibility certification. Language selection relies on document metadata, not automatic language detection. Processing time is not estimated.' };
    }
  }
  let browser=null,ownsBrowser=false,context=null;
  const abort=()=>{(ownsBrowser?browser?.close():context?.close())?.catch(()=>{});};o.signal?.addEventListener('abort',abort,{once:true});
  try {
    if(o.signal?.aborted)throw Error('Narration cancelled');
    if(typeof o.openManagedContext==='function'){
      context=await o.openManagedContext(o.signal,{serviceWorkers:'block'});
    }else if(typeof o.getBrowser==='function'){
      browser=await o.getBrowser(o.signal);
      context=await browser.newContext({serviceWorkers:'block'});
    }else{
      const res=o.resolveChromium();if(!res.installed)throw Error('Chromium is not installed; run remediation_setup');
      browser=await res.chromium.launch({headless:true,args:CHROMIUM_PRIVACY_ARGS.slice()});
      ownsBrowser=true;
      context=await browser.newContext({serviceWorkers:'block'});
    }
    await context.route('**/*',route=>route.abort());
    const page=await context.newPage();await page.goto('about:blank');
    for(const file of ['accessibility_evidence_module.js','verification_policy_module.js','doc_builder_renderer_module.js','doc_pipeline_module.js','document_narration_text_module.js'])await page.addScriptTag({path:path.join(o.assetsRoot,file)});
    for(const file of o.filePaths) {
      if(o.signal?.aborted)throw Error('Narration cancelled');
      try {
        const bytes=typeof o.readSource==='function'?o.readSource(file):readRegularBounded(file,MAX_SOURCE_HTML_BYTES);const sourceSha256=hash(bytes);
        const plan=await page.evaluate(Planner.planDocument,{html:bytes.toString('utf8'),mode:o.mode||'accessible',language:Planner.normalizeLanguage(o.language),labels:Planner.ALL_LABELS||Planner.LABELS,repeatTableHeaders:Boolean(o.repeatTableHeaders||o.announceTableHeaders)});
        if(plan.contentCoverage.status==='blocked'){rows.push({file,ready:false,sourceSha256,contentCoverage:plan.contentCoverage,error:'Narration coverage is incomplete: '+plan.contentCoverage.missingUnits+' text units omitted; '+plan.contentCoverage.unresolvedVisuals+' visuals need spoken descriptions. Check contentCoverage.issues.',modelsTested:false});continue;}
        const routing=Planner.routePlan(plan,o,catalog,voices);
        const usesGemini=routing.voices.some(v=>v.provider==='gemini');
        if(usesGemini&&o.containsStudentRecords===true){rows.push({file,ready:false,sourceSha256,contentCoverage:plan.contentCoverage,language:plan.lang,languages:plan.languages,sections:plan.segments.length,characters:routing.characters,voices:routing.voices,cloudEgressRequired:true,error:'Gemini cloud TTS is blocked when containsStudentRecords === true. Use offline local Piper TTS for student records (FERPA fail-closed).',modelsTested:false});continue;}
        const allGemini=usesGemini&&routing.voices.every(v=>v.provider==='gemini');
        const hasGeminiKey=Boolean(String(o.geminiApiKey||process.env.GEMINI_API_KEY||'').trim()||typeof o.synthesizeGeminiTts==='function');
        const cachedSections=o.stateDir?plan.segments.filter((segment,index)=>resolveClipCacheHit(o.stateDir,runtimeHash,o.mode||'accessible',applySegmentLexicon(segment,routing.routes[index],o.lexicon),routing.routes[index])).length:null;
        if(usesGemini&&!hasGeminiKey&&(cachedSections===null||cachedSections<plan.segments.length)){rows.push({file,ready:false,sourceSha256,contentCoverage:plan.contentCoverage,cachedSections,sectionsToSynthesize:cachedSections===null?null:plan.segments.length-cachedSections,language:plan.lang,languages:plan.languages,sections:plan.segments.length,characters:routing.characters,voices:routing.voices,cloudEgressRequired:true,error:'GEMINI_API_KEY is required when narration_provider is "gemini". Configure GEMINI_API_KEY or switch narration_provider to "auto" for local Kokoro/Piper narration.',modelsTested:false});continue;}
        const rowWarnings=usesGemini?[...plan.warnings,'Opt-in Gemini TTS sends narration segment text to Google\'s Gemini API under your configured GEMINI_API_KEY.']:plan.warnings;
        rows.push({file,ready:true,sourceSha256,contentCoverage:plan.contentCoverage,cachedSections,sectionsToSynthesize:cachedSections===null?null:plan.segments.length-cachedSections,language:plan.lang,languages:plan.languages,sections:plan.segments.length,characters:routing.characters,voices:routing.voices,estimatedSpokenMinutes:routing.estimatedSpokenMinutes,warnings:rowWarnings,modelsTested:false,downloadsMayBeRequired:!allGemini,...(usesGemini?{cloudEgressRequired:true}:{}),...(o.includePlan?{plan,routing}:{})});
      }catch(error){if(o.signal?.aborted)throw Error('Narration cancelled');rows.push({file,ready:false,error:error.message||String(error),modelsTested:false});}
    }
    return {epubVerification:await EpubValidation.capabilitiesAsync({signal:o.signal}),files:rows,total:rows.length,ready:rows.filter(row=>row.ready).length,blocked:rows.filter(row=>!row.ready).length,note:'Local planning only: no model downloads, synthesis or accessibility certification. Language selection relies on document metadata, not automatic language detection. Processing time is not estimated.'};
  }finally{o.signal?.removeEventListener('abort',abort);if(context)await context.close().catch(()=>{});if(ownsBrowser&&browser)await browser.close().catch(()=>{});}
}
// Runs in Chromium. Web Audio resamples each provider's PCM to a common rate.
async function normalizeClip(base64) {
  const input=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
  const context=new OfflineAudioContext(1,1,24000);
  const decoded=await context.decodeAudioData(input.buffer);
  if(decoded.numberOfChannels<1||!decoded.length)throw Error('Expected nonempty mono narration');
  const chCount=decoded.numberOfChannels,len=decoded.length;
  let samples;
  if(chCount===1){
    samples=decoded.getChannelData(0);
  }else{
    // Downmix multi-channel (e.g. stereo) TTS output cleanly to mono.
    samples=new Float32Array(len);
    for(let c=0;c<chCount;c++){
      const ch=decoded.getChannelData(c);
      for(let i=0;i<len;i++)samples[i]+=ch[i]/chCount;
    }
  }
  const bytes=new Uint8Array(len*2),view=new DataView(bytes.buffer);
  for(let i=0;i<len;i++){const value=Math.max(-1,Math.min(1,samples[i]));view.setInt16(i*2,Math.round(value*(value<0?32768:32767)),true);}
  const wav=window.AlloModules.AudioHelpers.pcmToWav(bytes,24000);
  const u=new Uint8Array(wav);let binary='';for(let i=0;i<u.length;i+=8192)binary+=String.fromCharCode(...u.subarray(i,i+8192));
  return btoa(binary);
}

async function narrate(o) {
  if(implementationHash()!==IMPLEMENTATION_HASH || hashFile(require.resolve('./remediation_narration_plan.cjs'))!==PLAN_HASH || hashFile(require.resolve('./remediation_gemini_tts.cjs'))!==GEMINI_TTS_HASH)throw Error('Narration adapter changed; restart the MCP server');
  const log=o.onLog || (()=>{}); const mode=o.mode || 'accessible';
  if(!['accessible','natural'].includes(mode)) throw Error('Narration mode must be accessible or natural');
  if(o.signal?.aborted)throw Error('Narration cancelled');
  const sourceBytes=typeof o.readSource==='function'?o.readSource(o.filePath):readRegularBounded(o.filePath,MAX_SOURCE_HTML_BYTES),sourceHash=hash(sourceBytes);
  const runtimeHash=narrationRuntimeHash(o.assetsRoot);
  const fingerprint=o.outputDir?completionFingerprint(o,sourceHash,runtimeHash):null;
  const completionFile=fingerprint?path.join(o.stateDir,'narration-completions',fingerprint+'.json'):null;
  const prior=completionFile&&loadCompletion(completionFile,fingerprint,o.outputDir,o.epub!==false);
  if(prior){if(o.signal?.aborted)throw Error('Narration cancelled');const currentReuseBytes=typeof o.readSource==='function'?o.readSource(o.filePath):readRegularBounded(o.filePath,MAX_SOURCE_HTML_BYTES);if(hash(currentReuseBytes)!==sourceHash)throw Error('Source changed while checking saved narration; retry');log('narration: reused hash-verified completed outputs');o.onProgress?.({total:prior.totalSections,completed:prior.completedSections,mode,reused:true});return prior;}
  const checked=await preflight({...o,filePaths:[o.filePath],includePlan:true});
  if(!checked.files[0].ready)throw Error(checked.files[0].error);
  const {plan,routing}=checked.files[0];
  if(sourceHash!==checked.files[0].sourceSha256)throw Error('Source changed during narration preflight; retry');
  const needsSynthesis=plan.segments.some((seg,idx)=>!resolveClipCacheHit(o.stateDir,runtimeHash,mode,applySegmentLexicon(seg,routing.routes[idx],o.lexicon),routing.routes[idx]));
  const needsLocalSynthesis=plan.segments.some((seg,idx)=>routing.routes[idx].provider!=='gemini'&&!resolveClipCacheHit(o.stateDir,runtimeHash,mode,applySegmentLexicon(seg,routing.routes[idx],o.lexicon),routing.routes[idx]));
  const useNodeCacheFast = !needsSynthesis
    && o.preferChromium !== true
    && o.disableNodeFastPath !== true
    && process.env.ALLOFLOW_MCP_DISABLE_NODE_EXPORTERS !== '1'
    && NodeExporters
    && typeof NodeExporters.assembleReadAlongHtmlNode === 'function'
    && typeof NodeExporters.assembleReadAlongEpubFilesNode === 'function'
    && NodeExporters.isNodeExporterAvailable({ assetsRoot: o.assetsRoot });
  if (useNodeCacheFast) {
    const selected = routing.voices;
    const providers = [...new Set(selected.map(v => v.provider))];
    const provider = providers.length === 1 ? providers[0] : (providers.includes('gemini') ? 'mixed-cloud-local' : 'mixed-local');
    const voice = selected.length === 1 ? selected[0].voice : 'multiple';
    for (const warning of plan.warnings) log('narration: ' + warning);
    const completed = []; const durations = []; const mp3s = []; const coverage = []; let elapsedSeconds = 0;
    log('narration: ' + plan.segments.length + ' sections; ' + mode + ' narration using ' + voice + ' (node-fast cached assembly)');
    for (let i = 0; i < plan.segments.length; i++) {
      if (o.signal?.aborted) throw Error('Narration cancelled');
      const rawSeg = plan.segments[i]; const route = routing.routes[i];
      const seg = applySegmentLexicon(rawSeg, route, o.lexicon);
      const hit = resolveClipCacheHit(o.stateDir, runtimeHash, mode, seg, route);
      if (!hit) throw Error('Cached narration clip disappeared during assembly; retry');
      const stem = hit.stem;
      const wav = stem + '.wav', mp3 = stem + '.mp3';
      const info = hit.info;
      const clipMp3Bytes = readRegularBounded(mp3, MAX_CLIP_AUDIO_BYTES);
      const mp3Dur = mp3DurationFromBytes(clipMp3Bytes) || info.duration;
      completed.push(wav); mp3s.push(mp3); durations.push(mp3Dur);
      coverage.push({ segmentId: seg.segmentId, targetId: seg.id, startSeconds: elapsedSeconds, language: route.language, provider: route.provider, voice: route.voice, durationSeconds: mp3Dur, wavDurationSeconds: info.duration, mp3DurationSeconds: mp3Dur, reused: true });
      elapsedSeconds += mp3Dur;
      o.onProgress?.({ total: plan.segments.length, completed: completed.length, mode, language: route.language, provider: route.provider });
      log('narration: ' + completed.length + '/' + plan.segments.length + ' (reused)');
    }
    const currentSourceBytes = typeof o.readSource === 'function' ? o.readSource(o.filePath) : readRegularBounded(o.filePath, MAX_SOURCE_HTML_BYTES);
    if (hash(currentSourceBytes) !== sourceHash) throw Error('Source changed during narration; restart using the current document');
    const title = path.basename(o.filePath).replace(/\.html?$/i, '');
    const wavOut = o.claimPath(title + '-' + mode + '-audio.wav');
    const temp = wavOut + '.' + crypto.randomUUID() + '.tmp';
    let duration;
    try { duration = mergeWavs(completed, temp); fs.renameSync(temp, wavOut); } catch (err) { try { fs.unlinkSync(temp); } catch (_) {} throw err; }
    const mp3Out = o.claimPath(title + '-' + mode + '-audio.mp3');
    const mp3Temp = mp3Out + '.' + crypto.randomUUID() + '.tmp';
    try { const fd = fs.openSync(mp3Temp, 'wx', 0o600); try { for (const f of mp3s) writeAllSync(fd, readRegularBounded(f, MAX_CLIP_AUDIO_BYTES)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); } fs.renameSync(mp3Temp, mp3Out); } catch (err) { try { fs.unlinkSync(mp3Temp); } catch (_) {} throw err; }
    const htmlOut = o.claimPath(title + '-' + mode + '-readalong.html');
    const langKey = String(plan.lang || '').split('-')[0];
    const safeLabels = Object.prototype.hasOwnProperty.call(Planner.LABELS,langKey) ? Planner.LABELS[langKey] : (Planner.ALL_LABELS && Object.prototype.hasOwnProperty.call(Planner.ALL_LABELS, langKey) ? Planner.ALL_LABELS[langKey] : undefined);
    const htmlRes = NodeExporters.assembleReadAlongHtmlNode({ html: plan.html, audio: encodeURIComponent(path.basename(mp3Out)), mode, labels: safeLabels, assetsRoot: o.assetsRoot });
    if (!htmlRes || !htmlRes.supported) throw Error('Node fast-path read-along HTML assembly unavailable');
    atomic(htmlOut, require('./remediation_udl_reader_bar.cjs').timedReadAlong(htmlRes.html,plan,coverage,mode,safeLabels));
    const files = { audioWav: wavOut, audioMp3: mp3Out, narratedHtml: htmlOut };
    if (o.epub !== false) {
      const epubRes = NodeExporters.assembleReadAlongEpubFilesNode({ plan, durations, assetsRoot: o.assetsRoot });
      if (!epubRes || !epubRes.supported) throw Error('Node fast-path read-along EPUB assembly unavailable');
      const pkg = { ...epubRes.files };
      for (let i = 0; i < mp3s.length; i++) pkg['OEBPS/audio/seg' + (i + 1) + '.mp3'] = readRegularBounded(mp3s[i], MAX_CLIP_AUDIO_BYTES);
      files.readalongEpub = o.claimPath(title + '-' + mode + '-readalong.epub');
      atomic(files.readalongEpub, zipFileMap(pkg, 'mimetype'));
    }
    const epubValidation = files.readalongEpub ? await EpubValidation.validate(files.readalongEpub, { stateDir: o.stateDir, resolveChromium: o.resolveChromium, claimPath: o.claimPath, onLog: o.onLog, signal: o.signal }) : undefined;
    if (epubValidation) Object.assign(files, epubValidation.files);
    const formattedProvider = provider === 'gemini'
      ? 'gemini-api'
      : ((provider === 'mixed-cloud-local' || (provider === 'mixed-local' && providers.includes('gemini')))
        ? 'mixed-local-and-gemini'
        : (provider === 'mixed-local' ? 'mixed-local' : provider + '-browser'));
    const result = { status: 'completed', executionEngine: 'node-fast', deliveryStatus: epubValidation?.status || 'complete-for-tested-scope', reviewRequired: epubValidation?.reviewRequired || false, audioAuditVerified: false, sourceCoverage: o.sourceCoverage || null, contentCoverage: plan.contentCoverage, reusedSections: coverage.length, generatedSections: 0, provider: formattedProvider, mode, voice, language: plan.lang, languages: plan.languages, voices: selected, sampleRate: 24000, coverage, warnings: plan.warnings, sourceSha256: sourceHash, totalSections: plan.segments.length, completedSections: completed.length, durationSeconds: duration, files, epubValidation };
    files.narrationReport = o.claimPath(title + '-' + mode + '-narration.json');
    result.artifacts = Object.entries(files).filter(([role]) => role !== 'narrationReport').map(([role, file]) => { const info = hashFileWithSize(file); return { role, path: file, sizeBytes: info.sizeBytes, sha256: info.sha256 }; });
    atomic(files.narrationReport, JSON.stringify(result, null, 2));
    if (completionFile) saveCompletion(completionFile, fingerprint, result);
    if (o.stateDir) { try { pruneClipCache(o.stateDir); } catch (_) {} }
    return result;
  }
  const res=o.resolveChromium();
  if(!res.installed) throw Error('Chromium is not installed; run remediation_setup');
  let browser=null,ownsBrowser=false,context=null;
  const wallController=typeof AbortController==='function'?new AbortController():null;
  const abort=()=>{try{wallController?.abort();}catch(_){}(ownsBrowser&&browser?browser.close():context?.close())?.catch(()=>{});};
  o.signal?.addEventListener('abort',abort,{once:true});
  const wallTimer=setTimeout(abort,Math.min(180,Math.max(1,Number(o.maxRunMinutes)||180))*60000);wallTimer.unref?.();
  try {
    if(o.signal?.aborted) throw Error('Narration cancelled');
    if(needsLocalSynthesis){
      const profile=path.join(o.stateDir,'kokoro-browser'); fs.mkdirSync(profile,{recursive:true});
      context=await res.chromium.launchPersistentContext(profile,{headless:true,serviceWorkers:'block',args:CHROMIUM_PRIVACY_ARGS.slice()});
    }else if(typeof o.openManagedContext==='function'){
      context=await o.openManagedContext(o.signal,{serviceWorkers:'block'});
    }else{
      // All clips already hit the verified local cache: skip persistent profile and remote CDN dependencies.
      if(typeof o.getBrowser==='function'){
        browser=await o.getBrowser(o.signal);
      }else{
        browser=await res.chromium.launch({headless:true,args:CHROMIUM_PRIVACY_ARGS.slice()});
        ownsBrowser=true;
      }
      context=await browser.newContext({serviceWorkers:'block'});
    }
    if(o.signal?.aborted) throw Error('Narration cancelled');
    const boot='http://127.0.0.1/__alloflow_narration__';
    // Load the reviewed engine runtime manifest (kokoro/piper WASM + ESM graphs) so
    // kokoro_tts_loader.js and piper_tts_loader.js get __alloCreateVerifiedWorker / __alloLoadVerifiedRuntime.
    let engineManifest=null;
    const engineAssetFiles=new Map();
    if(needsLocalSynthesis){
      const manifestPath=path.join(o.assetsRoot,'engine_runtime_integrity.json');
      if(fs.existsSync(manifestPath)){
        engineManifest=JSON.parse(readRegularBounded(manifestPath,4*1024*1024).toString('utf8'),(k,v)=>(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v);
        if(engineManifest&&engineManifest.assets&&!Array.isArray(engineManifest.assets)){
          const resolvedAssetsRoot = path.resolve(o.assetsRoot);
          for(const record of Object.values(engineManifest.assets)){
            if(!record||typeof record.path!=='string'||!record.path.startsWith('runtime_assets/engine/')||record.path.includes('..')||record.path.includes('\\'))continue;
            const localPath=path.resolve(resolvedAssetsRoot,...record.path.split('/'));
            if(!localPath.startsWith(resolvedAssetsRoot+path.sep))continue;
            try{
              const bytes=readRegularBounded(localPath,64*1024*1024);
              const digest=crypto.createHash('sha384').update(bytes).digest('hex');
              if(bytes.length===record.bytes&&digest===record.sha384){
                const ct=record.kind==='wasm'?'application/wasm':(record.kind==='module'||record.kind==='script'||record.kind==='worker')?'application/javascript; charset=utf-8':'application/octet-stream';
                engineAssetFiles.set('/'+record.path,{body:bytes,contentType:ct});
              }
            }catch(_){}
          }
        }
      }
    }
    // Only dependency GETs can leave this browser (and none at all when all clips are cached).
    // Source HTML is parsed inertly, never navigated to, and cannot introduce a remote request or script.
    await context.route('**/*',route=>{
      const request=route.request();
      const rawUrl=request.url();
      if(/^(?:about|blob|data):/i.test(rawUrl)) return route.continue();
      let url;
      try{url=new URL(rawUrl);}catch(_){return route.abort();}
      if(url.href===boot) return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><head></head><body></body></html>'});
      if(!needsLocalSynthesis) return route.abort();
      if(request.method()==='GET' && url.origin==='http://127.0.0.1' && url.pathname.startsWith('/runtime_assets/engine/')){
        const localAsset=engineAssetFiles.get(url.pathname);
        if(localAsset) return route.fulfill({status:200,contentType:localAsset.contentType,body:localAsset.body});
        return route.fulfill({status:404,contentType:'text/plain',body:'not bundled locally'});
      }
      const allowed=['cdn.jsdelivr.net','unpkg.com','huggingface.co','hf.co','cdn-lfs.huggingface.co','cdn-lfs-us-1.hf.co','cas-bridge.xethub.hf.co'];
      if(request.method()==='GET' && url.protocol==='https:' && (allowed.includes(url.hostname) || (url.hostname==='alloflow-cdn.pages.dev' && url.pathname.startsWith('/runtime_assets/engine/')) || (url.hostname==='cdnjs.cloudflare.com' && url.pathname.startsWith('/ajax/libs/onnxruntime-web/')))) return route.continue();
      log('narration: blocked dependency origin '+url.origin);
      return route.abort();
    });
    const page=await context.newPage();
    page.on('requestfailed',request=>{let origin;try{origin=new URL(request.url()).origin;}catch(_){origin='dependency';}log('narration: dependency request failed at '+origin+': '+(request.failure()?.errorText||'unknown'));});
    await page.goto(boot);
    const resolvedNar = resolveNarrationAssets(o.assetsRoot);
    if (resolvedNar.exportMod.needsReactStub) await page.addScriptTag({content:OFFLINE_REACT_STUB});
    if(needsSynthesis){
      if(engineManifest){
        const policyPath=path.join(o.assetsRoot,'runtime_graph_delivery_policy.js');
        const hostPath=path.join(o.assetsRoot,'runtime_graph_host.js');
        if(fs.existsSync(policyPath)&&fs.existsSync(hostPath)){
          await page.addScriptTag({path:policyPath});
          await page.addScriptTag({path:hostPath});
          await page.evaluate(manifest=>{window._alloInstallRuntimeGraphHost(manifest,window);},engineManifest);
        }
      }
      const lameSource = await loadVerifiedLameJs(o.assetsRoot);
      await page.addScriptTag({ content: lameSource });
      for(const asset of resolvedNar.assets) await page.addScriptTag({path:path.join(o.assetsRoot,asset)});
      await page.evaluate(fn=>{window.normalizeNarrationClip=(0,eval)('('+fn+')');},normalizeClip.toString());
    }else if(o.epub!==false){
      for(const asset of ['accessibility_evidence_module.js','verification_policy_module.js','doc_builder_renderer_module.js','doc_pipeline_module.js',resolvedNar.exportMod.fileName,'document_narration_text_module.js']){
        await page.addScriptTag({path:path.join(o.assetsRoot,asset)});
      }
    }
    const selected=routing.voices;const providers=[...new Set(selected.map(v=>v.provider))];
    const provider=providers.length===1?providers[0]:'mixed-local';const voice=selected.length===1?selected[0].voice:'multiple';
    for(const warning of plan.warnings)log('narration: '+warning);
    const completed=[];const durations=[];const mp3s=[];const coverage=[];let elapsedSeconds=0;
    log('narration: '+plan.segments.length+' sections; '+mode+' narration using '+voice);
    for(let i=0;i<plan.segments.length;i++) {
      if(o.signal?.aborted)throw Error('Narration cancelled');
      if(wallController?.signal?.aborted)throw Error('Narration timed out');
      const rawSeg=plan.segments[i];const route=routing.routes[i];
      const spokenSeg={...rawSeg,text:Pronunciation.spokenCodes(rawSeg.text,route.language).text};
      const seg=applySegmentLexicon(spokenSeg,route,o.lexicon);
      const hit=resolveClipCacheHit(o.stateDir,runtimeHash,mode,seg,route);
      const stem=hit?hit.stem:clipCachePath(o.stateDir,runtimeHash,mode,seg,route);fs.mkdirSync(path.dirname(stem),{recursive:true});const wav=stem+'.wav', mp3=stem+'.mp3',meta=stem+'.json';
      let info=hit?hit.info:readClipCache(stem);const reused=!!info;
      if(!reused) {
        let last;
        for(let attempt=0;attempt<3;attempt++) {
          try {
            let clip;
            if(route.provider==='gemini'){
              const synthFn=typeof o.synthesizeGeminiTts==='function'?o.synthesizeGeminiTts:GeminiTts.synthesizeGeminiTtsWav;
              const combinedSignal=(o.signal&&wallController&&typeof AbortSignal!=='undefined'&&typeof AbortSignal.any==='function')
                ?AbortSignal.any([o.signal,wallController.signal])
                :(o.signal||(wallController?wallController.signal:undefined));
              const gemAudio=await synthFn({
                text:seg.text,
                languageHint:route.language,
                containsStudentRecords:o.containsStudentRecords===true,
                voice:route.voice,
                apiKey:o.geminiApiKey,
                model:o.geminiTtsModel,
                languageHint:route.language,
                containsStudentRecords:o.containsStudentRecords===true,
                signal:combinedSignal,
              });
              const rawAudioB64=Buffer.isBuffer(gemAudio&&gemAudio.bytes)?gemAudio.bytes.toString('base64'):String(gemAudio&&gemAudio.base64||'');
              if(!rawAudioB64)throw Error('Gemini TTS did not return audio bytes');
              clip=await page.evaluate(async ({rawAudioB64})=>{
                const A=window.AlloModules;
                const normalized=await window.normalizeNarrationClip(rawAudioB64);
                const raw=new Blob([Uint8Array.from(atob(normalized),c=>c.charCodeAt(0))],{type:'audio/wav'});
                const mp3=await A.DocumentNarrationExports.epubAudio(raw);if(!mp3)throw Error('MP3 encoding failed');
                const bytes=new Uint8Array(await mp3.arrayBuffer());let binary='';for(let k=0;k<bytes.length;k+=8192)binary+=String.fromCharCode(...bytes.subarray(k,k+8192));
                return {wav:normalized,mp3:btoa(binary)};
              },{rawAudioB64});
            }else{
              clip=await page.evaluate(async ({seg,voice,provider,language})=>{
                const K=provider==='piper'?window._piperTTS:window._kokoroTTS;
                const ready=provider==='piper'?await K.init(language):await K.init();
                if(provider==='piper'&&!ready)throw Error(K.lastError||'Piper model initialization failed');
                const A=window.AlloModules;
                const service=A.createReadAloudArtifactAudio({callTTS:(text,v,s,options)=>K.speak(text,provider==='piper'?language:v,s,options)});
                const prepared=await service.prepare({ownerApproved:true,segments:[{...seg,voice,language,speed:1}],provider:provider+'-browser',defaultVoice:voice,maxRetries:0});
                const entry=prepared.audioBySegmentId[seg.segmentId];
                if(!entry||prepared.failed)throw Error((K.lastError||provider)+' did not produce the complete section');
                const normalized=await window.normalizeNarrationClip(entry.base64);
                const raw=new Blob([Uint8Array.from(atob(normalized),c=>c.charCodeAt(0))],{type:'audio/wav'});
                const mp3=await A.DocumentNarrationExports.epubAudio(raw);if(!mp3)throw Error('MP3 encoding failed');
                const bytes=new Uint8Array(await mp3.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
                return {wav:normalized,mp3:btoa(binary)};
              },{seg,voice:route.voice,provider:route.provider,language:route.language});
            }
            const w=Buffer.from(clip.wav,'base64'),m=Buffer.from(clip.mp3,'base64');info=wavInfo(w);
            if(m.length<32)throw Error('Empty MP3 narration');
            atomic(wav,w);atomic(mp3,m);atomic(meta,JSON.stringify({wav:hash(w),mp3:hash(m)}));last=null;break;
          }catch(error){last=error;if(o.signal?.aborted)throw error;if(wallController?.signal?.aborted)throw Error('Narration timed out');log('narration: retrying section '+(i+1)+' ('+(attempt+1)+'/3)');}
        }
        if(last)throw Error('Narration incomplete at section '+(i+1)+'/'+plan.segments.length+'. Completed sections are saved; resume to retry. '+last.message);
      }
      const clipMp3Dur = mp3DurationFromBytes(readRegularBounded(mp3, MAX_CLIP_AUDIO_BYTES)) || info.duration;
      completed.push(wav);mp3s.push(mp3);durations.push(clipMp3Dur);coverage.push({segmentId:seg.segmentId,targetId:seg.id,startSeconds:elapsedSeconds,language:route.language,provider:route.provider,voice:route.voice,durationSeconds:info.duration,wavDurationSeconds:info.duration,mp3DurationSeconds:clipMp3Dur,reused});elapsedSeconds+=info.duration;
      o.onProgress?.({total:plan.segments.length,completed:completed.length,mode,language:route.language,provider:route.provider});
      log('narration: '+completed.length+'/'+plan.segments.length+(reused?' (reused)':''));
    }
    const currentSourceBytes=typeof o.readSource==='function'?o.readSource(o.filePath):readRegularBounded(o.filePath,MAX_SOURCE_HTML_BYTES);
    if(hash(currentSourceBytes)!==sourceHash)throw Error('Source changed during narration; restart using the current document');
    // Claim collision-safe output names only after every section is complete.
    const title=path.basename(o.filePath).replace(/\.html?$/i,'');
    const wavOut=o.claimPath(title+'-'+mode+'-audio.wav');
    // claimPath reserves a placeholder, whereas mergeWavs requires an exclusive create.
    const temp=wavOut+'.'+crypto.randomUUID()+'.tmp';
    let duration;
    try{duration=mergeWavs(completed,temp);fs.renameSync(temp,wavOut);}catch(err){try{fs.unlinkSync(temp);}catch(_){}throw err;}
    const mp3Out=o.claimPath(title+'-'+mode+'-audio.mp3');
    const mp3Temp=mp3Out+'.'+crypto.randomUUID()+'.tmp';
    // When lamejs is loaded in the synthesis page and the merged WAV fits comfortably in IPC,
    // encode ONE contiguous MP3 from the merged WAV to eliminate cumulative per-clip LAME encoder delay.
    let singlePassMp3 = false;
    try {
      const wavStat = fs.lstatSync(wavOut);
      if (needsSynthesis && !wavStat.isSymbolicLink() && wavStat.isFile() && wavStat.size > 44 && wavStat.size <= 48 * 1024 * 1024) {
        const mergedWavB64 = readRegularBounded(wavOut, 48 * 1024 * 1024).toString('base64');
        const encodedB64 = await page.evaluate(async (b64) => {
          const A = window.AlloModules;
          if (!A || !A.DocumentNarrationExports || typeof A.DocumentNarrationExports.epubAudio !== 'function') return null;
          const bin = atob(b64);
          const u8 = new Uint8Array(bin.length);
          for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
          const mp3Blob = await A.DocumentNarrationExports.epubAudio(new Blob([u8], { type: 'audio/wav' }));
          if (!mp3Blob) return null;
          const outU8 = new Uint8Array(await mp3Blob.arrayBuffer());
          let s = '';
          for (let k = 0; k < outU8.length; k += 8192) s += String.fromCharCode(...outU8.subarray(k, k + 8192));
          return btoa(s);
        }, mergedWavB64);
        if (encodedB64) {
          const buf = Buffer.from(encodedB64, 'base64');
          if (buf.length >= 32) {
            const fd = fs.openSync(mp3Temp, 'wx', 0o600);
            try { writeAllSync(fd, buf); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
            fs.renameSync(mp3Temp, mp3Out);
            singlePassMp3 = true;
          }
        }
      }
    } catch (_) { try { fs.unlinkSync(mp3Temp); } catch (_) {} singlePassMp3 = false; }
    if (!singlePassMp3) {
      // Fallback: concatenate clip MP3s and realign coverage startSeconds/durationSeconds to actual MP3 frame timing.
      let mp3Cursor = 0;
      for (let idx = 0; idx < coverage.length; idx++) {
        coverage[idx].startSeconds = mp3Cursor;
        const d = durations[idx] || coverage[idx].durationSeconds;
        coverage[idx].durationSeconds = d;
        mp3Cursor += d;
      }
      try{const fd=fs.openSync(mp3Temp,'wx',0o600);try{for(const f of mp3s)writeAllSync(fd,readRegularBounded(f,MAX_CLIP_AUDIO_BYTES));fs.fsyncSync(fd);}finally{fs.closeSync(fd);}fs.renameSync(mp3Temp,mp3Out);}catch(err){try{fs.unlinkSync(mp3Temp);}catch(_){}throw err;}
    }
    const htmlOut=o.claimPath(title+'-'+mode+'-readalong.html');
    await page.route('**/*',r=>(/^(?:about|blob|data):/i.test(r.request().url())?r.continue():r.abort()));
    const langKey=String(plan.lang||'').split('-')[0];
    const safeLabels=Object.prototype.hasOwnProperty.call(Planner.LABELS,langKey)?Planner.LABELS[langKey]:(Planner.ALL_LABELS&&Object.prototype.hasOwnProperty.call(Planner.ALL_LABELS,langKey)?Planner.ALL_LABELS[langKey]:undefined);
    const player=await page.evaluate(({html,audio,mode,labels})=>{
      const doc=new DOMParser().parseFromString(html,'text/html');
      (window.AlloNarrationText||window.AlloModules.DocumentNarrationExports).prepareFields(doc,false);
      doc.querySelectorAll('script,iframe,object,embed,base,template,meta[http-equiv="refresh" i],meta[http-equiv="content-security-policy" i],link[href^="http" i],link[href^="//"]').forEach(el=>el.remove());
      doc.querySelectorAll('*').forEach(el=>{
        for(const attr of Array.from(el.attributes)){
          const n=attr.name.toLowerCase();
          const norm=String(attr.value||'').replace(/[\u0000-\u0020]+/g,'');
          if(n.startsWith('on')||n==='srcdoc'||n==='ping'){el.removeAttribute(attr.name);continue;}
          if(n==='style'&&(/(?:expression\s*\(|javascript:|vbscript:|-moz-binding|@import)/i.test(attr.value||'')||/url\s*\(\s*["']?\s*(?:https?:|\/\/|file:|javascript:|data:(?!image\/(?:png|jpeg|jpg|gif|webp|avif);))/i.test(attr.value||''))){el.removeAttribute(attr.name);continue;}
          if(n==='srcset'&&/(?:javascript|vbscript|file):|^\s*(?:https?:)?\/\//i.test(attr.value||'')){el.removeAttribute(attr.name);continue;}
          if((n==='href'||n==='src'||n==='poster'||n==='xlink:href'||n==='formaction'||n==='action')&&(/^(?:javascript|vbscript|file):/i.test(norm)||/^data:(?!image\/(?:png|jpeg|jpg|gif|webp|avif);)/i.test(norm)))el.removeAttribute(attr.name);
        }
      });
      const section=doc.createElement('section');const label=doc.createElement('p');label.textContent=(mode==='accessible'?(labels?.playerAccessible||'Accessible narration'):(labels?.playerNatural||'Natural narration'))+' — '+(labels?.complete||'complete document');section.setAttribute('aria-label',label.textContent);if(!labels)section.lang='en';const player=doc.createElement('audio');player.controls=true;player.preload='none';player.src=audio;player.setAttribute('aria-label',label.textContent);section.append(label,player);doc.body.prepend(section);const csp=doc.createElement('meta');csp.httpEquiv='Content-Security-Policy';const mediaSrc=/^data:audio\//i.test(String(audio||''))?"'self' data:":"'self'";csp.content="default-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; img-src data:; style-src 'unsafe-inline'; media-src "+mediaSrc+"; font-src data:";doc.head.prepend(csp);return '<!doctype html>\n'+doc.documentElement.outerHTML;
    },{html:plan.html,audio:encodeURIComponent(path.basename(mp3Out)),mode,labels:safeLabels});
    atomic(htmlOut,require('./remediation_udl_reader_bar.cjs').timedReadAlong(player,plan,coverage,mode,safeLabels));
    const files={audioWav:wavOut,audioMp3:mp3Out,narratedHtml:htmlOut};
    if(o.epub!==false) {
      const pkg=await page.evaluate(({plan,durations})=>{
        const A=window.AlloModules;const N=A.DocumentNarrationExports;
        const pkg=A.AltFormatExports.epub(plan.html,{title:plan.title,externalizeImages:false});
        const moCss='<style type="text/css">.-epub-media-overlay-active{background-color:#ffea80;color:#111;}</style>';
        // The OPF declares this active class; EPUB readers require its stylesheet.
        if(/<\/head>/i.test(pkg.files['OEBPS/content.xhtml'])){
          pkg.files['OEBPS/content.xhtml']=pkg.files['OEBPS/content.xhtml'].replace(/<\/head>/i, () => moCss+'</head>');
        }else if(/<head\s*\/>/i.test(pkg.files['OEBPS/content.xhtml'])){
          pkg.files['OEBPS/content.xhtml']=pkg.files['OEBPS/content.xhtml'].replace(/<head\s*\/>/i, () => '<head>'+moCss+'</head>');
        }
        // Clean plan.bodyHtml for XHTML/EPUB3 while preserving every narration segment id,
        // then sync nav.xhtml links against the exact heading ids present in content.xhtml.
        const bodyDoc=new DOMParser().parseFromString('<!doctype html><html><body>'+plan.bodyHtml+'</body></html>','text/html');
        bodyDoc.querySelectorAll('script,iframe,object,embed,base,template,meta[http-equiv="refresh" i],annotation,annotation-xml').forEach(el=>el.remove());
        A.AltFormatExports.staticReadAlongControls(bodyDoc);
        bodyDoc.querySelectorAll('*').forEach(el=>{
          for(const attr of Array.from(el.attributes)){
            const n=attr.name.toLowerCase();
            const norm=String(attr.value||'').replace(/[\u0000-\u0020]+/g,'');
            if(n.startsWith('on')||n==='srcdoc'||n==='ping'){el.removeAttribute(attr.name);continue;}
            if(n==='style'&&(/(?:expression\s*\(|javascript:|vbscript:|-moz-binding|@import)/i.test(attr.value||'')||/url\s*\(\s*["']?\s*(?:https?:|\/\/|file:|javascript:|data:(?!image\/(?:png|jpeg|jpg|gif|webp|avif);))/i.test(attr.value||''))){el.removeAttribute(attr.name);continue;}
            if(n==='srcset'&&/(?:javascript|vbscript|file):/i.test(attr.value||'')){el.removeAttribute(attr.name);continue;}
            if((n==='href'||n==='src'||n==='poster'||n==='xlink:href'||n==='formaction'||n==='action')&&(/^(?:javascript|vbscript|file):/i.test(norm)||/^data:(?!image\/(?:png|jpeg|jpg|gif|webp|avif);)/i.test(norm)))el.removeAttribute(attr.name);
          }
        });
        bodyDoc.querySelectorAll('svg').forEach(svg=>{
          if((!svg.namespaceURI||svg.namespaceURI==='http://www.w3.org/1999/xhtml')&&!svg.getAttribute('xmlns'))svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
        });
        bodyDoc.querySelectorAll('math').forEach(m=>{
          if((!m.namespaceURI||m.namespaceURI==='http://www.w3.org/1999/xhtml')&&!m.getAttribute('xmlns'))m.setAttribute('xmlns','http://www.w3.org/1998/Math/MathML');
        });
        const pinnedSegIds=new Set((Array.isArray(plan.segments)?plan.segments:[]).map(s=>s&&s.id).filter(Boolean));
        const seenIds=new Set();
        const dupEls=[];
        bodyDoc.querySelectorAll('[id]').forEach(el=>{
          const curId=el.getAttribute('id');
          if(!curId)return;
          if(!seenIds.has(curId)){seenIds.add(curId);return;}
          dupEls.push(el);
        });
        let dupSeq=0;
        dupEls.forEach(el=>{
          const base=el.getAttribute('id')||'id';
          let cand;
          do{cand=base+'-dup-'+(++dupSeq);}while(seenIds.has(cand)||pinnedSegIds.has(cand));
          el.setAttribute('id',cand);
          seenIds.add(cand);
        });
        const usedIds=new Set(seenIds);
        let secSeq=0;
        bodyDoc.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(h=>{
          if(!h.getAttribute('id')){let cand;do{cand='sec-'+(++secSeq);}while(usedIds.has(cand)||pinnedSegIds.has(cand));h.setAttribute('id',cand);usedIds.add(cand);}
        });
        const cw=bodyDoc.createTreeWalker(bodyDoc.body,NodeFilter.SHOW_COMMENT);
        const comments=[];while(cw.nextNode())comments.push(cw.currentNode);
        comments.forEach(c=>{if(c.parentNode)c.parentNode.removeChild(c);});
        const cleanBody=Array.from(bodyDoc.body.childNodes).map(n=>new XMLSerializer().serializeToString(n)).join('').replace(/\sxmlns="([^"]+)"(?=[^<>]*\sxmlns="\1")/g,'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'');
        pkg.files['OEBPS/content.xhtml']=pkg.files['OEBPS/content.xhtml'].replace(/<body([^>]*)>[\s\S]*<\/body>/i, (_m, attrs) => '<body'+(attrs||'')+'>'+cleanBody+'</body>');
        const escXml=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
        const heads=Array.from(bodyDoc.querySelectorAll('h1[id],h2[id],h3[id],h4[id],h5[id],h6[id]'));
        const isRtl=/<(?:html|body)\b[^>]*\bdir\s*=\s*['"]?rtl\b/i.test(plan.html)||/^(?:ar|fa|he|iw|ps|sd|ug|ur|yi)(?:-|$)/i.test(String(plan.lang||''));
        const navHeadings=heads.map(h=>({level:parseInt(String(h.tagName||'H1').slice(1),10)||1,id:h.getAttribute('id'),text:(h.textContent||'').replace(/\s+/g,' ').trim()||'Section'}));
        const pageBreakEls=Array.from(bodyDoc.querySelectorAll('[role="doc-pagebreak"][id], [epub\\:type="pagebreak"][id], section[id^="page-"]')).filter(el=>/^(?:page-\d+|\S+)$/.test(el.getAttribute('id')||''));
        const pageListNav=pageBreakEls.length>=2?'<nav epub:type="page-list" role="doc-pagelist" aria-labelledby="pagelist-heading"><h2 id="pagelist-heading" lang="en" dir="ltr">Page List</h2><ol>'+pageBreakEls.map((el,idx)=>{const pid=el.getAttribute('id');const pm=/^page-(\d+)$/i.exec(pid||'');const lbl=(el.getAttribute('aria-label')||el.getAttribute('title')||(pm?'Page '+pm[1]:'Page '+(idx+1))).replace(/\s+/g,' ').trim();return '<li><a href="content.xhtml#'+escXml(pid)+'">'+escXml(lbl)+'</a></li>';}).join('')+'</ol></nav>':'';
        if(typeof N.nav==='function'){
          pkg.files['OEBPS/nav.xhtml']=N.nav(plan.title,plan.lang,isRtl,navHeadings);
          if(pageListNav&&!/epub:type\s*=\s*["']page-list["']/i.test(pkg.files['OEBPS/nav.xhtml'])){
            pkg.files['OEBPS/nav.xhtml']=pkg.files['OEBPS/nav.xhtml'].replace(/<\/main>/i,()=>pageListNav+'</main>');
          }
        }else{
          const navItems=heads.length?heads.map(h=>'<li><a href="content.xhtml#'+escXml(h.getAttribute('id'))+'">'+(escXml((h.textContent||'').replace(/\s+/g,' ').trim())||'Section')+'</a></li>').join('\n'):'<li><a href="content.xhtml">Document</a></li>';
          const landmarksNav='<nav epub:type="landmarks" role="navigation" aria-labelledby="landmarks-heading"><h2 id="landmarks-heading" lang="en" dir="ltr">Landmarks</h2><ol><li><a epub:type="bodymatter" href="content.xhtml">Start of Content</a></li></ol></nav>';
          pkg.files['OEBPS/nav.xhtml']='<?xml version="1.0" encoding="UTF-8"?>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="'+escXml(plan.lang)+'" xml:lang="'+escXml(plan.lang)+'"'+(isRtl?' dir="rtl"':'')+'>\n<head><title lang="en" dir="ltr">Navigation</title><style type="text/css">nav li{margin:0.5em 0}nav a{display:inline-block;min-width:24px;min-height:24px}</style></head>\n<body><main><nav epub:type="toc" role="doc-toc"><h1 lang="en" dir="ltr">Table of Contents</h1><ol>'+navItems+'</ol></nav>'+landmarksNav+pageListNav+'</main></body>\n</html>';
        }
        const present=plan.segments.map(()=>true);
        pkg.files['OEBPS/content.smil']=N.smil(plan.segments,durations,'mp3',present);
        const props=[];
        if(/<svg\b/i.test(cleanBody))props.push('svg');
        if(/<math\b/i.test(cleanBody))props.push('mathml');
        if(/<(?:img|audio|video|source|object|iframe)\b[^>]*(?:src|data)\s*=\s*["']?(?:https?:)?\/\//i.test(cleanBody))props.push('remote-resources');
        pkg.files['OEBPS/content.opf']=N.opf(plan.title,plan.lang,plan.segments,durations.reduce((a,b)=>a+b,0),null,'mp3','audio/mpeg',present,props,{rtl:isRtl});
        const check={...pkg.files};for(let i=0;i<plan.segments.length;i++)check['OEBPS/audio/seg'+(i+1)+'.mp3']=true;
        const errors=A.AltFormatExports.validateEpub(check).issues.filter(x=>x.severity==='error');if(errors.length)throw Error('Read-along EPUB structural check failed: '+JSON.stringify(errors));
        return pkg.files;
      },{plan,durations});
      for(let i=0;i<mp3s.length;i++)pkg['OEBPS/audio/seg'+(i+1)+'.mp3']=readRegularBounded(mp3s[i],MAX_CLIP_AUDIO_BYTES);
      files.readalongEpub=o.claimPath(title+'-'+mode+'-readalong.epub');atomic(files.readalongEpub,zipFileMap(pkg,'mimetype'));
    }
    // Release synthesis models before starting another browser/JVM for verification.
    await context.close();
    if(ownsBrowser&&browser){await browser.close().catch(()=>{});browser=null;}
    const epubValidation=files.readalongEpub?await EpubValidation.validate(files.readalongEpub,{stateDir:o.stateDir,resolveChromium:o.resolveChromium,claimPath:o.claimPath,onLog:o.onLog,signal:wallController?wallController.signal:o.signal}):undefined;
    if(epubValidation)Object.assign(files,epubValidation.files);
    const result={status:'completed',deliveryStatus:epubValidation?.status||'complete-for-tested-scope',reviewRequired:epubValidation?.reviewRequired||false,audioAuditVerified:false,sourceCoverage:o.sourceCoverage||null,contentCoverage:plan.contentCoverage,reusedSections:coverage.filter(section=>section.reused).length,generatedSections:coverage.filter(section=>!section.reused).length,provider:provider==='gemini'?'gemini-api':(provider==='mixed-local'?(providers.includes('gemini')?'mixed-local-and-gemini':provider):provider+'-browser'),mode,voice,language:plan.lang,languages:plan.languages,voices:selected,sampleRate:24000,coverage,warnings:plan.warnings,sourceSha256:sourceHash,totalSections:plan.segments.length,completedSections:completed.length,durationSeconds:duration,files,epubValidation};
    files.narrationReport=o.claimPath(title+'-'+mode+'-narration.json');
    result.artifacts=Object.entries(files).filter(([role])=>role!=='narrationReport').map(([role,file])=>{const info=hashFileWithSize(file);return {role,path:file,sizeBytes:info.sizeBytes,sha256:info.sha256};});
    atomic(files.narrationReport,JSON.stringify(result,null,2));if(completionFile)saveCompletion(completionFile,fingerprint,result);
    if(o.stateDir){try{pruneClipCache(o.stateDir);}catch(_){}}
    return result;
  } finally {clearTimeout(wallTimer);o.signal?.removeEventListener('abort',abort);if(context)await context.close().catch(()=>{});if(ownsBrowser&&browser)await browser.close().catch(()=>{});}
}
module.exports={narrate,preflight,prepareSegmentSpeechText,buildNarrationSsml,resolveNarrationLexicon,clipCachePath,legacyClipCachePath,resolveClipCacheHit,readClipCache,pruneClipCache,loadVerifiedLameJs,LAMEJS_SHA256,narrationRuntimeHash,completionFingerprint,loadCompletion,saveCompletion,normalizeClip,ASSETS,wavInfo,wavInfoFromFile,mergeWavs,mp3DurationFromBytes,voiceCatalog:Planner.voiceCatalog,normalizeLanguage:Planner.normalizeLanguage,accessibleLanguages:Object.keys(Planner.LABELS)};

#!/usr/bin/env node
/**
 * Cloudflare R2 bulk media sync & manifest generator (REST API, zero dependencies).
 * Works on win32-arm64 without wrangler/workerd.
 *
 * Defaults to --dry-run (reads local files and reports object count, bytes, and
 * SHA-256 manifest stats without making network requests).
 *
 * Usage:
 *   node dev-tools/sync_media_to_r2.cjs --dry-run
 *   node dev-tools/sync_media_to_r2.cjs --write-manifest reports/media_r2_manifest.json
 *   node dev-tools/sync_media_to_r2.cjs --cors-policy
 *   CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... \
 *     node dev-tools/sync_media_to_r2.cjs --upload --bucket alloflow-media --concurrency 4
 *
 * Targets (comma-separated via --targets=...):
 *   word_audio_shards,packets_comp_audio_shards,audio_bank
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_TARGETS = ['word_audio_shards', 'packets_comp_audio_shards', 'audio_bank'];
const DEFAULT_ORIGINS = ['https://apomera.github.io', 'https://alloflow-cdn.pages.dev'];
const MIME_BY_EXT = Object.freeze({
  '.json': 'application/json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.webm': 'audio/webm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
});

function parseArgs(argv) {
  const opts = {
    upload: false,
    corsPolicy: false,
    writeManifest: '',
    bucket: '',
    prefix: '',
    targets: DEFAULT_TARGETS.slice(),
    origins: DEFAULT_ORIGINS.slice(),
    concurrency: 4,
    onlyMissing: true,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--upload') opts.upload = true;
    else if (a === '--dry-run') opts.upload = false;
    else if (a === '--cors-policy') opts.corsPolicy = true;
    else if (a === '--force') opts.onlyMissing = false;
    else if (a === '--write-manifest') opts.writeManifest = argv[++i] || '';
    else if (a.startsWith('--write-manifest=')) opts.writeManifest = a.slice('--write-manifest='.length);
    else if (a === '--bucket') opts.bucket = argv[++i] || '';
    else if (a.startsWith('--bucket=')) opts.bucket = a.slice('--bucket='.length);
    else if (a === '--prefix') opts.prefix = argv[++i] || '';
    else if (a.startsWith('--prefix=')) opts.prefix = a.slice('--prefix='.length);
    else if (a === '--targets') opts.targets = (argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a.startsWith('--targets=')) opts.targets = a.slice('--targets='.length).split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--origins') opts.origins = (argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a.startsWith('--origins=')) opts.origins = a.slice('--origins='.length).split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--concurrency') opts.concurrency = Number(argv[++i]);
    else if (a.startsWith('--concurrency=')) opts.concurrency = Number(a.slice('--concurrency='.length));
    else throw new Error(`Unknown argument: ${a}`);
  }
  if (!Number.isInteger(opts.concurrency) || opts.concurrency < 1 || opts.concurrency > 8) {
    throw new Error('--concurrency must be an integer between 1 and 8');
  }
  opts.prefix = opts.prefix.replace(/^\/+|\/+$/g, '');
  if (opts.prefix.includes('..') || opts.prefix.includes('\\')) {
    throw new Error('--prefix must not contain .. or backslashes');
  }
  for (const t of opts.targets) {
    const clean = t.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
    if (!clean || clean.includes('..') || path.isAbsolute(clean)) {
      throw new Error(`Invalid target path: ${t}`);
    }
  }
  return opts;
}

function walkFiles(baseDir, relPrefix, out) {
  if (!fs.existsSync(baseDir)) return;
  const st = fs.lstatSync(baseDir);
  if (st.isSymbolicLink()) return;
  if (st.isFile()) {
    out.push({ abs: baseDir, rel: relPrefix });
    return;
  }
  if (!st.isDirectory()) return;
  const entries = fs.readdirSync(baseDir).sort();
  for (const name of entries) {
    if (name.startsWith('.')) continue;
    walkFiles(path.join(baseDir, name), `${relPrefix}/${name}`, out);
  }
}

function collectObjects(targets, keyPrefix) {
  const raw = [];
  for (const t of targets) {
    const rel = t.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
    walkFiles(path.join(ROOT, rel), rel, raw);
  }
  let totalBytes = 0;
  const objects = raw.map(({ abs, rel }) => {
    const buf = fs.readFileSync(abs);
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    const ext = path.extname(rel).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';
    const key = keyPrefix ? `${keyPrefix}/${rel}` : rel;
    totalBytes += buf.length;
    return {
      key,
      rel,
      bytes: buf.length,
      sha256,
      contentType,
      cacheControl: path.basename(rel) === 'index.json'
        ? 'public, max-age=300, must-revalidate'
        : 'public, max-age=31536000, immutable',
    };
  });
  return { objects, totalBytes };
}

function encodeObjectKey(key) {
  return key.split('/').map((seg) => encodeURIComponent(seg)).join('/');
}

function buildCorsPolicy(origins) {
  for (const o of origins) {
    if (!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(o)) {
      throw new Error(`CORS origin must be an https:// origin: ${o}`);
    }
  }
  return {
    rules: [
      {
        allowed: {
          origins,
          methods: ['GET', 'HEAD'],
          headers: ['Range', 'If-None-Match', 'If-Modified-Since'],
        },
        exposeHeaders: ['ETag', 'Content-Length', 'Content-Type', 'Cache-Control'],
        maxAgeSeconds: 86400,
      },
    ],
  };
}

function writeManifest(filePath, payload) {
  const abs = path.resolve(ROOT, filePath);
  const rel = path.relative(ROOT, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Refusing to write manifest outside repo root: ${filePath}`);
  }
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const tmp = `${abs}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(tmp, JSON.stringify(payload, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });
    fs.renameSync(tmp, abs);
  } finally {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }
}

async function listExistingKeys(accountId, bucket, token, prefix) {
  const existing = new Map();
  let cursor = '';
  for (;;) {
    const qs = new URLSearchParams({ per_page: '1000' });
    if (prefix) qs.set('prefix', prefix);
    if (cursor) qs.set('cursor', cursor);
    const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/r2/buckets/${encodeURIComponent(bucket)}/objects?${qs}`;
    const resp = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!resp.ok) {
      throw new Error(`R2 list objects failed: HTTP ${resp.status}`);
    }
    const json = await resp.json();
    if (!json || !json.success) {
      const codes = (json && json.errors || []).map((e) => e.code).join(',');
      throw new Error(`R2 list objects API error (codes: ${codes || 'unknown'})`);
    }
    for (const item of (json.result || [])) {
      if (item && typeof item.key === 'string') existing.set(item.key, item.size);
    }
    const info = json.result_info;
    if (!info || !info.is_truncated || !info.cursor) break;
    cursor = info.cursor;
  }
  return existing;
}

async function uploadOne(accountId, bucket, token, obj) {
  const body = fs.readFileSync(path.join(ROOT, obj.rel));
  const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/r2/buckets/${encodeURIComponent(bucket)}/objects/${encodeObjectKey(obj.key)}`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const resp = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': obj.contentType,
        'Cache-Control': obj.cacheControl,
        'x-amz-meta-sha256': obj.sha256,
      },
      body,
    });
    if (resp.ok) return;
    if ((resp.status === 429 || resp.status >= 500) && attempt < 4) {
      const retrySec = Number(resp.headers.get('retry-after')) || attempt * 2;
      await new Promise((r) => setTimeout(r, Math.min(30, retrySec) * 1000));
      continue;
    }
    throw new Error(`R2 PUT failed for ${obj.key}: HTTP ${resp.status}`);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.corsPolicy) {
    console.log(JSON.stringify(buildCorsPolicy(opts.origins), null, 2));
    return;
  }
  const { objects, totalBytes } = collectObjects(opts.targets, opts.prefix);
  const manifest = {
    format: 'alloflow-r2-media-manifest/1',
    generatedAt: new Date().toISOString(),
    targets: opts.targets,
    prefix: opts.prefix,
    objectCount: objects.length,
    totalBytes,
    objects: objects.map(({ key, rel, bytes, sha256, contentType, cacheControl }) => ({
      key,
      rel,
      bytes,
      sha256,
      contentType,
      cacheControl,
    })),
  };

  if (opts.writeManifest) writeManifest(opts.writeManifest, manifest);

  if (!opts.upload) {
    console.log(JSON.stringify({
      mode: 'dry-run',
      targets: opts.targets,
      objectCount: objects.length,
      totalBytes,
      totalMB: Number((totalBytes / 1e6).toFixed(2)),
      manifestWritten: opts.writeManifest || null,
    }, null, 2));
    return;
  }

  const token = process.env.CLOUDFLARE_API_TOKEN || '';
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '';
  if (!token || !accountId || !opts.bucket) {
    throw new Error('--upload requires CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, and --bucket <name>');
  }
  if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(opts.bucket)) {
    throw new Error(`Invalid R2 bucket name: ${opts.bucket}`);
  }

  const existing = opts.onlyMissing
    ? await listExistingKeys(accountId, opts.bucket, token, opts.prefix)
    : new Map();
  const queue = objects.filter((o) => !opts.onlyMissing || existing.get(o.key) !== o.bytes);
  let uploaded = 0;
  let uploadedBytes = 0;
  let cursor = 0;

  async function worker() {
    while (cursor < queue.length) {
      const idx = cursor++;
      const obj = queue[idx];
      await uploadOne(accountId, opts.bucket, token, obj);
      uploaded++;
      uploadedBytes += obj.bytes;
    }
  }
  await Promise.all(Array.from({ length: Math.min(opts.concurrency, queue.length || 1) }, worker));

  console.log(JSON.stringify({
    mode: 'upload',
    bucket: opts.bucket,
    totalObjects: objects.length,
    skippedExisting: objects.length - queue.length,
    uploaded,
    uploadedBytes,
    manifestWritten: opts.writeManifest || null,
  }, null, 2));
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err && err.message ? err.message : String(err));
    process.exitCode = 1;
  });
}

module.exports = { parseArgs, collectObjects, buildCorsPolicy, encodeObjectKey };

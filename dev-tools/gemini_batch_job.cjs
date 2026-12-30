#!/usr/bin/env node
'use strict';

// =============================================================================
// dev-tools/gemini_batch_job.cjs
//
// Minimal zero-dependency Gemini Batch API client (50% batch discount).
// Always sends API key via x-goog-api-key header (never in URL, never logged).
//
// Usage:
//   node dev-tools/gemini_batch_job.cjs --submit --key-file=<path> --model=gemini-3.8-flash \
//     --name=alloflow_sel_big --jsonl=<in.jsonl> --job-out=<job.json>
//   node dev-tools/gemini_batch_job.cjs --status --key-file=<path> --job=<job.json>
//   node dev-tools/gemini_batch_job.cjs --download --key-file=<path> --job=<job.json> --out=<out.jsonl>
// =============================================================================

const fs = require('node:fs');
const path = require('node:path');

const argv = process.argv.slice(2);
function arg(name, fallback) {
  const prefix = '--' + name + '=';
  const hit = argv.find((a) => a.startsWith(prefix));
  if (hit) return hit.slice(prefix.length);
  return argv.includes('--' + name) ? true : fallback;
}

const KEY_FILE = arg('key-file', null);
const BASE = 'https://generativelanguage.googleapis.com';

function loadApiKey() {
  if (KEY_FILE) {
    if (KEY_FILE === true || !fs.existsSync(String(KEY_FILE))) {
      console.error('ERROR: --key-file path does not exist.');
      process.exit(1);
    }
    const raw = fs.readFileSync(String(KEY_FILE), 'utf8').replace(/^\uFEFF/, '');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const m = trimmed.match(/^(?:export\s+)?(?:GEMINI_API_KEY|GOOGLE_API_KEY)\s*=\s*(.+)$/);
      const val = (m ? m[1] : trimmed).trim().replace(/^['"]|['"]$/g, '');
      if (val) return val;
    }
    console.error('ERROR: --key-file was empty.');
    process.exit(1);
  }
  const envKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
  if (!envKey) {
    console.error('ERROR: No API key found. Set $env:GEMINI_API_KEY or pass --key-file=<path>.');
    process.exit(1);
  }
  return envKey.trim();
}

function getBatchInfo(op) {
  const meta = op && op.metadata ? op.metadata : {};
  const resp = op && op.response ? op.response : {};
  const name = op.name || meta.name || '';
  const state = meta.state || op.state || (op.done ? (op.error ? 'BATCH_STATE_FAILED' : 'BATCH_STATE_SUCCEEDED') : 'PENDING');
  const stats = meta.batchStats || op.batchStats || null;
  const responsesFile = (meta.output && meta.output.responsesFile)
    || (resp.output && resp.output.responsesFile)
    || resp.responsesFile
    || (op.output && op.output.responsesFile)
    || '';
  return { name, state, done: !!op.done, stats, responsesFile, error: op.error || null };
}

async function uploadJsonl(jsonlPath, displayName, apiKey) {
  const bytes = fs.readFileSync(jsonlPath);
  const startResp = await fetch(BASE + '/upload/v1beta/files', {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'X-Goog-Upload-Protocol': 'resumable',
      'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': String(bytes.length),
      'X-Goog-Upload-Header-Content-Type': 'application/jsonl',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ file: { display_name: displayName } }),
  });
  if (!startResp.ok) {
    const t = await startResp.text().catch(() => '');
    throw new Error('File upload start failed HTTP ' + startResp.status + ': ' + t.slice(0, 300));
  }
  const uploadUrl = startResp.headers.get('x-goog-upload-url');
  if (!uploadUrl) throw new Error('Missing x-goog-upload-url response header.');

  const finResp = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Content-Length': String(bytes.length),
      'X-Goog-Upload-Offset': '0',
      'X-Goog-Upload-Command': 'upload, finalize',
    },
    body: bytes,
  });
  const finData = await finResp.json().catch(() => ({}));
  if (!finResp.ok) {
    throw new Error('File upload finalize failed HTTP ' + finResp.status + ': ' + JSON.stringify(finData).slice(0, 300));
  }
  const fileName = finData && finData.file && finData.file.name;
  if (!fileName) throw new Error('Missing file.name in upload response: ' + JSON.stringify(finData).slice(0, 300));
  return { fileName, bytes: bytes.length };
}

async function cmdSubmit(apiKey) {
  const jsonlPath = path.resolve(String(arg('jsonl', '')));
  const model = String(arg('model', 'gemini-3.8-flash'));
  const displayName = String(arg('name', path.basename(jsonlPath, '.jsonl')));
  const jobOut = path.resolve(String(arg('job-out', jsonlPath + '.job.json')));
  if (!fs.existsSync(jsonlPath)) throw new Error('JSONL file not found: ' + jsonlPath);

  console.log('Uploading ' + jsonlPath + ' (' + displayName + ')...');
  const { fileName, bytes } = await uploadJsonl(jsonlPath, displayName, apiKey);
  console.log('  Uploaded ' + (bytes / 1024 / 1024).toFixed(2) + ' MB -> ' + fileName);

  const url = BASE + '/v1beta/models/' + encodeURIComponent(model) + ':batchGenerateContent';
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      batch: {
        displayName,
        inputConfig: { fileName },
      },
    }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error('batchGenerateContent failed HTTP ' + resp.status + ': ' + JSON.stringify(data).slice(0, 400));
  }
  fs.mkdirSync(path.dirname(jobOut), { recursive: true });
  fs.writeFileSync(jobOut, JSON.stringify({ model, displayName, inputFileName: fileName, operation: data }, null, 2) + '\n', 'utf8');
  const info = getBatchInfo(data);
  console.log('  Submitted batch: ' + info.name + ' | state=' + info.state + ' | job=' + jobOut);
}

async function fetchStatus(jobPath, apiKey) {
  const job = JSON.parse(fs.readFileSync(jobPath, 'utf8'));
  const opName = job && job.operation && job.operation.name;
  if (!opName) throw new Error('Missing operation.name in ' + jobPath);
  const resp = await fetch(BASE + '/v1beta/' + opName, {
    headers: { 'x-goog-api-key': apiKey },
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error('Status poll failed HTTP ' + resp.status + ': ' + JSON.stringify(data).slice(0, 300));
  }
  job.operation = data;
  fs.writeFileSync(jobPath, JSON.stringify(job, null, 2) + '\n', 'utf8');
  return getBatchInfo(data);
}

async function cmdStatus(apiKey) {
  const jobPath = path.resolve(String(arg('job', '')));
  const info = await fetchStatus(jobPath, apiKey);
  console.log(JSON.stringify(info, null, 2));
}

async function cmdDownload(apiKey) {
  const jobPath = path.resolve(String(arg('job', '')));
  const outPath = path.resolve(String(arg('out', '')));
  const info = await fetchStatus(jobPath, apiKey);
  if (!info.responsesFile) {
    throw new Error('No responsesFile yet (state=' + info.state + ', done=' + info.done + ', error=' + JSON.stringify(info.error) + ')');
  }
  const url = BASE + '/download/v1beta/' + info.responsesFile + ':download?alt=media';
  const resp = await fetch(url, { headers: { 'x-goog-api-key': apiKey } });
  if (!resp.ok) {
    const t = await resp.text().catch(() => '');
    throw new Error('Download failed HTTP ' + resp.status + ': ' + t.slice(0, 300));
  }
  const buf = Buffer.from(await resp.arrayBuffer());
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buf);
  const lines = buf.toString('utf8').split(/\r?\n/).filter((l) => l.trim()).length;
  console.log('Downloaded ' + (buf.length / 1024 / 1024).toFixed(2) + ' MB (' + lines + ' lines) -> ' + outPath);
}

async function main() {
  const apiKey = loadApiKey();
  if (arg('submit', false)) return cmdSubmit(apiKey);
  if (arg('status', false)) return cmdStatus(apiKey);
  if (arg('download', false)) return cmdDownload(apiKey);
  console.error('ERROR: Pass one of --submit, --status, or --download.');
  process.exit(1);
}

main().catch((err) => {
  console.error('FATAL:', err.message || err);
  process.exit(1);
});

#!/usr/bin/env node
'use strict';
/**
 * Replay corpus for the remediation pipeline.
 *
 * Runs the REAL pipeline (the MCP connector's keyless lane, headless Chromium) on a real
 * document and answers each model request from a recorded file, so a run costs no model call.
 * A request is matched by a hash of its kind, prompt text and attached image bytes. A request
 * that is not in the recording is a MISS: the pipeline changed what it asks at that point.
 *
 *   node dev-tools/remediation_replay.cjs check                 corpus files only, no browser
 *   node dev-tools/remediation_replay.cjs list
 *   node dev-tools/remediation_replay.cjs replay <id> [--work <dir>] [--allow-image-drift] [--update-expected]
 *   node dev-tools/remediation_replay.cjs record <id> [--work <dir>] [--answered-by <who>] [--prune-unused] [--update-expected]
 *
 * record: a request that is not in the recording is written to <work>/outbox/<n>/ (prompt.txt,
 * meta.json, image-<i>.<ext>) and the run waits for <work>/inbox/<n>.txt. Each answer is
 * appended to the recording at once, so an interrupted recording resumes where it stopped.
 *
 * Exit codes: 0 replayed and the outcome matches, 1 outcome differs, 3 miss, 2 anything else.
 * Design notes and how to read a miss: mcp-testing/replay/README.md
 */
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CORPUS_DIR = path.join(ROOT, 'mcp-testing', 'replay');
const DEFAULT_SERVER = path.join(ROOT, 'desktop', 'mcp', 'alloflow-remediation-mcp-stdio.cjs');
const NL = String.fromCharCode(10);
const TERMINAL = ['completed', 'failed', 'cancelled', 'error', 'interrupted'];

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

// ── Request identity ─────────────────────────────────────────────────────────
// images: [{ mimeType, data }] with data as base64 text, in image-index order.
function requestKey(kind, prompt, images) {
  const h = crypto.createHash('sha256');
  h.update(String(kind || '')).update('\x00').update(String(prompt || ''));
  for (const image of images || []) h.update('\x00').update(String(image.mimeType || '')).update(String(image.data || ''));
  return h.digest('hex');
}
// The same request with its images left out: tells "the prompt changed" from "only the page render changed".
function textKey(kind, prompt, imageCount) {
  return sha256(String(kind || '') + '\x00' + String(prompt || '') + '\x00' + String(Number(imageCount) || 0));
}
const firstLine = (prompt) => String(prompt || '').split(/\r?\n/).find((line) => line.trim()) || '';

// ── Recording (one JSON object per line) ─────────────────────────────────────
function loadCassette(file) {
  const rows = [];
  let raw = '';
  try { raw = fs.readFileSync(file, 'utf8'); } catch (_) { return rows; }
  raw.split(NL).forEach((line, index) => {
    if (!line.trim()) return;
    let row;
    try { row = JSON.parse(line); } catch (_) { throw new Error('Recording ' + file + ' line ' + (index + 1) + ' is not valid JSON'); }
    if (!row || !/^[a-f0-9]{64}$/.test(row.k) || !/^[a-f0-9]{64}$/.test(row.kt) || typeof row.t !== 'string' || !row.t.length) {
      throw new Error('Recording ' + file + ' line ' + (index + 1) + ' lacks a key or an answer');
    }
    rows.push(row);
  });
  return rows;
}
function appendCassette(file, row) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  let needsBreak = false;
  try { const size = fs.statSync(file).size; if (size) { const fd = fs.openSync(file, 'r'); const last = Buffer.alloc(1); fs.readSync(fd, last, 0, 1, size - 1); fs.closeSync(fd); needsBreak = last[0] !== 10; } } catch (_) {}
  const fd = fs.openSync(file, 'a');
  try { fs.writeSync(fd, (needsBreak ? NL : '') + JSON.stringify(row) + NL); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
}

// Finds the recorded answer for a request, or says why there is none.
function createMatcher(rows, { allowImageDrift = false } = {}) {
  const byKey = new Map(), byText = new Map(), used = new Set();
  for (const row of rows) {
    if (!byKey.has(row.k)) byKey.set(row.k, row);
    if (!byText.has(row.kt)) byText.set(row.kt, []);
    byText.get(row.kt).push(row);
  }
  return {
    used,
    match(key, tKey) {
      const exact = byKey.get(key);
      if (exact) { used.add(exact); return { row: exact, how: 'exact' }; }
      const sameText = (byText.get(tKey) || []).filter((row) => !used.has(row));
      if (sameText.length && allowImageDrift) { used.add(sameText[0]); return { row: sameText[0], how: 'image-drift' }; }
      return { row: null, how: sameText.length ? 'images-changed' : 'prompt-changed' };
    },
    unused: () => rows.filter((row) => !used.has(row)),
  };
}

// ── Outcome: the facts a pipeline change should or should not move ───────────
function outcomeOf(result) {
  const r = result || {};
  const pick = (object, keys) => { const out = {}; for (const key of keys) if (object && object[key] !== undefined && object[key] !== null && typeof object[key] !== 'object') out[key] = object[key]; return out; };
  const files = r.files && typeof r.files === 'object' ? r.files : {};
  const coverage = r.contentCoverage && typeof r.contentCoverage === 'object' ? r.contentCoverage : null;
  return {
    verdict: r.verdict && typeof r.verdict === 'object' ? (r.verdict.level || null) : (r.verdict || null),
    verdictReasons: Array.isArray(r.verdictReasons) ? r.verdictReasons.map((reason) => (reason && typeof reason === 'object') ? (reason.code || reason.id || reason.reason || JSON.stringify(reason)) : String(reason)).sort() : [],
    scores: pick(r, ['beforeScore', 'afterScore', 'estimatedMinimumScore', 'aiVerificationIncomplete', 'scoreSource']),
    delivery: pick(r, ['deliveryStatus', 'reviewRequired', 'taggedPdfError', 'taggedPdfDelivery', 'taggedPdfExportMode']),
    remaining: pick(r, ['remainingAxeViolations', 'remainingEqualAccessFailures', 'candidateRejectionCount']),
    coverage: coverage ? Object.fromEntries(Object.entries(coverage).filter(([key, value]) => typeof value !== 'object' && !/sha256$/i.test(key))) : null,
    htmlSha256: coverage && coverage.htmlSha256 ? coverage.htmlSha256 : null,
    outputs: Object.keys(files).filter((key) => files[key]).sort(),
    pdfUa: r.pdfUa && typeof r.pdfUa === 'object' ? pick(r.pdfUa, ['status', 'compliant', 'failedRules', 'failedChecks', 'validator']) : null,
    modelCalls: Number.isFinite(Number(r.modelCallsAnswered)) ? Number(r.modelCallsAnswered) : null,
  };
}
// Returns a list of { path, expected, actual }. htmlSha256 is reported like any other field.
function compareOutcome(expected, actual, prefix = '') {
  const differences = [];
  const keys = new Set([...Object.keys(expected || {}), ...Object.keys(actual || {})]);
  for (const key of [...keys].sort()) {
    const a = expected ? expected[key] : undefined, b = actual ? actual[key] : undefined, at = prefix + key;
    const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
    if (isObject(a) && isObject(b)) differences.push(...compareOutcome(a, b, at + '.'));
    else if (JSON.stringify(a) !== JSON.stringify(b)) differences.push({ path: at, expected: a === undefined ? null : a, actual: b === undefined ? null : b });
  }
  return differences;
}

// ── Corpus ───────────────────────────────────────────────────────────────────
function loadManifest(corpusDir = CORPUS_DIR) {
  const manifest = JSON.parse(fs.readFileSync(path.join(corpusDir, 'manifest.json'), 'utf8'));
  if (!manifest || manifest.schema !== 1 || !Array.isArray(manifest.documents)) throw new Error('mcp-testing/replay/manifest.json: expected { schema: 1, documents: [...] }');
  const seen = new Set();
  for (const doc of manifest.documents) {
    if (!doc || !/^[a-z0-9][a-z0-9-]{1,60}$/.test(doc.id || '')) throw new Error('manifest: bad document id ' + JSON.stringify(doc && doc.id));
    if (seen.has(doc.id)) throw new Error('manifest: duplicate document id ' + doc.id);
    seen.add(doc.id);
    if (typeof doc.source !== 'string' || path.isAbsolute(doc.source) || doc.source.split(/[\\/]/).includes('..')) throw new Error('manifest: ' + doc.id + ' source must be a path inside the repository');
    if (!/^[a-f0-9]{64}$/.test(doc.sha256 || '')) throw new Error('manifest: ' + doc.id + ' needs the sha256 of its source file');
  }
  return manifest;
}
const docPaths = (doc, corpusDir = CORPUS_DIR, root = ROOT) => ({
  source: path.join(root, doc.source),
  cassette: path.join(corpusDir, doc.id, 'answers.jsonl'),
  expected: path.join(corpusDir, doc.id, 'expected.json'),
});
function checkCorpus(corpusDir = CORPUS_DIR, root = ROOT) {
  const manifest = loadManifest(corpusDir);
  return manifest.documents.map((doc) => {
    const paths = docPaths(doc, corpusDir, root);
    const row = { id: doc.id, shape: doc.shape || null, pages: doc.pages || null, problems: [], answers: 0, recorded: false };
    if (!fs.existsSync(paths.source)) row.problems.push('source file is missing: ' + doc.source);
    else if (sha256(fs.readFileSync(paths.source)) !== doc.sha256) row.problems.push('source file does not match the manifest sha256');
    try { row.answers = loadCassette(paths.cassette).length; } catch (error) { row.problems.push(error.message); }
    const hasExpected = fs.existsSync(paths.expected);
    if (hasExpected) { try { JSON.parse(fs.readFileSync(paths.expected, 'utf8')); } catch (_) { row.problems.push('expected.json is not valid JSON'); } }
    if (row.answers && !hasExpected) row.problems.push('has recorded answers but no expected.json (finish the recording, then replay with --update-expected)');
    row.recorded = row.answers > 0 && hasExpected;
    return row;
  });
}

// ── MCP client over stdio ────────────────────────────────────────────────────
function connect(serverPath, workDir, log) {
  const env = Object.assign({}, process.env, { ALLOFLOW_MCP_NO_KEY_FILES: '1', ALLOFLOW_MCP_STATE_DIR: path.join(workDir, 'state'), ALLOFLOW_MCP_HEADFUL: '0' });
  // The keyless lane must never reach a provider: drop every key this shell happens to hold.
  for (const name of Object.keys(env)) if (/API_KEY$|API_TOKEN$/.test(name)) delete env[name];
  delete env.ALLOFLOW_MCP_ENV_PATH; delete env.ALLOFLOW_MCP_MODEL_BACKEND;
  const child = spawn(process.execPath, [serverPath], { cwd: ROOT, env, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
  const errLog = fs.createWriteStream(path.join(workDir, 'server.err.log'));
  child.stderr.pipe(errLog);
  let buffer = '', nextId = 1, exited = null;
  const waiting = new Map();
  child.stdout.setEncoding('utf8'); // decode across chunks: a split UTF-8 letter must not become U+FFFD
  child.stdout.on('data', (chunk) => {
    buffer += chunk;
    let at;
    while ((at = buffer.indexOf(NL)) >= 0) {
      const line = buffer.slice(0, at); buffer = buffer.slice(at + 1);
      if (!line.trim()) continue;
      let message; try { message = JSON.parse(line); } catch (_) { continue; }
      if (message.id !== undefined && waiting.has(message.id)) { const settle = waiting.get(message.id); waiting.delete(message.id); settle.resolve(message); }
    }
  });
  child.on('exit', (code) => { exited = code; log('server exited ' + code); for (const settle of waiting.values()) settle.reject(new Error('The connector exited (code ' + code + ') before answering')); waiting.clear(); });
  const rpc = (method, params) => new Promise((resolve, reject) => {
    if (exited !== null) { reject(new Error('The connector has exited (code ' + exited + ')')); return; }
    const id = nextId++; waiting.set(id, { resolve, reject });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + NL);
  });
  const call = async (name, args) => {
    const message = await rpc('tools/call', { name, arguments: args });
    if (message.error) throw new Error(name + ' rpc error: ' + JSON.stringify(message.error).slice(0, 500));
    const result = message.result || {};
    let data = result.structuredContent;
    if (!data) { const text = (result.content || []).filter((c) => c.type === 'text').map((c) => c.text).join(NL); try { data = JSON.parse(text); } catch (_) { data = { text }; } }
    if (result.isError) throw new Error(name + ' tool error: ' + JSON.stringify(data).slice(0, 800));
    return { data, content: result.content || [] };
  };
  return {
    call,
    async initialize() {
      await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'alloflow-remediation-replay', version: '1' } });
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + NL);
    },
    // Resolves once the connector process is gone, so nothing writes to the work folder afterwards.
    close() {
      return new Promise((resolve) => {
        const done = () => { try { errLog.end(); } catch (_) {} resolve(); };
        if (exited !== null) { done(); return; }
        child.once('exit', done);
        try { child.kill(); } catch (_) { done(); }
      });
    },
  };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const extOf = (mime) => /png/.test(mime || '') ? 'png' : /webp/.test(mime || '') ? 'webp' : 'jpg';

// Reads one pending request in full: every prompt page and every image.
async function readRequest(client, runId, pending, firstContent) {
  let prompt = pending.prompt, offset = pending.promptNextOffset;
  while (offset !== null && offset !== undefined) {
    const page = await client.call('remediation_agent_requests', { run_id: runId, request_id: pending.requestId, prompt_offset: offset, include_images: false });
    const entry = (page.data.pendingRequests || [])[0];
    if (!entry) throw new Error('Request ' + pending.requestId + ' vanished while its prompt was being read');
    prompt += entry.prompt; offset = entry.promptNextOffset;
  }
  const images = new Array(pending.imageCount || 0).fill(null);
  const take = (content) => {
    for (const block of content) {
      if (block.type !== 'image' || !block._meta || block._meta.alloflowRequestId !== pending.requestId) continue;
      images[block._meta.alloflowImageIndex] = { mimeType: block.mimeType || '', data: String(block.data || '') };
    }
  };
  take(firstContent);
  for (let i = 0; i < images.length; i++) {
    if (images[i]) continue;
    const one = await client.call('remediation_agent_requests', { run_id: runId, request_id: pending.requestId, image_index: i, include_images: true });
    take(one.content);
    if (!images[i]) throw new Error('Image ' + i + ' of request ' + pending.requestId + ' could not be fetched');
  }
  return { prompt, images };
}

/**
 * Runs one document. mode: 'replay' stops at the first request the recording cannot answer;
 * 'record' asks an answerer through <work>/outbox and <work>/inbox and extends the recording.
 */
async function runDocument({ doc, mode, workDir, serverPath = DEFAULT_SERVER, corpusDir = CORPUS_DIR, root = ROOT, allowImageDrift = false, pruneUnused = false, answeredBy = null, pollMs = 1500, answerTimeoutMs = 0, inboxSettleMs = 1000, onEvent = () => {} }) {
  const paths = docPaths(doc, corpusDir, root);
  for (const dir of ['outbox', 'inbox', 'answered', 'output', 'state']) fs.mkdirSync(path.join(workDir, dir), { recursive: true });
  const log = (line) => { try { fs.appendFileSync(path.join(workDir, 'replay.log'), new Date().toISOString() + ' ' + line + NL); } catch (_) {} onEvent(line); };
  const rows = loadCassette(paths.cassette);
  const matcher = createMatcher(rows, { allowImageDrift });
  const client = connect(serverPath, workDir, log);
  const report = { id: doc.id, mode, status: null, answered: 0, replayed: 0, imageDrift: 0, recorded: 0, miss: null, unusedAnswers: 0, requests: [] };
  try {
    await client.initialize();
    const started = await client.call('pdf_remediate_agent_start', Object.assign({ file_path: paths.source, output_dir: path.join(workDir, 'output'), max_run_minutes: 170, validate_ua: true }, doc.options || {}));
    const runId = started.data.runId || started.data.run_id;
    if (!runId) throw new Error('The connector did not return a run id: ' + JSON.stringify(started.data).slice(0, 400));
    log('started run ' + runId + ' (' + rows.length + ' recorded answer(s))');
    const handled = new Map(); // requestId -> { seq, key, kt, waiting }
    let seq = 0, final = null;
    while (!final) {
      const polled = await client.call('remediation_agent_requests', { run_id: runId, wait_seconds: 5, include_images: true });
      const view = polled.data;
      const replies = [];
      for (const pending of view.pendingRequests || []) {
        let state = handled.get(pending.requestId);
        if (!state) {
          const request = await readRequest(client, runId, pending, polled.content);
          state = { seq: ++seq, kind: pending.kind, key: requestKey(pending.kind, request.prompt, request.images), kt: textKey(pending.kind, request.prompt, request.images.length), waiting: false };
          handled.set(pending.requestId, state);
          const found = matcher.match(state.key, state.kt);
          const entry = { seq: state.seq, kind: pending.kind, promptChars: request.prompt.length, images: request.images.length, first: firstLine(request.prompt).slice(0, 160), how: found.how };
          report.requests.push(entry);
          if (found.row) {
            if (found.how === 'image-drift') report.imageDrift++; else report.replayed++;
            replies.push({ request_id: pending.requestId, text: found.row.t });
            log('request ' + state.seq + ' (' + pending.kind + ') answered from the recording' + (found.how === 'image-drift' ? ' (same prompt, different page images)' : ''));
          } else if (mode === 'replay') {
            report.miss = Object.assign({}, entry, { key: state.key, recordedAtSameStep: rows[state.seq - 1] ? { kind: rows[state.seq - 1].kind, promptChars: rows[state.seq - 1].promptChars, first: rows[state.seq - 1].first } : null });
            fs.writeFileSync(path.join(workDir, 'miss-prompt.txt'), request.prompt);
            log('MISS at request ' + state.seq + ' (' + found.how + '): ' + entry.first);
            try { await client.call('remediation_agent_cancel', { run_id: runId }); } catch (_) {}
            report.status = 'miss';
            report.unusedAnswers = matcher.unused().length;
            return report;
          } else {
            const dir = path.join(workDir, 'outbox', String(state.seq));
            fs.mkdirSync(dir, { recursive: true });
            request.images.forEach((image, index) => fs.writeFileSync(path.join(dir, 'image-' + index + '.' + extOf(image.mimeType)), Buffer.from(image.data, 'base64')));
            fs.writeFileSync(path.join(dir, 'prompt.txt'), request.prompt);
            fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(Object.assign({ requestId: pending.requestId, publishedAt: new Date().toISOString() }, entry), null, 2));
            state.waiting = true; state.publishedAt = Date.now();
            state.row = { k: state.key, kt: state.kt, seq: state.seq, kind: pending.kind, promptChars: request.prompt.length, promptSha256: sha256(request.prompt), images: request.images.map((image) => sha256(Buffer.from(image.data, 'base64'))), first: entry.first };
            log('request ' + state.seq + ' (' + pending.kind + ') is not recorded: waiting for inbox/' + state.seq + '.txt');
          }
        }
        if (state.waiting) {
          const inbox = path.join(workDir, 'inbox', state.seq + '.txt');
          // Wait until the answer file has been still for a moment: it may be mid-write.
          if (fs.existsSync(inbox) && Date.now() - fs.statSync(inbox).mtimeMs >= inboxSettleMs) {
            const text = fs.readFileSync(inbox, 'utf8');
            if (text.trim()) {
              appendCassette(paths.cassette, Object.assign({}, state.row, answeredBy ? { by: String(answeredBy).slice(0, 80) } : {}, { t: text }));
              fs.renameSync(inbox, path.join(workDir, 'answered', state.seq + '.txt'));
              state.waiting = false; report.recorded++;
              replies.push({ request_id: pending.requestId, text });
              log('request ' + state.seq + ' answered and recorded');
            }
          } else if (answerTimeoutMs && Date.now() - state.publishedAt > answerTimeoutMs) {
            throw new Error('No answer for request ' + state.seq + ' within ' + Math.round(answerTimeoutMs / 1000) + ' s');
          }
        }
      }
      if (replies.length) {
        await client.call('remediation_agent_respond_batch', { run_id: runId, wait_seconds: 0, responses: replies });
        report.answered += replies.length;
      }
      fs.writeFileSync(path.join(workDir, 'status.json'), JSON.stringify({ at: new Date().toISOString(), runId, status: view.status, answered: report.answered,
        waiting: [...handled.values()].filter((state) => state.waiting).map((state) => state.seq), note: view.note || null, error: view.error || null }, null, 2));
      if (TERMINAL.includes(view.status)) final = view;
      else if (!replies.length) await sleep(pollMs);
    }
    report.status = final.status;
    report.error = final.error || null;
    report.unusedAnswers = matcher.unused().length;
    // After a deliberate pipeline change, the answers the pipeline no longer asks for can be dropped.
    if (pruneUnused && final.status === 'completed' && report.unusedAnswers) {
      const stale = new Set(matcher.unused().map((row) => row.k + ':' + row.seq));
      const kept = loadCassette(paths.cassette).filter((row) => !stale.has(row.k + ':' + row.seq));
      const temporary = paths.cassette + '.' + process.pid + '.tmp';
      fs.writeFileSync(temporary, kept.map((row) => JSON.stringify(row) + NL).join(''));
      fs.renameSync(temporary, paths.cassette);
      report.prunedAnswers = stale.size;
      report.unusedAnswers = 0;
      log('dropped ' + stale.size + ' recorded answer(s) the pipeline no longer asks for');
    }
    report.outcome = final.status === 'completed' ? outcomeOf(final.result) : null;
    fs.writeFileSync(path.join(workDir, 'result.json'), JSON.stringify(final, null, 2));
    return report;
  } finally {
    await client.close();
  }
}

// ── Command line ─────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const out = { command: argv[0], id: null, flags: {} };
  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--work' || arg === '--server' || arg === '--answered-by') out.flags[arg.slice(2)] = argv[++i];
    else if (arg.startsWith('--')) out.flags[arg.slice(2)] = true;
    else if (!out.id) out.id = arg;
  }
  return out;
}
async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  if (args.command === 'check' || args.command === 'list') {
    const rows = checkCorpus();
    for (const row of rows) process.stdout.write([row.id.padEnd(28), String(row.shape || '').padEnd(14), (row.pages ? row.pages + ' p' : '').padEnd(6), row.recorded ? row.answers + ' answers' : 'not recorded', row.problems.length ? ' PROBLEM: ' + row.problems.join('; ') : ''].join(' ') + NL);
    return rows.some((row) => row.problems.length) ? 2 : 0;
  }
  if (args.command !== 'replay' && args.command !== 'record') {
    process.stderr.write('usage: remediation_replay.cjs check | list | replay <id> | record <id>  [--work <dir>] [--allow-image-drift] [--update-expected]' + NL);
    return 2;
  }
  const doc = loadManifest().documents.find((entry) => entry.id === args.id);
  if (!doc) { process.stderr.write('No document "' + args.id + '" in mcp-testing/replay/manifest.json' + NL); return 2; }
  const workDir = path.resolve(args.flags.work || path.join(os.tmpdir(), 'alloflow-replay', doc.id + '-' + Date.now()));
  fs.mkdirSync(workDir, { recursive: true });
  process.stderr.write('work folder: ' + workDir + NL);
  const report = await runDocument({ doc, mode: args.command, workDir, serverPath: args.flags.server ? path.resolve(args.flags.server) : DEFAULT_SERVER,
    allowImageDrift: !!args.flags['allow-image-drift'], pruneUnused: !!args.flags['prune-unused'], answeredBy: args.flags['answered-by'] || null, onEvent: (line) => process.stderr.write(line + NL) });
  const paths = docPaths(doc);
  if (report.outcome && (args.flags['update-expected'] || (args.command === 'record' && !fs.existsSync(paths.expected)))) {
    fs.mkdirSync(path.dirname(paths.expected), { recursive: true });
    fs.writeFileSync(paths.expected, JSON.stringify(report.outcome, null, 2) + NL);
    report.expectedWritten = true;
  }
  if (report.outcome && fs.existsSync(paths.expected)) report.differences = compareOutcome(JSON.parse(fs.readFileSync(paths.expected, 'utf8')), report.outcome);
  fs.writeFileSync(path.join(workDir, 'replay-result.json'), JSON.stringify(report, null, 2));
  process.stdout.write(JSON.stringify(Object.assign({}, report, { requests: undefined, requestCount: report.requests.length }), null, 2) + NL);
  if (report.status === 'miss') return 3;
  if (report.status !== 'completed') return 2;
  return report.differences && report.differences.length ? 1 : 0;
}

module.exports = { requestKey, textKey, firstLine, loadCassette, appendCassette, createMatcher, outcomeOf, compareOutcome, loadManifest, checkCorpus, docPaths, runDocument, parseArgs, main, CORPUS_DIR };

if (require.main === module) {
  main().then((code) => { process.exitCode = code; }).catch((error) => { process.stderr.write(String((error && error.stack) || error) + NL); process.exitCode = 2; });
}

'use strict';

/**
 * Node-side AI model transport (Gemini + pluggable AIProvider backends),
 * credential resolution/verification, retry/abort gating, and vision slice
 * window selection for the AlloFlow MCP driver.
 */

const fs = require('fs');
const path = require('path');

const DEFAULT_MODEL_RETRY_BUDGET = 6;
const MAX_MODEL_RETRY_BUDGET = 20;
const MAX_PROVIDER_RETRY_AFTER_MS = 10 * 60 * 1000;

const SLICE_CONTEXT_RE = /SLICE CONTEXT: This file contains ONLY pages (\d{1,5})\s*[–—-]\s*(\d{1,5}) of a larger (\d{1,5})-page document/;
const FOCUS_PAGES_RE = /Focus on pages (\d{1,5}) through (\d{1,5}) of the PDF/;

const RANGE_INLINE_PDF_MAX_BYTES = 15 * 1024 * 1024;
const WHOLE_INLINE_PDF_MAX_BYTES = 18 * 1024 * 1024;

const PROVIDER_BACKENDS = ['claude', 'openai', 'ollama', 'lmstudio', 'localai', 'custom'];
const PROVIDER_DEFAULT_MODELS = { claude: 'claude-sonnet-5' };
const PROVIDER_KEY_ENV = { claude: 'ANTHROPIC_API_KEY', openai: 'OPENAI_API_KEY' };

function geminiBase() {
  return process.env.ALLOFLOW_MCP_GEMINI_BASE || 'https://generativelanguage.googleapis.com/v1beta/models';
}

const MAX_PROVIDER_RESPONSE_BYTES = 16 * 1024 * 1024;
const MAX_PROVIDER_ERROR_BYTES = 256 * 1024;

async function readBoundedResponseText(res, maxBytes = MAX_PROVIDER_RESPONSE_BYTES) {
  if (!res) return '';
  const cl = res.headers && typeof res.headers.get === 'function' ? Number(res.headers.get('content-length') || 0) : 0;
  if (Number.isFinite(cl) && cl > maxBytes) {
    if (res.body && typeof res.body.cancel === 'function') { try { await res.body.cancel(); } catch (_) {} }
    throw Object.assign(new Error(`Provider response exceeded safety limit (${cl} > ${maxBytes} bytes).`), { code: 'RESPONSE_TOO_LARGE' });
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
        if (total > maxBytes) {
          try { await reader.cancel(); } catch (_) {}
          throw Object.assign(new Error(`Provider response exceeded safety limit (> ${maxBytes} bytes).`), { code: 'RESPONSE_TOO_LARGE' });
        }
        chunks.push(piece);
      }
    } finally {
      try { reader.releaseLock(); } catch (_) {}
    }
    return Buffer.concat(chunks, total).toString('utf8');
  }
  const text = typeof res.text === 'function' ? await res.text() : '';
  if (Buffer.byteLength(text, 'utf8') > maxBytes) {
    throw Object.assign(new Error(`Provider response exceeded safety limit (> ${maxBytes} bytes).`), { code: 'RESPONSE_TOO_LARGE' });
  }
  return text;
}

function readKeyFromEnvFile(p) {
  let text;
  try {
    const st = fs.lstatSync(p);
    if (st.isSymbolicLink() || !st.isFile() || st.size > 256 * 1024) return null;
    const fd = fs.openSync(p, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
    try {
      const fst = fs.fstatSync(fd);
      if (!fst.isFile() || fst.size > 256 * 1024) return null;
      text = fs.readFileSync(fd, 'utf8');
    } finally {
      fs.closeSync(fd);
    }
  } catch (_) { return null; }
  for (const name of ['GEMINI_API_KEY', 'REACT_APP_GEMINI_API_KEY']) {
    const m = text.match(new RegExp('^\\s*(?:export\\s+)?' + name + '\\s*=\\s*(["\']?)([^"\'\\r\\n]+)\\1\\s*$', 'm'));
    if (m && m[2] && m[2].trim() && !/YOUR|CHANGE|PLACEHOLDER|XXXX/i.test(m[2])) return m[2].trim();
  }
  return null;
}

function _cleanMcpEnvVal(v) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s || /^\$\{user_config\.[^}]+\}$/.test(s)) return '';
  return s;
}

function retryDelayMs(value) {
  if (typeof value === 'string') {
    const match = /^(\d+)(?:\.(\d{1,9}))?s$/.exec(value.trim());
    if (!match) return null;
    const fraction = (match[2] || '').padEnd(9, '0');
    const milliseconds = Number(match[1]) * 1000 + Math.ceil(Number(fraction || 0) / 1e6);
    return Number.isSafeInteger(milliseconds) ? milliseconds : null;
  }
  if (!value || typeof value !== 'object') return null;
  const seconds = Number(value.seconds || 0);
  const nanos = Number(value.nanos || 0);
  if (!Number.isFinite(seconds) || !Number.isFinite(nanos) || seconds < 0 || nanos < 0) return null;
  const milliseconds = seconds * 1000 + Math.ceil(nanos / 1e6);
  return Number.isSafeInteger(milliseconds) ? milliseconds : null;
}

function providerRetryAfterMs(headers, bodyText, now = Date.now()) {
  const candidates = [];
  const header = headers && typeof headers.get === 'function' ? headers.get('retry-after') : null;
  if (typeof header === 'string' && /^\d+$/.test(header.trim())) {
    candidates.push(Number(header.trim()) * 1000);
  } else if (typeof header === 'string' && header.trim()) {
    const date = Date.parse(header);
    if (Number.isFinite(date)) candidates.push(Math.max(0, date - now));
  }
  try {
    const body = JSON.parse(String(bodyText || ''), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    const details = body && body.error && Array.isArray(body.error.details) ? body.error.details : [];
    for (const detail of details) {
      if (!detail || typeof detail !== 'object' || !/google\.rpc\.RetryInfo$/.test(String(detail['@type'] || detail.type || ''))) continue;
      const parsed = retryDelayMs(detail.retryDelay);
      if (parsed !== null) candidates.push(parsed);
    }
  } catch (_) {}
  const finite = candidates.filter((value) => Number.isFinite(value) && value >= 0);
  if (!finite.length) return null;
  return Math.min(MAX_PROVIDER_RETRY_AFTER_MS, Math.max(0, Math.ceil(Math.max(...finite))));
}

function classifyHttpFailure(status, bodyText, headers) {
  const raw = 'HTTP ' + status + ': ' + String(bodyText || '').slice(0, 2000);
  const billingExhausted = /insufficient_quota|billing_hard_limit_reached|credit balance is too low|exceeded your current quota/i.test(bodyText || '');
  if (billingExhausted || status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(bodyText || '')) {
    const perDay = billingExhausted || /per\s*day|daily|PerDay/i.test(bodyText || '');
    const retryAfterMs = billingExhausted ? null : providerRetryAfterMs(headers, bodyText);
    return {
      message: 'API_QUOTA_EXHAUSTED', originalMessage: raw,
      isQuota: true, code: perDay ? 'model_quota_exhausted' : 'model_throttled',
      retryAfterMs,
      classification: { kind: 'quota', perMinute: !perDay, perDay },
    };
  }
  if (status === 401 || status === 403 || /API key not valid|API_KEY_INVALID|PERMISSION_DENIED/i.test(bodyText || '')) {
    return { message: 'API_AUTH_FAILED', originalMessage: raw, isAuth: true, classification: { kind: 'auth' } };
  }
  if (status === 404 || /is not found for API version/i.test(bodyText || '')) {
    return { message: 'API_MODEL_NOT_FOUND', originalMessage: raw, isConfig: true, classification: { kind: 'config' } };
  }
  return { message: raw, originalMessage: raw, classification: { kind: 'transient' } };
}

function abortEnvelope() {
  return {
    message: 'Gemini request aborted',
    code: 'request_aborted',
    isAbort: true,
    classification: { kind: 'abort' },
  };
}

function abortableDelay(ms, signal) {
  if (!(ms > 0)) return Promise.resolve();
  if (signal && signal.aborted) return Promise.reject(signal.reason || new Error('aborted'));
  return new Promise((resolve, reject) => {
    let settled = false;
    let timer = null;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      signal?.removeEventListener?.('abort', onAbort);
      if (error) reject(error); else resolve();
    };
    const onAbort = () => finish(signal.reason || new Error('aborted'));
    timer = setTimeout(() => finish(), ms);
    timer.unref?.();
    signal?.addEventListener?.('abort', onAbort, { once: true });
  });
}

function abortablePromise(value, signal, onLateResolve) {
  const pending = Promise.resolve(value);
  if (!signal) return pending;
  const abortError = () => signal.reason || new Error('aborted');
  const cleanupLateResult = (result) => {
    if (typeof onLateResolve !== 'function') return;
    try { Promise.resolve(onLateResolve(result)).catch(() => {}); } catch (_) {}
  };
  if (signal.aborted) {
    pending.then(cleanupLateResult, () => {});
    return Promise.reject(abortError());
  }
  return new Promise((resolve, reject) => {
    let settled = false;
    const onAbort = () => {
      if (settled) return;
      settled = true;
      signal.removeEventListener('abort', onAbort);
      reject(abortError());
    };
    signal.addEventListener('abort', onAbort, { once: true });
    pending.then(
      (result) => {
        if (settled) {
          cleanupLateResult(result);
          return;
        }
        settled = true;
        signal.removeEventListener('abort', onAbort);
        resolve(result);
      },
      (error) => {
        if (settled) return;
        settled = true;
        signal.removeEventListener('abort', onAbort);
        reject(error);
      },
    );
  });
}

function modelRetryBudget(value) {
  const configured = Number(value);
  if (Number.isInteger(configured) && configured >= 0) return Math.min(MAX_MODEL_RETRY_BUDGET, configured);
  const fromEnv = Number(process.env.ALLOFLOW_MCP_MODEL_RETRY_BUDGET);
  if (Number.isInteger(fromEnv) && fromEnv >= 0) return Math.min(MAX_MODEL_RETRY_BUDGET, fromEnv);
  return DEFAULT_MODEL_RETRY_BUDGET;
}

async function withTransportGate(state, signal, operation) {
  if (!state) return operation();
  const previous = Promise.resolve(state.gateTail).catch(() => {});
  let release;
  const slot = new Promise((resolve) => { release = resolve; });
  state.gateTail = previous.then(() => slot);
  try {
    await abortablePromise(previous, signal);
    return await operation();
  } finally {
    release();
  }
}

function buildGeminiGenerationConfig(genOpts) {
  const opts = genOpts && typeof genOpts === 'object' ? genOpts : {};
  const cfg = {};
  if (opts.jsonMode === true) cfg.responseMimeType = 'application/json';
  if (opts.temperature !== undefined && opts.temperature !== null && opts.temperature !== '' && typeof opts.temperature !== 'boolean' && Number.isFinite(Number(opts.temperature))) {
    cfg.temperature = Number(opts.temperature);
  }
  if (opts.maxOutputTokens !== undefined && opts.maxOutputTokens !== null && opts.maxOutputTokens !== '' && typeof opts.maxOutputTokens !== 'boolean' && Number.isFinite(Number(opts.maxOutputTokens)) && Number(opts.maxOutputTokens) > 0) {
    cfg.maxOutputTokens = Math.min(65536, Math.max(1, Math.trunc(Number(opts.maxOutputTokens))));
  }
  const hasOptSeed = opts.seed !== undefined && opts.seed !== null && opts.seed !== '' && typeof opts.seed !== 'boolean';
  const explicitSeed = hasOptSeed ? Number(opts.seed)
    : (process.env.ALLOFLOW_MCP_GEMINI_SEED !== undefined && process.env.ALLOFLOW_MCP_GEMINI_SEED !== ''
      ? Number(process.env.ALLOFLOW_MCP_GEMINI_SEED) : NaN);
  if (Number.isSafeInteger(explicitSeed)) cfg.seed = explicitSeed;
  return Object.keys(cfg).length ? cfg : null;
}

async function geminiGenerateLocked({ apiKey, model, parts, log, signal, transportState, baseUrl, generationConfig }) {
  const url = (baseUrl || geminiBase()) + '/' + model + ':generateContent';
  const state = transportState || null;
  if (signal && signal.aborted) return { ok: false, error: abortEnvelope() };
  if (state && state.throttled) {
    if (state.retryBudgetRemaining <= 0) {
      return {
        ok: false,
        error: {
          message: 'API_QUOTA_EXHAUSTED',
          code: 'model_throttled',
          isQuota: true,
          retryAfterMs: state.retryAfterMs,
          retryBudgetExhausted: true,
          classification: { kind: 'quota', perMinute: true, perDay: false },
        },
      };
    }
    state.retryBudgetRemaining -= 1;
    try {
      await abortableDelay(Math.max(0, state.notBeforeAt - Date.now()), signal);
    } catch (_) {
      return { ok: false, error: abortEnvelope() };
    }
  }
  const payload = { contents: [{ parts }] };
  const resolvedGenCfg = buildGeminiGenerationConfig(generationConfig);
  if (resolvedGenCfg) payload.generationConfig = resolvedGenCfg;
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(payload),
      redirect: 'error',
      credentials: 'omit',
      signal,
    });
  } catch (e) {
    if (signal && signal.aborted) return { ok: false, error: abortEnvelope() };
    return { ok: false, error: { message: 'Network error calling Gemini: ' + (e && e.message ? e.message : 'fetch failed'), classification: { kind: 'transient' } } };
  }
  let bodyText = '';
  try {
    bodyText = await readBoundedResponseText(res, res.ok ? MAX_PROVIDER_RESPONSE_BYTES : MAX_PROVIDER_ERROR_BYTES);
  } catch (e) {
    if (signal && signal.aborted) return { ok: false, error: abortEnvelope() };
    if (e && e.code === 'RESPONSE_TOO_LARGE') {
      return { ok: false, error: { message: e.message, code: 'response_too_large', classification: { kind: 'transient' } } };
    }
    bodyText = '';
  }
  if (signal && signal.aborted) return { ok: false, error: abortEnvelope() };
  if (!res.ok) {
    const safeErrBody = (apiKey ? bodyText.split(apiKey).join('[REDACTED_KEY]') : bodyText)
      .replace(/\bAIza[A-Za-z0-9_-]{20,}\b/g, '[REDACTED_KEY]');
    const error = classifyHttpFailure(res.status, safeErrBody, res.headers);
    if (state && error.code === 'model_throttled') {
      const delay = Number.isFinite(error.retryAfterMs) ? error.retryAfterMs : 2500;
      state.throttled = true;
      state.retryAfterMs = delay;
      state.notBeforeAt = Math.max(state.notBeforeAt, Date.now() + delay);
      error.retryBudgetExhausted = state.retryBudgetRemaining <= 0;
    }
    return { ok: false, error };
  }
  if (state) {
    state.throttled = false;
    state.retryAfterMs = null;
    state.notBeforeAt = 0;
  }
  let body;
  try { body = JSON.parse(bodyText, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { return { ok: true, text: '', model, bodyBytes: Buffer.byteLength(bodyText, 'utf8') }; }
  const cand = body && body.candidates && body.candidates[0];
  const finishReason = (cand && typeof cand.finishReason === 'string') ? cand.finishReason : null;
  if (finishReason === 'RECITATION') {
    return { ok: false, error: { message: 'RECITATION: content filter refused this content', originalMessage: 'finishReason=RECITATION', classification: { kind: 'content' } } };
  }
  if (finishReason === 'SAFETY' || finishReason === 'PROHIBITED_CONTENT' || finishReason === 'SPII' || finishReason === 'BLOCKLIST') {
    return {
      ok: false,
      error: {
        message: finishReason + ': content filter refused this content',
        originalMessage: 'finishReason=' + finishReason,
        classification: { kind: 'content' },
      },
    };
  }
  const text = ((cand && cand.content && cand.content.parts) || [])
    .map((p) => (p && typeof p.text === 'string') ? p.text : '')
    .join('');
  const truncated = finishReason === 'MAX_TOKENS';
  if (truncated) {
    if (!text.trim()) {
      return {
        ok: false,
        error: {
          message: 'MAX_TOKENS: Gemini returned an empty truncated body',
          code: 'model_truncated',
          originalMessage: 'finishReason=MAX_TOKENS',
          classification: { kind: 'truncation' },
        },
      };
    }
    if (log) log('WARNING: Gemini response truncated at MAX_TOKENS (' + text.length + ' chars; output may be incomplete)');
  }
  if (!text && log) log('Gemini returned an empty body (finishReason=' + (finishReason || 'none') + ')');
  const usage = body && body.usageMetadata;
  return {
    ok: true,
    text,
    model,
    modelVersion: (body && typeof body.modelVersion === 'string') ? body.modelVersion : model,
    finishReason,
    truncated,
    bodyBytes: Buffer.byteLength(bodyText, 'utf8'),
    candidateCount: Array.isArray(body && body.candidates) ? body.candidates.length : 0,
    promptTokens: usage && Number.isFinite(Number(usage.promptTokenCount)) ? Number(usage.promptTokenCount) : null,
    outputTokens: usage && Number.isFinite(Number(usage.candidatesTokenCount)) ? Number(usage.candidatesTokenCount) : null,
    totalTokens: usage && Number.isFinite(Number(usage.totalTokenCount)) ? Number(usage.totalTokenCount) : null,
  };
}

async function geminiGenerate(options) {
  const state = options && options.transportState;
  try {
    return await withTransportGate(
      state,
      options && options.signal,
      () => geminiGenerateLocked(options),
    );
  } catch (error) {
    if (options && options.signal && options.signal.aborted) {
      return { ok: false, error: abortEnvelope() };
    }
    throw error;
  }
}

function visionPageWindow(prompt) {
  const text = String(prompt || '');
  const slice = text.match(SLICE_CONTEXT_RE);
  if (slice) return { mode: 'slice', first: Number(slice[1]), last: Number(slice[2]), totalPages: Number(slice[3]) };
  const focus = text.match(FOCUS_PAGES_RE);
  if (focus) return { mode: 'focus', first: Number(focus[1]), last: Number(focus[2]), totalPages: null };
  return null;
}

function rangeRunNeedsImageMode({ visionMode, modelBridge, fileName, pageRange, base64Length }) {
  if (visionMode === 'images' || modelBridge || !/\.pdf$/i.test(String(fileName || ''))) return false;
  if (!Array.isArray(pageRange) || pageRange.length !== 2) return false;
  return Math.floor((Number(base64Length) || 0) * 3 / 4) > RANGE_INLINE_PDF_MAX_BYTES;
}

function oversizedPdfNeedsImageMode({ visionMode, modelBridge, fileName, pageRange, base64Length }) {
  if (visionMode === 'images' || modelBridge || !/\.pdf$/i.test(String(fileName || ''))) return false;
  if (Array.isArray(pageRange) && pageRange.length === 2) return false;
  return Math.floor((Number(base64Length) || 0) * 3 / 4) > WHOLE_INLINE_PDF_MAX_BYTES;
}

function resolveModelTransportConfig(env) {
  const source = env || process.env;
  const backend = String(source.ALLOFLOW_MCP_MODEL_BACKEND || 'gemini').trim().toLowerCase();
  if (!backend || backend === 'gemini') return { backend: 'gemini' };
  if (PROVIDER_BACKENDS.indexOf(backend) === -1) {
    throw new Error('ALLOFLOW_MCP_MODEL_BACKEND must be one of gemini, ' + PROVIDER_BACKENDS.join(', ') + ' (got "' + backend + '").');
  }
  let key = _cleanMcpEnvVal(source.ALLOFLOW_MCP_MODEL_KEY);
  let keySource = key ? 'env:ALLOFLOW_MCP_MODEL_KEY' : 'none';
  const providerEnv = PROVIDER_KEY_ENV[backend];
  const providerVal = providerEnv ? _cleanMcpEnvVal(source[providerEnv]) : '';
  if (!key && providerVal) {
    key = providerVal;
    keySource = 'env:' + providerEnv;
  }
  const cloud = backend === 'claude' || backend === 'openai';
  if (cloud && !key) {
    throw new Error('ALLOFLOW_MCP_MODEL_BACKEND=' + backend + ' needs a key: set ALLOFLOW_MCP_MODEL_KEY' + (providerEnv ? ' (or ' + providerEnv + ')' : '') + '.');
  }
  const model = _cleanMcpEnvVal(source.ALLOFLOW_MCP_MODEL_NAME) || String(PROVIDER_DEFAULT_MODELS[backend] || '').trim();
  if (!model) {
    throw new Error('ALLOFLOW_MCP_MODEL_BACKEND=' + backend + ' needs ALLOFLOW_MCP_MODEL_NAME (the model tag the server should run).');
  }
  const visionModel = _cleanMcpEnvVal(source.ALLOFLOW_MCP_VISION_MODEL) || model;
  const baseUrl = _cleanMcpEnvVal(source.ALLOFLOW_MCP_MODEL_BASE) || null;
  return { backend, key, keySource, model, visionModel, baseUrl, cloud };
}

function providerImagesFromParts(parts) {
  return (Array.isArray(parts) ? parts : []).map((part) => {
    const inline = part && (part.inline_data || part.inlineData);
    if (!inline || !inline.data) return null;
    return { data: String(inline.data), mimeType: String(inline.mime_type || inline.mimeType || 'image/png') };
  }).filter(Boolean);
}

function createDriverProviderTransport({ assetsRoot, repoRoot, defaultLog, pageImageMime = 'image/jpeg', fallbackModel }) {
  const ASSETS_ROOT = assetsRoot;
  const REPO_ROOT = repoRoot || path.resolve(__dirname, '..', '..');
  const FALLBACK_MODEL = fallbackModel !== undefined ? fallbackModel : (process.env.ALLOFLOW_MCP_GEMINI_FALLBACK_MODEL || 'gemini-2.5-flash-lite');
  const logFn = typeof defaultLog === 'function' ? defaultLog : ((msg) => process.stderr.write('[alloflow-remediation] ' + msg + '\n'));

  function resolveGeminiApiKey() {
    const envKey = _cleanMcpEnvVal(process.env.GEMINI_API_KEY);
    if (envKey) return { key: envKey, source: 'env:GEMINI_API_KEY' };
    if (process.env.ALLOFLOW_MCP_NO_KEY_FILES === '1') return { key: null, source: 'none' };
    const candidates = [];
    if (process.env.ALLOFLOW_MCP_ENV_PATH) candidates.push(path.resolve(process.env.ALLOFLOW_MCP_ENV_PATH));
    candidates.push(path.join(REPO_ROOT, 'desktop/web-app', '.env.maintainer-demo'));
    for (const p of candidates) {
      const key = readKeyFromEnvFile(p);
      if (key) return { key, source: 'file:' + path.basename(p) };
    }
    return { key: null, source: 'none' };
  }

  async function geminiCallWithFallback(opts) {
    const first = await geminiGenerate(opts);
    if (!first.ok && first.error && first.error.isConfig && FALLBACK_MODEL && FALLBACK_MODEL !== opts.model) {
      if (opts.log) opts.log('model ' + opts.model + ' unavailable — retrying on fallback ' + FALLBACK_MODEL);
      const fb = await geminiGenerate(Object.assign({}, opts, { model: FALLBACK_MODEL }));
      if (fb && fb.ok) fb.fallbackUsed = true;
      return fb;
    }
    return first;
  }

  function selectVisionParts({ prompt, base64Data, mimeType, pageImages, renderReport }) {
    const mime = mimeType || 'application/pdf';
    const text = String(prompt || '');
    const rawParts = [{ text }, { inline_data: { mime_type: mime, data: String(base64Data || '') } }];
    if (!(pageImages && pageImages.length && mime === 'application/pdf')) {
      return { parts: rawParts, prompt: text, selection: { mode: 'passthrough', pages: [] } };
    }
    const pageNumbers = renderReport && Array.isArray(renderReport.pageNumbers) && renderReport.pageNumbers.length === pageImages.length
      ? renderReport.pageNumbers.map((n) => Number(n))
      : pageImages.map((_, i) => i + 1);
    const win = visionPageWindow(text);
    let chosen = pageImages.map((data, i) => ({ data, page: pageNumbers[i] }));
    let mode = 'all';
    if (win) {
      const inWindow = chosen.filter((entry) => entry.page >= win.first && entry.page <= win.last);
      if (!inWindow.length) {
        return { parts: rawParts, prompt: text, selection: { mode: 'raw-fallback', pages: [], window: win } };
      }
      chosen = inWindow;
      mode = win.mode;
    }
    const note = '\nAttached images correspond, in order, to source PDF pages: ' + chosen.map((entry) => entry.page).join(', ') + '.';
    const parts = [{ text: text + note }].concat(chosen.map((entry) => ({ inline_data: { mime_type: pageImageMime, data: entry.data } })));
    return { parts, prompt: text + note, selection: { mode, pages: chosen.map((entry) => entry.page), window: win || null } };
  }

  let _providerModule = null;
  function loadProviderModule() {
    if (_providerModule) return _providerModule;
    const candidates = [path.join(ASSETS_ROOT, 'ai_backend_module.js'), path.join(REPO_ROOT, 'ai_backend_module.js')];
    const file = candidates.find((candidate) => fs.existsSync(candidate));
    if (!file) throw new Error('ai_backend_module.js not found (looked in ' + candidates.join(', ') + ').');
    const loaded = require(file);
    if (!loaded || typeof loaded.AIProvider !== 'function') throw new Error('ai_backend_module.js did not export AIProvider.');
    _providerModule = loaded;
    return loaded;
  }

  function createProviderTransport(config, options) {
    const opts = options || {};
    const log = typeof opts.log === 'function' ? opts.log : logFn;
    const fetchImpl = typeof opts.fetch === 'function' ? opts.fetch : fetch;
    const { AIProvider } = loadProviderModule();
    const scrubSecretText = (text, key) => {
      let out = String(text == null ? '' : text);
      if (key) out = out.split(String(key)).join('[REDACTED_KEY]');
      return out
        .replace(/\bsk-(?:ant-)?[A-Za-z0-9_-]{16,}\b/g, '[REDACTED_KEY]')
        .replace(/\bAIza[A-Za-z0-9_-]{20,}\b/g, '[REDACTED_KEY]');
    };
    const fetchWithRetry = async (url, init) => {
      const reqInit = Object.assign({}, init || {}, { redirect: 'error', credentials: 'omit' });
      const res = await fetchImpl(url, reqInit);
      if (!res || !res.ok) {
        const rawBodyText = res ? await readBoundedResponseText(res, MAX_PROVIDER_ERROR_BYTES).catch(() => '') : '';
        const bodyText = scrubSecretText(rawBodyText, config.key);
        throw Object.assign(new Error('HTTP ' + (res ? res.status : 0)), { httpStatus: res ? res.status : 0, bodyText, headers: res ? res.headers : null });
      }
      return res;
    };
    const providerConfig = {
      backend: config.backend,
      apiKey: config.key || '',
      models: { default: config.model, vision: config.visionModel || config.model },
      fetchWithRetry,
      debugLog: () => {},
      warnLog: (...args) => log(args.map((value) => String(value)).join(' ')),
    };
    if (config.baseUrl) {
      let parsedBaseUrl;
      try { parsedBaseUrl = new URL(String(config.baseUrl)); } catch (_) { parsedBaseUrl = null; }
      if (!parsedBaseUrl || !/^https?:$/i.test(parsedBaseUrl.protocol)) {
        throw new Error('Invalid AI provider baseUrl "' + String(config.baseUrl) + '" — expected an http:// or https:// URL.');
      }
      if (parsedBaseUrl.protocol === 'http:') {
        const host = String(parsedBaseUrl.hostname || '').toLowerCase();
        const isLoopback = host === '127.0.0.1' || host === 'localhost' || host === '::1' || host === '[::1]';
        const isPrivateLanOrLocal = !config.key && (
          /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)
          || /^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)
          || /^172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(host)
          || host.endsWith('.local')
        );
        const allowInsecure = config.allowInsecureHttp === true || process.env.ALLOFLOW_MCP_ALLOW_INSECURE_HTTP === '1';
        if (!isLoopback && !isPrivateLanOrLocal && !allowInsecure) {
          throw new Error('Refusing cleartext http:// AI provider baseUrl for remote host "' + host + '" — use https:// (or set ALLOFLOW_MCP_ALLOW_INSECURE_HTTP=1 explicitly).');
        }
        providerConfig.allowHttp = true;
      }
      providerConfig.baseUrl = parsedBaseUrl.toString();
    }
    const ai = new AIProvider(providerConfig);
    const visionModel = config.visionModel || config.model;
    const label = config.backend + ' / ' + config.model + (visionModel !== config.model ? ' (vision: ' + visionModel + ')' : '');

    async function call(request) {
      const { kind, prompt, parts, signal, generationConfig } = request;
      const state = request.transportState || null;
      if (signal && signal.aborted) return { ok: false, error: abortEnvelope() };
      const inlineParts = providerImagesFromParts(parts);
      const nonImageMedia = inlineParts.find((p) => /^(?:audio|video)\//i.test(p.mimeType)
        || (config.backend !== 'claude' && /^application\/pdf$/i.test(p.mimeType)));
      if (nonImageMedia) {
        return {
          ok: false,
          error: {
            message: 'Media modality "' + nonImageMedia.mimeType + '" is not supported on non-Gemini backend "' + config.backend + '". Use Gemini or an external transcription tool.',
            code: 'unsupported_modality',
            classification: { kind: 'config' },
          },
        };
      }
      const genCfg = generationConfig && typeof generationConfig === 'object' ? generationConfig : null;
      const wantJson = Boolean(genCfg && (genCfg.jsonMode === true || genCfg.json === true || /^application\/json/i.test(String(genCfg.responseMimeType || ''))));
      const temperature = genCfg && typeof genCfg.temperature === 'number' && Number.isFinite(genCfg.temperature) ? genCfg.temperature : null;
      const rawMaxTokens = genCfg ? Number(genCfg.maxOutputTokens !== undefined ? genCfg.maxOutputTokens : genCfg.maxTokens) : NaN;
      const maxTokens = Number.isFinite(rawMaxTokens) && rawMaxTokens > 0 ? Math.max(1, Math.min(65536, Math.floor(rawMaxTokens))) : null;
      try {
        return await withTransportGate(state, signal, async () => {
          if (state && state.throttled) {
            if (state.retryBudgetRemaining <= 0) {
              return {
                ok: false,
                error: {
                  message: 'API_QUOTA_EXHAUSTED', code: 'model_throttled', isQuota: true,
                  retryAfterMs: state.retryAfterMs, retryBudgetExhausted: true,
                  classification: { kind: 'quota', perMinute: true, perDay: false },
                },
              };
            }
            state.retryBudgetRemaining -= 1;
            try {
              await abortableDelay(Math.max(0, (state.notBeforeAt || 0) - Date.now()), signal);
            } catch (_) {
              return { ok: false, error: abortEnvelope() };
            }
          }
          try {
            const images = inlineParts;
            const providerCallOpts = Object.assign(
              { signal, json: wantJson },
              temperature !== null ? { temperature } : {},
              maxTokens !== null ? { maxTokens } : {},
            );
            const reply = images.length
              ? await ai.analyzeImages(String(prompt), images, providerCallOpts)
              : await ai.generateText(String(prompt), providerCallOpts);
            const text = typeof reply === 'string'
              ? reply
              : (reply && typeof reply.text === 'string'
                ? reply.text
                : (reply !== null && reply !== undefined && typeof reply === 'object' ? JSON.stringify(reply) : String(reply || '')));
            if (signal && signal.aborted) return { ok: false, error: abortEnvelope() };
            if (state) { state.throttled = false; state.retryAfterMs = null; state.notBeforeAt = 0; }
            if (!text) log(label + ' returned an empty reply (kind=' + kind + ')');
            return { ok: true, text };
          } catch (e) {
            if (signal && signal.aborted) return { ok: false, error: abortEnvelope() };
            if (e && e.httpStatus) {
              const error = classifyHttpFailure(e.httpStatus, e.bodyText, e.headers);
              if (state && error.code === 'model_throttled') {
                const delay = Number.isFinite(error.retryAfterMs) ? error.retryAfterMs : 2500;
                state.throttled = true;
                state.retryAfterMs = delay;
                state.notBeforeAt = Math.max(state.notBeforeAt || 0, Date.now() + delay);
                error.retryBudgetExhausted = state.retryBudgetRemaining <= 0;
              }
              return { ok: false, error };
            }
            return {
              ok: false,
              error: { message: 'Network error calling ' + config.backend + ': ' + scrubSecretText((e && e.message) || 'fetch failed', config.key), classification: { kind: 'transient' } },
            };
          }
        });
      } catch (gateErr) {
        if (signal && signal.aborted) return { ok: false, error: abortEnvelope() };
        throw gateErr;
      }
    }
    return { call, label, backend: config.backend, model: config.model, visionModel };
  }

  async function verifyGeminiApiKey({ timeoutMs = 15000 } = {}) {
    const info = resolveGeminiApiKey();
    if (!info.key) return { state: 'no-key', source: info.source, checked: false };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    timer.unref?.();
    const scrubKey = (text) => {
      let out = String(text == null ? '' : text);
      if (info.key) out = out.split(info.key).join('[REDACTED_KEY]');
      return out.replace(/\bAIza[A-Za-z0-9_-]{20,}\b/g, '[REDACTED_KEY]');
    };
    try {
      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1',
        { headers: { 'x-goog-api-key': info.key }, redirect: 'error', credentials: 'omit', signal: controller.signal },
      );
      const body = scrubKey(await readBoundedResponseText(response, MAX_PROVIDER_ERROR_BYTES).catch(() => ''));
      if (response.ok) return { state: 'valid', source: info.source, checked: true };
      const classified = classifyHttpFailure(response.status, body);
      if (classified.isQuota) {
        return {
          state: 'valid-but-quota-exhausted', source: info.source, checked: true,
          detail: 'The key is accepted but its quota is currently exhausted. Wait for the quota window to reset.',
        };
      }
      if (response.status >= 500 || (classified && classified.classification && classified.classification.kind === 'transient')) {
        return {
          state: 'unreachable', source: info.source, checked: false,
          detail: 'Gemini API returned a transient server error (HTTP ' + response.status + '); the key was not proven invalid. Retry shortly.',
        };
      }
      return {
        state: 'invalid', source: info.source, checked: true,
        detail: 'The API rejected this key (HTTP ' + response.status + '). It is revoked, mistyped, or lacks Generative Language API access.',
      };
    } catch (error) {
      return {
        state: 'unreachable', source: info.source, checked: false,
        detail: 'Could not reach the Gemini API to test the key: ' + scrubKey((error && error.message) || error).slice(0, 200),
      };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    DEFAULT_MODEL_RETRY_BUDGET,
    MAX_MODEL_RETRY_BUDGET,
    MAX_PROVIDER_RETRY_AFTER_MS,
    PROVIDER_BACKENDS,
    geminiBase,
    readKeyFromEnvFile,
    _cleanMcpEnvVal,
    resolveGeminiApiKey,
    verifyGeminiApiKey,
    retryDelayMs,
    providerRetryAfterMs,
    classifyHttpFailure,
    abortEnvelope,
    abortableDelay,
    abortablePromise,
    modelRetryBudget,
    withTransportGate,
    buildGeminiGenerationConfig,
    geminiGenerateLocked,
    geminiGenerate,
    geminiCallWithFallback,
    visionPageWindow,
    selectVisionParts,
    rangeRunNeedsImageMode,
    oversizedPdfNeedsImageMode,
    resolveModelTransportConfig,
    loadProviderModule,
    providerImagesFromParts,
    createProviderTransport,
  };
}

module.exports = {
  createDriverProviderTransport,
  PROVIDER_BACKENDS,
  DEFAULT_MODEL_RETRY_BUDGET,
  MAX_MODEL_RETRY_BUDGET,
  MAX_PROVIDER_RETRY_AFTER_MS,
  geminiBase,
  readKeyFromEnvFile,
  _cleanMcpEnvVal,
  retryDelayMs,
  providerRetryAfterMs,
  classifyHttpFailure,
  abortEnvelope,
  abortableDelay,
  abortablePromise,
  modelRetryBudget,
  withTransportGate,
  buildGeminiGenerationConfig,
  geminiGenerateLocked,
  geminiGenerate,
  visionPageWindow,
  rangeRunNeedsImageMode,
  oversizedPdfNeedsImageMode,
  resolveModelTransportConfig,
  providerImagesFromParts,
};

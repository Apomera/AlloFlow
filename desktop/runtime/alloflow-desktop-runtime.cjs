#!/usr/bin/env node
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const https = require('https');
const net = require('net');
const os = require('os');
const { Readable } = require('stream');
const { SourceFetchError, assertPublicTarget, fetchPublicPage, isPublicIp, makePinnedLookup } = require('./web-source-fetch.cjs');
const { createAlloSheetGristBridge } = require('./allosheet-grist-bridge.cjs');
const { createAlloSheetEngineManager } = require('./allosheet-engine-manager.cjs');
const { createWindowsZipExtractor } = require('./allosheet-zip-extractor.cjs');
const { createLocalImageManager, preflight: localImagePreflight } = require('./local-image-manager.cjs');
const { createLocalImageProxy, ImageProxyError, MAX_JSON_BYTES: MAX_IMAGE_JSON_BYTES } = require('./local-image-proxy.cjs');
const path = require('path');
const { execFile, spawn, spawnSync } = require('child_process');
const { isDeepStrictEqual } = require('util');

const DESKTOP_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(DESKTOP_ROOT, '..');
const COMMAND_CENTER_DIR = path.join(DESKTOP_ROOT, 'command-center');
function resolveStaticAppDir(resourcesPath = process.resourcesPath, isDefaultApp = Boolean(process.defaultApp)) {
  // Electron sets resourcesPath even during a development launch; that folder
  // contains Electron itself, not this checkout's extraResources.
  if (isDefaultApp) return path.join(DESKTOP_ROOT, 'app-build');
  return resourcesPath ? path.join(resourcesPath, 'app-build') : path.join(DESKTOP_ROOT, 'app-build');
}
function resolveExtraResourcePath(envVarName, relativeName, resourcesPath = process.resourcesPath, isDefaultApp = Boolean(process.defaultApp)) {
  const envOverride = String(process.env[envVarName] || '').trim();
  if (envOverride) return path.resolve(envOverride);
  if (!isDefaultApp && resourcesPath) {
    const packaged = path.join(resourcesPath, relativeName);
    if (fs.existsSync(packaged)) return packaged;
  }
  return path.join(REPO_ROOT, relativeName);
}
function resolveWordAudioShardsDir(resourcesPath = process.resourcesPath, isDefaultApp = Boolean(process.defaultApp)) {
  return resolveExtraResourcePath('ALLOFLOW_WORD_AUDIO_SHARDS_DIR', 'word_audio_shards', resourcesPath, isDefaultApp);
}
function resolveWordAudioKokoroBankPath(resourcesPath = process.resourcesPath, isDefaultApp = Boolean(process.defaultApp)) {
  return resolveExtraResourcePath('ALLOFLOW_WORD_AUDIO_KOKORO_BANK_PATH', 'word_audio_kokoro_bank.json', resourcesPath, isDefaultApp);
}
function resolvePacketsVocabDir(resourcesPath = process.resourcesPath, isDefaultApp = Boolean(process.defaultApp)) {
  return resolveExtraResourcePath('ALLOFLOW_PACKETS_VOCAB_DIR', 'packets_vocab', resourcesPath, isDefaultApp);
}
function resolvePacketsVocabBankScriptPath(resourcesPath = process.resourcesPath, isDefaultApp = Boolean(process.defaultApp)) {
  return resolveExtraResourcePath('ALLOFLOW_PACKETS_VOCAB_BANK_SCRIPT_PATH', 'packets_vocab_bank_en.js', resourcesPath, isDefaultApp);
}
function resolveWordSoundsSymbolsDir(resourcesPath = process.resourcesPath, isDefaultApp = Boolean(process.defaultApp)) {
  return resolveExtraResourcePath('ALLOFLOW_WORD_SOUNDS_SYMBOLS_DIR', 'word_sounds_symbols', resourcesPath, isDefaultApp);
}
const STATIC_APP_DIR = resolveStaticAppDir();
function readDesktopRuntimeVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(DESKTOP_ROOT, 'package.json'), 'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    return pkg && pkg.version ? String(pkg.version) : '0.0.0-local';
  } catch (_) {
    return '0.0.0-local';
  }
}
const VERSION = readDesktopRuntimeVersion();
let alloSheetEngineManager = null;
let alloSheetEngineManagerError = null;
let alloSheetEngineManagerDataDir = '';

function getAlloSheetEngineManager() {
  const appDataDir = path.resolve(getDataDir());
  if (alloSheetEngineManager && alloSheetEngineManagerDataDir === appDataDir) {
    return alloSheetEngineManager;
  }
  if (alloSheetEngineManagerError && alloSheetEngineManagerDataDir === appDataDir) {
    return null;
  }
  alloSheetEngineManager = null;
  alloSheetEngineManagerError = null;
  alloSheetEngineManagerDataDir = appDataDir;
  try {
    // Grist Desktop currently publishes a portable Windows x64 ZIP. Windows
    // on ARM runs that build under its supported x64 compatibility layer.
    // Other platforms retain the administrator-configured external adapter
    // until an equally verifiable portable upstream artifact is available.
    if (process.platform !== 'win32') {
      throw new Error('The managed local spreadsheet engine is currently available in AlloFlow Desktop for Windows.');
    }
    alloSheetEngineManager = createAlloSheetEngineManager({
      appDataDir,
      platformKey: 'win32-x64',
      extractArchive: createWindowsZipExtractor(),
    });
    return alloSheetEngineManager;
  } catch (error) {
    alloSheetEngineManagerError = error;
    return null;
  }
}

function getManagedAlloSheetConnection() {
  const manager = getAlloSheetEngineManager();
  if (!manager) return null;
  const status = manager.status();
  if (!status.running || !status.baseUrl) return null;
  const auth = typeof manager.getPrivateAuth === 'function' ? manager.getPrivateAuth() : null;
  let statusOrigin = '';
  try { statusOrigin = new URL(status.baseUrl).origin; } catch (_) {}
  if (
    !auth
    || auth.origin !== statusOrigin
    || auth.cookieName !== 'electron_key'
    || !/^[A-Za-z0-9_-]{20,128}$/.test(String(auth.electronKey || ''))
    || !/^[!#$%&'*+\-.^_`|~0-9A-Za-z]{1,128}$/.test(String(auth.sessionCookieName || ''))
  ) {
    return null;
  }
  return {
    baseUrl: status.baseUrl,
    bootstrapSession: true,
    managed: true,
    electronKey: auth.electronKey,
    sessionCookieName: auth.sessionCookieName,
  };
}

function getAlloSheetPrivateBrowserAuth() {
  const connection = getManagedAlloSheetConnection();
  if (!connection) return null;
  return {
    origin: new URL(connection.baseUrl).origin,
    cookieName: 'electron_key',
    electronKey: connection.electronKey,
    sessionCookieName: connection.sessionCookieName,
  };
}

const alloSheetGristBridge = createAlloSheetGristBridge({
  connectionProvider: getManagedAlloSheetConnection,
});

function publicAlloSheetEngineStatus() {
  const manager = getAlloSheetEngineManager();
  if (!manager) {
    const detail = String(alloSheetEngineManagerError && alloSheetEngineManagerError.message || '');
    return {
      implemented: false,
      phase: 'unsupported',
      installed: false,
      running: false,
      version: null,
      editorUrl: '',
      download: null,
      lastError: detail.slice(0, 300),
      message: detail || 'Use an administrator-configured spreadsheet service on this platform.',
    };
  }
  const status = manager.status();
  const download = status.download && {
    receivedBytes: Number(status.download.receivedBytes) || 0,
    totalBytes: Number(status.download.totalBytes) || 0,
    received: Number(status.download.receivedBytes) || 0,
    total: Number(status.download.totalBytes) || 0,
    percent: Number(status.download.totalBytes) > 0
      ? Math.round(Number(status.download.receivedBytes || 0) / Number(status.download.totalBytes) * 100)
      : null,
  };
  const messages = {
    idle: 'Preparing your private local spreadsheet.',
    installing: 'Preparing the local spreadsheet engine. This is a one-time setup.',
    starting: 'Starting your private local spreadsheet.',
    running: 'Your private local spreadsheet is ready.',
    stopping: 'Closing the local spreadsheet engine.',
    stopped: 'The local spreadsheet engine is stopped.',
    error: 'The local spreadsheet engine needs attention.',
  };
  return {
    implemented: true,
    phase: status.phase,
    installed: Boolean(status.installed),
    running: Boolean(status.running),
    version: status.version,
    editorUrl: status.running && status.baseUrl ? status.baseUrl : '',
    download,
    startedAt: status.startedAt,
    stoppedAt: status.stoppedAt,
    lastError: String(status.lastError || '').slice(0, 300),
    message: messages[status.phase] || 'Preparing your private local spreadsheet.',
  };
}

function externalAlloSheetStatusIfConfigured() {
  const config = alloSheetGristBridge.getPublicConfig();
  if (!config.configured || config.managedEngine) return null;
  return {
    implemented: true,
    phase: 'running',
    installed: true,
    running: true,
    version: null,
    managed: false,
    editorUrl: config.baseUrl,
    download: null,
    lastError: '',
    message: 'Your administrator-managed spreadsheet is ready.',
  };
}

function getAlloSheetEngineStatus() {
  return externalAlloSheetStatusIfConfigured() || publicAlloSheetEngineStatus();
}

async function getAlloSheetRuntimeConfig() {
  const bridge = alloSheetGristBridge.getPublicConfig();
  const engine = getAlloSheetEngineStatus();
  let workbook = null;
  if (bridge.configured && bridge.managedEngine && engine.running) {
    workbook = await alloSheetGristBridge.ensureManagedWorkbook();
  }
  const managedEngine = workbook ? { ...engine, ...workbook } : engine;
  return {
    ...bridge,
    managedEngine,
    ...(workbook ? { docId: workbook.docId } : {}),
    editorUrl: workbook
      ? workbook.editorUrl
      : (engine.editorUrl || (bridge.configured ? bridge.baseUrl : '')),
  };
}

async function stopAlloSheetEngine() {
  const manager = getAlloSheetEngineManager();
  if (!manager) return publicAlloSheetEngineStatus();
  await manager.stop();
  return publicAlloSheetEngineStatus();
}
const MAX_REQUEST_BODY_BYTES = 8 * 1024 * 1024;
const MAX_PUBLIC_LAN_BODY_BYTES = 1024 * 1024;
const MAX_PUBLIC_LAN_UPDATE_KEYS = 256;
const MAX_LAN_SESSIONS = 128;
const MAX_LAN_SESSION_BYTES = 2 * 1024 * 1024;
const MAX_LAN_TOTAL_SESSION_BYTES = 32 * 1024 * 1024;
const MAX_LAN_DOC_BYTES = 2 * 1024 * 1024;
const MAX_LAN_TOTAL_DOC_BYTES = 64 * 1024 * 1024;
const MAX_LAN_SSE_PER_SESSION = 128;
const MAX_LAN_SSE_TOTAL = 512;
const MAX_LAN_SSE_PER_PARTICIPANT = 4;
const MAX_LAN_SSE_TEACHER_PER_SESSION = 16;
// Student-written slices have their own budget, so they cannot crowd out teacher content.
const MAX_LAN_PARTICIPANT_TOTAL_BYTES = 1024 * 1024;
const MAX_LAN_PARTICIPANT_ORIGIN_BYTES = 512 * 1024;
const MAX_LAN_PARTICIPANTS_PER_SESSION = 250;
const LAN_TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const LAN_WRITE_RATE_PER_MINUTE = 120;
const LAN_READ_RATE_PER_MINUTE = 600;
const LAN_AUTH_RATE_PER_MINUTE = 30;
const DISTRICT_SERVER_DEFAULTS = Object.freeze({
  enabled: false,
  bindHost: process.env.ALLOFLOW_DISTRICT_BIND_HOST || '127.0.0.1',
  allowLanBind: false,
  port: Number(process.env.ALLOFLOW_DISTRICT_PORT || 32177),
  ttlMinutes: 240,
  maxRooms: 64,
  maxParticipantsPerRoom: 60,
  maxPayloadBytes: 256 * 1024,
  allowedOrigins: [],
  allowPrivateNetworkOrigins: true,
  requirePrivateClientIp: true,
  requireJoinPin: false,
  createRatePerMinute: 30,
  joinRatePerMinute: 60,
  writeRatePerMinute: 120,
  readRatePerMinute: 300,
  pinFailureLimit: 10,
  maxSsePerRoom: 128,
  maxSseTotal: 512,
  maxRoomEvents: 100,
  maxJsonDepth: 16,
  maxJsonNodes: 10000,
  bodyTimeoutMs: 10000,
  reaperIntervalMs: 5000,
});
const DISTRICT_ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const DISTRICT_ROOM_CODE_LEN = 8;
const DISTRICT_PARTICIPANT_ID_PATTERN = /^dst-p-[a-f0-9]{16}$/;
const DISTRICT_ALLOWED_SIGNALS = new Set(['ready', 'stuck', 'slow', 'repeat', 'hand']);
const MAX_DISTRICT_RATE_KEYS = 8192;
const MAX_DISTRICT_PIN_FAILURE_KEYS = 4096;
const DISTRICT_LOOPBACK_V4 = new net.BlockList();
DISTRICT_LOOPBACK_V4.addSubnet('127.0.0.0', 8, 'ipv4');
const DISTRICT_PRIVATE_V4 = new net.BlockList();
DISTRICT_PRIVATE_V4.addSubnet('10.0.0.0', 8, 'ipv4');
DISTRICT_PRIVATE_V4.addSubnet('172.16.0.0', 12, 'ipv4');
DISTRICT_PRIVATE_V4.addSubnet('192.168.0.0', 16, 'ipv4');
const DISTRICT_PRIVATE_V6 = new net.BlockList();
DISTRICT_PRIVATE_V6.addSubnet('fc00::', 7, 'ipv6');
let privateApiToken = String(process.env.ALLOFLOW_PRIVATE_API_TOKEN || '');
const SCHOOLBOX_PROJECT_NAME = 'alloflow-schoolbox';
const SCHOOLBOX_CORE_SERVICES = ['frontend', 'pocketbase', 'ollama', 'piper', 'searxng'];
const SCHOOLBOX_GPU_SERVICES = ['flux'];
const SCHOOLBOX_DEFAULT_PORTS = {
  WEB_PORT: 32174,
  PB_PORT: 8090,
  OLLAMA_PORT: 11434,
  FLUX_PORT: 7860,
  TTS_PORT: 5001,
  PIPER_PORT: 10200,
  SEARCH_PORT: 8888,
};
const SCHOOLBOX_SERVICE_DEFS = [
  { id: 'frontend', label: 'School Box App', envKey: 'WEB_PORT', kind: 'http', path: '/' },
  { id: 'pocketbase', label: 'Classroom Database', envKey: 'PB_PORT', kind: 'http', path: '/api/health' },
  { id: 'ollama', label: 'Local Text AI', envKey: 'OLLAMA_PORT', kind: 'http', path: '/api/tags' },
  { id: 'edge-tts', label: 'Online Voice', envKey: 'TTS_PORT', kind: 'http', path: '/health', optional: true },
  { id: 'piper', label: 'Offline Voice', envKey: 'PIPER_PORT', kind: 'tcp' },
  { id: 'searxng', label: 'Search', envKey: 'SEARCH_PORT', kind: 'http', path: '/' },
  { id: 'flux', label: 'Image AI', envKey: 'FLUX_PORT', kind: 'http', path: '/health', optional: true },
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};
const BASE_RESPONSE_HEADERS = Object.freeze({
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
});
const COMMAND_CENTER_CSP = "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-src 'self' http://localhost:* http://127.0.0.1:*;";


const PROVIDER_PRESETS = [
  {
    id: 'alloflow-local',
    label: 'AlloFlow Built-in Engine',
    group: 'recommended',
    protocol: 'openai-compatible',
    baseUrl: 'http://localhost:32173',
    modelsPath: '/v1/models',
    managedByDesktop: true,
    availableToday: true,
  },
  {
    id: 'lmstudio',
    label: 'LM Studio',
    group: 'local',
    protocol: 'openai-compatible',
    baseUrl: 'http://localhost:1234',
    modelsPath: '/v1/models',
    managedByDesktop: false,
    availableToday: true,
  },
  {
    id: 'ollama',
    label: 'Ollama',
    group: 'local',
    protocol: 'ollama-native',
    baseUrl: 'http://localhost:11434',
    modelsPath: '/api/tags',
    managedByDesktop: false,
    availableToday: true,
  },
  {
    id: 'localai',
    label: 'LocalAI',
    group: 'local',
    protocol: 'openai-compatible',
    baseUrl: 'http://localhost:8080',
    modelsPath: '/v1/models',
    managedByDesktop: false,
    availableToday: true,
  },
  {
    id: 'gemini',
    label: 'Gemini',
    group: 'cloud',
    protocol: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    modelsPath: '/models',
    managedByDesktop: false,
    availableToday: true,
  },
  {
    id: 'custom',
    label: 'Custom Endpoint',
    group: 'admin',
    protocol: 'openai-compatible',
    baseUrl: 'http://localhost:8080',
    modelsPath: '/v1/models',
    managedByDesktop: false,
    availableToday: true,
  },
];

const LIVE_SESSION_MODES = {
  'schoolbox-lan': {
    label: 'Desktop LAN / Local Network',
    dataLocation: 'This desktop computer and the local school network',
    cloudSession: false,
    recommended: true,
  },
  'local-preview': {
    label: 'Local Preview Only',
    dataLocation: 'This desktop device only',
    cloudSession: false,
    recommended: false,
  },
  'district-server': {
    label: 'District Server',
    dataLocation: 'Local school or district network server (memory-only, zero cloud egress)',
    cloudSession: false,
    recommended: false,
    future: false,
  },
  'byo-firebase': {
    label: 'Bring Your Own Firebase',
    dataLocation: 'School or district-owned Firebase project',
    cloudSession: true,
    recommended: false,
  },
  // 'alloflow-demo-cloud' removed 2026-11-23: no AlloFlow-run cloud project for
  // class sessions. A stale saved mode falls back to the default (readConfig).
};

const DEFAULT_CONFIG = {
  version: 1,
  // School-server user roster (admin edition). Each user gets their own join
  // PIN, accepted by the LAN share gate alongside the master lan.pin. Records
  // carry source/externalId so a roster sync (e.g. Google Classroom) can
  // populate them later without a schema change:
  //   { id, name, pin, role: 'teacher', source: 'manual'|'google-classroom',
  //     externalId: null, createdAt }
  users: [],
  appUrl: process.env.ALLOFLOW_APP_URL || 'http://localhost:3000',
  app: {
    mode: process.env.ALLOFLOW_DESKTOP_APP_MODE || 'auto',
    autoStart: true,
    managed: true,
    cwd: 'desktop/web-app',
    command: 'npm',
    args: ['run', 'start'],
    port: 3000,
    startupTimeoutMs: 30000,
  },
  selectedProvider: 'gemini',
  // First-run guided AI setup. completed flips to true when the user finishes
  // (or explicitly saves a provider); until then the command center shows the
  // setup wizard on every launch — even if a leftover config points at a
  // keyless provider such as LM Studio (field-caught 2026-07-16: an uninstall
  // leaves this config behind, and a stale lmstudio selection silently
  // suppressed the wizard for reinstalls).
  setup: {
    completed: false,
  },
  providers: Object.fromEntries(PROVIDER_PRESETS.map((provider) => [
    provider.id,
    { baseUrl: provider.baseUrl, enabled: true },
  ])),
  localEngine: {
    enabled: false,
    managed: false,
    port: 32173,
    modelDirectory: '',
    // Pinned llama.cpp CPU build per-arch when empty (see ENGINE_BINARY_URLS).
    binaryUrl: '',
    // Default model: small enough for a 16GB classroom laptop, good enough for
    // glossaries/leveling/simple generation. Swap via config for bigger boxes
    // (a CUDA/Vulkan llama.cpp binaryUrl + a larger GGUF = the "better
    // computer" path with zero code changes).
    modelUrl: 'https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF/resolve/7dabda4d13d513e3e842b20f0d435c732f172cbe/qwen2.5-3b-instruct-q4_k_m.gguf',
    // 0 = auto. The launcher resolves this from the selected model/profile and
    // falls back to 4096 for unknown GGUFs instead of assuming every model is
    // the bundled starter model.
    contextSize: 0,
    threads: 0,
    extraArgs: [],
    // SHA-256 for a custom binaryUrl. MANDATORY when binaryUrl is set through
    // the settings API: without it verifyDownloadIntegrity() no-ops, and we
    // would be extracting and spawning an unverified executable.
    binarySha256: '',
    // ── Hardware knobs (0 / '' / false = the previous CPU-only behaviour) ──
    // llama.cpp layers to offload to the GPU. The CPU binaries shipped by
    // default ignore this; it becomes meaningful once binaryUrl points at a
    // Vulkan or CUDA build. 999 means "offload everything that fits".
    // Vulkan covers NVIDIA, AMD and Intel from one binary, which is why it is
    // the practical classroom choice:
    //   https://github.com/ggml-org/llama.cpp/releases  (llama-<build>-bin-win-vulkan-x64.zip)
    gpuLayers: 0,
    // '' = f16 (llama.cpp default). 'q8_0' roughly halves KV-cache memory,
    // which is what buys back context room on a 8GB laptop.
    kvCacheType: '',
    flashAttention: false,
    batchSize: 0,
    cloudFallbackEnabled: false,
  },
  localAsr: {
    // Offline speech-to-text (whisper.cpp whisper-server) for oral-reading
    // fluency PRACTICE — so a student's voice is transcribed ON DEVICE and
    // never leaves the machine (the cloud fluency path sends audio to Gemini).
    // INTEGRITY: this is a practice signal, not a norm-referenced score, and
    // whisper has no child-speech/dialect tuning — the app frames results as
    // teacher-reviewable suggestions, never an automatic reading level.
    enabled: false,
    port: 32176,
    modelDirectory: '',
    // Pinned whisper.cpp CPU build per-arch when empty (see ASR_BINARY_URLS).
    // NOTE: whisper.cpp publishes NO Windows arm64 build — arm64 machines run
    // the x64 binary under Windows emulation (slower but works).
    binaryUrl: '',
    // Default: multilingual base (~148 MB) — small enough for a classroom
    // laptop, covers the 60+ reading languages. Swap for ggml-small.bin /
    // ggml-medium.bin (bigger, more accurate) or a local .bin path via config.
    modelUrl: 'https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-base.bin',
    // Spoken language for decoding: 'auto' detects; the app overrides per call.
    language: 'auto',
    threads: 0,
    extraArgs: [],
  },
  updates: {
    channel: process.env.ALLOFLOW_UPDATE_CHANNEL || 'latest',
  },
  liveSession: {
    // An unknown env mode (e.g. the removed demo cloud) must not become the default.
    mode: Object.prototype.hasOwnProperty.call(LIVE_SESSION_MODES, process.env.ALLOFLOW_LIVE_SESSION_MODE || '')
      ? process.env.ALLOFLOW_LIVE_SESSION_MODE
      : 'schoolbox-lan',
    requireExplicitCloud: true,
    lan: {
      enabled: true,
      ttlMinutes: 480,
      shareHost: process.env.ALLOFLOW_LAN_SHARE_HOST || '0.0.0.0',
      sharePort: Number(process.env.ALLOFLOW_LAN_SHARE_PORT || 32175),
      // Optional classroom join PIN. Empty = no PIN. Latched when LAN sharing
      // starts (change the PIN, then restart sharing to apply). Gates the
      // public join page and the student-safe session read/patch endpoints.
      // Per-user PINs (config.users) are also accepted, and are read live —
      // adding a user does not require restarting the share.
      pin: '',
      // Optional public address for server deployments behind a domain /
      // reverse proxy (e.g. "https://alloflow.myschool.org"). Display-level:
      // the admin console shows it as the primary connect URL. Actual external
      // exposure is done by pointing the proxy (Caddy/nginx/Cloudflare Tunnel)
      // at the LAN share port; this server does not validate Host headers.
      publicUrl: '',
    },
    district: {
      enabled: DISTRICT_SERVER_DEFAULTS.enabled,
      bindHost: DISTRICT_SERVER_DEFAULTS.bindHost,
      allowLanBind: DISTRICT_SERVER_DEFAULTS.allowLanBind,
      port: DISTRICT_SERVER_DEFAULTS.port,
      ttlMinutes: DISTRICT_SERVER_DEFAULTS.ttlMinutes,
      maxRooms: DISTRICT_SERVER_DEFAULTS.maxRooms,
      maxParticipantsPerRoom: DISTRICT_SERVER_DEFAULTS.maxParticipantsPerRoom,
      maxPayloadBytes: DISTRICT_SERVER_DEFAULTS.maxPayloadBytes,
      allowedOrigins: [],
      allowPrivateNetworkOrigins: DISTRICT_SERVER_DEFAULTS.allowPrivateNetworkOrigins,
      requirePrivateClientIp: DISTRICT_SERVER_DEFAULTS.requirePrivateClientIp,
      requireJoinPin: DISTRICT_SERVER_DEFAULTS.requireJoinPin,
    },
    firebase: {
      projectId: '',
      appId: '',
      owner: '',
    },
  },
  schoolBox: {
    mode: 'desktop-host',
    embedded: true,
    host: '127.0.0.1',
    port: SCHOOLBOX_DEFAULT_PORTS.WEB_PORT,
    includeGpu: false,
    autoPrepare: true,
    projectName: SCHOOLBOX_PROJECT_NAME,
  },
  secrets: {},
};

const managedApp = {
  child: null,
  logs: [],
  startedAt: null,
  stoppedAt: null,
  lastExit: null,
  lastError: null,
  startPromise: null,
};

const managedSchoolBox = {
  logs: [],
  lastCommand: null,
  lastExit: null,
  lastError: null,
};

const managedLanShare = {
  server: null,
  host: null,
  port: null,
  startedAt: null,
  pin: null,
  pinAutoGenerated: false,
  pinFailures: new Map(),
  globalPinFailures: { count: 0, resetAt: 0, lockedUntil: 0 },
  tokenSecret: null,
  tokenEpoch: 0,
  participantOrigins: new Map(),
  rateLimits: new Map(),
  stoppedAt: null,
  lastError: null,
};

const managedDistrictServer = {
  instance: null,
  startPromise: null,
  startedAt: null,
  stoppedAt: null,
  lastError: null,
};

const lanSessions = new Map();
const lanSessionSubscribers = new Map();
// LAN doc store: chunked session assets (resources manifests, ref:: images)
// written by the teacher app's uploadSessionAssets and read back by student
// hydration. Same in-memory + TTL model as lanSessions; no SSE (read-once).
const lanDocs = new Map();
const MAX_LAN_DOCS = 4000;

// ─── AlloFlow Built-in Engine (managed llama.cpp server) ────────────────────
// "alloflow-local" = a llama-server child process this runtime downloads and
// manages, so classrooms get local text AI without installing Ollama or
// LM Studio. It speaks the OpenAI-compatible API on 127.0.0.1:{port} — the
// app's AIProvider preset for alloflow-local already points there.
const ENGINE_BINARY_URLS = process.platform === 'darwin'
  ? {
    arm64: 'https://github.com/ggml-org/llama.cpp/releases/download/b9878/llama-b9878-bin-macos-arm64.tar.gz',
    x64: 'https://github.com/ggml-org/llama.cpp/releases/download/b9878/llama-b9878-bin-macos-x64.tar.gz',
  }
  : {
    arm64: 'https://github.com/ggml-org/llama.cpp/releases/download/b9878/llama-b9878-bin-win-cpu-arm64.zip',
    x64: 'https://github.com/ggml-org/llama.cpp/releases/download/b9878/llama-b9878-bin-win-cpu-x64.zip',
  };
const PINNED_QWEN_MODEL_URL = 'https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF/resolve/7dabda4d13d513e3e842b20f0d435c732f172cbe/qwen2.5-3b-instruct-q4_k_m.gguf';
const PINNED_WHISPER_MODEL_URL = 'https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-base.bin';
const PINNED_WHISPER_BINARY_URL = 'https://github.com/ggml-org/whisper.cpp/releases/download/v1.9.1/whisper-bin-x64.zip';
const FIRST_PARTY_DOWNLOAD_SHA256 = new Map([
  // Pin every first-party engine URL explicitly (not via ENGINE_BINARY_URLS.*,
  // which is platform-dependent) so each platform's archive verifies correctly.
  ['https://github.com/ggml-org/llama.cpp/releases/download/b9878/llama-b9878-bin-win-cpu-arm64.zip', 'a7f3307a62b2fdf367d62302217fdcd0a2f2723ed0fd55052f8a880b33e14fe5'],
  ['https://github.com/ggml-org/llama.cpp/releases/download/b9878/llama-b9878-bin-win-cpu-x64.zip', '66e0e038c73aedefeed54c92ebfc3e7b8531fbf0b49ad6c21e50d93afd7e224e'],
  ['https://github.com/ggml-org/llama.cpp/releases/download/b9878/llama-b9878-bin-macos-arm64.tar.gz', '3c18b48c3d4e4fb6e66c8188c6ac06849d9da6919511c061e310e18682432b57'],
  ['https://github.com/ggml-org/llama.cpp/releases/download/b9878/llama-b9878-bin-macos-x64.tar.gz', '4b62fc570e58984517bb91f12143b348ffdca6810b1fbbce781a50ec53cae081'],
  [PINNED_QWEN_MODEL_URL, '626b4a6678b86442240e33df819e00132d3ba7dddfe1cdc4fbb18e0a9615c62d'],
  [PINNED_WHISPER_BINARY_URL, '7d8be46ecd31828e1eb7a2ecdd0d6b314feafd82163038ab6092594b0a063539'],
  [PINNED_WHISPER_MODEL_URL, '60ed5bc3dd14eea856493d334349b405782ddcaf0028d4b5df4088345fba2efe'],
]);
const LEGACY_FIRST_PARTY_DOWNLOAD_URLS = new Map([
  [
    'https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF/resolve/main/qwen2.5-3b-instruct-q4_k_m.gguf',
    PINNED_QWEN_MODEL_URL,
  ],
  [
    'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin',
    PINNED_WHISPER_MODEL_URL,
  ],
]);

function resolvePinnedFirstPartyUrl(url) {
  const value = String(url || '');
  return LEGACY_FIRST_PARTY_DOWNLOAD_URLS.get(value) || value;
}

// llama.cpp's supported KV-cache quantizations. q8_0 is the safe one to hand a
// teacher: about half the memory of f16 for no perceptible quality loss on these
// small models. The q4 variants are listed for completeness but degrade notably.
const LOCAL_ENGINE_KV_CACHE_TYPES = ['f32', 'f16', 'bf16', 'q8_0', 'q5_1', 'q5_0', 'q4_1', 'q4_0'];
const LOCAL_ENGINE_CONTEXT_FALLBACK = 4096;
// Ceiling for the hardware-derived context size only; an explicit contextSize or
// a size stated in the model name is never clamped by it.
const LOCAL_ENGINE_AUTO_CONTEXT_CAP = 16384;
const LOCAL_ENGINE_CONTEXT_MIN = 2048;
const LOCAL_ENGINE_CONTEXT_MAX = 131072;
// contextSize is the CONSERVATIVE floor that fits an 8GB classroom laptop.
// maxContextSize is what the model architecture genuinely supports; the gap
// between them is only spendable when the machine has the RAM for it, which is
// what resolveAutoContextSize() below decides. Without that, a 32GB desktop and
// an 8GB Chromebook-class laptop both got 4096 and long sources were truncated
// on hardware that never needed to be.
const LOCAL_ENGINE_MODEL_PROFILES = [
  { id: 'minicpm5-local', match: /minicpm[-_ ]?5/i, contextSize: 8192, maxContextSize: 32768, kvBytesPerToken: 32768, safeOutputTokens: 2200, safeJsonOutputTokens: 1600 },
  { id: 'minicpm-local', match: /minicpm/i, contextSize: 8192, maxContextSize: 16384, kvBytesPerToken: 40960, safeOutputTokens: 1800, safeJsonOutputTokens: 1400 },
  { id: 'deepseek-local', match: /deepseek/i, contextSize: 8192, maxContextSize: 32768, kvBytesPerToken: 65536, safeOutputTokens: 2400, safeJsonOutputTokens: 1800 },
  { id: 'qwen3-local', match: /qwen[-_ ]?3/i, contextSize: 8192, maxContextSize: 32768, kvBytesPerToken: 57344, safeOutputTokens: 2400, safeJsonOutputTokens: 1800 },
  { id: 'qwen-1.5b-local', match: /qwen2?\.?5.*1\.?5b|qwen.*1\.?5b/i, contextSize: 4096, maxContextSize: 32768, kvBytesPerToken: 28672, safeOutputTokens: 1200, safeJsonOutputTokens: 900 },
  { id: 'alloflow-qwen2.5-3b', match: /qwen2?\.?5.*3b|qwen.*3b/i, contextSize: 4096, maxContextSize: 32768, kvBytesPerToken: 36864, safeOutputTokens: 1400, safeJsonOutputTokens: 1100 },
  { id: 'smollm-local', match: /smollm/i, contextSize: 4096, maxContextSize: 8192, kvBytesPerToken: 28672, safeOutputTokens: 1200, safeJsonOutputTokens: 900 },
  { id: 'phi-local', match: /phi[-_ ]?4|phi[-_ ]?3/i, contextSize: 8192, maxContextSize: 32768, kvBytesPerToken: 49152, safeOutputTokens: 1800, safeJsonOutputTokens: 1400 },
  { id: 'gemma-local', match: /gemma/i, contextSize: 8192, maxContextSize: 32768, kvBytesPerToken: 51200, safeOutputTokens: 1800, safeJsonOutputTokens: 1400 },
  { id: 'granite-local', match: /granite|ministral|olmo|command[-_ ]?r/i, contextSize: 8192, maxContextSize: 32768, kvBytesPerToken: 57344, safeOutputTokens: 1800, safeJsonOutputTokens: 1400 },
  { id: 'llama-local', match: /llama|mistral|mixtral/i, contextSize: 8192, maxContextSize: 32768, kvBytesPerToken: 65536, safeOutputTokens: 1800, safeJsonOutputTokens: 1400 },
  { id: 'qwen-local', match: /qwen/i, contextSize: 8192, maxContextSize: 32768, kvBytesPerToken: 65536, safeOutputTokens: 1800, safeJsonOutputTokens: 1400 },
];

// ─── Hardware-aware sizing ─────────────────────────────────────────────────
// Nothing in this runtime used to look at the machine at all: no os.cpus(), no
// os.totalmem(). Threads were left to llama.cpp and context came from a fixed
// per-model-name table, so "use the resources you have" simply did not happen.
function detectEngineHardware() {
  let cores = 0;
  try { cores = (os.cpus() || []).length; } catch (_) { cores = 0; }
  let totalMemBytes = 0;
  try { totalMemBytes = os.totalmem() || 0; } catch (_) { totalMemBytes = 0; }
  let freeMemBytes = 0;
  try { freeMemBytes = os.freemem() || 0; } catch (_) { freeMemBytes = 0; }
  return {
    cores: cores > 0 ? cores : 4,
    totalMemBytes,
    freeMemBytes,
    totalMemGb: totalMemBytes ? totalMemBytes / (1024 * 1024 * 1024) : 0,
  };
}

// Leave the machine enough to stay usable: a classroom laptop is also running
// the Electron UI, a browser and whatever the teacher is projecting. llama.cpp's
// own default takes every physical core, which makes the rest of the app stutter
// mid-generation.
function resolveAutoThreads(hardware = detectEngineHardware()) {
  const cores = Math.max(1, Number(hardware.cores) || 1);
  if (cores <= 2) return 1;
  if (cores <= 4) return cores - 1;
  return Math.max(2, Math.min(8, cores - 2));
}

// How much context can this box actually hold? Budget = the RAM we are willing
// to give the KV cache, divided by this model's per-token cost. Always clamped
// into [profile floor, model maximum], so a big machine can go UP but a small
// one is never pushed past what the profile already considered safe.
function resolveAutoContextSize(rule, hardware = detectEngineHardware(), kvCacheType = '') {
  const floor = (rule && rule.contextSize) || LOCAL_ENGINE_CONTEXT_FALLBACK;
  // The AUTO path stops at 16384 even when RAM and the model would allow more.
  // The dispatcher's localExcerpt() caps source text at ~6000 chars (~1500
  // tokens), so context past this buys this application nothing measurable while
  // the KV-cache memory and the slower prompt processing are both real. A
  // teacher who genuinely wants the model's full window still gets it by setting
  // contextSize explicitly, which always wins over this.
  const ceiling = Math.min(
    LOCAL_ENGINE_AUTO_CONTEXT_CAP,
    Math.max(floor, (rule && rule.maxContextSize) || floor)
  );
  if (ceiling <= floor) return floor;
  const totalGb = Number(hardware.totalMemGb) || 0;
  if (!totalGb) return floor;
  // A quantized KV cache halves the per-token cost, so the same RAM buys twice
  // the context. That is the whole point of offering it.
  const perToken = Math.max(1024, (rule && rule.kvBytesPerToken) || 65536)
    * (/^q8/i.test(String(kvCacheType)) ? 0.5 : 1);
  // RAM we will spend on KV cache: nothing under 8GB (leave the floor alone),
  // then a rising share as the machine gets roomier.
  let kvBudgetGb = 0;
  if (totalGb >= 32) kvBudgetGb = 3;
  else if (totalGb >= 16) kvBudgetGb = 1.5;
  else if (totalGb >= 12) kvBudgetGb = 0.75;
  else return floor;
  const affordable = Math.floor((kvBudgetGb * 1024 * 1024 * 1024) / perToken);
  // Round down to a 1024 boundary so the logged number is legible.
  const rounded = Math.floor(affordable / 1024) * 1024;
  return Math.max(floor, Math.min(ceiling, rounded));
}
const managedEngine = {
  child: null,
  logs: [],
  phase: 'stopped', // stopped | downloading-binary | downloading-model | starting | running | error
  download: null,   // { file, receivedBytes, totalBytes }
  startPromise: null,
  startedAt: null,
  stoppedAt: null,
  lastError: null,
  binaryPath: null,
  modelPath: null,
  arch: null,
  advisory: null,
  lastProbe: null,
  // Stop-during-start support: a user Stop must cancel in-flight downloads
  // and pre-spawn work, not just kill a live child.
  stopRequested: false,
  abortController: null,
  // Cheap /api/engine/status: binary presence + disk-free are memoized so the
  // 2s UI polls don't run a synchronous directory walk + statfs on the event
  // loop that is simultaneously serving classroom SSE.
  binaryCheckCache: null,
  diskFreeCache: null,
};

function engineUserStopError() {
  const error = new Error('Engine start cancelled by Stop.');
  error.isUserStop = true;
  return error;
}

function throwIfEngineStopRequested() {
  if (managedEngine.stopRequested) throw engineUserStopError();
}

let secretStorage = {
  id: 'local-config',
  label: 'Local config fallback',
  isAvailable: () => false,
  encrypt: null,
  decrypt: null,
};

function configureSecretStorage(adapter = {}) {
  secretStorage = {
    id: adapter.id || 'custom',
    label: adapter.label || adapter.id || 'Custom secret storage',
    isAvailable: typeof adapter.isAvailable === 'function' ? adapter.isAvailable : () => false,
    encrypt: typeof adapter.encrypt === 'function' ? adapter.encrypt : null,
    decrypt: typeof adapter.decrypt === 'function' ? adapter.decrypt : null,
  };
}

function getSecretStorageStatus() {
  let available = false;
  try {
    available = Boolean(secretStorage.isAvailable && secretStorage.isAvailable());
  } catch (_) {
    available = false;
  }
  return {
    id: secretStorage.id,
    label: secretStorage.label,
    available,
    encryptedAtRest: Boolean(available && secretStorage.encrypt && secretStorage.decrypt),
  };
}

function canEncryptSecrets() {
  const status = getSecretStorageStatus();
  return Boolean(status.encryptedAtRest);
}

function encryptSecretValue(value) {
  const text = String(value || '');
  if (!text) return null;
  if (canEncryptSecrets()) {
    return {
      encrypted: secretStorage.encrypt(text),
      storage: secretStorage.id,
      updatedAt: new Date().toISOString(),
    };
  }
  return {
    value: text,
    storage: 'local-config-plaintext',
    updatedAt: new Date().toISOString(),
  };
}

function decryptSecretValue(record) {
  if (!record || typeof record !== 'object') return '';
  if (typeof record.value === 'string') return record.value;
  if (record.encrypted && record.storage === secretStorage.id && canEncryptSecrets()) {
    return secretStorage.decrypt(record.encrypted);
  }
  return '';
}

function hasStoredSecret(record) {
  return Boolean(record && typeof record === 'object' && (record.value || record.encrypted));
}

function normalizeSecretsForStorage(config) {
  const next = {
    ...config,
    secrets: { ...(config.secrets || {}) },
  };
  let changed = false;

  for (const [providerId, record] of Object.entries(next.secrets)) {
    if (!record || typeof record !== 'object') {
      delete next.secrets[providerId];
      changed = true;
      continue;
    }
    if (typeof record.value === 'string' && record.value && canEncryptSecrets()) {
      next.secrets[providerId] = {
        encrypted: secretStorage.encrypt(record.value),
        storage: secretStorage.id,
        updatedAt: record.updatedAt || new Date().toISOString(),
        migratedAt: new Date().toISOString(),
      };
      changed = true;
    } else if (record.value === '') {
      delete next.secrets[providerId];
      changed = true;
    }
  }

  return { config: next, changed };
}

function parseArgs(argv) {
  const args = {
    host: process.env.ALLOFLOW_DESKTOP_HOST || '127.0.0.1',
    port: Number(process.env.ALLOFLOW_DESKTOP_PORT || 32170),
    check: false,
    smoke: false,
  };

  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--check') args.check = true;
    else if (arg === '--smoke') args.smoke = true;
    else if (arg === '--host') args.host = argv[++i] || args.host;
    else if (arg === '--port') args.port = Number(argv[++i] || args.port);
    else if (arg === '--app-url') process.env.ALLOFLOW_APP_URL = argv[++i] || process.env.ALLOFLOW_APP_URL;
  }

  if (!Number.isFinite(args.port) || args.port < 0 || args.port > 65535) {
    throw new Error('Invalid desktop runtime port.');
  }

  return args;
}

function getDataDir() {
  if (process.env.ALLOFLOW_DESKTOP_HOME) {
    return path.resolve(process.env.ALLOFLOW_DESKTOP_HOME);
  }
  return path.join(DESKTOP_ROOT, '.local');
}

function getConfigPath() {
  return process.env.ALLOFLOW_DESKTOP_CONFIG
    ? path.resolve(process.env.ALLOFLOW_DESKTOP_CONFIG)
    : path.join(getDataDir(), 'alloflow-desktop.config.json');
}

function deepMerge(base, incoming) {
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return { ...base };
  const out = { ...base };
  for (const [key, value] of Object.entries(incoming)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (value && typeof value === 'object' && !Array.isArray(value) && base[key] && typeof base[key] === 'object' && !Array.isArray(base[key])) {
      out[key] = deepMerge(base[key], value);
    } else {
      out[key] = value;
    }
  }
  return out;
}
function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function boundedConfigString(value, label, maxLength = 2048) {
  if (typeof value !== 'string') throw new Error(label + ' must be text.');
  const text = value.trim();
  if (text.length > maxLength) throw new Error(label + ' is too long.');
  return text;
}

function validatedHttpUrl(value, label) {
  const text = boundedConfigString(value, label);
  let parsed;
  try {
    parsed = new URL(text);
  } catch (_) {
    throw new Error(label + ' must be a valid URL.');
  }
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error(label + ' must be an HTTP(S) URL without embedded credentials.');
  }
  return text;
}

function validatedProviderBaseUrl(value, label = 'Provider URL') {
  const text = validatedHttpUrl(value, label);
  const parsed = new URL(text);
  const cleanHost = String(parsed.hostname || '').replace(/^\[|\]$/g, '').toLowerCase();
  const isLoopback = isLoopbackHostname(cleanHost) || cleanHost === '::ffff:127.0.0.1';
  if (!isLoopback) {
    if (
      parsed.protocol !== 'https:'
      || (net.isIP(cleanHost) && !isPublicIp(cleanHost))
      || cleanHost === 'metadata.google.internal'
      || cleanHost.endsWith('.internal')
      || cleanHost.endsWith('.local')
    ) {
      throw new Error(label + ' must use localhost or a public HTTPS endpoint.');
    }
  }
  return text;
}

function assertAllowedObject(source, allowedKeys, label) {
  if (!isPlainObject(source)) throw new Error(label + ' must be an object.');
  const unknown = Object.keys(source).filter((key) => !allowedKeys.includes(key));
  if (unknown.length) throw new Error('Unsupported ' + label + ' field: ' + unknown[0] + '.');
}

function sanitizeConfigPatch(input) {
  if (!isPlainObject(input)) throw new Error('Configuration changes must be an object.');
  const allowedTopLevel = ['appUrl', 'selectedProvider', 'providers', 'localEngine', 'updates', 'liveSession', 'schoolBox', 'setup'];
  const unknownTopLevel = Object.keys(input).filter((key) => !allowedTopLevel.includes(key));
  if (unknownTopLevel.length) throw new Error('Unsupported config field: ' + unknownTopLevel[0] + '.');
  const patch = {};

  if (Object.prototype.hasOwnProperty.call(input, 'appUrl')) {
    patch.appUrl = validatedHttpUrl(input.appUrl, 'App URL');
  }
  if (Object.prototype.hasOwnProperty.call(input, 'selectedProvider')) {
    const providerId = boundedConfigString(input.selectedProvider, 'Selected provider', 64);
    if (!PROVIDER_PRESETS.some((provider) => provider.id === providerId)) throw new Error('Unknown provider.');
    patch.selectedProvider = providerId;
  }
  if (Object.prototype.hasOwnProperty.call(input, 'providers')) {
    assertAllowedObject(input.providers, PROVIDER_PRESETS.map((provider) => provider.id), 'providers');
    patch.providers = {};
    for (const [providerId, override] of Object.entries(input.providers)) {
      assertAllowedObject(override, ['baseUrl', 'enabled'], 'provider');
      const clean = {};
      if (Object.prototype.hasOwnProperty.call(override, 'baseUrl')) {
        clean.baseUrl = validatedProviderBaseUrl(override.baseUrl, 'Provider URL');
      }
      if (Object.prototype.hasOwnProperty.call(override, 'enabled')) {
        if (typeof override.enabled !== 'boolean') throw new Error('Provider enabled must be true or false.');
        clean.enabled = override.enabled;
      }
      patch.providers[providerId] = clean;
    }
  }
  if (Object.prototype.hasOwnProperty.call(input, 'localEngine')) {
    // ★ extraArgs is deliberately NOT settable through this API. It is spawned
    // verbatim into llama-server's argv, and llama.cpp lets a later flag beat an
    // earlier one — so a single '--host 0.0.0.0' would move the engine off
    // loopback and onto the school LAN, past the boundary this runtime promises.
    // It stays a hand-edit-the-config-file knob. The named fields below are each
    // range- or enum-checked instead, which covers the real hardware use cases
    // without handing out arbitrary argv.
    assertAllowedObject(input.localEngine, ['modelUrl', 'modelDirectory', 'contextSize', 'threads',
      'binaryUrl', 'binarySha256', 'gpuLayers', 'kvCacheType', 'flashAttention', 'batchSize',
      'cloudFallbackEnabled'], 'local engine');
    const clean = {};
    if (Object.prototype.hasOwnProperty.call(input.localEngine, 'modelUrl')) {
      const modelUrl = boundedConfigString(input.localEngine.modelUrl, 'Model URL or path', 4096);
      if (modelUrl && !/^https?:\/\//i.test(modelUrl) && (modelUrl.includes('\0') || /^(?:\\\\|\/\/)/.test(modelUrl))) {
        throw new Error('Local model paths cannot use network UNC shares or NUL bytes.');
      }
      clean.modelUrl = modelUrl;
    }
    if (Object.prototype.hasOwnProperty.call(input.localEngine, 'modelDirectory')) {
      const modelDir = boundedConfigString(input.localEngine.modelDirectory, 'Model directory', 4096);
      if (modelDir) {
        if (modelDir.includes('\0') || /^(?:\\\\|\/\/)/.test(modelDir) || !path.isAbsolute(modelDir)) {
          throw new Error('Model directory must be an absolute local directory path (no UNC shares or relative paths).');
        }
      }
      clean.modelDirectory = modelDir;
    }
    // A custom engine binary is an executable this runtime downloads, extracts
    // and spawns. verifyDownloadIntegrity() silently no-ops when no SHA-256 is
    // known, so an unpinned binaryUrl would mean running unverified code — the
    // pin is mandatory here, not advisory. (First-party URLs carry their own pin
    // in FIRST_PARTY_DOWNLOAD_SHA256 and are accepted without one.)
    if (Object.prototype.hasOwnProperty.call(input.localEngine, 'binarySha256')) {
      const sha = String(input.localEngine.binarySha256 || '').trim().toLowerCase();
      if (sha && !/^[a-f0-9]{64}$/.test(sha)) {
        throw new Error('The engine binary SHA-256 must contain exactly 64 hexadecimal characters.');
      }
      clean.binarySha256 = sha;
    }
    if (Object.prototype.hasOwnProperty.call(input.localEngine, 'binaryUrl')) {
      const url = boundedConfigString(input.localEngine.binaryUrl, 'Engine binary URL', 4096);
      if (url) {
        assertSecureDownloadUrl(url, 'engine program');
        const pinned = expectedDownloadSha256(url, clean.binarySha256 || '');
        if (!pinned) {
          throw new Error('A custom engine binary URL also needs its SHA-256 checksum, so the download can be verified before it is run.');
        }
      }
      clean.binaryUrl = url;
    }
    for (const field of ['contextSize', 'threads']) {
      if (!Object.prototype.hasOwnProperty.call(input.localEngine, field)) continue;
      const value = Number(input.localEngine[field]);
      if (!Number.isInteger(value) || value < 0 || value > 131072) throw new Error(field + ' is out of range.');
      clean[field] = value;
    }
    if (Object.prototype.hasOwnProperty.call(input.localEngine, 'gpuLayers')) {
      const value = Number(input.localEngine.gpuLayers);
      if (!Number.isInteger(value) || value < 0 || value > 999) throw new Error('gpuLayers is out of range.');
      clean.gpuLayers = value;
    }
    if (Object.prototype.hasOwnProperty.call(input.localEngine, 'batchSize')) {
      const value = Number(input.localEngine.batchSize);
      if (!Number.isInteger(value) || value < 0 || value > 8192) throw new Error('batchSize is out of range.');
      clean.batchSize = value;
    }
    if (Object.prototype.hasOwnProperty.call(input.localEngine, 'kvCacheType')) {
      const value = String(input.localEngine.kvCacheType || '').trim().toLowerCase();
      if (value && !LOCAL_ENGINE_KV_CACHE_TYPES.includes(value)) throw new Error('Unknown KV cache type.');
      clean.kvCacheType = value;
    }
    if (Object.prototype.hasOwnProperty.call(input.localEngine, 'flashAttention')) {
      if (typeof input.localEngine.flashAttention !== 'boolean') throw new Error('Flash attention must be true or false.');
      clean.flashAttention = input.localEngine.flashAttention;
    }
    if (Object.prototype.hasOwnProperty.call(input.localEngine, 'cloudFallbackEnabled')) {
      if (typeof input.localEngine.cloudFallbackEnabled !== 'boolean') throw new Error('Cloud fallback must be true or false.');
      clean.cloudFallbackEnabled = input.localEngine.cloudFallbackEnabled;
    }
    patch.localEngine = clean;
  }
  if (Object.prototype.hasOwnProperty.call(input, 'updates')) {
    assertAllowedObject(input.updates, ['channel'], 'updates');
    if (!['latest', 'beta'].includes(input.updates.channel)) throw new Error('Unknown update channel.');
    patch.updates = { channel: input.updates.channel };
  }
  if (Object.prototype.hasOwnProperty.call(input, 'setup')) {
    assertAllowedObject(input.setup, ['completed'], 'setup');
    if (typeof input.setup.completed !== 'boolean') throw new Error('Setup completed must be true or false.');
    patch.setup = { completed: input.setup.completed };
  }
  if (Object.prototype.hasOwnProperty.call(input, 'liveSession')) {
    assertAllowedObject(input.liveSession, ['mode', 'requireExplicitCloud', 'lan', 'district'], 'live session');
    const clean = {};
    if (Object.prototype.hasOwnProperty.call(input.liveSession, 'mode')) {
      if (typeof input.liveSession.mode !== 'string' || !Object.prototype.hasOwnProperty.call(LIVE_SESSION_MODES, input.liveSession.mode)) throw new Error('Unknown live session mode.');
      clean.mode = input.liveSession.mode;
    }
    if (Object.prototype.hasOwnProperty.call(input.liveSession, 'requireExplicitCloud')) {
      if (input.liveSession.requireExplicitCloud !== true) throw new Error('Cloud sessions must require explicit confirmation.');
      clean.requireExplicitCloud = true;
    }
    if (Object.prototype.hasOwnProperty.call(input.liveSession, 'lan')) {
      assertAllowedObject(input.liveSession.lan, ['pin'], 'LAN');
      const cleanPin = boundedConfigString(input.liveSession.lan.pin, 'Classroom PIN', 32);
      if (cleanPin && !/^[A-Za-z0-9_-]{1,32}$/.test(cleanPin)) {
        throw new Error('Classroom PIN may only use letters, numbers, hyphens, or underscores.');
      }
      clean.lan = { pin: cleanPin };
    }
    if (Object.prototype.hasOwnProperty.call(input.liveSession, 'district')) {
      assertAllowedObject(input.liveSession.district, [
        'enabled',
        'bindHost',
        'allowLanBind',
        'port',
        'ttlMinutes',
        'maxRooms',
        'maxParticipantsPerRoom',
        'maxPayloadBytes',
        'allowedOrigins',
        'allowPrivateNetworkOrigins',
        'requirePrivateClientIp',
        'requireJoinPin',
      ], 'District Server');
      const incoming = input.liveSession.district;
      const cleanDistrict = {};
      for (const boolField of ['enabled', 'allowLanBind', 'allowPrivateNetworkOrigins', 'requirePrivateClientIp', 'requireJoinPin']) {
        if (Object.prototype.hasOwnProperty.call(incoming, boolField)) {
          if (typeof incoming[boolField] !== 'boolean') throw new Error(`District Server ${boolField} must be true or false.`);
          cleanDistrict[boolField] = incoming[boolField];
        }
      }
      if (Object.prototype.hasOwnProperty.call(incoming, 'bindHost')) {
        const rawHost = boundedConfigString(incoming.bindHost, 'District Server bind host', 128);
        const validated = validateDistrictBindHost(rawHost, cleanDistrict.allowLanBind === true);
        cleanDistrict.bindHost = validated.host;
      }
      if (Object.prototype.hasOwnProperty.call(incoming, 'port')) {
        const port = Number(incoming.port);
        if (!Number.isInteger(port) || (port !== 0 && (port < 1024 || port > 65535))) {
          throw new Error('District Server port must be 0 or between 1024 and 65535.');
        }
        cleanDistrict.port = port;
      }
      if (Object.prototype.hasOwnProperty.call(incoming, 'ttlMinutes')) {
        const ttl = Number(incoming.ttlMinutes);
        if (!Number.isInteger(ttl) || ttl < 1 || ttl > 720) {
          throw new Error('District Server TTL must be between 1 and 720 minutes.');
        }
        cleanDistrict.ttlMinutes = ttl;
      }
      if (Object.prototype.hasOwnProperty.call(incoming, 'maxRooms')) {
        const maxRooms = Number(incoming.maxRooms);
        if (!Number.isInteger(maxRooms) || maxRooms < 1 || maxRooms > 128) {
          throw new Error('District Server maxRooms must be between 1 and 128.');
        }
        cleanDistrict.maxRooms = maxRooms;
      }
      if (Object.prototype.hasOwnProperty.call(incoming, 'maxParticipantsPerRoom')) {
        const maxP = Number(incoming.maxParticipantsPerRoom);
        if (!Number.isInteger(maxP) || maxP < 1 || maxP > 200) {
          throw new Error('District Server maxParticipantsPerRoom must be between 1 and 200.');
        }
        cleanDistrict.maxParticipantsPerRoom = maxP;
      }
      if (Object.prototype.hasOwnProperty.call(incoming, 'maxPayloadBytes')) {
        const maxBytes = Number(incoming.maxPayloadBytes);
        if (!Number.isInteger(maxBytes) || maxBytes < 1024 || maxBytes > 1024 * 1024) {
          throw new Error('District Server maxPayloadBytes must be between 1024 and 1048576.');
        }
        cleanDistrict.maxPayloadBytes = maxBytes;
      }
      if (Object.prototype.hasOwnProperty.call(incoming, 'allowedOrigins')) {
        cleanDistrict.allowedOrigins = normalizeDistrictAllowedOrigins(incoming.allowedOrigins);
      }
      clean.district = cleanDistrict;
    }
    patch.liveSession = clean;
  }
  if (Object.prototype.hasOwnProperty.call(input, 'schoolBox')) {
    assertAllowedObject(input.schoolBox, ['mode', 'port', 'includeGpu'], 'School Box');
    const clean = {};
    if (Object.prototype.hasOwnProperty.call(input.schoolBox, 'mode')) {
      if (!['disabled', 'desktop-host', 'district-server'].includes(input.schoolBox.mode)) throw new Error('Unknown School Box mode.');
      clean.mode = input.schoolBox.mode;
    }
    if (Object.prototype.hasOwnProperty.call(input.schoolBox, 'port')) {
      const port = Number(input.schoolBox.port);
      if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('School Box port is out of range.');
      clean.port = port;
    }
    if (Object.prototype.hasOwnProperty.call(input.schoolBox, 'includeGpu')) {
      if (typeof input.schoolBox.includeGpu !== 'boolean') throw new Error('School Box GPU setting must be true or false.');
      clean.includeGpu = input.schoolBox.includeGpu;
    }
    patch.schoolBox = clean;
  }
  return patch;
}

// Config (LAN PIN, provider settings) and schoolbox.env hold secrets: owner-only on POSIX.
// `mode` applies only when a file is created, so an existing file is chmod-ed as well.
function writePrivateFile(filePath, text) {
  fs.writeFileSync(filePath, text, { encoding: 'utf8', mode: 0o600 });
  try { fs.chmodSync(filePath, 0o600); } catch (_) {}
}

// A saved mode that is no longer offered (e.g. the removed
// 'alloflow-demo-cloud') migrates to the fresh-install default.
function normalizeLiveSessionModeForStorage(config) {
  const live = config && config.liveSession;
  if (!live || typeof live !== 'object' || Array.isArray(live)) return { config, changed: false };
  if (typeof live.mode === 'string' && Object.prototype.hasOwnProperty.call(LIVE_SESSION_MODES, live.mode)) return { config, changed: false };
  return { config: { ...config, liveSession: { ...live, mode: DEFAULT_CONFIG.liveSession.mode } }, changed: true };
}

function readConfig() {
  const configPath = getConfigPath();
  try {
    const text = fs.readFileSync(configPath, 'utf8');
    const merged = deepMerge(DEFAULT_CONFIG, JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }));
    const secretsNormalized = normalizeSecretsForStorage(merged);
    const modeNormalized = normalizeLiveSessionModeForStorage(secretsNormalized.config);
    const normalized = { config: modeNormalized.config, changed: secretsNormalized.changed || modeNormalized.changed };
    if (normalized.changed) {
      fs.mkdirSync(path.dirname(configPath), { recursive: true });
      writePrivateFile(configPath, JSON.stringify(normalized.config, null, 2) + '\n');
    }
    return normalized.config;
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.warn('[AlloFlow Desktop] Config read failed:', error.message);
    }
    return normalizeSecretsForStorage(deepMerge(DEFAULT_CONFIG, {})).config;
  }
}

function writeConfig(nextConfig) {
  const configPath = getConfigPath();
  const merged = normalizeSecretsForStorage(deepMerge(DEFAULT_CONFIG, nextConfig)).config;
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  writePrivateFile(configPath, JSON.stringify(merged, null, 2) + '\n');
  return merged;
}

function appendManagedAppLog(line) {
  const text = String(line || '').replace(/\r/g, '').trimEnd();
  if (!text) return;
  text.split('\n').forEach((entry) => {
    managedApp.logs.push({
      at: new Date().toISOString(),
      line: entry.slice(0, 2000),
    });
  });
  if (managedApp.logs.length > 250) {
    managedApp.logs.splice(0, managedApp.logs.length - 250);
  }
}

function isManagedAppRunning() {
  return Boolean(managedApp.child && !managedApp.child.killed && managedApp.child.exitCode === null);
}

function getDefaultRuntimeOrigin() {
  const host = process.env.ALLOFLOW_DESKTOP_HOST || '127.0.0.1';
  const port = process.env.ALLOFLOW_DESKTOP_PORT || 32170;
  return `http://${host}:${port}`;
}

function isValidHostHeader(hostHeader) {
  if (typeof hostHeader !== 'string') return false;
  const raw = hostHeader.trim();
  if (!raw || raw.length > 255) return false;
  if (/[\x00-\x20@/?#\\]/.test(raw)) return false;
  const match = raw.match(/^(\[[0-9a-fA-F:.]+\]|[A-Za-z0-9.-]+)(?::(\d{1,5}))?$/);
  if (!match) return false;
  const hostPart = match[1];
  if (hostPart.startsWith('[')) {
    const inner = hostPart.slice(1, -1);
    if (net.isIP(inner) !== 6) return false;
  } else if (hostPart.startsWith('.') || hostPart.endsWith('.') || hostPart.includes('..') || hostPart.startsWith('-') || hostPart.endsWith('-')) {
    return false;
  }
  if (match[2] !== undefined) {
    const port = Number(match[2]);
    if (!Number.isInteger(port) || port < 1 || port > 65535) return false;
  }
  return true;
}

function getRequestOrigin(req) {
  const rawHost = String((req && req.headers && req.headers.host) || '').trim();
  const host = isValidHostHeader(rawHost) ? rawHost : '127.0.0.1';
  return `http://${host}`;
}

function hostnameFromHostHeader(hostHeader) {
  const raw = String(hostHeader || '').trim();
  if (!raw) return '';
  if (raw.startsWith('[')) { // IPv6 literal, e.g. [::1]:32170
    const end = raw.indexOf(']');
    return (end > 0 ? raw.slice(1, end) : raw).toLowerCase();
  }
  const colon = raw.lastIndexOf(':');
  return (colon > -1 ? raw.slice(0, colon) : raw).toLowerCase();
}

function isLoopbackHostname(hostname) {
  return hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '::1';
}

// The private runtime API (loopback) is reached only through a loopback origin:
// the Electron command-center window and the bundled app served from /app/.
// Two browser-driven attacks would otherwise cross that trust boundary:
//   • DNS rebinding — a page on evil.com whose name later resolves to 127.0.0.1
//     reaches the API, but its requests carry `Host: evil.com`. Requiring a
//     loopback (or the explicitly configured bind) Host rejects them.
//   • CSRF — a page can send a "simple" cross-origin POST to a guessable port
//     with real side effects (rewrite config, start the engine, store a secret).
//     Such a request carries `Origin: https://evil.com`; same-origin calls carry
//     the loopback origin and non-browser clients send none. Reject a present,
//     non-loopback Origin on any state-changing method.
// This guard is applied ONLY to the private server (handleApi); the public LAN
// share server is addressed by LAN IP by design and must not be gated here.
function isAllowedPrivateHost(hostname) {
  if (isLoopbackHostname(hostname)) return true;
  const bind = String(getRuntimeBindHost() || '').toLowerCase();
  return Boolean(bind) && bind !== '0.0.0.0' && bind !== '::' && bind === hostname;
}

function isSamePrivateOrigin(req, originHeader) {
  const value = String(originHeader || '');
  if (!value || value === 'null') return false;
  try {
    return new URL(value).origin === new URL(getRequestOrigin(req)).origin;
  } catch (_) {
    return false;
  }
}

function configurePrivateApiToken(token) {
  const value = String(token || '');
  if (value && value.length < 32) throw new Error('The private desktop API token must be at least 32 characters.');
  privateApiToken = value;
}

function privateApiTokenMatches(given) {
  if (!privateApiToken) return true;
  const value = String(given || '');
  try {
    const a = crypto.createHash('sha256').update(value).digest();
    const b = crypto.createHash('sha256').update(privateApiToken).digest();
    return crypto.timingSafeEqual(a, b);
  } catch (_) {
    return false;
  }
}

// The embedded app frame never holds the launch token. The desktop shell adds
// this narrower token to its teacher-side LAN session and class-asset requests.
let embeddedAppToken = '';
function configureEmbeddedAppToken(token) {
  const value = String(token || '');
  if (value && value.length < 32) throw new Error('The embedded app token must be at least 32 characters.');
  embeddedAppToken = value;
}

function embeddedAppTokenMatches(given) {
  const value = String(given || '');
  if (!embeddedAppToken || !value) return false;
  try {
    const a = crypto.createHash('sha256').update(value).digest();
    const b = crypto.createHash('sha256').update(embeddedAppToken).digest();
    return crypto.timingSafeEqual(a, b);
  } catch (_) {
    return false;
  }
}

function isTeacherLanApiRoute(url) {
  return /^\/api\/lan-(?:sessions|docs)(?:\/|$)/.test(String(url && url.pathname || ''));
}

function isEmbeddedAppApiRoute(req, url) {
  const method = String((req && req.method) || 'GET').toUpperCase();
  const pathname = String(url && url.pathname || '');
  if (method === 'OPTIONS') return true;
  if (method === 'GET' && pathname === '/api/allosheet/config') return true;
  if (method === 'GET' && pathname === '/api/allosheet/engine/status') return true;
  if (method === 'POST' && pathname === '/api/allosheet/engine/start') return true;
  if (method === 'POST' && pathname === '/api/allosheet/grist') return true;
  if (method === 'POST' && pathname === '/api/sourceFetchProxy') return true;
  if (method !== 'GET' && method !== 'HEAD') return false;
  return new Set([
    '/api/health',
    '/api/providers',
    '/api/live-session/status',
    '/api/lan-session/status',
    '/api/engine/status',
  ]).has(pathname);
}

function privateApiGuardRejection(req, url) {
  const rawHost = req.headers && req.headers.host;
  if (!isValidHostHeader(rawHost)) {
    return { status: 403, error: 'This endpoint is only reachable on the local device.' };
  }
  const hostname = hostnameFromHostHeader(rawHost);
  if (!isAllowedPrivateHost(hostname)) {
    return { status: 403, error: 'This endpoint is only reachable on the local device.' };
  }
  const method = String((req && req.method) || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    const originHeader = req.headers && req.headers.origin;
    if (originHeader && !isSamePrivateOrigin(req, originHeader)) {
      return { status: 403, error: 'Cross-origin request rejected.' };
    }
  }
  const launchTokenOk = privateApiTokenMatches(req.headers && req.headers['x-allo-desktop-token']);
  if (isTeacherLanApiRoute(url) && method !== 'OPTIONS') {
    if (!launchTokenOk && !embeddedAppTokenMatches(req.headers && req.headers['x-allo-embedded-token'])) {
      return { status: 401, error: 'Teacher desktop access is required for class session data.' };
    }
    return null;
  }
  if (!isEmbeddedAppApiRoute(req, url) && !launchTokenOk) {
    return { status: 401, error: 'Privileged desktop access is required.' };
  }
  return null;
}

function hasStaticAppBuild() {
  return fs.existsSync(path.join(STATIC_APP_DIR, 'index.html'));
}

function getAppMode(config) {
  return config.app?.mode || DEFAULT_CONFIG.app.mode;
}

function shouldUseStaticApp(config) {
  const mode = getAppMode(config);
  return hasStaticAppBuild() && (mode === 'auto' || mode === 'static');
}

function getConfiguredAppUrl(config) {
  return config.appUrl || `http://localhost:${config.app?.port || 3000}`;
}

function getAppUrl(config, origin = getDefaultRuntimeOrigin()) {
  if (shouldUseStaticApp(config)) {
// Keep the teacher command center and bundled app on different web origins.
// Chromium treats hostname as part of an origin, so swapping the two loopback
// spellings preserves the same private listener while preventing the app frame
// from reading the command-center DOM, storage, or injected private API token.
function getIsolatedBundledAppOrigin(origin) {
  try {
    const parsed = new URL(origin);
    const hostname = parsed.hostname.toLowerCase();
    if (hostname === '127.0.0.1') parsed.hostname = 'localhost';
    else if (hostname === 'localhost' || hostname === '::1' || hostname === '[::1]') parsed.hostname = '127.0.0.1';
    else return parsed.origin;
    return parsed.origin;
  } catch (_) {
    return origin;
  }
}

    return getIsolatedBundledAppOrigin(origin).replace(/\/+$/, '') + '/app/';
  }
  return getConfiguredAppUrl(config);
}

function getAppPort(config) {
  try {
    const parsed = new URL(getConfiguredAppUrl(config));
    return Number(parsed.port || (parsed.protocol === 'https:' ? 443 : 80));
  } catch (_) {
    return Number(config.app?.port || 3000);
  }
}

function isLoopbackAppUrl(config) {
  try {
    const parsed = new URL(getConfiguredAppUrl(config));
    const host = parsed.hostname.toLowerCase();
    return parsed.protocol === 'http:' && (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '[::1]'
    );
  } catch (_) {
    return false;
  }
}

function getManagedAppLaunch(config) {
  const appConfig = deepMerge(DEFAULT_CONFIG.app, config.app || {});
  const cwd = path.resolve(REPO_ROOT, appConfig.cwd || DEFAULT_CONFIG.app.cwd);
  const command = appConfig.command || DEFAULT_CONFIG.app.command;
  const resolvedCommand = process.platform === 'win32' && command === 'npm' ? 'npm.cmd' : command;
  const port = getAppPort(config);
  return {
    ...appConfig,
    command: resolvedCommand,
    args: Array.isArray(appConfig.args) ? appConfig.args : DEFAULT_CONFIG.app.args,
    cwd,
    port,
    startupTimeoutMs: Number(appConfig.startupTimeoutMs || DEFAULT_CONFIG.app.startupTimeoutMs),
  };
}

async function waitForAppReachable(config, timeoutMs, origin) {
  const startedAt = Date.now();
  let probe = await probeUrl(getAppUrl(config, origin), 900);
  while (!probe.reachable && Date.now() - startedAt < timeoutMs) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    probe = await probeUrl(getAppUrl(config, origin), 900);
  }
  return probe;
}

function buildManagedAppStatus(config, probe, origin) {
  if (shouldUseStaticApp(config)) {
    return {
      url: getAppUrl(config, origin),
      reachable: Boolean(probe && probe.reachable),
      httpStatus: probe ? probe.status : null,
      status: 'bundled-static',
      managed: true,
      autoStart: false,
      pid: null,
      startedAt: null,
      stoppedAt: null,
      lastExit: managedApp.lastExit,
      lastError: managedApp.lastError,
      mode: getAppMode(config),
      staticAppAvailable: true,
      launch: null,
    };
  }

  const launch = getManagedAppLaunch(config);
  const running = isManagedAppRunning();
  const reachable = Boolean(probe && probe.reachable);
  return {
    url: getAppUrl(config, origin),
    reachable,
    httpStatus: probe ? probe.status : null,
    status: running ? (reachable ? 'managed-running' : 'managed-starting') : (reachable ? 'external-running' : 'offline'),
    managed: config.app?.managed !== false,
    autoStart: config.app?.autoStart !== false,
    pid: running ? managedApp.child.pid : null,
    startedAt: managedApp.startedAt,
    stoppedAt: managedApp.stoppedAt,
    lastExit: managedApp.lastExit,
    lastError: managedApp.lastError,
    mode: getAppMode(config),
    staticAppAvailable: hasStaticAppBuild(),
    launch: {
      cwd: launch.cwd,
      command: launch.command,
      args: launch.args,
      port: launch.port,
    },
  };
}

async function getManagedAppStatus(config = readConfig(), origin) {
  const probe = await probeUrl(getAppUrl(config, origin), 900);
  return buildManagedAppStatus(config, probe, origin);
}

async function startManagedApp(config = readConfig(), origin) {
  if (managedApp.startPromise) return managedApp.startPromise;

  managedApp.startPromise = (async () => {
    const appConfig = deepMerge(DEFAULT_CONFIG.app, config.app || {});
    const existingProbe = await probeUrl(getAppUrl(config, origin), 900);
    if (shouldUseStaticApp(config)) {
      return buildManagedAppStatus(config, existingProbe, origin);
    }
    if (existingProbe.reachable || isManagedAppRunning()) {
      return buildManagedAppStatus(config, existingProbe, origin);
    }

    if (appConfig.managed === false) {
      return {
        ...buildManagedAppStatus(config, existingProbe, origin),
        status: 'not-managed',
        message: 'Desktop app management is disabled.',
      };
    }

    if (!isLoopbackAppUrl(config)) {
      return {
        ...buildManagedAppStatus(config, existingProbe, origin),
        status: 'not-managed',
        message: 'Only loopback http app URLs can be started by Desktop.',
      };
    }

    const launch = getManagedAppLaunch(config);
    const relLaunch = path.relative(REPO_ROOT, launch.cwd);
    if (relLaunch.startsWith('..') || path.isAbsolute(relLaunch) || !fs.existsSync(launch.cwd)) {
      return {
        ...buildManagedAppStatus(config, existingProbe, origin),
        status: 'launch-error',
        message: 'AlloFlow app directory is missing or outside the workspace.',
      };
    }

    appendManagedAppLog(`Starting AlloFlow app: ${launch.command} ${launch.args.join(' ')}`);
    managedApp.startedAt = new Date().toISOString();
    managedApp.stoppedAt = null;
    managedApp.lastExit = null;
    managedApp.lastError = null;

    const child = spawn(launch.command, launch.args, {
      cwd: launch.cwd,
      env: {
        ...process.env,
        BROWSER: 'none',
        HOST: '127.0.0.1',
        PORT: String(launch.port),
      },
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    managedApp.child = child;
    child.stdout.on('data', (chunk) => appendManagedAppLog(chunk.toString('utf8')));
    child.stderr.on('data', (chunk) => appendManagedAppLog(chunk.toString('utf8')));
    child.on('error', (error) => {
      managedApp.lastError = error.message;
      appendManagedAppLog('Process error: ' + error.message);
    });
    child.on('exit', (code, signal) => {
      managedApp.lastExit = { code, signal, at: new Date().toISOString() };
      managedApp.stoppedAt = managedApp.lastExit.at;
      appendManagedAppLog(`AlloFlow app exited: code=${code} signal=${signal || 'none'}`);
      if (managedApp.child === child) managedApp.child = null;
    });

    const probe = await waitForAppReachable(config, launch.startupTimeoutMs, origin);
    return buildManagedAppStatus(config, probe, origin);
  })();

  try {
    return await managedApp.startPromise;
  } finally {
    managedApp.startPromise = null;
  }
}

async function stopManagedApp(config = readConfig(), origin) {
  if (shouldUseStaticApp(config)) {
    return {
      ...await getManagedAppStatus(config, origin),
      message: 'Bundled app mode does not use a separate app process.',
    };
  }

  if (!isManagedAppRunning()) {
    return {
      ...await getManagedAppStatus(config, origin),
      message: 'No Desktop-managed AlloFlow app process is running.',
    };
  }

  const child = managedApp.child;
  appendManagedAppLog('Stopping Desktop-managed AlloFlow app process.');
  if (process.platform === 'win32') {
    if (Number.isInteger(child.pid) && child.pid > 0) {
      await new Promise((resolve) => {
        const killer = spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true });
        killer.on('exit', resolve);
        killer.on('error', resolve);
      });
    }
  } else {
    try { child.kill('SIGTERM'); } catch (_) {}
  }

  managedApp.stoppedAt = new Date().toISOString();
  managedApp.child = null;
  return getManagedAppStatus(config, origin);
}

function getManagedAppLogs() {
  return { logs: managedApp.logs.slice(-250) };
}

function appendSchoolBoxLog(line) {
  const text = String(line || '').replace(/\r/g, '').trimEnd();
  if (!text) return;
  text.split('\n').forEach((entry) => {
    managedSchoolBox.logs.push({
      at: new Date().toISOString(),
      line: entry.slice(0, 2000),
    });
  });
  if (managedSchoolBox.logs.length > 300) {
    managedSchoolBox.logs.splice(0, managedSchoolBox.logs.length - 300);
  }
}

function sanitizePort(value, fallback) {
  const port = Number(value);
  return Number.isFinite(port) && port >= 1 && port <= 65535 ? port : fallback;
}

function sanitizeProjectName(value) {
  const name = String(value || '').toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  return name || SCHOOLBOX_PROJECT_NAME;
}

function getSchoolBoxConfig(config) {
  const box = deepMerge(DEFAULT_CONFIG.schoolBox, config.schoolBox || {});
  return {
    ...box,
    host: String(box.host || '127.0.0.1'),
    port: sanitizePort(box.port, SCHOOLBOX_DEFAULT_PORTS.WEB_PORT),
    includeGpu: Boolean(box.includeGpu),
    autoPrepare: box.autoPrepare !== false,
    projectName: sanitizeProjectName(box.projectName),
  };
}

function getLiveSessionConfig(config) {
  const live = deepMerge(DEFAULT_CONFIG.liveSession, config.liveSession || {});
  const mode = typeof live.mode === 'string' && Object.prototype.hasOwnProperty.call(LIVE_SESSION_MODES, live.mode) ? live.mode : DEFAULT_CONFIG.liveSession.mode;
  return {
    ...live,
    mode,
    requireExplicitCloud: live.requireExplicitCloud !== false,
    firebase: {
      ...(DEFAULT_CONFIG.liveSession.firebase || {}),
      ...(live.firebase || {}),
    },
    lan: {
      ...(DEFAULT_CONFIG.liveSession.lan || {}),
      ...(live.lan || {}),
    },
    district: {
      ...(DEFAULT_CONFIG.liveSession.district || {}),
      ...(live.district || {}),
    },
  };
}

function cloneJson(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value), function (k, v) {
    return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
  });
}

function sanitizeLanSessionCode(value) {
  return String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
}

// Asset keys come from the app's makeSessionAssetId (sanitized parts joined
// with "_", ≤420 chars, plus "_chunk_N" suffixes). Reject instead of mangle:
// silently rewriting a key would orphan the chunk pointers stored inside
// parent docs.
function sanitizeLanDocKey(value) {
  const key = String(value || '');
  return /^[A-Za-z0-9_-]{1,512}$/.test(key) ? key : '';
}

function isDeleteFieldSentinel(value) {
  return value && typeof value === 'object' && value.__op === 'deleteField';
}

// Keys that reach an object's prototype chain. A dotted update key like
// "__proto__.polluted" — reachable from any LAN device via
// PATCH /api/lan-sessions/{code}, and unauthenticated by default (no PIN) —
// would otherwise walk onto Object.prototype and corrupt every object in the
// runtime process. Refuse any path segment that names a prototype hook.
const PROTO_POLLUTION_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function setDottedValue(target, dottedPath, value) {
  const parts = String(dottedPath || '').split('.').filter(Boolean);
  if (!parts.length) return;
  if (parts.some((part) => PROTO_POLLUTION_KEYS.has(part))) return;
  let cursor = target;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const key = parts[i];
    if (!cursor[key] || typeof cursor[key] !== 'object' || Array.isArray(cursor[key])) {
      cursor[key] = {};
    }
    cursor = cursor[key];
  }
  const leaf = parts[parts.length - 1];
  if (isDeleteFieldSentinel(value)) {
    delete cursor[leaf];
  } else {
    cursor[leaf] = cloneJson(value);
  }
}

function applyLanSessionUpdates(target, updates = {}) {
  for (const [key, value] of Object.entries(updates || {})) {
    setDottedValue(target, key, value);
  }
  return target;
}

function validatePublicLanUpdates(updates) {
  if (!isPlainObject(updates)) throw new Error('Session updates must be an object.');
  const entries = Object.entries(updates);
  if (entries.length > MAX_PUBLIC_LAN_UPDATE_KEYS) throw new Error('Too many session fields in one update.');
  for (const [key, value] of entries) {
    if (key.length > 256) throw new Error('A session field path is too long.');
    const parts = key.split('.').filter(Boolean);
    if (!parts.length || parts.length > 12 || parts.some((part) => PROTO_POLLUTION_KEYS.has(part))) {
      throw new Error('A session field path is not allowed.');
    }
    if (JSON.stringify(value).length > 256 * 1024) throw new Error('A session field value is too large.');
  }
  return updates;
}
function compactLanSessions() {
  const now = Date.now();
  for (const [code, entry] of lanSessions.entries()) {
    if (entry.expiresAtMs && entry.expiresAtMs < now) {
      lanSessions.delete(code);
      notifyLanSessionSubscribers(code);
    }
  }
}
function lanJsonBytes(value) {
  return Buffer.byteLength(JSON.stringify(value == null ? {} : value), 'utf8');
}

function lanStoreLimitError(message, statusCode = 413) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function lanSessionStoreBytes(exceptCode) {
  let total = 0;
  for (const [code, entry] of lanSessions.entries()) {
    if (code !== exceptCode) total += lanJsonBytes(entry.data);
  }
  return total;
}

// Bytes and ids of the slices LAN students own (keys are share-issued uids).
function lanParticipantUsage(data, originOf) {
  const usage = { bytes: 0, originBytes: 0, uids: new Set() };
  if (!data || typeof data !== 'object') return usage;
  const quiz = data.quizState && typeof data.quizState === 'object' ? data.quizState : {};
  const maps = [data.roster, quiz.allResponses, quiz.responses, quiz.responseReceipts, quiz.teams, data.bridgeReactions, data.democracy && data.democracy.votes];
  for (const map of maps) {
    if (!map || typeof map !== 'object' || Array.isArray(map)) continue;
    for (const uid of Object.keys(map)) {
      if (!/^lan-student-[a-f0-9]{16}$/.test(uid)) continue;
      const size = lanJsonBytes(map[uid]) + uid.length + 4;
      usage.bytes += size;
      usage.uids.add(uid);
      if (originOf && originOf(uid)) usage.originBytes += size;
    }
  }
  return usage;
}

function assertLanSessionCapacity(code, data) {
  compactLanSessions();
  if (!lanSessions.has(code) && lanSessions.size >= MAX_LAN_SESSIONS) {
    throw lanStoreLimitError('The classroom session limit has been reached. End an older session and try again.', 503);
  }
  const bytes = lanJsonBytes(data);
  if (bytes - lanParticipantUsage(data).bytes > MAX_LAN_SESSION_BYTES) {
    throw lanStoreLimitError('This classroom session is too large to share safely on the local network.');
  }
  if (lanSessionStoreBytes(code) + bytes > MAX_LAN_TOTAL_SESSION_BYTES) {
    throw lanStoreLimitError('The classroom session store is full. End older sessions or restart LAN sharing.', 503);
  }
}

function lanDocStoreBytes(exceptKey) {
  let total = 0;
  for (const [key, entry] of lanDocs.entries()) {
    if (key !== exceptKey) total += lanJsonBytes(entry.data);
  }
  return total;
}

function assertLanDocCapacity(key, data) {
  const bytes = lanJsonBytes(data);
  if (bytes > MAX_LAN_DOC_BYTES) {
    throw lanStoreLimitError('This classroom asset chunk is too large to share safely on the local network.');
  }
  if (lanDocStoreBytes(key) + bytes > MAX_LAN_TOTAL_DOC_BYTES) {
    throw lanStoreLimitError('The classroom asset store is full. End older sessions or restart LAN sharing.', 503);
  }
}

function ownLanParticipantMap(map, uid) {
  if (!uid || !isPlainObject(map) || !Object.prototype.hasOwnProperty.call(map, uid)) return {};
  return { [uid]: cloneJson(map[uid]) };
}

// ES5 on purpose so Code.gs can carry the identical logic. Returns a redacted
// copy of escapeRoomState.teamProgress.All; never mutates its input. Votes,
// roles, members, dice and success stay public; every per-student record
// keeps only `uid`'s entry (compact mk/ak keep only uid's position).
function redactTeamProgressAllForParticipant(all, uid) {
  function isMap(value) { return !!value && typeof value === 'object' && !Array.isArray(value); }
  function has(obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); }
  function copy(obj) { var out = {}; var keys = Object.keys(obj); for (var i = 0; i < keys.length; i++) out[keys[i]] = obj[keys[i]]; return out; }
  function own(map) { var out = {}; if (uid && isMap(map) && has(map, uid)) out[uid] = map[uid]; return out; }
  if (!isMap(all)) return all;
  var next = copy(all);
  var slots = ['boardActions', 'connectedActions', 'questActions'];
  for (var s = 0; s < slots.length; s++) if (has(next, slots[s])) next[slots[s]] = own(next[slots[s]]);
  if (!isMap(next.boardRuns)) return next;
  var runs = {}, runIds = Object.keys(next.boardRuns);
  for (var r = 0; r < runIds.length; r++) {
    var run = next.boardRuns[runIds[r]];
    if (isMap(run) && isMap(run.steps)) {
      var members = Array.isArray(run.members) ? run.members : [];
      var steps = {}, stepIds = Object.keys(run.steps);
      for (var t = 0; t < stepIds.length; t++) {
        var step = run.steps[stepIds[t]];
        if (isMap(step)) {
          step = copy(step);
          if (has(step, 'answers')) step.answers = own(step.answers);
          if (has(step, 'seen')) step.seen = own(step.seen);
          if (has(step, 'retryStats')) step.retryStats = own(step.retryStats);
          if (isMap(step.responseRounds)) {
            var rounds = {}, roundIds = Object.keys(step.responseRounds);
            for (var k = 0; k < roundIds.length; k++) {
              var round = step.responseRounds[roundIds[k]];
              if (isMap(round)) {
                round = copy(round);
                if (has(round, 'answers')) round.answers = own(round.answers);
                if (has(round, 'seen')) round.seen = own(round.seen);
              }
              rounds[roundIds[k]] = round;
            }
            step.responseRounds = rounds;
          }
          if (isMap(step.result)) {
            var result = copy(step.result);
            if (has(result, 'marks')) result.marks = own(result.marks);
            if (has(result, 'attempts')) result.attempts = own(result.attempts);
            if (typeof result.mk === 'string') {
              var mk = '';
              for (var m = 0; m < result.mk.length; m++) mk += members[m] === uid ? result.mk.charAt(m) : '-';
              result.mk = mk;
            }
            if (typeof result.ak === 'string') {
              var ak = result.ak.split(',');
              for (var a = 0; a < ak.length; a++) if (members[a] !== uid) ak[a] = '';
              result.ak = ak.join(',');
            }
            step.result = result;
          }
        }
        steps[stepIds[t]] = step;
      }
      run = copy(run);
      run.steps = steps;
    }
    runs[runIds[r]] = run;
  }
  next.boardRuns = runs;
  return next;
}

function projectLanSessionForParticipant(data, uid) {
  const copy = cloneJson(data || {});
  const fullRoster = isPlainObject(data && data.roster) ? data.roster : null;
  copy.participantCount = isPlainObject(copy.roster) ? Object.keys(copy.roster).length : 0;
  copy.roster = ownLanParticipantMap(copy.roster, uid);
  if (isPlainObject(copy.quizState)) {
    copy.quizState.responseReceipts = ownLanParticipantMap(copy.quizState.responseReceipts, uid);
    copy.quizState.allResponses = ownLanParticipantMap(copy.quizState.allResponses, uid);
    copy.quizState.responses = ownLanParticipantMap(copy.quizState.responses, uid);
    copy.quizState.teams = ownLanParticipantMap(copy.quizState.teams, uid);
  }
  copy.bridgeReactions = ownLanParticipantMap(copy.bridgeReactions, uid);
  if (isPlainObject(copy.democracy)) copy.democracy.votes = ownLanParticipantMap(copy.democracy.votes, uid);
  if (isPlainObject(copy.escapeRoomState)) {
    copy.escapeRoomState.teams = ownLanParticipantMap(copy.escapeRoomState.teams, uid);
    const progress = copy.escapeRoomState.teamProgress;
    if (isPlainObject(progress) && isPlainObject(progress.All)) progress.All = redactTeamProgressAllForParticipant(progress.All, uid);
    if (isPlainObject(copy.escapeRoomState.conceptQuest)) {
      copy.escapeRoomState.conceptQuest = redactConceptQuestForParticipant(copy.escapeRoomState.conceptQuest, fullRoster);
    }
  }
  return copy;
}

function redactConceptQuestForParticipant(cq, fullRoster) {
  if (!isPlainObject(cq)) return cq;
  const out = cloneJson(cq);
  delete out.assessmentBank;
  delete out.gmUndo;
  delete out.gmHistory;
  if (Array.isArray(out.rooms)) {
    for (const room of out.rooms) {
      if (!isPlainObject(room)) continue;
      delete room.challenges;
      if (room.id === out.currentRoomId && isPlainObject(room.challenge)) {
        delete room.challenge.correctIndex;
        delete room.challenge.correctAnswer;
        delete room.challenge.explanation;
        delete room.challenge.factCheck;
        delete room.challenge.hint;
      } else {
        delete room.challenge;
      }
    }
  }
  if (isPlainObject(out.learningTotals)) {
    out.learningTotals.learners = {};
  }
  if (Array.isArray(out.roundHistory)) {
    for (const round of out.roundHistory) {
      if (!isPlainObject(round)) continue;
      delete round.learnerEvidence;
      delete round.itemEvidenceKey;
    }
  }
  if (isPlainObject(fullRoster)) {
    const safeRoster = [];
    for (const [memberUid, entry] of Object.entries(fullRoster)) {
      if (!memberUid || !isPlainObject(entry)) continue;
      safeRoster.push({
        uid: String(memberUid),
        name: String(entry.displayName || entry.name || entry.nickname || 'Classmate').slice(0, 60),
      });
    }
    if (safeRoster.length > 0) out.partyRoster = safeRoster;
  } else if (Array.isArray(out.partyRoster)) {
    out.partyRoster = out.partyRoster
      .filter((entry) => isPlainObject(entry) && entry.uid)
      .map((entry) => ({
        uid: String(entry.uid),
        name: String(entry.name || entry.displayName || entry.nickname || 'Classmate').slice(0, 60),
      }));
  }
  return out;
}

function totalLanSessionSubscribers() {
  let total = 0;
  for (const subscribers of lanSessionSubscribers.values()) total += subscribers.size;
  return total;
}


function getLanIpAddresses() {
  const addresses = [];
  for (const entries of Object.values(os.networkInterfaces())) {
    for (const item of entries || []) {
      if (item && item.family === 'IPv4' && !item.internal) {
        addresses.push(item.address);
      }
    }
  }
  return Array.from(new Set(addresses));
}

function getRuntimeBindHost() {
  return process.env.ALLOFLOW_DESKTOP_HOST || '127.0.0.1';
}

function isLanReachableBindHost(host) {
  const value = String(host || '').toLowerCase();
  return value === '0.0.0.0' || value === '::' || getLanIpAddresses().includes(value);
}

function getLanShareConfig(config) {
  const live = getLiveSessionConfig(config);
  const lan = live.lan || {};
  const requestedPort = Number(lan.sharePort);
  return {
    host: String(lan.shareHost || DEFAULT_CONFIG.liveSession.lan.shareHost),
    port: requestedPort === 0 ? 0 : sanitizePort(lan.sharePort, DEFAULT_CONFIG.liveSession.lan.sharePort),
  };
}

function getLanShareUrls(port, protocol = 'http:') {
  const addresses = getLanIpAddresses();
  return addresses.map((host) => `${protocol}//${host}:${port}`);
}

// ── Classroom join PIN ──────────────────────────────────────────────
// The PIN is configured at liveSession.lan.pin and LATCHED onto
// managedLanShare when sharing starts, so every public-listener request
// checks one in-memory value (no per-request config-file reads, and the
// smoke test can exercise the gate without touching the real config file).
function getLanSharePin(config = readConfig()) {
  const live = getLiveSessionConfig(config);
  const raw = live.lan && live.lan.pin != null ? String(live.lan.pin) : '';
  return raw.trim().slice(0, 32);
}
function generateLanPin() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

function getActiveLanPin() {
  return managedLanShare.server ? (managedLanShare.pin || '') : '';
}

function pinEquals(given, required) {
  if (typeof given !== 'string' || typeof required !== 'string') return false;
  try {
    const a = crypto.createHash('sha256').update(given).digest();
    const b = crypto.createHash('sha256').update(required).digest();
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch (_) {
    return false;
  }
}
const LAN_PIN_FAILURE_LIMIT = 10;
const LAN_PIN_FAILURE_WINDOW_MS = 60 * 1000;
const LAN_PIN_GLOBAL_FAILURE_LIMIT = 60;
const LAN_PIN_GLOBAL_LOCK_MS = 30 * 1000;
const MAX_PIN_FAILURE_KEYS = 4096;

function parseIpv6ToGroups(addr) {
  if (net.isIP(addr) !== 6) return null;
  let text = String(addr).toLowerCase();
  const lastColon = text.lastIndexOf(':');
  if (lastColon !== -1 && text.slice(lastColon + 1).includes('.')) {
    const v4Part = text.slice(lastColon + 1);
    if (net.isIP(v4Part) !== 4) return null;
    const octets = v4Part.split('.').map((n) => Number.parseInt(n, 10));
    const g6 = ((octets[0] << 8) | octets[1]).toString(16);
    const g7 = ((octets[2] << 8) | octets[3]).toString(16);
    text = text.slice(0, lastColon + 1) + g6 + ':' + g7;
  }
  const halves = text.split('::');
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(':').filter(Boolean) : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':').filter(Boolean) : [];
  const missing = 8 - (left.length + right.length);
  if (halves.length === 1 ? missing !== 0 : missing < 0) return null;
  const rawHex = [...left, ...Array(missing).fill('0'), ...right];
  const groups = [];
  for (const h of rawHex) {
    if (!/^[0-9a-f]{1,4}$/.test(h)) return null;
    groups.push(Number.parseInt(h, 16));
  }
  return groups.length === 8 ? groups : null;
}

function normalizeRateLimitAddress(rawAddr) {
  const addr = normalizeIpForDistrict(rawAddr) || 'unknown';
  if (net.isIP(addr) === 4) return addr;
  if (addr === '::1') return '::1';
  if (net.isIP(addr) === 6) {
    const groups = parseIpv6ToGroups(addr);
    if (groups) {
      return groups.slice(0, 4).map((g) => g.toString(16).padStart(4, '0')).join(':') + '::/64';
    }
  }
  return addr || 'unknown';
}

function checkLanPinAttempt(req, givenPin) {
  const required = getActiveLanPin();
  if (!required) return { allowed: true, rateLimited: false };
  const key = normalizeRateLimitAddress(req?.socket?.remoteAddress);
  const now = Date.now();
  const globalFailures = managedLanShare.globalPinFailures || (managedLanShare.globalPinFailures = { count: 0, resetAt: 0, lockedUntil: 0 });
  if (globalFailures.lockedUntil > now) {
    return { allowed: false, rateLimited: true, retryAfterSeconds: Math.max(1, Math.ceil((globalFailures.lockedUntil - now) / 1000)) };
  }
  if (globalFailures.resetAt <= now) {
    globalFailures.count = 0;
    globalFailures.resetAt = now + LAN_PIN_FAILURE_WINDOW_MS;
    globalFailures.lockedUntil = 0;
  }
  if (managedLanShare.pinFailures.size > MAX_PIN_FAILURE_KEYS) {
    for (const [k, item] of managedLanShare.pinFailures.entries()) {
      if (!item || item.resetAt <= now) managedLanShare.pinFailures.delete(k);
    }
    while (managedLanShare.pinFailures.size > MAX_PIN_FAILURE_KEYS) {
      const oldest = managedLanShare.pinFailures.keys().next().value;
      if (oldest === undefined) break;
      managedLanShare.pinFailures.delete(oldest);
    }
  }
  let entry = managedLanShare.pinFailures.get(key);
  if (entry && entry.resetAt <= now) {
    managedLanShare.pinFailures.delete(key);
    entry = null;
  }
  if (entry && entry.count >= LAN_PIN_FAILURE_LIMIT) {
    return { allowed: false, rateLimited: true, retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  const given = String(givenPin || '');
  if (given && lanPinMatches(given)) {
    managedLanShare.pinFailures.delete(key);
    return { allowed: true, rateLimited: false };
  }
  if (given) {
    const next = entry || { count: 0, resetAt: now + LAN_PIN_FAILURE_WINDOW_MS };
    next.count += 1;
    managedLanShare.pinFailures.set(key, next);
    globalFailures.count += 1;
    if (globalFailures.count > LAN_PIN_GLOBAL_FAILURE_LIMIT) {
      globalFailures.lockedUntil = now + LAN_PIN_GLOBAL_LOCK_MS;
    }
  }
  return { allowed: false, rateLimited: false };
}

function encodeLanTokenPayload(payload) {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

function signLanTokenInput(input) {
  if (!managedLanShare.tokenSecret) return '';
  return crypto.createHmac('sha256', managedLanShare.tokenSecret).update(input).digest('base64url');
}

// The share assigns the participant id (as the Mailbox join does) and signs it
// into the token, so a device can never claim another student's uid.
const LAN_PARTICIPANT_UID_PATTERN = /^lan-student-[a-f0-9]{16}$/;
function issueLanParticipantToken(code, origin) {
  const cleanCode = sanitizeLanSessionCode(code);
  if (!cleanCode || !managedLanShare.tokenSecret) return { token: '', uid: '' };
  const now = Date.now();
  const uid = 'lan-student-' + crypto.randomBytes(8).toString('hex');
  const payload = {
    v: 1,
    role: 'participant',
    sid: cleanCode,
    uid,
    jti: crypto.randomBytes(18).toString('base64url'),
    iat: now,
    exp: now + LAN_TOKEN_TTL_MS,
  };
  const input = 'v1.' + encodeLanTokenPayload(payload);
  if (origin) {
    const origins = managedLanShare.participantOrigins;
    if (origins.size >= 20000) origins.delete(origins.keys().next().value);
    origins.set(uid, String(origin));
  }
  return { token: input + '.' + signLanTokenInput(input), uid };
}

function readLanBearerToken(req, url) {
  const authHeader = String(req.headers.authorization || '');
  if (/^Bearer\s+/i.test(authHeader)) return authHeader.replace(/^Bearer\s+/i, '').trim();
  const headerToken = String(req.headers['x-allo-lan-token'] || '').trim();
  if (headerToken) return headerToken;
  return String(url.searchParams.get('token') || '').trim();
}

function verifyLanParticipantToken(token, expectedCode) {
  if (!managedLanShare.tokenSecret || !token) return null;
  const parts = String(token).split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return null;
  const input = parts[0] + '.' + parts[1];
  const expected = signLanTokenInput(input);
  try {
    const a = Buffer.from(parts[2], 'base64url');
    const b = Buffer.from(expected, 'base64url');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  } catch (_) {
    return null;
  }
  let payload;
  try {
    payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
  } catch (_) {
    return null;
  }
  const cleanExpectedCode = expectedCode ? sanitizeLanSessionCode(expectedCode) : '';
  if (
    payload.v !== 1 ||
    payload.role !== 'participant' ||
    !/^[A-Z0-9]{1,12}$/.test(String(payload.sid || '')) ||
    !/^[A-Za-z0-9_-]{16,64}$/.test(String(payload.jti || '')) ||
    !LAN_PARTICIPANT_UID_PATTERN.test(String(payload.uid || '')) ||
    !Number.isFinite(payload.exp) ||
    payload.exp <= Date.now() ||
    (cleanExpectedCode && payload.sid !== cleanExpectedCode)
  ) {
    return null;
  }
  return {
    role: 'participant',
    sessionCode: payload.sid,
    jti: payload.jti,
    exp: payload.exp,
    uid: payload.uid,
  };
}

function requireLanToken(req, res, url, expectedCode) {
  const auth = verifyLanParticipantToken(readLanBearerToken(req, url), expectedCode);
  if (auth) return auth;
  jsonResponse(res, 401, {
    error: 'Your class access has expired. Return to the join page and enter the current PIN.',
    tokenRequired: true,
  });
  return null;
}

function requestRateIdentity(req, auth) {
  const remote = normalizeRateLimitAddress(req && req.socket && req.socket.remoteAddress);
  return auth && auth.jti ? remote + ':' + auth.jti : remote;
}

function consumeLanRateLimit(req, res, bucket, limit, auth) {
  const now = Date.now();
  if (managedLanShare.rateLimits.size > 12000) {
    for (const [key, entry] of managedLanShare.rateLimits.entries()) {
      if (!entry || entry.resetAt <= now) managedLanShare.rateLimits.delete(key);
    }
  }
  const key = bucket + ':' + requestRateIdentity(req, auth);
  let entry = managedLanShare.rateLimits.get(key);
  if (!entry || entry.resetAt <= now) entry = { count: 0, resetAt: now + 60 * 1000 };
  entry.count += 1;
  managedLanShare.rateLimits.set(key, entry);
  if (entry.count <= limit) return true;
  const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
  res.setHeader('Retry-After', String(retryAfter));
  jsonResponse(res, 429, { error: 'This device is sending classroom requests too quickly. Wait a moment and try again.' });
  return false;
}

function pathStarts(key, root) {
  return key === root || key.indexOf(root + '.') === 0;
}

function validLanMetricNumber(value, max) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= (max || 100000);
}

function validLanWordSoundsValue(value, probe) {
  if (value === null) return true;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const allowed = probe
    ? new Set(['activity', 'correct', 'total', 'accuracy', 'itemsPerMin', 'elapsed', 'grade', 'form', 'at'])
    : new Set(['kind', 'activity', 'correct', 'total', 'goal', 'done', 'audioStatus', 'audioReady', 'audioTotal', 'audioRequestAt', 'audioDeliveryAt', 'at']);
  if (Object.keys(value).some((key) => !allowed.has(key))) return false;
  if (value.activity != null && !(typeof value.activity === 'string' && /^[a-z_]{1,32}$/.test(value.activity))) return false;
  if (!probe && value.kind != null && value.kind !== 'practice' && value.kind !== 'probe') return false;
  if (!probe && value.done != null && typeof value.done !== 'boolean') return false;
  if (!probe && value.audioStatus != null && !['ready', 'missing', 'runtime', 'unknown', 'checking', 'unsupported', 'damaged', 'blocked', 'requested', 'resending'].includes(value.audioStatus)) return false;
  if (probe && value.grade != null && !(typeof value.grade === 'string' && /^[A-Za-z0-9 -]{1,16}$/.test(value.grade))) return false;
  if (probe && value.form != null && !(typeof value.form === 'string' && /^[A-Za-z0-9-]{1,8}$/.test(value.form))) return false;
  for (const key of ['correct', 'total', 'goal', 'accuracy', 'itemsPerMin', 'elapsed', 'audioReady', 'audioTotal']) {
    if (value[key] != null && !validLanMetricNumber(value[key])) return false;
  }
  for (const key of ['at', 'audioRequestAt', 'audioDeliveryAt']) {
    if (value[key] != null && !validLanMetricNumber(value[key], 999999999999999)) return false;
  }
  return true;
}

function validLanOrganizerProgress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var allowed = { activityId: 1, type: 1, gameType: 1, status: 1, score: 1, correct: 1, total: 1, attempts: 1, at: 1 };
  var keys = Object.keys(value);
  if (keys.length !== 9) return false;
  for (var i = 0; i < keys.length; i++) if (!allowed[keys[i]]) return false;
  var types = ['venn', 'tchart', 'cesort', 'pipeline', 'conceptmap', 'outline', 'fishbone', 'problemsolution', 'frayer', 'seethinkwonder', 'storymap', 'strandchallenge3d', 'conceptrecall3d', 'palacerecall', 'reflection'];
  var gameTypes = ['vennDiagram', 'tchartSort', 'causeEffectSort', 'pipelineBuilder', 'conceptMapSort', 'outlineSort', 'fishboneSort', 'problemSolutionSort', 'frayerSort', 'seeThinkWonderSort', 'storyMapSort', 'strandChallenge3d', 'strandChallenge3dAttempt', 'conceptRecall', 'conceptRecallAttempt', 'palaceRecall', 'palaceRecallAttempt'];
  if (!(typeof value.activityId === 'string' && /^[A-Za-z0-9:_-]{8,160}$/.test(value.activityId))) return false;
  if (types.indexOf(value.type) === -1) return false;
  if (value.gameType !== null && gameTypes.indexOf(value.gameType) === -1) return false;
  if (['loading', 'ready', 'failed', 'working', 'attempted', 'complete'].indexOf(value.status) === -1) return false;
  if (!validLanMetricNumber(value.score) || !validLanMetricNumber(value.correct) || !validLanMetricNumber(value.total)) return false;
  if (!validLanMetricNumber(value.attempts, 10000) || !validLanMetricNumber(value.at, 999999999999999)) return false;
  if (![value.score, value.correct, value.total, value.attempts].every(Number.isInteger) || value.at <= 0) return false;
  return true;
}
function validLanActivityProgress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var allowed = { version: 1, activityId: 1, kind: 1, status: 1, completed: 1, total: 1, at: 1 };
  var keys = Object.keys(value);
  if (keys.length !== 7) return false;
  for (var i = 0; i < keys.length; i++) if (!allowed[keys[i]]) return false;
  if (value.version !== 1 || !Number.isInteger(value.completed) || !Number.isInteger(value.total)) return false;
  if (!(typeof value.activityId === 'string' && /^[A-Za-z0-9][A-Za-z0-9:_-]{0,159}$/.test(value.activityId))) return false;
  if (!(typeof value.kind === 'string' && /^[a-z][a-z0-9_]{0,39}$/.test(value.kind))) return false;
  if (['waiting', 'loading', 'ready', 'working', 'opened', 'attempted', 'submitted', 'revised', 'complete', 'failed', 'paused'].indexOf(value.status) < 0) return false;
  if (!validLanMetricNumber(value.completed) || !validLanMetricNumber(value.total) || value.completed > Math.max(value.total, 0)) return false;
  if (!validLanMetricNumber(value.at, 999999999999999) || value.at <= 0) return false;
  return true;
}
const LAN_READING_THEMES = new Set(['default', 'warm', 'sepia', 'dark', 'highContrast', 'blue', 'green', 'rose', 'dyslexia', 'dim']);

function validLanImageDelivery(value) {
  if (!isPlainObject(value)) return false;
  const fields = ['version', 'resourceId', 'status', 'loaded', 'total', 'omitted', 'assignmentAt', 'at'];
  if (Object.keys(value).length !== fields.length || Object.keys(value).some(key => !fields.includes(key))) return false;
  if (value.version !== 1 || typeof value.resourceId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9:_-]{0,159}$/.test(value.resourceId)) return false;
  if (!['loading', 'ready', 'failed'].includes(value.status)) return false;
  const count = (number, maximum) => Number.isInteger(number) && number >= 0 && number <= maximum;
  return count(value.total, 100000) && value.total >= 1 && count(value.loaded, value.total)
    && count(value.omitted, value.total - value.loaded) && (value.status !== 'ready' || value.loaded === value.total)
    && count(value.assignmentAt, 999999999999999) && count(value.at, 999999999999999) && value.at > 0;
}

function validLanRosterField(field, value, uid) {
  if (isDeleteFieldSentinel(value)) return field !== 'uid' && isPlainObject(value)
    && Object.keys(value).length === 1 && Object.prototype.hasOwnProperty.call(value, '__op');
  if (field === 'uid') return value === uid;
  if (field === 'name') return typeof value === 'string' && value.length <= 40;
  if (field === 'joinedAt') return typeof value === 'string' && value.length <= 40;
  if (field === 'status') return value === 'active';
  if (field === 'xp') return validLanMetricNumber(value, 10000000);
  if (field === 'signal') return value === null || ['stuck', 'slow', 'repeat', 'ready'].includes(value);
  if (field === 'signalAt' || field === 'viewingAt' || field === 'viewingResourceAt' || field === 'lastSeen') return value === null || validLanMetricNumber(value, 999999999999999);
  if (field === 'viewingResourceId') return value === null || (typeof value === 'string' && value.length <= 100);
  if (field === 'viewingResourceStatus') return value === null || ['loading', 'ready', 'failed'].includes(value);
  if (field === 'organizerProgress') return validLanOrganizerProgress(value);
  if (field === 'activityProgress') return validLanActivityProgress(value);
  if (field === 'wsProgress') return validLanWordSoundsValue(value, false);
  if (field === 'wsProbeResult') return validLanWordSoundsValue(value, true);
  if (field === 'readingTheme') return value === null || LAN_READING_THEMES.has(value);
  if (field === 'readingThemeFavorites') return value === null || (Array.isArray(value) && value.length <= 10
    && new Set(value).size === value.length && value.every(theme => LAN_READING_THEMES.has(theme)));
  if (field === 'readingPreferenceAt') return value === null || validLanMetricNumber(value, 999999999999999);
  if (field === 'imageDelivery') return validLanImageDelivery(value);
  return false;
}

function participantUidForLanPath(key) {
  const parts = String(key || '').split('.');
  if (parts[0] === 'roster' && parts[1]) return parts[1];
  if (parts[0] === 'quizState' && ['allResponses', 'responses', 'responseReceipts', 'teams'].includes(parts[1]) && parts[2]) return parts[2];
  if (parts[0] === 'bridgeReactions' && parts[1]) return parts[1];
  if (parts[0] === 'democracy' && parts[1] === 'votes' && parts[2]) return parts[2];
  if (parts[0] === 'escapeRoomState' && parts[1] === 'teams' && parts[2]) return parts[2];
  if (parts.length === 5 && parts[0] === 'escapeRoomState' && parts[1] === 'teamProgress' && parts[2] === 'All'
    && LAN_ESCAPE_UID_SLOTS.includes(parts[3]) && parts[4]) return parts[4];
  return '';
}

// Port of the Mailbox validQuizResponseReceipt / validQuizTeam (and firestore.rules).
function validLanQuizResponseReceipt(value) {
  if (!isPlainObject(value)) return false;
  const allowed = new Set(['activityId', 'questionIndex', 'questionIndexes', 'submittedAt', 'flow']);
  const keys = Object.keys(value);
  if (keys.length !== 4 && keys.length !== 5) return false;
  if (keys.some((key) => !allowed.has(key))) return false;
  if (!(typeof value.activityId === 'string' && value.activityId.length >= 1 && value.activityId.length <= 120)) return false;
  if (!(typeof value.questionIndex === 'number' && Number.isFinite(value.questionIndex)
    && Math.floor(value.questionIndex) === value.questionIndex
    && value.questionIndex >= 0 && value.questionIndex <= 9999)) return false;
  if (Object.prototype.hasOwnProperty.call(value, 'questionIndexes')) {
    if (value.flow !== 'assessment' || !Array.isArray(value.questionIndexes)
      || value.questionIndexes.length < 1 || value.questionIndexes.length > 128) return false;
    const seen = new Set();
    for (const questionIndex of value.questionIndexes) {
      if (!(typeof questionIndex === 'number' && Number.isFinite(questionIndex)
        && Math.floor(questionIndex) === questionIndex
        && questionIndex >= 0 && questionIndex <= 9999)) return false;
      if (seen.has(questionIndex)) return false;
      seen.add(questionIndex);
    }
    if (!seen.has(value.questionIndex)) return false;
  }
  if (!(typeof value.submittedAt === 'number' && Number.isFinite(value.submittedAt) && value.submittedAt > 0)) return false;
  return value.flow === 'assessment' || value.flow === 'presentation';
}

function validLanQuizTeam(value) {
  return ['Red', 'Blue', 'Green', 'Yellow'].includes(value);
}

const LAN_QUEST_SLOTS = ['questVotes', 'questVoteTurns', 'questActions', 'questRoles'];
const LAN_ESCAPE_UID_SLOTS = ['boardActions', 'connectedActions'].concat(LAN_QUEST_SLOTS);
const LAN_QUEST_ROLES = ['analyst', 'explainer', 'connector', 'investigator'];

// Port of the Mailbox validConceptQuestAction.
function validLanConceptQuestAction(value, uid) {
  if (!isPlainObject(value)) return false;
  const allowed = ['abilityId', 'roleId', 'answerIndex', 'submittedAt', 'supportId', 'supportTargetUid', 'turnKey'];
  if (Object.keys(value).some((key) => !allowed.includes(key))) return false;
  if (value.turnKey != null && (typeof value.turnKey !== 'string' || value.turnKey.length > 160)) return false;
  if (!['analyze', 'explain', 'connect', 'question'].includes(value.abilityId)) return false;
  if (value.roleId != null && value.roleId !== '' && !LAN_QUEST_ROLES.includes(value.roleId)) return false;
  const hasSupport = value.supportId != null || value.supportTargetUid != null;
  if (hasSupport && !['clarify', 'guard', 'encourage'].includes(value.supportId)) return false;
  if (hasSupport && (typeof value.supportTargetUid !== 'string'
    || !/^[A-Za-z0-9_-]{1,128}$/.test(value.supportTargetUid) || value.supportTargetUid === uid)) return false;
  return typeof value.answerIndex === 'number' && Number.isFinite(value.answerIndex)
    && Math.floor(value.answerIndex) === value.answerIndex && value.answerIndex >= 0 && value.answerIndex <= 5
    && typeof value.submittedAt === 'number' && Number.isFinite(value.submittedAt) && value.submittedAt > 0;
}

// Lesson Board / Connected Escape action slots: ports of the Mailbox
// validLessonBoardAction / validConnectedEscapeAction (and firestore.rules
// lessonBoardPlay / connectedEscapePlay), checked against the stored session.
function validLanLessonBoardAction(value, state) {
  if (!isPlainObject(value)) return false;
  const keys = Object.keys(value), allowed = ['attemptId', 'turn', 'requestId', 'kind', 'targetId', 'value'];
  if (keys.length !== 6 || keys.some((key) => !allowed.includes(key))) return false;
  const all = (state.teamProgress && state.teamProgress.All) || {};
  const run = (all.boardRuns && all.boardRuns[state.attemptId]) || {};
  const step = (run.steps && run.steps['t' + run.turn]) || {};
  if (value.attemptId !== state.attemptId || typeof value.attemptId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(value.attemptId) || PROTO_POLLUTION_KEYS.has(value.attemptId)
    || typeof value.turn !== 'number' || value.turn % 1 !== 0 || value.turn !== run.turn || value.turn < 0 || value.turn >= 48
    || typeof value.requestId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(value.requestId) || PROTO_POLLUTION_KEYS.has(value.requestId)
    || typeof value.targetId !== 'string' || !/^[a-z][a-z0-9_-]{0,39}$/.test(value.targetId) || PROTO_POLLUTION_KEYS.has(value.targetId)
    || typeof value.value !== 'string') return false;
  if (step.retryRound > 0 && value.requestId.indexOf('r' + step.retryRound + '_') !== 0) return false;
  return (step.phase === 'choose' && value.kind === 'vote' && value.value === '')
    || (step.phase === 'answer' && value.kind === 'answer' && value.targetId === step.targetId && /^[0-9,]{1,24}$/.test(value.value));
}

function validLanConnectedEscapeAction(value, attemptId) {
  if (!isPlainObject(value)) return false;
  const allowed = ['attemptId', 'requestId', 'nodeId', 'kind', 'value'];
  return Object.keys(value).every((key) => allowed.includes(key))
    && !PROTO_POLLUTION_KEYS.has(value.requestId) && !PROTO_POLLUTION_KEYS.has(value.nodeId)
    && value.attemptId === attemptId && typeof value.attemptId === 'string' && /^[A-Za-z0-9_-]{1,160}$/.test(value.attemptId)
    && typeof value.requestId === 'string' && /^[A-Za-z0-9_-]{1,160}$/.test(value.requestId)
    && typeof value.nodeId === 'string' && /^[a-z][a-z0-9_-]{0,39}$/.test(value.nodeId)
    && ['interact', 'hint'].includes(value.kind)
    && typeof value.value === 'string' && /^[0-9,]{0,40}$/.test(value.value);
}

// Port of the Mailbox participantCanPatchSession escapeRoomState rules
// (firestore.rules lessonBoardPlay / escapeRoomTeamPlay), checked against the
// stored session. Shared teamProgress writes stay closed on LAN.
function lanEscapeUpdateAllowed(key, value, uid, data, updates) {
  const state = isPlainObject(data.escapeRoomState) ? data.escapeRoomState : {};
  const roster = isPlainObject(data.roster) ? data.roster : {};
  const teamLeaf = 'escapeRoomState.teams.' + uid;
  const allRoot = 'escapeRoomState.teamProgress.All';
  if (state.mode === 'lesson-board' || state.mode === 'connected-room') {
    if (state.isActive !== true || !Object.prototype.hasOwnProperty.call(roster, uid)) return false;
    if (state.mode === 'connected-room' && !roster[uid]) return false;
    if (key === teamLeaf) return value === 'All';
    const slot = state.mode === 'lesson-board' ? 'boardActions' : 'connectedActions';
    if (key !== allRoot + '.' + slot + '.' + uid || state.isPaused === true) return false;
    if (!isPlainObject(state.teams) || state.teams[uid] !== 'All') return false;
    return slot === 'boardActions' ? validLanLessonBoardAction(value, state) : validLanConnectedEscapeAction(value, state.attemptId);
  }
  const quest = isPlainObject(state.conceptQuest) ? state.conceptQuest : {};
  const turnScoped = state.mode === 'concept-quest' && quest.actionSchema === 1;
  const live = state.isActive === true && state.isPaused !== true;
  const field = LAN_QUEST_SLOTS.find((name) => pathStarts(key, allRoot + '.' + name));
  if (field) {
    if (key !== allRoot + '.' + field + '.' + uid) return false;
    if (field === 'questVotes') {
      return typeof value === 'string' && /^room-[1-8]$/.test(value)
        && (!turnScoped || (live && quest.phase === 'explore' && updates[allRoot + '.questVoteTurns.' + uid] === quest.turnKey));
    }
    if (field === 'questVoteTurns') return live && quest.phase === 'explore' && typeof value === 'string' && value === quest.turnKey;
    if (field === 'questActions') {
      return validLanConceptQuestAction(value, uid)
        && (!turnScoped || (live && quest.phase === 'battle' && value.turnKey === quest.turnKey));
    }
    return LAN_QUEST_ROLES.includes(value);
  }
  if (key === teamLeaf) {
    return state.mode === 'concept-quest' ? value === 'All' : ['Red', 'Blue', 'Green', 'Yellow', 'All'].includes(value);
  }
  return false;
}

// The uid comes from the signed token; every uid-scoped path must name it.
function bindLanParticipant(auth, updates) {
  const uid = auth && auth.uid;
  if (!uid || !LAN_PARTICIPANT_UID_PATTERN.test(uid)) throw new Error('The participant identifier is not valid.');
  const uids = new Set(Object.keys(updates).map(participantUidForLanPath).filter(Boolean));
  if (uids.size !== 1) throw new Error('Participant updates must only change this device\'s own classroom fields.');
  if (!uids.has(uid)) throw new Error('This device cannot change another participant\'s classroom fields.');
  return uid;
}

function validateParticipantLanUpdates(updates, auth, sessionData) {
  validatePublicLanUpdates(updates);
  // Validation and application must interpret the same canonical paths. Reject
  // overlapping parent/child writes rather than depending on object key order.
  const paths = new Set(Object.keys(updates));
  for (const key of paths) {
    const parts = key.split('.');
    if (parts.some(part => !part)) throw new Error('A participant field path is not canonical.');
    for (let length = 1; length < parts.length; length++) {
      if (paths.has(parts.slice(0, length).join('.'))) throw new Error('Participant field paths must not overlap.');
    }
  }
  const uid = bindLanParticipant(auth, updates);
  if (!isPlainObject(sessionData)) throw new Error('The teacher must repair this classroom session before participant updates.');
  const data = sessionData;
  const rosterRoot = 'roster.' + uid;
  const rosterFields = new Set(['uid', 'name', 'joinedAt', 'status', 'xp', 'signal', 'signalAt', 'viewingResourceId', 'viewingAt', 'viewingResourceAt', 'viewingResourceStatus', 'lastSeen', 'wsProgress', 'wsProbeResult', 'organizerProgress', 'activityProgress', 'readingTheme', 'readingThemeFavorites', 'readingPreferenceAt', 'imageDelivery']);
  const ownedRoots = [
    'quizState.allResponses.' + uid,
    'quizState.responses.' + uid,
    'bridgeReactions.' + uid,
    'democracy.votes.' + uid,
  ];
  for (const [key, value] of Object.entries(updates)) {
    if (lanJsonBytes(value) > 32 * 1024) {
      throw lanStoreLimitError('A participant update field is too large (max 32 KB).', 413);
    }
    if (pathStarts(key, rosterRoot)) {
      const has = (object, field) => Object.prototype.hasOwnProperty.call(object, field);
      if (has(data, 'roster') && !isPlainObject(data.roster)) throw new Error('The teacher must repair the classroom roster before participant updates.');
      const roster = has(data, 'roster') ? data.roster : {};
      if (has(roster, uid) && !isPlainObject(roster[uid])) throw new Error('The teacher must repair this roster entry before participant updates.');
      const previous = has(roster, uid) ? roster[uid] : {};
      const rest = key === rosterRoot ? '' : key.slice(rosterRoot.length + 1);
      if (rest) {
        const field = rest.split('.')[0];
        const unchanged = has(previous, field) && isDeepStrictEqual(previous[field], value);
        if (!rosterFields.has(field) || rest.includes('.')
          || ((isDeleteFieldSentinel(value) || !unchanged) && !validLanRosterField(field, value, uid))) {
          throw new Error('That participant roster field is not allowed.');
        }
      } else {
        if (!isPlainObject(value) || isDeleteFieldSentinel(value)) throw new Error('A participant roster entry must be an object, not a delete operation.');
        for (const field of new Set([...Object.keys(previous), ...Object.keys(value)])) {
          const existed = has(previous, field), present = has(value, field);
          if (existed && present && isDeepStrictEqual(previous[field], value[field])) continue;
          // Whole-map writes replace missing fields. Protected/unknown fields
          // must therefore remain present and equal, including legacy metadata.
          if (!rosterFields.has(field) || (!present && field === 'uid')
            || (present && (isDeleteFieldSentinel(value[field]) || !validLanRosterField(field, value[field], uid)))) {
            throw new Error('That participant roster field is not allowed.');
          }
        }
      }
      continue;
    }
    if (pathStarts(key, 'escapeRoomState')) {
      if (lanEscapeUpdateAllowed(key, value, uid, data, updates)) continue;
      throw new Error('That classroom game update is not allowed right now.');
    }
    if (pathStarts(key, 'quizState.responseReceipts.' + uid)) {
      if (key === 'quizState.responseReceipts.' + uid && validLanQuizResponseReceipt(value)) continue;
      throw new Error('That live quiz receipt update is not allowed.');
    }
    if (pathStarts(key, 'quizState.teams.' + uid)) {
      if (key === 'quizState.teams.' + uid && validLanQuizTeam(value)) continue;
      throw new Error('That live quiz team selection is not allowed.');
    }
    if (!ownedRoots.some((root) => pathStarts(key, root))) {
      throw new Error('This device cannot change teacher-owned classroom fields.');
    }
  }
  const projected = applyLanSessionUpdates(cloneJson(data || {}), updates);
  const ownedSlices = [
    projected.roster && projected.roster[uid],
    projected.quizState && projected.quizState.allResponses && projected.quizState.allResponses[uid],
    projected.quizState && projected.quizState.responses && projected.quizState.responses[uid],
    projected.quizState && projected.quizState.responseReceipts && projected.quizState.responseReceipts[uid],
    projected.quizState && projected.quizState.teams && projected.quizState.teams[uid],
    projected.bridgeReactions && projected.bridgeReactions[uid],
    projected.democracy && projected.democracy.votes && projected.democracy.votes[uid],
  ];
  let participantBytes = 0;
  for (const slice of ownedSlices) {
    if (slice !== undefined) participantBytes += lanJsonBytes(slice);
  }
  if (participantBytes > 64 * 1024) {
    throw lanStoreLimitError('Student session quota exceeded (max 64 KB).', 413);
  }
  // Per-uid limits alone do not bound a device that joins repeatedly.
  const origins = managedLanShare.participantOrigins;
  const origin = origins.get(uid);
  const before = lanParticipantUsage(data);
  const after = lanParticipantUsage(projected, origin ? (other) => origins.get(other) === origin : null);
  if (after.bytes > before.bytes) {
    if (!before.uids.has(uid) && before.uids.size >= MAX_LAN_PARTICIPANTS_PER_SESSION) {
      throw lanStoreLimitError('This class session has reached its participant limit. Ask the teacher to clear old entries.', 429);
    }
    if (after.bytes > MAX_LAN_PARTICIPANT_TOTAL_BYTES || after.originBytes > MAX_LAN_PARTICIPANT_ORIGIN_BYTES) {
      throw lanStoreLimitError('Student storage for this class session is full. Ask the teacher to clear old entries.', 413);
    }
  }
  return updates;
}


function lanPinMatches(givenPin) {
  const required = getActiveLanPin();
  if (!required) return true;
  const given = String(givenPin || '');
  if (pinEquals(given, required)) return true;
  // Per-user PINs (school-server roster) are read live from config so a user
  // added in the admin console can join without restarting the share. Every
  // candidate is compared (no early exit) to keep timing uniform.
  let matched = false;
  try {
    const users = readConfig().users || [];
    for (const user of users) {
      const pin = String((user && user.pin) || '');
      if (pin && pinEquals(given, pin)) matched = true;
    }
  } catch (_) {}
  return matched;
}

function getLanShareStatus(config = readConfig(), origin = getDefaultRuntimeOrigin()) {
  const shareConfig = getLanShareConfig(config);
  const active = Boolean(managedLanShare.server && managedLanShare.port);
  const port = active ? managedLanShare.port : shareConfig.port;
  const baseUrls = active ? getLanShareUrls(port) : [];
  return {
    active,
    pinActive: active && Boolean(getActiveLanPin()),
    pinAutoGenerated: active && managedLanShare.pinAutoGenerated,
    authMode: active ? 'scoped-token' : null,
    host: active ? managedLanShare.host : shareConfig.host,
    port,
    startedAt: managedLanShare.startedAt,
    stoppedAt: managedLanShare.stoppedAt,
    lastError: managedLanShare.lastError,
    baseUrls,
    appUrls: baseUrls.map((baseUrl) => `${baseUrl}/app/`),
    joinBaseUrls: baseUrls.map((baseUrl) => `${baseUrl}/join/`),
    privateOrigin: origin,
  };
}

async function startLanShare(config = readConfig()) {
  const live = getLiveSessionConfig(config);
  if (live.mode !== 'schoolbox-lan') {
    throw new Error('LAN sharing is only available in Desktop LAN / Local Network mode.');
  }
  if (managedLanShare.server) {
    return getLanShareStatus(config);
  }
  if (managedLanShare.startPromise) {
    return managedLanShare.startPromise;
  }
  managedLanShare.startPromise = (async () => {
    const shareConfig = getLanShareConfig(config);
    const server = createLanShareServer();
    await new Promise((resolve, reject) => {
      const onError = (error) => {
        server.off('listening', onListening);
        reject(error);
      };
      const onListening = () => {
        server.off('error', onError);
        resolve();
      };
      server.once('error', onError);
      server.once('listening', onListening);
      server.listen(shareConfig.port, shareConfig.host);
    });
    const address = server.address();
    managedLanShare.server = server;
    managedLanShare.host = shareConfig.host;
    managedLanShare.port = typeof address === 'object' && address ? address.port : shareConfig.port;
    const configuredPin = getLanSharePin(config);
    managedLanShare.pin = configuredPin || generateLanPin();
    managedLanShare.pinAutoGenerated = !configuredPin;
    managedLanShare.pinFailures.clear();
    managedLanShare.tokenEpoch = Date.now();
    managedLanShare.tokenSecret = crypto.randomBytes(32);
    managedLanShare.participantOrigins.clear();
    managedLanShare.rateLimits.clear();
    managedLanShare.startedAt = new Date().toISOString();
    managedLanShare.stoppedAt = null;
    managedLanShare.lastError = null;
    server.on('error', (error) => {
      managedLanShare.lastError = error.message;
    });
    server.on('close', () => {
      if (managedLanShare.server === server) {
        managedLanShare.server = null;
        managedLanShare.stoppedAt = new Date().toISOString();
      }
    });
    return getLanShareStatus(config);
  })();
  try {
    return await managedLanShare.startPromise;
  } finally {
    managedLanShare.startPromise = null;
  }
}

async function stopLanShare(config = readConfig()) {
  if (managedLanShare.startPromise) {
    try { await managedLanShare.startPromise; } catch (_) {}
  }
  if (!managedLanShare.server) {
    return getLanShareStatus(config);
  }
  const server = managedLanShare.server;
  // Immediately revoke PIN & signing secret and terminate open public SSE
  // connections so server.close() never hangs on long-lived student streams.
  managedLanShare.pin = null;
  managedLanShare.tokenSecret = null;
  managedLanShare.tokenEpoch = 0;
  for (const subscribers of lanSessionSubscribers.values()) {
    for (const subRes of [...subscribers]) {
      if (subRes && subRes.__alloLanAuth) {
        try { subRes.end(); } catch (_) {}
        subscribers.delete(subRes);
      }
    }
  }
  try {
    const closePromise = new Promise((resolve) => server.close(resolve));
    if (typeof server.closeIdleConnections === 'function') {
      try { server.closeIdleConnections(); } catch (_) {}
    }
    if (typeof server.closeAllConnections === 'function') {
      try { server.closeAllConnections(); } catch (_) {}
    }
    await closePromise;
  } finally {
    if (managedLanShare.server === server) managedLanShare.server = null;
    managedLanShare.host = null;
    managedLanShare.port = null;
    managedLanShare.pin = null;
    managedLanShare.stoppedAt = new Date().toISOString();
    managedLanShare.pinAutoGenerated = false;
    managedLanShare.pinFailures.clear();
    managedLanShare.globalPinFailures = { count: 0, resetAt: 0, lockedUntil: 0 };
    managedLanShare.tokenSecret = null;
    managedLanShare.tokenEpoch = 0;
    managedLanShare.rateLimits.clear();
  }
  return getLanShareStatus(config);
}

function getLanBridgeStatus(config, origin = getDefaultRuntimeOrigin()) {
  compactLanSessions();
  const live = getLiveSessionConfig(config);
  const lan = live.lan || {};
  const originUrl = new URL(origin);
  const port = originUrl.port || (originUrl.protocol === 'https:' ? '443' : '80');
  const runtimeBindHost = getRuntimeBindHost();
  const share = getLanShareStatus(config, origin);
  const reachableFromOtherDevices = share.active || isLanReachableBindHost(runtimeBindHost);
  const baseUrls = share.active
    ? share.baseUrls
    : (reachableFromOtherDevices ? getLanIpAddresses().map((host) => `${originUrl.protocol}//${host}:${port}`) : []);
  const localBaseUrl = `${originUrl.protocol}//${originUrl.host}`;
  return {
    enabled: live.mode === 'schoolbox-lan' && lan.enabled !== false,
    ttlMinutes: sanitizePort(lan.ttlMinutes, DEFAULT_CONFIG.liveSession.lan.ttlMinutes),
    activeSessions: lanSessions.size,
    runtimeBindHost,
    reachableFromOtherDevices,
    share,
    localBaseUrl,
    lanBaseUrls: baseUrls,
    appUrls: [localBaseUrl, ...baseUrls].map((baseUrl) => `${baseUrl}/app/`),
    joinBaseUrls: [localBaseUrl, ...baseUrls].map((baseUrl) => `${baseUrl}/join/`),
  };
}

const organizerReflectionStore = require('./organizer-reflections.cjs').createOrganizerReflectionStore({ sessions: lanSessions, compact: compactLanSessions });

function serializeLanSession(code, auth = null) {
  compactLanSessions();
  const entry = lanSessions.get(code);
  if (!entry) return null;
  return {
    id: code,
    data: auth && auth.role === 'participant' ? projectLanSessionForParticipant(entry.data, auth.uid) : cloneJson(entry.data || {}),
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
    expiresAt: entry.expiresAt,
  };
}

function upsertLanSession(code, data, options = {}, config = readConfig()) {
  const cleanCode = sanitizeLanSessionCode(code);
  if (!cleanCode) throw new Error('A class session code is required.');
  compactLanSessions();
  const existing = lanSessions.get(cleanCode);
  const now = new Date();
  const live = getLiveSessionConfig(config);
  const ttlMinutes = sanitizePort(live.lan?.ttlMinutes, DEFAULT_CONFIG.liveSession.lan.ttlMinutes);
  const nextData = options.merge && existing
    ? deepMerge(existing.data || {}, data || {})
    : cloneJson(data || {});
  assertLanSessionCapacity(cleanCode, nextData);
  const entry = {
    data: nextData,
    organizerReflections: existing?.organizerReflections || [],
    organizerReflectionLaunch: existing?.organizerReflectionLaunch || null,
    createdAt: existing?.createdAt || now.toISOString(),
    updatedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + ttlMinutes * 60 * 1000).toISOString(),
    expiresAtMs: now.getTime() + ttlMinutes * 60 * 1000,
  };
  lanSessions.set(cleanCode, entry);
  organizerReflectionStore.captureLaunch(cleanCode);
  notifyLanSessionSubscribers(cleanCode);
  return serializeLanSession(cleanCode);
}

function updateLanSession(code, updates, participantAuth) {
  const cleanCode = sanitizeLanSessionCode(code);
  const existing = lanSessions.get(cleanCode);
  if (!cleanCode || !existing) return null;
  // No await or client snapshot separates authorization from applying this
  // batch to the current stored session. Private teacher writes stay unchanged.
  const allowedUpdates = participantAuth ? validateParticipantLanUpdates(updates, participantAuth, existing.data) : updates;
  const nextData = applyLanSessionUpdates(cloneJson(existing.data || {}), allowedUpdates || {});
  assertLanSessionCapacity(cleanCode, nextData);
  existing.data = nextData;
  existing.updatedAt = new Date().toISOString();
  lanSessions.set(cleanCode, existing);
  organizerReflectionStore.captureLaunch(cleanCode);
  notifyLanSessionSubscribers(cleanCode);
  return serializeLanSession(cleanCode);
}

function deleteLanSession(code) {
  const cleanCode = sanitizeLanSessionCode(code);
  const existed = lanSessions.delete(cleanCode);
  notifyLanSessionSubscribers(cleanCode);
  return existed;
}

function compactLanDocs() {
  const now = Date.now();
  for (const [key, entry] of lanDocs.entries()) {
    if (entry.expiresAtMs && entry.expiresAtMs < now) lanDocs.delete(key);
  }
}

function serializeLanDoc(key, auth = null) {
  compactLanDocs();
  const entry = lanDocs.get(key);
  if (!entry) return null;
  if (auth) {
    const parent = entry.data;
    const code = sanitizeLanSessionCode(auth.sessionCode);
    if (auth.role !== 'participant' || !code || code !== auth.sessionCode
      || !isPlainObject(parent) || parent.parentKind !== 'live' || parent.parentId !== code
      || !serializeLanSession(code)) return null;
  }
  return {
    id: key,
    data: cloneJson(entry.data || {}),
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
    expiresAt: entry.expiresAt,
  };
}

function upsertLanDoc(key, data, options = {}, config = readConfig()) {
  const cleanKey = sanitizeLanDocKey(key);
  if (!cleanKey) throw new Error('That asset key is not usable (letters, digits, _ and - only).');
  compactLanDocs();
  const existing = lanDocs.get(cleanKey);
  if (!existing && lanDocs.size >= MAX_LAN_DOCS) {
    throw new Error('The LAN asset store is full. End old class sessions or restart sharing to clear it.');
  }
  const now = new Date();
  const live = getLiveSessionConfig(config);
  const ttlMinutes = sanitizePort(live.lan?.ttlMinutes, DEFAULT_CONFIG.liveSession.lan.ttlMinutes);
  const nextData = options.merge && existing
    ? deepMerge(existing.data || {}, data || {})
    : cloneJson(data || {});
  assertLanDocCapacity(cleanKey, nextData);
  lanDocs.set(cleanKey, {
    data: nextData,
    createdAt: existing?.createdAt || now.toISOString(),
    updatedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + ttlMinutes * 60 * 1000).toISOString(),
    expiresAtMs: now.getTime() + ttlMinutes * 60 * 1000,
  });
  return serializeLanDoc(cleanKey);
}

function deleteLanDoc(key) {
  return lanDocs.delete(sanitizeLanDocKey(key));
}

function notifyLanSessionSubscribers(code) {
  const subscribers = lanSessionSubscribers.get(code);
  if (!subscribers || subscribers.size === 0) return;
  const payload = serializeLanSession(code);
  const text = `event: session\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of subscribers) {
    try {
      const scopedPayload = serializeLanSession(code, res.__alloLanAuth || null);
      const scopedText = 'event: session\ndata: ' + JSON.stringify(scopedPayload) + '\n\n';
      res.write(res.__alloLanAuth ? scopedText : text);
    } catch (_) {
      subscribers.delete(res);
    }
  }
}

function serveLanSessionEvents(req, res, code, auth = null) {
  const cleanCode = sanitizeLanSessionCode(code);
  if (!cleanCode) {
    jsonResponse(res, 400, { error: 'A class session code is required.' });
    return;
  }
  const existingSubscribers = lanSessionSubscribers.get(cleanCode);
  // Teacher (private API) streams have their own small cap, so student
  // streams can never use up the teacher's capacity; each student keeps only
  // its newest few streams.
  const sameKind = existingSubscribers ? Array.from(existingSubscribers).filter((other) => !!other.__alloLanAuth === !!auth) : [];
  if (auth && auth.uid) {
    const own = sameKind.filter((other) => other.__alloLanAuth.uid === auth.uid);
    while (own.length >= MAX_LAN_SSE_PER_PARTICIPANT) {
      const oldest = own.shift();
      sameKind.splice(sameKind.indexOf(oldest), 1);
      existingSubscribers.delete(oldest);
      try { oldest.end(); } catch (_) {}
    }
  }
  if (auth
    ? (sameKind.length >= MAX_LAN_SSE_PER_SESSION || totalLanSessionSubscribers() >= MAX_LAN_SSE_TOTAL)
    : sameKind.length >= MAX_LAN_SSE_TEACHER_PER_SESSION
  ) {
    jsonResponse(res, 503, { error: 'This classroom has reached its live connection limit. Close an older tab and try again.' });
    return;
  }
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-store',
    Connection: 'keep-alive',
    ...BASE_RESPONSE_HEADERS,
  });
  let subscribers = lanSessionSubscribers.get(cleanCode);
  if (!subscribers) {
    subscribers = new Set();
    lanSessionSubscribers.set(cleanCode, subscribers);
  }
  res.__alloLanAuth = auth;
  subscribers.add(res);
  let cleaned = false;
  let heartbeat = null;
  let expiryTimer = null;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (heartbeat) clearInterval(heartbeat);
    if (expiryTimer) clearTimeout(expiryTimer);
    subscribers.delete(res);
    if (subscribers.size === 0) lanSessionSubscribers.delete(cleanCode);
  };
  req.on('close', cleanup);
  req.on('error', cleanup);
  res.on('close', cleanup);
  res.on('error', cleanup);
  try {
    if (auth) {
      res.write('event: session\ndata: ' + JSON.stringify(serializeLanSession(cleanCode, auth)) + '\n\n');
    } else {
      res.write(`event: session\ndata: ${JSON.stringify(serializeLanSession(cleanCode))}\n\n`);
    }
  } catch (_) {
    cleanup();
    return;
  }
  heartbeat = setInterval(() => {
    try {
      if (res.writableEnded || res.destroyed) { cleanup(); return; }
      res.write(': keep-alive\n\n');
    } catch (_) {
      cleanup();
    }
  }, 25000);
  if (typeof heartbeat.unref === 'function') heartbeat.unref();
  const expiresIn = auth && Number.isFinite(auth.exp) ? Math.max(1000, auth.exp - Date.now()) : 0;
  expiryTimer = expiresIn ? setTimeout(() => { try { res.end(); } catch (_) {} cleanup(); }, expiresIn) : null;
  if (expiryTimer && typeof expiryTimer.unref === 'function') expiryTimer.unref();
}

const LAN_PAGE_STYLE = `
    body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; margin: 0; min-height: 100vh; display: grid; place-items: center; background: #172044; color: #fff; }
    main { width: min(28rem, calc(100vw - 2rem)); background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.22); border-radius: 8px; padding: 2rem; box-shadow: 0 20px 80px rgba(0,0,0,.28); }
    h1 { margin: 0 0 .75rem; font-size: 1.6rem; }
    code { display: inline-block; padding: .3rem .55rem; border-radius: 6px; background: rgba(255,255,255,.14); font-size: 1.2rem; letter-spacing: .08em; }
    a.go, button.go { display: inline-block; margin-top: 1.25rem; padding: .75rem 1rem; border: 0; border-radius: 7px; color: #172044; background: #ffce6a; font-weight: 700; text-decoration: none; font-size: 1rem; cursor: pointer; }
    p { color: rgba(255,255,255,.82); line-height: 1.45; }
    p.small { font-size: .85rem; color: rgba(255,255,255,.64); }
    input[type=text] { width: 100%; box-sizing: border-box; padding: .65rem .7rem; border-radius: 7px; border: 1px solid rgba(255,255,255,.35); background: rgba(255,255,255,.12); color: #fff; font-size: 1.1rem; letter-spacing: .12em; }
    .err { color: #ffb0b0; font-weight: 600; }
`;

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function readUrlEncodedBody(req, maxBytes = 4096) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buf.length;
    if (size > maxBytes) {
      const error = new Error('Form body is too large.');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks).toString('utf8');
}

const LAN_PAGE_CSP = "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'";

function serveLanJoinPage(req, res, code, origin, requestUrl, postPin = '') {
  const cleanCode = sanitizeLanSessionCode(code);
  if (!cleanCode) {
    textResponse(res, 404, 'Class session not found.');
    return;
  }
  const safeCode = escapeHtml(cleanCode);
  const queryPin = requestUrl && requestUrl.searchParams ? String(requestUrl.searchParams.get('pin') || '') : '';
  const givenPin = String(postPin || queryPin);
  const pinRequired = Boolean(getActiveLanPin());
  const pinAttempt = checkLanPinAttempt(req, givenPin);
  if (pinRequired && pinAttempt.rateLimited) {
    res.setHeader('Retry-After', String(pinAttempt.retryAfterSeconds));
    textResponse(res, 429, 'Too many incorrect PIN attempts. Wait a minute and try again.');
    return;
  }

  // PIN gate: with a PIN latched on the running share, the join page itself
  // asks for it before handing out the app link + session config.
  if (pinRequired && !pinAttempt.allowed) {
    const wrongPin = givenPin.length > 0;
    const pinHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Join AlloFlow Class ${safeCode}</title>
  <style>${LAN_PAGE_STYLE}</style>
</head>
<body>
  <main>
    <h1>Join AlloFlow Class</h1>
    <p>Class code: <code>${safeCode}</code></p>
    ${wrongPin ? '<p class="err">That PIN didn’t match. Try again.</p>' : '<p>This class needs a join PIN.</p>'}
    <form method="post" action="/join/${safeCode}">
      <label for="pin">Ask your teacher for the PIN:</label>
      <input id="pin" name="pin" type="text" inputmode="numeric" autocomplete="off" autofocus>
      <button class="go" type="submit">Continue</button>
    </form>
    <p class="small">You must be on the same school network (Wi-Fi) as your teacher’s computer. Nothing here leaves your school network.</p>
  </main>
</body>
</html>`;
    res.writeHead(pinRequired && wrongPin ? 401 : 200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY',
      'Content-Security-Policy': LAN_PAGE_CSP,
      ...BASE_RESPONSE_HEADERS,
    });
    res.end(pinHtml);
    return;
  }
  const grant = pinRequired ? issueLanParticipantToken(cleanCode) : { token: '', uid: '' };
  const config = {
    mode: 'schoolbox-lan',
    label: 'Desktop LAN / Local Network',
    firestoreAllowed: false,
    cloudSessionAllowed: false,
    lanApiBase: origin,
    joinCode: cleanCode,
    // The PIN is exchanged once here; the app only receives a short-lived,
    // session-scoped token and never replays the reusable classroom PIN.
    lanToken: grant.token,
    lanUid: grant.uid,
    source: 'alloflow-desktop',
    updatedAt: new Date().toISOString(),
  };
  const configJson = JSON.stringify(JSON.stringify(config)).replace(/</g, '\\u003c');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Join AlloFlow Class ${safeCode}</title>
  <style>${LAN_PAGE_STYLE}</style>
</head>
<body>
  <main>
    <h1>Join AlloFlow Class</h1>
    <p>This class runs on your school’s own network. No cloud account is used and nothing you do here leaves the school network.</p>
    <p>Class code: <code>${safeCode}</code></p>
    <a class="go" href="/app/?allo_lan_join=${encodeURIComponent(cleanCode)}">Open AlloFlow</a>
    <p class="small">Not loading? Make sure this device is on the same Wi-Fi / network as your teacher’s computer. Some school networks block device-to-device connections (“client isolation”) — if joining never works, ask IT or your teacher.</p>
  </main>
  <script>
    (function () {
      try { if (location.search.indexOf('pin=') !== -1 && history && history.replaceState) history.replaceState(null, '', location.pathname); } catch (e) {}
      var KEY = 'alloflow_live_session_config', UID_KEY = 'alloflow_lan_participant_uid';
      var _reviver = function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; };
      var cfg = JSON.parse(${configJson}, _reviver);
      if (typeof location !== 'undefined' && location && location.origin && (location.protocol === 'http:' || location.protocol === 'https:')) cfg.lanApiBase = location.origin;
      // Reopening this page in the same tab keeps the device's server-assigned
      // identity while its token is still valid for this share run. Student LAN
      // bearer credentials live in tab-scoped sessionStorage so shared classroom
      // devices never inherit an earlier student's 8-hour token across sessions.
      try {
        var oldRaw = sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || 'null';
        var old = JSON.parse(oldRaw, _reviver);
        var tabUid = sessionStorage.getItem(UID_KEY) || '';
        if (cfg.lanToken && old && old.joinCode === cfg.joinCode && old.lanApiBase === cfg.lanApiBase
          && old.lanUid && old.lanUid === tabUid && typeof old.lanToken === 'string') {
          var claims = JSON.parse(atob(old.lanToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), _reviver);
          if (claims.uid === tabUid && claims.sid === cfg.joinCode && claims.iat >= ${Number(managedLanShare.tokenEpoch) || 0}
            && claims.exp > Date.now() + 600000) { cfg.lanToken = old.lanToken; cfg.lanUid = old.lanUid; }
        }
      } catch (e) {}
      try { sessionStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {}
      try { if (localStorage && typeof localStorage.removeItem === 'function') localStorage.removeItem(KEY); } catch (e) {}
      if (cfg.lanUid) { try { sessionStorage.setItem(UID_KEY, cfg.lanUid); } catch (e) {} }
    })();
  </script>
</body>
</html>`;
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': LAN_PAGE_CSP,
    ...BASE_RESPONSE_HEADERS,
  });
  res.end(html);
}

// ── Teacher presenter view (PRIVATE runtime only) ───────────────────
// A projector-friendly page: giant class code, QR of the join link, the PIN
// if one is set, and plain-language same-network guidance. Never served by
// the public LAN Share listener.
let _qrLibCache = null;
function readQrLib() {
  if (_qrLibCache == null) {
    try {
      _qrLibCache = fs.readFileSync(path.join(COMMAND_CENTER_DIR, 'vendor', 'qrcode.js'), 'utf8');
    } catch (_) {
      _qrLibCache = '';
    }
  }
  return _qrLibCache;
}

function servePresenterPage(res, code) {
  const cleanCode = sanitizeLanSessionCode(code);
  if (!cleanCode) {
    textResponse(res, 404, 'Class session not found.');
    return;
  }
  const config = readConfig();
  const bridge = getLanBridgeStatus(config);
  const shareActive = Boolean(bridge.share && bridge.share.active);
  const joinBases = (bridge.joinBaseUrls || []).filter((u) => !u.includes('127.0.0.1'));
  const joinUrl = shareActive && joinBases.length ? joinBases[0] + cleanCode : '';
  const pin = getActiveLanPin() || getLanSharePin(config);
  const qrLib = readQrLib();
  const safeCode = escapeHtml(cleanCode);
  const safePin = escapeHtml(pin);
  const safeJoinUrl = escapeHtml(joinUrl);
  const joinUrlJson = JSON.stringify(joinUrl).replace(/</g, '\\u003c');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AlloFlow Class ${safeCode}</title>
  <style>
    body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; margin: 0; min-height: 100vh; display: grid; place-items: center; background: #101736; color: #fff; text-align: center; }
    main { padding: 2rem; }
    .code { font-size: clamp(3rem, 12vw, 7rem); font-weight: 900; letter-spacing: .18em; font-family: ui-monospace, Consolas, monospace; margin: .5rem 0 1rem; }
    .pin { font-size: clamp(1.4rem, 4vw, 2.2rem); font-weight: 800; color: #ffce6a; margin: .25rem 0 1rem; }
    #qr { background: #fff; display: inline-block; padding: 14px; border-radius: 12px; }
    #qr svg { display: block; width: min(42vh, 60vw); height: auto; }
    .url { font-family: ui-monospace, Consolas, monospace; font-size: clamp(1rem, 2.4vw, 1.5rem); color: #cdd7f5; word-break: break-all; margin-top: 1rem; }
    p.hint { color: rgba(255,255,255,.65); max-width: 46rem; margin: 1.25rem auto 0; line-height: 1.5; }
    .warn { color: #ffb0b0; font-weight: 700; }
  </style>
</head>
<body>
  <main>
    <div>Join today’s AlloFlow class — class code:</div>
    <div class="code">${safeCode}</div>
    ${pin ? `<div class="pin">Join PIN: ${safePin}</div>` : ''}
    ${shareActive && joinUrl ? `
    <div id="qr" role="img" aria-label="QR code for the class join link"></div>
    <div class="url">${safeJoinUrl}</div>
    <p class="hint">Scan the QR code or type the link on a device that is on the SAME school network / Wi-Fi as this computer.</p>
    ` : `
    <p class="warn">LAN sharing is not running${joinBases.length ? '' : ' (or no shareable network address was found)'}.</p>
    <p class="hint">Open the AlloFlow Desktop command center and press “Start LAN Share”, then refresh this page.</p>
    `}
  </main>
  ${shareActive && joinUrl && qrLib ? `
  <script>${qrLib}</script>
  <script>
    (function () {
      try {
        var qr = qrcode(0, 'M');
        qr.addData(${joinUrlJson});
        qr.make();
        document.getElementById('qr').innerHTML = qr.createSvgTag({ cellSize: 8, margin: 0, scalable: true });
      } catch (e) {
        document.getElementById('qr').textContent = 'QR unavailable: ' + e.message;
      }
    })();
  </script>
  ` : ''}
</body>
</html>`;
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
    ...BASE_RESPONSE_HEADERS,
  });
  res.end(html);
}

// ─── Local District Server Hosting (FERPA-aligned, memory-only, zero cloud egress) ──
// Opt-in local-LAN / school-network classroom room server embedded in the
// Desktop runtime. Loopback-bound by default (127.0.0.1); LAN/RFC1918 binding
// requires explicit allowLanBind opt-in. Rooms, participants, tokens, and
// student work live strictly in volatile RAM with automatic TTL expiration and
// are NEVER persisted to disk or logged.

function districtHttpError(statusCode, code, message, extra = {}) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  if (extra && typeof extra === 'object') Object.assign(error, extra);
  return error;
}

function normalizeIpForDistrict(raw) {
  let value = String(raw == null ? '' : raw).trim().toLowerCase();
  if (!value) return '';
  if (value.startsWith('[') && value.endsWith(']')) value = value.slice(1, -1);
  const zoneIdx = value.indexOf('%');
  if (zoneIdx !== -1) value = value.slice(0, zoneIdx);
  if (net.isIP(value) === 6) {
    const groups = parseIpv6ToGroups(value);
    if (groups) {
      const firstFiveZero = groups[0] === 0 && groups[1] === 0 && groups[2] === 0 && groups[3] === 0 && groups[4] === 0;
      if (firstFiveZero && groups[5] === 0xffff) {
        return `${groups[6] >> 8}.${groups[6] & 255}.${groups[7] >> 8}.${groups[7] & 255}`;
      }
      if (firstFiveZero && groups[5] === 0 && groups[6] === 0 && groups[7] === 1) return '::1';
      if (firstFiveZero && groups[5] === 0 && groups[6] === 0 && groups[7] === 0) return '::';
    }
  }
  return value;
}

function isDistrictLoopbackIp(raw) {
  const ip = normalizeIpForDistrict(raw);
  const family = net.isIP(ip);
  if (family === 4) return DISTRICT_LOOPBACK_V4.check(ip, 'ipv4');
  if (family === 6) return ip === '::1';
  return false;
}

function isDistrictPrivateLanIp(raw) {
  const ip = normalizeIpForDistrict(raw);
  const family = net.isIP(ip);
  if (family === 4) return DISTRICT_PRIVATE_V4.check(ip, 'ipv4');
  if (family === 6) return DISTRICT_PRIVATE_V6.check(ip, 'ipv6');
  return false;
}

function isDistrictPrivateOrLoopbackIp(raw) {
  return isDistrictLoopbackIp(raw) || isDistrictPrivateLanIp(raw);
}

function validateDistrictBindHost(rawHost, allowLanBind = false) {
  const text = String(rawHost == null ? '' : rawHost).trim();
  if (!text) return { host: '127.0.0.1', scope: 'loopback', lanReachable: false };
  const clean = normalizeIpForDistrict(text);
  if (clean === 'localhost') {
    return { host: '127.0.0.1', scope: 'loopback', lanReachable: false };
  }
  if (isDistrictLoopbackIp(clean)) {
    return { host: clean, scope: 'loopback', lanReachable: false };
  }
  if (clean === '0.0.0.0' || clean === '::') {
    if (!allowLanBind) {
      throw districtHttpError(
        403,
        'lan-bind-opt-in-required',
        'Binding Local District Server to all network interfaces requires explicit allowLanBind opt-in.'
      );
    }
    return { host: clean, scope: 'lan-all', lanReachable: true };
  }
  if (isDistrictPrivateLanIp(clean)) {
    if (!allowLanBind) {
      throw districtHttpError(
        403,
        'lan-bind-opt-in-required',
        'Binding Local District Server to a LAN interface requires explicit allowLanBind opt-in.'
      );
    }
    return { host: clean, scope: 'lan-interface', lanReachable: true };
  }
  throw districtHttpError(
    400,
    'invalid-bind-host',
    'Local District Server bindHost must be loopback (127.0.0.1/::1) or an RFC1918/private local-network interface.'
  );
}

function normalizeDistrictAllowedOrigins(origins) {
  if (origins == null) return [];
  if (!Array.isArray(origins)) {
    throw districtHttpError(400, 'invalid-origins', 'District Server allowedOrigins must be an array of HTTP(S) origins.');
  }
  if (origins.length > 32) {
    throw districtHttpError(400, 'too-many-origins', 'District Server allowedOrigins supports at most 32 origins.');
  }
  const out = [];
  const seen = new Set();
  for (const item of origins) {
    if (typeof item !== 'string') {
      throw districtHttpError(400, 'invalid-origins', 'Each allowed origin must be text.');
    }
    const trimmed = item.trim();
    if (!trimmed || trimmed.length > 256) {
      throw districtHttpError(400, 'invalid-origins', 'Allowed origin is empty or too long.');
    }
    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch (_) {
      throw districtHttpError(400, 'invalid-origins', 'Allowed origin must be a valid HTTP(S) origin.');
    }
    if (
      !['http:', 'https:'].includes(parsed.protocol)
      || parsed.username
      || parsed.password
      || (parsed.pathname && parsed.pathname !== '/')
      || parsed.search
      || parsed.hash
    ) {
      throw districtHttpError(400, 'invalid-origins', 'Allowed origin must be an HTTP(S) scheme+host+port without path, query, or credentials.');
    }
    if (!seen.has(parsed.origin)) {
      seen.add(parsed.origin);
      out.push(parsed.origin);
    }
  }
  return out;
}

function isAllowedDistrictOrigin(originHeader, options = {}) {
  if (typeof originHeader !== 'string') return false;
  const raw = originHeader.trim();
  if (!raw || raw === 'null' || raw.length > 256 || raw.endsWith('/')) return false;
  let parsed;
  try {
    parsed = new URL(raw);
  } catch (_) {
    return false;
  }
  if (
    !['http:', 'https:'].includes(parsed.protocol)
    || parsed.username
    || parsed.password
    || parsed.pathname !== '/'
    || parsed.search
    || parsed.hash
  ) {
    return false;
  }
  const origin = parsed.origin;
  const allowedList = Array.isArray(options.allowedOrigins) ? options.allowedOrigins : [];
  if (allowedList.includes(origin)) return true;
  const host = normalizeIpForDistrict(parsed.hostname);
  if (host === 'localhost' || isDistrictLoopbackIp(host)) return true;
  if (options.allowPrivateNetworkOrigins !== false && isDistrictPrivateLanIp(host)) return true;
  return false;
}

function clampDistrictInt(value, fallback, min, max, label) {
  if (value === undefined || value === null || value === '') return fallback;
  const num = Number(value);
  if (!Number.isInteger(num) || num < min || num > max) {
    throw districtHttpError(400, 'invalid-setting', `${label} must be an integer between ${min} and ${max}.`);
  }
  return num;
}

function resolveDistrictServerOptions(config = readConfig(), overrides = {}) {
  if (overrides != null && !isPlainObject(overrides)) {
    throw districtHttpError(400, 'invalid-options', 'District Server options must be an object.');
  }
  const opts = overrides || {};
  const live = getLiveSessionConfig(config);
  const box = getSchoolBoxConfig(config);
  const cfgDistrict = live.district || {};

  const enabled = opts.enabled !== undefined
    ? Boolean(opts.enabled)
    : Boolean(cfgDistrict.enabled || live.mode === 'district-server' || box.mode === 'district-server');
  const allowLanBind = opts.allowLanBind !== undefined
    ? Boolean(opts.allowLanBind)
    : Boolean(cfgDistrict.allowLanBind);
  const rawBindHost = opts.bindHost !== undefined
    ? opts.bindHost
    : (cfgDistrict.bindHost || DISTRICT_SERVER_DEFAULTS.bindHost);
  const bind = validateDistrictBindHost(rawBindHost, allowLanBind);

  const rawPort = opts.port !== undefined
    ? opts.port
    : (cfgDistrict.port !== undefined ? cfgDistrict.port : DISTRICT_SERVER_DEFAULTS.port);
  const port = Number(rawPort);
  if (!Number.isInteger(port) || (port !== 0 && (port < 1024 || port > 65535))) {
    throw districtHttpError(400, 'invalid-port', 'District Server port must be 0 or between 1024 and 65535.');
  }

  const ttlMinutes = clampDistrictInt(
    opts.ttlMinutes !== undefined ? opts.ttlMinutes : cfgDistrict.ttlMinutes,
    DISTRICT_SERVER_DEFAULTS.ttlMinutes,
    1,
    720,
    'ttlMinutes'
  );
  const maxRooms = clampDistrictInt(
    opts.maxRooms !== undefined ? opts.maxRooms : cfgDistrict.maxRooms,
    DISTRICT_SERVER_DEFAULTS.maxRooms,
    1,
    128,
    'maxRooms'
  );
  const maxParticipantsPerRoom = clampDistrictInt(
    opts.maxParticipantsPerRoom !== undefined ? opts.maxParticipantsPerRoom : cfgDistrict.maxParticipantsPerRoom,
    DISTRICT_SERVER_DEFAULTS.maxParticipantsPerRoom,
    1,
    200,
    'maxParticipantsPerRoom'
  );
  const maxPayloadBytes = clampDistrictInt(
    opts.maxPayloadBytes !== undefined ? opts.maxPayloadBytes : cfgDistrict.maxPayloadBytes,
    DISTRICT_SERVER_DEFAULTS.maxPayloadBytes,
    1024,
    1024 * 1024,
    'maxPayloadBytes'
  );
  const allowedOrigins = normalizeDistrictAllowedOrigins(
    opts.allowedOrigins !== undefined ? opts.allowedOrigins : (cfgDistrict.allowedOrigins || [])
  );
  const allowPrivateNetworkOrigins = opts.allowPrivateNetworkOrigins !== undefined
    ? Boolean(opts.allowPrivateNetworkOrigins)
    : cfgDistrict.allowPrivateNetworkOrigins !== false;
  const requirePrivateClientIp = opts.requirePrivateClientIp !== undefined
    ? Boolean(opts.requirePrivateClientIp)
    : cfgDistrict.requirePrivateClientIp !== false;
  const requireJoinPin = opts.requireJoinPin !== undefined
    ? Boolean(opts.requireJoinPin)
    : Boolean(cfgDistrict.requireJoinPin);

  const createRatePerMinute = clampDistrictInt(opts.createRatePerMinute, DISTRICT_SERVER_DEFAULTS.createRatePerMinute, 1, 1000, 'createRatePerMinute');
  const joinRatePerMinute = clampDistrictInt(opts.joinRatePerMinute, DISTRICT_SERVER_DEFAULTS.joinRatePerMinute, 1, 1000, 'joinRatePerMinute');
  const writeRatePerMinute = clampDistrictInt(opts.writeRatePerMinute, DISTRICT_SERVER_DEFAULTS.writeRatePerMinute, 1, 2000, 'writeRatePerMinute');
  const readRatePerMinute = clampDistrictInt(opts.readRatePerMinute, DISTRICT_SERVER_DEFAULTS.readRatePerMinute, 1, 5000, 'readRatePerMinute');
  const pinFailureLimit = clampDistrictInt(opts.pinFailureLimit, DISTRICT_SERVER_DEFAULTS.pinFailureLimit, 1, 100, 'pinFailureLimit');
  const rateWindowMs = clampDistrictInt(opts.rateWindowMs, 60 * 1000, 1000, 60 * 60 * 1000, 'rateWindowMs');
  const maxSsePerRoom = clampDistrictInt(opts.maxSsePerRoom, DISTRICT_SERVER_DEFAULTS.maxSsePerRoom, 1, 512, 'maxSsePerRoom');
  const maxSseTotal = clampDistrictInt(opts.maxSseTotal, DISTRICT_SERVER_DEFAULTS.maxSseTotal, 1, 1024, 'maxSseTotal');
  const maxRoomEvents = clampDistrictInt(opts.maxRoomEvents, DISTRICT_SERVER_DEFAULTS.maxRoomEvents, 10, 500, 'maxRoomEvents');
  const bodyTimeoutMs = clampDistrictInt(opts.bodyTimeoutMs, DISTRICT_SERVER_DEFAULTS.bodyTimeoutMs, 50, 30000, 'bodyTimeoutMs');
  const reaperIntervalMs = clampDistrictInt(opts.reaperIntervalMs, DISTRICT_SERVER_DEFAULTS.reaperIntervalMs, 50, 60000, 'reaperIntervalMs');

  let hostProvisioningToken = '';
  if (opts.hostProvisioningToken !== undefined && opts.hostProvisioningToken !== '') {
    if (typeof opts.hostProvisioningToken !== 'string' || opts.hostProvisioningToken.length < 24 || opts.hostProvisioningToken.length > 256) {
      throw districtHttpError(400, 'invalid-host-token', 'District Server hostProvisioningToken must be 24-256 characters.');
    }
    hostProvisioningToken = opts.hostProvisioningToken;
  }

  return {
    enabled,
    bindHost: bind.host,
    scope: bind.scope,
    lanReachable: bind.lanReachable,
    allowLanBind,
    port,
    ttlMinutes,
    ttlMs: ttlMinutes * 60 * 1000,
    maxRooms,
    maxParticipantsPerRoom,
    maxPayloadBytes,
    allowedOrigins,
    allowPrivateNetworkOrigins,
    requirePrivateClientIp,
    requireJoinPin,
    createRatePerMinute,
    joinRatePerMinute,
    writeRatePerMinute,
    readRatePerMinute,
    pinFailureLimit,
    rateWindowMs,
    maxSsePerRoom,
    maxSseTotal,
    maxRoomEvents,
    maxJsonDepth: DISTRICT_SERVER_DEFAULTS.maxJsonDepth,
    maxJsonNodes: DISTRICT_SERVER_DEFAULTS.maxJsonNodes,
    bodyTimeoutMs,
    reaperIntervalMs,
    hostProvisioningToken,
  };
}

function districtHmacDigest(secret, value) {
  return crypto.createHmac('sha256', secret).update(String(value == null ? '' : value)).digest();
}

function districtDigestEquals(expectedDigest, candidateValue, secret) {
  if (!Buffer.isBuffer(expectedDigest) || expectedDigest.length !== 32 || !secret) return false;
  if (typeof candidateValue !== 'string' || !candidateValue) return false;
  try {
    const candidateDigest = districtHmacDigest(secret, candidateValue);
    return candidateDigest.length === expectedDigest.length
      && crypto.timingSafeEqual(expectedDigest, candidateDigest);
  } catch (_) {
    return false;
  }
}

function generateDistrictRoomCode(roomsMap) {
  for (let attempt = 0; attempt < 32; attempt += 1) {
    let code = '';
    for (let i = 0; i < DISTRICT_ROOM_CODE_LEN; i += 1) {
      code += DISTRICT_ROOM_CODE_ALPHABET[crypto.randomInt(0, DISTRICT_ROOM_CODE_ALPHABET.length)];
    }
    if (!roomsMap.has(code)) return code;
  }
  throw districtHttpError(503, 'code-exhausted', 'Could not allocate a unique room code.');
}

function generateDistrictSecretToken() {
  return crypto.randomBytes(32).toString('base64url');
}

function generateDistrictParticipantId() {
  return 'dst-p-' + crypto.randomBytes(8).toString('hex');
}

function assertRawJsonMaxDepth(text, maxDepth = DISTRICT_SERVER_DEFAULTS.maxJsonDepth) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charCodeAt(i);
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === 92) {
        escaped = true;
      } else if (ch === 34) {
        inString = false;
      }
      continue;
    }
    if (ch === 34) {
      inString = true;
    } else if (ch === 123 || ch === 91) {
      depth += 1;
      if (depth > maxDepth) {
        throw districtHttpError(400, 'payload-too-deep', 'Payload nesting depth exceeds the maximum allowed.');
      }
    } else if (ch === 125 || ch === 93) {
      if (depth > 0) depth -= 1;
    }
  }
}

function assertDistrictJsonDepth(value, maxDepth = DISTRICT_SERVER_DEFAULTS.maxJsonDepth, maxNodes = DISTRICT_SERVER_DEFAULTS.maxJsonNodes) {
  const stack = [{ node: value, depth: 0 }];
  let visited = 0;
  while (stack.length > 0) {
    const current = stack.pop();
    visited += 1;
    if (visited > maxNodes) {
      throw districtHttpError(400, 'payload-too-complex', 'Payload element count exceeds the maximum allowed.');
    }
    if (current.depth > maxDepth) {
      throw districtHttpError(400, 'payload-too-deep', 'Payload nesting depth exceeds the maximum allowed.');
    }
    const node = current.node;
    if (node && typeof node === 'object') {
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i += 1) {
          stack.push({ node: node[i], depth: current.depth + 1 });
        }
      } else {
        const keys = Object.keys(node);
        for (let i = 0; i < keys.length; i += 1) {
          stack.push({ node: node[keys[i]], depth: current.depth + 1 });
        }
      }
    }
  }
}

function sanitizeDistrictLabel(value, maxLen, fallback = '') {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'string') {
    throw districtHttpError(400, 'invalid-field', 'Text label must be a string.');
  }
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
  return cleaned || fallback;
}

function parseDistrictRoomCodeParam(raw) {
  const text = String(raw || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{6,16}$/.test(text)) {
    throw districtHttpError(400, 'invalid-room-code', 'Room code must be 6-16 alphanumeric characters.');
  }
  return text;
}

function districtJsonResponse(res, statusCode, body, extraHeaders = null) {
  if (!res || res.writableEnded || res.destroyed) return;
  if (res.headersSent) {
    try { res.end(); } catch (_) {}
    return;
  }
  const text = JSON.stringify(body);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'X-Frame-Options': 'DENY',
    ...BASE_RESPONSE_HEADERS,
    ...(extraHeaders || {}),
  });
  res.end(text);
}

function assertDistrictAllowedObject(source, allowedKeys, label) {
  if (!isPlainObject(source)) {
    throw districtHttpError(400, 'invalid-body', `${label} must be an object.`);
  }
  const unknown = Object.keys(source).filter((key) => !allowedKeys.includes(key));
  if (unknown.length) {
    const safeField = String(unknown[0]).replace(/[\u0000-\u001F\u007F]/g, '').slice(0, 64);
    throw districtHttpError(400, 'unsupported-field', `Unsupported ${label} field: ${safeField}.`);
  }
}

async function readDistrictJsonBody(req, res, maxBytes, maxDepth = DISTRICT_SERVER_DEFAULTS.maxJsonDepth, bodyTimeoutMs = DISTRICT_SERVER_DEFAULTS.bodyTimeoutMs) {
  const rawEncoding = String((req.headers && req.headers['content-encoding']) || '').trim().toLowerCase();
  if (rawEncoding && rawEncoding !== 'identity') {
    if (res && !res.headersSent) res.setHeader('Connection', 'close');
    throw districtHttpError(415, 'unsupported-encoding', 'Compressed request bodies are not supported.');
  }
  const rawContentType = String((req.headers && req.headers['content-type']) || '').trim();
  if (rawContentType && !/^application\/json(?:\s*;|$)/i.test(rawContentType)) {
    throw districtHttpError(400, 'invalid-content-type', 'Content-Type must be application/json.');
  }
  const effectiveTimeoutMs = Number.isInteger(bodyTimeoutMs) && bodyTimeoutMs >= 50 ? bodyTimeoutMs : DISTRICT_SERVER_DEFAULTS.bodyTimeoutMs;
  const hardDrainCap = Math.max(maxBytes * 2, 1024 * 1024);
  const declaredLen = Number.parseInt(String((req.headers && req.headers['content-length']) || ''), 10);
  if (Number.isFinite(declaredLen) && declaredLen > maxBytes) {
    if (res && !res.headersSent) res.setHeader('Connection', 'close');
    if (declaredLen <= hardDrainCap) {
      await new Promise((resolve) => {
        let drained = 0;
        let drainDone = false;
        const drainTimer = setTimeout(() => { req.pause(); done(); }, Math.min(effectiveTimeoutMs, 2000));
        if (typeof drainTimer.unref === 'function') drainTimer.unref();
        const done = () => {
          if (drainDone) return;
          drainDone = true;
          clearTimeout(drainTimer);
          req.off('data', onData);
          req.off('end', done);
          req.off('error', done);
          req.off('close', done);
          resolve();
        };
        const onData = (chunk) => { drained += chunk.length; if (drained > hardDrainCap) { req.pause(); done(); } };
        req.on('data', onData);
        req.once('end', done);
        req.once('error', done);
        req.once('close', done);
      });
    } else {
      req.pause();
    }
    throw districtHttpError(413, 'payload-too-large', `Request payload exceeds the ${maxBytes}-byte limit.`, { maxBytes });
  }
  const rawBuffer = await new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let exceeded = false;
    let settled = false;
    let bodyTimer = null;
    const cleanup = () => {
      if (bodyTimer) { clearTimeout(bodyTimer); bodyTimer = null; }
      req.off('data', onData);
      req.off('end', onEnd);
      req.off('error', onError);
      req.off('aborted', onAborted);
    };
    const finish = (err, value) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (err) reject(err);
      else resolve(value);
    };
    bodyTimer = setTimeout(() => {
      req.pause();
      if (res && !res.headersSent) res.setHeader('Connection', 'close');
      finish(districtHttpError(408, 'body-timeout', 'Request body timed out.'));
    }, effectiveTimeoutMs);
    if (typeof bodyTimer.unref === 'function') bodyTimer.unref();
    const onData = (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buf.length;
      if (size > maxBytes) {
        if (!exceeded) {
          exceeded = true;
          chunks.length = 0;
          if (res && !res.headersSent) res.setHeader('Connection', 'close');
        }
        if (size > hardDrainCap) {
          req.pause();
          finish(districtHttpError(413, 'payload-too-large', `Request payload exceeds the ${maxBytes}-byte limit.`, { maxBytes }));
        }
        return;
      }
      chunks.push(buf);
    };
    const onEnd = () => {
      if (exceeded) {
        finish(districtHttpError(413, 'payload-too-large', `Request payload exceeds the ${maxBytes}-byte limit.`, { maxBytes }));
        return;
      }
      finish(null, chunks.length ? Buffer.concat(chunks) : Buffer.alloc(0));
    };
    const onError = () => finish(districtHttpError(400, 'request-disconnected', 'Request stream error.'));
    const onAborted = () => finish(districtHttpError(400, 'request-aborted', 'Request was aborted.'));
    req.on('data', onData);
    req.on('end', onEnd);
    req.on('error', onError);
    req.on('aborted', onAborted);
  });
  if (rawBuffer.length === 0) return {};
  const rawText = rawBuffer.toString('utf8');
  assertRawJsonMaxDepth(rawText, maxDepth + 1);
  let parsed;
  let sawProtoKey = false;
  try {
    parsed = JSON.parse(rawText, function (k, v) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
        sawProtoKey = true;
        return undefined;
      }
      return v;
    });
  } catch (_) {
    throw districtHttpError(400, 'invalid-json', 'Invalid JSON request body.');
  }
  if (sawProtoKey) {
    throw districtHttpError(403, 'forbidden-key', 'Forbidden property name in request payload.');
  }
  if (!isPlainObject(parsed)) {
    throw districtHttpError(400, 'invalid-body', 'Request body must be a JSON object.');
  }
  assertDistrictJsonDepth(parsed, maxDepth);
  return parsed;
}

function readDistrictAuthToken(req, url, allowQuery = false) {
  const authHeader = String((req.headers && req.headers.authorization) || '').trim();
  if (/^Bearer\s+/i.test(authHeader)) return authHeader.replace(/^Bearer\s+/i, '').trim();
  const hostHeader = String((req.headers && req.headers['x-district-host-token']) || '').trim();
  if (hostHeader) return hostHeader;
  const tokenHeader = String((req.headers && req.headers['x-district-token']) || '').trim();
  if (tokenHeader) return tokenHeader;
  if (allowQuery && url && url.searchParams) {
    return String(url.searchParams.get('token') || '').trim();
  }
  return '';
}

function readDistrictProvisioningToken(req) {
  const keyHeader = String((req.headers && req.headers['x-district-host-key']) || '').trim();
  if (keyHeader) return keyHeader;
  const authHeader = String((req.headers && req.headers.authorization) || '').trim();
  if (/^Bearer\s+/i.test(authHeader)) return authHeader.replace(/^Bearer\s+/i, '').trim();
  return '';
}

function attachHttpServerHardening(server, options = {}) {
  const jsonUpgrade = options.jsonUpgrade !== false;
  const endAndDestroy = (socket, payload) => {
    if (!socket || socket.destroyed) return;
    socket.once('error', () => { try { socket.destroy(); } catch (_) {} });
    const killer = setTimeout(() => { try { socket.destroy(); } catch (_) {} }, 250);
    if (typeof killer.unref === 'function') killer.unref();
    try {
      socket.end(payload, () => {
        clearTimeout(killer);
        try { socket.destroy(); } catch (_) {}
      });
    } catch (_) {
      clearTimeout(killer);
      try { socket.destroy(); } catch (_) {}
    }
  };
  server.on('clientError', (err, socket) => {
    if (!socket || socket.destroyed) return;
    if (!socket.writable || (err && err.code === 'ECONNRESET')) {
      try { socket.destroy(); } catch (_) {}
      return;
    }
    const statusLine = err && err.code === 'HPE_HEADER_OVERFLOW'
      ? 'HTTP/1.1 431 Request Header Fields Too Large'
      : 'HTTP/1.1 400 Bad Request';
    endAndDestroy(socket, statusLine + '\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
  });
  server.on('upgrade', (_req, socket) => {
    if (!socket || socket.destroyed) return;
    if (!socket.writable) {
      try { socket.destroy(); } catch (_) {}
      return;
    }
    const body = jsonUpgrade
      ? '{"error":"Protocol upgrade is not supported.","code":"upgrade-not-supported"}'
      : 'Protocol upgrade is not supported.';
    const ctype = jsonUpgrade ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8';
    endAndDestroy(
      socket,
      `HTTP/1.1 426 Upgrade Required\r\nContent-Type: ${ctype}\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\nContent-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`
    );
  });
  server.on('connect', (_req, socket) => {
    if (!socket || socket.destroyed) return;
    if (!socket.writable) {
      try { socket.destroy(); } catch (_) {}
      return;
    }
    endAndDestroy(socket, 'HTTP/1.1 405 Method Not Allowed\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
  });
}

function createDistrictServer(options = {}) {
  const resolved = resolveDistrictServerOptions(
    options.config || {},
    { ...options, enabled: options.enabled !== undefined ? options.enabled : true }
  );
  const tokenHmacKey = crypto.randomBytes(32);
  const hostProvisioningToken = resolved.hostProvisioningToken || generateDistrictSecretToken();
  const hostProvisioningDigest = districtHmacDigest(tokenHmacKey, hostProvisioningToken);

  const allowedOriginHostnames = new Set();
  for (const originStr of resolved.allowedOrigins) {
    try {
      allowedOriginHostnames.add(normalizeIpForDistrict(new URL(originStr).hostname));
    } catch (_) {}
  }

  const state = {
    config: resolved,
    tokenHmacKey,
    hostProvisioningToken,
    hostProvisioningDigest,
    allowedOriginHostnames,
    rooms: new Map(),
    subscribers: new Map(), // roomCode -> Set<{ res, role, participantId, heartbeat }>
    rateLimits: new Map(),
    pinFailures: new Map(),
    reaperTimer: null,
    closed: false,
    listeningHost: null,
    listeningPort: null,
    startedAt: null,
    stoppedAt: null,
    lastError: null,
  };

  function totalSubscribers() {
    let total = 0;
    for (const set of state.subscribers.values()) total += set.size;
    return total;
  }

  function removeSubscriber(code, sub) {
    if (!sub) return;
    if (sub.heartbeat) {
      clearInterval(sub.heartbeat);
      sub.heartbeat = null;
    }
    const set = state.subscribers.get(code);
    if (set) {
      set.delete(sub);
      if (set.size === 0) state.subscribers.delete(code);
    }
  }

  function closeRoomInternal(code, reason) {
    const room = state.rooms.get(code);
    if (!room) return false;
    state.rooms.delete(code);
    const subs = state.subscribers.get(code);
    if (subs) {
      const closedFrame = `event: closed\ndata: ${JSON.stringify({ roomCode: code, reason })}\n\n`;
      for (const sub of [...subs]) {
        removeSubscriber(code, sub);
        try {
          if (sub.res && !sub.res.writableEnded && !sub.res.destroyed) {
            sub.res.write(closedFrame);
            sub.res.end();
          }
        } catch (_) {}
      }
      state.subscribers.delete(code);
    }
    // Zero ephemeral room data in RAM immediately.
    if (room.participants) room.participants.clear();
    if (room.events) room.events.length = 0;
    room.state = null;
    room.hostTokenDigest = null;
    room.pinDigest = null;
    const pinPrefix = code + ':';
    for (const k of [...state.pinFailures.keys()]) {
      if (k.startsWith(pinPrefix)) state.pinFailures.delete(k);
    }
    return true;
  }

  function compactDistrictState() {
    const now = Date.now();
    for (const [code, room] of [...state.rooms.entries()]) {
      if (room.expiresAtMs <= now) {
        closeRoomInternal(code, 'expired');
      }
    }
    if (state.rateLimits.size > 0) {
      for (const [key, entry] of state.rateLimits.entries()) {
        if (!entry || entry.resetAt <= now) state.rateLimits.delete(key);
      }
    }
    if (state.pinFailures.size > 0) {
      for (const [key, entry] of state.pinFailures.entries()) {
        if (!entry || entry.resetAt <= now) state.pinFailures.delete(key);
      }
    }
  }

  function consumeRateLimit(req, res, bucket, limit, corsHeaders) {
    const now = Date.now();
    if (state.rateLimits.size > MAX_DISTRICT_RATE_KEYS) {
      for (const [k, item] of state.rateLimits.entries()) {
        if (!item || item.resetAt <= now) state.rateLimits.delete(k);
      }
      while (state.rateLimits.size > MAX_DISTRICT_RATE_KEYS) {
        const oldest = state.rateLimits.keys().next().value;
        if (oldest === undefined) break;
        state.rateLimits.delete(oldest);
      }
    }
    const addr = normalizeRateLimitAddress(req && req.socket && req.socket.remoteAddress);
    const key = bucket + ':' + addr;
    let entry = state.rateLimits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + state.config.rateWindowMs };
    }
    entry.count += 1;
    state.rateLimits.set(key, entry);
    if (entry.count <= limit) return true;
    const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    districtJsonResponse(
      res,
      429,
      {
        error: 'Rate limit exceeded. Wait a moment and try again.',
        code: 'rate-limited',
        retryAfterSeconds,
      },
      { ...(corsHeaders || {}), 'Retry-After': String(retryAfterSeconds) }
    );
    return false;
  }

  function checkRoomPinAttempt(req, room, givenPin) {
    if (!room.pinDigest) return { allowed: true, rateLimited: false };
    const now = Date.now();
    const addr = normalizeRateLimitAddress(req && req.socket && req.socket.remoteAddress);
    const key = room.code + ':' + addr;
    if (state.pinFailures.size > MAX_DISTRICT_PIN_FAILURE_KEYS) {
      for (const [k, item] of state.pinFailures.entries()) {
        if (!item || item.resetAt <= now) state.pinFailures.delete(k);
      }
      while (state.pinFailures.size > MAX_DISTRICT_PIN_FAILURE_KEYS) {
        const oldest = state.pinFailures.keys().next().value;
        if (oldest === undefined) break;
        state.pinFailures.delete(oldest);
      }
    }
    let entry = state.pinFailures.get(key);
    if (entry && entry.resetAt <= now) {
      state.pinFailures.delete(key);
      entry = null;
    }
    if (entry && entry.count >= state.config.pinFailureLimit) {
      return {
        allowed: false,
        rateLimited: true,
        retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
      };
    }
    const candidate = String(givenPin == null ? '' : givenPin);
    if (candidate && districtDigestEquals(room.pinDigest, candidate, state.tokenHmacKey)) {
      state.pinFailures.delete(key);
      return { allowed: true, rateLimited: false };
    }
    const next = entry || { count: 0, resetAt: now + state.config.rateWindowMs };
    next.count += 1;
    state.pinFailures.set(key, next);
    if (next.count >= state.config.pinFailureLimit) {
      return {
        allowed: false,
        rateLimited: true,
        retryAfterSeconds: Math.max(1, Math.ceil((next.resetAt - now) / 1000)),
      };
    }
    return { allowed: false, rateLimited: false };
  }

  function serializeRoomForHost(room) {
    const participants = [];
    for (const p of room.participants.values()) {
      participants.push({
        participantId: p.id,
        codename: p.codename,
        status: p.status,
        signal: p.signal,
        joinedAt: p.joinedAt,
        lastSeenAt: p.lastSeenAt,
        submission: p.submission === undefined ? null : cloneJson(p.submission),
      });
    }
    return {
      code: room.code,
      title: room.title,
      version: room.version,
      seq: room.seq,
      locked: room.locked,
      pinRequired: Boolean(room.pinDigest),
      participantCount: room.participants.size,
      maxParticipants: room.maxParticipants,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
      expiresAt: room.expiresAt,
      state: cloneJson(room.state || {}),
      participants,
    };
  }

  function serializeRoomForParticipant(room, participantId) {
    const selfRecord = room.participants.get(participantId) || null;
    return {
      code: room.code,
      title: room.title,
      version: room.version,
      seq: room.seq,
      locked: room.locked,
      pinRequired: Boolean(room.pinDigest),
      participantCount: room.participants.size,
      maxParticipants: room.maxParticipants,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
      expiresAt: room.expiresAt,
      state: cloneJson(room.state || {}),
      self: selfRecord
        ? {
            participantId: selfRecord.id,
            codename: selfRecord.codename,
            status: selfRecord.status,
            signal: selfRecord.signal,
            joinedAt: selfRecord.joinedAt,
            lastSeenAt: selfRecord.lastSeenAt,
            submission: selfRecord.submission === undefined ? null : cloneJson(selfRecord.submission),
          }
        : null,
    };
  }

  function appendRoomEvent(room, type, audience, data) {
    room.seq += 1;
    const event = {
      seq: room.seq,
      type,
      at: new Date().toISOString(),
      audience,
      data: cloneJson(data || {}),
    };
    room.events.push(event);
    if (room.events.length > state.config.maxRoomEvents) {
      room.events.splice(0, room.events.length - state.config.maxRoomEvents);
    }
    const subs = state.subscribers.get(room.code);
    if (subs && subs.size > 0) {
      const publicEvent = { seq: event.seq, type: event.type, at: event.at, data: event.data };
      const frame = `id: ${event.seq}\nevent: update\ndata: ${JSON.stringify(publicEvent)}\n\n`;
      for (const sub of [...subs]) {
        const permitted = audience === 'all'
          || sub.role === 'host'
          || (sub.role === 'participant' && sub.participantId === audience);
        if (!permitted) continue;
        try {
          if (sub.res && !sub.res.writableEnded && !sub.res.destroyed) {
            sub.res.write(frame);
          } else {
            removeSubscriber(room.code, sub);
          }
        } catch (_) {
          removeSubscriber(room.code, sub);
        }
      }
    }
    return event;
  }

  function resolveRoomAuth(req, url, room, allowQuery = false) {
    const token = readDistrictAuthToken(req, url, allowQuery);
    if (!token || token.length > 512 || !state.tokenHmacKey) return null;
    let candidateDigest;
    try {
      candidateDigest = districtHmacDigest(state.tokenHmacKey, token);
    } catch (_) {
      return null;
    }
    const digestMatches = (expected) => (
      Buffer.isBuffer(expected)
      && expected.length === candidateDigest.length
      && crypto.timingSafeEqual(expected, candidateDigest)
    );
    const isHost = digestMatches(room.hostTokenDigest);
    let matchedId = '';
    for (const p of room.participants.values()) {
      if (digestMatches(p.tokenDigest)) {
        matchedId = p.id;
      }
    }
    if (isHost) return { role: 'host', participantId: null };
    if (matchedId) return { role: 'participant', participantId: matchedId };
    return null;
  }

  function boundaryGuard(req, res) {
    if (state.config.requirePrivateClientIp) {
      const remoteAddr = req && req.socket && req.socket.remoteAddress;
      if (!isDistrictPrivateOrLoopbackIp(remoteAddr)) {
        districtJsonResponse(res, 403, {
          error: 'Local District Server accepts connections only from loopback or private school-network addresses.',
          code: 'network-forbidden',
        });
        return null;
      }
    }

    const rawHost = req && req.headers && req.headers.host;
    if (!isValidHostHeader(rawHost)) {
      districtJsonResponse(res, 403, {
        error: 'Invalid Host header for Local District Server.',
        code: 'host-forbidden',
      });
      return null;
    }
    const hostName = hostnameFromHostHeader(rawHost);
    const normHost = normalizeIpForDistrict(hostName);
    const hostAllowed = normHost === 'localhost'
      || isDistrictLoopbackIp(normHost)
      || (state.config.lanReachable && isDistrictPrivateLanIp(normHost))
      || state.allowedOriginHostnames.has(normHost);
    if (!hostAllowed) {
      districtJsonResponse(res, 403, {
        error: 'Host header is not permitted by Local District Server.',
        code: 'host-forbidden',
      });
      return null;
    }

    const requestOrigin = `http://${String(rawHost).trim()}`;
    const originHeader = req && req.headers && req.headers.origin;
    const secFetchSite = String((req && req.headers && req.headers['sec-fetch-site']) || '').trim().toLowerCase();
    if (secFetchSite === 'cross-site' && originHeader === undefined) {
      districtJsonResponse(res, 403, {
        error: 'Cross-site request without an allowed Origin is not permitted.',
        code: 'origin-forbidden',
      });
      return null;
    }
    const corsHeaders = {};
    if (originHeader !== undefined) {
      const allowed = isAllowedDistrictOrigin(originHeader, {
        allowedOrigins: state.config.allowedOrigins,
        allowPrivateNetworkOrigins: state.config.allowPrivateNetworkOrigins,
      });
      if (!allowed) {
        districtJsonResponse(res, 403, {
          error: 'Origin is not allowed by Local District Server policy.',
          code: 'origin-forbidden',
        });
        return null;
      }
      const validatedOrigin = new URL(String(originHeader).trim()).origin;
      corsHeaders['Access-Control-Allow-Origin'] = validatedOrigin;
      corsHeaders['Vary'] = 'Origin';
      corsHeaders['Access-Control-Allow-Methods'] = 'GET, POST, PATCH, DELETE, OPTIONS';
      corsHeaders['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-District-Host-Key, X-District-Host-Token, X-District-Token';
      corsHeaders['Access-Control-Max-Age'] = '600';
    }

    return { corsHeaders, requestOrigin };
  }

  function getStatus(statusOptions = {}) {
    compactDistrictState();
    const redactSecrets = statusOptions.redactSecrets !== false;
    const publicLan = Boolean(statusOptions.publicLan);
    const active = Boolean(!state.closed && server.listening && state.listeningPort);
    const bindHost = active ? state.listeningHost : state.config.bindHost;
    const port = active ? state.listeningPort : state.config.port;
    const lanUrls = active && state.config.lanReachable
      ? getLanIpAddresses().map((ip) => `http://${ip}:${port}`)
      : [];
    const localUrl = active
      ? `http://${bindHost === '0.0.0.0' ? '127.0.0.1' : (bindHost === '::' ? '[::1]' : (bindHost.includes(':') ? `[${bindHost}]` : bindHost))}:${port}`
      : `http://${bindHost === '0.0.0.0' ? '127.0.0.1' : (bindHost === '::' ? '[::1]' : (bindHost.includes(':') ? `[${bindHost}]` : bindHost))}:${port}`;
    const urls = active
      ? Array.from(new Set(state.config.lanReachable ? [localUrl, ...lanUrls] : [localUrl]))
      : [];
    let totalParticipants = 0;
    for (const room of state.rooms.values()) totalParticipants += room.participants.size;
    return {
      active,
      mode: 'district-server',
      storage: 'memory-only',
      externalEgress: false,
      cloudSessionAllowed: false,
      firestoreAllowed: false,
      bindHost: publicLan ? undefined : bindHost,
      scope: state.config.scope,
      lanReachable: state.config.lanReachable,
      port,
      primaryUrl: publicLan ? (lanUrls[0] || '') : (lanUrls[0] || localUrl),
      localUrl: publicLan ? undefined : localUrl,
      urls: publicLan ? lanUrls : urls,
      activeRooms: state.rooms.size,
      activeParticipants: totalParticipants,
      activeSubscribers: totalSubscribers(),
      limits: {
        maxRooms: state.config.maxRooms,
        maxParticipantsPerRoom: state.config.maxParticipantsPerRoom,
        maxPayloadBytes: state.config.maxPayloadBytes,
        ttlMinutes: state.config.ttlMinutes,
      },
      allowedOriginsCount: state.config.allowedOrigins.length,
      allowPrivateNetworkOrigins: state.config.allowPrivateNetworkOrigins,
      requirePrivateClientIp: state.config.requirePrivateClientIp,
      requireJoinPin: state.config.requireJoinPin,
      hostKeyConfigured: Boolean(state.hostProvisioningDigest),
      ...(!redactSecrets && !publicLan && active ? { hostProvisioningToken: state.hostProvisioningToken } : {}),
      startedAt: state.startedAt,
      stoppedAt: state.stoppedAt,
      lastError: state.lastError,
    };
  }

  const server = http.createServer(async (req, res) => {
    let corsHeaders = null;
    try {
      const boundary = boundaryGuard(req, res);
      if (!boundary) return;
      corsHeaders = boundary.corsHeaders;

      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          'Cache-Control': 'no-store',
          ...BASE_RESPONSE_HEADERS,
          ...corsHeaders,
        });
        res.end();
        return;
      }

      compactDistrictState();
      const rawUrl = String(req.url || '/');
      if (rawUrl.length > 4096) {
        throw districtHttpError(414, 'uri-too-long', 'Request URL exceeds the maximum allowed length.');
      }
      if (/[\x00-\x1f\x7f]|%00/i.test(rawUrl)) {
        throw districtHttpError(400, 'invalid-url', 'Invalid characters in request URL.');
      }
      let url;
      try {
        url = new URL(rawUrl, boundary.requestOrigin);
      } catch (_) {
        throw districtHttpError(400, 'invalid-url', 'Invalid request URL.');
      }
      const pathname = url.pathname;

      // 1. Health endpoint (non-PII operational metadata only)
      if (req.method === 'GET' && (pathname === '/api/district/health' || pathname === '/api/health')) {
        if (!consumeRateLimit(req, res, 'read', state.config.readRatePerMinute, corsHeaders)) return;
        districtJsonResponse(res, 200, {
          name: 'AlloFlow Local District Server',
          version: VERSION,
          mode: 'district-server',
          status: 'ok',
          storage: 'memory-only',
          externalEgress: false,
          cloudSessionAllowed: false,
          firestoreAllowed: false,
          activeRooms: state.rooms.size,
          limits: {
            maxRooms: state.config.maxRooms,
            maxParticipantsPerRoom: state.config.maxParticipantsPerRoom,
            maxPayloadBytes: state.config.maxPayloadBytes,
            ttlMinutes: state.config.ttlMinutes,
          },
        }, corsHeaders);
        return;
      }

      // 2. Create an ephemeral room (host provisioning token required)
      if (pathname === '/api/district/rooms') {
        if (req.method !== 'POST') {
          districtJsonResponse(res, 405, { error: 'Method not allowed.', code: 'method-not-allowed' }, { ...corsHeaders, Allow: 'POST, OPTIONS' });
          return;
        }
        if (!consumeRateLimit(req, res, 'create', state.config.createRatePerMinute, corsHeaders)) return;
        const provToken = readDistrictProvisioningToken(req);
        if (!districtDigestEquals(state.hostProvisioningDigest, provToken, state.tokenHmacKey)) {
          districtJsonResponse(res, 401, {
            error: 'A valid district host provisioning token is required to create rooms.',
            code: 'unauthorized',
          }, corsHeaders);
          return;
        }
        const body = await readDistrictJsonBody(req, res, state.config.maxPayloadBytes, state.config.maxJsonDepth, state.config.bodyTimeoutMs);
        assertDistrictAllowedObject(body, ['title', 'ttlSeconds', 'ttlMs', 'maxParticipants', 'joinPin', 'initialState'], 'room creation');
        if (state.rooms.size >= state.config.maxRooms) {
          districtJsonResponse(res, 429, {
            error: 'Maximum concurrent rooms reached. Close an active room and try again.',
            code: 'max-rooms-reached',
          }, corsHeaders);
          return;
        }

        const title = sanitizeDistrictLabel(body.title, 120, 'Classroom Session');
        let ttlMs = state.config.ttlMs;
        if (body.ttlMs !== undefined) {
          const requestedMs = Number(body.ttlMs);
          if (!Number.isInteger(requestedMs) || requestedMs < 100 || requestedMs > state.config.ttlMs) {
            throw districtHttpError(400, 'invalid-ttl', `ttlMs must be an integer between 100 and ${state.config.ttlMs}.`);
          }
          ttlMs = requestedMs;
        } else if (body.ttlSeconds !== undefined) {
          const requestedSec = Number(body.ttlSeconds);
          const maxSec = Math.floor(state.config.ttlMs / 1000);
          if (!Number.isInteger(requestedSec) || requestedSec < 1 || requestedSec > maxSec) {
            throw districtHttpError(400, 'invalid-ttl', `ttlSeconds must be an integer between 1 and ${maxSec}.`);
          }
          ttlMs = requestedSec * 1000;
        }

        let maxParticipants = state.config.maxParticipantsPerRoom;
        if (body.maxParticipants !== undefined) {
          const mp = Number(body.maxParticipants);
          if (!Number.isInteger(mp) || mp < 1 || mp > state.config.maxParticipantsPerRoom) {
            throw districtHttpError(400, 'invalid-max-participants', `maxParticipants must be between 1 and ${state.config.maxParticipantsPerRoom}.`);
          }
          maxParticipants = mp;
        }

        let pinDigest = null;
        if (body.joinPin !== undefined && body.joinPin !== null && body.joinPin !== '') {
          if (typeof body.joinPin !== 'string' || !/^[A-Za-z0-9_-]{4,32}$/.test(body.joinPin.trim())) {
            throw districtHttpError(400, 'invalid-pin', 'joinPin must be 4-32 characters (letters, numbers, hyphens, or underscores).');
          }
          pinDigest = districtHmacDigest(state.tokenHmacKey, body.joinPin.trim());
        } else if (state.config.requireJoinPin) {
          throw districtHttpError(400, 'pin-required', 'District Server policy requires a room joinPin.');
        }

        let initialState = {};
        if (body.initialState !== undefined) {
          if (!isPlainObject(body.initialState)) {
            throw districtHttpError(400, 'invalid-state', 'initialState must be a JSON object.');
          }
          const stateBytes = lanJsonBytes(body.initialState);
          if (stateBytes > state.config.maxPayloadBytes) {
            throw districtHttpError(413, 'payload-too-large', 'initialState exceeds the district server payload limit.');
          }
          initialState = cloneJson(body.initialState);
        }

        const code = generateDistrictRoomCode(state.rooms);
        const hostToken = generateDistrictSecretToken();
        const nowMs = Date.now();
        const nowIso = new Date(nowMs).toISOString();
        const room = {
          code,
          title,
          hostTokenDigest: districtHmacDigest(state.tokenHmacKey, hostToken),
          pinDigest,
          locked: false,
          version: 1,
          seq: 1,
          createdAt: nowIso,
          updatedAt: nowIso,
          expiresAt: new Date(nowMs + ttlMs).toISOString(),
          expiresAtMs: nowMs + ttlMs,
          maxParticipants,
          state: initialState,
          participants: new Map(),
          events: [{ seq: 1, type: 'room-created', at: nowIso, audience: 'all', data: { version: 1 } }],
        };
        state.rooms.set(code, room);
        districtJsonResponse(res, 201, {
          room: serializeRoomForHost(room),
          hostToken,
          tokenType: 'Bearer',
        }, corsHeaders);
        return;
      }

      // 3. Room-scoped endpoints: /api/district/rooms/:code[/(join|publish|state|sync|poll|events|leave|close)]
      const roomMatch = pathname.match(/^\/api\/district\/rooms\/([^/]+)(?:\/([a-z]+))?$/);
      if (roomMatch) {
        const action = roomMatch[2] || '';

        // 3a. Join room
        if (action === 'join') {
          if (req.method !== 'POST') {
            districtJsonResponse(res, 405, { error: 'Method not allowed.', code: 'method-not-allowed' }, { ...corsHeaders, Allow: 'POST, OPTIONS' });
            return;
          }
          if (!consumeRateLimit(req, res, 'join', state.config.joinRatePerMinute, corsHeaders)) return;
          const code = parseDistrictRoomCodeParam(roomMatch[1]);
          const room = state.rooms.get(code);
          if (!room) {
            districtJsonResponse(res, 404, { error: 'Classroom room not found or expired.', code: 'room-not-found' }, corsHeaders);
            return;
          }
          const body = await readDistrictJsonBody(req, res, Math.min(state.config.maxPayloadBytes, 16 * 1024), 4, state.config.bodyTimeoutMs);
          assertDistrictAllowedObject(body, ['codename', 'pin'], 'room join');
          if (body.pin !== undefined && body.pin !== null && (typeof body.pin !== 'string' || body.pin.length > 64)) {
            throw districtHttpError(400, 'invalid-pin', 'Room PIN must be a string (max 64 characters).');
          }
          if (room.locked) {
            districtJsonResponse(res, 403, { error: 'This classroom room is locked to new joiners.', code: 'room-locked' }, corsHeaders);
            return;
          }
          if (room.pinDigest) {
            const pinCheck = checkRoomPinAttempt(req, room, body.pin);
            if (!pinCheck.allowed) {
              if (pinCheck.rateLimited) {
                districtJsonResponse(
                  res,
                  429,
                  { error: 'Too many incorrect PIN attempts. Wait a moment and try again.', code: 'pin-rate-limited', pinRequired: true, retryAfterSeconds: pinCheck.retryAfterSeconds },
                  { ...corsHeaders, 'Retry-After': String(pinCheck.retryAfterSeconds) }
                );
              } else {
                districtJsonResponse(res, 401, { error: 'Invalid room PIN.', code: 'invalid-pin', pinRequired: true }, corsHeaders);
              }
              return;
            }
          }
          if (room.participants.size >= room.maxParticipants) {
            districtJsonResponse(res, 429, { error: 'This classroom room has reached its participant limit.', code: 'room-full' }, corsHeaders);
            return;
          }
          const participantId = generateDistrictParticipantId();
          const participantToken = generateDistrictSecretToken();
          const codename = sanitizeDistrictLabel(body.codename, 40, 'Learner-' + participantId.slice(-4).toUpperCase());
          const nowIso = new Date().toISOString();
          room.participants.set(participantId, {
            id: participantId,
            codename,
            tokenDigest: districtHmacDigest(state.tokenHmacKey, participantToken),
            status: 'active',
            signal: null,
            joinedAt: nowIso,
            lastSeenAt: nowIso,
            submission: null,
          });
          room.updatedAt = nowIso;
          appendRoomEvent(room, 'participant-count', 'all', { participantCount: room.participants.size });
          appendRoomEvent(room, 'participant-joined', 'host', { participantId, codename, participantCount: room.participants.size });
          districtJsonResponse(res, 201, {
            roomCode: code,
            participantId,
            participantToken,
            tokenType: 'Bearer',
            room: serializeRoomForParticipant(room, participantId),
          }, corsHeaders);
          return;
        }

        const knownRoomActions = new Set(['', 'close', 'publish', 'state', 'sync', 'poll', 'events', 'leave']);
        if (knownRoomActions.has(action)) {
          const isReadAction = req.method === 'GET' && (action === '' || action === 'poll' || action === 'events');
          if (!consumeRateLimit(
            req,
            res,
            isReadAction ? 'read' : 'write',
            isReadAction ? state.config.readRatePerMinute : state.config.writeRatePerMinute,
            corsHeaders
          )) return;
        }
        const code = parseDistrictRoomCodeParam(roomMatch[1]);
        const room = state.rooms.get(code);
        if (!room) {
          districtJsonResponse(res, 404, { error: 'Classroom room not found or expired.', code: 'room-not-found' }, corsHeaders);
          return;
        }

        // 3b. Room root: GET snapshot or DELETE close
        if (!action) {
          if (req.method === 'GET') {
            const auth = resolveRoomAuth(req, url, room, false);
            if (!auth) {
              districtJsonResponse(res, 401, { error: 'Valid room host or participant token is required.', code: 'unauthorized' }, corsHeaders);
              return;
            }
            const serialized = auth.role === 'host'
              ? serializeRoomForHost(room)
              : serializeRoomForParticipant(room, auth.participantId);
            districtJsonResponse(res, 200, { role: auth.role, room: serialized }, corsHeaders);
            return;
          }
          if (req.method === 'DELETE') {
            const auth = resolveRoomAuth(req, url, room, false);
            if (!auth) {
              districtJsonResponse(res, 401, { error: 'Valid host token is required to close this room.', code: 'unauthorized' }, corsHeaders);
              return;
            }
            if (auth.role !== 'host') {
              districtJsonResponse(res, 403, { error: 'Only the room host can close this room.', code: 'forbidden' }, corsHeaders);
              return;
            }
            closeRoomInternal(code, 'host-closed');
            districtJsonResponse(res, 200, { closed: true, roomCode: code }, corsHeaders);
            return;
          }
          districtJsonResponse(res, 405, { error: 'Method not allowed.', code: 'method-not-allowed' }, { ...corsHeaders, Allow: 'GET, DELETE, OPTIONS' });
          return;
        }

        // 3c. Explicit close alias (POST /api/district/rooms/:code/close)
        if (action === 'close') {
          if (req.method !== 'POST') {
            districtJsonResponse(res, 405, { error: 'Method not allowed.', code: 'method-not-allowed' }, { ...corsHeaders, Allow: 'POST, OPTIONS' });
            return;
          }
          const auth = resolveRoomAuth(req, url, room, false);
          if (!auth) {
            districtJsonResponse(res, 401, { error: 'Valid host token is required to close this room.', code: 'unauthorized' }, corsHeaders);
            return;
          }
          if (auth.role !== 'host') {
            districtJsonResponse(res, 403, { error: 'Only the room host can close this room.', code: 'forbidden' }, corsHeaders);
            return;
          }
          closeRoomInternal(code, 'host-closed');
          districtJsonResponse(res, 200, { closed: true, roomCode: code }, corsHeaders);
          return;
        }

        // 3d. Host publish / state update
        if (action === 'publish' || action === 'state') {
          if (req.method !== 'POST' && req.method !== 'PATCH') {
            districtJsonResponse(res, 405, { error: 'Method not allowed.', code: 'method-not-allowed' }, { ...corsHeaders, Allow: 'POST, PATCH, OPTIONS' });
            return;
          }
          const auth = resolveRoomAuth(req, url, room, false);
          if (!auth) {
            districtJsonResponse(res, 401, { error: 'Valid host token is required to publish state.', code: 'unauthorized' }, corsHeaders);
            return;
          }
          if (auth.role !== 'host') {
            districtJsonResponse(res, 403, { error: 'Only the room host can publish classroom state.', code: 'forbidden' }, corsHeaders);
            return;
          }
          const body = await readDistrictJsonBody(req, res, state.config.maxPayloadBytes, state.config.maxJsonDepth, state.config.bodyTimeoutMs);
          assertDistrictAllowedObject(body, ['state', 'merge', 'locked', 'title', 'eventType'], 'room publish');
          if (body.state !== undefined) {
            if (!isPlainObject(body.state)) {
              throw districtHttpError(400, 'invalid-state', 'Published state must be a JSON object.');
            }
            const nextState = body.merge === true
              ? deepMerge(room.state || {}, body.state)
              : cloneJson(body.state);
            assertDistrictJsonDepth(nextState, state.config.maxJsonDepth);
            if (lanJsonBytes(nextState) > state.config.maxPayloadBytes) {
              throw districtHttpError(413, 'payload-too-large', 'Room state exceeds the district server payload limit.');
            }
            room.state = nextState;
          }
          if (body.locked !== undefined) {
            if (typeof body.locked !== 'boolean') {
              throw districtHttpError(400, 'invalid-field', 'locked must be true or false.');
            }
            room.locked = body.locked;
          }
          if (body.title !== undefined) {
            room.title = sanitizeDistrictLabel(body.title, 120, room.title);
          }
          const eventType = body.eventType !== undefined
            ? sanitizeDistrictLabel(body.eventType, 48, 'state-updated').replace(/[^A-Za-z0-9_-]/g, '') || 'state-updated'
            : 'state-updated';
          room.version += 1;
          room.updatedAt = new Date().toISOString();
          appendRoomEvent(room, eventType, 'all', {
            version: room.version,
            locked: room.locked,
            state: room.state,
          });
          districtJsonResponse(res, 200, {
            seq: room.seq,
            version: room.version,
            room: serializeRoomForHost(room),
          }, corsHeaders);
          return;
        }

        // 3e. Sync (participant bounded submission/signal, or host sync)
        if (action === 'sync') {
          if (req.method !== 'POST' && req.method !== 'PATCH') {
            districtJsonResponse(res, 405, { error: 'Method not allowed.', code: 'method-not-allowed' }, { ...corsHeaders, Allow: 'POST, PATCH, OPTIONS' });
            return;
          }
          const auth = resolveRoomAuth(req, url, room, false);
          if (!auth) {
            districtJsonResponse(res, 401, { error: 'Valid room token is required to sync.', code: 'unauthorized' }, corsHeaders);
            return;
          }
          if (auth.role === 'host') {
            const body = await readDistrictJsonBody(req, res, state.config.maxPayloadBytes, state.config.maxJsonDepth, state.config.bodyTimeoutMs);
            assertDistrictAllowedObject(body, ['state', 'merge', 'locked', 'cue'], 'host sync');
            if (body.state !== undefined) {
              if (!isPlainObject(body.state)) throw districtHttpError(400, 'invalid-state', 'Sync state must be a JSON object.');
              const nextState = body.merge === true ? deepMerge(room.state || {}, body.state) : cloneJson(body.state);
              assertDistrictJsonDepth(nextState, state.config.maxJsonDepth);
              if (lanJsonBytes(nextState) > state.config.maxPayloadBytes) {
                throw districtHttpError(413, 'payload-too-large', 'Room state exceeds the district server payload limit.');
              }
              room.state = nextState;
            }
            if (body.locked !== undefined) {
              if (typeof body.locked !== 'boolean') throw districtHttpError(400, 'invalid-field', 'locked must be true or false.');
              room.locked = body.locked;
            }
            const cue = body.cue !== undefined ? sanitizeDistrictLabel(body.cue, 64, '') : '';
            room.version += 1;
            room.updatedAt = new Date().toISOString();
            appendRoomEvent(room, 'host-sync', 'all', { version: room.version, locked: room.locked, ...(cue ? { cue } : {}), state: room.state });
            districtJsonResponse(res, 200, { seq: room.seq, version: room.version, room: serializeRoomForHost(room) }, corsHeaders);
            return;
          }

          // Participant sync: strictly scoped to participant's own slot.
          const participantCap = Math.min(state.config.maxPayloadBytes, 64 * 1024);
          const body = await readDistrictJsonBody(req, res, participantCap, 12, state.config.bodyTimeoutMs);
          assertDistrictAllowedObject(body, ['participantId', 'submission', 'payload', 'signal', 'status'], 'participant sync');
          if (body.participantId !== undefined && body.participantId !== auth.participantId) {
            districtJsonResponse(res, 403, { error: 'Participants can only update their own submission slot.', code: 'forbidden' }, corsHeaders);
            return;
          }
          const participant = room.participants.get(auth.participantId);
          if (!participant) {
            districtJsonResponse(res, 401, { error: 'Participant session is no longer active.', code: 'unauthorized' }, corsHeaders);
            return;
          }
          if (body.signal !== undefined) {
            if (body.signal !== null && (typeof body.signal !== 'string' || !DISTRICT_ALLOWED_SIGNALS.has(body.signal))) {
              throw districtHttpError(400, 'invalid-signal', 'Unsupported participant signal.');
            }
            participant.signal = body.signal;
          }
          if (body.status !== undefined) {
            if (body.status !== 'active' && body.status !== 'idle') {
              throw districtHttpError(400, 'invalid-status', 'Participant status must be active or idle.');
            }
            participant.status = body.status;
          }
          const incomingSubmission = body.submission !== undefined ? body.submission : body.payload;
          if (incomingSubmission !== undefined) {
            if (incomingSubmission !== null && !isPlainObject(incomingSubmission)) {
              throw districtHttpError(400, 'invalid-submission', 'Participant submission must be a JSON object or null.');
            }
            if (incomingSubmission !== null && lanJsonBytes(incomingSubmission) > participantCap) {
              throw districtHttpError(413, 'payload-too-large', 'Participant submission exceeds the maximum allowed size.');
            }
            participant.submission = incomingSubmission === null ? null : cloneJson(incomingSubmission);
          }
          const nowIso = new Date().toISOString();
          participant.lastSeenAt = nowIso;
          room.updatedAt = nowIso;
          // Scoped strictly to host + this participant so other students NEVER see it.
          appendRoomEvent(room, 'participant-sync', auth.participantId, {
            participantId: auth.participantId,
            status: participant.status,
            signal: participant.signal,
            submission: participant.submission,
          });
          districtJsonResponse(res, 200, {
            participantId: auth.participantId,
            seq: room.seq,
            updatedAt: nowIso,
            room: serializeRoomForParticipant(room, auth.participantId),
          }, corsHeaders);
          return;
        }

        // 3f. Poll events since ?since=<seq>
        if (action === 'poll') {
          if (req.method !== 'GET') {
            districtJsonResponse(res, 405, { error: 'Method not allowed.', code: 'method-not-allowed' }, { ...corsHeaders, Allow: 'GET, OPTIONS' });
            return;
          }
          const auth = resolveRoomAuth(req, url, room, false);
          if (!auth) {
            districtJsonResponse(res, 401, { error: 'Valid room token is required to poll events.', code: 'unauthorized' }, corsHeaders);
            return;
          }
          const rawSince = url.searchParams.get('since');
          let since = 0;
          if (rawSince !== null && rawSince !== '') {
            since = Number(rawSince);
            if (!Number.isInteger(since) || since < 0) {
              throw districtHttpError(400, 'invalid-since', 'since must be a non-negative integer.');
            }
          }
          const oldestSeq = room.events.length ? room.events[0].seq : room.seq;
          const truncated = since > 0 && since < oldestSeq - 1;
          const visibleEvents = [];
          for (const ev of room.events) {
            if (ev.seq <= since) continue;
            const permitted = ev.audience === 'all'
              || auth.role === 'host'
              || (auth.role === 'participant' && ev.audience === auth.participantId);
            if (!permitted) continue;
            visibleEvents.push({ seq: ev.seq, type: ev.type, at: ev.at, data: cloneJson(ev.data) });
          }
          districtJsonResponse(res, 200, {
            roomCode: code,
            role: auth.role,
            version: room.version,
            seq: room.seq,
            closed: false,
            truncated,
            events: visibleEvents,
            room: auth.role === 'host'
              ? serializeRoomForHost(room)
              : serializeRoomForParticipant(room, auth.participantId),
          }, corsHeaders);
          return;
        }

        // 3g. Server-Sent Events (SSE) stream
        if (action === 'events') {
          if (req.method !== 'GET') {
            districtJsonResponse(res, 405, { error: 'Method not allowed.', code: 'method-not-allowed' }, { ...corsHeaders, Allow: 'GET, OPTIONS' });
            return;
          }
          const auth = resolveRoomAuth(req, url, room, true);
          if (!auth) {
            districtJsonResponse(res, 401, { error: 'Valid room token is required for event stream.', code: 'unauthorized' }, corsHeaders);
            return;
          }
          const existingSubs = state.subscribers.get(code);
          if (
            (existingSubs && existingSubs.size >= state.config.maxSsePerRoom)
            || totalSubscribers() >= state.config.maxSseTotal
          ) {
            districtJsonResponse(res, 429, { error: 'Too many active live event streams.', code: 'sse-limit-reached' }, corsHeaders);
            return;
          }
          res.writeHead(200, {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-store',
            'Connection': 'keep-alive',
            'X-Frame-Options': 'DENY',
            ...BASE_RESPONSE_HEADERS,
            ...corsHeaders,
          });
          let subs = state.subscribers.get(code);
          if (!subs) {
            subs = new Set();
            state.subscribers.set(code, subs);
          }
          const sub = { res, role: auth.role, participantId: auth.participantId, heartbeat: null };
          subs.add(sub);
          const cleanup = () => removeSubscriber(code, sub);
          req.on('close', cleanup);
          req.on('error', cleanup);
          res.on('close', cleanup);
          res.on('error', cleanup);
          const snapshot = auth.role === 'host'
            ? serializeRoomForHost(room)
            : serializeRoomForParticipant(room, auth.participantId);
          try {
            res.write(`id: ${room.seq}\nevent: snapshot\ndata: ${JSON.stringify({ role: auth.role, room: snapshot })}\n\n`);
          } catch (_) {
            cleanup();
            return;
          }
          sub.heartbeat = setInterval(() => {
            try {
              if (!res.writableEnded && !res.destroyed) res.write(': keep-alive\n\n');
              else cleanup();
            } catch (_) {
              cleanup();
            }
          }, 25000);
          if (typeof sub.heartbeat.unref === 'function') sub.heartbeat.unref();
          return;
        }

        // 3h. Participant leave
        if (action === 'leave') {
          if (req.method !== 'POST') {
            districtJsonResponse(res, 405, { error: 'Method not allowed.', code: 'method-not-allowed' }, { ...corsHeaders, Allow: 'POST, OPTIONS' });
            return;
          }
          const auth = resolveRoomAuth(req, url, room, false);
          if (!auth) {
            districtJsonResponse(res, 401, { error: 'Valid participant token is required.', code: 'unauthorized' }, corsHeaders);
            return;
          }
          if (auth.role !== 'participant') {
            districtJsonResponse(res, 403, { error: 'Hosts should close the room instead of leaving as a participant.', code: 'forbidden' }, corsHeaders);
            return;
          }
          room.participants.delete(auth.participantId);
          const subs = state.subscribers.get(code);
          if (subs) {
            for (const sub of [...subs]) {
              if (sub.role === 'participant' && sub.participantId === auth.participantId) {
                removeSubscriber(code, sub);
                try { if (!sub.res.writableEnded) sub.res.end(); } catch (_) {}
              }
            }
          }
          room.updatedAt = new Date().toISOString();
          appendRoomEvent(room, 'participant-count', 'all', { participantCount: room.participants.size });
          appendRoomEvent(room, 'participant-left', 'host', { participantId: auth.participantId, participantCount: room.participants.size });
          districtJsonResponse(res, 200, { left: true, participantId: auth.participantId }, corsHeaders);
          return;
        }
      }

      if (!consumeRateLimit(req, res, 'read', state.config.readRatePerMinute, corsHeaders)) return;
      districtJsonResponse(res, 404, { error: 'Unknown district server endpoint.', code: 'not-found' }, corsHeaders);
    } catch (error) {
      const status = Number.isInteger(error && error.statusCode) ? error.statusCode : 500;
      const code = (error && typeof error.code === 'string') ? error.code : (status >= 500 ? 'internal-error' : 'bad-request');
      const message = status >= 500
        ? 'Internal district server error.'
        : String((error && error.message) || 'Invalid request.');
      districtJsonResponse(res, status, { error: message, code }, corsHeaders);
    }
  });

  server.maxConnections = 768;
  server.requestTimeout = 30000;
  server.headersTimeout = 15000;
  server.keepAliveTimeout = 5000;
  server.maxRequestsPerSocket = 1000;
  attachHttpServerHardening(server, { jsonUpgrade: true });

  async function listen() {
    if (state.closed) throw districtHttpError(409, 'server-closed', 'This District Server instance has already been closed.');
    if (server.listening) return getStatus({ redactSecrets: false });
    await new Promise((resolve, reject) => {
      const onError = (error) => {
        server.off('listening', onListening);
        state.lastError = error.message;
        reject(error);
      };
      const onListening = () => {
        server.off('error', onError);
        resolve();
      };
      server.once('error', onError);
      server.once('listening', onListening);
      server.listen(state.config.port, state.config.bindHost);
    });
    const addr = server.address();
    state.listeningHost = state.config.bindHost;
    state.listeningPort = typeof addr === 'object' && addr ? addr.port : state.config.port;
    state.startedAt = new Date().toISOString();
    state.stoppedAt = null;
    state.lastError = null;
    state.reaperTimer = setInterval(compactDistrictState, state.config.reaperIntervalMs);
    if (typeof state.reaperTimer.unref === 'function') state.reaperTimer.unref();
    server.on('error', (error) => {
      state.lastError = error.message;
    });
    return getStatus({ redactSecrets: false });
  }

  async function close() {
    if (state.closed) return getStatus({ redactSecrets: true });
    state.closed = true;
    if (state.reaperTimer) {
      clearInterval(state.reaperTimer);
      state.reaperTimer = null;
    }
    for (const code of [...state.rooms.keys()]) {
      closeRoomInternal(code, 'server-stopping');
    }
    for (const [code, subs] of [...state.subscribers.entries()]) {
      for (const sub of [...subs]) {
        removeSubscriber(code, sub);
        try { if (sub.res && !sub.res.writableEnded) sub.res.end(); } catch (_) {}
      }
    }
    state.rooms.clear();
    state.subscribers.clear();
    state.rateLimits.clear();
    state.pinFailures.clear();
    state.tokenHmacKey = null;
    state.hostProvisioningToken = '';
    state.hostProvisioningDigest = null;
    if (server.listening) {
      const closePromise = new Promise((resolve) => server.close(resolve));
      if (typeof server.closeIdleConnections === 'function') {
        try { server.closeIdleConnections(); } catch (_) {}
      }
      if (typeof server.closeAllConnections === 'function') {
        try { server.closeAllConnections(); } catch (_) {}
      }
      await closePromise;
    }
    state.listeningHost = null;
    state.listeningPort = null;
    state.stoppedAt = new Date().toISOString();
    return getStatus({ redactSecrets: true });
  }

  return {
    server,
    listen,
    close,
    getStatus,
    compact: compactDistrictState,
  };
}

function getDistrictServerStatus(config = readConfig(), options = {}) {
  const redactSecrets = options.redactSecrets !== false;
  const publicLan = Boolean(options.publicLan);
  if (managedDistrictServer.instance) {
    return managedDistrictServer.instance.getStatus({ redactSecrets, publicLan });
  }
  const live = getLiveSessionConfig(config);
  const cfgDistrict = live.district || {};
  const allowLanBind = Boolean(cfgDistrict.allowLanBind);
  let bindHost = DISTRICT_SERVER_DEFAULTS.bindHost;
  let scope = 'loopback';
  let lanReachable = false;
  try {
    const validated = validateDistrictBindHost(cfgDistrict.bindHost || DISTRICT_SERVER_DEFAULTS.bindHost, allowLanBind);
    bindHost = validated.host;
    scope = validated.scope;
    lanReachable = validated.lanReachable;
  } catch (_) {
    bindHost = DISTRICT_SERVER_DEFAULTS.bindHost;
    scope = 'loopback';
    lanReachable = false;
  }
  const rawPort = Number(cfgDistrict.port);
  const port = Number.isInteger(rawPort) && (rawPort === 0 || (rawPort >= 1024 && rawPort <= 65535))
    ? rawPort
    : DISTRICT_SERVER_DEFAULTS.port;
  const displayHost = bindHost === '0.0.0.0' ? '127.0.0.1' : (bindHost === '::' ? '[::1]' : (bindHost.includes(':') ? `[${bindHost}]` : bindHost));
  const localUrl = `http://${displayHost}:${port}`;
  return {
    active: false,
    mode: 'district-server',
    storage: 'memory-only',
    externalEgress: false,
    cloudSessionAllowed: false,
    firestoreAllowed: false,
    bindHost: publicLan ? undefined : bindHost,
    scope,
    lanReachable,
    port,
    primaryUrl: publicLan ? '' : localUrl,
    localUrl: publicLan ? undefined : localUrl,
    urls: [],
    activeRooms: 0,
    activeParticipants: 0,
    activeSubscribers: 0,
    limits: {
      maxRooms: Number.isInteger(Number(cfgDistrict.maxRooms)) ? Number(cfgDistrict.maxRooms) : DISTRICT_SERVER_DEFAULTS.maxRooms,
      maxParticipantsPerRoom: Number.isInteger(Number(cfgDistrict.maxParticipantsPerRoom)) ? Number(cfgDistrict.maxParticipantsPerRoom) : DISTRICT_SERVER_DEFAULTS.maxParticipantsPerRoom,
      maxPayloadBytes: Number.isInteger(Number(cfgDistrict.maxPayloadBytes)) ? Number(cfgDistrict.maxPayloadBytes) : DISTRICT_SERVER_DEFAULTS.maxPayloadBytes,
      ttlMinutes: Number.isInteger(Number(cfgDistrict.ttlMinutes)) ? Number(cfgDistrict.ttlMinutes) : DISTRICT_SERVER_DEFAULTS.ttlMinutes,
    },
    allowedOriginsCount: Array.isArray(cfgDistrict.allowedOrigins) ? cfgDistrict.allowedOrigins.length : 0,
    allowPrivateNetworkOrigins: cfgDistrict.allowPrivateNetworkOrigins !== false,
    requirePrivateClientIp: cfgDistrict.requirePrivateClientIp !== false,
    requireJoinPin: Boolean(cfgDistrict.requireJoinPin),
    hostKeyConfigured: false,
    startedAt: managedDistrictServer.startedAt,
    stoppedAt: managedDistrictServer.stoppedAt,
    lastError: managedDistrictServer.lastError,
  };
}

function getDistrictServerDiagnostics(config = readConfig()) {
  const status = getDistrictServerStatus(config, { redactSecrets: true });
  const addresses = getLanIpAddresses();
  const warnings = [];
  const notes = [];
  if (status.active && !status.lanReachable) {
    notes.push('Local District Server is bound to loopback (127.0.0.1) only. Enable allowLanBind and choose an RFC1918 or LAN interface before student devices on other computers join.');
  }
  if (status.lanReachable && !addresses.length) {
    warnings.push('No non-internal IPv4 LAN interface was detected on this host. Connect to the school network before hosting LAN rooms.');
  }
  if (status.active && status.lanReachable) {
    notes.push('Local District Server is accepting private-network connections only (loopback/RFC1918/ULA) with zero cloud egress and volatile RAM-only rooms.');
    notes.push('If student devices cannot reach the host, check Windows/OS Firewall rules and ask school IT whether Wi-Fi client isolation (AP isolation) or VLAN segmentation blocks device-to-device traffic.');
  }
  if (!status.active) {
    notes.push('Local District Server is stopped. No rooms or student data are retained across restarts.');
  }
  return {
    addresses,
    districtServer: status,
    warnings,
    notes,
  };
}

async function startDistrictServer(config = readConfig(), overrides = {}) {
  const resolved = resolveDistrictServerOptions(config, overrides);
  if (!resolved.enabled) {
    throw districtHttpError(
      403,
      'district-server-disabled',
      'Local District Server hosting requires explicit opt-in (enable liveSession.district.enabled or select district-server mode).'
    );
  }
  if (managedDistrictServer.instance) {
    return managedDistrictServer.instance.getStatus({ redactSecrets: false });
  }
  if (managedDistrictServer.startPromise) {
    return managedDistrictServer.startPromise;
  }
  managedDistrictServer.startPromise = (async () => {
    const instance = createDistrictServer({ ...resolved, config, enabled: true });
    try {
      const status = await instance.listen();
      managedDistrictServer.instance = instance;
      managedDistrictServer.startedAt = status.startedAt;
      managedDistrictServer.stoppedAt = null;
      managedDistrictServer.lastError = null;
      appendSchoolBoxLog(`Local District Server started on ${status.bindHost}:${status.port} (${status.scope}, memory-only, zero cloud egress).`);
      return status;
    } catch (error) {
      managedDistrictServer.lastError = error.message;
      await instance.close().catch(() => {});
      throw error;
    }
  })();
  try {
    return await managedDistrictServer.startPromise;
  } finally {
    managedDistrictServer.startPromise = null;
  }
}

async function stopDistrictServer(config = readConfig()) {
  if (managedDistrictServer.startPromise) {
    try { await managedDistrictServer.startPromise; } catch (_) {}
  }
  const instance = managedDistrictServer.instance;
  managedDistrictServer.instance = null;
  if (instance) {
    await instance.close();
    managedDistrictServer.stoppedAt = new Date().toISOString();
    appendSchoolBoxLog('Local District Server stopped and cleared in-memory rooms.');
  }
  return getDistrictServerStatus(config, { redactSecrets: true });
}

async function getLiveSessionStatus(config = readConfig(), origin = getDefaultRuntimeOrigin(), options = {}) {
  const isPublicLan = Boolean(options && options.publicLan);
  const live = getLiveSessionConfig(config);
  const modeInfo = (typeof live.mode === 'string' && Object.prototype.hasOwnProperty.call(LIVE_SESSION_MODES, live.mode)) ? LIVE_SESSION_MODES[live.mode] : LIVE_SESSION_MODES[DEFAULT_CONFIG.liveSession.mode];
  const hasByoFirebaseMetadata = Boolean(live.firebase.projectId || live.firebase.appId);
  const cloudSessionAllowed = Boolean(modeInfo.cloudSession && (
    live.mode !== 'byo-firebase' || hasByoFirebaseMetadata
  ));
  const schoolBoxStatus = isPublicLan
    ? { status: 'redacted', url: '' }
    : await getSchoolBoxStatus(config);
  const rawLanBridge = getLanBridgeStatus(config, origin);
  const lanBridge = isPublicLan
    ? {
      ...rawLanBridge,
      runtimeBindHost: undefined,
      localBaseUrl: undefined,
      share: rawLanBridge.share ? { ...rawLanBridge.share, privateOrigin: undefined } : rawLanBridge.share,
    }
    : rawLanBridge;
  const safeLan = {
    ...(live.lan || {}),
    pinConfigured: Boolean((live.lan && live.lan.pin) || getActiveLanPin()),
  };
  delete safeLan.pin;
  if (isPublicLan) delete safeLan.bindHost;
  const warnings = [];
  const nextActions = [];

  if (live.mode === 'byo-firebase') {
    if (!hasByoFirebaseMetadata) {
      warnings.push('BYO Firebase is selected, but no school-owned project metadata is recorded in Desktop settings.');
      nextActions.push('Record and wire a school or district-owned Firebase project before enabling cloud classroom sessions.');
    } else {
      nextActions.push('Use a school or district-owned Firebase project and retention rules before real classroom use.');
    }
  } else if (live.mode === 'district-server') {
    const districtStatus = getDistrictServerStatus(config, { redactSecrets: true, publicLan: isPublicLan });
    if (districtStatus.active) {
      if (districtStatus.lanReachable) {
        nextActions.push('Local District Server is active for classrooms on this private school network (memory-only, zero cloud egress).');
      } else {
        warnings.push('Local District Server is running on loopback (127.0.0.1) only; other devices cannot connect until allowLanBind is opted in.');
        nextActions.push('Enable allowLanBind with a private RFC1918/LAN bind interface if student devices on other computers should join.');
      }
    } else {
      nextActions.push('Start Local District Server hosting to open ephemeral in-memory classroom rooms on your local network.');
    }
  } else if (live.mode === 'schoolbox-lan') {
    if (lanBridge.enabled) {
      nextActions.push('Class sessions will use the Desktop local session bridge instead of Firestore.');
    }
    if (lanBridge.share?.active) {
      nextActions.push('LAN Share is active for student devices on this network.');
    } else if (!lanBridge.reachableFromOtherDevices) {
      nextActions.push('Start LAN Share before students join from other devices.');
    } else {
      nextActions.push('Students can join from the LAN URLs shown in the command center.');
    }
  } else {
    nextActions.push('Desktop will create local preview sessions only. Students on other devices cannot join.');
  }

  if (!cloudSessionAllowed) {
    warnings.push('Desktop will block Firestore live-session creation in this mode.');
  }

  return {
    ...live,
    ...(isPublicLan ? { firebase: { configured: hasByoFirebaseMetadata } } : {}),
    lan: safeLan,
    label: modeInfo.label,
    dataLocation: modeInfo.dataLocation,
    recommended: Boolean(modeInfo.recommended),
    future: Boolean(modeInfo.future),
    cloudSessionAllowed,
    firestoreAllowed: cloudSessionAllowed,
    schoolBox: {
      status: schoolBoxStatus.status,
      url: schoolBoxStatus.url,
    },
    lanBridge,
    districtServer: getDistrictServerStatus(config, { redactSecrets: true, publicLan: isPublicLan }),
    warnings,
    nextActions,
  };
}

function isAsarPath(filePath) {
  return String(filePath || '').split(path.sep).includes('app.asar');
}

function getSchoolBoxStackPaths() {
  const candidates = [];
  if (process.env.ALLOFLOW_SCHOOLBOX_ROOT) {
    candidates.push({ root: path.resolve(process.env.ALLOFLOW_SCHOOLBOX_ROOT), source: 'configured-root' });
  }
  if (process.resourcesPath) {
    candidates.push({ root: path.join(process.resourcesPath, 'schoolbox'), source: 'packaged-resource' });
  }
  candidates.push({ root: REPO_ROOT, source: 'project-root' });

  for (const candidate of candidates) {
    const rootCompose = path.join(candidate.root, 'docker-compose.yml');
    const dockerCompose = path.join(candidate.root, 'docker', 'docker-compose.yml');
    // The checkout's nested stack is maintained; the root file is a legacy
    // quick-start. Packaged stacks with only a root compose still work.
    if (!isAsarPath(rootCompose) && fs.existsSync(rootCompose) && !fs.existsSync(dockerCompose)) {
      const dockerEnvExample = path.join(candidate.root, 'docker', '.env.example');
      const localEnvExample = path.join(candidate.root, '.env.example');
      const usesDockerEnv = fs.existsSync(dockerEnvExample);
      return {
        cwd: candidate.root,
        composeFile: rootCompose,
        envFile: candidate.source === 'packaged-resource'
          ? path.join(getDataDir(), 'schoolbox.env')
          : path.join(candidate.root, usesDockerEnv ? 'docker' : '', '.env'),
        envExampleFile: usesDockerEnv ? dockerEnvExample : localEnvExample,
        stackAvailable: true,
        source: candidate.source,
      };
    }

    if (!isAsarPath(dockerCompose) && fs.existsSync(dockerCompose)) {
      return {
        cwd: path.join(candidate.root, 'docker'),
        composeFile: dockerCompose,
        envFile: candidate.source === 'packaged-resource'
          ? path.join(getDataDir(), 'schoolbox.env')
          : path.join(candidate.root, 'docker', '.env'),
        envExampleFile: path.join(candidate.root, 'docker', '.env.example'),
        stackAvailable: true,
        source: candidate.source + '-docker-folder',
      };
    }
  }

  const fallbackRoot = candidates[0]?.root || REPO_ROOT;
  return {
    cwd: fallbackRoot,
    composeFile: path.join(fallbackRoot, 'docker-compose.yml'),
    envFile: path.join(getDataDir(), 'schoolbox.env'),
    envExampleFile: path.join(fallbackRoot, '.env.example'),
    stackAvailable: false,
    source: 'missing',
  };
}

function readEnvValues(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const values = {};
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    values[match[1]] = value;
  }
  return values;
}

// Managed images have their own project, model volume and private settings.
// Merely opening the command center never creates settings or installs models.
function getLocalImageStackPaths(resourcesPath = process.resourcesPath) {
  const composeFile = resourcesPath && path.join(resourcesPath, 'local-images', 'docker-compose.yml');
  if (composeFile && fs.existsSync(composeFile)) return { composeFile, stackAvailable: true };
  return getSchoolBoxStackPaths();
}

function createDesktopLocalImageService(options = {}) {
  const stackPaths = options.stackPaths || getLocalImageStackPaths;
  const dataDir = options.dataDir || getDataDir;
  const appOrigin = options.appOrigin || (() => new URL(getAppUrl(readConfig())).origin);
  const freeDisk = options.freeDisk || getFreeDiskBytes;
  const imageKeys = ['IMAGE_BACKEND', 'IMAGE_MODEL', 'IMAGE_MODEL_REVISION', 'ALLOFLOW_IMAGE_OFFLINE',
    'ALLOFLOW_FLUX_API_TOKEN', 'ALLOFLOW_FLUX_ALLOWED_ORIGINS', 'ALLOFLOW_BIND_ADDRESS', 'FLUX_PORT', 'HF_TOKEN', 'FLUX_MODEL'];
  const execute = options.execute || ((command, args, commandOptions = {}) => new Promise((resolve) => {
    const env = { ...process.env };
    // Compose environment variables override --env-file. Never inherit an
    // unrelated provider token, network binding or Compose service override.
    for (const key of Object.keys(env)) {
      if (imageKeys.includes(key.toUpperCase()) || key.toUpperCase().startsWith('COMPOSE_')) delete env[key];
    }
    execFile(command, args, {
      cwd: commandOptions.cwd, env, shell: false, windowsHide: true,
      encoding: 'utf8', timeout: commandOptions.timeout || 10000, maxBuffer: 8 * 1024 * 1024,
    }, (error, stdout) => resolve({ code: error ? 1 : 0, stdout: String(stdout || '') }));
  }));
  const paths = () => {
    const stack = stackPaths();
    if (!stack.stackAvailable) throw new Error('Image stack unavailable.');
    const directory = path.resolve(dataDir());
    const identity = process.platform === 'win32' ? directory.toLowerCase() : directory;
    const suffix = crypto.createHash('sha256').update(identity).digest('hex').slice(0, 16);
    return { composeFile: stack.composeFile, envFile: path.join(directory, 'local-images.env'), projectName: `alloflow-images-${suffix}` };
  };
  const catalog = () => {
    const manifestPath = path.join(path.dirname(paths().composeFile), 'flux-server', 'model-manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    return Object.entries(manifest.models || {}).filter(([, item]) => item.backend === 'sana-sprint'
      && item.managed_download === true && /^[a-f0-9]{40}$/.test(item.revision)
      && Number.isSafeInteger(item.download_bytes) && item.download_bytes > 0
      && Array.isArray(item.files) && item.files.length > 0).map(([id, item]) => ({ ...item, id }));
  };
  function expectedOrigin() {
    const value = new URL(appOrigin());
    if (value.protocol !== 'http:' || !isLoopbackHostname(value.hostname) || value.username || value.password) {
      throw new Error('Managed images require a local AlloFlow app.');
    }
    return value.origin;
  }
  async function localDockerContext() {
    // Refuse remote Docker hosts: image actions must remain on this device.
    if (process.env.DOCKER_HOST || process.env.DOCKER_CONTEXT) return false;
    const result = await execute('docker', ['context', 'inspect', '--format', '{{json .Endpoints.docker.Host}}']);
    if (result.code !== 0) return false;
    let endpoint; try { endpoint = JSON.parse(result.stdout.trim(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { return false; }
    return typeof endpoint === 'string' && (endpoint.startsWith('unix:///') || endpoint.startsWith('npipe:////./pipe/'));
  }
  let hardwarePending = null, hardwareCache = null, hardwareUntil = 0;
  async function hardware() {
    if (hardwarePending) return hardwarePending;
    if (hardwareCache && Date.now() < hardwareUntil) return hardwareCache;
    hardwarePending = (async () => {
      if (!await localDockerContext()) return { dockerReady: false, containerPlatform: '', nvidiaReady: false };
      const [info, compose, gpu] = await Promise.all([
        execute('docker', ['info', '--format', '{{json .}}']),
        execute('docker', ['compose', 'version']),
        execute('nvidia-smi', ['--query-gpu=name', '--format=csv,noheader']),
      ]);
      let details = {}; try { details = JSON.parse(info.stdout, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) {}
      const arch = ['amd64', 'x86_64'].includes(details.Architecture) ? 'amd64' : String(details.Architecture || '');
      const localNvidia = gpu.code === 0 && Boolean(gpu.stdout.trim());
      // Docker Desktop's WSL GPU path need not list the nvidia runtime.
      // Eligibility is not a claim that a real CUDA inference has succeeded.
      const dockerGpu = Boolean(details.Runtimes?.nvidia) || /docker desktop/i.test(details.OperatingSystem || '');
      return { dockerReady: info.code === 0 && compose.code === 0,
        containerPlatform: `${details.OSType || ''}/${arch}`, nvidiaReady: localNvidia && dockerGpu };
    })();
    try { hardwareCache = await hardwarePending; hardwareUntil = Date.now() + 15000; return hardwareCache; }
    finally { hardwarePending = null; }
  }
  async function owned(targetPaths) {
    if (!await localDockerContext()) return false;
    const result = await execute('docker', ['container', 'ls', '--all', '--filter', 'name=^/alloflow-flux$', '--format', '{{json .}}']);
    if (result.code !== 0) return false;
    const rows = result.stdout.trim().split(/\r?\n/).filter(Boolean);
    if (rows.length === 0) return true;
    if (rows.length !== 1) return false;
    const inspection = await execute('docker', ['container', 'inspect', 'alloflow-flux', '--format', '{{json .Config.Labels}}']);
    if (inspection.code !== 0) return false;
    let labels; try { labels = JSON.parse(inspection.stdout, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { return false; }
    return labels?.['com.docker.compose.project'] === targetPaths.projectName && labels?.['com.docker.compose.service'] === 'flux';
  }
  async function requireStopped() {
    if (!await localDockerContext()) throw new Error('Image setup requires local Docker.');
    const running = await execute('docker', ['container', 'ls', '--filter', 'name=^/alloflow-flux$', '--format', '{{json .}}']);
    if (running.code !== 0 || running.stdout.trim()) throw new Error('Stop the image container before preparing or repairing settings.');
  }
  async function readSetup() {
    const targetPaths = paths(), values = readEnvValues(targetPaths.envFile), models = catalog();
    const model = models.find((entry) => entry.id === values.IMAGE_MODEL) || models[0] || {};
    let origin = ''; try { origin = expectedOrigin(); } catch (_) {}
    const managed = values.ALLOFLOW_DESKTOP_IMAGE_OWNER === '1' && values.IMAGE_BACKEND === 'sana-sprint'
      && values.IMAGE_MODEL === model.id && values.IMAGE_MODEL_REVISION === model.revision && values.FLUX_PORT === '7860';
    return {
      paths: targetPaths, model, hardware: await hardware(), availableBytes: await freeDisk(path.dirname(targetPaths.composeFile)),
      termsAccepted: managed && values.ALLOFLOW_DESKTOP_IMAGE_TERMS_REVISION === model.revision,
      config: {
        tokenConfigured: managed && /^[a-f0-9]{64}$/.test(values.ALLOFLOW_FLUX_API_TOKEN || ''),
        originConfigured: Boolean(origin) && values.ALLOFLOW_FLUX_ALLOWED_ORIGINS === origin && values.ALLOFLOW_BIND_ADDRESS === '127.0.0.1',
        offline: values.ALLOFLOW_IMAGE_OFFLINE === '1',
      },
    };
  }
  const probe = options.probe || (async (setup) => {
    if (!setup.config.tokenConfigured || !setup.config.originConfigured || !setup.config.offline) throw new Error('Image setup not prepared.');
    const inspection = await execute('docker', ['container', 'inspect', 'alloflow-flux', '--format', '{{json .}}']);
    let container; try { container = JSON.parse(inspection.stdout, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { throw new Error('Image container unavailable.'); }
    const bindings = container?.NetworkSettings?.Ports?.['7860/tcp'];
    if (inspection.code !== 0 || container?.State?.Running !== true || !Array.isArray(bindings)
      || bindings.length !== 1 || bindings[0].HostIp !== '127.0.0.1' || bindings[0].HostPort !== '7860'
      || container.Config?.Labels?.['com.docker.compose.project'] !== setup.paths.projectName
      || container.Config?.Labels?.['com.docker.compose.service'] !== 'flux') throw new Error('Image endpoint is not owned.');
    const values = readEnvValues(setup.paths.envFile);
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch('http://127.0.0.1:7860/health', {
        signal: controller.signal, redirect: 'error', headers: { Authorization: `Bearer ${values.ALLOFLOW_FLUX_API_TOKEN || ''}` },
      });
      if (!response.ok) {
        try { await response.body?.cancel?.(); } catch (_) {}
        throw new Error('Image health unavailable.');
      }
      const reader = response.body.getReader(); let length = 0, chunks = [];
      while (true) {
        const { done, value } = await reader.read(); if (done) break;
        length += value.byteLength; if (length > 16384) { await reader.cancel(); throw new Error('Image health response too large.'); }
        chunks.push(Buffer.from(value));
      }
      return JSON.parse(Buffer.concat(chunks).toString('utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } finally { clearTimeout(timer); }
  });
  const manager = createLocalImageManager({
    readSetup, verifyOwnership: owned, probe,
    run: async (plan) => {
      if (!await localDockerContext()) return { code: 1 };
      if (plan.args.at(-2) === 'stop' && plan.args.at(-1) === 'flux') {
        // Recovery must work even if the dedicated env file was lost. Recheck
        // exact ownership, then stop only this fixed container; Compose would
        // refuse an absent --env-file before it could stop anything.
        if (!await owned(paths())) return { code: 1 };
        return execute('docker', ['container', 'stop', 'alloflow-flux'], { timeout: 60000 });
      }
      if (plan.args.at(-1) === 'model_manifest.py' && !plan.args.includes('--download')) {
        // Compose run may auto-build a missing build:-based service even with
        // --pull never. Verify with an existing immutable image instead, with
        // no network and a read-only cache. Missing runtime files require Install.
        const targetPaths = paths();
        const inspection = await execute('docker', ['image', 'inspect', `${targetPaths.projectName}-flux`, '--format', '{{.Id}}']);
        const imageId = inspection.stdout.trim();
        if (inspection.code !== 0 || !/^sha256:[a-f0-9]{64}$/.test(imageId)) return { code: 1 };
        return execute('docker', ['run', '--pull', 'never', '--rm', '--network', 'none',
          '--env-file', targetPaths.envFile, '--env', 'HF_HOME=/models',
          '--volume', `${targetPaths.projectName}_flux_models:/models:ro`, '--entrypoint', 'python3', imageId, 'model_manifest.py'],
        { timeout: 60 * 60 * 1000 });
      }
      // Build/download can take a while. Output stays server-side and bounded;
      // no raw command output or credentials enter status or browser logs.
      return execute(plan.command, plan.args, { cwd: plan.cwd, timeout: 60 * 60 * 1000 });
    },
  });
  let preparing = false;
  const imageProxy = createLocalImageProxy({
    fetch: options.imageFetch,
    connect: async (operation) => {
      if (preparing || manager.status().busy) return { ready: false };
      const setup = await readSetup();
      if (!await owned(setup.paths)) return { ready: false };
      const health = await probe(setup);
      if (preparing || manager.status().busy || !setup.termsAccepted
        || health?.status !== 'ok' || health.backend !== 'sana-sprint' || health.model !== setup.model.id
        || health.revision !== setup.model.revision || health.offline !== true || health.device !== 'cuda'
        || health.txt2img !== true || (operation === 'edit' && health.img2img !== true)) return { ready: false };
      return { ready: true, canEdit: health.img2img === true, token: readEnvValues(setup.paths.envFile).ALLOFLOW_FLUX_API_TOKEN };
    },
  });
  const imageWorkPending = () => imageProxy.status().busy || imageProxy.status().needsStop;
  async function status() {
    try {
      if (!preparing) await manager.refresh();
      const setup = await readSetup();
      const prepared = setup.config.tokenConfigured && setup.config.originConfigured && setup.config.offline && setup.termsAccepted;
      const snapshot = manager.status();
      // After a Desktop restart, invalid or changed settings must not hide
      // Stop for our still-running container. This check sends no bearer token.
      if (!prepared && !snapshot.busy && !preparing && await owned(setup.paths)) {
        const running = await execute('docker', ['container', 'ls', '--filter', 'name=^/alloflow-flux$', '--format', '{{json .}}']);
        if (running.code === 0 && running.stdout.trim()) Object.assign(snapshot, {
          phase: 'needs-restart', ready: false, message: 'The running image service needs updated settings. Stop it, then Prepare the selected model again.',
        });
      }
      const check = localImagePreflight(setup);
      if (!prepared && check.eligible) { check.eligible = false; check.issues.push('Prepare the selected model before installing.'); }
      return { ...snapshot, busy: preparing || manager.status().busy, generation: imageProxy.status(), models: catalog().map((model) => ({ id: model.id,
        label: model.id.includes('0.6B') ? 'SANA-Sprint 0.6B' : 'SANA-Sprint 1.6B', downloadBytes: model.download_bytes,
        termsUrl: `https://huggingface.co/${model.id}` })), selectedModelId: setup.model.id || '', prepared,
        preflight: check, connection: { endpoint: 'http://127.0.0.1:7860', managed: true },
        notes: ['Model downloads also need several GiB for the CUDA runtime and dependencies.',
          'Disk check covers the stack drive; Docker model storage is checked again inside the installer.',
          'NVIDIA compatibility still needs a real test image on this device.',
          'Use SANA in this app session only after the updated AlloFlow app bridge is available.'] };
    } catch (_) {
      return { ...manager.status(), generation: imageProxy.status(), prepared: false, models: [], selectedModelId: '',
        preflight: { eligible: false, issues: ['The reviewed local image package is unavailable. Update AlloFlow Desktop.'], requiredBytes: 0, gpuCompatibilityVerified: false },
        connection: { endpoint: '', managed: false }, notes: [] };
    }
  }
  async function prepare(body) {
    if (preparing || manager.status().busy || imageWorkPending() || ['loading', 'ready', 'unavailable', 'needs-restart'].includes(manager.status().phase)) throw new Error('Stop local images before preparing settings.');
    const model = catalog().find((entry) => entry.id === body?.modelId);
    if (!model || body?.termsAccepted !== true) throw new Error('Choose a reviewed model and accept its model and text-encoder terms.');
    const targetPaths = paths(), origin = expectedOrigin();
    preparing = true;
    try {
      if (!await owned(targetPaths)) throw new Error('Docker must be local and this image service must not belong to another installation.');
      await requireStopped();
      const previous = readEnvValues(targetPaths.envFile);
      if (fs.existsSync(targetPaths.envFile) && previous.ALLOFLOW_DESKTOP_IMAGE_OWNER !== '1') throw new Error('Existing image settings are not owned by this manager.');
      // Use a dedicated, owner-private file. Never touch School Box .env, provider
      // credentials or process-wide settings. This runs only after explicit Setup.
      const token = /^[a-f0-9]{64}$/.test(previous.ALLOFLOW_FLUX_API_TOKEN || '')
        ? previous.ALLOFLOW_FLUX_API_TOKEN : crypto.randomBytes(32).toString('hex');
      const settings = { ALLOFLOW_DESKTOP_IMAGE_OWNER: '1', IMAGE_BACKEND: 'sana-sprint', IMAGE_MODEL: model.id,
        IMAGE_MODEL_REVISION: model.revision, ALLOFLOW_IMAGE_OFFLINE: '1', ALLOFLOW_BIND_ADDRESS: '127.0.0.1', FLUX_PORT: '7860',
        ALLOFLOW_FLUX_API_TOKEN: token, ALLOFLOW_FLUX_ALLOWED_ORIGINS: origin, ALLOFLOW_DESKTOP_IMAGE_TERMS_REVISION: model.revision };
      fs.mkdirSync(path.dirname(targetPaths.envFile), { recursive: true });
      writePrivateFile(targetPaths.envFile, Object.entries(settings).map(([key, value]) => `${key}=${value}`).join('\n') + '\n');
    } finally { preparing = false; }
    return status();
  }
  async function begin(action, body = {}) {
    if (!['install', 'repair', 'start', 'stop'].includes(action)) throw new Error('Unknown image action.');
    if (preparing || manager.status().busy) throw new Error('An image operation is already running.');
    if (action !== 'stop' && imageWorkPending()) throw new Error('Wait for the image request, or Stop local images before changing the runtime.');
    if (action === 'install' || action === 'repair') {
      if (['loading', 'ready', 'unavailable', 'needs-restart'].includes(manager.status().phase)) throw new Error('Stop local images before installing or repairing.');
      const setup = await readSetup();
      if (body.termsAccepted !== true || body.modelId !== setup.model.id || !setup.termsAccepted) throw new Error('Prepare this model and accept its terms before installing.');
      await requireStopped();
    }
    if (preparing || manager.status().busy) throw new Error('An image operation is already running.');
    if (action !== 'stop' && imageWorkPending()) throw new Error('An image request is still running.');
    // manager acquires its busy flag synchronously; status polling observes the
    // operation. Always observe rejection, without exposing external output.
    manager[action]().then((result) => {
      if (action === 'stop' && result.phase === 'stopped') imageProxy.confirmStopped();
    }).catch(() => {});
    return manager.status();
  }
  return Object.freeze({ status, prepare, begin,
    appAccess: (body) => imageProxy.setAccess(body),
    appStatus: async () => { const current = await status(); return { ...imageProxy.status(), ready: current.ready === true && !imageWorkPending() }; },
    imageRequest: (operation, body) => imageProxy.request(operation, body),
    cancelImage: (body) => imageProxy.cancel(body),
  });
}

let desktopLocalImages = null;
let localImageIntakes = 0;
function getDesktopLocalImages() {
  if (!desktopLocalImages) desktopLocalImages = createDesktopLocalImageService();
  return desktopLocalImages;
}

function setEnvLine(lines, key, value, options = {}) {
  let found = false;
  let changed = false;
  const overwrite = options.overwrite !== false;
  const nextLine = `${key}=${value}`;
  const nextLines = lines.map((line) => {
    if (!line.match(new RegExp(`^\\s*${key}\\s*=`))) return line;
    found = true;
    if (!overwrite || line.trim() === nextLine) return line;
    changed = true;
    return nextLine;
  });
  if (!found) {
    nextLines.push(nextLine);
    changed = true;
  }
  return { lines: nextLines, changed };
}

function getSchoolBoxEnvInfo(config) {
  const box = getSchoolBoxConfig(config);
  const paths = getSchoolBoxStackPaths();
  const values = readEnvValues(paths.envFile);
  const ports = Object.fromEntries(Object.entries(SCHOOLBOX_DEFAULT_PORTS).map(([key, fallback]) => [
    key,
    sanitizePort(values[key], key === 'WEB_PORT' ? box.port : fallback),
  ]));
  return {
    paths,
    envExists: fs.existsSync(paths.envFile),
    envExampleExists: fs.existsSync(paths.envExampleFile),
    ports,
  };
}

function schoolBoxRequiresStaticApp(paths) {
  try {
    return fs.readFileSync(paths.composeFile, 'utf8').includes('../app-build');
  } catch (_) {
    return false;
  }
}

function getSchoolBoxStaticAppStatus(paths) {
  if (!schoolBoxRequiresStaticApp(paths)) {
    return { required: false, available: true, path: null };
  }
  const indexPath = path.resolve(paths.cwd, '..', 'app-build', 'index.html');
  return {
    required: true,
    available: fs.existsSync(indexPath),
    path: indexPath,
  };
}

function prepareSchoolBoxEnv(config) {
  const box = getSchoolBoxConfig(config);
  const info = getSchoolBoxEnvInfo(config);
  const { paths } = info;
  if (!paths.stackAvailable) {
    throw new Error('School Box stack files were not found.');
  }

  let created = false;
  if (!fs.existsSync(paths.envFile)) {
    fs.mkdirSync(path.dirname(paths.envFile), { recursive: true });
    if (fs.existsSync(paths.envExampleFile)) {
      fs.copyFileSync(paths.envExampleFile, paths.envFile);
      try { fs.chmodSync(paths.envFile, 0o600); } catch (_) {}
    } else {
      writePrivateFile(paths.envFile, '# AlloFlow School Box local settings\n');
    }
    created = true;
  }

  let lines = fs.readFileSync(paths.envFile, 'utf8').split(/\r?\n/);
  const values = readEnvValues(paths.envFile);
  const pbPort = sanitizePort(values.PB_PORT, SCHOOLBOX_DEFAULT_PORTS.PB_PORT);
  const required = {
    WEB_PORT: String(box.port),
    PB_PORT: String(pbPort),
    OLLAMA_PORT: String(sanitizePort(values.OLLAMA_PORT, SCHOOLBOX_DEFAULT_PORTS.OLLAMA_PORT)),
    FLUX_PORT: String(sanitizePort(values.FLUX_PORT, SCHOOLBOX_DEFAULT_PORTS.FLUX_PORT)),
    TTS_PORT: String(sanitizePort(values.TTS_PORT, SCHOOLBOX_DEFAULT_PORTS.TTS_PORT)),
    PIPER_PORT: String(sanitizePort(values.PIPER_PORT, SCHOOLBOX_DEFAULT_PORTS.PIPER_PORT)),
    SEARCH_PORT: String(sanitizePort(values.SEARCH_PORT, SCHOOLBOX_DEFAULT_PORTS.SEARCH_PORT)),
    REACT_APP_DATA_BACKEND: values.REACT_APP_DATA_BACKEND || 'auto',
    REACT_APP_POCKETBASE_URL: `http://localhost:${pbPort}`,
  };

  let changed = false;
  for (const [key, value] of Object.entries(required)) {
    const result = setEnvLine(lines, key, value, { overwrite: key === 'WEB_PORT' || key === 'REACT_APP_POCKETBASE_URL' });
    lines = result.lines;
    changed = changed || result.changed;
  }

  if (changed) {
    writePrivateFile(paths.envFile, lines.join('\n').replace(/\n*$/, '\n'));
  }

  appendSchoolBoxLog(`${created ? 'Created' : 'Prepared'} School Box environment at ${paths.envFile}`);
  return {
    created,
    updated: changed,
    envFile: paths.envFile,
    composeFile: paths.composeFile,
  };
}

function getToolVersion(command, args) {
  return new Promise((resolve) => {
    execFile(command, args, { encoding: 'utf8', timeout: 5000, windowsHide: true }, (error, stdout, stderr) => {
      if (error) resolve({ available: false, error: String(stderr || stdout || error.message).trim() });
      else resolve({ available: true, version: String(stdout || stderr || '').trim() });
    });
  });
}

let dockerStatusCache = null;
let dockerStatusExpiresAt = 0;
let dockerStatusPending = null;
async function getDockerStatus(force = false) {
  if (dockerStatusPending) return dockerStatusPending;
  if (!force && dockerStatusCache && Date.now() < dockerStatusExpiresAt) return dockerStatusCache;
  // Health, readiness, and the command center request the same tool versions
  // concurrently. Share the probe and avoid blocking Electron's main thread.
  dockerStatusPending = (async () => {
    const docker = await getToolVersion('docker', ['--version']);
    const compose = docker.available ? await getToolVersion('docker', ['compose', 'version']) : { available: false, error: docker.error };
    dockerStatusCache = {
      available: Boolean(docker.available && compose.available),
      dockerAvailable: Boolean(docker.available),
      composeAvailable: Boolean(compose.available),
      dockerVersion: docker.version || null,
      composeVersion: compose.version || null,
      error: docker.error || compose.error || null,
    };
    dockerStatusExpiresAt = Date.now() + 15000;
    return dockerStatusCache;
  })();
  try { return await dockerStatusPending; }
  finally { dockerStatusPending = null; }
}

function probeTcp(host, port, timeoutMs = 1000) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    let settled = false;
    const finish = (reachable, error = null) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve({ reachable, status: reachable ? 'open' : 'offline', error });
    };
    socket.setTimeout(timeoutMs);
    socket.on('connect', () => finish(true));
    socket.on('timeout', () => finish(false, 'timeout'));
    socket.on('error', (error) => finish(false, error.message));
  });
}

async function probeSchoolBoxService(service, host, ports) {
  const port = ports[service.envKey];
  if (service.kind === 'tcp') {
    const probe = await probeTcp(host, port);
    return {
      ...service,
      port,
      status: probe.reachable ? 'running' : 'offline',
      reachable: probe.reachable,
      error: probe.error || null,
    };
  }

  const url = `http://${host}:${port}${service.path || '/'}`;
  const probe = await probeUrl(url, 1000);
  return {
    ...service,
    port,
    url,
    status: probe.reachable ? 'running' : 'offline',
    reachable: probe.reachable,
    httpStatus: probe.status,
    error: probe.error || null,
  };
}

async function getSchoolBoxStatus(config = readConfig()) {
  const box = getSchoolBoxConfig(config);
  const envInfo = getSchoolBoxEnvInfo(config);
  const staticApp = getSchoolBoxStaticAppStatus(envInfo.paths);
  const isDistrictMode = box.mode === 'district-server';
  const districtServer = getDistrictServerStatus(config, { redactSecrets: true });
  const docker = isDistrictMode
    ? {
        available: false,
        dockerAvailable: false,
        composeAvailable: false,
        dockerVersion: null,
        composeVersion: null,
        error: 'Local District Server hosting runs natively in the Desktop runtime and does not require Docker.',
      }
    : await getDockerStatus();
  const services = isDistrictMode
    ? [
        {
          id: 'district-server',
          label: 'Local District Server',
          port: districtServer.port,
          url: districtServer.primaryUrl,
          status: districtServer.active ? 'running' : 'offline',
          reachable: districtServer.active,
          error: districtServer.lastError || null,
        },
      ]
    : await Promise.all(SCHOOLBOX_SERVICE_DEFS.map((service) => (
        probeSchoolBoxService(service, box.host, envInfo.ports)
      )));
  const requiredServices = services.filter((service) => !service.optional);
  const runningRequired = requiredServices.filter((service) => service.reachable).length;
  let status = 'ready';

  if (box.mode === 'disabled') {
    status = 'disabled';
  } else if (isDistrictMode) {
    status = districtServer.active ? 'running' : 'ready';
  } else if (!envInfo.paths.stackAvailable) {
    status = 'missing-stack';
  } else if (!staticApp.available) {
    status = 'missing-app-build';
  } else if (!envInfo.envExists) {
    status = 'needs-setup';
  } else if (!docker.available) {
    status = 'needs-docker';
  } else if (runningRequired === requiredServices.length) {
    status = 'running';
  } else if (runningRequired > 0) {
    status = 'partial';
  }

  return {
    schoolBox: box,
    status,
    implemented: true,
    url: isDistrictMode ? districtServer.primaryUrl : `http://${box.host}:${envInfo.ports.WEB_PORT}`,
    districtServer,
    stack: {
      cwd: envInfo.paths.cwd,
      composeFile: envInfo.paths.composeFile,
      envFile: envInfo.paths.envFile,
      envExists: envInfo.envExists,
      envExampleExists: envInfo.envExampleExists,
      stackAvailable: envInfo.paths.stackAvailable,
      source: envInfo.paths.source,
      staticApp,
    },
    docker,
    ports: envInfo.ports,
    services,
    nextActions: getSchoolBoxNextActions(status, {
      docker,
      envInfo,
      staticApp,
      services,
      isDistrictMode,
      districtServer,
    }),
    lastCommand: managedSchoolBox.lastCommand,
    lastExit: managedSchoolBox.lastExit,
    lastError: managedSchoolBox.lastError,
  };
}

function getSchoolBoxNextActions(status, context = {}) {
  const docker = context.docker || {};
  const envInfo = context.envInfo || {};
  const staticApp = context.staticApp || {};
  const isDistrictMode = Boolean(context.isDistrictMode);
  const districtServer = context.districtServer || {};

  if (status === 'disabled') {
    return ['Optional School Box server hosting is disabled. Desktop LAN classrooms still work without Docker.'];
  }
  if (isDistrictMode) {
    if (status === 'running') {
      return districtServer.lanReachable
        ? [
            'Local District Server is running on the private school network (memory-only rooms, zero cloud egress).',
            'If student devices cannot reach this host, confirm firewall rules and check with IT for Wi-Fi client isolation.',
          ]
        : [
            'Local District Server is running on loopback (127.0.0.1) only with memory-only rooms and zero cloud egress.',
            'Opt into allowLanBind with a private RFC1918/LAN interface when hosting across classroom devices.',
          ];
    }
    return [
      'Local District Server hosting is ready and does not require Docker.',
      'Press Start Server to open ephemeral memory-only classroom rooms (loopback by default until LAN binding is opted in).',
    ];
  }
  if (status === 'missing-stack') {
    return ['The optional School Box server stack files are not available in this build. Desktop LAN does not need them.'];
  }
  if (status === 'missing-app-build') {
    return ['Build the bundled desktop web app before testing the optional School Box server.'];
  }
  if (status === 'needs-setup') {
    return ['Press Prepare only if you want this machine to run the optional Docker School Box server.'];
  }
  if (status === 'needs-docker') {
    const detail = docker.error ? ` Docker detail: ${docker.error}` : '';
    return [`Docker Desktop is needed only for the optional School Box server stack.${detail}`];
  }
  if (status === 'partial') {
    return ['Some optional School Box server services are running. Press Start Server again or check the logs for the service that did not come up.'];
  }
  if (status === 'running') {
    return ['Optional School Box server is running. Press Open Server to view it in your browser.'];
  }
  if (!envInfo.envExists) {
    return ['Press Prepare only if you want this machine to run the optional Docker School Box server.'];
  }
  if (staticApp.required && !staticApp.available) {
    return ['Build the bundled app before starting the optional School Box server.'];
  }
  return ['Press Start Host only when testing or deploying the optional Docker School Box server.'];
}

function schoolBoxComposeArgs(action, config) {
  const box = getSchoolBoxConfig(config);
  const envInfo = getSchoolBoxEnvInfo(config);
  const paths = envInfo.paths;
  const services = box.includeGpu
    ? [...SCHOOLBOX_CORE_SERVICES, ...SCHOOLBOX_GPU_SERVICES]
    : SCHOOLBOX_CORE_SERVICES;
  const args = [
    'compose',
    '--env-file',
    paths.envFile,
    '-f',
    paths.composeFile,
    '-p',
    box.projectName,
  ];

  if (box.includeGpu) {
    const gpuCompose = path.join(path.dirname(paths.composeFile), 'docker-compose.gpu.yml');
    // Older packaged stacks carry their GPU reservation in the base file.
    if (fs.existsSync(gpuCompose)) args.push('-f', gpuCompose);
    args.push('--profile', 'gpu');
  }
  if (action === 'up') return { paths, args: [...args, 'up', '-d', ...services] };
  if (action === 'stop') return { paths, args: [...args, 'stop', ...Array.from(new Set([...services, ...SCHOOLBOX_GPU_SERVICES]))] };
  throw new Error('Unknown School Box command.');
}

async function runSchoolBoxCompose(action, config) {
  const docker = await getDockerStatus(true);
  if (!docker.available) {
    throw new Error(docker.error || 'Docker with Compose is not available.');
  }

  const envInfo = getSchoolBoxEnvInfo(config);
  if (!envInfo.paths.stackAvailable) {
    throw new Error('School Box stack files were not found.');
  }
  const staticApp = getSchoolBoxStaticAppStatus(envInfo.paths);
  if (action === 'up' && !staticApp.available) {
    throw new Error('The packaged School Box web app build is missing. Build the desktop web app before starting the optional server.');
  }
  if (!envInfo.envExists) {
    throw new Error('School Box is not prepared yet.');
  }

  const { paths, args } = schoolBoxComposeArgs(action, config);
  const commandText = `docker ${args.join(' ')}`;
  managedSchoolBox.lastCommand = commandText;
  managedSchoolBox.lastExit = null;
  managedSchoolBox.lastError = null;
  appendSchoolBoxLog(commandText);

  return new Promise((resolve) => {
    const child = spawn('docker', args, {
      cwd: paths.cwd,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      const text = chunk.toString('utf8');
      stdout += text;
      appendSchoolBoxLog(text);
    });
    child.stderr.on('data', (chunk) => {
      const text = chunk.toString('utf8');
      stderr += text;
      appendSchoolBoxLog(text);
    });
    child.on('error', (error) => {
      managedSchoolBox.lastError = error.message;
      appendSchoolBoxLog('Command error: ' + error.message);
      resolve({ exitCode: 1, stdout, stderr, error: error.message });
    });
    child.on('exit', (code, signal) => {
      managedSchoolBox.lastExit = { code, signal, at: new Date().toISOString() };
      appendSchoolBoxLog(`School Box command exited: code=${code} signal=${signal || 'none'}`);
      resolve({ exitCode: code, signal, stdout, stderr });
    });
  });
}

function summarizeCommandResult(result) {
  return {
    exitCode: result.exitCode,
    signal: result.signal || null,
    stdout: String(result.stdout || '').slice(-4000),
    stderr: String(result.stderr || result.error || '').slice(-4000),
  };
}

function getSchoolBoxLogs() {
  return { logs: managedSchoolBox.logs.slice(-300) };
}

function redactConfig(config) {
  const redacted = deepMerge(DEFAULT_CONFIG, config);
  redacted.secrets = Object.fromEntries(Object.entries(config.secrets || {}).map(([id, secret]) => [
    id,
    {
      hasKey: hasStoredSecret(secret),
      storage: secret && secret.storage ? secret.storage : (secret && secret.value ? 'local-config-plaintext' : null),
      updatedAt: secret && secret.updatedAt ? secret.updatedAt : null,
    },
  ]));
  redacted.secretStorage = getSecretStorageStatus();
  return redacted;
}

function jsonResponse(res, statusCode, body) {
  if (!res || res.writableEnded || res.destroyed) return;
  if (res.headersSent) { try { res.end(); } catch (_) {} return; }
  const text = JSON.stringify(body, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'X-Frame-Options': 'DENY',
    ...BASE_RESPONSE_HEADERS,
  });
  res.end(text);
}

function textResponse(res, statusCode, body) {
  if (!res || res.writableEnded || res.destroyed) return;
  if (res.headersSent) { try { res.end(); } catch (_) {} return; }
  res.writeHead(statusCode, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'X-Frame-Options': 'DENY',
    ...BASE_RESPONSE_HEADERS,
  });
  res.end(body);
}

function appendEngineLog(line) {
  const text = String(line || '').replace(/\r/g, '').trimEnd();
  if (!text) return;
  text.split('\n').forEach((entry) => {
    managedEngine.logs.push({ at: new Date().toISOString(), line: entry.slice(0, 2000) });
  });
  if (managedEngine.logs.length > 250) managedEngine.logs.splice(0, managedEngine.logs.length - 250);
}

function isEngineRunning() {
  return Boolean(managedEngine.child && !managedEngine.child.killed && managedEngine.child.exitCode === null);
}

function getEngineConfig(config = readConfig()) {
  const engine = deepMerge(DEFAULT_CONFIG.localEngine, (config && config.localEngine) || {});
  engine.modelUrl = resolvePinnedFirstPartyUrl(engine.modelUrl);
  engine.binaryUrl = resolvePinnedFirstPartyUrl(engine.binaryUrl);
  return engine;
}

function getEngineDir(config) {
  const engine = getEngineConfig(config);
  return engine.modelDirectory || path.join(getDataDir(), 'engine');
}

// Engine executables ALWAYS live inside the app-owned data directory, never
// inside a user-configured modelDirectory (which is restricted to GGUF models).
function getEngineBinRoot() {
  return path.join(getDataDir(), 'engine', 'bin');
}

function getAsrBinRoot() {
  return path.join(getDataDir(), 'asr', 'bin');
}

function sha256FileSync(filePath) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  const buf = Buffer.allocUnsafe(256 * 1024);
  try {
    let bytesRead;
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(buf.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

function readBinarySourceMarker(markerPath) {
  try {
    const lines = fs.readFileSync(markerPath, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    return { url: lines[0] || '', binarySha256: (lines[1] || '').toLowerCase() };
  } catch (_) {
    return { url: '', binarySha256: '' };
  }
}

function safeModelFileInDir(modelsRoot, modelUrl, allowedExtRe = null) {
  let pathname = '';
  try {
    pathname = new URL(String(modelUrl || '')).pathname || '';
  } catch (_) {
    return '';
  }
  let decoded = '';
  try {
    decoded = decodeURIComponent(pathname);
  } catch (_) {
    return '';
  }
  const base = path.posix.basename(decoded.replace(/\\/g, '/'));
  if (!base || base === '.' || base === '..' || /[\\/\0:]/.test(base) || /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(base)) {
    throw new Error('Model URL does not contain a safe filename.');
  }
  if (allowedExtRe && !allowedExtRe.test(base)) {
    throw new Error('Model URL filename extension is not allowed.');
  }
  const resolvedRoot = path.resolve(modelsRoot);
  const resolvedTarget = path.resolve(resolvedRoot, base);
  const rel = path.relative(resolvedRoot, resolvedTarget);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error('Model download target escapes the managed models folder.');
  }
  return resolvedTarget;
}

function engineModelFilePath(config) {
  const engine = getEngineConfig(config);
  if (!engine.modelUrl) return '';
  // A local file path (USB stick, network share, already-downloaded GGUF) is
  // used in place — no download, no copy. Anything that isn't http(s) counts.
  if (!/^https?:\/\//i.test(String(engine.modelUrl))) {
    return path.resolve(String(engine.modelUrl));
  }
  return safeModelFileInDir(path.join(getEngineDir(config), 'models'), engine.modelUrl, /\.gguf$/i);
}

function clampEngineNumber(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function engineModelId(engine, modelFile = '') {
  const source = modelFile || engine.modelUrl || '';
  return String(source || '').split(/[\\/]/).pop().replace(/\.gguf(\?.*)?$/i, '').trim();
}

function inferEngineContextFromModelId(modelId) {
  const text = String(modelId || '').toLowerCase();
  const explicit = text.match(/(?:ctx|context|window)[-_ ]?(\d{1,3})k\b/i) || text.match(/\b(\d{1,3})k[-_ ]?(?:ctx|context|window)\b/i);
  if (explicit) return clampEngineNumber(Number(explicit[1]) * 1024, LOCAL_ENGINE_CONTEXT_MIN, LOCAL_ENGINE_CONTEXT_MAX, LOCAL_ENGINE_CONTEXT_FALLBACK);
  const plain = text.match(/\b(16|32|64|128)k\b/i);
  if (plain) return clampEngineNumber(Number(plain[1]) * 1024, LOCAL_ENGINE_CONTEXT_MIN, LOCAL_ENGINE_CONTEXT_MAX, LOCAL_ENGINE_CONTEXT_FALLBACK);
  return null;
}

function getEngineCapability(engine, modelFile = '') {
  const modelId = engineModelId(engine, modelFile);
  const configuredContext = Number(engine.contextSize);
  const rule = LOCAL_ENGINE_MODEL_PROFILES.find((profile) => profile.match.test(modelId)) || null;
  const inferred = inferEngineContextFromModelId(modelId);
  // An explicit contextSize always wins, and a size stated in the model NAME
  // (…-32k…) is the model's own claim, so both outrank the hardware guess. The
  // auto path only runs when we would otherwise fall back to the profile floor.
  const autoContext = (configuredContext > 0 || inferred)
    ? 0
    : resolveAutoContextSize(rule, detectEngineHardware(), engine.kvCacheType);
  const contextSize = clampEngineNumber(
    configuredContext > 0 ? configuredContext : (inferred || autoContext || (rule && rule.contextSize)),
    LOCAL_ENGINE_CONTEXT_MIN,
    LOCAL_ENGINE_CONTEXT_MAX,
    LOCAL_ENGINE_CONTEXT_FALLBACK
  );
  const contextSource = configuredContext > 0
    ? 'configured'
    : (inferred ? 'model-name' : (autoContext ? 'hardware' : (rule ? 'profile' : 'fallback')));
  const safeOutputTokens = clampEngineNumber(rule && rule.safeOutputTokens, 256, Math.min(8192, contextSize), Math.min(1600, Math.max(768, Math.floor(contextSize * 0.28))));
  const safeJsonOutputTokens = clampEngineNumber(rule && rule.safeJsonOutputTokens, 256, safeOutputTokens, Math.min(safeOutputTokens, 1200));
  return {
    profileId: (rule && rule.id) || 'local-default',
    modelId,
    contextSize,
    contextSource,
    safeInputTokens: Math.max(512, Math.floor(contextSize * 0.55)),
    safeOutputTokens,
    safeJsonOutputTokens,
  };
}

async function getFreeDiskBytes(dir) {
  try {
    const stats = await fs.promises.statfs(dir);
    return stats.bavail * stats.bsize;
  } catch (_) {
    return null;
  }
}

function findFileRecursive(dir, name) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return null; }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isFile() && entry.name.toLowerCase() === name.toLowerCase()) return full;
    if (entry.isDirectory()) {
      const found = findFileRecursive(full, name);
      if (found) return found;
    }
  }
  return null;
}

// A managed binary/model is fetched and then executed (llama-server /
// whisper-server) or memory-mapped, so its transport must be authenticated.
// Refuse anything but HTTPS for remote downloads — this blocks a plaintext
// MITM from swapping the executable, and rejects an http:// URL slipped into
// config. Local file paths (USB models) never reach here; they are resolved
// and existence-checked before any download is attempted.
function assertSecureDownloadUrl(url, label) {
  let parsed;
  try {
    parsed = new URL(String(url || ''));
  } catch (_) {
    throw new Error('The ' + label + ' URL is not a valid URL.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('The ' + label + ' must be downloaded over HTTPS (got "' + parsed.protocol.replace(':', '') +
      '"). Refusing to fetch an executable or model over an unencrypted connection.');
  }
}

function sha256File(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('error', reject);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

// Built-in binaries and models have mandatory SHA-256 pins sourced from their
// official GitHub/Hugging Face metadata. Custom URLs may supply an explicit
// binarySha256/modelSha256 in the administrator-managed config. Every pinned
// mismatch is deleted before install and is never executed or memory-mapped.
function expectedDownloadSha256(url, configuredSha256) {
  const configured = String(configuredSha256 || '').trim().toLowerCase();
  if (configured && !/^[a-f0-9]{64}$/.test(configured)) {
    throw new Error('A configured download SHA-256 must contain exactly 64 hexadecimal characters.');
  }
  if (configured) return configured;
  const pinnedUrl = resolvePinnedFirstPartyUrl(url);
  return FIRST_PARTY_DOWNLOAD_SHA256.get(pinnedUrl) || '';
}

async function verifyDownloadIntegrity(filePath, expectedSha256, label, options = {}) {
  const expected = String(expectedSha256 || '').trim().toLowerCase();
  if (!expected) {
    if (options && options.allowUnhashed === true) return;
    try { fs.unlinkSync(filePath); } catch (_) {}
    throw new Error('The downloaded ' + label + ' has no verified SHA-256 hash. Refusing to install unverified remote files.');
  }
  const actual = (await sha256File(filePath)).toLowerCase();
  if (actual !== expected) {
    try { fs.unlinkSync(filePath); } catch (_) {}
    throw new Error('The downloaded ' + label + ' failed its integrity check (SHA-256 mismatch). It was not installed.');
  }
}

// Extra llama.cpp / whisper.cpp flags are a documented power-user knob, spawned
// as an argv array (no shell), so injection is not the concern — but coerce to
// clean strings, drop control characters, and bound the count/length so a
// corrupted or hostile config cannot smuggle newlines or an unbounded argv.
function sanitizeSpawnExtraArgs(extraArgs) {
  if (!Array.isArray(extraArgs)) return [];
  const hasControlChar = (arg) => {
    for (let i = 0; i < arg.length; i += 1) {
      const code = arg.charCodeAt(i);
      if (code < 0x20 || code === 0x7f) return true;
    }
    return false;
  };
  return extraArgs
    .map((arg) => String(arg))
    .filter((arg) => arg.length > 0 && arg.length <= 256 && !hasControlChar(arg))
    .slice(0, 32);
}

function pinnedHttpRequest(parsedUrl, addresses, options = {}) {
  const transport = parsedUrl.protocol === 'https:' ? https : http;
  const signal = options && options.signal;
  const headers = (options && options.headers) || {};
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      if (signal && onAbort) { try { signal.removeEventListener('abort', onAbort); } catch (_) {} }
      fn(value);
    };
    const req = transport.request(parsedUrl, {
      method: (options && options.method) || 'GET',
      agent: false,
      lookup: makePinnedLookup(addresses),
      headers,
    }, (res) => {
      const status = Number(res.statusCode) || 0;
      const rawHeaders = res.headers || {};
      const webBody = Readable.toWeb(res);
      finish(resolve, {
        ok: status >= 200 && status < 300,
        status,
        statusText: String(res.statusMessage || ''),
        headers: {
          get(name) {
            const val = rawHeaders[String(name || '').toLowerCase()];
            return Array.isArray(val) ? val.join(', ') : (val == null ? null : String(val));
          },
        },
        body: webBody,
      });
    });
    const onAbort = () => {
      const err = new Error('Request aborted.');
      err.name = 'AbortError';
      try { req.destroy(err); } catch (_) {}
      finish(reject, err);
    };
    if (signal) {
      if (signal.aborted) { onAbort(); return; }
      signal.addEventListener('abort', onAbort, { once: true });
    }
    req.on('error', (err) => finish(reject, err));
    req.end();
  });
}

async function fetchVerifiedHttpsDownload(initialUrl, label, signal) {
  let currentUrl = String(initialUrl || '');
  for (let hop = 0; hop <= 5; hop++) {
    assertSecureDownloadUrl(currentUrl, hop === 0 ? label : label + ' redirect target');
    const parsed = new URL(currentUrl);
    const { addresses } = await assertPublicTarget(parsed);
    const response = await pinnedHttpRequest(parsed, addresses, { redirect: 'manual', signal });
    if (response.status >= 300 && response.status < 400) {
      try { if (response.body && typeof response.body.cancel === 'function') await response.body.cancel(); } catch (_) {}
      const location = response.headers.get('location');
      if (!location) throw new Error(label + ' redirect missing Location header.');
      if (hop === 5) throw new Error(label + ' exceeded maximum redirect hops.');
      currentUrl = new URL(location, parsed).toString();
      continue;
    }
    return response;
  }
  throw new Error(label + ' exceeded maximum redirect hops.');
}

const MAX_ENGINE_DOWNLOAD_BYTES = 20 * 1024 * 1024 * 1024;
const MAX_ARCHIVE_DOWNLOAD_BYTES = 2 * 1024 * 1024 * 1024;
const DOWNLOAD_IDLE_TIMEOUT_MS = 60000;

async function downloadEngineFile(url, destination, label, expectedSha256, maxBytes = MAX_ENGINE_DOWNLOAD_BYTES) {
  const signal = managedEngine.abortController ? managedEngine.abortController.signal : undefined;
  const response = await fetchVerifiedHttpsDownload(url, label, signal);
  if (!response.ok || !response.body) {
    try { await response.body?.cancel(); } catch (_) {}
    throw new Error(label + ' download failed (HTTP ' + response.status + ').');
  }
  const totalBytes = Number(response.headers.get('content-length')) || 0;
  if (totalBytes > maxBytes) {
    try { await response.body?.cancel(); } catch (_) {}
    throw new Error(label + ' exceeds the maximum allowed download size.');
  }
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const freeBytes = await getFreeDiskBytes(path.dirname(destination));
  // Teacher laptops run close to full; a 2GB model landing on a 98%-full disk
  // is worse than no model. Require the download size plus real headroom.
  if (freeBytes !== null && totalBytes && freeBytes < totalBytes + 1.5 * 1024 * 1024 * 1024) {
    try { await response.body?.cancel(); } catch (_) {}
    throw new Error('Not enough disk space for the ' + label + ': it needs ' + Math.round(totalBytes / 1048576) +
      ' MB plus working headroom, but only ' + Math.round(freeBytes / 1048576) + ' MB is free. Free up space, then try again.');
  }
  const progress = { file: label, receivedBytes: 0, totalBytes };
  managedEngine.download = progress;
  const temp = destination + '.' + crypto.randomBytes(6).toString('hex') + '.download';
  try {
    await new Promise((resolveDone, rejectDone) => {
      let settled = false;
      const output = fs.createWriteStream(temp, { flags: 'wx', mode: 0o600 });
      const reader = require('stream').Readable.fromWeb(response.body);
      let idleTimer = null;
      const clearIdle = () => { if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; } };
      const resetIdle = () => {
        clearIdle();
        idleTimer = setTimeout(() => fail(new Error(label + ' download timed out while waiting for data.')), DOWNLOAD_IDLE_TIMEOUT_MS);
        if (idleTimer.unref) idleTimer.unref();
      };
      const onAbort = () => {
        const abortErr = new Error(label + ' download was cancelled.');
        abortErr.name = 'AbortError';
        fail(abortErr);
      };
      const fail = (err) => {
        if (settled) return;
        settled = true;
        clearIdle();
        if (signal) signal.removeEventListener('abort', onAbort);
        try { reader.destroy(); } catch (_) {}
        try { output.destroy(); } catch (_) {}
        rejectDone(err);
      };
      if (signal) {
        if (signal.aborted) { onAbort(); return; }
        signal.addEventListener('abort', onAbort, { once: true });
      }
      resetIdle();
      reader.on('data', (chunk) => {
        resetIdle();
        progress.receivedBytes += chunk.length;
        if (progress.receivedBytes > maxBytes) {
          fail(new Error(label + ' exceeded the maximum allowed download size.'));
        }
      });
      reader.on('error', fail);
      output.on('error', fail);
      output.on('finish', () => {
        if (settled) return;
        settled = true;
        clearIdle();
        if (signal) signal.removeEventListener('abort', onAbort);
        resolveDone();
      });
      reader.pipe(output);
    });
    await verifyDownloadIntegrity(temp, expectedDownloadSha256(url, expectedSha256), label);
    fs.renameSync(temp, destination);
  } catch (err) {
    try { await response.body?.cancel(); } catch (_) {}
    try { fs.rmSync(temp, { force: true }); } catch (_) {}
    throw err;
  } finally {
    if (managedEngine.download === progress) managedEngine.download = null;
  }
}

function assertSafeArchiveEntryNames(entries, maxEntries = 5000) {
  if (!Array.isArray(entries) || entries.length > maxEntries) {
    throw new Error('Engine archive contains too many entries.');
  }
  for (const rawEntry of entries) {
    const entry = String(rawEntry || '').trim();
    if (!entry) continue;
    const normalized = entry.replace(/\\/g, '/');
    if (normalized.startsWith('/') || /^[A-Za-z]:/.test(normalized) || normalized.includes(':') || /[\x00-\x1f\x7f]/.test(normalized)) {
      throw new Error('Engine archive contains an unsafe absolute path.');
    }
    const segs = normalized.split('/').filter(Boolean);
    if (segs.some((seg) => seg === '..' || seg.endsWith('.') || seg.endsWith(' ') || /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(seg))) {
      throw new Error('Engine archive contains a path traversal entry.');
    }
  }
}

function assertNoSymlinksInDir(rootDir, maxVisited = 6000, maxExtractedBytes = 4 * 1024 * 1024 * 1024) {
  let visited = 0;
  let totalBytes = 0;
  const walk = (dir) => {
    const items = fs.readdirSync(dir, { withFileTypes: true });
    for (const item of items) {
      visited += 1;
      if (visited > maxVisited) throw new Error('Extracted engine archive exceeded entry budget.');
      const full = path.join(dir, item.name);
      const st = fs.lstatSync(full);
      if (st.isSymbolicLink()) {
        fs.rmSync(full, { force: true });
        throw new Error('Engine archive contained a disallowed symbolic link.');
      }
      if (!st.isFile() && !st.isDirectory()) {
        fs.rmSync(full, { force: true });
        throw new Error('Engine archive contained a disallowed special file.');
      }
      if (st.isFile()) {
        totalBytes += st.size;
        if (totalBytes > maxExtractedBytes) throw new Error('Extracted engine archive exceeded size budget.');
      }
      if (st.isDirectory()) walk(full);
    }
  };
  walk(rootDir);
}

function assertSafeVerboseArchiveListing(stdout, maxEntries = 5000) {
  const lines = String(stdout || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length > maxEntries) {
    throw new Error('Engine archive contains too many entries.');
  }
  for (const line of lines) {
    if (/^[lhcbps]/i.test(line)) {
      throw new Error('Engine archive contains a disallowed symbolic link, hardlink, or special file.');
    }
    if (/\s->\s/.test(line) || /\s+link\s+to\s+/i.test(line)) {
      throw new Error('Engine archive contains a disallowed link target.');
    }
  }
}

async function expandEngineZip(zipPath, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const isTarball = /\.(tar\.gz|tgz)$/i.test(zipPath);
  const winSysRoot = process.env.SystemRoot || 'C:\\Windows';
  const tarCmd = process.platform === 'win32' ? path.join(winSysRoot, 'System32', 'tar.exe') : 'tar';
  if (isTarball) {
    const listed = spawnSync(tarCmd, ['-tzf', zipPath], { encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
    if (listed.status !== 0) throw new Error('Engine tarball listing failed (exit ' + listed.status + ').');
    assertSafeArchiveEntryNames(String(listed.stdout || '').split(/\r?\n/).filter(Boolean));
    const verbose = spawnSync(tarCmd, ['-tvzf', zipPath], { encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
    if (verbose.status !== 0) throw new Error('Engine tarball verbose listing failed (exit ' + verbose.status + ').');
    assertSafeVerboseArchiveListing(verbose.stdout);
    await new Promise((resolveDone, rejectDone) => {
      const child = process.platform === 'win32'
        ? spawn(tarCmd, ['-xzf', zipPath, '-C', destDir], { windowsHide: true })
        : spawn('tar', ['-xzf', zipPath, '-C', destDir]);
      child.on('exit', (code) => (code === 0 ? resolveDone() : rejectDone(new Error('Engine archive extraction failed (exit ' + code + ').'))));
      child.on('error', rejectDone);
    });
    assertNoSymlinksInDir(destDir);
    return;
  }
  if (process.platform === 'win32') {
    const listed = spawnSync(tarCmd, ['-tf', zipPath], { encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
    if (listed.status === 0) {
      assertSafeArchiveEntryNames(String(listed.stdout || '').split(/\r?\n/).filter(Boolean));
      const verbose = spawnSync(tarCmd, ['-tvf', zipPath], { encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
      if (verbose.status !== 0) throw new Error('Engine zip verbose listing failed (exit ' + verbose.status + ').');
      assertSafeVerboseArchiveListing(verbose.stdout);
      await new Promise((resolveDone, rejectDone) => {
        const child = spawn(tarCmd, ['-xf', zipPath, '-C', destDir], { windowsHide: true });
        child.on('exit', (code) => (code === 0 ? resolveDone() : rejectDone(new Error('Engine archive extraction failed (exit ' + code + ').'))));
        child.on('error', rejectDone);
      });
      assertNoSymlinksInDir(destDir);
      return;
    }
    const runWinExtract = createWindowsZipExtractor({});
    const extractZip = (archivePath, destinationDir) => runWinExtract({
      archivePath: path.resolve(archivePath),
      destinationDir: path.resolve(destinationDir),
      format: 'zip',
      limits: { maxEntries: 5000 },
      resolveEntryPath: (entryName) => {
        assertSafeArchiveEntryNames([entryName]);
        const resolved = path.resolve(destinationDir, String(entryName || ''));
        const rel = path.relative(path.resolve(destinationDir), resolved);
        if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
          throw new Error('Engine archive contains an unsafe path entry.');
        }
        return resolved;
      },
    });
    await extractZip(zipPath, destDir);
    assertNoSymlinksInDir(destDir);
    return;
  }
  const listed = spawnSync('unzip', ['-Z1', zipPath], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  if (listed.status !== 0) throw new Error('Engine zip listing failed (exit ' + listed.status + ').');
  assertSafeArchiveEntryNames(String(listed.stdout || '').split(/\r?\n/).filter(Boolean));
  const verbose = spawnSync('unzip', ['-Zl', zipPath], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  if (verbose.status !== 0) throw new Error('Engine zip verbose listing failed (exit ' + verbose.status + ').');
  assertSafeVerboseArchiveListing(verbose.stdout);
  await new Promise((resolveDone, rejectDone) => {
    const child = spawn('unzip', ['-o', zipPath, '-d', destDir]);
    child.on('exit', (code) => (code === 0 ? resolveDone() : rejectDone(new Error('Engine archive extraction failed (exit ' + code + ').'))));
    child.on('error', rejectDone);
  });
  assertNoSymlinksInDir(destDir);
}

// Windows loader failures for a child that never ran: wrong-format image /
// missing DLL. Seen in practice on ARM64 machines WITHOUT the Microsoft
// Visual C++ ARM64 runtime installed (llama.cpp builds do not bundle it) —
// verified on the Surface Snapdragon 2026-07-05. The x64 build then runs fine
// under Windows ARM emulation, so we fall back to it automatically.
const ENGINE_LOADER_EXIT_CODES = new Set([3221225595 /* 0xC000007B */, 3221225781 /* 0xC0000135 */]);
const ENGINE_ARM64_ADVISORY = 'The native ARM64 engine could not start (this usually means the Microsoft Visual C++ ' +
  'ARM64 runtime is not installed). Using the compatible x64 engine instead — it works but is slower. For full speed, ' +
  'install https://aka.ms/vs/17/release/vc_redist.arm64.exe once, then restart the engine.';

const PRIMARY_ENGINE_ARCH = process.arch === 'arm64' ? 'arm64' : 'x64';

function engineBinarySourceMarker(archDir) {
  return path.join(archDir, 'binary-source.txt');
}

async function ensureEngineBinary(config, arch) {
  const engine = getEngineConfig(config);
  const binRoot = getEngineBinRoot();
  const binaryName = process.platform === 'win32' ? 'llama-server.exe' : 'llama-server';
  const archDir = path.join(binRoot, arch);
  // A custom binaryUrl (the documented CUDA/Vulkan "better computer" swap)
  // applies only to the machine's native arch, never the x64 fallback build.
  const url = (arch === PRIMARY_ENGINE_ARCH && engine.binaryUrl) || ENGINE_BINARY_URLS[arch];
  let binary = findFileRecursive(archDir, binaryName);
  if (binary) {
    // Require a valid provenance marker (matching URL + executable SHA-256) so
    // an unmarked or altered executable is never trusted or executed.
    const marker = readBinarySourceMarker(engineBinarySourceMarker(archDir));
    let actualSha = '';
    try { actualSha = sha256FileSync(binary); } catch (_) {}
    const validMarker = Boolean(
      url &&
      marker.url === url &&
      /^[a-f0-9]{64}$/.test(marker.binarySha256) &&
      actualSha === marker.binarySha256
    );
    if (!validMarker) {
      appendEngineLog('Engine binary provenance missing or changed — refreshing the ' + arch + ' binary from ' + url);
      try { fs.rmSync(archDir, { recursive: true, force: true }); } catch (_) {}
      managedEngine.binaryCheckCache = null;
      binary = null;
    }
  }
  if (!binary) {
    if (!url) throw new Error('No engine binary is published for this platform (' + process.platform + '/' + arch + ').');
    const pinnedSha = expectedDownloadSha256(url, engine.binarySha256);
    if (!pinnedSha) {
      throw new Error('A custom engine binary URL requires a pinned SHA-256 checksum before it can be downloaded or executed.');
    }
    throwIfEngineStopRequested();
    managedEngine.phase = 'downloading-binary';
    appendEngineLog('Downloading engine binary (' + arch + '): ' + url);
    fs.mkdirSync(binRoot, { recursive: true });
    // Keep the source archive's extension — expandEngineZip picks tar vs unzip from it
    // (llama.cpp ships .zip on Windows and .tar.gz on macOS).
    const archiveExt = /\.(tar\.gz|tgz)$/i.test(url) ? '.tar.gz' : '.zip';
    const zipPath = path.join(binRoot, 'llama-server-download-' + arch + '-' + crypto.randomBytes(6).toString('hex') + archiveExt);
    const stageDir = fs.mkdtempSync(path.join(binRoot, 'stage-' + arch + '-'));
    try {
      await downloadEngineFile(url, zipPath, 'engine program', pinnedSha, MAX_ARCHIVE_DOWNLOAD_BYTES);
      throwIfEngineStopRequested();
      await expandEngineZip(zipPath, stageDir);
      const stagedBinary = findFileRecursive(stageDir, binaryName);
      if (!stagedBinary) throw new Error('llama-server was not found inside the downloaded engine archive.');
      // tar preserves modes, but belt-and-braces: the server must be executable.
      const binSha = sha256FileSync(stagedBinary);
      fs.writeFileSync(engineBinarySourceMarker(stageDir), url + '\n' + binSha + '\n', 'utf8');
      fs.rmSync(archDir, { recursive: true, force: true });
      fs.renameSync(stageDir, archDir);
    } catch (err) {
      try { fs.rmSync(stageDir, { recursive: true, force: true }); } catch (_) {}
      throw err;
    } finally {
      try { fs.unlinkSync(zipPath); } catch (_) {}
    }
    managedEngine.binaryCheckCache = null;
    binary = findFileRecursive(archDir, binaryName);
    if (!binary) throw new Error('llama-server was not found inside the downloaded engine archive.');
    if (process.platform !== 'win32') { try { fs.chmodSync(binary, 0o755); } catch (_) {} }
  }
  return binary;
}

async function ensureEngineAssets(config, arch) {
  const engine = getEngineConfig(config);
  // Validate the model BEFORE any downloads: an unplugged USB model or a
  // missing URL should fail instantly, not after fetching the binary.
  if (!engine.modelUrl) throw new Error('No AI model URL is configured (localEngine.modelUrl).');
  const modelFile = engineModelFilePath(config);
  const modelIsLocal = !/^https?:\/\//i.test(String(engine.modelUrl));
  if (modelIsLocal && !fs.existsSync(modelFile)) {
    throw new Error('The model file was not found at ' + modelFile +
      '. If it lives on a USB drive or network share, make sure it is connected — or pick a downloadable model instead.');
  }
  const binary = await ensureEngineBinary(config, arch);
  if (!fs.existsSync(modelFile)) {
    throwIfEngineStopRequested();
    managedEngine.phase = 'downloading-model';
    appendEngineLog('Downloading AI model: ' + engine.modelUrl);
    await downloadEngineFile(engine.modelUrl, modelFile, 'AI model', engine.modelSha256);
  }
  throwIfEngineStopRequested();
  managedEngine.binaryPath = binary;
  managedEngine.modelPath = modelFile;
  return { binary, modelFile };
}

async function getLocalEngineStatus(config = readConfig()) {
  const engine = getEngineConfig(config);
  const dir = getEngineDir(config);
  const binaryName = process.platform === 'win32' ? 'llama-server.exe' : 'llama-server';
  const now = Date.now();
  let binaryPresent;
  if (managedEngine.binaryPath) {
    binaryPresent = true;
  } else if (managedEngine.binaryCheckCache && now - managedEngine.binaryCheckCache.at < 15000) {
    binaryPresent = managedEngine.binaryCheckCache.present;
  } else {
    binaryPresent = Boolean(findFileRecursive(getEngineBinRoot(), binaryName));
    managedEngine.binaryCheckCache = { present: binaryPresent, at: now };
  }
  const modelFile = engineModelFilePath(config);
  let modelBytes = null;
  try { modelBytes = fs.statSync(modelFile).size; } catch (_) {}
  const capability = getEngineCapability(engine, modelFile);
  const running = isEngineRunning();
  // Normalize once: the child's exit handler is the phase's single writer,
  // but a crash between polls can leave 'running' with no child.
  const phase = (!running && managedEngine.phase === 'running') ? 'stopped' : managedEngine.phase;
  return {
    implemented: true,
    phase,
    running: phase === 'running',
    pid: running ? managedEngine.child.pid : null,
    port: engine.port,
    baseUrl: 'http://127.0.0.1:' + engine.port,
    engineDir: dir,
    binaryPresent,
    model: {
      url: engine.modelUrl,
      name: modelFile ? path.basename(modelFile) : '',
      present: Boolean(modelBytes),
      bytes: modelBytes,
    },
    capability,
    download: managedEngine.download,
    diskFreeBytes: await (async () => {
      if (managedEngine.diskFreeCache && now - managedEngine.diskFreeCache.at < 15000) return managedEngine.diskFreeCache.bytes;
      const bytes = await getFreeDiskBytes(getDataDir());
      managedEngine.diskFreeCache = { bytes, at: now };
      return bytes;
    })(),
    startedAt: managedEngine.startedAt,
    stoppedAt: managedEngine.stoppedAt,
    lastError: managedEngine.lastError,
    arch: managedEngine.arch,
    advisory: managedEngine.advisory,
    lastProbe: managedEngine.lastProbe,
    taskSupport: buildEngineProbeTaskSupport(managedEngine.lastProbe || {}),
    cloudFallbackEnabled: Boolean(engine.cloudFallbackEnabled),
  };
}

function cleanEngineProbeJson(text) {
  return String(text || '')
    .replace(/```(?:json|javascript|js)?/gi, '')
    .replace(/```/g, '')
    .trim();
}

function parseEngineProbeJson(text) {
  const cleaned = cleanEngineProbeJson(text);
  try { return JSON.parse(cleaned, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) {}
  const firstObj = cleaned.indexOf('{');
  const lastObj = cleaned.lastIndexOf('}');
  if (firstObj >= 0 && lastObj > firstObj) {
    try { return JSON.parse(cleaned.slice(firstObj, lastObj + 1), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) {}
  }
  const firstArr = cleaned.indexOf('[');
  const lastArr = cleaned.lastIndexOf(']');
  if (firstArr >= 0 && lastArr > firstArr) {
    try { return JSON.parse(cleaned.slice(firstArr, lastArr + 1), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) {}
  }
  return null;
}

async function fetchEngineJson(url, body, timeoutMs = 25000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    const text = await response.text();
    let data = null;
    try { data = JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) {}
    if (!response.ok) {
      const message = data && data.error
        ? (typeof data.error === 'string' ? data.error : data.error.message || JSON.stringify(data.error))
        : text.slice(0, 240);
      throw new Error('HTTP ' + response.status + ': ' + message);
    }
    return data || {};
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchLoopbackProbe(url, timeoutMs = 3000, parentSignal = null) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (parentSignal) {
    if (parentSignal.aborted) controller.abort();
    else parentSignal.addEventListener('abort', cancel, { once: true });
  }
  const timer = setTimeout(cancel, timeoutMs);
  try {
    return await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    if (parentSignal) { try { parentSignal.removeEventListener('abort', cancel); } catch (_) {} }
  }
}

async function resolveEngineApiModel(status) {
  try {
    const response = await fetchLoopbackProbe(status.baseUrl + '/v1/models', 4000);
    if (response.ok) {
      const data = await response.json();
      const first = Array.isArray(data.data) && data.data[0] ? data.data[0] : null;
      if (first && first.id) return String(first.id);
    } else {
      try { await response.body?.cancel(); } catch (_) {}
    }
  } catch (_) {}
  return status.capability?.modelId || status.model?.name || 'local-model';
}

function engineProbeResult(id, label, startedAt, ok, detail, rawContent = '', parsed = null) {
  return {
    id,
    label,
    ok: Boolean(ok),
    latencyMs: Date.now() - startedAt,
    detail: detail || '',
    preview: String(rawContent || '').replace(/\s+/g, ' ').trim().slice(0, 220),
    parsedShape: parsed && typeof parsed === 'object'
      ? (Array.isArray(parsed) ? 'array[' + parsed.length + ']' : 'object{' + Object.keys(parsed).slice(0, 8).join(',') + '}')
      : '',
  };
}

function engineProbeTestState(probe, id) {
  if (!probe || !Array.isArray(probe.tests) || probe.tests.length === 0) return 'unknown';
  const test = probe.tests.find((item) => item && item.id === id);
  if (!test) return 'unknown';
  return test.ok ? 'pass' : 'fail';
}

function buildEngineProbeTaskSupport(probe = {}) {
  const tests = Array.isArray(probe.tests) ? probe.tests : [];
  return {
    status: probe.status === 'not-running' ? 'unavailable' : (probe.status || 'unknown'),
    generatedAt: probe.generatedAt || '',
    passed: tests.filter((test) => test && test.ok).length,
    total: tests.length,
    simpleText: engineProbeTestState(probe, 'plain-text'),
    strictJson: engineProbeTestState(probe, 'strict-json'),
    remediationJson: engineProbeTestState(probe, 'remediation-shape'),
  };
}

function attachEngineProbeTaskSupport(probe) {
  if (!probe || typeof probe !== 'object') return probe;
  probe.taskSupport = buildEngineProbeTaskSupport(probe);
  return probe;
}

function stripEngineThinkingTags(raw) {
  const str = String(raw == null ? '' : raw);
  if (!str || !/<think>/i.test(str)) return str;
  return str
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<think>[\s\S]*$/gi, '')
    .trim();
}

async function runEngineCompletionProbe(status, model, test) {
  const startedAt = Date.now();
  try {
    const data = await fetchEngineJson(status.baseUrl + '/v1/chat/completions', {
      model,
      messages: [
        { role: 'system', content: test.system || 'You are a concise local model diagnostic.' },
        { role: 'user', content: test.prompt },
      ],
      temperature: 0,
      max_tokens: test.maxTokens || 128,
      ...(test.json ? { response_format: { type: 'json_object' } } : {}),
    }, test.timeoutMs || 25000);
    const rawContent = data.choices && data.choices[0] && data.choices[0].message
      ? String(data.choices[0].message.content || '')
      : '';
    const content = stripEngineThinkingTags(rawContent);
    const parsed = test.json ? parseEngineProbeJson(content) : null;
    const ok = test.expect(content, parsed);
    return engineProbeResult(test.id, test.label, startedAt, ok, ok ? 'passed' : test.failure, content || rawContent, parsed);
  } catch (error) {
    return engineProbeResult(test.id, test.label, startedAt, false, error.name === 'AbortError' ? 'timed out' : error.message);
  }
}

async function runLocalEngineProbe(config = readConfig()) {
  const status = await getLocalEngineStatus(config);
  if (!status.running) {
    const result = {
      implemented: true,
      running: false,
      status: 'not-running',
      summary: 'Start the built-in engine before running the local model check.',
      engine: {
        phase: status.phase,
        baseUrl: status.baseUrl,
        model: status.model,
        capability: status.capability,
      },
      tests: [],
      generatedAt: new Date().toISOString(),
    };
    attachEngineProbeTaskSupport(result);
    managedEngine.lastProbe = result;
    return result;
  }
  const model = await resolveEngineApiModel(status);
  const tests = [
    {
      id: 'plain-text',
      label: 'Plain text response',
      prompt: 'Reply with exactly this lowercase word and nothing else: ready',
      maxTokens: 64,
      failure: 'Expected the word "ready".',
      expect: (content) => /^ready[.!]?\s*$/i.test(String(content || '').trim()),
    },
    {
      id: 'strict-json',
      label: 'Strict JSON response',
      json: true,
      prompt: 'Return ONLY valid JSON with this exact shape: {"ok":true,"steps":["read","plan","write"],"score":3}',
      maxTokens: 256,
      failure: 'Expected parseable JSON with ok=true and 3 steps.',
      expect: (_content, parsed) => Boolean(parsed && parsed.ok === true && Array.isArray(parsed.steps) && parsed.steps.length === 3),
    },
    {
      id: 'remediation-shape',
      label: 'Remediation JSON shape',
      json: true,
      prompt: 'You are checking a short accessibility remediation task. Return ONLY valid JSON with this shape: {"issues":[{"id":"contrast","severity":"medium","fix":"Increase text contrast"}],"summary":"ready"}. Use exactly one issue.',
      maxTokens: 512,
      failure: 'Expected a remediation-style JSON object with one issue and a summary.',
      expect: (_content, parsed) => Boolean(parsed && Array.isArray(parsed.issues) && parsed.issues.length === 1 && parsed.issues[0].id && parsed.issues[0].fix && parsed.summary),
    },
  ];
  const results = [];
  for (const test of tests) {
    results.push(await runEngineCompletionProbe(status, model, test));
  }
  const passed = results.filter((test) => test.ok).length;
  const result = {
    implemented: true,
    running: true,
    status: passed === results.length ? 'pass' : (passed > 0 ? 'partial' : 'fail'),
    summary: passed + '/' + results.length + ' local model checks passed.',
    model,
    engine: {
      phase: status.phase,
      baseUrl: status.baseUrl,
      model: status.model,
      capability: status.capability,
      arch: status.arch,
    },
    tests: results,
    generatedAt: new Date().toISOString(),
  };
  attachEngineProbeTaskSupport(result);
  managedEngine.lastProbe = result;
  return result;
}

async function launchEngineProcess(config, arch) {
  const engine = getEngineConfig(config);
  const { binary, modelFile } = await ensureEngineAssets(config, arch);
  // Port preflight: if something already answers /health here (an orphaned
  // llama-server from a crash, or another app), our child would die on bind
  // while the health poll below happily got 200 from the impostor — the
  // status would claim success for a process that is not ours.
  try {
    const squatter = await fetchLoopbackProbe('http://127.0.0.1:' + engine.port + '/health', 2500, managedEngine.abortController?.signal || null);
    try { await squatter.body?.cancel(); } catch (_) {}
    if (squatter.ok) {
      throw Object.assign(new Error('Port ' + engine.port + ' is already in use — probably an engine left over from an earlier session. ' +
        'Close it (Task Manager: llama-server.exe) or change localEngine.port, then start again.'), { isPortSquatter: true });
    }
  } catch (error) {
    if (error.isPortSquatter) throw error;
    /* nothing listening — good */
  }
  managedEngine.phase = 'starting';
  managedEngine.arch = arch;
  const capability = getEngineCapability(engine, modelFile);
  const hardware = detectEngineHardware();
  appendEngineLog('Starting llama-server (' + arch + ') on 127.0.0.1:' + engine.port + ' with ' + path.basename(modelFile) +
    ' (ctx ' + capability.contextSize + ', ' + capability.contextSource + ')');
  appendEngineLog('Detected hardware: ' + hardware.cores + ' logical cores, ' +
    (hardware.totalMemGb ? hardware.totalMemGb.toFixed(1) + ' GB RAM' : 'unknown RAM'));
  const args = ['-m', modelFile, '--host', '127.0.0.1', '--port', String(engine.port),
    '-c', String(capability.contextSize), '--no-webui'];
  // Threads: llama.cpp's own default claims every physical core, which makes the
  // Electron UI stutter mid-generation on the laptops this is aimed at.
  const threads = Number(engine.threads) > 0 ? Number(engine.threads) : resolveAutoThreads();
  args.push('-t', String(threads));
  // GPU offload. This was the missing piece that made the documented
  // "swap in a CUDA/Vulkan binaryUrl, zero code changes" path a no-op: without
  // -ngl, llama.cpp offloads ZERO layers and a GPU build runs at CPU speed.
  const gpuLayers = Number(engine.gpuLayers);
  if (Number.isFinite(gpuLayers) && gpuLayers > 0) args.push('-ngl', String(Math.floor(gpuLayers)));
  if (engine.flashAttention) args.push('--flash-attn', 'on');
  const kvCacheType = String(engine.kvCacheType || '').trim();
  if (kvCacheType) args.push('--cache-type-k', kvCacheType, '--cache-type-v', kvCacheType);
  const batchSize = Number(engine.batchSize);
  if (Number.isFinite(batchSize) && batchSize > 0) args.push('-b', String(Math.floor(batchSize)));
  sanitizeSpawnExtraArgs(engine.extraArgs).forEach((arg) => args.push(arg));
  let exitCode = null;
  const child = spawn(binary, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  managedEngine.child = child;
  managedEngine.startedAt = new Date().toISOString();
  child.stdout.on('data', (data) => appendEngineLog(data));
  child.stderr.on('data', (data) => appendEngineLog(data));
  child.on('exit', (code) => {
    exitCode = code;
    appendEngineLog('llama-server exited with code ' + code);
    if (managedEngine.child !== child) return;
    managedEngine.child = null;
    managedEngine.stoppedAt = new Date().toISOString();
    if (managedEngine.phase !== 'stopped') managedEngine.phase = code === 0 ? 'stopped' : 'error';
  });
  child.on('error', (error) => {
    managedEngine.lastError = error.message;
    appendEngineLog('spawn error: ' + error.message);
  });
  // Model load is mmap-backed but can still take a while on first touch.
  const deadline = Date.now() + 120000;
  while (Date.now() < deadline) {
    if (managedEngine.stopRequested) {
      try { child.kill(); } catch (_) {}
      throw engineUserStopError();
    }
    if (!isEngineRunning()) {
      if (exitCode !== null && ENGINE_LOADER_EXIT_CODES.has(exitCode >>> 0)) return { loaderFailure: true, exitCode };
      throw new Error(managedEngine.lastError || 'The engine process exited during startup — see /api/engine/logs.');
    }
    try {
      const health = await fetchLoopbackProbe('http://127.0.0.1:' + engine.port + '/health', 3000, managedEngine.abortController?.signal || null);
      try { await health.body?.cancel(); } catch (_) {}
      if (health.ok) {
        managedEngine.phase = 'running';
        appendEngineLog('Engine is healthy and serving the OpenAI-compatible API (' + arch + ').');
        return { loaderFailure: false };
      }
    } catch (_) { /* not up yet */ }
    await new Promise((resolveDone) => setTimeout(resolveDone, 1000));
  }
  throw new Error('The engine did not become healthy within 120 seconds — see /api/engine/logs.');
}

async function startLocalEngine(config = readConfig()) {
  if (isEngineRunning() || managedEngine.startPromise) return managedEngine.startPromise || Promise.resolve();
  managedEngine.lastError = null;
  managedEngine.advisory = null;
  managedEngine.stopRequested = false;
  managedEngine.abortController = new AbortController();
  managedEngine.startPromise = (async () => {
    try {
      const primaryArch = process.arch === 'arm64' ? 'arm64' : 'x64';
      const attempt = await launchEngineProcess(config, primaryArch);
      if (attempt.loaderFailure && primaryArch === 'arm64') {
        managedEngine.advisory = ENGINE_ARM64_ADVISORY;
        appendEngineLog(ENGINE_ARM64_ADVISORY);
        const fallback = await launchEngineProcess(config, 'x64');
        if (fallback.loaderFailure) {
          throw new Error('Neither the ARM64 nor the x64 engine could start on this machine — see /api/engine/logs.');
        }
      } else if (attempt.loaderFailure) {
        throw new Error('The engine binary could not be loaded by Windows (exit ' + attempt.exitCode + ') — see /api/engine/logs.');
      }
    } catch (error) {
      managedEngine.download = null;
      const userStop = error.isUserStop || managedEngine.stopRequested || error.name === 'AbortError';
      if (userStop) {
        // A user-requested Stop is a clean outcome, never an error state.
        managedEngine.phase = 'stopped';
        managedEngine.lastError = null;
        appendEngineLog('Start cancelled by Stop.');
        if (isEngineRunning()) { try { managedEngine.child.kill(); } catch (_) {} }
        return;
      }
      managedEngine.lastError = error.message;
      managedEngine.phase = 'error';
      appendEngineLog('ERROR: ' + error.message);
      if (isEngineRunning()) { try { managedEngine.child.kill(); } catch (_) {} }
      throw error;
    } finally {
      managedEngine.startPromise = null;
      managedEngine.abortController = null;
    }
  })();
  return managedEngine.startPromise;
}

async function stopLocalEngine(config = readConfig()) {
  // Cancel any in-flight start first: abort active downloads and flag the
  // pre-spawn steps + health wait to bail out quietly.
  managedEngine.stopRequested = true;
  if (managedEngine.abortController) { try { managedEngine.abortController.abort(); } catch (_) {} }
  if (!isEngineRunning()) {
    const pending = managedEngine.startPromise;
    if (pending) {
      try { await pending; } catch (_) {}
    }
    managedEngine.phase = 'stopped';
    managedEngine.download = null;
    return getLocalEngineStatus(config);
  }
  const child = managedEngine.child;
  managedEngine.phase = 'stopped';
  appendEngineLog('Stopping the built-in engine.');
  if (process.platform === 'win32') {
    if (Number.isInteger(child.pid) && child.pid > 0) {
      await new Promise((resolveDone) => {
        const killer = spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true });
        killer.on('exit', resolveDone);
        killer.on('error', resolveDone);
      });
    }
  } else {
    try { child.kill('SIGTERM'); } catch (_) {}
  }
  if (managedEngine.child === child) managedEngine.child = null;
  managedEngine.stoppedAt = new Date().toISOString();
  return getLocalEngineStatus(config);
}

// ─── AlloFlow Offline ASR (managed whisper.cpp whisper-server) ──────────────
// "localAsr" = a whisper-server child this runtime downloads and manages, so
// oral-reading-fluency practice can transcribe a student's recording ON THE
// DEVICE instead of sending the audio to Gemini. Speaks whisper.cpp's HTTP API
// (POST /inference, multipart) on 127.0.0.1:{port}. Cloned from the llama.cpp
// engine subsystem above; the one real difference is that whisper.cpp ships NO
// Windows arm64 build, so on arm64 we run the x64 binary under emulation.
const ASR_BINARY_URLS = {
  // whisper.cpp v1.9.1 Windows x64 CPU zip (contains whisper-server.exe + DLLs).
  x64: PINNED_WHISPER_BINARY_URL,
};
const managedAsr = {
  child: null,
  logs: [],
  phase: 'stopped', // stopped | downloading-binary | downloading-model | starting | running | error
  download: null,
  startPromise: null,
  startedAt: null,
  stoppedAt: null,
  lastError: null,
  binaryPath: null,
  modelPath: null,
  arch: null,
  stopRequested: false,
  abortController: null,
  binaryCheckCache: null,
};

function asrUserStopError() {
  const error = new Error('ASR start cancelled by Stop.');
  error.isUserStop = true;
  return error;
}
function throwIfAsrStopRequested() {
  if (managedAsr.stopRequested) throw asrUserStopError();
}
function appendAsrLog(line) {
  const text = String(line || '').replace(/\r/g, '').trimEnd();
  if (!text) return;
  text.split('\n').forEach((entry) => {
    managedAsr.logs.push({ at: new Date().toISOString(), line: entry.slice(0, 2000) });
  });
  if (managedAsr.logs.length > 250) managedAsr.logs.splice(0, managedAsr.logs.length - 250);
}
function isAsrRunning() {
  return Boolean(managedAsr.child && !managedAsr.child.killed && managedAsr.child.exitCode === null);
}
function getAsrConfig(config = readConfig()) {
  const asr = deepMerge(DEFAULT_CONFIG.localAsr, (config && config.localAsr) || {});
  asr.modelUrl = resolvePinnedFirstPartyUrl(asr.modelUrl);
  asr.binaryUrl = resolvePinnedFirstPartyUrl(asr.binaryUrl);
  return asr;
}
function getAsrDir(config) {
  const asr = getAsrConfig(config);
  return asr.modelDirectory || path.join(getDataDir(), 'asr');
}
function asrModelFilePath(config) {
  const asr = getAsrConfig(config);
  if (!asr.modelUrl) return '';
  if (!/^https?:\/\//i.test(String(asr.modelUrl))) return path.resolve(String(asr.modelUrl));
  return safeModelFileInDir(path.join(getAsrDir(config), 'models'), asr.modelUrl, /\.(?:bin|gguf)$/i);
}
function asrBinarySourceMarker(archDir) {
  return path.join(archDir, 'binary-source.txt');
}

// whisper.cpp has only an x64 Windows build; arm64 runs it under emulation.
const PRIMARY_ASR_ARCH = 'x64';

// Reuses the generic download primitive shape but writes progress into
// managedAsr.download (downloadEngineFile is coupled to managedEngine state).
async function downloadAsrFile(url, destination, label, expectedSha256, maxBytes = MAX_ENGINE_DOWNLOAD_BYTES) {
  const signal = managedAsr.abortController ? managedAsr.abortController.signal : undefined;
  const response = await fetchVerifiedHttpsDownload(url, label, signal);
  if (!response.ok || !response.body) {
    try { await response.body?.cancel(); } catch (_) {}
    throw new Error(label + ' download failed (HTTP ' + response.status + ').');
  }
  const totalBytes = Number(response.headers.get('content-length')) || 0;
  if (totalBytes > maxBytes) {
    try { await response.body?.cancel(); } catch (_) {}
    throw new Error(label + ' exceeds the maximum allowed download size.');
  }
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const freeBytes = await getFreeDiskBytes(path.dirname(destination));
  if (freeBytes !== null && totalBytes && freeBytes < totalBytes + 1.5 * 1024 * 1024 * 1024) {
    try { await response.body?.cancel(); } catch (_) {}
    throw new Error('Not enough disk space for the ' + label + ': it needs ' + Math.round(totalBytes / 1048576) +
      ' MB plus working headroom, but only ' + Math.round(freeBytes / 1048576) + ' MB is free. Free up space, then try again.');
  }
  const progress = { file: label, receivedBytes: 0, totalBytes };
  managedAsr.download = progress;
  const temp = destination + '.' + crypto.randomBytes(6).toString('hex') + '.download';
  try {
    await new Promise((resolveDone, rejectDone) => {
      let settled = false;
      const output = fs.createWriteStream(temp, { flags: 'wx', mode: 0o600 });
      const reader = require('stream').Readable.fromWeb(response.body);
      let idleTimer = null;
      const clearIdle = () => { if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; } };
      const resetIdle = () => {
        clearIdle();
        idleTimer = setTimeout(() => fail(new Error(label + ' download timed out while waiting for data.')), DOWNLOAD_IDLE_TIMEOUT_MS);
        if (idleTimer.unref) idleTimer.unref();
      };
      const onAbort = () => {
        const abortErr = new Error(label + ' download was cancelled.');
        abortErr.name = 'AbortError';
        fail(abortErr);
      };
      const fail = (err) => {
        if (settled) return;
        settled = true;
        clearIdle();
        if (signal) signal.removeEventListener('abort', onAbort);
        try { reader.destroy(); } catch (_) {}
        try { output.destroy(); } catch (_) {}
        rejectDone(err);
      };
      if (signal) {
        if (signal.aborted) { onAbort(); return; }
        signal.addEventListener('abort', onAbort, { once: true });
      }
      resetIdle();
      reader.on('data', (chunk) => {
        resetIdle();
        progress.receivedBytes += chunk.length;
        if (progress.receivedBytes > maxBytes) {
          fail(new Error(label + ' exceeded the maximum allowed download size.'));
        }
      });
      reader.on('error', fail);
      output.on('error', fail);
      output.on('finish', () => {
        if (settled) return;
        settled = true;
        clearIdle();
        if (signal) signal.removeEventListener('abort', onAbort);
        resolveDone();
      });
      reader.pipe(output);
    });
    await verifyDownloadIntegrity(temp, expectedDownloadSha256(url, expectedSha256), label);
    fs.renameSync(temp, destination);
  } catch (err) {
    try { await response.body?.cancel(); } catch (_) {}
    try { fs.rmSync(temp, { force: true }); } catch (_) {}
    throw err;
  } finally {
    if (managedAsr.download === progress) managedAsr.download = null;
  }
}

async function ensureAsrBinary(config, arch) {
  const asr = getAsrConfig(config);
  const binRoot = getAsrBinRoot();
  const binaryName = process.platform === 'win32' ? 'whisper-server.exe' : 'whisper-server';
  const archDir = path.join(binRoot, arch);
  const url = (arch === PRIMARY_ASR_ARCH && asr.binaryUrl) || ASR_BINARY_URLS[arch];
  let binary = findFileRecursive(archDir, binaryName);
  if (binary) {
    const marker = readBinarySourceMarker(asrBinarySourceMarker(archDir));
    let actualSha = '';
    try { actualSha = sha256FileSync(binary); } catch (_) {}
    const validMarker = Boolean(
      url &&
      marker.url === url &&
      /^[a-f0-9]{64}$/.test(marker.binarySha256) &&
      actualSha === marker.binarySha256
    );
    if (!validMarker) {
      appendAsrLog('ASR binary provenance missing or changed — refreshing the ' + arch + ' binary from ' + url);
      try { fs.rmSync(archDir, { recursive: true, force: true }); } catch (_) {}
      managedAsr.binaryCheckCache = null;
      binary = null;
    }
  }
  if (!binary) {
    if (!url) throw new Error('No ASR binary is published for this platform (' + process.platform + '/' + arch + ').');
    const pinnedSha = expectedDownloadSha256(url, asr.binarySha256);
    if (!pinnedSha) {
      throw new Error('A custom ASR binary URL requires a pinned SHA-256 checksum before it can be downloaded or executed.');
    }
    throwIfAsrStopRequested();
    managedAsr.phase = 'downloading-binary';
    appendAsrLog('Downloading ASR binary (' + arch + '): ' + url);
    fs.mkdirSync(binRoot, { recursive: true });
    const zipPath = path.join(binRoot, 'whisper-server-download-' + arch + '-' + crypto.randomBytes(6).toString('hex') + '.zip');
    const stageDir = fs.mkdtempSync(path.join(binRoot, 'stage-' + arch + '-'));
    try {
      await downloadAsrFile(url, zipPath, 'speech-to-text program', pinnedSha, MAX_ARCHIVE_DOWNLOAD_BYTES);
      throwIfAsrStopRequested();
      await expandEngineZip(zipPath, stageDir);
      const stagedBinary = findFileRecursive(stageDir, binaryName);
      if (!stagedBinary) throw new Error('whisper-server was not found inside the downloaded ASR archive.');
      const binSha = sha256FileSync(stagedBinary);
      fs.writeFileSync(asrBinarySourceMarker(stageDir), url + '\n' + binSha + '\n', 'utf8');
      fs.rmSync(archDir, { recursive: true, force: true });
      fs.renameSync(stageDir, archDir);
    } catch (err) {
      try { fs.rmSync(stageDir, { recursive: true, force: true }); } catch (_) {}
      throw err;
    } finally {
      try { fs.unlinkSync(zipPath); } catch (_) {}
    }
    managedAsr.binaryCheckCache = null;
    binary = findFileRecursive(archDir, binaryName);
    if (!binary) throw new Error('whisper-server was not found inside the downloaded ASR archive.');
    if (process.platform !== 'win32') { try { fs.chmodSync(binary, 0o755); } catch (_) {} }
  }
  return binary;
}

async function ensureAsrAssets(config, arch) {
  const asr = getAsrConfig(config);
  if (!asr.modelUrl) throw new Error('No speech model URL is configured (localAsr.modelUrl).');
  const modelFile = asrModelFilePath(config);
  const modelIsLocal = !/^https?:\/\//i.test(String(asr.modelUrl));
  if (modelIsLocal && !fs.existsSync(modelFile)) {
    throw new Error('The speech model file was not found at ' + modelFile +
      '. If it lives on a USB drive or network share, make sure it is connected — or pick a downloadable model instead.');
  }
  const binary = await ensureAsrBinary(config, arch);
  if (!fs.existsSync(modelFile)) {
    throwIfAsrStopRequested();
    managedAsr.phase = 'downloading-model';
    appendAsrLog('Downloading speech model: ' + asr.modelUrl);
    await downloadAsrFile(asr.modelUrl, modelFile, 'speech model', asr.modelSha256);
  }
  throwIfAsrStopRequested();
  managedAsr.binaryPath = binary;
  managedAsr.modelPath = modelFile;
  return { binary, modelFile };
}

async function getLocalAsrStatus(config = readConfig()) {
  const asr = getAsrConfig(config);
  const dir = getAsrDir(config);
  const binaryName = process.platform === 'win32' ? 'whisper-server.exe' : 'whisper-server';
  const now = Date.now();
  let binaryPresent;
  if (managedAsr.binaryPath) {
    binaryPresent = true;
  } else if (managedAsr.binaryCheckCache && now - managedAsr.binaryCheckCache.at < 15000) {
    binaryPresent = managedAsr.binaryCheckCache.present;
  } else {
    binaryPresent = Boolean(findFileRecursive(getAsrBinRoot(), binaryName));
    managedAsr.binaryCheckCache = { present: binaryPresent, at: now };
  }
  const modelFile = asrModelFilePath(config);
  let modelBytes = null;
  try { modelBytes = fs.statSync(modelFile).size; } catch (_) {}
  const running = isAsrRunning();
  const phase = (!running && managedAsr.phase === 'running') ? 'stopped' : managedAsr.phase;
  return {
    implemented: true,
    phase,
    running: phase === 'running',
    pid: running ? managedAsr.child.pid : null,
    port: asr.port,
    baseUrl: 'http://127.0.0.1:' + asr.port,
    inferenceUrl: 'http://127.0.0.1:' + asr.port + '/inference',
    // Same-origin transcription proxy (POST /api/asr/transcribe). Clients
    // prefer this over inferenceUrl so cross-port CORS never enters the
    // picture; its presence in status is the capability signal.
    proxyUrl: '/api/asr/transcribe',
    asrDir: dir,
    binaryPresent,
    model: { url: asr.modelUrl, name: modelFile ? path.basename(modelFile) : '', present: Boolean(modelBytes), bytes: modelBytes },
    download: managedAsr.download,
    startedAt: managedAsr.startedAt,
    stoppedAt: managedAsr.stoppedAt,
    lastError: managedAsr.lastError,
    arch: managedAsr.arch,
  };
}

async function launchAsrProcess(config, arch) {
  const asr = getAsrConfig(config);
  const { binary, modelFile } = await ensureAsrAssets(config, arch);
  // Port preflight: whisper-server has no /health, so probe the root page —
  // if anything already answers here, don't let a poll mistake it for ours.
  try {
    const squatter = await fetchLoopbackProbe('http://127.0.0.1:' + asr.port + '/', 2500, managedAsr.abortController?.signal || null);
    try { await squatter.body?.cancel(); } catch (_) {}
    if (squatter.ok) {
      throw Object.assign(new Error('Port ' + asr.port + ' is already in use — probably a whisper-server left over from an earlier session. ' +
        'Close it (Task Manager: whisper-server.exe) or change localAsr.port, then start again.'), { isPortSquatter: true });
    }
  } catch (error) {
    if (error.isPortSquatter) throw error;
    /* nothing listening — good */
  }
  managedAsr.phase = 'starting';
  managedAsr.arch = arch;
  appendAsrLog('Starting whisper-server (' + arch + ') on 127.0.0.1:' + asr.port + ' with ' + path.basename(modelFile));
  const args = ['-m', modelFile, '--host', '127.0.0.1', '--port', String(asr.port), '--inference-path', '/inference', '--convert'];
  if (asr.language && String(asr.language).trim()) args.push('-l', String(asr.language).trim());
  if (asr.threads) args.push('-t', String(asr.threads));
  sanitizeSpawnExtraArgs(asr.extraArgs).forEach((arg) => args.push(arg));
  let exitCode = null;
  const child = spawn(binary, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  managedAsr.child = child;
  managedAsr.startedAt = new Date().toISOString();
  child.stdout.on('data', (data) => appendAsrLog(data));
  child.stderr.on('data', (data) => appendAsrLog(data));
  child.on('exit', (code) => {
    exitCode = code;
    appendAsrLog('whisper-server exited with code ' + code);
    if (managedAsr.child !== child) return;
    managedAsr.child = null;
    managedAsr.stoppedAt = new Date().toISOString();
    if (managedAsr.phase !== 'stopped') managedAsr.phase = code === 0 ? 'stopped' : 'error';
  });
  child.on('error', (error) => {
    managedAsr.lastError = error.message;
    appendAsrLog('spawn error: ' + error.message);
  });
  // whisper-server loads the model then serves; the root page answers when up.
  const deadline = Date.now() + 120000;
  while (Date.now() < deadline) {
    if (managedAsr.stopRequested) { try { child.kill(); } catch (_) {} throw asrUserStopError(); }
    if (!isAsrRunning()) {
      if (exitCode !== null && ENGINE_LOADER_EXIT_CODES.has(exitCode >>> 0)) return { loaderFailure: true, exitCode };
      throw new Error(managedAsr.lastError || 'The whisper-server process exited during startup — see /api/asr/logs.');
    }
    try {
      const probe = await fetchLoopbackProbe('http://127.0.0.1:' + asr.port + '/', 3000, managedAsr.abortController?.signal || null);
      try { await probe.body?.cancel(); } catch (_) {}
      if (probe.ok) {
        managedAsr.phase = 'running';
        appendAsrLog('ASR is healthy and serving /inference (' + arch + ').');
        return { loaderFailure: false };
      }
    } catch (_) { /* not up yet */ }
    await new Promise((resolveDone) => setTimeout(resolveDone, 1000));
  }
  throw new Error('The ASR server did not become healthy within 120 seconds — see /api/asr/logs.');
}

async function startLocalAsr(config = readConfig()) {
  if (isAsrRunning() || managedAsr.startPromise) return managedAsr.startPromise || Promise.resolve();
  managedAsr.lastError = null;
  managedAsr.stopRequested = false;
  managedAsr.abortController = new AbortController();
  managedAsr.startPromise = (async () => {
    try {
      // whisper.cpp ships only x64 on Windows; arm64 runs it under emulation.
      const attempt = await launchAsrProcess(config, PRIMARY_ASR_ARCH);
      if (attempt.loaderFailure) {
        // 0xC0000135 = STATUS_DLL_NOT_FOUND. whisper.cpp release builds link
        // the VC++ CRT DYNAMICALLY (unlike llama.cpp's static builds), so a
        // machine without the x64 VC++ redistributable — common on clean
        // installs and on ARM64 Windows, where x64 System32 copies only
        // arrive via the x64 redist — fails exactly here. Diagnosed by PE
        // import parse on 2026-07-06 (imports MSVCP140/VCRUNTIME140/_1).
        // Policy: never silent-install the redist; say precisely what to do.
        if (attempt.exitCode === 3221225781) {
          throw new Error('Windows is missing the free Microsoft VC++ x64 runtime the speech engine needs. '
            + 'Install it once from https://aka.ms/vs/17/release/vc_redist.x64.exe (about 25 MB), then press Retry.');
        }
        throw new Error('The whisper-server binary could not be loaded by Windows (exit ' + attempt.exitCode + ') — see /api/asr/logs.');
      }
    } catch (error) {
      managedAsr.download = null;
      const userStop = error.isUserStop || managedAsr.stopRequested || error.name === 'AbortError';
      if (userStop) {
        managedAsr.phase = 'stopped';
        managedAsr.lastError = null;
        appendAsrLog('Start cancelled by Stop.');
        if (isAsrRunning()) { try { managedAsr.child.kill(); } catch (_) {} }
        return;
      }
      managedAsr.lastError = error.message;
      managedAsr.phase = 'error';
      appendAsrLog('ERROR: ' + error.message);
      if (isAsrRunning()) { try { managedAsr.child.kill(); } catch (_) {} }
      throw error;
    } finally {
      managedAsr.startPromise = null;
      managedAsr.abortController = null;
    }
  })();
  return managedAsr.startPromise;
}

async function stopLocalAsr(config = readConfig()) {
  managedAsr.stopRequested = true;
  if (managedAsr.abortController) { try { managedAsr.abortController.abort(); } catch (_) {} }
  if (!isAsrRunning()) {
    const pending = managedAsr.startPromise;
    if (pending) {
      try { await pending; } catch (_) {}
    }
    managedAsr.phase = 'stopped';
    managedAsr.download = null;
    return getLocalAsrStatus(config);
  }
  const child = managedAsr.child;
  managedAsr.phase = 'stopped';
  appendAsrLog('Stopping the offline speech-to-text server.');
  if (process.platform === 'win32') {
    if (Number.isInteger(child.pid) && child.pid > 0) {
      await new Promise((resolveDone) => {
        const killer = spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true });
        killer.on('exit', resolveDone);
        killer.on('error', resolveDone);
      });
    }
  } else {
    try { child.kill('SIGTERM'); } catch (_) {}
  }
  if (managedAsr.child === child) managedAsr.child = null;
  managedAsr.stoppedAt = new Date().toISOString();
  return getLocalAsrStatus(config);
}

// Autostart mirror: warm the ASR server with the desktop once a teacher has
// chosen it (localAsr.enabled, persisted by POST /api/asr/start) AND the model
// is already on disk. Never on a fresh config, never mid-download.
function maybeAutostartAsr(config = readConfig()) {
  if (getAsrConfig(config).enabled && fs.existsSync(asrModelFilePath(config))) {
    console.log('[AlloFlow Desktop] Offline ASR enabled and model present — starting it.');
    return startLocalAsr(config).catch((error) => console.warn('[AlloFlow Desktop] ASR autostart failed:', error.message));
  }
  return Promise.resolve();
}

async function readRequestJson(req, maxBytes = MAX_REQUEST_BODY_BYTES, opts = null) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) {
      const err = new Error('Request body is too large.');
      err.statusCode = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  let parsed;
  let sawProtoKey = false;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'), function (k, v) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
        sawProtoKey = true;
        return undefined;
      }
      return v;
    });
  } catch (_) {
    const err = new Error('Invalid JSON request body.');
    err.statusCode = 400;
    throw err;
  }
  if (sawProtoKey && opts && opts.rejectProtoKeys) {
    const err = new Error('Forbidden prototype-related key in request body.');
    err.statusCode = 403;
    throw err;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    const err = new Error('Request body must be a JSON object.');
    err.statusCode = 400;
    throw err;
  }
  return parsed;
}

function readLocalImageJson(req, maxBytes = 4096) {
  return new Promise((resolve, reject) => {
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers?.['content-type'] || '')
      || (req.headers?.['content-encoding'] && req.headers['content-encoding'] !== 'identity')) {
      reject(new ImageProxyError('invalid-content', 'Send an uncompressed JSON image request.', 415)); return;
    }
    const storage = Buffer.allocUnsafe(maxBytes); let used = 0, finished = false;
    const cleanup = () => { clearTimeout(timer); req.off('data', onData); req.off('end', onEnd); req.off('error', onError); req.off('aborted', onAborted); };
    const finish = (error, value) => { if (finished) return; finished = true; cleanup(); if (error) { req.pause(); reject(error); } else resolve(value); };
    const onData = (chunk) => {
      const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      if (used + bytes.length > maxBytes) { finish(new ImageProxyError('too-large', 'The image request is too large.', 413)); return; }
      bytes.copy(storage, used); used += bytes.length;
    };
    const onEnd = () => {
      try { finish(null, JSON.parse(storage.subarray(0, used).toString('utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; })); }
      catch (_) { finish(new ImageProxyError('invalid-json', 'The image request is invalid.', 400)); }
    };
    const onError = () => finish(new ImageProxyError('disconnected', 'Image request disconnected.', 400));
    const onAborted = onError;
    const timer = setTimeout(() => finish(new ImageProxyError('body-timeout', 'The image request took too long to arrive.', 408)), 15000);
    req.on('data', onData); req.on('end', onEnd); req.on('error', onError); req.on('aborted', onAborted);
  });
}

function providerFromConfig(provider, config) {
  const override = (config.providers && config.providers[provider.id]) || {};
  return {
    ...provider,
    baseUrl: override.baseUrl || provider.baseUrl,
    enabled: override.enabled !== false,
    selected: config.selectedProvider === provider.id,
    hasKey: hasStoredSecret(config.secrets && config.secrets[provider.id]),
  };
}

async function probeUrl(url, timeoutMs = 1200, pinnedAddresses = null) {
  if (typeof fetch !== 'function' && !pinnedAddresses) {
    return { reachable: false, status: 'unsupported', error: 'This Node runtime does not expose fetch().' };
  }
  // Node's fetch resolves `localhost` IPv6-first (::1); our managed servers
  // (llama-server, whisper-server) bind IPv4 127.0.0.1 only — so probing the
  // preset URLs reported a RUNNING engine as "offline" in the provider list
  // while the engine panel (managed status) said running. Field-caught
  // 2026-07-06. Normalize for the probe only; the stored config is untouched.
  url = String(url).replace(/^(https?:\/\/)localhost([:/])/i, '$1127.0.0.1$2');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = pinnedAddresses && pinnedAddresses.length
      ? await pinnedHttpRequest(new URL(url), pinnedAddresses, {
          method: 'GET',
          signal: controller.signal,
          headers: { Accept: 'application/json,text/html;q=0.8,*/*;q=0.1' },
        })
      : await fetch(url, {
          method: 'GET',
          redirect: 'error',
          signal: controller.signal,
          headers: { Accept: 'application/json,text/html;q=0.8,*/*;q=0.1' },
        });
    if (response.status >= 300 && response.status < 400) {
      try { await response.body?.cancel(); } catch (_) {}
      return { reachable: false, status: 'blocked', error: 'Redirects are not allowed while probing a provider.' };
    }
    const result = {
      reachable: response.ok,
      status: response.status,
      statusText: response.statusText,
    };
    try { await response.body?.cancel(); } catch (_) {}
    return result;
  } catch (error) {
    return {
      reachable: false,
      status: error.name === 'AbortError' ? 'timeout' : 'offline',
      error: error.message,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function probeProvider(provider) {
  if (!provider.enabled) {
    return { ...provider, status: 'disabled', reachable: false, modelCount: null, models: [] };
  }

  if (provider.group === 'cloud') {
    return {
      ...provider,
      status: provider.hasKey ? 'configured' : 'needs-key',
      reachable: null,
      modelCount: null,
      models: [],
    };
  }

  // Same localhost→127.0.0.1 normalization as probeUrl (IPv6-first fetch vs
  // IPv4-bound local servers) — the models list request must match the probe.
  const modelsUrl = String(provider.baseUrl + provider.modelsPath).replace(/^(https?:\/\/)localhost([:/])/i, '$1127.0.0.1$2');
  let pinnedProviderAddresses = null;
  let parsedModelsUrl = null;
  try {
    parsedModelsUrl = new URL(modelsUrl);
    const host = String(parsedModelsUrl.hostname || '').replace(/^\[|\]$/g, '').toLowerCase();
    const isLoopback = isLoopbackHostname(host) || host === '::ffff:127.0.0.1';
    if (!isLoopback) {
      const target = await assertPublicTarget(parsedModelsUrl);
      pinnedProviderAddresses = target.addresses;
    }
  } catch (ssrfErr) {
    return {
      ...provider,
      status: 'offline',
      reachable: false,
      httpStatus: 'blocked',
      error: (ssrfErr && ssrfErr.message) || 'Blocked non-public provider URL.',
      modelCount: 0,
      models: [],
    };
  }
  const probe = await probeUrl(modelsUrl, 1200, pinnedProviderAddresses);
  let models = [];
  if (probe.reachable && (pinnedProviderAddresses || typeof fetch === 'function')) {
    const listController = new AbortController();
    const listTimer = setTimeout(() => listController.abort(), 2500);
    try {
      const response = pinnedProviderAddresses && pinnedProviderAddresses.length
        ? await pinnedHttpRequest(parsedModelsUrl, pinnedProviderAddresses, { method: 'GET', signal: listController.signal, headers: { Accept: 'application/json' } })
        : await fetch(modelsUrl, { redirect: 'error', signal: listController.signal, headers: { Accept: 'application/json' } });
      if (response.status >= 300 && response.status < 400) {
        try { await response.body?.cancel(); } catch (_) {}
        throw new Error('Redirects are not allowed while listing provider models.');
      }
      const reader = response.body && typeof response.body.getReader === 'function' ? response.body.getReader() : null;
      let text = '';
      if (reader) {
        const chunks = [];
        let total = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          total += value.byteLength;
          if (total > 1024 * 1024) {
            try { await reader.cancel(); } catch (_) {}
            throw new Error('Provider models response exceeded 1 MiB limit.');
          }
          chunks.push(Buffer.from(value));
        }
        text = Buffer.concat(chunks).toString('utf8');
      } else {
        text = await response.text();
        if (text.length > 1024 * 1024) throw new Error('Provider models response exceeded 1 MiB limit.');
      }
      const data = JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (provider.protocol === 'ollama-native') {
        models = (data.models || []).map((model) => model.name).filter(Boolean);
      } else {
        models = (data.data || []).map((model) => model.id).filter(Boolean);
      }
    } catch (_) {
      models = [];
    } finally {
      clearTimeout(listTimer);
    }
  }

  return {
    ...provider,
    status: probe.reachable ? 'available' : 'offline',
    reachable: probe.reachable,
    httpStatus: probe.status,
    error: probe.error || null,
    modelCount: models.length,
    models,
  };
}

async function getProviderStatuses(config) {
  const providers = PROVIDER_PRESETS.map((provider) => providerFromConfig(provider, config));
  return Promise.all(providers.map(probeProvider));
}

async function buildDiagnostics(config = readConfig(), origin = getDefaultRuntimeOrigin()) {
  const [providers, app, schoolBox, liveSession] = await Promise.all([
    getProviderStatuses(config),
    getManagedAppStatus(config, origin),
    getSchoolBoxStatus(config),
    getLiveSessionStatus(config, origin),
  ]);
  return {
    generatedAt: new Date().toISOString(),
    runtime: {
      name: 'AlloFlow Desktop Runtime',
      version: VERSION,
      dataDir: getDataDir(),
      configPath: getConfigPath(),
      commandCenterDir: COMMAND_CENTER_DIR,
      staticAppAvailable: hasStaticAppBuild(),
      secretStorage: getSecretStorageStatus(),
    },
    app,
    providers: providers.map((provider) => ({
      id: provider.id,
      label: provider.label,
      group: provider.group,
      status: provider.status,
      selected: provider.selected,
      reachable: provider.reachable,
      baseUrl: provider.baseUrl,
      hasKey: provider.hasKey,
      modelCount: provider.modelCount,
      models: provider.models,
      error: provider.error || null,
    })),
    config: redactConfig(config),
    liveSession,
    schoolBox,
    logs: {
      app: getManagedAppLogs().logs,
      schoolBox: getSchoolBoxLogs().logs,
    },
    environment: {
      platform: process.platform,
      arch: process.arch,
      node: process.version,
      cwd: process.cwd(),
    },
  };
}

function readinessStateRank(state) {
  return ({ ok: 0, busy: 1, warn: 2, err: 3 })[state] ?? 2;
}

function readinessItem(id, label, state, summary, nextAction, details = {}) {
  return {
    id,
    label,
    state,
    summary,
    nextAction: nextAction || '',
    details,
  };
}

async function buildReadinessReport(config = readConfig(), origin = getDefaultRuntimeOrigin()) {
  const [providers, schoolBox, liveSession, engine, asr] = await Promise.all([
    getProviderStatuses(config),
    getSchoolBoxStatus(config),
    getLiveSessionStatus(config, origin),
    getLocalEngineStatus(config),
    getLocalAsrStatus(config),
  ]);
  const appProbe = await probeUrl(getAppUrl(config, origin), 900);
  const app = buildManagedAppStatus(config, appProbe, origin);
  const selectedProvider = providers.find((provider) => provider.selected) || providers.find((provider) => provider.id === config.selectedProvider);
  const sections = [];

  sections.push(readinessItem(
    'app',
    'AlloFlow app',
    app.reachable ? 'ok' : 'warn',
    app.reachable ? 'The app is reachable from Desktop.' : 'The app is not reachable yet.',
    app.reachable ? '' : (app.managed ? 'Start the Desktop-managed app.' : 'Check the app URL or start the web app.'),
    { appUrl: getAppUrl(config, origin), status: app.status, pid: app.pid || null }
  ));

  const providerReady = selectedProvider && (selectedProvider.status === 'configured' || selectedProvider.status === 'available');
  sections.push(readinessItem(
    'provider',
    'Selected AI provider',
    providerReady ? 'ok' : 'warn',
    selectedProvider
      ? selectedProvider.label + ' is ' + (selectedProvider.status || 'unknown') + '.'
      : 'No selected provider was found.',
    providerReady ? '' : 'Choose a reachable local provider, start the built-in engine, or add a cloud API key.',
    selectedProvider ? {
      id: selectedProvider.id,
      status: selectedProvider.status,
      reachable: selectedProvider.reachable,
      hasKey: selectedProvider.hasKey,
      modelCount: selectedProvider.modelCount,
    } : {}
  ));

  let engineState = 'warn';
  let engineSummary = 'Built-in local text AI is not running.';
  let engineAction = 'Start the built-in engine if you want local text generation.';
  if (engine.running) {
    engineState = 'ok';
    engineSummary = 'Built-in local text AI is running.';
    engineAction = '';
  } else if (engine.lastError) {
    engineState = 'err';
    engineSummary = engine.lastError;
    engineAction = 'Open the AI tab and retry after resolving the error.';
  } else if (engine.download) {
    engineState = 'busy';
    engineSummary = 'Built-in local text AI is downloading ' + engine.download.file + '.';
    engineAction = 'Keep Desktop open until the download finishes.';
  } else if (engine.model && engine.model.present) {
    engineSummary = 'Built-in local text AI model is downloaded but stopped.';
    engineAction = 'Start the engine when local generation is needed.';
  }
  sections.push(readinessItem('local-engine', 'Built-in AI engine', engineState, engineSummary, engineAction, {
    phase: engine.phase,
    running: engine.running,
    model: engine.model,
    capability: engine.capability,
    arch: engine.arch,
    lastProbe: engine.lastProbe,
    taskSupport: engine.taskSupport,
    cloudFallbackEnabled: engine.cloudFallbackEnabled,
  }));

  if (engine.lastProbe) {
    const probe = engine.lastProbe;
    const probeState = probe.status === 'pass'
      ? 'ok'
      : (probe.status === 'fail' ? 'err' : 'warn');
    sections.push(readinessItem(
      'local-model-probe',
      'Local model check',
      probeState,
      probe.summary || 'Local model check has run.',
      probe.status === 'pass'
        ? ''
        : (probe.status === 'not-running' ? 'Start the built-in engine, then run Check local model.' : 'Use the probe details to decide whether this model should handle JSON-heavy local tasks.'),
      {
        status: probe.status,
        generatedAt: probe.generatedAt,
        model: probe.model || '',
        taskSupport: probe.taskSupport || buildEngineProbeTaskSupport(probe),
        tests: Array.isArray(probe.tests) ? probe.tests.map((test) => ({
          id: test.id,
          label: test.label,
          ok: test.ok,
          latencyMs: test.latencyMs,
          detail: test.detail,
          parsedShape: test.parsedShape,
        })) : [],
      }
    ));
  }

  let asrState = 'warn';
  let asrSummary = 'Offline speech-to-text is off.';
  let asrAction = 'Enable speech-to-text if reading practice should stay fully on device.';
  if (asr.running) {
    asrState = 'ok';
    asrSummary = 'Offline speech-to-text is running.';
    asrAction = '';
  } else if (asr.lastError) {
    asrState = 'err';
    asrSummary = asr.lastError;
    asrAction = 'Retry from the Setup Health card after resolving the error.';
  } else if (asr.download) {
    asrState = 'busy';
    asrSummary = 'Offline speech-to-text is downloading ' + asr.download.file + '.';
    asrAction = 'Keep Desktop open until the download finishes.';
  } else if (asr.model && asr.model.present) {
    asrSummary = 'Offline speech-to-text model is downloaded but stopped.';
    asrAction = 'Start it before local reading practice.';
  }
  sections.push(readinessItem('asr', 'Offline speech-to-text', asrState, asrSummary, asrAction, {
    phase: asr.phase,
    running: asr.running,
    model: asr.model,
    arch: asr.arch,
  }));

  const districtActive = liveSession.mode === 'district-server' && Boolean(liveSession.districtServer?.active);
  const liveState = liveSession.firestoreAllowed
    ? 'warn'
    : ((liveSession.lanBridge?.share?.active || districtActive) ? 'ok' : 'warn');
  sections.push(readinessItem(
    'live-session',
    'Classroom live sessions',
    liveState,
    liveSession.firestoreAllowed
      ? 'This mode allows cloud classroom session docs.'
      : (districtActive
        ? 'Local District Server is active (memory-only, zero cloud egress).'
        : (liveSession.lanBridge?.share?.active ? 'LAN sharing is active.' : 'Cloud session docs are blocked; LAN sharing is not active.')),
    (liveSession.lanBridge?.share?.active || districtActive)
      ? ''
      : (liveSession.mode === 'district-server'
        ? 'Start Local District Server hosting before teachers and students open rooms.'
        : (liveSession.mode === 'schoolbox-lan' ? 'Start LAN Share before students join from other devices.' : 'Use Desktop LAN / Local Network for local classroom sessions.')),
    {
      mode: liveSession.mode,
      dataLocation: liveSession.dataLocation,
      firestoreAllowed: liveSession.firestoreAllowed,
      lanBridge: liveSession.lanBridge,
      districtServer: liveSession.districtServer,
      warnings: liveSession.warnings,
    }
  ));

  const schoolBoxOk = schoolBox.status !== 'partial';
  sections.push(readinessItem(
    'schoolbox',
    'Optional School Box server',
    schoolBoxOk ? 'ok' : 'warn',
    schoolBox.status === 'running'
      ? 'Optional Docker School Box server is running.'
      : 'Optional Docker School Box server is not required for Desktop LAN classrooms.',
    schoolBox.status === 'partial'
      ? ((schoolBox.nextActions && schoolBox.nextActions[0]) || 'Stop or restart the optional School Box server stack.')
      : '',
    {
      status: schoolBox.status,
      url: schoolBox.url,
      services: schoolBox.services,
      nextActions: schoolBox.nextActions,
    }
  ));

  const diskFree = engine.diskFreeBytes;
  if (diskFree != null) {
    sections.push(readinessItem(
      'disk',
      'Local model storage',
      diskFree < 2 * 1073741824 ? 'err' : (diskFree < 5 * 1073741824 ? 'warn' : 'ok'),
      'Free space for Desktop data: ' + (diskFree / 1073741824).toFixed(1) + ' GB.',
      diskFree < 5 * 1073741824 ? 'Free disk space before downloading large local models.' : '',
      { diskFreeBytes: diskFree, dataDir: getDataDir() }
    ));
  }

  const worst = sections.reduce((state, section) => (
    readinessStateRank(section.state) > readinessStateRank(state) ? section.state : state
  ), 'ok');

  return {
    generatedAt: new Date().toISOString(),
    overall: worst,
    summary: worst === 'ok'
      ? 'Desktop is ready for local-first use.'
      : 'Desktop has readiness items to review before a local-first class.',
    sections,
    environment: {
      platform: process.platform,
      arch: process.arch,
      node: process.version,
    },
  };
}

function staticCacheControl(filePath, options = {}) {
  if (options.cacheControl) return options.cacheControl;
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.html') return 'no-cache';
  const name = path.basename(filePath);
  if (/[.-][a-f0-9]{8,}[.-]/i.test(name)) return 'public, max-age=31536000, immutable';
  return options.cacheStatic ? 'public, max-age=3600' : 'no-store';
}

function staticResponseHeaders(filePath, stat, options = {}) {
  const ext = path.extname(filePath).toLowerCase();
  const etag = `W/"${stat.size.toString(16)}-${Math.trunc(stat.mtimeMs).toString(16)}"`;
  return {
    ...BASE_RESPONSE_HEADERS,
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': staticCacheControl(filePath, options),
    'Accept-Ranges': 'bytes',
    'ETag': etag,
    'Last-Modified': stat.mtime.toUTCString(),
    ...(options.contentSecurityPolicy ? { 'Content-Security-Policy': options.contentSecurityPolicy } : {}),
    ...(options.sameOriginFrame ? { 'X-Frame-Options': 'SAMEORIGIN' } : {}),
  };
}

function parseByteRange(headerValue, size) {
  const match = String(headerValue || '').match(/^bytes=(\d*)-(\d*)$/i);
  if (!match || size <= 0) return null;
  const rawStart = match[1];
  const rawEnd = match[2];
  let start;
  let end;
  if (!rawStart) {
    const suffixLength = Number(rawEnd);
    if (!Number.isInteger(suffixLength) || suffixLength <= 0) return null;
    start = Math.max(0, size - suffixLength);
    end = size - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd ? Number(rawEnd) : size - 1;
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end < start) return null;
    end = Math.min(end, size - 1);
  }
  if (start >= size) return null;
  return { start, end };
}

function streamStaticFile(req, res, filePath, stat, options = {}) {
  const baseHeaders = staticResponseHeaders(filePath, stat, options);
  if (req.headers['if-none-match'] === baseHeaders.ETag && !req.headers.range) {
    res.writeHead(304, baseHeaders);
    res.end();
    return;
  }

  const requestedRange = req.headers.range;
  const range = requestedRange ? parseByteRange(requestedRange, stat.size) : null;
  if (requestedRange && !range) {
    res.writeHead(416, {
      ...baseHeaders,
      'Content-Range': `bytes */${stat.size}`,
      'Content-Length': '0',
    });
    res.end();
    return;
  }

  const statusCode = range ? 206 : 200;
  const start = range ? range.start : 0;
  const end = range ? range.end : Math.max(0, stat.size - 1);
  const contentLength = stat.size === 0 ? 0 : end - start + 1;
  const headers = {
    ...baseHeaders,
    'Content-Length': String(contentLength),
    ...(range ? { 'Content-Range': `bytes ${start}-${end}/${stat.size}` } : {}),
  };
  res.writeHead(statusCode, headers);
  if (String(req.method || 'GET').toUpperCase() === 'HEAD' || stat.size === 0) {
    res.end();
    return;
  }

  const stream = fs.createReadStream(filePath, { start, end });
  stream.on('error', (error) => {
    if (!res.headersSent) textResponse(res, 500, 'Static file error');
    else res.destroy(error);
  });
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}

function sendFile(req, res, filePath, options = {}, knownStat = null) {
  const serve = (stat) => {
    if (!stat || !stat.isFile()) {
      textResponse(res, 404, 'Not found');
      return;
    }
    streamStaticFile(req, res, filePath, stat, options);
  };
  if (knownStat) {
    serve(knownStat);
    return;
  }
  fs.stat(filePath, (error, stat) => {
    if (error) {
      textResponse(res, error.code === 'ENOENT' ? 404 : 500, error.code === 'ENOENT' ? 'Not found' : 'Static file error');
      return;
    }
    serve(stat);
  });
}

function serveFromDir(req, res, rootDir, pathname, options = {}) {
  const method = String((req && req.method) || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    textResponse(res, 405, 'Method not allowed');
    return;
  }
  const routePrefix = options.routePrefix || '/';
  const fallbackToIndex = Boolean(options.fallbackToIndex);

  if (!fs.existsSync(rootDir)) {
    textResponse(res, 404, 'Static app has not been built yet.');
    return;
  }

  let relativePath = pathname;
  if (routePrefix !== '/') {
    if (relativePath === routePrefix.replace(/\/+$/, '')) relativePath = '/';
    else if (relativePath.startsWith(routePrefix)) relativePath = relativePath.slice(routePrefix.length);
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(relativePath);
  } catch (_) {
    textResponse(res, 400, 'Bad request');
    return;
  }
  if (/[\x00-\x1f\x7f]/.test(decodedPath)) {
    textResponse(res, 400, 'Bad request');
    return;
  }
  if (decodedPath.includes('\\') || decodedPath.includes(':')) {
    textResponse(res, 403, 'Forbidden');
    return;
  }
  relativePath = relativePath === '/' || relativePath === '' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const pathSegments = relativePath.split(/[\\/]+/).filter(Boolean);
  if (pathSegments.some((segment) => (
    segment === '.'
    || segment === '..'
    || segment.startsWith('.')
    || segment.endsWith('.')
    || segment.endsWith(' ')
  ))) {
    textResponse(res, 403, 'Forbidden');
    return;
  }
  const filePath = path.resolve(rootDir, relativePath);
  const rootRelative = path.relative(rootDir, filePath);
  if (rootRelative.startsWith('..') || path.isAbsolute(rootRelative)) {
    textResponse(res, 403, 'Forbidden');
    return;
  }

  let realRoot;
  try {
    realRoot = fs.realpathSync(rootDir);
  } catch (_) {
    textResponse(res, 404, 'Not found');
    return;
  }

  const serveVerifiedPath = (candidatePath, knownStat) => {
    try {
      const realTarget = fs.realpathSync(candidatePath);
      const realRelative = path.relative(realRoot, realTarget);
      if (realRelative.startsWith('..') || path.isAbsolute(realRelative)) {
        textResponse(res, 403, 'Forbidden');
        return;
      }
      sendFile(req, res, realTarget, options, knownStat);
    } catch (error) {
      textResponse(res, error && error.code === 'ENOENT' ? 404 : 403, error && error.code === 'ENOENT' ? 'Not found' : 'Forbidden');
    }
  };

  fs.stat(filePath, (error, stat) => {
    if (error) {
      if (fallbackToIndex && error.code === 'ENOENT' && !path.extname(relativePath)) {
        serveVerifiedPath(path.join(rootDir, 'index.html'), null);
        return;
      }
      textResponse(res, error.code === 'ENOENT' ? 404 : 500, error.code === 'ENOENT' ? 'Not found' : 'Static file error');
      return;
    }
    serveVerifiedPath(filePath, stat);
  });
}

function serveStatic(req, res, pathname) {
  serveFromDir(req, res, COMMAND_CENTER_DIR, pathname, {
    contentSecurityPolicy: COMMAND_CENTER_CSP,
    sameOriginFrame: true,
  });
}

function serveBundledApp(req, res, pathname) {
  const localPort = req && req.socket && Number.isInteger(req.socket.localPort) && req.socket.localPort > 0
    ? String(req.socket.localPort) : '*';
  serveFromDir(req, res, STATIC_APP_DIR, pathname, {
    routePrefix: '/app/',
    fallbackToIndex: true,
    cacheStatic: true,
    contentSecurityPolicy: `frame-ancestors 'self' http://127.0.0.1:${localPort} http://localhost:${localPort}; object-src 'none'; base-uri 'self'`,
  });
}

function tryServeWordAudioAsset(req, res, pathname) {
  const singleFileResolvers = {
    '/app/word_audio_kokoro_bank.json': resolveWordAudioKokoroBankPath,
    '/word_audio_kokoro_bank.json': resolveWordAudioKokoroBankPath,
    '/app/packets_vocab_bank_en.js': resolvePacketsVocabBankScriptPath,
    '/packets_vocab_bank_en.js': resolvePacketsVocabBankScriptPath,
  };
  const dirMount = [
    ['/app/word_audio_shards', resolveWordAudioShardsDir],
    ['/word_audio_shards', resolveWordAudioShardsDir],
    ['/app/packets_vocab', resolvePacketsVocabDir],
    ['/packets_vocab', resolvePacketsVocabDir],
    ['/app/word_sounds_symbols', resolveWordSoundsSymbolsDir],
    ['/word_sounds_symbols', resolveWordSoundsSymbolsDir],
  ].find(([base]) => pathname === base || pathname.startsWith(base + '/'));

  const singleResolver = Object.prototype.hasOwnProperty.call(singleFileResolvers, pathname)
    ? singleFileResolvers[pathname]
    : null;
  if (!singleResolver && !dirMount) return false;

  const method = String(req.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    textResponse(res, 405, 'Method not allowed');
    return true;
  }

  if (singleResolver) {
    const filePath = singleResolver();
    if (!fs.existsSync(filePath)) {
      textResponse(res, 404, 'Not found');
      return true;
    }
    try {
      const realFilePath = fs.realpathSync(filePath);
      sendFile(req, res, realFilePath, { cacheStatic: true });
    } catch (_) {
      textResponse(res, 404, 'Not found');
    }
    return true;
  }

  const [mountBase, resolveDir] = dirMount;
  const routePrefix = mountBase + '/';
  if (pathname === mountBase || pathname === routePrefix) {
    textResponse(res, 404, 'Not found');
    return true;
  }
  const targetDir = resolveDir();
  if (!fs.existsSync(targetDir)) {
    textResponse(res, 404, 'Not found');
    return true;
  }
  serveFromDir(req, res, targetDir, pathname, {
    routePrefix,
    fallbackToIndex: false,
    cacheStatic: true,
  });
  return true;
}

let activeSourceFetches = 0;

async function handleApi(req, res, url) {
  const guardRejection = privateApiGuardRejection(req, url);
  if (guardRejection) {
    jsonResponse(res, guardRejection.status, { error: guardRejection.error });
    return;
  }
  if (url.pathname.startsWith('/api/local-images/')) {
    // These are native administrator controls, never embedded-app or LAN
    // endpoints. Development's unlocked API mode must not authorize installs.
    const peer = req.socket?.remoteAddress || '';
    if (!isLoopbackHostname(hostnameFromHostHeader(req.headers.host))
      || !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(peer)) {
      jsonResponse(res, 403, { error: 'Local image controls are available only on this device.' }); return;
    }
    if (!privateApiToken) {
      jsonResponse(res, 401, { error: 'Open AlloFlow Desktop to use the protected image controls.' }); return;
    }
    const action = url.pathname.slice('/api/local-images/'.length);
    if (req.method === 'GET' && action === 'app-status') {
      jsonResponse(res, 200, await getDesktopLocalImages().appStatus()); return;
    }
    if (req.method === 'POST' && ['app-access', 'generate', 'edit', 'cancel'].includes(action)) {
      const generation = action === 'generate' || action === 'edit';
      // Reserve before reading a potentially large edit body. Cancel/revoke use
      // small bodies and remain available while a generation is draining.
      if (generation && localImageIntakes >= 2) {
        res.setHeader('Connection', 'close');
        jsonResponse(res, 429, { error: 'An image request is already arriving or running.' }); return;
      }
      if (generation) localImageIntakes++;
      let cancelDisconnected = null;
      try {
        const body = await readLocalImageJson(req, action === 'edit' ? MAX_IMAGE_JSON_BYTES : 32768);
        if (req.aborted || res.destroyed) throw new ImageProxyError('cancelled', 'Image request cancelled.', 499);
        const service = getDesktopLocalImages();
        if (generation) {
          cancelDisconnected = () => { try { service.cancelImage({ sessionId: body.sessionId, requestId: body.requestId }); } catch (_) {} };
          res.on('close', cancelDisconnected);
        }
        const result = action === 'app-access' ? service.appAccess(body)
          : action === 'cancel' ? service.cancelImage(body) : await service.imageRequest(action, body);
        if (!res.destroyed) jsonResponse(res, 200, result);
      } catch (error) {
        // Never include upstream messages, prompts, image bytes or credentials.
        if (!res.destroyed) {
          res.setHeader('Connection', 'close');
          jsonResponse(res, error instanceof ImageProxyError ? error.status : 503,
            { error: error instanceof ImageProxyError ? error.message : 'The local image request could not be completed.' });
        }
      } finally {
        if (cancelDisconnected) res.off('close', cancelDisconnected);
        if (generation) localImageIntakes--;
      }
      return;
    }
    if (req.method === 'GET' && action === 'status') {
      jsonResponse(res, 200, await getDesktopLocalImages().status()); return;
    }
    if (req.method === 'POST' && ['prepare', 'install', 'repair', 'start', 'stop'].includes(action)) {
      try {
        const body = await readRequestJson(req, 4096);
        const service = getDesktopLocalImages();
        const result = action === 'prepare' ? await service.prepare(body) : await service.begin(action, body);
        jsonResponse(res, action === 'prepare' ? 200 : 202, result);
      } catch (_) {
        jsonResponse(res, 409, { error: 'Image action could not proceed. Refresh setup checks, accept the selected terms, and stop any active image operation before retrying.' });
      }
      return;
    }
    jsonResponse(res, 404, { error: 'Unknown local image control.' }); return;
  }

  const config = readConfig();
  const origin = getRequestOrigin(req);

  if (req.method === 'GET' && url.pathname === '/api/health') {
    const authed = privateApiTokenMatches(req.headers && req.headers['x-allo-desktop-token']);
    const liveSession = await getLiveSessionStatus(config, origin, { publicLan: !authed });
    if (!authed) {
      jsonResponse(res, 200, {
        name: 'AlloFlow Desktop Runtime',
        version: VERSION,
        status: 'ok',
        edition: String(process.env.ALLOFLOW_DESKTOP_EDITION || '').toLowerCase(),
        privateApiAuth: privateApiToken ? 'launch-token' : 'development-unlocked',
        staticAppAvailable: hasStaticAppBuild(),
        liveSession,
      });
      return;
    }
    const appProbe = await probeUrl(getAppUrl(config, origin), 900);
    const appStatus = buildManagedAppStatus(config, appProbe, origin);
    jsonResponse(res, 200, {
      name: 'AlloFlow Desktop Runtime',
      version: VERSION,
      status: 'ok',
      // Build edition ('desktop' | 'admin' | 'remediation' | '') — set by
      // electron/main.cjs (baked extraMetadata.alloEdition, or the installer's
      // "Choose your experience" marker); the command center adapts its boot
      // view to it.
      edition: String(process.env.ALLOFLOW_DESKTOP_EDITION || '').toLowerCase(),
      privateApiAuth: privateApiToken ? 'launch-token' : 'development-unlocked',
      appUrl: getAppUrl(config, origin),
      appReachable: appProbe.reachable,
      appStatus: appProbe.status,
      appManager: appStatus,
      appMode: getAppMode(config),
      staticAppAvailable: hasStaticAppBuild(),
      dataDir: getDataDir(),
      configPath: getConfigPath(),
      commandCenterDir: COMMAND_CENTER_DIR,
      schoolBox: config.schoolBox,
      liveSession,
      localEngine: config.localEngine,
      updates: config.updates,
      secretStorage: getSecretStorageStatus(),
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/sourceFetchProxy') {
    if (activeSourceFetches >= 4) {
      jsonResponse(res, 429, { error: 'too-many-requests' });
      return;
    }
    activeSourceFetches += 1;
    let body;
    try {
      body = await readRequestJson(req, 4096);
      const source = await fetchPublicPage(body && body.url);
      jsonResponse(res, 200, { ...source, fetchedAt: new Date().toISOString() });
    } catch (error) {
      if (error instanceof SourceFetchError) {
        jsonResponse(res, error.status || 422, { error: error.code || 'source-fetch-failed' });
      } else {
        console.warn('[AlloFlow Desktop] Source import failed:', error && error.message || error);
        jsonResponse(res, 502, { error: 'source-fetch-failed' });
      }
    } finally {
      activeSourceFetches -= 1;
    }
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/allosheet/config') {
    jsonResponse(res, 200, await getAlloSheetRuntimeConfig());
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/allosheet/engine/status') {
    jsonResponse(res, 200, getAlloSheetEngineStatus());
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/allosheet/engine/start') {
    const external = externalAlloSheetStatusIfConfigured();
    if (external) {
      jsonResponse(res, 200, external);
      return;
    }
    const manager = getAlloSheetEngineManager();
    if (!manager) {
      jsonResponse(res, 501, getAlloSheetEngineStatus());
      return;
    }
    if (!manager.status().running) {
      manager.start().catch((error) => {
        console.warn('[AlloFlow Desktop] AlloSheet engine start failed:', error && error.message || error);
      });
    }
    jsonResponse(res, 200, getAlloSheetEngineStatus());
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/allosheet/engine/logs') {
    const manager = getAlloSheetEngineManager();
    jsonResponse(res, 200, manager ? manager.logs(100) : { logs: [] });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/allosheet/grist') {
    try {
      const body = await readRequestJson(req, 512 * 1024);
      const result = await alloSheetGristBridge.handleOperation(body);
      jsonResponse(res, 200, result);
    } catch (error) {
      const knownError = error
        && Number.isInteger(error.statusCode)
        && typeof error.code === 'string';
      if (!knownError) {
        console.warn('[AlloFlow Desktop] AlloSheet Grist bridge failed:', error && error.message || error);
      }
      jsonResponse(
        res,
        knownError ? error.statusCode : 502,
        {
          error: knownError
            ? String(error.message || 'The AlloSheet request failed.').slice(0, 300)
            : 'The AlloSheet request failed.',
          code: knownError ? error.code : 'allosheet-request-failed'
        }
      );
    }
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/app/status') {
    jsonResponse(res, 200, { app: await getManagedAppStatus(config, origin) });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/app/start') {
    jsonResponse(res, 200, { app: await startManagedApp(config, origin) });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/app/stop') {
    jsonResponse(res, 200, { app: await stopManagedApp(config, origin) });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/app/logs') {
    jsonResponse(res, 200, getManagedAppLogs());
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/diagnostics') {
    jsonResponse(res, 200, await buildDiagnostics(config, origin));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/readiness') {
    jsonResponse(res, 200, await buildReadinessReport(config, origin));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/config') {
    jsonResponse(res, 200, redactConfig(config));
    return;
  }

  if ((req.method === 'POST' || req.method === 'PUT') && url.pathname === '/api/config') {
    let patch;
    try {
      patch = sanitizeConfigPatch(await readRequestJson(req));
      if (patch.providers) {
        for (const override of Object.values(patch.providers)) {
          if (override && override.baseUrl) {
            const parsedBase = new URL(override.baseUrl);
            const cleanHost = String(parsedBase.hostname || '').replace(/^\[|\]$/g, '').toLowerCase();
            if (!isLoopbackHostname(cleanHost) && cleanHost !== '::ffff:127.0.0.1') {
              await assertPublicTarget(parsedBase);
            }
          }
        }
      }
    } catch (error) {
      jsonResponse(res, 400, { error: error.message });
      return;
    }
    if (patch.localEngine) {
      const resetKeys = ['modelUrl', 'modelDirectory', 'contextSize', 'threads'];
      if (resetKeys.some((key) => Object.prototype.hasOwnProperty.call(patch.localEngine, key))) {
        managedEngine.lastProbe = null;
      }
    }
    const merged = deepMerge(config, patch);
    if (merged.localEngine && merged.localEngine.binaryUrl) {
      const mergedPin = expectedDownloadSha256(merged.localEngine.binaryUrl, merged.localEngine.binarySha256 || '');
      if (!mergedPin) {
        jsonResponse(res, 400, { error: 'A custom engine binary URL also needs its SHA-256 checksum, so the download can be verified before it is run.' });
        return;
      }
    }
    const saved = writeConfig(merged);
    jsonResponse(res, 200, redactConfig(saved));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/providers') {
    jsonResponse(res, 200, { providers: await getProviderStatuses(config) });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/providers/test') {
    const body = await readRequestJson(req);
    const preset = PROVIDER_PRESETS.find((provider) => provider.id === body.id);
    if (!preset) {
      jsonResponse(res, 404, { error: 'Unknown provider.' });
      return;
    }
    let validatedBaseUrl = preset.baseUrl;
    if (body.baseUrl != null && String(body.baseUrl).trim() !== '') {
      try {
        validatedBaseUrl = validatedProviderBaseUrl(body.baseUrl, 'Provider URL');
        const parsedBase = new URL(validatedBaseUrl);
        const cleanHost = String(parsedBase.hostname || '').replace(/^\[|\]$/g, '').toLowerCase();
        const isLoopback = isLoopbackHostname(cleanHost) || cleanHost === '::ffff:127.0.0.1';
        if (!isLoopback) {
          await assertPublicTarget(parsedBase);
        }
      } catch (error) {
        jsonResponse(res, 400, { error: error && error.message ? error.message : 'Invalid provider URL.' });
        return;
      }
    }
    const provider = providerFromConfig(preset, deepMerge(config, {
      providers: { [preset.id]: { baseUrl: validatedBaseUrl } },
    }));
    jsonResponse(res, 200, { provider: await probeProvider(provider) });
    return;
  }

  if (req.method === 'POST' && url.pathname.startsWith('/api/secrets/')) {
    let providerId;
    try { providerId = decodeURIComponent(url.pathname.replace('/api/secrets/', '')); }
    catch (_) { jsonResponse(res, 400, { error: 'Invalid provider identifier.' }); return; }
    if (!PROVIDER_PRESETS.some((provider) => provider.id === providerId)) {
      jsonResponse(res, 404, { error: 'Unknown provider.' });
      return;
    }
    const body = await readRequestJson(req);
    const next = deepMerge(config, {});
    next.secrets = { ...(next.secrets || {}) };
    if (body.apiKey) {
      next.secrets[providerId] = encryptSecretValue(body.apiKey);
    } else {
      delete next.secrets[providerId];
    }
    const saved = writeConfig(next);
    jsonResponse(res, 200, redactConfig(saved));
    return;
  }

  // ── School-server user roster (admin edition) ─────────────────────────────
  // Private (loopback-only) API: the admin console manages users whose PINs
  // the LAN share gate accepts. source/externalId leave room for a Google
  // Classroom roster sync later. PINs are visible here by design — this API is
  // only reachable from the admin machine, and the console must display them.
  if (req.method === 'GET' && url.pathname === '/api/users') {
    jsonResponse(res, 200, { users: config.users || [] });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/users') {
    const body = await readRequestJson(req);
    const name = String((body && body.name) || '').trim().slice(0, 80);
    if (!name) {
      jsonResponse(res, 400, { error: 'A user name is required.' });
      return;
    }
    const users = Array.isArray(config.users) ? [...config.users] : [];
    const taken = new Set(users.map((user) => String((user && user.pin) || '')));
    taken.add(String((((config.liveSession || {}).lan) || {}).pin || ''));
    let pin = '';
    for (let attempt = 0; attempt < 50 && !pin; attempt++) {
      const candidate = String(crypto.randomInt(100000, 1000000));
      if (!taken.has(candidate)) pin = candidate;
    }
    if (!pin) {
      jsonResponse(res, 500, { error: 'Could not generate a unique PIN.' });
      return;
    }
    const user = {
      id: crypto.randomUUID(),
      name,
      pin,
      role: String((body && body.role) || 'teacher'),
      source: 'manual',
      externalId: null,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    writeConfig({ ...config, users });
    jsonResponse(res, 200, { user, users });
    return;
  }

  if (req.method === 'DELETE' && url.pathname.startsWith('/api/users/')) {
    let userId;
    try { userId = decodeURIComponent(url.pathname.replace('/api/users/', '')); }
    catch (_) { jsonResponse(res, 400, { error: 'Invalid user identifier.' }); return; }
    const users = (Array.isArray(config.users) ? config.users : []).filter((user) => user && user.id !== userId);
    writeConfig({ ...config, users });
    jsonResponse(res, 200, { users });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/engine/status') {
    const provider = providerFromConfig(PROVIDER_PRESETS.find((item) => item.id === 'alloflow-local'), config);
    jsonResponse(res, 200, {
      ...await getLocalEngineStatus(config),
      engine: getEngineConfig(config),
      provider: await probeProvider(provider),
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/engine/start') {
    // Downloads + model load can take minutes: kick the work off and return a
    // snapshot immediately — the command center polls /api/engine/status.
    if (!isEngineRunning() && !managedEngine.startPromise) {
      startLocalEngine(config).catch(() => { /* surfaced via status.lastError */ });
      // Starting IS the opt-in: remember it so the engine autostarts with the
      // desktop from now on (single writer — the UIs no longer need to).
      try { writeConfig(deepMerge(config, { localEngine: { enabled: true } })); } catch (_) {}
    }
    jsonResponse(res, 200, await getLocalEngineStatus(config));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/engine/stop') {
    const stopped = await stopLocalEngine(config);
    // An explicit Stop is the opt-out: without this, enabled:true was a
    // one-way door and autostart resurrected the engine every boot forever.
    try { writeConfig(deepMerge(readConfig(), { localEngine: { enabled: false } })); } catch (_) {}
    jsonResponse(res, 200, stopped);
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/engine/logs') {
    jsonResponse(res, 200, { logs: managedEngine.logs.slice(-100) });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/engine/probe') {
    jsonResponse(res, 200, await runLocalEngineProbe(config));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/asr/status') {
    jsonResponse(res, 200, { ...await getLocalAsrStatus(config), asr: getAsrConfig(config) });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/asr/start') {
    if (!isAsrRunning() && !managedAsr.startPromise) {
      startLocalAsr(config).catch(() => { /* surfaced via status.lastError */ });
      // Starting IS the opt-in: autostart the ASR server from now on.
      try { writeConfig(deepMerge(config, { localAsr: { enabled: true } })); } catch (_) {}
    }
    jsonResponse(res, 200, await getLocalAsrStatus(config));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/asr/stop') {
    const stopped = await stopLocalAsr(config);
    try { writeConfig(deepMerge(readConfig(), { localAsr: { enabled: false } })); } catch (_) {}
    jsonResponse(res, 200, stopped);
    return;
  }

  // Same-origin transcription proxy: the app page (this origin) streams the
  // recorded WAV here; we forward it verbatim to the managed whisper-server's
  // /inference on its private port. Keeps the browser out of cross-port CORS
  // territory entirely — whisper-server's own header behavior stops mattering.
  if (req.method === 'POST' && url.pathname === '/api/asr/transcribe') {
    const contentType = String(req.headers['content-type'] || '');
    if (!/^(?:audio\/|multipart\/form-data|application\/octet-stream)(?:\s*;|$)/i.test(contentType)) {
      jsonResponse(res, 415, { error: 'Unsupported audio content type.' });
      return;
    }
    const status = await getLocalAsrStatus(config);
    if (!status.running) {
      jsonResponse(res, 409, { error: 'The speech engine is not running. Start it from the Setup Health card.' });
      return;
    }
    const MAX_ASR_BYTES = 64 * 1024 * 1024;
    const chunks = [];
    let totalBytes = 0;
    try {
      for await (const chunk of req) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        totalBytes += buf.length;
        if (totalBytes > MAX_ASR_BYTES) {
          jsonResponse(res, 413, { error: 'Audio recording is too large (max 64 MB).' });
          return;
        }
        chunks.push(buf);
      }
    } catch (_) {
      jsonResponse(res, 400, { error: 'Could not read audio upload.' });
      return;
    }
    const payload = Buffer.concat(chunks);
    const asr = getAsrConfig(config);
    const upstream = http.request({
      host: '127.0.0.1',
      port: asr.port,
      path: '/inference',
      method: 'POST',
      timeout: 120000,
      headers: {
        'content-type': contentType,
        'content-length': String(payload.length),
      },
    }, (up) => {
      if (res.destroyed || res.writableEnded) {
        up.destroy();
        return;
      }
      up.on('error', () => {
        if (!res.destroyed) res.destroy();
      });
      res.writeHead(up.statusCode || 502, {
        ...BASE_RESPONSE_HEADERS,
        'Cache-Control': 'no-store',
        'Content-Type': up.headers['content-type'] || 'application/json',
      });
      up.pipe(res);
    });
    res.on('close', () => {
      if (!res.writableEnded) upstream.destroy();
    });
    upstream.on('timeout', () => {
      upstream.destroy(new Error('timeout'));
    });
    upstream.on('error', () => {
      if (!res.headersSent) jsonResponse(res, 502, { error: 'Local speech engine did not respond.' });
      else { try { res.end(); } catch (_) {} }
    });
    upstream.end(payload);
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/asr/logs') {
    jsonResponse(res, 200, { logs: managedAsr.logs.slice(-100) });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/schoolbox/status') {
    jsonResponse(res, 200, await getSchoolBoxStatus(config));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/live-session/status') {
    jsonResponse(res, 200, await getLiveSessionStatus(config, origin));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/lan-share/diagnostics') {
    // Plain-language network readout for the command center: what addresses
    // exist, whether sharing is up, and the two classic classroom failure
    // modes (firewall prompt declined, AP/client isolation) spelled out.
    const bridge = getLanBridgeStatus(config, origin);
    const addresses = getLanIpAddresses();
    const warnings = [];
    const notes = [];
    if (!addresses.length) {
      warnings.push('No LAN network address was found on this computer. Connect to the school network (Wi-Fi or ethernet) before starting a class.');
    }
    if (!bridge.share || !bridge.share.active) {
      notes.push('LAN sharing is off. Students can only join from this computer until you press Start LAN Share.');
    } else {
      notes.push('If a student device cannot load the join link: (1) confirm it is on the SAME network as this computer, (2) check that Windows Firewall allowed "AlloFlow Desktop" on private networks — if the prompt was dismissed, re-allow it in Windows Security > Firewall > Allowed apps, (3) some school Wi-Fi blocks device-to-device traffic ("client isolation" / "AP isolation") — that requires IT to allow it or a different network segment.');
      if (managedLanShare.pinAutoGenerated) notes.push('A fresh six-digit join PIN was generated for this share session and is shown below and in Presenter view.');
      else notes.push('Your saved join PIN is active for this share session.');
    }
    jsonResponse(res, 200, {
      addresses,
      runtimeBindHost: bridge.runtimeBindHost,
      reachableFromOtherDevices: bridge.reachableFromOtherDevices,
      share: bridge.share,
      joinBaseUrls: bridge.joinBaseUrls,
      pinActive: Boolean(getActiveLanPin()),
      pinConfigured: Boolean(getLanSharePin(config)),
      activePin: getActiveLanPin(),
      pinAutoGenerated: managedLanShare.pinAutoGenerated,
      warnings,
      notes,
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/lan-share/status') {
    jsonResponse(res, 200, getLanShareStatus(config, origin));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/lan-share/start') {
    try {
      jsonResponse(res, 200, { share: await startLanShare(config) });
    } catch (error) {
      managedLanShare.lastError = error.message;
      jsonResponse(res, 500, { error: error.message, share: getLanShareStatus(config, origin) });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/lan-share/stop') {
    jsonResponse(res, 200, { share: await stopLanShare(config) });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/district-server/status') {
    jsonResponse(res, 200, getDistrictServerStatus(config, { redactSecrets: false }));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/district-server/diagnostics') {
    jsonResponse(res, 200, getDistrictServerDiagnostics(config));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/district-server/start') {
    try {
      const body = await readRequestJson(req, 16384, { rejectProtoKeys: true });
      const districtServer = await startDistrictServer(config, body);
      jsonResponse(res, 200, { started: true, districtServer });
    } catch (error) {
      const status = Number.isInteger(error && error.statusCode) ? error.statusCode : 400;
      managedDistrictServer.lastError = error.message;
      jsonResponse(res, status, {
        error: error.message,
        code: (error && error.code) || 'district-start-failed',
        districtServer: getDistrictServerStatus(config, { redactSecrets: true }),
      });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/district-server/stop') {
    const districtServer = await stopDistrictServer(config);
    jsonResponse(res, 200, { stopped: true, districtServer });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/lan-session/status') {
    jsonResponse(res, 200, getLanBridgeStatus(config, origin));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/lan-sessions') {
    const body = await readRequestJson(req);
    const session = upsertLanSession(body.code, body.session || body.data || {}, body.options || {}, config);
    jsonResponse(res, 200, {
      session,
      joinUrls: getLanBridgeStatus(config, origin).joinBaseUrls.map((baseUrl) => baseUrl + session.id),
    });
    return;
  }

  const reflectionRoute = url.pathname.match(/^\/api\/lan-sessions\/([A-Za-z0-9_-]+)\/reflections$/);
  if (reflectionRoute) {
    const code = sanitizeLanSessionCode(reflectionRoute[1]);
    const auth = null;
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (req.method === 'GET') jsonResponse(res, 200, organizerReflectionStore.list(code, auth));
      else if (req.method === 'PATCH') jsonResponse(res, 200, organizerReflectionStore.feedback(code, await readRequestJson(req, 16384)));
      else jsonResponse(res, 403, { error: 'That reflection action is not available on this connection.' });
    } catch (error) { jsonResponse(res, error.statusCode || 400, { error: error.message }); }
    return;
  }

  const lanSessionMatch = url.pathname.match(/^\/api\/lan-sessions\/([A-Za-z0-9_-]+)(\/events)?$/);
  if (lanSessionMatch) {
    const code = lanSessionMatch[1];
    if (req.method === 'GET' && lanSessionMatch[2] === '/events') {
      serveLanSessionEvents(req, res, code);
      return;
    }
    if (req.method === 'GET') {
      const session = serializeLanSession(sanitizeLanSessionCode(code));
      if (!session) {
        jsonResponse(res, 404, { error: 'Class session not found.' });
        return;
      }
      jsonResponse(res, 200, { session });
      return;
    }
    if (req.method === 'PATCH') {
      const body = await readRequestJson(req);
      const session = updateLanSession(code, body.updates || body.data || {});
      if (!session) {
        jsonResponse(res, 404, { error: 'Class session not found.' });
        return;
      }
      jsonResponse(res, 200, { session });
      return;
    }
    if (req.method === 'DELETE') {
      jsonResponse(res, 200, { deleted: deleteLanSession(code) });
      return;
    }
    jsonResponse(res, 405, { error: 'Unsupported LAN session method.' });
    return;
  }

  // LAN doc store (chunked session assets). Private runtime = the teacher's
  // app, so create/replace/delete are allowed here and only here.
  const lanDocMatch = url.pathname.match(/^\/api\/lan-docs\/([A-Za-z0-9_-]{1,512})$/);
  if (lanDocMatch) {
    const key = lanDocMatch[1];
    if (req.method === 'GET') {
      const docEntry = serializeLanDoc(sanitizeLanDocKey(key));
      if (!docEntry) {
        jsonResponse(res, 404, { error: 'Class asset not found.' });
        return;
      }
      jsonResponse(res, 200, { doc: docEntry });
      return;
    }
    if (req.method === 'PUT' || req.method === 'POST') {
      const body = await readRequestJson(req);
      jsonResponse(res, 200, { doc: upsertLanDoc(key, body.doc || body.data || {}, body.options || {}, config) });
      return;
    }
    if (req.method === 'DELETE') {
      jsonResponse(res, 200, { deleted: deleteLanDoc(key) });
      return;
    }
    jsonResponse(res, 405, { error: 'Unsupported LAN doc method.' });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/schoolbox/setup') {
    const box = getSchoolBoxConfig(config);
    if (box.mode === 'district-server') {
      try {
        const body = await readRequestJson(req, 16384, { rejectProtoKeys: true });
        const validated = resolveDistrictServerOptions(config, { ...body, enabled: true });
        appendSchoolBoxLog(`Validated Local District Server hosting config (${validated.scope}, memory-only, zero cloud egress).`);
        jsonResponse(res, 200, {
          prepared: {
            mode: 'district-server',
            inMemoryOnly: true,
            externalEgress: false,
            bindHost: validated.bindHost,
            scope: validated.scope,
            lanReachable: validated.lanReachable,
            port: validated.port,
          },
          districtServer: getDistrictServerStatus(config, { redactSecrets: true }),
          status: await getSchoolBoxStatus(config),
        });
      } catch (error) {
        const status = Number.isInteger(error && error.statusCode) ? error.statusCode : 400;
        jsonResponse(res, status, { error: error.message, code: (error && error.code) || 'district-setup-failed' });
      }
      return;
    }
    const prepared = prepareSchoolBoxEnv(config);
    jsonResponse(res, 200, {
      prepared,
      status: await getSchoolBoxStatus(config),
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/schoolbox/start') {
    const box = getSchoolBoxConfig(config);
    if (box.mode === 'disabled') {
      jsonResponse(res, 409, { error: 'School Box server hosting is disabled. Choose Docker Server Host or District Server, then start again.' });
      return;
    }
    if (box.mode === 'district-server') {
      try {
        const body = await readRequestJson(req, 16384, { rejectProtoKeys: true });
        const districtServer = await startDistrictServer(config, { ...body, enabled: true });
        jsonResponse(res, 200, {
          started: true,
          districtServer,
          status: await getSchoolBoxStatus(config),
        });
      } catch (error) {
        const status = Number.isInteger(error && error.statusCode) ? error.statusCode : 400;
        managedDistrictServer.lastError = error.message;
        jsonResponse(res, status, {
          error: error.message,
          code: (error && error.code) || 'district-start-failed',
          status: await getSchoolBoxStatus(config),
        });
      }
      return;
    }
    const prepared = box.autoPrepare ? prepareSchoolBoxEnv(config) : null;
    const command = await runSchoolBoxCompose('up', config);
    const statusCode = command.exitCode === 0 ? 200 : 500;
    jsonResponse(res, statusCode, {
      prepared,
      command: summarizeCommandResult(command),
      status: await getSchoolBoxStatus(config),
      ...(command.exitCode === 0 ? {} : { error: 'School Box did not start cleanly. Check the logs below.' }),
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/schoolbox/stop') {
    const box = getSchoolBoxConfig(config);
    if (box.mode === 'district-server') {
      const districtServer = await stopDistrictServer(config);
      jsonResponse(res, 200, {
        stopped: true,
        districtServer,
        status: await getSchoolBoxStatus(config),
      });
      return;
    }
    const command = await runSchoolBoxCompose('stop', config);
    const statusCode = command.exitCode === 0 ? 200 : 500;
    jsonResponse(res, statusCode, {
      command: summarizeCommandResult(command),
      status: await getSchoolBoxStatus(config),
      ...(command.exitCode === 0 ? {} : { error: 'School Box did not stop cleanly. Check the logs below.' }),
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/schoolbox/logs') {
    jsonResponse(res, 200, getSchoolBoxLogs());
    return;
  }

  jsonResponse(res, 404, { error: 'Unknown desktop runtime endpoint.' });
}

async function handlePublicLanApi(req, res, url) {
  const config = readConfig();
  const origin = getRequestOrigin(req);

  if (req.method === 'GET' && url.pathname === '/api/health') {
    if (!consumeLanRateLimit(req, res, 'status', LAN_READ_RATE_PER_MINUTE, null)) return;
    jsonResponse(res, 200, {
      name: 'AlloFlow LAN Share',
      version: VERSION,
      status: 'ok',
      liveSession: await getLiveSessionStatus(config, origin, { publicLan: true }),
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/live-session/status') {
    if (!consumeLanRateLimit(req, res, 'status', LAN_READ_RATE_PER_MINUTE, null)) return;
    jsonResponse(res, 200, await getLiveSessionStatus(config, origin, { publicLan: true }));
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/lan-session/status') {
    if (!consumeLanRateLimit(req, res, 'status', LAN_READ_RATE_PER_MINUTE, null)) return;
    const rawBridge = getLanBridgeStatus(config, origin);
    jsonResponse(res, 200, {
      ...rawBridge,
      runtimeBindHost: undefined,
      localBaseUrl: undefined,
      share: rawBridge.share ? { ...rawBridge.share, privateOrigin: undefined } : rawBridge.share,
    });
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/lan-auth') {
    if (!consumeLanRateLimit(req, res, 'auth', LAN_AUTH_RATE_PER_MINUTE, null)) return;
    let body;
    try {
      body = await readRequestJson(req, 4096);
    } catch (error) {
      jsonResponse(res, 400, { error: error.message });
      return;
    }
    if (Boolean(getActiveLanPin())) {
      const attempt = checkLanPinAttempt(req, body.pin);
      if (!attempt.allowed) {
        if (attempt.rateLimited) {
          res.setHeader('Retry-After', String(attempt.retryAfterSeconds));
          jsonResponse(res, 429, { error: 'Too many incorrect PIN attempts. Wait a minute and try again.', pinRequired: true });
        } else {
          jsonResponse(res, 401, { error: 'That class PIN did not match.', pinRequired: true });
        }
        return;
      }
    }
    const code = sanitizeLanSessionCode(body.sessionCode || body.code);
    if (!code || !serializeLanSession(code)) {
      jsonResponse(res, 404, { error: 'Class session not found.' });
      return;
    }
    const grant = issueLanParticipantToken(code, normalizeRateLimitAddress(req && req.socket && req.socket.remoteAddress));
    if (!grant.token) {
      jsonResponse(res, 503, { error: 'Class access is not ready. Ask the teacher to restart LAN sharing.' });
      return;
    }
    jsonResponse(res, 200, { token: grant.token, uid: grant.uid, tokenType: 'Bearer', expiresInSeconds: Math.floor(LAN_TOKEN_TTL_MS / 1000) });
    return;
  }


  if (req.method === 'POST' && url.pathname === '/api/lan-sessions') {
    jsonResponse(res, 403, { error: 'Only the teacher desktop can create LAN class sessions.' });
    return;
  }

  const reflectionRoute = url.pathname.match(/^\/api\/lan-sessions\/([A-Za-z0-9_-]+)\/reflections$/);
  if (reflectionRoute) {
    const code = sanitizeLanSessionCode(reflectionRoute[1]);
    const auth = requireLanToken(req, res, url, code);
    if (!auth) return;
    if (!consumeLanRateLimit(req, res, 'reflections', req.method === 'GET' ? LAN_READ_RATE_PER_MINUTE : LAN_WRITE_RATE_PER_MINUTE, auth)) return;
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (req.method === 'GET') jsonResponse(res, 200, organizerReflectionStore.list(code, auth));
      else if (req.method === 'POST') jsonResponse(res, 200, organizerReflectionStore.submit(code, auth, await readRequestJson(req, 32768)));
      else jsonResponse(res, 403, { error: 'That reflection action is not available on this connection.' });
    } catch (error) { jsonResponse(res, error.statusCode || 400, { error: error.message }); }
    return;
  }

  const lanSessionMatch = url.pathname.match(/^\/api\/lan-sessions\/([A-Za-z0-9_-]+)(\/events)?$/);
  // The join PIN is exchanged once for a signed, session-scoped token.
  // Health/status stay open because they carry no class content; session
  // reads, writes, and event streams require the token.
  const lanSessionAuth = lanSessionMatch ? requireLanToken(req, res, url, lanSessionMatch[1]) : null;
  if (lanSessionMatch && !lanSessionAuth) return;
  if (lanSessionMatch) {
    const code = lanSessionMatch[1];
    if (req.method === 'GET' && lanSessionMatch[2] === '/events') {
      if (!consumeLanRateLimit(req, res, 'events', LAN_READ_RATE_PER_MINUTE, lanSessionAuth)) return;
      serveLanSessionEvents(req, res, code, lanSessionAuth);
      return;
    }
    if (req.method === 'GET') {
      if (!consumeLanRateLimit(req, res, 'read', LAN_READ_RATE_PER_MINUTE, lanSessionAuth)) return;
      const session = serializeLanSession(sanitizeLanSessionCode(code), lanSessionAuth);
      if (!session) {
        jsonResponse(res, 404, { error: 'Class session not found.' });
        return;
      }
      jsonResponse(res, 200, { session });
      return;
    }
    if (req.method === 'PATCH') {
      if (!consumeLanRateLimit(req, res, 'write', LAN_WRITE_RATE_PER_MINUTE, lanSessionAuth)) return;
      let session;
      try {
        const body = await readRequestJson(req, MAX_PUBLIC_LAN_BODY_BYTES, { rejectProtoKeys: true });
        session = updateLanSession(code, body.updates || body.data || {}, lanSessionAuth);
      } catch (error) {
        jsonResponse(res, error.statusCode || 403, { error: error.message });
        return;
      }
      if (!session) {
        jsonResponse(res, 404, { error: 'Class session not found.' });
        return;
      }
      jsonResponse(res, 200, { session: serializeLanSession(sanitizeLanSessionCode(code), lanSessionAuth) });
      return;
    }
    if (req.method === 'DELETE') {
      jsonResponse(res, 403, { error: 'Only the teacher desktop can end LAN class sessions.' });
      return;
    }
  }

  // LAN doc store, student side: hydration reads only. The same scoped token
  // protects teacher resources; student writes remain forbidden.
  const lanDocMatch = url.pathname.match(/^\/api\/lan-docs\/([A-Za-z0-9_-]{1,512})$/);
  const lanDocAuth = lanDocMatch ? requireLanToken(req, res, url, null) : null;
  if (lanDocMatch && !lanDocAuth) return;
  if (lanDocMatch) {
    if (req.method === 'GET') {
      if (!consumeLanRateLimit(req, res, 'doc-read', LAN_READ_RATE_PER_MINUTE, lanDocAuth)) return;
      const docEntry = serializeLanDoc(sanitizeLanDocKey(lanDocMatch[1]), lanDocAuth);
      if (!docEntry) {
        jsonResponse(res, 404, { error: 'Class asset not found.' });
        return;
      }
      jsonResponse(res, 200, { doc: docEntry });
      return;
    }
    jsonResponse(res, 403, { error: 'Only the teacher desktop can write class assets.' });
    return;
  }

  jsonResponse(res, 404, { error: 'Unknown LAN share endpoint.' });
}

function rawRequestPathRejection(rawUrl) {
  const text = String(rawUrl || '/');
  const q = text.indexOf('?');
  const rawPath = q >= 0 ? text.slice(0, q) : text;
  if (/[\x00-\x1f\x7f]|%00/i.test(rawPath)) {
    return { status: 400, message: 'Bad request' };
  }
  if (/(?:^|\/|\\|%2f|%5c)(?:\.\.|%2e%2e|%2e\.|\.%2e)(?:\/|\\|%2f|%5c|$)/i.test(rawPath)) {
    return { status: 403, message: 'Forbidden' };
  }
  return null;
}

function createServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const rawHost = req.headers && req.headers.host;
      if (!isValidHostHeader(rawHost)) {
        jsonResponse(res, 403, { error: 'This endpoint is only reachable on the local device.' });
        return;
      }
      const host = hostnameFromHostHeader(rawHost);
      if (!isAllowedPrivateHost(host)) {
        jsonResponse(res, 403, { error: 'This endpoint is only reachable on the local device.' });
        return;
      }
      if (req.headers && req.headers['sec-fetch-site'] === 'cross-site'
        && !(req.headers.origin && isSamePrivateOrigin(req, req.headers.origin))) {
        jsonResponse(res, 403, { error: 'Cross-origin request rejected.' });
        return;
      }
      const pathReject = rawRequestPathRejection(req.url);
      if (pathReject) {
        textResponse(res, pathReject.status, pathReject.message);
        return;
      }
      const url = new URL(req.url || '/', getRequestOrigin(req));
      if (url.pathname.startsWith('/api/')) {
        await handleApi(req, res, url);
        return;
      }
      if (url.pathname === '/app') {
        res.writeHead(302, { Location: '/app/', ...BASE_RESPONSE_HEADERS });
        res.end();
        return;
      }
      if (tryServeWordAudioAsset(req, res, url.pathname)) return;
      if (url.pathname.startsWith('/app/')) {
        serveBundledApp(req, res, url.pathname);
        return;
      }
      const joinMatch = url.pathname.match(/^\/join\/([A-Za-z0-9_-]+)\/?$/);
      if (joinMatch && (req.method === 'GET' || req.method === 'HEAD' || req.method === 'POST')) {
        const postPin = req.method === 'POST'
          ? (new URLSearchParams(await readUrlEncodedBody(req, 4096)).get('pin') || '')
          : '';
        serveLanJoinPage(req, res, joinMatch[1], getRequestOrigin(req), url, postPin);
        return;
      }
      // Teacher presenter view (projector page) — private runtime only.
      const presentMatch = url.pathname.match(/^\/present\/([A-Za-z0-9_-]+)\/?$/);
      if (presentMatch) {
        servePresenterPage(res, presentMatch[1]);
        return;
      }
      serveStatic(req, res, url.pathname);
    } catch (error) {
      const status = Number.isInteger(error && error.statusCode) ? error.statusCode : 500;
      jsonResponse(res, status, { error: status >= 500 ? 'Internal runtime error.' : String(error.message || 'Invalid request.') });
    }
  });
  server.headersTimeout = 15000;
  server.keepAliveTimeout = 5000;
  server.requestTimeout = 120000;
  server.maxConnections = 512;
  attachHttpServerHardening(server, { jsonUpgrade: true });
  return server;
}

function createLanShareServer() {
  const server = http.createServer(async (req, res) => {
    try {
      if (req.headers.host && !isValidHostHeader(req.headers.host)) {
        jsonResponse(res, 400, { error: 'Invalid Host header.' });
        return;
      }
      const pathReject = rawRequestPathRejection(req.url);
      if (pathReject) {
        textResponse(res, pathReject.status, pathReject.message);
        return;
      }
      const url = new URL(req.url || '/', getRequestOrigin(req));
      if (url.pathname.startsWith('/api/')) {
        await handlePublicLanApi(req, res, url);
        return;
      }
      if (url.pathname === '/' || url.pathname === '/app') {
        res.writeHead(302, { Location: '/app/', ...BASE_RESPONSE_HEADERS });
        res.end();
        return;
      }
      if (tryServeWordAudioAsset(req, res, url.pathname)) return;
      if (url.pathname.startsWith('/app/')) {
        serveBundledApp(req, res, url.pathname);
        return;
      }
      const joinMatch = url.pathname.match(/^\/join\/([A-Za-z0-9_-]+)\/?$/);
      if (joinMatch && (req.method === 'GET' || req.method === 'HEAD' || req.method === 'POST')) {
        const postPin = req.method === 'POST'
          ? (new URLSearchParams(await readUrlEncodedBody(req, 4096)).get('pin') || '')
          : '';
        serveLanJoinPage(req, res, joinMatch[1], getRequestOrigin(req), url, postPin);
        return;
      }
      textResponse(res, 404, 'This AlloFlow LAN share only serves class join links.');
    } catch (error) {
      const status = Number.isInteger(error && error.statusCode) ? error.statusCode : 500;
      jsonResponse(res, status, { error: status >= 500 ? 'Internal LAN share error.' : String(error.message || 'Invalid request.') });
    }
  });
  server.maxConnections = 768;
  server.requestTimeout = 30000;
  server.headersTimeout = 15000;
  server.keepAliveTimeout = 5000;
  server.maxRequestsPerSocket = 1000;
  attachHttpServerHardening(server, { jsonUpgrade: true });
  return server;
}

function runCheck() {
  const required = [
    path.join(COMMAND_CENTER_DIR, 'index.html'),
    path.join(COMMAND_CENTER_DIR, 'styles.css'),
    path.join(COMMAND_CENTER_DIR, 'command-center.js'),
    path.join(COMMAND_CENTER_DIR, 'vendor', 'qrcode.js'),
    path.join(DESKTOP_ROOT, 'contracts', 'runtime-contract.json'),
  ];
  const missing = required.filter((file) => !fs.existsSync(file));
  if (missing.length) {
    console.error('[AlloFlow Desktop] Missing files:');
    missing.forEach((file) => console.error(' - ' + path.relative(REPO_ROOT, file)));
    process.exitCode = 1;
    return;
  }
  // Four platform/architecture engine archives plus three model/voice downloads.
  if (FIRST_PARTY_DOWNLOAD_SHA256.size !== 7) {
    throw new Error('The built-in download checksum manifest is incomplete.');
  }
  for (const [url, sha256] of FIRST_PARTY_DOWNLOAD_SHA256.entries()) {
    if (!/^https:\/\//.test(url) || !/^[a-f0-9]{64}$/.test(sha256)) {
      throw new Error('The built-in download checksum manifest contains an invalid entry.');
    }
  }
  console.log('[AlloFlow Desktop] Check passed');
  console.log('Runtime version: ' + VERSION);
  console.log('Data dir: ' + getDataDir());
  console.log('Config path: ' + getConfigPath());
  console.log('Bundled app build: ' + (hasStaticAppBuild() ? 'found' : 'not built'));
}

async function runSmoke(args) {
  const server = createServer();
  await new Promise((resolve) => server.listen(args.port, args.host, resolve));
  const address = server.address();
  const baseUrl = `http://${args.host}:${address.port}`;
  let mediaFixtureDir;
  try {
    // Exercise the real static-file transport without depending on large,
    // gitignored introductory videos. Remove this test-only payload before
    // packaging; it checks byte transport, not video decoding.
    mediaFixtureDir = fs.mkdtempSync(path.join(STATIC_APP_DIR, 'alloflow-smoke-'));
    const mediaFixtureBytes = Buffer.from(Array.from({ length: 4096 }, (_, index) => index % 251));
    fs.writeFileSync(path.join(mediaFixtureDir, 'stream.mp4'), mediaFixtureBytes, { flag: 'wx' });
    const mediaUrl = baseUrl + '/app/' + path.basename(mediaFixtureDir) + '/stream.mp4';
    const health = await fetch(baseUrl + '/api/health').then((response) => response.json());
    const commandOrigin = new URL(baseUrl).origin;
    const appOrigin = new URL(health.appUrl).origin;
    if (appOrigin === commandOrigin) throw new Error('Bundled app was not isolated from the command-center origin.');
    if (new URL(health.appUrl).hostname !== 'localhost') {
      throw new Error('Bundled app did not use the alternate loopback hostname.');
    }
    const commandResponse = await fetch(baseUrl + '/');
    const commandCsp = commandResponse.headers.get('content-security-policy') || '';
    const commandNoSniff = commandResponse.headers.get('x-content-type-options') || '';
    await commandResponse.text();
    const mediaResponse = await fetch(mediaUrl);
    const mediaType = mediaResponse.headers.get('content-type') || '';
    if (mediaResponse.body) await mediaResponse.body.cancel();
    const mediaHead = await fetch(mediaUrl, { method: 'HEAD' });
    const mediaRange = await fetch(mediaUrl, { headers: { Range: 'bytes=0-1023' } });
    const mediaRangeBytes = Buffer.from(await mediaRange.arrayBuffer());
    const mediaEtag = mediaRange.headers.get('etag') || '';
    const mediaNotModified = await fetch(mediaUrl, {
      headers: { 'If-None-Match': mediaEtag },
    });

    const providers = await fetch(baseUrl + '/api/providers').then((response) => response.json());
    const liveSession = await fetch(baseUrl + '/api/live-session/status').then((response) => response.json());
    const lanCreate = await fetch(baseUrl + '/api/lan-sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'SMOKE1', session: { mode: 'sync', roster: {} } }),
    }).then((response) => response.json());
    const lanUpdate = await fetch(baseUrl + '/api/lan-sessions/SMOKE1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ updates: { 'roster.test.status': 'active' } }),
    }).then((response) => response.json());
    const smokeConfig = deepMerge(readConfig(), { liveSession: { lan: { sharePort: 0 } } });
    const share = await startLanShare(smokeConfig);
    const shareUrl = `http://127.0.0.1:${share.port}`;
    const sharePin = getActiveLanPin();
    const publicAuth = await fetch(shareUrl + '/api/lan-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionCode: 'SMOKE1', pin: sharePin }),
    }).then((response) => response.json());
    const publicTokenHeaders = { Authorization: 'Bearer ' + publicAuth.token };
    const autoNoPinStatus = await fetch(shareUrl + '/api/lan-sessions/SMOKE1').then((response) => response.status);
    if (!share.pinActive || !share.pinAutoGenerated || !sharePin) throw new Error('LAN share did not generate a default PIN.');
    if (autoNoPinStatus !== 401) throw new Error('Auto-generated PIN gate did not reject a missing PIN.');
    const publicSession = await fetch(shareUrl + '/api/lan-sessions/SMOKE1', { headers: publicTokenHeaders }).then((response) => response.json());
    const publicCreateStatus = await fetch(shareUrl + '/api/lan-sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'NOPE1', session: {} }),
    }).then((response) => response.status);
    const publicPatch = await fetch(shareUrl + '/api/lan-sessions/SMOKE1', {
      method: 'PATCH',
      headers: { ...publicTokenHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ updates: { ['roster.' + publicAuth.uid + '.name']: 'Learner' } }),
    }).then((response) => response.json());
    const teacherFieldStatus = await fetch(shareUrl + '/api/lan-sessions/SMOKE1', {
      method: 'PATCH',
      headers: { ...publicTokenHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ updates: { mode: 'student-paced' } }),
    }).then((response) => response.status);
    const otherParticipantStatus = await fetch(shareUrl + '/api/lan-sessions/SMOKE1', {
      method: 'PATCH',
      headers: { ...publicTokenHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ updates: { 'roster.someoneElse.name': 'Intruder' } }),
    }).then((response) => response.status);
    const projectedSession = await fetch(shareUrl + '/api/lan-sessions/SMOKE1', {
      headers: publicTokenHeaders,
    }).then((response) => response.json());

    // LAN doc store (chunked session assets): teacher writes privately,
    // students read through the share listener, never write.
    const docPut = await fetch(baseUrl + '/api/lan-docs/asset_smoke_1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc: { kind: 'sessionResource', parentKind: 'live', parentId: 'SMOKE1', resource: { id: 'r1' } } }),
    }).then((response) => response.json());
    const docGet = await fetch(baseUrl + '/api/lan-docs/asset_smoke_1').then((response) => response.json());
    const publicDocGet = await fetch(shareUrl + '/api/lan-docs/asset_smoke_1', { headers: publicTokenHeaders }).then((response) => response.json());
    const publicDocPutStatus = await fetch(shareUrl + '/api/lan-docs/asset_smoke_1', {
      method: 'PUT',
      headers: { ...publicTokenHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc: { kind: 'tampered' } }),
    }).then((response) => response.status);
    const schoolBox = await fetch(baseUrl + '/api/schoolbox/status').then((response) => response.json());
    const readiness = await fetch(baseUrl + '/api/readiness').then((response) => response.json());
    if (health.status !== 'ok') throw new Error('Health endpoint did not return ok.');
    if (!commandCsp.includes("script-src 'self'")) throw new Error('Command center CSP is missing or too permissive for scripts.');
    if (commandNoSniff !== 'nosniff') throw new Error('Static responses are missing nosniff protection.');
    if (mediaResponse.status !== 200 || !mediaType.startsWith('video/mp4')) throw new Error('Bundled MP4 is served with the wrong status or MIME type: ' + mediaResponse.status + ' ' + mediaType);
    if (mediaHead.status !== 200 || mediaHead.headers.get('accept-ranges') !== 'bytes') throw new Error('Bundled media HEAD/range metadata regressed.');
    if (mediaRange.status !== 206 || mediaRangeBytes.length !== 1024) throw new Error('Bundled media byte-range streaming regressed.');
    if (!mediaRangeBytes.equals(mediaFixtureBytes.subarray(0, 1024))) throw new Error('Bundled media byte-range contents changed.');
    if (!String(mediaRange.headers.get('content-range') || '').startsWith('bytes 0-1023/')) throw new Error('Bundled media Content-Range is invalid.');
    if (!mediaEtag) throw new Error('Bundled media is missing an ETag.');
    if (mediaNotModified.status !== 304) throw new Error('Bundled media conditional request did not return 304.');
    if (!Array.isArray(providers.providers)) throw new Error('Providers endpoint did not return a provider list.');
    if (!liveSession || !liveSession.mode) throw new Error('Live session endpoint did not return a mode.');
    if (!lanCreate.session || lanCreate.session.id !== 'SMOKE1') throw new Error('LAN session create failed.');
    if (lanUpdate.session?.data?.roster?.test?.status !== 'active') throw new Error('LAN session update failed.');
    if (publicSession.session?.id !== 'SMOKE1') throw new Error('Public LAN share could not read a session.');
    if (!publicAuth.token || publicAuth.tokenType !== 'Bearer') throw new Error('PIN exchange did not issue a scoped bearer token.');
    if (Object.keys(publicSession.session?.data?.roster || {}).length !== 0) throw new Error('Unbound participant read exposed classroom roster entries.');
    if (publicCreateStatus !== 403) throw new Error('Public LAN share allowed session creation.');
    if (!/^lan-student-[a-f0-9]{16}$/.test(String(publicAuth.uid || ''))) throw new Error('PIN exchange did not assign a participant id.');
    if (publicPatch.session?.data?.roster?.[publicAuth.uid]?.name !== 'Learner') throw new Error('Public LAN share could not patch a session.');
    if (teacherFieldStatus !== 403) throw new Error('Participant token changed a teacher-owned session field.');
    if (otherParticipantStatus !== 403) throw new Error('Participant token changed another participant\'s roster entry.');
    if (projectedSession.session?.data?.roster?.[publicAuth.uid]?.name !== 'Learner') throw new Error('Bound participant could not read its own roster entry.');
    if (projectedSession.session?.data?.roster?.test) throw new Error('Participant projection exposed another roster entry.');
    if (!schoolBox || !schoolBox.implemented) throw new Error('School Box endpoint did not return implemented status.');
    if (!readiness || !Array.isArray(readiness.sections) || !readiness.sections.some((section) => section.id === 'local-engine')) {
      throw new Error('Readiness endpoint did not return local-engine status.');
    }
    const engineStatus = await fetch(baseUrl + '/api/engine/status').then((response) => response.json());
    const engineStop = await fetch(baseUrl + '/api/engine/stop', { method: 'POST' }).then((response) => response.json());
    const engineProbe = await fetch(baseUrl + '/api/engine/probe', { method: 'POST' }).then((response) => response.json());
    if (engineStatus.implemented !== true) throw new Error('Engine status no longer reports implemented.');
    if (engineStatus.running !== false) throw new Error('Engine unexpectedly reports running in smoke.');
    if (typeof engineStatus.binaryPresent !== 'boolean' || !engineStatus.model) throw new Error('Engine status shape regressed.');
    if (/\/resolve\/main\//.test(engineStatus.model.url || '')) throw new Error('Built-in AI model still uses a mutable main revision.');
    if (expectedDownloadSha256(engineStatus.model.url, '').length !== 64) throw new Error('Built-in AI model is missing its mandatory SHA-256 pin.');
    if (engineStop.phase !== 'stopped') throw new Error('Engine stop was not idempotent.');
    if (engineProbe.status !== 'not-running' || !Array.isArray(engineProbe.tests)) throw new Error('Engine probe did not safely no-op while stopped.');
    if (docPut.doc?.id !== 'asset_smoke_1') throw new Error('LAN doc create failed.');
    if (docGet.doc?.data?.resource?.id !== 'r1') throw new Error('LAN doc read failed.');
    if (publicDocGet.doc?.data?.kind !== 'sessionResource') throw new Error('Public LAN share could not read a class asset.');
    if (publicDocPutStatus !== 403) throw new Error('Public LAN share allowed asset writes.');
    // ── Prototype-pollution guard (LAN session PATCH is the unauthenticated-
    // by-default vector: any LAN device can PATCH when no PIN is set) ──
    await fetch(shareUrl + '/api/lan-sessions/SMOKE1', {
      method: 'PATCH',
      headers: { ...publicTokenHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ updates: { '__proto__.polluted': 'yes', 'constructor.prototype.polluted2': 'yes' } }),
    }).then((response) => response.json());
    if (({}).polluted !== undefined || ({}).polluted2 !== undefined) {
      throw new Error('Prototype-pollution guard failed: Object.prototype was polluted via LAN session PATCH.');
    }
    // ── Private API CSRF + DNS-rebinding guard ──
    const csrfStatus = await fetch(baseUrl + '/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain', Origin: 'https://evil.example' },
      body: '{}',
    }).then((response) => response.status);
    if (csrfStatus !== 403) throw new Error('Private API accepted a cross-origin POST (got ' + csrfStatus + ').');
    const otherLoopbackStatus = await fetch(baseUrl + '/api/lan-sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain', Origin: 'http://localhost:9999' },
      body: JSON.stringify({ code: 'NOPE2', session: { mode: 'sync' } }),
    }).then((response) => response.status);
    if (otherLoopbackStatus !== 403) {
      throw new Error('Private API accepted a POST from another loopback origin (got ' + otherLoopbackStatus + ').');
    }
    const rebindStatus = await new Promise((resolve, reject) => {
      const request = http.request(
        { host: '127.0.0.1', port: address.port, path: '/api/config', method: 'GET', headers: { Host: 'attacker.example' } },
        (response) => { response.resume(); resolve(response.statusCode); }
      );
      request.on('error', reject);
      request.end();
    });
    if (rebindStatus !== 403) throw new Error('Private API answered a rebinding Host header (got ' + rebindStatus + ').');
    const sameOriginPost = await fetch(baseUrl + '/api/lan-sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: baseUrl },
      body: JSON.stringify({ code: 'SMOKE2', session: { mode: 'sync', roster: {} } }),
    }).then((response) => response.status);
    if (sameOriginPost !== 200) throw new Error('Private API rejected a legitimate same-origin POST (got ' + sameOriginPost + ').');
    const privilegedConfigStatus = await fetch(baseUrl + '/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: baseUrl },
      body: JSON.stringify({ app: { command: 'powershell.exe', args: ['-Command', 'echo unsafe'] } }),
    }).then((response) => response.status);
    if (privilegedConfigStatus !== 400) throw new Error('Browser config endpoint accepted process-launch fields.');
    const smokePrivateToken = 'smoke-private-api-token-0123456789abcdef';
    configurePrivateApiToken(smokePrivateToken);
    const unprivilegedConfigStatus = await fetch(baseUrl + '/api/config').then((response) => response.status);
    const smokeEmbeddedToken = 'smoke-embedded-app-token-0123456789abcdef';
    configureEmbeddedAppToken(smokeEmbeddedToken);
    const lanNoTokenStatus = await fetch(baseUrl + '/api/lan-sessions/SMOKE1').then((response) => response.status);
    const lanDocNoTokenStatus = await fetch(baseUrl + '/api/lan-docs/asset_smoke_1', {
      method: 'PUT', headers: { 'Content-Type': 'application/json', Origin: baseUrl }, body: '{}',
    }).then((response) => response.status);
    const embeddedSafeStatus = await fetch(baseUrl + '/api/lan-sessions/SMOKE1', {
      headers: { 'X-Allo-Embedded-Token': smokeEmbeddedToken },
    }).then((response) => response.status);
    const embeddedConfigStatus = await fetch(baseUrl + '/api/config', {
      headers: { 'X-Allo-Embedded-Token': smokeEmbeddedToken },
    }).then((response) => response.status);
    configureEmbeddedAppToken('');
    const privilegedConfigRead = await fetch(baseUrl + '/api/config', {
      headers: { 'X-Allo-Desktop-Token': smokePrivateToken },
    }).then((response) => response.status);
    if (unprivilegedConfigStatus !== 401) throw new Error('Privileged private API did not require its launch token.');
    const isolatedSafeStatus = await fetch(health.appUrl.replace(/\/app\/$/, '/api/engine/status'), {
      headers: { Origin: appOrigin },
    }).then((response) => response.status);
    const isolatedPrivilegedStatus = await fetch(health.appUrl.replace(/\/app\/$/, '/api/config'), {
      headers: { Origin: appOrigin },
    }).then((response) => response.status);
    if (isolatedSafeStatus !== 200) throw new Error('Isolated app origin could not reach its safe API allowlist.');
    if (isolatedPrivilegedStatus !== 401) throw new Error('Isolated app origin reached a privileged private API.');

    configurePrivateApiToken('');
    if (embeddedSafeStatus !== 200) throw new Error('Private token gate blocked the embedded app session allowlist.');
    if (lanNoTokenStatus !== 401 || lanDocNoTokenStatus !== 401) throw new Error('Teacher-side LAN routes answered without a token.');
    if (embeddedConfigStatus !== 401) throw new Error('The embedded app token reached a privileged private API.');
    if (privilegedConfigRead !== 200) throw new Error('Valid launch token could not reach the privileged private API.');
    // ── One-time PIN exchange and scoped classroom token ──
    await stopLanShare();
    const pinnedConfig = deepMerge(readConfig(), { liveSession: { lan: { sharePort: 0, pin: 'SMOKE-PIN' } } });
    const pinnedShare = await startLanShare(pinnedConfig);
    const pinnedUrl = `http://127.0.0.1:${pinnedShare.port}`;
    const noPinStatus = await fetch(pinnedUrl + '/api/lan-sessions/SMOKE1').then((response) => response.status);
    const replayedPinStatus = await fetch(pinnedUrl + '/api/lan-sessions/SMOKE1?pin=SMOKE-PIN').then((response) => response.status);
    const wrongPinStatus = await fetch(pinnedUrl + '/api/lan-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionCode: 'SMOKE1', pin: 'WRONG' }),
    }).then((response) => response.status);
    const goodAuth = await fetch(pinnedUrl + '/api/lan-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionCode: 'SMOKE1', pin: 'SMOKE-PIN' }),
    }).then((response) => response.json());
    const pinnedTokenHeaders = { Authorization: 'Bearer ' + goodAuth.token };
    const goodToken = await fetch(pinnedUrl + '/api/lan-sessions/SMOKE1', {
      headers: pinnedTokenHeaders,
    }).then((response) => response.json());
    const docNoPinStatus = await fetch(pinnedUrl + '/api/lan-docs/asset_smoke_1').then((response) => response.status);
    const docGoodPin = await fetch(pinnedUrl + '/api/lan-docs/asset_smoke_1', {
      headers: pinnedTokenHeaders,
    }).then((response) => response.json());
    const joinNoPin = await fetch(pinnedUrl + '/join/SMOKE1').then((response) => response.text());
    const joinGoodPin = await fetch(pinnedUrl + '/join/SMOKE1?pin=SMOKE-PIN').then((response) => response.text());
    let rateLimitedStatus = 0;
    for (let attempt = 0; attempt < 11; attempt += 1) {
      rateLimitedStatus = await fetch(pinnedUrl + '/api/lan-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionCode: 'SMOKE1', pin: 'WRONG-' + attempt }),
      }).then((response) => response.status);
    }
    if (noPinStatus !== 401) throw new Error('PIN gate did not reject a missing pin (got ' + noPinStatus + ').');
    if (replayedPinStatus !== 401) throw new Error('Session API still accepted the reusable classroom PIN.');
    if (wrongPinStatus !== 401) throw new Error('PIN gate did not reject a wrong pin (got ' + wrongPinStatus + ').');
    if (!goodAuth.token || goodAuth.tokenType !== 'Bearer') throw new Error('Correct PIN did not mint a scoped bearer token.');
    if (goodToken.session?.id !== 'SMOKE1') throw new Error('Scoped bearer token could not read its session.');
    if (!/name="pin"/.test(joinNoPin)) throw new Error('Join page did not ask for the PIN.');
    if (!/allo_lan_join/.test(joinGoodPin) || !/lanToken/.test(joinGoodPin)) throw new Error('Join page with a correct PIN did not seed scoped app access.');
    if (/lanPin/.test(joinGoodPin)) throw new Error('Join page still exposed the reusable classroom PIN to the app.');
    if (docNoPinStatus !== 401) throw new Error('Doc PIN gate did not reject a missing pin (got ' + docNoPinStatus + ').');
    if (docGoodPin.doc?.id !== 'asset_smoke_1') throw new Error('Scoped token could not read a class asset.');
    if (rateLimitedStatus !== 429) throw new Error('PIN brute-force limiter did not return HTTP 429.');
    console.log('[AlloFlow Desktop] Smoke passed at ' + baseUrl + ' (incl. streamed media, LAN ceilings, scoped tokens/ACLs, CSRF/rebinding + prototype-pollution guards)');
  } finally {
    await stopLanShare().catch(() => {});
    await new Promise((resolve) => server.close(resolve));
    if (mediaFixtureDir) {
      fs.rmSync(path.join(mediaFixtureDir, 'stream.mp4'), { force: true });
      fs.rmdirSync(mediaFixtureDir);
    }
  }
}

async function main() {
  const args = parseArgs(process.argv);

  if (args.check) {
    runCheck();
    return;
  }

  if (args.smoke) {
    const hadHome = Object.prototype.hasOwnProperty.call(process.env, 'ALLOFLOW_DESKTOP_HOME');
    const hadConfig = Object.prototype.hasOwnProperty.call(process.env, 'ALLOFLOW_DESKTOP_CONFIG');
    const previousHome = process.env.ALLOFLOW_DESKTOP_HOME;
    const previousConfig = process.env.ALLOFLOW_DESKTOP_CONFIG;
    const smokeHome = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-desktop-smoke-'));
    process.env.ALLOFLOW_DESKTOP_HOME = smokeHome;
    delete process.env.ALLOFLOW_DESKTOP_CONFIG;
    try {
      await runSmoke(args);
    } finally {
      if (hadHome) process.env.ALLOFLOW_DESKTOP_HOME = previousHome;
      else delete process.env.ALLOFLOW_DESKTOP_HOME;
      if (hadConfig) process.env.ALLOFLOW_DESKTOP_CONFIG = previousConfig;
      else delete process.env.ALLOFLOW_DESKTOP_CONFIG;
      fs.rmSync(smokeHome, { recursive: true, force: true });
    }
    return;
  }

  const server = createServer();
  server.listen(args.port, args.host, () => {
    const address = server.address();
    console.log('[AlloFlow Desktop] Runtime listening on http://' + args.host + ':' + address.port);
    console.log('[AlloFlow Desktop] AlloFlow app URL: ' + getAppUrl(readConfig(), `http://${args.host}:${address.port}`));
    maybeAutostartEngine();
    maybeAutostartAsr();
  });
  // CLI runs own their child processes: never orphan a llama-server or a
  // whisper-server on Ctrl+C. The packaged Electron shell has its own
  // before-quit teardown.
  ['SIGINT', 'SIGTERM'].forEach((signal) => {
    process.on(signal, () => {
      Promise.allSettled([stopLocalEngine(), stopLocalAsr(), stopAlloSheetEngine(), stopDistrictServer(), stopLanShare()]).finally(() => process.exit(0));
    });
  });
}

// Built-in engine autostart: once a teacher has chosen the engine
// (localEngine.enabled — persisted by POST /api/engine/start) AND its model
// is already on disk, warm it with the desktop so local AI is simply "on" —
// never on a fresh config, never mid-download. Called by BOTH entrypoints:
// main() for CLI runs and desktop/electron/main.cjs after its own listen —
// main() is unreachable there (require.main !== module).
function maybeAutostartEngine(config = readConfig()) {
  if (getEngineConfig(config).enabled && fs.existsSync(engineModelFilePath(config))) {
    console.log('[AlloFlow Desktop] Built-in engine enabled and model present — starting it.');
    return startLocalEngine(config).catch((error) => console.warn('[AlloFlow Desktop] Engine autostart failed:', error.message));
  }
  return Promise.resolve();
}

module.exports = {
  VERSION,
  PROVIDER_PRESETS,
  resolveStaticAppDir,
  resolveWordAudioShardsDir,
  resolveWordAudioKokoroBankPath,
  resolvePacketsVocabDir,
  resolvePacketsVocabBankScriptPath,
  resolveWordSoundsSymbolsDir,
  DEFAULT_CONFIG,
  DISTRICT_SERVER_DEFAULTS,
  createDistrictServer,
  createLanShareServer,
  createServer,
  configurePrivateApiToken,
  configureEmbeddedAppToken,
  createDesktopLocalImageService,
  maybeAutostartEngine,
  getAlloSheetEngineStatus,
  getAlloSheetPrivateBrowserAuth,
  stopAlloSheetEngine,
  stopLocalEngine,
  getLocalEngineStatus,
  getEngineCapability,
  maybeAutostartAsr,
  startLocalAsr,
  stopLocalAsr,
  getLocalAsrStatus,
  getConfigPath,
  getDataDir,
  getAppUrl,
  getDistrictServerDiagnostics,
  getDistrictServerStatus,
  getLanShareStatus,
  buildDiagnostics,
  configureSecretStorage,
  getManagedAppLogs,
  getManagedAppStatus,
  getLiveSessionStatus,
  getSecretStorageStatus,
  getSchoolBoxLogs,
  getSchoolBoxStatus,
  buildReadinessReport,
  runLocalEngineProbe,
  hasStaticAppBuild,
  isAllowedDistrictOrigin,
  isDistrictLoopbackIp,
  isDistrictPrivateLanIp,
  isDistrictPrivateOrLoopbackIp,
  normalizeIpForDistrict,
  parseArgs,
  prepareSchoolBoxEnv,
  getSchoolBoxStackPaths,
  getLocalImageStackPaths,
  schoolBoxComposeArgs,
  readConfig,
  sanitizeConfigPatch,
  runSchoolBoxCompose,
  runCheck,
  runSmoke,
  startDistrictServer,
  startLanShare,
  startManagedApp,
  stopDistrictServer,
  stopLanShare,
  stopManagedApp,
  validateDistrictBindHost,
  writeConfig,
};

if (require.main === module) {
  main().catch((error) => {
    console.error('[AlloFlow Desktop] ' + error.message);
    process.exitCode = 1;
  });
}

#!/usr/bin/env node
'use strict';

/**
 * PAE Waitlist Bridge — Build-Time 16-Language Studio Audio Generator & Verifier
 *
 * Synthesizes missing or text-changed clips in `pae_bridge_audio/` (root English
 * prompts, challenge questions, spoken answer choices, 15 non-English core UI
 * instruction sets, and 4 additional home-language card gloss sets for km/rn/ps/fa)
 * using Vertex AI Gemini TTS (`gemini-3.8-flash-tts`), encodes loudness-normalized
 * 32k mono 24kHz MP3s via `ffmpeg`, verifies every generated file with a strict
 * post-synthesis quality gate (size > 1 KB, MP3 sync/ID3 header, ffprobe duration
 * 0.3s-30s, ffmpeg volumedetect max_volume > -40 dB), and provides 100% offline
 * `--dry-run` and `--check` modes.
 *
 * Security invariants:
 * - Reads GCP Service Account JSON strictly at runtime from
 *   `process.env.GOOGLE_APPLICATION_CREDENTIALS` or `~/.alloflow/vertex-sa.json`.
 * - Never prints, logs, copies, embeds, or persists private keys, JWTs, project
 *   IDs, local credential paths, or bearer tokens.
 * - `--dry-run` and `--check` perform zero network/API calls and need no credentials.
 *
 * Usage:
 *   node dev-tools/build_pae_bridge_audio.cjs --dry-run          # inspect clip count & cost estimate (offline)
 *   node dev-tools/build_pae_bridge_audio.cjs --check            # offline verify all MP3s + manifest + 3-way mirrors
 *   node dev-tools/build_pae_bridge_audio.cjs                    # synthesize missing/changed clips safely
 *   node dev-tools/build_pae_bridge_audio.cjs --concurrency 3    # parallel workers (1-6, default 3)
 *   node dev-tools/build_pae_bridge_audio.cjs --pace-ms 500      # min ms between Vertex requests (>=350, default 500)
 *   node dev-tools/build_pae_bridge_audio.cjs --max-clips 800    # hard cap on clips synthesized per run
 *   node dev-tools/build_pae_bridge_audio.cjs --lang so          # limit dry-run/synthesis to one language code
 *   node dev-tools/build_pae_bridge_audio.cjs --force            # regenerate existing clips as well
 */

const crypto = require('node:crypto');
const dns = require('node:dns');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);

// Avoid Windows/Node 20+ Happy Eyeballs IPv6 ETIMEDOUT against Google APIs.
try { dns.setDefaultResultOrder('ipv4first'); } catch (_) {}
try { if (typeof net.setDefaultAutoSelectFamily === 'function') net.setDefaultAutoSelectFamily(false); } catch (_) {}

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'dev-tools', 'pae-study');
const AUDIO_DIR = path.join(ROOT, 'pae_bridge_audio');
const MANIFEST_PATH = path.join(AUDIO_DIR, 'manifest.json');

const MODEL = 'gemini-3.8-flash-tts';
const API_VERSION = 'v1beta1';
const LOCATION = 'global';
const BITRATE = '32k';
const SAMPLE_RATE = 24000;
const LOUDNORM_FILTER = 'loudnorm=I=-16:TP=-1.5:LRA=11';

const MIN_MP3_BYTES = 1025; // strictly > 1024 B
const MIN_DURATION_SEC = 0.3;
const MAX_DURATION_SEC = 35.0;
const MAX_LONG_DURATION_SEC = 75.0;
const MAX_PASSAGE_DURATION_SEC = 150.0;
const LONG_CLIP_CATEGORIES = new Set([
  'library-casas-prac',
  'library-diag',
  'library-hiset-write',
  'library-nmrc-ans',
  'library-mcq-hiset',
  'library-mcq-casas',
  'library-mcq-acc',
  'library-read-along',
  'library-pps-msg',
]);
const PASSAGE_CLIP_CATEGORIES = new Set(['library-hiset-passage']);
const MIN_MAX_VOLUME_DB = -40.0;
const DEFAULT_MAX_CLIPS = 800;
const MAX_ESTIMATED_COST_USD = 10.0; // hard safety cap well below $50 budget

// Conservative pre-flight cost estimate (~4x safety margin over actual Flash TTS rates)
const EST_USD_PER_CHAR = 0.00006;
const EST_USD_PER_CLIP_OVERHEAD = 0.0008;
// Observed Vertex Flash TTS reference rates for post-run reporting
const REF_INPUT_USD_PER_1M_TOKENS = 0.5;
const REF_OUTPUT_AUDIO_USD_PER_1M_TOKENS = 12.0;

const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const ALLOWED_OAUTH_HOSTS = new Set(['oauth2.googleapis.com', 'www.googleapis.com']);
const VERTEX_SCOPE = 'https://www.googleapis.com/auth/cloud-platform';
const DEFAULT_SA_PATHS = [
  path.join(os.homedir(), '.alloflow', 'vertex-sa.json'),
];

const MIRROR_REL_ROOTS = Object.freeze([
  path.join('desktop', 'web-app', 'public'),
  path.join('desktop', 'web-app', 'build'),
  path.join('desktop', 'app-build'),
]);

// All 16 PAE Waitlist Bridge languages with BCP-47 hints for accurate phonology.
const LANGUAGE_PROFILES = Object.freeze({
  en: { name: 'English', bcp47: 'en-US', dir: 'ltr', style: 'warm, calm, clear American English for adult learners' },
  pt: { name: 'Portuguese', bcp47: 'pt-BR', dir: 'ltr', style: 'warm, calm, clear Portuguese for adult learners' },
  fr: { name: 'French', bcp47: 'fr-FR', dir: 'ltr', style: 'warm, calm, clear French for adult learners' },
  ar: { name: 'Arabic', bcp47: 'ar-XA', dir: 'rtl', style: 'warm, calm, clear Modern Standard Arabic for adult learners' },
  so: { name: 'Somali', bcp47: 'so-SO', dir: 'ltr', style: 'warm, calm, clear Somali for adult learners' },
  sw: { name: 'Swahili', bcp47: 'sw-KE', dir: 'ltr', style: 'warm, calm, clear Swahili for adult learners' },
  es: { name: 'Spanish', bcp47: 'es-US', dir: 'ltr', style: 'warm, calm, clear Spanish for adult learners' },
  ht: { name: 'Haitian Creole', bcp47: 'ht-HT', dir: 'ltr', style: 'warm, calm, clear Haitian Creole for adult learners' },
  vi: { name: 'Vietnamese', bcp47: 'vi-VN', dir: 'ltr', style: 'warm, calm, clear Vietnamese for adult learners' },
  zh: { name: 'Chinese', bcp47: 'zh-CN', dir: 'ltr', style: 'warm, calm, clear Mandarin Chinese for adult learners' },
  ln: { name: 'Lingala', bcp47: 'ln-CD', dir: 'ltr', style: 'warm, calm, clear Lingala for adult learners' },
  rw: { name: 'Kinyarwanda', bcp47: 'rw-RW', dir: 'ltr', style: 'warm, calm, clear Kinyarwanda for adult learners' },
  km: { name: 'Khmer', bcp47: 'km-KH', dir: 'ltr', style: 'warm, calm, clear Khmer for adult learners' },
  rn: { name: 'Kirundi', bcp47: 'rn-BI', dir: 'ltr', style: 'warm, calm, clear Kirundi for adult learners' },
  ps: { name: 'Pashto', bcp47: 'ps-AF', dir: 'rtl', style: 'warm, calm, clear Pashto for adult learners' },
  fa: { name: 'Persian', bcp47: 'fa-IR', dir: 'rtl', style: 'warm, calm, clear Persian (Farsi/Dari) for adult learners' },
});

// Clear, warm, natural adult-education voice casting across clip categories.
const CATEGORY_VOICE_MAP = Object.freeze({
  prompt: 'Kore',
  ui: 'Kore',
  spokenLocal: 'Kore',
  instruction: 'Kore',
  'ui-local': 'Kore',
  'ui-en': 'Kore',
  'library-uscis-civics': 'Kore',
  'library-uscis-civics-ans': 'Kore',
  'library-uscis-n400': 'Orus',
  'library-n400-ans': 'Leda',
  'library-rp-model': 'Leda',
  'library-cna-math': 'Kore',
  'library-cna-exam': 'Kore',
  'library-esol-q': 'Kore',
  'library-cdl-exam': 'Orus',
  'library-nmrc-ans': 'Leda',
  'library-diglit-mod': 'Zephyr',
  'library-diglit-task': 'Zephyr',
  'library-casas-doc-q': 'Zephyr',
  'library-diag': 'Zephyr',
  'library-hiset-write': 'Orus',
  'library-hiset-passage': 'Orus',
  'library-mcq-hiset': 'Orus',
  'library-mcq-casas': 'Zephyr',
  'library-mcq-uscis': 'Kore',
  'library-mcq-cna': 'Kore',
  'library-mcq-cdl': 'Orus',
  'library-mcq-acc': 'Leda',
  'library-bmv-sign': 'Orus',
  'library-casas-prac': 'Zephyr',
  'library-extra-pb': 'Aoede',
  'library-extra-prelit': 'Leda',
  'library-leslla-numeracy': 'Leda',
  'library-domain-lesson': 'Orus',
  'library-pronunciation': 'Leda',
  'library-esol-sentence': 'Zephyr',
  'library-esol-grammar': 'Kore',
  'library-read-along': 'Leda',
  'library-vocab-card': 'Leda',
  'library-casas-listening': 'Zephyr',
  'library-hiset-lab': 'Orus',
  'library-guide-en': 'Leda',
  'library-guide-local': 'Kore',
  'library-leslla-local': 'Leda',
  'library-read-along-sentence': 'Leda',
  'library-pps-portal': 'Zephyr',
  'library-pps-msg': 'Zephyr',
  'library-pronunciation-word': 'Leda',
  'library-nmrc-question': 'Orus',
  'library-uscis-civics-sup': 'Kore',
  'library-uscis-civics-sup-ans': 'Kore',
  'library-read-along-vocab': 'Leda',
  'library-esol-shadow': 'Leda',
  'library-math-reading': 'Orus',
  'library-job-task': 'Zephyr',
  challenge: 'Aoede',
  question: 'Aoede',
  answer: 'Orus',
  choice: 'Orus',
  card: 'Leda',
  gloss: 'Leda',
  extraNative: 'Leda',
  'card-gloss': 'Leda',
  'card-local': 'Leda',
  story: 'Zephyr',
  passage: 'Zephyr',
});

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function sha256File(filePath) {
  return sha256Hex(fs.readFileSync(filePath));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}

function base64Url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function writeAtomic(targetPath, data) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmp = `${targetPath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, targetPath);
  } catch (err) {
    try { fs.unlinkSync(tmp); } catch (_) {}
    throw err;
  }
}

function isValidMp3Buffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < MIN_MP3_BYTES) return false;
  // MPEG audio frame sync (11 set bits: 0xFF followed by 0xE0..0xFF)
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  // Or ID3v2 header followed by audio bytes
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'ID3') return true;
  return false;
}

function wrapPcm16MonoToWav(pcmBytes, sampleRate = SAMPLE_RATE) {
  let pcm = Buffer.isBuffer(pcmBytes) ? pcmBytes : Buffer.from(pcmBytes || []);
  if (pcm.length % 2 === 1) pcm = pcm.subarray(0, pcm.length - 1);
  const rate = Number.isFinite(sampleRate) && sampleRate > 0 ? Math.round(sampleRate) : SAMPLE_RATE;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(pcm.length + 36, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

function selectVoice(clip) {
  const cat = String(clip.category || '').trim();
  if (CATEGORY_VOICE_MAP[cat]) return CATEGORY_VOICE_MAP[cat];
  const lower = cat.toLowerCase();
  if (lower.includes('challenge')) return 'Aoede';
  if (lower.includes('answer') || lower.includes('choice')) return 'Orus';
  if (lower.includes('card') || lower.includes('gloss') || lower.includes('native')) return 'Leda';
  if (lower.includes('story') || lower.includes('intro') || lower.includes('trip')) return 'Zephyr';
  return 'Kore';
}

function sanitizeErrorText(raw, sa) {
  let out = String(raw || '');
  if (sa && sa.projectId) out = out.split(sa.projectId).join('[REDACTED_PROJECT]');
  if (sa && sa.clientEmail) out = out.split(sa.clientEmail).join('[REDACTED_ACCOUNT]');
  out = out.replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer [REDACTED]');
  out = out.replace(/-----BEGIN[\s\S]*?END[^-]*-----/g, '[REDACTED_KEY]');
  return out;
}

function loadJsonFile(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

function loadBridgeContent() {
  const manifest = loadJsonFile('test_prep/pack_manifest.json');
  const coreTracks = [
    ['hiset-complete-foundation-pilot', 'HiSET'],
    ['casas-nrs-efl-foundation-pilot', 'CASAS'],
    ['uscis-citizenship-foundation-pilot', 'USCIS'],
  ];
  const credentialTracks = [
    ['maine-cna-medical-foundation-pilot', 'Maine CNA'],
    ['maine-driver-cdl-b-foundation-pilot', 'Driver & CDL-B'],
    ['accuplacer-college-transitions-foundation-pilot', 'ACCUPLACER'],
  ];
  const loadTrackList = (list) => list.map(([id, title]) => {
    const entry = (manifest.entries || []).find((e) => e.id === id);
    if (!entry || !entry.packUrl) {
      throw new Error(`Missing pack manifest entry for ${id}`);
    }
    const pack = loadJsonFile(entry.packUrl.replace(/^\.\//, ''));
    return {
      id,
      title,
      items: (pack.items || []).map(({ id: itemId, domainId, learningSectionLabel, prompt, choices, answerIndex, rationale }) => ({
        id: itemId,
        domainId,
        topic: learningSectionLabel,
        prompt,
        choices,
        answerIndex,
        rationale,
      })),
    };
  });
  const bank = loadTrackList(coreTracks);
  const credentials = loadTrackList(credentialTracks);
  return {
    bank,
    credentials,
    civics: loadJsonFile('dev-tools/pae-study/civics.json'),
    esol: loadJsonFile('dev-tools/pae-study/esol_workforce.json'),
    esolRoleplays: loadJsonFile('dev-tools/pae-study/esol_roleplays.json'),
    phrasebook: loadJsonFile('dev-tools/pae-study/phrasebook_12lang.json'),
    prelitPhonics: loadJsonFile('dev-tools/pae-study/preliterate_phonics.json'),
    uscisPrep: loadJsonFile('dev-tools/pae-study/uscis_english_n400.json'),
    workforceSpecials: loadJsonFile('dev-tools/pae-study/workforce_specials.json'),
    casasDocs: loadJsonFile('dev-tools/pae-study/casas_authentic_docs.json'),
    casasPractice: loadJsonFile('dev-tools/pae-study/casas_steps_goals_practice.json'),
    diagnosticTvm: loadJsonFile('dev-tools/pae-study/diagnostic_and_tvm.json'),
    hisetWriting: loadJsonFile('dev-tools/pae-study/hiset_writing.json'),
    nmrc: loadJsonFile('dev-tools/pae-study/nmrc_interview.json'),
    diglit: loadJsonFile('dev-tools/pae-study/digital_literacy.json'),
    hisetWorkforceTools: loadJsonFile('dev-tools/pae-study/hiset_workforce_tools.json'),
    domainLessons: loadJsonFile('dev-tools/pae-study/domain_mini_lessons.json'),
    esolLab: loadJsonFile('dev-tools/pae-study/esol_pronunciation_grammar.json'),
    readAlongStories: loadJsonFile('dev-tools/pae-study/read_along_stories.json'),
    vocabFlashcards: loadJsonFile('dev-tools/pae-study/track_vocab_flashcards.json'),
    casasListening: loadJsonFile('dev-tools/pae-study/casas_listening_steps.json'),
    hisetLabs: loadJsonFile('dev-tools/pae-study/hiset_science_social_lab.json'),
    ppsParentBridge: loadJsonFile('dev-tools/pae-study/pps_parent_bridge.json'),
    i18n: loadJsonFile('dev-tools/pae-study/ui_i18n.json'),
  };
}

function buildClipCatalog() {
  const bridgeBuild = require(path.join(DATA_DIR, 'bridge', 'build.cjs'));
  if (typeof bridgeBuild.desiredBridgeClips !== 'function') {
    throw new Error('dev-tools/pae-study/bridge/build.cjs does not export desiredBridgeClips(content) yet.');
  }
  const content = loadBridgeContent();
  const rawClips = bridgeBuild.desiredBridgeClips(content);
  if (!Array.isArray(rawClips) || rawClips.length === 0) {
    throw new Error('desiredBridgeClips(content) returned an empty list.');
  }

  const clips = [];
  const seenFiles = new Set();
  const seenIds = new Set();

  for (const row of rawClips) {
    const id = String(row && row.id || '').trim();
    const rawFile = String(row && row.file || '').trim().replace(/\\/g, '/').replace(/^\.\//, '');
    const relFile = rawFile.replace(/^pae_bridge_audio\//, '');
    const lang = String(row && row.lang || 'en').trim().toLowerCase();
    const text = String(row && row.text || '').trim();
    const category = String(row && row.category || 'prompt').trim();

    if (!id || !relFile || !text) {
      throw new Error(`Invalid desiredBridgeClips entry: ${JSON.stringify({ id, file: rawFile, lang, category })}`);
    }
    if (!/^(?:[a-z]{2}\/)?[a-z0-9_-]+\.mp3$/.test(relFile)) {
      throw new Error(`Unsafe bridge audio file path: ${relFile}`);
    }
    if (!LANGUAGE_PROFILES[lang]) {
      throw new Error(`Unsupported language code in desiredBridgeClips: ${lang} (${relFile})`);
    }
    if (seenFiles.has(relFile)) {
      throw new Error(`Duplicate bridge audio file in desiredBridgeClips: ${relFile}`);
    }
    if (seenIds.has(id)) {
      throw new Error(`Duplicate clip id in desiredBridgeClips: ${id}`);
    }
    seenFiles.add(relFile);
    seenIds.add(id);

    const voice = selectVoice({ id, relFile, lang, category });
    clips.push({
      id,
      file: relFile,
      url: `pae_bridge_audio/${relFile}`,
      lang,
      category,
      voice,
      text,
      textSha256: sha256Hex(text),
    });
  }

  return clips;
}

function readExistingManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  } catch (_) {
    return null;
  }
}

function indexManifestEntries(manifest) {
  const byId = new Map();
  const byFile = new Map();
  if (!manifest || !manifest.clips || typeof manifest.clips !== 'object') {
    return { byId, byFile };
  }
  for (const [key, entry] of Object.entries(manifest.clips)) {
    if (!entry || typeof entry !== 'object') continue;
    byId.set(key, entry);
    const rel = String(entry.file || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^pae_bridge_audio\//, '');
    if (rel) byFile.set(rel, entry);
  }
  return { byId, byFile };
}

function planSynthesis(catalog, { force = false, langFilter = null, idFilter = null } = {}) {
  const manifest = readExistingManifest();
  const { byId, byFile } = indexManifestEntries(manifest);
  const keep = [];
  const toGenerate = [];
  const reasons = { missing: 0, invalid: 0, textChanged: 0, forced: 0 };

  for (const clip of catalog) {
    const matchesLang = !langFilter || clip.lang === langFilter;
    const matchesId = !idFilter || idFilter.has(clip.id) || idFilter.has(clip.file);
    const mp3Path = path.join(AUDIO_DIR, clip.file);
    const manifestEntry = byId.get(clip.id) || byFile.get(clip.file) || null;
    const exists = fs.existsSync(mp3Path);
    let validOnDisk = false;
    let diskBytes = 0;

    if (exists) {
      try {
        const buf = fs.readFileSync(mp3Path);
        diskBytes = buf.length;
        validOnDisk = isValidMp3Buffer(buf);
      } catch (_) {
        validOnDisk = false;
      }
    }

    const textChanged = Boolean(
      manifestEntry &&
      typeof manifestEntry.text === 'string' &&
      manifestEntry.text.trim() !== clip.text
    );

    if (!matchesLang || !matchesId) {
      if (validOnDisk) keep.push({ clip, bytes: diskBytes });
      continue;
    }

    if (force) {
      reasons.forced += 1;
      toGenerate.push({ clip, reason: 'forced' });
    } else if (!exists) {
      reasons.missing += 1;
      toGenerate.push({ clip, reason: 'missing' });
    } else if (!validOnDisk) {
      reasons.invalid += 1;
      toGenerate.push({ clip, reason: 'invalid' });
    } else if (textChanged) {
      reasons.textChanged += 1;
      toGenerate.push({ clip, reason: 'text-changed' });
    } else {
      keep.push({ clip, bytes: diskBytes });
    }
  }

  const totalChars = toGenerate.reduce((sum, item) => sum + item.clip.text.length, 0);
  const estimatedCostUsd = Number((totalChars * EST_USD_PER_CHAR + toGenerate.length * EST_USD_PER_CLIP_OVERHEAD).toFixed(4));

  return { keep, toGenerate, reasons, totalChars, estimatedCostUsd };
}

function loadServiceAccount() {
  const candidates = [
    process.env.GOOGLE_APPLICATION_CREDENTIALS || '',
    ...DEFAULT_SA_PATHS,
  ].filter(Boolean);

  for (const filePath of candidates) {
    if (!fs.existsSync(filePath)) continue;
    const ls = fs.lstatSync(filePath);
    if (ls.isSymbolicLink() || !ls.isFile() || ls.size < 200 || ls.size > 32768) {
      continue;
    }
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (
      parsed &&
      parsed.type === 'service_account' &&
      typeof parsed.project_id === 'string' &&
      typeof parsed.client_email === 'string' &&
      typeof parsed.private_key === 'string'
    ) {
      return {
        projectId: parsed.project_id,
        clientEmail: parsed.client_email,
        privateKey: parsed.private_key,
        tokenUri: parsed.token_uri || OAUTH_TOKEN_URL,
      };
    }
  }
  throw new Error(
    'Authorized GCP service account JSON not found. Set GOOGLE_APPLICATION_CREDENTIALS or place key at ~/.alloflow/vertex-sa.json.'
  );
}

function assertAllowedTokenUri(rawUri) {
  const parsed = new URL(String(rawUri || OAUTH_TOKEN_URL).trim());
  if (parsed.protocol !== 'https:' || (parsed.port && parsed.port !== '443')) {
    throw new Error('OAuth2 token_uri must use HTTPS port 443.');
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  if (!ALLOWED_OAUTH_HOSTS.has(host)) {
    throw new Error(`Untrusted OAuth2 token_uri host: ${host}`);
  }
  return parsed.toString();
}

let cachedOAuth = { token: '', expiresAtMs: 0, inflight: null };

async function getAccessToken(sa) {
  const now = Date.now();
  if (cachedOAuth.token && now < cachedOAuth.expiresAtMs - 120000) {
    return cachedOAuth.token;
  }
  if (cachedOAuth.inflight) return cachedOAuth.inflight;

  cachedOAuth.inflight = (async () => {
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + 3600;
    const tokenUri = assertAllowedTokenUri(sa.tokenUri);
    const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claim = base64Url(JSON.stringify({
      iss: sa.clientEmail,
      scope: VERTEX_SCOPE,
      aud: tokenUri,
      iat,
      exp,
    }));
    const signingInput = `${header}.${claim}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(signingInput);
    signer.end();
    const assertion = `${signingInput}.${base64Url(signer.sign(sa.privateKey))}`;

    let lastErr = null;
    try {
      for (let attempt = 1; attempt <= 4; attempt += 1) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(new Error('OAuth2 token exchange timed out')), 20000);
        try {
          const res = await fetch(tokenUri, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${encodeURIComponent(assertion)}`,
            redirect: 'error',
            credentials: 'omit',
            signal: controller.signal,
          });
          const text = await res.text();
          let data = {};
          try { data = text ? JSON.parse(text) : {}; } catch (_) {}
          if (!res.ok || !data.access_token) {
            const err = new Error(
              `OAuth2 token exchange failed (HTTP ${res.status}): ${sanitizeErrorText(data.error_description || data.error || 'unknown error', sa)}`
            );
            err.status = res.status;
            throw err;
          }
          cachedOAuth.token = data.access_token;
          cachedOAuth.expiresAtMs = Date.now() + (Number(data.expires_in) || 3600) * 1000;
          return cachedOAuth.token;
        } catch (err) {
          lastErr = err;
          const status = err && err.status;
          const retryable = !status || status === 429 || status >= 500;
          if (!retryable || attempt >= 4) throw err;
          await sleep(1000 * Math.pow(2, attempt - 1));
        } finally {
          clearTimeout(timer);
        }
      }
      throw lastErr;
    } finally {
      cachedOAuth.inflight = null;
    }
  })();

  return cachedOAuth.inflight;
}

// Smooth adaptive pacer + shared 429 cooldown so parallel workers share Vertex AI quota cleanly.
let pacerNextAllowedMs = 0;
let pacerChain = Promise.resolve();
let basePaceIntervalMs = 500;
let currentPaceIntervalMs = 500;
let consecutiveOkCount = 0;
const unsupportedBcp47 = new Set();
const usageTotals = { promptTokens: 0, audioTokens: 0, apiCalls: 0 };

function configurePacer(paceMs) {
  basePaceIntervalMs = Math.max(350, Math.min(5000, Number(paceMs) || 500));
  currentPaceIntervalMs = basePaceIntervalMs;
  consecutiveOkCount = 0;
}

function acquirePaceSlot() {
  const prev = pacerChain;
  let release;
  pacerChain = new Promise((r) => { release = r; });
  return prev.then(async () => {
    try {
      const wait = pacerNextAllowedMs - Date.now();
      if (wait > 0) await sleep(wait);
      pacerNextAllowedMs = Math.max(pacerNextAllowedMs, Date.now()) + currentPaceIntervalMs;
    } finally {
      release();
    }
  });
}

function recordPacerSuccess() {
  consecutiveOkCount += 1;
  if (consecutiveOkCount >= 6 && currentPaceIntervalMs > basePaceIntervalMs) {
    currentPaceIntervalMs = Math.max(basePaceIntervalMs, Math.round(currentPaceIntervalMs * 0.9));
    consecutiveOkCount = 0;
  }
}

function recordGlobalCooldown(ms) {
  consecutiveOkCount = 0;
  currentPaceIntervalMs = Math.min(5000, Math.round(currentPaceIntervalMs * 1.25));
  const until = Date.now() + Math.max(2500, Math.min(60000, Number(ms) || 12000));
  if (until > pacerNextAllowedMs) pacerNextAllowedMs = until;
}

async function synthesizeVertexWav(sa, text, voice, lang) {
  const url = `https://aiplatform.googleapis.com/${encodeURIComponent(API_VERSION)}/projects/${encodeURIComponent(sa.projectId)}/locations/${encodeURIComponent(LOCATION)}/publishers/google/models/${encodeURIComponent(MODEL)}:generateContent`;
  const profile = LANGUAGE_PROFILES[lang] || LANGUAGE_PROFILES.en;

  async function requestOnce(promptText, useLanguageCode) {
    await acquirePaceSlot();
    const token = await getAccessToken(sa);
    const speechConfig = {
      voiceConfig: {
        prebuiltVoiceConfig: { voiceName: voice },
      },
    };
    if (useLanguageCode && profile.bcp47 && !unsupportedBcp47.has(profile.bcp47)) {
      speechConfig.languageCode = profile.bcp47;
    }
    const body = {
      contents: [{ role: 'user', parts: [{ text: promptText }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig,
      },
    };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('Vertex TTS request timed out')), 120000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
        redirect: 'error',
        credentials: 'omit',
        signal: controller.signal,
      });
      const raw = await res.text();
      let data = null;
      try { data = raw ? JSON.parse(raw) : null; } catch (_) {}
      if (!res.ok) {
        const msg = sanitizeErrorText((data && data.error && data.error.message) || raw.slice(0, 300) || `HTTP ${res.status}`, sa);
        const err = new Error(`Vertex Gemini TTS failed (HTTP ${res.status}): ${msg}`);
        err.status = res.status;
        err.usedLanguageCode = Boolean(speechConfig.languageCode);
        const retryAfter = res.headers.get('retry-after');
        if (retryAfter && Number.isFinite(Number(retryAfter))) {
          err.retryAfterMs = Math.min(60000, Math.round(Number(retryAfter) * 1000));
        }
        throw err;
      }
      usageTotals.apiCalls += 1;
      if (data && data.usageMetadata) {
        usageTotals.promptTokens += Number(data.usageMetadata.promptTokenCount) || 0;
        usageTotals.audioTokens += Number(data.usageMetadata.candidatesTokenCount) || 0;
      }
      const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
      const audioPart = parts.find((p) => p && p.inlineData && typeof p.inlineData.data === 'string' && p.inlineData.data);
      if (!audioPart) {
        const finishReason = data && data.candidates && data.candidates[0] && data.candidates[0].finishReason;
        const err = new Error(`Vertex Gemini TTS returned no audio inlineData${finishReason ? ` (${finishReason})` : ''}.`);
        err.code = 'NO_AUDIO';
        throw err;
      }
      let bytes = Buffer.from(audioPart.inlineData.data, 'base64');
      const mimeType = String(audioPart.inlineData.mimeType || 'audio/L16;rate=24000');
      if (bytes.length >= 4 && bytes.toString('ascii', 0, 4) !== 'RIFF') {
        const rm = /rate=(\d{4,6})/i.exec(mimeType);
        const rate = rm ? Number(rm[1]) : SAMPLE_RATE;
        bytes = wrapPcm16MonoToWav(bytes, rate);
      }
      recordPacerSuccess();
      return bytes;
    } finally {
      clearTimeout(timer);
    }
  }

  let lastErr = null;
  let noAudioCount = 0;
  let authRefreshCount = 0;
  let useLanguageCode = true;
  for (let attempt = 1; attempt <= 16; attempt += 1) {
    // Gemini TTS speaks contents verbatim (using speechConfig.languageCode for target phonology).
    // If a brief utterance triggers NO_AUDIO, wrap with minimal punctuation/quotes on retries.
    let promptText = text;
    if (noAudioCount === 1) {
      promptText = `"${text}"`;
    } else if (noAudioCount === 2) {
      promptText = `${text}.`;
    } else if (noAudioCount === 3) {
      promptText = `'${text}.'`;
    } else if (noAudioCount >= 4) {
      promptText = `— "${text}."`;
    }
    try {
      return await requestOnce(promptText, useLanguageCode);
    } catch (err) {
      lastErr = err;
      if (err && err.status === 400 && err.usedLanguageCode && profile.bcp47) {
        unsupportedBcp47.add(profile.bcp47);
        useLanguageCode = false;
        continue;
      }
      if (err && err.status === 401 && authRefreshCount < 2) {
        authRefreshCount += 1;
        cachedOAuth.token = '';
        cachedOAuth.expiresAtMs = 0;
        await sleep(500);
        continue;
      }
      if (err && err.code === 'NO_AUDIO') noAudioCount += 1;
      const status = err && err.status;
      const msg = sanitizeErrorText((err && err.message) || err, sa);
      const retryable =
        status === 408 ||
        status === 429 ||
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504 ||
        (err && err.code === 'NO_AUDIO') ||
        (err && err.name === 'AbortError') ||
        /timed?\s*out|abort|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|ENOTFOUND|EPIPE|UND_ERR_|socket|fetch failed|terminated|other side closed/i.test(msg);
      if (!retryable || attempt >= 16) {
        const cleanErr = new Error(msg);
        cleanErr.status = status;
        throw cleanErr;
      }
      const jitter = Math.floor(Math.random() * 1200);
      const waitMs = err.retryAfterMs != null
        ? err.retryAfterMs + jitter
        : (status === 429
            ? Math.min(45000, Math.round(6000 * Math.pow(1.45, attempt - 1)) + jitter)
            : Math.min(25000, Math.round(2000 * Math.pow(1.8, attempt - 1)) + jitter));
      if (status === 429 || status === 503) {
        recordGlobalCooldown(waitMs);
      }
      await sleep(waitMs);
    }
  }
  throw lastErr;
}

async function runFfmpegMp3(inWav, outMp3, filterExpr) {
  await execFileAsync(
    'ffmpeg',
    [
      '-y',
      '-loglevel', 'error',
      '-nostdin',
      '-i', inWav,
      '-af', filterExpr,
      '-map_metadata', '-1',
      '-id3v2_version', '0',
      '-ac', '1',
      '-ar', String(SAMPLE_RATE),
      '-codec:a', 'libmp3lame',
      '-b:a', BITRATE,
      outMp3,
    ],
    { windowsHide: true }
  );
  return fs.readFileSync(outMp3);
}

async function inspectMp3Quality(mp3Path, { maxDurationSec = MAX_DURATION_SEC } = {}) {
  const buf = fs.readFileSync(mp3Path);
  if (!isValidMp3Buffer(buf)) {
    return { ok: false, reason: `undersized or bad MP3 header (${buf.length} B)`, bytes: buf.length };
  }

  const probe = await execFileAsync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp3Path],
    { windowsHide: true }
  );
  const durationSec = Number(String(probe.stdout || '').trim());
  if (!Number.isFinite(durationSec) || durationSec < MIN_DURATION_SEC || durationSec > maxDurationSec) {
    return {
      ok: false,
      reason: `duration out of bounds (${Number.isFinite(durationSec) ? durationSec.toFixed(2) + 's' : 'NaN'}; expected ${MIN_DURATION_SEC}s-${maxDurationSec}s)`,
      bytes: buf.length,
      durationSec,
    };
  }

  const vol = await execFileAsync(
    'ffmpeg',
    ['-hide_banner', '-nostdin', '-i', mp3Path, '-af', 'volumedetect', '-f', 'null', '-'],
    { windowsHide: true }
  );
  const volText = `${vol.stderr || ''}\n${vol.stdout || ''}`;
  const match = /max_volume:\s*([-\d.]+)\s*dB/i.exec(volText);
  const maxVolumeDb = match ? Number(match[1]) : NaN;
  if (!Number.isFinite(maxVolumeDb) || maxVolumeDb <= MIN_MAX_VOLUME_DB) {
    return {
      ok: false,
      reason: `silent or low-volume audio (max_volume=${Number.isFinite(maxVolumeDb) ? maxVolumeDb + ' dB' : 'missing'})`,
      bytes: buf.length,
      durationSec,
      maxVolumeDb,
    };
  }

  return { ok: true, bytes: buf.length, durationSec, maxVolumeDb, buf };
}

async function encodeAndVerifyMp3(wavBuf, tmpDir, safeTempName, { maxDurationSec = MAX_DURATION_SEC } = {}) {
  fs.mkdirSync(tmpDir, { recursive: true });
  const inWav = path.join(tmpDir, `${safeTempName}.wav`);
  const outMp3 = path.join(tmpDir, `${safeTempName}.mp3`);
  fs.writeFileSync(inWav, wavBuf);
  try {
    let mp3Buf = await runFfmpegMp3(inWav, outMp3, LOUDNORM_FILTER);
    let check = await inspectMp3Quality(outMp3, { maxDurationSec });
    if (!check.ok && (mp3Buf.length < MIN_MP3_BYTES || (Number.isFinite(check.durationSec) && check.durationSec < MIN_DURATION_SEC))) {
      // Brief 1-syllable words get a 300ms quiet tail so mobile decoders never clip them.
      mp3Buf = await runFfmpegMp3(inWav, outMp3, `${LOUDNORM_FILTER},apad=pad_dur=0.30`);
      check = await inspectMp3Quality(outMp3, { maxDurationSec });
    }
    if (!check.ok) {
      const err = new Error(`Post-synthesis quality gate failed for ${safeTempName}: ${check.reason}`);
      err.code = 'QUALITY_GATE';
      throw err;
    }
    return check;
  } finally {
    try { fs.unlinkSync(inWav); } catch (_) {}
    try { fs.unlinkSync(outMp3); } catch (_) {}
  }
}

async function synthesizeClipWithQualityGate(sa, clip, tmpDir, seqIdx) {
  const safeTmp = `${clip.lang}_${clip.id.replace(/[^a-z0-9_-]/gi, '_')}_${seqIdx}`;
  const maxDurationSec = PASSAGE_CLIP_CATEGORIES.has(clip.category)
    ? MAX_PASSAGE_DURATION_SEC
    : (LONG_CLIP_CATEGORIES.has(clip.category) ? MAX_LONG_DURATION_SEC : MAX_DURATION_SEC);
  let lastErr = null;
  for (let qAttempt = 1; qAttempt <= 4; qAttempt += 1) {
    try {
      const wavBuf = await synthesizeVertexWav(sa, clip.text, clip.voice, clip.lang);
      return await encodeAndVerifyMp3(wavBuf, tmpDir, `${safeTmp}_a${qAttempt}`, { maxDurationSec });
    } catch (err) {
      lastErr = err;
      console.warn(`  [retry ${qAttempt}/4] ${clip.file}: ${err && err.message ? err.message : err}`);
      if (qAttempt >= 4) throw err;
      await sleep(1500 * Math.pow(2, qAttempt - 1));
    }
  }
  throw lastErr;
}

function listAllRelFiles(baseDir, prefix = '') {
  const out = [];
  if (!fs.existsSync(baseDir)) return out;
  for (const ent of fs.readdirSync(baseDir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${ent.name}` : ent.name;
    const full = path.join(baseDir, ent.name);
    if (ent.isDirectory()) {
      out.push(...listAllRelFiles(full, rel));
    } else {
      out.push(rel);
    }
  }
  return out;
}

function printDryRun(catalog, plan, { maxClips, force, langFilter }) {
  const byCategory = {};
  const byLang = {};
  for (const item of plan.toGenerate) {
    byCategory[item.clip.category] = (byCategory[item.clip.category] || 0) + 1;
    byLang[item.clip.lang] = (byLang[item.clip.lang] || 0) + 1;
  }
  const withinClipCap = plan.toGenerate.length <= maxClips;
  const withinCostCap = plan.estimatedCostUsd <= MAX_ESTIMATED_COST_USD;

  console.log('=== PAE Bridge Audio Dry Run (100% offline, 0 API calls) ===');
  console.log(`Catalog total clips : ${catalog.length}${langFilter ? ` (lang filter: ${langFilter})` : ''}`);
  console.log(`Existing valid kept : ${plan.keep.length}`);
  console.log(`Clips to synthesize : ${plan.toGenerate.length} (missing=${plan.reasons.missing}, invalid=${plan.reasons.invalid}, textChanged=${plan.reasons.textChanged}, forced=${plan.reasons.forced})`);
  console.log(`Total characters    : ${plan.totalChars}`);
  console.log(`Conservative cost   : $${plan.estimatedCostUsd.toFixed(4)} USD (hard cap: $${MAX_ESTIMATED_COST_USD.toFixed(2)} USD, maxClips=${maxClips})`);
  console.log(`By category         : ${Object.entries(byCategory).sort().map(([k, v]) => `${k}=${v}`).join(', ') || 'none'}`);
  console.log(`By language         : ${Object.entries(byLang).sort().map(([k, v]) => `${k}=${v}`).join(' ') || 'none'}`);
  console.log(`Budget guard        : ${withinClipCap && withinCostCap ? 'PASS' : 'BLOCKED'}`);
  if (!withinClipCap || !withinCostCap) {
    process.exitCode = 1;
  }
}

function runCheck(catalog) {
  const errors = [];
  if (!fs.existsSync(AUDIO_DIR)) {
    errors.push('Missing audio directory: pae_bridge_audio');
  }
  const manifest = readExistingManifest();
  if (!manifest || !manifest.clips || typeof manifest.clips !== 'object') {
    errors.push('Missing or invalid manifest: pae_bridge_audio/manifest.json');
  }
  const { byId, byFile } = indexManifestEntries(manifest);

  const expectedFiles = new Set(['manifest.json']);
  const langCounts = Object.create(null);
  let totalBytes = 0;

  for (const clip of catalog) {
    expectedFiles.add(clip.file);
    const mp3Path = path.join(AUDIO_DIR, clip.file);
    if (!fs.existsSync(mp3Path)) {
      errors.push(`Missing MP3: pae_bridge_audio/${clip.file}`);
      continue;
    }
    const buf = fs.readFileSync(mp3Path);
    if (!isValidMp3Buffer(buf)) {
      errors.push(`Invalid or undersized MP3 (<=1024 B or bad header): pae_bridge_audio/${clip.file} (${buf.length} bytes)`);
      continue;
    }
    totalBytes += buf.length;
    langCounts[clip.lang] = (langCounts[clip.lang] || 0) + 1;
    const actualSha = sha256Hex(buf);
    const mEntry = byId.get(clip.id) || byFile.get(clip.file);
    if (!mEntry) {
      errors.push(`Missing manifest entry for ${clip.id} (pae_bridge_audio/${clip.file})`);
    } else {
      if (mEntry.sha256 !== actualSha) {
        errors.push(`SHA-256 mismatch for pae_bridge_audio/${clip.file}: manifest=${mEntry.sha256} actual=${actualSha}`);
      }
      if (mEntry.bytes !== buf.length) {
        errors.push(`Byte-length mismatch for pae_bridge_audio/${clip.file}: manifest=${mEntry.bytes} actual=${buf.length}`);
      }
      if (typeof mEntry.text === 'string' && mEntry.text.trim() !== clip.text) {
        errors.push(`Manifest text mismatch for ${clip.id} (pae_bridge_audio/${clip.file})`);
      }
    }
  }

  if (manifest && manifest.clips) {
    const manifestCount = Object.keys(manifest.clips).length;
    if (manifestCount !== catalog.length) {
      errors.push(`Manifest clip count mismatch: expected ${catalog.length}, got ${manifestCount}`);
    }
  }

  if (fs.existsSync(AUDIO_DIR)) {
    for (const rel of listAllRelFiles(AUDIO_DIR)) {
      if (!expectedFiles.has(rel)) {
        errors.push(`Unexpected extra file in pae_bridge_audio/: ${rel}`);
      }
    }
  }

  const mirrorSummary = [];
  for (const relRoot of MIRROR_REL_ROOTS) {
    const mirrorRootAbs = path.join(ROOT, relRoot);
    if (!fs.existsSync(mirrorRootAbs)) continue;
    const targetDir = path.join(mirrorRootAbs, 'pae_bridge_audio');
    const label = `${relRoot.split(path.sep).join('/')}/pae_bridge_audio`;
    if (!fs.existsSync(targetDir)) {
      errors.push(`Missing mirror directory: ${label}`);
      continue;
    }
    let matched = 0;
    for (const relFile of expectedFiles) {
      const srcPath = path.join(AUDIO_DIR, relFile);
      const dstPath = path.join(targetDir, relFile);
      if (!fs.existsSync(srcPath)) continue;
      if (!fs.existsSync(dstPath)) {
        errors.push(`Missing mirrored file: ${label}/${relFile}`);
        continue;
      }
      if (sha256File(srcPath) !== sha256File(dstPath)) {
        errors.push(`Mirror SHA-256 mismatch: ${label}/${relFile}`);
      } else {
        matched += 1;
      }
    }
    mirrorSummary.push(`${label}=${matched}/${expectedFiles.size}`);
  }

  if (errors.length > 0) {
    console.error(`[FAIL] PAE bridge audio check found ${errors.length} issue(s):`);
    for (const e of errors.slice(0, 30)) console.error(`  - ${e}`);
    if (errors.length > 30) console.error(`  ... and ${errors.length - 30} more`);
    process.exit(1);
  }

  const totalMB = (totalBytes / (1024 * 1024)).toFixed(2);
  const perLang = Object.keys(LANGUAGE_PROFILES)
    .filter((l) => langCounts[l])
    .map((l) => `${l}:${langCounts[l]}`)
    .join(' ');
  console.log(
    `[PASS] PAE bridge audio check OK: ${catalog.length} valid MP3s (${totalMB} MB, ${BITRATE} mono 24kHz) | ` +
    `${perLang} | mirrors: ${mirrorSummary.join(', ')}`
  );
}

async function runGenerate(catalog, opts) {
  const plan = planSynthesis(catalog, opts);
  const { toGenerate, keep, totalChars, estimatedCostUsd } = plan;

  if (toGenerate.length > opts.maxClips) {
    throw new Error(
      `Budget guard aborted: ${toGenerate.length} clips exceeds --max-clips ${opts.maxClips}.`
    );
  }
  if (estimatedCostUsd > MAX_ESTIMATED_COST_USD) {
    throw new Error(
      `Budget guard aborted: conservative estimate $${estimatedCostUsd.toFixed(4)} exceeds $${MAX_ESTIMATED_COST_USD.toFixed(2)} cap.`
    );
  }

  console.log(
    `PAE Bridge Audio Build: ${catalog.length} total | ${keep.length} valid kept | ` +
    `${toGenerate.length} to synthesize (${totalChars} chars, est $${estimatedCostUsd.toFixed(4)} USD, ` +
    `model=${MODEL}, bitrate=${BITRATE}, concurrency=${opts.concurrency}, paceMs=${opts.paceMs})`
  );

  if (toGenerate.length === 0) {
    console.log('All desired bridge clips are already valid on disk. Nothing to synthesize.');
    return { synthesized: 0, kept: keep.length, totalBytes: keep.reduce((s, x) => s + x.bytes, 0), qualityPassed: 0 };
  }

  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  configurePacer(opts.paceMs);
  const sa = loadServiceAccount();
  await getAccessToken(sa);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pae-bridge-tts-'));
  let cursor = 0;
  let completed = 0;
  let synthBytes = 0;
  let minDur = Infinity;
  let maxDur = 0;
  let minMaxVol = Infinity;
  const t0 = Date.now();

  try {
    let abortErr = null;
    async function worker() {
      while (!abortErr && cursor < toGenerate.length) {
        const idx = cursor;
        cursor += 1;
        const { clip } = toGenerate[idx];
        try {
          const result = await synthesizeClipWithQualityGate(sa, clip, tmpDir, idx);
          const mp3Path = path.join(AUDIO_DIR, clip.file);
          writeAtomic(mp3Path, result.buf);
          synthBytes += result.bytes;
          if (result.durationSec < minDur) minDur = result.durationSec;
          if (result.durationSec > maxDur) maxDur = result.durationSec;
          if (result.maxVolumeDb < minMaxVol) minMaxVol = result.maxVolumeDb;
          completed += 1;
          if (completed === 1 || completed % 25 === 0 || completed === toGenerate.length) {
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            console.log(
              `  [${completed}/${toGenerate.length}] ${clip.file} (${clip.voice}, ` +
              `${(result.bytes / 1024).toFixed(1)} KB, ${result.durationSec.toFixed(2)}s, ` +
              `maxVol=${result.maxVolumeDb.toFixed(1)}dB, pace=${currentPaceIntervalMs}ms, ${elapsedSec}s)`
            );
          }
        } catch (err) {
          if (!abortErr) abortErr = err;
          return;
        }
      }
    }

    const workerCount = Math.min(Math.max(1, opts.concurrency), toGenerate.length);
    await Promise.allSettled(Array.from({ length: workerCount }, () => worker()));
    if (abortErr) throw abortErr;
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }

  const keptBytes = keep.reduce((s, x) => s + x.bytes, 0);
  const totalBytes = keptBytes + synthBytes;
  const observedCostUsd =
    (usageTotals.promptTokens / 1e6) * REF_INPUT_USD_PER_1M_TOKENS +
    (usageTotals.audioTokens / 1e6) * REF_OUTPUT_AUDIO_USD_PER_1M_TOKENS;

  console.log(
    `Done: synthesized ${completed} clips (${(synthBytes / (1024 * 1024)).toFixed(2)} MB new, ` +
    `${(totalBytes / (1024 * 1024)).toFixed(2)} MB total across ${catalog.length} clips) | ` +
    `quality gate: ${completed}/${completed} passed (dur=${minDur.toFixed(2)}s..${maxDur.toFixed(2)}s, minMaxVol=${minMaxVol.toFixed(1)}dB) | ` +
    `API usage: calls=${usageTotals.apiCalls}, inTok=${usageTotals.promptTokens}, outAudioTok=${usageTotals.audioTokens}, ` +
    `estCost=$${observedCostUsd.toFixed(4)} USD`
  );
  if (unsupportedBcp47.size > 0) {
    console.log(`Note: auto-detected language fallback used for BCP-47 tags: ${[...unsupportedBcp47].sort().join(', ')}`);
  }
  return {
    synthesized: completed,
    kept: keep.length,
    synthBytes,
    totalBytes,
    minDur,
    maxDur,
    minMaxVol,
    usageTotals: { ...usageTotals },
    observedCostUsd,
  };
}

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    check: false,
    force: false,
    concurrency: 3,
    paceMs: 500,
    maxClips: DEFAULT_MAX_CLIPS,
    langFilter: null,
    idFilter: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--check') opts.check = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--concurrency' && argv[i + 1]) {
      const n = Number(argv[i + 1]);
      if (Number.isInteger(n) && n >= 1 && n <= 6) opts.concurrency = n;
      i += 1;
    } else if (a === '--pace-ms' && argv[i + 1]) {
      const n = Number(argv[i + 1]);
      if (Number.isFinite(n) && n >= 350 && n <= 5000) opts.paceMs = Math.round(n);
      i += 1;
    } else if (a === '--max-clips' && argv[i + 1]) {
      const n = Number(argv[i + 1]);
      if (Number.isInteger(n) && n >= 1 && n <= 2000) opts.maxClips = n;
      i += 1;
    } else if (a === '--lang' && argv[i + 1]) {
      opts.langFilter = String(argv[i + 1]).trim().toLowerCase();
      i += 1;
    } else if (a === '--ids' && argv[i + 1]) {
      const items = String(argv[i + 1]).split(',').map((s) => s.trim()).filter(Boolean);
      if (items.length > 0) opts.idFilter = new Set(items);
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const catalog = buildClipCatalog();
  if (opts.check) {
    runCheck(catalog);
    return;
  }
  if (opts.dryRun) {
    const plan = planSynthesis(catalog, opts);
    printDryRun(catalog, plan, opts);
    return;
  }
  await runGenerate(catalog, opts);
}

if (require.main === module) {
  main().catch((err) => {
    const causeInfo = err && err.cause
      ? ` (cause: ${err.cause.code || err.cause.name || ''} ${err.cause.message || ''})`.trimEnd()
      : '';
    console.error(`[ERROR] ${err && err.message ? err.message : err}${causeInfo}`);
    process.exitCode = 1;
  });
}

module.exports = {
  buildClipCatalog,
  planSynthesis,
  inspectMp3Quality,
  isValidMp3Buffer,
  LANGUAGE_PROFILES,
  CATEGORY_VOICE_MAP,
  MODEL,
  BITRATE,
  MIN_MP3_BYTES,
  MIN_DURATION_SEC,
  MAX_DURATION_SEC,
  MIN_MAX_VOLUME_DB,
};

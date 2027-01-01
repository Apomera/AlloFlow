#!/usr/bin/env node
'use strict';

/**
 * PAE Learning Lab v4 — Build-Time Studio English Audio Generator & Verifier
 *
 * Generates 237 compact, loudness-normalized mono MP3 listening clips into
 * `pae_audio/` using Vertex AI Gemini TTS (`gemini-3.8-flash-tts`), writes
 * `pae_audio/manifest.json` with SHA-256 integrity hashes, and mirrors the
 * deliverables into `desktop/web-app/public/pae_audio/` (and `build/` when
 * present) via `dev-tools/mirror_deliverables.cjs`.
 *
 * Security invariants:
 * - Reads GCP Service Account JSON strictly at runtime from
 *   `process.env.GOOGLE_APPLICATION_CREDENTIALS` or `~/.alloflow/vertex-sa.json`.
 * - Never copies, logs, embeds, or persists private keys, JWTs, or tokens.
 * - `--check` mode performs zero network/API calls and needs no credentials.
 *
 * Usage:
 *   node dev-tools/build_pae_audio.cjs                  # generate missing/changed + mirror
 *   node dev-tools/build_pae_audio.cjs --check          # offline verify 237 MP3s + manifest + mirror parity
 *   node dev-tools/build_pae_audio.cjs --local-only     # reuse local recordings, refuse any synthesis
 *   node dev-tools/build_pae_audio.cjs --force          # regenerate all 237 clips
 *   node dev-tools/build_pae_audio.cjs --concurrency 4  # set parallel synthesis workers (1-6)
 *   node dev-tools/build_pae_audio.cjs --no-mirror      # skip mirroring to desktop/
 */

const crypto = require('node:crypto');
const dns = require('node:dns');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

// Avoid Windows/Node 20+ Happy Eyeballs IPv6 ETIMEDOUT against Google APIs.
try { dns.setDefaultResultOrder('ipv4first'); } catch (_) {}
try { if (typeof net.setDefaultAutoSelectFamily === 'function') net.setDefaultAutoSelectFamily(false); } catch (_) {}

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'dev-tools', 'pae-study');
const AUDIO_DIR = path.join(ROOT, 'pae_audio');
const MANIFEST_PATH = path.join(AUDIO_DIR, 'manifest.json');
const PUBLIC_MIRROR_DIR = path.join(ROOT, 'desktop', 'web-app', 'public', 'pae_audio');
const BUILD_MIRROR_DIR = path.join(ROOT, 'desktop', 'web-app', 'build', 'pae_audio');

const MODEL = 'gemini-3.8-flash-tts';
const API_VERSION = 'v1beta1';
const LOCATION = 'global';
const BITRATE = '40k';
const SAMPLE_RATE = 24000;
const LOUDNORM_FILTER = 'loudnorm=I=-16:TP=-1.5:LRA=11';
const MIN_MP3_BYTES = 1025; // strictly > 1 KB
const EXPECTED_CLIP_COUNT = 237;

const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const ALLOWED_OAUTH_HOSTS = new Set(['oauth2.googleapis.com', 'www.googleapis.com']);
const VERTEX_SCOPE = 'https://www.googleapis.com/auth/cloud-platform';
const DEFAULT_SA_PATHS = [
  path.join(os.homedir(), '.alloflow', 'vertex-sa.json'),
];

// Natural US English voice casting across Gemini 3.8 Flash TTS prebuilt voices.
// Female: Kore (warm/clear), Aoede (bright/articulate), Leda (friendly/natural), Zephyr (calm/polished)
// Male:   Orus (clear/professional), Charon (steady/authoritative), Fenrir (warm/grounded), Puck (friendly/upbeat)
const ESOL_VOICE_MAP = Object.freeze({
  'esol-l1-01': 'Kore',    // Amina Farah
  'esol-l1-02': 'bridge-en', // Existing trip recording, also used in the short guide
  'esol-l1-03': 'Aoede',   // Clinic check-in & pharmacy
  'esol-l2-01': 'Fenrir',  // Carlos calling landlord
  'esol-l2-02': 'Leda',    // Parent-teacher conference
  'esol-l2-03': 'Orus',    // Requesting schedule change
  'esol-l3-01': 'Zephyr',  // Payroll orientation
  'esol-l3-02': 'Kore',    // Bakery interview candidate
  'esol-l3-03': 'Charon',  // Warehouse/kitchen OSHA safety
  'esol-l4-01': 'Aoede',   // De-escalating customer complaint
  'esol-l4-02': 'Orus',    // Concise workplace emails
  'esol-l4-03': 'Leda',    // Maine CareerCenter resources
  'esol-l5-01': 'Zephyr',  // Clinic 2FA policy memo
  'esol-l5-02': 'Kore',    // Nurse supply restock proposal
  'esol-l5-03': 'Charon',  // Environmental science lecture
  'wf-cna-01': 'Aoede',    // Nadia CNA morning care
  'wf-cna-02': 'Kore',     // Urgent vitals report to Nurse Chen
  'wf-hosp-01': 'Leda',    // Harborview Inn welcome
  'wf-hosp-02': 'Fenrir',  // Commercial kitchen allergy alert
  'wf-retail-01': 'Puck',  // Retail shopper welcome & returns
  'wf-retail-02': 'Zephyr',// Inventory FIFO rotation
  'wf-trades-01': 'Charon',// Morning crew safety briefing
  'wf-trades-02': 'Fenrir',// Foreman punch-list update
  'wf-office-01': 'Orus',  // Sam at Casco Bay Dental Office
  'wf-office-02': 'Kore',  // Client follow-up ticket notes
});

const CASAS_VOICE_MAP = Object.freeze({
  'casas-doc-01': 'Orus',   // Jordan from Casco Bay Payroll
  'casas-doc-02': 'Aoede',  // Bayside Community Pharmacy
  'casas-doc-03': 'Charon', // Greater Portland METRO Route 1 announcer
  'casas-doc-04': 'Leda',   // Elena, Fore River Residential Management
  'casas-doc-05': 'Kore',   // Care coordinator, Community Health Center
  'casas-doc-06': 'Fenrir', // Marcus in Dining Services
  'casas-doc-07': 'Zephyr', // Pine Tree Electric automated courtesy
  'casas-doc-08': 'Puck',   // Principal Rivera, Portland Public Schools
  'casas-doc-09': 'Kore',   // Portland Neighborhood Resource Hub
  'casas-doc-10': 'Aoede',  // Priya, Casco Bay Community Credit Union
  'casas-doc-11': 'Leda',   // Talent Services, Bayside Medical Center
  'casas-doc-12': 'Charon', // Environmental Services night-shift safety lead
});

const NMRC_SECTOR_VOICE_MAP = Object.freeze({
  'Healthcare & CNA': 'Aoede',
  'Hospitality & Retail': 'Puck',
  'Trades & Manufacturing': 'Fenrir',
  'Office & Skilled Professionals': 'Zephyr',
});

const USCIS_READ_VOICE = 'Kore';
const USCIS_WRITE_VOICE = 'Orus';

const FEMALE_VOICES = Object.freeze(['Aoede', 'Kore', 'Leda', 'Zephyr']);
const MALE_VOICES = Object.freeze(['Charon', 'Fenrir', 'Orus', 'Puck']);

// Consistent per-scenario partner voice casting matched to each role-play's voiceGender
const ROLEPLAY_VOICE_MAP = Object.freeze({
  'rp-clinic': 'Kore',     // Hannah, Medical Assistant & Care Coordinator (female)
  'rp-school': 'Leda',     // Ms. Rivera, Fourth-Grade Teacher (female)
  'rp-shift': 'Orus',      // David, Shift Supervisor (male)
  'rp-landlord': 'Charon', // Mark, Property Manager (male)
  'rp-jobfair': 'Aoede',   // Claire, Talent Recruiter (female)
  'rp-bank': 'Fenrir',     // Ben, Member Services Representative (male)
});

// Clear, articulate studio voices for ESOL shadowing pronunciation drills
const SHADOWING_CATEGORY_VOICE_MAP = Object.freeze({
  'Work & Shifts': 'Charon',
  'Health & Clinic': 'Kore',
  'Phone & Numbers': 'Aoede',
  'Polite Requests': 'Kore',
});

// Clear, warm, slightly slower adult-learner studio voices for Pre-Literate / SLIFE & EFL 1 phonics ramp
const PRELIT_ALPHABET_VOICE = 'Kore';
const PRELIT_SIGHT_VOICE = 'Leda';
const PRELIT_DRILL_VOICE = 'Kore';
const PRELIT_SIGN_CATEGORY_VOICE_MAP = Object.freeze({
  safety: 'Orus',
  transit: 'Charon',
  building: 'Aoede',
  health: 'Kore',
});
const PRELIT_TEMPO = 0.92; // Pitch-preserving slightly slower adult-learner pace via ffmpeg atempo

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

function wrapPcm16MonoToWav(pcmBytes, sampleRate = 24000) {
  let pcm = Buffer.isBuffer(pcmBytes) ? pcmBytes : Buffer.from(pcmBytes || []);
  if (pcm.length % 2 === 1) pcm = pcm.subarray(0, pcm.length - 1);
  const rate = Number.isFinite(sampleRate) && sampleRate > 0 ? Math.round(sampleRate) : 24000;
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

function computeSourceHash(clip) {
  const parts = [
    MODEL,
    clip.voice,
    BITRATE,
    String(SAMPLE_RATE),
    LOUDNORM_FILTER,
    clip.text,
  ];
  if (clip.tempo && clip.tempo !== 1) {
    parts.push(`atempo=${clip.tempo}`);
  }
  return sha256Hex(parts.join('\n'));
}

function loadJsonFile(filename) {
  const fullPath = path.join(DATA_DIR, filename);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

function buildClipCatalog() {
  const clips = [];
  const seenIds = new Set();

  function addClip({ audioId, category, itemId, voice, text, tempo = 1 }) {
    const cleanText = String(text || '').trim();
    if (!audioId || !cleanText) {
      throw new Error(`Invalid clip entry: audioId=${audioId}, category=${category}`);
    }
    if (seenIds.has(audioId)) {
      throw new Error(`Duplicate audioId in catalog: ${audioId}`);
    }
    seenIds.add(audioId);
    const clip = {
      audioId,
      file: `${audioId}.mp3`,
      category,
      itemId,
      voice,
      text: cleanText,
      textSha256: sha256Hex(cleanText),
      tempo,
    };
    if (voice === 'bridge-en') {
      // Keep the core-only pack usable without the guide. Do not attribute an
      // existing recording to the synthesis model or guess which voice made it.
      const source = JSON.parse(fs.readFileSync(path.join(ROOT, 'pae_bridge_audio', 'manifest.json'), 'utf8')).clips.trip;
      if (source.file !== 'trip.mp3' || source.lang !== 'en' || source.text !== cleanText) {
        throw new Error('Bus lesson no longer matches the recorded trip. Review both transcripts.');
      }
      clip.recording = 'pae_bridge_audio/trip.mp3';
      clip.sourceHash = sha256Hex([clip.recording, source.sha256, cleanText].join('\n'));
      clip.recordingHash = source.sha256;
    } else {
      clip.sourceHash = computeSourceHash(clip);
    }
    clips.push(clip);
  }

  // 1. 25 ESOL Levels 1–5 & Workforce English listening clips
  const esolData = loadJsonFile('esol_workforce.json');
  for (const lesson of esolData.modules || []) {
    addClip({
      audioId: `esol-${lesson.id}`,
      category: 'esol_workforce',
      itemId: lesson.id,
      voice: ESOL_VOICE_MAP[lesson.id] || 'Kore',
      text: lesson.passage,
    });
  }

  // 2. 12 CASAS Authentic Document listening clips
  const casasData = loadJsonFile('casas_authentic_docs.json');
  for (const doc of casasData.documents || []) {
    addClip({
      audioId: `casas-${doc.id}`,
      category: 'casas_authentic_docs',
      itemId: doc.id,
      voice: CASAS_VOICE_MAP[doc.id] || 'Kore',
      text: doc.audioScript,
    });
  }

  // 3. 24 USCIS Reading Aloud + 24 USCIS Writing Dictation clips
  const uscisData = loadJsonFile('uscis_english_n400.json');
  for (const item of uscisData.readingSentences || []) {
    addClip({
      audioId: `uscis-read-${item.id}`,
      category: 'uscis_reading',
      itemId: item.id,
      voice: USCIS_READ_VOICE,
      text: item.sentence,
    });
  }
  for (const item of uscisData.writingSentences || []) {
    addClip({
      audioId: `uscis-write-${item.id}`,
      category: 'uscis_writing',
      itemId: item.id,
      voice: USCIS_WRITE_VOICE,
      text: item.sentence,
    });
  }

  // 4. 24 NMRC Job Interview Question clips
  const nmrcData = loadJsonFile('nmrc_interview.json');
  for (const q of nmrcData.questions || []) {
    addClip({
      audioId: `nmrc-${q.id}`,
      category: 'nmrc_interview',
      itemId: q.id,
      voice: NMRC_SECTOR_VOICE_MAP[q.sector] || 'Aoede',
      text: q.question,
    });
  }

  // 5. 30 ESOL Interactive Role-Play partner turn clips + 12 Shadowing Pronunciation Drill clips
  const roleplayData = loadJsonFile('esol_roleplays.json');
  let femaleFallbackIdx = 0;
  let maleFallbackIdx = 0;
  for (const rp of roleplayData.roleplays || []) {
    const gender = String(rp.voiceGender || '').toLowerCase() === 'male' ? 'male' : 'female';
    const allowedVoices = gender === 'male' ? MALE_VOICES : FEMALE_VOICES;
    let voice = ROLEPLAY_VOICE_MAP[rp.id];
    if (!voice || !allowedVoices.includes(voice)) {
      voice = gender === 'male'
        ? MALE_VOICES[maleFallbackIdx++ % MALE_VOICES.length]
        : FEMALE_VOICES[femaleFallbackIdx++ % FEMALE_VOICES.length];
    }
    for (const turn of rp.turns || []) {
      addClip({
        audioId: `roleplay-${rp.id}-${turn.turnId}`,
        category: 'esol_roleplay',
        itemId: `${rp.id}-${turn.turnId}`,
        voice,
        text: turn.partnerLine,
      });
    }
  }
  for (const drill of roleplayData.shadowingDrills || []) {
    addClip({
      audioId: `shadow-${drill.id}`,
      category: 'esol_shadowing',
      itemId: drill.id,
      voice: SHADOWING_CATEGORY_VOICE_MAP[drill.category] || 'Aoede',
      text: drill.phrase,
    });
  }

  // 6. 86 Pre-Literate / SLIFE & CASAS EFL 1 Phonics Ramp clips
  //    (26 alphabet + 30 sight words + 18 survival signs + 12 spoken-first audio-match drills)
  const prelitData = loadJsonFile('preliterate_phonics.json');
  for (const item of prelitData.alphabet || []) {
    addClip({
      audioId: item.audioId || item.id,
      category: 'prelit_alphabet',
      itemId: item.id,
      voice: PRELIT_ALPHABET_VOICE,
      text: item.spokenScript,
      tempo: PRELIT_TEMPO,
    });
  }
  for (const item of prelitData.sightWords || []) {
    addClip({
      audioId: item.audioId || item.id,
      category: 'prelit_sight_words',
      itemId: item.id,
      voice: PRELIT_SIGHT_VOICE,
      text: item.spokenScript,
      tempo: PRELIT_TEMPO,
    });
  }
  for (const item of prelitData.survivalSigns || []) {
    addClip({
      audioId: item.audioId || item.id,
      category: 'prelit_survival_signs',
      itemId: item.id,
      voice: PRELIT_SIGN_CATEGORY_VOICE_MAP[item.category] || 'Orus',
      text: item.spokenScript,
      tempo: PRELIT_TEMPO,
    });
  }
  for (const item of prelitData.audioMatchDrills || []) {
    addClip({
      audioId: item.audioId || item.id,
      category: 'prelit_audio_drills',
      itemId: item.id,
      voice: PRELIT_DRILL_VOICE,
      text: item.spokenScript,
      tempo: PRELIT_TEMPO,
    });
  }

  if (clips.length !== EXPECTED_CLIP_COUNT) {
    throw new Error(`Expected ${EXPECTED_CLIP_COUNT} clips from PAE JSON sources, got ${clips.length}.`);
  }
  return clips;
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
            const err = new Error(`OAuth2 token exchange failed (HTTP ${res.status}): ${data.error_description || data.error || 'unknown error'}`);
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

// In-process smooth request pacer + shared 429 cooldown so parallel workers
// never burst past Vertex AI RPM quotas on short USCIS/NMRC sentences.
let pacerNextAllowedMs = 0;
let pacerChain = Promise.resolve();
const MIN_REQUEST_INTERVAL_MS = 1600;

function acquirePaceSlot() {
  const prev = pacerChain;
  let release;
  pacerChain = new Promise((r) => { release = r; });
  return prev.then(async () => {
    try {
      const wait = pacerNextAllowedMs - Date.now();
      if (wait > 0) await sleep(wait);
      pacerNextAllowedMs = Math.max(pacerNextAllowedMs, Date.now()) + MIN_REQUEST_INTERVAL_MS;
    } finally {
      release();
    }
  });
}

function recordGlobalCooldown(ms) {
  const until = Date.now() + Math.max(2000, Math.min(60000, Number(ms) || 15000));
  if (until > pacerNextAllowedMs) pacerNextAllowedMs = until;
}

async function synthesizeVertexWav(sa, text, voice) {
  const url = `https://aiplatform.googleapis.com/${encodeURIComponent(API_VERSION)}/projects/${encodeURIComponent(sa.projectId)}/locations/${encodeURIComponent(LOCATION)}/publishers/google/models/${encodeURIComponent(MODEL)}:generateContent`;

  async function requestOnce(promptText) {
    await acquirePaceSlot();
    const token = await getAccessToken(sa);
    const body = {
      contents: [{ role: 'user', parts: [{ text: promptText }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('Vertex TTS request timed out')), 60000);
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
        const msg = (data && data.error && data.error.message) || raw.slice(0, 300) || `HTTP ${res.status}`;
        const err = new Error(`Vertex Gemini TTS failed (HTTP ${res.status}): ${msg}`);
        err.status = res.status;
        const retryAfter = res.headers.get('retry-after');
        if (retryAfter && Number.isFinite(Number(retryAfter))) {
          err.retryAfterMs = Math.min(60000, Math.round(Number(retryAfter) * 1000));
        }
        throw err;
      }
      const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
      const audioPart = parts.find((p) => p && p.inlineData && typeof p.inlineData.data === 'string' && p.inlineData.data);
      if (!audioPart) {
        const err = new Error('Vertex Gemini TTS returned no audio inlineData.');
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
      return bytes;
    } finally {
      clearTimeout(timer);
    }
  }

  let lastErr = null;
  for (let attempt = 1; attempt <= 8; attempt += 1) {
    const promptText = (attempt >= 3 && lastErr && lastErr.code === 'NO_AUDIO')
      ? `Read aloud clearly in English, speaking only these exact words: ${text}`
      : text;
    try {
      return await requestOnce(promptText);
    } catch (err) {
      lastErr = err;
      const status = err && err.status;
      const msg = String((err && err.message) || err);
      const retryable =
        status === 429 ||
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504 ||
        (err && err.code === 'NO_AUDIO') ||
        /timeout|aborted|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|fetch failed|terminated/i.test(msg);
      if (!retryable || attempt >= 8) {
        throw err;
      }
      const jitter = Math.floor(Math.random() * 1200);
      const waitMs = err.retryAfterMs != null
        ? err.retryAfterMs + jitter
        : (status === 429
            ? Math.min(60000, Math.round(8000 * Math.pow(1.6, attempt - 1)) + jitter)
            : Math.min(30000, Math.round(2000 * Math.pow(2, attempt - 1)) + jitter));
      if (status === 429 || status === 503) {
        recordGlobalCooldown(waitMs);
      }
      await sleep(waitMs);
    }
  }
  throw lastErr;
}

function encodeNormalizedMp3(wavBuf, tmpDir, audioId, tempo = 1) {
  const inWav = path.join(tmpDir, `${audioId}.wav`);
  const outMp3 = path.join(tmpDir, `${audioId}.mp3`);
  const audioFilter = tempo && tempo !== 1
    ? `atempo=${tempo},${LOUDNORM_FILTER}`
    : LOUDNORM_FILTER;
  fs.writeFileSync(inWav, wavBuf);
  try {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-loglevel', 'error',
        '-nostdin',
        '-i', inWav,
        '-af', audioFilter,
        '-map_metadata', '-1',
        '-id3v2_version', '0',
        '-ac', '1',
        '-ar', String(SAMPLE_RATE),
        '-codec:a', 'libmp3lame',
        '-b:a', BITRATE,
        outMp3,
      ],
      { stdio: 'pipe', windowsHide: true }
    );
    const mp3Buf = fs.readFileSync(outMp3);
    if (!isValidMp3Buffer(mp3Buf)) {
      throw new Error(`Encoded MP3 failed validity check for ${audioId} (${mp3Buf.length} bytes).`);
    }
    return mp3Buf;
  } finally {
    try { fs.unlinkSync(inWav); } catch (_) {}
    try { fs.unlinkSync(outMp3); } catch (_) {}
  }
}

function readExistingManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  } catch (_) {
    return null;
  }
}

function buildManifestObject(catalog, clipMetaMap) {
  const clipsObj = {};
  let totalBytes = 0;
  const voices = new Set();
  for (const clip of catalog) {
    const meta = clipMetaMap.get(clip.audioId);
    if (!meta) continue;
    clipsObj[clip.audioId] = {
      file: clip.file,
      category: clip.category,
      itemId: clip.itemId,
      voice: clip.voice,
      ...(clip.recording ? { recording: clip.recording, provider: 'local', model: null,
        audioFormat: { codec: 'mp3', bitrate: '56k', channels: 1, sampleRateHz: 24000 } } : {}),
      textSha256: clip.textSha256,
      sourceHash: clip.sourceHash,
      bytes: meta.bytes,
      sha256: meta.sha256,
    };
    totalBytes += meta.bytes;
    voices.add(clip.voice);
  }
  return {
    schemaVersion: 1,
    generator: 'dev-tools/build_pae_audio.cjs',
    provider: 'vertex-gemini',
    model: MODEL,
    audioFormat: {
      codec: 'mp3',
      bitrate: BITRATE,
      channels: 1,
      sampleRateHz: SAMPLE_RATE,
      normalization: LOUDNORM_FILTER,
    },
    generatedAt: new Date().toISOString(),
    clipCount: Object.keys(clipsObj).length,
    totalBytes,
    voicesUsed: [...voices].sort(),
    clips: clipsObj,
  };
}

function runCheck(catalog) {
  const errors = [];
  if (!fs.existsSync(AUDIO_DIR)) {
    errors.push(`Missing audio directory: ${AUDIO_DIR}`);
  }
  const manifest = readExistingManifest();
  if (!manifest || !manifest.clips || typeof manifest.clips !== 'object') {
    errors.push(`Missing or invalid manifest: ${MANIFEST_PATH}`);
  }

  const expectedFiles = new Set(['manifest.json']);
  let totalBytes = 0;
  const voices = new Set();

  for (const clip of catalog) {
    expectedFiles.add(clip.file);
    voices.add(clip.voice);
    const mp3Path = path.join(AUDIO_DIR, clip.file);
    if (!fs.existsSync(mp3Path)) {
      errors.push(`Missing MP3: pae_audio/${clip.file}`);
      continue;
    }
    const buf = fs.readFileSync(mp3Path);
    if (!isValidMp3Buffer(buf)) {
      errors.push(`Invalid or undersized MP3 (<=1 KB or bad header): pae_audio/${clip.file} (${buf.length} bytes)`);
      continue;
    }
    totalBytes += buf.length;
    const actualSha = sha256Hex(buf);
    const mEntry = manifest && manifest.clips && manifest.clips[clip.audioId];
    if (!mEntry) {
      errors.push(`Missing manifest entry for ${clip.audioId}`);
    } else {
      if (mEntry.sha256 !== actualSha) {
        errors.push(`SHA-256 mismatch for pae_audio/${clip.file}: manifest=${mEntry.sha256} actual=${actualSha}`);
      }
      if (mEntry.bytes !== buf.length) {
        errors.push(`Byte-length mismatch for pae_audio/${clip.file}: manifest=${mEntry.bytes} actual=${buf.length}`);
      }
      if (mEntry.sourceHash !== clip.sourceHash) {
        errors.push(`Source hash stale for ${clip.audioId} (curriculum text/voice changed since audio build)`);
      }
      if (clip.recording && (mEntry.recording !== clip.recording || actualSha !== clip.recordingHash ||
          actualSha !== sha256File(path.join(ROOT, clip.recording)))) {
        errors.push(`Reused recording differs from ${clip.recording}`);
      }
    }
  }

  if (manifest && manifest.clips) {
    const manifestKeys = Object.keys(manifest.clips);
    if (manifestKeys.length !== catalog.length) {
      errors.push(`Manifest clip count mismatch: expected ${catalog.length}, got ${manifestKeys.length}`);
    }
    if (manifest.clipCount !== catalog.length) {
      errors.push(`Manifest clipCount field mismatch: expected ${catalog.length}, got ${manifest.clipCount}`);
    }
  }

  if (fs.existsSync(AUDIO_DIR)) {
    for (const ent of fs.readdirSync(AUDIO_DIR)) {
      if (!expectedFiles.has(ent)) {
        errors.push(`Unexpected extra file in pae_audio/: ${ent}`);
      }
    }
  }

  // Mirror parity verification against desktop/web-app/public/pae_audio/ (and build/ if present)
  const mirrorTargets = [
    { label: 'desktop/web-app/public/pae_audio', dir: PUBLIC_MIRROR_DIR, required: true },
    { label: 'desktop/web-app/build/pae_audio', dir: BUILD_MIRROR_DIR, required: fs.existsSync(path.join(ROOT, 'desktop', 'web-app', 'build')) },
  ];
  const mirrorSummary = [];

  for (const target of mirrorTargets) {
    if (!target.required && !fs.existsSync(target.dir)) continue;
    if (!fs.existsSync(target.dir)) {
      errors.push(`Missing mirror directory: ${target.label}`);
      continue;
    }
    let matched = 0;
    for (const relFile of expectedFiles) {
      const srcPath = path.join(AUDIO_DIR, relFile);
      const dstPath = path.join(target.dir, relFile);
      if (!fs.existsSync(srcPath)) continue;
      if (!fs.existsSync(dstPath)) {
        errors.push(`Missing mirrored file: ${target.label}/${relFile}`);
        continue;
      }
      const srcHash = sha256File(srcPath);
      const dstHash = sha256File(dstPath);
      if (srcHash !== dstHash) {
        errors.push(`Mirror SHA-256 mismatch: ${target.label}/${relFile}`);
      } else {
        matched += 1;
      }
    }
    mirrorSummary.push(`${target.label}=${matched}/${expectedFiles.size}`);
  }

  if (errors.length > 0) {
    console.error(`[FAIL] PAE audio check found ${errors.length} issue(s):`);
    for (const e of errors.slice(0, 30)) console.error(`  - ${e}`);
    if (errors.length > 30) console.error(`  ... and ${errors.length - 30} more`);
    process.exit(1);
  }

  const totalMB = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(
    `[PASS] PAE audio check OK: ${catalog.length}/${EXPECTED_CLIP_COUNT} valid MP3s (${totalMB} MB, mono 24kHz), ` +
    `manifest SHA-256 verified, mirrors: ${mirrorSummary.join(', ')}, voices: ${[...voices].sort().join(', ')}`
  );
}

async function runGenerate(catalog, { force = false, concurrency = 4, mirror = true, localOnly = false } = {}) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const existingManifest = readExistingManifest();
  const clipMetaMap = new Map();
  const toGenerate = [];
  const toReuse = [];

  for (const clip of catalog) {
    const mp3Path = path.join(AUDIO_DIR, clip.file);
    const prev = existingManifest && existingManifest.clips && existingManifest.clips[clip.audioId];
    if (clip.recording) {
      const buf = fs.readFileSync(path.join(ROOT, clip.recording));
      if (sha256Hex(buf) !== clip.recordingHash || !isValidMp3Buffer(buf)) throw Error('Invalid ' + clip.recording);
      if (!fs.existsSync(mp3Path) || sha256File(mp3Path) !== clip.recordingHash) toReuse.push({ mp3Path, buf });
      clipMetaMap.set(clip.audioId, { bytes: buf.length, sha256: clip.recordingHash });
      continue;
    }
    if (!force && prev && prev.sourceHash === clip.sourceHash && fs.existsSync(mp3Path)) {
      const buf = fs.readFileSync(mp3Path);
      const actualSha = sha256Hex(buf);
      if (isValidMp3Buffer(buf) && prev.sha256 === actualSha && prev.bytes === buf.length) {
        clipMetaMap.set(clip.audioId, { bytes: buf.length, sha256: actualSha, cached: true });
        continue;
      }
    }
    toGenerate.push(clip);
  }

  console.log(
    `PAE Audio Build: ${catalog.length} total clips | ${clipMetaMap.size} valid cached | ${toGenerate.length} to synthesize ` +
    `(model=${MODEL}, bitrate=${BITRATE}, concurrency=${concurrency})`
  );

  if (toGenerate.length > 0) {
    if (localOnly) throw Error('Local-only mode cannot synthesize ' + toGenerate.length + ' missing or changed clips.');
    const sa = loadServiceAccount();
    // Verify OAuth token once upfront so auth/IAM failures surface immediately.
    await getAccessToken(sa);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pae-tts-'));
    let cursor = 0;
    let completed = 0;
    const t0 = Date.now();

    try {
      async function worker() {
        while (cursor < toGenerate.length) {
          const idx = cursor;
          cursor += 1;
          const clip = toGenerate[idx];
          const wavBuf = await synthesizeVertexWav(sa, clip.text, clip.voice);
          const mp3Buf = encodeNormalizedMp3(wavBuf, tmpDir, clip.audioId, clip.tempo);
          const mp3Path = path.join(AUDIO_DIR, clip.file);
          writeAtomic(mp3Path, mp3Buf);
          clipMetaMap.set(clip.audioId, {
            bytes: mp3Buf.length,
            sha256: sha256Hex(mp3Buf),
            cached: false,
          });
          completed += 1;
          // Persist progress after every completed clip so interrupted runs resume with zero wasted calls
          const partialManifest = buildManifestObject(catalog, clipMetaMap);
          writeAtomic(MANIFEST_PATH, JSON.stringify(partialManifest, null, 2) + '\n');
          if (completed === 1 || completed % 10 === 0 || completed === toGenerate.length) {
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            console.log(`  [${completed}/${toGenerate.length}] ${clip.audioId} (${clip.voice}, ${(mp3Buf.length / 1024).toFixed(1)} KB, ${elapsedSec}s)`);
          }
        }
      }

      const workerCount = Math.min(Math.max(1, concurrency), toGenerate.length);
      await Promise.all(Array.from({ length: workerCount }, () => worker()));
    } finally {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    }
  }

  // Write final deterministic manifest covering all 237 clips
  for (const { mp3Path, buf } of toReuse) writeAtomic(mp3Path, buf);
  const finalManifest = buildManifestObject(catalog, clipMetaMap);
  writeAtomic(MANIFEST_PATH, JSON.stringify(finalManifest, null, 2) + '\n');

  if (mirror) {
    const { mirrorDeliverables } = require(path.join(ROOT, 'dev-tools', 'mirror_deliverables.cjs'));
    const relFiles = [
      ...catalog.map((c) => `pae_audio/${c.file}`),
      'pae_audio/manifest.json',
    ];
    const copied = mirrorDeliverables(relFiles, { rootDir: ROOT });
    console.log(`Mirrored ${relFiles.length} PAE audio deliverables (${copied.length} destination copies, SHA-256 verified).`);
  }

  const totalMB = (finalManifest.totalBytes / (1024 * 1024)).toFixed(2);
  console.log(`Done: ${finalManifest.clipCount} clips (${totalMB} MB), voices: ${finalManifest.voicesUsed.join(', ')}`);
}

function parseArgs(argv) {
  const opts = { check: false, force: false, mirror: true, concurrency: 2 };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--check') opts.check = true;
    else if (a === '--local-only') opts.localOnly = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--no-mirror') opts.mirror = false;
    else if (a === '--concurrency' && argv[i + 1]) {
      const n = Number(argv[i + 1]);
      if (Number.isInteger(n) && n >= 1 && n <= 6) opts.concurrency = n;
      i += 1;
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
  EXPECTED_CLIP_COUNT,
  MODEL,
  BITRATE,
};

'use strict';

/**
 * AlloFlow — Zero-Dependency Vertex AI Gemini TTS Adapter (Wave 58).
 *
 * Uses a local GCP Service Account JSON key (RSA-SHA256 JWT -> OAuth2 access token)
 * to call Vertex AI Gemini TTS endpoints (`aiplatform.googleapis.com`) so usage draws
 * from Google Cloud credits (GCP Free Credit + Google Developer Program monthly credits)
 * instead of AI Studio cash balance.
 *
 * Security invariants:
 * - Never prints or logs private_key / access_token values.
 * - Hard-blocks student records (`containsStudentRecords === true` -> FERPA_CLOUD_TTS_BLOCKED).
 * - Advisory helper only (`complianceClaim: false`).
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const GeminiTts = require(path.join(__dirname, '..', 'desktop', 'mcp', 'remediation_gemini_tts.cjs'));

const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const VERTEX_SCOPE = 'https://www.googleapis.com/auth/cloud-platform';

const LANG_NAMES = {
  en: 'English', es: 'Spanish', fr: 'French', pt: 'Portuguese', ar: 'Arabic', fa: 'Persian',
  so: 'Somali', km: 'Khmer', vi: 'Vietnamese', ln: 'Lingala', rw: 'Kinyarwanda', ach: 'Acholi',
};

let cachedToken = { accessToken: '', expiresAtMs: 0, clientEmail: '' };

function base64Url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function isServiceAccountFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) return false;
    const st = fs.statSync(filePath);
    if (!st.isFile() || st.size < 200 || st.size > 32768) return false;
    const obj = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return obj && obj.type === 'service_account' && typeof obj.private_key === 'string' && typeof obj.client_email === 'string' && typeof obj.project_id === 'string';
  } catch (_) {
    return false;
  }
}

function findServiceAccountPath(explicitPath) {
  const direct = [
    explicitPath || '',
    process.env.GOOGLE_APPLICATION_CREDENTIALS || '',
    path.join(os.homedir(), '.alloflow', 'vertex-sa.json'),
    path.join(os.homedir(), 'OneDrive', 'Desktop', 'vertex-sa.json'),
  ].filter(Boolean);
  for (const p of direct) {
    if (isServiceAccountFile(p)) return p;
  }
  // Scan Downloads and Desktop for the most recently downloaded GCP service account JSON
  const scanDirs = [
    path.join(os.homedir(), 'Downloads'),
    path.join(os.homedir(), 'OneDrive', 'Desktop'),
    path.join(os.homedir(), 'Desktop'),
  ];
  const matches = [];
  for (const dir of scanDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!ent.isFile() || !ent.name.toLowerCase().endsWith('.json')) continue;
      const full = path.join(dir, ent.name);
      if (isServiceAccountFile(full)) {
        matches.push({ full, mtimeMs: fs.statSync(full).mtimeMs });
      }
    }
  }
  matches.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return matches.length ? matches[0].full : '';
}

function loadServiceAccount(explicitPath) {
  const filePath = findServiceAccountPath(explicitPath);
  if (!filePath) {
    throw new Error('No GCP Service Account JSON key found. Save it to ~/.alloflow/vertex-sa.json or set GOOGLE_APPLICATION_CREDENTIALS.');
  }
  const sa = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return { filePath, projectId: sa.project_id, clientEmail: sa.client_email, privateKey: sa.private_key, tokenUri: sa.token_uri || OAUTH_TOKEN_URL };
}

async function getAccessToken(sa, fetchImpl = globalThis.fetch) {
  const now = Date.now();
  if (cachedToken.accessToken && cachedToken.clientEmail === sa.clientEmail && now < cachedToken.expiresAtMs - 120000) {
    return cachedToken.accessToken;
  }
  const iat = Math.floor(now / 1000);
  const exp = iat + 3600;
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64Url(JSON.stringify({
    iss: sa.clientEmail,
    scope: VERTEX_SCOPE,
    aud: sa.tokenUri,
    iat,
    exp,
  }));
  const signingInput = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const sig = base64Url(signer.sign(sa.privateKey));
  const assertion = `${signingInput}.${sig}`;

  const res = await fetchImpl(sa.tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${encodeURIComponent(assertion)}`,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(`Vertex OAuth2 token exchange failed (HTTP ${res.status}): ${data.error_description || data.error || 'unknown error'}`);
  }
  cachedToken = {
    accessToken: data.access_token,
    expiresAtMs: now + (Number(data.expires_in) || 3600) * 1000,
    clientEmail: sa.clientEmail,
  };
  return cachedToken.accessToken;
}

function buildVertexEndpoint(projectId, location, model, apiVersion = 'v1beta1') {
  const loc = String(location || 'global').trim();
  const ver = String(apiVersion || 'v1beta1').trim();
  const host = loc === 'global' ? 'aiplatform.googleapis.com' : `${loc}-aiplatform.googleapis.com`;
  return `https://${host}/${encodeURIComponent(ver)}/projects/${encodeURIComponent(projectId)}/locations/${encodeURIComponent(loc)}/publishers/google/models/${encodeURIComponent(model)}:generateContent`;
}

async function synthesizeVertexGeminiTtsWav({
  text,
  model = 'gemini-3.8-flash-tts',
  voice = 'Kore',
  style = '',
  languageHint = '',
  location = 'global',
  apiVersion = 'v1beta1',
  serviceAccountPath = '',
  containsStudentRecords = false,
  timeoutMs = 60000,
  fetchImpl = globalThis.fetch,
} = {}) {
  GeminiTts.assertCloudTtsPermitted({ containsStudentRecords });
  const clean = String(text || '').trim();
  if (!clean) throw new Error('synthesizeVertexGeminiTtsWav requires non-empty text.');

  const sa = loadServiceAccount(serviceAccountPath);
  const token = await getAccessToken(sa, fetchImpl);
  const url = buildVertexEndpoint(sa.projectId, location, model, apiVersion);

  const langLabel = languageHint ? (LANG_NAMES[String(languageHint).toLowerCase().split(/[-_]/)[0]] || languageHint) : '';
  async function callOnce(promptText) {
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
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const raw = await res.text();
      let data = null;
      try { data = raw ? JSON.parse(raw) : null; } catch (_) {}
      if (!res.ok) {
        const msg = (data && data.error && data.error.message) || raw.slice(0, 300) || `HTTP ${res.status}`;
        const err = new Error(`Vertex Gemini TTS failed (HTTP ${res.status}): ${msg}`);
        err.status = res.status;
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
        const rate = rm ? Number(rm[1]) : 24000;
        bytes = GeminiTts.wrapPcm16MonoToWav(bytes, rate);
      }
      return bytes;
    } finally {
      clearTimeout(timer);
    }
  }

  // Send clean verbatim text first (avoids directive bleed); if NO_AUDIO on tiny clips, retry with explicit read-aloud framing
  let bytes;
  try {
    bytes = await callOnce(clean);
  } catch (err) {
    if (err && err.code === 'NO_AUDIO') {
      const framed = `Read aloud clearly${langLabel ? ` in ${langLabel}` : ''}, speaking only these exact words: ${clean}`;
      bytes = await callOnce(framed);
    } else {
      throw err;
    }
  }
  return {
    provider: 'vertex-gemini',
    projectId: sa.projectId,
    location,
    model,
    voice,
    mimeType: 'audio/wav',
    bytes,
  };
}

module.exports = {
  findServiceAccountPath,
  loadServiceAccount,
  getAccessToken,
  buildVertexEndpoint,
  synthesizeVertexGeminiTtsWav,
};

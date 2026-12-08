/**
 * Optional AlloFlow Firebase web services.
 *
 * This file intentionally exports only the authenticated search and public-page
 * import proxies. Institutional endpoints
 * (LTI, LMS scans, dashboards, remediation logs, and published HTML) are not
 * deployable until AlloFlow has district identity, tenant isolation, durable
 * session state, and an emulator-backed security test suite.
 */

"use strict";

const publicSearchQuery = require("./public_search_policy");
const crypto = require("crypto");
const admin = require("firebase-admin");
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret, defineString } = require("firebase-functions/params");
const { SourceFetchError, fetchPublicPage } = require("./web_source_fetch");

if (!admin.apps.length) admin.initializeApp();

const SERPER_API_KEY = defineSecret("SERPER_API_KEY");
const ALLOWED_ORIGINS = defineString("ALLOFLOW_ALLOWED_ORIGINS", { default: "" });
const SEARCH_REQUESTS_PER_MINUTE = 30;
const SOURCE_FETCH_REQUESTS_PER_MINUTE = 20;
const MAX_QUERY_LENGTH = 200;
const MAX_SOURCE_URL_LENGTH = 2048;
const MAX_RESULTS = 10;
const MAX_REQUEST_BODY_BYTES = 8192;
const MAX_AUTH_HEADER_LENGTH = 8192;
const RATE_WINDOW_MS = 60 * 1000;
const db = admin.firestore();

function configuredOrigins() {
  const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "";
  const origins = new Set();
  if (projectId) {
    origins.add("https://" + projectId + ".web.app");
    origins.add("https://" + projectId + ".firebaseapp.com");
  }
  String(ALLOWED_ORIGINS.value() || "").split(",").map((value) => value.trim()).filter(Boolean)
    .forEach((value) => origins.add(value));
  return origins;
}

function setSecurityHeaders(res) {
  res.set("Cache-Control", "no-store");
  res.set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  res.set("Cross-Origin-Resource-Policy", "same-origin");
  res.set("Referrer-Policy", "no-referrer");
  res.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  res.set("X-Content-Type-Options", "nosniff");
  res.set("X-Frame-Options", "DENY");
}

function applyCors(req, res) {
  const origin = String(req.get("Origin") || "");
  if (!origin || !configuredOrigins().has(origin)) return false;
  res.set("Access-Control-Allow-Origin", origin);
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Firebase-AppCheck");
  res.set("Access-Control-Max-Age", "3600");
  res.set("Vary", "Origin");
  return true;
}

function sendError(res, status, code) {
  res.status(status).json({ error: code });
}

async function verifyCaller(req) {
  const authorization = String(req.get("Authorization") || "");
  if (authorization.length > MAX_AUTH_HEADER_LENGTH) {
    const error = new Error("invalid-auth");
    error.status = 401;
    throw error;
  }
  const match = authorization.match(/^Bearer ([A-Za-z0-9._~-]+)$/);
  if (!match) {
    const error = new Error("missing-auth");
    error.status = 401;
    throw error;
  }
  const appCheckToken = String(req.get("X-Firebase-AppCheck") || "");
  if (!appCheckToken || appCheckToken.length > MAX_AUTH_HEADER_LENGTH) {
    const error = new Error("missing-app-check");
    error.status = 401;
    throw error;
  }
  const [user, appCheck] = await Promise.all([
    admin.auth().verifyIdToken(match[1], true),
    admin.appCheck().verifyToken(appCheckToken),
  ]);
  if (!user.uid || !appCheck.appId) {
    const error = new Error("invalid-caller");
    error.status = 401;
    throw error;
  }
  return { uid: user.uid, appId: appCheck.appId };
}

function isTrustedHostingForward(req) {
  const fwdHost = String(req.get("X-Forwarded-Host") || "").split(",")[0].trim().toLowerCase();
  if (!fwdHost) return false;
  for (const origin of configuredOrigins()) {
    try {
      if (new URL(origin).host.toLowerCase() === fwdHost) return true;
    } catch (_) {}
  }
  return false;
}

function hashIpBucket(label, ip) {
  if (!ip) return "";
  const day = new Date().toISOString().slice(0, 10);
  const salt = String(process.env.RATE_LIMIT_SALT || process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "alloflow");
  return crypto.createHmac("sha256", salt + ":" + day).update(label + ":" + ip).digest("hex");
}

function resolveRateLimitIpKeys(req) {
  if (!req) return { clientIpKey: "", directIpKey: "" };
  const xffParts = String(req.get("X-Forwarded-For") || "").split(",").map((s) => s.trim()).filter(Boolean);
  const fastly = String(req.get("Fastly-Client-IP") || "").trim();
  const rightmost = xffParts.length ? xffParts[xffParts.length - 1] : String(req.ip || "").trim();
  // On legitimate Firebase Hosting rewrites (Fastly -> GFE -> Cloud Run), Fastly
  // forwards the client IP as Fastly-Client-IP and XFF[n-2], while GFE appends
  // Fastly's shared PoP egress IP as XFF[n-1]. Only trust Fastly-Client-IP when
  // both X-Forwarded-Host matches a configured Hosting origin and XFF[n-2] agrees;
  // in that case bucket on the real client IP without colliding all schools on the
  // shared Fastly PoP egress IP. Otherwise ignore Fastly-Client-IP completely so
  // direct Cloud Run callers cannot spoof a victim school's IP bucket.
  if (fastly && isTrustedHostingForward(req) && xffParts.length >= 2 && xffParts[xffParts.length - 2] === fastly) {
    return { clientIpKey: hashIpBucket("ip", fastly), directIpKey: "" };
  }
  return { clientIpKey: "", directIpKey: hashIpBucket("direct_ip", rightmost) };
}

async function readBoundedResponseText(response, maxBytes) {
  const declared = Number(response.headers.get("content-length") || 0);
  if (Number.isFinite(declared) && declared > maxBytes) {
    try { await response.body?.cancel?.(); } catch (_) {}
    return null;
  }
  if (!response.body || typeof response.body.getReader !== "function") {
    const raw = await response.text();
    return Buffer.byteLength(raw, "utf8") <= maxBytes ? raw : null;
  }
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = value instanceof Uint8Array ? value : new Uint8Array(value);
      total += chunk.byteLength;
      if (total > maxBytes) {
        try { await reader.cancel(); } catch (_) {}
        return null;
      }
      chunks.push(chunk);
    }
  } finally {
    try { reader.releaseLock(); } catch (_) {}
  }
  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8").decode(combined);
}

async function enforceRateLimit(uid, scope = "search", limit = SEARCH_REQUESTS_PER_MINUTE, req = null) {
  const key = crypto.createHash("sha256").update(uid).digest("hex");
  const safeScope = String(scope || "request").replace(/[^a-z0-9_-]/gi, "_").slice(0, 32);
  const refs = [
    { ref: db.collection("_alloflowRateLimits").doc(safeScope + "_" + key), max: limit },
  ];
  const { clientIpKey, directIpKey } = resolveRateLimitIpKeys(req);
  if (clientIpKey) {
    // Classroom NAT allowance: 4x single-user ceiling per shared school IP.
    refs.push({ ref: db.collection("_alloflowRateLimits").doc(safeScope + "_ip_" + clientIpKey), max: limit * 4 });
  }
  if (directIpKey) {
    // Direct Cloud Run requests bucket on the rightmost GFE-appended XFF / socket IP.
    refs.push({ ref: db.collection("_alloflowRateLimits").doc(safeScope + "_dip_" + directIpKey), max: limit * 4 });
  }
  const now = Date.now();
  await db.runTransaction(async (transaction) => {
    const snapshots = await Promise.all(refs.map((entry) => transaction.get(entry.ref)));
    for (let i = 0; i < refs.length; i++) {
      const record = snapshots[i].exists ? snapshots[i].data() : null;
      const windowStart = record && Number(record.windowStart) || 0;
      const count = record && Number(record.count) || 0;
      if (now - windowStart < RATE_WINDOW_MS && count >= refs[i].max) {
        const error = new Error("rate-limited");
        error.status = 429;
        throw error;
      }
    }
    for (let i = 0; i < refs.length; i++) {
      const record = snapshots[i].exists ? snapshots[i].data() : null;
      const windowStart = record && Number(record.windowStart) || 0;
      const count = record && Number(record.count) || 0;
      const nextWindow = now - windowStart < RATE_WINDOW_MS ? windowStart : now;
      const nextCount = now - windowStart < RATE_WINDOW_MS ? count + 1 : 1;
      transaction.set(refs[i].ref, {
        windowStart: nextWindow,
        count: nextCount,
        expiresAt: admin.firestore.Timestamp.fromMillis(nextWindow + (10 * RATE_WINDOW_MS)),
      });
    }
  });
}

function safeText(value, maxLength) {
  return String(value || "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLength);
}

function safeHttpUrl(value) {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch (_) {
    return "";
  }
}

exports.searchProxy = onRequest(
  {
    secrets: [SERPER_API_KEY],
    region: "us-central1",
    timeoutSeconds: 15,
    memory: "256MiB",
    maxInstances: 10,
    concurrency: 20,
    invoker: "public",
  },
  async (req, res) => {
    setSecurityHeaders(res);
    if (!applyCors(req, res)) {
      sendError(res, 403, "origin-not-allowed");
      return;
    }
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }
    if (req.method !== "POST") {
      res.set("Allow", "POST, OPTIONS");
      sendError(res, 405, "method-not-allowed");
      return;
    }
    if (!req.is("application/json")) {
      sendError(res, 415, "json-required");
      return;
    }
    if (req.rawBody && req.rawBody.length > MAX_REQUEST_BODY_BYTES) {
      sendError(res, 413, "payload-too-large");
      return;
    }

    let caller;
    try {
      caller = await verifyCaller(req);
    } catch (error) {
      const status = error && error.status || 401;
      if (status >= 500) console.error("[searchProxy] caller verification failed", error);
      sendError(res, status, "unauthorized");
      return;
    }
    try {
      await enforceRateLimit(caller.uid, "search", SEARCH_REQUESTS_PER_MINUTE, req);
    } catch (error) {
      if (error && error.status === 429) {
        sendError(res, 429, "rate-limited");
        return;
      }
      console.error("[searchProxy] rate limit check failed", error);
      sendError(res, 503, "rate-limit-unavailable");
      return;
    }

    const rawQuery = req.body && req.body.query;
    const query = publicSearchQuery(rawQuery);
    const requested = Number.parseInt(req.body && req.body.num, 10);
    const num = Number.isFinite(requested) ? Math.max(1, Math.min(requested, MAX_RESULTS)) : 5;
    if (!query) {
      sendError(res, 400, "query-refused");
      return;
    }

    const apiKey = SERPER_API_KEY.value();
    if (!apiKey) {
      sendError(res, 503, "search-not-configured");
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const upstream = await fetch("https://google.serper.dev/search", {
        method: "POST",
        headers: { "X-API-KEY": apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({ q: query, num }),
        redirect: "error",
        signal: controller.signal,
      });
      if (!upstream.ok) {
        try { await upstream.body?.cancel?.(); } catch (_) {}
        console.error("[searchProxy] upstream status", upstream.status);
        sendError(res, 502, "search-provider-error");
        return;
      }
      const rawText = await readBoundedResponseText(upstream, 512 * 1024);
      if (rawText === null) {
        sendError(res, 502, "search-provider-error");
        return;
      }
      const data = JSON.parse(rawText, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      const results = (Array.isArray(data.organic) ? data.organic : []).slice(0, num).map((item) => ({
        url: safeHttpUrl(item && item.link),
        title: safeText(item && item.title, 300),
        snippet: safeText(item && item.snippet, 1000),
        source: "Serper",
      })).filter((item) => item.url);
      res.status(200).json({ results });
    } catch (error) {
      if (error && error.name === "AbortError") {
        sendError(res, 504, "search-timeout");
      } else {
        console.error("[searchProxy] request failed", error);
        sendError(res, 502, "search-provider-error");
      }
    } finally {
      clearTimeout(timeout);
    }
  }
);


exports.sourceFetchProxy = onRequest(
  {
    region: "us-central1",
    timeoutSeconds: 20,
    memory: "256MiB",
    maxInstances: 10,
    concurrency: 20,
    invoker: "public",
  },
  async (req, res) => {
    setSecurityHeaders(res);
    if (!applyCors(req, res)) {
      sendError(res, 403, "origin-not-allowed");
      return;
    }
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }
    if (req.method !== "POST") {
      res.set("Allow", "POST, OPTIONS");
      sendError(res, 405, "method-not-allowed");
      return;
    }
    if (!req.is("application/json")) {
      sendError(res, 415, "json-required");
      return;
    }
    if (req.rawBody && req.rawBody.length > MAX_REQUEST_BODY_BYTES) {
      sendError(res, 413, "payload-too-large");
      return;
    }

    let caller;
    try {
      caller = await verifyCaller(req);
    } catch (error) {
      const status = error && error.status || 401;
      if (status >= 500) console.error("[sourceFetchProxy] caller verification failed", error);
      sendError(res, status, "unauthorized");
      return;
    }
    try {
      await enforceRateLimit(caller.uid, "source_fetch", SOURCE_FETCH_REQUESTS_PER_MINUTE, req);
    } catch (error) {
      if (error && error.status === 429) {
        sendError(res, 429, "rate-limited");
        return;
      }
      console.error("[sourceFetchProxy] rate limit check failed", error);
      sendError(res, 503, "rate-limit-unavailable");
      return;
    }

    const sourceUrl = typeof (req.body && req.body.url) === "string" ? req.body.url.trim() : "";
    if (!sourceUrl || sourceUrl.length > MAX_SOURCE_URL_LENGTH) {
      sendError(res, 400, "invalid-url");
      return;
    }
    try {
      const source = await fetchPublicPage(sourceUrl);
      res.status(200).json({
        url: source.url,
        title: safeText(source.title, 300),
        text: source.text,
        contentType: source.contentType,
        bytes: source.bytes,
        redirects: source.redirects,
        fetchedAt: new Date().toISOString(),
      });
    } catch (error) {
      if (error instanceof SourceFetchError) {
        sendError(res, error.status || 422, error.code || "source-fetch-failed");
        return;
      }
      console.error("[sourceFetchProxy] request failed", error);
      sendError(res, 502, "source-fetch-failed");
    }
  }
);

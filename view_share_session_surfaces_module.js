/** Auto-generated first-wave cold-path CDN module. */
(function() {
'use strict';
if (typeof window === 'undefined') return;
var React = window.React;
if (!React) { console.error('[ShareSessionSurfaces] React not found on window'); return; }
window.AlloModules = window.AlloModules || {};
if (window.AlloModules.ShareSessionSurfaces) return;
const mailboxLiteSource = "// AlloFlow Mailbox Lite. Keep this project private. The admin key is a password.\nvar VERSION = 37;\n// Optional pre-generated admin token injected by AlloFlow when a teacher clicks\n// \"Copy script code\". Stored into ScriptProperties on the first authenticated\n// request if no 'admin' property exists yet; public HTTP requests still cannot\n// claim or create a token without already knowing this secret.\nvar PRECONFIGURED_ADMIN_TOKEN = '';\n// Apps Script allows 30 simultaneous runs per owner and a run waiting on the\n// script lock still counts, so live writes give up quickly and answer \"busy\"\n// (the app retries with backoff) instead of queueing for seconds.\nvar LIVE_WRITE_LOCK_MS = 2000;\nvar ACTIVITY_LOCK_MS = 3000;\nvar LIVE_HOST_LEASE_TTL_MS = 90000;\nvar MAX_POST_CHARS = 12 * 1024 * 1024;\nvar LOAD_STAT_TTL_SEC = 15 * 60;       // per-minute action counts for the status page\nvar SESSION_TTL_SEC = 6 * 60 * 60;      // live session marker + counters\nvar MESSAGE_TTL_SEC = 45 * 60;          // live messages\nvar UPLOAD_TTL_SEC = 30 * 60;           // pack upload parts awaiting finalize\nvar MAX_MSG_CHARS = 90 * 1024;          // CacheService value limit is 100KB\nvar MAX_DOC_CHARS = 85 * 1024;          // session document / signaling doc ceiling\nvar MAX_DGET_DOCS = 12;                 // watched docs per poll\nvar MAX_PACK_CHARS = 8 * 1024 * 1024;   // ~8MB assembled pack ceiling\nvar GET_PART_CHARS = 150 * 1024;        // pack download slice size\nvar MAX_RECV_MSGS = 50;                 // per box per poll\nvar RATE_LIMIT_MSGS = 900;              // teacher sends per box per ~minute\nvar RATE_LIMIT_TTL_SEC = 60;\nvar MESSAGE_RING_SIZE = 240;             // hard bound per box; prevents cache-wide eviction\nvar PARTICIPANT_READS_PER_MIN = 120;\nvar PARTICIPANT_WRITES_PER_MIN = 120;\nvar SESSION_READS_PER_MIN = 1800;\nvar MAX_PATCH_FIELDS = 60;\nvar MAX_JSON_DEPTH = 12;\n\nfunction doGet() {\n  return out({ ok: true, v: VERSION, service: 'alloflow-class-mailbox', lite: true, liteCrypto: 1, t: Date.now(), load: recentLoad() });\n}\n\n// Approximate request counts per action and minute. Read-modify-write without\n// the lock on purpose: a lost increment under load is fine for a status page,\n// and taking the lock here would add the very queueing this exists to reveal.\nfunction countAction(action) {\n  try {\n    var cache = CacheService.getScriptCache();\n    var key = 'st:' + Math.floor(Date.now() / 60000);\n    var counts = Object.create(null);\n    try {\n      var parsedCounts = JSON.parse(cache.get(key) || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });\n      if (parsedCounts && typeof parsedCounts === 'object' && !Array.isArray(parsedCounts)) {\n        Object.keys(parsedCounts).forEach(function (k) {\n          if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') counts[k] = Number(parsedCounts[k]) || 0;\n        });\n      }\n    } catch (e) { counts = Object.create(null); }\n    var name = /^[a-z]{1,24}$/.test(action) && action !== 'constructor' && action !== 'prototype' ? action : 'other';\n    counts[name] = (Object.prototype.hasOwnProperty.call(counts, name) ? counts[name] : 0) + 1;\n    cache.put(key, JSON.stringify(counts), LOAD_STAT_TTL_SEC);\n  } catch (e) { /* counting must never fail a request */ }\n}\n\nfunction recentLoad() {\n  try {\n    var cache = CacheService.getScriptCache();\n    var minute = Math.floor(Date.now() / 60000);\n    var keys = [];\n    for (var i = 0; i < 10; i++) keys.push('st:' + (minute - i));\n    var got = cache.getAll(keys);\n    var perMinute = [], totals = {};\n    keys.forEach(function(k) {\n      var counts = {};\n      try { counts = JSON.parse(got[k] || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }) || {}; } catch (e) { counts = {}; }\n      var n = 0;\n      Object.keys(counts).forEach(function(a) { n += counts[a]; totals[a] = (totals[a] || 0) + counts[a]; });\n      perMinute.push(n);\n    });\n    return { minutes: 10, perMinute: perMinute, byAction: totals };\n  } catch (e) { return null; }\n}\n\nfunction doPost(e) {\n  var raw = (e && e.postData && typeof e.postData.contents === 'string') ? e.postData.contents : '{}';\n  if (raw.length > MAX_POST_CHARS) return out({ ok: false, e: 'too-big' });\n  var p = null;\n  try { p = JSON.parse(raw || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (err) { p = null; }\n  if (!p || typeof p !== 'object' || Array.isArray(p)) return out({ ok: false, e: 'bad-request' });\n  countAction(String(p.a || ''));\n  try {\n    return handle(p);\n  } catch (err) {\n    if (err && err.code === 'mailbox-session-busy') return out({ ok: false, e: 'busy' });\n    if (err && /^drive-[a-z]+$/.test(err.code || '')) return out({ ok: false, e: err.code });\n    return out({ ok: false, e: 'server' });\n  }\n}\n\nfunction out(obj) {\n  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);\n}\n\nfunction isToken(v, min, max) {\n  var s = String(v || '');\n  return s.length >= (min || 10) && s.length <= (max || 96) && /^[A-Za-z0-9_-]+$/.test(s);\n}\n\nfunction mbTimingSafeEq_(suppliedRaw, expectedRaw) {\n  var supplied = String(suppliedRaw || '');\n  var expected = String(expectedRaw || '');\n  if (!supplied || !expected || supplied.length > 256 || expected.length > 256) return false;\n  if (typeof Utilities !== 'undefined' && Utilities && typeof Utilities.computeDigest === 'function'\n      && Utilities.DigestAlgorithm && Utilities.Charset) {\n    var d1 = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, supplied, Utilities.Charset.UTF_8);\n    var d2 = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, expected, Utilities.Charset.UTF_8);\n    if (d1.length !== d2.length) return false;\n    var digestDiff = 0;\n    for (var i = 0; i < d1.length; i++) digestDiff |= (d1[i] & 0xff) ^ (d2[i] & 0xff);\n    return digestDiff === 0;\n  }\n  var maxLen = Math.max(supplied.length, expected.length);\n  var diff = supplied.length ^ expected.length;\n  for (var j = 0; j < maxLen; j++) {\n    diff |= (supplied.charCodeAt(j % supplied.length) || 0) ^ (expected.charCodeAt(j % expected.length) || 0);\n  }\n  return diff === 0;\n}\n\nfunction newToken() {\n  return 'lite1_' + Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);\n}\n\n\nfunction participantToken(admin, code, uid, secret) {\n  var bytes = Utilities.computeHmacSha256Signature(code + '|' + uid + '|' + secret, admin);\n  return 'lp1_' + Utilities.base64EncodeWebSafe(bytes).replace(/=+$/g, '');\n}\n\nfunction requestActor(p, code, secret, admin) {\n  if (admin && mbTimingSafeEq_(p.admin, admin)) return { role: 'teacher', uid: 'teacher' };\n  var uid = String(p.uid || '');\n  var pt = String(p.pt || '');\n  if (!/^mb-[A-Za-z0-9_-]{8,48}$/.test(uid) || !isToken(pt, 20, 96)) return null;\n  var expected = participantToken(admin, code, uid, secret);\n  return mbTimingSafeEq_(pt, expected) ? { role: 'participant', uid: uid } : null;\n}\n\nfunction rateCheck(cache, key, limit) {\n  var used = (parseInt(cache.get(key), 10) || 0) + 1;\n  if (used > limit) return false;\n  cache.put(key, String(used), RATE_LIMIT_TTL_SEC);\n  return true;\n}\n\nfunction actorRateKey(code, actor, kind) {\n  return 'r:' + code + ':' + kind + ':' + (actor.role === 'teacher' ? 't' : actor.uid.slice(0, 32));\n}\n\nfunction handle(p) {\n  var a = String(p.a || '');\n  if (a === 'hello') return out({ ok: true, v: VERSION, lite: true, liteCrypto: 1, packetWindow: 1, closeCursor: 1, activities: [], delivery: [], t: Date.now() });\n\n  var props = PropertiesService.getScriptProperties();\n  if (a === 'claim') return out({ ok: false, e: 'claimed' });\n  var cache = CacheService.getScriptCache();\n  var admin = props.getProperty('admin') || '';\n  if (!admin && isToken(PRECONFIGURED_ADMIN_TOKEN, 24, 96) && PRECONFIGURED_ADMIN_TOKEN.indexOf('lite1_') === 0) {\n    admin = PRECONFIGURED_ADMIN_TOKEN;\n    if (mbTimingSafeEq_(p.admin, admin)) {\n      props.setProperty('admin', admin);\n\n    }\n  }\n  var isAdmin = !!(admin && mbTimingSafeEq_(p.admin, admin));\n  function denyAdmin_(errCode) {\n    if (!rateCheck(cache, 'r:auth:fail', 30)) return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });\n    return out({ ok: false, e: errCode || 'not-admin' });\n  }\n\n\n  if (a === 'auth') {\n    if (!isAdmin && !rateCheck(cache, 'r:auth:fail', 30)) return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });\n    return out({ ok: true, admin: !!isAdmin, claimed: !!admin, t: Date.now() });\n  }\n\n  if (a === 'rotateadmin') {\n    if (!isAdmin) return denyAdmin_('not-admin');\n    var rotatedRes = withSessionLifecycleLock(function() {\n      var currentAdmin = props.getProperty('admin') || '';\n      if (!currentAdmin || !mbTimingSafeEq_(p.admin, currentAdmin)) return { ok: false, e: 'not-admin' };\n      var allProps = props.getProperties();\n      Object.keys(allProps).forEach(function(k) {\n        if (k.indexOf('sess_') !== 0 || sessionMarker(allProps[k], Date.now())) return;\n        closeSessionLocked(cache, props, k.slice(5));\n      });\n      var active = listSessions(props);\n      if (active.length && !p.force) return { ok: false, e: 'sessions-active', count: active.length };\n      active.forEach(function(s) { closeSessionLocked(cache, props, s.c); });\n      var rotated = newToken();\n      props.setProperty('admin', rotated);\n      return { ok: true, admin: rotated, t: Date.now() };\n    });\n    if (!rotatedRes) return out({ ok: false, e: 'busy' });\n    return out(rotatedRes);\n  }\n  if (a === 'closeall') {\n    if (!isAdmin) return denyAdmin_('not-admin');\n    var closed = closeAllSessions(cache, props);\n    return closed < 0 ? out({ ok: false, e: 'busy' }) : out({ ok: true, closed: closed, t: Date.now() });\n  }\n\n  if (a === 'open') {\n    if (!isAdmin) return denyAdmin_('not-admin');\n    var code = String(p.c || '').toUpperCase();\n    if (!/^[A-Z0-9]{4,8}$/.test(code) || !/^lh1_[A-Za-z0-9_-]{43}$/.test(String(p.k || ''))) return out({ ok: false, e: 'bad-request' });\n    var windowSec = p.packetSeconds === undefined ? 0 : Number(p.packetSeconds);\n    if (p.packetSeconds !== undefined && !(windowSec > 0 && windowSec <= SESSION_TTL_SEC && windowSec === Math.floor(windowSec))) return out({ ok: false, e: 'bad-request' });\n    // A reused code must not resurface messages, documents, or signaling from\n    // a previous class that happened to use the same short code.\n    var opened = withSessionLifecycleLock(function() {\n      clearSessionEphemeral(cache, code);\n      cache.remove('s:' + code);\n      var openedAt = Date.now();\n      var stored = String(p.k) + '|' + openedAt + (windowSec ? '|p' + windowSec : '');\n      props.setProperty('sess_' + code, stored);\n      if (windowSec) cache.put('n:' + code + ':up', '0', windowSec);\n      cacheSessionSecret(cache, code, sessionMarker(stored, openedAt), openedAt);\n      return true;\n    });\n    if (!opened) return out({ ok: false, e: 'busy' });\n    pruneExpiredSessions(props, cache);\n    return out({ ok: true, t: Date.now() });\n  }\n\n  if (a === 'join') {\n    var jcode = String(p.c || '').toUpperCase();\n    if (!/^[A-Z0-9]{4,8}$/.test(jcode)) {\n      if (!rateCheck(cache, 'r:join:bad', 120)) return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });\n      return out({ ok: false, e: 'no-session' });\n    }\n    if (!rateCheck(cache, 'r:' + jcode + ':join', 120)) return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });\n    var jsecret = sessionSecretFor(jcode, cache, props);\n    if (!jsecret) return out({ ok: false, e: 'no-session' });\n    if (!mbTimingSafeEq_(String(p.k || ''), jsecret)) return out({ ok: false, e: 'denied' });\n    var juid = 'mb-' + Utilities.getUuid().replace(/-/g, '').slice(-20);\n    return out({ ok: true, uid: juid, pt: participantToken(admin, jcode, juid, jsecret), t: Date.now() });\n  }\n\n  if (a === 'send' || a === 'recv' || a === 'end') {\n    var sc = String(p.c || '').toUpperCase();\n    var secret = sessionSecretFor(sc, cache, props);\n    if (!secret) return out({ ok: false, e: 'no-session' });\n    var actor = requestActor(p, sc, secret, admin);\n    if (!actor) return out({ ok: false, e: 'denied' });\n    if (a === 'end') {\n      if (actor.role !== 'teacher') return out({ ok: false, e: 'not-admin' });\n      var ended = withSessionLifecycleLock(function() {\n        var live = sessionMarker(props.getProperty('sess_' + sc), Date.now());\n        if (!live || live.k !== secret || (p.k !== undefined && p.k !== live.k)) return { ok: false, e: 'no-session' };\n        // Compare the final read and close under the same lock as send().\n        var latest = live.packetSeconds ? live.up : Number(cache.get('n:' + sc + ':up') || 0);\n        if (p.receivedThrough !== undefined && p.receivedThrough !== latest) {\n          return { ok: false, e: 'pending-returns' };\n        }\n        closeSessionLocked(cache, props, sc);\n        return { ok: true };\n      });\n      return out(ended || { ok: false, e: 'busy' });\n    }\n    if (a === 'send') return send(cache, sc, p, actor, props, secret);\n    return recv(cache, sc, p, actor, props);\n  }\n\n  // Session document store (v7): teacher and participant capabilities are\n  // distinct. Participants see a privacy-filtered session view and may write\n  // only their own roster/quiz-receipt/team/reaction/vote/signaling surfaces.\n  if (a === 'dget' || a === 'dset' || a === 'dpatch' || a === 'ddel') {\n    var dcode = String(p.c || '').toUpperCase();\n    var dsecret = sessionSecretFor(dcode, cache, props);\n    if (!dsecret) return out({ ok: false, e: 'no-session' });\n    var dactor = requestActor(p, dcode, dsecret, admin);\n    if (!dactor) return out({ ok: false, e: 'denied' });\n    if (a === 'dget') return docGet(cache, dcode, p, dactor);\n    return docWrite(cache, dcode, a, p, dactor, props, dsecret);\n  }\n\n  if (a === 'mysessions') {\n    if (!isAdmin) return denyAdmin_('not-admin');\n    pruneExpiredSessions(props, cache);\n    var sessions = [];\n    try {\n      var all = props.getProperties();\n      Object.keys(all).forEach(function(key) {\n        if (key.indexOf('sess_') !== 0) return;\n        var val = all[key];\n        var sep = val.indexOf('|');\n        sessions.push({ c: key.slice(5), k: sep > -1 ? val.slice(0, sep) : val, at: sep > -1 ? (parseInt(val.slice(sep + 1), 10) || 0) : 0 });\n      });\n    } catch (e) {}\n    sessions.sort(function(a2, b2) { return b2.at - a2.at; });\n    return out({ ok: true, sessions: sessions, t: Date.now() });\n  }\n\n\n  return out({ ok: false, e: 'live-only' });\n}\nfunction liteBox(v, max) { return typeof v === 'string' && v.length <= max && /^E1\\.[A-Za-z0-9_-]{16}\\.[A-Za-z0-9_-]{23,}$/.test(v); }\nfunction cleanBox(v) {\n  var b = String(v || '');\n  return (b === 'up' || b === 'down') ? b : '';\n}\n\nfunction listSessions(props) {\n  var sessions = [];\n  try {\n    var all = props.getProperties();\n    Object.keys(all).forEach(function(key) {\n      if (key.indexOf('sess_') !== 0) return;\n      var val = all[key];\n      var sep = val.indexOf('|');\n      sessions.push({ c: key.slice(5), k: sep > -1 ? val.slice(0, sep) : val, at: sep > -1 ? (parseInt(val.slice(sep + 1), 10) || 0) : 0 });\n    });\n  } catch (e) {}\n  sessions.sort(function(a, b) { return b.at - a.at; });\n  return sessions;\n}\n\nfunction removeCacheKeys(cache, keys) {\n  if (!keys.length) return;\n  if (typeof cache.removeAll === 'function') cache.removeAll(keys);\n  else keys.forEach(function(key) { cache.remove(key); });\n}\n\nfunction clearSessionEphemeral(cache, code) {\n  var keys = ['d:' + code + ':s', 'dw:' + code, 'n:' + code + ':up', 'n:' + code + ':down'];\n  ['up', 'down'].forEach(function(box) {\n    for (var i = 0; i < MESSAGE_RING_SIZE; i++) keys.push('m:' + code + ':' + box + ':' + i);\n  });\n  ['signaling', 'pictionary-signaling', 'quiz-signaling'].forEach(function(sig) {\n    var col = 'c:' + sig;\n    var env = readDocEnvelope(cache, code, col);\n    if (env && env.d && typeof env.d === 'object') {\n      Object.keys(env.d).forEach(function(uid) { keys.push('d:' + code + ':g:' + sig + ':' + uid); });\n    }\n    keys.push('d:' + code + ':' + col);\n  });\n  removeCacheKeys(cache, keys);\n}\n\nfunction withSessionLifecycleLock(callback) {\n  var lock = LockService.getScriptLock();\n  if (!lock.tryLock(5000)) return undefined;\n  try { return callback(); } finally { lock.releaseLock(); }\n}\n\nfunction closeSessionLocked(cache, props, code) {\n  // Rewarming and lifecycle changes share this lock. Removing the cached\n  // capability first also preserves the live marker if cache removal fails.\n  cache.remove('s:' + code);\n  props.deleteProperty('sess_' + code);\n  if (props.getProperty('sess_' + code) !== null) throw new Error('session-close-failed');\n  clearSessionEphemeral(cache, code);\n  // A lock-free refill (sessionSecretFor) may have written between the two\n  // steps above; it re-reads the marker, and this second removal covers the rest.\n  cache.remove('s:' + code);\n}\n\nfunction closeSession(cache, props, code) {\n  return withSessionLifecycleLock(function() { closeSessionLocked(cache, props, code); return true; }) === true;\n}\n\nfunction closeAllSessions(cache, props) {\n  var count = withSessionLifecycleLock(function() {\n    var sessions = listSessions(props);\n    sessions.forEach(function(s) { closeSessionLocked(cache, props, s.c); });\n    return sessions.length;\n  });\n  return count === undefined ? -1 : count;\n}\n\nfunction validSessionWindow(value, now) {\n  return value && typeof value.k === 'string' && isToken(value.k)\n    && typeof value.at === 'number' && isFinite(value.at) && Math.floor(value.at) === value.at\n    && value.at > 0 && value.at <= now\n    && value.expiresAt === value.at + (value.packetSeconds || SESSION_TTL_SEC) * 1000\n    && value.expiresAt <= value.at + SESSION_TTL_SEC * 1000\n    && now < value.expiresAt;\n}\n\nfunction sessionMarker(stored, now) {\n  if (typeof stored !== 'string') return null;\n  var match = /^([A-Za-z0-9_-]{10,96})\\|([1-9][0-9]{0,15})(?:\\|p([1-9][0-9]{0,4})(?:\\|([0-9]{1,9}))?)?$/.exec(stored);\n  if (!match) return null;\n  var at = Number(match[2]);\n  var marker = { k: match[1], at: at, expiresAt: at + Number(match[3] || SESSION_TTL_SEC) * 1000 };\n  if (match[3]) {\n    marker.packetSeconds = Number(match[3]);\n    marker.up = Number(match[4] || 0);\n  }\n  return validSessionWindow(marker, now) ? marker : null;\n}\n\nfunction cacheSessionSecret(cache, code, marker, now) {\n  var remaining = Math.floor((marker.expiresAt - now) / 1000);\n  if (remaining > 0) cache.put('s:' + code, JSON.stringify({ v: 1, k: marker.k, at: marker.at, expiresAt: marker.expiresAt, packetSeconds: marker.packetSeconds }), Math.min(SESSION_TTL_SEC, remaining));\n}\n\n// Cache hits carry the original absolute deadline, never a new six-hour lease.\n// Cold/legacy cache migration and lifecycle changes are serialized, so a late\n// refill cannot resurrect a capability after close or session-code reuse.\n// Manual edits of Script Properties do not revoke an already cached envelope;\n// use end/closeall. Ordinary polling does not read Script Properties each time.\nfunction sessionSecretFor(code, cache, props) {\n  if (typeof code !== 'string' || !/^[A-Z0-9]{4,8}$/.test(code)) return null;\n  var cached = cache.get('s:' + code);\n  if (cached) {\n    try {\n      var envelope = JSON.parse(cached, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });\n      if (envelope && envelope.v === 1 && validSessionWindow(envelope, Date.now())) return envelope.k;\n    } catch (e) { /* migrate a legacy plain-secret cache from its marker */ }\n  }\n  // v27: the common miss (cache evicted, marker still valid) refills without the\n  // script lock, which every polling device used to queue on at once. Re-reading\n  // the marker after the write catches a close or code reuse that raced the\n  // refill; only those rare cases, and expiry cleanup, fall through to the lock.\n  var fastStored = props.getProperty('sess_' + code);\n  if (fastStored === null) {\n    if (cached) cache.remove('s:' + code);\n    return null;\n  }\n  var fastMarker = sessionMarker(fastStored, Date.now());\n  if (fastMarker) {\n    cacheSessionSecret(cache, code, fastMarker, Date.now());\n    if (props.getProperty('sess_' + code) === fastStored) return fastMarker.k;\n    cache.remove('s:' + code);\n  }\n  var secret = withSessionLifecycleLock(function() {\n    var now = Date.now();\n    var stored = props.getProperty('sess_' + code);\n    // A random unknown code is not a cleanup job. Avoid hundreds of cache\n    // removals on an unauthenticated lookup with no durable session marker.\n    if (stored === null) {\n      if (cached) cache.remove('s:' + code);\n      return null;\n    }\n    var marker = sessionMarker(stored, now);\n    if (!marker) {\n      closeSessionLocked(cache, props, code);\n      return null;\n    }\n    cache.remove('s:' + code);\n    cacheSessionSecret(cache, code, marker, now);\n    return marker.k;\n  });\n  if (secret === undefined) {\n    var busy = new Error('mailbox-session-busy');\n    busy.code = 'mailbox-session-busy';\n    throw busy;\n  }\n  return secret;\n}\n\nfunction pruneExpiredSessions(props, cache) {\n  try {\n    return withSessionLifecycleLock(function() {\n      var all = props.getProperties();\n      Object.keys(all).forEach(function(k) {\n        if (k.indexOf('sess_') !== 0 || sessionMarker(all[k], Date.now())) return;\n        // Current callers supply the cache. Keep a defensive marker-only path\n        // for older local maintenance invocations without treating it as purge.\n        if (cache) closeSessionLocked(cache, props, k.slice(5));\n        else props.deleteProperty(k);\n      });\n      return true;\n    });\n  } catch (e) { return false; /* cleanup is best-effort, expiry denial is not */ }\n}\n\nfunction normalizeParticipantMessage(v) { return liteBox(v, MAX_MSG_CHARS) ? v : null; }\nfunction send(cache, code, p, actor, props, secret) {\n  var box = cleanBox(p.box);\n  if (!box) return out({ ok: false, e: 'bad-box' });\n  if ((actor.role === 'teacher' && box !== 'down') || (actor.role === 'participant' && box !== 'up')) {\n    return out({ ok: false, e: 'denied' });\n  }\n  var from = actor.role === 'teacher' ? 'teacher' : actor.uid;\n  var value = p.v === undefined ? null : p.v;\n  if (actor.role === 'participant') {\n    value = normalizeParticipantMessage(value, actor.uid);\n    if (!value) return out({ ok: false, e: 'denied' });\n  }\n  if (!liteBox(value, MAX_MSG_CHARS)) return out({ ok: false, e: 'bad-data' });\n  var lock = LockService.getScriptLock();\n  if (!lock.tryLock(LIVE_WRITE_LOCK_MS)) return out({ ok: false, e: 'busy' });\n  try {\n    var live = sessionMarker(props.getProperty('sess_' + code), Date.now());\n    if (!live || live.k !== secret) return out({ ok: false, e: 'no-session' });\n    var remaining = Math.max(1, Math.floor((live.expiresAt - Date.now()) / 1000));\n    var limit = actor.role === 'teacher' ? RATE_LIMIT_MSGS : PARTICIPANT_WRITES_PER_MIN;\n    if (!rateCheck(cache, actorRateKey(code, actor, 'send'), limit)) {\n      return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });\n    }\n    var nKey = 'n:' + code + ':' + box;\n    var countReturns = live.packetSeconds && box === 'up';\n    var next = (countReturns ? live.up : parseInt(cache.get(nKey), 10) || 0) + 1;\n    var text = JSON.stringify({ i: next, f: from, t: Date.now(), v: value });\n    if (text.length > MAX_MSG_CHARS) return out({ ok: false, e: 'too-big' });\n    var slot = next % MESSAGE_RING_SIZE;\n    // Retain only a count on the existing marker. Even simultaneous eviction\n    // of the cache counter and payload must be distinguishable from no returns.\n    if (countReturns) props.setProperty('sess_' + code, live.k + '|' + live.at + '|p' + live.packetSeconds + '|' + next);\n    cache.put('m:' + code + ':' + box + ':' + slot, text, live.packetSeconds ? remaining : Math.min(remaining, MESSAGE_TTL_SEC));\n    cache.put(nKey, String(next), remaining);\n    return out({ ok: true, i: next });\n  } finally { lock.releaseLock(); }\n}\n\nfunction recv(cache, code, p, actor, props) {\n  var requested = String(p.box || '');\n  if ((actor.role === 'teacher' && requested !== 'up') || (actor.role === 'participant' && requested !== 'down')) {\n    return out({ ok: false, e: 'denied' });\n  }\n  if (!rateCheck(cache, actorRateKey(code, actor, 'read'), PARTICIPANT_READS_PER_MIN)\n      || !rateCheck(cache, 'r:' + code + ':read:all', SESSION_READS_PER_MIN)) {\n    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });\n  }\n  var boxes = requested.split(',');\n  var sinceList = String(p.since || '').split(',');\n  var result = {};\n  for (var bi = 0; bi < boxes.length && bi < 4; bi++) {\n    var box = cleanBox(boxes[bi]);\n    if (!box) continue;\n    var since = parseInt(sinceList[bi], 10) || 0;\n    var count = cache.get('n:' + code + ':' + box);\n    var latest = parseInt(count, 10) || 0;\n    if (count === null && box === 'up' && props) {\n      var cached = cache.get('s:' + code);\n      if (!cached || cached.indexOf('\"packetSeconds\":') !== -1) {\n        var marker = sessionMarker(props.getProperty('sess_' + code), Date.now());\n        if (marker && marker.packetSeconds) latest = marker.up;\n      }\n    }\n    if (latest - since > MESSAGE_RING_SIZE) since = latest - MESSAGE_RING_SIZE;\n    var keys = [];\n    for (var i = since + 1; i <= latest && keys.length < MAX_RECV_MSGS; i++) keys.push('m:' + code + ':' + box + ':' + (i % MESSAGE_RING_SIZE));\n    var found = keys.length ? cache.getAll(keys) : {};\n    var msgs = [];\n    var cursor = since;\n    for (var j = 0; j < keys.length; j++) {\n      cursor = since + 1 + j;\n      var raw = found[keys[j]];\n      if (!raw) continue; // expired gap\n      try { var parsed = JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); if (parsed.i === cursor) msgs.push([cursor, parsed]); } catch (err2) {}\n    }\n    result[box] = { n: Math.max(cursor, since), m: msgs, latest: latest };\n  }\n  var response = { ok: true, b: result, t: Date.now() };\n  // Doc-watch piggyback (additive, same VERSION): clients fold their session\n  // document watch list into the poll they already make, halving steady-state\n  // request volume. Old clients do not send ps; old servers ignore it and\n  // clients fall back to their own dget pump. NOTE: keep backticks out of\n  // this file — it ships embedded in the app as a template literal.\n  if (Array.isArray(p.ps) && p.ps.length) {\n    if (!canReadDocEntries(p.ps, actor)) return out({ ok: false, e: 'denied' });\n    response.docs = collectDocEntries(cache, code, p.ps, actor);\n  }\n  return out(response);\n}\n\n// ── Session document store (v7) ─────────────────────────────────────────────\n\nfunction cleanDocPath(v) {\n  var s = String(v || '');\n  return /^[A-Za-z0-9_.:-]{1,80}$/.test(s) ? s : '';\n}\n\nfunction isReservedSegment(v) {\n  return v === '__proto__' || v === 'prototype' || v === 'constructor';\n}\n\nfunction validateJsonValue(value, depth) {\n  if (depth > MAX_JSON_DEPTH) return false;\n  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;\n  if (typeof value === 'number') return isFinite(value);\n  if (Array.isArray(value)) {\n    if (value.length > 1000) return false;\n    for (var i = 0; i < value.length; i++) if (!validateJsonValue(value[i], depth + 1)) return false;\n    return true;\n  }\n  if (!value || typeof value !== 'object') return false;\n  var keys = Object.keys(value);\n  if (keys.length > 500) return false;\n  for (var j = 0; j < keys.length; j++) {\n    if (isReservedSegment(keys[j]) || keys[j].length > 120) return false;\n    if (!validateJsonValue(value[keys[j]], depth + 1)) return false;\n  }\n  return true;\n}\n\nfunction validatePatchUpdates(updates) {\n  if (!updates || typeof updates !== 'object' || Array.isArray(updates)) return false;\n  var keys = Object.keys(updates);\n  if (keys.length < 1 || keys.length > MAX_PATCH_FIELDS) return false;\n  for (var i = 0; i < keys.length; i++) {\n    var key = String(keys[i]);\n    var segs = key.split('.');\n    if (!key || segs.length > MAX_JSON_DEPTH) return false;\n    for (var j = 0; j < segs.length; j++) {\n      if (!segs[j] || segs[j].length > 80 || isReservedSegment(segs[j])) return false;\n    }\n    var value = updates[key];\n    if (value && typeof value === 'object' && value.__op === 'deleteField') {\n      if (Object.keys(value).length !== 1) return false;\n    } else if (!validateJsonValue(value, 0)) return false;\n  }\n  return true;\n}\n\nfunction readDocEnvelope(cache, code, p) {\n  var raw = cache.get('d:' + code + ':' + p);\n  if (!raw) return null;\n  try { return JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return null; }\n}\n\nfunction writeDocEnvelope(cache, code, p, env, remaining) {\n  var text = JSON.stringify(env);\n  if (text.length > MAX_DOC_CHARS) return false;\n  cache.put('d:' + code + ':' + p, text, Math.min(remaining || SESSION_TTL_SEC, p === 's' ? SESSION_TTL_SEC : MESSAGE_TTL_SEC));\n  return true;\n}\n\nfunction nextDocVersion(cache, code) {\n  var key = 'dw:' + code;\n  var w = (parseInt(cache.get(key), 10) || 0) + 1;\n  cache.put(key, String(w), SESSION_TTL_SEC);\n  return w;\n}\n\nfunction peerPathParts(tok) {\n  var parts = String(tok || '').split(':');\n  if (parts.length !== 3 || parts[0] !== 'g') return null;\n  if (!/^(?:[a-z0-9_-]+-)?signaling$/.test(parts[1])) return null;\n  if (!/^mb-[A-Za-z0-9_-]{8,48}$/.test(parts[2])) return null;\n  return { sig: parts[1], uid: parts[2], col: 'c:' + parts[1] };\n}\n\nfunction canReadDocPath(tok, actor) {\n  if (actor.role === 'teacher') return true;\n  if (tok === 's') return true;\n  var peer = peerPathParts(tok);\n  return !!peer && peer.uid === actor.uid;\n}\n\nfunction canReadDocEntries(entries, actor) {\n  if (!Array.isArray(entries) || entries.length > MAX_DGET_DOCS) return false;\n  for (var i = 0; i < entries.length; i++) {\n    var tok = cleanDocPath(entries[i] && entries[i].p);\n    if (!tok || !canReadDocPath(tok, actor)) return false;\n  }\n  return true;\n}\n\nfunction ownMap(map, uid) {\n  var outMap = {};\n  if (map && typeof map === 'object' && Object.prototype.hasOwnProperty.call(map, uid)) outMap[uid] = map[uid];\n  return outMap;\n}\n\nfunction projectSessionForParticipant(data, uid) {\n  var copy;\n  try { copy = JSON.parse(JSON.stringify(data || {})); } catch (e) { return {}; }\n  copy.participantCount = copy.roster && typeof copy.roster === 'object' ? Object.keys(copy.roster).length : 0;\n  copy.roster = ownMap(copy.roster, uid);\n  if (copy.quizState && typeof copy.quizState === 'object') {\n    copy.quizState.responseReceipts = ownMap(copy.quizState.responseReceipts, uid);\n    // Legacy sessions may still contain raw Firestore/mailbox fallbacks.\n    // Participants can read only their own legacy entry; writes are denied\n    // below so new clients cannot add answer content to the shared document.\n    copy.quizState.allResponses = ownMap(copy.quizState.allResponses, uid);\n    copy.quizState.responses = ownMap(copy.quizState.responses, uid);\n    copy.quizState.teams = ownMap(copy.quizState.teams, uid);\n  }\n  copy.bridgeReactions = ownMap(copy.bridgeReactions, uid);\n  if (copy.democracy && typeof copy.democracy === 'object') copy.democracy.votes = ownMap(copy.democracy.votes, uid);\n  if (copy.escapeRoomState && typeof copy.escapeRoomState === 'object') {\n    copy.escapeRoomState.teams = ownMap(copy.escapeRoomState.teams, uid);\n    redactEscapeProgress(copy.escapeRoomState, uid);\n  }\n  return copy;\n}\n\n// Pending answers, delivery receipts and per-learner results stay private to their\n// owner. Shared votes, class outcomes and dice remain; the host reads the full document.\nfunction redactEscapeProgress(state, uid) {\n  var all = state.teamProgress && state.teamProgress.All;\n  if (!all || typeof all !== 'object') return;\n  ['boardActions', 'connectedActions', 'questActions'].forEach(function(field) {\n    if (all[field] && typeof all[field] === 'object') all[field] = ownMap(all[field], uid);\n  });\n  var runs = all.boardRuns && typeof all.boardRuns === 'object' ? all.boardRuns : {};\n  Object.keys(runs).forEach(function(attempt) {\n    var run = runs[attempt];\n    if (!run || typeof run !== 'object' || !run.steps || typeof run.steps !== 'object') return;\n    var own = Array.isArray(run.members) ? run.members.indexOf(uid) : -1;\n    Object.keys(run.steps).forEach(function(name) {\n      var step = run.steps[name];\n      if (!step || typeof step !== 'object') return;\n      ['answers', 'seen', 'retryStats'].forEach(function(field) {\n        if (step[field] && typeof step[field] === 'object') step[field] = ownMap(step[field], uid);\n      });\n      if (step.responseRounds && typeof step.responseRounds === 'object') Object.keys(step.responseRounds).forEach(function(round) {\n        var entry = step.responseRounds[round];\n        if (!entry || typeof entry !== 'object') return;\n        ['answers', 'seen'].forEach(function(field) {\n          if (entry[field] && typeof entry[field] === 'object') entry[field] = ownMap(entry[field], uid);\n        });\n      });\n      var result = step.result;\n      if (!result || typeof result !== 'object') return;\n      ['marks', 'attempts'].forEach(function(field) {\n        if (result[field] && typeof result[field] === 'object') result[field] = ownMap(result[field], uid);\n      });\n      if (typeof result.mk === 'string') result.mk = result.mk.split('').map(function(code, index) { return index === own ? code : '-'; }).join('').replace(/-+$/, '');\n      if (typeof result.ak === 'string') result.ak = result.ak.split(',').map(function(code, index) { return index === own ? code : ''; }).join(',').replace(/,+$/, '');\n    });\n  });\n}\n\nfunction applyDocUpdates(target, updates) {\n  Object.keys(updates).forEach(function(key) {\n    var value = updates[key];\n    var segs = String(key).split('.');\n    var node = target;\n    for (var i = 0; i < segs.length - 1; i++) {\n      var s = segs[i];\n      if (!node[s] || typeof node[s] !== 'object' || Array.isArray(node[s])) node[s] = {};\n      node = node[s];\n    }\n    var leaf = segs[segs.length - 1];\n    if (value && typeof value === 'object' && value.__op === 'deleteField') delete node[leaf];\n    else node[leaf] = value;\n  });\n  return target;\n}\n\nfunction bumpDocIndex(cache, code, col, id, w, removed) {\n  if (!col || !id) return;\n  var env = readDocEnvelope(cache, code, col);\n  if (!env || !env.d || typeof env.d !== 'object') env = { w: 0, d: {} };\n  if (removed) delete env.d[id];\n  else env.d[id] = w;\n  env.w = nextDocVersion(cache, code);\n  writeDocEnvelope(cache, code, col, env);\n}\n\nfunction collectDocEntries(cache, code, entries, actor) {\n  var docs = [];\n  for (var i = 0; i < entries.length && i < MAX_DGET_DOCS; i++) {\n    var tok = cleanDocPath(entries[i] && entries[i].p);\n    if (!tok) continue;\n    var known = parseInt(entries[i] && entries[i].w, 10) || 0;\n    var env = readDocEnvelope(cache, code, tok);\n    if (!env) { docs.push({ p: tok, w: 0, missing: true }); continue; }\n    if (env.w > known) {\n      var body = actor.role === 'participant' && tok === 's' ? projectSessionForParticipant(env.d, actor.uid) : env.d;\n      docs.push({ p: tok, w: env.w, d: body });\n    } else docs.push({ p: tok, w: env.w });\n  }\n  return docs;\n}\n\nfunction docGet(cache, code, p, actor) {\n  var entries = Array.isArray(p.ps) ? p.ps : [];\n  if (!canReadDocEntries(entries, actor)) return out({ ok: false, e: 'denied' });\n  if (!rateCheck(cache, actorRateKey(code, actor, 'dget'), PARTICIPANT_READS_PER_MIN)\n      || !rateCheck(cache, 'r:' + code + ':read:all', SESSION_READS_PER_MIN)) {\n    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });\n  }\n  return out({ ok: true, docs: collectDocEntries(cache, code, entries, actor), t: Date.now() });\n}\n\nfunction pathStarts(key, root) {\n  return key === root || key.indexOf(root + '.') === 0;\n}\n\nfunction validWsMetricNumber(value, max) {\n  return typeof value === 'number' && isFinite(value) && value >= 0 && value <= (max || 100000);\n}\n// Word Sounds live-progress / probe-result roster leaves (mirror of the shell\n// validator in AlloFlowANTI.txt — keep both in sync): structured numbers + an\n// activity id from a fixed code-defined set. Every string field is\n// pattern-checked, so no free text can travel on these fields.\nfunction validWsProgressValue(value) {\n  if (value === null) return true;\n  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;\n  var allowed = { kind: 1, activity: 1, correct: 1, total: 1, goal: 1, done: 1, audioStatus: 1, audioReady: 1, audioTotal: 1, audioRequestAt: 1, audioDeliveryAt: 1, at: 1 };\n  var keys = Object.keys(value);\n  for (var i = 0; i < keys.length; i++) { if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false; }\n  if (value.kind != null && value.kind !== 'practice' && value.kind !== 'probe') return false;\n  if (value.activity != null && !(typeof value.activity === 'string' && /^[a-z_]{1,32}$/.test(value.activity))) return false;\n  if (value.done != null && typeof value.done !== 'boolean') return false;\n  if (value.audioStatus != null && ['ready', 'missing', 'runtime', 'unknown', 'checking', 'unsupported', 'damaged', 'blocked', 'requested', 'resending'].indexOf(value.audioStatus) === -1) return false;\n  if (value.audioReady != null && !validWsMetricNumber(value.audioReady)) return false;\n  if (value.audioTotal != null && !validWsMetricNumber(value.audioTotal)) return false;\n  if (value.audioRequestAt != null && !validWsMetricNumber(value.audioRequestAt, 999999999999999)) return false;\n  if (value.audioDeliveryAt != null && !validWsMetricNumber(value.audioDeliveryAt, 999999999999999)) return false;\n  if (value.correct != null && !validWsMetricNumber(value.correct)) return false;\n  if (value.total != null && !validWsMetricNumber(value.total)) return false;\n  if (value.goal != null && !validWsMetricNumber(value.goal)) return false;\n  if (value.at != null && !validWsMetricNumber(value.at, 999999999999999)) return false;\n  return true;\n}\nfunction validWsProbeResultValue(value) {\n  if (value === null) return true;\n  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;\n  var allowed = { activity: 1, correct: 1, total: 1, accuracy: 1, itemsPerMin: 1, elapsed: 1, grade: 1, form: 1, at: 1 };\n  var keys = Object.keys(value);\n  for (var i = 0; i < keys.length; i++) { if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false; }\n  if (value.activity != null && !(typeof value.activity === 'string' && /^[a-z_]{1,32}$/.test(value.activity))) return false;\n  if (value.grade != null && !(typeof value.grade === 'string' && /^[A-Za-z0-9 -]{1,16}$/.test(value.grade))) return false;\n  if (value.form != null && !(typeof value.form === 'string' && /^[A-Za-z0-9-]{1,8}$/.test(value.form))) return false;\n  if (value.correct != null && !validWsMetricNumber(value.correct)) return false;\n  if (value.total != null && !validWsMetricNumber(value.total)) return false;\n  if (value.accuracy != null && !validWsMetricNumber(value.accuracy)) return false;\n  if (value.itemsPerMin != null && !validWsMetricNumber(value.itemsPerMin)) return false;\n  if (value.elapsed != null && !validWsMetricNumber(value.elapsed)) return false;\n  if (value.at != null && !validWsMetricNumber(value.at, 999999999999999)) return false;\n  return true;\n}\nfunction validOrganizerProgressValue(value) {\n  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;\n  var allowed = { activityId: 1, type: 1, gameType: 1, status: 1, score: 1, correct: 1, total: 1, attempts: 1, at: 1 };\n  var keys = Object.keys(value);\n  if (keys.length !== 9) return false;\n  for (var i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;\n  var types = ['venn', 'tchart', 'cesort', 'pipeline', 'conceptmap', 'outline', 'fishbone', 'problemsolution', 'frayer', 'seethinkwonder', 'storymap', 'strandchallenge3d', 'conceptrecall3d', 'palacerecall', 'reflection'];\n  var gameTypes = ['vennDiagram', 'tchartSort', 'causeEffectSort', 'pipelineBuilder', 'conceptMapSort', 'outlineSort', 'fishboneSort', 'problemSolutionSort', 'frayerSort', 'seeThinkWonderSort', 'storyMapSort', 'strandChallenge3d', 'strandChallenge3dAttempt', 'conceptRecall', 'conceptRecallAttempt', 'palaceRecall', 'palaceRecallAttempt'];\n  if (!(typeof value.activityId === 'string' && /^[A-Za-z0-9:_-]{8,160}$/.test(value.activityId))) return false;\n  if (types.indexOf(value.type) === -1) return false;\n  if (value.gameType !== null && gameTypes.indexOf(value.gameType) === -1) return false;\n  if (['loading', 'ready', 'failed', 'working', 'attempted', 'complete'].indexOf(value.status) === -1) return false;\n  if (!validWsMetricNumber(value.score) || !validWsMetricNumber(value.correct) || !validWsMetricNumber(value.total)) return false;\n  if (!validWsMetricNumber(value.attempts, 10000) || !validWsMetricNumber(value.at, 999999999999999)) return false;\n  return true;\n}\nfunction validActivityProgressValue(value) {\n  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;\n  var allowed = { version: 1, activityId: 1, kind: 1, status: 1, completed: 1, total: 1, at: 1 };\n  var keys = Object.keys(value);\n  if (keys.length !== 7) return false;\n  for (var i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;\n  if (value.version !== 1) return false;\n  if (!(typeof value.activityId === 'string' && /^[A-Za-z0-9][A-Za-z0-9:_-]{0,159}$/.test(value.activityId))) return false;\n  if (!(typeof value.kind === 'string' && /^[a-z][a-z0-9_]{0,39}$/.test(value.kind))) return false;\n  if (['waiting', 'loading', 'ready', 'working', 'opened', 'attempted', 'submitted', 'revised', 'complete', 'failed', 'paused'].indexOf(value.status) < 0) return false;\n  if (!validWsMetricNumber(value.completed) || !validWsMetricNumber(value.total) || value.completed > Math.max(value.total, 0)) return false;\n  if (!validWsMetricNumber(value.at, 999999999999999) || value.at <= 0) return false;\n  return true;\n}\nfunction validMailboxImageDeliveryValue(value) {\n  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;\n  var allowed = ['version', 'resourceId', 'status', 'loaded', 'total', 'omitted', 'assignmentAt', 'at'];\n  var keys = Object.keys(value);\n  if (keys.length !== 8 || keys.some(function(key) { return allowed.indexOf(key) < 0; })) return false;\n  if (value.version !== 1 || typeof value.resourceId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9:_-]{0,159}$/.test(value.resourceId)) return false;\n  if (['loading', 'ready', 'failed'].indexOf(value.status) < 0) return false;\n  var validCount = function(n, max) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= 0 && n <= max; };\n  if (!validCount(value.total, 100000) || value.total < 1 || !validCount(value.loaded, value.total) || !validCount(value.omitted, value.total - value.loaded)) return false;\n  if (value.status === 'ready' && value.loaded !== value.total) return false;\n  return validCount(value.assignmentAt, 999999999999999) && validCount(value.at, 999999999999999) && value.at > 0;\n}\nfunction validLiveHostPresenceValue(value) {\n  if (value === null) return true;\n  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;\n  const allowed = { state: 1, heartbeatAt: 1, expiresAt: 1, leaseId: 1 };\n  const keys = Object.keys(value);\n  for (let i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;\n  if (value.state !== 'online') return false;\n  if (!(typeof value.heartbeatAt === 'number' && isFinite(value.heartbeatAt) && value.heartbeatAt > 0)) return false;\n  if (!(typeof value.expiresAt === 'number' && isFinite(value.expiresAt) && value.expiresAt > value.heartbeatAt)) return false;\n  if (value.expiresAt - value.heartbeatAt > LIVE_HOST_LEASE_TTL_MS + 10000) return false;\n  if (value.leaseId !== null && !(typeof value.leaseId === 'string' && /^[A-Za-z0-9_-]{8,120}$/.test(value.leaseId))) return false;\n  return true;\n}\nfunction sameParticipantRosterValue(before, after) {\n  if (before === after) return true;\n  if (!before || !after || typeof before !== 'object' || typeof after !== 'object'\n      || Array.isArray(before) !== Array.isArray(after)) return false;\n  var keys = Object.keys(before);\n  if (keys.length !== Object.keys(after).length) return false;\n  for (var i = 0; i < keys.length; i++) {\n    if (!Object.prototype.hasOwnProperty.call(after, keys[i])\n        || !sameParticipantRosterValue(before[keys[i]], after[keys[i]])) return false;\n  }\n  return true;\n}\nfunction validParticipantReadingTheme(value) {\n  return value === null || ['default', 'warm', 'sepia', 'dark', 'highContrast', 'blue', 'green', 'rose', 'dyslexia', 'dim'].indexOf(value) !== -1;\n}\nfunction validParticipantReadingFavorites(value) {\n  if (value === null) return true;\n  if (!Array.isArray(value) || value.length > 10) return false;\n  for (var i = 0; i < value.length; i++) {\n    if (typeof value[i] !== 'string' || !validParticipantReadingTheme(value[i]) || value.indexOf(value[i]) !== i) return false;\n  }\n  return true;\n}\nfunction validParticipantRosterField(field, value, uid) {\n  if (value && typeof value === 'object' && value.__op === 'deleteField') return field !== 'uid' && !Array.isArray(value) && Object.keys(value).length === 1;\n  if (field === 'uid') return value === uid;\n  if (field === 'name') return liteBox(value, 400);\n  if (/^(signal|viewingResourceId|readingTheme|readingThemeFavorites|wsProgress|wsProbeResult)$/.test(field)) return value === null || liteBox(value, 16000);\n  if (/^(xp|organizerProgress|activityProgress|imageDelivery)$/.test(field)) return liteBox(value, 16000);\n  if (field === 'joinedAt') return typeof value === 'string' && value.length <= 40;\n  if (field === 'status') return value === 'active';\n  if (field === 'xp') return typeof value === 'number' && isFinite(value) && value >= 0 && value <= 10000000;\n  if (field === 'signal') return value === null || value === 'stuck' || value === 'slow' || value === 'repeat' || value === 'ready';\n  if (field === 'signalAt' || field === 'viewingAt' || field === 'viewingResourceAt' || field === 'lastSeen') return value === null || (typeof value === 'number' && isFinite(value) && value >= 0); // Presence heartbeat (2026-07-16): lastSeen is a ms timestamp, validated like signalAt/viewingAt\n  if (field === 'viewingResourceId') return value === null || (typeof value === 'string' && value.length <= 100);\n  if (field === 'viewingResourceStatus') return value === null || value === 'loading' || value === 'ready' || value === 'failed';\n  if (field === 'wsProgress') return validWsProgressValue(value);\n  if (field === 'wsProbeResult') return validWsProbeResultValue(value);\n  if (field === 'organizerProgress') return validOrganizerProgressValue(value);\n  if (field === 'activityProgress') return validActivityProgressValue(value);\n  if (field === 'imageDelivery') return validMailboxImageDeliveryValue(value);\n  if (field === 'readingTheme') return validParticipantReadingTheme(value);\n  if (field === 'readingThemeFavorites') return validParticipantReadingFavorites(value);\n  if (field === 'readingPreferenceAt') return value === null || validWsMetricNumber(value, 999999999999999);\n  return false;\n}\nfunction validQuizResponseReceipt(value) {\n  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;\n  var allowed = { activityId: 1, questionIndex: 1, questionIndexes: 1, submittedAt: 1, flow: 1 };\n  var keys = Object.keys(value);\n  if (keys.length !== 4 && keys.length !== 5) return false;\n  for (var i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;\n  if (!(typeof value.activityId === 'string'\n      && value.activityId.length >= 1\n      && value.activityId.length <= 120)) return false;\n  if (!(typeof value.questionIndex === 'number'\n      && isFinite(value.questionIndex)\n      && Math.floor(value.questionIndex) === value.questionIndex\n      && value.questionIndex >= 0\n      && value.questionIndex <= 9999)) return false;\n  if (Object.prototype.hasOwnProperty.call(value, 'questionIndexes')) {\n    if (!Array.isArray(value.questionIndexes)\n        || value.questionIndexes.length < 1\n        || value.questionIndexes.length > 128) return false;\n    var seen = {};\n    for (var q = 0; q < value.questionIndexes.length; q++) {\n      var questionIndex = value.questionIndexes[q];\n      if (!(typeof questionIndex === 'number'\n          && isFinite(questionIndex)\n          && Math.floor(questionIndex) === questionIndex\n          && questionIndex >= 0\n          && questionIndex <= 9999)) return false;\n      if (seen[questionIndex]) return false;\n      seen[questionIndex] = true;\n    }\n    if (!seen[value.questionIndex]) return false;\n  }\n  if (!(typeof value.submittedAt === 'number'\n      && isFinite(value.submittedAt)\n      && value.submittedAt > 0)) return false;\n  return value.flow === 'assessment' || value.flow === 'presentation';\n}\nfunction validQuizTeam(value) {\n  return value === 'Red' || value === 'Blue' || value === 'Green' || value === 'Yellow';\n}\nfunction validConceptQuestAction(value, uid) {\n  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;\n  var keys = Object.keys(value);\n  var allowed = { abilityId: 1, roleId: 1, answerIndex: 1, submittedAt: 1, supportId: 1, supportTargetUid: 1, turnKey: 1 };\n  for (var i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;\n  if (value.turnKey != null && (typeof value.turnKey !== 'string' || value.turnKey.length > 160)) return false;\n  if (['analyze', 'explain', 'connect', 'question'].indexOf(value.abilityId) === -1) return false;\n  if (value.roleId != null && value.roleId !== '' && ['analyst', 'explainer', 'connector', 'investigator'].indexOf(value.roleId) === -1) return false;\n  var hasSupport = value.supportId != null || value.supportTargetUid != null;\n  if (hasSupport && ['clarify', 'guard', 'encourage'].indexOf(value.supportId) === -1) return false;\n  if (hasSupport && (typeof value.supportTargetUid !== 'string'\n      || !/^[A-Za-z0-9_-]{1,128}$/.test(value.supportTargetUid)\n      || value.supportTargetUid === uid)) return false;\n  return liteBox(value.answerIndex, 100) && typeof value.submittedAt === 'number' && isFinite(value.submittedAt) && value.submittedAt > 0;\n}\nfunction validConnectedEscapeAction(value, attemptId) {\n  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;\n  var allowed = ['attemptId', 'requestId', 'nodeId', 'kind', 'value'];\n  return Object.keys(value).every(function(key) { return allowed.indexOf(key) !== -1; })\n    && ['__proto__', 'constructor', 'prototype'].indexOf(value.requestId) === -1\n    && ['constructor', 'prototype'].indexOf(value.nodeId) === -1\n    && value.attemptId === attemptId && typeof value.attemptId === 'string' && /^[A-Za-z0-9_-]{1,160}$/.test(value.attemptId)\n    && typeof value.requestId === 'string' && /^[A-Za-z0-9_-]{1,160}$/.test(value.requestId)\n    && typeof value.nodeId === 'string' && /^[a-z][a-z0-9_-]{0,39}$/.test(value.nodeId)\n    && ['interact', 'hint'].indexOf(value.kind) !== -1\n    && typeof value.value === 'string' && liteBox(value.value, 160);\n}\nfunction validLessonBoardAction(value, state) {\n  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;\n  var keys = Object.keys(value), allowed = ['attemptId', 'turn', 'requestId', 'kind', 'targetId', 'value'];\n  if (keys.length !== 6 || keys.some(function(key) { return allowed.indexOf(key) < 0; })) return false;\n  var all = state.teamProgress && state.teamProgress.All || {}, run = all.boardRuns && all.boardRuns[state.attemptId] || {};\n  var step = run.steps && run.steps['t' + run.turn] || {};\n  if (value.attemptId !== state.attemptId || typeof value.attemptId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(value.attemptId)\n    || typeof value.turn !== 'number' || value.turn % 1 !== 0 || value.turn !== run.turn || value.turn < 0 || value.turn >= 48\n    || typeof value.requestId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(value.requestId) || ['__proto__','constructor','prototype'].indexOf(value.requestId) >= 0\n    || typeof value.targetId !== 'string' || !/^[a-z][a-z0-9_-]{0,39}$/.test(value.targetId) || ['constructor','prototype'].indexOf(value.targetId) >= 0 || typeof value.value !== 'string') return false;\n  if (step.retryRound > 0 && value.requestId.indexOf('r' + step.retryRound + '_') !== 0) return false;\n  return step.phase === 'choose' && value.kind === 'vote' && value.value === ''\n    || step.phase === 'answer' && value.kind === 'answer' && value.targetId === step.targetId && liteBox(value.value, 160);\n}\nfunction validBridgeReaction(value) { return !!value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 2 && liteBox(value.emoji, 400) && liteBox(value.timestamp, 400); }\n\nfunction participantCanPatchSession(updates, uid, sessionData) {\n  var keys = Object.keys(updates);\n  var rosterRoot = 'roster.' + uid;\n  var receiptRoot = 'quizState.responseReceipts.' + uid;\n  var teamRoot = 'quizState.teams.' + uid;\n  var voteRoot = 'democracy.votes.' + uid;\n  var rosterFields = {\n    uid: 1, name: 1, joinedAt: 1, status: 1, xp: 1,\n    signal: 1, signalAt: 1, viewingResourceId: 1, viewingResourceAt: 1, viewingResourceStatus: 1, viewingAt: 1,\n    wsProgress: 1, wsProbeResult: 1, organizerProgress: 1, activityProgress: 1, imageDelivery: 1, lastSeen: 1,\n    readingTheme: 1, readingThemeFavorites: 1, readingPreferenceAt: 1\n  };\n  var questState = sessionData && sessionData.escapeRoomState || {};\n  var legacyEscapeActive = !!(sessionData && sessionData.escapeRoomState\n    && sessionData.escapeRoomState.isActive !== false\n    && (!questState.mode || questState.mode === 'escape-room'));\n  var reactionRoot = 'bridgeReactions.' + uid;\n  var roots = [\n    'escapeRoomState.teams.' + uid\n  ];\n  if (legacyEscapeActive) roots.push('escapeRoomState.teamProgress');\n  var currentQuest = questState.conceptQuest || {};\n  var turnScoped = questState.mode === 'concept-quest' && currentQuest.actionSchema === 1;\n  var questVoteTurnLeaf = 'escapeRoomState.teamProgress.All.questVoteTurns.' + uid;\n  var questVoteLeaf = 'escapeRoomState.teamProgress.All.questVotes.' + uid;\n  var questActionLeaf = 'escapeRoomState.teamProgress.All.questActions.' + uid;\n  var questRoleLeaf = 'escapeRoomState.teamProgress.All.questRoles.' + uid;\n  var questCollectionRoots = [\n    'escapeRoomState.teamProgress.All.questVotes',\n    'escapeRoomState.teamProgress.All.questVoteTurns',\n    'escapeRoomState.teamProgress.All.questActions',\n    'escapeRoomState.teamProgress.All.questRoles'\n  ];\n  var escapeTeamLeaf = 'escapeRoomState.teams.' + uid;\n  for (var i = 0; i < keys.length; i++) {\n    var key = keys[i];\n    // A reaction is one fixed-shape leaf, matching the Firestore rule.\n    if (pathStarts(key, reactionRoot)) {\n      if (key !== reactionRoot || !validBridgeReaction(updates[key])) return false;\n      continue;\n    }\n    if (questState.mode === 'lesson-board' && pathStarts(key, 'escapeRoomState')) {\n      if (questState.isActive !== true || !sessionData.roster || !Object.prototype.hasOwnProperty.call(sessionData.roster, uid)) return false;\n      if (key === escapeTeamLeaf && updates[key] === 'All') continue;\n      if (key === 'escapeRoomState.teamProgress.All.boardActions.' + uid && questState.isPaused !== true\n        && questState.teams && questState.teams[uid] === 'All' && validLessonBoardAction(updates[key], questState)) continue;\n      return false;\n    }\n    if (questState.mode === 'connected-room' && pathStarts(key, 'escapeRoomState')) {\n      if (questState.isActive !== true || !sessionData.roster || !Object.prototype.hasOwnProperty.call(sessionData.roster, uid)) return false;\n      if (key === escapeTeamLeaf && updates[key] === 'All') continue;\n      if (key === 'escapeRoomState.teamProgress.All.connectedActions.' + uid\n          && questState.isPaused !== true && questState.teams && questState.teams[uid] === 'All'\n          && validConnectedEscapeAction(updates[key], questState.attemptId)) continue;\n      return false;\n    }\n    var isQuestCollectionPatch = false;\n    for (var q = 0; q < questCollectionRoots.length; q++) {\n      if (pathStarts(key, questCollectionRoots[q])) { isQuestCollectionPatch = true; break; }\n    }\n    if (isQuestCollectionPatch) {\n      if (key === questVoteLeaf) {\n        if (typeof updates[key] !== 'string' || !/^room-[1-8]$/.test(updates[key])) return false;\n        if (turnScoped && (questState.isActive !== true || questState.isPaused === true || currentQuest.phase !== 'explore' || updates[questVoteTurnLeaf] !== currentQuest.turnKey)) return false;\n      } else if (key === questVoteTurnLeaf) {\n        if (questState.isActive !== true || questState.isPaused === true || currentQuest.phase !== 'explore' || typeof updates[key] !== 'string' || updates[key] !== currentQuest.turnKey) return false;\n      } else if (key === questActionLeaf) {\n        if (!validConceptQuestAction(updates[key], uid)) return false;\n        if (turnScoped && (questState.isActive !== true || questState.isPaused === true || currentQuest.phase !== 'battle' || updates[key].turnKey !== currentQuest.turnKey)) return false;\n      } else if (key === questRoleLeaf) {\n        if (['analyst', 'explainer', 'connector', 'investigator'].indexOf(updates[key]) === -1) return false;\n      } else return false;\n      continue;\n    }\n    // New quests accept only participant-owned leaves, never parent progress maps.\n    if (turnScoped && pathStarts(key, 'escapeRoomState.teamProgress')) return false;\n    if (pathStarts(key, escapeTeamLeaf)) {\n      if (key !== escapeTeamLeaf) return false;\n      var isConceptQuest = sessionData && sessionData.escapeRoomState\n        && sessionData.escapeRoomState.mode === 'concept-quest';\n      if (isConceptQuest ? updates[key] !== 'All'\n          : ['Red', 'Blue', 'Green', 'Yellow', 'All'].indexOf(updates[key]) === -1) return false;\n      continue;\n    }\n    if (pathStarts(key, rosterRoot)) {\n      // Authorize against the latest cache envelope, read under docWrite's\n      // ScriptLock. A replacement is also a deletion of every omitted field.\n      var oldRoster = sessionData && Object.prototype.hasOwnProperty.call(sessionData, 'roster') ? sessionData.roster : {};\n      if (!oldRoster || typeof oldRoster !== 'object' || Array.isArray(oldRoster)) return false;\n      var oldEntry = Object.prototype.hasOwnProperty.call(oldRoster, uid) ? oldRoster[uid] : {};\n      if (!oldEntry || typeof oldEntry !== 'object' || Array.isArray(oldEntry)) return false;\n      var rest = key === rosterRoot ? '' : key.slice(rosterRoot.length + 1);\n      if (rest) {\n        var field = rest.split('.')[0];\n        if (!Object.prototype.hasOwnProperty.call(rosterFields, field) || rest.indexOf('.') !== -1) return false;\n        var leaf = updates[key];\n        if (leaf && typeof leaf === 'object' && leaf.__op === 'deleteField') {\n          if (!validParticipantRosterField(field, leaf, uid)) return false;\n        } else if (!(Object.prototype.hasOwnProperty.call(oldEntry, field) && sameParticipantRosterValue(oldEntry[field], leaf))\n            && !validParticipantRosterField(field, leaf, uid)) return false;\n      } else {\n        var entry = updates[key];\n        if (!entry || typeof entry !== 'object' || Array.isArray(entry) || entry.__op === 'deleteField') return false;\n        // Root/leaf overlaps have order-dependent replacement semantics.\n        for (var overlap = 0; overlap < keys.length; overlap++) {\n          if (keys[overlap] !== rosterRoot && pathStarts(keys[overlap], rosterRoot)) return false;\n        }\n        var entryKeys = Object.keys(oldEntry);\n        Object.keys(entry).forEach(function(field) { if (entryKeys.indexOf(field) === -1) entryKeys.push(field); });\n        for (var e = 0; e < entryKeys.length; e++) {\n          var entryField = entryKeys[e];\n          var hadField = Object.prototype.hasOwnProperty.call(oldEntry, entryField);\n          var hasField = Object.prototype.hasOwnProperty.call(entry, entryField);\n          if (hadField && hasField && sameParticipantRosterValue(oldEntry[entryField], entry[entryField])) continue;\n          if (!Object.prototype.hasOwnProperty.call(rosterFields, entryField)) return false;\n          if (!hasField) { if (entryField === 'uid') return false; continue; }\n          // Nested sentinels are literal data in applyDocUpdates, not deletes.\n          var replacement = entry[entryField];\n          if (replacement && typeof replacement === 'object' && replacement.__op === 'deleteField') return false;\n          if (!validParticipantRosterField(entryField, replacement, uid)) return false;\n        }\n      }\n      continue;\n    }\n    if (key === receiptRoot) {\n      if (!liteBox(updates[key], 16000)) return false;\n      continue;\n    }\n    // Require one atomic fixed-shape receipt. Nested receipt patches cannot be\n    // validated in isolation and raw answer fallbacks are intentionally absent\n    // from the allowlist.\n    if (pathStarts(key, receiptRoot)) return false;\n    if (key === teamRoot) {\n      if (!validQuizTeam(updates[key])) return false;\n      continue;\n    }\n    if (key === voteRoot) {\n      var democracy = sessionData && sessionData.democracy;\n      var vote = updates[key];\n      if (!democracy || democracy.isActive !== true || democracy.phase !== 'voting'\n          || !Array.isArray(democracy.activeOptions) || typeof vote !== 'string'\n          || vote.length < 1 || !liteBox(vote, 4096) || democracy.activeOptions.indexOf(vote) === -1) return false;\n      continue;\n    }\n    // Democracy votes are one fixed-option leaf; maps and nested patches are denied.\n    if (pathStarts(key, voteRoot)) return false;\n    // Team claims are one atomic enum leaf; maps and nested patches are denied.\n    if (pathStarts(key, teamRoot)) return false;\n    var allowed = false;\n    for (var j = 0; j < roots.length; j++) if (pathStarts(key, roots[j])) { allowed = true; break; }\n    if (!allowed) return false;\n  }\n  return true;\n}\n\nfunction participantCanWritePeer(tok, actor, action, payload) {\n  var peer = peerPathParts(tok);\n  if (!peer || peer.uid !== actor.uid) return false;\n  if (action === 'ddel') return true;\n  var allowed = { offer: 1, codename: 1, createdAt: 1, expiresAt: 1, iceFromGuest: 1 };\n  var body = action === 'dpatch' ? payload.u : payload.d;\n  if (!body || typeof body !== 'object' || Array.isArray(body)) return false;\n  var keys = Object.keys(body);\n  for (var i = 0; i < keys.length; i++) {\n    var top = String(keys[i]).split('.')[0];\n    if (!Object.prototype.hasOwnProperty.call(allowed, top)) return false;\n  }\n  return true;\n}\n\nfunction docWrite(cache, code, action, p, actor, props, secret) {\n  var tok = cleanDocPath(p.p);\n  if (!tok) return out({ ok: false, e: 'bad-path' });\n  var updates = p.u;\n  if (action === 'dpatch' && !validatePatchUpdates(updates)) return out({ ok: false, e: 'bad-data' });\n  if (action === 'dset' && !validateJsonValue(p.d === undefined ? null : p.d, 0)) return out({ ok: false, e: 'bad-data' });\n\n  if (actor.role === 'participant') {\n    if (tok === 's') {\n      if (action !== 'dpatch') return out({ ok: false, e: 'denied' });\n    } else if (!participantCanWritePeer(tok, actor, action, p)) {\n      return out({ ok: false, e: 'denied' });\n    }\n  }\n\n  var lock = LockService.getScriptLock();\n  if (!lock.tryLock(LIVE_WRITE_LOCK_MS)) return out({ ok: false, e: 'busy' });\n  try {\n    var remaining;\n    if (props && tok === 's' && action === 'dset') {\n      var live = sessionMarker(props.getProperty('sess_' + code), Date.now());\n      if (!live || live.k !== secret) return out({ ok: false, e: 'no-session' });\n      remaining = Math.max(1, Math.floor((live.expiresAt - Date.now()) / 1000));\n    }\n    var limit = actor.role === 'teacher' ? RATE_LIMIT_MSGS : PARTICIPANT_WRITES_PER_MIN;\n    if (!rateCheck(cache, actorRateKey(code, actor, 'doc'), limit)) {\n      return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });\n    }\n    var current = readDocEnvelope(cache, code, tok);\n    if (actor.role === 'participant' && tok === 's' && current\n        && (!current.d || typeof current.d !== 'object' || Array.isArray(current.d))) {\n      return out({ ok: false, e: 'denied' });\n    }\n    if (actor.role === 'participant' && tok === 's'\n        && !participantCanPatchSession(updates, actor.uid, current && current.d)) {\n      return out({ ok: false, e: 'denied' });\n    }\n    if (p.xw !== undefined) {\n      var actual = current ? (parseInt(current.w, 10) || 0) : 0;\n      if ((parseInt(p.xw, 10) || 0) !== actual) return out({ ok: false, e: 'conflict', w: actual });\n    }\n    var peer = peerPathParts(tok);\n    if (action === 'ddel') {\n      cache.remove('d:' + code + ':' + tok);\n      if (peer) bumpDocIndex(cache, code, peer.col, peer.uid, 0, true);\n      return out({ ok: true, t: Date.now() });\n    }\n    if (action === 'dset') {\n      var data = p.d === undefined ? null : p.d;\n      if (p.merge && current && current.d && typeof current.d === 'object' && !Array.isArray(current.d)\n          && data && typeof data === 'object' && !Array.isArray(data)) {\n        var mergedData = current.d;\n        Object.keys(data).forEach(function(k) {\n          if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;\n          mergedData[k] = data[k];\n        });\n        data = mergedData;\n      }\n      var env = { w: nextDocVersion(cache, code), d: data };\n      if (!writeDocEnvelope(cache, code, tok, env, remaining)) return out({ ok: false, e: 'too-big' });\n      if (peer) bumpDocIndex(cache, code, peer.col, peer.uid, env.w, false);\n      return out({ ok: true, w: env.w, t: Date.now() });\n    }\n    if (!current || !current.d || typeof current.d !== 'object') return out({ ok: false, e: 'no-doc' });\n    var patched = applyDocUpdates(current.d, updates);\n    var env2 = { w: nextDocVersion(cache, code), d: patched };\n    if (!writeDocEnvelope(cache, code, tok, env2, remaining)) return out({ ok: false, e: 'too-big' });\n    if (peer) bumpDocIndex(cache, code, peer.col, peer.uid, env2.w, false);\n    var responseData = actor.role === 'participant' && tok === 's' ? projectSessionForParticipant(env2.d, actor.uid) : env2.d;\n    return out({ ok: true, w: env2.w, d: responseData, t: Date.now() });\n  } finally { lock.releaseLock(); }\n}\n";
// A mounted dialog keeps its own translator. Names, links and numbers
// substitute in one pass so user text is never interpreted as a template.
function makeSessionText(translate) {
  return (key, fallback, params) => {
    const fn = typeof translate === 'function' ? translate : typeof window !== 'undefined' && window.__alloT;
    let value;
    try {
      if (typeof fn === 'function') value = fn(key);
    } catch (_) {}
    // A cached translation may predate a new placeholder. Never tell a teacher
    // to click a different action while the updated pack is loading.
    const complete = typeof value === 'string' && value.trim() && value !== key && (!params || Object.keys(params).every(name => !fallback.includes('{' + name + '}') || value.includes('{' + name + '}')));
    const message = complete ? value : fallback;
    return params ? message.replace(/\{(\w+)\}/g, (token, name) => Object.hasOwn(params, name) ? String(params[name]) : token) : message;
  };
}
// Auto-extracted cold-path view source. Edit this file, then rebuild its CDN module.

function _ensureShareSessionA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-share-session-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-share-session-a11y-css';
  const S = '[data-share-session-surface="true"]';
  // The app puts theme-* / data-reading-theme on a wrapper div, not <html>: match any ancestor.
  const RT = ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"])';
  const DK = ':is(.theme-dark,html.dark,[data-theme="dark"],[data-reading-theme="dark"])';
  const HC = ':is(.theme-contrast,[data-theme="high-contrast"],[data-reading-theme="highContrast"])';
  const DKHC = ':is(.theme-dark,html.dark,[data-theme="dark"],[data-reading-theme="dark"],.theme-contrast,[data-theme="high-contrast"],[data-reading-theme="highContrast"])';
  const prim = ':is([class~="bg-violet-700"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-amber-600"],[class~="bg-amber-700"],[class~="bg-amber-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-rose-700"],[class~="bg-rose-800"],[class~="bg-sky-700"])';
  const notPrim = ':where(:not([class~="bg-violet-700"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-amber-600"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-rose-700"]):not([class~="bg-rose-800"]):not([class~="bg-sky-700"]))';
  style.textContent = [`${S} button,${S} a,${S} summary,${S} [role="button"],${S} input,${S} select,${S} textarea{touch-action:manipulation}`, `${S} [data-share-close]{inset-inline-end:0.75rem}`, `${S} [data-mailbox-title]{padding-inline-end:3.75rem}`, `${S} :focus-visible{outline:2px solid #7c3aed;outline-offset:2px}`, `@media (prefers-contrast: more){${S}:not(${DKHC},[data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="dim"]) *) :is(button,input,select,textarea){border-width:2px !important;border-color:#0f172a !important}${S}:not(${DKHC},[data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="dim"]) *) :is(p,span,label,li,small){color:#0f172a !important}}`, `@media (forced-colors: active){${S}{border:2px solid CanvasText !important}${S} :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}}`, `@media (prefers-reduced-motion: reduce){${S},${S} *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}`, `@media print{${S},:has(> ${S}){display:none !important}}`, '@media screen {', `  ${RT} ${S}, ${RT} ${S}.bg-white { background-color: var(--allo-rt-surface-raised, var(--allo-rt-bg, #fffaf5)) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }`, `  ${RT} ${S} :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"])${notPrim} { background-color: var(--allo-rt-surface, var(--allo-rt-surface-muted, #f6dcc9)) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }`, `  ${RT} ${S} [data-allo-qr-preserve="true"] { background-color: #ffffff !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: #0f172a !important; }`, `  ${RT} ${S} :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div,a):not(${prim}):not(${prim} *):not([data-allo-qr-preserve="true"]):not([data-allo-qr-preserve="true"] *) { color: var(--allo-rt-fg, #432714) !important; }`, `  ${RT} ${S} button${notPrim} { background-color: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffaf5)) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }`, `  ${RT} ${S} button${notPrim} * { color: var(--allo-rt-fg, #432714) !important; }`, `  ${RT} ${S} [class~="bg-violet-700"], ${RT} ${S} [class~="bg-indigo-600"], ${RT} ${S} [class~="bg-indigo-700"] { background-color: #4338ca !important; border-color: #312e81 !important; color: #ffffff !important; }`, `  ${RT} ${S} [class~="bg-amber-600"], ${RT} ${S} [class~="bg-amber-700"], ${RT} ${S} [class~="bg-amber-800"] { background-color: #9a3412 !important; border-color: #7c2d12 !important; color: #ffffff !important; }`, `  ${RT} ${S} [class~="bg-emerald-700"], ${RT} ${S} [class~="bg-emerald-800"] { background-color: #065f46 !important; border-color: #064e3b !important; color: #ffffff !important; }`, `  ${RT} ${S} [class~="bg-rose-700"], ${RT} ${S} [class~="bg-rose-800"] { background-color: #9f1239 !important; border-color: #881337 !important; color: #ffffff !important; }`, `  ${RT} ${S} [class~="bg-sky-700"] { background-color: #075985 !important; border-color: #0c4a6e !important; color: #ffffff !important; }`, `  ${RT} ${S} ${prim}, ${RT} ${S} ${prim} * { color: #ffffff !important; }`, `  ${RT} ${S} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }`, `  ${DK} ${S}, ${DK} ${S}.bg-white { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }`, `  ${DK} ${S} :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"])${notPrim} { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }`, `  ${DK} ${S} [data-allo-qr-preserve="true"] { background-color: #ffffff !important; border-color: #818cf8 !important; color: #0f172a !important; }`, `  ${DK} ${S} :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div):not([data-allo-qr-preserve="true"]):not([data-allo-qr-preserve="true"] *) { color: #f1f5f9 !important; }`, `  ${DK} ${S} a { color: #93c5fd !important; }`, `  ${DK} ${S} [class~="bg-violet-700"], ${DK} ${S} [class~="bg-indigo-600"], ${DK} ${S} [class~="bg-indigo-700"] { background-color: #4338ca !important; border-color: #818cf8 !important; color: #ffffff !important; }`, `  ${DK} ${S} [class~="bg-amber-600"], ${DK} ${S} [class~="bg-amber-700"], ${DK} ${S} [class~="bg-amber-800"] { background-color: #9a3412 !important; border-color: #fb923c !important; color: #ffffff !important; }`, `  ${DK} ${S} [class~="bg-emerald-700"], ${DK} ${S} [class~="bg-emerald-800"] { background-color: #047857 !important; border-color: #34d399 !important; color: #ffffff !important; }`, `  ${DK} ${S} [class~="bg-rose-700"], ${DK} ${S} [class~="bg-rose-800"] { background-color: #be123c !important; border-color: #fb7185 !important; color: #ffffff !important; }`, `  ${DK} ${S} [class~="bg-sky-700"] { background-color: #0369a1 !important; border-color: #38bdf8 !important; color: #ffffff !important; }`, `  ${DK} ${S} ${prim}, ${DK} ${S} ${prim} * { color: #ffffff !important; }`, `  ${DK} ${S} button${notPrim} { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }`, `  ${DK} ${S} button${notPrim} * { color: #f8fafc !important; }`, `  ${DK} ${S} button:disabled { background-color: #0f172a !important; border: 1px dashed #64748b !important; color: #94a3b8 !important; opacity: 1 !important; }`, `  ${DK} ${S} button:disabled * { color: #94a3b8 !important; }`, `  ${DK} ${S} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }`, `  ${DK} ${S} :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }`, `  ${DK} ${S} :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }`, `  ${HC} ${S}, ${HC} ${S}.bg-white, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }`, `  ${HC} ${S} :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"])${notPrim}, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"])${notPrim} { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }`, `  ${HC} ${S} [data-allo-qr-preserve="true"], html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} [data-allo-qr-preserve="true"] { background-color: #ffffff !important; border: 3px solid #ffff00 !important; color: #000000 !important; }`, `  ${HC} ${S} :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div):not([data-allo-qr-preserve="true"]):not([data-allo-qr-preserve="true"] *):not(${prim}):not(${prim} *), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div):not([data-allo-qr-preserve="true"]):not([data-allo-qr-preserve="true"] *):not(${prim}):not(${prim} *) { color: #ffffff !important; }`, `  ${HC} ${S} :where(h1,h2,h3,h4,legend,summary,a), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :where(h1,h2,h3,h4,legend,summary,a) { color: #ffff00 !important; }`, `  ${HC} ${S} button${notPrim}:not([aria-pressed="true"]), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button${notPrim}:not([aria-pressed="true"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }`, `  ${HC} ${S} button${notPrim}:not([aria-pressed="true"]) *:not(${prim}), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button${notPrim}:not([aria-pressed="true"]) *:not(${prim}) { color: #ffff00 !important; }`, `  ${HC} ${S} :is(${prim},button[aria-pressed="true"]), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :is(${prim},button[aria-pressed="true"]) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }`, `  ${HC} ${S} :is(${prim},button[aria-pressed="true"]) *, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :is(${prim},button[aria-pressed="true"]) * { color: #000000 !important; background: transparent !important; }`, `  ${HC} ${S} button:hover:not(:disabled), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button:hover:not(:disabled) { background-color: #ffff00 !important; border-color: #ffff00 !important; color: #000000 !important; }`, `  ${HC} ${S} button:hover:not(:disabled) *, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button:hover:not(:disabled) * { color: #000000 !important; background: transparent !important; }`, `  ${HC} ${S} button:disabled, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }`, `  ${HC} ${S} button:disabled *, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button:disabled * { color: #cbd5e1 !important; }`, `  ${HC} ${S} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }`, `  ${HC} ${S} :is(input,textarea)::placeholder { color: #ffff00 !important; opacity: 1 !important; }`, `  ${HC} ${S} :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }`, '}'].join('\n');
  document.head.appendChild(style);
}
_ensureShareSessionA11yCss();

// Extracted from AlloFlowANTI.txt (homework-qr).
function HomeworkQrDialogView(props) {
  const _alloS2T = makeSessionText(props.t);
  const {
    BookOpen,
    ClipboardList,
    Copy,
    ExternalLink,
    Printer,
    Share2,
    SharedAssignmentActivityPanel,
    Trash2,
    X,
    addToast,
    copyToClipboard,
    createSelfContainedHomeworkLink,
    homeworkQrDialogRef,
    hostPackOnMailbox,
    mbBusy,
    mbConfig,
    printQrSheet,
    qrShareError,
    qrShareModal,
    qrShareMailbox,
    qrShareSvg,
    revokeHomeworkAssignment,
    setQrShareModal,
    t,
    testHomeworkAsStudent
  } = props;
  const delivery = qrShareModal.deliverySummary?.schemaVersion === 1 ? qrShareModal.deliverySummary : null;
  const conversionIds = delivery && Array.isArray(delivery.conversionResourceIds) ? delivery.conversionResourceIds : null;
  const canConvertSelection = !!conversionIds && conversionIds.length > 0 && conversionIds.length <= 25 && conversionIds.every(id => typeof id === 'string' && id.trim());
  const count = Number.isFinite(Number(qrShareModal.resourceCount)) ? Math.max(0, Math.trunc(Number(qrShareModal.resourceCount))) : 1;
  const readingRows = delivery && Array.isArray(delivery.readings) ? delivery.readings : [];
  const deliveryText = (key, fallback) => {
    const value = typeof t === 'function' ? t(key) : '';
    return value && value !== key ? value : fallback;
  };
  const fallbackQrDialogRef = React.useRef(null);
  const activeQrDialogRef = homeworkQrDialogRef || fallbackQrDialogRef;
  const [copiedHomeworkLink, setCopiedHomeworkLink] = React.useState(false);
  const copyTimerRef = React.useRef(null);
  const qrFocusBtn = 'transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2';
  React.useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);
  React.useEffect(() => {
    const dialog = activeQrDialogRef && activeQrDialogRef.current;
    if (!dialog || typeof document === 'undefined') return undefined;
    _ensureShareSessionA11yCss();
    const trap = {
      root: dialog
    };
    const stack = typeof window !== 'undefined' ? window.__alloFocusTrapStack = window.__alloFocusTrapStack || [] : null;
    const prevFocus = document.activeElement;
    if (stack) stack.push(trap);
    const isTopTrap = () => {
      if (!stack || !stack.length) return true;
      const top = stack[stack.length - 1];
      return top === trap || top && top.root && top.root.contains(dialog);
    };
    const isolated = [];
    const overlayRoot = dialog.parentElement || dialog;
    const parent = overlayRoot.parentElement;
    if (parent) {
      Array.from(parent.children).forEach(sibling => {
        if (sibling === overlayRoot || sibling.tagName === 'SCRIPT' || sibling.tagName === 'STYLE') return;
        const hadInert = sibling.hasAttribute('inert');
        const ariaHidden = sibling.getAttribute('aria-hidden');
        isolated.push({
          sibling,
          hadInert,
          ariaHidden
        });
        try {
          sibling.setAttribute('inert', '');
          sibling.inert = true;
        } catch (_) {}
        try {
          sibling.setAttribute('aria-hidden', 'true');
        } catch (_) {}
      });
    }
    const scrollLock = typeof window !== 'undefined' ? window.__alloScrollLockState || (window.__alloScrollLockState = {
      count: 0,
      prev: ''
    }) : null;
    let scrollLocked = false;
    try {
      if (scrollLock) {
        if (scrollLock.count === 0) scrollLock.prev = document.body.style.overflow;
        scrollLock.count += 1;
        document.body.style.overflow = 'hidden';
        scrollLocked = true;
      }
    } catch (_) {}
    const getFocusable = () => Array.from(dialog.querySelectorAll('a[href], summary, button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(el => {
      if (el.disabled || el.getAttribute('aria-hidden') === 'true' || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      const closedDetails = el.closest('details:not([open])');
      if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
      for (let cur = el; cur && cur !== dialog; cur = cur.parentElement) {
        const st = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(cur) : null;
        if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
      }
      return true;
    });
    const onKeyDown = event => {
      if (event.defaultPrevented) return;
      if (!isTopTrap()) return;
      if (event.key === 'Escape') {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        if (typeof setQrShareModal === 'function') setQrShareModal(null);
        return;
      }
      if (event.key !== 'Tab' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      const items = getFocusable();
      if (!items.length) {
        event.preventDefault();
        try {
          dialog.focus({
            preventScroll: true
          });
        } catch (_) {}
        return;
      }
      const first = items[0],
        last = items[items.length - 1];
      if (event.shiftKey) {
        if (document.activeElement === first || document.activeElement === dialog || !dialog.contains(document.activeElement)) {
          event.preventDefault();
          try {
            last.focus({
              preventScroll: true
            });
          } catch (_) {}
        }
      } else if (document.activeElement === last || !dialog.contains(document.activeElement)) {
        event.preventDefault();
        try {
          first.focus({
            preventScroll: true
          });
        } catch (_) {}
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      try {
        if (scrollLocked && scrollLock) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) document.body.style.overflow = scrollLock.prev;
        }
      } catch (_) {}
      isolated.forEach(({
        sibling,
        hadInert,
        ariaHidden
      }) => {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try {
            sibling.inert = false;
            sibling.removeAttribute('inert');
          } catch (_) {}
        }
        if (ariaHidden == null) {
          try {
            sibling.removeAttribute('aria-hidden');
          } catch (_) {}
        } else if (ariaHidden !== 'true') {
          try {
            sibling.setAttribute('aria-hidden', ariaHidden);
          } catch (_) {}
        }
      });
      const wasTopTrap = isTopTrap();
      if (stack) {
        const idx = stack.lastIndexOf(trap);
        if (idx >= 0) stack.splice(idx, 1);
      }
      if (wasTopTrap && prevFocus && prevFocus.isConnected && prevFocus !== document.body && prevFocus !== document.documentElement && typeof prevFocus.focus === 'function') {
        try {
          prevFocus.focus({
            preventScroll: true
          });
        } catch (_) {}
      }
    };
  }, [activeQrDialogRef, setQrShareModal]);
  return /*#__PURE__*/React.createElement("div", {
    ref: activeQrDialogRef,
    tabIndex: -1,
    "data-share-session-surface": "true",
    "data-help-key": "homework_qr_dialog_panel",
    className: "bg-gradient-to-b from-violet-50 to-white rounded-3xl shadow-2xl border border-violet-200 p-6 text-center max-w-md w-full relative max-h-[90vh] overflow-y-auto",
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-share-close": true,
    onClick: () => setQrShareModal(null),
    className: `absolute top-3 end-3 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-600 hover:bg-slate-100 ${qrFocusBtn}`,
    "aria-label": t('common.close') || 'Close'
  }, /*#__PURE__*/React.createElement(X, {
    size: 20,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("div", {
    "aria-hidden": "true",
    className: "mx-auto mb-3 w-14 h-14 rounded-2xl bg-violet-700 text-white flex items-center justify-center shadow-lg shadow-violet-200"
  }, /*#__PURE__*/React.createElement(ClipboardList, {
    size: 28,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("div", {
    className: "inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black uppercase tracking-wider text-amber-900 mb-2"
  }, /*#__PURE__*/React.createElement(BookOpen, {
    size: 13,
    "aria-hidden": "true"
  }), " ", t('share_collect.take_home_assignment') || 'Take-home assignment'), /*#__PURE__*/React.createElement("h2", {
    id: "alloflow-homework-qr-title",
    className: "text-2xl font-black text-slate-900 mb-1"
  }, qrShareModal.type === 'assignment-pack-hosted' ? deliveryText('share_collect.title_hosted', 'Hosted homework assignment') : qrShareModal.type === 'assignment-pack' ? deliveryText('share_collect.title_self_contained', 'Self-contained homework assignment') : deliveryText('share_collect.title_ready', 'Homework assignment ready')), /*#__PURE__*/React.createElement("p", {
    id: "alloflow-homework-qr-description",
    className: "text-sm font-bold text-violet-900 mb-1"
  }, qrShareModal.title), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mb-4"
  }, (count === 1 ? t('share_collect.teacher_prepared_resource_one') || '{count} teacher-prepared resource' : t('share_collect.teacher_prepared_resource_many') || '{count} teacher-prepared resources').replace('{count}', String(count)), " \xB7 ", qrShareModal.aiPolicy === 'student-byok' ? t('share_collect.personal_ai_optional') || 'Personal AI optional' : t('share_collect.student_ai_off') || 'Student AI off', " \xB7 ", t('share_collect.no_live_session') || 'No live session'), !qrShareModal.noQr && /*#__PURE__*/React.createElement("div", {
    className: "flex justify-center mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    "data-allo-qr-preserve": "true",
    className: "bg-white border-2 border-violet-300 rounded-2xl p-3 w-52 h-52 flex items-center justify-center shadow-sm"
  }, qrShareSvg ? /*#__PURE__*/React.createElement("div", {
    role: "img",
    "aria-label": t('share_collect.homework_qr_aria') || 'Homework assignment QR code',
    className: "w-full h-full [&_svg]:w-full [&_svg]:h-full",
    dangerouslySetInnerHTML: {
      __html: qrShareSvg
    }
  }) : /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-violet-700 text-center"
  }, qrShareError ? deliveryText('share_collect.qr_unavailable_copy_link', 'QR unavailable - copy the homework link below') : deliveryText('share_collect.preparing_qr', 'Preparing homework QR...')))), qrShareModal.noQr && /*#__PURE__*/React.createElement("div", {
    className: "mb-4 bg-amber-50 p-3 rounded-xl border border-amber-200 text-start"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-amber-900 text-center"
  }, t('share_collect.this_activity_is_too_large_for') || 'This activity is too large for a scannable QR code. The link was copied — paste it into Google Classroom, email, or any message.')), Array.isArray(qrShareModal.resourceTitles) && qrShareModal.resourceTitles.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 rounded-xl border border-slate-200 bg-white p-3 text-start"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-black uppercase tracking-wider text-slate-600 mb-1"
  }, t('share_collect.assignment_contents') || 'Assignment contents'), /*#__PURE__*/React.createElement("ul", {
    className: "text-xs text-slate-800 space-y-1"
  }, qrShareModal.resourceTitles.slice(0, 5).map((name, index) => /*#__PURE__*/React.createElement("li", {
    key: index,
    className: "break-words"
  }, index + 1, ". ", name))), qrShareModal.resourceTitles.length > 5 && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-1"
  }, "+", qrShareModal.resourceTitles.length - 5, " ", t('share_collect.more_resources') || 'more resources')), delivery && /*#__PURE__*/React.createElement("section", {
    "data-reading-delivery-summary": true,
    className: "mb-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-start",
    "aria-labelledby": "assignment-reading-summary-title"
  }, /*#__PURE__*/React.createElement("h3", {
    id: "assignment-reading-summary-title",
    className: "text-sm font-black text-indigo-950"
  }, deliveryText('share_collect.what_students_receive', 'What students receive')), delivery.contentsStatus && delivery.contentsStatus !== 'ready' && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "mt-1 text-xs text-amber-900"
  }, deliveryText(delivery.contentsStatus === 'unavailable' ? 'share_collect.contents_unavailable' : 'share_collect.contents_pending', delivery.contentsStatus === 'unavailable' ? 'The reading contents could not be downloaded. Reconnect and reopen the link.' : 'The reading contents are awaiting download. Included resources have not been verified.')), delivery.openingTitle && /*#__PURE__*/React.createElement("p", {
    className: "mt-1 break-words text-xs text-slate-800"
  }, /*#__PURE__*/React.createElement("strong", null, deliveryText('share_collect.opens_first', 'Opens first:')), " ", delivery.openingTitle), readingRows.length > 0 && /*#__PURE__*/React.createElement("details", {
    className: "mt-2",
    open: true
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer text-xs font-bold text-indigo-900"
  }, deliveryText('share_collect.readings_and_word_supports', 'Readings and saved word supports')), /*#__PURE__*/React.createElement("ul", {
    className: "mt-2 max-h-48 space-y-2 overflow-y-auto text-xs text-slate-800"
  }, readingRows.map((reading, index) => /*#__PURE__*/React.createElement("li", {
    key: reading.id || index,
    className: "rounded-lg border border-indigo-100 bg-white p-2 break-words"
  }, /*#__PURE__*/React.createElement("p", {
    className: "font-bold"
  }, reading.title), reading.bodyStatus === 'unavailable' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900",
    "data-reading-body-unavailable": true
  }, deliveryText('share_collect.reading_body_unavailable', 'This reading’s text could not be opened. Reopen the link or ask for a new copy.')), /*#__PURE__*/React.createElement("p", null, reading.form === 'original' ? deliveryText('share_collect.original_reading', 'Original reading') : reading.form === 'adapted' ? deliveryText('share_collect.adapted_companion', 'Adapted companion') : deliveryText('share_collect.reading_needs_review', 'Reading — check before sharing')), /*#__PURE__*/React.createElement("p", {
    className: ['unavailable', 'unverified'].includes(reading.originalStatus) ? 'font-semibold text-amber-900' : ''
  }, reading.originalStatus === 'included' ? reading.form === 'original' ? deliveryText('share_collect.original_included', 'Original text included.') : deliveryText('share_collect.matching_original_included', 'Matching original included.') : reading.originalStatus === 'captured' ? deliveryText('share_collect.original_captured_only', 'Original text is captured; a separate supported original is not included.') : reading.originalStatus === 'unavailable' ? deliveryText('share_collect.original_unavailable', 'Matching original unavailable in this link.') : deliveryText('share_collect.original_unverified', 'Original access could not be verified.')), /*#__PURE__*/React.createElement("p", null, Number.isInteger(reading.supportsCount) && reading.supportsCount >= 0 ? deliveryText('share_collect.saved_word_support_count', '{count} saved word supports.').replace('{count}', String(reading.supportsCount)) : deliveryText('share_collect.word_supports_unverified', 'Saved word supports could not be checked.')), ['partial', 'unavailable'].includes(reading.supportsStatus) && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.word_supports_partial', 'Some word supports are unavailable. Check the student view.')), reading.capabilities && /*#__PURE__*/React.createElement("div", {
    className: "mt-1 space-y-1",
    "data-reading-capabilities": true
  }, reading.form === 'adapted' && Number.isInteger(reading.capabilities.adaptedSupports?.activeCount) && /*#__PURE__*/React.createElement("p", null, deliveryText('share_collect.adapted_support_count', '{count} saved supports on the adapted text.').replace('{count}', String(reading.capabilities.adaptedSupports.activeCount))), reading.capabilities.adaptedSupports?.reason === 'stale-identity' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.adapted_supports_stale', 'The adapted text changed. Its saved supports need review.')), reading.capabilities.adaptedSupports?.reason === 'not-shown' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900",
    "data-adapted-help-hidden": true
  }, deliveryText('share_collect.adapted_supports_hidden', 'Word help on the adapted text is hidden, so students will not receive it. To include it, choose Show word help to students in the reader, then share again.')), reading.capabilities.adaptedSupports?.reason === 'validator-unavailable' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.adapted_supports_unverified', 'Saved supports on the adapted text could not be checked.')), reading.capabilities.adaptedSupports?.inclusion === 'partial' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.adapted_supports_partial', 'Some saved supports on the adapted text are unavailable.')), reading.capabilities.pictures?.reason === 'validator-unavailable' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.reading_pictures_unverified', 'Some support pictures could not be checked.')), Number.isInteger(reading.capabilities.pictures?.includedCount) && /*#__PURE__*/React.createElement("p", null, deliveryText('share_collect.reading_picture_count', '{count} support pictures included.').replace('{count}', String(reading.capabilities.pictures.includedCount))), reading.capabilities.pictures?.omittedCount > 0 && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.reading_pictures_omitted', '{count} support pictures were omitted because of format or size limits.').replace('{count}', String(reading.capabilities.pictures.omittedCount))), /*#__PURE__*/React.createElement("p", {
    "data-reading-audio-capability": true,
    className: reading.capabilities.referenceAudio?.inclusion === 'omitted' ? 'text-amber-900' : ''
  }, reading.capabilities.referenceAudio?.inclusion === 'included' ? deliveryText('share_collect.reading_audio_included_unchecked', 'Saved reading audio is included. Playback on the student device has not been checked.') : reading.capabilities.referenceAudio?.inclusion === 'omitted' ? deliveryText('share_collect.reading_audio_omitted', 'Saved reading audio is not included in this link.') : deliveryText('share_collect.reading_audio_unverified', 'Saved reading audio could not be checked.')), reading.capabilities.citations?.inclusion === 'included' && /*#__PURE__*/React.createElement("p", null, deliveryText('share_collect.reading_references_included', 'The reading’s saved references are included.'))), reading.incomplete === true && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.reading_reduced', 'This reading was reduced for this link. Check the student view.')))))), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs text-slate-600"
  }, deliveryText('share_collect.packet_summary_scope', 'This describes the saved link. Use Test as student to check the reading experience.'))), /*#__PURE__*/React.createElement("div", {
    className: "mb-3 rounded-xl bg-violet-100 border border-violet-200 px-3 py-2 text-start"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-black text-violet-950"
  }, t('share_collect.students_scan_to_open_the_assignment') || 'Students scan to open the assignment on their own time.'), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-violet-800 mt-0.5"
  }, t('share_collect.this_qr_does_not_join_your') || 'This QR does not join your class, show a session code, or connect to live pacing.')), qrShareModal.type === 'assignment-pack-hosted' && qrShareModal.sharedActivity && /*#__PURE__*/React.createElement("details", {
    className: "mb-3 rounded-xl border border-sky-200 bg-sky-50 p-3 text-start"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer text-xs font-black text-sky-900"
  }, t('share_collect.manage_shared') || 'Manage shared', " ", qrShareModal.sharedActivity.type === 'rating' ? _alloS2T("share_surfaces.ui.class_rating", "class rating") : qrShareModal.sharedActivity.type === 'survey' ? 'survey' : qrShareModal.sharedActivity.type === 'poll' ? _alloS2T("share_surfaces.ui.class_poll", "class poll") : qrShareModal.sharedActivity.type === 'discussion' ? _alloS2T("share_surfaces.ui.class_discussion", "class discussion") : qrShareModal.sharedActivity.type === 'exit-ticket' ? _alloS2T("share_surfaces.ui.exit_ticket", "exit ticket") : qrShareModal.sharedActivity.type === 'question_board' ? _alloS2T("share_surfaces.ui.question_board", "question board") : qrShareModal.sharedActivity.type === 'availability' ? _alloS2T("share_surfaces.ui.availability_poll", "availability poll") : qrShareModal.sharedActivity.type === 'signup' ? 'sign-up sheet' : 'class Word Cloud'), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs leading-relaxed text-sky-800"
  }, qrShareModal.sharedActivity.type === 'rating' ? _alloS2T("share_surfaces.ui.students_rate_on_their_own_time", "Students rate on their own time. Only the anonymous distribution appears after the participation threshold.") : qrShareModal.sharedActivity.type === 'poll' ? _alloS2T("share_surfaces.ui.students_vote_on_their_own_time", "Students vote on their own time. Results update as learners submit responses.") : qrShareModal.sharedActivity.type === 'exit-ticket' ? _alloS2T("share_surfaces.ui.students_complete_the_exit_ticket_on", "Students complete the exit ticket on their own time. Open this section later from Recent homework links to review responses.") : qrShareModal.sharedActivity.type === 'availability' || qrShareModal.sharedActivity.type === 'signup' ? _alloS2T("share_surfaces.ui.participants_choose_options_on_their_own", "Participants choose options on their own time. Open this section later from Recent homework links to review selections.") : _alloS2T("share_surfaces.ui.students_contribute_on_their_own_time", "Students contribute on their own time. Open this section later from Recent homework links to approve or hide entries.")), /*#__PURE__*/React.createElement("div", {
    className: "mt-3"
  }, qrShareMailbox ? /*#__PURE__*/React.createElement(SharedAssignmentActivityPanel, {
    mode: "teacher",
    activity: qrShareModal.sharedActivity,
    mailbox: qrShareMailbox,
    admin: qrShareMailbox.admin,
    addToast: addToast
  }) : /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "text-xs text-slate-700"
  }, deliveryText('share_collect.reconnect_original_mailbox', 'Reconnect the Class Mailbox used for this assignment to view or manage its activity.')))), /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "text-xs text-slate-600 mb-3"
  }, qrShareModal.noQr ? deliveryText('share_collect.link_ready', 'Homework link ready') : qrShareSvg ? t('share_collect.ready_to_scan') || 'Ready to scan' : qrShareError ? t('share_collect.qr_unavailable_use_link') || 'QR unavailable - use the link below' : t('share_collect.validating_qr_code') || 'Validating QR code...', " \xB7 ", (t('share_collect.expires_on') || 'Expires {date}.').replace('{date}', qrShareModal.expiresAt ? new Date(qrShareModal.expiresAt).toLocaleDateString() : t('share_collect.expires_default_window') || '14 days after creation')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-homework-link-action": "copy",
    "data-help-key": "homework_qr_copy_link",
    onClick: () => {
      if (typeof copyToClipboard === 'function') copyToClipboard(qrShareModal.url);
      setCopiedHomeworkLink(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedHomeworkLink(false), 2200);
    },
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold rounded-lg p-2 break-all border ${qrFocusBtn} ${copiedHomeworkLink ? 'text-emerald-950 bg-emerald-100 border-emerald-400' : 'text-violet-900 hover:text-violet-950 bg-violet-100 border-violet-300 hover:border-violet-500'}`
  }, copiedHomeworkLink ? deliveryText('share_collect.link_copied_button', 'Link copied!') : qrShareModal.type === 'assignment-pack-hosted' ? deliveryText('share_collect.copy_hosted_link', 'Copy hosted homework link') : qrShareModal.type === 'assignment-pack' ? deliveryText('share_collect.copy_self_contained_link', 'Copy self-contained link') : deliveryText('share_collect.copy_homework_link', 'Copy homework link'), " ", /*#__PURE__*/React.createElement(Copy, {
    size: 12,
    "aria-hidden": "true"
  })), copiedHomeworkLink && /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "sr-only"
  }, deliveryText('share_collect.link_copied_announce', 'Homework link copied to clipboard.')), /*#__PURE__*/React.createElement("input", {
    "data-help-key": "homework_qr_link_input",
    "aria-label": t('share_collect.link_aria') || 'Selectable homework link',
    readOnly: true,
    value: qrShareModal.url || '',
    onFocus: event => event.target.select(),
    className: "mt-2 min-h-11 w-full rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-violet-600"
  }), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 grid grid-cols-2 gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-homework-link-action": "test",
    "data-help-key": "homework_qr_test_student",
    onClick: testHomeworkAsStudent,
    className: `flex min-h-11 items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-2 text-xs font-bold text-emerald-900 hover:border-emerald-500 ${qrFocusBtn}`
  }, t('share_collect.test_as_student') || 'Test as student', " ", /*#__PURE__*/React.createElement(ExternalLink, {
    size: 12,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-homework-link-action": "print",
    "data-help-key": "homework_qr_print",
    onClick: () => printQrSheet(qrShareSvg, 'AlloFlow homework assignment', qrShareModal.title, `${deliveryText('share_collect.print_sheet_resources', 'Teacher-prepared resources')} · ${qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.personal_ai_optional', 'Personal AI optional') : deliveryText('share_collect.student_ai_off', 'Student AI off')} · ${deliveryText('share_collect.no_live_session', 'No live session')}`),
    disabled: !qrShareSvg,
    className: `flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white p-2 text-xs font-bold text-slate-800 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-50 ${qrFocusBtn}`
  }, t('share_collect.print_qr') || 'Print QR', " ", /*#__PURE__*/React.createElement(Printer, {
    size: 12,
    "aria-hidden": "true"
  }))), qrShareModal.type !== 'assignment-pack' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "homework_qr_revoke",
    onClick: revokeHomeworkAssignment,
    className: `w-full min-h-11 mt-2 flex items-center justify-center gap-2 text-xs font-bold text-red-800 bg-red-50 border border-red-300 hover:border-red-500 rounded-lg p-2 ${qrFocusBtn}`
  }, t('share_collect.revoke_homework_link') || 'Revoke homework link', " ", /*#__PURE__*/React.createElement(Trash2, {
    size: 12,
    "aria-hidden": "true"
  })), qrShareModal.type === 'assignment-pack' && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-amber-800 mt-2"
  }, t('share_collect.self_contained_links_cannot_be_remotely') || 'Self-contained links cannot be remotely revoked; their built-in expiration still applies.'), (qrShareModal.type === 'assignment' || qrShareModal.type === 'assignment-pack') && (() => {
    const buildConversionOptions = isHosted => {
      const opts = isHosted ? {
        includeSharedActivity: Boolean(qrShareModal.sharedActivity),
        aiPolicy: qrShareModal.aiPolicy === 'student-byok' ? 'student-byok' : 'off'
      } : {
        aiPolicy: qrShareModal.aiPolicy === 'student-byok' ? 'student-byok' : 'off'
      };
      ['dueAt', 'assessmentMode', 'classId', 'assignmentId'].forEach(k => {
        if (qrShareModal[k] != null && qrShareModal[k] !== '') opts[k] = qrShareModal[k];
      });
      if (qrShareModal.researchMeta != null) opts.researchMeta = qrShareModal.researchMeta;
      if (qrShareModal.sharedActivity != null) opts.sharedActivity = qrShareModal.sharedActivity;
      return opts;
    };
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
      className: "mt-2 text-xs text-slate-600"
    }, canConvertSelection ? deliveryText('share_collect.convert_saved_selection', 'Another link type uses the current saved versions of these resources and keeps this link’s student AI setting.') : deliveryText('share_collect.reselect_for_conversion', 'To create another link type, select the resources again in History. This saved link does not have a reusable selection.')), qrShareModal.type === 'assignment' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-help-key": "homework_qr_convert_self_contained",
      onClick: () => {
        if (canConvertSelection) createSelfContainedHomeworkLink(conversionIds.slice(), buildConversionOptions(false));
      },
      disabled: !canConvertSelection,
      className: `w-full min-h-11 mt-2 flex items-center justify-center gap-2 text-xs font-bold text-emerald-800 hover:text-emerald-900 bg-emerald-50 border border-emerald-300 hover:border-emerald-400 rounded-lg p-2 disabled:opacity-60 disabled:cursor-not-allowed ${qrFocusBtn}`
    }, t('share_collect.make_self_contained_version_no_accounts') || 'Make self-contained version (no accounts needed)', " ", /*#__PURE__*/React.createElement(Share2, {
      size: 12,
      "aria-hidden": "true"
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-help-key": "homework_qr_host_mailbox",
      onClick: () => {
        if (canConvertSelection) hostPackOnMailbox(conversionIds.slice(), buildConversionOptions(true));
      },
      disabled: mbBusy || !canConvertSelection,
      className: `w-full min-h-11 mt-2 flex items-center justify-center gap-2 text-xs font-bold text-indigo-800 hover:text-indigo-900 bg-indigo-50 border border-indigo-300 hover:border-indigo-400 rounded-lg p-2 disabled:opacity-60 ${qrFocusBtn}`
    }, mbBusy ? deliveryText('share_collect.uploading_to_mailbox', 'Uploading to your mailbox…') : deliveryText('share_collect.host_on_mailbox', 'Host on Class Mailbox (small QR, images OK)'), " ", /*#__PURE__*/React.createElement(Share2, {
      size: 12,
      "aria-hidden": "true"
    })));
  })(), qrShareModal.type === 'assignment-pack-hosted' ? /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-3"
  }, t('share_collect.the_activity_images_included_is_stored') || 'The activity (images included) is stored in YOUR Google Drive via your Class Mailbox — students need no account, and', " ", qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.may_connect_own_ai', 'may connect their own AI provider for that tab') : deliveryText('share_collect.ai_stays_off', 'AI stays off'), ". ", deliveryText('share_collect.delete_from_drive_folder', 'Delete it any time from the "AlloFlow Class Mailbox" Drive folder.')) : qrShareModal.type === 'assignment-pack' ? /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-3"
  }, t('share_collect.the_whole_activity_travels_inside_the') || 'The whole activity travels inside the link — students need no account, nothing is stored online, and', " ", qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.they_may_connect_own_ai', 'they may connect their own AI provider for that tab') : deliveryText('share_collect.ai_stays_off', 'AI stays off'), ".", typeof qrShareModal.sizeChars === 'number' ? ' ' + deliveryText('share_collect.link_size_kb', 'Link size about {kb} KB.').replace('{kb}', String(Math.max(1, Math.round(qrShareModal.sizeChars / 1024)))) + (qrShareModal.sizeChars > 8000 ? ' ' + deliveryText('share_collect.long_link_warning', 'Very long links can be cut off by some apps. Google Classroom and email handle them well.') : '') : '') : /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-3"
  }, qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.students_open_personal_ai', 'Students open teacher-prepared resources and may connect their own AI provider for that tab.') : deliveryText('share_collect.students_open_ai_off', 'Students open teacher-prepared resources with AI generation off.')));
}
// Extracted from AlloFlowANTI.txt (class-mailbox-setup).
function ClassMailboxSetupView(props) {
  const _alloS2T = makeSessionText(props.t);
  const {
    pendingMailboxShare,
    cancelPendingMailboxShare,
    closeMailboxSetup,
    ClipboardList,
    Copy,
    ExternalLink,
    Eye,
    EyeOff,
    FolderDown,
    Maximize,
    Printer,
    Sparkles,
    X,
    addDirectionsToPack,
    alloPersistMailboxConfig,
    closeAllMailboxSessions,
    connectMailbox,
    copyMailboxScriptSource,
    copyToClipboard,
    deriveDirectionsDraft,
    directionsDeriving,
    exportMailboxConfig,
    handleRemoveLiveStudent,
    importMailboxConfig,
    mailboxScriptState,
    mbAdminInput,
    mbBusy,
    mbConfig,
    mbDirectionsDraft,
    mbHwEvidence,
    mbLive,
    mbMode,
    mbNow,
    mbQrSvg,
    mbQrError = false,
    mbResumable,
    mbRoster,
    mbShowAdmin,
    mbStatus,
    mbUrlInput,
    openStudentQrPreview,
    printQrSheet,
    requestEndLiveSession,
    resumeMailboxLiveSession,
    retryMailboxScriptSource,
    rotateMailboxAdmin,
    sendPackHome,
    setMbAdminInput,
    setMbConfig,
    setMbDirectionsDraft,
    setMbMode,
    setMbPanelOpen,
    setMbResumable,
    setMbShowAdmin,
    setMbStatus,
    setMbUrlInput,
    setShowDirectionsComposer,
    setShowSessionModal,
    shareFullPackToMailbox,
    startMailboxLiveSession,
    t
  } = props;
  const tx = _alloS2T;
  const currentMailboxVersion = props.mailboxScriptVersion || 37;
  const rememberControl = /*#__PURE__*/React.createElement("label", {
    className: "mb-3 flex min-h-11 cursor-pointer items-center gap-2 text-start text-xs font-semibold text-slate-700"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: !!props.mbRemember,
    disabled: mbBusy,
    onChange: event => props.setMbRemember?.(event.target.checked)
  }), tx('mailbox.remember_private_device', 'Remember the address and teacher token on this private device. Leave off on shared computers.'));
  const scriptEditorStep = () => {
    const template = tx('mailbox.open_script_editor', 'Open {link} using the same Google account.');
    const parts = template.split('{link}');
    const [before, after] = parts.length === 2 ? parts : ['Open ', ' using the same Google account.'];
    return /*#__PURE__*/React.createElement(React.Fragment, null, before, /*#__PURE__*/React.createElement("a", {
      href: "https://script.new",
      dir: "ltr",
      target: "_blank",
      rel: "noopener noreferrer",
      className: "font-mono font-bold text-indigo-700 underline underline-offset-2"
    }, "script.new"), after);
  };
  const ownerManifest = "{\n  \"timeZone\": \"America/New_York\",\n  \"dependencies\": {\n    \"enabledAdvancedServices\": [\n      { \"userSymbol\": \"Drive\", \"version\": \"v3\", \"serviceId\": \"drive\" }\n    ]\n  },\n  \"exceptionLogging\": \"STACKDRIVER\",\n  \"runtimeVersion\": \"V8\",\n  \"webapp\": {\n    \"access\": \"ANYONE_ANONYMOUS\",\n    \"executeAs\": \"USER_DEPLOYING\"\n  },\n  \"oauthScopes\": [\n    \"https://www.googleapis.com/auth/userinfo.email\",\n    \"https://www.googleapis.com/auth/drive.file\",\n    \"https://www.googleapis.com/auth/script.external_request\"\n  ]\n}";
  const liteManifest = "{\n  \"timeZone\": \"America/New_York\",\n  \"dependencies\": {},\n  \"exceptionLogging\": \"STACKDRIVER\",\n  \"runtimeVersion\": \"V8\",\n  \"webapp\": {\n    \"access\": \"ANYONE_ANONYMOUS\",\n    \"executeAs\": \"USER_DEPLOYING\"\n  },\n  \"oauthScopes\": []\n}";
  const closeSetup = typeof closeMailboxSetup === 'function' ? closeMailboxSetup : () => setMbPanelOpen(false);
  const connectionButtonRef = React.useRef(null);
  const closeButtonRef = React.useRef(null);
  const restoreFocusAfterCancelRef = React.useRef(false);
  const [confirmRotateToken, setConfirmRotateToken] = React.useState(false);
  const [confirmForgetMailbox, setConfirmForgetMailbox] = React.useState(false);
  // The prefix is a UI hint that survives existing config export and restore.
  // Authorization and accepted operations are always enforced by the script.
  const [liteSetup, setLiteSetup] = React.useState(true);
  const lite = mbConfig ? String(mbConfig.admin || '').startsWith('lite1_') : liteSetup && !pendingMailboxShare;
  const copyLite = async () => {
    try {
      const typed = String(mbAdminInput || '').trim();
      if (!mbConfig && typed && !/^lite1_[A-Za-z0-9_-]{18,90}$/.test(typed)) {
        setMbStatus(tx('mailbox.lite_token_invalid', 'Use your private lite1_ token or clear the token field to create one for a new project.'));
        return;
      }
      const key = mbConfig || typed ? typed : 'lite1_' + Array.from(window.crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
      const marker = "var PRECONFIGURED_ADMIN_TOKEN = '';";
      if (!mailboxLiteSource.includes(marker)) throw Error('Missing token placeholder');
      // Existing deployments already have an admin property. Never copy a
      // credential into an update or reset the current token during rotation.
      const script = mbConfig ? mailboxLiteSource : mailboxLiteSource.replace(marker, "var PRECONFIGURED_ADMIN_TOKEN = '" + key + "';");
      if (typeof window.alloCopyText === 'function') {
        if (!(await window.alloCopyText(script))) throw Error('Copy failed');
      } else await navigator.clipboard.writeText(script);
      if (mbConfig) {
        setMbStatus(tx('mailbox.lite_updated', 'Update copied. Replace Code.gs in the same Lite project, save and deploy a new version of the existing web app.'));
        return;
      }
      setMbAdminInput(key);
      setMbStatus(tx('mailbox.lite_copied', 'Lite script copied. Keep this tab open and paste only into your private project.'));
    } catch (_) {
      setMbStatus(tx('mailbox.lite_copy_failed', 'Could not copy Mailbox Lite. Check clipboard permission and try again.'));
    }
  };
  const [copiedState, setCopiedState] = React.useState({
    kind: '',
    message: ''
  });
  const copiedTimerRef = React.useRef(null);
  const mbFocusBtn = 'transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2';
  React.useEffect(() => () => {
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
  }, []);
  const copyWithFeedback = (value, kind, message) => {
    if (typeof copyToClipboard === 'function') copyToClipboard(value);
    setCopiedState({
      kind,
      message
    });
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = setTimeout(() => setCopiedState({
      kind: '',
      message: ''
    }), 2200);
  };
  React.useEffect(() => {
    _ensureShareSessionA11yCss();
  }, []);
  React.useEffect(() => {
    if (restoreFocusAfterCancelRef.current && !pendingMailboxShare) {
      restoreFocusAfterCancelRef.current = false;
      const button = connectionButtonRef.current;
      (button && !button.disabled ? button : closeButtonRef.current)?.focus();
    }
  }, [pendingMailboxShare]);
  const cancelWaitingShare = () => {
    restoreFocusAfterCancelRef.current = true;
    cancelPendingMailboxShare?.();
  };
  const connectAction = pendingMailboxShare ? tx('mailbox.connect_and_share', 'Connect and share') : tx('mailbox.connect_self_test', 'Connect & self-test');
  const connectLabel = mbBusy ? pendingMailboxShare ? tx('mailbox.connecting_pending', 'Connecting…') : tx('mailbox.testing_connection', 'Testing…') : connectAction;
  return /*#__PURE__*/React.createElement("div", {
    "data-share-session-surface": "true",
    "data-help-key": "class_mailbox_setup_panel",
    className: "bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full relative text-start max-h-[90vh] overflow-y-auto",
    onClick: e => e.stopPropagation(),
    onKeyDown: event => {
      if (event.key === 'Escape' && (confirmRotateToken || confirmForgetMailbox)) {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        setConfirmRotateToken(false);
        setConfirmForgetMailbox(false);
      }
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-share-close": true,
    ref: closeButtonRef,
    onClick: closeSetup,
    className: `absolute top-3 end-3 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-600 hover:bg-slate-100 ${mbFocusBtn}`,
    "aria-label": t('common.close') || 'Close'
  }, /*#__PURE__*/React.createElement(X, {
    size: 20,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("h2", {
    "data-mailbox-title": true,
    className: "pe-12 text-xl font-black text-slate-900 mb-1"
  }, t('mailbox.live_class_without_accounts') || 'Live class without accounts', " ", /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 rounded px-1.5 py-0.5 align-middle"
  }, tx('mailbox.beta_badge', 'beta'))), !mbConfig && !pendingMailboxShare && /*#__PURE__*/React.createElement("fieldset", {
    "data-help-key": "class_mailbox_mode_choice",
    className: "my-3"
  }, /*#__PURE__*/React.createElement("legend", {
    className: "font-bold text-sm text-slate-800"
  }, tx('mailbox.choose_type', 'Choose a mailbox')), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-2 mt-2"
  }, [true, false].map(isLite => /*#__PURE__*/React.createElement("button", {
    key: String(isLite),
    type: "button",
    "data-help-key": "class_mailbox_mode_choice",
    "aria-pressed": lite === isLite,
    disabled: mbBusy,
    className: mbFocusBtn + ' p-3 rounded-xl text-start text-xs border ' + (lite === isLite ? 'border-indigo-600 bg-indigo-50 text-indigo-950' : 'border-slate-300 bg-white text-slate-700'),
    onClick: () => {
      if (lite === isLite) return;
      setLiteSetup(isLite);
      props.setMbRemember?.(false);
      setMbShowAdmin(false);
      setMbAdminInput('');
      setMbUrlInput('');
      setMbStatus('');
    }
  }, /*#__PURE__*/React.createElement("b", {
    className: "block text-sm"
  }, isLite ? tx('mailbox.lite_option', 'Mailbox Lite (pilot)') : tx('mailbox.full_option', 'Full mailbox')), isLite ? tx('mailbox.lite_for_class', 'Teach live or collect work in class. Keep this tab open and save results locally.') : tx('mailbox.full_for_later', 'Host assignments, collect work later and keep submissions in your Drive.'))))), lite ? /*#__PURE__*/React.createElement("div", {
    className: "mb-3 text-sm text-indigo-950 space-y-2"
  }, /*#__PURE__*/React.createElement("p", null, tx('mailbox.lite_privacy', 'Mailbox Lite encrypts live messages, lesson content, roster names and quiz receipts on your devices. Google Apps Script can still see session IDs, timing, field names and some activity controls. No Drive backups or hosted homework.')), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("b", null, tx('mailbox.lite_secret', 'Keep the QR and link private.')), " ", tx('mailbox.lite_resume_help', 'They contain the class key. Use the original teacher browser to resume. Saving your mailbox connection does not save the class key.')), mbConfig && !mbLive && /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer font-bold"
  }, tx('mailbox.lite_update_title', 'Update an existing Lite deployment')), /*#__PURE__*/React.createElement("p", null, tx('mailbox.lite_update_steps', 'End any active classes. Replace Code.gs in the same Lite project, save, then choose Deploy → Manage deployments → Edit → New version → Deploy.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: mbFocusBtn + ' min-h-11 font-bold underline',
    onClick: copyLite
  }, tx('mailbox.lite_copy_update', 'Copy encrypted Lite update')))) : /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mb-3"
  }, t('mailbox.runs_from_a_google_apps_script') || 'Runs from a Google Apps Script project that you create and control. Students use codenames and scan a QR without signing into Google. Live state is temporary; hosted homework and completed mailbox submissions are saved in your private Drive folder.'), pendingMailboxShare && /*#__PURE__*/React.createElement("section", {
    "data-pending-mailbox-share": true,
    "aria-labelledby": "mailbox-pending-share-title",
    className: "mb-4 rounded-xl border-2 border-indigo-300 bg-indigo-50 p-3 text-start"
  }, /*#__PURE__*/React.createElement("h3", {
    id: "mailbox-pending-share-title",
    className: "text-sm font-black text-indigo-950"
  }, tx('mailbox.waiting_to_share', 'Waiting to share')), /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    className: "mt-1 break-words text-sm font-bold text-slate-900"
  }, pendingMailboxShare.title), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-slate-700"
  }, tx('mailbox.pending_resource_count', 'Resources: {count}').replace('{count}', String(pendingMailboxShare.resourceCount ?? 0)), " \xB7 ", pendingMailboxShare.aiPolicy === 'student-byok' ? tx('share_collect.personal_ai_optional', 'Personal AI optional') : tx('share_collect.student_ai_off', 'Student AI off')), pendingMailboxShare.sharedActivityTitle && /*#__PURE__*/React.createElement("p", {
    className: "mt-1 break-words text-xs text-slate-700"
  }, tx('mailbox.pending_shared_activity', 'Shared activity:'), " ", pendingMailboxShare.sharedActivityTitle), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs leading-relaxed text-indigo-950"
  }, tx('mailbox.pending_share_explanation', 'Connect to upload this prepared assignment. Closing setup cancels the pending share.')), mbConfig && Number(mbConfig.v || 0) < pendingMailboxShare.requiredMailboxVersion && /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs font-semibold text-amber-900"
  }, tx('mailbox.pending_needs_update', 'Update the mailbox script to v{version} or newer before sharing.').replace('{version}', String(pendingMailboxShare.requiredMailboxVersion))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: cancelWaitingShare,
    className: `mt-3 min-h-11 w-full rounded-lg border border-indigo-300 bg-white px-3 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100 ${mbFocusBtn}`
  }, tx('mailbox.cancel_pending_share', 'Cancel pending share')), mbConfig && /*#__PURE__*/React.createElement("button", {
    type: "button",
    ref: connectionButtonRef,
    onClick: connectMailbox,
    disabled: mbBusy,
    className: `mt-2 min-h-11 w-full rounded-lg bg-indigo-600 p-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60 ${mbFocusBtn}`
  }, connectLabel)), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2 mb-4"
  }, !lite && /*#__PURE__*/React.createElement(React.Fragment, null, "              ", /*#__PURE__*/React.createElement("details", {
    className: "rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer font-black"
  }, t('mailbox.why_might_google_say_unverified_app') || 'Why might Google say “unverified app” or “unsafe”?'), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 space-y-2 leading-relaxed"
  }, /*#__PURE__*/React.createElement("p", null, t('mailbox.google_can_show_this_warning_because') || 'Google can show this warning because a script you create for yourself is an unpublished OAuth app, not because Google has identified this mailbox as malware. The warning is still meaningful: continue only when', " ", /*#__PURE__*/React.createElement("b", null, t('mailbox.you_created_this_apps_script_project') || 'you created this Apps Script project'), t('mailbox.pasted_code_from_the_alloflow_copy') || ', pasted code from the AlloFlow copy shown here, and recognize the Google account and project name. Cancel if the prompt is unexpected or belongs to someone else.'), /*#__PURE__*/React.createElement("p", null, t('mailbox.the_script_requests_google_drive_access') || 'The script requests Google Drive access to create the private “AlloFlow Class Mailbox” folder for hosted activities, admin-token recovery, and student submissions. You can review the code before authorizing and revoke access later from your Google Account connections.'), /*#__PURE__*/React.createElement("a", {
    href: "https://developers.google.com/apps-script/guides/services/authorization",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "font-bold text-amber-900 underline underline-offset-2"
  }, t('mailbox.google_s_apps_script_authorization_explanation') || 'Google’s Apps Script authorization explanation')))), /*#__PURE__*/React.createElement("details", {
    className: "rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-950"
  }, /*#__PURE__*/React.createElement("summary", {
    "data-help-key": "class_mailbox_privacy_checklist",
    className: "cursor-pointer font-black"
  }, t('mailbox.k_12_privacy_ferpa_checklist_is') || 'K–12 privacy / FERPA checklist: is this appropriate for my class?'), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 space-y-2 leading-relaxed"
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("b", null, t('mailbox.a_google_account_alone_does_not') || 'A Google account alone does not make a workflow FERPA-compliant.'), " ", t('mailbox.use_a_school_managed_google_workspace') || 'Use a school-managed Google Workspace for Education account when available, confirm that Apps Script and this workflow are approved by your school or district, and follow local consent, records, security, and retention policies. If your administrator blocks “Anyone” web apps, ask IT rather than bypassing that control with a personal account.'), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ms-4 space-y-1"
  }, /*#__PURE__*/React.createElement("li", null, t('mailbox.use_student_codenames_do_not_ask') || 'Use student codenames; do not ask students to enter names, emails, disability information, or other unnecessary identifiers.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.treat_each_qr_link_as_a') || 'Treat each QR/link as a classroom invitation: anyone who receives it can attempt to join or submit until it expires.'), /*#__PURE__*/React.createElement("li", null, lite ? tx('mailbox.lite_admin', 'Keep the admin token private and rotate it if exposed. End sessions after class.') : t('mailbox.keep_the_admin_token_private_rotate') || 'Keep the admin token private, rotate it if exposed, and delete submission/homework files from Drive according to district retention rules.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.use_only_for_students_and_purposes') || 'Use only for students and purposes approved by your school. This checklist is practical guidance, not a legal determination.')), /*#__PURE__*/React.createElement("a", {
    href: "https://studentprivacy.ed.gov/frequently-asked-questions",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "font-bold text-indigo-900 underline underline-offset-2"
  }, t('mailbox.u_s_department_of_education_student') || 'U.S. Department of Education student-privacy FAQ'))), /*#__PURE__*/React.createElement("details", {
    className: "rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer font-black"
  }, t('mailbox.what_is_stored_where_and_for') || 'What is stored, where, and for how long?'), /*#__PURE__*/React.createElement("ul", {
    className: "mt-2 list-disc ms-4 space-y-1 leading-relaxed"
  }, /*#__PURE__*/React.createElement("li", null, t('mailbox.live_messages_and_class_state_bounded') || 'Live messages and class state: bounded Apps Script cache, normally expiring within 45 minutes to 6 hours and eligible for earlier eviction.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.session_recovery_marker_and_random_secret') || 'Session recovery marker and random secret: Script Properties for at most 6 hours.'), !lite && /*#__PURE__*/React.createElement(React.Fragment, null, "                  ", /*#__PURE__*/React.createElement("li", null, t('mailbox.hosted_homework_and_completed_mailbox_submission') || 'Hosted homework and completed mailbox submissions: ordinary files in your private “AlloFlow Class Mailbox” Drive folder until you delete them.'), /*#__PURE__*/React.createElement("li", null, tx('mailbox.private_note_opt_in', 'A teacher token copy is optional. Only the script owner can create one by running saveMailboxRecoveryNote in the editor. Replace it after rotating the token.'))), /*#__PURE__*/React.createElement("li", null, t('mailbox.no_mailbox_content_is_stored_on') || 'No mailbox content is stored on an AlloFlow-operated server.'))), !lite && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("details", {
    className: "rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer font-black"
  }, t('mailbox.how_do_student_saving_and_submissions') || 'How do student saving and submissions work in each mode?'), /*#__PURE__*/React.createElement("ul", {
    className: "mt-2 list-disc ms-4 space-y-1 leading-relaxed"
  }, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, t('mailbox.mailbox_live_session_or_mailbox_hosted') || 'Mailbox live session or mailbox-hosted homework:'), " ", t('mailbox.save_submit_uploads_json') || 'Save & Submit uploads the complete student-work JSON automatically to your private Drive mailbox folder. If delivery fails, the student receives a backup download instead.'), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, t('mailbox.standard_firebase_live_session') || 'Standard Firebase live session:'), " ", t('mailbox.live_quiz_answer_content_travels_peer') || 'live quiz answer content travels peer-to-peer to the teacher. If that connection is unavailable, only a content-free submission receipt syncs and the answer remains unscored. Progress signals and supported activity metadata sync during the session; the complete portfolio is not retained as a permanent Firebase record.'), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, t('mailbox.self_contained_non_live_homework') || 'Self-contained/non-live homework:'), " ", t('mailbox.work_stays_on_the_student_device') || 'work stays on the student device until they download the submission file and send it through your approved LMS, email, or other school workflow.'), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, t('mailbox.teacher_review') || 'Teacher review:'), " ", tx('mailbox.review_submissions', 'In AlloFlow’s Submission Inbox, select “Get submissions from Class Mailbox” or import files from the “AlloFlow Class Mailbox” folder in Drive. Then review and grade the work.')))))), !mbConfig && /*#__PURE__*/React.createElement("div", null, lite ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("ol", {
    className: "list-decimal ms-5 space-y-3 mb-3 text-sm text-slate-800"
  }, /*#__PURE__*/React.createElement("li", null, tx('mailbox.lite_account', 'Use a district-approved school account.'), " ", /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "class_mailbox_copy_script",
    className: mbFocusBtn + ' font-bold underline text-indigo-700 min-h-11',
    onClick: copyLite
  }, tx('mailbox.lite_copy_script', 'Copy private Lite script')), /*#__PURE__*/React.createElement("br", null), tx('mailbox.lite_copy_warning', 'The copy contains your key. Keep it private and leave this tab open.')), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    className: "font-bold text-indigo-700 underline",
    href: "https://script.new",
    target: "_blank",
    rel: "noopener noreferrer"
  }, tx('mailbox.lite_project', 'Open a new Apps Script project')), ". ", tx('mailbox.lite_save', 'Replace the starter code, review it, name it Mailbox Lite and save. Keep your full mailbox separate.')), /*#__PURE__*/React.createElement("li", null, tx('mailbox.lite_deploy', 'Choose Deploy → New deployment → Web app. Execute as Me. Choose Anyone only if approved by IT. If unavailable, stop and contact IT. Lite needs no Drive, email or external request permissions. Stop if Google requests them or warns that the app is unverified.')), /*#__PURE__*/React.createElement("li", null, tx('mailbox.lite_connect', 'Paste the web app URL ending in /exec below and connect. Your admin token is filled in when you copy the script.'), " ", tx('mailbox.lite_workspace_url_note', 'Both standard (/macros/s/…/exec) and Google Workspace (/a/macros/your-domain/s/…/exec) URLs work.'))), /*#__PURE__*/React.createElement("details", {
    className: "mb-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-700",
    "data-mailbox-lite-manifest": "true"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer font-bold text-slate-800"
  }, tx('mailbox.lite_it_manifest_summary', 'Optional for school IT: pin zero OAuth scopes (appsscript.json)')), /*#__PURE__*/React.createElement("ul", {
    className: "mt-2 list-disc ms-4 space-y-1.5 leading-relaxed"
  }, /*#__PURE__*/React.createElement("li", null, tx('mailbox.lite_it_manifest_steps', 'In Project Settings, enable Show appsscript.json manifest file. Replace that file with this zero-scope manifest ("oauthScopes": []) and save:'), " ", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => copyWithFeedback(liteManifest, 'liteManifest', tx('mailbox.lite_manifest_copied', 'Zero-scope Lite manifest copied to clipboard.')),
    className: `font-bold text-indigo-700 underline underline-offset-2 ${mbFocusBtn}`
  }, tx('mailbox.copy_lite_manifest', 'copy zero-scope manifest'))), /*#__PURE__*/React.createElement("li", null, tx('mailbox.lite_it_scope_guarantee', 'Mailbox Lite uses only Apps Script CacheService, PropertiesService, LockService, ContentService and Utilities — never DriveApp, Session, GmailApp, FormApp or UrlFetchApp.'))))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-700 mb-2 font-bold"
  }, t('mailbox.one_time_setup_about_3_5') || 'One-time setup (about 3–5 minutes):'), /*#__PURE__*/React.createElement("ol", {
    className: "text-xs text-slate-600 list-decimal ms-4 space-y-1.5 mb-3"
  }, /*#__PURE__*/React.createElement("li", null, t('mailbox.sign_into_the') || 'Sign into the', " ", /*#__PURE__*/React.createElement("b", null, t('mailbox.school_managed_google_account') || 'school-managed Google account'), " ", t('mailbox.that_should_own_the_mailbox_and') || 'that should own the mailbox and confirm this use is allowed by your school or district.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.copy_and_review_the_mailbox_script') || 'Copy and review the mailbox script:', " ", /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "class_mailbox_copy_script",
    onClick: copyMailboxScriptSource,
    disabled: mailboxScriptState.status !== 'ready',
    "aria-busy": mailboxScriptState.status === 'loading',
    className: "font-bold text-indigo-700 underline underline-offset-2 disabled:cursor-wait disabled:text-slate-500"
  }, mailboxScriptState.status === 'loading' ? _alloS2T("share_surfaces.ui.preparing_script_code", "preparing script code…") : mailboxScriptState.status === 'error' ? _alloS2T("share_surfaces.ui.script_unavailable", "script unavailable") : _alloS2T("share_surfaces.ui.copy_script_code", "copy script code")), mailboxScriptState.status === 'error' && /*#__PURE__*/React.createElement(React.Fragment, null, " (", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: retryMailboxScriptSource,
    className: "font-bold text-indigo-700 underline underline-offset-2"
  }, t('mailbox.retry_loading') || 'retry loading'), ")"), " ", t('mailbox.or') || '(or', " ", /*#__PURE__*/React.createElement("a", {
    href: "https://alloflow-cdn.pages.dev/apps_script/session_mailbox/Code.gs",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "font-bold text-indigo-700 underline underline-offset-2"
  }, t('mailbox.view_the_same_source_online') || 'view the same source online'), "). ", tx('mailbox.auto_token_note', 'A private admin token is automatically baked into the copied script and pre-filled below.')), /*#__PURE__*/React.createElement("li", null, scriptEditorStep(), " ", tx('mailbox.replace_starter', 'In Code.gs, select all the starter code with Ctrl+A (Cmd+A on a Mac). Paste the copied script and save it. Rename the project “AlloFlow Class Mailbox”.')), /*#__PURE__*/React.createElement("li", null, tx('mailbox.required_manifest', 'In Project Settings, show appsscript.json. Replace it with this manifest and save. It limits Drive access to files made or authorized for this app.'), " ", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => copyToClipboard(ownerManifest),
    className: "font-bold text-indigo-700 underline underline-offset-2"
  }, tx('mailbox.copy_owner_manifest', 'copy manifest'))), /*#__PURE__*/React.createElement("li", null, tx('mailbox.full_deploy', 'Deploy → New deployment → Web app. Execute as Me. Choose Anyone only if school IT approves the no-sign-in workflow. Review the permissions before deploying. If sign-in is required, use the school portal or offline files.')), /*#__PURE__*/React.createElement("li", null, t('mailbox.copy_the_web_app_url_ending') || 'Copy the web app URL ending in', " ", /*#__PURE__*/React.createElement("b", {
    dir: "ltr"
  }, "/exec"), t('mailbox.paste_it_below_then_run_the') || ', paste it below, then run the self-test.')), /*#__PURE__*/React.createElement("details", {
    className: "mb-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-700"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer font-bold text-slate-800"
  }, tx('mailbox.owner_existing_help', 'Existing project, folder migration or missing token')), /*#__PURE__*/React.createElement("ul", {
    className: "mt-2 list-disc ms-4 space-y-1.5 leading-relaxed"
  }, /*#__PURE__*/React.createElement("li", null, tx('mailbox.first_owner', 'New script copies include your private token. If the project has no token, run setupMailboxOwner as the deploying account. It preserves the prefilled or existing token.')), /*#__PURE__*/React.createElement("li", null, tx('mailbox.current_admin', 'The current admin value in Project Settings → Script properties takes priority over the original script. Copy that value to reconnect after a rotation.')), /*#__PURE__*/React.createElement("li", null, tx('mailbox.migrate_folder', 'For an existing mailbox, set mailbox_folder_id in Script properties to its private Drive folder ID. Run testMailboxDrive before sharing. Only use startNewMailboxFolder if you want an empty mailbox.'))))), /*#__PURE__*/React.createElement("input", {
    dir: "ltr",
    "data-help-key": "class_mailbox_webapp_url",
    value: mbUrlInput,
    onChange: e => setMbUrlInput(e.target.value),
    placeholder: "https://script.google.com/macros/s/\u2026/exec",
    className: "min-h-11 w-full text-xs border border-slate-300 rounded-lg p-2 mb-2 font-mono placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600",
    "aria-label": t('mailbox.webapp_url_aria') || 'Class Mailbox web app URL'
  }), /*#__PURE__*/React.createElement("input", {
    dir: "ltr",
    "data-help-key": "class_mailbox_admin_token_input",
    type: "password",
    autoComplete: "off",
    spellCheck: false,
    value: mbAdminInput,
    onChange: e => setMbAdminInput(e.target.value),
    placeholder: tx('mailbox.admin_autofill', 'Admin token (filled when you copy the script, or paste an existing token)'),
    className: "min-h-11 w-full text-xs border border-slate-300 rounded-lg p-2 mb-2 font-mono placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600",
    "aria-label": tx('mailbox.owner_admin_token_aria', 'Class Mailbox admin token')
  }), rememberControl, !lite && /*#__PURE__*/React.createElement("p", {
    className: "mb-2 text-xs text-slate-700"
  }, tx('mailbox.drive_probe_notice', 'The Drive test writes, reads and removes one temporary file. No student information is used.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "class_mailbox_connect_test",
    ref: connectionButtonRef,
    onClick: connectMailbox,
    disabled: mbBusy,
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg p-2.5 disabled:opacity-60 ${mbFocusBtn}`
  }, connectLabel), typeof importMailboxConfig === 'function' && /*#__PURE__*/React.createElement("div", {
    className: "mt-2.5 flex flex-col items-center gap-1 border-t border-slate-200 pt-2"
  }, /*#__PURE__*/React.createElement("label", {
    className: "cursor-pointer text-center text-xs font-bold text-sky-700 underline underline-offset-2 hover:text-sky-900"
  }, t('mailbox.restore_from_a_file') || 'Restore from a file', /*#__PURE__*/React.createElement("input", {
    type: "file",
    accept: "application/json,.json",
    className: "sr-only",
    onChange: event => {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      importMailboxConfig(file);
    }
  })), /*#__PURE__*/React.createElement("p", {
    className: "text-center text-xs leading-relaxed text-slate-600"
  }, t('mailbox.the_saved_file_holds_an_access') || 'The saved file holds an access key for your mailbox. Keep it somewhere you would keep a password, and it will restore this setup on another device or after storage is cleared.'))), lite && mbConfig && !mbLive && Number(mbConfig.v) > 0 && Number(mbConfig.v) < currentMailboxVersion && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 bg-amber-50 border-2 border-amber-200 rounded-xl p-3",
    "data-mailbox-lite-update-notice": mbConfig.v
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold text-amber-800 mb-2"
  }, tx('mailbox.lite_update_banner', 'Your Mailbox Lite script is v{current}. Update to v{latest} for the latest security and protocol improvements (your existing Lite admin token and URL stay the same):', {
    current: mbConfig.v,
    latest: currentMailboxVersion
  })), /*#__PURE__*/React.createElement("ol", {
    className: "list-decimal list-inside text-xs text-amber-900 space-y-1"
  }, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: copyLite,
    className: `font-bold underline underline-offset-2 ${mbFocusBtn}`
  }, tx('mailbox.lite_copy_update', 'Copy encrypted Lite update')), " ", tx('mailbox.lite_update_paste', 'and replace Code.gs in your existing Mailbox Lite project.')), /*#__PURE__*/React.createElement("li", null, t('mailbox.deploy_manage_deployments_pencil_icon_version') || 'Deploy → Manage deployments → pencil icon → Version:', " ", /*#__PURE__*/React.createElement("b", null, t('mailbox.new_version') || 'New version'), " ", t('mailbox.deploy') || '→ Deploy.'), /*#__PURE__*/React.createElement("li", null, tx('mailbox.reconnect_after_update', 'After updating, press “{action}” here again.', {
    action: connectAction
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: mbBusy,
    onClick: () => {
      if (typeof setMbUrlInput === 'function' && mbConfig && mbConfig.url && !String(mbUrlInput || '').trim()) {
        setMbUrlInput(mbConfig.url);
      }
      connectMailbox();
    },
    className: `mt-2.5 min-h-11 w-full flex items-center justify-center gap-2 text-xs font-bold text-white bg-amber-700 hover:bg-amber-800 rounded-lg p-2 transition-all disabled:opacity-60 ${mbFocusBtn}`
  }, connectLabel)), !lite && mbConfig && Number(mbConfig.v) > 0 && Number(mbConfig.v) < currentMailboxVersion && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 bg-amber-50 border-2 border-amber-200 rounded-xl p-3",
    "data-mailbox-update-notice": mbConfig.v
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold text-amber-800 mb-2"
  }, t('mailbox.your_mailbox_script_is_v') || 'Your mailbox script is v', mbConfig.v, ". ", Number(mbConfig.v) < 28 ? tx('mailbox.owner_update_v28', 'Update to v28 to require owner-verified setup and prevent public first-caller enrollment. Existing tokens, Drive files and classroom data are preserved. Keep the same deployment URL:') : Number(mbConfig.v) < 29 ? tx('mailbox.update_v29_pickup', 'Update to v29 so the Submission Inbox can collect student submissions from the mailbox, with no Drive downloads. Existing tokens, Drive files and classroom data are preserved. Keep the same deployment URL:') : tx('mailbox.update_setup_notice', 'Update to v{version} for simpler admin setup and security and privacy fixes. Existing tokens, Drive files and classroom data are preserved. Keep the same deployment URL.', {
    version: currentMailboxVersion
  })), /*#__PURE__*/React.createElement("ol", {
    className: "list-decimal list-inside text-xs text-amber-900 space-y-1"
  }, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: copyMailboxScriptSource,
    disabled: mailboxScriptState.status !== 'ready',
    "aria-busy": mailboxScriptState.status === 'loading',
    className: "font-bold underline underline-offset-2 disabled:cursor-wait disabled:text-amber-700"
  }, mailboxScriptState.status === 'loading' ? _alloS2T("share_surfaces.ui.preparing_the_updated_script", "Preparing the updated script…") : mailboxScriptState.status === 'error' ? _alloS2T("share_surfaces.ui.updated_script_unavailable", "Updated script unavailable") : _alloS2T("share_surfaces.ui.copy_the_updated_script", "Copy the updated script")), mailboxScriptState.status === 'error' && /*#__PURE__*/React.createElement(React.Fragment, null, " (", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: retryMailboxScriptSource,
    className: "font-bold underline underline-offset-2"
  }, t('mailbox.retry_loading') || 'retry loading'), ")"), " ", t('mailbox.and_paste_it_over_the_old') || 'and paste it over the old code in your Apps Script project (script.google.com → your AlloFlow Class Mailbox).'), /*#__PURE__*/React.createElement("li", null, tx('mailbox.full_update_manifest', 'Use the Full appsscript.json manifest. Keep any approved optional Forms permission. Keep the same admin value in Script properties.'), " ", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => copyToClipboard(ownerManifest),
    className: "font-bold underline underline-offset-2"
  }, tx('mailbox.copy_owner_manifest', 'copy manifest'))), /*#__PURE__*/React.createElement("li", null, tx('mailbox.full_update_folder', 'Set mailbox_folder_id to the existing private Drive folder ID in Script properties. Run testMailboxDrive as the deploying owner. If there are no old files, run startNewMailboxFolder to start empty.')), /*#__PURE__*/React.createElement("li", null, t('mailbox.deploy_manage_deployments_pencil_icon_version') || 'Deploy → Manage deployments → pencil icon → Version:', " ", /*#__PURE__*/React.createElement("b", null, t('mailbox.new_version') || 'New version'), " ", t('mailbox.deploy') || '→ Deploy.'), /*#__PURE__*/React.createElement("li", null, tx('mailbox.reconnect_after_update', 'After updating, press “{action}” here again.', {
    action: connectAction
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: mbBusy,
    onClick: () => {
      if (typeof setMbUrlInput === 'function' && mbConfig && mbConfig.url && !String(mbUrlInput || '').trim()) {
        setMbUrlInput(mbConfig.url);
      }
      connectMailbox();
    },
    className: "mt-2.5 w-full flex items-center justify-center gap-2 text-xs font-bold text-white bg-amber-700 hover:bg-amber-800 rounded-lg p-2 transition-all disabled:opacity-60"
  }, connectLabel)), mbConfig && !mbLive && mbResumable.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 bg-emerald-50 border-2 border-emerald-200 rounded-xl p-3"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold text-emerald-800 mb-2"
  }, mbResumable.length === 1 ? _alloS2T("share_surfaces.ui.a_live_session_is_still_running", "A live session is still running:") : mbResumable.length + (" " + _alloS2T("share_surfaces.ui.live_sessions_are_still_running", "live sessions are still running:"))), mbResumable.map(s => lite && !/^L1\.[a-f0-9]{64}$/.test(String(s.k)) ? /*#__PURE__*/React.createElement("p", {
    key: s.c,
    className: "text-sm"
  }, tx('mailbox.lite_missing_key', 'Class {code} needs its original teacher browser and class key.', {
    code: s.c
  })) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    key: s.c,
    "data-help-key": "class_mailbox_resume_session",
    onClick: () => resumeMailboxLiveSession(s),
    className: "w-full flex items-center justify-between gap-2 text-sm font-black text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg p-2.5 transition-all mb-1"
  }, /*#__PURE__*/React.createElement("span", null, t('mailbox.resume_class') || 'Resume class', " ", /*#__PURE__*/React.createElement("bdi", {
    dir: "ltr"
  }, String(s.c).toUpperCase())), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\u21BB"))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setMbResumable([]),
    className: "w-full text-xs font-bold text-slate-600 hover:text-slate-700 underline underline-offset-2 mt-1"
  }, t('mailbox.start_a_new_session_instead') || 'Start a new session instead')), mbConfig && !mbLive && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "mb-2 text-xs text-slate-600"
  }, /*#__PURE__*/React.createElement("p", {
    className: "break-all"
  }, mbConfig.latencyMs != null ? t('mailbox.connected_mailbox') || 'Connected mailbox:' : tx('mailbox.saved_address', 'Saved mailbox address'), " ", /*#__PURE__*/React.createElement("bdi", {
    dir: "ltr",
    className: "font-mono"
  }, mbConfig.url)), lite && /*#__PURE__*/React.createElement("p", {
    className: "mt-1 inline-block rounded bg-indigo-100 px-2 py-0.5 font-bold text-indigo-900",
    "data-mailbox-lite-badge": "true"
  }, tx('mailbox.lite_connected_badge', 'Mailbox Lite · End-to-end encrypted live sessions · Zero Drive scopes')), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 font-semibold"
  }, t('mailbox.script_v') || 'Script v', mbConfig.v || '?', " \xB7 ", mbConfig.latencyMs != null ? tx('mailbox.verified_token', 'Teacher token verified') : tx('mailbox.saved_untested', 'Saved setup. Test again before class.')), !lite && /*#__PURE__*/React.createElement("p", {
    className: "mt-1"
  }, mbConfig.driveVerified ? tx('mailbox.drive_verified', 'Drive storage verified.') + ' ' + (mbConfig.forms ? tx('mailbox.forms_on', 'Forms available.') : tx('mailbox.forms_off', 'Optional Forms access is off.')) : tx('mailbox.drive_unchecked', 'Drive storage has not been verified. A connection test uses a temporary file.')), /*#__PURE__*/React.createElement("p", {
    className: "mt-1"
  }, mbConfig.remembered === false ? tx('mailbox.this_tab', 'This tab only. Save a private connection file to reconnect.') : mbConfig.saved === false ? tx('mailbox.storage_warning', 'Could not confirm device storage. Save a private connection file.') : tx('mailbox.device_connected', 'Remembered on this device.')), mbConfig.remembered === false && /*#__PURE__*/React.createElement(React.Fragment, null, rememberControl, props.mbRemember && /*#__PURE__*/React.createElement("p", {
    className: "text-xs"
  }, tx('mailbox.save_after_retest', 'Test this connection again to save it on this device.'))), !(Number(mbConfig.v) > 0 && Number(mbConfig.v) < currentMailboxVersion) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => connectMailbox(),
    disabled: mbBusy,
    className: mbFocusBtn + ' min-h-11 font-bold text-indigo-700 underline'
  }, connectLabel)), mbConfig.admin && /*#__PURE__*/React.createElement("div", {
    "data-help-key": "class_mailbox_admin_token_panel",
    className: "mb-3 bg-slate-50 border border-slate-200 rounded-lg p-2"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold uppercase tracking-wider text-slate-600 mb-1"
  }, t('mailbox.admin_token_save_it_like_a') || 'Admin token — save it like a password'), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1"
  }, /*#__PURE__*/React.createElement("span", {
    dir: "ltr",
    className: "text-xs font-mono text-slate-700 truncate flex-1",
    title: mbShowAdmin ? mbConfig.admin : _alloS2T("share_surfaces.ui.hidden", "Hidden")
  }, mbShowAdmin ? mbConfig.admin : '••••••••••••••••••••••••'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-pressed": mbShowAdmin,
    onClick: () => setMbShowAdmin(v => !v),
    className: `min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200 hover:text-slate-900 ${mbFocusBtn}`,
    title: mbShowAdmin ? _alloS2T("share_surfaces.ui.hide_admin_token", "Hide admin token") : _alloS2T("share_surfaces.ui.reveal_admin_token", "Reveal admin token"),
    "aria-label": mbShowAdmin ? _alloS2T("share_surfaces.ui.hide_admin_token", "Hide admin token") : _alloS2T("share_surfaces.ui.reveal_admin_token", "Reveal admin token")
  }, mbShowAdmin ? /*#__PURE__*/React.createElement(EyeOff, {
    size: 15,
    "aria-hidden": "true"
  }) : /*#__PURE__*/React.createElement(Eye, {
    size: 15,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => copyWithFeedback(mbConfig.admin, 'admin', tx('mailbox.admin_token_copied', 'Admin token copied to clipboard.')),
    className: `min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-indigo-700 hover:bg-indigo-100 hover:text-indigo-900 ${mbFocusBtn}`,
    title: t('mailbox.copy_admin_token') || 'Copy admin token',
    "aria-label": t('mailbox.copy_admin_token') || 'Copy admin token'
  }, /*#__PURE__*/React.createElement(Copy, {
    size: 15,
    "aria-hidden": "true"
  }))), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-1"
  }, lite ? tx('mailbox.lite_private_recovery', 'Keep your token private. The QR contains the class key. To recover the teacher token, copy admin from Project Settings → Script properties in your private project.') : t('mailbox.students_never_receive_this_token_the') || 'Students never receive this token. The QR contains only a one-session join secret.'), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-2 mt-2"
  }, confirmRotateToken ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      setConfirmRotateToken(false);
      rotateMailboxAdmin();
    },
    disabled: mbBusy || mbResumable.length > 0,
    className: `flex-1 min-h-11 text-xs font-bold border border-amber-600 bg-amber-600 text-white hover:bg-amber-700 rounded-md px-2 py-1.5 disabled:opacity-50 ${mbFocusBtn}`
  }, t('mailbox.confirm_rotate_token') || 'Confirm rotate token'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setConfirmRotateToken(false),
    className: `min-h-11 text-xs font-bold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 rounded-md px-3 py-1.5 ${mbFocusBtn}`
  }, t('common.cancel') || 'Cancel')) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      setConfirmForgetMailbox(false);
      setConfirmRotateToken(true);
    },
    disabled: mbBusy || mbResumable.length > 0,
    className: `flex-1 min-h-11 text-xs font-bold border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 rounded-md px-2 py-1.5 disabled:opacity-50 ${mbFocusBtn}`,
    title: mbResumable.length ? _alloS2T("share_surfaces.ui.close_active_sessions_before_rotating", "Close active sessions before rotating") : _alloS2T("share_surfaces.ui.invalidate_the_old_admin_token", "Invalidate the old admin token")
  }, t('mailbox.rotate_token') || 'Rotate token'), mbResumable.length > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: closeAllMailboxSessions,
    disabled: mbBusy,
    className: `flex-1 min-h-11 text-xs font-bold border border-rose-300 text-rose-700 hover:bg-rose-50 rounded-md px-2 py-1.5 disabled:opacity-50 ${mbFocusBtn}`
  }, t('mailbox.close_all_sessions') || 'Close all sessions'))), !lite && mbConfig.driveVerified && /*#__PURE__*/React.createElement("p", {
    className: "mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-xs font-semibold text-emerald-900"
  }, tx('mailbox.verified_pickup', 'Collect saved work from the Submission Inbox. Closing a link does not delete returns already in Drive.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "class_mailbox_start_live",
    onClick: startMailboxLiveSession,
    disabled: mbBusy,
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-sm font-black text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl p-3 disabled:opacity-60 ${mbFocusBtn}`
  }, mbBusy ? _alloS2T("share_surfaces.ui.starting", "Starting…") : _alloS2T("share_surfaces.ui.teach_live", "Teach live")), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 flex flex-wrap gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "class_mailbox_backup_restore",
    onClick: exportMailboxConfig,
    className: `flex-1 min-h-11 rounded-lg px-2 text-xs font-bold text-sky-700 underline underline-offset-2 hover:text-sky-900 ${mbFocusBtn}`
  }, t('mailbox.save_setup_to_a_file') || 'Save setup to a file'), /*#__PURE__*/React.createElement("label", {
    "data-help-key": "class_mailbox_backup_restore",
    className: "flex-1 min-h-11 inline-flex items-center justify-center cursor-pointer rounded-lg px-2 text-center text-xs font-bold text-sky-700 underline underline-offset-2 hover:text-sky-900 focus-within:ring-2 focus-within:ring-indigo-600"
  }, t('mailbox.restore_from_a_file') || 'Restore from a file', /*#__PURE__*/React.createElement("input", {
    type: "file",
    accept: "application/json,.json",
    className: "sr-only",
    onChange: event => {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      importMailboxConfig(file);
    }
  }))), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs leading-relaxed text-slate-600"
  }, t('mailbox.the_saved_file_holds_an_access') || 'The saved file holds an access key for your mailbox. Keep it somewhere you would keep a password, and it will restore this setup on another device or after storage is cleared.'), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-2 mt-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "class_mailbox_forget_change",
    disabled: mbBusy,
    onClick: () => {
      setLiteSetup(lite);
      setConfirmForgetMailbox(false);
      setConfirmRotateToken(false);
      props.setMbRemember?.(false);
      setMbShowAdmin(false);
      setMbAdminInput('');
      setMbUrlInput('');
      setMbResumable([]);
      setMbConfig(null);
      setMbStatus(mbConfig.remembered ? tx('mailbox.switch_kept', 'Your previous connection is still saved on this device. Choose Remember to replace it.') : '');
    },
    className: `flex-1 min-h-11 rounded-lg px-2 text-xs font-bold text-slate-600 hover:text-slate-800 underline underline-offset-2 ${mbFocusBtn}`
  }, t('mailbox.change_mailbox') || 'Change mailbox'), confirmForgetMailbox ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: mbBusy,
    onClick: async () => {
      setConfirmForgetMailbox(false);
      cancelPendingMailboxShare?.();
      /* Clears the BRIDGE as well as the cache. Without this the hydrate on next load would resurrect a mailbox the teacher just forgot. */
      const tabOnly = mbConfig.remembered === false;
      const cleared = tabOnly || (await alloPersistMailboxConfig(null, mbConfig));
      props.setMbRemember?.(false);
      setMbShowAdmin(false);
      setMbAdminInput('');
      setMbResumable([]);
      setMbConfig(null);
      setMbUrlInput('');
      setMbStatus(tabOnly ? tx('mailbox.cleared_tab', 'Disconnected this tab. Previously saved connections are unchanged.') : cleared ? tx('mailbox.cleared_device', 'Mailbox forgotten on this device. Keep your private teacher token to reconnect.') : tx('mailbox.clear_unverified', 'Could not confirm that all saved copies were removed. Check device storage before sharing this computer.'));
    },
    className: `flex-1 min-h-11 rounded-lg border border-rose-700 bg-rose-700 px-2 text-xs font-bold text-white hover:bg-rose-800 ${mbFocusBtn}`
  }, t('mailbox.confirm_forget_mailbox') || 'Confirm forget mailbox'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setConfirmForgetMailbox(false),
    className: `min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 ${mbFocusBtn}`
  }, t('common.cancel') || 'Cancel')) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      setConfirmRotateToken(false);
      setConfirmForgetMailbox(true);
    },
    className: `flex-1 min-h-11 rounded-lg px-2 text-xs font-bold text-rose-700 hover:text-rose-800 underline underline-offset-2 ${mbFocusBtn}`
  }, t('mailbox.forget_mailbox') || 'Forget mailbox'))), mbConfig && mbLive && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "class_mailbox_live_code",
    className: `w-full min-h-11 bg-indigo-50 border-2 border-indigo-200 hover:border-indigo-400 rounded-2xl p-4 mb-3 text-center cursor-pointer ${mbFocusBtn}`,
    onClick: () => copyWithFeedback(mbLive.code, 'code', tx('mailbox.class_code_copied', 'Class code copied to clipboard.')),
    title: t('mailbox.copy_class_code') || 'Copy class code'
  }, /*#__PURE__*/React.createElement("span", {
    className: "block text-xs font-bold uppercase tracking-widest text-indigo-800 mb-1"
  }, copiedState.kind === 'code' ? t('mailbox.class_code_copied_short') || 'Class code copied!' : t('mailbox.class_code_tap_to_copy') || 'Class code (tap to copy)'), /*#__PURE__*/React.createElement("span", {
    dir: "ltr",
    className: "block text-4xl font-black tracking-[0.3em] text-indigo-900"
  }, mbLive.code)), mbQrSvg ? /*#__PURE__*/React.createElement("div", {
    className: "flex justify-center mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    "data-allo-qr-preserve": "true",
    role: "img",
    "aria-label": t('mailbox.qr_aria') || 'Class Mailbox live-session QR code',
    className: "bg-white border border-slate-200 rounded-xl p-3 w-48 h-48 [&_svg]:w-full [&_svg]:h-full shadow-sm",
    dangerouslySetInnerHTML: {
      __html: mbQrSvg
    }
  })) : mbQrError ? /*#__PURE__*/React.createElement("p", {
    role: "alert",
    className: "mb-3 text-center text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2"
  }, t('mailbox.qr_unavailable') || 'QR unavailable — copy the link or class code below.') : /*#__PURE__*/React.createElement("p", {
    className: "mb-3 text-center text-xs font-bold text-indigo-700"
  }, t('mailbox.validating_live_session_qr') || 'Validating live-session QR...'), /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "mb-2 text-center text-xs text-indigo-800"
  }, mbQrSvg ? _alloS2T("share_surfaces.ui.ready_to_scan_active_until_you", "Ready to scan · {v1} · Active until you end the session", {
    v1: mbLive.aiPolicy === 'student-byok' ? tx('mailbox.personal_optional', 'Personal AI optional') : tx('mailbox.ai_disabled', 'AI tools off')
  }) : mbQrError ? _alloS2T("share_surfaces.ui.students_can_still_join_with_the", "Students can still join with the class code or link below.") : _alloS2T("share_surfaces.ui.the_class_code_remains_available_while", "The class code remains available while the QR loads.")), /*#__PURE__*/React.createElement("div", {
    "data-mailbox-link-actions": true,
    className: "mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => copyWithFeedback(mbLive.joinUrl, 'joinUrl', tx('mailbox.join_link_copied', 'Live session link copied to clipboard.')),
    className: `flex min-h-11 items-center justify-center gap-1 rounded-lg border p-2 text-xs font-bold ${mbFocusBtn} ${copiedState.kind === 'joinUrl' ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-indigo-300 bg-white text-indigo-800 hover:border-indigo-500'}`
  }, copiedState.kind === 'joinUrl' ? t('mailbox.copied_short') || 'Copied!' : t('mailbox.copy_link') || 'Copy link', " ", /*#__PURE__*/React.createElement(Copy, {
    size: 12,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => openStudentQrPreview(mbLive.joinUrl, tx('mailbox.preview_student', 'live-session link as a student')),
    className: `flex min-h-11 items-center justify-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 p-2 text-xs font-bold text-emerald-900 hover:border-emerald-500 ${mbFocusBtn}`
  }, t('share_collect.test_as_student') || 'Test as student', " ", /*#__PURE__*/React.createElement(ExternalLink, {
    size: 12,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => printQrSheet(mbQrSvg, tx('mailbox.print_live', 'AlloFlow live session'), tx('mailbox.print_code', 'Class code ') + mbLive.code, tx('mailbox.print_join', 'Class Mailbox QR join · {policy}', {
      policy: mbLive.aiPolicy === 'student-byok' ? tx('mailbox.personal_optional', 'Personal AI optional') : tx('mailbox.student_ai_off', 'Student AI off')
    }), mbLive.code),
    disabled: !mbQrSvg,
    className: `flex min-h-11 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white p-2 text-xs font-bold text-slate-800 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-50 ${mbFocusBtn}`
  }, t('share_collect.print_qr') || 'Print QR', " ", /*#__PURE__*/React.createElement(Printer, {
    size: 12,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      closeSetup();
      setShowSessionModal(true);
    },
    className: `flex min-h-11 items-center justify-center gap-1 rounded-lg border border-cyan-300 bg-cyan-50 p-2 text-xs font-bold text-cyan-900 hover:border-cyan-500 ${mbFocusBtn}`
  }, tx('mailbox.project', 'Show on screen'), " ", /*#__PURE__*/React.createElement(Maximize, {
    size: 12,
    "aria-hidden": "true"
  }))), /*#__PURE__*/React.createElement("input", {
    dir: "ltr",
    "aria-label": t('mailbox.join_link_aria') || 'Selectable mailbox live join link',
    readOnly: true,
    value: mbLive.joinUrl || '',
    onFocus: event => event.target.select(),
    className: "mb-3 min-h-11 w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-indigo-600"
  }), /*#__PURE__*/React.createElement("div", {
    className: "mb-3 max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-2"
  }, /*#__PURE__*/React.createElement("p", {
    id: "alloflow-mailbox-roster-status",
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "text-xs font-bold uppercase tracking-wider text-slate-600 mb-1"
  }, t('mailbox.connected_students') || 'Connected students (', Object.keys(mbRoster).length, (() => {
    const rt = Object.values(mbRoster).filter(s => s.rtc).length;
    return rt ? tx('mailbox.realtime', ' · {count} real-time ⚡', {
      count: rt
    }) : '';
  })(), ")"), Object.keys(mbRoster).length === 0 && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, t('mailbox.waiting_for_students_to_scan') || 'Waiting for students to scan…'), Object.keys(mbRoster).length > 0 && /*#__PURE__*/React.createElement("ul", {
    "aria-labelledby": "alloflow-mailbox-roster-status",
    className: "m-0 list-none space-y-0.5 p-0"
  }, Object.entries(mbRoster).map(([uid, s]) => {
    const stale = mbNow && s.at && mbNow - s.at > 150000;
    return /*#__PURE__*/React.createElement("li", {
      key: uid,
      className: `flex items-center justify-between gap-2 text-xs py-0.5 ${stale ? 'text-slate-600' : 'text-slate-700'}`
    }, /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 break-words text-start font-bold"
    }, /*#__PURE__*/React.createElement("bdi", null, s.name), stale ? " " + _alloS2T("share_surfaces.ui.away", "· away?") : ''), /*#__PURE__*/React.createElement("span", {
      className: "flex items-center gap-1 shrink-0"
    }, s.rtc && !stale && /*#__PURE__*/React.createElement("span", {
      role: "img",
      "aria-label": t('mailbox.rtc_aria') || 'real-time connection',
      title: t('mailbox.rtc_title') || 'Real-time connection'
    }, "\u26A1"), s.hand && /*#__PURE__*/React.createElement("span", {
      role: "img",
      "aria-label": t('mailbox.hand_aria') || 'hand raised',
      title: t('mailbox.hand_title') || 'Hand raised'
    }, "\u270B"), typeof handleRemoveLiveStudent === 'function' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-mailbox-remove-student": uid,
      onClick: () => handleRemoveLiveStudent(uid, stale || !s.rtc ? 'forget' : 'remove'),
      "aria-label": tx(stale || !s.rtc ? 'mailbox.forget_student_aria' : 'mailbox.remove_student_aria', stale || !s.rtc ? 'Forget {name} from roster' : 'Remove {name} from session', {
        name: s.name || 'Student'
      }),
      title: stale || !s.rtc ? t('mailbox.forget_student_title') || 'Forget from roster' : t('mailbox.remove_student_title') || 'Remove from live session',
      className: `ms-1 min-h-11 rounded border px-2.5 py-1 text-xs font-bold ${stale || !s.rtc ? 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100' : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'} ${mbFocusBtn}`
    }, stale || !s.rtc ? t('mailbox.forget_student') || 'Forget' : t('mailbox.remove_student') || 'Remove')));
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    role: "switch",
    "data-help-key": "class_mailbox_pacing_switch",
    "aria-checked": mbMode === 'sync',
    onClick: () => setMbMode(m => m === 'sync' ? 'async' : 'sync'),
    className: `w-full min-h-11 flex items-center justify-between gap-2 text-xs font-bold rounded-lg px-3 py-2 mb-2 border text-start ${mbFocusBtn} ${mbMode === 'sync' ? 'text-emerald-900 bg-emerald-50 border-emerald-300' : 'text-sky-900 bg-sky-50 border-sky-300'}`
  }, /*#__PURE__*/React.createElement("span", null, mbMode === 'sync' ? _alloS2T("share_surfaces.ui.teacher_led_students_follow_your_screen", "Teacher-led: students follow your screen (tap to switch)") : _alloS2T("share_surfaces.ui.student_paced_students_explore_independently", "Student-paced: students explore independently (tap to switch)")), /*#__PURE__*/React.createElement("span", {
    className: `shrink-0 rounded-full px-2 py-0.5 text-xs font-black uppercase ${mbMode === 'sync' ? 'bg-emerald-700 text-white' : 'bg-sky-700 text-white'}`
  }, mbMode === 'sync' ? _alloS2T("share_surfaces.ui.sync", "Sync") : _alloS2T("share_surfaces.ui.self_paced", "Self-paced"))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "class_mailbox_resend_pack",
    onClick: shareFullPackToMailbox,
    disabled: mbBusy,
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-indigo-800 hover:text-indigo-900 bg-indigo-50 border border-indigo-300 hover:border-indigo-400 rounded-lg p-2 disabled:opacity-60 mb-2 ${mbFocusBtn}`
  }, t('mailbox.re_send_full_pack_troubleshooting_it') || 'Re-send full pack (troubleshooting — it already syncs automatically)'), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mb-2 text-center"
  }, t('mailbox.your_resource_pack_shares_to_the') || 'Your resource pack shares to the class automatically, like a regular live session.'), !lite && /*#__PURE__*/React.createElement(React.Fragment, null, "                ", /*#__PURE__*/React.createElement("div", {
    className: "border-t border-indigo-100 pt-2 mb-2"
  }, mbDirectionsDraft ? /*#__PURE__*/React.createElement("div", {
    className: "space-y-1.5 mb-2"
  }, /*#__PURE__*/React.createElement("input", {
    dir: "auto",
    value: mbDirectionsDraft.title || '',
    onChange: e => setMbDirectionsDraft(p => ({
      ...(p || {}),
      title: e.target.value
    })),
    placeholder: t('directions.title_placeholder') || "Title (e.g. Tonight's homework)",
    "aria-label": t('directions.title_aria') || 'Directions title',
    className: "min-h-11 w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600"
  }), /*#__PURE__*/React.createElement("textarea", {
    dir: "auto",
    value: mbDirectionsDraft.body || '',
    onChange: e => setMbDirectionsDraft(p => ({
      ...(p || {}),
      body: e.target.value
    })),
    placeholder: t('directions.body_placeholder') || 'Directions for students: the steps, and what finished work looks like.',
    "aria-label": t('directions.body_aria') || 'Directions for students',
    rows: 3,
    className: "w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600"
  }), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 gap-1.5 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement("input", {
    dir: "auto",
    value: mbDirectionsDraft.due || '',
    onChange: e => setMbDirectionsDraft(p => ({
      ...(p || {}),
      due: e.target.value
    })),
    placeholder: t('directions.due_placeholder') || 'Due (optional, e.g. Friday)',
    "aria-label": t('directions.due_aria') || 'Due date',
    className: "min-h-11 w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600"
  }), /*#__PURE__*/React.createElement("input", {
    type: "datetime-local",
    value: mbDirectionsDraft.dueAt || '',
    onChange: e => {
      const dueAt = e.target.value;
      setMbDirectionsDraft(p => {
        const prev = p || {};
        const next = {
          ...prev,
          dueAt
        };
        if (dueAt) {
          const dt = new Date(dueAt);
          if (!Number.isNaN(dt.getTime())) {
            const formatted = dt.toLocaleString([], {
              dateStyle: 'medium',
              timeStyle: 'short'
            });
            if (!String(prev.due || '').trim() || prev._dueAuto === prev.due) {
              next.due = formatted;
              next._dueAuto = formatted;
            }
          }
        } else if (prev._dueAuto === prev.due) {
          next.due = '';
          delete next._dueAuto;
        }
        return next;
      });
    },
    "aria-label": t('directions.due_datetime_aria') || 'Optional exact due date and time',
    className: "min-h-11 w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
  })), (() => {
    const mbTextAiReady = typeof window !== 'undefined' && (typeof window.__alloAiUsable === 'function' ? !!window.__alloAiUsable('text', window.callGemini) : Boolean(typeof window.callGemini === 'function' && !window.callGemini._alloQrBlocked && !window._alloQrBlocked && !window.__alloStudentAiDisabled && !window.__alloAiSecretsLocked));
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: deriveDirectionsDraft,
      disabled: directionsDeriving || !mbTextAiReady,
      title: !mbTextAiReady ? t('directions.draft_ai_off') || 'AI setup is required to auto-draft directions. Write your directions above.' : undefined,
      className: `w-full min-h-11 flex items-center justify-center gap-1 text-xs font-bold text-indigo-800 hover:text-indigo-900 bg-indigo-50 border border-indigo-300 hover:border-indigo-400 rounded-lg p-2 disabled:opacity-50 disabled:cursor-not-allowed ${mbFocusBtn}`
    }, /*#__PURE__*/React.createElement(Sparkles, {
      size: 12,
      "aria-hidden": "true"
    }), " ", directionsDeriving ? t('directions.drafting') || 'Drafting…' : t('directions.draft_for_me') || 'Draft for me (from lesson plan + pack)');
  })(), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setShowDirectionsComposer(true),
    className: `w-full min-h-11 text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300 hover:border-amber-500 rounded-lg p-2 ${mbFocusBtn}`
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\uD83C\uDFAF"), " ", mbDirectionsDraft?.choiceBoard?.enabled ? _alloS2T("share_surfaces.ui.edit_goals_and_activity_choices_full", "Edit goals and activity choices (full composer)") : mbDirectionsDraft?.objectives?.length ? t('directions.edit_goals_n', {
    count: mbDirectionsDraft.objectives.length
  }) || mbDirectionsDraft.objectives.length + tx('mailbox.edit_goals', ' goal(s) — edit in full composer') : t('directions.add_goals') || 'Add goals or activity choices (full composer)'), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: addDirectionsToPack,
    className: `flex-1 min-h-11 text-xs font-bold text-emerald-900 hover:text-emerald-950 bg-emerald-50 border border-emerald-300 hover:border-emerald-400 rounded-lg p-2 ${mbFocusBtn}`
  }, t('mailbox.add_to_pack') || 'Add to pack'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setMbDirectionsDraft(null),
    className: `min-h-11 text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-lg px-3 ${mbFocusBtn}`
  }, t('mailbox.cancel') || 'Cancel'))) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "class_mailbox_directions_send_home",
    onClick: () => setMbDirectionsDraft({}),
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-emerald-900 hover:text-emerald-950 bg-emerald-50 border border-emerald-300 hover:border-emerald-400 rounded-lg p-2 mb-1.5 ${mbFocusBtn}`
  }, /*#__PURE__*/React.createElement(ClipboardList, {
    size: 13,
    "aria-hidden": "true"
  }), " ", t('mailbox.write_assignment_directions') || 'Write assignment directions'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "class_mailbox_directions_send_home",
    onClick: sendPackHome,
    disabled: mbBusy,
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-amber-900 hover:text-amber-950 bg-amber-50 border border-amber-300 hover:border-amber-400 rounded-lg p-2 disabled:opacity-60 ${mbFocusBtn}`
  }, /*#__PURE__*/React.createElement(FolderDown, {
    size: 13,
    "aria-hidden": "true"
  }), " ", t('mailbox.send_home_saves_on_student_devices') || 'Send home (saves on student devices)'), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-1 text-center"
  }, t('mailbox.students_keep_the_pack_directions_on') || 'Students keep the pack + directions on their device for homework — no code needed at home.'), Object.keys(mbHwEvidence).length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "border-t border-indigo-100 pt-2 mt-2",
    role: "region",
    "aria-label": t('takehome.evidence_title') || 'Homework check-ins'
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold text-indigo-800 mb-1"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\uD83D\uDCE5"), " ", t('takehome.evidence_title') || 'Homework check-ins', " ", /*#__PURE__*/React.createElement("span", {
    className: "font-normal text-slate-600"
  }, "(", t('takehome.evidence_caveat') || 'student-device reported — formative, not a grade', ")")), Object.values(mbHwEvidence).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 12).map(ev => {
    // Split the count: goals the device observed vs goals the
    // student ticked. Both are formative — but "3 of 4 recorded"
    // and "3 of 4 self-checked" are different claims, and the
    // panel used to render them identically.
    const _obs = ev.objectives.filter(o => o.done && o.confirmed).length;
    const _self = ev.objectives.filter(o => o.done && !o.confirmed).length;
    const board = ev.boardEvidence;
    const evidenceKey = ev.uid + '|' + ev.directionsId;
    const methods = {
      written: tx('directions.written', 'Written explanation'),
      spoken: tx('directions.spoken', 'Spoken explanation'),
      visual: tx('directions.visual', 'Drawing or model'),
      paper: tx('directions.paper', 'On paper')
    };
    return /*#__PURE__*/React.createElement("div", {
      key: evidenceKey,
      className: "break-words text-xs text-slate-600"
    }, /*#__PURE__*/React.createElement("p", {
      className: "break-words",
      title: ev.objectives.map(o => (o.done ? '✓ ' : '· ') + o.label + (o.done ? o.confirmed ? tx('mailbox.recorded_device', ' (recorded on device)') : tx('mailbox.self_checked', ' (self-checked)') : '')).join('\n')
    }, /*#__PURE__*/React.createElement("span", {
      className: 'font-bold ' + (ev.doneCount >= ev.total && ev.total > 0 ? 'text-emerald-700' : 'text-slate-700')
    }, ev.name), ' — ' + ev.doneCount + '/' + ev.total + ' ' + (t('takehome.evidence_goals') || 'goals'), (_obs > 0 || _self > 0) && /*#__PURE__*/React.createElement("span", {
      className: "text-slate-600"
    }, ' (', _obs > 0 && /*#__PURE__*/React.createElement("span", {
      className: "text-emerald-700"
    }, _obs + ' ' + (t('takehome.evidence_recorded') || 'recorded')), _obs > 0 && _self > 0 ? ', ' : '', _self > 0 && /*#__PURE__*/React.createElement("span", null, _self + ' ' + (t('takehome.evidence_self') || 'self-checked')), ')'), ev.xpEarned > 0 ? ' · +' + ev.xpEarned + tx('mailbox.xp_suffix', ' XP') : '', ' · ' + ev.title), board && /*#__PURE__*/React.createElement("details", {
      "data-board-teacher-check": true,
      className: "my-1 rounded-lg border border-slate-200 bg-white px-2 text-slate-800"
    }, /*#__PURE__*/React.createElement("summary", {
      className: "min-h-11 cursor-pointer py-3 font-bold"
    }, tx('mailbox.choice_review', 'Activity and explanation'), " \xB7 ", board.response ? ev.teacherReviewed ? tx('directions.reviewed', 'Reviewed') : tx('directions.to_review', 'Ready for review') : tx('directions.waiting', 'Explanation pending')), /*#__PURE__*/React.createElement("p", null, tx('directions.needed', 'Activities needed'), " \xB7 ", board.required), board.unavailable && /*#__PURE__*/React.createElement("p", {
      className: "font-bold text-rose-800"
    }, tx('directions.fix_pack', 'Check the pack for missing activity links.')), !!board.observed.length && /*#__PURE__*/React.createElement("p", null, tx('directions.opened_device', 'Opened on device'), " \xB7 ", board.observed.join(', ')), !!board.paper.length && /*#__PURE__*/React.createElement("p", null, tx('directions.paper_check', 'Paper self-check'), " \xB7 ", board.paper.join(', ')), !!board.reported.length && /*#__PURE__*/React.createElement("p", null, tx('directions.file_check', 'Reported in a file'), " \xB7 ", board.reported.join(', ')), board.response && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
      className: "mt-1 font-bold"
    }, tx('directions.self_checked', 'Learner self-check'), " \xB7 ", methods[board.response.mode]), board.response.answer && /*#__PURE__*/React.createElement("blockquote", {
      className: "my-1 whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-2",
      dir: "auto"
    }, board.response.answer), typeof props.setMbHwEvidence === 'function' && /*#__PURE__*/React.createElement("label", {
      className: "flex min-h-11 items-center gap-2"
    }, /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      checked: ev.teacherReviewed === true,
      onChange: event => {
        const teacherReviewed = event.target.checked;
        props.setMbHwEvidence(prev => prev[evidenceKey] === ev ? {
          ...prev,
          [evidenceKey]: {
            ...ev,
            teacherReviewed
          }
        } : prev);
      }
    }), tx('directions.teacher_review', 'I reviewed this check-in with the learner.')))));
  })))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "class_mailbox_end_session",
    onClick: requestEndLiveSession,
    className: `w-full min-h-11 text-xs font-bold text-rose-800 hover:bg-rose-100 bg-rose-50 border border-rose-300 rounded-lg p-2 ${mbFocusBtn}`
  }, t('mailbox.end_session') || 'End session')), copiedState.message && /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "sr-only"
  }, copiedState.message), mbStatus && /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "text-xs text-slate-600 mt-3"
  }, lite && mbConfig && String(mbStatus).startsWith('Connected') ? tx('mailbox.lite_connected', 'Mailbox Lite connected for live sessions.') : mbStatus));
}
window.AlloModules.HomeworkQrDialogView = HomeworkQrDialogView;
window.AlloModules.ClassMailboxSetupView = ClassMailboxSetupView;
window.AlloModules.ShareSessionSurfaces = window.AlloModules.HomeworkQrDialogView;
console.log('[CDN] ShareSessionSurfaces loaded');
})();

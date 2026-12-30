/**
 * AlloFlow Class Mailbox — a teacher-owned rendezvous for live sessions and
 * homework packs. Deploy as a Web App (Execute as: Me / Access: Anyone) from
 * your own Google account; AlloFlow talks to the /exec URL. Nothing runs on
 * AlloFlow's servers and no student accounts are involved.
 *
 * What it stores, where:
 *  - Live messages and documents: bounded Apps Script CacheService entries,
 *    eligible for early eviction and expiring within 45 minutes to 6 hours.
 *  - Session markers/secrets: up to 6 hours. Packets requests the chosen
 *    lesson window for its message parts and returns. Persistent
 *    markers and cached session data are removed on close or pruning paths;
 *    this is not a scheduled physical-deletion guarantee.
 *  - Homework packs and completed submission JSON: files in the owner's
 *    "AlloFlow Class Mailbox" Drive folder, plus submissions-index.json
 *    listing the submissions for the owner's AlloFlow. The Full manifest
 *    uses drive.file. Existing mailboxes need mailbox_folder_id in Script
 *    properties. Run testMailboxDrive as the owner before using real work.
 *    The optional teacher credential note requires saveMailboxRecoveryNote.
 *
 * Access model (capability tokens, no student logins):
 *  - admin token: required for teacher broadcasts, full class state, session
 *    lifecycle, and pack management. It never appears in a student QR.
 *  - session join secret: carried in the QR and accepted only by {a:'join'}.
 *    The server returns a signed participant token bound to a random uid.
 *  - participant token: permits student-up messages, privacy-filtered reads,
 *    own roster/quiz-receipt/team/reaction/vote updates, and own signaling only.
 *
 * All requests are POSTed as text/plain JSON (avoids CORS preflight, which
 * Apps Script cannot answer). GET on the /exec URL shows a human status line.
 */

var VERSION = 37;
// Optional pre-generated admin token injected by AlloFlow when a teacher clicks
// "Copy script code". Stored into ScriptProperties on the first authenticated
// request if no 'admin' property exists yet; public HTTP requests still cannot
// claim or create a token without already knowing this secret.
var PRECONFIGURED_ADMIN_TOKEN = '';
// Apps Script allows 30 simultaneous runs per owner and a run waiting on the
// script lock still counts, so live writes give up quickly and answer "busy"
// (the app retries with backoff) instead of queueing for seconds.
var LIVE_WRITE_LOCK_MS = 2000;
var ACTIVITY_LOCK_MS = 3000;
var LIVE_HOST_LEASE_TTL_MS = 90000;
var MAX_POST_CHARS = 40 * 1024 * 1024;
var LOAD_STAT_TTL_SEC = 15 * 60;       // per-minute action counts for the status page
var SESSION_TTL_SEC = 6 * 60 * 60;      // live session marker + counters
var MESSAGE_TTL_SEC = 45 * 60;          // live messages
var UPLOAD_TTL_SEC = 30 * 60;           // pack upload parts awaiting finalize
var MAX_MSG_CHARS = 90 * 1024;          // CacheService value limit is 100KB
var MAX_DOC_CHARS = 85 * 1024;          // session document / signaling doc ceiling
var MAX_DGET_DOCS = 12;                 // watched docs per poll
var MAX_PACK_CHARS = 8 * 1024 * 1024;   // ~8MB assembled pack ceiling
var GET_PART_CHARS = 150 * 1024;        // pack download slice size
var MAX_RECV_MSGS = 50;                 // per box per poll
var RATE_LIMIT_MSGS = 900;              // teacher sends per box per ~minute
var RATE_LIMIT_TTL_SEC = 60;
var MESSAGE_RING_SIZE = 240;             // hard bound per box; prevents cache-wide eviction
var PARTICIPANT_READS_PER_MIN = 120;
var PARTICIPANT_WRITES_PER_MIN = 120;
var SESSION_READS_PER_MIN = 1800;
var MAX_PATCH_FIELDS = 60;
var MAX_JSON_DEPTH = 12;
var MAX_ACTIVITY_PARTICIPANTS = 250;
var MAX_BOARD_ITEM_CHARS = 200;            // one question on a board
var MAX_BOARD_ITEMS_PER_STUDENT = 10;      // hard ceiling; per-board config clamps under it
var MAX_BOARD_ITEMS = 500;                 // absolute board ceiling; byte guard still applies
var MAX_ASSIGNMENT_ACTIVITIES = 8;
var MAX_SURVEY_ITEMS = 12;                 // one survey activity holds up to this many questions
var MAX_SURVEY_CHOICE_OPTIONS = 12;
var MAX_SURVEY_STEPS = 10;                 // widest Likert the wire accepts; research validity is advisory, client-side
var MAX_SURVEY_FREETEXT_CHARS = 500;
// What this deployment can host. Advertised by {a:'hello'} so a NEWER client
// can tell a teacher "your mailbox needs redeploying" instead of the generic
// bad-activity it used to hit when a type landed here before the script did.
var SUPPORTED_ACTIVITY_TYPES = ['word_cloud', 'rating', 'question_board', 'availability', 'signup', 'survey'];
var ASYNC_ACTIVITY_CACHE_SEC = 5 * 60;
var FOLDER_NAME = 'AlloFlow Class Mailbox';
// v24 delivery: what this deployment can put into the OWNER's Drive or read
// for the owner. Advertised by {a:'hello'} like SUPPORTED_ACTIVITY_TYPES, so a
// newer client can say "your mailbox needs redeploying" instead of failing.
var SUPPORTED_DELIVERY = ['drive', 'doc', 'slides', 'sheet', 'form', 'fetchpage'];
var DELIVERY_FOLDER_NAME = 'Delivered documents';
var DELIVER_MAX_BYTES = 25 * 1024 * 1024;   // decoded upload ceiling (Apps Script POST limit is ~50MB)
var DELIVER_MAX_TEXT_CHARS = 8 * 1024 * 1024;
var FETCHPAGE_MAX_RAW_CHARS = 3 * 1024 * 1024;
var FETCHPAGE_MAX_TEXT_CHARS = 200 * 1024;
var FETCHPAGE_PER_MIN = 60;
var MAX_FORM_ITEMS = 60;
var MAX_FORM_CHOICES = 12;
// Source MIME -> Google-native target when the teacher asks for conversion.
var DELIVER_CONVERT_TARGETS = {
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'application/vnd.google-apps.document',
  'text/html': 'application/vnd.google-apps.document',
  'text/plain': 'application/vnd.google-apps.document',
  'text/markdown': 'application/vnd.google-apps.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'application/vnd.google-apps.presentation',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'application/vnd.google-apps.spreadsheet',
  'text/csv': 'application/vnd.google-apps.spreadsheet'
};
var DELIVER_CONVERT_ALIASES = {
  doc: 'application/vnd.google-apps.document',
  slides: 'application/vnd.google-apps.presentation',
  sheet: 'application/vnd.google-apps.spreadsheet'
};
var DELIVER_ALLOWED_MIMES = {
  'application/pdf': 1, 'application/json': 1, 'text/html': 1, 'text/plain': 1, 'text/markdown': 1, 'text/csv': 1,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 1,
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 1,
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 1
};

function doGet() {
  return out({ ok: true, v: VERSION, service: 'alloflow-class-mailbox', t: Date.now(), load: recentLoad() });
}

// Approximate request counts per action and minute. Read-modify-write without
// the lock on purpose: a lost increment under load is fine for a status page,
// and taking the lock here would add the very queueing this exists to reveal.
function countAction(action) {
  try {
    var cache = CacheService.getScriptCache();
    var key = 'st:' + Math.floor(Date.now() / 60000);
    var counts = Object.create(null);
    try {
      var parsedCounts = JSON.parse(cache.get(key) || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (parsedCounts && typeof parsedCounts === 'object' && !Array.isArray(parsedCounts)) {
        Object.keys(parsedCounts).forEach(function (k) {
          if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') counts[k] = Number(parsedCounts[k]) || 0;
        });
      }
    } catch (e) { counts = Object.create(null); }
    var name = /^[a-z]{1,24}$/.test(action) && action !== 'constructor' && action !== 'prototype' ? action : 'other';
    counts[name] = (Object.prototype.hasOwnProperty.call(counts, name) ? counts[name] : 0) + 1;
    cache.put(key, JSON.stringify(counts), LOAD_STAT_TTL_SEC);
  } catch (e) { /* counting must never fail a request */ }
}

function recentLoad() {
  try {
    var cache = CacheService.getScriptCache();
    var minute = Math.floor(Date.now() / 60000);
    var keys = [];
    for (var i = 0; i < 10; i++) keys.push('st:' + (minute - i));
    var got = cache.getAll(keys);
    var perMinute = [], totals = {};
    keys.forEach(function(k) {
      var counts = {};
      try { counts = JSON.parse(got[k] || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }) || {}; } catch (e) { counts = {}; }
      var n = 0;
      Object.keys(counts).forEach(function(a) { n += counts[a]; totals[a] = (totals[a] || 0) + counts[a]; });
      perMinute.push(n);
    });
    return { minutes: 10, perMinute: perMinute, byAction: totals };
  } catch (e) { return null; }
}

function doPost(e) {
  var raw = (e && e.postData && typeof e.postData.contents === 'string') ? e.postData.contents : '{}';
  if (raw.length > MAX_POST_CHARS) return out({ ok: false, e: 'too-big' });
  var p = null;
  try { p = JSON.parse(raw || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (err) { p = null; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) return out({ ok: false, e: 'bad-request' });
  countAction(String(p.a || ''));
  try {
    return handle(p);
  } catch (err) {
    if (err && err.code === 'mailbox-session-busy') return out({ ok: false, e: 'busy' });
    if (err && /^drive-[a-z]+$/.test(err.code || '')) return out({ ok: false, e: err.code });
    return out({ ok: false, e: 'server' });
  }
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function isToken(v, min, max) {
  var s = String(v || '');
  return s.length >= (min || 10) && s.length <= (max || 96) && /^[A-Za-z0-9_-]+$/.test(s);
}

function mbTimingSafeEq_(suppliedRaw, expectedRaw) {
  var supplied = String(suppliedRaw || '');
  var expected = String(expectedRaw || '');
  if (!supplied || !expected || supplied.length > 256 || expected.length > 256) return false;
  if (typeof Utilities !== 'undefined' && Utilities && typeof Utilities.computeDigest === 'function'
      && Utilities.DigestAlgorithm && Utilities.Charset) {
    var d1 = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, supplied, Utilities.Charset.UTF_8);
    var d2 = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, expected, Utilities.Charset.UTF_8);
    if (d1.length !== d2.length) return false;
    var digestDiff = 0;
    for (var i = 0; i < d1.length; i++) digestDiff |= (d1[i] & 0xff) ^ (d2[i] & 0xff);
    return digestDiff === 0;
  }
  var maxLen = Math.max(supplied.length, expected.length);
  var diff = supplied.length ^ expected.length;
  for (var j = 0; j < maxLen; j++) {
    diff |= (supplied.charCodeAt(j % supplied.length) || 0) ^ (expected.charCodeAt(j % expected.length) || 0);
  }
  return diff === 0;
}

function newToken() {
  return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
}

function requireMailboxOwner_() {
  var active = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
  var effective = String(Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
  var bound = PropertiesService.getScriptProperties().getProperty('admin_owner_email');
  if (!active || !effective || active !== effective || (bound && bound !== active)) {
    throw new Error('Owner identity could not be verified. Run setupMailboxOwner in the Apps Script editor as the deploying owner.');
  }
  return active;
}

// Editor-only enrollment/recovery. Public HTTP actions never call these helpers.
function setupMailboxOwner() {
  return configureMailboxOwner_(false);
}

function rotateMailboxOwnerToken() {
  return configureMailboxOwner_(true);
}

function configureMailboxOwner_(rotate) {
  requireMailboxOwner_();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) throw new Error('Mailbox is busy. Retry owner setup.');
  try {
    var owner = requireMailboxOwner_();
    var props = PropertiesService.getScriptProperties();
    var token = props.getProperty('admin');
    var records = rotate ? props.getProperties() : {};
    if (rotate && Object.keys(records).some(function(key) {
      return key.indexOf('sess_') === 0 && sessionMarker(records[key], Date.now());
    })) {
      throw new Error('Close active sessions before rotating the token, or wait for their six-hour access window to end.');
    }
    if (!token || rotate) {
      var firstEnrollment = !token;
      token = !rotate && isToken(PRECONFIGURED_ADMIN_TOKEN, 24, 96) ? PRECONFIGURED_ADMIN_TOKEN : newToken();
      props.setProperty('admin', token);
      if (firstEnrollment && !props.getProperty('mailbox_folder_id')) props.setProperty('mailbox_new_folder', '1');
    }
    props.setProperty('admin_owner_email', owner);
    return 'Owner setup complete. Copy admin from Project Settings > Script properties into the AlloFlow Admin token field. Keep it private.';
  } finally { lock.releaseLock(); }
}

function participantToken(admin, code, uid, secret) {
  var bytes = Utilities.computeHmacSha256Signature(code + '|' + uid + '|' + secret, admin);
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/g, '');
}

function requestActor(p, code, secret, admin) {
  if (admin && mbTimingSafeEq_(p.admin, admin)) return { role: 'teacher', uid: 'teacher' };
  var uid = String(p.uid || '');
  var pt = String(p.pt || '');
  if (!/^mb-[A-Za-z0-9_-]{8,48}$/.test(uid) || !isToken(pt, 20, 96)) return null;
  var expected = participantToken(admin, code, uid, secret);
  return mbTimingSafeEq_(pt, expected) ? { role: 'participant', uid: uid } : null;
}

function rateCheck(cache, key, limit) {
  var used = (parseInt(cache.get(key), 10) || 0) + 1;
  if (used > limit) return false;
  cache.put(key, String(used), RATE_LIMIT_TTL_SEC);
  return true;
}

function actorRateKey(code, actor, kind) {
  return 'r:' + code + ':' + kind + ':' + (actor.role === 'teacher' ? 't' : actor.uid.slice(0, 32));
}

function handle(p) {
  var a = String(p.a || '');
  if (a === 'hello') return out({ ok: true, v: VERSION, activities: SUPPORTED_ACTIVITY_TYPES.slice(), delivery: mailboxDelivery_(), driveCheck: 1, submissionPages: 1, t: Date.now() });

  var props = PropertiesService.getScriptProperties();
  if (a === 'claim') {
    return out({ ok: false, e: props.getProperty('admin') ? 'claimed' : 'owner-setup-required',
      d: 'Run setupMailboxOwner in the Apps Script editor as the deploying owner, then paste the admin token from Script properties into AlloFlow.' });
  }

  var cache = CacheService.getScriptCache();
  var admin = props.getProperty('admin') || '';
  if (!admin && isToken(PRECONFIGURED_ADMIN_TOKEN, 24, 96)) {
    admin = PRECONFIGURED_ADMIN_TOKEN;
    if (mbTimingSafeEq_(p.admin, admin)) {
      props.setProperty('admin', admin);
      props.setProperty('mailbox_new_folder', '1');
    }
  }
  var isAdmin = !!(admin && mbTimingSafeEq_(p.admin, admin));
  function denyAdmin_(errCode) {
    if (!rateCheck(cache, 'r:auth:fail', 30)) return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
    return out({ ok: false, e: errCode || 'not-admin' });
  }

  // Signing in must not create a copy of the teacher credential in Drive.
  if (a === 'auth') {
    if (!isAdmin && !rateCheck(cache, 'r:auth:fail', 30)) return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
    return out({ ok: true, admin: !!isAdmin, claimed: !!admin, t: Date.now() });
  }

  if (a === 'rotateadmin') {
    if (!isAdmin) return denyAdmin_('not-admin');
    var rotatedRes = withSessionLifecycleLock(function() {
      var currentAdmin = props.getProperty('admin') || '';
      if (!currentAdmin || !mbTimingSafeEq_(p.admin, currentAdmin)) return { ok: false, e: 'not-admin' };
      var allProps = props.getProperties();
      Object.keys(allProps).forEach(function(k) {
        if (k.indexOf('sess_') !== 0 || sessionMarker(allProps[k], Date.now())) return;
        closeSessionLocked(cache, props, k.slice(5));
      });
      var active = listSessions(props);
      if (active.length && !p.force) return { ok: false, e: 'sessions-active', count: active.length };
      active.forEach(function(s) { closeSessionLocked(cache, props, s.c); });
      var rotated = newToken();
      props.setProperty('admin', rotated);
      return { ok: true, admin: rotated, t: Date.now() };
    });
    if (!rotatedRes) return out({ ok: false, e: 'busy' });
    return out(rotatedRes);
  }
  if (a === 'closeall') {
    if (!isAdmin) return denyAdmin_('not-admin');
    var closed = closeAllSessions(cache, props);
    return closed < 0 ? out({ ok: false, e: 'busy' }) : out({ ok: true, closed: closed, t: Date.now() });
  }

  if (a === 'open') {
    if (!isAdmin) return denyAdmin_('not-admin');
    var code = String(p.c || '').toUpperCase();
    if (!/^[A-Z0-9]{4,8}$/.test(code) || !isToken(p.k)) return out({ ok: false, e: 'bad-request' });
    var windowSec = p.packetSeconds === undefined ? 0 : Number(p.packetSeconds);
    if (p.packetSeconds !== undefined && !(windowSec > 0 && windowSec <= SESSION_TTL_SEC && windowSec === Math.floor(windowSec))) return out({ ok: false, e: 'bad-request' });
    // A reused code must not resurface messages, documents, or signaling from
    // a previous class that happened to use the same short code.
    var opened = withSessionLifecycleLock(function() {
      clearSessionEphemeral(cache, code);
      cache.remove('s:' + code);
      var openedAt = Date.now();
      var stored = String(p.k) + '|' + openedAt + (windowSec ? '|p' + windowSec : '');
      props.setProperty('sess_' + code, stored);
      if (windowSec) cache.put('n:' + code + ':up', '0', windowSec);
      cacheSessionSecret(cache, code, sessionMarker(stored, openedAt), openedAt);
      return true;
    });
    if (!opened) return out({ ok: false, e: 'busy' });
    pruneExpiredSessions(props, cache);
    return out({ ok: true, t: Date.now() });
  }

  if (a === 'join') {
    var jcode = String(p.c || '').toUpperCase();
    if (!/^[A-Z0-9]{4,8}$/.test(jcode)) {
      if (!rateCheck(cache, 'r:join:bad', 120)) return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
      return out({ ok: false, e: 'no-session' });
    }
    if (!rateCheck(cache, 'r:' + jcode + ':join', 120)) return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
    var jsecret = sessionSecretFor(jcode, cache, props);
    if (!jsecret) return out({ ok: false, e: 'no-session' });
    if (!mbTimingSafeEq_(String(p.k || ''), jsecret)) return out({ ok: false, e: 'denied' });
    var juid = 'mb-' + Utilities.getUuid().replace(/-/g, '').slice(-20);
    return out({ ok: true, uid: juid, pt: participantToken(admin, jcode, juid, jsecret), t: Date.now() });
  }

  if (a === 'send' || a === 'recv' || a === 'end') {
    var sc = String(p.c || '').toUpperCase();
    var secret = sessionSecretFor(sc, cache, props);
    if (!secret) return out({ ok: false, e: 'no-session' });
    var actor = requestActor(p, sc, secret, admin);
    if (!actor) return out({ ok: false, e: 'denied' });
    if (a === 'end') {
      if (actor.role !== 'teacher') return out({ ok: false, e: 'not-admin' });
      var ended = withSessionLifecycleLock(function() {
        var live = sessionMarker(props.getProperty('sess_' + sc), Date.now());
        if (!live || live.k !== secret || (p.k !== undefined && p.k !== live.k)) return { ok: false, e: 'no-session' };
        // Compare the final read and close under the same lock as send().
        var latest = live.packetSeconds ? live.up : Number(cache.get('n:' + sc + ':up') || 0);
        if (p.receivedThrough !== undefined && p.receivedThrough !== latest) {
          return { ok: false, e: 'pending-returns' };
        }
        closeSessionLocked(cache, props, sc);
        return { ok: true };
      });
      return out(ended || { ok: false, e: 'busy' });
    }
    if (a === 'send') return send(cache, sc, p, actor, props, secret);
    return recv(cache, sc, p, actor, props);
  }

  // Session document store (v7): teacher and participant capabilities are
  // distinct. Participants see a privacy-filtered session view and may write
  // only their own roster/quiz-receipt/team/reaction/vote/signaling surfaces.
  if (a === 'dget' || a === 'dset' || a === 'dpatch' || a === 'ddel') {
    var dcode = String(p.c || '').toUpperCase();
    var dsecret = sessionSecretFor(dcode, cache, props);
    if (!dsecret) return out({ ok: false, e: 'no-session' });
    var dactor = requestActor(p, dcode, dsecret, admin);
    if (!dactor) return out({ ok: false, e: 'denied' });
    if (a === 'dget') return docGet(cache, dcode, p, dactor);
    return docWrite(cache, dcode, a, p, dactor, props, dsecret);
  }

  // Server-side session recovery (v5): the durable sess_<code> markers ARE
  // the teacher's open-session list (one admin owns this mailbox). Storage is
  // unavailable in the Gemini Canvas iframe, so the client cannot remember a
  // running session locally — it asks the server instead, authenticated by
  // the admin token (recoverable from the owner's Script Properties). No manual code
  // re-entry needed after a refresh.
  if (a === 'mysessions') {
    if (!isAdmin) return denyAdmin_('not-admin');
    pruneExpiredSessions(props, cache);
    var sessions = [];
    try {
      var all = props.getProperties();
      Object.keys(all).forEach(function(key) {
        if (key.indexOf('sess_') !== 0) return;
        var val = all[key];
        var sep = val.indexOf('|');
        sessions.push({ c: key.slice(5), k: sep > -1 ? val.slice(0, sep) : val, at: sep > -1 ? (parseInt(val.slice(sep + 1), 10) || 0) : 0 });
      });
    } catch (e) {}
    sessions.sort(function(a2, b2) { return b2.at - a2.at; });
    return out({ ok: true, sessions: sessions, t: Date.now() });
  }

  if (a === 'checkdrive') {
    if (!isAdmin) return denyAdmin_('not-admin');
    return out(checkMailboxDrive_());
  }
  if (a === 'putpack') {
    if (!isAdmin) return denyAdmin_('not-admin');
    return putPack(cache, p);
  }
  if (a === 'extendpack') {
    if (!isAdmin) return denyAdmin_('not-admin');
    return extendPack(cache, p);
  }
  if (a === 'clonepack') {
    if (!isAdmin) return denyAdmin_('not-admin');
    return clonePack(cache, p);
  }
  if (a === 'putsubmission') return putSubmission(cache, props, p, admin);
  // v29: the owner's AlloFlow collects submissions without opening Drive.
  if (a === 'listsubmissions' || a === 'getsubmission' || a === 'marksubmissions') {
    if (!isAdmin) return denyAdmin_('not-admin');
    if (a === 'listsubmissions') return listSubmissions(p);
    if (a === 'getsubmission') return getSubmission(p);
    return markSubmissions(p);
  }
  if (a === 'getpack') return getPack(cache, p);
  // Durable shared-assignment activities (v10+; plural manifests in v11).
  // These are deliberately
  // separate from the six-hour live-session document store: the teacher does
  // not need to keep a browser open while students complete hosted homework.
  if (a === 'joinactivity') return joinAssignmentActivity(cache, p, admin);
  if (a === 'activityupsert') return upsertAssignmentActivity(cache, p, admin);
  if (a === 'getactivitysummary') return getAssignmentActivitySummary(cache, p, admin);
  if (a === 'getactivityadmin') {
    if (!isAdmin) return denyAdmin_('not-admin');
    return getAssignmentActivityAdmin(cache, p);
  }
  if (a === 'moderateactivity') {
    if (!isAdmin) return denyAdmin_('not-admin');
    return moderateAssignmentActivity(cache, p);
  }
  if (a === 'delpack') {
    if (!isAdmin) return denyAdmin_('not-admin');
    return delPack(cache, p);
  }
  // v24 delivery: the owner's tool writes into the owner's own Drive, reads a
  // page for the owner, or builds a Google Form. Admin only: the deployment is
  // reachable by anyone, so without this gate it would be an open upload box.
  if (a === 'deliver' || a === 'deliverform' || a === 'fetchpage') {
    if (!isAdmin) return denyAdmin_('not-admin');
    if (a === 'deliver') return deliverDocument(p);
    if (a === 'deliverform') return deliverForm(p);
    return fetchPage(cache, p);
  }
  return out({ ok: false, e: 'bad-action' });
}

function cleanBox(v) {
  var b = String(v || '');
  return (b === 'up' || b === 'down') ? b : '';
}

function listSessions(props) {
  var sessions = [];
  try {
    var all = props.getProperties();
    Object.keys(all).forEach(function(key) {
      if (key.indexOf('sess_') !== 0) return;
      var val = all[key];
      var sep = val.indexOf('|');
      sessions.push({ c: key.slice(5), k: sep > -1 ? val.slice(0, sep) : val, at: sep > -1 ? (parseInt(val.slice(sep + 1), 10) || 0) : 0 });
    });
  } catch (e) {}
  sessions.sort(function(a, b) { return b.at - a.at; });
  return sessions;
}

function removeCacheKeys(cache, keys) {
  if (!keys.length) return;
  if (typeof cache.removeAll === 'function') cache.removeAll(keys);
  else keys.forEach(function(key) { cache.remove(key); });
}

function clearSessionEphemeral(cache, code) {
  var keys = ['d:' + code + ':s', 'dw:' + code, 'n:' + code + ':up', 'n:' + code + ':down'];
  ['up', 'down'].forEach(function(box) {
    for (var i = 0; i < MESSAGE_RING_SIZE; i++) keys.push('m:' + code + ':' + box + ':' + i);
  });
  ['signaling', 'pictionary-signaling', 'quiz-signaling'].forEach(function(sig) {
    var col = 'c:' + sig;
    var env = readDocEnvelope(cache, code, col);
    if (env && env.d && typeof env.d === 'object') {
      Object.keys(env.d).forEach(function(uid) { keys.push('d:' + code + ':g:' + sig + ':' + uid); });
    }
    keys.push('d:' + code + ':' + col);
  });
  removeCacheKeys(cache, keys);
}

function withSessionLifecycleLock(callback) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return undefined;
  try { return callback(); } finally { lock.releaseLock(); }
}

function closeSessionLocked(cache, props, code) {
  // Rewarming and lifecycle changes share this lock. Removing the cached
  // capability first also preserves the live marker if cache removal fails.
  cache.remove('s:' + code);
  props.deleteProperty('sess_' + code);
  if (props.getProperty('sess_' + code) !== null) throw new Error('session-close-failed');
  clearSessionEphemeral(cache, code);
  // A lock-free refill (sessionSecretFor) may have written between the two
  // steps above; it re-reads the marker, and this second removal covers the rest.
  cache.remove('s:' + code);
}

function closeSession(cache, props, code) {
  return withSessionLifecycleLock(function() { closeSessionLocked(cache, props, code); return true; }) === true;
}

function closeAllSessions(cache, props) {
  var count = withSessionLifecycleLock(function() {
    var sessions = listSessions(props);
    sessions.forEach(function(s) { closeSessionLocked(cache, props, s.c); });
    return sessions.length;
  });
  return count === undefined ? -1 : count;
}

function validSessionWindow(value, now) {
  return value && typeof value.k === 'string' && isToken(value.k)
    && typeof value.at === 'number' && isFinite(value.at) && Math.floor(value.at) === value.at
    && value.at > 0 && value.at <= now
    && value.expiresAt === value.at + (value.packetSeconds || SESSION_TTL_SEC) * 1000
    && value.expiresAt <= value.at + SESSION_TTL_SEC * 1000
    && now < value.expiresAt;
}

function sessionMarker(stored, now) {
  if (typeof stored !== 'string') return null;
  var match = /^([A-Za-z0-9_-]{10,96})\|([1-9][0-9]{0,15})(?:\|p([1-9][0-9]{0,4})(?:\|([0-9]{1,9}))?)?$/.exec(stored);
  if (!match) return null;
  var at = Number(match[2]);
  var marker = { k: match[1], at: at, expiresAt: at + Number(match[3] || SESSION_TTL_SEC) * 1000 };
  if (match[3]) {
    marker.packetSeconds = Number(match[3]);
    marker.up = Number(match[4] || 0);
  }
  return validSessionWindow(marker, now) ? marker : null;
}

function cacheSessionSecret(cache, code, marker, now) {
  var remaining = Math.floor((marker.expiresAt - now) / 1000);
  if (remaining > 0) cache.put('s:' + code, JSON.stringify({ v: 1, k: marker.k, at: marker.at, expiresAt: marker.expiresAt, packetSeconds: marker.packetSeconds }), Math.min(SESSION_TTL_SEC, remaining));
}

// Cache hits carry the original absolute deadline, never a new six-hour lease.
// Cold/legacy cache migration and lifecycle changes are serialized, so a late
// refill cannot resurrect a capability after close or session-code reuse.
// Manual edits of Script Properties do not revoke an already cached envelope;
// use end/closeall. Ordinary polling does not read Script Properties each time.
function sessionSecretFor(code, cache, props) {
  if (typeof code !== 'string' || !/^[A-Z0-9]{4,8}$/.test(code)) return null;
  var cached = cache.get('s:' + code);
  if (cached) {
    try {
      var envelope = JSON.parse(cached, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (envelope && envelope.v === 1 && validSessionWindow(envelope, Date.now())) return envelope.k;
    } catch (e) { /* migrate a legacy plain-secret cache from its marker */ }
  }
  // v27: the common miss (cache evicted, marker still valid) refills without the
  // script lock, which every polling device used to queue on at once. Re-reading
  // the marker after the write catches a close or code reuse that raced the
  // refill; only those rare cases, and expiry cleanup, fall through to the lock.
  var fastStored = props.getProperty('sess_' + code);
  if (fastStored === null) {
    if (cached) cache.remove('s:' + code);
    return null;
  }
  var fastMarker = sessionMarker(fastStored, Date.now());
  if (fastMarker) {
    cacheSessionSecret(cache, code, fastMarker, Date.now());
    if (props.getProperty('sess_' + code) === fastStored) return fastMarker.k;
    cache.remove('s:' + code);
  }
  var secret = withSessionLifecycleLock(function() {
    var now = Date.now();
    var stored = props.getProperty('sess_' + code);
    // A random unknown code is not a cleanup job. Avoid hundreds of cache
    // removals on an unauthenticated lookup with no durable session marker.
    if (stored === null) {
      if (cached) cache.remove('s:' + code);
      return null;
    }
    var marker = sessionMarker(stored, now);
    if (!marker) {
      closeSessionLocked(cache, props, code);
      return null;
    }
    cache.remove('s:' + code);
    cacheSessionSecret(cache, code, marker, now);
    return marker.k;
  });
  if (secret === undefined) {
    var busy = new Error('mailbox-session-busy');
    busy.code = 'mailbox-session-busy';
    throw busy;
  }
  return secret;
}

function pruneExpiredSessions(props, cache) {
  try {
    return withSessionLifecycleLock(function() {
      var all = props.getProperties();
      Object.keys(all).forEach(function(k) {
        if (k.indexOf('sess_') !== 0 || sessionMarker(all[k], Date.now())) return;
        // Current callers supply the cache. Keep a defensive marker-only path
        // for older local maintenance invocations without treating it as purge.
        if (cache) closeSessionLocked(cache, props, k.slice(5));
        else props.deleteProperty(k);
      });
      return true;
    });
  } catch (e) { return false; /* cleanup is best-effort, expiry denial is not */ }
}

function normalizeParticipantMessage(value, uid) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  if (value.kind === 'student') {
    return {
      kind: 'student',
      uid: uid,
      name: String(value.name || 'Student').slice(0, 40),
      hand: value.hand === true
    };
  }
  if (value.kind === 'rtc' && value.sdp && value.sdp.type === 'offer'
      && typeof value.sdp.sdp === 'string' && value.sdp.sdp.length <= 70000) {
    return { kind: 'rtc', uid: uid, sdp: { type: 'offer', sdp: value.sdp.sdp } };
  }
  return null;
}
function send(cache, code, p, actor, props, secret) {
  var box = cleanBox(p.box);
  if (!box) return out({ ok: false, e: 'bad-box' });
  if ((actor.role === 'teacher' && box !== 'down') || (actor.role === 'participant' && box !== 'up')) {
    return out({ ok: false, e: 'denied' });
  }
  var from = actor.role === 'teacher' ? 'teacher' : actor.uid;
  var value = p.v === undefined ? null : p.v;
  if (actor.role === 'participant') {
    value = normalizeParticipantMessage(value, actor.uid);
    if (!value) return out({ ok: false, e: 'denied' });
  }
  if (!validateJsonValue(value, 0)) return out({ ok: false, e: 'bad-data' });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(LIVE_WRITE_LOCK_MS)) return out({ ok: false, e: 'busy' });
  try {
    var live = sessionMarker(props.getProperty('sess_' + code), Date.now());
    if (!live || live.k !== secret) return out({ ok: false, e: 'no-session' });
    var remaining = Math.max(1, Math.floor((live.expiresAt - Date.now()) / 1000));
    var limit = actor.role === 'teacher' ? RATE_LIMIT_MSGS : PARTICIPANT_WRITES_PER_MIN;
    if (!rateCheck(cache, actorRateKey(code, actor, 'send'), limit)) {
      return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
    }
    var nKey = 'n:' + code + ':' + box;
    var countReturns = live.packetSeconds && box === 'up';
    var next = (countReturns ? live.up : parseInt(cache.get(nKey), 10) || 0) + 1;
    var text = JSON.stringify({ i: next, f: from, t: Date.now(), v: value });
    if (text.length > MAX_MSG_CHARS) return out({ ok: false, e: 'too-big' });
    var slot = next % MESSAGE_RING_SIZE;
    // Retain only a count on the existing marker. Even simultaneous eviction
    // of the cache counter and payload must be distinguishable from no returns.
    if (countReturns) props.setProperty('sess_' + code, live.k + '|' + live.at + '|p' + live.packetSeconds + '|' + next);
    cache.put('m:' + code + ':' + box + ':' + slot, text, live.packetSeconds ? remaining : Math.min(remaining, MESSAGE_TTL_SEC));
    cache.put(nKey, String(next), remaining);
    return out({ ok: true, i: next });
  } finally { lock.releaseLock(); }
}

function recv(cache, code, p, actor, props) {
  var requested = String(p.box || '');
  if ((actor.role === 'teacher' && requested !== 'up') || (actor.role === 'participant' && requested !== 'down')) {
    return out({ ok: false, e: 'denied' });
  }
  if (!rateCheck(cache, actorRateKey(code, actor, 'read'), PARTICIPANT_READS_PER_MIN)
      || !rateCheck(cache, 'r:' + code + ':read:all', SESSION_READS_PER_MIN)) {
    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  }
  var boxes = requested.split(',');
  var sinceList = String(p.since || '').split(',');
  var result = {};
  for (var bi = 0; bi < boxes.length && bi < 4; bi++) {
    var box = cleanBox(boxes[bi]);
    if (!box) continue;
    var since = parseInt(sinceList[bi], 10) || 0;
    var count = cache.get('n:' + code + ':' + box);
    var latest = parseInt(count, 10) || 0;
    if (count === null && box === 'up' && props) {
      var cached = cache.get('s:' + code);
      if (!cached || cached.indexOf('"packetSeconds":') !== -1) {
        var marker = sessionMarker(props.getProperty('sess_' + code), Date.now());
        if (marker && marker.packetSeconds) latest = marker.up;
      }
    }
    if (latest - since > MESSAGE_RING_SIZE) since = latest - MESSAGE_RING_SIZE;
    var keys = [];
    for (var i = since + 1; i <= latest && keys.length < MAX_RECV_MSGS; i++) keys.push('m:' + code + ':' + box + ':' + (i % MESSAGE_RING_SIZE));
    var found = keys.length ? cache.getAll(keys) : {};
    var msgs = [];
    var cursor = since;
    for (var j = 0; j < keys.length; j++) {
      cursor = since + 1 + j;
      var raw = found[keys[j]];
      if (!raw) continue; // expired gap
      try { var parsed = JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); if (parsed.i === cursor) msgs.push([cursor, parsed]); } catch (err2) {}
    }
    result[box] = { n: Math.max(cursor, since), m: msgs, latest: latest };
  }
  var response = { ok: true, b: result, t: Date.now() };
  // Doc-watch piggyback (additive, same VERSION): clients fold their session
  // document watch list into the poll they already make, halving steady-state
  // request volume. Old clients do not send ps; old servers ignore it and
  // clients fall back to their own dget pump. NOTE: keep backticks out of
  // this file — it ships embedded in the app as a template literal.
  if (Array.isArray(p.ps) && p.ps.length) {
    if (!canReadDocEntries(p.ps, actor)) return out({ ok: false, e: 'denied' });
    response.docs = collectDocEntries(cache, code, p.ps, actor);
  }
  return out(response);
}

// ── Session document store (v7) ─────────────────────────────────────────────

function cleanDocPath(v) {
  var s = String(v || '');
  return /^[A-Za-z0-9_.:-]{1,80}$/.test(s) ? s : '';
}

function isReservedSegment(v) {
  return v === '__proto__' || v === 'prototype' || v === 'constructor';
}

function validateJsonValue(value, depth) {
  if (depth > MAX_JSON_DEPTH) return false;
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
  if (typeof value === 'number') return isFinite(value);
  if (Array.isArray(value)) {
    if (value.length > 1000) return false;
    for (var i = 0; i < value.length; i++) if (!validateJsonValue(value[i], depth + 1)) return false;
    return true;
  }
  if (!value || typeof value !== 'object') return false;
  var keys = Object.keys(value);
  if (keys.length > 500) return false;
  for (var j = 0; j < keys.length; j++) {
    if (isReservedSegment(keys[j]) || keys[j].length > 120) return false;
    if (!validateJsonValue(value[keys[j]], depth + 1)) return false;
  }
  return true;
}

function validatePatchUpdates(updates) {
  if (!updates || typeof updates !== 'object' || Array.isArray(updates)) return false;
  var keys = Object.keys(updates);
  if (keys.length < 1 || keys.length > MAX_PATCH_FIELDS) return false;
  for (var i = 0; i < keys.length; i++) {
    var key = String(keys[i]);
    var segs = key.split('.');
    if (!key || segs.length > MAX_JSON_DEPTH) return false;
    for (var j = 0; j < segs.length; j++) {
      if (!segs[j] || segs[j].length > 80 || isReservedSegment(segs[j])) return false;
    }
    var value = updates[key];
    if (value && typeof value === 'object' && value.__op === 'deleteField') {
      if (Object.keys(value).length !== 1) return false;
    } else if (!validateJsonValue(value, 0)) return false;
  }
  return true;
}

function readDocEnvelope(cache, code, p) {
  var raw = cache.get('d:' + code + ':' + p);
  if (!raw) return null;
  try { return JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return null; }
}

function writeDocEnvelope(cache, code, p, env, remaining) {
  var text = JSON.stringify(env);
  if (text.length > MAX_DOC_CHARS) return false;
  cache.put('d:' + code + ':' + p, text, Math.min(remaining || SESSION_TTL_SEC, p === 's' ? SESSION_TTL_SEC : MESSAGE_TTL_SEC));
  return true;
}

function nextDocVersion(cache, code) {
  var key = 'dw:' + code;
  var w = (parseInt(cache.get(key), 10) || 0) + 1;
  cache.put(key, String(w), SESSION_TTL_SEC);
  return w;
}

function peerPathParts(tok) {
  var parts = String(tok || '').split(':');
  if (parts.length !== 3 || parts[0] !== 'g') return null;
  if (!/^(?:[a-z0-9_-]+-)?signaling$/.test(parts[1])) return null;
  if (!/^mb-[A-Za-z0-9_-]{8,48}$/.test(parts[2])) return null;
  return { sig: parts[1], uid: parts[2], col: 'c:' + parts[1] };
}

function canReadDocPath(tok, actor) {
  if (actor.role === 'teacher') return true;
  if (tok === 's') return true;
  var peer = peerPathParts(tok);
  return !!peer && peer.uid === actor.uid;
}

function canReadDocEntries(entries, actor) {
  if (!Array.isArray(entries) || entries.length > MAX_DGET_DOCS) return false;
  for (var i = 0; i < entries.length; i++) {
    var tok = cleanDocPath(entries[i] && entries[i].p);
    if (!tok || !canReadDocPath(tok, actor)) return false;
  }
  return true;
}

function ownMap(map, uid) {
  var outMap = {};
  if (map && typeof map === 'object' && Object.prototype.hasOwnProperty.call(map, uid)) outMap[uid] = map[uid];
  return outMap;
}

function projectSessionForParticipant(data, uid) {
  var copy;
  try { copy = JSON.parse(JSON.stringify(data || {})); } catch (e) { return {}; }
  copy.participantCount = copy.roster && typeof copy.roster === 'object' ? Object.keys(copy.roster).length : 0;
  copy.roster = ownMap(copy.roster, uid);
  if (copy.quizState && typeof copy.quizState === 'object') {
    copy.quizState.responseReceipts = ownMap(copy.quizState.responseReceipts, uid);
    // Legacy sessions may still contain raw Firestore/mailbox fallbacks.
    // Participants can read only their own legacy entry; writes are denied
    // below so new clients cannot add answer content to the shared document.
    copy.quizState.allResponses = ownMap(copy.quizState.allResponses, uid);
    copy.quizState.responses = ownMap(copy.quizState.responses, uid);
    copy.quizState.teams = ownMap(copy.quizState.teams, uid);
  }
  copy.bridgeReactions = ownMap(copy.bridgeReactions, uid);
  if (copy.democracy && typeof copy.democracy === 'object') copy.democracy.votes = ownMap(copy.democracy.votes, uid);
  if (copy.escapeRoomState && typeof copy.escapeRoomState === 'object') {
    copy.escapeRoomState.teams = ownMap(copy.escapeRoomState.teams, uid);
    redactEscapeProgress(copy.escapeRoomState, uid);
  }
  return copy;
}

// Pending answers, delivery receipts and per-learner results stay private to their
// owner. Shared votes, class outcomes and dice remain; the host reads the full document.
function redactEscapeProgress(state, uid) {
  var all = state.teamProgress && state.teamProgress.All;
  if (!all || typeof all !== 'object') return;
  ['boardActions', 'connectedActions', 'questActions'].forEach(function(field) {
    if (all[field] && typeof all[field] === 'object') all[field] = ownMap(all[field], uid);
  });
  var runs = all.boardRuns && typeof all.boardRuns === 'object' ? all.boardRuns : {};
  Object.keys(runs).forEach(function(attempt) {
    var run = runs[attempt];
    if (!run || typeof run !== 'object' || !run.steps || typeof run.steps !== 'object') return;
    var own = Array.isArray(run.members) ? run.members.indexOf(uid) : -1;
    Object.keys(run.steps).forEach(function(name) {
      var step = run.steps[name];
      if (!step || typeof step !== 'object') return;
      ['answers', 'seen', 'retryStats'].forEach(function(field) {
        if (step[field] && typeof step[field] === 'object') step[field] = ownMap(step[field], uid);
      });
      if (step.responseRounds && typeof step.responseRounds === 'object') Object.keys(step.responseRounds).forEach(function(round) {
        var entry = step.responseRounds[round];
        if (!entry || typeof entry !== 'object') return;
        ['answers', 'seen'].forEach(function(field) {
          if (entry[field] && typeof entry[field] === 'object') entry[field] = ownMap(entry[field], uid);
        });
      });
      var result = step.result;
      if (!result || typeof result !== 'object') return;
      ['marks', 'attempts'].forEach(function(field) {
        if (result[field] && typeof result[field] === 'object') result[field] = ownMap(result[field], uid);
      });
      if (typeof result.mk === 'string') result.mk = result.mk.split('').map(function(code, index) { return index === own ? code : '-'; }).join('').replace(/-+$/, '');
      if (typeof result.ak === 'string') result.ak = result.ak.split(',').map(function(code, index) { return index === own ? code : ''; }).join(',').replace(/,+$/, '');
    });
  });
}

function applyDocUpdates(target, updates) {
  Object.keys(updates).forEach(function(key) {
    var value = updates[key];
    var segs = String(key).split('.');
    var node = target;
    for (var i = 0; i < segs.length - 1; i++) {
      var s = segs[i];
      if (!node[s] || typeof node[s] !== 'object' || Array.isArray(node[s])) node[s] = {};
      node = node[s];
    }
    var leaf = segs[segs.length - 1];
    if (value && typeof value === 'object' && value.__op === 'deleteField') delete node[leaf];
    else node[leaf] = value;
  });
  return target;
}

function bumpDocIndex(cache, code, col, id, w, removed) {
  if (!col || !id) return;
  var env = readDocEnvelope(cache, code, col);
  if (!env || !env.d || typeof env.d !== 'object') env = { w: 0, d: {} };
  if (removed) delete env.d[id];
  else env.d[id] = w;
  env.w = nextDocVersion(cache, code);
  writeDocEnvelope(cache, code, col, env);
}

function collectDocEntries(cache, code, entries, actor) {
  var docs = [];
  for (var i = 0; i < entries.length && i < MAX_DGET_DOCS; i++) {
    var tok = cleanDocPath(entries[i] && entries[i].p);
    if (!tok) continue;
    var known = parseInt(entries[i] && entries[i].w, 10) || 0;
    var env = readDocEnvelope(cache, code, tok);
    if (!env) { docs.push({ p: tok, w: 0, missing: true }); continue; }
    if (env.w > known) {
      var body = actor.role === 'participant' && tok === 's' ? projectSessionForParticipant(env.d, actor.uid) : env.d;
      docs.push({ p: tok, w: env.w, d: body });
    } else docs.push({ p: tok, w: env.w });
  }
  return docs;
}

function docGet(cache, code, p, actor) {
  var entries = Array.isArray(p.ps) ? p.ps : [];
  if (!canReadDocEntries(entries, actor)) return out({ ok: false, e: 'denied' });
  if (!rateCheck(cache, actorRateKey(code, actor, 'dget'), PARTICIPANT_READS_PER_MIN)
      || !rateCheck(cache, 'r:' + code + ':read:all', SESSION_READS_PER_MIN)) {
    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  }
  return out({ ok: true, docs: collectDocEntries(cache, code, entries, actor), t: Date.now() });
}

function pathStarts(key, root) {
  return key === root || key.indexOf(root + '.') === 0;
}

function validWsMetricNumber(value, max) {
  return typeof value === 'number' && isFinite(value) && value >= 0 && value <= (max || 100000);
}
// Word Sounds live-progress / probe-result roster leaves (mirror of the shell
// validator in AlloFlowANTI.txt — keep both in sync): structured numbers + an
// activity id from a fixed code-defined set. Every string field is
// pattern-checked, so no free text can travel on these fields.
function validWsProgressValue(value) {
  if (value === null) return true;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var allowed = { kind: 1, activity: 1, correct: 1, total: 1, goal: 1, done: 1, audioStatus: 1, audioReady: 1, audioTotal: 1, audioRequestAt: 1, audioDeliveryAt: 1, at: 1 };
  var keys = Object.keys(value);
  for (var i = 0; i < keys.length; i++) { if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false; }
  if (value.kind != null && value.kind !== 'practice' && value.kind !== 'probe') return false;
  if (value.activity != null && !(typeof value.activity === 'string' && /^[a-z_]{1,32}$/.test(value.activity))) return false;
  if (value.done != null && typeof value.done !== 'boolean') return false;
  if (value.audioStatus != null && ['ready', 'missing', 'runtime', 'unknown', 'checking', 'unsupported', 'damaged', 'blocked', 'requested', 'resending'].indexOf(value.audioStatus) === -1) return false;
  if (value.audioReady != null && !validWsMetricNumber(value.audioReady)) return false;
  if (value.audioTotal != null && !validWsMetricNumber(value.audioTotal)) return false;
  if (value.audioRequestAt != null && !validWsMetricNumber(value.audioRequestAt, 999999999999999)) return false;
  if (value.audioDeliveryAt != null && !validWsMetricNumber(value.audioDeliveryAt, 999999999999999)) return false;
  if (value.correct != null && !validWsMetricNumber(value.correct)) return false;
  if (value.total != null && !validWsMetricNumber(value.total)) return false;
  if (value.goal != null && !validWsMetricNumber(value.goal)) return false;
  if (value.at != null && !validWsMetricNumber(value.at, 999999999999999)) return false;
  return true;
}
function validWsProbeResultValue(value) {
  if (value === null) return true;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var allowed = { activity: 1, correct: 1, total: 1, accuracy: 1, itemsPerMin: 1, elapsed: 1, grade: 1, form: 1, at: 1 };
  var keys = Object.keys(value);
  for (var i = 0; i < keys.length; i++) { if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false; }
  if (value.activity != null && !(typeof value.activity === 'string' && /^[a-z_]{1,32}$/.test(value.activity))) return false;
  if (value.grade != null && !(typeof value.grade === 'string' && /^[A-Za-z0-9 -]{1,16}$/.test(value.grade))) return false;
  if (value.form != null && !(typeof value.form === 'string' && /^[A-Za-z0-9-]{1,8}$/.test(value.form))) return false;
  if (value.correct != null && !validWsMetricNumber(value.correct)) return false;
  if (value.total != null && !validWsMetricNumber(value.total)) return false;
  if (value.accuracy != null && !validWsMetricNumber(value.accuracy)) return false;
  if (value.itemsPerMin != null && !validWsMetricNumber(value.itemsPerMin)) return false;
  if (value.elapsed != null && !validWsMetricNumber(value.elapsed)) return false;
  if (value.at != null && !validWsMetricNumber(value.at, 999999999999999)) return false;
  return true;
}
function validOrganizerProgressValue(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var allowed = { activityId: 1, type: 1, gameType: 1, status: 1, score: 1, correct: 1, total: 1, attempts: 1, at: 1 };
  var keys = Object.keys(value);
  if (keys.length !== 9) return false;
  for (var i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;
  var types = ['venn', 'tchart', 'cesort', 'pipeline', 'conceptmap', 'outline', 'fishbone', 'problemsolution', 'frayer', 'seethinkwonder', 'storymap', 'strandchallenge3d', 'conceptrecall3d', 'palacerecall', 'reflection'];
  var gameTypes = ['vennDiagram', 'tchartSort', 'causeEffectSort', 'pipelineBuilder', 'conceptMapSort', 'outlineSort', 'fishboneSort', 'problemSolutionSort', 'frayerSort', 'seeThinkWonderSort', 'storyMapSort', 'strandChallenge3d', 'strandChallenge3dAttempt', 'conceptRecall', 'conceptRecallAttempt', 'palaceRecall', 'palaceRecallAttempt'];
  if (!(typeof value.activityId === 'string' && /^[A-Za-z0-9:_-]{8,160}$/.test(value.activityId))) return false;
  if (types.indexOf(value.type) === -1) return false;
  if (value.gameType !== null && gameTypes.indexOf(value.gameType) === -1) return false;
  if (['loading', 'ready', 'failed', 'working', 'attempted', 'complete'].indexOf(value.status) === -1) return false;
  if (!validWsMetricNumber(value.score) || !validWsMetricNumber(value.correct) || !validWsMetricNumber(value.total)) return false;
  if (!validWsMetricNumber(value.attempts, 10000) || !validWsMetricNumber(value.at, 999999999999999)) return false;
  return true;
}
function validActivityProgressValue(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var allowed = { version: 1, activityId: 1, kind: 1, status: 1, completed: 1, total: 1, at: 1 };
  var keys = Object.keys(value);
  if (keys.length !== 7) return false;
  for (var i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;
  if (value.version !== 1) return false;
  if (!(typeof value.activityId === 'string' && /^[A-Za-z0-9][A-Za-z0-9:_-]{0,159}$/.test(value.activityId))) return false;
  if (!(typeof value.kind === 'string' && /^[a-z][a-z0-9_]{0,39}$/.test(value.kind))) return false;
  if (['waiting', 'loading', 'ready', 'working', 'opened', 'attempted', 'submitted', 'revised', 'complete', 'failed', 'paused'].indexOf(value.status) < 0) return false;
  if (!validWsMetricNumber(value.completed) || !validWsMetricNumber(value.total) || value.completed > Math.max(value.total, 0)) return false;
  if (!validWsMetricNumber(value.at, 999999999999999) || value.at <= 0) return false;
  return true;
}
function validMailboxImageDeliveryValue(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var allowed = ['version', 'resourceId', 'status', 'loaded', 'total', 'omitted', 'assignmentAt', 'at'];
  var keys = Object.keys(value);
  if (keys.length !== 8 || keys.some(function(key) { return allowed.indexOf(key) < 0; })) return false;
  if (value.version !== 1 || typeof value.resourceId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9:_-]{0,159}$/.test(value.resourceId)) return false;
  if (['loading', 'ready', 'failed'].indexOf(value.status) < 0) return false;
  var validCount = function(n, max) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= 0 && n <= max; };
  if (!validCount(value.total, 100000) || value.total < 1 || !validCount(value.loaded, value.total) || !validCount(value.omitted, value.total - value.loaded)) return false;
  if (value.status === 'ready' && value.loaded !== value.total) return false;
  return validCount(value.assignmentAt, 999999999999999) && validCount(value.at, 999999999999999) && value.at > 0;
}
function validLiveHostPresenceValue(value) {
  if (value === null) return true;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const allowed = { state: 1, heartbeatAt: 1, expiresAt: 1, leaseId: 1 };
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;
  if (value.state !== 'online') return false;
  if (!(typeof value.heartbeatAt === 'number' && isFinite(value.heartbeatAt) && value.heartbeatAt > 0)) return false;
  if (!(typeof value.expiresAt === 'number' && isFinite(value.expiresAt) && value.expiresAt > value.heartbeatAt)) return false;
  if (value.expiresAt - value.heartbeatAt > LIVE_HOST_LEASE_TTL_MS + 10000) return false;
  if (value.leaseId !== null && !(typeof value.leaseId === 'string' && /^[A-Za-z0-9_-]{8,120}$/.test(value.leaseId))) return false;
  return true;
}
function sameParticipantRosterValue(before, after) {
  if (before === after) return true;
  if (!before || !after || typeof before !== 'object' || typeof after !== 'object'
      || Array.isArray(before) !== Array.isArray(after)) return false;
  var keys = Object.keys(before);
  if (keys.length !== Object.keys(after).length) return false;
  for (var i = 0; i < keys.length; i++) {
    if (!Object.prototype.hasOwnProperty.call(after, keys[i])
        || !sameParticipantRosterValue(before[keys[i]], after[keys[i]])) return false;
  }
  return true;
}
function validParticipantReadingTheme(value) {
  return value === null || ['default', 'warm', 'sepia', 'dark', 'highContrast', 'blue', 'green', 'rose', 'dyslexia', 'dim'].indexOf(value) !== -1;
}
function validParticipantReadingFavorites(value) {
  if (value === null) return true;
  if (!Array.isArray(value) || value.length > 10) return false;
  for (var i = 0; i < value.length; i++) {
    if (typeof value[i] !== 'string' || !validParticipantReadingTheme(value[i]) || value.indexOf(value[i]) !== i) return false;
  }
  return true;
}
function validParticipantRosterField(field, value, uid) {
  if (value && typeof value === 'object' && value.__op === 'deleteField') return field !== 'uid' && !Array.isArray(value) && Object.keys(value).length === 1;
  if (field === 'uid') return value === uid;
  if (field === 'name') return typeof value === 'string' && value.length <= 40;
  if (field === 'joinedAt') return typeof value === 'string' && value.length <= 40;
  if (field === 'status') return value === 'active';
  if (field === 'xp') return typeof value === 'number' && isFinite(value) && value >= 0 && value <= 10000000;
  if (field === 'signal') return value === null || value === 'stuck' || value === 'slow' || value === 'repeat' || value === 'ready';
  if (field === 'signalAt' || field === 'viewingAt' || field === 'viewingResourceAt' || field === 'lastSeen') return value === null || (typeof value === 'number' && isFinite(value) && value >= 0); // Presence heartbeat (2026-07-16): lastSeen is a ms timestamp, validated like signalAt/viewingAt
  if (field === 'viewingResourceId') return value === null || (typeof value === 'string' && value.length <= 100);
  if (field === 'viewingResourceStatus') return value === null || value === 'loading' || value === 'ready' || value === 'failed';
  if (field === 'wsProgress') return validWsProgressValue(value);
  if (field === 'wsProbeResult') return validWsProbeResultValue(value);
  if (field === 'organizerProgress') return validOrganizerProgressValue(value);
  if (field === 'activityProgress') return validActivityProgressValue(value);
  if (field === 'imageDelivery') return validMailboxImageDeliveryValue(value);
  if (field === 'readingTheme') return validParticipantReadingTheme(value);
  if (field === 'readingThemeFavorites') return validParticipantReadingFavorites(value);
  if (field === 'readingPreferenceAt') return value === null || validWsMetricNumber(value, 999999999999999);
  return false;
}
function validQuizResponseReceipt(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var allowed = { activityId: 1, questionIndex: 1, questionIndexes: 1, submittedAt: 1, flow: 1 };
  var keys = Object.keys(value);
  if (keys.length !== 4 && keys.length !== 5) return false;
  for (var i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;
  if (!(typeof value.activityId === 'string'
      && value.activityId.length >= 1
      && value.activityId.length <= 120)) return false;
  if (!(typeof value.questionIndex === 'number'
      && isFinite(value.questionIndex)
      && Math.floor(value.questionIndex) === value.questionIndex
      && value.questionIndex >= 0
      && value.questionIndex <= 9999)) return false;
  if (Object.prototype.hasOwnProperty.call(value, 'questionIndexes')) {
    if (!Array.isArray(value.questionIndexes)
        || value.questionIndexes.length < 1
        || value.questionIndexes.length > 128) return false;
    var seen = {};
    for (var q = 0; q < value.questionIndexes.length; q++) {
      var questionIndex = value.questionIndexes[q];
      if (!(typeof questionIndex === 'number'
          && isFinite(questionIndex)
          && Math.floor(questionIndex) === questionIndex
          && questionIndex >= 0
          && questionIndex <= 9999)) return false;
      if (seen[questionIndex]) return false;
      seen[questionIndex] = true;
    }
    if (!seen[value.questionIndex]) return false;
  }
  if (!(typeof value.submittedAt === 'number'
      && isFinite(value.submittedAt)
      && value.submittedAt > 0)) return false;
  return value.flow === 'assessment' || value.flow === 'presentation';
}
function validQuizTeam(value) {
  return value === 'Red' || value === 'Blue' || value === 'Green' || value === 'Yellow';
}
function validConceptQuestAction(value, uid) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var keys = Object.keys(value);
  var allowed = { abilityId: 1, roleId: 1, answerIndex: 1, submittedAt: 1, supportId: 1, supportTargetUid: 1, turnKey: 1 };
  for (var i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;
  if (value.turnKey != null && (typeof value.turnKey !== 'string' || value.turnKey.length > 160)) return false;
  if (['analyze', 'explain', 'connect', 'question'].indexOf(value.abilityId) === -1) return false;
  if (value.roleId != null && value.roleId !== '' && ['analyst', 'explainer', 'connector', 'investigator'].indexOf(value.roleId) === -1) return false;
  var hasSupport = value.supportId != null || value.supportTargetUid != null;
  if (hasSupport && ['clarify', 'guard', 'encourage'].indexOf(value.supportId) === -1) return false;
  if (hasSupport && (typeof value.supportTargetUid !== 'string'
      || !/^[A-Za-z0-9_-]{1,128}$/.test(value.supportTargetUid)
      || value.supportTargetUid === uid)) return false;
  return typeof value.answerIndex === 'number' && isFinite(value.answerIndex)
    && Math.floor(value.answerIndex) === value.answerIndex
    && value.answerIndex >= 0 && value.answerIndex <= 5
    && typeof value.submittedAt === 'number' && isFinite(value.submittedAt) && value.submittedAt > 0;
}
function validConnectedEscapeAction(value, attemptId) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var allowed = ['attemptId', 'requestId', 'nodeId', 'kind', 'value'];
  return Object.keys(value).every(function(key) { return allowed.indexOf(key) !== -1; })
    && ['__proto__', 'constructor', 'prototype'].indexOf(value.requestId) === -1
    && ['constructor', 'prototype'].indexOf(value.nodeId) === -1
    && value.attemptId === attemptId && typeof value.attemptId === 'string' && /^[A-Za-z0-9_-]{1,160}$/.test(value.attemptId)
    && typeof value.requestId === 'string' && /^[A-Za-z0-9_-]{1,160}$/.test(value.requestId)
    && typeof value.nodeId === 'string' && /^[a-z][a-z0-9_-]{0,39}$/.test(value.nodeId)
    && ['interact', 'hint'].indexOf(value.kind) !== -1
    && typeof value.value === 'string' && /^[0-9,]{0,40}$/.test(value.value);
}
function validLessonBoardAction(value, state) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  var keys = Object.keys(value), allowed = ['attemptId', 'turn', 'requestId', 'kind', 'targetId', 'value'];
  if (keys.length !== 6 || keys.some(function(key) { return allowed.indexOf(key) < 0; })) return false;
  var all = state.teamProgress && state.teamProgress.All || {}, run = all.boardRuns && all.boardRuns[state.attemptId] || {};
  var step = run.steps && run.steps['t' + run.turn] || {};
  if (value.attemptId !== state.attemptId || typeof value.attemptId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(value.attemptId)
    || typeof value.turn !== 'number' || value.turn % 1 !== 0 || value.turn !== run.turn || value.turn < 0 || value.turn >= 48
    || typeof value.requestId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(value.requestId) || ['__proto__','constructor','prototype'].indexOf(value.requestId) >= 0
    || typeof value.targetId !== 'string' || !/^[a-z][a-z0-9_-]{0,39}$/.test(value.targetId) || ['constructor','prototype'].indexOf(value.targetId) >= 0 || typeof value.value !== 'string') return false;
  if (step.retryRound > 0 && value.requestId.indexOf('r' + step.retryRound + '_') !== 0) return false;
  return step.phase === 'choose' && value.kind === 'vote' && value.value === ''
    || step.phase === 'answer' && value.kind === 'answer' && value.targetId === step.targetId && /^[0-9,]{1,24}$/.test(value.value);
}
function validBridgeReaction(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (Object.keys(value).length !== 2) return false;
  return ['\uD83D\uDC4D', '\uD83E\uDD14', '\u2753'].indexOf(value.emoji) !== -1
    && typeof value.timestamp === 'number' && isFinite(value.timestamp)
    && Math.floor(value.timestamp) === value.timestamp
    && value.timestamp > 0 && value.timestamp <= 999999999999999;
}

function participantCanPatchSession(updates, uid, sessionData) {
  var keys = Object.keys(updates);
  var rosterRoot = 'roster.' + uid;
  var receiptRoot = 'quizState.responseReceipts.' + uid;
  var teamRoot = 'quizState.teams.' + uid;
  var voteRoot = 'democracy.votes.' + uid;
  var rosterFields = {
    uid: 1, name: 1, joinedAt: 1, status: 1, xp: 1,
    signal: 1, signalAt: 1, viewingResourceId: 1, viewingResourceAt: 1, viewingResourceStatus: 1, viewingAt: 1,
    wsProgress: 1, wsProbeResult: 1, organizerProgress: 1, activityProgress: 1, imageDelivery: 1, lastSeen: 1,
    readingTheme: 1, readingThemeFavorites: 1, readingPreferenceAt: 1
  };
  var questState = sessionData && sessionData.escapeRoomState || {};
  var legacyEscapeActive = !!(sessionData && sessionData.escapeRoomState
    && sessionData.escapeRoomState.isActive !== false
    && (!questState.mode || questState.mode === 'escape-room'));
  var reactionRoot = 'bridgeReactions.' + uid;
  var roots = [
    'escapeRoomState.teams.' + uid
  ];
  if (legacyEscapeActive) roots.push('escapeRoomState.teamProgress');
  var currentQuest = questState.conceptQuest || {};
  var turnScoped = questState.mode === 'concept-quest' && currentQuest.actionSchema === 1;
  var questVoteTurnLeaf = 'escapeRoomState.teamProgress.All.questVoteTurns.' + uid;
  var questVoteLeaf = 'escapeRoomState.teamProgress.All.questVotes.' + uid;
  var questActionLeaf = 'escapeRoomState.teamProgress.All.questActions.' + uid;
  var questRoleLeaf = 'escapeRoomState.teamProgress.All.questRoles.' + uid;
  var questCollectionRoots = [
    'escapeRoomState.teamProgress.All.questVotes',
    'escapeRoomState.teamProgress.All.questVoteTurns',
    'escapeRoomState.teamProgress.All.questActions',
    'escapeRoomState.teamProgress.All.questRoles'
  ];
  var escapeTeamLeaf = 'escapeRoomState.teams.' + uid;
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    // A reaction is one fixed-shape leaf, matching the Firestore rule.
    if (pathStarts(key, reactionRoot)) {
      if (key !== reactionRoot || !validBridgeReaction(updates[key])) return false;
      continue;
    }
    if (questState.mode === 'lesson-board' && pathStarts(key, 'escapeRoomState')) {
      if (questState.isActive !== true || !sessionData.roster || !Object.prototype.hasOwnProperty.call(sessionData.roster, uid)) return false;
      if (key === escapeTeamLeaf && updates[key] === 'All') continue;
      if (key === 'escapeRoomState.teamProgress.All.boardActions.' + uid && questState.isPaused !== true
        && questState.teams && questState.teams[uid] === 'All' && validLessonBoardAction(updates[key], questState)) continue;
      return false;
    }
    if (questState.mode === 'connected-room' && pathStarts(key, 'escapeRoomState')) {
      if (questState.isActive !== true || !sessionData.roster || !Object.prototype.hasOwnProperty.call(sessionData.roster, uid)) return false;
      if (key === escapeTeamLeaf && updates[key] === 'All') continue;
      if (key === 'escapeRoomState.teamProgress.All.connectedActions.' + uid
          && questState.isPaused !== true && questState.teams && questState.teams[uid] === 'All'
          && validConnectedEscapeAction(updates[key], questState.attemptId)) continue;
      return false;
    }
    var isQuestCollectionPatch = false;
    for (var q = 0; q < questCollectionRoots.length; q++) {
      if (pathStarts(key, questCollectionRoots[q])) { isQuestCollectionPatch = true; break; }
    }
    if (isQuestCollectionPatch) {
      if (key === questVoteLeaf) {
        if (typeof updates[key] !== 'string' || !/^room-[1-8]$/.test(updates[key])) return false;
        if (turnScoped && (questState.isActive !== true || questState.isPaused === true || currentQuest.phase !== 'explore' || updates[questVoteTurnLeaf] !== currentQuest.turnKey)) return false;
      } else if (key === questVoteTurnLeaf) {
        if (questState.isActive !== true || questState.isPaused === true || currentQuest.phase !== 'explore' || typeof updates[key] !== 'string' || updates[key] !== currentQuest.turnKey) return false;
      } else if (key === questActionLeaf) {
        if (!validConceptQuestAction(updates[key], uid)) return false;
        if (turnScoped && (questState.isActive !== true || questState.isPaused === true || currentQuest.phase !== 'battle' || updates[key].turnKey !== currentQuest.turnKey)) return false;
      } else if (key === questRoleLeaf) {
        if (['analyst', 'explainer', 'connector', 'investigator'].indexOf(updates[key]) === -1) return false;
      } else return false;
      continue;
    }
    // New quests accept only participant-owned leaves, never parent progress maps.
    if (turnScoped && pathStarts(key, 'escapeRoomState.teamProgress')) return false;
    if (pathStarts(key, escapeTeamLeaf)) {
      if (key !== escapeTeamLeaf) return false;
      var isConceptQuest = sessionData && sessionData.escapeRoomState
        && sessionData.escapeRoomState.mode === 'concept-quest';
      if (isConceptQuest ? updates[key] !== 'All'
          : ['Red', 'Blue', 'Green', 'Yellow', 'All'].indexOf(updates[key]) === -1) return false;
      continue;
    }
    if (pathStarts(key, rosterRoot)) {
      // Authorize against the latest cache envelope, read under docWrite's
      // ScriptLock. A replacement is also a deletion of every omitted field.
      var oldRoster = sessionData && Object.prototype.hasOwnProperty.call(sessionData, 'roster') ? sessionData.roster : {};
      if (!oldRoster || typeof oldRoster !== 'object' || Array.isArray(oldRoster)) return false;
      var oldEntry = Object.prototype.hasOwnProperty.call(oldRoster, uid) ? oldRoster[uid] : {};
      if (!oldEntry || typeof oldEntry !== 'object' || Array.isArray(oldEntry)) return false;
      var rest = key === rosterRoot ? '' : key.slice(rosterRoot.length + 1);
      if (rest) {
        var field = rest.split('.')[0];
        if (!Object.prototype.hasOwnProperty.call(rosterFields, field) || rest.indexOf('.') !== -1) return false;
        var leaf = updates[key];
        if (leaf && typeof leaf === 'object' && leaf.__op === 'deleteField') {
          if (!validParticipantRosterField(field, leaf, uid)) return false;
        } else if (!(Object.prototype.hasOwnProperty.call(oldEntry, field) && sameParticipantRosterValue(oldEntry[field], leaf))
            && !validParticipantRosterField(field, leaf, uid)) return false;
      } else {
        var entry = updates[key];
        if (!entry || typeof entry !== 'object' || Array.isArray(entry) || entry.__op === 'deleteField') return false;
        // Root/leaf overlaps have order-dependent replacement semantics.
        for (var overlap = 0; overlap < keys.length; overlap++) {
          if (keys[overlap] !== rosterRoot && pathStarts(keys[overlap], rosterRoot)) return false;
        }
        var entryKeys = Object.keys(oldEntry);
        Object.keys(entry).forEach(function(field) { if (entryKeys.indexOf(field) === -1) entryKeys.push(field); });
        for (var e = 0; e < entryKeys.length; e++) {
          var entryField = entryKeys[e];
          var hadField = Object.prototype.hasOwnProperty.call(oldEntry, entryField);
          var hasField = Object.prototype.hasOwnProperty.call(entry, entryField);
          if (hadField && hasField && sameParticipantRosterValue(oldEntry[entryField], entry[entryField])) continue;
          if (!Object.prototype.hasOwnProperty.call(rosterFields, entryField)) return false;
          if (!hasField) { if (entryField === 'uid') return false; continue; }
          // Nested sentinels are literal data in applyDocUpdates, not deletes.
          var replacement = entry[entryField];
          if (replacement && typeof replacement === 'object' && replacement.__op === 'deleteField') return false;
          if (!validParticipantRosterField(entryField, replacement, uid)) return false;
        }
      }
      continue;
    }
    if (key === receiptRoot) {
      if (!validQuizResponseReceipt(updates[key])) return false;
      continue;
    }
    // Require one atomic fixed-shape receipt. Nested receipt patches cannot be
    // validated in isolation and raw answer fallbacks are intentionally absent
    // from the allowlist.
    if (pathStarts(key, receiptRoot)) return false;
    if (key === teamRoot) {
      if (!validQuizTeam(updates[key])) return false;
      continue;
    }
    if (key === voteRoot) {
      var democracy = sessionData && sessionData.democracy;
      var vote = updates[key];
      if (!democracy || democracy.isActive !== true || democracy.phase !== 'voting'
          || !Array.isArray(democracy.activeOptions) || typeof vote !== 'string'
          || vote.length < 1 || vote.length > 500 || democracy.activeOptions.indexOf(vote) === -1) return false;
      continue;
    }
    // Democracy votes are one fixed-option leaf; maps and nested patches are denied.
    if (pathStarts(key, voteRoot)) return false;
    // Team claims are one atomic enum leaf; maps and nested patches are denied.
    if (pathStarts(key, teamRoot)) return false;
    var allowed = false;
    for (var j = 0; j < roots.length; j++) if (pathStarts(key, roots[j])) { allowed = true; break; }
    if (!allowed) return false;
  }
  return true;
}

function participantCanWritePeer(tok, actor, action, payload) {
  var peer = peerPathParts(tok);
  if (!peer || peer.uid !== actor.uid) return false;
  if (action === 'ddel') return true;
  var allowed = { offer: 1, codename: 1, createdAt: 1, expiresAt: 1, iceFromGuest: 1 };
  var body = action === 'dpatch' ? payload.u : payload.d;
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false;
  var keys = Object.keys(body);
  for (var i = 0; i < keys.length; i++) {
    var top = String(keys[i]).split('.')[0];
    if (!Object.prototype.hasOwnProperty.call(allowed, top)) return false;
  }
  return true;
}

function docWrite(cache, code, action, p, actor, props, secret) {
  var tok = cleanDocPath(p.p);
  if (!tok) return out({ ok: false, e: 'bad-path' });
  var updates = p.u;
  if (action === 'dpatch' && !validatePatchUpdates(updates)) return out({ ok: false, e: 'bad-data' });
  if (action === 'dset' && !validateJsonValue(p.d === undefined ? null : p.d, 0)) return out({ ok: false, e: 'bad-data' });

  if (actor.role === 'participant') {
    if (tok === 's') {
      if (action !== 'dpatch') return out({ ok: false, e: 'denied' });
    } else if (!participantCanWritePeer(tok, actor, action, p)) {
      return out({ ok: false, e: 'denied' });
    }
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(LIVE_WRITE_LOCK_MS)) return out({ ok: false, e: 'busy' });
  try {
    var remaining;
    if (props && tok === 's' && action === 'dset') {
      var live = sessionMarker(props.getProperty('sess_' + code), Date.now());
      if (!live || live.k !== secret) return out({ ok: false, e: 'no-session' });
      remaining = Math.max(1, Math.floor((live.expiresAt - Date.now()) / 1000));
    }
    var limit = actor.role === 'teacher' ? RATE_LIMIT_MSGS : PARTICIPANT_WRITES_PER_MIN;
    if (!rateCheck(cache, actorRateKey(code, actor, 'doc'), limit)) {
      return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
    }
    var current = readDocEnvelope(cache, code, tok);
    if (actor.role === 'participant' && tok === 's' && current
        && (!current.d || typeof current.d !== 'object' || Array.isArray(current.d))) {
      return out({ ok: false, e: 'denied' });
    }
    if (actor.role === 'participant' && tok === 's'
        && !participantCanPatchSession(updates, actor.uid, current && current.d)) {
      return out({ ok: false, e: 'denied' });
    }
    if (p.xw !== undefined) {
      var actual = current ? (parseInt(current.w, 10) || 0) : 0;
      if ((parseInt(p.xw, 10) || 0) !== actual) return out({ ok: false, e: 'conflict', w: actual });
    }
    var peer = peerPathParts(tok);
    if (action === 'ddel') {
      cache.remove('d:' + code + ':' + tok);
      if (peer) bumpDocIndex(cache, code, peer.col, peer.uid, 0, true);
      return out({ ok: true, t: Date.now() });
    }
    if (action === 'dset') {
      var data = p.d === undefined ? null : p.d;
      if (p.merge && current && current.d && typeof current.d === 'object' && !Array.isArray(current.d)
          && data && typeof data === 'object' && !Array.isArray(data)) {
        var mergedData = current.d;
        Object.keys(data).forEach(function(k) {
          if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
          mergedData[k] = data[k];
        });
        data = mergedData;
      }
      var env = { w: nextDocVersion(cache, code), d: data };
      if (!writeDocEnvelope(cache, code, tok, env, remaining)) return out({ ok: false, e: 'too-big' });
      if (peer) bumpDocIndex(cache, code, peer.col, peer.uid, env.w, false);
      return out({ ok: true, w: env.w, t: Date.now() });
    }
    if (!current || !current.d || typeof current.d !== 'object') return out({ ok: false, e: 'no-doc' });
    var patched = applyDocUpdates(current.d, updates);
    var env2 = { w: nextDocVersion(cache, code), d: patched };
    if (!writeDocEnvelope(cache, code, tok, env2, remaining)) return out({ ok: false, e: 'too-big' });
    if (peer) bumpDocIndex(cache, code, peer.col, peer.uid, env2.w, false);
    var responseData = actor.role === 'participant' && tok === 's' ? projectSessionForParticipant(env2.d, actor.uid) : env2.d;
    return out({ ok: true, w: env2.w, d: responseData, t: Date.now() });
  } finally { lock.releaseLock(); }
}
// Full mailbox storage. Only the app-created files exposed by drive.file are
// accessible. The root ID comes from Script Properties, never an HTTP request.
var mbRootFolder_;
var MB_FOLDER_MIME = 'application/vnd.google-apps.folder';
var MB_FIELDS = 'id,name,mimeType,ownedByMe,shared,trashed,parents,createdTime,webViewLink';

function mailboxDelivery_() {
  var forms = false;
  try {
    var scopes = ScriptApp.getAuthorizationInfo(ScriptApp.AuthMode.FULL).getAuthorizedScopes();
    forms = scopes.indexOf('https://www.googleapis.com/auth/forms') !== -1;
  } catch (_) {}
  return SUPPORTED_DELIVERY.filter(function(name) { return name !== 'form' || forms; });
}

function mbDriveError_(reason, status) {
  var err = new Error(reason);
  err.code = reason;
  err.status = status;
  return err;
}

function mbDriveRequest_(method, id, query, body, contentType) {
  if (id && !/^[A-Za-z0-9_-]{1,200}$/.test(id)) throw mbDriveError_('drive-folder');
  var path = (query.uploadType ? '/upload' : '') + '/drive/v3/files' + (id ? '/' + id : '');
  var params = Object.keys(query).map(function(key) {
    return key + '=' + encodeURIComponent(String(query[key]));
  }).join('&');
  var options = { method: method, followRedirects: false, muteHttpExceptions: true };
  if (body !== undefined) {
    options.contentType = contentType || 'application/json; charset=UTF-8';
    options.payload = contentType ? body : JSON.stringify(body);
  }
  var response;
  try {
    options.headers = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() };
    response = UrlFetchApp.fetch('https://www.googleapis.com' + path + (params ? '?' + params : ''), options);
  } catch (_) { throw mbDriveError_('drive-unreachable'); }
  var status = response.getResponseCode();
  var text = response.getContentText();
  if (status < 200 || status >= 300) {
    // Do not send Google's error text (which can include file IDs) to callers.
    var reason = status === 404 ? 'drive-folder' : status === 401 || status === 403 ? 'drive-permission' : 'drive-error';
    if (status === 403 && /accessNotConfigured|SERVICE_DISABLED/.test(text)) reason = 'drive-disabled';
    if (status === 429 || /rateLimitExceeded|userRateLimitExceeded/.test(text)) reason = 'drive-busy';
    if (/storageQuotaExceeded/.test(text)) reason = 'drive-full';
    throw mbDriveError_(reason, status);
  }
  if (query.alt === 'media') return text;
  if (!text && method === 'delete') return {};
  try { return JSON.parse(text, function(k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); }
  catch (_) { throw mbDriveError_('drive-error'); }
}

function mbPrivateItem_(meta, parent, folder) {
  if (!meta || !/^[A-Za-z0-9_-]{1,200}$/.test(meta.id || '') || !meta.mimeType
      || (meta.mimeType === MB_FOLDER_MIME) !== folder || meta.ownedByMe !== true
      || meta.shared !== false || meta.trashed !== false
      || (parent && (!Array.isArray(meta.parents) || meta.parents.indexOf(parent) === -1))) {
    throw mbDriveError_('drive-folder');
  }
  return meta;
}

function mbDriveUpload_(bytes, sourceMime, name, targetMime, parent, submissionSource) {
  var boundary = 'alloflow-' + Utilities.getUuid();
  var meta = { name: name, mimeType: targetMime, parents: [parent] };
  // Tag just the server-verified assignment or session ID. A rescan can
  // restore a class filter without downloading every student's answers.
  if (submissionSource) meta.appProperties = { mailboxSource: submissionSource };
  var contentMime = /^text\//i.test(sourceMime) && sourceMime.indexOf('charset=') === -1 ? (sourceMime + '; charset=UTF-8') : sourceMime;
  var head = '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'
    + JSON.stringify(meta) + '\r\n--' + boundary + '\r\nContent-Type: ' + contentMime + '\r\n\r\n';
  var tail = '\r\n--' + boundary + '--\r\n';
  var payload = Utilities.newBlob(head).getBytes().concat(bytes, Utilities.newBlob(tail).getBytes());
  var created = mbDriveRequest_('post', '', { uploadType: 'multipart', fields: MB_FIELDS }, payload, 'multipart/related; boundary=' + boundary);
  return mbPrivateItem_(created, parent, false);
}

function mbDriveFile_(meta, parent) {
  mbPrivateItem_(meta, parent, false);
  return {
    getId: function() { return meta.id; },
    getName: function() { return meta.name; },
    getSubmissionSource: function() { return meta.appProperties && meta.appProperties.mailboxSource; },
    getDateCreated: function() { return new Date(meta.createdTime); },
    getUrl: function() { return meta.webViewLink || ('https://drive.google.com/open?id=' + meta.id); },
    getBlob: function() {
      return { getDataAsString: function() { return mbDriveRequest_('get', meta.id, { alt: 'media' }); } };
    },
    setContent: function(text) {
      var updated = mbDriveRequest_('patch', meta.id, { uploadType: 'media', fields: MB_FIELDS },
        Utilities.newBlob(String(text)).getBytes(), meta.mimeType);
      mbPrivateItem_(updated, parent, false);
      return this;
    },
    setTrashed: function() { mbDriveRequest_('patch', meta.id, { fields: 'id' }, { trashed: true }); }
  };
}

// Fetch Drive list pages lazily, so a time-limited submission scan can stop
// without loading the whole folder. Names used for lookups are script-generated.
function mbDriveFiles_(parent, name, folders, submissionsOnly) {
  var q = "'" + parent + "' in parents and trashed = false and 'me' in owners and mimeType "
    + (folders ? '=' : '!=') + " '" + MB_FOLDER_MIME + "'";
  if (name) q += " and name = '" + name.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
  if (submissionsOnly) q += " and name contains 'submission-'";
  var list = [], page = '', index = 0, first = true;
  var visited = Object.create(null);
  function hasNext() {
    while ((first || page) && (name || index >= list.length)) {
      var query = { q: q, spaces: 'drive', fields: 'nextPageToken,incompleteSearch,files(' + MB_FIELDS + (submissionsOnly ? ',appProperties' : '') + ')', pageSize: name ? 2 : 100 };
      if (page) query.pageToken = page;
      var result = mbDriveRequest_('get', '', query);
      if (!result || !Array.isArray(result.files) || result.incompleteSearch) throw mbDriveError_('drive-error');
      page = result.nextPageToken || '';
      if (page && (typeof page !== 'string' || visited[page])) throw mbDriveError_('drive-error');
      if (page) visited[page] = true;
      // A continuation token alone does not prove that two files matched.
      // Finish an exact-name query before returning the only match. Keep
      // submission scans lazy so the time-limited reader can stop early.
      list = name ? list.concat(result.files) : result.files;
      first = false;
      index = 0;
      if (name && list.length > 1) throw mbDriveError_('drive-duplicate');
    }
    return index < list.length;
  }
  return { hasNext: hasNext, next: function() {
    if (!hasNext()) throw mbDriveError_('drive-error');
    var item = mbPrivateItem_(list[index++], parent, folders);
    if (name && item.name !== name) throw mbDriveError_('drive-error');
    return folders ? mbDriveFolder_(item) : mbDriveFile_(item, parent);
  } };
}

function mbDriveFolder_(meta) {
  var id = mbPrivateItem_(meta, '', true).id;
  return {
    getId: function() { return id; },
    getFilesByName: function(name) { return mbDriveFiles_(id, name, false); },
    getFoldersByName: function(name) { return mbDriveFiles_(id, name, true); },
    getFiles: function() { return mbDriveFiles_(id, '', false); },
    searchFiles: function() { return mbDriveFiles_(id, '', false, true); },
    createFolder: function(name) {
      var folder = mbDriveRequest_('post', '', { fields: MB_FIELDS }, { name: name, mimeType: MB_FOLDER_MIME, parents: [id] });
      return mbDriveFolder_(mbPrivateItem_(folder, id, true));
    },
    createFile: function(name, text, mime, submissionSource) {
      var blob = typeof name === 'string' ? Utilities.newBlob(text, mime, name) : name;
      var type = blob.getContentType();
      var file = mbDriveUpload_(blob.getBytes(), type, blob.getName(), type.split(';')[0], id, submissionSource);
      return mbDriveFile_(file, id);
    }
  };
}

// Never select a folder by its display name. A fresh project creates one
// private root. Older deployments must deliberately bind their existing ID.
function packFolder() {
  if (mbRootFolder_) return mbRootFolder_;
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('mailbox_folder_id');
  if (!id) {
    var lock = LockService.getScriptLock();
    var alreadyLocked = lock.hasLock();
    if (!alreadyLocked && !lock.tryLock(5000)) throw mbDriveError_('drive-busy');
    try {
      id = props.getProperty('mailbox_folder_id');
      if (!id) {
        if (props.getProperty('mailbox_new_folder') !== '1') throw mbDriveError_('drive-migration');
        var created = mbDriveRequest_('post', '', { fields: MB_FIELDS }, { name: FOLDER_NAME, mimeType: MB_FOLDER_MIME });
        id = mbPrivateItem_(created, '', true).id;
        props.setProperty('mailbox_folder_id', id);
        props.deleteProperty('mailbox_new_folder');
      }
    } finally { if (!alreadyLocked) lock.releaseLock(); }
  }
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(id) || id === 'root') throw mbDriveError_('drive-folder');
  var meta = mbPrivateItem_(mbDriveRequest_('get', id, { fields: MB_FIELDS }), '', true);
  if (meta.id !== id) throw mbDriveError_('drive-folder');
  mbRootFolder_ = mbDriveFolder_(meta);
  return mbRootFolder_;
}

// Editor-only opt-in for an older project with no files to migrate.
function startNewMailboxFolder() {
  requireMailboxOwner_();
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('mailbox_folder_id')) throw new Error('A mailbox folder is already connected.');
  if (!props.getProperty('admin')) throw new Error('Run setupMailboxOwner first.');
  props.setProperty('mailbox_new_folder', '1');
  packFolder();
  return 'Private folder created. Run the Drive test before sharing links.';
}

// Editor-only, on demand. Authentication and rotation never write credentials.
function saveMailboxRecoveryNote() {
  requireMailboxOwner_();
  var token = PropertiesService.getScriptProperties().getProperty('admin');
  if (!isToken(token, 24, 96)) throw new Error('Run setupMailboxOwner first.');
  var body = 'AlloFlow Class Mailbox teacher token. Keep this file private.\n\n' + token
    + '\n\nSaved ' + new Date().toISOString() + '. After a rotation, replace this note using saveMailboxRecoveryNote.';
  replacePackFileV7('ADMIN-TOKEN (do not share).txt', body, 'text/plain');
  return 'Private recovery note saved. Replace it if you rotate the teacher token.';
}

function checkMailboxDrive_() {
  var testFile, failure = '';
  try {
    var folder = packFolder();
    var marker = 'AlloFlow temporary check ' + Utilities.getUuid();
    var name = 'alloflow-check-' + Utilities.getUuid() + '.txt';
    testFile = folder.createFile(name, marker, 'text/plain');
    if (testFile.getBlob().getDataAsString() !== marker) throw mbDriveError_('drive-read');
    // A folder visible by ID alone is insufficient for pack and inbox lookups.
    var found = folder.getFilesByName(name);
    if (!found.hasNext() || found.next().getId() !== testFile.getId()) throw mbDriveError_('drive-read');
  } catch (err) {
    failure = /^drive-[a-z]+$/.test(err.code || '') ? err.code : 'drive-error';
  } finally {
    if (testFile) {
      try {
        // Only the disposable file returned by this invocation's create request.
        mbDriveRequest_('delete', testFile.getId(), {});
      } catch (_) { failure = 'drive-cleanup'; }
    }
  }
  if (failure) return { ok: false, e: failure, drive: false };
  return { ok: true, drive: true, forms: mailboxDelivery_().indexOf('form') !== -1 };
}

function testMailboxDrive() {
  requireMailboxOwner_();
  var result = checkMailboxDrive_();
  if (!result.ok) throw new Error('Mailbox storage check failed (' + result.e + '). See the setup guide.');
  return 'Drive write, read, lookup and cleanup verified.';
}

function findPackFile(id) {
  var it = packFolder().getFilesByName('pack-' + id + '.json');
  return it.hasNext() ? it.next() : null;
}

// v7 pack storage: manifests stay small and each download reads only one
// Drive chunk.
function findNamedPackFileV7(name) {
  var it = packFolder().getFilesByName(name);
  return it.hasNext() ? it.next() : null;
}

function packChunkNameV7(id, part) {
  return 'pack-' + id + '-' + part + '.txt';
}

function replacePackFileV7(name, body, mime) {
  var existing = findNamedPackFileV7(name);
  if (existing) existing.setContent(body);
  else packFolder().createFile(name, body, mime);
}

// v10+: durable, assignment-scoped collaboration sidecars. Word Cloud and
// Rating share the same pseudonymous response map and mailbox lifecycle; neither
// depends on a teacher browser being online.
function normalizeAssignmentRatingLabels(value, minValue, maxValue) {
  var source = value;
  if (typeof source === 'string') {
    try { source = JSON.parse(source, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { source = []; }
  }
  var labels = [];
  for (var rating = minValue; rating <= maxValue; rating++) {
    var raw = Array.isArray(source)
      ? source[rating - minValue]
      : (source && typeof source === 'object' ? source[String(rating)] : '');
    labels.push(String(raw || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40));
  }
  return labels;
}

function normalizeAssignmentActivityConfig(value, expiresAt) {
  var source = value;
  if (typeof source === 'string') {
    try { source = JSON.parse(source, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return null; }
  }
  if (!source || typeof source !== 'object' || Array.isArray(source)) return null;
  var activityId = String(source.activityId || '');
  if (!/^AC-[0-9a-f-]{36}$/i.test(activityId)) return null;
  var prompt = String(source.prompt || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240);
  if (!prompt) return null;
  var minParticipants = Math.max(3, Math.min(10, parseInt(source.minParticipants, 10) || 3));
  if (source.type === 'rating') {
    var minValue = source.minValue == null ? 1 : Number(source.minValue);
    var maxValue = source.maxValue == null ? 5 : Number(source.maxValue);
    if (!isFinite(minValue) || Math.floor(minValue) !== minValue || minValue < 1 || minValue > 9
        || !isFinite(maxValue) || Math.floor(maxValue) !== maxValue || maxValue < 2 || maxValue > 10
        || minValue >= maxValue) return null;
    return {
      v: 1,
      activityId: activityId,
      type: 'rating',
      delivery: 'shared_async',
      prompt: prompt,
      minParticipants: minParticipants,
      responseLimit: 1,
      minValue: minValue,
      maxValue: maxValue,
      labels: normalizeAssignmentRatingLabels(source.labels, minValue, maxValue),
      expiresAt: String(expiresAt || source.expiresAt || '')
    };
  }
  if (source.type === 'signup') {
    // Sign-up sheet: options carry a CAPACITY and claiming is exclusive.
    var suIdMode = String(source.identityMode || '');
    if (suIdMode !== 'anonymous' && suIdMode !== 'codename' && suIdMode !== 'real_name') return null;
    var suRaw = Array.isArray(source.options) ? source.options : [];
    var suOptions = [];
    for (var si = 0; si < suRaw.length && suOptions.length < MAX_POLL_OPTIONS; si++) {
      var suLabel = normalizeAssignmentBoardItemText(suRaw[si] && suRaw[si].label).slice(0, 80);
      if (!suLabel) continue;
      var cap = parseInt(suRaw[si] && suRaw[si].capacity, 10);
      if (!isFinite(cap) || cap < 1) cap = 1;
      cap = Math.min(cap, MAX_SIGNUP_CAPACITY);
      suOptions.push({ id: 'o' + (suOptions.length + 1), label: suLabel, capacity: cap });
    }
    if (!suOptions.length) return null;
    var perPerson = parseInt(source.maxPerPerson, 10);
    if (!isFinite(perPerson) || perPerson < 1) perPerson = 1;
    perPerson = Math.min(perPerson, suOptions.length);
    var suCloses = String(source.closesAt || expiresAt || source.expiresAt || '');
    return {
      v: 1,
      activityId: activityId,
      type: 'signup',
      delivery: 'shared_async',
      prompt: prompt,
      identityMode: suIdMode,
      options: suOptions,
      maxPerPerson: perPerson,
      // A sign-up sheet is USELESS if nobody can see what is left, so unlike
      // the other types remaining counts are public from the first claim.
      minParticipants: minParticipants,
      closesAt: suCloses,
      deleteAt: String(source.deleteAt || ''),
      expiresAt: suCloses
    };
  }
  if (source.type === 'survey') {
    // Multi-question survey: several items answered in ONE submission. This is
    // the piece none of the single-prompt types could provide — a Likert scale
    // is only a measurement across >=2 items, and pre/post comparison needs
    // the same instrument delivered as one thing, not eight loose activities.
    var svIdMode = String(source.identityMode || '');
    // No default. Identity is a privacy decision (same discipline as the
    // availability poll): an unset or unknown mode is a rejected config.
    if (svIdMode !== 'anonymous' && svIdMode !== 'codename' && svIdMode !== 'real_name') return null;
    var svItems = normalizeSurveyItems(source.items);
    if (!svItems) return null;
    var svCloses = String(source.closesAt || expiresAt || source.expiresAt || '');
    // Optional study information sheet, shown to respondents above the
    // questions: who is asking and what the answers are for. Informational
    // only — consent itself is collected OUTSIDE the app by design.
    var svInfo = String(source.info || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600);
    return {
      v: 1,
      activityId: activityId,
      type: 'survey',
      delivery: 'shared_async',
      prompt: prompt,
      info: svInfo,
      identityMode: svIdMode,
      items: svItems,
      minParticipants: minParticipants,
      closesAt: svCloses,
      deleteAt: String(source.deleteAt || ''),
      expiresAt: svCloses
    };
  }
  if (source.type === 'availability') {
    // Scheduling poll (docs/availability_poll_spec.md). Option labels are the
    // organizer's OWN text: no date parsing and no timezones by design (spec §8).
    var idMode = String(source.identityMode || '');
    // No default. Identity is a privacy decision, and a default is the thing
    // nobody notices, so an unset or unknown mode is a rejected config.
    if (idMode !== 'anonymous' && idMode !== 'codename' && idMode !== 'real_name') return null;
    var rawOptions = Array.isArray(source.options) ? source.options : [];
    var options = [];
    for (var oi = 0; oi < rawOptions.length && options.length < MAX_POLL_OPTIONS; oi++) {
      var optLabel = normalizeAssignmentBoardItemText(rawOptions[oi] && rawOptions[oi].label).slice(0, 80);
      if (!optLabel) continue;
      // Ids are GENERATED, never taken from input, so no client can address a
      // slot that is not on the ballot.
      options.push({ id: 'o' + (options.length + 1), label: optLabel });
    }
    if (options.length < 2) return null;
    // Two dates (spec §4): closesAt stops collection, deleteAt erases rows.
    // An incoming expiresAt maps to closesAt for back-compatibility.
    var closesAt = String(source.closesAt || expiresAt || source.expiresAt || '');
    return {
      v: 1,
      activityId: activityId,
      type: 'availability',
      delivery: 'shared_async',
      prompt: prompt,
      identityMode: idMode,
      options: options,
      allowMaybe: source.allowMaybe !== false,
      multiSelect: source.multiSelect !== false,
      minParticipants: minParticipants,
      closesAt: closesAt,
      deleteAt: String(source.deleteAt || ''),
      expiresAt: closesAt
    };
  }
  if (source.type === 'question_board') {
    // Driving Questions Board (DRIVING_QUESTIONS_BOARD_SPEC.md §4). Shares the
    // pseudonymous response map and Drive-backed lifecycle with word_cloud, but
    // a student posts MANY questions across a unit rather than one term, so the
    // row holds an items array instead of a single text field (spec §2.1).
    var boardReveal = source.revealPolicy === 'teacher_review' ? 'teacher_review' : 'auto_publish';
    var perStudent = parseInt(source.itemsPerStudent, 10);
    if (!isFinite(perStudent)) perStudent = 5;
    perStudent = Math.max(1, Math.min(MAX_BOARD_ITEMS_PER_STUDENT, perStudent));
    var boardCap = parseInt(source.boardCap, 10);
    if (!isFinite(boardCap)) boardCap = 400;
    boardCap = Math.max(1, Math.min(MAX_BOARD_ITEMS, boardCap));
    return {
      v: 1,
      activityId: activityId,
      type: 'question_board',
      delivery: 'shared_async',
      prompt: prompt,
      revealPolicy: boardReveal,
      minParticipants: minParticipants,
      itemsPerStudent: perStudent,
      boardCap: boardCap,
      expiresAt: String(expiresAt || source.expiresAt || '')
    };
  }
  if (source.type !== 'word_cloud') return null;
  var revealPolicy = source.revealPolicy === 'auto_publish' ? 'auto_publish' : 'teacher_review';
  return {
    v: 1,
    activityId: activityId,
    type: 'word_cloud',
    delivery: 'shared_async',
    prompt: prompt,
    revealPolicy: revealPolicy,
    minParticipants: minParticipants,
    responseLimit: 1,
    expiresAt: String(expiresAt || source.expiresAt || '')
  };
}

function normalizeAssignmentActivityConfigs(value, expiresAt) {
  var source = value;
  if (typeof source === 'string') {
    try { source = JSON.parse(source, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return null; }
  }
  if (source === undefined || source === null) return [];
  var list = Array.isArray(source) ? source : [source];
  if (list.length > MAX_ASSIGNMENT_ACTIVITIES) return null;
  var seen = {};
  var normalized = [];
  for (var i = 0; i < list.length; i++) {
    var config = normalizeAssignmentActivityConfig(list[i], expiresAt);
    if (!config || seen[config.activityId]) return null;
    seen[config.activityId] = true;
    normalized.push(config);
  }
  return normalized;
}

function assignmentActivitiesFromManifest(manifest) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return [];
  if (manifest.activities !== undefined && manifest.activities !== null) {
    return normalizeAssignmentActivityConfigs(manifest.activities, manifest.expiresAt) || [];
  }
  // v10 manifests stored one normalized object under activity.
  return normalizeAssignmentActivityConfigs(manifest.activity, manifest.expiresAt) || [];
}

function assignmentActivityFileName(packId, activityId) {
  return 'activity-' + packId + '-' + activityId + '.json';
}

function findAssignmentActivityFile(packId, activityId) {
  return findNamedPackFileV7(assignmentActivityFileName(packId, activityId));
}

function readPackManifestForActivity(packId) {
  if (!/^PK-[0-9a-f-]{36}$/i.test(packId)) return { error: 'bad-request' };
  var file = findPackFile(packId);
  if (!file) return { error: 'no-pack' };
  var manifest;
  try { manifest = JSON.parse(file.getBlob().getDataAsString(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return { error: 'corrupt' }; }
  if (manifest.expiresAt && Date.parse(manifest.expiresAt) <= Date.now()) return { error: 'expired' };
  return { manifest: manifest };
}

function assignmentActivityContext(p, requirePackSecret) {
  var packId = String(p.id || '');
  var activityId = String(p.aid || '');
  var found = readPackManifestForActivity(packId);
  if (found.error) return found;
  var manifest = found.manifest;
  if (requirePackSecret && !mbTimingSafeEq_(String(p.k || ''), String(manifest.k || ''))) return { error: 'denied' };
  var activities = assignmentActivitiesFromManifest(manifest);
  var config = null;
  for (var i = 0; i < activities.length; i++) {
    if (activities[i].activityId === activityId) {
      config = activities[i];
      break;
    }
  }
  if (!config) return { error: 'no-activity' };
  return { packId: packId, activityId: activityId, manifest: manifest, config: config };
}

function assignmentActivityToken(admin, packId, activityId, uid, packSecret) {
  var bytes = Utilities.computeHmacSha256Signature(
    'assignment|' + packId + '|' + activityId + '|' + uid + '|' + packSecret,
    admin
  );
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/g, '');
}

function assignmentActivityActor(p, context, admin) {
  var uid = String(p.uid || '');
  var pt = String(p.pt || '');
  if (!/^ma-[A-Za-z0-9_-]{8,48}$/.test(uid) || !isToken(pt, 20, 96)) return null;
  var expected = assignmentActivityToken(
    admin,
    context.packId,
    context.activityId,
    uid,
    String(context.manifest.k || '')
  );
  return mbTimingSafeEq_(pt, expected) ? { uid: uid } : null;
}

function newAssignmentActivityState(context) {
  return {
    v: 1,
    packId: context.packId,
    activityId: context.activityId,
    config: context.config,
    version: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    responses: {}
  };
}

function readAssignmentActivityState(context) {
  var file = findAssignmentActivityFile(context.packId, context.activityId);
  if (!file) return newAssignmentActivityState(context);
  try {
    var state = JSON.parse(file.getBlob().getDataAsString(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    if (!state || typeof state !== 'object' || Array.isArray(state)
        || !state.responses || typeof state.responses !== 'object' || Array.isArray(state.responses)) {
      return newAssignmentActivityState(context);
    }
    state.config = context.config;
    return state;
  } catch (e) {
    return newAssignmentActivityState(context);
  }
}

function writeAssignmentActivityState(state) {
  replacePackFileV7(
    assignmentActivityFileName(state.packId, state.activityId),
    JSON.stringify(state),
    'application/json'
  );
}

function normalizeAssignmentWordCloudTerm(value) {
  var term = value == null ? '' : String(value);
  try { if (typeof term.normalize === 'function') term = term.normalize('NFKC'); } catch (e) {}
  term = term.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim();
  term = term.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, '').trim();
  if (term.length > 60) term = term.slice(0, 60).trim();
  if (!term || term.split(/\s+/).length > 10) return '';
  return term;
}

function normalizeAssignmentBoardItemText(value) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_BOARD_ITEM_CHARS);
}

// Board visibility. This is the server-side half of the parity contract in
// question_board_contract_module.js: Firestore will reach the same answer by
// gating whole documents, this reaches it by filtering before sending. The
// two must agree item-for-item (spec §10.2), which the shared conformance
// suite in tests/question_board_mailbox_adapter.test.js checks.
function visibleBoardItemsFor(state, uid, isHost) {
  var responses = state.responses && typeof state.responses === 'object' ? state.responses : {};
  var authors = Object.keys(responses).filter(function(k) {
    var row = responses[k];
    return row && row.items && row.items.length;
  });
  var floorMet = authors.length >= (parseInt(state.config.minParticipants, 10) || 3);
  var outItems = [];
  var stamp = function(author, item) {
    var row = responses[author] || {};
    var copy = { uid: author };
    Object.keys(item).forEach(function(k) { copy[k] = item[k]; });
    copy.uid = author;
    if (row.name) copy.displayName = row.name;
    return copy;
  };
  authors.forEach(function(author) {
    (responses[author].items || []).forEach(function(item) {
      if (isHost) { outItems.push(stamp(author, item)); return; }
      if (author === uid) { outItems.push(stamp(author, item)); return; }
      if (!floorMet) return;
      if (item.status === 'approved') outItems.push(stamp(author, item));
    });
  });
  return outItems;
}

function assignmentTermNeedsReview(term) {
  var lower = String(term || '').toLowerCase();
  // This is intentionally a narrow automatic gate, not a claim of complete
  // content moderation. URLs, contact details, likely phone numbers, and a
  // small obvious-profanity set stay held for teacher review.
  if (/@|https?:|www\.|\.com\b|\.net\b|\.org\b/.test(lower)) return true;
  if ((lower.match(/\d/g) || []).length >= 7) return true;
  var compact = lower.replace(/[^a-z0-9]+/g, '');
  var blocked = ['fuck', 'shit', 'bitch', 'cunt', 'nigger', 'faggot'];
  for (var i = 0; i < blocked.length; i++) if (compact.indexOf(blocked[i]) !== -1) return true;
  return false;
}

// Board summary is per-actor, because what a participant may see depends on
// who they are. word_cloud/rating summaries are actor-independent, so they
// keep the existing shared path.
function buildBoardSummaryFor(state, uid, isHost) {
  var responses = state.responses && typeof state.responses === 'object' ? state.responses : {};
  var authors = Object.keys(responses).filter(function(k) {
    var row = responses[k];
    return row && row.items && row.items.length;
  });
  return {
    ok: true,
    activityId: state.activityId,
    type: 'question_board',
    prompt: state.config.prompt,
    revealPolicy: state.config.revealPolicy,
    minParticipants: state.config.minParticipants,
    itemsPerStudent: state.config.itemsPerStudent,
    // The client needs both ceilings and the close date to explain a refusal
    // BEFORE a student writes a question they cannot post.
    boardCap: state.config.boardCap,
    expiresAt: state.config.expiresAt,
    participantCount: authors.length,
    revealed: authors.length >= (parseInt(state.config.minParticipants, 10) || 3),
    version: parseInt(state.version, 10) || 0,
    updatedAt: parseInt(state.updatedAt, 10) || 0,
    items: visibleBoardItemsFor(state, uid, isHost)
  };
}

// Availability poll helpers (docs/availability_poll_spec.md).
var MAX_POLL_OPTIONS = 50;

// Marks arrive as a map of optionId -> yes|no|maybe. Unknown ids are DROPPED
// rather than rejected, so a client holding a stale ballot can still record
// the slots that do still exist.
function normalizeAvailabilityPicks(value, config) {
  var source = value;
  if (typeof source === 'string') { try { source = JSON.parse(source, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return null; } }
  if (!source || typeof source !== 'object' || Array.isArray(source)) return null;
  var allowed = Object.create(null);
  for (var ai = 0; ai < config.options.length; ai++) allowed[config.options[ai].id] = true;
  var picks = {};
  var yesCount = 0;
  var keys = Object.keys(source);
  for (var ki = 0; ki < keys.length; ki++) {
    var id = keys[ki];
    if (!allowed[id]) continue;
    var mark = String(source[id] || '');
    if (mark === 'maybe' && !config.allowMaybe) mark = 'yes';
    if (mark !== 'yes' && mark !== 'no' && mark !== 'maybe') continue;
    picks[id] = mark;
    if (mark === 'yes') yesCount++;
  }
  if (!Object.keys(picks).length) return null;
  if (!config.multiSelect && yesCount > 1) return null;
  return picks;
}

// Per-option counts. Materialised into state.tally at deleteAt so the decision
// survives the erasure of the rows it came from (spec §4).
function computeAvailabilityTally(config, responses) {
  var rows = responses && typeof responses === 'object' ? responses : {};
  var byId = Object.create(null);
  for (var oi = 0; oi < config.options.length; oi++) {
    byId[config.options[oi].id] = { id: config.options[oi].id, label: config.options[oi].label, yes: 0, maybe: 0, no: 0 };
  }
  var uids = Object.keys(rows);
  var participantCount = 0;
  for (var ui = 0; ui < uids.length; ui++) {
    var picks = rows[uids[ui]] && rows[uids[ui]].picks;
    if (!picks || typeof picks !== 'object') continue;
    participantCount++;
    var pk = Object.keys(picks);
    for (var pi = 0; pi < pk.length; pi++) {
      var slot = byId[pk[pi]];
      if (!slot) continue;
      var mark = picks[pk[pi]];
      if (mark === 'yes') slot.yes++;
      else if (mark === 'maybe') slot.maybe++;
      else if (mark === 'no') slot.no++;
    }
  }
  var options = [];
  for (var oj = 0; oj < config.options.length; oj++) options.push(byId[config.options[oj].id]);
  return { options: options, participantCount: participantCount };
}

// Best option: most yes, with maybe ONLY as a tiebreak. A maybe is never
// counted as a yes, and a tie is returned as a tie rather than silently
// resolved to whichever slot happens to be first.
function availabilityBestOptionIds(tally) {
  var best = [];
  var bestYes = -1;
  var bestMaybe = -1;
  for (var i = 0; i < tally.options.length; i++) {
    var opt = tally.options[i];
    if (opt.yes > bestYes || (opt.yes === bestYes && opt.maybe > bestMaybe)) {
      bestYes = opt.yes;
      bestMaybe = opt.maybe;
      best = [opt.id];
    } else if (opt.yes === bestYes && opt.maybe === bestMaybe) {
      best.push(opt.id);
    }
  }
  return bestYes > 0 ? best : [];
}

// Retention (spec §4). Past deleteAt the rows are erased and the tally is kept.
// Materialising here is the whole point: after this runs there are no rows left
// to recompute a tally from.
function applyAvailabilityRetention(state) {
  if (!state || !state.config || state.config.type !== 'availability') return false;
  var deleteAt = Date.parse(state.config.deleteAt);
  if (!isFinite(deleteAt) || Date.now() < deleteAt) return false;
  var responses = state.responses && typeof state.responses === 'object' ? state.responses : {};
  if (!Object.keys(responses).length && state.tally) return false;
  if (!state.tally) state.tally = computeAvailabilityTally(state.config, responses);
  state.responses = {};
  return true;
}

// ── Sign-up sheet helpers ────────────────────────────────────────────────
var MAX_SIGNUP_CAPACITY = 500;

function signupCapacityFor(config, optionId) {
  for (var i = 0; i < config.options.length; i++) {
    if (config.options[i].id === optionId) return parseInt(config.options[i].capacity, 10) || 1;
  }
  return 0;
}

// Claims held by everyone EXCEPT one actor. Excluding them is what lets a
// person resubmit or change their mind without competing against their own
// existing claim for the last seat.
function signupTakenCounts(config, responses, exceptUid) {
  var counts = Object.create(null);
  for (var i = 0; i < config.options.length; i++) counts[config.options[i].id] = 0;
  var rows = responses && typeof responses === 'object' ? responses : {};
  Object.keys(rows).forEach(function (uid) {
    if (uid === exceptUid) return;
    var claims = rows[uid] && rows[uid].claims;
    if (!Array.isArray(claims)) return;
    claims.forEach(function (id) { if (counts[id] != null) counts[id]++; });
  });
  return counts;
}

// Deduped, known ids only, capped at what one person may hold.
function normalizeSignupClaims(value, config) {
  var source = value;
  if (typeof source === 'string') { try { source = JSON.parse(source, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return null; } }
  if (!Array.isArray(source)) return null;
  var allowed = Object.create(null);
  for (var i = 0; i < config.options.length; i++) allowed[config.options[i].id] = true;
  var out = [];
  for (var k = 0; k < source.length; k++) {
    var id = String(source[k] || '');
    if (!allowed[id] || out.indexOf(id) >= 0) continue;
    out.push(id);
  }
  // An empty array is legitimate: it is how somebody RELEASES a slot they can
  // no longer make, which matters more here than in a poll.
  if (out.length > (parseInt(config.maxPerPerson, 10) || 1)) return null;
  return out;
}

function buildSignupSummary(state, isHost) {
  var config = state.config;
  applySignupRetention(state);
  var responses = state.responses && typeof state.responses === 'object' ? state.responses : {};
  var counts = state.tally || signupTakenCounts(config, responses, null);
  var slots = [];
  var claimants = Object.create(null);
  Object.keys(responses).forEach(function (uid) {
    var claims = responses[uid] && responses[uid].claims;
    if (!Array.isArray(claims)) return;
    claims.forEach(function (id) {
      if (!claimants[id]) claimants[id] = [];
      claimants[id].push({
        label: config.identityMode === 'real_name' ? String(responses[uid].name || '') : availabilityCodename(uid)
      });
    });
  });
  for (var i = 0; i < config.options.length; i++) {
    var opt = config.options[i];
    var taken = parseInt(counts[opt.id], 10) || 0;
    slots.push({
      id: opt.id,
      label: opt.label,
      capacity: opt.capacity,
      taken: taken,
      remaining: Math.max(0, opt.capacity - taken),
      // Names attach to a SLOT here rather than a row, because "who has 3:15"
      // is the question a sign-up sheet exists to answer. Anonymous mode still
      // withholds them from everyone, including the organizer.
      who: (isHost && config.identityMode !== 'anonymous') ? (claimants[opt.id] || []) : []
    });
  }
  return {
    ok: true,
    activityId: state.activityId,
    type: 'signup',
    prompt: config.prompt,
    identityMode: config.identityMode,
    maxPerPerson: config.maxPerPerson,
    closesAt: config.closesAt,
    deleteAt: config.deleteAt,
    closed: availabilityIsClosed(config),
    slots: slots,
    version: parseInt(state.version, 10) || 0,
    updatedAt: parseInt(state.updatedAt, 10) || 0
  };
}

// Same bargain as the poll: the counts outlive the people. After deleteAt the
// organizer still knows every slot filled, and no longer knows who took them.
function applySignupRetention(state) {
  if (!state || !state.config || state.config.type !== 'signup') return false;
  var deleteAt = Date.parse(state.config.deleteAt);
  if (!isFinite(deleteAt) || Date.now() < deleteAt) return false;
  var responses = state.responses && typeof state.responses === 'object' ? state.responses : {};
  if (!Object.keys(responses).length && state.tally) return false;
  if (!state.tally) state.tally = signupTakenCounts(state.config, responses, null);
  state.responses = {};
  return true;
}

function availabilityIsClosed(config) {
  var closesAt = Date.parse(config && config.closesAt);
  return isFinite(closesAt) && Date.now() >= closesAt;
}

// ── Survey helpers ───────────────────────────────────────────────────────
// A survey is a multi-item instrument answered in one submission. Item and
// option ids are GENERATED here, never taken from input, so no client can
// address a question that is not on the form (same rule as poll options).

function normalizeSurveyItems(value) {
  var source = value;
  if (typeof source === 'string') { try { source = JSON.parse(source, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return null; } }
  if (!Array.isArray(source) || !source.length || source.length > MAX_SURVEY_ITEMS) return null;
  var items = [];
  for (var i = 0; i < source.length; i++) {
    var raw = source[i];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var kind = String(raw.type || 'likert');
    // An unknown item type is a rejected CONFIG, not a dropped item: silently
    // shipping a survey with questions missing would be worse than refusing.
    if (kind !== 'likert' && kind !== 'choice' && kind !== 'freetext' && kind !== 'numeric') return null;
    var itemText = String(raw.text || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240);
    if (!itemText) return null;
    var item = { id: 'i' + (items.length + 1), type: kind, text: itemText, required: raw.required === true };
    if (kind === 'likert') {
      var rawLabels = Array.isArray(raw.labels) ? raw.labels : [];
      var labels = [];
      for (var li = 0; li < rawLabels.length && labels.length < MAX_SURVEY_STEPS; li++) {
        // Positional: a BLANK label keeps its slot (index i is step i+1), so a
        // scale with only endpoint labels survives as authored.
        labels.push(String(rawLabels[li] == null ? '' : (rawLabels[li].text != null ? rawLabels[li].text : rawLabels[li]))
          .replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60));
      }
      var steps = parseInt(raw.steps, 10);
      // Labels are the stronger signal: five written labels mean five steps
      // whatever a stale steps field says.
      if (labels.length >= 2) steps = labels.length;
      if (!isFinite(steps) || steps < 2 || steps > MAX_SURVEY_STEPS) return null;
      item.steps = steps;
      item.labels = labels;
    } else if (kind === 'choice') {
      var rawOptions = Array.isArray(raw.options) ? raw.options : [];
      var options = [];
      for (var oi = 0; oi < rawOptions.length && options.length < MAX_SURVEY_CHOICE_OPTIONS; oi++) {
        var optLabel = normalizeAssignmentBoardItemText(
          rawOptions[oi] && rawOptions[oi].label != null ? rawOptions[oi].label : rawOptions[oi]).slice(0, 80);
        if (!optLabel) continue;
        options.push({ id: 'o' + (options.length + 1), label: optLabel });
      }
      if (options.length < 2) return null;
      item.options = options;
    } else if (kind === 'numeric') {
      var numMin = raw.min == null || String(raw.min).trim() === '' ? NaN : Number(raw.min);
      var numMax = raw.max == null || String(raw.max).trim() === '' ? NaN : Number(raw.max);
      item.min = isFinite(numMin) ? numMin : null;
      item.max = isFinite(numMax) ? numMax : null;
      if (item.min !== null && item.max !== null && item.min >= item.max) return null;
    }
    items.push(item);
  }
  return items;
}

// Answers arrive as a map of itemId -> value. Unknown ids are DROPPED (a
// stale form can still submit the questions that do still exist — the picks
// discipline), but a PRESENT answer that fails its item's validation rejects
// the submission: recording a corrupted answer would poison the aggregate.
function normalizeSurveyAnswers(value, config) {
  var source = value;
  if (typeof source === 'string') { try { source = JSON.parse(source, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return null; } }
  if (!source || typeof source !== 'object' || Array.isArray(source)) return null;
  var answers = {};
  var count = 0;
  for (var i = 0; i < config.items.length; i++) {
    var item = config.items[i];
    var raw = source[item.id];
    var present = raw !== undefined && raw !== null && raw !== '';
    if (!present) {
      if (item.required) return null;
      continue;
    }
    if (item.type === 'likert') {
      var tick = Number(raw);
      if (!isFinite(tick) || Math.floor(tick) !== tick || tick < 1 || tick > item.steps) return null;
      answers[item.id] = tick;
    } else if (item.type === 'choice') {
      var chosen = String(raw);
      var known = false;
      for (var ci = 0; ci < item.options.length; ci++) if (item.options[ci].id === chosen) known = true;
      if (!known) return null;
      answers[item.id] = chosen;
    } else if (item.type === 'numeric') {
      var num = Number(raw);
      if (!isFinite(num)) return null;
      if (item.min !== null && num < item.min) return null;
      if (item.max !== null && num > item.max) return null;
      answers[item.id] = num;
    } else {
      var text = String(raw).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_SURVEY_FREETEXT_CHARS);
      if (!text) return null;
      answers[item.id] = text;
    }
    count++;
  }
  if (!count) return null;
  return answers;
}

// Per-item aggregates. Free text is COUNTED here and nothing more: the texts
// themselves live in rows and are handed out only by buildSurveySummary,
// which knows who is asking.
function computeSurveyAggregates(config, responses) {
  var rows = responses && typeof responses === 'object' ? responses : {};
  var uids = Object.keys(rows);
  var participantCount = 0;
  var byItem = Object.create(null);
  for (var i = 0; i < config.items.length; i++) {
    var item = config.items[i];
    if (item.type === 'likert') {
      var counts = [];
      for (var s = 0; s < item.steps; s++) counts.push(0);
      byItem[item.id] = { id: item.id, type: 'likert', n: 0, counts: counts, sum: 0 };
    } else if (item.type === 'choice') {
      var optCounts = Object.create(null);
      for (var oi = 0; oi < item.options.length; oi++) optCounts[item.options[oi].id] = 0;
      byItem[item.id] = { id: item.id, type: 'choice', n: 0, counts: optCounts };
    } else if (item.type === 'numeric') {
      byItem[item.id] = { id: item.id, type: 'numeric', n: 0, sum: 0, min: null, max: null };
    } else {
      byItem[item.id] = { id: item.id, type: 'freetext', n: 0 };
    }
  }
  for (var ui = 0; ui < uids.length; ui++) {
    var answers = rows[uids[ui]] && rows[uids[ui]].answers;
    if (!answers || typeof answers !== 'object' || !Object.keys(answers).length) continue;
    participantCount++;
    for (var ii = 0; ii < config.items.length; ii++) {
      var target = config.items[ii];
      var slot = byItem[target.id];
      var value = answers[target.id];
      if (value === undefined || value === null) continue;
      if (target.type === 'likert') {
        var tickValue = parseInt(value, 10);
        if (!isFinite(tickValue) || tickValue < 1 || tickValue > target.steps) continue;
        slot.counts[tickValue - 1]++;
        slot.sum += tickValue;
        slot.n++;
      } else if (target.type === 'choice') {
        if (typeof value !== 'string' || !Object.prototype.hasOwnProperty.call(slot.counts, value)) continue;
        slot.counts[value]++;
        slot.n++;
      } else if (target.type === 'numeric') {
        var numValue = Number(value);
        if (!isFinite(numValue)) continue;
        slot.sum += numValue;
        slot.min = slot.min === null ? numValue : Math.min(slot.min, numValue);
        slot.max = slot.max === null ? numValue : Math.max(slot.max, numValue);
        slot.n++;
      } else {
        slot.n++;
      }
    }
  }
  var items = [];
  for (var oi2 = 0; oi2 < config.items.length; oi2++) {
    var agg = byItem[config.items[oi2].id];
    if ((agg.type === 'likert' || agg.type === 'numeric') && agg.n) {
      agg.mean = Math.round((agg.sum / agg.n) * 100) / 100;
    }
    delete agg.sum;
    items.push(agg);
  }
  return { items: items, participantCount: participantCount };
}

// Same bargain as the poll: past deleteAt the aggregates outlive the rows.
// After this runs the free-text answers are GONE — they were rows.
function applySurveyRetention(state) {
  if (!state || !state.config || state.config.type !== 'survey') return false;
  var deleteAt = Date.parse(state.config.deleteAt);
  if (!isFinite(deleteAt) || Date.now() < deleteAt) return false;
  var responses = state.responses && typeof state.responses === 'object' ? state.responses : {};
  if (!Object.keys(responses).length && state.tally) return false;
  if (!state.tally) state.tally = computeSurveyAggregates(state.config, responses);
  state.responses = {};
  return true;
}

// Identity mode is enforced HERE, not in the UI (the availability discipline):
// if this function can hand back attributable rows in anonymous mode, the mode
// is a promise the data does not keep.
function buildSurveySummary(state, isHost) {
  var config = state.config;
  applySurveyRetention(state);
  var responses = state.responses && typeof state.responses === 'object' ? state.responses : {};
  var aggregates = state.tally || computeSurveyAggregates(config, responses);
  var participantCount = aggregates.participantCount;
  var revealed = participantCount >= (parseInt(config.minParticipants, 10) || 3);
  // In anonymous mode the floor guards the organizer too: with two respondents
  // a per-item distribution can still identify who said what.
  var showAggregates = config.identityMode === 'anonymous' ? revealed : (isHost || revealed);
  var aggByItem = Object.create(null);
  for (var ai = 0; ai < aggregates.items.length; ai++) aggByItem[aggregates.items[ai].id] = aggregates.items[ai];
  var items = [];
  for (var i = 0; i < config.items.length; i++) {
    var item = config.items[i];
    var entry = {
      id: item.id,
      type: item.type,
      text: item.text,
      required: item.required === true
    };
    if (item.type === 'likert') { entry.steps = item.steps; entry.labels = item.labels; }
    if (item.type === 'choice') entry.options = item.options;
    if (item.type === 'numeric') { entry.min = item.min; entry.max = item.max; }
    if (showAggregates && aggByItem[item.id]) entry.aggregate = aggByItem[item.id];
    // Free-text answers go to the HOST only, floor-gated, and detached from
    // any identity in anonymous mode. Sorted by text, not arrival: iteration
    // order of the response map follows submission order, which in a small
    // class is an identity all by itself.
    if (isHost && item.type === 'freetext' && showAggregates && !state.tally) {
      var texts = [];
      Object.keys(responses).forEach(function(uid) {
        var row = responses[uid];
        var answer = row && row.answers && row.answers[item.id];
        if (typeof answer === 'string' && answer) texts.push(answer);
      });
      texts.sort();
      entry.texts = texts;
    }
    items.push(entry);
  }
  var rows = [];
  if (isHost && config.identityMode !== 'anonymous') {
    Object.keys(responses).forEach(function(uid) {
      var row = responses[uid];
      if (!row || !row.answers) return;
      rows.push({
        label: config.identityMode === 'real_name' ? String(row.name || '') : availabilityCodename(uid),
        answers: row.answers,
        updatedAt: parseInt(row.updatedAt, 10) || 0
      });
    });
    rows.sort(function(a, b) { return b.updatedAt - a.updatedAt; });
  }
  return {
    ok: true,
    activityId: state.activityId,
    type: 'survey',
    prompt: config.prompt,
    info: config.info || '',
    identityMode: config.identityMode,
    minParticipants: config.minParticipants,
    closesAt: config.closesAt,
    deleteAt: config.deleteAt,
    closed: availabilityIsClosed(config),
    participantCount: participantCount,
    revealed: revealed,
    items: items,
    rows: rows,
    version: parseInt(state.version, 10) || 0,
    updatedAt: parseInt(state.updatedAt, 10) || 0
  };
}

// Stable per respondent, derived from the uid the deployment already issued, so
// someone who returns keeps their codename and the tally does not count them
// twice (spec §3).
var AVAILABILITY_CODENAME_A = ['Amber', 'Bright', 'Calm', 'Deep', 'Swift', 'Quiet', 'Bold', 'Clear'];
var AVAILABILITY_CODENAME_B = ['Fox', 'Heron', 'Cedar', 'River', 'Falcon', 'Willow', 'Otter', 'Birch'];
function availabilityCodename(uid) {
  var hash = 0;
  var text = String(uid || '');
  for (var i = 0; i < text.length; i++) hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  hash = Math.abs(hash);
  return AVAILABILITY_CODENAME_A[hash % AVAILABILITY_CODENAME_A.length]
    + ' ' + AVAILABILITY_CODENAME_B[(hash >> 3) % AVAILABILITY_CODENAME_B.length];
}

// Identity mode is enforced HERE rather than in the UI. If this function can
// hand back rows in anonymous mode then the mode is a promise the data does not
// keep, whatever the screen says (spec §3).
function buildAvailabilitySummary(state, isHost) {
  var config = state.config;
  applyAvailabilityRetention(state);
  var responses = state.responses && typeof state.responses === 'object' ? state.responses : {};
  var tally = state.tally || computeAvailabilityTally(config, responses);
  var participantCount = tally.participantCount;
  var revealed = participantCount >= (parseInt(config.minParticipants, 10) || 3);
  // minParticipants guards the TALLY too, and in anonymous mode it guards it
  // from the organizer as well: with a handful of respondents a bare count can
  // still identify who said what.
  var showTally = config.identityMode === 'anonymous' ? revealed : (isHost || revealed);
  var rows = [];
  if (isHost && config.identityMode !== 'anonymous') {
    var uids = Object.keys(responses);
    for (var i = 0; i < uids.length; i++) {
      var row = responses[uids[i]];
      if (!row || !row.picks) continue;
      rows.push({
        label: config.identityMode === 'real_name' ? String(row.name || '') : availabilityCodename(uids[i]),
        picks: row.picks,
        updatedAt: parseInt(row.updatedAt, 10) || 0
      });
    }
  }
  return {
    ok: true,
    activityId: state.activityId,
    type: 'availability',
    prompt: config.prompt,
    identityMode: config.identityMode,
    options: config.options,
    allowMaybe: config.allowMaybe,
    multiSelect: config.multiSelect,
    minParticipants: config.minParticipants,
    closesAt: config.closesAt,
    deleteAt: config.deleteAt,
    closed: availabilityIsClosed(config),
    participantCount: participantCount,
    revealed: revealed,
    tally: showTally ? tally.options : [],
    best: showTally ? availabilityBestOptionIds(tally) : [],
    rows: rows,
    version: parseInt(state.version, 10) || 0,
    updatedAt: parseInt(state.updatedAt, 10) || 0
  };
}

function buildAssignmentActivityPublicSummary(state) {
  var responses = state.responses && typeof state.responses === 'object' ? state.responses : {};
  if (state.config.type === 'survey') return buildSurveySummary(state, false);
  if (state.config.type === 'signup') return buildSignupSummary(state, false);
  if (state.config.type === 'availability') return buildAvailabilitySummary(state, false);
  if (state.config.type === 'rating') {
    var counts = {};
    var participantCount = 0;
    for (var rating = state.config.minValue; rating <= state.config.maxValue; rating++) counts[rating] = 0;
    Object.keys(responses).forEach(function(uid) {
      var row = responses[uid];
      var value = row && row.value;
      if (typeof value !== 'number' || !isFinite(value) || Math.floor(value) !== value
          || value < state.config.minValue || value > state.config.maxValue) return;
      counts[value] += 1;
      participantCount += 1;
    });
    var revealed = participantCount >= state.config.minParticipants;
    var distribution = revealed ? Object.keys(counts).map(function(valueKey) {
      var value = parseInt(valueKey, 10);
      return {
        value: value,
        label: state.config.labels[value - state.config.minValue] || String(value),
        count: counts[value],
        percent: participantCount ? Math.round((counts[value] / participantCount) * 100) : 0
      };
    }) : [];
    return {
      ok: true,
      activityId: state.activityId,
      type: 'rating',
      prompt: state.config.prompt,
      minParticipants: state.config.minParticipants,
      participantCount: participantCount,
      revealed: revealed,
      version: parseInt(state.version, 10) || 0,
      updatedAt: parseInt(state.updatedAt, 10) || 0,
      minValue: state.config.minValue,
      maxValue: state.config.maxValue,
      labels: state.config.labels,
      distribution: distribution
    };
  }
  // The public threshold must describe the same approved contributor set that
  // can appear in `terms`. Counting pending/hidden rows here could reveal a
  // single approved learner's term once unrelated held responses brought the
  // total over the anonymity floor.
  var participantCount = 0;
  var buckets = Object.create(null);
  Object.keys(responses).forEach(function(uid) {
    var row = responses[uid];
    if (!row || row.status !== 'approved') return;
    var label = normalizeAssignmentWordCloudTerm(row.text);
    var key = label.toLowerCase();
    if (!key) return;
    participantCount += 1;
    if (!buckets[key]) buckets[key] = { value: key, label: label, count: 0 };
    buckets[key].count += 1;
  });
  var revealed = participantCount >= state.config.minParticipants;
  var terms = revealed ? Object.keys(buckets).map(function(key) {
    return buckets[key];
  }).sort(function(a, b) {
    return b.count - a.count || a.label.localeCompare(b.label);
  }).slice(0, 100) : [];
  return {
    ok: true,
    activityId: state.activityId,
    type: 'word_cloud',
    prompt: state.config.prompt,
    revealPolicy: state.config.revealPolicy,
    minParticipants: state.config.minParticipants,
    participantCount: participantCount,
    revealed: revealed,
    version: parseInt(state.version, 10) || 0,
    updatedAt: parseInt(state.updatedAt, 10) || 0,
    terms: terms
  };
}

function cacheAssignmentActivitySummary(cache, state) {
  var publicKey = 'as:' + state.packId.slice(-12) + ':' + state.activityId.slice(-12);
  cache.put(publicKey, JSON.stringify(buildAssignmentActivityPublicSummary(state)), ASYNC_ACTIVITY_CACHE_SEC);
  Object.keys(state.responses || {}).forEach(function(uid) {
    cache.put(publicKey + ':o:' + uid.slice(-24), JSON.stringify(state.responses[uid]), ASYNC_ACTIVITY_CACHE_SEC);
  });
}

function applyActivityRetentionByType_(state) {
  if (!state || !state.config) return false;
  if (state.config.type === 'survey') return applySurveyRetention(state);
  if (state.config.type === 'availability') return applyAvailabilityRetention(state);
  if (state.config.type === 'signup') return applySignupRetention(state);
  return false;
}

function assignmentActivitySummaryFor(cache, context, uid) {
  if (context.config.type === 'question_board') {
    // A board summary depends on WHO is asking, so it cannot come from the
    // shared public-summary cache — that cache is actor-independent and would
    // hand one student another student's view of the board.
    var boardState = readAssignmentActivityState(context);
    var boardSummary = buildBoardSummaryFor(boardState, uid, false);
    boardSummary.own = boardState.responses[uid] || null;
    return boardSummary;
  }
  var publicKey = 'as:' + context.packId.slice(-12) + ':' + context.activityId.slice(-12);
  var ownKey = publicKey + ':o:' + uid.slice(-24);
  var cfgDeleteAt = Date.parse(context.config && context.config.deleteAt);
  var pastDeleteAt = isFinite(cfgDeleteAt) && Date.now() >= cfgDeleteAt;
  var publicRaw = cache.get(publicKey);
  if (pastDeleteAt) {
    cache.remove(ownKey);
    if (publicRaw && cache.get(publicKey + ':erased') === '1') {
      try {
        var erasedCached = JSON.parse(publicRaw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        erasedCached.own = null;
        return erasedCached;
      } catch (e) {}
    }
  } else {
    var ownRaw = cache.get(ownKey);
    if (publicRaw && ownRaw) {
      try {
        var cached = JSON.parse(publicRaw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        cached.own = JSON.parse(ownRaw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        return cached;
      } catch (e) {}
    }
  }
  var state = readAssignmentActivityState(context);
  // Same persistence rule on the respondent read path, and BEFORE caching:
  // caching per-uid rows that retention is about to erase would hand out for
  // the cache TTL exactly what deleteAt promised was gone.
  if (pastDeleteAt) {
    var rLock = LockService.getScriptLock();
    if (rLock.tryLock(ACTIVITY_LOCK_MS)) {
      try {
        state = readAssignmentActivityState(context);
        if (applyActivityRetentionByType_(state)) {
          writeAssignmentActivityState(state);
        }
      } finally { rLock.releaseLock(); }
    } else {
      applyActivityRetentionByType_(state);
    }
    cacheAssignmentActivitySummary(cache, state);
    cache.put(publicKey + ':erased', '1', ASYNC_ACTIVITY_CACHE_SEC);
  } else {
    if (applyActivityRetentionByType_(state)) {
      var wLock = LockService.getScriptLock();
      if (wLock.tryLock(ACTIVITY_LOCK_MS)) {
        try {
          state = readAssignmentActivityState(context);
          if (applyActivityRetentionByType_(state)) {
            writeAssignmentActivityState(state);
          }
        } finally { wLock.releaseLock(); }
      }
    }
    cacheAssignmentActivitySummary(cache, state);
  }
  var summary = buildAssignmentActivityPublicSummary(state);
  summary.own = state.responses[uid] || null;
  return summary;
}

function joinAssignmentActivity(cache, p, admin) {
  var prePackId = String(p.id || '');
  if (!/^PK-[0-9a-f-]{36}$/i.test(prePackId)) return out({ ok: false, e: 'bad-request' });
  if (!rateCheck(cache, 'r:aj:' + prePackId.slice(-12), 120)) {
    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  }
  var context = assignmentActivityContext(p, true);
  if (context.error) return out({ ok: false, e: context.error });
  var uid = 'ma-' + Utilities.getUuid().replace(/-/g, '').slice(-20);
  return out({
    ok: true,
    uid: uid,
    pt: assignmentActivityToken(admin, context.packId, context.activityId, uid, String(context.manifest.k || '')),
    activity: context.config,
    t: Date.now()
  });
}

function getAssignmentActivitySummary(cache, p, admin) {
  var prePackId = String(p.id || '');
  if (!/^PK-[0-9a-f-]{36}$/i.test(prePackId)) return out({ ok: false, e: 'bad-request' });
  if (!rateCheck(cache, 'r:arp:' + prePackId.slice(-12), 300)) {
    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  }
  var context = assignmentActivityContext(p, false);
  if (context.error) return out({ ok: false, e: context.error });
  var actor = assignmentActivityActor(p, context, admin);
  if (!actor) return out({ ok: false, e: 'denied' });
  if (!rateCheck(cache, 'r:ar:' + context.packId.slice(-12) + ':' + actor.uid.slice(-16), 30)) {
    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  }
  return out(assignmentActivitySummaryFor(cache, context, actor.uid));
}

function upsertAssignmentActivity(cache, p, admin) {
  var prePackId = String(p.id || '');
  if (!/^PK-[0-9a-f-]{36}$/i.test(prePackId)) return out({ ok: false, e: 'bad-request' });
  if (!rateCheck(cache, 'r:awp:' + prePackId.slice(-12), 240)) {
    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  }
  var context = assignmentActivityContext(p, false);
  if (context.error) return out({ ok: false, e: context.error });
  var actor = assignmentActivityActor(p, context, admin);
  if (!actor) return out({ ok: false, e: 'denied' });
  if (!rateCheck(cache, 'r:aw:' + context.packId.slice(-12) + ':' + actor.uid.slice(-16), 20)) {
    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  }
  var term = '';
  var ratingValue = null;
  var boardText = '';
  var pollPicks = null;
  var signupClaims = null;
  var surveyAnswers = null;
  if (context.config.type === 'survey') {
    if (availabilityIsClosed(context.config)) return out({ ok: false, e: 'poll-closed' });
    // deleteAt also closes writes. A row arriving after retention ran would
    // sit invisible under the materialised tally — stored but never counted.
    var surveyDeleteAt = Date.parse(context.config.deleteAt);
    if (isFinite(surveyDeleteAt) && Date.now() >= surveyDeleteAt) return out({ ok: false, e: 'poll-closed' });
    surveyAnswers = normalizeSurveyAnswers(p.answers, context.config);
    if (!surveyAnswers) return out({ ok: false, e: 'bad-answers' });
  } else if (context.config.type === 'question_board') {
    boardText = normalizeAssignmentBoardItemText(p.term);
    if (!boardText) return out({ ok: false, e: 'bad-term' });
  } else if (context.config.type === 'signup') {
    if (availabilityIsClosed(context.config)) return out({ ok: false, e: 'poll-closed' });
    var signupDeleteAt = Date.parse(context.config.deleteAt);
    if (isFinite(signupDeleteAt) && Date.now() >= signupDeleteAt) return out({ ok: false, e: 'poll-closed' });
    signupClaims = normalizeSignupClaims(p.claims, context.config);
    if (!signupClaims) return out({ ok: false, e: 'bad-claims' });
  } else if (context.config.type === 'availability') {
    if (availabilityIsClosed(context.config)) return out({ ok: false, e: 'poll-closed' });
    var availDeleteAt = Date.parse(context.config.deleteAt);
    if (isFinite(availDeleteAt) && Date.now() >= availDeleteAt) return out({ ok: false, e: 'poll-closed' });
    pollPicks = normalizeAvailabilityPicks(p.picks, context.config);
    if (!pollPicks) return out({ ok: false, e: 'bad-picks' });
  } else if (context.config.type === 'rating') {
    ratingValue = p.value;
    if (typeof ratingValue !== 'number' || !isFinite(ratingValue) || Math.floor(ratingValue) !== ratingValue
        || ratingValue < context.config.minValue || ratingValue > context.config.maxValue) {
      return out({ ok: false, e: 'bad-rating' });
    }
  } else {
    term = normalizeAssignmentWordCloudTerm(p.term);
    if (!term) return out({ ok: false, e: 'bad-term' });
  }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(ACTIVITY_LOCK_MS)) return out({ ok: false, e: 'busy' });
  try {
    var state = readAssignmentActivityState(context);
    var responses = state.responses || {};
    if (!responses[actor.uid] && Object.keys(responses).length >= MAX_ACTIVITY_PARTICIPANTS) {
      return out({ ok: false, e: 'activity-full' });
    }
    var previous = responses[actor.uid];
    if (context.config.type === 'question_board') {
      // A board row ACCUMULATES items; it does not replace like word_cloud.
      var row = previous && previous.items ? previous : { items: [] };
      if (row.items.length >= context.config.itemsPerStudent) {
        return out({ ok: false, e: 'item-cap' });
      }
      var totalItems = 0;
      Object.keys(responses).forEach(function(k) {
        totalItems += (responses[k] && responses[k].items ? responses[k].items.length : 0);
      });
      if (totalItems >= context.config.boardCap) return out({ ok: false, e: 'board-full' });
      var itemStatus = context.config.revealPolicy === 'auto_publish'
        && !assignmentTermNeedsReview(boardText) ? 'approved' : 'pending';
      row.items.push({
        // The author's uid is part of the id because the timestamp is not
        // enough: two students posting their first question in the same
        // millisecond produced the SAME id, which collides as a React key and
        // makes two questions indistinguishable to anything that looks items up
        // by id alone. uid is unique per participant and the index is unique
        // within a row, so the pair is unique across the board.
        id: 'Q-' + actor.uid.slice(-8) + '-' + Date.now().toString(36) + '-' + row.items.length,
        text: boardText,
        status: itemStatus,
        answered: false,
        createdAt: Date.now()
      });
      var claimedName = normalizeAssignmentBoardItemText(p.nm).slice(0, 40);
      if (claimedName) row.name = claimedName;
      row.updatedAt = Date.now();
      responses[actor.uid] = row;
      // Byte guard BEFORE the write: the 85KB ceiling is the dominant design
      // constraint (spec §3) and a board must refuse rather than truncate.
      var probe = JSON.stringify(responses);
      if (probe.length > MAX_DOC_CHARS) {
        row.items.pop();
        return out({ ok: false, e: 'board-bytes' });
      }
    } else if (context.config.type === 'survey') {
      // One row per actor, replace semantics: a returning respondent CHANGES
      // their answers rather than appearing twice in the aggregates.
      var svRow = { answers: surveyAnswers, updatedAt: Date.now() };
      // A name is stored ONLY in real_name mode. If the row carried one in
      // the other modes the mode would be a lie, whatever the UI shows.
      if (context.config.identityMode === 'real_name') {
        var svName = normalizeAssignmentBoardItemText(p.nm).slice(0, 40);
        if (svName) svRow.name = svName;
      }
      responses[actor.uid] = svRow;
      // Byte guard BEFORE the write, and refuse rather than truncate: twelve
      // free-text answers per row add up in a way the single-value types
      // never could.
      var svProbe = JSON.stringify(responses);
      if (svProbe.length > MAX_DOC_CHARS) {
        if (previous) responses[actor.uid] = previous; else delete responses[actor.uid];
        return out({ ok: false, e: 'survey-bytes' });
      }
    } else if (context.config.type === 'signup') {
      // The whole point of doing this here: we are inside LockService, so the
      // seat count cannot change between the check and the write. Checking on
      // arrival instead would double-book the last slot under any real load.
      var takenByOthers = signupTakenCounts(context.config, responses, actor.uid);
      var fullSlots = [];
      for (var ci = 0; ci < signupClaims.length; ci++) {
        var claimId = signupClaims[ci];
        if (takenByOthers[claimId] >= signupCapacityFor(context.config, claimId)) fullSlots.push(claimId);
      }
      // Refuse the WHOLE submission and name the full slots, so the client can
      // say which one went rather than silently dropping part of a person's
      // choice.
      if (fullSlots.length) return out({ ok: false, e: 'slot-full', full: fullSlots });
      var suRow = { claims: signupClaims, updatedAt: Date.now() };
      if (context.config.identityMode === 'real_name') {
        var suName = normalizeAssignmentBoardItemText(p.nm).slice(0, 40);
        if (suName) suRow.name = suName;
      }
      responses[actor.uid] = suRow;
    } else if (context.config.type === 'availability') {
      var pollRow = { picks: pollPicks, updatedAt: Date.now() };
      // A name is stored ONLY in real_name mode. If the row carried one in the
      // other modes the mode would be a lie, whatever the UI shows.
      if (context.config.identityMode === 'real_name') {
        var pollName = normalizeAssignmentBoardItemText(p.nm).slice(0, 40);
        if (pollName) pollRow.name = pollName;
      }
      responses[actor.uid] = pollRow;
    } else if (context.config.type === 'rating') {
      // One map row per pseudonymous actor. A retry or deliberate change
      // replaces that row rather than inflating the aggregate.
      responses[actor.uid] = {
        value: ratingValue,
        status: 'recorded',
        updatedAt: Date.now()
      };
    } else {
      var status = context.config.revealPolicy === 'auto_publish' && !assignmentTermNeedsReview(term)
        ? 'approved'
        : 'pending';
      // A student edit cannot silently undo an explicit teacher hide.
      if (previous && previous.status === 'hidden') status = 'pending';
      responses[actor.uid] = {
        text: term,
        status: status,
        updatedAt: Date.now()
      };
    }
    state.responses = responses;
    state.version = (parseInt(state.version, 10) || 0) + 1;
    state.updatedAt = Date.now();
    writeAssignmentActivityState(state);
    cacheAssignmentActivitySummary(cache, state);
    if (context.config.type === 'survey') {
      var answered = buildSurveySummary(state, false);
      answered.own = responses[actor.uid] || null;
      return out(answered);
    }
    if (context.config.type === 'signup') {
      var claimed = buildSignupSummary(state, false);
      claimed.own = responses[actor.uid] || null;
      return out(claimed);
    }
    if (context.config.type === 'availability') {
      var voted = buildAvailabilitySummary(state, false);
      voted.own = responses[actor.uid] || null;
      return out(voted);
    }
    if (context.config.type === 'question_board') {
      var posted = buildBoardSummaryFor(state, actor.uid, false);
      posted.own = responses[actor.uid];
      return out(posted);
    }
    var summary = buildAssignmentActivityPublicSummary(state);
    summary.own = responses[actor.uid];
    return out(summary);
  } finally { lock.releaseLock(); }
}

function getAssignmentActivityAdmin(cache, p) {
  var context = assignmentActivityContext(p, false);
  if (context.error) return out({ ok: false, e: context.error });
  if (!rateCheck(cache, 'r:aa:' + context.packId.slice(-12), 120)) {
    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  }
  var state = readAssignmentActivityState(context);
  var adminPublicKey = 'as:' + context.packId.slice(-12) + ':' + context.activityId.slice(-12);
  if (context.config.type === 'survey' || context.config.type === 'signup' || context.config.type === 'availability') {
    // Retention must PERSIST from the read path under lock so a concurrent
    // write cannot race erasure.
    var adminDeleteAt = Date.parse(context.config.deleteAt);
    if (isFinite(adminDeleteAt) && Date.now() >= adminDeleteAt) {
      var aLock = LockService.getScriptLock();
      if (aLock.tryLock(ACTIVITY_LOCK_MS)) {
        try {
          state = readAssignmentActivityState(context);
          if (applyActivityRetentionByType_(state)) {
            writeAssignmentActivityState(state);
            cacheAssignmentActivitySummary(cache, state);
          }
          cache.put(adminPublicKey + ':erased', '1', ASYNC_ACTIVITY_CACHE_SEC);
        } finally { aLock.releaseLock(); }
      } else {
        applyActivityRetentionByType_(state);
      }
    }
    if (context.config.type === 'survey') return out(buildSurveySummary(state, true));
    if (context.config.type === 'signup') return out(buildSignupSummary(state, true));
    return out(buildAvailabilitySummary(state, true));
  }
  if (context.config.type === 'question_board') {
    // The host sees every item regardless of status — that is the whole point
    // of a review queue — and moderates per ITEM, so rows are the wrong unit.
    return out(buildBoardSummaryFor(state, '', true));
  }
  var summary = buildAssignmentActivityPublicSummary(state);
  // Ratings are aggregate-only: even the teacher endpoint does not enumerate
  // pseudonymous actors or expose an individual rating.
  summary.responses = context.config.type === 'rating' ? [] : Object.keys(state.responses || {}).map(function(uid) {
    var row = state.responses[uid] || {};
    return {
      uid: uid,
      text: String(row.text || '').slice(0, 60),
      status: row.status === 'approved' || row.status === 'hidden' ? row.status : 'pending',
      updatedAt: parseInt(row.updatedAt, 10) || 0
    };
  }).sort(function(a, b) { return b.updatedAt - a.updatedAt; });
  return out(summary);
}

// Per-ITEM moderation for boards, and the teacher-only 'answered' mark that a
// sticky note cannot do (spec §2.3). Host-only by construction: this is only
// reachable from the admin-authenticated moderate endpoint.
function moderateAssignmentBoardItem(cache, p, context) {
  var uid = String(p.uid || '');
  var itemId = String(p.itemId || '');
  var status = String(p.status || '');
  var wantsAnswered = (p.answered === true || p.answered === false);
  if (!/^ma-[A-Za-z0-9_-]{8,48}$/.test(uid) || !itemId) return out({ ok: false, e: 'bad-request' });
  if (!wantsAnswered && status !== 'pending' && status !== 'approved' && status !== 'hidden') {
    return out({ ok: false, e: 'bad-request' });
  }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, e: 'busy' });
  try {
    var state = readAssignmentActivityState(context);
    var row = state.responses && state.responses[uid];
    if (!row || !row.items) return out({ ok: false, e: 'no-response' });
    var target = null;
    row.items.forEach(function(item) { if (item.id === itemId) target = item; });
    if (!target) return out({ ok: false, e: 'no-response' });
    if (wantsAnswered) {
      target.answered = p.answered === true
        ? { at: Date.now(), note: normalizeAssignmentBoardItemText(p.note) }
        : false;
    } else {
      target.status = status;
    }
    row.updatedAt = Date.now();
    state.version = (parseInt(state.version, 10) || 0) + 1;
    state.updatedAt = Date.now();
    writeAssignmentActivityState(state);
    return out({ ok: true, version: state.version, t: state.updatedAt });
  } finally { lock.releaseLock(); }
}

function moderateAssignmentActivity(cache, p) {
  var context = assignmentActivityContext(p, false);
  if (context.error) return out({ ok: false, e: context.error });
  if (context.config.type === 'question_board') return moderateAssignmentBoardItem(cache, p, context);
  if (context.config.type !== 'word_cloud') return out({ ok: false, e: 'no-moderation' });
  var uid = String(p.uid || '');
  var status = String(p.status || '');
  if (!/^ma-[A-Za-z0-9_-]{8,48}$/.test(uid)
      || (status !== 'pending' && status !== 'approved' && status !== 'hidden')) {
    return out({ ok: false, e: 'bad-request' });
  }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, e: 'busy' });
  try {
    var state = readAssignmentActivityState(context);
    if (!state.responses || !state.responses[uid]) return out({ ok: false, e: 'no-response' });
    state.responses[uid].status = status;
    state.responses[uid].updatedAt = Date.now();
    state.version = (parseInt(state.version, 10) || 0) + 1;
    state.updatedAt = Date.now();
    writeAssignmentActivityState(state);
    cacheAssignmentActivitySummary(cache, state);
    return out({ ok: true, version: state.version, t: state.updatedAt });
  } finally { lock.releaseLock(); }
}

// v8: capability-authenticated student submissions. Live students use their
// signed participant credential; hosted-homework students use the same
// unguessable pack capability already present in their assignment QR. Files
// land in the teacher-owned mailbox Drive folder as ordinary JSON. Uploads
// are chunked so a complete portfolio does not hit Apps Script request/cache
// value limits. Only the owner's admin token can list or download them (v29).
function putSubmission(cache, props, p, admin) {
  var sourceKind = '';
  var sourceId = '';
  var rateIdentity = '';
  if (p.c) {
    var code = String(p.c || '').toUpperCase();
    var secret = sessionSecretFor(code, cache, props);
    if (!secret) return out({ ok: false, e: 'no-session' });
    var actor = requestActor(p, code, secret, admin);
    if (!actor || actor.role !== 'participant') return out({ ok: false, e: 'denied' });
    sourceKind = 'live';
    sourceId = code;
    rateIdentity = actor.uid;
  } else {
    var packId = String(p.id || '');
    if (!/^PK-[0-9a-f-]{36}$/i.test(packId)) return out({ ok: false, e: 'bad-request' });
    if (!rateCheck(cache, 'r:subpack:' + packId.slice(-12), 160)) {
      return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
    }
    var manifest = findPackFile(packId);
    if (!manifest) return out({ ok: false, e: 'no-pack' });
    var packMeta;
    try { packMeta = JSON.parse(manifest.getBlob().getDataAsString(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return out({ ok: false, e: 'corrupt' }); }
    if (!mbTimingSafeEq_(String(p.k || ''), String(packMeta.k || ''))) return out({ ok: false, e: 'denied' });
    if (packMeta.expiresAt && Date.parse(packMeta.expiresAt) <= Date.now()) return out({ ok: false, e: 'expired' });
    sourceKind = 'homework';
    sourceId = packId;
    rateIdentity = packId.slice(-12) + ':' + String(p.k || '').slice(0, 12);
  }
  if (!rateCheck(cache, 'r:submission:' + rateIdentity, 80)) {
    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  }
  var sid = String(p.sid || '');
  var part = parseInt(p.part, 10) || 0;
  var of = parseInt(p.of, 10) || 0;
  var data = String(p.data || '');
  if (!/^SUB-[0-9a-f-]{36}$/i.test(sid) || part < 1 || of < 1 || part > of || of > 200
      || !data || data.length > MAX_MSG_CHARS) return out({ ok: false, e: 'bad-part' });
  var receiptKey = 'sr:' + sourceKind + ':' + sourceId + ':' + sid;
  var priorReceipt = cache.get(receiptKey);
  if (priorReceipt) {
    try { return out(JSON.parse(priorReceipt, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; })); } catch (receiptErr) { cache.remove(receiptKey); }
  }
  var cachePrefix = 'su:' + sourceKind + ':' + sourceId.slice(-12) + ':'
    + (sourceKind === 'live' && actor && actor.uid ? actor.uid.slice(-16) + ':' : '') + sid + ':';
  cache.put(cachePrefix + part, data, UPLOAD_TTL_SEC);
  if (part < of) return out({ ok: true, part: part });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, e: 'busy' });
  try {
    var lockedReceipt = cache.get(receiptKey);
    if (lockedReceipt) {
      try { return out(JSON.parse(lockedReceipt, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; })); } catch (lockedReceiptErr) { cache.remove(receiptKey); }
    }
    var keys = [];
    for (var i = 1; i <= of; i++) keys.push(cachePrefix + i);
    var found = cache.getAll(keys);
    var pieces = [];
    for (var j = 1; j <= of; j++) {
      var piece = found[cachePrefix + j];
      if (!piece) return out({ ok: false, e: 'missing-part', part: j });
      pieces.push(piece);
    }
    var assembled = pieces.join('');
    if (assembled.length > MAX_PACK_CHARS) return out({ ok: false, e: 'too-big' });
    var payload;
    try { payload = JSON.parse(assembled, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (parseErr) { return out({ ok: false, e: 'bad-data' }); }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)
        || typeof payload.studentName !== 'string' || payload.studentName.length > 80
        || !validateJsonValue(payload, 0)) return out({ ok: false, e: 'bad-data' });
    payload.mailboxReceipt = { sourceKind: sourceKind, sourceId: sourceId, receivedAt: new Date().toISOString() };
    var safeName = String(payload.studentName || 'Student').replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48) || 'Student';
    var stamp = Utilities.formatDate ? Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd-HHmmss') : String(Date.now());
    var filename = 'submission-' + safeName + '-' + stamp + '-' + sid.slice(-8) + '.json';
    packFolder().createFile(filename, JSON.stringify(payload, null, 2), 'application/json', sourceId);
    // The file is already in Drive. If the index update fails, signal the
    // next listing to rescan without retaining any names in properties.
    try {
      var sidx = readSubmissionIndex() || { v: 1, items: [] };
      sidx.items.push({ n: filename, at: Date.now(), kind: sourceKind, src: sourceId });
      writeSubmissionIndex(sidx);
    } catch (idxErr) {
      try { props.setProperty('mailbox_index_pending', '1'); } catch (_) {}
    }
    for (var r = 1; r <= of; r++) cache.remove(cachePrefix + r);
    var receipt = { ok: true, filename: filename, sourceKind: sourceKind, receivedAt: payload.mailboxReceipt.receivedAt };
    cache.put(receiptKey, JSON.stringify(receipt), UPLOAD_TTL_SEC);
    return out(receipt);
  } finally { lock.releaseLock(); }
}

// v29 submission pickup (admin only). A small index file in the mailbox folder
// lists submission files so AlloFlow can fetch them without a Drive download.
// Files saved before v29 (or missed by the index) are found by a folder scan.
// "got" marks files the teacher already collected; nothing is deleted.
var SUBMISSION_INDEX = 'submissions-index.json';
var SUBMISSION_INDEX_MAX = 5000;
var SUBMISSION_LIST_MAX = 300;
var SUBMISSION_SCAN_MS = 20000;
var SUBMISSION_NAME_RE = /^submission-[A-Za-z0-9_-]{1,120}\.json$/;

function readSubmissionIndex() {
  var file = findNamedPackFileV7(SUBMISSION_INDEX);
  if (!file) return null;
  // Treat a failed read differently from an absent file. Rebuilding over
  // a transient Drive error would lose assignments and collected flags.
  var raw = file.getBlob().getDataAsString();
  try {
    var idx = JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    if (idx && Array.isArray(idx.items)) return idx;
  } catch (_) {}
  throw mbDriveError_('drive-index');
}

function writeSubmissionIndex(idx) {
  if (idx.items.length > SUBMISSION_INDEX_MAX) {
    idx.limited = true;
    idx.items = idx.items.slice(idx.items.length - SUBMISSION_INDEX_MAX);
  }
  replacePackFileV7(SUBMISSION_INDEX, JSON.stringify(idx), 'application/json');
}

// Adds submission files the index does not know. Returns false when it ran
// out of time, so the next list continues the scan.
function scanSubmissionFiles(idx) {
  var known = Object.create(null);
  idx.items.forEach(function(item) { known[item.n] = true; });
  var folder = packFolder();
  var files;
  try { files = folder.searchFiles('title contains "submission-" and trashed = false'); } catch (e) { files = folder.getFiles(); }
  var started = Date.now();
  while (files.hasNext()) {
    if (Date.now() - started > SUBMISSION_SCAN_MS) return false;
    var file = files.next();
    var name = String(file.getName() || '');
    if (!SUBMISSION_NAME_RE.test(name) || known[name]) continue;
    known[name] = true;
    var at = 0;
    try { at = file.getDateCreated().getTime(); } catch (e2) {}
    var source = file.getSubmissionSource ? file.getSubmissionSource() : '';
    var kind = typeof source === 'string' && /^PK-[0-9a-f-]{36}$/i.test(source) ? 'homework'
      : typeof source === 'string' && /^[A-Z0-9]{4,8}$/.test(source) ? 'live' : '';
    idx.items.push({ n: name, at: at, kind: kind, src: kind ? source : '' });
  }
  idx.items.sort(function(x, y) { return (x.at || 0) - (y.at || 0); });
  return true;
}

function listSubmissions(p) {
  var sources = null;
  if (p.srcs !== undefined) {
    if (!Array.isArray(p.srcs) || !p.srcs.length || p.srcs.length > SUBMISSION_LIST_MAX
        || !p.srcs.every(function(s) { return typeof s === 'string' && /^PK-[0-9a-f-]{36}$/i.test(s); })) {
      return out({ ok: false, e: 'bad-request' });
    }
    sources = Object.create(null);
    p.srcs.forEach(function(s) { sources[s] = true; });
  }
  if (p.before !== undefined && (typeof p.before !== 'string' || !SUBMISSION_NAME_RE.test(p.before))) return out({ ok: false, e: 'bad-request' });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, e: 'busy' });
  var idx;
  var complete = true;
  try {
    var props = PropertiesService.getScriptProperties();
    var pending = props.getProperty('mailbox_index_pending');
    idx = readSubmissionIndex() || { v: 1, items: [] };
    if (!idx.scannedAt || p.rescan || pending) {
      complete = scanSubmissionFiles(idx);
      if (complete) idx.scannedAt = Date.now();
      else delete idx.scannedAt;
      writeSubmissionIndex(idx);
      if (pending && complete) props.deleteProperty('mailbox_index_pending');
    }
  } finally { lock.releaseLock(); }
  // Use the previous page's last filename as the boundary. New arrivals or
  // marked items between requests cannot push earlier work out of view.
  var end = idx.items.length;
  if (p.before) {
    end = idx.items.findIndex(function(item) { return item.n === p.before; });
    if (end < 0) return out({ ok: false, e: 'stale-cursor' });
  }
  if (idx.limited) complete = false;
  var wanted = idx.items.slice(0, end).filter(function(item) {
    if (sources && !item.src) complete = false;
    return (!sources || sources[item.src] === true) && (p.all || !item.got);
  });
  var items = wanted.slice(-SUBMISSION_LIST_MAX).reverse().map(function(item) {
    return { n: item.n, at: item.at || 0, kind: item.kind || '', src: item.src || '', got: item.got || 0 };
  });
  var more = Math.max(0, wanted.length - items.length);
  return out({ ok: true, items: items, more: more, next: more ? items[items.length - 1].n : '', complete: complete, t: Date.now() });
}

function getSubmission(p) {
  var name = String(p.n || '');
  if (!SUBMISSION_NAME_RE.test(name)) return out({ ok: false, e: 'bad-request' });
  var file = findNamedPackFileV7(name);
  if (!file) return out({ ok: false, e: 'no-file' });
  var text = String(file.getBlob().getDataAsString() || '');
  var of = Math.max(1, Math.ceil(text.length / GET_PART_CHARS));
  var part = Math.max(1, parseInt(p.part, 10) || 1);
  if (part > of) return out({ ok: false, e: 'bad-part' });
  return out({ ok: true, n: name, part: part, of: of, chars: text.length,
    data: text.slice((part - 1) * GET_PART_CHARS, part * GET_PART_CHARS) });
}

function markSubmissions(p) {
  var names = Array.isArray(p.names) ? p.names.slice(0, SUBMISSION_LIST_MAX) : [];
  var wanted = Object.create(null);
  names.forEach(function(name) { if (SUBMISSION_NAME_RE.test(String(name))) wanted[String(name)] = true; });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, e: 'busy' });
  try {
    var idx = readSubmissionIndex();
    if (!idx) return out({ ok: true, marked: 0 });
    var now = Date.now();
    var marked = 0;
    idx.items.forEach(function(item) {
      if (Object.prototype.hasOwnProperty.call(wanted, item.n) && !item.got) { item.got = now; marked++; }
    });
    if (marked) writeSubmissionIndex(idx);
    return out({ ok: true, marked: marked, t: now });
  } finally { lock.releaseLock(); }
}

function putPack(cache, p) {
  var id = String(p.id || '');
  if (!/^PK-[0-9a-f-]{36}$/i.test(id) || !isToken(p.k)) return out({ ok: false, e: 'bad-request' });
  var part = parseInt(p.part, 10) || 0;
  var of = parseInt(p.of, 10) || 0;
  var data = String(p.data || '');
  if (part < 1 || of < 1 || part > of || of > 200 || !data || data.length > MAX_MSG_CHARS) return out({ ok: false, e: 'bad-part' });
  cache.put('u:' + id + ':' + part, data, UPLOAD_TTL_SEC);
  if (part < of) return out({ ok: true, part: part });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, e: 'busy' });
  try {
    var keys = [];
    for (var i = 1; i <= of; i++) keys.push('u:' + id + ':' + i);
    var found = cache.getAll(keys);
    var pieces = [];
    for (var j = 1; j <= of; j++) {
      var piece = found['u:' + id + ':' + j];
      if (!piece) return out({ ok: false, e: 'missing-part', part: j });
      pieces.push(piece);
    }
    var assembled = pieces.join('');
    if (assembled.length > MAX_PACK_CHARS) return out({ ok: false, e: 'too-big' });
    // v11 clients send activities[]. A singular activity remains accepted so
    // deployed v10 clients can republish without losing their shared sidecar.
    var rawActivities = p.activities !== undefined && p.activities !== null
      ? p.activities
      : (p.activity !== undefined && p.activity !== null ? p.activity : []);
    var packActivities = normalizeAssignmentActivityConfigs(rawActivities, p.expiresAt);
    if (!packActivities) return out({ ok: false, e: 'bad-activity' });

    var oldCount = 0;
    var oldActivities = [];
    var oldManifest = findPackFile(id);
    if (oldManifest) {
      try {
        var oldManifestBody = JSON.parse(oldManifest.getBlob().getDataAsString(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        oldCount = parseInt(oldManifestBody.of, 10) || 0;
        oldActivities = assignmentActivitiesFromManifest(oldManifestBody);
      } catch (e) {}
    }
    var downloadParts = Math.max(1, Math.ceil(assembled.length / GET_PART_CHARS));
    for (var d = 1; d <= downloadParts; d++) {
      replacePackFileV7(packChunkNameV7(id, d), assembled.slice((d - 1) * GET_PART_CHARS, d * GET_PART_CHARS), 'text/plain');
    }
    for (var stale = downloadParts + 1; stale <= oldCount; stale++) {
      var staleFile = findNamedPackFileV7(packChunkNameV7(id, stale));
      if (staleFile) staleFile.setTrashed(true);
    }
    replacePackFileV7('pack-' + id + '.json', JSON.stringify({
      v: 3, k: String(p.k), t: Date.now(), title: String(p.title || '').slice(0, 140),
      expiresAt: String(p.expiresAt || ''), chars: assembled.length, of: downloadParts,
      activities: packActivities
    }), 'application/json');
    var nextActivityIds = {};
    for (var a = 0; a < packActivities.length; a++) {
      var packActivity = packActivities[a];
      nextActivityIds[packActivity.activityId] = true;
      if (!findAssignmentActivityFile(id, packActivity.activityId)) {
        writeAssignmentActivityState(newAssignmentActivityState({
          packId: id,
          activityId: packActivity.activityId,
          config: packActivity
        }));
      }
    }
    // Re-hosting the same pack id must not leave a removed activity sidecar.
    for (var oa = 0; oa < oldActivities.length; oa++) {
      var oldActivityId = oldActivities[oa].activityId;
      if (nextActivityIds[oldActivityId]) continue;
      var oldActivityFile = findAssignmentActivityFile(id, oldActivityId);
      if (oldActivityFile) oldActivityFile.setTrashed(true);
      cache.remove('as:' + id.slice(-12) + ':' + oldActivityId.slice(-12));
    }
    for (var r = 1; r <= of; r++) cache.remove('u:' + id + ':' + r);
    return out({ ok: true, id: id, chars: assembled.length, of: downloadParts, activities: packActivities.length });
  } finally { lock.releaseLock(); }
}

function futurePackExpiry(value) {
  var parsed = Date.parse(String(value || ''));
  var now = Date.now();
  if (!isFinite(parsed) || parsed <= now || parsed > now + 365 * 24 * 60 * 60 * 1000) return '';
  return new Date(parsed).toISOString();
}

// v12: lifecycle mutations are admin-only and deliberately narrow. Extension
// changes only an ACTIVE manifest's expiration; it never revives an expired
// credential. Cloning copies content into a fresh id/secret and fresh empty
// activity sidecars, so an expired assignment can be reused without carrying
// participants or responses forward.
function extendPack(cache, p) {
  var id = String(p.id || '');
  var expiresAt = futurePackExpiry(p.expiresAt);
  if (!/^PK-[0-9a-f-]{36}$/i.test(id) || !expiresAt) return out({ ok: false, e: 'bad-request' });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, e: 'busy' });
  try {
    var file = findPackFile(id);
    if (!file) return out({ ok: false, e: 'no-pack' });
    var manifest;
    try { manifest = JSON.parse(file.getBlob().getDataAsString(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return out({ ok: false, e: 'corrupt' }); }
    var currentExpiry = Date.parse(String(manifest.expiresAt || ''));
    if (isFinite(currentExpiry) && currentExpiry <= Date.now()) return out({ ok: false, e: 'expired' });
    var nextExpiry = Date.parse(expiresAt);
    if (isFinite(currentExpiry) && nextExpiry <= currentExpiry) return out({ ok: false, e: 'not-extension' });
    var activities = assignmentActivitiesFromManifest(manifest);
    for (var i = 0; i < activities.length; i++) activities[i].expiresAt = expiresAt;
    manifest.expiresAt = expiresAt;
    manifest.activities = activities;
    delete manifest.activity;
    manifest.t = Date.now();
    file.setContent(JSON.stringify(manifest));
    return out({ ok: true, id: id, expiresAt: expiresAt, activities: activities.length });
  } finally { lock.releaseLock(); }
}

function clonePack(cache, p) {
  var sourceId = String(p.sourceId || '');
  var id = String(p.id || '');
  var secret = String(p.k || '');
  var expiresAt = futurePackExpiry(p.expiresAt);
  if (!/^PK-[0-9a-f-]{36}$/i.test(sourceId)
      || !/^PK-[0-9a-f-]{36}$/i.test(id)
      || sourceId === id || !isToken(secret) || !expiresAt) return out({ ok: false, e: 'bad-request' });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, e: 'busy' });
  try {
    if (findPackFile(id)) return out({ ok: false, e: 'exists' });
    var sourceFile = findPackFile(sourceId);
    if (!sourceFile) return out({ ok: false, e: 'no-pack' });
    var source;
    try { source = JSON.parse(sourceFile.getBlob().getDataAsString(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return out({ ok: false, e: 'corrupt' }); }
    var parts = [];
    if (source.data !== undefined) {
      var legacy = String(source.data || '');
      for (var offset = 0; offset < legacy.length; offset += GET_PART_CHARS) parts.push(legacy.slice(offset, offset + GET_PART_CHARS));
      if (!parts.length) parts.push('');
    } else {
      var sourceCount = Math.max(1, parseInt(source.of, 10) || 1);
      for (var part = 1; part <= sourceCount; part++) {
        var chunk = findNamedPackFileV7(packChunkNameV7(sourceId, part));
        if (!chunk) return out({ ok: false, e: 'corrupt', part: part });
        parts.push(chunk.getBlob().getDataAsString());
      }
    }
    var chars = parts.reduce(function(sum, value) { return sum + value.length; }, 0);
    if (chars > MAX_PACK_CHARS) return out({ ok: false, e: 'too-big' });
    for (var d = 0; d < parts.length; d++) replacePackFileV7(packChunkNameV7(id, d + 1), parts[d], 'text/plain');
    var activities = assignmentActivitiesFromManifest(source);
    for (var a = 0; a < activities.length; a++) activities[a].expiresAt = expiresAt;
    replacePackFileV7('pack-' + id + '.json', JSON.stringify({
      v: 3, k: secret, t: Date.now(), title: String(source.title || '').slice(0, 140),
      expiresAt: expiresAt, chars: chars, of: parts.length, activities: activities
    }), 'application/json');
    for (var s = 0; s < activities.length; s++) {
      writeAssignmentActivityState(newAssignmentActivityState({
        packId: id, activityId: activities[s].activityId, config: activities[s]
      }));
    }
    return out({ ok: true, id: id, expiresAt: expiresAt, title: String(source.title || '').slice(0, 140), chars: chars, of: parts.length, activities: activities.length });
  } finally { lock.releaseLock(); }
}

function getPack(cache, p) {
  var id = String(p.id || '');
  if (!/^PK-[0-9a-f-]{36}$/i.test(id)) return out({ ok: false, e: 'bad-request' });
  if (!rateCheck(cache, 'r:packid:' + id.slice(-12), PARTICIPANT_READS_PER_MIN * 4)) {
    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  }
  if (!rateCheck(cache, 'r:pack:' + id.slice(-12) + ':' + String(p.k || '').slice(0, 12), PARTICIPANT_READS_PER_MIN)) {
    return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  }
  var file = findPackFile(id);
  if (!file) return out({ ok: false, e: 'no-pack' });
  var body;
  try { body = JSON.parse(file.getBlob().getDataAsString(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (err) { return out({ ok: false, e: 'corrupt' }); }
  if (!mbTimingSafeEq_(String(p.k || ''), String(body.k || ''))) return out({ ok: false, e: 'denied' });
  if (body.expiresAt && Date.parse(body.expiresAt) <= Date.now()) return out({ ok: false, e: 'expired' });
  var part = Math.max(1, parseInt(p.part, 10) || 1);
  if (body.data !== undefined) {
    var legacy = String(body.data || '');
    var legacyOf = Math.max(1, Math.ceil(legacy.length / GET_PART_CHARS));
    if (part > legacyOf) return out({ ok: false, e: 'bad-part' });
    return out({ ok: true, id: id, title: String(body.title || ''), part: part, of: legacyOf,
      chars: legacy.length, data: legacy.slice((part - 1) * GET_PART_CHARS, part * GET_PART_CHARS) });
  }
  var chunkCount = Math.max(1, parseInt(body.of, 10) || 1);
  if (part > chunkCount) return out({ ok: false, e: 'bad-part' });
  var chunk = findNamedPackFileV7(packChunkNameV7(id, part));
  if (!chunk) return out({ ok: false, e: 'corrupt', part: part });
  return out({ ok: true, id: id, title: String(body.title || ''), part: part, of: chunkCount,
    chars: parseInt(body.chars, 10) || 0, data: chunk.getBlob().getDataAsString() });
}

function delPack(cache, p) {
  var id = String(p.id || '');
  if (!/^PK-[0-9a-f-]{36}$/i.test(id)) return out({ ok: false, e: 'bad-request' });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out({ ok: false, e: 'busy' });
  try {
    var file = findPackFile(id);
    var count = 0;
    var activities = [];
    if (file) {
      try {
        var manifest = JSON.parse(file.getBlob().getDataAsString(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        count = Math.min(200, Math.max(0, parseInt(manifest.of, 10) || 0));
        activities = assignmentActivitiesFromManifest(manifest);
      } catch (e) {}
      file.setTrashed(true);
    }
    for (var i = 1; i <= count; i++) {
      var chunk = findNamedPackFileV7(packChunkNameV7(id, i));
      if (chunk) chunk.setTrashed(true);
    }
    for (var a = 0; a < activities.length; a++) {
      var activityId = activities[a].activityId;
      var activityFile = findAssignmentActivityFile(id, activityId);
      if (activityFile) activityFile.setTrashed(true);
      var aKey = 'as:' + id.slice(-12) + ':' + activityId.slice(-12);
      cache.remove(aKey);
      cache.remove(aKey + ':erased');
    }
    return out({ ok: true });
  } finally { lock.releaseLock(); }
}
// ---------------------------------------------------------------------------
// v24: delivery into the OWNER's Drive, Google Forms, and page import.
//
// Every write lands in a "Delivered documents" subfolder of the mailbox folder.
// Both folders are created by this script, which is what keeps them reachable
// under the drive.file scope declared in appsscript.json: the script sees only
// what it created and never searches the rest of the Drive. Nothing here is
// served to students; the admin gate in handle() is what makes an
// anyone-can-POST deployment safe to give a Drive scope at all.
// ---------------------------------------------------------------------------

function deliveryFolder() {
  var parent = packFolder();
  var it = parent.getFoldersByName(DELIVERY_FOLDER_NAME);
  if (it.hasNext()) return it.next();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    throw new Error('Delivery folder initialization is busy; retry shortly.');
  }
  try {
    var it2 = parent.getFoldersByName(DELIVERY_FOLDER_NAME);
    if (it2.hasNext()) return it2.next();
    return parent.createFolder(DELIVERY_FOLDER_NAME);
  } finally { lock.releaseLock(); }
}

function safeFileName(value, fallback) {
  var name = String(value || '')
    .replace(/[\u202A-\u202E\u2066-\u2069\u200E\u200F\u007F-\u009F]/g, '')
    .replace(/[\\\/:*?"<>|\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^\.+|\.+$/g, '')
    .trim();
  if (!name) name = fallback || 'AlloFlow document';
  if (/^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(name)) name = '_' + name;
  return name.slice(0, 120);
}

// Neutralize CSV formula triggers (=, +, -, @, |, tab, CR, including after leading whitespace/BOM)
// before uploading or converting to Google Sheets so student-authored strings cannot execute formulas.
function mbNeutralizeCsvText_(text) {
  var src = String(text == null ? '' : text);
  if (src.charCodeAt(0) === 0xFEFF) src = src.slice(1);
  var rows = [];
  var row = [];
  var cell = '';
  var inQuotes = false;
  for (var i = 0; i < src.length; i++) {
    var ch = src.charAt(i);
    if (inQuotes) {
      if (ch === '"') {
        if (src.charAt(i + 1) === '"') { cell += '"'; i++; }
        else inQuotes = false;
      } else cell += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell); cell = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && src.charAt(i + 1) === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) { row.push(cell); rows.push(row); }
  var outRows = rows.map(function (r) {
    return r.map(function (c) {
      var val = String(c == null ? '' : c);
      var trimmed = val.trim();
      var isNumeric = trimmed !== '' && /^-?\d+(?:\.\d+)?$/.test(trimmed);
      if (!isNumeric && /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(val)) {
        val = "'" + val;
      }
      return /[",\r\n]/.test(val) ? '"' + val.replace(/"/g, '""') + '"' : val;
    }).join(',');
  });
  return '\uFEFF' + outRows.join('\r\n');
}

function decodeDeliveryBytes(p) {
  if (typeof p.b64 === 'string' && p.b64) {
    var b64 = p.b64.replace(/\s+/g, '');
    if (b64.length > Math.ceil(DELIVER_MAX_BYTES / 3) * 4 + 4) return { e: 'too-large' };
    try {
      return { bytes: /[-_]/.test(b64) ? Utilities.base64DecodeWebSafe(b64) : Utilities.base64Decode(b64) };
    } catch (err) { return { e: 'bad-request' }; }
  }
  if (typeof p.text === 'string' && p.text) {
    if (p.text.length > DELIVER_MAX_TEXT_CHARS) return { e: 'too-large' };
    return { bytes: Utilities.newBlob(p.text, 'text/plain', 'x').getBytes() };
  }
  return { e: 'bad-request' };
}

// Multipart upload through the Drive REST API so Drive performs the DOCX /
function deliverDocument(p) {
  var mime = String(p.mime || '').toLowerCase().split(';')[0].trim();
  if (!Object.prototype.hasOwnProperty.call(DELIVER_ALLOWED_MIMES, mime)) return out({ ok: false, e: 'bad-mime' });
  var convert = String(p.convert || 'auto');
  var target = Object.prototype.hasOwnProperty.call(DELIVER_CONVERT_TARGETS, mime) ? DELIVER_CONVERT_TARGETS[mime] : '';
  if (convert === 'none') target = '';
  else if (convert !== 'auto') {
    var wanted = Object.prototype.hasOwnProperty.call(DELIVER_CONVERT_ALIASES, convert) ? DELIVER_CONVERT_ALIASES[convert] : '';
    if (!wanted || wanted !== target) return out({ ok: false, e: 'bad-convert' });
  }
  var decoded = decodeDeliveryBytes(p);
  if (decoded.e) return out({ ok: false, e: decoded.e });
  var deliveryBytes = decoded.bytes;
  if (mime === 'text/csv') {
    try {
      var csvText = typeof p.text === 'string' && p.text ? p.text : Utilities.newBlob(deliveryBytes, 'text/csv; charset=UTF-8', 'x').getDataAsString('UTF-8');
      deliveryBytes = Utilities.newBlob(mbNeutralizeCsvText_(csvText), 'text/csv; charset=UTF-8', 'x').getBytes();
    } catch (csvErr) {}
  }
  if (deliveryBytes.length > DELIVER_MAX_BYTES) return out({ ok: false, e: 'too-large' });
  var name = safeFileName(p.name, 'AlloFlow document');
  var folder;
  try { folder = deliveryFolder(); } catch (err) {
    return out({ ok: false, e: 'drive-error', d: String((err && err.message) || err).slice(0, 200) });
  }
  if (target) {
    try {
      var made = mbDriveUpload_(deliveryBytes, mime, name, target, folder.getId());
      return out({ ok: true, id: made.id, url: made.webViewLink || ('https://drive.google.com/open?id=' + made.id), name: name, mime: made.mimeType, converted: true, t: Date.now() });
    } catch (err) {
      return out({ ok: false, e: 'drive-error', d: err.code || 'drive-error', status: err.status });
    }
  }
  try {
    var blobMime = /^text\//i.test(mime) ? (mime + '; charset=UTF-8') : mime;
    var file = folder.createFile(Utilities.newBlob(deliveryBytes, blobMime, name));
    return out({ ok: true, id: file.getId(), url: file.getUrl(), name: name, mime: mime, converted: false, t: Date.now() });
  } catch (err2) {
    return out({ ok: false, e: 'drive-error', d: String((err2 && err2.message) || err2).slice(0, 200) });
  }
}

function formChoiceText(value) {
  return (typeof value === 'string' || typeof value === 'number') ? String(value).replace(/\s+/g, ' ').trim() : '';
}

// Validate before creating anything. A shortened list changes the meaning of
// numeric keys. Blank, duplicate or truncated choices cannot be graded safely.
function mailboxFormChoices_(item, isQuiz) {
  var raw = Array.isArray(item.options) ? item.options : [];
  if (raw.length > MAX_FORM_CHOICES) return { error: 'Use up to ' + MAX_FORM_CHOICES + ' choices per question.' };
  var options = raw.map(formChoiceText);
  var key = item.answer != null ? item.answer : item.answers != null ? item.answers : item.correct;
  var keys = !isQuiz || key == null ? [] : Array.isArray(key) ? key : [key];
  if (isQuiz && Number(item.points) > 0 && !keys.length) {
    return { error: 'Choose a correct answer for a graded question or set the points to zero.' };
  }
  if (options.length < 2 && !keys.length) return { options: [] };
  if (options.length < 2 || options.some(function(label, i) { return !label || label.length > 200 || options.indexOf(label) !== i; })) {
    return { error: 'Use distinct, nonempty choices up to 200 characters each.' };
  }
  var correct = [];
  for (var i = 0; i < keys.length; i++) {
    var index = typeof keys[i] === 'number' ? keys[i] : options.indexOf(formChoiceText(keys[i]));
    if (!Number.isInteger(index) || index < 0 || index >= options.length || correct.indexOf(index) >= 0) {
      return { error: 'The answer key must match each correct choice exactly once.' };
    }
    correct.push(index);
  }
  if (item.type !== 'checkbox' && correct.length > 1) return { error: 'Choose one correct answer or use checkboxes.' };
  return { options: options, correct: correct };
}

function deliverForm(p) {
  var title = safeFileName(p.title, 'AlloFlow quiz');
  var items = Array.isArray(p.items) ? p.items : [];
  if (!items.length) return out({ ok: false, e: 'bad-request' });
  if (items.length > MAX_FORM_ITEMS) return out({ ok: false, e: 'form-limit', d: 'Split this form into groups of up to ' + MAX_FORM_ITEMS + ' items.' });
  var isQuiz = p.quiz !== false;
  var prepared = [];
  for (var i = 0; i < items.length; i++) {
    var row = items[i] || {};
    var prompt = String(row.prompt || row.question || '').trim();
    if (prompt.length > 500) return out({ ok: false, e: 'form-limit', d: 'Shorten question ' + (i + 1) + ' to 500 characters.' });
    if (!row.type || row.type === 'mc' || row.type === 'checkbox') {
      prepared[i] = mailboxFormChoices_(row, isQuiz);
      if (prepared[i].error) return out({ ok: false, e: 'form-choices', d: 'Question ' + (i + 1) + '. ' + prepared[i].error });
      if (!prompt && prepared[i].correct && prepared[i].correct.length) return out({ ok: false, e: 'form-choices', d: 'Enter a prompt for graded question ' + (i + 1) + '.' });
    }
  }
  var form;
  try {
    form = FormApp.create(title);
  } catch (err) {
    // The shipped manifest does not grant the Forms scope; a teacher opts in
    // by adding it (README). Say so instead of a generic server error.
    return out({ ok: false, e: 'forms-scope', d: String((err && err.message) || err).slice(0, 200) });
  }
  var built = 0;
  try {
    if (typeof p.description === 'string' && p.description) form.setDescription(String(p.description).slice(0, 2000));
    if (isQuiz) form.setIsQuiz(true);
    try { form.setCollectEmail(false); } catch (e1) {}
    try { form.setRequireLogin(false); } catch (e2) {}   // Workspace-only setter; students have no accounts
    items.forEach(function (raw, rowIndex) {
      var item = raw && typeof raw === 'object' ? raw : {};
      var type = String(item.type || 'mc');
      var prompt = String(item.prompt || item.question || '').trim().slice(0, 500);
      if (!prompt) return;
      var parsedPoints = parseInt(item.points, 10);
      var points = Math.max(0, Math.min(100, Number.isFinite(parsedPoints) ? parsedPoints : (isQuiz ? 1 : 0)));
      if (type === 'section') {
        form.addSectionHeaderItem().setTitle(prompt).setHelpText(String(item.help || '').slice(0, 1000));
        built++;
        return;
      }
      if (type === 'mc' || type === 'checkbox') {
        var options = prepared[rowIndex].options;
        if (options.length < 2) return;
        var correct = prepared[rowIndex].correct;
        var q = type === 'mc' ? form.addMultipleChoiceItem() : form.addCheckboxItem();
        q.setTitle(prompt);
        if (item.help) q.setHelpText(String(item.help).slice(0, 1000));
        q.setChoices(options.map(function (text, i) { return correct.length ? q.createChoice(text, correct.indexOf(i) >= 0) : q.createChoice(text); }));
        if (correct.length && points) q.setPoints(points);
        if (item.required) q.setRequired(true);
        built++;
        return;
      }
      var t = type === 'paragraph' ? form.addParagraphTextItem() : form.addTextItem();
      t.setTitle(prompt);
      if (item.help) t.setHelpText(String(item.help).slice(0, 1000));
      if (isQuiz && points) t.setPoints(points);
      // Expected short answers and rubrics belong in the teacher's grading
      // materials. Google Forms general feedback is visible to respondents.
      if (item.required) t.setRequired(true);
      built++;
    });
    if (built === 0) {
      try { mbDriveRequest_('patch', form.getId(), { fields: 'id' }, { trashed: true }); } catch (trashErr0) {}
      return out({ ok: false, e: 'bad-request', d: 'No valid form items to build.', dropped: items.length });
    }
  } catch (err3) {
    try { mbDriveRequest_('patch', form.getId(), { fields: 'id' }, { trashed: true }); } catch (trashErr) {}
    return out({ ok: false, e: 'form-error', d: String((err3 && err3.message) || err3).slice(0, 200) });
  }
  var filed = false;
  try {
    var parent = deliveryFolder().getId();
    var formFile = mbDriveRequest_('get', form.getId(), { fields: 'parents' });
    var move = { addParents: parent, fields: 'id,parents' };
    if (formFile.parents && formFile.parents.length) move.removeParents = formFile.parents.join(',');
    var moved = mbDriveRequest_('patch', form.getId(), move, {});
    filed = moved.parents && moved.parents.indexOf(parent) >= 0;
  } catch (_) { /* Some projects may only have Forms access to this file. */ }
  return out({ ok: true, filed: !!filed, id: form.getId(), editUrl: form.getEditUrl(), url: form.getPublishedUrl(), items: built, dropped: Math.max(0, items.length - built), quiz: isQuiz, t: Date.now() });
}

function fetchPageBlockedIpv4Parts_(parts) {
  if (!parts || parts.length !== 4) return true;
  var b0 = parts[0], b1 = parts[1], b2 = parts[2];
  if (b0 === 0 || b0 === 10 || b0 === 127) return true;
  if (b0 === 100 && b1 >= 64 && b1 <= 127) return true;
  if (b0 === 169 && b1 === 254) return true;
  if (b0 === 172 && b1 >= 16 && b1 <= 31) return true;
  if (b0 === 192 && b1 === 0 && (b2 === 0 || b2 === 2)) return true;
  if (b0 === 192 && b1 === 168) return true;
  if (b0 === 198 && (b1 === 18 || b1 === 19)) return true;
  if (b0 >= 224) return true;
  return false;
}

function fetchPageParseIpv4Host_(h) {
  var segs = String(h || '').split('.');
  if (segs.length < 1 || segs.length > 4) return null;
  var nums = [];
  for (var i = 0; i < segs.length; i++) {
    var seg = segs[i];
    if (!/^(?:0x[0-9a-f]+|0[0-7]*|[1-9]\d*)$/i.test(seg)) return null;
    var val = /^0x/i.test(seg) ? parseInt(seg.slice(2), 16) : (seg.length > 1 && seg.charAt(0) === '0' ? parseInt(seg, 8) : parseInt(seg, 10));
    if (!isFinite(val) || val < 0 || val > 0xffffffff) return null;
    nums.push(val);
  }
  var n = nums.length;
  for (var j = 0; j < n - 1; j++) {
    if (nums[j] > 255) return null;
  }
  var last = nums[n - 1];
  if (n === 1) {
    return [(last >>> 24) & 255, (last >>> 16) & 255, (last >>> 8) & 255, last & 255];
  }
  if (n === 2) {
    if (last > 0xffffff) return null;
    return [nums[0], (last >>> 16) & 255, (last >>> 8) & 255, last & 255];
  }
  if (n === 3) {
    if (last > 0xffff) return null;
    return [nums[0], nums[1], (last >>> 8) & 255, last & 255];
  }
  if (last > 255) return null;
  return [nums[0], nums[1], nums[2], last];
}

function fetchPageBlockedIpv6_(h) {
  var cleaned = String(h || '').split('%')[0];
  var sides = cleaned.split('::');
  if (sides.length > 2) return true;
  function parseSide(str, allowV4Tail) {
    if (!str) return [];
    var parts = str.split(':');
    var outGroups = [];
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part) return null;
      if (allowV4Tail && i === parts.length - 1 && part.indexOf('.') >= 0) {
        var v4 = fetchPageParseIpv4Host_(part);
        if (!v4) return null;
        outGroups.push(((v4[0] & 255) << 8) | (v4[1] & 255));
        outGroups.push(((v4[2] & 255) << 8) | (v4[3] & 255));
      } else {
        if (!/^[0-9a-f]{1,4}$/i.test(part)) return null;
        outGroups.push(parseInt(part, 16));
      }
    }
    return outGroups;
  }
  var left = parseSide(sides[0], sides.length === 1);
  var right = sides.length === 2 ? parseSide(sides[1], true) : [];
  if (left === null || right === null) return true;
  var groups;
  if (sides.length === 1) {
    if (left.length !== 8) return true;
    groups = left;
  } else {
    var missing = 8 - (left.length + right.length);
    if (missing < 1) return true;
    groups = left.slice();
    for (var z = 0; z < missing; z++) groups.push(0);
    for (var r = 0; r < right.length; r++) groups.push(right[r]);
  }
  if ((groups[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 ULA
  if ((groups[0] & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
  if ((groups[0] & 0xffc0) === 0xfec0) return true; // fec0::/10 deprecated site-local
  if ((groups[0] & 0xff00) === 0xff00) return true; // ff00::/8 multicast
  if (groups[0] === 0x2002) return true; // 2002::/16 6to4
  if (groups[0] === 0x2001 && (groups[1] & 0xfe00) === 0x0000) return true; // 2001::/23 IETF / Teredo
  if (groups[0] === 0x0064 && groups[1] === 0xff9b && groups[2] === 1) return true; // 64:ff9b:1::/48 local NAT64
  if (groups[0] === 0x0064 && groups[1] === 0xff9b && groups[2] === 0 && groups[3] === 0 && groups[4] === 0 && groups[5] === 0) return true; // 64:ff9b::/96
  if (groups[0] === 0 && groups[1] === 0 && groups[2] === 0 && groups[3] === 0 && groups[4] === 0xffff && groups[5] === 0) {
    return fetchPageBlockedIpv4Parts_([groups[6] >>> 8, groups[6] & 255, groups[7] >>> 8, groups[7] & 255]); // ::ffff:0:0:0/96 IPv4-translated
  }
  var firstFiveZero = groups[0] === 0 && groups[1] === 0 && groups[2] === 0 && groups[3] === 0 && groups[4] === 0;
  if (firstFiveZero) {
    if (groups[5] === 0xffff) {
      return fetchPageBlockedIpv4Parts_([groups[6] >>> 8, groups[6] & 255, groups[7] >>> 8, groups[7] & 255]);
    }
    if (groups[5] === 0 && groups[6] === 0 && (groups[7] === 0 || groups[7] === 1)) return true;
    if (groups[5] === 0) return fetchPageBlockedIpv4Parts_([groups[6] >>> 8, groups[6] & 255, groups[7] >>> 8, groups[7] & 255]);
  }
  return false;
}

function fetchPageHeader_(headers, name) {
  if (!headers || typeof headers !== 'object') return '';
  var target = String(name || '').toLowerCase();
  var keys = Object.keys(headers);
  for (var i = 0; i < keys.length; i++) {
    if (String(keys[i]).toLowerCase() === target) return String(headers[keys[i]] || '');
  }
  return '';
}

function fetchPageExtractHost_(url) {
  var authority = (String(url || '').match(/^https?:\/\/([^\/?#]+)/i) || [])[1] || '';
  if (!authority || /[\\@\s]/.test(authority)) return '';
  if (authority.charAt(0) === '[') {
    var bracketMatch = authority.match(/^\[([^\]]+)\](?::\d+)?$/);
    return bracketMatch ? bracketMatch[1] : '';
  }
  var stripped = authority.replace(/:\d+$/, '');
  if (/[:\[\]]/.test(stripped)) return '';
  return stripped;
}

function fetchPageBlockedHost(host) {
  var h = String(host || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  if (!h || h === 'localhost' || h === 'metadata.google' || /\.(local|internal|localhost|metadata\.google)$/.test(h)) return true;
  if (h.indexOf(':') >= 0) return fetchPageBlockedIpv6_(h);
  var ipv4 = fetchPageParseIpv4Host_(h);
  if (ipv4) return fetchPageBlockedIpv4Parts_(ipv4);
  if (/^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|198\.1[89]\.)/.test(h)) return true;
  if (/^(?:0x[0-9a-f]+|\d+)$/i.test(h)) return true;
  return false;
}

function decodeHtmlEntities(s) {
  var named = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '\u2013', mdash: '\u2014',
    hellip: '\u2026', lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d', copy: '\u00a9'
  };
  return String(s || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (m, body) {
    var b = body.toLowerCase();
    if (b.charAt(0) === '#') {
      var code = b.charAt(1) === 'x' ? parseInt(b.slice(2), 16) : parseInt(b.slice(1), 10);
      return isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m;
    }
    return named.hasOwnProperty(b) ? named[b] : m;
  });
}

function htmlToPlainText(html) {
  var s = String(html || '');
  var title = '';
  var tm = s.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (tm) title = decodeHtmlEntities(tm[1]).replace(/\s+/g, ' ').trim().slice(0, 300);
  s = s.replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template|iframe)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(nav|footer|aside)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|tr|blockquote|pre|section|article|dd|dt|figcaption)>/gi, '\n')
    .replace(/<\/(td|th)>/gi, '\t')
    .replace(/<[^>]+>/g, ' ');
  s = decodeHtmlEntities(s)
    .replace(/[ \u00a0]+/g, ' ')
    .replace(/ *\t */g, '\t')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return { title: title, text: s };
}

// Read a page FOR the owner. UrlFetchApp runs from Google's servers, which is
// why it succeeds where browser-side reader proxies get flagged as bots. Admin
// only (gated in handle), private ranges refused, rate-limited, size-capped.
function fetchPage(cache, p) {
  var url = String(p.url || '').trim();
  if (url.length > 2048 || !/^https?:\/\/[^\s]+$/i.test(url)) return out({ ok: false, e: 'bad-url' });
  var host = fetchPageExtractHost_(url);
  if (fetchPageBlockedHost(host)) return out({ ok: false, e: 'blocked-url' });
  if (!rateCheck(cache, 'r:fetchpage:t', FETCHPAGE_PER_MIN)) return out({ ok: false, e: 'rate-limited', retryAfterMs: 60000 });
  var res;
  var currentUrl = url;
  var status = 0;
  for (var hop = 0; hop <= 5; hop++) {
    try {
      res = UrlFetchApp.fetch(currentUrl, {
        method: 'get',
        muteHttpExceptions: true,
        followRedirects: false,
        validateHttpsCertificates: true,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; AlloFlowClassMailbox/' + VERSION + '; +https://alloflow-cdn.pages.dev)',
          'Accept': 'text/html,application/xhtml+xml;q=0.9,text/plain;q=0.8,*/*;q=0.5',
          'Accept-Language': 'en-US,en;q=0.8'
        }
      });
    } catch (err) {
      return out({ ok: false, e: 'fetch-error', d: String((err && err.message) || err).slice(0, 200) });
    }
    status = res.getResponseCode();
    if (status >= 300 && status < 400) {
      if (hop === 5) return out({ ok: false, e: 'too-many-redirects' });
      var redirHeaders = res.getHeaders() || {};
      var loc = fetchPageHeader_(redirHeaders, 'location').trim();
      if (!loc) return out({ ok: false, e: 'bad-redirect' });
      var nextUrl = '';
      if (/^https?:\/\/[^\s]+$/i.test(loc)) {
        nextUrl = loc;
      } else {
        var baseOrigin = (currentUrl.match(/^(https?:\/\/[^\/?#]+)/i) || [])[1] || '';
        if (!baseOrigin) return out({ ok: false, e: 'bad-redirect' });
        if (loc.indexOf('//') === 0) nextUrl = ((currentUrl.match(/^(https?:)/i) || [])[1] || 'https:') + loc;
        else if (loc.charAt(0) === '/') nextUrl = baseOrigin + loc;
        else {
          var basePath = currentUrl.slice(baseOrigin.length).replace(/[?#].*$/, '');
          var dirPath = basePath.indexOf('/') === 0 ? basePath.replace(/[^\/]*$/, '') : '/';
          nextUrl = baseOrigin + dirPath + loc;
        }
      }
      if (nextUrl.length > 2048 || !/^https?:\/\/[^\s]+$/i.test(nextUrl)) return out({ ok: false, e: 'bad-url' });
      var nextHost = fetchPageExtractHost_(nextUrl);
      if (fetchPageBlockedHost(nextHost)) return out({ ok: false, e: 'blocked-url' });
      currentUrl = nextUrl;
      continue;
    }
    break;
  }
  if (status < 200 || status >= 300) return out({ ok: false, e: 'fetch-error', status: status });
  var headers = res.getHeaders() || {};
  var contentType = fetchPageHeader_(headers, 'content-type').toLowerCase();
  var isHtml = /html|xml/.test(contentType);
  var isText = /^text\//.test(contentType);
  if (contentType && !isHtml && !isText) return out({ ok: false, e: 'bad-content-type', contentType: contentType.slice(0, 80) });
  var raw = String(res.getContentText() || '');
  var rawTruncated = raw.length > FETCHPAGE_MAX_RAW_CHARS;
  if (rawTruncated) raw = raw.slice(0, FETCHPAGE_MAX_RAW_CHARS);
  var parsed = (isHtml || /<\s*(html|body|p|div)[\s>]/i.test(raw)) ? htmlToPlainText(raw) : { title: '', text: raw.trim() };
  var text = parsed.text;
  var truncated = rawTruncated || text.length > FETCHPAGE_MAX_TEXT_CHARS;
  if (text.length > FETCHPAGE_MAX_TEXT_CHARS) text = text.slice(0, FETCHPAGE_MAX_TEXT_CHARS);
  if (!text) return out({ ok: false, e: 'empty-page', status: status });
  return out({ ok: true, url: url, status: status, contentType: contentType.slice(0, 80), title: parsed.title, text: text, chars: text.length, truncated: truncated, t: Date.now() });
}

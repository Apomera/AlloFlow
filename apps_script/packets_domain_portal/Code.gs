/**
 * AlloFlow Packets — Domain-Locked School Student Portal (Google Apps Script)
 *
 * Designed for Google Workspace for Education districts whose admin policy
 * blocks public ("Anyone") Apps Script web apps.
 *
 * Deployment settings (appsscript.json):
 *   - Execute as: Me (USER_DEPLOYING)
 *   - Who has access: Anyone within <your school domain> (DOMAIN)
 *   - OAuth scopes: userinfo.email, drive.file (no domain-wide admin scope)
 *
 * How it works:
 *   1. Google enforces Workspace sign-in before this script runs.
 *   2. This script verifies fail-closed that Session.getActiveUser().getEmail()
 *      belongs to ALLOWED_DOMAIN (configured via Script Properties or derived
 *      from the deploying teacher's own Workspace domain).
 *   3. The deploying teacher (owner) can publish any standalone offline Packets
 *      HTML file directly in the built-in Teacher Console, copy the domain-locked
 *      student link (?id=<packId>&k=<secret>), close links, and download returned
 *      student results (.csv or .json) to open in Add up results or Make for my class.
 *   4. Students open the portal URL with ?id=<packId>&k=<secret> (or enter them
 *      in the page), load their lesson from the teacher's "AlloFlow Class Mailbox"
 *      Drive folder via google.script.run, complete the activity in a sandboxed
 *      iframe (allow-scripts only, no allow-same-origin), and turn in results
 *      privately back to the teacher's Drive folder via google.script.run.
 *   5. Submissions store only the student's code name and take-home result data;
 *      student email addresses are used strictly for domain verification and are
 *      never written into submission files.
 */

var PORTAL_VERSION = 6;
var PORTAL_FOLDER_NAME = 'AlloFlow Class Mailbox';
var MAX_PORTAL_PACK_CHARS = 8 * 1024 * 1024;
var MAX_PORTAL_SUBMISSION_CHARS = 2 * 1024 * 1024;
var MAX_ZIP_RETURN_BYTES = 20 * 1024 * 1024;
var MAX_SUBMISSIONS_PER_MIN = 120;
var SUBMISSION_FILE_RE = /^submission-[A-Za-z0-9_-]{1,120}\.(?:json|csv)$/;

function portalSafeParse_(raw) {
  try {
    return JSON.parse(String(raw || ''), function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  } catch (e) {
    return null;
  }
}

function portalEmailDomain_(email) {
  var s = String(email || '').trim().toLowerCase();
  var at = s.lastIndexOf('@');
  if (at <= 0 || at === s.length - 1) return '';
  var domain = s.slice(at + 1);
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(domain) ? domain : '';
}

function portalAllowedDomain_() {
  var props = PropertiesService.getScriptProperties();
  var configured = String(props.getProperty('ALLOWED_DOMAIN') || '').trim().toLowerCase();
  if (configured) {
    return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(configured) ? configured : '';
  }
  var eff = '';
  try { eff = Session.getEffectiveUser().getEmail(); } catch (e) { eff = ''; }
  return portalEmailDomain_(eff);
}

function portalVerifyDomainUser_() {
  var allowed = portalAllowedDomain_();
  if (!allowed) return { ok: false, e: 'domain-not-configured' };
  var activeEmail = '';
  try { activeEmail = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase(); } catch (e) { activeEmail = ''; }
  var activeDomain = portalEmailDomain_(activeEmail);
  if (!activeEmail || !activeDomain || activeDomain !== allowed) {
    return { ok: false, e: 'domain-denied' };
  }
  return { ok: true, domain: allowed, email: activeEmail };
}

function portalVerifyOwner_() {
  var auth = portalVerifyDomainUser_();
  if (!auth.ok) return auth;
  var eff = '';
  try { eff = String(Session.getEffectiveUser().getEmail() || '').trim().toLowerCase(); } catch (e) { eff = ''; }
  if (!eff || auth.email !== eff) {
    return { ok: false, e: 'not-owner' };
  }
  return { ok: true, domain: auth.domain, email: auth.email };
}

function portalTimingSafeEq_(aRaw, bRaw) {
  var a = String(aRaw || '');
  var b = String(bRaw || '');
  if (!a || !b || a.length > 256 || b.length > 256) return false;
  if (typeof Utilities !== 'undefined' && Utilities && typeof Utilities.computeDigest === 'function'
      && Utilities.DigestAlgorithm && Utilities.Charset) {
    var d1 = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, a, Utilities.Charset.UTF_8);
    var d2 = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, b, Utilities.Charset.UTF_8);
    if (d1.length !== d2.length) return false;
    var diff = 0;
    for (var i = 0; i < d1.length; i++) diff |= (d1[i] & 0xff) ^ (d2[i] & 0xff);
    return diff === 0;
  }
  var maxLen = Math.max(a.length, b.length);
  var out = a.length ^ b.length;
  for (var j = 0; j < maxLen; j++) {
    out |= (a.charCodeAt(j % a.length) || 0) ^ (b.charCodeAt(j % b.length) || 0);
  }
  return out === 0;
}

function portalValidPackId_(id) {
  return typeof id === 'string' && /^PK-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id);
}

function portalValidSecret_(k) {
  return typeof k === 'string' && /^[A-Za-z0-9_-]{16,96}$/.test(k);
}

function portalRandomSecret_() {
  var raw = (Utilities.getUuid() + Utilities.getUuid()).replace(/[^A-Za-z0-9]/g, '');
  if (typeof Utilities.base64EncodeWebSafe === 'function' && typeof Utilities.computeDigest === 'function'
      && Utilities.DigestAlgorithm && Utilities.Charset) {
    var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw + ':' + Date.now(), Utilities.Charset.UTF_8);
    return Utilities.base64EncodeWebSafe(digest).replace(/=+$/, '').slice(0, 32);
  }
  return raw.slice(0, 32);
}

function portalFolder_() {
  var it = DriveApp.getFoldersByName(PORTAL_FOLDER_NAME);
  if (it.hasNext()) return it.next();
  var folder = DriveApp.createFolder(PORTAL_FOLDER_NAME);
  try { folder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}
  return folder;
}

function portalReadPackFile_(packId) {
  var folder = portalFolder_();
  var fileName = 'pack-' + packId + '.json';
  var files = folder.getFilesByName(fileName);
  if (!files.hasNext()) return null;
  var file = files.next();
  var raw = file.getBlob().getDataAsString('UTF-8');
  if (!raw || raw.length > MAX_PORTAL_PACK_CHARS) return null;
  var rec = portalSafeParse_(raw);
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return null;
  return { file: file, rec: rec };
}

function portalReadPackRecord_(packId) {
  var found = portalReadPackFile_(packId);
  return found ? found.rec : null;
}

function portalIsClosed_(rec) {
  if (!rec) return true;
  if (rec.revoked === true) return true;
  if (rec.expiresAt && isFinite(Date.parse(rec.expiresAt)) && Date.parse(rec.expiresAt) <= Date.now()) {
    return true;
  }
  return false;
}

function portalRateAllow_(bucket, limit) {
  var cache = CacheService.getScriptCache();
  var key = 'pr:' + bucket + ':' + Math.floor(Date.now() / 60000);
  var count = (parseInt(cache.get(key), 10) || 0) + 1;
  if (count > limit) return false;
  cache.put(key, String(count), 65);
  return true;
}

function portalServiceUrl_() {
  try {
    if (typeof ScriptApp !== 'undefined' && ScriptApp && typeof ScriptApp.getService === 'function') {
      var svc = ScriptApp.getService();
      if (svc && typeof svc.getUrl === 'function') return String(svc.getUrl() || '');
    }
  } catch (e) {}
  return '';
}

function doGet(e) {
  var auth = portalVerifyDomainUser_();
  if (!auth.ok) {
    return HtmlService.createHtmlOutput(
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>School sign-in required</title></head>' +
      '<body style="font-family:system-ui,sans-serif;max-width:36rem;margin:2rem auto;padding:0 1rem">' +
      '<h1>School account required</h1>' +
      '<p>This practice portal is locked to your school Google Workspace domain. Sign in with your school account and reload.</p>' +
      '</body></html>'
    ).setTitle('School sign-in required').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DENY);
  }
  var params = (e && e.parameter) || {};
  var packId = portalValidPackId_(params.id) ? String(params.id) : '';
  var secret = portalValidSecret_(params.k) ? String(params.k) : '';
  var tmpl = HtmlService.createTemplateFromFile('Index');
  tmpl.initialPackId = packId;
  tmpl.initialSecret = secret;
  tmpl.schoolDomain = auth.domain;
  tmpl.portalVersion = PORTAL_VERSION;
  return tmpl.evaluate()
    .setTitle('AlloFlow Packets — School Portal')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DENY);
}

function getPortalPack(packId, secret) {
  var auth = portalVerifyDomainUser_();
  if (!auth.ok) return { ok: false, e: auth.e };
  if (!portalValidPackId_(packId) || !portalValidSecret_(secret)) return { ok: false, e: 'bad-request' };
  if (!portalRateAllow_('read', 240)) return { ok: false, e: 'rate-limited' };
  var rec = portalReadPackRecord_(packId);
  if (!rec) return { ok: false, e: 'no-pack' };
  if (!portalTimingSafeEq_(secret, rec.k || rec.secret)) return { ok: false, e: 'denied' };
  if (portalIsClosed_(rec)) return { ok: false, e: 'expired' };
  var payloadText = typeof rec.data === 'string' ? rec.data : (typeof rec.html === 'string' ? rec.html : '');
  if (!payloadText) return { ok: false, e: 'empty-pack' };
  return {
    ok: true,
    packId: packId,
    title: String(rec.title || '').slice(0, 120),
    expiresAt: rec.expiresAt || '',
    kind: rec.html ? 'html' : 'class-practice',
    data: payloadText
  };
}

function putPortalSubmission(packId, secret, submissionPayload, opts) {
  var auth = portalVerifyDomainUser_();
  if (!auth.ok) return { ok: false, e: auth.e };
  if (!portalValidPackId_(packId) || !portalValidSecret_(secret)) return { ok: false, e: 'bad-request' };
  if (typeof submissionPayload !== 'string' || !submissionPayload || submissionPayload.length > MAX_PORTAL_SUBMISSION_CHARS) {
    return { ok: false, e: 'too-big' };
  }
  if (!portalRateAllow_('sub', MAX_SUBMISSIONS_PER_MIN)) return { ok: false, e: 'rate-limited' };
  var rec = portalReadPackRecord_(packId);
  if (!rec) return { ok: false, e: 'no-pack' };
  if (!portalTimingSafeEq_(secret, rec.k || rec.secret)) return { ok: false, e: 'denied' };
  if (portalIsClosed_(rec)) return { ok: false, e: 'expired' };

  var folder = portalFolder_();
  var cleanPack = packId.replace(/[^A-Za-z0-9_-]/g, '');
  var cleanId = Utilities.getUuid().replace(/[^A-Za-z0-9]/g, '').slice(0, 12);
  var nowIso = new Date().toISOString();

  // Support standard offline Packets CSV results (e.g. from alloflow-packet-save iframe bridge)
  var trimmed = submissionPayload.replace(/^\uFEFF/, '');
  var wantsCsv = (opts && opts.format === 'csv') ||
    (trimmed.indexOf('alloflow-packet-result/1') >= 0 && trimmed.indexOf('<') < 0 && trimmed.charAt(0) !== '{');
  if (wantsCsv) {
    if (trimmed.indexOf('alloflow-packet-result/1') < 0) return { ok: false, e: 'bad-format' };
    var csvName = 'submission-' + cleanPack + '-' + cleanId + '.csv';
    var csvFile = folder.createFile(csvName, submissionPayload, MimeType.PLAIN_TEXT);
    try { csvFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}
    return { ok: true, filename: csvName, format: 'csv', receivedAt: nowIso };
  }

  var parsed = portalSafeParse_(submissionPayload);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ok: false, e: 'bad-json' };
  var isTakeHome = parsed.kind === 'alloflow-take-home-result' || parsed.kind === 'alloflow-take-home-submission';
  if (!isTakeHome) return { ok: false, e: 'bad-format' };
  var envelope = parsed.kind === 'alloflow-take-home-submission' ? parsed : {
    kind: 'alloflow-take-home-submission',
    assignmentId: packId,
    studentName: '',
    takeHomeResult: parsed
  };
  envelope.assignmentId = packId;
  var rawStudentName = envelope.studentName || parsed.learner || parsed.learnerName ||
    (envelope.takeHomeResult && (envelope.takeHomeResult.learner || envelope.takeHomeResult.learnerName)) || '';
  envelope.studentName = String(rawStudentName).replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40);
  // Never store student email addresses inside the submission JSON; keep code-name privacy.
  envelope.mailboxReceipt = {
    sourceKind: 'homework',
    sourceId: packId,
    portal: 'domain-locked',
    receivedAt: nowIso
  };
  var fileName = 'submission-' + cleanPack + '-' + cleanId + '.json';
  var file = folder.createFile(fileName, JSON.stringify(envelope), MimeType.PLAIN_TEXT);
  try { file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}
  return { ok: true, filename: fileName, format: 'json', receivedAt: nowIso };
}

function getTeacherPortalStatus() {
  var auth = portalVerifyDomainUser_();
  if (!auth.ok) return { ok: false, e: auth.e };
  var eff = '';
  try { eff = String(Session.getEffectiveUser().getEmail() || '').trim().toLowerCase(); } catch (e) {}
  return {
    ok: true,
    v: PORTAL_VERSION,
    domain: auth.domain,
    isOwner: !!(eff && auth.email === eff),
    portalUrl: portalServiceUrl_()
  };
}

function publishPortalHtmlPack(htmlText, title, daysValid) {
  var owner = portalVerifyOwner_();
  if (!owner.ok) return { ok: false, e: owner.e };
  if (typeof htmlText !== 'string' || !htmlText || htmlText.length > MAX_PORTAL_PACK_CHARS) {
    return { ok: false, e: 'bad-pack' };
  }
  var looksLikePacket = htmlText.indexOf('alloflow-packet-manifest') >= 0 ||
    htmlText.indexOf('alloflow-take-home-lesson/') >= 0 ||
    htmlText.indexOf('http-equiv="Content-Security-Policy"') >= 0;
  if (!looksLikePacket) return { ok: false, e: 'not-packet' };

  var days = Math.max(1, Math.min(30, Math.round(Number(daysValid) || 7)));
  var packId = 'PK-' + Utilities.getUuid().toLowerCase();
  var secret = portalRandomSecret_();
  var cleanTitle = String(title || 'Practice Packet').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120) || 'Practice Packet';
  var nowIso = new Date().toISOString();
  var expiresAt = new Date(Date.now() + days * 86400000).toISOString();

  var record = {
    kind: 'alloflow-portal-pack/1',
    packId: packId,
    title: cleanTitle,
    k: secret,
    createdAt: nowIso,
    expiresAt: expiresAt,
    revoked: false,
    html: htmlText
  };
  var folder = portalFolder_();
  var file = folder.createFile('pack-' + packId + '.json', JSON.stringify(record), MimeType.PLAIN_TEXT);
  try { file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}

  var baseUrl = portalServiceUrl_();
  var studentUrl = baseUrl ? (baseUrl + '?id=' + encodeURIComponent(packId) + '&k=' + encodeURIComponent(secret)) : '';
  return {
    ok: true,
    packId: packId,
    secret: secret,
    title: cleanTitle,
    expiresAt: expiresAt,
    studentUrl: studentUrl
  };
}

function listPortalPacks() {
  var owner = portalVerifyOwner_();
  if (!owner.ok) return { ok: false, e: owner.e };
  var folder = portalFolder_();
  var subCounts = Object.create(null);
  var files = folder.getFiles();
  var packFiles = [];
  while (files.hasNext()) {
    var f = files.next();
    var name = String(f.getName() || '');
    if (SUBMISSION_FILE_RE.test(name)) {
      var m = /^submission-(PK-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})-[A-Za-z0-9_-]+\.(?:json|csv)$/i.exec(name);
      if (m) {
        var pidKey = m[1].toLowerCase();
        subCounts[pidKey] = (subCounts[pidKey] || 0) + 1;
      }
    } else if (/^pack-PK-[a-f0-9-]+\.json$/i.test(name)) {
      packFiles.push(f);
    }
  }
  var baseUrl = portalServiceUrl_();
  var packs = [];
  for (var i = 0; i < packFiles.length && packs.length < 100; i++) {
    try {
      var rec = portalSafeParse_(packFiles[i].getBlob().getDataAsString('UTF-8'));
      if (!rec || typeof rec !== 'object') continue;
      var pid = String(rec.packId || packFiles[i].getName().replace(/^pack-|\.json$/g, ''));
      var closed = portalIsClosed_(rec);
      var kVal = String(rec.k || rec.secret || '');
      var url = (!closed && kVal)
        ? (baseUrl ? (baseUrl + '?id=' + encodeURIComponent(pid) + '&k=' + encodeURIComponent(kVal))
          : ('?id=' + encodeURIComponent(pid) + '&k=' + encodeURIComponent(kVal)))
        : '';
      packs.push({
        packId: pid,
        title: String(rec.title || pid).slice(0, 120),
        createdAt: rec.createdAt || '',
        expiresAt: rec.expiresAt || '',
        closed: closed,
        revoked: rec.revoked === true,
        submissions: subCounts[pid.toLowerCase()] || 0,
        studentUrl: url
      });
    } catch (e) {}
  }
  packs.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  return { ok: true, packs: packs };
}

function extendPortalPack(packId, addDays) {
  var owner = portalVerifyOwner_();
  if (!owner.ok) return { ok: false, e: owner.e };
  if (!portalValidPackId_(packId)) return { ok: false, e: 'bad-request' };
  var found = portalReadPackFile_(packId);
  if (!found) return { ok: false, e: 'no-pack' };
  var days = Math.max(1, Math.min(30, Math.round(Number(addDays) || 7)));
  var curMs = found.rec.expiresAt && isFinite(Date.parse(found.rec.expiresAt)) ? Date.parse(found.rec.expiresAt) : 0;
  var baseMs = Math.max(Date.now(), curMs);
  var nextExp = new Date(baseMs + days * 86400000).toISOString();
  found.rec.expiresAt = nextExp;
  found.rec.revoked = false;
  delete found.rec.revokedAt;
  found.file.setContent(JSON.stringify(found.rec));
  var kVal = String(found.rec.k || found.rec.secret || '');
  var baseUrl = portalServiceUrl_();
  var url = kVal
    ? (baseUrl ? (baseUrl + '?id=' + encodeURIComponent(packId) + '&k=' + encodeURIComponent(kVal))
      : ('?id=' + encodeURIComponent(packId) + '&k=' + encodeURIComponent(kVal)))
    : '';
  return { ok: true, packId: packId, expiresAt: nextExp, revoked: false, studentUrl: url };
}

function portalExtractCodeName_(text, ext) {
  var raw = String(text || '').replace(/^\uFEFF/, '');
  if (!raw) return '';
  if (ext === 'json') {
    var obj = portalSafeParse_(raw);
    if (!obj || typeof obj !== 'object') return '';
    var cand = obj.studentName || obj.learner || (obj.takeHomeResult && (obj.takeHomeResult.learner || obj.takeHomeResult.learnerName)) || '';
    return String(cand || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40);
  }
  // CSV: read learner column from header + first data row (never email addresses)
  var lines = raw.split(/\r?\n/);
  if (lines.length < 2) return '';
  function splitRow(ln) {
    var cols = [], cur = '', inQ = false;
    for (var i = 0; i < ln.length; i++) {
      var ch = ln.charAt(i);
      if (inQ) {
        if (ch === '"' && ln.charAt(i + 1) === '"') { cur += '"'; i++; }
        else if (ch === '"') inQ = false;
        else cur += ch;
      } else if (ch === '"') inQ = true;
      else if (ch === ',') { cols.push(cur); cur = ''; }
      else cur += ch;
    }
    cols.push(cur);
    return cols;
  }
  var hdr = splitRow(lines[0]).map(function (c) { return String(c || '').replace(/^'/, '').trim().toLowerCase(); });
  var idx = hdr.indexOf('learner');
  if (idx < 0) return '';
  for (var r = 1; r < lines.length && r < 6; r++) {
    var ln = String(lines[r] || '').trim();
    if (!ln || ln.charAt(0) === '#') continue;
    var row = splitRow(ln);
    var val = String(row[idx] || '').replace(/^'/, '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40);
    if (val) return val;
  }
  return '';
}

function revokePortalPack(packId) {
  var owner = portalVerifyOwner_();
  if (!owner.ok) return { ok: false, e: owner.e };
  if (!portalValidPackId_(packId)) return { ok: false, e: 'bad-request' };
  var found = portalReadPackFile_(packId);
  if (!found) return { ok: false, e: 'no-pack' };
  found.rec.revoked = true;
  found.rec.revokedAt = new Date().toISOString();
  found.file.setContent(JSON.stringify(found.rec));
  return { ok: true, packId: packId, revoked: true };
}

function listPortalSubmissions(packId) {
  var owner = portalVerifyOwner_();
  if (!owner.ok) return { ok: false, e: owner.e };
  if (packId && !portalValidPackId_(packId)) return { ok: false, e: 'bad-request' };
  var folder = portalFolder_();
  var prefix = (packId ? ('submission-' + packId + '-') : 'submission-').toLowerCase();
  var files = folder.getFiles();
  var out = [];
  while (files.hasNext() && out.length < 300) {
    var f = files.next();
    var name = String(f.getName() || '');
    if (!SUBMISSION_FILE_RE.test(name) || name.toLowerCase().indexOf(prefix) !== 0) continue;
    var ext = name.slice(-4) === '.csv' ? 'csv' : 'json';
    var created = '';
    try { created = f.getDateCreated ? f.getDateCreated().toISOString() : ''; } catch (e) {}
    var bytes = 0;
    try { bytes = f.getSize ? f.getSize() : 0; } catch (e) {}
    var codeName = '';
    try {
      var preview = f.getBlob ? f.getBlob().getDataAsString('UTF-8') : '';
      if (preview && preview.length <= MAX_PORTAL_SUBMISSION_CHARS) {
        codeName = portalExtractCodeName_(ext === 'json' ? preview : preview.slice(0, 4096), ext);
      }
    } catch (e) {}
    out.push({
      fileName: name,
      ext: ext,
      codeName: codeName,
      createdAt: created,
      bytes: bytes
    });
  }
  return { ok: true, submissions: out };
}

function getPortalSubmission(fileName) {
  var owner = portalVerifyOwner_();
  if (!owner.ok) return { ok: false, e: owner.e };
  var clean = String(fileName || '').trim();
  if (!SUBMISSION_FILE_RE.test(clean)) return { ok: false, e: 'bad-request' };
  var folder = portalFolder_();
  var files = folder.getFilesByName(clean);
  if (!files.hasNext()) return { ok: false, e: 'no-file' };
  var raw = files.next().getBlob().getDataAsString('UTF-8');
  if (raw.length > MAX_PORTAL_SUBMISSION_CHARS) return { ok: false, e: 'too-big' };
  return { ok: true, fileName: clean, ext: clean.slice(-4) === '.csv' ? 'csv' : 'json', text: raw };
}

function downloadPortalReturnsZip(packId) {
  var owner = portalVerifyOwner_();
  if (!owner.ok) return { ok: false, e: owner.e };
  if (packId && !portalValidPackId_(packId)) return { ok: false, e: 'bad-request' };
  var folder = portalFolder_();
  var prefix = (packId ? ('submission-' + packId + '-') : 'submission-').toLowerCase();
  var files = folder.getFiles();
  var blobs = [];
  var totalBytes = 0;
  var skippedCount = 0;
  var scanned = 0;
  while (files.hasNext() && scanned < 5000) {
    scanned++;
    var f = files.next();
    var name = String(f.getName() || '');
    if (!SUBMISSION_FILE_RE.test(name) || name.toLowerCase().indexOf(prefix) !== 0) continue;
    if (blobs.length >= 300) {
      skippedCount++;
      continue;
    }
    var sz = 0;
    try { sz = Number(f.getSize ? f.getSize() : 0) || 0; } catch (e) { sz = 0; }
    if (sz > MAX_PORTAL_SUBMISSION_CHARS || (totalBytes + sz) > MAX_ZIP_RETURN_BYTES) {
      skippedCount++;
      continue;
    }
    var blob = f.getBlob();
    if (blob && typeof blob.setName === 'function') blob = blob.setName(name);
    blobs.push(blob);
    totalBytes += sz;
  }
  if (!blobs.length) {
    return skippedCount > 0
      ? { ok: false, e: 'too-big', skippedCount: skippedCount }
      : { ok: false, e: 'no-submissions' };
  }
  var zipName = (packId ? ('Packets-returns-' + packId) : 'Packets-portal-returns') + '.zip';
  var zipBlob = Utilities.zip(blobs, zipName);
  var b64 = Utilities.base64Encode(zipBlob.getBytes());
  return {
    ok: true,
    fileName: zipName,
    count: blobs.length,
    skippedCount: skippedCount,
    truncated: skippedCount > 0,
    dataB64: b64
  };
}

function purgeClosedPortalPacks() {
  var owner = portalVerifyOwner_();
  if (!owner.ok) return { ok: false, e: owner.e };
  var folder = portalFolder_();
  var files = folder.getFiles();
  var purged = 0;
  while (files.hasNext() && purged < 200) {
    var f = files.next();
    var name = String(f.getName() || '');
    if (!/^pack-PK-[a-f0-9-]+\.json$/i.test(name)) continue;
    try {
      var raw = f.getBlob().getDataAsString('UTF-8');
      var rec = portalSafeParse_(raw);
      if (rec && portalIsClosed_(rec)) {
        f.setTrashed(true);
        purged++;
      }
    } catch (e) {}
  }
  return { ok: true, purged: purged };
}

// AlloFlow District Progress Hub — Self-Hosted HTTP Server with RBAC, Origin Allowlist & Audit Logging.
// Zero third-party npm runtime dependencies (uses Node built-in node:http + node:sqlite).
// 100% controlled by the school district on their own VM, Docker container, or internal cloud.
'use strict';

const http = require('node:http');
const crypto = require('node:crypto');
const { URL } = require('node:url');
const { DistrictHubStore } = require('./store.cjs');
const { parseOneRosterBundle } = require('./oneroster.cjs');

const MAX_BODY_BYTES = 2 * 1024 * 1024;

function sendJson(res, status, data, originHeader) {
  const body = JSON.stringify(data);
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'Referrer-Policy': 'no-referrer',
    'Content-Length': Buffer.byteLength(body),
  };
  if (originHeader) {
    headers['Access-Control-Allow-Origin'] = originHeader;
    headers['Vary'] = 'Origin';
  }
  res.writeHead(status, headers);
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let bytes = 0;
    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request body exceeds 2 MB limit.'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v));
      } catch (_) {
        reject(Object.assign(new Error('Invalid JSON request body.'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function resolveAllowedOrigin(reqOrigin, allowedOrigins) {
  if (!reqOrigin) return '';
  if (!Array.isArray(allowedOrigins) || !allowedOrigins.length) return '';
  if (allowedOrigins.includes(reqOrigin)) return reqOrigin;
  return '';
}

function createDistrictHubServer(options = {}) {
  const store = options.store || new DistrictHubStore(options.dbPath || ':memory:', {
    pseudonymousOnly: Boolean(options.pseudonymousOnly),
  });
  const allowedOrigins = Array.isArray(options.allowedOrigins) ? options.allowedOrigins : [];
  // Map of bearer token -> { id, role: 'student'|'teacher'|'specialist'|'principal'|'district_admin', schoolId?, classIds?, studentCode? }
  const tokenMap = options.tokens && typeof options.tokens === 'object' ? options.tokens : {};
  const districtName = String(options.districtName || 'District Reading Hub');
  const rateLimitWindowMs = Math.max(1000, Number(options.rateLimitWindowMs) || 60000);
  const rateLimitMax = Math.max(5, Number(options.rateLimitMax) || 120);
  const authFailMax = Math.max(3, Number(options.authFailMax) || 30);
  const rateBuckets = new Map();

  function checkRateLimit(bucketKey, maxHits) {
    const now = Date.now();
    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets) {
        if (v.resetAt <= now) rateBuckets.delete(k);
      }
      if (rateBuckets.size > 5000) rateBuckets.clear();
    }
    let rec = rateBuckets.get(bucketKey);
    if (!rec || rec.resetAt <= now) {
      rec = { count: 0, resetAt: now + rateLimitWindowMs };
      rateBuckets.set(bucketKey, rec);
    }
    rec.count += 1;
    if (rec.count > maxHits) {
      return { ok: false, retryAfterSec: Math.max(1, Math.ceil((rec.resetAt - now) / 1000)) };
    }
    return { ok: true, retryAfterSec: 0 };
  }

  const tokenEntries = Object.keys(tokenMap).map((k) => ({
    digest: crypto.createHash('sha256').update(String(k)).digest(),
    actor: tokenMap[k],
  }));

  function authenticate(req) {
    const auth = String(req.headers.authorization || '');
    const m = /^Bearer\s+(.+)$/i.exec(auth.trim());
    if (!m) return null;
    const token = m[1].trim();
    const candidate = crypto.createHash('sha256').update(token).digest();
    let matched = null;
    for (const entry of tokenEntries) {
      if (crypto.timingSafeEqual(candidate, entry.digest)) matched = entry.actor;
    }
    if (matched) return matched;
    if (typeof store.verifyStudentSyncToken === 'function') {
      return store.verifyStudentSyncToken(token);
    }
    return null;
  }

  function canAccessClass(actor, cls) {
    if (!actor || !cls) return false;
    if (actor.role === 'district_admin') return true;
    if (actor.role === 'principal') return actor.schoolId === cls.school_id;
    if (actor.role === 'teacher' || actor.role === 'specialist') {
      if (Array.isArray(actor.classIds) && actor.classIds.includes(cls.id)) return true;
      return Boolean(cls.teacher_id && cls.teacher_id === actor.id);
    }
    return false;
  }

  function canAccessStudent(actor, studentCode) {
    if (!actor) return false;
    if (actor.role === 'district_admin') return true;
    if (actor.role === 'student') return actor.studentCode === studentCode;
    const st = store.getStudent(studentCode);
    if (!st) return actor.role === 'teacher' || actor.role === 'specialist';
    if (actor.role === 'principal') return actor.schoolId === st.school_id;
    if (actor.role === 'teacher' || actor.role === 'specialist') {
      const cls = store.getClassById(st.class_id);
      return canAccessClass(actor, cls);
    }
    return false;
  }

  function resolveScopedClass(actor, requestedClassId) {
    const target = String(requestedClassId || (Array.isArray(actor.classIds) ? actor.classIds[0] : '') || '').trim();
    if (!target) {
      return { ok: false, status: 403, error: 'Class scope required for teacher or specialist access.' };
    }
    const cls = store.getClassById(target);
    const allowed = cls
      ? canAccessClass(actor, cls)
      : (Array.isArray(actor.classIds) && actor.classIds.includes(target));
    if (!allowed) {
      return { ok: false, status: 403, error: 'Not authorized for this class.' };
    }
    return { ok: true, classId: target };
  }

  function resolveAnalyticsScope(actor, url) {
    if (!actor || actor.role === 'student' || actor.role === 'student_ingest') {
      return { ok: false, status: 403, error: 'Educator role required.' };
    }
    const reqSchool = String(url.searchParams.get('schoolId') || '').trim();
    const reqClass = String(url.searchParams.get('classId') || '').trim();
    if (actor.role === 'district_admin') {
      const scope = {};
      if (reqSchool) scope.schoolId = reqSchool;
      if (reqClass) scope.classId = reqClass;
      return { ok: true, scope };
    }
    if (actor.role === 'principal') {
      if (!actor.schoolId) {
        return { ok: false, status: 403, error: 'School scope required for principal access.' };
      }
      if (reqSchool && reqSchool !== actor.schoolId) {
        return { ok: false, status: 403, error: 'Not authorized for this school.' };
      }
      if (reqClass) {
        const cls = store.getClassById(reqClass);
        if (!cls || !canAccessClass(actor, cls)) {
          return { ok: false, status: 403, error: 'Not authorized for this class.' };
        }
        return { ok: true, scope: { classId: reqClass } };
      }
      return { ok: true, scope: { schoolId: actor.schoolId } };
    }
    if (actor.role === 'teacher' || actor.role === 'specialist') {
      if (reqSchool && (!actor.schoolId || reqSchool !== actor.schoolId)) {
        return { ok: false, status: 403, error: 'Not authorized for this school.' };
      }
      const scoped = resolveScopedClass(actor, reqClass);
      if (!scoped.ok) return scoped;
      return { ok: true, scope: { classId: scoped.classId } };
    }
    return { ok: false, status: 403, error: 'Educator role required.' };
  }

  const server = http.createServer(async (req, res) => {
    const reqOrigin = String(req.headers.origin || '');
    const corsOrigin = resolveAllowedOrigin(reqOrigin, allowedOrigins);

    if (req.method === 'OPTIONS') {
      if (reqOrigin && !corsOrigin) {
        return sendJson(res, 403, { error: 'Origin not allowed by district policy.' }, '');
      }
      const preflightHeaders = {
        'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Max-Age': '600',
        'Vary': 'Origin',
      };
      if (corsOrigin) preflightHeaders['Access-Control-Allow-Origin'] = corsOrigin;
      res.writeHead(204, preflightHeaders);
      res.end();
      return;
    }

    if (reqOrigin && !corsOrigin) {
      return sendJson(res, 403, { error: 'Origin not allowed by district policy.' }, '');
    }

    const url = new URL(req.url || '/', 'http://localhost');
    const path = url.pathname;

    try {
      // Health check (public within district network — exposes zero student data)
      if (req.method === 'GET' && path === '/api/v1/health') {
        return sendJson(res, 200, {
          ok: true,
          service: 'alloflow-district-hub',
          version: 1,
          districtName,
          pseudonymousOnly: store.pseudonymousOnly,
        }, corsOrigin);
      }

      // All other routes require a valid district-issued RBAC token
      const clientIp = String((req.socket && req.socket.remoteAddress) || 'unknown');
      const genLimit = checkRateLimit('req:' + clientIp, rateLimitMax);
      if (!genLimit.ok) {
        res.setHeader('Retry-After', String(genLimit.retryAfterSec));
        return sendJson(res, 429, { error: 'Too many requests. Please try again shortly.' }, corsOrigin);
      }
      const actor = authenticate(req);
      if (!actor) {
        const failLimit = checkRateLimit('authfail:' + clientIp, authFailMax);
        if (!failLimit.ok) {
          res.setHeader('Retry-After', String(failLimit.retryAfterSec));
          return sendJson(res, 429, { error: 'Too many failed authentication attempts. Please wait before retrying.' }, corsOrigin);
        }
        return sendJson(res, 401, { error: 'District authentication required.' }, corsOrigin);
      }

      // Ingest-only student QR sync tokens may ONLY POST /api/v1/sessions for their own code
      if (actor.role === 'student_ingest' && !(req.method === 'POST' && path === '/api/v1/sessions')) {
        return sendJson(res, 403, { error: 'Ingest-only student sync token cannot access this route.' }, corsOrigin);
      }

      // POST /api/v1/roster/import (district_admin or principal)
      if (req.method === 'POST' && path === '/api/v1/roster/import') {
        if (actor.role !== 'district_admin' && actor.role !== 'principal') {
          return sendJson(res, 403, { error: 'Admin or principal role required to import rosters.' }, corsOrigin);
        }
        const body = await readJsonBody(req);
        const result = store.importRoster(body, actor);
        return sendJson(res, 200, { ok: true, imported: result }, corsOrigin);
      }

      // POST /api/v1/roster/oneroster-csv (OneRoster 1.1 CSV bundle with pseudonymous code-name derivation)
      if (req.method === 'POST' && path === '/api/v1/roster/oneroster-csv') {
        if (actor.role !== 'district_admin' && actor.role !== 'principal') {
          return sendJson(res, 403, { error: 'Admin or principal role required to import OneRoster CSV files.' }, corsOrigin);
        }
        const body = await readJsonBody(req);
        const parsed = parseOneRosterBundle({
          orgsCsv: body.orgsCsv || '',
          classesCsv: body.classesCsv || '',
          usersCsv: body.usersCsv || '',
          enrollmentsCsv: body.enrollmentsCsv || '',
        }, {
          pseudonymousOnly: store.pseudonymousOnly,
          salt: body.salt || districtName,
        });
        const imported = store.importRoster(parsed.roster, actor);
        return sendJson(res, 200, {
          ok: true,
          imported,
          binderLookupCsv: parsed.binderLookupCsv,
          pseudonymousOnly: store.pseudonymousOnly,
        }, corsOrigin);
      }

      // GET /api/v1/classes
      if (req.method === 'GET' && path === '/api/v1/classes') {
        if (actor.role === 'student') return sendJson(res, 403, { error: 'Educator role required.' }, corsOrigin);
        let classes = store.listClasses(
          actor.role === 'principal' ? { schoolId: actor.schoolId } : {}
        );
        if (actor.role === 'teacher' || actor.role === 'specialist') {
          classes = classes.filter((c) => canAccessClass(actor, c));
        }
        return sendJson(res, 200, { ok: true, classes }, corsOrigin);
      }

      // POST /api/v1/sessions (student or educator submitting a signed take-home result)
      if (req.method === 'POST' && path === '/api/v1/sessions') {
        const body = await readJsonBody(req);
        const sessionObj = body.session || body;
        const code = String(sessionObj.learner || sessionObj.learnerName || body.studentCode || '').trim();
        if (!code) {
          return sendJson(res, 400, { error: 'Student code required.' }, corsOrigin);
        }
        if ((actor.role === 'student' || actor.role === 'student_ingest') && (!actor.studentCode || actor.studentCode !== code)) {
          return sendJson(res, 403, { error: 'Students may only submit their own reading sessions.' }, corsOrigin);
        }
        if (actor.role !== 'district_admin' && actor.role !== 'student' && actor.role !== 'student_ingest') {
          const existingStudent = store.getStudent(code);
          if (existingStudent && !canAccessStudent(actor, code)) {
            return sendJson(res, 403, { error: 'Not authorized for this student record.' }, corsOrigin);
          }
          const reqSchool = String(body.schoolId || '').trim();
          const reqClass = String(body.classId || '').trim();
          if (actor.role === 'principal') {
            if (!actor.schoolId || (reqSchool && reqSchool !== actor.schoolId)) {
              return sendJson(res, 403, { error: 'Not authorized for this school.' }, corsOrigin);
            }
            if (reqClass) {
              const cls = store.getClassById(reqClass);
              if (cls && !canAccessClass(actor, cls)) {
                return sendJson(res, 403, { error: 'Not authorized for this class.' }, corsOrigin);
              }
            }
          } else if (actor.role === 'teacher' || actor.role === 'specialist') {
            if (reqSchool && actor.schoolId && reqSchool !== actor.schoolId) {
              return sendJson(res, 403, { error: 'Not authorized for this school.' }, corsOrigin);
            }
            if (reqClass) {
              const scoped = resolveScopedClass(actor, reqClass);
              if (!scoped.ok) return sendJson(res, scoped.status, { error: scoped.error }, corsOrigin);
            }
          }
        }
        const out = store.upsertSession(sessionObj, {
          studentCode: code,
          schoolId: body.schoolId || actor.schoolId || '',
          classId: body.classId || (Array.isArray(actor.classIds) ? actor.classIds[0] : '') || '',
          backpack: body.backpack || null,
        }, actor);
        return sendJson(res, 200, out, corsOrigin);
      }

      // GET /api/v1/student/:code/backpack & POST /api/v1/student/:code/backpack
      const bpMatch = /^\/api\/v1\/student\/([^/]+)\/backpack$/.exec(path);
      if (bpMatch) {
        const code = decodeURIComponent(bpMatch[1]);
        if (!canAccessStudent(actor, code)) {
          return sendJson(res, 403, { error: 'Not authorized for this student record.' }, corsOrigin);
        }
        if (req.method === 'GET') {
          return sendJson(res, 200, { ok: true, ...store.getBackpack(code) }, corsOrigin);
        }
        if (req.method === 'POST') {
          const body = await readJsonBody(req);
          const out = store.saveBackpack(code, body.backpack || body, actor);
          return sendJson(res, 200, out, corsOrigin);
        }
      }

      // GET /api/v1/student/:code/detail (educator deep-dive view)
      const detMatch = /^\/api\/v1\/student\/([^/]+)\/detail$/.exec(path);
      if (detMatch && req.method === 'GET') {
        if (actor.role === 'student') return sendJson(res, 403, { error: 'Educator role required.' }, corsOrigin);
        const code = decodeURIComponent(detMatch[1]);
        if (!canAccessStudent(actor, code)) return sendJson(res, 403, { error: 'Not authorized for this student record.' }, corsOrigin);
        const detail = store.getStudentDetail(code);
        if (!detail) return sendJson(res, 404, { error: 'Student not found.' }, corsOrigin);
        return sendJson(res, 200, { ok: true, detail }, corsOrigin);
      }

      // POST / DELETE /api/v1/student/:code/sync-token (educator issuing or revoking ingest-only QR sync token)
      const tokMatch = /^\/api\/v1\/student\/([^/]+)\/sync-token$/.exec(path);
      if (tokMatch) {
        if (actor.role === 'student' || actor.role === 'student_ingest') {
          return sendJson(res, 403, { error: 'Educator role required.' }, corsOrigin);
        }
        const code = decodeURIComponent(tokMatch[1]);
        if (!canAccessStudent(actor, code)) {
          return sendJson(res, 403, { error: 'Not authorized for this student record.' }, corsOrigin);
        }
        if (req.method === 'POST') {
          const body = await readJsonBody(req);
          const out = store.issueStudentSyncToken(code, { ttlDays: body.ttlDays }, actor);
          return sendJson(res, 200, out, corsOrigin);
        }
        if (req.method === 'DELETE') {
          return sendJson(res, 200, store.revokeStudentSyncTokens(code, actor), corsOrigin);
        }
      }

      // POST /api/v1/student/:code/override (teacher / specialist / principal / district_admin)
      const ovMatch = /^\/api\/v1\/student\/([^/]+)\/override$/.exec(path);
      if (ovMatch && req.method === 'POST') {
        if (actor.role === 'student') return sendJson(res, 403, { error: 'Educator role required.' }, corsOrigin);
        const code = decodeURIComponent(ovMatch[1]);
        if (!canAccessStudent(actor, code)) {
          return sendJson(res, 403, { error: 'Not authorized for this student record.' }, corsOrigin);
        }
        const body = await readJsonBody(req);
        const out = store.applyOverride(code, body, actor);
        return sendJson(res, 200, out, corsOrigin);
      }

      // DELETE /api/v1/student/:code (district_admin retention / deletion compliance)
      const delMatch = /^\/api\/v1\/student\/([^/]+)$/.exec(path);
      if (delMatch && req.method === 'DELETE') {
        if (actor.role !== 'district_admin') {
          return sendJson(res, 403, { error: 'District admin role required for permanent deletion.' }, corsOrigin);
        }
        const code = decodeURIComponent(delMatch[1]);
        return sendJson(res, 200, store.deleteStudent(code, actor), corsOrigin);
      }

      // GET /api/v1/dashboard/pulse/:classId (live classroom pulse: active now, alerts, certificates to print, oral WCPM)
      const pulseMatch = /^\/api\/v1\/dashboard\/pulse\/([^/]+)$/.exec(path);
      if (pulseMatch && req.method === 'GET') {
        const classId = decodeURIComponent(pulseMatch[1]);
        const cls = store.getClassById(classId);
        if (!cls) return sendJson(res, 404, { error: 'Class not found.' }, corsOrigin);
        if (!canAccessClass(actor, cls)) return sendJson(res, 403, { error: 'Not authorized for this class.' }, corsOrigin);
        return sendJson(res, 200, { ok: true, pulse: store.getClassPulse(classId) }, corsOrigin);
      }

      // GET /api/v1/dashboard/class/:classId
      const clsDashMatch = /^\/api\/v1\/dashboard\/class\/([^/]+)$/.exec(path);
      if (clsDashMatch && req.method === 'GET') {
        const classId = decodeURIComponent(clsDashMatch[1]);
        const cls = store.getClassById(classId);
        if (!cls) return sendJson(res, 404, { error: 'Class not found.' }, corsOrigin);
        if (!canAccessClass(actor, cls)) return sendJson(res, 403, { error: 'Not authorized for this class.' }, corsOrigin);
        return sendJson(res, 200, { ok: true, dashboard: store.getClassDashboard(classId) }, corsOrigin);
      }

      // GET /api/v1/dashboard/school/:schoolId
      const schDashMatch = /^\/api\/v1\/dashboard\/school\/([^/]+)$/.exec(path);
      if (schDashMatch && req.method === 'GET') {
        const schoolId = decodeURIComponent(schDashMatch[1]);
        if (actor.role !== 'district_admin' && !(actor.role === 'principal' && actor.schoolId === schoolId)) {
          return sendJson(res, 403, { error: 'Principal or district admin role required for school rollups.' }, corsOrigin);
        }
        const board = store.getSchoolDashboard(schoolId);
        if (!board) return sendJson(res, 404, { error: 'School not found.' }, corsOrigin);
        return sendJson(res, 200, { ok: true, dashboard: board }, corsOrigin);
      }

      // GET /api/v1/dashboard/district
      if (req.method === 'GET' && path === '/api/v1/dashboard/district') {
        if (actor.role !== 'district_admin') {
          return sendJson(res, 403, { error: 'District admin role required.' }, corsOrigin);
        }
        return sendJson(res, 200, { ok: true, dashboard: store.getDistrictDashboard() }, corsOrigin);
      }

      // GET /api/v1/dashboard/growth (longitudinal growth velocity + instructional support grouping)
      if (req.method === 'GET' && path === '/api/v1/dashboard/growth') {
        const resolved = resolveAnalyticsScope(actor, url);
        if (!resolved.ok) return sendJson(res, resolved.status, { error: resolved.error }, corsOrigin);
        return sendJson(res, 200, { ok: true, growth: store.getGrowthDashboard(resolved.scope) }, corsOrigin);
      }

      // GET /api/v1/report/mtss-packet (executive 1-page MTSS data-team brief)
      if (req.method === 'GET' && path === '/api/v1/report/mtss-packet') {
        if (actor.role === 'student' || actor.role === 'student_ingest') {
          return sendJson(res, 403, { error: 'Educator role required.' }, corsOrigin);
        }
        const requestedSchool = String(url.searchParams.get('schoolId') || '').trim();
        if (actor.role !== 'district_admin') {
          if (!actor.schoolId) {
            return sendJson(res, 403, { error: 'School scope required for MTSS data packet.' }, corsOrigin);
          }
          if (requestedSchool && requestedSchool !== actor.schoolId) {
            return sendJson(res, 403, { error: 'Not authorized for this school.' }, corsOrigin);
          }
        }
        const scopeSchool = actor.role === 'district_admin' ? requestedSchool : actor.schoolId;
        return sendJson(res, 200, { ok: true, packet: store.buildMtssDataPacket(scopeSchool) }, corsOrigin);
      }

      // GET /api/v1/export/rti (CSV export ready for packets-rti.html)
      if (req.method === 'GET' && path === '/api/v1/export/rti') {
        const resolved = resolveAnalyticsScope(actor, url);
        if (!resolved.ok) return sendJson(res, resolved.status, { error: resolved.error }, corsOrigin);
        const csv = store.exportRtiCsv(resolved.scope);
        const headers = {
          'Content-Type': 'text/csv; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          'Content-Length': Buffer.byteLength(csv),
        };
        if (corsOrigin) {
          headers['Access-Control-Allow-Origin'] = corsOrigin;
          headers['Vary'] = 'Origin';
        }
        res.writeHead(200, headers);
        res.end(csv);
        return;
      }

      // GET /api/v1/audit
      if (req.method === 'GET' && path === '/api/v1/audit') {
        if (actor.role !== 'district_admin') {
          return sendJson(res, 403, { error: 'District admin role required.' }, corsOrigin);
        }
        return sendJson(res, 200, { ok: true, entries: store.getAuditLog(url.searchParams.get('limit')) }, corsOrigin);
      }

      return sendJson(res, 404, { error: 'Route not found.' }, corsOrigin);
    } catch (err) {
      const code = err && err.status ? err.status : 400;
      return sendJson(res, code, { error: (err && err.message) || 'Request failed.' }, corsOrigin);
    }
  });

  return { server, store };
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8787);
  const dbPath = process.env.DISTRICT_DB_PATH || './district_hub.sqlite';
  const allowedOrigins = String(process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  let tokens = {};
  if (process.env.DISTRICT_TOKENS_JSON) {
    tokens = JSON.parse(process.env.DISTRICT_TOKENS_JSON, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
  }
  const { server } = createDistrictHubServer({
    dbPath,
    allowedOrigins,
    tokens,
    districtName: process.env.DISTRICT_NAME || 'District Reading Hub',
    pseudonymousOnly: process.env.PSEUDONYMOUS_ONLY === '1',
  });
  server.listen(port, process.env.HOST || '127.0.0.1', () => {
    console.log('[AlloFlow District Hub] Listening on port ' + port + ' (DB: ' + dbPath + ')');
  });
}

module.exports = { createDistrictHubServer };

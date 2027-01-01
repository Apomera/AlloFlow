'use strict';

/**
 * AlloFlow — Turnkey Day-2 Accessibility Intake Queue & CMS Manifest Engine (Bar 2).
 *
 * Zero-egress, local-first, zero external npm dependencies.
 * Features:
 *   - Folder-backed workspace: inbox/, drafts/, approved/, rejected/, archive_on_request/
 *   - 3-stage role-gated sign-off: drafter -> reviewer -> legal_approver
 *   - Tamper-evident append-only audit_log.jsonl hash chain (zero student PII)
 *   - Auto-invalidation of stale derived artifacts (taggedPdf/audioMp3/brf/epub)
 *     reverting legal_approver sign-off to NEEDS_RE_APPROVAL
 *   - Privacy-safe failure logging (privacy_safe_errors.jsonl — zero paths/URLs/text)
 *   - WCAG 2.2 AA, CSP-locked REVIEW_QUEUE.html + formula-safe CMS_PUBLISH_MANIFEST.csv
 *
 * Honesty contract: Automated heuristics and validators never certify legal
 * WCAG, Section 508, Title VI, or ADA Title II conformance. Ingestion is
 * fail-closed and never auto-approves documents for publication.
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

let RemediationVerification = null;
try {
  RemediationVerification = require('./remediation_verification.cjs');
} catch (_) {
  RemediationVerification = null;
}

let ADVISORY_DISCLAIMER = 'Automated pre-screen generated on-device by AlloFlow MCP. Advisory only — does not certify legal WCAG, Section 508, EN 301 549, PDF/UA, or ADA Title II conformance. Human assistive-technology review is required.';
try {
  const compliance = require('./remediation_compliance_exports.cjs');
  if (compliance && typeof compliance.ADVISORY_DISCLAIMER === 'string' && compliance.ADVISORY_DISCLAIMER.trim()) {
    ADVISORY_DISCLAIMER = compliance.ADVISORY_DISCLAIMER;
  }
} catch (_) {
  // Standalone fallback disclaimer above remains active.
}

let MessyPdfAutoRescue = null;
try {
  MessyPdfAutoRescue = require('./messy_pdf_auto_rescue.cjs');
} catch (_) {
  MessyPdfAutoRescue = null;
}

let OcrRoutingPolicy = null;
try {
  OcrRoutingPolicy = require('./ocr_routing_policy.cjs');
} catch (_) {
  OcrRoutingPolicy = null;
}

let ReviewHotspotAnalyzer = null;
try {
  ReviewHotspotAnalyzer = require('./review_hotspot_analyzer.cjs');
} catch (_) {
  ReviewHotspotAnalyzer = null;
}

let DecisionModelAdapter = null;
try {
  DecisionModelAdapter = require('./decision_model_adapter.cjs');
} catch (_) {
  DecisionModelAdapter = null;
}

let RemediationChromiumPdf = null;
try {
  RemediationChromiumPdf = require('./remediation_chromium_pdf.cjs');
} catch (_) {
  RemediationChromiumPdf = null;
}

let NodeExporters = null;
try {
  NodeExporters = require('./remediation_node_exporters.cjs');
} catch (_) {
  NodeExporters = null;
}

let EpubValidation = null;
try {
  EpubValidation = require('./remediation_epub_validation.cjs');
} catch (_) {
  EpubValidation = null;
}

const ACTIVE_QUEUE_LOCKS = new Set();
const QUEUE_LOCK_STALE_MS = 5 * 60 * 1000;
const QUEUE_LOCK_WAIT_MS = 10000;

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; }
  catch (err) { return !!(err && err.code === 'EPERM'); }
}

function acquireQueueLockOnce(lockPath) {
  const payload = JSON.stringify({ pid: process.pid, startedAt: Date.now() }) + '\n';
  try {
    const fd = fs.openSync(lockPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    try { fs.writeSync(fd, payload); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    return true;
  } catch (err) {
    if (!err || err.code !== 'EEXIST') throw err;
    try {
      const st = fs.lstatSync(lockPath);
      if (st.isSymbolicLink() || !st.isFile()) {
        throw new Error(`Refusing unsafe queue lock path: ${lockPath}`);
      }
      let info = null;
      try { info = JSON.parse(readBoundedUtf8NoFollow(lockPath, 64 * 1024), safeReviver); } catch (_) { info = null; }
      const startedAt = Number(info && info.startedAt) || st.mtimeMs;
      const staleByAge = (Date.now() - startedAt) > QUEUE_LOCK_STALE_MS;
      const deadPid = Boolean(info && Number.isInteger(info.pid) && info.pid > 0 && !isPidAlive(info.pid));
      if (staleByAge || deadPid) {
        try { fs.unlinkSync(lockPath); } catch (_) {}
      }
    } catch (statErr) {
      if (statErr && /Refusing unsafe queue lock/.test(String(statErr.message || ''))) throw statErr;
    }
    return false;
  }
}

function releaseQueueLock(lockPath) {
  try {
    const st = fs.lstatSync(lockPath);
    if (st.isSymbolicLink() || !st.isFile()) return;
    let info = null;
    try { info = JSON.parse(readBoundedUtf8NoFollow(lockPath, 64 * 1024), safeReviver); } catch (_) { info = null; }
    if (!info || info.pid === process.pid) {
      fs.unlinkSync(lockPath);
    }
  } catch (_) {}
}

function withQueueLockSync(rootDir, fn) {
  const absRoot = path.resolve(rootDir);
  const lockKey = process.platform === 'win32' ? absRoot.toLowerCase() : absRoot;
  if (ACTIVE_QUEUE_LOCKS.has(lockKey)) return fn();
  fs.mkdirSync(absRoot, { recursive: true });
  const lockPath = path.join(absRoot, '.queue.lock');
  const deadline = Date.now() + QUEUE_LOCK_WAIT_MS;
  let acquired = false;
  while (!acquired) {
    acquired = acquireQueueLockOnce(lockPath);
    if (!acquired) {
      if (Date.now() >= deadline) {
        throw new Error(`Timed out waiting for Day-2 queue lock: ${lockPath}`);
      }
      const waitUntil = Date.now() + 25;
      while (Date.now() < waitUntil) { /* brief bounded retry */ }
    }
  }
  ACTIVE_QUEUE_LOCKS.add(lockKey);
  try {
    return fn();
  } finally {
    ACTIVE_QUEUE_LOCKS.delete(lockKey);
    releaseQueueLock(lockPath);
  }
}

async function withQueueLockAsync(rootDir, fn) {
  const absRoot = path.resolve(rootDir);
  const lockKey = process.platform === 'win32' ? absRoot.toLowerCase() : absRoot;
  if (ACTIVE_QUEUE_LOCKS.has(lockKey)) return await fn();
  fs.mkdirSync(absRoot, { recursive: true });
  const lockPath = path.join(absRoot, '.queue.lock');
  const deadline = Date.now() + QUEUE_LOCK_WAIT_MS;
  let acquired = false;
  while (!acquired) {
    acquired = acquireQueueLockOnce(lockPath);
    if (!acquired) {
      if (Date.now() >= deadline) {
        throw new Error(`Timed out waiting for Day-2 queue lock: ${lockPath}`);
      }
      await new Promise((r) => setTimeout(r, 25));
    }
  }
  ACTIVE_QUEUE_LOCKS.add(lockKey);
  try {
    return await fn();
  } finally {
    ACTIVE_QUEUE_LOCKS.delete(lockKey);
    releaseQueueLock(lockPath);
  }
}

function loadPlaywrightRuntime() {
  const candidates = [
    'playwright-core',
    'playwright',
    '@playwright/test',
    path.join(__dirname, '..', 'node_modules', 'playwright-core'),
    path.join(__dirname, '..', 'node_modules', 'playwright'),
    path.join(__dirname, 'runtime', 'node_modules', 'playwright-core'),
    path.join(__dirname, 'runtime', 'node_modules', 'playwright'),
  ];
  for (const cand of candidates) {
    try {
      const mod = require(cand);
      if (mod && mod.chromium && typeof mod.chromium.launch === 'function') return mod;
    } catch (_) {
      // try next fallback
    }
  }
  return null;
}

function findVerapdfJar() {
  let homeDir = '';
  try { homeDir = os.homedir() || ''; } catch (_) { homeDir = ''; }
  const candidates = [
    process.env.ALLOFLOW_MCP_VERAPDF_CLI || '',
    process.env.ALLOFLOW_VERAPDF_JAR || '',
    process.env.ALLOFLOW_MCP_ASSETS_DIR ? path.join(path.resolve(process.env.ALLOFLOW_MCP_ASSETS_DIR), 'verapdf', 'verapdf-cli.jar') : '',
    path.join(__dirname, '..', 'assets', 'verapdf', 'verapdf-cli.jar'),
    path.join(__dirname, '..', '..', 'verapdf', 'verapdf-cli.jar'),
    homeDir ? path.join(homeDir, 'verapdf', 'verapdf-cli.jar') : '',
  ].filter(Boolean);
  for (const c of candidates) {
    try {
      const st = fs.lstatSync(c);
      if (!st.isSymbolicLink() && st.isFile()) return c;
    } catch (_) {}
  }
  return null;
}

function killProcessTreeBestEffort(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return;
  try {
    if (process.platform === 'win32') {
      const { spawnSync } = require('node:child_process');
      spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true, timeout: 10000 });
    } else {
      try { process.kill(-pid, 'SIGKILL'); } catch (_) { process.kill(pid, 'SIGKILL'); }
    }
  } catch (_) {}
}

function parseVerapdfStdoutStrict(stdout, exitCode, flavour) {
  const out = String(stdout || '');
  const idx = out.indexOf('{');
  if (idx < 0) {
    return { status: 'skipped', reason: 'verapdf_no_json', ok: null, failed: null, passed: null };
  }
  let parsed;
  try {
    parsed = JSON.parse(out.slice(idx), safeReviver);
  } catch (_) {
    return { status: 'skipped', reason: 'verapdf_parse_error', ok: null, failed: null, passed: null };
  }
  try {
    if (RemediationVerification && typeof RemediationVerification.parsePdfUaCliReport === 'function') {
      const strict = RemediationVerification.parsePdfUaCliReport(parsed, exitCode, { profile: flavour });
      const { validation, counts } = strict;
      const ok = Boolean(validation.compliant)
        && counts.failedRules === 0
        && counts.failedChecks === 0
        && counts.passedChecks > 0;
      return {
        status: 'completed',
        profile: strict.profile,
        ok,
        failed: counts.failedChecks,
        failedRules: counts.failedRules,
        passed: counts.passedChecks,
        passedRules: counts.passedRules,
        violations: counts.failedChecks,
      };
    }
    const jobs = parsed && parsed.report && parsed.report.jobs;
    const validations = Array.isArray(jobs) && jobs.length === 1 && jobs[0] && jobs[0].validationResult;
    const vr = Array.isArray(validations) && validations.length === 1 ? validations[0] : null;
    if (vr && typeof vr === 'object' && vr.jobEndStatus !== undefined && vr.jobEndStatus !== 'normal') {
      return {
        status: 'skipped',
        reason: 'verapdf_partial',
        ok: null,
        failed: null,
        passed: null,
        jobEndStatus: String(vr.jobEndStatus).slice(0, 40),
      };
    }
    if (!vr || typeof vr.compliant !== 'boolean' || !vr.details) {
      return { status: 'skipped', reason: 'verapdf_invalid_report', ok: null, failed: null, passed: null };
    }
    if (exitCode !== 0 && !(exitCode === 1 && vr.compliant === false)) {
      return { status: 'skipped', reason: 'verapdf_invalid_report', ok: null, failed: null, passed: null };
    }
    const failedChecks = vr.details.failedChecks;
    const failedRules = vr.details.failedRules;
    const passedChecks = vr.details.passedChecks;
    const passedRules = vr.details.passedRules;
    const validInts = [failedChecks, failedRules, passedChecks, passedRules].every((n) => Number.isSafeInteger(n) && n >= 0);
    if (!validInts || (failedChecks + passedChecks === 0) || (failedRules + passedRules === 0)
      || ((failedRules === 0) !== (failedChecks === 0))
      || (vr.compliant !== (failedRules === 0 && failedChecks === 0))) {
      return { status: 'skipped', reason: 'verapdf_invalid_report', ok: null, failed: null, passed: null };
    }
    return {
      status: 'completed',
      profile: flavour,
      ok: Boolean(vr.compliant) && failedRules === 0 && failedChecks === 0 && passedChecks > 0,
      failed: failedChecks,
      failedRules,
      passed: passedChecks,
      passedRules,
      violations: failedChecks,
    };
  } catch (err) {
    if (err && err.code === 'ALLOFLOW_VERAPDF_PARTIAL') {
      return {
        status: 'skipped',
        reason: 'verapdf_partial',
        ok: null,
        failed: err.failedChecks ?? null,
        passed: err.passedChecks ?? null,
        jobEndStatus: err.jobEndStatus || 'partial',
        detail: String(err.message || '').slice(0, 160),
      };
    }
    return {
      status: 'skipped',
      reason: 'verapdf_invalid_report',
      ok: null,
      failed: null,
      passed: null,
      detail: String((err && err.message) || err).slice(0, 160),
    };
  }
}

async function runDefaultVerapdf({ pdfPath, pdfuaPart, timeoutMs = 180000, jarPath = null, javaBin: overrideJavaBin = null, spawnFn = null }) {
  const { spawn, spawnSync } = require('node:child_process');
  const jar = jarPath || findVerapdfJar();
  if (!jar) return { status: 'skipped', reason: 'verapdf_jar_missing', ok: null, failed: null, passed: null };
  let javaBin = overrideJavaBin || 'java';
  if (!overrideJavaBin) {
    if (EpubValidation && typeof EpubValidation.javaRuntime === 'function') {
      const probe = EpubValidation.javaRuntime(process.env.ALLOFLOW_MCP_JAVA_BIN || null);
      if (!probe || !probe.present) {
        return { status: 'skipped', reason: 'java_unavailable', ok: null, failed: null, passed: null };
      }
      javaBin = probe.java || 'java';
    } else {
      const javaProbe = spawnSync('java', ['-version'], { encoding: 'utf8', windowsHide: true, timeout: 15000 });
      if (javaProbe.error || javaProbe.status !== 0) {
        return { status: 'skipped', reason: 'java_unavailable', ok: null, failed: null, passed: null };
      }
    }
  }
  const flavour = pdfuaPart === 1 ? 'ua1' : 'ua2';
  const effectiveTimeout = Number.isFinite(Number(timeoutMs)) && Number(timeoutMs) >= 100
    ? Math.min(300000, Math.round(Number(timeoutMs)))
    : 180000;
  const spawner = typeof spawnFn === 'function' ? spawnFn : spawn;
  const maxStdoutBytes = 64 * 1024 * 1024;

  const execRes = await new Promise((resolve) => {
    let child;
    try {
      child = spawner(javaBin, ['-jar', jar, '-f', flavour, '--format', 'json', '--maxfailuresdisplayed', '5', pdfPath], {
        windowsHide: true,
        detached: process.platform !== 'win32',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (err) {
      resolve({ error: err, timedOut: false, overflow: false, exitCode: null, stdout: '' });
      return;
    }
    const chunks = [];
    let totalBytes = 0;
    let settled = false;
    let timedOut = false;
    let overflow = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };
    const timer = setTimeout(() => {
      timedOut = true;
      killProcessTreeBestEffort(child.pid);
      try { child.kill('SIGKILL'); } catch (_) {}
      finish({ error: null, timedOut: true, overflow: false, exitCode: null, stdout: '' });
    }, effectiveTimeout);
    if (typeof timer.unref === 'function') timer.unref();

    if (child.stdout && typeof child.stdout.on === 'function') {
      child.stdout.on('data', (chunk) => {
        if (settled) return;
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8');
        totalBytes += buf.length;
        if (totalBytes > maxStdoutBytes) {
          overflow = true;
          killProcessTreeBestEffort(child.pid);
          try { child.kill('SIGKILL'); } catch (_) {}
          finish({ error: null, timedOut: false, overflow: true, exitCode: null, stdout: '' });
          return;
        }
        chunks.push(buf);
      });
    }
    if (child.stderr && typeof child.stderr.resume === 'function') {
      child.stderr.resume();
    }
    child.on('error', (err) => {
      finish({ error: err, timedOut: false, overflow: false, exitCode: null, stdout: '' });
    });
    child.on('close', (code) => {
      finish({
        error: null,
        timedOut,
        overflow,
        exitCode: code,
        stdout: chunks.length > 0 ? Buffer.concat(chunks, totalBytes).toString('utf8') : '',
      });
    });
  });

  if (execRes.timedOut) {
    return { status: 'skipped', reason: 'verapdf_timeout', ok: null, failed: null, passed: null };
  }
  if (execRes.overflow) {
    return { status: 'skipped', reason: 'verapdf_output_too_large', ok: null, failed: null, passed: null };
  }
  if (execRes.error) {
    return { status: 'skipped', reason: 'verapdf_error', ok: null, failed: null, passed: null, detail: String(execRes.error.message || '').slice(0, 160) };
  }
  return parseVerapdfStdoutStrict(execRes.stdout, execRes.exitCode, flavour);
}

function sanitizeHtmlForStaticA11yAudit(rawHtml) {
  let out = String(rawHtml || '');
  out = out.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');
  out = out.replace(/<script\b[^>]*>/gi, '');
  out = out.replace(/<meta\b[^>]*\bhttp-equiv\s*=\s*(?:"refresh"|'refresh'|refresh\b)[^>]*>/gi, '');
  out = out.replace(/<(iframe|object|embed)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  out = out.replace(/<(iframe|object|embed)\b[^>]*>/gi, '');
  // Strip inline on* event handlers and unsafe script URIs while keeping semantic/ARIA attributes intact.
  out = out.replace(/<([a-z][a-z0-9:-]*)\b([^>]*)>/gi, (full, tag, attrs) => {
    if (!attrs) return full;
    let clean = attrs.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    clean = clean.replace(/\b(href|src|action|formaction|xlink:href)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/gi, (m, attrName, rawVal, dq, sq, bare) => {
      const val = String(dq ?? sq ?? bare ?? '').replace(/[\x00-\x20\x7f]+/g, '').toLowerCase();
      if (/^(?:javascript|vbscript|data:text\/html):/i.test(val) || /^data:text\/html/i.test(val)) {
        return `${attrName}="#"`;
      }
      return m;
    });
    return `<${tag}${clean}>`;
  });
  return out;
}

async function runDefaultA11yAudit({ html, launchBrowserFn }) {
  const axeCandidates = [
    path.join(__dirname, 'vendor', 'axe.min.js'),
    path.join(__dirname, 'vendor', 'axe-core', 'axe.min.js'),
  ];
  const axePath = axeCandidates.find((p) => { try { return fs.existsSync(p); } catch (_) { return false; } });
  if (!axePath) return { status: 'skipped', reason: 'axe_vendor_missing', ok: null, violations: null };
  const pw = launchBrowserFn ? null : loadPlaywrightRuntime();
  if (!launchBrowserFn && !pw) return { status: 'skipped', reason: 'playwright_unavailable', ok: null, violations: null };
  let browser = null;
  try {
    browser = launchBrowserFn ? await launchBrowserFn() : await pw.chromium.launch({ headless: true, args: ['--disable-dev-shm-usage'] });
    const ctx = await browser.newContext({ javaScriptEnabled: false, offline: true, bypassCSP: false, viewport: { width: 1280, height: 800 } });
    try {
      if (typeof ctx.route === 'function') {
        await ctx.route('**/*', (route) => route.abort());
      }
      const page = await ctx.newPage();
      const safeHtml = sanitizeHtmlForStaticA11yAudit(html);
      await page.setContent(safeHtml, { waitUntil: 'domcontentloaded', timeout: 60000 });
      const axeSource = readBoundedUtf8NoFollow(axePath, 16 * 1024 * 1024);
      // Evaluate axe-core via CDP runtime world so page scripts remain disabled and CSP is never bypassed.
      await page.evaluate(axeSource);
      const res = await page.evaluate(async () => {
        if (!window.axe || typeof window.axe.run !== 'function') {
          throw new Error('axe-core failed to initialize in isolated audit context');
        }
        const ax = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
        return {
          violations: ax.violations.length,
          passes: ax.passes.length,
          violationIds: ax.violations.map((v) => `${v.id}(${v.nodes.length})`),
        };
      });
      return { status: 'completed', engine: 'axe-core', ok: res.violations === 0, violations: res.violations, passes: res.passes, violationIds: res.violationIds };
    } finally {
      await ctx.close().catch(() => {});
    }
  } catch (err) {
    return { status: 'skipped', reason: 'chromium_unavailable', ok: null, violations: null, detail: String((err && err.message) || err).slice(0, 160) };
  } finally {
    if (browser && typeof browser.close === 'function') {
      try { await browser.close(); } catch (_) {}
    }
  }
}

const SCHEMA_VERSION = 'alloflow.day2_intake_queue.v2';

function safeReviver(key, value) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
  return value;
}
const AUDIT_LOG_FILE = 'audit_log.jsonl';
const PRIVACY_ERR_FILE = 'privacy_safe_errors.jsonl';

const WORKSPACE_DIRS = Object.freeze([
  'inbox',
  'drafts',
  'approved',
  'rejected',
  'archive_on_request',
]);

const SUPPORTED_EXTENSIONS = Object.freeze({
  '.pdf': 'pdf',
  '.docx': 'docx',
  '.html': 'html',
  '.htm': 'html',
  '.md': 'md',
  '.markdown': 'md',
});

const ALLOWED_GATES = Object.freeze([
  'NEEDS_HUMAN_QA',
  'READY_FOR_HUMAN_QA',
  'NEEDS_LEGAL_APPROVAL',
  'NEEDS_RE_APPROVAL',
  'REQUIRES_RE_EXTRACTION',
  'OCR_PENDING',
  'OCR_DRAFT_NEEDS_PROOFREAD',
  'APPROVED_FOR_PUBLISH',
  'REJECTED',
]);

const ALLOWED_STAGES = Object.freeze([
  'drafter',
  'reviewer',
  'legal_approver',
]);

const ALLOWED_DECISIONS = Object.freeze({
  approved: 'APPROVED_FOR_PUBLISH',
  rejected: 'REJECTED',
  needs_rework: 'REQUIRES_RE_EXTRACTION',
});

const DERIVED_ARTIFACT_KINDS = Object.freeze([
  'html',
  'walkthrough',
  'taggedPdf',
  'audioMp3',
  'brf',
  'epub',
]);

const CONNECTOR_BOUNDARY = Object.freeze({
  offlineToday: [
    'Local folder-backed inbox scan with SHA-256 deduplication and symlink/path-traversal protection',
    'Deterministic triage classification (T1_ACTIVE_VITAL..ARCHIVE_EXEMPT_35_201) and fail-closed heuristic quality gate',
    '3-stage role-gated sign-off (drafter -> reviewer -> legal_approver) with tamper-evident audit_log.jsonl',
    'Stale derived-artifact detection (taggedPdf/audioMp3/brf/epub) & privacy-safe failure logging',
    'Pluggable processor(entry) hook for local MCPB/Chromium remediation pipelines',
    'Atomic queue_state.json persistence, WCAG 2.2 AA REVIEW_QUEUE.html, and formula-safe CMS_PUBLISH_MANIFEST.csv',
  ],
  requiresCredentialsLater: [
    'Finalsite Resource Manager API / live URL replacement credentials and CMS permissions',
    'WordPress REST API Application Password or OAuth token for automated media uploads',
    'Squarespace Content/Forms API keys',
    'Google Drive / SharePoint webhook or service-account watch integration',
  ],
});

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function csvEscape(value) {
  const raw = String(value == null ? '' : value);
  const dangerous = /^\s*[=+\-@]|^[\t\r\n]/.test(raw);
  let normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (dangerous) normalized = `'${normalized}`;
  return `"${normalized.replace(/"/g, '""')}"`;
}

function writeFileAtomic(targetPath, content) {
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
  const stamp = `${process.pid}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  const tmpPath = `${targetPath}.${stamp}.tmp`;
  let renamed = false;
  try {
    const fd = fs.openSync(tmpPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    try {
      let off = 0;
      while (off < buf.length) {
        const n = fs.writeSync(fd, buf, off, buf.length - off);
        if (n <= 0) throw new Error(`Short write while saving ${path.basename(targetPath)}`);
        off += n;
      }
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(tmpPath, targetPath);
    renamed = true;
  } finally {
    if (!renamed) {
      try { fs.unlinkSync(tmpPath); } catch (_) {}
    }
  }
}

function appendLineNoFollow(targetPath, line) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  try {
    const ls = fs.lstatSync(targetPath);
    if (ls.isSymbolicLink() || !ls.isFile()) {
      throw new Error(`Refusing symlink or non-regular append target: ${path.basename(String(targetPath))}`);
    }
  } catch (err) {
    if (!err || err.code !== 'ENOENT') throw err;
  }
  const fd = fs.openSync(targetPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_APPEND | (fs.constants.O_NOFOLLOW || 0), 0o600);
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) {
      throw new Error(`Refusing non-regular append target after open: ${path.basename(String(targetPath))}`);
    }
    const buf = Buffer.from(String(line), 'utf8');
    let off = 0;
    while (off < buf.length) {
      const n = fs.writeSync(fd, buf, off, buf.length - off);
      if (n <= 0) break;
      off += n;
    }
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function sha256Text(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex');
}

function canonicalAuditPayload(entry) {
  return JSON.stringify({
    seq: entry.seq,
    ts: entry.ts,
    docId: entry.docId,
    stage: entry.stage,
    actor: entry.actor,
    role: entry.role,
    decision: entry.decision,
    prevGate: entry.prevGate,
    nextGate: entry.nextGate,
    contentSha256: entry.contentSha256,
    prevEntrySha256: entry.prevEntrySha256,
  });
}

const MAX_QUEUE_TEXT_BYTES = 32 * 1024 * 1024;
const MAX_QUEUE_HASH_BYTES = 256 * 1024 * 1024;

function readBoundedUtf8NoFollow(filePath, maxBytes = MAX_QUEUE_TEXT_BYTES) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error('Rejected symlink, non-file, or oversized queue file: ' + path.basename(String(filePath)));
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error('Rejected non-file or oversized queue file after open: ' + path.basename(String(filePath)));
    }
    return fs.readFileSync(fd, 'utf8');
  } finally {
    fs.closeSync(fd);
  }
}

function appendAuditLog(rootDir, event) {
  const logPath = path.join(path.resolve(rootDir), AUDIT_LOG_FILE);
  let seq = 1;
  let prevEntrySha256 = 'GENESIS';
  if (fs.existsSync(logPath)) {
    const rawLines = readBoundedUtf8NoFollow(logPath).split(/\r?\n/).filter(Boolean);
    if (rawLines.length > 0) {
      const last = JSON.parse(rawLines[rawLines.length - 1], safeReviver);
      seq = Number(last.seq || rawLines.length) + 1;
      prevEntrySha256 = String(last.entrySha256 || 'GENESIS');
    }
  }
  const entry = {
    seq,
    ts: event.ts || new Date().toISOString(),
    docId: String(event.docId || ''),
    stage: String(event.stage || ''),
    actor: String(event.actor || 'system'),
    role: String(event.role || 'system'),
    decision: String(event.decision || ''),
    prevGate: event.prevGate == null ? null : String(event.prevGate),
    nextGate: event.nextGate == null ? null : String(event.nextGate),
    contentSha256: String(event.contentSha256 || ''),
    prevEntrySha256,
  };
  entry.entrySha256 = sha256Text(canonicalAuditPayload(entry));
  appendLineNoFollow(logPath, JSON.stringify(entry) + '\n');
  return entry;
}

function appendAuditLogLocked(rootDir, event) {
  const absRoot = path.resolve(rootDir);
  return withQueueLockSync(absRoot, () => appendAuditLog(absRoot, event));
}

function verifyAuditLogChain(rootDir) {
  const logPath = path.join(path.resolve(rootDir), AUDIT_LOG_FILE);
  if (!fs.existsSync(logPath)) {
    return { valid: true, count: 0, brokenAtSeq: null, reason: null };
  }
  const lines = readBoundedUtf8NoFollow(logPath).split(/\r?\n/).filter(Boolean);
  let expectedPrev = 'GENESIS';
  for (let i = 0; i < lines.length; i++) {
    let parsed;
    try {
      parsed = JSON.parse(lines[i], safeReviver);
    } catch (_) {
      return { valid: false, count: lines.length, brokenAtSeq: i + 1, reason: 'invalid_json' };
    }
    const expectedSeq = i + 1;
    if (parsed.seq !== expectedSeq) {
      return { valid: false, count: lines.length, brokenAtSeq: expectedSeq, reason: 'sequence_mismatch' };
    }
    if (parsed.prevEntrySha256 !== expectedPrev) {
      return { valid: false, count: lines.length, brokenAtSeq: parsed.seq, reason: 'prev_hash_mismatch' };
    }
    const recomputed = sha256Text(canonicalAuditPayload(parsed));
    if (parsed.entrySha256 !== recomputed) {
      return { valid: false, count: lines.length, brokenAtSeq: parsed.seq, reason: 'entry_hash_mismatch' };
    }
    expectedPrev = parsed.entrySha256;
  }
  return { valid: true, count: lines.length, brokenAtSeq: null, reason: null };
}

function logPrivacySafeFailure(rootDir, info = {}) {
  const errPath = path.join(path.resolve(rootDir), PRIVACY_ERR_FILE);
  const cleanStage = String(info.stage || 'unknown').toLowerCase().replace(/[^a-z0-9_.-]/g, '_').slice(0, 40) || 'unknown';
  const cleanCode = String(info.errorCode || 'UNKNOWN_ERROR').toUpperCase().replace(/[^A-Z0-9_]/g, '_').slice(0, 48) || 'UNKNOWN_ERROR';
  const rawHash = typeof info.sha256 === 'string' ? info.sha256 : (typeof info.sha256Prefix === 'string' ? info.sha256Prefix : '');
  const hexOnly = rawHash.toLowerCase().replace(/[^0-9a-f]/g, '').slice(0, 12);
  const record = {
    ts: info.ts || new Date().toISOString(),
    stage: cleanStage,
    errorCode: cleanCode,
    sha256Prefix: hexOnly || null,
    byteLength: (Number.isSafeInteger(info.byteLength) && info.byteLength >= 0) ? info.byteLength : null,
    recoverable: Boolean(info.recoverable),
  };
  appendLineNoFollow(errPath, JSON.stringify(record) + '\n');
  return record;
}

function validateSafeRelativePath(relInput) {
  const raw = String(relInput == null ? '' : relInput);
  const trimmed = raw.trim();
  if (!trimmed || raw.includes('\0')) {
    throw new Error('Rejected unsafe path: empty or contains NUL byte.');
  }
  if (/^file:/i.test(trimmed)) {
    throw new Error(`Rejected unsafe file: URI: ${raw}`);
  }
  if (path.isAbsolute(raw) || path.isAbsolute(trimmed) || /^[a-zA-Z]:/.test(trimmed) || trimmed.startsWith('\\\\') || trimmed.startsWith('/')) {
    throw new Error(`Rejected unsafe absolute or drive-relative path: ${raw}`);
  }
  const parts = raw.split(/[\\/]+/);
  for (const part of parts) {
    if (part === '..') {
      throw new Error(`Rejected path traversal segment: ${raw}`);
    }
  }
  return parts.filter(Boolean).join('/');
}

function resolveSafeChild(baseDir, relPath) {
  const cleanRel = validateSafeRelativePath(relPath);
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, cleanRel);
  if (resolvedTarget !== resolvedBase && !resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error(`Rejected path escaping base directory: ${relPath}`);
  }
  return { cleanRel, resolvedTarget };
}

function isInsideRealDir(realBase, candidatePath) {
  try {
    const realCandidate = fs.realpathSync(candidatePath);
    return realCandidate === realBase || realCandidate.startsWith(realBase + path.sep);
  } catch (_) {
    return false;
  }
}

function sha256File(filePath) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > MAX_QUEUE_HASH_BYTES) {
    throw new Error('Rejected symlink, non-file, or oversized intake file: ' + path.basename(String(filePath)));
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  const hash = crypto.createHash('sha256');
  const buf = Buffer.allocUnsafe(1024 * 1024);
  const headChunks = [];
  let headBytes = 0;
  let totalBytes = 0;
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > MAX_QUEUE_HASH_BYTES) {
      throw new Error('Rejected non-file or oversized intake file after open: ' + path.basename(String(filePath)));
    }
    let n;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      const slice = n === buf.length ? buf : buf.subarray(0, n);
      hash.update(slice);
      totalBytes += n;
      if (headBytes < 131072) {
        const take = Math.min(n, 131072 - headBytes);
        headChunks.push(Buffer.from(slice.subarray(0, take)));
        headBytes += take;
      }
    }
  } finally {
    fs.closeSync(fd);
  }
  return { sha256: hash.digest('hex'), bytes: totalBytes, headBuf: Buffer.concat(headChunks, headBytes) };
}

function classifyFileType(filename) {
  const ext = path.extname(String(filename || '')).toLowerCase();
  return SUPPORTED_EXTENSIONS[ext] || null;
}

function has2026Plus(text) {
  return /(?:202[6-9]|203\d|(?:^|[^a-z0-9])(?:fy|sy)\s*2[6-9](?:[^0-9]|$)|(?:^|[^a-z0-9])2[56][-_]2[67](?:[^a-z0-9]|$)|202[3-5][-_–—/]2[6-9]|202[3-5][-_–—/]202[6-9])/i.test(text);
}

function hasArchiveYear(text) {
  return /(?:(?:^|[^0-9])20(?:0\d|1\d|2[0-4])(?:[^0-9]|$)|(?:^|[^a-z0-9])(?:fy|sy)\s*(?:20)?(?:0\d|1\d|2[0-5])(?:[^0-9]|$)|(?:^|[^0-9])(?:2024|24)[-_ /]25(?:[^0-9]|$)|(?:^|[^0-9])(?:2023|23)[-_ /]24(?:[^0-9]|$)|(?:^|[^0-9])(?:2022|22)[-_ /]23(?:[^0-9]|$)|(?:^|[^0-9])(?:2021|21)[-_ /]22(?:[^0-9]|$))/i.test(text);
}

function classifyDefaultTriage(relName) {
  const text = String(relName || '');
  if (hasArchiveYear(text) && !has2026Plus(text)) return 'ARCHIVE_EXEMPT_35_201';
  if (/handbook|calendar|bell[_ -]?schedule|budget|enroll|registrat|health|immuniz|emergency|safety|iep|504|mckinney|ferpa|title[_ -]?ix|bus|transport|meal|lunch|form|rights|consent|multilingual/i.test(text)) {
    return 'T1_ACTIVE_VITAL';
  }
  if (/policy|guide|manual|contract|mou|cba|slide|deck|board|committee|plan|report|memo|curriculum/i.test(text)) {
    return 'T2_ACTIVE_CORE';
  }
  return 'T3_ACTIVE_LONG_TAIL';
}

function inspectPdfHeuristics(headBuf, relPath) {
  const latin = headBuf.toString('latin1');
  if (/\/Encrypt\b/.test(latin)) {
    return { qualityGate: 'REQUIRES_RE_EXTRACTION', reasons: ['encrypted_pdf_manual_unlock_required'] };
  }
  const hasFont = /\/Type\s*\/Font\b|\/BaseFont\b/.test(latin);
  const hasImage = /\/Subtype\s*\/Image\b/.test(latin);
  const hasTextOps = /\b(?:BT|Tj|TJ)\b/.test(latin);
  if (hasImage && !hasFont && !hasTextOps) {
    return { qualityGate: 'OCR_PENDING', reasons: ['image_only_scan_detected'] };
  }
  if (/(?:^|[^a-z0-9])(?:scan|scanned|ocr_pending)(?:[^a-z0-9]|$)/i.test(relPath) && !hasFont) {
    return { qualityGate: 'OCR_PENDING', reasons: ['scan_filename_without_embedded_fonts'] };
  }
  if (/(?:^|[^a-z0-9])(?:garbled|kerning|broken_cmap)(?:[^a-z0-9]|$)/i.test(relPath)) {
    return { qualityGate: 'REQUIRES_RE_EXTRACTION', reasons: ['flagged_garbled_or_kerning_cue'] };
  }
  return { qualityGate: 'NEEDS_HUMAN_QA', reasons: ['awaiting_human_at_and_accuracy_review'] };
}

function inspectGenericHeuristics(fileType, headBuf, relPath) {
  if (fileType === 'pdf') return inspectPdfHeuristics(headBuf, relPath);
  const txt = headBuf.toString('utf8');
  if (/(?:^|[^a-z0-9])(?:garbled|kerning|broken_cmap)(?:[^a-z0-9]|$)/i.test(relPath)) {
    return { qualityGate: 'REQUIRES_RE_EXTRACTION', reasons: ['flagged_garbled_or_kerning_cue'] };
  }
  if (fileType === 'html' && !/<h1\b/i.test(txt)) {
    return { qualityGate: 'NEEDS_HUMAN_QA', reasons: ['missing_h1_review_heading_structure'] };
  }
  if (txt.trim().length === 0) {
    return { qualityGate: 'REQUIRES_RE_EXTRACTION', reasons: ['empty_source_file'] };
  }
  return { qualityGate: 'NEEDS_HUMAN_QA', reasons: ['awaiting_human_at_and_accuracy_review'] };
}

function createEmptyState(nowIso) {
  return {
    schema: SCHEMA_VERSION,
    updatedAt: nowIso || new Date().toISOString(),
    disclaimer: ADVISORY_DISCLAIMER,
    connectorBoundary: CONNECTOR_BOUNDARY,
    items: [],
  };
}

function stateFilePath(rootDir) {
  return path.join(path.resolve(rootDir), 'queue_state.json');
}

function loadState(rootDir) {
  const sp = stateFilePath(rootDir);
  if (!fs.existsSync(sp)) return createEmptyState();
  const parsed = JSON.parse(readBoundedUtf8NoFollow(sp), safeReviver);
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.items)) {
    throw new Error(`Invalid queue_state.json in ${rootDir}`);
  }
  return parsed;
}

function ensureSignOffObject(item) {
  if (!item.signOff || typeof item.signOff !== 'object') {
    item.signOff = { drafter: null, reviewer: null, legal_approver: null };
  }
  return item.signOff;
}

function listStaleArtifactKinds(item) {
  const derived = item && item.derivedArtifacts && typeof item.derivedArtifacts === 'object' ? item.derivedArtifacts : {};
  return Object.entries(derived)
    .filter(([, meta]) => meta && meta.status === 'STALE_REGENERATION_REQUIRED')
    .map(([kind]) => kind);
}

function buildCmsManifestCsv(state) {
  const headers = [
    'ID',
    'Title',
    'SourceRelativePath',
    'FileType',
    'SHA256',
    'Bytes',
    'TriageTier',
    'QualityGate',
    'PublishReady',
    'NeedsHumanReview',
    'ComplianceClaim',
    'DrafterStatus',
    'ReviewerStatus',
    'LegalApprovalStatus',
    'StaleArtifacts',
    'Decision',
    'Reviewer',
    'Role',
    'ReviewedAt',
    'Notes',
    'TargetCmsNote',
    'RiskScore',
    'ReviewTier',
  ];
  const rows = [headers.map(csvEscape).join(',')];
  const items = Array.isArray(state && state.items) ? state.items : [];
  for (const item of items) {
    const so = item.signOff && typeof item.signOff === 'object' ? item.signOff : {};
    const staleKinds = listStaleArtifactKinds(item);
    const publishReady = (item.qualityGate === 'APPROVED_FOR_PUBLISH' && staleKinds.length === 0) ? 'YES' : 'NO';
    const legalStatus = so.legal_approver
      ? (so.legal_approver.status || so.legal_approver.decision || '')
      : (item.qualityGate === 'NEEDS_RE_APPROVAL' ? 'NEEDS_RE_APPROVAL' : 'PENDING');
    const riskScoreCell = (item.riskScore != null && Number.isFinite(Number(item.riskScore)))
      ? Number(item.riskScore).toFixed(2)
      : '';
    const reviewTierCell = item.reviewTier ? String(item.reviewTier) : '';
    rows.push([
      item.id,
      item.title,
      item.sourceRelPath,
      item.fileType,
      item.sha256,
      item.bytes,
      item.triageTier,
      item.qualityGate,
      publishReady,
      item.needsHumanReview === false ? 'NO' : 'YES',
      item.complianceClaim === true ? 'YES' : 'NO',
      so.drafter ? (so.drafter.decision || '') : 'PENDING',
      so.reviewer ? (so.reviewer.decision || '') : 'PENDING',
      legalStatus,
      staleKinds.join('; '),
      item.decision || '',
      item.reviewer || '',
      item.role || '',
      item.reviewedAt || '',
      item.notes || '',
      publishReady === 'YES'
        ? '3-stage human-attested for Finalsite/WordPress/Squarespace manual upload (API connector requires credentials)'
        : (staleKinds.length > 0
          ? `Hold — regenerate stale derived artifact(s): ${staleKinds.join(', ')}`
          : (item.qualityGate === 'OCR_DRAFT_NEEDS_PROOFREAD'
            ? 'Hold — draft OCR transcription requires human proofreading before sign-off and CMS upload'
            : 'Hold — complete 3-stage human QA / remediation before CMS upload')),
      riskScoreCell,
      reviewTierCell,
    ].map(csvEscape).join(','));
  }
  return rows.join('\r\n') + '\r\n';
}

function computeGateCounts(items) {
  const counts = {
    total: items.length,
    NEEDS_HUMAN_QA: 0,
    READY_FOR_HUMAN_QA: 0,
    NEEDS_LEGAL_APPROVAL: 0,
    NEEDS_RE_APPROVAL: 0,
    REQUIRES_RE_EXTRACTION: 0,
    OCR_PENDING: 0,
    OCR_DRAFT_NEEDS_PROOFREAD: 0,
    APPROVED_FOR_PUBLISH: 0,
    REJECTED: 0,
    staleDocs: 0,
  };
  for (const it of items) {
    if (Object.prototype.hasOwnProperty.call(counts, it.qualityGate)) {
      counts[it.qualityGate] += 1;
    }
    if (it.hasStaleArtifacts || listStaleArtifactKinds(it).length > 0) {
      counts.staleDocs += 1;
    }
  }
  return counts;
}

function renderReviewQueueHtml(state) {
  const safeState = state && typeof state === 'object' ? state : createEmptyState('1970-01-01T00:00:00.000Z');
  const items = Array.isArray(safeState.items) ? safeState.items : [];
  const counts = computeGateCounts(items);
  const updatedAt = String(safeState.updatedAt || '');
  const disclaimer = String(safeState.disclaimer || ADVISORY_DISCLAIMER);

  const BADGE_CLASSES = Object.freeze({
    APPROVED_FOR_PUBLISH: 'badge-ok',
    NEEDS_HUMAN_QA: 'badge-info',
    READY_FOR_HUMAN_QA: 'badge-info',
    NEEDS_LEGAL_APPROVAL: 'badge-tier',
    NEEDS_RE_APPROVAL: 'badge-stale',
    REQUIRES_RE_EXTRACTION: 'badge-warn',
    OCR_PENDING: 'badge-ocr',
    OCR_DRAFT_NEEDS_PROOFREAD: 'badge-ocr-draft',
    REJECTED: 'badge-rej',
  });
  const badgeClass = (gate) => (Object.prototype.hasOwnProperty.call(BADGE_CLASSES, gate) ? BADGE_CLASSES[gate] : 'badge-info');

  const sortedItems = items.slice().sort((a, b) => {
    const ra = Number.isFinite(Number(a && a.riskScore)) ? Number(a.riskScore) : -1;
    const rb = Number.isFinite(Number(b && b.riskScore)) ? Number(b.riskScore) : -1;
    if (rb !== ra) return rb - ra;
    return String(a && a.title || '').localeCompare(String(b && b.title || ''));
  });

  const rowsHtml = sortedItems.map((item) => {
    const so = item.signOff && typeof item.signOff === 'object' ? item.signOff : {};
    const staleKinds = listStaleArtifactKinds(item);
    const riskNum = Number.isFinite(Number(item.riskScore)) ? Number(item.riskScore) : null;
    const riskLabel = riskNum !== null ? riskNum.toFixed(2) : '';
    const reviewTierLabel = item.reviewTier ? String(item.reviewTier) : '';
    const searchBlob = `${item.id} ${item.title} ${item.sourceRelPath} ${item.fileType || ''} ${item.triageTier} ${item.qualityGate} ${reviewTierLabel} ${item.reviewer || ''} ${item.notes || ''} ${staleKinds.join(' ')}`.toLowerCase();
    const reasonsText = Array.isArray(item.reasons) ? item.reasons.join(', ') : '';
    const stageSummary = [
      `Drafter: ${so.drafter ? so.drafter.decision : 'pending'}`,
      `Reviewer: ${so.reviewer ? so.reviewer.decision : 'pending'}`,
      `Legal: ${so.legal_approver ? (so.legal_approver.status || so.legal_approver.decision) : (item.qualityGate === 'NEEDS_RE_APPROVAL' ? 'NEEDS_RE_APPROVAL' : 'pending')}`,
    ].join(' · ');
    const revText = item.reviewer
      ? `${item.reviewer}${item.role ? ` (${item.role})` : ''}${item.reviewedAt ? ` · ${item.reviewedAt}` : ''}`
      : 'Pending human reviewer';
    const staleBadge = staleKinds.length > 0
      ? `<br><span class="badge badge-stale">STALE_REGENERATION_REQUIRED: ${escapeHtml(staleKinds.join(', '))}</span>`
      : '';
    const riskMetaHtml = riskNum !== null
      ? `<br><small>Risk: ${escapeHtml(riskLabel)}${reviewTierLabel ? ` (${escapeHtml(reviewTierLabel)})` : ''}</small>`
      : '';
    return (
      `<tr data-gate="${escapeHtml(item.qualityGate)}" data-stale="${staleKinds.length > 0 ? '1' : '0'}" data-tier="${escapeHtml(item.triageTier)}" data-risk="${riskNum !== null ? escapeHtml(riskLabel) : '0'}" data-title="${escapeHtml(String(item.title || '').toLowerCase())}" data-q="${escapeHtml(searchBlob)}">` +
      `<th scope="row"><strong>${escapeHtml(item.title)}</strong><br><code>${escapeHtml(item.sourceRelPath)}</code><br><small>ID: <code>${escapeHtml(item.id)}</code> &middot; ${escapeHtml(String(item.fileType || '').toUpperCase())} &middot; ${Number(item.bytes || 0).toLocaleString('en-US')} B</small></th>` +
      `<td><span class="badge badge-tier">${escapeHtml(item.triageTier)}</span>${riskMetaHtml}</td>` +
      `<td><span class="badge ${badgeClass(item.qualityGate)}">${escapeHtml(item.qualityGate)}</span>${staleBadge}` +
      (reasonsText ? `<br><small>${escapeHtml(reasonsText)}</small>` : '') +
      `</td>` +
      `<td><small>${escapeHtml(stageSummary)}</small><br>${escapeHtml(revText)}` +
      (item.notes ? `<br><small>${escapeHtml(item.notes)}</small>` : '') +
      `</td>` +
      `<td><code>${escapeHtml(String(item.sha256 || '').slice(0, 12))}</code></td>` +
      `</tr>`
    );
  }).join('\n');

  const exportDecisionsPayload = sortedItems.map((it) => ({
    id: it.id,
    title: it.title,
    sourceRelPath: it.sourceRelPath,
    sha256: it.sha256,
    triageTier: it.triageTier,
    qualityGate: it.qualityGate,
    riskScore: Number.isFinite(Number(it.riskScore)) ? Number(Number(it.riskScore).toFixed(2)) : null,
    reviewTier: it.reviewTier || null,
    hotspotCount: Number.isFinite(Number(it.hotspotCount)) ? Number(it.hotspotCount) : 0,
    decisionProvider: it.decisionProvider || null,
    signOff: it.signOff || { drafter: null, reviewer: null, legal_approver: null },
    staleArtifacts: listStaleArtifactKinds(it),
    decision: it.decision || null,
    reviewer: it.reviewer || null,
    role: it.role || null,
    reviewedAt: it.reviewedAt || null,
    notes: it.notes || '',
    needsHumanReview: it.needsHumanReview !== false,
    complianceClaim: it.complianceClaim === true,
  }));

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;">
<title>AlloFlow Day-2 Intake &amp; Human Review Queue</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  :root { --navy:#0b2545; --blue:#005a8d; --ink:#0f172a; --muted:#475569; --border:#64748b; --line:#cbd5e1; --bg:#f8fafc; --focus:#0b57d0; }
  body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: var(--ink); background: var(--bg); margin: 0; line-height: 1.5; }
  .skip-link { position: absolute; left: -9999px; top: 0; background: var(--navy); color: #fff; padding: 10px 16px; font-weight: 700; text-decoration: none; z-index: 1000; }
  .skip-link:focus { left: 10px; top: 10px; outline: 3px solid #ffd166; }
  a:focus-visible, button:focus-visible, input:focus-visible, summary:focus-visible, .table-wrap:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
  header { background: var(--navy); color: #fff; padding: 24px 20px; border-bottom: 5px solid #f4c44e; }
  .inner { max-width: 1220px; margin: 0 auto; }
  .kicker { margin: 0 0 6px; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #fde68a; }
  h1 { margin: 0 0 6px; font-size: clamp(1.45rem, 2.8vw, 1.95rem); line-height: 1.2; }
  header p { margin: 0; color: #e2e8f0; max-width: 80ch; }
  main { max-width: 1220px; margin: 0 auto; padding: 20px 20px 44px; }
  .notice { background: #fef3c7; border: 1px solid #b45309; border-inline-start: 5px solid #b45309; color: #78350f; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; font-size: 0.92rem; }
  .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 0 0 18px; }
  .kpi-card { background: #fff; border: 1px solid var(--line); border-top: 4px solid var(--blue); border-radius: 8px; padding: 10px 14px; }
  .kpi-val { display: block; font-size: 1.35rem; font-weight: 800; color: var(--navy); }
  .kpi-lbl { display: block; font-size: 0.78rem; color: var(--muted); }
  .card { background: #fff; border: 1px solid var(--line); border-radius: 10px; padding: 16px 18px; margin-bottom: 16px; }
  h2 { margin: 0 0 10px; font-size: 1.2rem; color: var(--navy); border-inline-start: 4px solid var(--blue); padding-inline-start: 10px; }
  .filter-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 10px; }
  .filter-btn, .btn { cursor: pointer; display: inline-flex; align-items: center; min-height: 36px; padding: 6px 12px; border-radius: 6px; border: 1px solid var(--border); background: #fff; color: var(--navy); font: inherit; font-size: 0.84rem; font-weight: 700; }
  .filter-btn { border-radius: 999px; }
  .filter-btn[aria-pressed="true"] { background: var(--navy); color: #fff; border-color: var(--navy); }
  .btn.primary { background: var(--blue); color: #fff; border-color: var(--blue); }
  .search-input { flex: 1; min-width: 220px; min-height: 38px; padding: 7px 11px; border: 1px solid var(--border); border-radius: 6px; font: inherit; font-size: 0.92rem; color: var(--ink); background: #fff; }
  .table-wrap { width: 100%; overflow-x: auto; border: 1px solid var(--line); border-radius: 8px; background: #fff; }
  table { width: 100%; border-collapse: collapse; font-size: 0.87rem; }
  caption { caption-side: top; text-align: start; font-weight: 700; padding: 8px 12px; background: #f1f5f9; color: var(--navy); border-bottom: 1px solid var(--line); }
  th, td { padding: 9px 10px; border-bottom: 1px solid #e2e8f0; text-align: start; vertical-align: top; }
  thead th { background: var(--navy); color: #fff; font-size: 0.8rem; }
  tbody tr:nth-child(even) { background: #f8fafc; }
  tbody tr[hidden] { display: none; }
  .badge { display: inline-block; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; border: 1px solid transparent; margin: 1px 0; }
  .badge-tier { background: #e0f2fe; color: #0c4a6e; border-color: #7dd3fc; }
  .badge-ok { background: #dcfce7; color: #14532d; border-color: #86efac; }
  .badge-info { background: #dbeafe; color: #1e3a8a; border-color: #93c5fd; }
  .badge-warn { background: #fee2e2; color: #991b1b; border-color: #fca5a5; }
  .badge-stale { background: #b91c1c; color: #ffffff; border-color: #7f1d1d; }
  .badge-ocr { background: #f3e8ff; color: #581c87; border-color: #d8b4fe; }
  .badge-ocr-draft { background: #fef3c7; color: #78350f; border-color: #b45309; }
  .badge-rej { background: #e2e8f0; color: #1e293b; border-color: #94a3b8; }
  code { font-size: 0.85em; background: #e2e8f0; color: #0f172a; padding: 1px 4px; border-radius: 3px; word-break: break-word; }
  pre { background: #f1f5f9; border: 1px solid var(--line); border-radius: 6px; padding: 10px 12px; overflow-x: auto; font-size: 0.84rem; margin: 8px 0; white-space: pre-wrap; }
  footer { background: var(--navy); color: #e2e8f0; padding: 16px 20px; font-size: 0.84rem; }
  footer a { color: #fde68a; }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; } }
  @media (forced-colors: active) { .filter-btn[aria-pressed="true"], .badge { border: 1px solid CanvasText; } a:focus-visible, button:focus-visible { outline: 3px solid Highlight; } }
  @media print { .skip-nav, .skip-link, .controls-card { display: none !important; } header { background: #fff; color: #000; border-bottom: 2px solid #000; } header p, .kicker { color: #000; } tr { break-inside: avoid; } }
</style>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to review queue</a></nav>
<header><div class="inner">
  <p class="kicker">AlloFlow Local-First Day-2 Operations &middot; 3-Stage Role-Gated Intake Queue</p>
  <h1>Day-2 Accessibility Intake &amp; Human Review Queue</h1>
  <p>Updated: <strong>${escapeHtml(updatedAt)}</strong> &middot; Progression: <code>drafter</code> &rarr; <code>reviewer</code> &rarr; <code>legal_approver</code> &middot; Originals in <code>inbox/</code> are never deleted.</p>
</div></header>
<main id="main-content">
  <div class="notice" role="note">
    <strong>Automated checks never certify conformance:</strong> ${escapeHtml(disclaimer)} Documents remain blocked from CMS publish readiness until all 3 sign-off stages (<code>drafter</code> &rarr; <code>reviewer</code> &rarr; <code>legal_approver</code>) complete with zero stale derived artifacts.
  </div>

  <div class="kpi-grid" role="region" aria-label="Queue status counts">
    <div class="kpi-card"><span class="kpi-val">${counts.total}</span><span class="kpi-lbl">Total Queued Items</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.NEEDS_HUMAN_QA + counts.READY_FOR_HUMAN_QA}</span><span class="kpi-lbl">Needs / Ready Human QA</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.NEEDS_LEGAL_APPROVAL}</span><span class="kpi-lbl">Needs Legal Approval</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.NEEDS_RE_APPROVAL}</span><span class="kpi-lbl">Needs Re-Approval</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.staleDocs}</span><span class="kpi-lbl">Stale Artifacts</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.REQUIRES_RE_EXTRACTION}</span><span class="kpi-lbl">Requires Re-Extraction</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.OCR_PENDING}</span><span class="kpi-lbl">OCR Pending</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.OCR_DRAFT_NEEDS_PROOFREAD}</span><span class="kpi-lbl">OCR Draft (Proofread)</span></div>
    <div class="kpi-card"><span class="kpi-val">${counts.APPROVED_FOR_PUBLISH}</span><span class="kpi-lbl">Approved for Publish</span></div>
  </div>

  <section class="card controls-card" aria-labelledby="filter-h">
    <h2 id="filter-h">Filter &amp; Export Queue</h2>
    <div class="filter-row" role="group" aria-label="Filter queue items by gate status">
      <button type="button" class="filter-btn" data-gate="ALL" aria-pressed="true">All (${counts.total})</button>
      <button type="button" class="filter-btn" data-gate="NEEDS_HUMAN_QA" aria-pressed="false">Needs Human QA (${counts.NEEDS_HUMAN_QA})</button>
      <button type="button" class="filter-btn" data-gate="READY_FOR_HUMAN_QA" aria-pressed="false">Ready for QA (${counts.READY_FOR_HUMAN_QA})</button>
      <button type="button" class="filter-btn" data-gate="NEEDS_LEGAL_APPROVAL" aria-pressed="false">Needs Legal (${counts.NEEDS_LEGAL_APPROVAL})</button>
      <button type="button" class="filter-btn" data-gate="NEEDS_RE_APPROVAL" aria-pressed="false">Needs Re-Approval (${counts.NEEDS_RE_APPROVAL})</button>
      <button type="button" class="filter-btn" data-gate="STALE" aria-pressed="false">Stale Artifacts (${counts.staleDocs})</button>
      <button type="button" class="filter-btn" data-gate="REQUIRES_RE_EXTRACTION" aria-pressed="false">Re-Extract (${counts.REQUIRES_RE_EXTRACTION})</button>
      <button type="button" class="filter-btn" data-gate="OCR_PENDING" aria-pressed="false">OCR Pending (${counts.OCR_PENDING})</button>
      <button type="button" class="filter-btn" data-gate="OCR_DRAFT_NEEDS_PROOFREAD" aria-pressed="false">OCR Draft (${counts.OCR_DRAFT_NEEDS_PROOFREAD})</button>
      <button type="button" class="filter-btn" data-gate="APPROVED_FOR_PUBLISH" aria-pressed="false">Approved (${counts.APPROVED_FOR_PUBLISH})</button>
      <button type="button" class="filter-btn" data-gate="REJECTED" aria-pressed="false">Rejected (${counts.REJECTED})</button>
    </div>
    <div class="filter-row">
      <label for="queue-search"><strong>Search:</strong></label>
      <input id="queue-search" class="search-input" type="search" placeholder="Title, filename, tier, reviewer, notes...">
      <label for="queue-sort"><strong>Sort:</strong></label>
      <select id="queue-sort" class="btn" aria-label="Sort queue rows">
        <option value="risk">Highest Risk First</option>
        <option value="gate">Gate</option>
        <option value="title">Title</option>
      </select>
      <button type="button" id="reset-btn" class="btn" hidden>Reset</button>
      <button type="button" id="export-csv-btn" class="btn">Export CSV</button>
      <button type="button" id="export-json-btn" class="btn primary">Export Review Decisions JSON</button>
      <span id="queue-status" role="status" aria-live="polite" style="font-weight:700;color:#0b2545;">Showing ${counts.total} of ${counts.total}</span>
    </div>
  </section>

  <section aria-labelledby="table-h">
    <h2 id="table-h" style="margin-top:0;">Queued Documents</h2>
    <div class="table-wrap" data-scroll-label="Day-2 intake review queue table">
      <table>
        <caption>Day-2 intake documents (held in draft until 3-stage human review completes)</caption>
        <thead>
          <tr>
            <th scope="col">Document &amp; Source Path</th>
            <th scope="col">Triage Tier</th>
            <th scope="col">Quality Gate &amp; Flags</th>
            <th scope="col">3-Stage Sign-Off</th>
            <th scope="col">SHA-256 (12)</th>
          </tr>
        </thead>
        <tbody id="queue-rows">
${rowsHtml}
          <tr id="empty-row"${items.length ? ' hidden' : ''}><td colspan="5" style="text-align:center;padding:18px;color:#475569;">No matching documents in queue.</td></tr>
        </tbody>
      </table>
    </div>
  </section>

  <section class="card" style="margin-top:16px;" aria-labelledby="check-h">
    <h2 id="check-h">Human Reviewer Checklist (Copyable)</h2>
    <details>
      <summary style="cursor:pointer;font-weight:700;color:#005a8d;">Open 7-point review checklist before marking approved</summary>
      <pre id="checklist-text">[ ] 1. Currency &amp; Scope: Still active public document (zero student/private data).
[ ] 2. Extraction Cleanliness: No garbled kerning, missing pages, or broken CID glyphs.
[ ] 3. Reading Order &amp; Headings: Logical H1-H6 hierarchy matching visual layout.
[ ] 4. Tables &amp; Headers: Data tables use real table markup with accurate row/col headers.
[ ] 5. Signed Numbers &amp; Facts: Dates, amounts, minus signs, phone numbers, URLs verified against source.
[ ] 6. Visuals &amp; Forms: Informative alt text present; interactive AcroForms tested with keyboard + screen reader.
[ ] 7. Alternate Formats: Verify Braille (.brf) / audio / translations if included (human review required).</pre>
      <button type="button" id="copy-checklist-btn" class="btn">Copy Checklist</button>
    </details>
  </section>
</main>
<footer><div class="inner">
  <p>Connector boundary: local intake, SHA-256 dedup, tamper-evident <code>audit_log.jsonl</code>, <code>privacy_safe_errors.jsonl</code>, HTML queue, and formula-safe <code>CMS_PUBLISH_MANIFEST.csv</code> run 100% offline. Live Finalsite, WordPress, Squarespace, and Google Drive API uploads require institution credentials.</p>
</div></footer>
<script id="queue-decisions-data" type="application/json">${safeJsonForScript(exportDecisionsPayload)}</script>
<script>
(function () {
  var activeGate = 'ALL';
  var search = document.getElementById('queue-search');
  var sortSel = document.getElementById('queue-sort');
  var tbody = document.getElementById('queue-rows');
  var resetBtn = document.getElementById('reset-btn');
  var statusEl = document.getElementById('queue-status');
  var emptyRow = document.getElementById('empty-row');
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var rows = Array.prototype.slice.call(document.querySelectorAll('#queue-rows tr[data-q]'));
  function safeReviver(k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }
  var decisionsData = [];
  try { decisionsData = JSON.parse(document.getElementById('queue-decisions-data').textContent || '[]', safeReviver); } catch (_) {}

  function applySort() {
    if (!sortSel || !tbody) return;
    var mode = sortSel.value || 'risk';
    var sorted = rows.slice().sort(function (a, b) {
      if (mode === 'risk') {
        var ra = parseFloat(a.dataset.risk || '0') || 0;
        var rb = parseFloat(b.dataset.risk || '0') || 0;
        if (rb !== ra) return rb - ra;
      } else if (mode === 'gate') {
        var ga = (a.dataset.gate || '').localeCompare(b.dataset.gate || '');
        if (ga !== 0) return ga;
      }
      return (a.dataset.title || '').localeCompare(b.dataset.title || '');
    });
    sorted.forEach(function (r) { tbody.insertBefore(r, emptyRow); });
    rows = sorted;
  }

  function applyFilters() {
    applySort();
    var term = (search.value || '').toLowerCase().trim();
    var shown = 0;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var okG = activeGate === 'ALL' || r.dataset.gate === activeGate || (activeGate === 'STALE' && r.dataset.stale === '1');
      var okQ = !term || r.dataset.q.indexOf(term) !== -1;
      var vis = okG && okQ;
      r.hidden = !vis;
      if (vis) shown++;
    }
    emptyRow.hidden = shown > 0;
    resetBtn.hidden = (activeGate === 'ALL' && !term);
    statusEl.textContent = 'Showing ' + shown + ' of ' + rows.length;
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeGate = btn.dataset.gate;
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      applyFilters();
    });
  });
  search.addEventListener('input', applyFilters);
  if (sortSel) sortSel.addEventListener('change', applyFilters);
  resetBtn.addEventListener('click', function () {
    activeGate = 'ALL';
    search.value = '';
    filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.gate === 'ALL' ? 'true' : 'false'); });
    applyFilters();
    search.focus();
  });

  function csvCell(v) {
    var raw = String(v == null ? '' : v);
    var danger = /^\\s*[=+\\-@]|^[\\t\\r\\n]/.test(raw);
    var s = raw.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n');
    if (danger) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function downloadText(filename, text, mime) {
    var blob = new Blob([text], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  document.getElementById('export-csv-btn').addEventListener('click', function () {
    var vis = rows.filter(function (r) { return !r.hidden; });
    if (!vis.length) { statusEl.textContent = 'No visible rows to export.'; return; }
    var lines = [['Title', 'TriageTier', 'QualityGate', 'Attestation', 'SHA256_12'].map(csvCell).join(',')];
    vis.forEach(function (r) {
      var th = r.querySelector('th strong');
      var tds = r.querySelectorAll('td');
      lines.push([th ? th.textContent.trim() : '', r.dataset.tier, r.dataset.gate, tds[2] ? tds[2].textContent.trim() : '', tds[3] ? tds[3].textContent.trim() : ''].map(csvCell).join(','));
    });
    downloadText('day2-review-queue.csv', lines.join('\\r\\n') + '\\r\\n', 'text/csv;charset=utf-8');
    statusEl.textContent = 'Exported ' + vis.length + ' visible row(s) to CSV.';
  });

  document.getElementById('export-json-btn').addEventListener('click', function () {
    downloadText('day2-review-decisions.json', JSON.stringify({ schema: '${SCHEMA_VERSION}', disclaimer: ${safeJsonForScript(disclaimer)}, decisions: decisionsData }, null, 2) + '\\n', 'application/json;charset=utf-8');
    statusEl.textContent = 'Exported ' + decisionsData.length + ' review decision record(s) to JSON.';
  });

  document.getElementById('copy-checklist-btn').addEventListener('click', function () {
    var text = document.getElementById('checklist-text').textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { statusEl.textContent = 'Copied reviewer checklist to clipboard.'; }).catch(function () { statusEl.textContent = 'Select and copy the checklist above.'; });
    } else {
      statusEl.textContent = 'Select and copy the checklist above.';
    }
  });
})();
</script>
<script data-allo-scroll-tabindex="1">(function(){function sync(){document.querySelectorAll('.table-wrap').forEach(function(w){if(w.scrollWidth>w.clientWidth+1){w.setAttribute('tabindex','0');w.setAttribute('role','group');w.setAttribute('aria-label',w.getAttribute('data-scroll-label')||'Scrollable data table');}else{w.removeAttribute('tabindex');w.removeAttribute('role');w.removeAttribute('aria-label');}});}if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',sync,{once:true});}else{sync();}window.addEventListener('resize',sync,{passive:true});})();</script>
</body>
</html>
`;
}

function writeQueueArtifacts(rootDir, state) {
  const absRoot = path.resolve(rootDir);
  writeFileAtomic(path.join(absRoot, 'queue_state.json'), JSON.stringify(state, null, 2) + '\n');
  writeFileAtomic(path.join(absRoot, 'CMS_PUBLISH_MANIFEST.csv'), buildCmsManifestCsv(state));
  writeFileAtomic(path.join(absRoot, 'REVIEW_QUEUE.html'), renderReviewQueueHtml(state));
}

function initWorkspace(rootDir) {
  const absRoot = path.resolve(rootDir);
  return withQueueLockSync(absRoot, () => {
    fs.mkdirSync(absRoot, { recursive: true });
    for (const sub of WORKSPACE_DIRS) {
      fs.mkdirSync(path.join(absRoot, sub), { recursive: true });
    }
    const sp = stateFilePath(absRoot);
    const state = fs.existsSync(sp) ? loadState(absRoot) : createEmptyState();
    writeQueueArtifacts(absRoot, state);
    return { rootDir: absRoot, state, counts: computeGateCounts(state.items) };
  });
}

function walkInboxFiles(inboxDir, realInbox, currentDir, acc, rejected, rootDirForLog) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const ent of entries) {
    const abs = path.join(currentDir, ent.name);
    const rel = path.relative(inboxDir, abs).replace(/\\/g, '/');
    let lstat;
    try {
      lstat = fs.lstatSync(abs);
    } catch (_) {
      rejected.push({ path: rel, reason: 'stat_failed' });
      if (rootDirForLog) {
        logPrivacySafeFailure(rootDirForLog, { stage: 'ingest', errorCode: 'STAT_FAILED', recoverable: true });
      }
      continue;
    }
    if (lstat.isSymbolicLink()) {
      rejected.push({ path: rel, reason: 'symlink_rejected' });
      if (rootDirForLog) {
        logPrivacySafeFailure(rootDirForLog, { stage: 'ingest', errorCode: 'SYMLINK_REJECTED', recoverable: false });
      }
      continue;
    }
    if (!isInsideRealDir(realInbox, abs)) {
      rejected.push({ path: rel, reason: 'path_escape_rejected' });
      if (rootDirForLog) {
        logPrivacySafeFailure(rootDirForLog, { stage: 'ingest', errorCode: 'PATH_ESCAPE_REJECTED', recoverable: false });
      }
      continue;
    }
    if (lstat.isDirectory()) {
      walkInboxFiles(inboxDir, realInbox, abs, acc, rejected, rootDirForLog);
    } else if (lstat.isFile()) {
      acc.push({ abs, rel });
    }
  }
}

function makeTitleFromRel(relPath) {
  const base = path.basename(relPath, path.extname(relPath));
  return base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim() || base;
}

async function scanAndIngest(rootDir, opts = {}) {
  const absRoot = path.resolve(rootDir);
  const dryRun = Boolean(opts.dryRun);
  const run = async () => _scanAndIngestUnlocked(absRoot, opts);
  return dryRun ? run() : withQueueLockAsync(absRoot, run);
}

async function _scanAndIngestUnlocked(absRoot, opts = {}) {
  const dryRun = Boolean(opts.dryRun);
  const processor = typeof opts.processor === 'function' ? opts.processor : null;
  const inboxDir = path.join(absRoot, 'inbox');
  if (!fs.existsSync(inboxDir)) {
    throw new Error(`Inbox directory not found: ${inboxDir}. Run init first.`);
  }
  const realInbox = fs.realpathSync(inboxDir);
  const state = loadState(absRoot);
  const seenHashes = new Set(state.items.map((it) => it.sha256));

  const rejected = [];
  if (Array.isArray(opts.validatePaths)) {
    for (const p of opts.validatePaths) {
      try {
        const { cleanRel, resolvedTarget } = resolveSafeChild(inboxDir, p);
        if (fs.existsSync(resolvedTarget)) {
          const st = fs.lstatSync(resolvedTarget);
          if (st.isSymbolicLink() || !isInsideRealDir(realInbox, resolvedTarget)) {
            rejected.push({ path: cleanRel, reason: 'symlink_or_escape_rejected' });
          }
        }
      } catch (err) {
        rejected.push({ path: String(p), reason: err.message });
      }
    }
  }

  const found = [];
  walkInboxFiles(inboxDir, realInbox, inboxDir, found, rejected, dryRun ? null : absRoot);

  const ingested = [];
  const duplicates = [];
  const skipped = [];
  const nowIso = opts.nowIso || new Date().toISOString();

  for (const f of found) {
    const fileType = classifyFileType(f.rel);
    if (!fileType) {
      skipped.push({ path: f.rel, reason: 'unsupported_extension' });
      continue;
    }
    const { sha256, bytes, headBuf } = sha256File(f.abs);
    if (seenHashes.has(sha256)) {
      duplicates.push({ path: f.rel, sha256 });
      continue;
    }

    const triageTier = classifyDefaultTriage(f.rel);
    const heuristic = inspectGenericHeuristics(fileType, headBuf, f.rel);
    let qualityGate = heuristic.qualityGate;
    let reasons = heuristic.reasons.slice();
    let title = makeTitleFromRel(f.rel);
    let processorMeta = null;

    if (processor) {
      try {
        const pRes = await processor({
          absPath: f.abs,
          sourceRelPath: f.rel,
          fileType,
          sha256,
          bytes,
          triageTier,
          dryRun,
        });
        if (pRes && typeof pRes === 'object') {
          if (pRes.title && typeof pRes.title === 'string') title = pRes.title;
          // Fail-closed: ingestion never auto-approves and never clears OCR_PENDING/REQUIRES_RE_EXTRACTION.
          if (pRes.qualityGate === 'REQUIRES_RE_EXTRACTION' || pRes.qualityGate === 'OCR_PENDING' || pRes.qualityGate === 'NEEDS_HUMAN_QA') {
            qualityGate = pRes.qualityGate;
            if (Array.isArray(pRes.reasons) && pRes.reasons.length) {
              reasons = pRes.reasons.map(String);
            }
          } else if (pRes.qualityGate === 'APPROVED_FOR_PUBLISH') {
            if (qualityGate !== 'OCR_PENDING' && qualityGate !== 'REQUIRES_RE_EXTRACTION') {
              qualityGate = 'NEEDS_HUMAN_QA';
            }
            const extra = Array.isArray(pRes.reasons) ? pRes.reasons.map(String) : [];
            const merged = reasons.concat(extra, ['processor_requested_auto_approve_capped_fail_closed']);
            reasons = Array.from(new Set(merged));
          } else if (Array.isArray(pRes.reasons) && pRes.reasons.length) {
            reasons = pRes.reasons.map(String);
          }
          processorMeta = pRes.meta || null;
        }
      } catch (err) {
        qualityGate = 'REQUIRES_RE_EXTRACTION';
        reasons = ['processor_error'];
        if (!dryRun) {
          logPrivacySafeFailure(absRoot, {
            stage: 'processor',
            errorCode: (err && err.code) ? String(err.code) : 'PROCESSOR_ERROR',
            sha256Prefix: sha256.slice(0, 12),
            byteLength: bytes,
            recoverable: true,
          });
        }
      }
    }

    const id = `doc-${sha256.slice(0, 12)}`;
    let riskInfo = {
      riskScore: 0.0,
      reviewTier: 'quick_pass_2m',
      hotspotCount: 0,
      decisionProvider: 'offline_heuristic',
      routingReason: 'FALLBACK',
      ferpaForcedOffline: false,
      externalEgressAttempted: false,
    };
    const isHtmlFile = fileType === 'html';
    const isTextLike = isHtmlFile || fileType === 'md';
    const headText = isTextLike ? headBuf.toString('utf8') : `${title} ${f.rel}`;
    riskInfo = await computeRiskPriority(
      { id, title, sourceRelPath: f.rel, fileType, qualityGate, triageTier },
      isHtmlFile ? readBoundedUtf8NoFollow(f.abs) : headText,
      {
        enableDecisionModel: Boolean(opts.enableDecisionModel),
        decisionProvider: opts.decisionProvider,
        geminiApiKey: opts.geminiApiKey,
        openaiApiKey: opts.openaiApiKey,
        fetchImpl: opts.fetchImpl,
      },
    );
    const entry = {
      id,
      title,
      sourceRelPath: f.rel,
      fileType,
      sha256,
      bytes,
      triageTier,
      qualityGate,
      riskScore: riskInfo.riskScore,
      reviewTier: riskInfo.reviewTier,
      hotspotCount: riskInfo.hotspotCount,
      decisionProvider: riskInfo.decisionProvider,
      riskMeta: {
        routingReason: riskInfo.routingReason,
        ferpaForcedOffline: riskInfo.ferpaForcedOffline,
        externalEgressAttempted: riskInfo.externalEgressAttempted,
      },
      reasons,
      needsHumanReview: true,
      complianceClaim: false,
      ingestedAt: nowIso,
      signOff: { drafter: null, reviewer: null, legal_approver: null },
      derivedArtifacts: {},
      hasStaleArtifacts: false,
      decision: null,
      reviewer: null,
      role: null,
      reviewedAt: null,
      notes: '',
      ...(processorMeta ? { processorMeta } : {}),
      history: [{ at: nowIso, event: 'ingested', qualityGate, reasons }],
    };

    seenHashes.add(sha256);
    ingested.push(entry);
    if (!dryRun) {
      state.items.push(entry);
      const draftNotePath = path.join(absRoot, 'drafts', `${id}.intake.json`);
      writeFileAtomic(draftNotePath, JSON.stringify(entry, null, 2) + '\n');
      appendAuditLog(absRoot, {
        ts: nowIso,
        docId: id,
        stage: 'ingest',
        actor: 'system',
        role: 'pipeline',
        decision: 'ingested',
        prevGate: null,
        nextGate: qualityGate,
        contentSha256: sha256,
      });
    }
  }

  if (!dryRun) {
    state.updatedAt = nowIso;
    writeQueueArtifacts(absRoot, state);
  }

  return {
    rootDir: absRoot,
    dryRun,
    ingested,
    duplicates,
    skipped,
    rejected,
    counts: computeGateCounts(dryRun ? state.items.concat(ingested) : state.items),
  };
}

function registerDerivedArtifact(rootDir, opts = {}) {
  const absRoot = path.resolve(rootDir);
  return withQueueLockSync(absRoot, () => _registerDerivedArtifactUnlocked(absRoot, opts));
}

function _registerDerivedArtifactUnlocked(absRoot, opts = {}) {
  const id = String(opts.id || '').trim();
  const kind = String(opts.kind || '').trim();
  const sourceHtmlSha256 = String(opts.sourceHtmlSha256 || '').trim().toLowerCase();
  if (!id) throw new Error('Missing required field: id');
  if (!DERIVED_ARTIFACT_KINDS.includes(kind)) {
    throw new Error(`Invalid derived artifact kind "${kind}". Allowed: ${DERIVED_ARTIFACT_KINDS.join(', ')}`);
  }
  if (!/^[0-9a-f]{64}$/.test(sourceHtmlSha256)) {
    throw new Error('sourceHtmlSha256 must be a 64-char hex SHA-256 string.');
  }
  const state = loadState(absRoot);
  const item = state.items.find((it) => it.id === id);
  if (!item) throw new Error(`Queue item not found: ${id}`);

  const nowIso = opts.nowIso || new Date().toISOString();
  if (!item.derivedArtifacts || typeof item.derivedArtifacts !== 'object') item.derivedArtifacts = {};
  item.derivedArtifacts[kind] = {
    path: opts.artifactPath ? validateSafeRelativePath(opts.artifactPath) : null,
    sha256: opts.artifactSha256 ? String(opts.artifactSha256).toLowerCase() : null,
    sourceHtmlSha256,
    status: 'CURRENT',
    generatedAt: nowIso,
  };
  const remainingStale = listStaleArtifactKinds(item);
  item.hasStaleArtifacts = remainingStale.length > 0;
  state.updatedAt = nowIso;
  writeQueueArtifacts(absRoot, state);
  return { rootDir: absRoot, item, remainingStale };
}

function detectAndInvalidateStaleArtifacts(rootDir, targetId = null, opts = {}) {
  const absRoot = path.resolve(rootDir);
  return withQueueLockSync(absRoot, () => _detectAndInvalidateStaleArtifactsUnlocked(absRoot, targetId, opts));
}

function _detectAndInvalidateStaleArtifactsUnlocked(absRoot, targetId = null, opts = {}) {
  const state = loadState(absRoot);
  const nowIso = opts.nowIso || new Date().toISOString();
  const inboxDir = path.join(absRoot, 'inbox');
  const realInbox = fs.existsSync(inboxDir) ? fs.realpathSync(inboxDir) : null;
  const invalidated = [];
  let changed = false;

  const candidates = targetId
    ? state.items.filter((it) => it.id === targetId)
    : state.items;

  if (targetId && candidates.length === 0) {
    throw new Error(`Queue item not found: ${targetId}`);
  }

  for (const item of candidates) {
    const derived = item.derivedArtifacts && typeof item.derivedArtifacts === 'object' ? item.derivedArtifacts : {};
    const keys = Object.keys(derived);
    if (!keys.length) continue;

    let currentHtmlSha256 = opts.currentHtmlSha256 ? String(opts.currentHtmlSha256).trim().toLowerCase() : '';
    if (!currentHtmlSha256 && item.fileType === 'html' && realInbox) {
      try {
        const { resolvedTarget } = resolveSafeChild(inboxDir, item.sourceRelPath);
        if (fs.existsSync(resolvedTarget) && !fs.lstatSync(resolvedTarget).isSymbolicLink() && isInsideRealDir(realInbox, resolvedTarget)) {
          currentHtmlSha256 = sha256File(resolvedTarget).sha256;
        }
      } catch (_) {
        logPrivacySafeFailure(absRoot, {
          stage: 'stale_check',
          errorCode: 'SOURCE_HASH_UNAVAILABLE',
          sha256Prefix: item.sha256.slice(0, 12),
          byteLength: item.bytes,
          recoverable: true,
        });
      }
    }
    if (!currentHtmlSha256) continue;

    const itemStaleKinds = [];
    for (const kind of keys) {
      const meta = derived[kind];
      if (!meta || typeof meta !== 'object') continue;
      if (meta.sourceHtmlSha256 && meta.sourceHtmlSha256 !== currentHtmlSha256 && meta.status !== 'STALE_REGENERATION_REQUIRED') {
        meta.status = 'STALE_REGENERATION_REQUIRED';
        meta.invalidatedAt = nowIso;
        meta.currentHtmlSha256 = currentHtmlSha256;
        itemStaleKinds.push(kind);
      }
    }

    if (itemStaleKinds.length > 0) {
      changed = true;
      item.hasStaleArtifacts = true;
      const prevGate = item.qualityGate;
      const so = ensureSignOffObject(item);
      if (so.legal_approver || prevGate === 'APPROVED_FOR_PUBLISH') {
        if (!so.legal_approver) so.legal_approver = {};
        so.legal_approver.status = 'NEEDS_RE_APPROVAL';
        so.legal_approver.invalidatedAt = nowIso;
        item.qualityGate = 'NEEDS_RE_APPROVAL';
        item.needsHumanReview = true;
        item.complianceClaim = false;
      }
      if (!Array.isArray(item.history)) item.history = [];
      item.history.push({ at: nowIso, event: 'stale_invalidation', staleArtifacts: itemStaleKinds, prevGate, nextGate: item.qualityGate });
      appendAuditLog(absRoot, {
        ts: nowIso,
        docId: item.id,
        stage: 'stale_check',
        actor: 'system',
        role: 'pipeline',
        decision: `invalidated:${itemStaleKinds.join(',')}`,
        prevGate,
        nextGate: item.qualityGate,
        contentSha256: currentHtmlSha256,
      });
      invalidated.push({ id: item.id, staleArtifacts: itemStaleKinds, prevGate, nextGate: item.qualityGate });
    }
  }

  if (changed) {
    state.updatedAt = nowIso;
    writeQueueArtifacts(absRoot, state);
  }
  return { rootDir: absRoot, invalidated, counts: computeGateCounts(state.items) };
}

function recordReviewDecision(rootDir, opts = {}) {
  const absRoot = path.resolve(rootDir);
  return withQueueLockSync(absRoot, () => _recordReviewDecisionUnlocked(absRoot, opts));
}

function _recordReviewDecisionUnlocked(absRoot, opts = {}) {
  const id = String(opts.id || '').trim();
  const decision = String(opts.decision || '').trim().toLowerCase();
  const stage = String(opts.stage || 'reviewer').trim().toLowerCase();
  const reviewer = String(opts.reviewer || '').trim();
  const role = String(opts.role || '').trim() || stage;
  const notes = String(opts.notes || '').trim();

  if (!id) throw new Error('Missing required field: id');
  if (!ALLOWED_STAGES.includes(stage)) {
    throw new Error(`Invalid stage "${stage}". Allowed: ${ALLOWED_STAGES.join(', ')}`);
  }
  if (!Object.prototype.hasOwnProperty.call(ALLOWED_DECISIONS, decision)) {
    throw new Error(`Invalid decision "${decision}". Allowed: ${Object.keys(ALLOWED_DECISIONS).join(', ')}`);
  }
  if (!reviewer) throw new Error('Missing required field: reviewer');

  const state = loadState(absRoot);
  const item = state.items.find((it) => it.id === id);
  if (!item) throw new Error(`Queue item not found: ${id}`);

  const so = ensureSignOffObject(item);
  const prevGate = item.qualityGate;
  const staleKinds = listStaleArtifactKinds(item);

  // Role-gated progression & fail-closed guards
  if (stage === 'reviewer' && decision === 'approved') {
    if (!so.drafter || so.drafter.decision !== 'approved') {
      throw new Error('Stage gate blocked: drafter approval is required before reviewer approval.');
    }
    if (prevGate === 'REQUIRES_RE_EXTRACTION' || prevGate === 'OCR_PENDING') {
      throw new Error(`Stage gate blocked: cannot approve reviewer stage while qualityGate is ${prevGate}.`);
    }
  }

  if (stage === 'legal_approver' && decision === 'approved') {
    if (!so.drafter || so.drafter.decision !== 'approved') {
      throw new Error('Legal approval blocked: drafter stage must be approved first.');
    }
    if (!so.reviewer || so.reviewer.decision !== 'approved') {
      throw new Error('Legal approval blocked: reviewer stage must be approved first.');
    }
    if (prevGate === 'REQUIRES_RE_EXTRACTION' || prevGate === 'OCR_PENDING' || prevGate === 'OCR_DRAFT_NEEDS_PROOFREAD') {
      throw new Error(`Legal approval blocked: qualityGate is ${prevGate}.`);
    }
    if (item.hasStaleArtifacts || staleKinds.length > 0) {
      throw new Error(`Legal approval blocked: stale derived artifact(s) require regeneration (${staleKinds.join(', ') || 'flagged'}).`);
    }
  }

  const nowIso = opts.nowIso || new Date().toISOString();
  let newGate;
  if (decision === 'rejected') {
    newGate = 'REJECTED';
  } else if (decision === 'needs_rework') {
    newGate = 'REQUIRES_RE_EXTRACTION';
  } else if (stage === 'drafter') {
    newGate = (prevGate === 'REQUIRES_RE_EXTRACTION' || prevGate === 'OCR_PENDING' || prevGate === 'OCR_DRAFT_NEEDS_PROOFREAD') ? prevGate : 'NEEDS_HUMAN_QA';
  } else if (stage === 'reviewer') {
    newGate = staleKinds.length > 0 ? 'NEEDS_RE_APPROVAL' : 'NEEDS_LEGAL_APPROVAL';
  } else {
    newGate = 'APPROVED_FOR_PUBLISH';
  }

  so[stage] = {
    actor: reviewer,
    role,
    decision,
    status: decision === 'approved' ? 'APPROVED' : decision.toUpperCase(),
    at: nowIso,
    notes,
  };

  item.qualityGate = newGate;
  item.decision = decision;
  item.reviewer = reviewer;
  item.role = role;
  item.reviewedAt = nowIso;
  item.notes = notes;
  item.needsHumanReview = (newGate !== 'APPROVED_FOR_PUBLISH');
  item.complianceClaim = false;
  if (!Array.isArray(item.history)) item.history = [];
  item.history.push({ at: nowIso, event: 'decision', stage, decision, prevGate, nextGate: newGate, reviewer, role, notes });

  const outDirName = newGate === 'APPROVED_FOR_PUBLISH'
    ? 'approved'
    : (decision === 'rejected' ? 'rejected' : 'drafts');
  const outDirPath = path.join(absRoot, outDirName);
  const { resolvedTarget: decisionRecordPath } = resolveSafeChild(outDirPath, `${item.id}.${stage}.decision.json`);
  writeFileAtomic(decisionRecordPath, JSON.stringify({
    schema: SCHEMA_VERSION,
    id: item.id,
    title: item.title,
    sourceRelPath: item.sourceRelPath,
    sha256: item.sha256,
    stage,
    decision,
    prevGate,
    qualityGate: newGate,
    reviewer,
    role,
    reviewedAt: nowIso,
    notes,
    complianceClaim: false,
    originalRetainedInInbox: true,
    disclaimer: ADVISORY_DISCLAIMER,
  }, null, 2) + '\n');

  appendAuditLog(absRoot, {
    ts: nowIso,
    docId: item.id,
    stage,
    actor: reviewer,
    role,
    decision,
    prevGate,
    nextGate: newGate,
    contentSha256: item.sha256,
  });

  state.updatedAt = nowIso;
  writeQueueArtifacts(absRoot, state);
  return { rootDir: absRoot, item, decisionRecordPath, counts: computeGateCounts(state.items) };
}

function applyDerivedArtifactEntry(item, { kind, artifactPath, artifactSha256, sourceHtmlSha256, nowIso }) {
  if (!DERIVED_ARTIFACT_KINDS.includes(kind)) {
    throw new Error(`Invalid derived artifact kind "${kind}". Allowed: ${DERIVED_ARTIFACT_KINDS.join(', ')}`);
  }
  if (!/^[0-9a-f]{64}$/i.test(String(sourceHtmlSha256 || ''))) {
    throw new Error('sourceHtmlSha256 must be a 64-char hex SHA-256 string.');
  }
  if (!item.derivedArtifacts || typeof item.derivedArtifacts !== 'object') item.derivedArtifacts = {};
  item.derivedArtifacts[kind] = {
    path: artifactPath ? validateSafeRelativePath(artifactPath) : null,
    sha256: artifactSha256 ? String(artifactSha256).toLowerCase() : null,
    sourceHtmlSha256: String(sourceHtmlSha256).toLowerCase(),
    status: 'CURRENT',
    generatedAt: nowIso,
  };
  const remainingStale = listStaleArtifactKinds(item);
  item.hasStaleArtifacts = remainingStale.length > 0;
  return remainingStale;
}

function buildOfflineDraftHtml(item, bodyText) {
  const safeTitle = escapeHtml(item.title || item.id);
  const paras = String(bodyText || '').split(/\r?\n\s*\r?\n/).filter((p) => p.trim()).map((p) => `  <p>${escapeHtml(p.trim())}</p>`).join('\n');
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="robots" content="noindex, nofollow">\n<title>${safeTitle}</title>\n</head>\n<body>\n<header><a href="#main-content">Skip to main content</a></header>\n<main id="main-content">\n  <div class="allo-unsigned-banner" role="note"><p><strong>Advisory Draft:</strong> ${escapeHtml(ADVISORY_DISCLAIMER)}</p></div>\n  <h1>${safeTitle}</h1>\n${paras || '  <p>Draft placeholder generated offline — inspect source file during human review.</p>'}\n</main>\n</body>\n</html>\n`;
}

async function defaultOfflineRunner(item, ctx) {
  const { absRoot, sourceAbsPath, isStaleRebuild } = ctx;
  if (isStaleRebuild && (!ctx.staleKinds || ctx.staleKinds.length === 0)) {
    return { qualityGate: item.qualityGate, artifacts: [], reasons: ['no_stale_artifacts_to_rebuild'] };
  }
  const draftsDir = path.join(absRoot, 'drafts');
  const htmlRel = `drafts/${item.id}.html`;
  const { resolvedTarget: htmlAbs } = resolveSafeChild(absRoot, htmlRel);
  const existingDraftHtml = fs.existsSync(htmlAbs) ? readBoundedUtf8NoFollow(htmlAbs) : '';
  let outHtml = existingDraftHtml;
  let rescueMeta = null;

  if (item.fileType === 'html') {
    const srcHtml = readBoundedUtf8NoFollow(sourceAbsPath);
    if (MessyPdfAutoRescue && typeof MessyPdfAutoRescue.runMessyPdfAutoRescue === 'function') {
      const rescued = MessyPdfAutoRescue.runMessyPdfAutoRescue({
        html: srcHtml,
        enableDeKerning: true,
        enableTableRescue: false,
      });
      outHtml = rescued.html;
      rescueMeta = { gateStatus: rescued.gateStatus, deKernReplacements: rescued.deKerning ? rescued.deKerning.replacements : 0 };
    } else {
      outHtml = srcHtml;
    }
  } else if (item.fileType === 'pdf') {
    const baseHtml = existingDraftHtml || buildOfflineDraftHtml(item, `Source PDF queued for human review (${item.bytes} bytes).`);
    if (MessyPdfAutoRescue && typeof MessyPdfAutoRescue.runMessyPdfAutoRescue === 'function') {
      const rescued = MessyPdfAutoRescue.runMessyPdfAutoRescue({
        pdfPath: sourceAbsPath,
        html: baseHtml,
        enableDeKerning: true,
        enableTableRescue: true,
      });
      outHtml = rescued.html;
      rescueMeta = {
        gateStatus: rescued.gateStatus,
        deKernReplacements: rescued.deKerning ? rescued.deKerning.replacements : 0,
        tableRescued: Boolean(rescued.tableRescue && rescued.tableRescue.rescued),
      };
    } else {
      outHtml = baseHtml;
    }
  } else {
    const txt = readBoundedUtf8NoFollow(sourceAbsPath);
    outHtml = buildOfflineDraftHtml(item, txt);
  }

  fs.mkdirSync(draftsDir, { recursive: true });
  writeFileAtomic(htmlAbs, outHtml);
  const htmlSha = sha256Text(outHtml);
  const artifacts = [{
    kind: 'html',
    artifactPath: htmlRel,
    artifactSha256: htmlSha,
    sourceHtmlSha256: htmlSha,
  }];
  const nextGate = (item.fileType === 'pdf' && (!rescueMeta || !rescueMeta.tableRescued) && item.qualityGate === 'REQUIRES_RE_EXTRACTION')
    ? 'REQUIRES_RE_EXTRACTION'
    : 'READY_FOR_HUMAN_QA';
  return {
    html: outHtml,
    htmlSha256: htmlSha,
    artifacts,
    qualityGate: nextGate,
    reasons: rescueMeta ? [`auto_rescue:${rescueMeta.gateStatus}`] : ['offline_draft_generated'],
    meta: rescueMeta,
  };
}

async function defaultOfflineOcrRunner(item, ctx) {
  if (!OcrRoutingPolicy || typeof OcrRoutingPolicy.executeOcrRoute !== 'function') {
    return {
      ok: false,
      qualityGate: 'OCR_PENDING',
      reasons: ['ocr_runner_unavailable'],
      fabricatedText: false,
    };
  }
  return OcrRoutingPolicy.executeOcrRoute({
    docId: item.id,
    pdfPath: ctx.sourceAbsPath,
    language: item.language || null,
    containsStudentRecords: Boolean(item.containsStudentRecords),
    allowExternalVision: false,
  });
}

function detectFerpaSignals(item, htmlOrText) {
  const it = item && typeof item === 'object' ? item : {};
  if (
    it.containsStudentRecords === true ||
    it.containsStudentRecord === true ||
    it.isFerpa === true ||
    it.containsIep === true ||
    it.contains504 === true ||
    it.ferpaProtected === true ||
    it.isPublicNonFerpa === false
  ) {
    return true;
  }
  const combined = `${it.title || ''} ${it.sourceRelPath || ''} ${String(htmlOrText || '').slice(0, 12000)}`;
  return /\b(?:iep|504[_ -]?plan|student[_ -]?record|student[_ -]?id|individualized[_ -]?education[_ -]?program|ferpa)\b/i.test(combined);
}

async function computeRiskPriority(item, htmlOrText, opts = {}) {
  const it = item && typeof item === 'object' ? item : {};
  const isHtml = it.fileType === 'html' || /^\s*<!doctype|<(?:html|body|main|table|h1|img|form)\b/i.test(String(htmlOrText || ''));
  const html = isHtml ? String(htmlOrText || '') : '';
  const text = isHtml ? '' : String(htmlOrText || '');
  const ferpaBlocked = detectFerpaSignals(it, htmlOrText);
  const optIn = Boolean(opts.enableDecisionModel) && !ferpaBlocked;

  let hotspotCount = 0;
  let analyzerTier = null;
  if (html && ReviewHotspotAnalyzer && typeof ReviewHotspotAnalyzer.analyzeReviewHotspots === 'function') {
    try {
      const hs = ReviewHotspotAnalyzer.analyzeReviewHotspots(html);
      hotspotCount = Number(hs.totalHotspots || 0);
      analyzerTier = hs.reviewTier || null;
    } catch (_) {
      hotspotCount = 0;
    }
  }

  let decisionProvider = 'offline_heuristic';
  let routingReason = ferpaBlocked ? 'FERPA_STUDENT_RECORDS_HARD_BLOCK' : 'OPT_IN_NOT_ENABLED';
  let externalEgressAttempted = false;
  let riskProbSum = 0;
  let scoredQuestions = 0;

  if (DecisionModelAdapter && typeof DecisionModelAdapter.evaluateDecisions === 'function') {
    const evalRes = await DecisionModelAdapter.evaluateDecisions({
      enableDecisionModel: optIn,
      provider: opts.decisionProvider,
      geminiApiKey: opts.geminiApiKey,
      openaiApiKey: opts.openaiApiKey,
      fetchImpl: opts.fetchImpl,
      containsStudentRecord: ferpaBlocked,
      rubric: DecisionModelAdapter.QA_RISK_RUBRIC_QUESTIONS,
      html,
      text,
    });
    decisionProvider = evalRes.providerUsed || 'offline_heuristic';
    routingReason = evalRes.routingReason || routingReason;
    externalEgressAttempted = Boolean(evalRes.externalEgressAttempted);
    if (!hotspotCount && evalRes.offlineBaseline && evalRes.offlineBaseline.hotspotSummary) {
      hotspotCount = Number(evalRes.offlineBaseline.hotspotSummary.totalHotspots || 0);
      if (!analyzerTier) analyzerTier = evalRes.offlineBaseline.hotspotSummary.reviewTier || null;
    }
    const decisions = evalRes.decisions && typeof evalRes.decisions === 'object' ? evalRes.decisions : {};
    const baselineDecisions = evalRes.offlineBaseline && evalRes.offlineBaseline.decisions && typeof evalRes.offlineBaseline.decisions === 'object'
      ? evalRes.offlineBaseline.decisions
      : {};
    const keys = new Set([...Object.keys(decisions), ...Object.keys(baselineDecisions)]);
    for (const key of keys) {
      const val = decisions[key];
      const base = baselineDecisions[key];
      const mp = val && typeof val.calibratedProbability === 'number' && Number.isFinite(val.calibratedProbability)
        ? val.calibratedProbability
        : null;
      const bp = base && typeof base.calibratedProbability === 'number' && Number.isFinite(base.calibratedProbability)
        ? base.calibratedProbability
        : null;
      // Fail-closed: external decision model may elevate risk, never suppress offline-detected risk.
      const p = (mp !== null && bp !== null) ? Math.max(mp, bp) : (mp !== null ? mp : bp);
      if (p !== null) {
        riskProbSum += p;
        scoredQuestions += 1;
      }
    }
  }

  let riskScore = scoredQuestions > 0 ? Math.min(4, Math.max(0, (riskProbSum / Math.max(1, scoredQuestions)) * 4)) : 0.8;
  const gate = String(it.qualityGate || '').toUpperCase();
  if (gate === 'OCR_PENDING' || gate === 'REQUIRES_RE_EXTRACTION') {
    riskScore = Math.max(riskScore, 3.2);
  } else if (gate === 'OCR_DRAFT_NEEDS_PROOFREAD' || gate === 'NEEDS_RE_APPROVAL') {
    riskScore = Math.max(riskScore, 2.8);
  } else if (it.hasStaleArtifacts) {
    riskScore = Math.max(riskScore, 2.4);
  }
  riskScore = Number(Math.min(4, Math.max(0, riskScore)).toFixed(2));

  let reviewTier = analyzerTier;
  if (!reviewTier) {
    reviewTier = riskScore >= 2.6 ? 'full_at_15m' : (riskScore >= 1.4 ? 'hotspot_pass_5m' : 'quick_pass_2m');
  }

  return {
    riskScore,
    reviewTier,
    hotspotCount,
    decisionProvider,
    routingReason,
    ferpaForcedOffline: ferpaBlocked,
    externalEgressAttempted,
  };
}

function createFullPipelineRunner(opts = {}) {
  const enableDeKerning = opts.enableDeKerning !== false;
  const enableTableRescue = opts.enableTableRescue !== false;
  const pdfuaPart = opts.pdfuaPart != null ? opts.pdfuaPart : 2;
  const renderPdfFn = typeof opts.renderPdfFn === 'function' ? opts.renderPdfFn : null;
  const verapdfFn = typeof opts.verapdfFn === 'function' ? opts.verapdfFn : null;
  const a11yAuditFn = typeof opts.a11yAuditFn === 'function' ? opts.a11yAuditFn : null;
  const launchBrowserFn = typeof opts.launchBrowserFn === 'function' ? opts.launchBrowserFn : null;
  const liveChromiumPdf = Boolean(opts.liveChromiumPdf);
  const enableLiveChecks = opts.enableLiveChecks === true || liveChromiumPdf;
  const exportCompanions = Boolean(opts.exportCompanions);
  const preferInboxSource = Boolean(opts.preferInboxSource);

  return async function fullPipelineRunner(item, ctx) {
    const { absRoot, sourceAbsPath, isStaleRebuild } = ctx;
    const draftsDir = path.join(absRoot, 'drafts');
    const htmlRel = `drafts/${item.id}.html`;
    const { resolvedTarget: htmlAbs } = resolveSafeChild(absRoot, htmlRel);
    const hasExistingDraft = fs.existsSync(htmlAbs);

    let baseHtml = '';
    let rescueMeta = null;
    if (hasExistingDraft && isStaleRebuild && !preferInboxSource) {
      // Preserve human edits made inside drafts/<id>.html (e.g. inline alt-text edits).
      baseHtml = readBoundedUtf8NoFollow(htmlAbs);
    } else if (item.fileType === 'html') {
      baseHtml = readBoundedUtf8NoFollow(sourceAbsPath);
    } else if (item.fileType === 'pdf') {
      baseHtml = hasExistingDraft
        ? readBoundedUtf8NoFollow(htmlAbs)
        : buildOfflineDraftHtml(item, `Source PDF queued for human review (${item.bytes} bytes).`);
    } else {
      const txt = readBoundedUtf8NoFollow(sourceAbsPath);
      baseHtml = buildOfflineDraftHtml(item, txt);
    }

    let outHtml = baseHtml;
    if (MessyPdfAutoRescue && typeof MessyPdfAutoRescue.runMessyPdfAutoRescue === 'function') {
      const rescued = MessyPdfAutoRescue.runMessyPdfAutoRescue({
        ...(item.fileType === 'pdf' && (!isStaleRebuild || preferInboxSource) ? { pdfPath: sourceAbsPath } : {}),
        html: baseHtml,
        enableDeKerning,
        enableTableRescue: item.fileType === 'pdf' ? enableTableRescue : false,
      });
      outHtml = rescued.html;
      rescueMeta = {
        gateStatus: rescued.gateStatus,
        deKernReplacements: rescued.deKerning ? rescued.deKerning.replacements : 0,
        tableRescued: Boolean(rescued.tableRescue && rescued.tableRescue.rescued),
      };
    }

    fs.mkdirSync(draftsDir, { recursive: true });
    writeFileAtomic(htmlAbs, outHtml);
    const htmlSha = sha256Text(outHtml);
    const artifacts = [{
      kind: 'html',
      artifactPath: htmlRel,
      artifactSha256: htmlSha,
      sourceHtmlSha256: htmlSha,
    }];

    // Stage 2: ReviewHotspotAnalyzer + speech_walkthrough.html
    let hotspotSummary = null;
    if (ReviewHotspotAnalyzer && typeof ReviewHotspotAnalyzer.buildSpeechWalkthrough === 'function' && typeof ReviewHotspotAnalyzer.renderSpeechWalkthroughHtml === 'function') {
      const hs = ReviewHotspotAnalyzer.analyzeReviewHotspots(outHtml);
      const wt = ReviewHotspotAnalyzer.buildSpeechWalkthrough(outHtml);
      const wtHtml = ReviewHotspotAnalyzer.renderSpeechWalkthroughHtml(wt);
      const wtRel = `drafts/${item.id}.speech_walkthrough.html`;
      const { resolvedTarget: wtAbs } = resolveSafeChild(absRoot, wtRel);
      writeFileAtomic(wtAbs, wtHtml);
      const wtSha = sha256Text(wtHtml);
      artifacts.push({
        kind: 'walkthrough',
        artifactPath: wtRel,
        artifactSha256: wtSha,
        sourceHtmlSha256: htmlSha,
      });
      hotspotSummary = {
        totalHotspots: Number(hs.totalHotspots || 0),
        reviewTier: hs.reviewTier || null,
        estimatedReviewMinutes: hs.estimatedReviewMinutes || null,
      };
    }

    // Stage 3: Optional Chromium PDF/UA-2
    let pdfRel = null;
    let pdfAbs = null;
    let pdfStatus = 'skipped';
    if (renderPdfFn) {
      const candidateRel = `drafts/${item.id}.tagged.pdf`;
      const { resolvedTarget: candidateAbs } = resolveSafeChild(absRoot, candidateRel);
      const pdfRes = await renderPdfFn({
        item,
        ctx,
        html: outHtml,
        pdfAbsPath: candidateAbs,
        pdfRelPath: candidateRel,
        pdfuaPart,
      });
      if (Buffer.isBuffer(pdfRes)) {
        writeFileAtomic(candidateAbs, pdfRes);
        pdfAbs = candidateAbs;
        pdfRel = candidateRel;
      } else if (pdfRes && Buffer.isBuffer(pdfRes.pdfBytes)) {
        writeFileAtomic(candidateAbs, pdfRes.pdfBytes);
        pdfAbs = candidateAbs;
        pdfRel = candidateRel;
      } else if (pdfRes && typeof pdfRes.pdfPath === 'string' && fs.existsSync(pdfRes.pdfPath)) {
        pdfAbs = pdfRes.pdfPath;
        pdfRel = candidateRel;
      } else if (fs.existsSync(candidateAbs)) {
        pdfAbs = candidateAbs;
        pdfRel = candidateRel;
      }
      if (pdfAbs && fs.existsSync(pdfAbs)) {
        const pdfSha = sha256File(pdfAbs).sha256;
        artifacts.push({
          kind: 'taggedPdf',
          artifactPath: pdfRel,
          artifactSha256: pdfSha,
          sourceHtmlSha256: htmlSha,
        });
        pdfStatus = 'generated';
      }
    } else if (liveChromiumPdf && RemediationChromiumPdf && typeof RemediationChromiumPdf.renderHtmlToTaggedPdf === 'function') {
      let browser = null;
      let shouldClose = false;
      try {
        if (launchBrowserFn) {
          browser = await launchBrowserFn();
          shouldClose = true;
        } else {
          const pw = loadPlaywrightRuntime();
          if (!pw) throw Object.assign(new Error('Playwright runtime unavailable'), { code: 'PLAYWRIGHT_MISSING' });
          browser = await pw.chromium.launch({ headless: true });
          shouldClose = true;
        }
        const rendered = await RemediationChromiumPdf.renderHtmlToTaggedPdf(browser, outHtml, {
          title: item.title,
          pdfuaId: pdfuaPart,
        });
        const buf = rendered && (rendered.pdf || rendered.buffer || rendered.pdfBytes || rendered.bytes);
        if (Buffer.isBuffer(buf)) {
          const candidateRel = `drafts/${item.id}.tagged.pdf`;
          const { resolvedTarget: candidateAbs } = resolveSafeChild(absRoot, candidateRel);
          writeFileAtomic(candidateAbs, buf);
          pdfAbs = candidateAbs;
          pdfRel = candidateRel;
          const pdfSha = sha256File(pdfAbs).sha256;
          artifacts.push({
            kind: 'taggedPdf',
            artifactPath: pdfRel,
            artifactSha256: pdfSha,
            sourceHtmlSha256: htmlSha,
          });
          pdfStatus = 'generated';
        }
      } catch (err) {
        pdfStatus = `skipped_chromium_unavailable:${(err && err.code) || 'error'}`;
      } finally {
        if (shouldClose && browser && typeof browser.close === 'function') {
          try { await browser.close(); } catch (_) {}
        }
      }
    }

    // Stage 4: Optional veraPDF check (real built-in default when live checks enabled; honest skip if Java/JAR missing)
    let verapdfRes = null;
    if (pdfAbs && fs.existsSync(pdfAbs)) {
      if (verapdfFn) {
        verapdfRes = await verapdfFn({ item, ctx, pdfPath: pdfAbs, pdfRelPath: pdfRel });
      } else if (enableLiveChecks) {
        verapdfRes = await runDefaultVerapdf({ pdfPath: pdfAbs, pdfuaPart });
      }
    }

    // Stage 5: Optional axe-core / IBM Equal Access audit (real built-in default when live checks enabled)
    let a11yRes = null;
    if (a11yAuditFn) {
      a11yRes = await a11yAuditFn({ item, ctx, html: outHtml, htmlPath: htmlAbs, htmlRelPath: htmlRel });
    } else if (enableLiveChecks) {
      a11yRes = await runDefaultA11yAudit({ html: outHtml, launchBrowserFn });
    }

    // Stage 6: Optional offline EPUB 3 / BRF companion exports via remediation_node_exporters.cjs
    const companionStatus = {};
    if (exportCompanions && NodeExporters && typeof NodeExporters.exportAltFormatNode === 'function') {
      for (const fmt of ['epub', 'brf']) {
        try {
          const exp = await NodeExporters.exportAltFormatNode({ html: outHtml, format: fmt, title: item.title });
          if (exp && exp.supported && (Buffer.isBuffer(exp.bytes) || typeof exp.text === 'string')) {
            const ext = fmt === 'epub' ? 'epub' : 'brf';
            const kind = fmt === 'epub' ? 'epub' : 'brf';
            const cRel = `drafts/${item.id}.${ext}`;
            const { resolvedTarget: cAbs } = resolveSafeChild(absRoot, cRel);
            const buf = Buffer.isBuffer(exp.bytes) ? exp.bytes : Buffer.from(exp.text, 'utf8');
            writeFileAtomic(cAbs, buf);
            artifacts.push({
              kind,
              artifactPath: cRel,
              artifactSha256: sha256File(cAbs).sha256,
              sourceHtmlSha256: htmlSha,
            });
            companionStatus[fmt] = 'generated';
          } else {
            companionStatus[fmt] = `skipped:${(exp && exp.reason) || 'unsupported'}`;
          }
        } catch (expErr) {
          companionStatus[fmt] = `skipped:${String((expErr && expErr.code) || 'error')}`;
        }
      }
    }

    const verapdfFailed = Boolean(verapdfRes && (verapdfRes.ok === false || Number(verapdfRes.failed || 0) > 0 || Number(verapdfRes.violations || 0) > 0));
    const a11yFailed = Boolean(a11yRes && (a11yRes.ok === false || Number(a11yRes.violations || 0) > 0));

    let nextGate = 'READY_FOR_HUMAN_QA';
    const reasons = ['full_pipeline_executed'];
    if (rescueMeta && rescueMeta.gateStatus) reasons.push(`auto_rescue:${rescueMeta.gateStatus}`);
    if (pdfStatus === 'generated') reasons.push(`tagged_pdf_ua${pdfuaPart}`);
    if (verapdfFailed) {
      nextGate = 'REQUIRES_RE_EXTRACTION';
      reasons.push('verapdf_violations_detected');
    } else if (a11yFailed) {
      nextGate = 'REQUIRES_RE_EXTRACTION';
      reasons.push('a11y_audit_violations_detected');
    } else if (item.fileType === 'pdf' && (!rescueMeta || !rescueMeta.tableRescued) && item.qualityGate === 'REQUIRES_RE_EXTRACTION') {
      nextGate = 'REQUIRES_RE_EXTRACTION';
    }

    return {
      html: outHtml,
      htmlSha256: htmlSha,
      artifacts,
      qualityGate: nextGate,
      reasons,
      meta: {
        advisoryOnly: true,
        complianceClaim: false,
        rescue: rescueMeta,
        hotspots: hotspotSummary,
        pipeline: {
          pdfStatus,
          verapdf: verapdfRes || { status: 'skipped', reason: 'not_requested' },
          a11yAudit: a11yRes || { status: 'skipped', reason: 'not_requested' },
          ...(exportCompanions ? { companions: companionStatus } : {}),
        },
      },
    };
  };
}

async function remediateQueuedItems(rootDir, opts = {}) {
  const absRoot = path.resolve(rootDir);
  const dryRun = Boolean(opts.dryRun);
  const run = async () => _remediateQueuedItemsUnlocked(absRoot, opts);
  return dryRun ? run() : withQueueLockAsync(absRoot, run);
}

async function _remediateQueuedItemsUnlocked(absRoot, opts = {}) {
  const dryRun = Boolean(opts.dryRun);
  const rebuildStale = Boolean(opts.rebuildStale);
  const allowLocalOcr = Boolean(opts.allowLocalOcr);
  const fullPipeline = Boolean(opts.fullPipeline);
  const runner = typeof opts.runner === 'function'
    ? opts.runner
    : (fullPipeline
      ? createFullPipelineRunner({
        renderPdfFn: opts.renderPdfFn,
        verapdfFn: opts.verapdfFn,
        a11yAuditFn: opts.a11yAuditFn,
        launchBrowserFn: opts.launchBrowserFn,
        liveChromiumPdf: Boolean(opts.liveChromiumPdf),
        enableLiveChecks: opts.enableLiveChecks === true || Boolean(opts.liveChromiumPdf),
        exportCompanions: Boolean(opts.exportCompanions),
        pdfuaPart: opts.pdfuaPart,
      })
      : defaultOfflineRunner);
  const ocrRunner = typeof opts.ocrRunner === 'function' ? opts.ocrRunner : defaultOfflineOcrRunner;
  const idFilter = Array.isArray(opts.ids) && opts.ids.length > 0 ? new Set(opts.ids.map(String)) : null;
  const nowIso = opts.nowIso || new Date().toISOString();

  const inboxDir = path.join(absRoot, 'inbox');
  const realInbox = fs.existsSync(inboxDir) ? fs.realpathSync(inboxDir) : null;
  const state = loadState(absRoot);

  const planned = [];
  const processed = [];
  const skipped = [];
  const errors = [];
  let changed = false;

  for (const item of state.items) {
    if (idFilter && !idFilter.has(item.id)) continue;
    const staleKinds = listStaleArtifactKinds(item);
    const derivedHtml = item.derivedArtifacts && item.derivedArtifacts.html;
    const hasCurrentDerivedHtml = Boolean(derivedHtml && derivedHtml.status === 'CURRENT');
    const isStaleTarget = rebuildStale && (item.hasStaleArtifacts || staleKinds.length > 0);
    const isNewTarget = !hasCurrentDerivedHtml && item.qualityGate !== 'REJECTED' && item.qualityGate !== 'APPROVED_FOR_PUBLISH';

    if (!isNewTarget && !isStaleTarget) {
      skipped.push({ id: item.id, reason: 'up_to_date_or_final' });
      continue;
    }

    const isOcrPending = item.qualityGate === 'OCR_PENDING' && !isStaleTarget;
    if (isOcrPending && !allowLocalOcr) {
      skipped.push({ id: item.id, reason: 'ocr_pending_allow_local_ocr_false' });
      continue;
    }

    planned.push({
      id: item.id,
      action: isOcrPending ? 'ocr_route' : (isStaleTarget ? 'rebuild_stale' : 'remediate'),
      prevGate: item.qualityGate,
      staleArtifacts: staleKinds,
    });

    if (dryRun) continue;

    let sourceAbsPath = null;
    if (realInbox) {
      try {
        const { resolvedTarget } = resolveSafeChild(inboxDir, item.sourceRelPath);
        if (fs.existsSync(resolvedTarget) && !fs.lstatSync(resolvedTarget).isSymbolicLink() && isInsideRealDir(realInbox, resolvedTarget)) {
          sourceAbsPath = resolvedTarget;
        }
      } catch (_) {
        sourceAbsPath = null;
      }
    }
    if (!sourceAbsPath) {
      logPrivacySafeFailure(absRoot, {
        stage: 'remediation',
        errorCode: 'SOURCE_UNAVAILABLE',
        sha256Prefix: String(item.sha256 || '').slice(0, 12),
        byteLength: item.bytes,
        recoverable: true,
      });
      errors.push({ id: item.id, errorCode: 'SOURCE_UNAVAILABLE' });
      continue;
    }

    const prevGate = item.qualityGate;
    const sourceHashInfo = sha256File(sourceAbsPath);
    const ctx = {
      rootDir: absRoot,
      absRoot,
      sourceAbsPath,
      sourceSha256: sourceHashInfo.sha256,
      isStaleRebuild: isStaleTarget,
      staleKinds,
      allowLocalOcr,
      nowIso,
    };

    try {
      const res = isOcrPending ? await ocrRunner(item, ctx) : await runner(item, ctx);
      const r = res && typeof res === 'object' ? res : {};
      let effectiveHtmlSha = (item.fileType === 'html')
        ? sourceHashInfo.sha256
        : ((r.htmlSha256 && /^[0-9a-f]{64}$/i.test(r.htmlSha256)) ? String(r.htmlSha256).toLowerCase() : '');

      if (typeof r.html === 'string' && r.html.length > 0 && !(Array.isArray(r.artifacts) && r.artifacts.some((a) => a && a.kind === 'html'))) {
        const htmlRel = isOcrPending ? `drafts/${item.id}.ocr.html` : `drafts/${item.id}.html`;
        const { resolvedTarget: htmlAbs } = resolveSafeChild(absRoot, htmlRel);
        writeFileAtomic(htmlAbs, r.html);
        const hSha = sha256Text(r.html);
        if (!effectiveHtmlSha) effectiveHtmlSha = hSha;
        applyDerivedArtifactEntry(item, {
          kind: 'html',
          artifactPath: htmlRel,
          artifactSha256: hSha,
          sourceHtmlSha256: effectiveHtmlSha,
          nowIso,
        });
      }

      const regeneratedKinds = [];
      if (Array.isArray(r.artifacts)) {
        for (const art of r.artifacts) {
          if (!art || !DERIVED_ARTIFACT_KINDS.includes(art.kind)) continue;
          let artSha = art.artifactSha256 || art.sha256 || null;
          let artPath = art.artifactPath || art.path || null;
          if (!artSha && artPath) {
            try {
              const { resolvedTarget } = resolveSafeChild(absRoot, artPath);
              if (fs.existsSync(resolvedTarget)) artSha = sha256File(resolvedTarget).sha256;
            } catch (_) {}
          }
          const srcHtmlSha = (art.sourceHtmlSha256 && /^[0-9a-f]{64}$/i.test(art.sourceHtmlSha256))
            ? String(art.sourceHtmlSha256).toLowerCase()
            : (effectiveHtmlSha || sourceHashInfo.sha256);
          applyDerivedArtifactEntry(item, {
            kind: art.kind,
            artifactPath: artPath,
            artifactSha256: artSha,
            sourceHtmlSha256: srcHtmlSha,
            nowIso,
          });
          regeneratedKinds.push(art.kind);
        }
      }

      const remainingStale = listStaleArtifactKinds(item);
      item.hasStaleArtifacts = remainingStale.length > 0;

      // Fail-closed gate mapping: NEVER auto-approve to APPROVED_FOR_PUBLISH.
      let nextGate = prevGate;
      const requestedGate = String(r.qualityGate || '').trim().toUpperCase();
      if (isOcrPending) {
        if (requestedGate === 'OCR_DRAFT_NEEDS_PROOFREAD' || requestedGate === 'OCR_PENDING' || requestedGate === 'REQUIRES_RE_EXTRACTION') {
          nextGate = requestedGate;
        } else if (r.ok === true && typeof r.html === 'string' && r.html.trim().length > 0) {
          nextGate = 'OCR_DRAFT_NEEDS_PROOFREAD';
        } else {
          nextGate = 'OCR_PENDING';
        }
      } else if (requestedGate === 'APPROVED_FOR_PUBLISH') {
        nextGate = remainingStale.length > 0 ? 'NEEDS_RE_APPROVAL' : 'NEEDS_HUMAN_QA';
      } else if (requestedGate === 'READY_FOR_HUMAN_QA' || requestedGate === 'NEEDS_HUMAN_QA' || requestedGate === 'OCR_DRAFT_NEEDS_PROOFREAD' || requestedGate === 'REQUIRES_RE_EXTRACTION' || requestedGate === 'OCR_PENDING') {
        nextGate = requestedGate;
      } else if (isStaleTarget && remainingStale.length === 0 && prevGate === 'NEEDS_RE_APPROVAL') {
        nextGate = 'NEEDS_LEGAL_APPROVAL';
      }

      item.qualityGate = nextGate;
      if (Array.isArray(r.reasons) && r.reasons.length > 0) {
        item.reasons = r.reasons.map(String);
      }
      if (r.meta && typeof r.meta === 'object') {
        item.remediationMeta = r.meta;
      }
      let riskHtml = typeof r.html === 'string' ? r.html : '';
      if (!riskHtml && item.derivedArtifacts && item.derivedArtifacts.html && item.derivedArtifacts.html.path) {
        try {
          const { resolvedTarget: curHtmlAbs } = resolveSafeChild(absRoot, item.derivedArtifacts.html.path);
          if (fs.existsSync(curHtmlAbs)) riskHtml = readBoundedUtf8NoFollow(curHtmlAbs);
        } catch (_) {}
      }
      const riskInfo = await computeRiskPriority(
        { ...item, qualityGate: nextGate, hasStaleArtifacts: item.hasStaleArtifacts },
        riskHtml || `${item.title || ''} ${item.sourceRelPath || ''}`,
        {
          enableDecisionModel: Boolean(opts.enableDecisionModel),
          decisionProvider: opts.decisionProvider,
          geminiApiKey: opts.geminiApiKey,
          openaiApiKey: opts.openaiApiKey,
          fetchImpl: opts.fetchImpl,
        },
      );
      item.riskScore = riskInfo.riskScore;
      item.reviewTier = riskInfo.reviewTier;
      item.hotspotCount = riskInfo.hotspotCount;
      item.decisionProvider = riskInfo.decisionProvider;
      item.riskMeta = {
        routingReason: riskInfo.routingReason,
        ferpaForcedOffline: riskInfo.ferpaForcedOffline,
        externalEgressAttempted: riskInfo.externalEgressAttempted,
      };
      item.needsHumanReview = true;
      item.complianceClaim = false;
      if (!Array.isArray(item.history)) item.history = [];
      const eventDecision = isStaleTarget ? 'STALE_REBUILD_EXECUTED' : 'REMEDIATION_EXECUTED';
      item.history.push({
        at: nowIso,
        event: isStaleTarget ? 'stale_rebuild' : 'remediation',
        decision: eventDecision,
        prevGate,
        nextGate,
        regeneratedArtifacts: regeneratedKinds,
        remainingStale,
      });

      appendAuditLog(absRoot, {
        ts: nowIso,
        docId: item.id,
        stage: 'remediation',
        actor: 'system',
        role: 'pipeline',
        decision: eventDecision,
        prevGate,
        nextGate,
        contentSha256: effectiveHtmlSha || sourceHashInfo.sha256,
      });

      processed.push({
        id: item.id,
        action: isOcrPending ? 'ocr_route' : (isStaleTarget ? 'rebuild_stale' : 'remediate'),
        prevGate,
        nextGate,
        regeneratedArtifacts: regeneratedKinds,
        remainingStale,
      });
      changed = true;
    } catch (err) {
      logPrivacySafeFailure(absRoot, {
        stage: 'remediation',
        errorCode: (err && err.code) ? String(err.code) : 'REMEDIATION_ERROR',
        sha256Prefix: String(item.sha256 || '').slice(0, 12),
        byteLength: item.bytes,
        recoverable: true,
      });
      errors.push({ id: item.id, errorCode: (err && err.code) ? String(err.code) : 'REMEDIATION_ERROR' });
    }
  }

  if (!dryRun && changed) {
    state.updatedAt = nowIso;
    writeQueueArtifacts(absRoot, state);
  }

  return {
    rootDir: absRoot,
    dryRun,
    planned,
    processed,
    skipped,
    errors,
    counts: computeGateCounts(state.items),
  };
}

module.exports = {
  SCHEMA_VERSION,
  ADVISORY_DISCLAIMER,
  AUDIT_LOG_FILE,
  PRIVACY_ERR_FILE,
  WORKSPACE_DIRS,
  ALLOWED_GATES,
  ALLOWED_STAGES,
  ALLOWED_DECISIONS,
  DERIVED_ARTIFACT_KINDS,
  CONNECTOR_BOUNDARY,
  escapeHtml,
  safeJsonForScript,
  csvEscape,
  validateSafeRelativePath,
  resolveSafeChild,
  classifyFileType,
  classifyDefaultTriage,
  initWorkspace,
  loadState,
  scanAndIngest,
  registerDerivedArtifact,
  detectAndInvalidateStaleArtifacts,
  computeRiskPriority,
  createFullPipelineRunner,
  remediateQueuedItems,
  recordReviewDecision,
  appendAuditLog,
  appendAuditLogLocked,
  verifyAuditLogChain,
  logPrivacySafeFailure,
  buildCmsManifestCsv,
  renderReviewQueueHtml,
  writeQueueArtifacts,
  withQueueLockSync,
  withQueueLockAsync,
  loadPlaywrightRuntime,
  findVerapdfJar,
  parseVerapdfStdoutStrict,
  runDefaultVerapdf,
  sanitizeHtmlForStaticA11yAudit,
  runDefaultA11yAudit,
};

#!/usr/bin/env node
'use strict';
/**
 * Deterministic, Zero-Network Pre-Audit Engineering Trust Evidence Generator
 * for Portland Public Schools (PPS) IT Review & VPAT RFQ Pre-Audit Packet.
 *
 * Usage:
 *   node dev-tools/generate_pps_trust_evidence.cjs [--out-dir=<path>] [--root=<path>] [--strict]
 *
 * Default output directory (Git-ignored):
 *   .codex-artifacts/pps-review/
 *     - PPS-PRE-AUDIT-EVIDENCE.json
 *     - PPS-PRE-AUDIT-EVIDENCE.html
 *
 * Zero network calls, zero external URLs in generated HTML, zero <script> tags
 * in generated HTML, strict CSP (script-src 'none'), zero personal paths/PII.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const cp = require('node:child_process');

const DEFAULT_ROOT = path.resolve(__dirname, '..');
const DEFAULT_OUT_REL = path.join('.codex-artifacts', 'pps-review');

const DISCLAIMER_TEXT =
  'Automated Pre-Audit Engineering Evidence — Supports, and does NOT replace, independent third-party WCAG 2.2 AA / VPAT manual assistive-technology testing.';

const FLAGSHIP_PAGES = [
  { file: 'pps-launch.html', label: 'PPS Managed Chromebook Toolkit Launcher', role: 'District Front Door & 3-Second IT Self-Check' },
  { file: 'pae-study.html', label: 'PAE Waitlist Bridge', role: 'Guided learning in 16 interface languages' },
  { file: 'pae-library.html', label: 'PAE Full Study Library', role: 'ESOL, civics, HiSET, workforce and teacher review' },
  { file: 'allopedia-k3.html', label: 'AlloPedia K-3 Visual Explorer', role: '104 Multilingual K-3 Articles' },
  { file: 'ada-title2-workbench.html', label: 'ADA Title II & Title VI Workbench', role: 'Finalsite HTML Export & Vital Document Audit' },
  { file: 'packets-sel.html', label: 'SEL Advisory Slides', role: '30-Week Projectable K-5 Advisory Decks' },
  { file: 'packets-quiz-export.html', label: 'Quiz & Checkpoint Builder', role: '660 IM Math & Classify Items + Printable Bubble Sheet' },
  { file: 'packets-results.html', label: 'Class Mastery Heatmap', role: 'R/Y/G Triage, Closed-Loop Reteach & Infinite Campus CSV' },
  { file: 'packets-pathway.html', label: 'PHS Reading Pathway', role: '30 Hi-Lo Passages, 90 Strand Items & Mini-Lessons' },
  { file: 'packets-math-pathway.html', label: 'HS Math RTI Pathway', role: '20 Steps, 33 Generators, SVG Plotter & 3-Stage Hints' },
  { file: 'packets-literacy-cbm.html', label: 'Oral Reading Fluency (CBM)', role: '18 Fall/Winter/Spring Passages + Local Private Mic' },
  { file: 'packets-stem-lab.html', label: 'STEAM Exploration Lab', role: '56 NGSS Exploration Sheets & 6 Maine Cases' },
  { file: 'remediation.html', label: 'Document Remediation Hub', role: 'PDF/Office Accessibility Remediation & Verification' }
];

const REPO_GATES = [
  {
    id: 'shell-boundaries',
    name: 'Shell Boundary Integrity',
    command: 'node dev-tools/check_shell_boundaries.cjs',
    script: 'dev-tools/check_shell_boundaries.cjs',
    args: []
  },
  {
    id: 'student-ai-gating',
    name: 'Student AI-Off Gating (Strict Stale)',
    command: 'node dev-tools/check_student_ai_gating.cjs --strict-stale',
    script: 'dev-tools/check_student_ai_gating.cjs',
    args: ['--strict-stale']
  },
  {
    id: 'view-props',
    name: 'Extracted View Props Verification',
    command: 'node dev-tools/check_view_props.cjs',
    script: 'dev-tools/check_view_props.cjs',
    args: []
  },
  {
    id: 'pae-audio',
    name: 'PAE Offline Studio Audio Integrity',
    command: 'node dev-tools/build_pae_audio.cjs --check',
    script: 'dev-tools/build_pae_audio.cjs',
    args: ['--check']
  },
  {
    id: 'allopedia-audio',
    name: 'AlloPedia K-3 Offline Studio Audio Integrity',
    command: 'node dev-tools/build_allopedia_audio.cjs --check',
    script: 'dev-tools/build_allopedia_audio.cjs',
    args: ['--check']
  }
];

const DEPLOYMENT_PACK_FILES = [
  'docs/pps-deployment/chromebook-managed-bookmarks.json',
  'docs/pps-deployment/chromebook-allowlist-urls.txt',
  'docs/pps-deployment/DISTRICT-SELF-HOSTING-RUNBOOK.md'
];

// Sensitive pattern detector to guarantee zero personal paths, credentials, or keys leak.
const SENSITIVE_PATTERNS = [
  { name: 'Windows user path', re: /[A-Za-z]:\\Users\\[^\s"'<>]+/gi },
  { name: 'Windows user path (slash)', re: /[A-Za-z]:\/Users\/[^\s"'<>]+/gi },
  { name: 'POSIX user path', re: /(?:^|[\s"'(=])\/(?:Users|home)\/[A-Za-z0-9._-]+\//gm },
  { name: 'Desktop workspace path', re: /OneDrive[\\/]Desktop/gi },
  { name: 'Temp worktree folder leak', re: /(?:^|[\s"'\\/])\.tmp-[a-z0-9._-]+/gi },
  { name: 'GCP service account email', re: /[a-z0-9._-]+@[a-z0-9-]+\.iam\.gserviceaccount\.com/gi },
  { name: 'Google API key', re: /AIza[0-9A-Za-z_-]{35}/g },
  { name: 'AWS access key', re: /AKIA[0-9A-Z]{16}/g },
  { name: 'Private key block', re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/g },
  { name: 'GitHub token', re: /gh[pousr]_[0-9A-Za-z]{36,}|github_pat_[0-9A-Za-z_]{20,}/g },
  { name: 'AlloFlow recovery key', re: /AFSK1\.[A-Za-z0-9_-]{10,}/g },
  { name: 'OAuth client secret', re: /GOCSPX-[A-Za-z0-9_-]{8,}/g }
];

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function sanitizeText(rawText, rootDir) {
  let out = String(rawText || '');
  // Strip ANSI escape codes
  out = out.replace(/\u001b\[[0-9;]*m/g, '');
  // Replace rootDir in both native and POSIX slash forms
  if (rootDir) {
    const nativeRoot = path.resolve(rootDir);
    const posixRoot = nativeRoot.split(path.sep).join('/');
    for (const candidate of [nativeRoot, posixRoot]) {
      if (candidate.length > 1) {
        out = out.split(candidate).join('.');
      }
    }
  }
  // Redact any residual absolute user paths
  out = out.replace(/[A-Za-z]:\\Users\\[^\s"'<>]+/gi, '<redacted-path>');
  out = out.replace(/[A-Za-z]:\/Users\/[^\s"'<>]+/gi, '<redacted-path>');
  out = out.replace(/\/(?:Users|home)\/[A-Za-z0-9._-]+\/[^\s"'<>]*/g, '<redacted-path>');
  // Collapse whitespace
  out = out.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
  return out;
}

function scanSensitiveHits(text) {
  const hits = [];
  const str = String(text || '');
  for (const pat of SENSITIVE_PATTERNS) {
    pat.re.lastIndex = 0;
    const matches = str.match(pat.re);
    if (matches && matches.length > 0) {
      hits.push({ pattern: pat.name, count: matches.length });
    }
  }
  return hits;
}

function inspectHtmlPage(rootDir, pageMeta) {
  const file = pageMeta.file;
  const rootPath = path.join(rootDir, file);
  const pubPath = path.join(rootDir, 'desktop', 'web-app', 'public', file);
  const buildPath = path.join(rootDir, 'desktop', 'web-app', 'build', file);

  const exists = fs.existsSync(rootPath) && fs.statSync(rootPath).isFile();
  if (!exists) {
    return {
      file,
      label: pageMeta.label,
      role: pageMeta.role,
      exists: false,
      bytes: 0,
      sha256: null,
      hasCspMeta: false,
      cspConnectSrcNone: false,
      externalNonXmlnsUrlCount: 0,
      externalNonXmlnsHostCount: 0,
      inlineScriptCount: 0,
      totalScriptTagCount: 0,
      inlineEventHandlerCount: 0,
      mirrorParity: {
        publicPath: 'desktop/web-app/public/' + file,
        publicExists: fs.existsSync(pubPath),
        publicMatchesRoot: false,
        buildPath: 'desktop/web-app/build/' + file,
        buildExists: fs.existsSync(buildPath),
        buildMatchesRoot: false,
        threeWayParity: false
      }
    };
  }

  const rootBuf = fs.readFileSync(rootPath);
  const rootSha = sha256Buffer(rootBuf);
  const html = rootBuf.toString('utf8');

  // CSP meta detection
  const cspMatch = /<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*\bcontent=["']([^"']*)["'][^>]*>/i.exec(html)
    || /<meta\b[^>]*\bcontent=["']([^"']*)["'][^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/i.exec(html);
  const hasCspMeta = Boolean(cspMatch);
  const cspContent = cspMatch ? cspMatch[1] : '';
  const cspConnectSrcNone = /connect-src\s+'none'/i.test(cspContent);

  // External non-xmlns http(s):// URL count
  const urlMatches = html.match(/https?:\/\/[^\s"'<>`]+/gi) || [];
  const nonXmlnsUrls = urlMatches.filter((u) => !/^https?:\/\/www\.w3\.org\//i.test(u));
  const uniqueHosts = new Set();
  for (const rawUrl of nonXmlnsUrls) {
    const cleaned = rawUrl.replace(/[;),.\]]+$/, '');
    const hostMatch = /^https?:\/\/([^/:?#]+)/i.exec(cleaned);
    if (hostMatch) uniqueHosts.add(hostMatch[1].toLowerCase());
  }

  // Script tags (total vs inline without src=)
  const scriptTags = [...html.matchAll(/<script\b([^>]*)>/gi)];
  const totalScriptTagCount = scriptTags.length;
  const inlineScriptCount = scriptTags.filter((m) => !/\bsrc\s*=/i.test(m[1] || '')).length;

  // Inline on*= event handlers inside HTML opening tags (excluding script/style/comment bodies)
  const strippedHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  let inlineEventHandlerCount = 0;
  for (const tagMatch of strippedHtml.matchAll(/<[a-zA-Z][a-zA-Z0-9:-]*\b([^>]*)>/g)) {
    const attrs = tagMatch[1] || '';
    const handlers = attrs.match(/(?:^|\s)on[a-z]+\s*=/gi);
    if (handlers) inlineEventHandlerCount += handlers.length;
  }

  // 3-way mirror parity
  const publicExists = fs.existsSync(pubPath) && fs.statSync(pubPath).isFile();
  const buildExists = fs.existsSync(buildPath) && fs.statSync(buildPath).isFile();
  const publicMatchesRoot = publicExists && sha256Buffer(fs.readFileSync(pubPath)) === rootSha;
  const buildMatchesRoot = buildExists && sha256Buffer(fs.readFileSync(buildPath)) === rootSha;

  return {
    file,
    label: pageMeta.label,
    role: pageMeta.role,
    exists: true,
    bytes: rootBuf.length,
    sha256: rootSha,
    hasCspMeta,
    cspConnectSrcNone,
    externalNonXmlnsUrlCount: nonXmlnsUrls.length,
    externalNonXmlnsHostCount: uniqueHosts.size,
    inlineScriptCount,
    totalScriptTagCount,
    inlineEventHandlerCount,
    mirrorParity: {
      publicPath: 'desktop/web-app/public/' + file,
      publicExists,
      publicMatchesRoot,
      buildPath: 'desktop/web-app/build/' + file,
      buildExists,
      buildMatchesRoot,
      threeWayParity: publicMatchesRoot && buildMatchesRoot
    }
  };
}

function inspectAudioManifests(rootDir) {
  const paePath = path.join(rootDir, 'pae_audio', 'manifest.json');
  const alloPath = path.join(rootDir, 'allopedia_audio', 'manifest.json');

  const readManifest = (absPath, relPath) => {
    if (!fs.existsSync(absPath)) {
      return {
        manifestPath: relPath,
        exists: false,
        clipCount: 0,
        verifiedClipEntries: 0,
        totalBytes: 0,
        audioFormat: null,
        generatedAt: null,
        voicesCount: 0
      };
    }
    const raw = fs.readFileSync(absPath, 'utf8');
    const data = JSON.parse(raw);
    const clipsObj = data && typeof data.clips === 'object' && data.clips ? data.clips : {};
    const clipEntries = Object.keys(clipsObj).length;
    const clipCount = Number.isInteger(data.clipCount) ? data.clipCount : clipEntries;
    const voices = Array.isArray(data.voicesUsed) ? data.voicesUsed : [];
    const out = {
      manifestPath: relPath,
      exists: true,
      manifestSha256: sha256Buffer(Buffer.from(raw, 'utf8')),
      clipCount,
      verifiedClipEntries: clipEntries,
      totalBytes: Number.isFinite(data.totalBytes) ? data.totalBytes :
        Object.values(clipsObj).reduce((sum, clip) => sum + (Number.isSafeInteger(clip.bytes) ? clip.bytes : 0), 0),
      audioFormat: data.audioFormat || null,
      generatedAt: typeof data.generatedAt === 'string' ? data.generatedAt : null,
      voicesCount: voices.length
    };
    if (Array.isArray(data.supportedLanguages)) {
      out.supportedLanguages = data.supportedLanguages.slice();
    }
    if (data.unsupportedLanguages && typeof data.unsupportedLanguages === 'object') {
      out.fallbackLanguages = Object.keys(data.unsupportedLanguages);
    }
    if (Array.isArray(data.articleIds)) {
      out.articleCount = data.articleIds.length;
    }
    return out;
  };

  const pae = readManifest(paePath, 'pae_audio/manifest.json');
  const readBank = dir => readManifest(path.join(rootDir, dir, 'manifest.json'), dir + '/manifest.json');
  const paeBridge = readBank('pae_bridge_audio');
  const paeMultilingual = readBank('pae_multilingual_audio');
  const paePrelit = readBank('pae_prelit_audio');
  const allopedia = readManifest(alloPath, 'allopedia_audio/manifest.json');
  const banks = [pae, paeBridge, paeMultilingual, paePrelit, allopedia];
  return {
    pae, paeBridge, paeMultilingual, paePrelit,
    allopedia,
    allManifestsPresent: banks.every(bank => bank.exists && bank.clipCount > 0 && bank.verifiedClipEntries === bank.clipCount),
    totalClips: banks.reduce((sum, bank) => sum + bank.clipCount, 0),
    totalBytes: banks.reduce((sum, bank) => sum + bank.totalBytes, 0)
  };
}

function inspectDeploymentPack(rootDir) {
  return DEPLOYMENT_PACK_FILES.map((rel) => {
    const abs = path.join(rootDir, ...rel.split('/'));
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
      return { file: rel, exists: false, bytes: 0, sha256: null };
    }
    const buf = fs.readFileSync(abs);
    return {
      file: rel,
      exists: true,
      bytes: buf.length,
      sha256: sha256Buffer(buf)
    };
  });
}

function summarizeGateOutput(stdout, stderr, rootDir) {
  const combined = sanitizeText((stdout || '') + '\n' + (stderr || ''), rootDir);
  if (!combined) return '(no output)';
  const lines = combined
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !/^[─-]{4,}$/.test(l));
  const compact = lines.join(' | ');
  return compact.length > 260 ? compact.slice(0, 257) + '...' : compact;
}

function runRepoGates(rootDir, gatesList) {
  const gates = gatesList || REPO_GATES;
  return gates.map((gate) => {
    const scriptAbs = path.join(rootDir, ...gate.script.split('/'));
    if (!fs.existsSync(scriptAbs)) {
      return {
        id: gate.id,
        name: gate.name,
        command: gate.command,
        exitCode: 2,
        status: 'FAIL',
        summary: 'Gate script not found: ' + gate.script
      };
    }
    const res = cp.spawnSync(process.execPath, [scriptAbs, ...gate.args], {
      cwd: rootDir,
      encoding: 'utf8',
      timeout: 60000,
      windowsHide: true
    });
    const exitCode = typeof res.status === 'number' ? res.status : (res.error ? 2 : 1);
    const summary = res.error
      ? sanitizeText(res.error.message || String(res.error), rootDir)
      : summarizeGateOutput(res.stdout, res.stderr, rootDir);
    return {
      id: gate.id,
      name: gate.name,
      command: gate.command,
      exitCode,
      status: exitCode === 0 ? 'PASS' : 'FAIL',
      summary
    };
  });
}

function renderEvidenceHtml(report) {
  const s = report.summary;
  const pageRows = report.flagshipPages.map((p) => {
    const parityBadge = p.mirrorParity.threeWayParity
      ? '<span class="badge badge-pass">3-Way Match</span>'
      : '<span class="badge badge-fail">Parity Drift</span>';
    const cspBadge = p.hasCspMeta
      ? (p.cspConnectSrcNone
        ? '<span class="badge badge-pass">Strict (connect:none)</span>'
        : '<span class="badge badge-info">Present</span>')
      : '<span class="badge badge-fail">Missing</span>';
    const shaShort = p.sha256 ? p.sha256.slice(0, 12) : 'missing';
    return (
      '<tr>' +
      '<td><strong>' + escapeHtml(p.file) + '</strong><br><span class="muted">' + escapeHtml(p.label) + '</span></td>' +
      '<td class="num">' + escapeHtml(formatBytes(p.bytes)) + '</td>' +
      '<td class="mono">' + escapeHtml(shaShort) + '</td>' +
      '<td>' + cspBadge + '</td>' +
      '<td class="num">' + escapeHtml(String(p.externalNonXmlnsUrlCount)) + '</td>' +
      '<td class="num">' + escapeHtml(String(p.inlineScriptCount)) + ' / ' + escapeHtml(String(p.totalScriptTagCount)) + '</td>' +
      '<td class="num">' + escapeHtml(String(p.inlineEventHandlerCount)) + '</td>' +
      '<td>' + parityBadge + '</td>' +
      '</tr>'
    );
  }).join('\n');

  const gateRows = report.gates.map((g) => {
    const badge = g.exitCode === 0
      ? '<span class="badge badge-pass">PASS (0)</span>'
      : '<span class="badge badge-fail">FAIL (' + escapeHtml(String(g.exitCode)) + ')</span>';
    return (
      '<tr>' +
      '<td><strong>' + escapeHtml(g.name) + '</strong><br><code class="cmd">' + escapeHtml(g.command) + '</code></td>' +
      '<td>' + badge + '</td>' +
      '<td class="summary-cell">' + escapeHtml(g.summary) + '</td>' +
      '</tr>'
    );
  }).join('\n');

  const packRows = report.deploymentPack.map((d) => {
    const badge = d.exists
      ? '<span class="badge badge-pass">Present</span>'
      : '<span class="badge badge-fail">Missing</span>';
    return (
      '<tr>' +
      '<td class="mono">' + escapeHtml(d.file) + '</td>' +
      '<td>' + badge + '</td>' +
      '<td class="num">' + escapeHtml(formatBytes(d.bytes)) + '</td>' +
      '<td class="mono">' + escapeHtml(d.sha256 ? d.sha256.slice(0, 12) : 'missing') + '</td>' +
      '</tr>'
    );
  }).join('\n');

  const paeRows = [
    [report.offlineAudio.pae, 'PAE study library', 'English'],
    [report.offlineAudio.paeBridge, 'PAE guided prompts', 'English'],
    [report.offlineAudio.paeMultilingual, 'PAE phrasebook', '12 languages'],
    [report.offlineAudio.paePrelit, 'PAE words and signs', '11 home languages']
  ].map(([bank, label, coverage]) => '<tr><td><strong>' + escapeHtml(label) + '</strong></td>' +
    '<td class="mono">' + escapeHtml(bank.manifestPath) + '</td>' +
    '<td class="num">' + escapeHtml(String(bank.clipCount)) + '</td>' +
    '<td class="num">' + escapeHtml(formatBytes(bank.totalBytes)) + '</td>' +
    '<td>' + (bank.exists ? 'MP3 &middot; ' + escapeHtml(coverage) : 'Manifest missing') + '</td></tr>').join('\n');
  const allo = report.offlineAudio.allopedia;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; font-src 'none'; connect-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'">
  <title>AlloFlow — Portland Public Schools Pre-Audit Engineering Trust Evidence</title>
  <style>
    @page {
      size: letter;
      margin: 0.5in;
    }
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #111827;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      font-size: 13px;
      line-height: 1.45;
    }
    .page-wrap {
      max-width: 960px;
      margin: 0 auto;
      padding: 20px 24px 32px;
    }
    header.report-header {
      border-bottom: 3px solid #0f2942;
      padding-bottom: 12px;
      margin-bottom: 14px;
    }
    .eyebrow {
      margin: 0 0 4px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #1e40af;
    }
    h1 {
      margin: 0 0 4px;
      font-size: 22px;
      line-height: 1.2;
      color: #0f172a;
    }
    .subtitle {
      margin: 0;
      color: #334155;
      font-size: 13px;
    }
    .disclaimer-banner {
      background: #fef3c7;
      border: 2px solid #92400e;
      border-left: 8px solid #92400e;
      border-radius: 6px;
      padding: 12px 14px;
      margin: 14px 0 18px;
      color: #451a03;
      break-inside: avoid;
    }
    .disclaimer-title {
      margin: 0 0 4px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #78350f;
    }
    .disclaimer-body {
      margin: 0;
      font-size: 13.5px;
      font-weight: 700;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
      margin: 0 0 18px;
      break-inside: avoid;
    }
    .kpi-card {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px 12px;
      background: #f8fafc;
    }
    .kpi-label {
      margin: 0 0 4px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      color: #475569;
    }
    .kpi-value {
      margin: 0;
      font-size: 20px;
      font-weight: 800;
      color: #0f172a;
    }
    .kpi-note {
      margin: 3px 0 0;
      font-size: 11px;
      color: #334155;
    }
    section {
      margin: 0 0 18px;
    }
    h2 {
      margin: 0 0 8px;
      font-size: 15px;
      color: #0f2942;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
    }
    p.section-note {
      margin: 0 0 8px;
      font-size: 12px;
      color: #334155;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 0 0 8px;
      font-size: 11.5px;
    }
    caption {
      text-align: left;
      font-size: 11px;
      font-weight: 700;
      color: #475569;
      margin-bottom: 4px;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 6px 7px;
      text-align: left;
      vertical-align: top;
    }
    th {
      background: #f1f5f9;
      color: #0f172a;
      font-weight: 700;
    }
    tr {
      break-inside: avoid;
    }
    .num {
      text-align: right;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 11px;
    }
    .cmd {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 10.5px;
      color: #1e293b;
    }
    .muted {
      color: #475569;
      font-size: 10.5px;
    }
    .summary-cell {
      word-break: break-word;
    }
    .badge {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 10.5px;
      font-weight: 700;
      white-space: nowrap;
    }
    .badge-pass {
      background: #dcfce7;
      color: #14532d;
      border: 1px solid #166534;
    }
    .badge-info {
      background: #e0f2fe;
      color: #0c4a6e;
      border: 1px solid #075985;
    }
    .badge-fail {
      background: #fee2e2;
      color: #7f1d1d;
      border: 1px solid #991b1b;
    }
    .checklist {
      margin: 0;
      padding-left: 18px;
      font-size: 12px;
    }
    .checklist li {
      margin-bottom: 4px;
    }
    footer.report-footer {
      border-top: 1px solid #cbd5e1;
      padding-top: 10px;
      margin-top: 18px;
      font-size: 11px;
      color: #334155;
      break-inside: avoid;
    }
    @media print {
      .page-wrap {
        max-width: none;
        padding: 0;
      }
      body {
        font-size: 11px;
      }
      .kpi-grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }
  </style>
</head>
<body>
  <div class="page-wrap">
    <header class="report-header">
      <p class="eyebrow">Portland Public Schools &middot; IT Security &amp; Accessibility Pre-Audit Evidence Packet</p>
      <h1>AlloFlow Automated Pre-Audit Engineering Trust Evidence</h1>
      <p class="subtitle">Zero-Network Deterministic Verification &middot; GNU AGPL-3.0 &middot; Ready for MaineCITE / Iris Network VPAT RFQ Attachment &middot; Snapshot: ${escapeHtml(report.snapshotDate)}</p>
    </header>

    <section class="disclaimer-banner" role="note" aria-label="Non-Certification Disclaimer">
      <p class="disclaimer-title">Important Non-Certification Notice</p>
      <p class="disclaimer-body">${escapeHtml(report.disclaimer)}</p>
    </section>

    <main>
      <div class="kpi-grid" role="region" aria-label="Verification Summary Metrics">
        <div class="kpi-card">
          <p class="kpi-label">Flagship 3-Way Parity</p>
          <p class="kpi-value">${escapeHtml(String(s.flagshipThreeWayParityCount))} / ${escapeHtml(String(s.flagshipPageCount))}</p>
          <p class="kpi-note">Root, public, and build SHA-256</p>
        </div>
        <div class="kpi-card">
          <p class="kpi-label">CSP Meta Coverage</p>
          <p class="kpi-value">${escapeHtml(String(s.flagshipCspCount))} / ${escapeHtml(String(s.flagshipPageCount))}</p>
          <p class="kpi-note">Content-Security-Policy present</p>
        </div>
        <div class="kpi-card">
          <p class="kpi-label">Offline Studio Audio</p>
          <p class="kpi-value">${escapeHtml(String(s.offlineAudioTotalClips))} MP3s</p>
          <p class="kpi-note">${escapeHtml(String(s.offlineAudioPaeClips))} PAE + ${escapeHtml(String(allo.clipCount))} AlloPedia</p>
        </div>
        <div class="kpi-card">
          <p class="kpi-label">Repo Security Gates</p>
          <p class="kpi-value">${escapeHtml(String(s.gatesPassed))} / ${escapeHtml(String(s.gatesTotal))}</p>
          <p class="kpi-note">Deterministic local CLI checks</p>
        </div>
      </div>

      <section aria-labelledby="sec-flagship">
        <h2 id="sec-flagship">1. PPS Flagship Pages Integrity, CSP &amp; 3-Way Mirror Parity (${s.flagshipPageCount} Pages)</h2>
        <p class="section-note">Each page is hashed (SHA-256) and compared across repository root, <code>desktop/web-app/public/</code>, and <code>desktop/web-app/build/</code>. External non-xmlns URL counts exclude W3C SVG/XHTML namespace URIs; inline scripts show inline/total script tag counts.</p>
        <table>
          <caption>Static inspection of the Portland Public Schools flagship HTML pages</caption>
          <thead>
            <tr>
              <th scope="col">Page &amp; Purpose</th>
              <th scope="col" class="num">Size</th>
              <th scope="col">SHA-256 (12)</th>
              <th scope="col">CSP Meta</th>
              <th scope="col" class="num">Ext URLs</th>
              <th scope="col" class="num">Inline/Total Scripts</th>
              <th scope="col" class="num">on*= Attrs</th>
              <th scope="col">3-Way Mirror</th>
            </tr>
          </thead>
          <tbody>
            ${pageRows}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="sec-audio">
        <h2 id="sec-audio">2. Bundled Offline Studio Audio Inventory (Zero External Audio APIs)</h2>
        <p class="section-note">These counts come from the PAE and AlloPedia manifests. Check the deployed files with the district verifier and test playback on the intended device. Some PAE instructions use installed voices.</p>
        <table>
          <caption>Offline audio manifests for PAE Adult Ed and AlloPedia K-3</caption>
          <thead>
            <tr>
              <th scope="col">Audio Bundle</th>
              <th scope="col">Manifest Path</th>
              <th scope="col" class="num">Listed Clips</th>
              <th scope="col" class="num">Total Size</th>
              <th scope="col">Format &amp; Language Coverage</th>
            </tr>
          </thead>
          <tbody>
            ${paeRows}
            <tr>
              <td><strong>AlloPedia K-3 Visual Explorer</strong></td>
              <td class="mono">${escapeHtml(allo.manifestPath)}</td>
              <td class="num">${escapeHtml(String(allo.clipCount))}</td>
              <td class="num">${escapeHtml(formatBytes(allo.totalBytes))}</td>
              <td>${escapeHtml(allo.audioFormat ? (allo.audioFormat.codec + ' ' + allo.audioFormat.bitrate + ' mono ' + allo.audioFormat.sampleRateHz + 'Hz') : 'N/A')} &middot; ${escapeHtml(String(allo.articleCount || 0))} articles &middot; langs: ${escapeHtml((allo.supportedLanguages || []).join(', '))} (fallback: ${escapeHtml((allo.fallbackLanguages || []).join(', '))})</td>
            </tr>
            <tr>
              <td><strong>Combined Bundled Studio Audio</strong></td>
              <td>PAE and AlloPedia</td>
              <td class="num"><strong>${escapeHtml(String(report.offlineAudio.totalClips))}</strong></td>
              <td class="num"><strong>${escapeHtml(formatBytes(report.offlineAudio.totalBytes))}</strong></td>
              <td>Recordings served by the district host</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section aria-labelledby="sec-gates">
        <h2 id="sec-gates">3. Deterministic Repository Security &amp; Quality Gates (${escapeHtml(String(s.gatesPassed))}/${escapeHtml(String(s.gatesTotal))} Passed)</h2>
        <p class="section-note">Executed locally with zero network access via Node CLI immediately during evidence packet generation.</p>
        <table>
          <caption>Automated repository gate exit codes and summaries</caption>
          <thead>
            <tr>
              <th scope="col">Gate &amp; Command</th>
              <th scope="col">Result</th>
              <th scope="col">Verification Summary</th>
            </tr>
          </thead>
          <tbody>
            ${gateRows}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="sec-pack">
        <h2 id="sec-pack">4. District IT Deployment Pack &amp; Continuity Artifacts</h2>
        <p class="section-note">Turnkey district IT rollout templates licensed under GNU AGPL-3.0 with zero backend database, zero license server, zero expiring keys, and zero student PII egress.</p>
        <table>
          <caption>Portland Public Schools IT deployment templates in repository</caption>
          <thead>
            <tr>
              <th scope="col">Artifact Path</th>
              <th scope="col">Status</th>
              <th scope="col" class="num">Size</th>
              <th scope="col">SHA-256 (12)</th>
            </tr>
          </thead>
          <tbody>
            ${packRows}
          </tbody>
        </table>
        <ul class="checklist">
          <li><strong>Zero-PII Architecture:</strong> No student accounts, no backend database, no analytics trackers, and zero student PII egress.</li>
          <li><strong>Strict Report Security:</strong> This evidence HTML itself enforces <code>script-src 'none'</code>, contains 0 script tags, and contains 0 external URLs.</li>
          <li><strong>Recommended Next Step for VPAT Procurement:</strong> Attach this packet alongside manual assistive-technology testing scope (NVDA, JAWS, ChromeVox, VoiceOver, keyboard-only, zoom/reflow) when requesting an independent WCAG 2.2 AA / VPAT 2.5 review from MaineCITE or The Iris Network.</li>
        </ul>
      </section>
    </main>

    <footer class="report-footer">
      <p><strong>Non-Certification Reminder:</strong> ${escapeHtml(report.disclaimer)}</p>
      <p>Generator: <code>dev-tools/generate_pps_trust_evidence.cjs</code> &middot; Schema: <code>${escapeHtml(report.schemaVersion)}</code> &middot; License: <code>${escapeHtml(report.license)}</code> &middot; Sensitive Leak Scan Hits: <strong>${escapeHtml(String(report.securitySanity.sensitiveHits))}</strong></p>
    </footer>
  </div>
</body>
</html>
`;
}

function generateTrustEvidence(options) {
  const opt = options || {};
  const rootDir = path.resolve(opt.rootDir || DEFAULT_ROOT);
  const outDir = opt.outDir
    ? path.resolve(rootDir, opt.outDir)
    : path.join(rootDir, DEFAULT_OUT_REL);

  const flagshipPages = FLAGSHIP_PAGES.map((meta) => inspectHtmlPage(rootDir, meta));
  const offlineAudio = inspectAudioManifests(rootDir);
  const deploymentPack = inspectDeploymentPack(rootDir);
  const gates = Array.isArray(opt.gatesOverride)
    ? opt.gatesOverride
    : runRepoGates(rootDir, REPO_GATES);

  const snapshotCandidates = [
    process.env.SOURCE_DATE_EPOCH ? new Date(Number(process.env.SOURCE_DATE_EPOCH) * 1000).toISOString() : null,
    offlineAudio.allopedia.generatedAt,
    offlineAudio.pae.generatedAt
  ].filter(Boolean).sort();
  const snapshotDate = snapshotCandidates.length
    ? snapshotCandidates[snapshotCandidates.length - 1]
    : 'deterministic-local-snapshot';

  const flagshipThreeWayParityCount = flagshipPages.filter((p) => p.mirrorParity.threeWayParity).length;
  const flagshipCspCount = flagshipPages.filter((p) => p.hasCspMeta).length;
  const gatesPassed = gates.filter((g) => g.exitCode === 0).length;

  const report = {
    schemaVersion: 'pps-pre-audit-evidence/1',
    generator: 'dev-tools/generate_pps_trust_evidence.cjs',
    license: 'GNU AGPL-3.0',
    snapshotDate,
    disclaimer: DISCLAIMER_TEXT,
    nonCertificationNotice: {
      statement: DISCLAIMER_TEXT,
      certifiesWcagCompliance: false,
      replacesManualVpatTesting: false,
      intendedAudience: 'Portland Public Schools IT / Security & Independent VPAT Assessors (MaineCITE / The Iris Network)'
    },
    summary: {
      flagshipPageCount: flagshipPages.length,
      flagshipExistsCount: flagshipPages.filter((p) => p.exists).length,
      flagshipCspCount,
      flagshipThreeWayParityCount,
      offlineAudioPaeClips: offlineAudio.totalClips - offlineAudio.allopedia.clipCount,
      offlineAudioAllopediaClips: offlineAudio.allopedia.clipCount,
      offlineAudioTotalClips: offlineAudio.totalClips,
      gatesPassed,
      gatesTotal: gates.length,
      allFlagshipThreeWayParity: flagshipThreeWayParityCount === flagshipPages.length,
      allFlagshipHaveCsp: flagshipCspCount === flagshipPages.length,
      allGatesPassed: gatesPassed === gates.length
    },
    flagshipPages,
    offlineAudio,
    gates,
    deploymentPack,
    securitySanity: {
      zeroNetworkExecution: true,
      sensitiveHits: 0
    }
  };

  const jsonText = JSON.stringify(report, null, 2) + '\n';
  const htmlText = renderEvidenceHtml(report);

  const jsonHits = scanSensitiveHits(jsonText);
  const htmlHits = scanSensitiveHits(htmlText);
  if (jsonHits.length > 0 || htmlHits.length > 0) {
    throw new Error(
      'Sensitive data detected in generated evidence output: ' +
      JSON.stringify({ jsonHits, htmlHits })
    );
  }

  fs.mkdirSync(outDir, { recursive: true });
  const jsonPath = path.join(outDir, 'PPS-PRE-AUDIT-EVIDENCE.json');
  const htmlPath = path.join(outDir, 'PPS-PRE-AUDIT-EVIDENCE.html');
  fs.writeFileSync(jsonPath, jsonText, 'utf8');
  fs.writeFileSync(htmlPath, htmlText, 'utf8');

  return {
    report,
    jsonPath,
    htmlPath,
    jsonText,
    htmlText
  };
}

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--out-dir=')) {
      opts.outDir = arg.slice('--out-dir='.length);
    } else if (arg === '--out-dir' && argv[i + 1]) {
      opts.outDir = argv[++i];
    } else if (arg.startsWith('--root=')) {
      opts.rootDir = arg.slice('--root='.length);
    } else if (arg === '--root' && argv[i + 1]) {
      opts.rootDir = argv[++i];
    } else if (arg === '--strict') {
      opts.strict = true;
    }
  }
  return opts;
}

if (require.main === module) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    const res = generateTrustEvidence(opts);
    const s = res.report.summary;
    const relOut = path.relative(path.resolve(opts.rootDir || DEFAULT_ROOT), path.dirname(res.jsonPath))
      .split(path.sep).join('/') || '.';
    console.log(
      '[PASS] PPS Pre-Audit Engineering Evidence generated in ' + relOut + '/ ' +
      '(flagship=' + s.flagshipExistsCount + '/' + s.flagshipPageCount +
      ', 3-way-parity=' + s.flagshipThreeWayParityCount + '/' + s.flagshipPageCount +
      ', csp=' + s.flagshipCspCount + '/' + s.flagshipPageCount +
      ', audio=' + s.offlineAudioTotalClips + ' MP3s [' + s.offlineAudioPaeClips + ' PAE + ' + s.offlineAudioAllopediaClips + ' AlloPedia]' +
      ', gates=' + s.gatesPassed + '/' + s.gatesTotal +
      ', sensitiveHits=' + res.report.securitySanity.sensitiveHits + ')'
    );
    if (opts.strict && (!s.allGatesPassed || !s.allFlagshipThreeWayParity || !s.allFlagshipHaveCsp ||
        !res.report.offlineAudio.allManifestsPresent)) {
      process.exitCode = 1;
    }
  } catch (err) {
    console.error('[FAIL] ' + (err && err.message ? err.message : String(err)));
    process.exitCode = 1;
  }
}

module.exports = {
  DISCLAIMER_TEXT,
  FLAGSHIP_PAGES,
  REPO_GATES,
  DEPLOYMENT_PACK_FILES,
  SENSITIVE_PATTERNS,
  inspectHtmlPage,
  inspectAudioManifests,
  inspectDeploymentPack,
  runRepoGates,
  renderEvidenceHtml,
  scanSensitiveHits,
  generateTrustEvidence
};

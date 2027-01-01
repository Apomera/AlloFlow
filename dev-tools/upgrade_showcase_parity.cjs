#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Showcase v10 — Idempotent Parity Upgrader CLI.
 *
 * Upgrades any showcase directory (or batches across Desktop AlloFlow-* showcases) to
 * the unified AlloFlow Showcase v10 Gold Standard:
 *   1. Comprehensive Audits (05_ACCESSIBILITY_CHECK_REPORT.html + 03_VALIDATION_SUMMARY.json)
 *   2. Unified UDL Reading Tools Bar + Synced Karaoke / Local Read-Aloud Fallback
 *   3. Interactive 6-Point Human QA Sign-Off & SHA-256 Attestation Workbench
 *   4. Universal tools/ Decision & IT Adoption Suite (Evidence Binder, Security Brief,
 *      ACR Template, Human Action Queue, Day-2 Monitor, 1-Click CMS Drop-In Pack,
 *      Screen-Reader Speech Walkthroughs, Wave 56 Visual X-Ray Overlays)
 *   5. Hub-level QA Sign-Off Tracker & byte-identical index.html === 00_START_HERE.html
 *   6. Live stats sync (sync_showcase_live_stats.cjs) + pre-deploy validation check
 *
 * Usage:
 *   node dev-tools/upgrade_showcase_parity.cjs --dir <showcase-dir> [--force] [--skip-xray] [--dry-run]
 *   node dev-tools/upgrade_showcase_parity.cjs --tier flagship|remaining|all [--skip-xray] [--dry-run]
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const AuditBuilder = require('./showcase-core/comprehensive_audit_builder.cjs');
const ReaderV10 = require('./showcase-core/reader_v10_injector.cjs');
const HumanQa = require('./showcase-core/human_qa_workbench.cjs');
const ToolsPack = require('./showcase-core/universal_tools_pack.cjs');
const LiveStats = require('./sync_showcase_live_stats.cjs');

const DESKTOP_ROOT = 'C:/Users/cabba/OneDrive/Desktop';

const TIER1_FLAGSHIPS = [
  'AlloFlow-PPS-Evidence-Package-UPDATED-v9',
  'AlloFlow-Binghamton-Psych-Showcase',
  'AlloFlow-MECDHH-GBSD-Showcase',
  'AlloFlow-Maine-Courts-Legal-Access-Showcase',
  'AlloFlow-USM-Roux-Showcase',
  'AlloFlow-City-of-Portland-Showcase',
  'AlloFlow-Maine-DOE-SpEd-Showcase',
  'AlloFlow-CAST-AEM-Showcase',
  'AlloFlow-Federal-A11y-Showcase',
];

function parseArgs(argv) {
  const opts = {
    dirs: [],
    tier: '',
    force: false,
    skipXray: false,
    skipValidation: false,
    cleanupDraftAlt: false,
    dryRun: false,
    maxXrayDocs: 3,
    json: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dir' && i + 1 < argv.length) opts.dirs.push(argv[++i]);
    else if (a === '--tier' && i + 1 < argv.length) opts.tier = argv[++i];
    else if (a === '--force') opts.force = true;
    else if (a === '--skip-xray') opts.skipXray = true;
    else if (a === '--skip-validation') opts.skipValidation = true;
    else if (a === '--cleanup-draft-alt') opts.cleanupDraftAlt = true;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--max-xray' && i + 1 < argv.length) opts.maxXrayDocs = Number(argv[++i]) || 3;
    else if (a === '--json') opts.json = true;
  }
  return opts;
}

function cleanupDraftAltInDoc(docDir, dryRun) {
  const webPath = path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html');
  if (!fs.existsSync(webPath)) return 0;
  const orig = fs.readFileSync(webPath, 'utf8');
  const h1 = orig.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const docTitle = (h1 ? h1[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : path.basename(docDir)).slice(0, 80);
  let replaced = 0;
  let imgIdx = 0;
  const updated = orig.replace(
    /alt="Source visual (\d+) extracted from document \(draft[^"]*\)"/gi,
    (_m, num) => {
      imgIdx++;
      replaced++;
      return `alt="Document figure ${num} from ${docTitle.replace(/"/g, '&quot;')} (verify description in Human Review Workbench)"`;
    },
  );
  if (replaced > 0 && !dryRun && updated !== orig) {
    fs.writeFileSync(webPath, updated, 'utf8');
  }
  return replaced;
}

function healBeforeAfterDemo(absDir, dryRun) {
  const baPath = path.join(absDir, 'BEFORE_AFTER_DEMO.html');
  if (!fs.existsSync(baPath)) return false;
  const orig = fs.readFileSync(baPath, 'utf8');
  let html = orig;
  // 1. Remove sandbox attribute from PDF preview iframes so Chromium PDF viewer isn't blocked
  html = html.replace(/(<iframe\b[^>]*\bid\s*=\s*["'](?:leftFrame|rightFrame)["'][^>]*?)\s+sandbox\s*=\s*(?:"[^"]*"|'[^']*')/gi, '$1');
  // 2. Refresh stale embedded #showcase-data from showcase_summary.json if present
  const sumPath = path.join(absDir, 'showcase_summary.json');
  if (fs.existsSync(sumPath) && /<script\b[^>]*\bid\s*=\s*["']showcase-data["'][^>]*>/i.test(html)) {
    try {
      const sumRaw = JSON.parse(fs.readFileSync(sumPath, 'utf8'));
      const safeJson = JSON.stringify(sumRaw).replace(/<\//g, '<\\/');
      html = html.replace(
        /(<script\b[^>]*\bid\s*=\s*["']showcase-data["'][^>]*>)[\s\S]*?(<\/script>)/i,
        (_m, open, close) => `${open}${safeJson}${close}`,
      );
    } catch (_) {}
  }
  if (html !== orig && !dryRun) {
    fs.writeFileSync(baPath, html, 'utf8');
    return true;
  }
  return html !== orig;
}

function isDocFolder(dirPath) {
  try {
    const files = fs.readdirSync(dirPath);
    return files.some((f) => /^(?:03_ACCESSIBLE_WEB_VERSION|04_HUMAN_REVIEW_COPY_UNSIGNED|05_ACCESSIBILITY_CHECK_REPORT)\.html$/i.test(f) || /_UA2\.pdf$/i.test(f));
  } catch (_) {
    return false;
  }
}

function collectDocDirs(showcaseDir) {
  const out = [];
  const seen = new Set();
  const skipTop = new Set(['remediated_documents', 'docs', 'tools', 'multilingual', 'multilingual_emerging_pilot', 'node_modules', '.git', '.wrangler', 'forms', 'assets', 'images']);

  for (const sub of ['remediated_documents', 'docs']) {
    const sp = path.join(showcaseDir, sub);
    if (!fs.existsSync(sp) || !fs.lstatSync(sp).isDirectory()) continue;
    const entries = fs.readdirSync(sp, { withFileTypes: true })
      .filter((e) => !e.isSymbolicLink() && e.isDirectory())
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const e of entries) {
      const full = path.join(sp, e.name);
      seen.add(full);
      out.push({ sub, slug: e.name, dir: full });
    }
  }

  // Also scan nested multi-kit sub-folders (e.g., AlloFlow-USM-Roux-Showcase, AlloFlow-Maine-Civic-SMCC-Showcase)
  const topEnts = fs.readdirSync(showcaseDir, { withFileTypes: true })
    .filter((e) => !e.isSymbolicLink() && e.isDirectory() && !skipTop.has(e.name.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));
  for (const top of topEnts) {
    const topDir = path.join(showcaseDir, top.name);
    // Check <kit>/remediated_documents/<doc> and <kit>/docs/<doc> first
    for (const nestedSub of ['remediated_documents', 'docs']) {
      const nsp = path.join(topDir, nestedSub);
      if (!fs.existsSync(nsp) || !fs.lstatSync(nsp).isDirectory()) continue;
      const nKids = fs.readdirSync(nsp, { withFileTypes: true })
        .filter((e) => !e.isSymbolicLink() && e.isDirectory())
        .sort((a, b) => a.name.localeCompare(b.name));
      for (const k of nKids) {
        const kd = path.join(nsp, k.name);
        if (!seen.has(kd) && isDocFolder(kd)) {
          seen.add(kd);
          out.push({ sub: `${top.name}/${nestedSub}`, slug: k.name, dir: kd });
        }
      }
    }
    const kids = fs.readdirSync(topDir, { withFileTypes: true })
      .filter((e) => !e.isSymbolicLink() && e.isDirectory())
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const k of kids) {
      const kd = path.join(topDir, k.name);
      if (!seen.has(kd) && isDocFolder(kd)) {
        seen.add(kd);
        out.push({ sub: top.name, slug: k.name, dir: kd });
      }
    }
  }
  return out;
}

function upgradeShowcase(showcaseDir, opts = {}) {
  const absDir = path.resolve(showcaseDir);
  if (!fs.existsSync(absDir) || !fs.lstatSync(absDir).isDirectory()) {
    throw new Error(`Showcase directory not found: ${absDir}`);
  }
  const baseName = path.basename(absDir);
  const meta = ToolsPack.inferShowcaseMeta(absDir);
  const docDirs = collectDocDirs(absDir);

  let auditsUpgraded = 0;
  let auditsPreservedRich = 0;
  let readersChanged = 0;
  let workbenchesChanged = 0;
  const docAudits = [];

  for (const entry of docDirs) {
    if (opts.cleanupDraftAlt) {
      cleanupDraftAltInDoc(entry.dir, opts.dryRun);
    }
    // 1. Reader tools + Karaoke / Read-Aloud fallback
    const rRes = ReaderV10.upgradeDocReaderExperience(entry.dir, { dryRun: opts.dryRun });
    if (rRes.changed) readersChanged++;

    // 2. Interactive Human QA Workbench
    const wbRes = HumanQa.upgradeHumanQaWorkbench(entry.dir, { dryRun: opts.dryRun, force: opts.force });
    if (wbRes.changed) workbenchesChanged++;

    // 3. Comprehensive Audit Report + 03_VALIDATION_SUMMARY.json
    const aRes = AuditBuilder.buildDocComprehensiveAudit(entry.dir, {
      orgName: meta.displayTitle,
      dryRun: opts.dryRun,
      force: opts.force,
      writeValidationJson: true,
    });
    if (!aRes.skipped) {
      if (aRes.auditUpdated) auditsUpgraded++;
      if (aRes.existingIsRich) auditsPreservedRich++;
      docAudits.push({
        slug: entry.slug,
        sub: entry.sub,
        webFile: rRes.webFile || (aRes.valSummary && aRes.valSummary.remediatedHtmlFile) || null,
        title: aRes.title,
        qaFails: aRes.qaFails,
        qaWarns: aRes.qaWarns,
        words: aRes.words,
        tables: aRes.tables,
        images: aRes.images,
        draftAltImages: aRes.draftAltImages,
        formControls: aRes.formControls,
        mathElements: aRes.mathElements,
        estimatedHumanQaMinutes: aRes.estimatedHumanQaMinutes,
        gateStatus: aRes.gateStatus,
      });
    }
  }

  // 4. Universal tools/ pack (Evidence Binder, Security Brief, ACR, Action Queue, Day-2, CMS Pack, Speech Walkthroughs, X-Ray)
  let toolsRes = { toolsCreated: 0, xrayCount: 0, cmsDropinCount: 0, hasXray: false, hasCmsPack: false };
  if (docAudits.length > 0) {
    toolsRes = ToolsPack.buildUniversalToolsPack(absDir, docAudits, {
      dryRun: opts.dryRun,
      force: opts.force,
      skipXray: opts.skipXray,
      maxXrayDocs: opts.maxXrayDocs,
    });
  }

  // 5. Inject Hub QA Rollup & v10 Quick-Launch Bar into index.html + mirror byte-identically to 00_START_HERE.html
  let hubUpdated = false;
  const idxPath = path.join(absDir, 'index.html');
  const startPath = path.join(absDir, '00_START_HERE.html');
  if (fs.existsSync(idxPath) && docAudits.length > 0) {
    const origIdx = fs.readFileSync(idxPath, 'utf8');
    const newIdx = HumanQa.injectHubQaRollupWidget(origIdx, {
      hasXray: toolsRes.hasXray,
      hasCmsPack: toolsRes.hasCmsPack,
      hasBinder: fs.existsSync(path.join(absDir, 'tools', 'TITLE_II_EVIDENCE_BINDER.html')),
      hasQueue: fs.existsSync(path.join(absDir, 'tools', 'HUMAN_ACTION_QUEUE.html')),
    });
    if (newIdx !== origIdx) {
      hubUpdated = true;
      if (!opts.dryRun) {
        fs.writeFileSync(idxPath, newIdx, 'utf8');
        if (fs.existsSync(startPath)) {
          fs.writeFileSync(startPath, newIdx, 'utf8');
        }
      }
    }
  }

function refreshSha256Sums(showcaseDir) {
  const sumsPath = path.join(showcaseDir, 'SHA256SUMS.txt');
  if (!fs.existsSync(sumsPath)) return 0;
  const files = [];
  const stack = [showcaseDir];
  while (stack.length > 0) {
    const cur = stack.pop();
    const ents = fs.readdirSync(cur, { withFileTypes: true });
    for (const ent of ents) {
      if (ent.isSymbolicLink()) continue;
      const full = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === '.wrangler') continue;
        stack.push(full);
      } else if (ent.isFile()) {
        if (full === sumsPath || /\.tmp-\d+-\d+$/.test(ent.name)) continue;
        files.push(full);
      }
    }
  }
  files.sort((a, b) => a.localeCompare(b));
  const lines = files.map((fp) => {
    const h = crypto.createHash('sha256');
    const fd = fs.openSync(fp, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
    try {
      const buf = Buffer.allocUnsafe(262144);
      let n;
      while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
        h.update(n === buf.length ? buf : buf.subarray(0, n));
      }
    } finally {
      fs.closeSync(fd);
    }
    return `${h.digest('hex')}  ${path.relative(showcaseDir, fp).replace(/\\/g, '/')}`;
  });
  fs.writeFileSync(sumsPath, lines.join('\n') + '\n', 'utf8');
  return lines.length;
}

  // 5b. Heal pre-existing BEFORE_AFTER_DEMO.html iframe sandbox & stale embedded JSON
  healBeforeAfterDemo(absDir, opts.dryRun);

  // 6. Sync live stats (and guarantee index.html === 00_START_HERE.html byte identity + fresh SHA256SUMS.txt)
  if (!opts.dryRun) {
    LiveStats.syncShowcaseLiveStats(absDir);
    if (fs.existsSync(idxPath) && fs.existsSync(startPath)) {
      const idxBuf = fs.readFileSync(idxPath);
      const startBuf = fs.readFileSync(startPath);
      if (!idxBuf.equals(startBuf)) {
        fs.writeFileSync(startPath, idxBuf);
      }
    }
    refreshSha256Sums(absDir);
  }

  // 7. Run fail-closed pre-deploy validator
  let validatorOk = null;
  let validatorFailures = [];
  if (!opts.dryRun && !opts.skipValidation) {
    try {
      const out = execFileSync(process.execPath, [
        path.join(REPO_ROOT, 'dev-tools', 'validate_showcase_package.cjs'),
        '--dir', absDir,
        '--json',
      ], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
      const parsed = JSON.parse(out);
      validatorOk = Boolean(parsed.ok);
      validatorFailures = parsed.blockers || parsed.failures || [];
    } catch (err) {
      validatorOk = false;
      try {
        const parsed = JSON.parse(err.stdout || '{}');
        validatorFailures = parsed.blockers || parsed.failures || [String(err.message || 'validator failed')];
      } catch (_) {
        validatorFailures = [String(err.message || 'validator failed')];
      }
    }
  }

  return {
    showcase: baseName,
    docs: docDirs.length,
    auditsUpgraded,
    auditsPreservedRich,
    readersChanged,
    workbenchesChanged,
    toolsCreated: toolsRes.toolsCreated,
    xrayCount: toolsRes.xrayCount,
    cmsDropinCount: toolsRes.cmsDropinCount,
    hubUpdated,
    validatorOk,
    validatorFailures,
  };
}

function resolveTargets(opts) {
  if (opts.dirs.length > 0) return opts.dirs;
  if (!opts.tier) return [];
  const allDesktop = fs.readdirSync(DESKTOP_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith('AlloFlow-') && !d.name.includes('Oversized-Originals') && d.name !== 'AlloFlow-Maine-Portfolio-Hub')
    .map((d) => d.name)
    .sort();
  if (opts.tier === 'flagship') {
    return TIER1_FLAGSHIPS.map((n) => path.join(DESKTOP_ROOT, n)).filter((p) => fs.existsSync(p));
  }
  if (opts.tier === 'remaining') {
    const flagSet = new Set(TIER1_FLAGSHIPS);
    return allDesktop.filter((n) => !flagSet.has(n)).map((n) => path.join(DESKTOP_ROOT, n));
  }
  if (opts.tier === 'all') {
    return allDesktop.map((n) => path.join(DESKTOP_ROOT, n));
  }
  throw new Error(`Unknown --tier: ${opts.tier}`);
}

if (require.main === module) {
  const opts = parseArgs(process.argv);
  const targets = resolveTargets(opts);
  if (!targets.length) {
    console.error('Usage: node dev-tools/upgrade_showcase_parity.cjs --dir <dir> | --tier flagship|remaining|all [--force] [--skip-xray] [--dry-run] [--json]');
    process.exit(1);
  }
  const results = [];
  for (const dir of targets) {
    const t0 = Date.now();
    const res = upgradeShowcase(dir, opts);
    res.elapsedMs = Date.now() - t0;
    results.push(res);
    if (!opts.json) {
      console.log(
        `[v10] ${res.showcase}: docs=${res.docs} audits+=${res.auditsUpgraded} (rich=${res.auditsPreservedRich}) rt+=${res.readersChanged} wb+=${res.workbenchesChanged} tools+=${res.toolsCreated} xray=${res.xrayCount} cms=${res.cmsDropinCount} val=${res.validatorOk} (${res.elapsedMs}ms)`
      );
      if (res.validatorFailures && res.validatorFailures.length) {
        console.log('   FAILURES:', JSON.stringify(res.validatorFailures).slice(0, 400));
      }
    }
  }
  if (opts.json) {
    console.log(JSON.stringify(results, null, 2));
  }
  const bad = results.filter((r) => r.validatorOk === false);
  if (bad.length > 0) process.exitCode = 1;
}

module.exports = {
  upgradeShowcase,
  TIER1_FLAGSHIPS,
};

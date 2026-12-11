#!/usr/bin/env node
/**
 * Smart Incremental Module Sync (dev-tools/sync_changed.cjs)
 *
 * Given explicit file paths (or git-changed files when none are passed),
 * figures out which canonical build scripts need to run, mirrors the resulting
 * deliverables safely via mirror_deliverables.cjs, and runs the matching fast
 * verification checks.
 *
 * Safety rules:
 *  - Never copies shell/config files (all mirroring goes through mirror_deliverables.cjs).
 *  - Never overwrites AlloFlowANTI.txt <-> desktop/web-app/src/App.jsx (they differ in CDN vs local URLs); warns if only one changed.
 *  - Warns loudly if generated doc_pipeline_source.jsx was edited directly without remediation_modules/pipeline/* changes.
 *  - Never touches git staging/commits or reverts unrelated files.
 *
 * Usage:
 *   node dev-tools/sync_changed.cjs <file1> [file2 ...]   # sync only these files (recommended in multi-session trees)
 *   node dev-tools/sync_changed.cjs --dry-run [files...]  # print plan without writing or running anything
 *   node dev-tools/sync_changed.cjs --no-verify [files..] # build & mirror only, skip post-sync checks
 *   node dev-tools/sync_changed.cjs --fix-pairs [files..] # also sync canonical root -> desktop/web-app/src/ source pairs
 *   node dev-tools/sync_changed.cjs                       # inspect git status for modified files and sync them
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { mirrorDeliverables } = require('./mirror_deliverables.cjs');

const ROOT = path.resolve(__dirname, '..');

// First-wave view/module configs parsed directly from _build_first_wave_view_modules.js
// so this script stays in sync even if new entries are added there.
function loadFirstWaveMap(rootDir = ROOT) {
  const map = new Map();
  const builderPath = path.join(rootDir, '_build_first_wave_view_modules.js');
  if (!fs.existsSync(builderPath)) return map;
  const text = fs.readFileSync(builderPath, 'utf8');
  const entryRe = /(\w+)\s*:\s*\{[^{}]*?source\s*:\s*['"]([^'"]+)['"][^{}]*?output\s*:\s*['"]([^'"]+)['"]/g;
  let m;
  while ((m = entryRe.exec(text)) !== null) {
    const [, key, source, output] = m;
    map.set(source, { key, output });
  }
  if (map.has('host_handlers_source.jsx')) {
    map.set('word_sounds_readiness_contract.js', map.get('host_handlers_source.jsx'));
  }
  if (map.has('view_cold_path_surfaces_source.jsx')) {
    map.set('allobot_search_settings.jsx', map.get('view_cold_path_surfaces_source.jsx'));
  }
  return map;
}

const SOURCE_PAIRS = [
  { root: 'games_source.jsx', dup: 'desktop/web-app/src/games_source.jsx' },
  { root: 'adventure_source.jsx', dup: 'desktop/web-app/src/adventure_source.jsx' },
  { root: 'content_engine_source.jsx', dup: 'desktop/web-app/src/content_engine_source.jsx' },
];

const DIRECT_MIRROR_PATTERNS = [
  /^[a-z0-9_]+_module\.js$/i,
  /^ui_strings(?:_core)?\.js$/i,
  /^help_strings\.js$/i,
  /^lang\/[a-z0-9_-]+\.js$/i,
];

function normalizeInputPath(input, rootDir = ROOT) {
  const abs = path.isAbsolute(input) ? path.resolve(input) : path.resolve(rootDir, input);
  const rel = path.relative(rootDir, abs).split(path.sep).join('/');
  if (!rel || rel.startsWith('..')) return null;
  return rel;
}

function getGitChangedFiles(rootDir = ROOT) {
  try {
    const raw = execFileSync('git', ['status', '--porcelain', '-uall'], {
      cwd: rootDir,
      encoding: 'utf8',
      maxBuffer: 10 * 1024 * 1024,
    });
    const out = [];
    for (const line of raw.split(/\r?\n/)) {
      if (!line.trim()) continue;
      // Porcelain v1: XY <path> or XY <old> -> <new>
      let p = line.slice(3).trim();
      if (p.startsWith('"') && p.endsWith('"')) p = p.slice(1, -1);
      if (p.includes(' -> ')) p = p.split(' -> ').pop().trim();
      if (p) out.push(p.split(path.sep).join('/'));
    }
    return out;
  } catch (err) {
    throw new Error(`Failed to read git status: ${err.message}`);
  }
}

function planSync(rawFiles, { rootDir = ROOT, fixPairs = false } = {}) {
  const files = [...new Set((rawFiles || []).map((f) => normalizeInputPath(f, rootDir)).filter(Boolean))];
  const firstWave = loadFirstWaveMap(rootDir);

  const builds = new Map(); // id -> { cmd: [script, ...args], outputs: Set<string>, triggers: Set<string> }
  const directMirrors = new Set();
  const warnings = [];
  const pairWarnings = [];
  const checks = new Set();

  const addBuild = (id, cmd, output, trigger) => {
    if (!builds.has(id)) {
      builds.set(id, { id, cmd, outputs: new Set(), triggers: new Set() });
    }
    const entry = builds.get(id);
    if (output) entry.outputs.add(output);
    if (trigger) entry.triggers.add(trigger);
  };

  const fileSet = new Set(files);
  const hasPipelinePart = files.some((f) => f.startsWith('remediation_modules/pipeline/'));

  for (const rel of files) {
    // 1. Modular doc pipeline parts -> canonical _build_doc_pipeline_module.js
    if (rel.startsWith('remediation_modules/pipeline/') || rel === 'remediation_modules/pipeline_manifest.cjs') {
      addBuild('doc_pipeline', ['_build_doc_pipeline_module.js'], 'doc_pipeline_module.js', rel);
      checks.add('doc_pipeline_check');
      continue;
    }

    // Warn if generated doc_pipeline_source.jsx was edited directly without modular parts
    if (rel === 'doc_pipeline_source.jsx') {
      if (!hasPipelinePart) {
        warnings.push(
          'doc_pipeline_source.jsx is generated from remediation_modules/pipeline/*. Skipping _build_doc_pipeline_module.js so your edit is not overwritten — move edits into remediation_modules/pipeline/ first.'
        );
      }
      continue;
    }

    // 2. Source pair awareness (root <-> desktop/web-app/src/)
    const matchedPair = SOURCE_PAIRS.find((p) => p.root === rel || p.dup === rel);
    if (matchedPair) {
      checks.add('source_pair_drift');
      if (rel === matchedPair.dup && !fileSet.has(matchedPair.root)) {
        pairWarnings.push(
          `${matchedPair.dup} was edited without canonical root ${matchedPair.root}. Root is canonical for source pairs.`
        );
      }
    }

    // 3. First-wave builder modules
    if (firstWave.has(rel)) {
      const { key, output } = firstWave.get(rel);
      addBuild(`first_wave:${key}`, ['_build_first_wave_view_modules.js', key], output, rel);
      checks.add('free_vars');
      if (output.startsWith('view_')) checks.add('view_props');
      continue;
    }

    // 4. Standard <stem>_source.js(x) -> _build_<stem>_module.js -> <stem>_module.js
    const srcMatch = /^([a-zA-Z0-9_]+)_source\.jsx?$/.exec(rel);
    if (srcMatch) {
      const stem = srcMatch[1];
      const builder = `_build_${stem}_module.js`;
      const output = `${stem}_module.js`;
      if (fs.existsSync(path.join(rootDir, builder))) {
        addBuild(builder, [builder], output, rel);
        checks.add('free_vars');
        if (stem.startsWith('view_')) checks.add('view_props');
        continue;
      }
    }

    // 5. Build script itself edited (standard _build_<stem>_module.js)
    const buildMatch = /^_build_([a-zA-Z0-9_]+)_module\.js$/.exec(rel);
    if (buildMatch) {
      const stem = buildMatch[1];
      const output = `${stem}_module.js`;
      if (fs.existsSync(path.join(rootDir, `${stem}_source.jsx`)) || fs.existsSync(path.join(rootDir, `${stem}_source.js`))) {
        addBuild(rel, [rel], output, rel);
        checks.add('free_vars');
        if (stem.startsWith('view_')) checks.add('view_props');
        continue;
      }
    }

    // 6. Direct root deliverables (no compile step, mirror only — e.g. firestore_sync_module.js)
    if (DIRECT_MIRROR_PATTERNS.some((re) => re.test(rel)) && fs.existsSync(path.join(rootDir, rel))) {
      // Avoid double-mirroring a module that is already being rebuilt from its source
      const baseStem = rel.replace(/_module\.js$/, '');
      const hasSourceInBatch =
        fileSet.has(`${baseStem}_source.jsx`) ||
        fileSet.has(`${baseStem}_source.js`) ||
        (rel === 'doc_pipeline_module.js' && hasPipelinePart);
      if (!hasSourceInBatch) {
        directMirrors.add(rel);
      }
      continue;
    }

    // 7. Monolith / Web App shell awareness
    if (rel === 'AlloFlowANTI.txt' || rel === 'desktop/web-app/src/App.jsx') {
      checks.add('anti_canvas_compile');
      continue;
    }
  }

  // One-sided App.jsx <-> AlloFlowANTI.txt reminder
  const touchedApp = fileSet.has('desktop/web-app/src/App.jsx');
  const touchedAnti = fileSet.has('AlloFlowANTI.txt');
  if (touchedApp && !touchedAnti) {
    warnings.push(
      'desktop/web-app/src/App.jsx changed without AlloFlowANTI.txt — confirm whether the same edit should be applied to Gemini Canvas (AlloFlowANTI.txt).'
    );
  } else if (touchedAnti && !touchedApp) {
    warnings.push(
      'AlloFlowANTI.txt changed without desktop/web-app/src/App.jsx — confirm whether the same edit should be applied to the React web/desktop app.'
    );
  }

  const mirrorList = new Set(directMirrors);
  for (const b of builds.values()) {
    for (const out of b.outputs) {
      mirrorList.add(out);
    }
  }

  const orderedChecks = [];
  if (checks.has('source_pair_drift')) {
    orderedChecks.push({
      id: 'source_pair_drift',
      cmd: fixPairs ? ['dev-tools/check_source_pair_drift.js', '--fix'] : ['dev-tools/check_source_pair_drift.js'],
    });
  }
  if (checks.has('doc_pipeline_check')) {
    orderedChecks.push({ id: 'doc_pipeline_check', cmd: ['_build_doc_pipeline_module.js', '--check'] });
  }
  if (checks.has('anti_canvas_compile')) {
    orderedChecks.push({ id: 'anti_canvas_compile', cmd: ['dev-tools/check_anti_canvas_compile.cjs'] });
  }
  if (checks.has('view_props')) {
    orderedChecks.push({ id: 'view_props', cmd: ['dev-tools/check_view_props.cjs'] });
  }
  if (checks.has('free_vars')) {
    orderedChecks.push({ id: 'free_vars', cmd: ['dev-tools/check_free_vars.cjs', '--quiet'] });
  }

  return {
    files,
    builds: [...builds.values()].map((b) => ({
      id: b.id,
      cmd: b.cmd,
      outputs: [...b.outputs],
      triggers: [...b.triggers],
    })),
    mirrors: [...mirrorList],
    checks: orderedChecks,
    warnings: [...warnings, ...pairWarnings],
  };
}

function runNode(cmdArgs, rootDir = ROOT) {
  execFileSync(process.execPath, cmdArgs, {
    cwd: rootDir,
    stdio: 'inherit',
  });
}

function runSync(plan, { rootDir = ROOT, dryRun = false, noVerify = false } = {}) {
  console.log(`\n[sync_changed] Plan for ${plan.files.length} input file(s):`);
  if (plan.builds.length) {
    console.log('  Builds:');
    for (const b of plan.builds) {
      console.log(`    - node ${b.cmd.join(' ')}  (from: ${b.triggers.join(', ')})`);
    }
  } else {
    console.log('  Builds: (none)');
  }
  if (plan.mirrors.length) {
    console.log(`  Mirror (${plan.mirrors.length}): ${plan.mirrors.join(', ')}`);
  } else {
    console.log('  Mirror: (none)');
  }
  if (!noVerify && plan.checks.length) {
    console.log('  Checks:');
    for (const c of plan.checks) {
      console.log(`    - node ${c.cmd.join(' ')}`);
    }
  } else if (noVerify) {
    console.log('  Checks: (skipped via --no-verify)');
  }
  for (const w of plan.warnings) {
    console.warn(`  [WARN] ${w}`);
  }

  if (dryRun) {
    console.log('\n[sync_changed] --dry-run: no files were modified.');
    return { ok: true, dryRun: true, plan };
  }

  for (const b of plan.builds) {
    console.log(`\n[sync_changed] Building: node ${b.cmd.join(' ')}`);
    runNode(b.cmd, rootDir);
  }

  const existingMirrors = plan.mirrors.filter((m) => fs.existsSync(path.join(rootDir, m)));
  if (existingMirrors.length) {
    console.log(`\n[sync_changed] Mirroring ${existingMirrors.length} deliverable(s) via mirror_deliverables.cjs...`);
    const copied = mirrorDeliverables(existingMirrors, { rootDir });
    console.log(`[sync_changed] Mirrored ${existingMirrors.length} deliverable(s) (${copied.length} destination copies, SHA-256 verified).`);
  }

  if (!noVerify) {
    for (const c of plan.checks) {
      console.log(`\n[sync_changed] Checking: node ${c.cmd.join(' ')}`);
      runNode(c.cmd, rootDir);
    }
  }

  console.log('\n[sync_changed] Done.');
  return { ok: true, dryRun: false, plan };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let dryRun = false;
  let noVerify = false;
  let fixPairs = false;
  const positional = [];

  for (const arg of args) {
    if (arg === '--dry-run' || arg === '-n') dryRun = true;
    else if (arg === '--no-verify') noVerify = true;
    else if (arg === '--fix-pairs') fixPairs = true;
    else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node dev-tools/sync_changed.cjs [--dry-run] [--no-verify] [--fix-pairs] [file1 file2 ...]');
      process.exit(0);
    } else {
      positional.push(arg);
    }
  }

  try {
    const inputFiles = positional.length ? positional : getGitChangedFiles(ROOT);
    if (!inputFiles.length) {
      console.log('[sync_changed] No changed files detected.');
      process.exit(0);
    }
    const plan = planSync(inputFiles, { rootDir: ROOT, fixPairs });
    runSync(plan, { rootDir: ROOT, dryRun, noVerify });
  } catch (err) {
    console.error(`[sync_changed] ERROR: ${err.message}`);
    process.exit(1);
  }
}

module.exports = { planSync, runSync, loadFirstWaveMap, getGitChangedFiles };

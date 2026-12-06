#!/usr/bin/env node
'use strict';

const { execFileSync } = require('node:child_process');
const { createHash, randomBytes } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..');
const LOADER_FILES = Object.freeze([
  'AlloFlowANTI.txt',
  'desktop/web-app/src/AlloFlowANTI.txt',
  'desktop/web-app/src/App.jsx'
]);
const CDN_BASE = 'https://alloflow-cdn.pages.dev';

function usage() {
  return [
    'Usage:',
    '  node dev-tools/cache_bust_module_urls.cjs --hash=<commit> [--dry-run] <module.js> [module.js ...]',
    '  node dev-tools/cache_bust_module_urls.cjs --check [--strict-freshness] [--json]',
    '',
    'Examples:',
    '  node dev-tools/cache_bust_module_urls.cjs --hash=ecd0de779 --dry-run view_pdf_audit_module.js view_export_preview_module.js',
    '  node dev-tools/cache_bust_module_urls.cjs --check',
    '',
    'The hash must name a commit in the local repository, and each selected working',
    'module must match that commit. Only exact loadModule() URLs for root-level',
    '*_module.js files are changed. The canonical loader and both generated loader',
    'mirrors must agree before any file is written. Use --check for a read-only',
    'audit of host-mirror parity, hash resolution, and working-tree freshness.'
  ].join('\n');
}

function normalizeCommitHash(value) {
  const hash = String(value || '').trim().toLowerCase();
  if (!/^[0-9a-f]{7,40}$/.test(hash)) {
    throw new Error('Expected --hash to be a 7-40 character hexadecimal commit hash.');
  }
  return hash;
}

function normalizeModuleName(value) {
  const moduleName = String(value || '').trim();
  if (!/^[a-z0-9][a-z0-9_-]*_module\.js$/.test(moduleName)) {
    throw new Error(`Invalid module selector "${moduleName}". Use a root-level lowercase *_module.js filename.`);
  }
  return moduleName;
}

function parseArgs(argv) {
  let hashValue = '';
  let dryRun = false;
  let check = false;
  let strictFreshness = false;
  let json = false;
  const modules = [];

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--check') {
      check = true;
    } else if (arg === '--strict-freshness') {
      strictFreshness = true;
    } else if (arg === '--json') {
      json = true;
    } else if (arg === '--hash') {
      index += 1;
      if (index >= argv.length) throw new Error('--hash requires a value.');
      hashValue = argv[index];
    } else if (arg.startsWith('--hash=')) {
      hashValue = arg.slice('--hash='.length);
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      modules.push(normalizeModuleName(arg));
    }
  }

  if (check) {
    return {
      check: true,
      strictFreshness,
      json,
      dryRun: false,
      hash: '',
      modules: [...new Set(modules)]
    };
  }

  if (!hashValue) throw new Error('--hash is required.');
  if (modules.length === 0) throw new Error('Select at least one module filename.');

  return {
    check: false,
    strictFreshness: false,
    json,
    hash: normalizeCommitHash(hashValue),
    dryRun,
    modules: [...new Set(modules)]
  };
}

function verifyCommitHash(hash, root = REPO_ROOT) {
  let resolved;
  try {
    resolved = execFileSync('git', ['rev-parse', '--verify', `${hash}^{commit}`], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    }).trim().toLowerCase();
  } catch (_) {
    throw new Error(`Hash ${hash} does not resolve to a commit in this repository.`);
  }

  if (!/^[0-9a-f]{40}$/.test(resolved) || !resolved.startsWith(hash)) {
    throw new Error(`Hash ${hash} did not resolve unambiguously to the expected commit.`);
  }
  return resolved;
}

function verifySelectedModulesAtCommit(resolvedCommit, modules, root = REPO_ROOT) {
  for (const moduleName of modules) {
    try {
      execFileSync('git', ['cat-file', '-e', `${resolvedCommit}:${moduleName}`], {
        cwd: root,
        stdio: ['ignore', 'ignore', 'pipe']
      });
    } catch (_) {
      throw new Error(`${moduleName} does not exist at commit ${resolvedCommit.slice(0, 12)}.`);
    }

    try {
      execFileSync('git', ['diff', '--quiet', '--no-ext-diff', resolvedCommit, '--', moduleName], {
        cwd: root,
        stdio: ['ignore', 'ignore', 'pipe']
      });
    } catch (error) {
      if (error && error.status === 1) {
        throw new Error(`Working module ${moduleName} does not match commit ${resolvedCommit.slice(0, 12)}; commit or restore that exact module before stamping its URL.`);
      }
      throw new Error(`Could not compare working module ${moduleName} with commit ${resolvedCommit.slice(0, 12)}.`);
    }
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stampModuleVersion(content, moduleName, hash) {
  const escapedName = escapeRegex(moduleName);
  const pattern = new RegExp(
    `(loadModule\\(\\s*['"][^'"]+['"]\\s*,\\s*['"]${escapeRegex(CDN_BASE)}/${escapedName}\\?v=)([^'"\\s&]+)(['"]\\s*\\))`,
    'g'
  );
  const matches = [...content.matchAll(pattern)];
  if (matches.length !== 1) {
    throw new Error(`Expected exactly one CDN loadModule() URL for ${moduleName}; found ${matches.length}.`);
  }

  const previousHash = matches[0][2];
  return {
    content: content.replace(pattern, `$1${hash}$3`),
    previousHash,
    changed: previousHash !== hash
  };
}

function createStampPlan(root, modules, hash) {
  const files = LOADER_FILES.map((relativePath) => ({
    relativePath,
    absolutePath: path.join(root, relativePath),
    content: fs.readFileSync(path.join(root, relativePath), 'utf8')
  }));
  const canonical = files[0].content;

  for (const mirror of files.slice(1)) {
    if (mirror.content !== canonical) {
      throw new Error(`${mirror.relativePath} differs from ${LOADER_FILES[0]}; run the canonical build/mirror repair before cache-busting.`);
    }
  }

  let nextContent = canonical;
  const changes = [];
  for (const moduleName of modules) {
    const result = stampModuleVersion(nextContent, moduleName, hash);
    nextContent = result.content;
    changes.push({ moduleName, previousHash: result.previousHash, hash, changed: result.changed });
  }

  return { files, changes, nextContent, changed: nextContent !== canonical };
}
function removeTemporaryFile(io, filePath, errors) {
  try {
    io.unlinkSync(filePath);
  } catch (error) {
    if (!error || error.code !== 'ENOENT') {
      errors.push(`${path.basename(filePath)}: ${error.message}`);
    }
  }
}

function atomicWriteLoaderFiles(files, nextContent, options = {}) {
  const io = options.fs || fs;
  const token = options.token || `${process.pid}-${Date.now()}-${randomBytes(6).toString('hex')}`;
  const prepared = files.map((file) => {
    const directory = path.dirname(file.absolutePath);
    const basename = path.basename(file.absolutePath);
    return {
      ...file,
      tempPath: path.join(directory, `.${basename}.cache-bust-${token}.tmp`),
      backupPath: path.join(directory, `.${basename}.cache-bust-${token}.bak`),
      replaced: false
    };
  });
  const cleanupErrors = [];

  try {
    for (const item of prepared) {
      const mode = io.statSync(item.absolutePath).mode & 0o777;
      io.writeFileSync(item.tempPath, nextContent, { encoding: 'utf8', flag: 'wx', mode });
      if (io.readFileSync(item.tempPath, 'utf8') !== nextContent) {
        throw new Error(`Prepared loader content verification failed for ${item.relativePath}.`);
      }
      io.copyFileSync(item.absolutePath, item.backupPath, fs.constants.COPYFILE_EXCL);
    }

    for (const item of prepared) {
      io.renameSync(item.tempPath, item.absolutePath);
      item.replaced = true;
    }
  } catch (error) {
    const rollbackErrors = [];
    for (const item of [...prepared].reverse()) {
      if (!item.replaced) continue;
      try {
        io.copyFileSync(item.backupPath, item.absolutePath);
      } catch (rollbackError) {
        rollbackErrors.push(`${item.relativePath}: ${rollbackError.message}`);
      }
    }
    for (const item of prepared) {
      removeTemporaryFile(io, item.tempPath, cleanupErrors);
      removeTemporaryFile(io, item.backupPath, cleanupErrors);
    }
    const recoveryErrors = [...rollbackErrors, ...cleanupErrors];
    const recoveryDetail = recoveryErrors.length ? ` Recovery issues: ${recoveryErrors.join('; ')}` : '';
    const failure = new Error(`Atomic loader update failed: ${error.message}.${recoveryDetail}`);
    failure.cause = error;
    throw failure;
  }

  for (const item of prepared) {
    removeTemporaryFile(io, item.tempPath, cleanupErrors);
    removeTemporaryFile(io, item.backupPath, cleanupErrors);
  }
  if (cleanupErrors.length) {
    throw new Error(`Loader URLs were updated, but temporary cleanup failed: ${cleanupErrors.join('; ')}`);
  }

  return prepared.map(({ relativePath, absolutePath }) => ({ relativePath, absolutePath }));
}


function extractLoaderPins(content) {
  const pattern = new RegExp(
    `loadModule\\(\\s*['"][^'"]+['"]\\s*,\\s*['"](?:${escapeRegex(CDN_BASE)}/([a-z0-9][a-z0-9_-]*_module\\.js)\\?v=([^'"\\s&]+)|\\./([a-z0-9][a-z0-9_-]*_module\\.js))['"]\\s*\\)`,
    'g'
  );
  const pins = new Map();
  const localModules = new Set();
  const internalConflicts = [];
  for (const match of content.matchAll(pattern)) {
    const cdnMod = match[1];
    const version = match[2];
    const localMod = match[3];
    if (cdnMod) {
      if (!pins.has(cdnMod)) {
        pins.set(cdnMod, version);
      } else if (pins.get(cdnMod) !== version) {
        internalConflicts.push({ moduleName: cdnMod, versions: [pins.get(cdnMod), version] });
      }
    } else if (localMod) {
      localModules.add(localMod);
    }
  }
  return { pins, localModules, internalConflicts };
}

function checkLoaderPins(root = REPO_ROOT, options = {}) {
  const io = options.fs || fs;
  const filterSet = Array.isArray(options.modules) && options.modules.length > 0 ? new Set(options.modules) : null;
  const loaderFiles = LOADER_FILES.map((relativePath) => {
    const absolutePath = path.join(root, relativePath);
    const content = io.readFileSync(absolutePath, 'utf8');
    const extracted = extractLoaderPins(content);
    return { relativePath, absolutePath, ...extracted };
  });

  const parityErrors = [];
  const formatErrors = [];
  const canonical = loaderFiles[0];

  for (const lf of loaderFiles) {
    for (const conflict of lf.internalConflicts) {
      if (filterSet && !filterSet.has(conflict.moduleName)) continue;
      formatErrors.push(`${lf.relativePath}: conflicting ?v= pins for ${conflict.moduleName} (${conflict.versions.join(' vs ')})`);
    }
  }

  const allModules = new Set();
  for (const lf of loaderFiles) {
    for (const mod of lf.pins.keys()) {
      if (!filterSet || filterSet.has(mod)) allModules.add(mod);
    }
    for (const mod of lf.localModules) {
      if (!filterSet || filterSet.has(mod)) allModules.add(mod);
    }
  }

  const desktopMirrors = loaderFiles.slice(1);
  let desktopLocalCount = 0;
  let desktopCdnMatchedCount = 0;

  for (const mod of [...allModules].sort()) {
    const expected = canonical.pins.get(mod);
    const canonicalHasLocal = canonical.localModules.has(mod);
    if (!expected && !canonicalHasLocal) {
      parityErrors.push(`${mod}: present in desktop mirror(s) but missing from ${canonical.relativePath}`);
      continue;
    }
    // Check each desktop mirror against canonical: must be either local './mod' or exact CDN pin match.
    const mirrorStates = desktopMirrors.map((mirror) => {
      const mPin = mirror.pins.get(mod);
      const mLocal = mirror.localModules.has(mod);
      if (mPin) {
        if (expected && mPin !== expected) {
          parityErrors.push(`${mod}: ${canonical.relativePath} has ?v=${expected}, but ${mirror.relativePath} has ?v=${mPin}`);
        }
        return `cdn:${mPin}`;
      }
      if (mLocal) return 'local';
      parityErrors.push(`${mod}: present in ${canonical.relativePath} (?v=${expected || 'local'}) but missing from ${mirror.relativePath}`);
      return 'missing';
    });
    // Both desktop mirrors (desktop/web-app/src/AlloFlowANTI.txt & desktop/web-app/src/App.jsx) must agree with each other.
    if (mirrorStates.length >= 2 && mirrorStates[0] !== mirrorStates[1]) {
      parityErrors.push(`${mod}: ${desktopMirrors[0].relativePath} (${mirrorStates[0]}) differs from ${desktopMirrors[1].relativePath} (${mirrorStates[1]})`);
    } else if (mirrorStates[0] === 'local') {
      desktopLocalCount += 1;
    } else if (mirrorStates[0] && mirrorStates[0].startsWith('cdn:') && mirrorStates[0] === `cdn:${expected}`) {
      desktopCdnMatchedCount += 1;
    }
  }

  // Group canonical pins by unique ?v= token so Git resolution runs once per unique hash.
  const byPin = new Map();
  for (const mod of [...allModules].sort()) {
    const version = canonical.pins.get(mod);
    if (!version) continue;
    if (!/^[a-z0-9._-]+$/i.test(version)) {
      formatErrors.push(`${mod}: invalid ?v= token "${version}"`);
      continue;
    }
    const diskPath = path.join(root, mod);
    if (!io.existsSync(diskPath)) {
      formatErrors.push(`${mod}: pinned in loader but file is missing on disk`);
      continue;
    }
    if (!byPin.has(version)) byPin.set(version, []);
    byPin.get(version).push(mod);
  }

  const resolveCommit = options.resolveCommit || ((hash) => {
    try {
      const out = execFileSync('git', ['rev-parse', '--verify', `${hash}^{commit}`], {
        cwd: root,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe']
      }).trim().toLowerCase();
      return /^[0-9a-f]{40}$/.test(out) && out.startsWith(hash.toLowerCase()) ? out : null;
    } catch (_) {
      return null;
    }
  });

  const diffStaleModules = options.diffStaleModules || ((commit, mods) => {
    try {
      const out = execFileSync('git', ['diff', '--name-only', '--no-ext-diff', commit, '--', ...mods], {
        cwd: root,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe']
      });
      return new Set(out.split(/\r?\n/).map((line) => line.trim()).filter(Boolean));
    } catch (_) {
      return new Set(mods);
    }
  });

  const gitFresh = [];
  const gitStale = [];
  const contentShaFresh = [];
  const staleOrUnresolved = [];
  const legacyTags = [];

  for (const [version, mods] of byPin.entries()) {
    const lower = version.toLowerCase();
    if (/^[0-9a-f]{7,40}$/.test(lower)) {
      const resolvedCommit = resolveCommit(lower);
      if (resolvedCommit) {
        const changedSet = diffStaleModules(resolvedCommit, mods);
        for (const mod of mods) {
          if (changedSet.has(mod)) gitStale.push({ moduleName: mod, pin: version, commit: resolvedCommit.slice(0, 12) });
          else gitFresh.push({ moduleName: mod, pin: version, commit: resolvedCommit.slice(0, 12) });
        }
        continue;
      }
      // Fallback: check whether an 8-40 hex pin matches the working file's SHA-256 content prefix.
      for (const mod of mods) {
        const digest = createHash('sha256').update(io.readFileSync(path.join(root, mod))).digest('hex');
        if (lower.length >= 8 && digest.startsWith(lower)) {
          contentShaFresh.push({ moduleName: mod, pin: version });
        } else {
          staleOrUnresolved.push({ moduleName: mod, pin: version, workingSha8: digest.slice(0, 8) });
        }
      }
    } else {
      for (const mod of mods) {
        legacyTags.push({ moduleName: mod, pin: version });
      }
    }
  }

  let headShort = '<HEAD>';
  if (typeof options.getHeadShort === 'function') {
    headShort = options.getHeadShort(root) || '<HEAD>';
  } else {
    try {
      headShort = execFileSync('git', ['rev-parse', '--short=12', 'HEAD'], {
        cwd: root,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe']
      }).trim() || '<HEAD>';
    } catch (_) {
      headShort = '<HEAD>';
    }
  }

  const staleNames = [
    ...gitStale.map((x) => x.moduleName),
    ...staleOrUnresolved.map((x) => x.moduleName)
  ].sort();

  const suggestedCommand = staleNames.length > 0
    ? `node dev-tools/cache_bust_module_urls.cjs --hash=${headShort} ${staleNames.join(' ')}`
    : '';

  const hardErrors = [...parityErrors, ...formatErrors];
  const strictFreshness = Boolean(options.strictFreshness);
  const ok = hardErrors.length === 0 && (!strictFreshness || staleNames.length === 0);

  return {
    ok,
    strictFreshness,
    totalPinned: allModules.size,
    desktopLocalCount,
    desktopCdnMatchedCount,
    parityErrors,
    formatErrors,
    gitFresh,
    gitStale,
    contentShaFresh,
    staleOrUnresolved,
    legacyTags,
    staleModules: staleNames,
    suggestedCommand
  };
}

function run(options = {}) {
  const argv = options.argv || process.argv.slice(2);
  const root = path.resolve(options.root || REPO_ROOT);
  const log = options.log || console.log;
  const commitVerifier = options.verifyCommit || verifyCommitHash;
  const moduleVerifier = options.verifyModules || verifySelectedModulesAtCommit;
  const loaderWriter = options.writeLoaders || atomicWriteLoaderFiles;
  const args = parseArgs(argv);

  if (args.check) {
    const report = checkLoaderPins(root, {
      modules: args.modules,
      strictFreshness: args.strictFreshness,
      fs: options.fs,
      resolveCommit: options.resolveCommit,
      diffStaleModules: options.diffStaleModules,
      getHeadShort: options.getHeadShort
    });
    if (args.json) {
      log(JSON.stringify(report, null, 2));
    } else {
      log(`[cache-bust --check] Audited ${report.totalPinned} CDN loadModule() pins across ${LOADER_FILES.length} loader files.`);
      log(`  Desktop parity:       ${report.desktopLocalCount} local ./ + ${report.desktopCdnMatchedCount} matched CDN`);
      log(`  Mirror parity errors: ${report.parityErrors.length}`);
      log(`  Format/disk errors:   ${report.formatErrors.length}`);
      log(`  Fresh (git commit):   ${report.gitFresh.length}`);
      log(`  Fresh (content sha):  ${report.contentShaFresh.length}`);
      log(`  Stale (git moved):    ${report.gitStale.length}`);
      log(`  Stale/unverified hex: ${report.staleOrUnresolved.length}`);
      log(`  Legacy version tags:  ${report.legacyTags.length}`);
      for (const err of [...report.parityErrors, ...report.formatErrors]) {
        log(`  ERROR: ${err}`);
      }
      if (report.staleModules.length > 0) {
        log(`  WARN: ${report.staleModules.length} module(s) have moved since their pinned ?v= tag: ${report.staleModules.join(', ')}`);
        if (report.suggestedCommand) {
          log(`  Release command: ${report.suggestedCommand}`);
        }
      }
    }
    if (!report.ok) {
      const reasons = [];
      if (report.parityErrors.length) reasons.push(`${report.parityErrors.length} mirror parity error(s)`);
      if (report.formatErrors.length) reasons.push(`${report.formatErrors.length} pin format/missing-file error(s)`);
      if (args.strictFreshness && report.staleModules.length) reasons.push(`${report.staleModules.length} stale module pin(s) under --strict-freshness`);
      throw new Error(`CDN pin check failed: ${reasons.join(', ')}.`);
    }
    return report;
  }

  const resolvedCommit = commitVerifier(args.hash, root);

  if (!String(resolvedCommit).toLowerCase().startsWith(args.hash)) {
    throw new Error(`Hash ${args.hash} did not resolve to the expected commit.`);
  }
  moduleVerifier(resolvedCommit, args.modules, root);

  const plan = createStampPlan(root, args.modules, args.hash);
  for (const change of plan.changes) {
    log(`${change.moduleName}: ${change.previousHash} -> ${change.hash}${change.changed ? '' : ' (already current)'}`);
  }

  if (args.dryRun) {
    log(`Dry run: would update ${plan.changed ? LOADER_FILES.length : 0} loader file(s); no files written.`);
    return { ...plan, dryRun: true };
  }

  if (plan.changed) {
    loaderWriter(plan.files, plan.nextContent, options.atomicOptions);
    log(`Updated ${LOADER_FILES.length} loader files.`);
  } else {
    log('All selected module URLs already use the requested hash; no files written.');
  }
  return { ...plan, dryRun: false };
}

if (require.main === module) {
  if (process.argv.slice(2).some((arg) => arg === '--help' || arg === '-h')) {
    console.log(usage());
  } else {
    try {
      run();
    } catch (error) {
      console.error(`Error: ${error.message}`);
      console.error('');
      console.error(usage());
      process.exitCode = 1;
    }
  }
}

module.exports = {
  CDN_BASE,
  LOADER_FILES,
  atomicWriteLoaderFiles,
  checkLoaderPins,
  createStampPlan,
  extractLoaderPins,
  normalizeCommitHash,
  normalizeModuleName,
  parseArgs,
  run,
  stampModuleVersion,
  usage,
  verifyCommitHash,
  verifySelectedModulesAtCommit
};

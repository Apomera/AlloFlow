#!/usr/bin/env node
'use strict';

/**
 * prune_pages_assets.cjs
 *
 * Keeps Cloudflare Pages deployments safely below the 20,000-file and
 * 25 MiB/file hard limits by enforcing `.assetsignore` directly (since
 * Cloudflare Pages ignores `.assetsignore` during static asset validation).
 *
 * Modes:
 *   --check (default)  Read-only budget check (safe to run locally and in CI).
 *                      Uses `git ls-files` when inside a Git repo (matching what
 *                      Cloudflare Pages clones), or filesystem walk with `--fs`
 *                      or outside a Git repo. Fails if kept files > --max-files
 *                      (default 18,500) or any kept file > 25 MiB.
 *   --prune            Removes `.assetsignore`-matched files/dirs from the root
 *                      build output directory (intended as the Cloudflare Pages
 *                      build command: `node dev-tools/prune_pages_assets.cjs --prune`).
 *                      Refuses to delete unless `--yes`, `CF_PAGES=1`, or `CI=true`.
 *   --selftest         Runs isolated self-tests in a temporary directory.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cp = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_MAX_KEPT_FILES = 18500;
const CF_HARD_FILE_LIMIT = 20000;
const CF_MAX_FILE_BYTES = 25 * 1024 * 1024;

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function globToRegex(pattern) {
  let out = '^';
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern[i];
    if (ch === '*') {
      if (pattern[i + 1] === '*') {
        out += '.*';
        i += 1;
      } else {
        out += '[^/]*';
      }
    } else if (ch === '?') {
      out += '[^/]';
    } else {
      out += escapeRegex(ch);
    }
  }
  out += '$';
  return new RegExp(out);
}

function parseAssetsIgnore(text) {
  const rules = [];
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const negated = line.startsWith('!');
    let body = negated ? line.slice(1).trim() : line;
    if (!body) continue;
    body = body.replace(/^\/+/, '');
    const dirOnly = body.endsWith('/');
    if (dirOnly) body = body.replace(/\/+$/, '');
    if (!body) continue;
    const hasSlash = body.includes('/');
    const hasGlob = /[*?]/.test(body);
    const regex = hasGlob ? globToRegex(body) : null;
    rules.push({ raw: line, negated, body, dirOnly, hasSlash, hasGlob, regex });
  }
  return rules;
}

function ruleMatchesPath(rule, relPath, isDir) {
  const norm = relPath.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  if (!norm) return false;
  const segments = norm.split('/');

  if (rule.hasSlash) {
    if (rule.dirOnly) {
      if (rule.hasGlob) {
        for (let i = 1; i <= segments.length; i += 1) {
          const prefix = segments.slice(0, i).join('/');
          const prefixIsDir = i < segments.length || isDir;
          if (prefixIsDir && rule.regex.test(prefix)) return true;
        }
        return false;
      }
      if (norm === rule.body) return isDir;
      return norm.startsWith(rule.body + '/');
    }
    if (rule.hasGlob) {
      if (rule.regex.test(norm)) return true;
      for (let i = 1; i < segments.length; i += 1) {
        if (rule.regex.test(segments.slice(0, i).join('/'))) return true;
      }
      return false;
    }
    return norm === rule.body || norm.startsWith(rule.body + '/');
  }

  // Single-segment rule (e.g. `node_modules/`, `.*`, `.env*`, `AGENTS.md`).
  // In `.assetsignore` at repo root, match at root segment (and for `.*` / `.env*`
  // match dot-entries at any depth when matching basename).
  const first = segments[0];
  if (rule.dirOnly) {
    if (rule.hasGlob) {
      for (let i = 0; i < segments.length; i += 1) {
        const segIsDir = i < segments.length - 1 || isDir;
        if (segIsDir && rule.regex.test(segments[i])) return true;
      }
      return false;
    }
    if (segments.length === 1) return isDir && first === rule.body;
    return first === rule.body;
  }

  if (rule.hasGlob) {
    for (let i = 0; i < segments.length; i += 1) {
      if (rule.regex.test(segments[i])) return true;
    }
    return false;
  }

  return norm === rule.body || first === rule.body;
}

function compileMatcher(rules) {
  // Fast O(1) lookup for the hundreds of non-glob, non-negated entries in `.assetsignore`,
  // while preserving exact sequential rule order whenever any negation or glob rule applies.
  const hasNegations = rules.some((r) => r.negated);
  const exactPaths = new Set();
  const dirPrefixes = new Set();
  const fallbackRules = [];

  if (!hasNegations) {
    for (const r of rules) {
      if (!r.hasGlob) {
        if (r.dirOnly) dirPrefixes.add(r.body);
        else exactPaths.add(r.body);
      } else {
        fallbackRules.push(r);
      }
    }
    return (relPath, isDir) => {
      const norm = relPath.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
      if (!norm) return false;
      const parts = norm.split('/');
      if (parts[0] === '.git') return true;
      if (!isDir && exactPaths.has(norm)) return true;
      if (exactPaths.has(parts[0])) return true;
      if (isDir && dirPrefixes.has(norm)) return true;
      let acc = '';
      for (let i = 0; i < parts.length - (isDir ? 0 : 1); i += 1) {
        acc = i === 0 ? parts[i] : acc + '/' + parts[i];
        if (dirPrefixes.has(acc) || exactPaths.has(acc)) return true;
      }
      for (const r of fallbackRules) {
        if (ruleMatchesPath(r, norm, isDir)) return true;
      }
      return false;
    };
  }

  // Partition into ordered runs so non-glob ignore blocks are still O(1), preserving negation order.
  const stages = [];
  for (const r of rules) {
    if (!r.negated && !r.hasGlob) {
      let last = stages[stages.length - 1];
      if (!last || last.kind !== 'ignoreSet') {
        last = { kind: 'ignoreSet', exactPaths: new Set(), dirPrefixes: new Set() };
        stages.push(last);
      }
      if (r.dirOnly) last.dirPrefixes.add(r.body);
      else last.exactPaths.add(r.body);
    } else {
      stages.push({ kind: 'rule', rule: r });
    }
  }

  return (relPath, isDir) => {
    const norm = relPath.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
    if (!norm) return false;
    const parts = norm.split('/');
    if (parts[0] === '.git') return true;

    let ignored = false;
    for (const stage of stages) {
      if (stage.kind === 'rule') {
        if (ruleMatchesPath(stage.rule, norm, isDir)) {
          ignored = !stage.rule.negated;
        }
      } else if (!ignored) {
        if ((!isDir && stage.exactPaths.has(norm)) || stage.exactPaths.has(parts[0])) {
          ignored = true;
          continue;
        }
        if (isDir && stage.dirPrefixes.has(norm)) {
          ignored = true;
          continue;
        }
        let acc = '';
        for (let i = 0; i < parts.length - (isDir ? 0 : 1); i += 1) {
          acc = i === 0 ? parts[i] : acc + '/' + parts[i];
          if (stage.dirPrefixes.has(acc) || stage.exactPaths.has(acc)) {
            ignored = true;
            break;
          }
        }
      }
    }
    return ignored;
  };
}

function isIgnored(relPath, isDir, rules) {
  return compileMatcher(rules)(relPath, isDir);
}

function hasNegatedDescendant(dirRel, rules) {
  const norm = dirRel.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  const prefix = norm + '/';
  return rules.some((r) => {
    if (!r.negated) return false;
    return r.body === norm || r.body.startsWith(prefix) || norm.startsWith(r.body + '/');
  });
}

function listGitTrackedFiles(rootDir) {
  const out = cp.execFileSync('git', ['ls-files', '-z'], {
    cwd: rootDir,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  return out
    .split('\0')
    .map((p) => p.trim().replace(/\\/g, '/'))
    .filter(Boolean);
}

function walkFilesystemFiles(rootDir) {
  const files = [];
  function walk(absDir, relDir) {
    const entries = fs.readdirSync(absDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!relDir && entry.name === '.git') continue;
      const rel = relDir ? relDir + '/' + entry.name : entry.name;
      const abs = path.join(absDir, entry.name);
      if (entry.isDirectory()) {
        walk(abs, rel);
      } else if (entry.isFile() || entry.isSymbolicLink()) {
        files.push(rel);
      }
    }
  }
  walk(rootDir, '');
  return files;
}

function analyzePagesBudget(options = {}) {
  const rootDir = path.resolve(options.root || REPO_ROOT);
  const maxFiles = Number.isFinite(Number(options.maxFiles))
    ? Number(options.maxFiles)
    : DEFAULT_MAX_KEPT_FILES;
  const maxFileBytes = Number.isFinite(Number(options.maxFileBytes))
    ? Number(options.maxFileBytes)
    : CF_MAX_FILE_BYTES;
  const ignorePath = path.join(rootDir, '.assetsignore');
  if (!fs.existsSync(ignorePath)) {
    throw new Error('Missing .assetsignore at ' + ignorePath);
  }
  const rules = parseAssetsIgnore(fs.readFileSync(ignorePath, 'utf8'));

  let source = 'fs';
  let allFiles;
  if (Array.isArray(options.files)) {
    source = 'explicit';
    allFiles = options.files.map((p) => String(p).replace(/\\/g, '/'));
  } else if (options.useFs === true) {
    source = 'fs';
    allFiles = walkFilesystemFiles(rootDir);
  } else {
    const hasGitDir = fs.existsSync(path.join(rootDir, '.git'));
    if (hasGitDir) {
      try {
        allFiles = listGitTrackedFiles(rootDir);
        source = 'git';
      } catch (_) {
        allFiles = walkFilesystemFiles(rootDir);
        source = 'fs';
      }
    } else {
      allFiles = walkFilesystemFiles(rootDir);
      source = 'fs';
    }
  }

  const matcher = compileMatcher(rules);
  let keptFiles = 0;
  let prunedFiles = 0;
  const topDirCounts = new Map();
  const oversizedFiles = [];

  for (const rel of allFiles) {
    if (matcher(rel, false)) {
      prunedFiles += 1;
      continue;
    }
    const abs = path.join(rootDir, rel);
    const st = fs.lstatSync(abs, { throwIfNoEntry: false });
    if (!st || st.isDirectory()) continue;
    keptFiles += 1;
    const top = rel.includes('/') ? rel.split('/')[0] + '/' : '(root files)';
    topDirCounts.set(top, (topDirCounts.get(top) || 0) + 1);
    if (st.size > maxFileBytes) {
      oversizedFiles.push({ path: rel, bytes: st.size });
    }
  }

  const topDirectories = [...topDirCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([dir, count]) => ({ dir, count }));

  const errors = [];
  if (keptFiles > maxFiles) {
    errors.push(
      `Kept file count ${keptFiles} exceeds CI budget ${maxFiles} (Cloudflare Pages hard limit is ${CF_HARD_FILE_LIMIT}).`
    );
  }
  if (oversizedFiles.length) {
    for (const item of oversizedFiles) {
      errors.push(
        `Kept file ${item.path} is ${(item.bytes / (1024 * 1024)).toFixed(2)} MiB (Cloudflare Pages limit is ${(maxFileBytes / (1024 * 1024)).toFixed(0)} MiB).`
      );
    }
  }

  return {
    ok: errors.length === 0,
    source,
    totalFiles: keptFiles + prunedFiles,
    keptFiles,
    prunedFiles,
    maxFiles,
    hardLimit: CF_HARD_FILE_LIMIT,
    headroomToBudget: maxFiles - keptFiles,
    headroomToHardLimit: CF_HARD_FILE_LIMIT - keptFiles,
    oversizedFiles,
    topDirectories,
    errors,
  };
}

function prunePagesAssets(options = {}) {
  const rootDir = path.resolve(options.root || REPO_ROOT);
  const authorized =
    options.yes === true ||
    process.env.CF_PAGES === '1' ||
    process.env.CI === 'true';
  if (!authorized) {
    throw new Error(
      'Refusing to delete workspace files outside Cloudflare Pages / CI. Pass --yes to prune intentionally.'
    );
  }

  const ignorePath = path.join(rootDir, '.assetsignore');
  if (!fs.existsSync(ignorePath)) {
    throw new Error('Missing .assetsignore at ' + ignorePath);
  }
  // Read all rules into memory before pruning (since `.assetsignore` itself matches `.*`).
  const rules = parseAssetsIgnore(fs.readFileSync(ignorePath, 'utf8'));

  const matcher = compileMatcher(rules);
  let removedEntries = 0;

  function pruneDir(absDir, relDir) {
    const entries = fs.readdirSync(absDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!relDir && entry.name === '.git') continue;
      const rel = relDir ? relDir + '/' + entry.name : entry.name;
      const abs = path.join(absDir, entry.name);
      const isDir = entry.isDirectory();

      if (isDir) {
        if (matcher(rel, true) && !hasNegatedDescendant(rel, rules)) {
          fs.rmSync(abs, { recursive: true, force: true });
          removedEntries += 1;
          continue;
        }
        pruneDir(abs, rel);
        try {
          if (fs.readdirSync(abs).length === 0 && matcher(rel, true)) {
            fs.rmdirSync(abs);
            removedEntries += 1;
          }
        } catch (_) {}
      } else if (matcher(rel, false)) {
        fs.rmSync(abs, { force: true });
        removedEntries += 1;
      }
    }
  }

  pruneDir(rootDir, '');

  const remainingFiles = walkFilesystemFiles(rootDir);
  const maxFileBytes = Number.isFinite(Number(options.maxFileBytes))
    ? Number(options.maxFileBytes)
    : CF_MAX_FILE_BYTES;
  const oversizedFiles = [];
  for (const rel of remainingFiles) {
    const st = fs.lstatSync(path.join(rootDir, rel), { throwIfNoEntry: false });
    if (st && st.isFile() && st.size > maxFileBytes) {
      oversizedFiles.push({ path: rel, bytes: st.size });
    }
  }

  const ok = remainingFiles.length < CF_HARD_FILE_LIMIT && oversizedFiles.length === 0;
  return {
    ok,
    removedEntries,
    remainingFiles: remainingFiles.length,
    hardLimit: CF_HARD_FILE_LIMIT,
    oversizedFiles,
  };
}

function runSelftest() {
  const assert = require('node:assert/strict');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-pages-prune-'));
  try {
    const write = (rel, content = 'ok') => {
      const dest = path.join(tmp, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, content, 'utf8');
    };
    write(
      '.assetsignore',
      [
        '# test ignore',
        'node_modules/',
        'tests/',
        'reports/',
        '.*',
        '!.well-known/',
        '.env*',
        'docs/internal/',
        'NOTES.md',
      ].join('\n') + '\n'
    );
    write('index.html', '<html>ok</html>');
    write('_headers', '/*\n  X-Frame-Options: DENY\n');
    write('.well-known/security.txt', 'Contact: security@alloflow.dev\n');
    write('.env.local', 'SECRET=1');
    write('.github/workflows/ci.yml', 'name: ci');
    write('node_modules/pkg/index.js', 'module.exports = 1;');
    write('tests/a.test.js', 'test');
    write('reports/out.json', '{}');
    write('docs/teacher-guide/index.html', 'guide');
    write('docs/internal/draft.md', 'draft');
    write('NOTES.md', 'notes');

    // 1. Check mode counts accurately and leaves files untouched
    const check = analyzePagesBudget({ root: tmp, maxFiles: 5, useFs: true });
    assert.equal(check.ok, true, 'expected budget check to pass: ' + check.errors.join('; '));
    assert.equal(check.keptFiles, 4); // index.html, _headers, .well-known/security.txt, docs/teacher-guide/index.html
    assert.equal(check.prunedFiles, 8); // .assetsignore, .env.local, .github/workflows/ci.yml, node_modules/..., tests/..., reports/..., docs/internal/..., NOTES.md

    // 2. Budget ceiling fails when exceeded
    const tight = analyzePagesBudget({ root: tmp, maxFiles: 3, useFs: true });
    assert.equal(tight.ok, false);
    assert.ok(tight.errors.some((e) => e.includes('exceeds CI budget')));

    // 3. Oversized kept file fails check
    const sizeCheck = analyzePagesBudget({ root: tmp, maxFiles: 10, maxFileBytes: 4, useFs: true });
    assert.equal(sizeCheck.ok, false);
    assert.ok(sizeCheck.oversizedFiles.some((f) => f.path === 'index.html'));

    // 4. Prune refuses without --yes when outside CI/CF_PAGES
    const prevCi = process.env.CI;
    const prevCf = process.env.CF_PAGES;
    delete process.env.CI;
    delete process.env.CF_PAGES;
    try {
      assert.throws(() => prunePagesAssets({ root: tmp, yes: false }), /Refusing to delete/);
    } finally {
      if (prevCi !== undefined) process.env.CI = prevCi;
      if (prevCf !== undefined) process.env.CF_PAGES = prevCf;
    }

    // 5. Prune --yes removes ignored entries while preserving kept files & !.well-known/
    const pruned = prunePagesAssets({ root: tmp, yes: true });
    assert.equal(pruned.ok, true);
    assert.equal(pruned.remainingFiles, 4);
    assert.equal(fs.existsSync(path.join(tmp, 'index.html')), true);
    assert.equal(fs.existsSync(path.join(tmp, '_headers')), true);
    assert.equal(fs.existsSync(path.join(tmp, '.well-known/security.txt')), true);
    assert.equal(fs.existsSync(path.join(tmp, 'docs/teacher-guide/index.html')), true);
    assert.equal(fs.existsSync(path.join(tmp, 'node_modules')), false);
    assert.equal(fs.existsSync(path.join(tmp, 'tests')), false);
    assert.equal(fs.existsSync(path.join(tmp, 'reports')), false);
    assert.equal(fs.existsSync(path.join(tmp, 'docs/internal')), false);
    assert.equal(fs.existsSync(path.join(tmp, 'NOTES.md')), false);
    assert.equal(fs.existsSync(path.join(tmp, '.env.local')), false);
    assert.equal(fs.existsSync(path.join(tmp, '.github')), false);

    return { ok: true, checks: 5 };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');

  if (args.includes('--selftest')) {
    const res = runSelftest();
    if (asJson) console.log(JSON.stringify(res, null, 2));
    else console.log(`Pages asset prune selftest passed (${res.checks} checks).`);
    process.exit(0);
  }

  const maxIdx = args.indexOf('--max-files');
  const maxFiles = maxIdx >= 0 ? Number(args[maxIdx + 1]) : DEFAULT_MAX_KEPT_FILES;

  if (args.includes('--prune')) {
    try {
      const res = prunePagesAssets({ yes: args.includes('--yes') });
      if (asJson) {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(
          `Pruned ${res.removedEntries} ignored entry/entries; ${res.remainingFiles} files remain for Cloudflare Pages (limit ${res.hardLimit}).`
        );
        if (res.oversizedFiles.length) {
          console.error('Oversized files remaining (> 25 MiB):');
          res.oversizedFiles.forEach((f) => console.error(` - ${f.path} (${f.bytes} bytes)`));
        }
      }
      process.exit(res.ok ? 0 : 1);
    } catch (err) {
      console.error('prune_pages_assets error:', err.message);
      process.exit(1);
    }
  }

  const res = analyzePagesBudget({
    maxFiles,
    useFs: args.includes('--fs'),
  });
  if (asJson) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(
      `Cloudflare Pages asset budget (${res.source}): ${res.keptFiles} kept / ${res.prunedFiles} ignored ` +
      `(CI budget ${res.maxFiles}, headroom ${res.headroomToBudget}; CF hard limit ${res.hardLimit}, headroom ${res.headroomToHardLimit}).`
    );
    if (!res.ok) {
      console.error('Pages budget errors:');
      res.errors.forEach((e) => console.error(' - ' + e));
      console.error('Largest kept directories:');
      res.topDirectories.forEach((d) => console.error(` - ${d.dir}: ${d.count}`));
    }
  }
  process.exit(res.ok ? 0 : 1);
}

module.exports = {
  DEFAULT_MAX_KEPT_FILES,
  CF_HARD_FILE_LIMIT,
  CF_MAX_FILE_BYTES,
  parseAssetsIgnore,
  isIgnored,
  analyzePagesBudget,
  prunePagesAssets,
  runSelftest,
};

#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Export Hygiene Static CI Gate (Phase 5 / Track 3)
 *
 * Scans production browser modules & companion HTML apps for known export regressions:
 *  1. NOOPENER_RETURN_MISUSE — assigning the return value of `window.open(..., 'noopener...')`
 *     (WHATWG HTML forces window.open to return `null` when `noopener` is in features,
 *     silently breaking `win.document.write(...)` print popups).
 *  2. SYNC_ZERO_REVOKE — calling `URL.revokeObjectURL(...)` synchronously or with 0ms delay
 *     immediately after `a.click()` / `link.click()` (races browser download handoff).
 *  3. PARTIAL_CSV_FORMULA_GUARD — CSV cell sanitizer regexes testing `=`, `+`, `-`, `@`
 *     that omit leading `\v`, `\f`, `\u00A0`, `\uFEFF`, or `|` bypass characters.
 *  4. UNSAFE_INLINE_PRINT_HANDLER — inline `onclick="window.print()"` inside a strict
 *     `default-src 'none'` template lacking `script-src 'unsafe-inline'`.
 *  5. MISSING_NOOPENER_BLANK_LINK — `<a ... target="_blank">` or React `target: '_blank'`
 *     external links lacking `noopener` in `rel` (tabnabbing / opener-leakage defense).
 *  6. CSP_MISSING_OBJECT_NONE — non-Packets standalone print/export HTML `Content-Security-Policy`
 *     meta tags using `default-src 'none'` without explicit `object-src 'none'` defense-in-depth.
 *     (Hash-locked `packets*.html` files are still reported under `--strict` as advisories.)
 *
 * Usage:
 *   node dev-tools/check_export_hygiene.cjs
 *   node dev-tools/check_export_hygiene.cjs --json
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const JSON_MODE = process.argv.includes('--json');
const STRICT_MODE = process.argv.includes('--strict');

const SKIP_DIRS = new Set([
  '.git',
  'node_modules',
  'desktop',
  'tests',
  'test-results',
  'playwright-report',
  'vendor',
  'archive',
  'archives',
  'docs',
  'dist',
  'build',
  'coverage',
  'tmp',
  '.agent',
  '.claude',
  'dev-tools',
  'scripts',
  'services',
  'functions',
  'cloud-run-proxy',
  'cloud-run-render',
  'tools',
  'assets',
  'allopacks',
  'catalog',
  'test_prep',
  'word_audio',
  'audio_cache',
  'reading_packs',
  'data',
  'public',
  'packets_samples',
  'lang',
  'reports',
  'migration_sources',
  'export_labels',
  'mcp-testing',
  'output',
  'guide',
  'reading_library',
  'runtime_assets',
  'review_kits', // SHA256SUMS-sealed external audit showcase kits
]);

const SKIP_FILE_PATTERNS = [
  /\.min\.(?:js|css)$/i,
  /^_build_.*\.c?js$/i,
  /\.test\.[cm]?js$/i,
  /\.spec\.[cm]?js$/i,
  /^lang_pack_/i,
  /^_codex_/i,
  /^_tmp_/i,
];

// Hash-bound CBM export helpers that must stay byte-identical to packets_results_reader.js verifier
const LEGACY_HASH_LOCKED_CSV_FILES = new Set([
  'packet_check_builder.js',
]);

function collectFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
      collectFiles(path.join(dir, entry.name), out);
      continue;
    }
    if (!/\.(?:js|jsx|html)$/i.test(entry.name)) continue;
    if (SKIP_FILE_PATTERNS.some((re) => re.test(entry.name))) continue;
    out.push(path.join(dir, entry.name));
  }
  return out;
}

function csvGuardCoversLeadingWsAndPipe(line, prevContext) {
  const ctx = (prevContext || '') + '\n' + line;
  const hasPipe = /\|/.test(line);
  // JS \s and [\s]* already cover \t, \r, \n, \v, \f, \u00A0, \uFEFF per ECMAScript spec.
  // Allow additional chars inside a positive leading class (e.g. [\s\uFEFF]*), never negated ([^\s]*).
  // Also accept explicit .trim() / .replace(/^\s+/, '') on the guarded variable in the preceding lines.
  const hasLeadingWs = /(?:\/\^|\|\^)(?:\[(?!\^)[^\]]*\\s[^\]]*\]|\\s)\*(?:\[|\(\?:)/.test(line)
    || (line.includes('\\u00A0') && line.includes('\\uFEFF') && line.includes('\\v') && line.includes('\\f'))
    || /\.trim\(\)|\.replace\(\/\^\\s\+\//.test(ctx);
  return hasPipe && hasLeadingWs;
}

function scanFile(absPath) {
  const rel = path.relative(ROOT, absPath).replace(/\\/g, '/');
  const src = fs.readFileSync(absPath, 'utf8');
  const issues = [];
  const advisories = [];
  const hasCandidate = src.includes('noopener')
    || src.includes('revokeObjectURL')
    || src.includes('onclick="window.print()"')
    || src.includes('_blank')
    || (src.includes('/^') && src.includes('@'))
    || src.includes('Content-Security-Policy');
  if (!hasCandidate) return { issues, advisories };
  const lines = src.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const prevContext = lines.slice(Math.max(0, i - 3), i).join('\n');
    const lineNo = i + 1;
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('*') || line.length > 20000) continue;

    // Rule 1: assigning return value of window.open('', '_blank', '...noopener...') when used for document.write
    if (line.includes('open(') && line.includes('noopener') && /(?:var|let|const)?\s*([a-zA-Z_$][\w$]*)\s*=\s*(?:window\.)?open\s*\(\s*['"]['"]\s*,\s*['"]_blank['"]\s*,\s*['"][^'"]*\bnoopener\b[^'"]*['"]\s*\)/.test(line)) {
      issues.push({
        rule: 'NOOPENER_RETURN_MISUSE',
        file: rel,
        line: lineNo,
        snippet: trimmed.slice(0, 140),
      });
    }

    // Rule 2: 0ms setTimeout revokeObjectURL immediately on a download click
    if (line.includes('revokeObjectURL') && line.includes('setTimeout') && /setTimeout\s*\([^)]*revokeObjectURL\s*\([^)]*\)[^)]*,\s*0\s*\)/.test(line)) {
      issues.push({
        rule: 'SYNC_ZERO_REVOKE',
        file: rel,
        line: lineNo,
        snippet: trimmed.slice(0, 140),
      });
    }

    // Rule 2b (HARD CI GATE): synchronous URL.revokeObjectURL(...) immediately after a.click() without setTimeout
    if (
      line.includes('revokeObjectURL(')
      && !/setTimeout|=>|function\s*\(|onbeforeunload|pagehide/.test(line)
    ) {
      const prev2 = lines.slice(Math.max(0, i - 2), i + 1).join('\n');
      if (/\.click\s*\(\s*\)/.test(prev2) && !/setTimeout\s*\(/.test(prev2) && !/\bcatch\s*\(/.test(prev2)) {
        issues.push({
          rule: 'SYNC_IMMEDIATE_REVOKE',
          file: rel,
          line: lineNo,
          snippet: trimmed.slice(0, 140),
        });
      }
    }

    // Rule 3: bypassable CSV formula guard regex (missing leading whitespace/trim or missing pipe `|`)
    if (
      !LEGACY_HASH_LOCKED_CSV_FILES.has(rel)
      && line.includes('/^')
      && line.includes('@')
      && /["']'["']\s*\+/.test(line)
      && /\/\^[^\s/]{0,60}\[[^\]]{1,40}(?:=\+|=-\+|=\+@|\+=-|@)[^\]]{0,20}\]/.test(line)
      && !csvGuardCoversLeadingWsAndPipe(line, prevContext)
    ) {
      issues.push({
        rule: 'BYPASSABLE_CSV_FORMULA_GUARD',
        file: rel,
        line: lineNo,
        snippet: trimmed.slice(0, 140),
      });
    }

    // Rule 4 (HARD CI GATE): inline onclick="window.print()" inside a strict default-src 'none' template that lacks script-src 'unsafe-inline'
    if (line.includes('onclick="window.print()"')) {
      const localWindow = lines.slice(Math.max(0, i - 120), Math.min(lines.length, i + 10)).join('\n');
      if (/default-src\s+\\?'none\\?'/i.test(localWindow) && !/script-src\s+[^"\n]*unsafe-inline/i.test(localWindow)) {
        issues.push({
          rule: 'UNSAFE_INLINE_PRINT_HANDLER',
          file: rel,
          line: lineNo,
          snippet: trimmed.slice(0, 140),
        });
      }
    }

    // Rule 5 (HARD CI GATE): <a ... target="_blank"> or React target: '_blank' external links missing `noopener`
    if (line.includes('_blank') && !/window\.open\s*\(/.test(line)) {
      const hasHtmlBlankAnchor = /<a\b[^>]*\btarget\s*=\s*(?:\\?["'])_blank(?:\\?["'])/i.test(line);
      const hasJsBlankTarget = /\btarget\s*:\s*['"]_blank['"]/.test(line);
      if (hasHtmlBlankAnchor || hasJsBlankTarget) {
        const ctxWindow = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 4)).join(' ');
        if (!/\bnoopener\b/i.test(ctxWindow)) {
          issues.push({
            rule: 'MISSING_NOOPENER_BLANK_LINK',
            file: rel,
            line: lineNo,
            snippet: trimmed.slice(0, 140),
          });
        }
      }
    }

    // Rule 7 (HARD CI GATE for non-Packets; --strict advisory for hash-locked packets*.html):
    // explicit object-src 'none' defense-in-depth alongside default-src 'none'
    if (
      line.includes('Content-Security-Policy')
      && line.includes('default-src')
      && /http-equiv\s*=\s*(?:\\?["'])Content-Security-Policy(?:\\?["'])/i.test(line)
      && /default-src\s+\\?'none\\?'/i.test(line)
      && !/object-src\s+\\?'none\\?'/i.test(line)
    ) {
      if (!/^packets(?:-[^/]+)?\.(?:html|js)$/i.test(rel)) {
        issues.push({
          rule: 'CSP_MISSING_OBJECT_NONE',
          file: rel,
          line: lineNo,
          snippet: trimmed.slice(0, 140),
        });
      } else if (STRICT_MODE) {
        advisories.push({
          rule: 'STRICT_CSP_EXPLICIT_OBJECT_NONE',
          file: rel,
          line: lineNo,
          snippet: trimmed.slice(0, 140),
        });
      }
    }
  }

  return { issues, advisories };
}

const files = collectFiles(ROOT);
const findings = [];
const advisories = [];
for (const file of files) {
  const r = scanFile(file);
  findings.push(...r.issues);
  advisories.push(...r.advisories);
}

if (JSON_MODE) {
  console.log(JSON.stringify({ scannedFiles: files.length, findings, advisories }, null, 2));
} else if (findings.length === 0) {
  console.log(`[export-hygiene] PASS — scanned ${files.length} production files, 0 hygiene violations${STRICT_MODE ? ` (${advisories.length} strict advisories)` : ''}.`);
} else {
  console.error(`[export-hygiene] FAIL — ${findings.length} violation(s) across ${files.length} production files:`);
  for (const f of findings) {
    console.error(`  ${f.file}:${f.line} [${f.rule}] ${f.snippet}`);
  }
}

process.exit(findings.length === 0 ? 0 : 1);

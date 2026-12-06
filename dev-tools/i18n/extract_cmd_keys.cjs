#!/usr/bin/env node
// Extract the canonical English source-of-truth for the Ctrl+K command palette i18n.
// Pulls every t('cmd.X','English') / t('palette.X','English') inline-fallback pair from
// allo_commands_source.jsx, plus the dynamic palette.group.* / palette.ctx.* keys whose
// English lives in the GROUP_LABEL_FALLBACK / CONTEXT_LABEL_FALLBACK maps.
// Output: dev-tools/i18n/cmd_keys_en.json  { "cmd.open_stem_lab": "Open the STEM Lab", ... }
//
// Importable: require() returns { extractFromSource, SRC, OUT }. Run directly to (re)write OUT.
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', '..', 'allo_commands_source.jsx');
const OUT = path.join(__dirname, 'cmd_keys_en.json');

const unescape = (s) => s
  .replace(/\\u2019/g, '’').replace(/\\u2026/g, '…')
  .replace(/\\u2192/g, '→').replace(/\\n/g, '\n')
  .replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, '\\');

function parseMap(src, name) {
  const startRe = new RegExp('const\\s+' + name + '\\s*=\\s*\\{', 'm');
  const startMatch = startRe.exec(src);
  const map = {};
  if (!startMatch) return map;
  // Balanced brace scan so nested getter blocks `get foo() { return _alloS2T("k", "English"); }`
  // are captured cleanly alongside plain `foo: 'English'` entries.
  let i = startMatch.index + startMatch[0].length;
  let depth = 1;
  while (i < src.length && depth > 0) {
    const ch = src[i];
    if (ch === "'" || ch === '"') {
      const q = ch;
      i++;
      while (i < src.length && src[i] !== q) {
        if (src[i] === '\\') i++;
        i++;
      }
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) break;
    }
    i++;
  }
  const body = src.slice(startMatch.index + startMatch[0].length, i);
  const getterRe = /\bget\s+(\w+)\s*\(\s*\)\s*\{\s*return\s+[A-Za-z_$][\w$]*\(\s*['"][^'"]*['"]\s*,\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")\s*\)\s*;?\s*\}/g;
  let e;
  while ((e = getterRe.exec(body)) !== null) {
    map[e[1]] = unescape(e[2] !== undefined ? e[2] : e[3]);
  }
  const entryRe = /(?:^|[,{\s])(\w+)\s*:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g;
  while ((e = entryRe.exec(body)) !== null) {
    if (!(e[1] in map)) map[e[1]] = unescape(e[2] !== undefined ? e[2] : e[3]);
  }
  return map;
}

// Returns a key-sorted { "cmd.x": "English", ... } object extracted from the source.
function extractFromSource(srcPath) {
  const src = fs.readFileSync(srcPath || SRC, 'utf8');
  const out = {};
  // 1) Inline fallbacks for cmd.*/palette.* literal keys.
  //
  // Both the KEY and the VALUE may be single- or double-quoted, and the call is
  // either t(key, english) or tx(ctx, key, english). Earlier this list held only
  // the two single-quoted-KEY forms of t(), which hid 94 keys: 92 written as
  // t("cmd.x", "English") and 4 reached through tx(ctx, 'cmd.x', 'English'),
  // among them cmd.unknown and cmd.param_required. A key that never lands in the
  // manifest is a key no translator is ever shown, and audit_cmd_hand_sources
  // reports any hand translation of it as an orphan.
  //
  // Built from a matrix so adding a call form later is one entry, not four
  // near-identical regexes. `\b` before t\( keeps tx( out of the t( patterns.
  const KEY = '((?:cmd|palette)\\.[a-z0-9_.]+)';
  const STR = (q) => q + '((?:[^' + q + '\\\\]|\\\\.)*)' + q;
  const patterns = [];
  for (const call of ['\\bt\\(\\s*', '\\btx\\(\\s*[A-Za-z_$][\\w$]*\\s*,\\s*']) {
    for (const kq of ["'", '"']) {
      for (const vq of ["'", '"']) {
        patterns.push(new RegExp(call + kq + KEY + kq + '\\s*,\\s*' + STR(vq) + '\\s*\\)', 'g'));
      }
    }
  }
  for (const re of patterns) {
    let m;
    while ((m = re.exec(src)) !== null) { if (!(m[1] in out)) out[m[1]] = unescape(m[2]); }
  }
  // 2) Dynamic palette.group.<g> / palette.ctx.<c> — English from the *_FALLBACK maps.
  const groups = parseMap(src, 'GROUP_LABEL_FALLBACK');
  for (const g of Object.keys(groups)) out['palette.group.' + g] = groups[g];
  const ctx = parseMap(src, 'CONTEXT_LABEL_FALLBACK');
  for (const c of Object.keys(ctx)) out['palette.ctx.' + c] = ctx[c];
  const sorted = {};
  for (const k of Object.keys(out).sort()) sorted[k] = out[k];
  return sorted;
}

function writeManifest() {
  const sorted = extractFromSource(SRC);
  fs.writeFileSync(OUT, JSON.stringify(sorted, null, 2) + '\n', 'utf8');
  const cmdN = Object.keys(sorted).filter((k) => k.startsWith('cmd.')).length;
  const palN = Object.keys(sorted).filter((k) => k.startsWith('palette.')).length;
  console.log(`[extract_cmd_keys] ${Object.keys(sorted).length} keys -> ${path.relative(process.cwd(), OUT)}`);
  console.log(`  cmd.*: ${cmdN}   palette.*: ${palN}`);
}

module.exports = { extractFromSource, SRC, OUT };
if (require.main === module) writeManifest();

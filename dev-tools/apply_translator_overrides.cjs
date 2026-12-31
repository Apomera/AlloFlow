#!/usr/bin/env node
// dev-tools/apply_translator_overrides.cjs
//
// Imports fluent/native reviewer overrides from a translator review CSV
// (default: docs/i18n/translator_review_166_keys.csv), validates every
// {placeholder} token against English ui_strings_core.js, patches lang/<slug>.js,
// mirrors updated packs to desktop/web-app/public/lang/ and desktop/web-app/build/lang/
// (SHA-256 verified), and refreshes lang/manifest.json.
//
// Usage:
//   node dev-tools/apply_translator_overrides.cjs [--csv=path] [--locale=slug] [--only-verified] [--dry-run]
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const cp = require('node:child_process');

const DEFAULT_ROOT = path.resolve(__dirname, '..');

function parseCsv(text) {
  const clean = String(text || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      row.push(field);
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0] !== '') rows.push(row);
  }
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols, idx) => {
    const obj = { __line: idx + 2 };
    for (let i = 0; i < header.length; i++) obj[header[i]] = cols[i] ?? '';
    return obj;
  });
}

function getPath(obj, dotKey) {
  return String(dotKey || '').split('.').reduce((acc, part) => (acc && typeof acc === 'object' ? acc[part] : undefined), obj);
}

function setPath(obj, dotKey, value) {
  const parts = String(dotKey || '').split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (!cur[p] || typeof cur[p] !== 'object' || Array.isArray(cur[p])) cur[p] = {};
    cur = cur[p];
  }
  cur[parts[parts.length - 1]] = value;
}

function extractPlaceholders(str) {
  return [...new Set((String(str || '').match(/\{[a-zA-Z0-9_]+\}/g) || []))].sort();
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function atomicWrite(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.override-${process.pid}-${Math.random().toString(36).slice(2, 6)}.tmp`;
  try {
    fs.writeFileSync(tmp, content, 'utf8');
    fs.renameSync(tmp, filePath);
  } finally {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }
}

function applyTranslatorOverrides(options = {}) {
  const root = path.resolve(options.root || DEFAULT_ROOT);
  const csvPath = path.resolve(root, options.csvPath || 'docs/i18n/translator_review_166_keys.csv');
  const localeFilter = options.locale ? String(options.locale).trim().toLowerCase() : '';
  const onlyVerified = Boolean(options.onlyVerified);
  const dryRun = Boolean(options.dryRun);
  const skipManifest = Boolean(options.skipManifest);

  if (!fs.existsSync(csvPath)) {
    throw new Error(`Review CSV not found: ${csvPath}`);
  }
  const uiCorePath = path.join(root, 'ui_strings_core.js');
  const uiCore = fs.existsSync(uiCorePath)
    ? JSON.parse(fs.readFileSync(uiCorePath, 'utf8').replace(/^\uFEFF/, ''))
    : {};

  const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'));
  const pendingByLocale = new Map();
  const errors = [];

  for (const row of rows) {
    const slug = String(row.Locale || '').trim().toLowerCase();
    const key = String(row.Key || '').trim();
    const override = String(row.Native_Reviewer_Override || '').trim();
    const verifiedFlag = String(row.Reviewer_Verified || '').trim().toUpperCase();
    if (!override) continue;
    if (localeFilter && slug !== localeFilter) continue;
    if (onlyVerified && !['VERIFIED', 'YES', 'TRUE', 'APPROVED', '1'].includes(verifiedFlag)) continue;
    if (!/^[a-z0-9_]+$/.test(slug)) {
      errors.push(`Line ${row.__line}: invalid locale slug "${slug}"`);
      continue;
    }
    if (!key || !/^[a-zA-Z0-9_.-]+$/.test(key)) {
      errors.push(`Line ${row.__line}: invalid key "${key}"`);
      continue;
    }
    if (override === key) {
      errors.push(`Line ${row.__line} (${slug} ${key}): override cannot be raw dot-key`);
      continue;
    }
    if (/<script\b/i.test(override)) {
      errors.push(`Line ${row.__line} (${slug} ${key}): disallowed <script> tag`);
      continue;
    }
    const enSource = getPath(uiCore, key) || String(row.English || '');
    const expectedPh = extractPlaceholders(enSource);
    const actualPh = extractPlaceholders(override);
    if (expectedPh.join(',') !== actualPh.join(',')) {
      errors.push(`Line ${row.__line} (${slug} ${key}): placeholder mismatch — expected [${expectedPh.join(', ')}], got [${actualPh.join(', ')}]`);
      continue;
    }
    if (!pendingByLocale.has(slug)) pendingByLocale.set(slug, []);
    pendingByLocale.get(slug).push({ key, override, line: row.__line });
  }

  if (errors.length) {
    const err = new Error(`Translator override validation failed (${errors.length} error(s)):\n` + errors.map((e) => '  - ' + e).join('\n'));
    err.validationErrors = errors;
    throw err;
  }

  const summary = {
    csvPath,
    dryRun,
    localesTouched: [],
    overridesApplied: 0,
    unchanged: 0,
    mirroredFiles: 0,
  };

  if (pendingByLocale.size === 0) return summary;

  const pubLangDir = path.join(root, 'desktop', 'web-app', 'public', 'lang');
  const buildLangDir = path.join(root, 'desktop', 'web-app', 'build', 'lang');
  const hasPubLang = fs.existsSync(pubLangDir);
  const hasBuildLang = fs.existsSync(buildLangDir);

  for (const [slug, edits] of pendingByLocale.entries()) {
    const rootPackPath = path.join(root, 'lang', `${slug}.js`);
    if (!fs.existsSync(rootPackPath)) {
      throw new Error(`Language pack not found for locale "${slug}": ${rootPackPath}`);
    }
    const packObj = JSON.parse(fs.readFileSync(rootPackPath, 'utf8').replace(/^\uFEFF/, ''));
    let changedInLocale = 0;
    for (const { key, override } of edits) {
      const current = getPath(packObj, key);
      if (current === override) {
        summary.unchanged++;
        continue;
      }
      setPath(packObj, key, override);
      changedInLocale++;
      summary.overridesApplied++;
    }
    if (changedInLocale === 0) continue;
    summary.localesTouched.push({ slug, changed: changedInLocale });
    if (dryRun) continue;

    const serialized = JSON.stringify(packObj, null, 2) + '\n';
    const digest = sha256(Buffer.from(serialized, 'utf8'));
    atomicWrite(rootPackPath, serialized);
    if (hasPubLang) {
      const pubTarget = path.join(pubLangDir, `${slug}.js`);
      atomicWrite(pubTarget, serialized);
      if (sha256(fs.readFileSync(pubTarget)) !== digest) throw new Error(`Public mirror hash mismatch for ${slug}.js`);
      summary.mirroredFiles++;
    }
    if (hasBuildLang) {
      const buildTarget = path.join(buildLangDir, `${slug}.js`);
      atomicWrite(buildTarget, serialized);
      if (sha256(fs.readFileSync(buildTarget)) !== digest) throw new Error(`Build mirror hash mismatch for ${slug}.js`);
      summary.mirroredFiles++;
    }
  }

  if (!dryRun && !skipManifest && summary.localesTouched.length > 0) {
    const manifestScript = path.join(root, 'dev-tools', 'update_lang_manifest.cjs');
    if (fs.existsSync(manifestScript)) {
      cp.execFileSync(process.execPath, [manifestScript], { cwd: root, stdio: 'pipe' });
      const rootManifest = path.join(root, 'lang', 'manifest.json');
      if (hasBuildLang && fs.existsSync(rootManifest)) {
        fs.copyFileSync(rootManifest, path.join(buildLangDir, 'manifest.json'));
      }
    }
  }

  return summary;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const getFlag = (prefix) => {
    const hit = args.find((a) => a.startsWith(prefix + '='));
    return hit ? hit.slice(prefix.length + 1) : '';
  };
  try {
    const res = applyTranslatorOverrides({
      csvPath: getFlag('--csv') || undefined,
      locale: getFlag('--locale') || undefined,
      onlyVerified: args.includes('--only-verified'),
      dryRun: args.includes('--dry-run'),
    });
    if (res.localesTouched.length === 0) {
      console.log(`[apply-translator-overrides] No pending Native_Reviewer_Override changes found (${res.unchanged} already matching).`);
    } else {
      console.log(`[apply-translator-overrides] ${res.dryRun ? 'DRY RUN — ' : ''}${res.overridesApplied} override(s) across ${res.localesTouched.length} locale(s), ${res.mirroredFiles} mirror file(s) verified.`);
      for (const item of res.localesTouched) console.log(`  - ${item.slug}: ${item.changed} key(s)`);
    }
  } catch (err) {
    console.error('[apply-translator-overrides] FAIL:', err.message);
    process.exit(1);
  }
}

module.exports = { parseCsv, applyTranslatorOverrides, extractPlaceholders };

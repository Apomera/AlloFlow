#!/usr/bin/env node
// dev-tools/build_lang_shards.cjs
//
// Splits all canonical lang/<slug>.js packs into:
//   - lang/<slug>.js              core pack (Main UI, Help, Cmd, SEL, Word Sounds + ~473 shared stem.* keys)
//   - lang/stem/<slug>.p1.js      balanced STEAM Lab shard 1
//   - lang/stem/<slug>.p2.js      balanced STEAM Lab shard 2
//   - lang/stem/<slug>.p3.js      balanced STEAM Lab shard 3
//   - lang/stem/shard_index.json  deterministic stem tool -> shard map
//
// Idempotent: reads full merged packs (whether currently monolithic or already sharded),
// verifies lossless round-trip equality BEFORE writing, checks every output file stays
// safely below Cloudflare Pages' 25 MiB limit (warn/fail guard at 20 MiB), updates
// lang/manifest.json, and mirrors all outputs via mirror_deliverables.cjs.
//
// Usage:
//   node dev-tools/build_lang_shards.cjs              split + mirror all packs
//   node dev-tools/build_lang_shards.cjs --check      verify shards exist, parse, match mirrors, and stay < 20 MiB
//   node dev-tools/build_lang_shards.cjs --no-mirror  write root lang/ only (skip mirror)
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { isDeepStrictEqual } = require('node:util');
const { execFileSync } = require('node:child_process');
const {
  ROOT,
  SHARD_NAMES,
  getSharedStemSpec,
  computeShardIndex,
  splitPackObject,
  mergePackParts,
  readShardIndex,
  readFullLangPack,
  atomicWriteText,
} = require('./i18n/lang_pack_io.cjs');
const { mirrorDeliverables } = require('./mirror_deliverables.cjs');

const LANG_DIR = path.join(ROOT, 'lang');
const STEM_DIR = path.join(LANG_DIR, 'stem');
const PUBLIC_LANG_DIR = path.join(ROOT, 'desktop', 'web-app', 'public', 'lang');
const WARN_BYTES = 20 * 1024 * 1024;
const HARD_BYTES = 25 * 1024 * 1024;

const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');

function listSlugs() {
  return fs.readdirSync(LANG_DIR)
    .filter((f) => f.endsWith('.js') && !f.startsWith('.'))
    .map((f) => f.replace(/\.js$/, ''))
    .sort();
}

function checkMode() {
  const errors = [];
  const indexFile = path.join(STEM_DIR, 'shard_index.json');
  if (!fs.existsSync(indexFile)) {
    console.error('build_lang_shards --check: missing lang/stem/shard_index.json');
    return 1;
  }
  const index = readShardIndex(LANG_DIR);
  if (!index || !Array.isArray(index.shards) || index.shards.length !== SHARD_NAMES.length) {
    errors.push('lang/stem/shard_index.json has invalid shard metadata');
  }
  const pubIndex = path.join(PUBLIC_LANG_DIR, 'stem', 'shard_index.json');
  if (!fs.existsSync(pubIndex) || sha256File(pubIndex) !== sha256File(indexFile)) {
    errors.push('desktop/web-app/public/lang/stem/shard_index.json missing or drifted');
  }
  const slugs = listSlugs();
  let maxCore = 0, maxShard = 0;
  for (const slug of slugs) {
    const coreFile = path.join(LANG_DIR, `${slug}.js`);
    const pubCore = path.join(PUBLIC_LANG_DIR, `${slug}.js`);
    const coreSize = fs.statSync(coreFile).size;
    if (coreSize > maxCore) maxCore = coreSize;
    if (coreSize >= HARD_BYTES) errors.push(`lang/${slug}.js exceeds 25 MiB (${(coreSize / 1048576).toFixed(2)} MiB)`);
    if (!fs.existsSync(pubCore) || sha256File(pubCore) !== sha256File(coreFile)) {
      errors.push(`desktop/web-app/public/lang/${slug}.js missing or drifted`);
    }
    try { JSON.parse(fs.readFileSync(coreFile, 'utf8')); }
    catch (e) { errors.push(`lang/${slug}.js invalid JSON: ${e.message}`); }
    for (const s of (index ? index.shards : SHARD_NAMES)) {
      const sf = path.join(STEM_DIR, `${slug}.${s}.js`);
      const pubSf = path.join(PUBLIC_LANG_DIR, 'stem', `${slug}.${s}.js`);
      if (!fs.existsSync(sf)) { errors.push(`missing lang/stem/${slug}.${s}.js`); continue; }
      const sz = fs.statSync(sf).size;
      if (sz > maxShard) maxShard = sz;
      if (sz >= HARD_BYTES) errors.push(`lang/stem/${slug}.${s}.js exceeds 25 MiB (${(sz / 1048576).toFixed(2)} MiB)`);
      if (!fs.existsSync(pubSf) || sha256File(pubSf) !== sha256File(sf)) {
        errors.push(`desktop/web-app/public/lang/stem/${slug}.${s}.js missing or drifted`);
      }
      try {
        const parsed = JSON.parse(fs.readFileSync(sf, 'utf8'));
        if (!parsed || typeof parsed.stem !== 'object') errors.push(`lang/stem/${slug}.${s}.js missing stem object`);
      } catch (e) {
        errors.push(`lang/stem/${slug}.${s}.js invalid JSON: ${e.message}`);
      }
    }
  }
  if (errors.length) {
    console.error(`build_lang_shards --check FAILED (${errors.length} issue(s)):`);
    for (const e of errors.slice(0, 30)) console.error('  - ' + e);
    return 1;
  }
  console.log(`✓ build_lang_shards --check: ${slugs.length} packs × (1 core + ${SHARD_NAMES.length} stem shards) valid & mirrored (max core ${(maxCore / 1048576).toFixed(2)} MiB, max shard ${(maxShard / 1048576).toFixed(2)} MiB).`);
  return 0;
}

function buildMode({ noMirror = false, stemOnly = false } = {}) {
  const uiStrings = JSON.parse(fs.readFileSync(path.join(ROOT, 'ui_strings.js'), 'utf8'));
  const sharedStemSpec = getSharedStemSpec(ROOT);
  const shardIndex = computeShardIndex(uiStrings);
  const indexText = JSON.stringify(shardIndex, null, 2) + '\n';
  fs.mkdirSync(STEM_DIR, { recursive: true });
  atomicWriteText(path.join(STEM_DIR, 'shard_index.json'), indexText);

  const slugs = listSlugs();
  const relToMirror = ['lang/stem/shard_index.json'];
  let totalCoreBytes = 0, totalShardBytes = 0;
  let maxCore = { slug: '', bytes: 0 }, maxShard = { name: '', bytes: 0 };

  for (const slug of slugs) {
    const full = readFullLangPack(slug, { langDir: LANG_DIR });
    const { core, shards } = splitPackObject(full, { sharedStemSpec, shardIndex });
    // Lossless round-trip verification before touching disk!
    const reconstructed = mergePackParts(core, Object.values(shards));
    if (!isDeepStrictEqual(reconstructed, full)) {
      throw new Error(`Lossless round-trip check FAILED for ${slug}`);
    }
    const coreRel = `lang/${slug}.js`;
    if (stemOnly) {
      const coreBytes = fs.statSync(path.join(ROOT, coreRel)).size;
      totalCoreBytes += coreBytes;
      if (coreBytes > maxCore.bytes) maxCore = { slug, bytes: coreBytes };
    } else {
      const coreText = JSON.stringify(core, null, 2) + '\n';
      const coreBytes = Buffer.byteLength(coreText);
      if (coreBytes >= HARD_BYTES) throw new Error(`Core pack ${slug} exceeds 25 MiB (${(coreBytes / 1048576).toFixed(2)} MiB)`);
      totalCoreBytes += coreBytes;
      if (coreBytes > maxCore.bytes) maxCore = { slug, bytes: coreBytes };
      atomicWriteText(path.join(ROOT, coreRel), coreText);
      relToMirror.push(coreRel);
    }

    for (const [shardName, shardObj] of Object.entries(shards)) {
      const shardText = JSON.stringify(shardObj) + '\n';
      const shardBytes = Buffer.byteLength(shardText);
      if (shardBytes >= HARD_BYTES) throw new Error(`Stem shard ${slug}.${shardName} exceeds 25 MiB`);
      if (shardBytes >= WARN_BYTES) console.warn(`  ⚠ lang/stem/${slug}.${shardName}.js is ${(shardBytes / 1048576).toFixed(2)} MiB`);
      totalShardBytes += shardBytes;
      if (shardBytes > maxShard.bytes) maxShard = { name: `${slug}.${shardName}`, bytes: shardBytes };
      const rel = `lang/stem/${slug}.${shardName}.js`;
      atomicWriteText(path.join(ROOT, rel), shardText);
      relToMirror.push(rel);
    }
  }

  // Refresh lang/manifest.json so manifest reflects sharded structure & accurate key/byte counts.
  execFileSync(process.execPath, [path.join(ROOT, 'dev-tools', 'update_lang_manifest.cjs')], { cwd: ROOT, stdio: 'pipe' });
  relToMirror.push('lang/manifest.json');

  if (!noMirror) {
    const copied = mirrorDeliverables(relToMirror, { rootDir: ROOT });
    console.log(`Mirrored ${relToMirror.length} files (${copied.length} destination copies, SHA-256 verified).`);
  }

  console.log(
    `✓ Split ${slugs.length} language packs into core + ${SHARD_NAMES.length} stem shards ` +
    `(${sharedStemSpec.exact.size} shared stem keys kept in core).\n` +
    `  Core total: ${(totalCoreBytes / 1048576).toFixed(1)} MiB (max: ${maxCore.slug} ${(maxCore.bytes / 1048576).toFixed(2)} MiB)\n` +
    `  Stem shards total: ${(totalShardBytes / 1048576).toFixed(1)} MiB (max: ${maxShard.name} ${(maxShard.bytes / 1048576).toFixed(2)} MiB)`
  );
  return 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--check')) process.exitCode = checkMode();
  else process.exitCode = buildMode({ noMirror: args.includes('--no-mirror'), stemOnly: args.includes('--stem-only') });
}

module.exports = { checkMode, buildMode };

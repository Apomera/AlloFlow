#!/usr/bin/env node
'use strict';

/**
 * Zero-dependency CycloneDX 1.5 SBOM generator for AlloFlow.
 *
 * Reads checked-in npm package-lock.json files (lockfileVersion 2/3) without
 * installing packages or running lifecycle scripts, and emits a deterministic
 * CycloneDX 1.5 JSON SBOM with Package URLs (PURLs), licenses, cryptographic
 * integrity digests, and dependency edges.
 *
 * Usage:
 *   node dev-tools/generate_sbom.cjs --scopes=desktop,desktop/web-app --out=desktop/dist/AlloFlow-Desktop-sbom.cdx.json
 *   node dev-tools/generate_sbom.cjs --verify desktop/dist/AlloFlow-Desktop-sbom.cdx.json
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const REPO_ROOT = path.resolve(__dirname, '..');

function safeJsonParse(raw) {
  return JSON.parse(String(raw || '').replace(/^\uFEFF/, ''), (k, v) => (
    k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v
  ));
}

function splitPackageName(fullName) {
  if (typeof fullName !== 'string' || !fullName) return { group: '', name: '' };
  if (fullName.startsWith('@')) {
    const slash = fullName.indexOf('/');
    if (slash > 1 && slash < fullName.length - 1) {
      return { group: fullName.slice(0, slash), name: fullName.slice(slash + 1) };
    }
  }
  return { group: '', name: fullName };
}

function makeNpmPurl(fullName, version) {
  const { group, name } = splitPackageName(fullName);
  const encVer = encodeURIComponent(String(version || ''));
  if (group) {
    return `pkg:npm/${encodeURIComponent(group)}/${encodeURIComponent(name)}@${encVer}`;
  }
  return `pkg:npm/${encodeURIComponent(name)}@${encVer}`;
}

function parseIntegrity(integrity) {
  if (typeof integrity !== 'string' || !integrity.trim()) return [];
  const algMap = {
    sha512: 'SHA-512',
    sha384: 'SHA-384',
    sha256: 'SHA-256',
    sha1: 'SHA-1',
  };
  const out = [];
  for (const token of integrity.trim().split(/\s+/)) {
    const idx = token.indexOf('-');
    if (idx <= 0) continue;
    const prefix = token.slice(0, idx).toLowerCase();
    const alg = algMap[prefix];
    if (!alg) continue;
    try {
      const buf = Buffer.from(token.slice(idx + 1), 'base64');
      if (buf.length > 0) {
        out.push({ alg, content: buf.toString('hex') });
      }
    } catch (_) {
      // Ignore malformed integrity token
    }
  }
  return out;
}

function parseLicenseField(license) {
  if (typeof license !== 'string' || !license.trim()) return [];
  const cleaned = license.trim();
  if (/^[A-Za-z0-9.+_-]+$/.test(cleaned)) {
    return [{ license: { id: cleaned } }];
  }
  return [{ expression: cleaned }];
}

function packageNameFromLockKey(lockKey, entry) {
  if (entry && typeof entry.name === 'string' && entry.name.trim()) {
    return entry.name.trim();
  }
  const marker = 'node_modules/';
  const idx = lockKey.lastIndexOf(marker);
  if (idx >= 0) {
    return lockKey.slice(idx + marker.length);
  }
  return '';
}

function deterministicUuid(seedText) {
  const hex = crypto.createHash('sha256').update(seedText, 'utf8').digest('hex').slice(0, 32).split('');
  hex[12] = '5';
  hex[16] = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  const s = hex.join('');
  return `urn:uuid:${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20, 32)}`;
}

function generateSbom(options = {}) {
  const repoRoot = options.repoRoot ? path.resolve(options.repoRoot) : REPO_ROOT;
  const scopes = Array.isArray(options.scopes) && options.scopes.length
    ? options.scopes
    : ['desktop', 'desktop/web-app'];
  const includeDev = options.includeDev !== false;

  const rootPkgPath = path.join(repoRoot, scopes[0] === 'root' || scopes[0] === '.' ? '' : scopes[0], 'package.json');
  const rootPkg = fs.existsSync(rootPkgPath) ? safeJsonParse(fs.readFileSync(rootPkgPath, 'utf8')) : {};
  const appName = options.name || rootPkg.name || 'alloflow-desktop';
  const appVersion = options.version || rootPkg.version || '0.0.0';
  const appRef = makeNpmPurl(appName, appVersion);

  const componentMap = new Map();
  const rootDependsOn = new Set();
  const lockDigests = [];

  for (const rawScope of scopes) {
    const scopeDir = (rawScope === 'root' || rawScope === '.') ? '' : rawScope.replace(/^\/+|\/+$/g, '');
    const lockRel = scopeDir ? `${scopeDir}/package-lock.json` : 'package-lock.json';
    const lockPath = path.join(repoRoot, lockRel);
    if (!fs.existsSync(lockPath)) {
      throw new Error(`Lockfile not found for scope "${rawScope}": ${lockPath}`);
    }
    const rawLock = fs.readFileSync(lockPath, 'utf8');
    lockDigests.push(`${lockRel}:${crypto.createHash('sha256').update(rawLock, 'utf8').digest('hex')}`);
    const lock = safeJsonParse(rawLock);
    const packages = lock && typeof lock.packages === 'object' && lock.packages ? lock.packages : {};
    const rootEntry = packages[''] || {};
    const directNames = new Set([
      ...Object.keys(rootEntry.dependencies || {}),
      ...Object.keys(rootEntry.optionalDependencies || {}),
      ...(includeDev ? Object.keys(rootEntry.devDependencies || {}) : []),
    ]);

    for (const [lockKey, entry] of Object.entries(packages)) {
      if (!lockKey || !entry || typeof entry !== 'object') continue;
      if (entry.link === true) continue;
      if (!includeDev && entry.dev === true && !entry.inBundle) continue;
      const pkgName = packageNameFromLockKey(lockKey, entry);
      const version = typeof entry.version === 'string' ? entry.version.trim() : '';
      if (!pkgName || !version) continue;

      const purl = makeNpmPurl(pkgName, version);
      const isDirect = lockKey === `node_modules/${pkgName}` && directNames.has(pkgName);
      if (isDirect) rootDependsOn.add(purl);

      const existing = componentMap.get(purl);
      if (existing) {
        if (!existing._scopes.has(lockRel)) existing._scopes.add(lockRel);
        if (entry.dev !== true) existing._devOnly = false;
        if (entry.optional !== true) existing._optionalOnly = false;
        continue;
      }

      const { group, name } = splitPackageName(pkgName);
      const hashes = parseIntegrity(entry.integrity);
      const licenses = parseLicenseField(entry.license);
      const comp = {
        type: 'library',
        'bom-ref': purl,
        ...(group ? { group } : {}),
        name,
        version,
        purl,
        ...(hashes.length ? { hashes } : {}),
        ...(licenses.length ? { licenses } : {}),
        _scopes: new Set([lockRel]),
        _devOnly: entry.dev === true,
        _optionalOnly: entry.optional === true,
      };
      componentMap.set(purl, comp);
    }
  }

  const components = [...componentMap.values()]
    .sort((a, b) => a.purl.localeCompare(b.purl))
    .map((c) => {
      const out = {
        type: c.type,
        'bom-ref': c['bom-ref'],
        ...(c.group ? { group: c.group } : {}),
        name: c.name,
        version: c.version,
        scope: c._optionalOnly ? 'optional' : 'required',
        purl: c.purl,
        ...(c.hashes ? { hashes: c.hashes } : {}),
        ...(c.licenses ? { licenses: c.licenses } : {}),
        properties: [
          { name: 'alloflow:lockfiles', value: [...c._scopes].sort().join(',') },
          { name: 'alloflow:devOnly', value: String(c._devOnly) },
        ],
      };
      return out;
    });

  const serialNumber = deterministicUuid(`${appRef}|${lockDigests.sort().join('|')}`);
  const timestamp = options.timestamp || new Date().toISOString();

  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    serialNumber,
    version: 1,
    metadata: {
      timestamp,
      tools: [
        {
          vendor: 'AlloFlow',
          name: 'dev-tools/generate_sbom.cjs',
          version: '1.0.0',
        },
      ],
      component: {
        type: 'application',
        'bom-ref': appRef,
        name: appName,
        version: appVersion,
        purl: appRef,
      },
    },
    components,
    dependencies: [
      {
        ref: appRef,
        dependsOn: [...rootDependsOn].sort(),
      },
    ],
  };
}

function verifySbom(sbom) {
  const errors = [];
  if (!sbom || typeof sbom !== 'object' || Array.isArray(sbom)) {
    return { valid: false, errors: ['SBOM root must be a JSON object.'] };
  }
  if (sbom.bomFormat !== 'CycloneDX') errors.push('bomFormat must be "CycloneDX".');
  if (sbom.specVersion !== '1.5') errors.push('specVersion must be "1.5".');
  if (typeof sbom.serialNumber !== 'string' || !/^urn:uuid:[0-9a-f-]{36}$/.test(sbom.serialNumber)) {
    errors.push('serialNumber must be a valid URN UUID.');
  }
  if (!sbom.metadata || !sbom.metadata.component || typeof sbom.metadata.component.name !== 'string') {
    errors.push('metadata.component is required.');
  }
  if (!Array.isArray(sbom.components) || sbom.components.length === 0) {
    errors.push('components must be a non-empty array.');
  } else {
    const seen = new Set();
    for (const c of sbom.components) {
      if (!c || typeof c !== 'object') { errors.push('invalid component entry.'); continue; }
      if (typeof c.purl !== 'string' || !c.purl.startsWith('pkg:npm/')) {
        errors.push(`component missing valid npm PURL: ${c.name || '(unknown)'}`);
      }
      if (seen.has(c.purl)) errors.push(`duplicate component PURL: ${c.purl}`);
      seen.add(c.purl);
      if (Array.isArray(c.hashes)) {
        for (const h of c.hashes) {
          if (!h || typeof h.alg !== 'string' || !/^[0-9a-f]+$/i.test(String(h.content || ''))) {
            errors.push(`invalid hash digest on ${c.purl}`);
          }
        }
      }
    }
  }
  return {
    valid: errors.length === 0,
    errors,
    componentCount: Array.isArray(sbom.components) ? sbom.components.length : 0,
  };
}

function parseArg(prefix) {
  const hit = process.argv.find((a) => a.startsWith(prefix + '='));
  if (hit) return hit.slice(prefix.length + 1);
  const idx = process.argv.indexOf(prefix);
  if (idx >= 0 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  return '';
}

function main() {
  const verifyTarget = parseArg('--verify');
  if (verifyTarget) {
    const parsed = safeJsonParse(fs.readFileSync(path.resolve(verifyTarget), 'utf8'));
    const result = verifySbom(parsed);
    if (!result.valid) {
      console.error('[SBOM] Verification failed:\n - ' + result.errors.join('\n - '));
      process.exit(1);
    }
    console.log(`[SBOM] Valid CycloneDX 1.5 SBOM (${result.componentCount} components): ${verifyTarget}`);
    return;
  }

  const scopesRaw = parseArg('--scopes') || 'desktop,desktop/web-app';
  const scopes = scopesRaw.split(',').map((s) => s.trim()).filter(Boolean);
  const name = parseArg('--name') || undefined;
  const version = parseArg('--version') || undefined;
  const outPath = parseArg('--out');
  const sbom = generateSbom({ scopes, name, version });
  const check = verifySbom(sbom);
  if (!check.valid) {
    console.error('[SBOM] Generated SBOM failed self-check:\n - ' + check.errors.join('\n - '));
    process.exit(1);
  }
  const serialized = JSON.stringify(sbom, null, 2) + '\n';
  if (outPath) {
    const resolved = path.resolve(outPath);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    fs.writeFileSync(resolved, serialized, 'utf8');
    console.log(`[SBOM] Wrote CycloneDX 1.5 SBOM (${check.componentCount} components) -> ${outPath}`);
  } else {
    process.stdout.write(serialized);
  }
}

if (require.main === module) {
  main();
}

module.exports = { generateSbom, verifySbom, makeNpmPurl, parseIntegrity };

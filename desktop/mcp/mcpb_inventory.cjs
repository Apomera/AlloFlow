'use strict';

// Build-time only. Inventory the verified archive before any processes can add
// temporary state. The source map remains useful as a labelled build preview.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

function safeJsonReviver(key, value) {
  return (key === '__proto__' || key === 'constructor' || key === 'prototype') ? undefined : value;
}

function archiveFiles(root) {
  const files = Object.create(null);
  function visit(dir, prefix) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix + entry.name;
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) visit(abs, rel + '/');
      else if (!entry.isFile()) throw new Error('Unsafe file in MCPB inventory: ' + rel);
      else if (!rel.startsWith('node_modules/') || /\/node_modules\/(?:@[^/]+\/)?[^/]+\/package\.json$/.test('/' + rel)) files[rel] = abs;
    }
  }
  visit(fs.realpathSync(root), '');
  return files;
}

function read(file) {
  if (!fs.lstatSync(file).isFile()) throw new Error('Expected a regular MCPB inventory file: ' + file);
  return fs.readFileSync(file);
}

function fileVersion(name, vendor, notice) {
  const documentVersion = /^assets\/runtime_assets\/document\/[^/]+?-(\d+\.\d+\.\d+[^/]*)\//.exec(name);
  if (documentVersion) return documentVersion[1];
  if (name === 'assets/verapdf/verapdf-cli.jar') return /\bveraPDF\s+(\d+\.\d+\.\d+)\b/.exec(notice)?.[1] || 'unknown';
  if (name === 'server/vendor/epubcheck/epubcheck.jar') return require('./fetch_epubcheck.cjs').VERSION;
  const jar = /-(\d+(?:\.\d+)*(?:-[a-zA-Z][\w.-]*)?)\.jar$/.exec(name);
  if (jar) return jar[1];
  if (name.startsWith('server/vendor/')) {
    const rel = name.slice('server/vendor/'.length);
    const pinned = vendor.files?.find(file => file.path === rel)?.version;
    if (pinned) return String(pinned);
    const key = {
      'axe.min.js': 'axe', 'fontkit.umd.min.js': 'fontkit', 'pako.min.js': 'pako',
      'pdf-lib.min.js': 'pdfLib', 'pdfjs.min.js': 'pdfjs', 'pdf.worker.min.js': 'pdfjs',
      'tesseract.min.js': 'tesseract', 'tesseract.worker.min.js': 'tesseract',
      'tesseract-core-simd-lstm.wasm': 'tesseractCore', 'tesseract-core-simd-lstm.wasm.js': 'tesseractCore',
    }[rel];
    if (key) return /@(\d+\.\d+\.\d+)\b/.exec(vendor.generatedFrom?.[key])?.[1] || 'unknown';
  }
  return 'unknown';
}

function npmComponent(dir, pkg, lock) {
  const name = pkg.name || dir.split('node_modules/').pop();
  const version = pkg.version || 'unknown';
  if (lock?.version && version !== lock.version) throw new Error('MCPB dependency differs from its lock: ' + dir);
  const component = {
    type: 'library', name, version, 'bom-ref': dir,
    purl: 'pkg:npm/' + name.split('/').map(encodeURIComponent).join('/') + '@' + encodeURIComponent(version),
  };
  const license = pkg.license || lock?.license;
  if (typeof license === 'string' && license) {
    component.licenses = [/\s/.test(license) ? { expression: license } : { license: { id: license } }];
  }
  // npm integrity identifies the upstream distribution, not the pruned install.
  if (/^sha512-[a-zA-Z0-9+/]{86}==$/.test(lock?.integrity)) {
    component.hashes = [{ alg: 'SHA-512', content: Buffer.from(lock.integrity.slice(7), 'base64').toString('hex') }];
  }
  return component;
}

function inventory({ extraction, sourceFiles, version, profile, timestamp, vendorManifest, noticeFile }) {
  const files = extraction ? archiveFiles(extraction) : sourceFiles;
  const core = profile === 'core-pdf';
  const vendorFile = files['server/vendor/manifest.json'] || (!extraction && vendorManifest);
  const vendor = vendorFile ? JSON.parse(read(vendorFile), safeJsonReviver) : {};
  const notice = files['assets/verapdf/THIRD_PARTY_NOTICES.md'] || (!extraction && noticeFile);
  const veraPdfNotice = notice && fs.existsSync(notice) ? read(notice).toString('utf8') : '';
  const lockFile = files['runtime-dependencies.lock.json'];
  const packages = lockFile ? JSON.parse(read(lockFile), safeJsonReviver).packages : {};
  const components = [];
  for (const [name, source] of Object.entries(files)) {
    if (name.startsWith('node_modules/')) {
      if (extraction) {
        const dir = name.slice(0, -'/package.json'.length);
        components.push(npmComponent(dir, JSON.parse(read(source), safeJsonReviver), packages[dir]));
      }
      continue;
    }
    if (core && /^(?:assets\/verapdf|server\/vendor\/epubcheck)\//.test(name)) {
      if (extraction) throw new Error('Unexpected validator in core-pdf artifact: ' + name);
      continue;
    }
    components.push({
      type: 'file', name, 'bom-ref': name, version: fileVersion(name, vendor, veraPdfNotice),
      hashes: [{ alg: 'SHA-256', content: crypto.createHash('sha256').update(read(source)).digest('hex') }],
    });
  }
  // In a source preview there is no installed platform-specific dependency tree.
  if (!extraction) {
    for (const [dir, pkg] of Object.entries(packages)) {
      if (dir.startsWith('node_modules/') && !pkg.dev) components.push(npmComponent(dir, pkg, pkg));
    }
  }
  components.sort((a, b) => a['bom-ref'].localeCompare(b['bom-ref'], 'en'));
  return {
    bomFormat: 'CycloneDX', specVersion: '1.5', version: 1,
    metadata: {
      timestamp: timestamp || new Date().toISOString(),
      tools: [{ vendor: 'AlloFlow', name: 'build_mcpb.cjs', version }],
      component: {
        type: 'application', name: core ? 'alloflow-remediation-core-pdf' : 'alloflow-remediation-mcpb',
        version, licenses: [{ license: { id: 'AGPL-3.0-or-later' } }],
        description: extraction ? 'Verified MCPB contents' : 'Source preview. Installed dependencies can differ by platform.',
      },
      properties: [{ name: 'alloflow:bundleProfile', value: profile },
        ...(extraction ? [{ name: 'alloflow:runtime', value: lockFile ? 'bundled' : 'lean' }] : [])],
    },
    components,
  };
}

module.exports = { inventory };

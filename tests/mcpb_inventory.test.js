import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

const builder = require('../desktop/mcp/build_mcpb.cjs');
const { withBundleSources } = require('../dev-tools/remediation_validation_identity.cjs');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const stamp = '2026-12-25T00:00:00Z';
function withArchive(check) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-inventory-'));
  function put(name, body) {
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof body === 'string' ? body : JSON.stringify(body));
  }
  try { check(dir, put); }
  finally {
    if (path.dirname(path.resolve(dir)) !== path.resolve(os.tmpdir()) || !path.basename(dir).startsWith('alloflow-inventory-')) throw Error('Unsafe fixture path');
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe('MCPB inventory', () => {
  it('hashes the document runtime and Java files and reports upstream versions in a source preview', () => {
    const sbom = builder.generateCycloneDxSbom({ timestamp: stamp });
    expect(sbom.metadata.component.description).toMatch(/preview/i);
    const component = name => sbom.components.find(c => c.name === name);
    expect(component('assets/verapdf/verapdf-cli.jar')).toMatchObject({
      version: '1.30.2', hashes: [{ alg: 'SHA-256', content: builder.VERAPDF_CLI_SHA256 }],
    });
    for (const [name, version] of Object.entries({
      'sheetjs-0.20.3/xlsx.full.min.js': '0.20.3', 'dompurify-3.4.17/purify.min.js': '3.4.17',
      'mammoth-1.6.0/mammoth.browser.min.js': '1.6.0', 'jszip-3.10.1/jszip.min.js': '3.10.1',
    })) {
      const source = 'runtime_assets/document/' + name;
      expect(component('assets/' + source)).toMatchObject({
        version, hashes: [{ alg: 'SHA-256', content: hash(fs.readFileSync(source)) }],
      });
    }
    expect(sbom.components.filter(c => c.name.endsWith('.jar') && c.version === sbom.metadata.component.version)).toEqual([]);
  });

  it('uses only installed packages and physical files, including nested scoped dependencies and single-copy aliases', () => {
    withArchive((extraction, put) => {
      const src = 'assets/runtime_assets/document/jszip-3.10.1/jszip.min.js';
      const parent = 'node_modules/test-package', child = parent + '/node_modules/@test/module';
      put('runtime-dependencies.lock.json', { packages: {
        [parent]: { version: '1.0.0' }, [child]: { version: '2.0.0' },
        'node_modules/omitted': { version: '9.9.9', optional: true },
      } });
      put(parent + '/package.json', { name: 'test-package', version: '1.0.0' });
      put(child + '/package.json', { name: '@test/module', version: '2.0.0' });
      put('server/vendor/manifest.json', { files: [{ path: 'alias.js', assetsAlias: src.slice(7) }] });
      put('server/vendor/epubcheck/lib/asm-9.3.jar', 'asm');
      put('server/vendor/epubcheck/lib/guava-33.4.8-jre.jar', 'guava');
      put('server/vendor/local.jar', 'unversioned');
      put(src, 'only physical copy');
      const result = builder.generateCycloneDxSbom({ extraction, timestamp: stamp });
      const entry = name => result.components.find(c => c.name === name);
      expect(entry(src).hashes).toEqual([{ alg: 'SHA-256', content: hash('only physical copy') }]);
      expect(entry('server/vendor/alias.js')).toBeUndefined();
      expect(entry('server/vendor/epubcheck/lib/asm-9.3.jar').version).toBe('9.3');
      expect(entry('server/vendor/epubcheck/lib/guava-33.4.8-jre.jar').version).toBe('33.4.8-jre');
      expect(entry('server/vendor/local.jar').version).toBe('unknown');
      expect(entry('@test/module').purl).toBe('pkg:npm/%40test/module@2.0.0');
      expect(entry('omitted')).toBeUndefined();
      expect(JSON.stringify(result)).not.toContain(extraction);
      expect(new Set(result.components.map(c => c['bom-ref'])).size).toBe(result.components.length);
      put(parent + '/package.json', { name: 'test-package', version: '1.0.1' });
      expect(() => builder.generateCycloneDxSbom({ extraction })).toThrow(/differs from its lock/);
    });
  });

  it('never credits a lean package with dependencies from the build machine', () => {
    withArchive((extraction, put) => {
      put('server/connector.cjs', 'standalone');
      const result = builder.generateCycloneDxSbom({ extraction });
      expect(result.components.map(c => c.name)).toEqual(['server/connector.cjs']);
      expect(result.metadata.properties).toContainEqual({ name: 'alloflow:runtime', value: 'lean' });
    });
  });

  it('includes every packaged source plus build and verifier code in each suite identity', () => {
    const sources = Object.values(builder.getBundleSourceFiles()).map(file => path.relative(process.cwd(), file).replace(/\\/g, '/'));
    for (const suite of ['mcp_calibration_validation', 'remediation_validation']) {
      const manifest = JSON.parse(fs.readFileSync('dev-tools/' + suite + '.json', 'utf8'));
      const { identityInputs } = withBundleSources(manifest);
      expect(identityInputs).toEqual(expect.arrayContaining([...sources, 'desktop/mcp/remediation_bundle_export.cjs',
        'desktop/mcp/build_mcpb.cjs', 'desktop/mcp/verify_mcpb_artifact.cjs', 'desktop/mcp/mcpb_inventory.cjs',
        'desktop/mcp/runtime/package-lock.json']));
      expect(new Set(identityInputs).size).toBe(identityInputs.length);
    }
  });
});

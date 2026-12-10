import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('Cybersecurity hardening (2026-12-05) — Electron Fuses, Nginx API Isolation, RFC 9116 security.txt, SBOM & SLSA Attestation', () => {
  it('1. locks down Electron security fuses in electron-builder.json and verifies them in check.cjs and verify-packaged-layout.cjs', () => {
    const cfg = JSON.parse(read('desktop/electron-builder.json'));
    expect(cfg.asar).toBe(true);
    expect(cfg.electronFuses).toEqual({
      runAsNode: false,
      enableCookieEncryption: true,
      enableNodeOptionsEnvironmentVariable: false,
      enableNodeCliInspectArguments: false,
      enableEmbeddedAsarIntegrityValidation: true,
      onlyLoadAppFromAsar: true,
      grantFileProtocolExtraPrivileges: false,
      resetAdHocDarwinSignature: true,
    });

    const checkSrc = read('desktop/electron/check.cjs');
    expect(checkSrc).toContain('builderConfig.electronFuses');
    expect(checkSrc).toContain('enableEmbeddedAsarIntegrityValidation: true');
    expect(checkSrc).toContain('onlyLoadAppFromAsar: true');

    const layoutSrc = read('desktop/scripts/verify-packaged-layout.cjs');
    expect(layoutSrc).toContain('getCurrentFuseWire');
    expect(layoutSrc).toContain('FuseV1Options.RunAsNode');
    expect(layoutSrc).toContain('FuseV1Options.EnableEmbeddedAsarIntegrityValidation');
    expect(layoutSrc).toContain('FuseV1Options.OnlyLoadAppFromAsar');
  });

  it('2. hardens both desktop/schoolbox/nginx.conf and docker/nginx.conf with no-store API headers, upstream header hiding, and PQ TLS guidance', () => {
    for (const rel of ['desktop/schoolbox/nginx.conf', 'docker/nginx.conf']) {
      const conf = read(rel);
      expect(conf, `${rel} PQ TLS guidance`).toContain('X25519MLKEM768:X25519');
      expect(conf, `${rel} hide X-Powered-By`).toContain('proxy_hide_header X-Powered-By;');
      expect(conf, `${rel} hide Server`).toContain('proxy_hide_header Server;');

      // Every dynamic API proxy block must set Cache-Control no-store AND repeat security headers
      // (since nginx child add_header suppresses server-level add_header inheritance).
      const apiMatches = [...conf.matchAll(/location\s+(?:\^~|=)\s+\/api\/[a-z/]+\s*\{([\s\S]*?)^\s{4}\}/gm)];
      expect(apiMatches.length, `${rel} API locations`).toBeGreaterThanOrEqual(5);
      for (const m of apiMatches) {
        const block = m[0];
        expect(block, `${rel} missing no-store in ${block.slice(0, 40)}`).toContain('add_header Cache-Control "no-store" always;');
        expect(block, `${rel} missing nosniff in ${block.slice(0, 40)}`).toContain('add_header X-Content-Type-Options "nosniff" always;');
        expect(block, `${rel} missing X-Frame-Options in ${block.slice(0, 40)}`).toContain('add_header X-Frame-Options "SAMEORIGIN" always;');
        expect(block, `${rel} missing Permissions-Policy in ${block.slice(0, 40)}`).toContain('add_header Permissions-Policy');
        expect(block, `${rel} missing X-Forwarded-Host in ${block.slice(0, 40)}`).toContain('proxy_set_header X-Forwarded-Host $host;');
      }
    }
  });

  it('3. ships byte-identical RFC 9116 /.well-known/security.txt across CDN, web-app, build, and desktop hosts with valid headers and Firebase ignore override', () => {
    const paths = presentCopies([
      '.well-known/security.txt',
      'desktop/web-app/public/.well-known/security.txt',
      'desktop/web-app/build/.well-known/security.txt',
      'desktop/app-build/.well-known/security.txt',
    ]);
    const canonicalText = read(paths[0]);
    for (const rel of paths.slice(1)) {
      expect(read(rel), `${rel} must match root .well-known/security.txt`).toBe(canonicalText);
    }

    expect(canonicalText).toMatch(/^Contact:\s+https:\/\/github\.com\/Apomera\/AlloFlow\/security\/advisories\/new$/m);
    expect(canonicalText).toMatch(/^Policy:\s+https:\/\/github\.com\/Apomera\/AlloFlow\/blob\/main\/SECURITY\.md$/m);
    expect(canonicalText).toMatch(/^Canonical:\s+https:\/\/[^\s]+\/\.well-known\/security\.txt$/m);
    expect(canonicalText).toMatch(/^Preferred-Languages:\s+en$/m);
    const expiresMatch = canonicalText.match(/^Expires:\s+(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)$/m);
    expect(expiresMatch).toBeTruthy();
    const expiresMs = Date.parse(expiresMatch[1]);
    expect(expiresMs).toBeGreaterThan(Date.now());

    // Cloudflare Pages _headers
    const cfHeaders = read('_headers');
    expect(cfHeaders).toContain('/.well-known/security.txt');
    expect(cfHeaders).toContain('Content-Type: text/plain; charset=utf-8');

    // Firebase Hosting configs must explicitly un-ignore !.well-known/** and set headers
    for (const fbPath of ['desktop/web-app/firebase.json', 'desktop/web-app/firebase.functions.json']) {
      const fb = JSON.parse(read(fbPath));
      expect(fb.hosting.ignore, `${fbPath} must un-ignore .well-known`).toContain('!.well-known/**');
      const secRule = fb.hosting.headers.find((h) => h.source === '/.well-known/security.txt');
      expect(secRule, `${fbPath} missing /.well-known/security.txt header rule`).toBeTruthy();
      expect(secRule.headers.some((h) => h.key === 'Content-Type' && h.value === 'text/plain; charset=utf-8')).toBe(true);
    }
  });

  it('4. generates a deterministic, valid CycloneDX 1.5 SBOM from desktop + web-app lockfiles and rejects malformed SBOMs', () => {
    const { generateSbom, verifySbom } = require('../dev-tools/generate_sbom.cjs');
    const sbomA = generateSbom({ scopes: ['desktop', 'desktop/web-app'], timestamp: '2026-12-05T00:00:00.000Z' });
    const sbomB = generateSbom({ scopes: ['desktop', 'desktop/web-app'], timestamp: '2026-12-05T00:00:00.000Z' });

    expect(sbomA).toEqual(sbomB); // deterministic serialNumber + sorted components
    const check = verifySbom(sbomA);
    expect(check.valid).toBe(true);
    expect(check.componentCount).toBeGreaterThan(500);
    expect(sbomA.components.some((c) => c.name === 'electron')).toBe(true);
    expect(sbomA.components.some((c) => Array.isArray(c.hashes) && c.hashes.some((h) => h.alg === 'SHA-512'))).toBe(true);

    // Negative controls
    expect(verifySbom({ bomFormat: 'SPDX' }).valid).toBe(false);
    expect(verifySbom({ ...sbomA, components: [] }).valid).toBe(false);
    expect(verifySbom({ ...sbomA, components: [{ name: 'bad', purl: 'not-a-purl' }] }).valid).toBe(false);
  });

  it('5. desktop-release.yml generates CycloneDX SBOM and attests Windows + macOS provenance & SBOM under strict workflow safeguards', () => {
    const { inspectWorkflow } = require('../dev-tools/check_security_safeguards.cjs');
    const yml = read('.github/workflows/desktop-release.yml');
    expect(inspectWorkflow(yml, 'desktop-release.yml')).toEqual([]);
    expect(yml).toContain('dev-tools/generate_sbom.cjs');
    expect(yml).toContain('AlloFlow-Desktop-sbom.cdx.json');
    expect(yml).toContain('Attest Windows installer build provenance');
    expect(yml).toContain('Attest Windows installer CycloneDX SBOM');
    expect(yml).toContain('Attest macOS package build provenance');
    expect(yml).toContain('Attest macOS package CycloneDX SBOM');
    expect(yml).toContain('needs: [windows, mac, attest]');
  });

  it('6. enforces split CSP (execution allowlist + open HTTPS/WSS connect-src), isolates /verapdf/** CheerpJ, and keeps Report-Only origins complete across hosts', () => {
    const fb = JSON.parse(read('desktop/web-app/firebase.json'));
    const fbf = JSON.parse(read('desktop/web-app/firebase.functions.json'));
    const headersTxt = read('_headers');
    const appBlockStart = headersTxt.indexOf('\n/app/*\n');
    const appBlock = headersTxt.slice(appBlockStart, headersTxt.indexOf('\n\n', appBlockStart));
    const edgeEnforced = appBlock.match(/^\s*Content-Security-Policy:\s*(.+)$/m)?.[1]?.trim();
    const edgeRo = appBlock.match(/^\s*Content-Security-Policy-Report-Only:\s*(.+)$/m)?.[1]?.trim();

    for (const [label, cfg] of [['firebase.json', fb], ['firebase.functions.json', fbf]]) {
      const catchAll = cfg.hosting.headers.find((h) => h.source === '**');
      const map = Object.fromEntries(catchAll.headers.map((h) => [h.key, h.value]));
      expect(map['Content-Security-Policy'], `${label} enforced CSP`).toBe(edgeEnforced);
      expect(map['Content-Security-Policy-Report-Only'], `${label} Report-Only CSP`).toBe(edgeRo);

      // Enforced CSP locks script-src & worker-src without blocking custom HTTPS/WSS endpoints
      expect(map['Content-Security-Policy']).toContain("default-src 'self'");
      expect(map['Content-Security-Policy']).toContain("form-action 'self'");
      expect(map['Content-Security-Policy']).toContain("worker-src 'self' blob:");
      expect(map['Content-Security-Policy']).toContain('connect-src \'self\' data: blob: https: wss:');
      expect(map['Content-Security-Policy']).not.toContain('cjrtnc.leaningtech.com');

      // /verapdf/** gets its own dedicated CheerpJ CSP so PDF/UA validation works without widening **
      const verapdf = cfg.hosting.headers.find((h) => h.source === '/verapdf/**');
      expect(verapdf, `${label} missing /verapdf/** CSP`).toBeTruthy();
      const vpCsp = verapdf.headers.find((h) => h.key === 'Content-Security-Policy')?.value || '';
      expect(vpCsp).toContain('https://cjrtnc.leaningtech.com');
      expect(vpCsp).toContain("base-uri 'none'");
    }

    // Report-Only includes Live Share wss://*.workers.dev + real STEM/glossary origins
    for (const origin of [
      'wss://*.workers.dev',
      'https://*.alloflow.dev',
      'wss://*.alloflow.dev',
      'https://alphafold.ebi.ac.uk',
      'https://files.rcsb.org',
      'https://api.weather.gov',
      'https://services.swpc.noaa.gov',
      'https://globalsymbols.com',
    ]) {
      expect(edgeRo, `Report-Only missing ${origin}`).toContain(origin);
    }
  });

  it('7. enforces daily-HMAC IP rate-limiting, SSRF parity, Electron device denial, Desktop API headers, and Remote MCP JSON reviver', () => {
    // Electron denies WebUSB/WebHID/WebSerial/WebBluetooth device permissions fail-closed
    const electronMain = read('desktop/electron/main.cjs');
    expect(electronMain).toContain('session.defaultSession.setDevicePermissionHandler(() => false)');

    // Desktop runtime API JSON/text responses carry strict framing + CSP headers
    const desktopRuntime = read('desktop/runtime/alloflow-desktop-runtime.cjs');
    expect(desktopRuntime).toContain("'Content-Security-Policy': \"default-src 'none'; frame-ancestors 'none'\"");
    expect(desktopRuntime).toContain("'X-Frame-Options': 'DENY'");

    // Firebase Functions rate-limiter uses daily-rotated HMAC-SHA256 instead of unsalted static SHA-256
    const fbFunc = read('desktop/web-app/functions/index.js');
    expect(fbFunc).toContain('crypto.createHmac("sha256", salt + ":" + day)');

    // Web source fetchers stay in exact parity across Functions and Desktop Runtime and block .localdomain/.arpa/metadata.goog
    const fnFetch = read('desktop/web-app/functions/web_source_fetch.js');
    const rtFetch = read('desktop/runtime/web-source-fetch.cjs');
    expect(fnFetch).toBe(rtFetch);
    for (const badHost of ['http://localhost.localdomain/', 'http://1.0.0.127.in-addr.arpa/', 'http://metadata.goog/computeMetadata/v1/']) {
      const { validatePublicHttpUrl } = require('../desktop/runtime/web-source-fetch.cjs');
      expect(() => validatePublicHttpUrl(badHost)).toThrow(/Local and internal network addresses/);
    }

    // Remote MCP readJson strips prototype-polluting keys
    const mcpSec = read('services/alloflow-remote-mcp/src/security.ts');
    expect(mcpSec).toContain('key === "__proto__" || key === "constructor" || key === "prototype"');
  });
});

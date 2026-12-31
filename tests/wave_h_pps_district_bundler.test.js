import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const siteBuilder = require('../dev-tools/build_packets_site.cjs');
const ppsBundler = require('../dev-tools/build_pps_district_bundle.cjs');
const verifier = require('../dev-tools/verify_district_build.cjs');
const trustEvidence = require('../dev-tools/generate_pps_trust_evidence.cjs');

function parseHeaderBlocks(text) {
  const blocks = new Map();
  let cur = null;
  for (const raw of text.split(/\r?\n/)) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (!/^\s/.test(raw)) {
      cur = trimmed;
      if (!blocks.has(cur)) blocks.set(cur, []);
      continue;
    }
    if (cur) blocks.get(cur).push(trimmed);
  }
  return blocks;
}

function parsePermissionsPolicy(headerLine) {
  const value = headerLine.replace(/^Permissions-Policy:\s*/i, '').trim();
  return Object.fromEntries(value.split(',').map((item) => item.trim().split('=')));
}

function walkRelFiles(dir, prefix = '') {
  const out = [];
  for (const ent of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const full = join(dir, ent.name);
    const rel = prefix ? prefix + '/' + ent.name : ent.name;
    if (ent.isDirectory()) out.push(...walkRelFiles(full, rel));
    else if (ent.isFile()) out.push(rel);
  }
  return out;
}

describe('Wave H — CBM Microphone Permissions-Policy Fix & 1-Command PPS Self-Host Bundler', () => {
  it('registers packets-literacy-cbm.html microphone=(self) in build_packets_site.cjs ALLOW and _headers output', () => {
    expect(siteBuilder.ALLOW['packets-literacy-cbm.html']).toBeDefined();
    expect(typeof siteBuilder.ALLOW['packets-literacy-cbm.html'].microphone).toBe('string');
    expect(siteBuilder.ALLOW['packets-literacy-cbm.html'].microphone).toMatch(/MediaRecorder|getUserMedia/i);

    const hdr = siteBuilder.headersText(['packets.html', 'packets-literacy-cbm.html', 'pae-study.html', 'pae-library.html']);
    const blocks = parseHeaderBlocks(hdr);

    for (const route of ['/packets-literacy-cbm', '/packets-literacy-cbm.html', '/pae-study', '/pae-study.html', '/pae-library', '/pae-library.html']) {
      const rules = blocks.get(route) || [];
      const ppLine = rules.find((l) => l.startsWith('Permissions-Policy:'));
      expect(ppLine, route).toBeDefined();
      const pp = parsePermissionsPolicy(ppLine);
      expect(pp.microphone, route).toBe(route.startsWith('/pae-study') ? '()' : '(self)');
      expect(pp.camera, route).toBe('()');
      expect(pp.geolocation, route).toBe('()');
    }

    const homeRules = blocks.get('/packets.html') || [];
    const homePp = parsePermissionsPolicy(homeRules.find((l) => l.startsWith('Permissions-Policy:')));
    expect(homePp.microphone).toBe('()');
    expect(homePp.camera).toBe('()');
  });

  it('enforces output-folder safety guards and refuses overwriting non-manifest folders', () => {
    const work = mkdtempSync(join(tmpdir(), 'pps-bundler-guard-'));
    try {
      expect(() => ppsBundler.buildBundle({ out: '', quiet: true })).toThrow(/--out/);
      expect(() => ppsBundler.buildBundle({ out: ROOT, quiet: true })).toThrow(/repository/);
      expect(() => ppsBundler.buildBundle({ out: resolve(ROOT, '..'), quiet: true })).toThrow(/holds the repository/);
      expect(() => ppsBundler.buildBundle({ out: join(ROOT, 'not-git-ignored-pps-out'), quiet: true })).toThrow(/git does not ignore/);

      const occupied = join(work, 'existing-user-dir');
      mkdirSync(occupied, { recursive: true });
      writeFileSync(join(occupied, 'keep.txt'), 'do-not-delete', 'utf8');
      expect(() => ppsBundler.buildBundle({ out: occupied, quiet: true })).toThrow(/Refusing to empty/);
      expect(readFileSync(join(occupied, 'keep.txt'), 'utf8')).toBe('do-not-delete');
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  });

  it('builds a full self-hosted PPS static bundle end-to-end, passes verify_district_build.cjs (exit 0), verifies 2,257 MP3s across all 7 audio banks, flagship pages, SWs, headers, redirects, and SHA-256 manifest', () => {
    const work = mkdtempSync(join(tmpdir(), 'pps-district-bundle-e2e-'));
    const outDir = join(work, 'pps-static-deploy');
    try {
      const bundlerScript = resolve(ROOT, 'dev-tools', 'build_pps_district_bundle.cjs');
      const verifierScript = resolve(ROOT, 'dev-tools', 'verify_district_build.cjs');

      const buildStdout = execFileSync(process.execPath, [bundlerScript, '--out=' + outDir], {
        cwd: ROOT,
        encoding: 'utf8',
      });
      expect(buildStdout).toContain('Built PPS self-hosted static deployment bundle');
      expect(buildStdout).toContain('2257 MP3s');

      // Run official CLI verifier as a child process and assert exit 0 + PASS
      const verifyStdout = execFileSync(process.execPath, [verifierScript, '--site=' + outDir], {
        cwd: ROOT,
        encoding: 'utf8',
      });
      expect(verifyStdout).toContain('PASS: District Packets build verified');
      expect(verifyStdout).toContain('Manifest SHA-256 verified');
      expect(verifyStdout).toContain('Security _headers verified');
      expect(verifyStdout).toContain('Secret-leak scan clean');

      // Also assert programmatic verifier returns ok=true with 0 errors
      const vRes = verifier.verifyBuild({ site: outDir });
      expect(vRes.ok, vRes.errors.join('\n')).toBe(true);
      expect(vRes.errors).toEqual([]);

      // Verify all Wave A-H flagship deliverables and offline SWs exist & match repo bytes
      const requiredExactFiles = [
        'pps-launch.html',
        'pps-launch.js',
        'pps-launch.css',
        'pae-study.html',
        'pae-library.html',
        'pae_bridge_audio/manifest.json',
        'pae-offline-sw.js',
        'pae_audio/manifest.json',
        'pae_multilingual_audio/manifest.json',
        'pae_prelit_audio/manifest.json',
        'allopedia-k3.html',
        'allopedia-offline-sw.js',
        'allopedia_k3_articles.js',
        'allopedia_audio/manifest.json',
        'ada-title2-workbench.html',
        'ada-title2-workbench.js',
        'remediation.html',
        'video_studio_module.js',
        'video_studio/video_studio.html',
        'packets-literacy-cbm.html',
        'packets.html',
        'LICENSE',
        'THIRD_PARTY_LICENSES.md',
      ];
      for (const rel of requiredExactFiles) {
        const builtPath = join(outDir, rel);
        expect(existsSync(builtPath), rel).toBe(true);
        expect(readFileSync(builtPath).equals(readFileSync(join(ROOT, rel))), rel).toBe(true);
      }
      expect(existsSync(join(outDir, 'index.html'))).toBe(true);

      // Verify exact offline audio counts across all 7 banks: 100 guided + 237 PAE EN + 720 PAE 12-lang + 528 PAE Pre-Lit SLIFE + 624 AlloPedia + 30 PHS Hi-Lo + 18 ORF = 2,257 MP3s
      const prompts = walkRelFiles(join(outDir, 'pae_bridge_audio')).filter(file => file.endsWith('.mp3'));
      expect(prompts).toHaveLength(100);
      const paeFiles = readdirSync(join(outDir, 'pae_audio'));
      const paeMp3s = paeFiles.filter((f) => f.endsWith('.mp3'));
      expect(paeFiles).toHaveLength(238);
      expect(paeMp3s).toHaveLength(237);

      const paeMultiRelFiles = walkRelFiles(join(outDir, 'pae_multilingual_audio'));
      const paeMultiMp3s = paeMultiRelFiles.filter((f) => f.endsWith('.mp3'));
      expect(paeMultiRelFiles).toHaveLength(721);
      expect(paeMultiMp3s).toHaveLength(720);
      const paeMultiLangDirs = readdirSync(join(outDir, 'pae_multilingual_audio'), { withFileTypes: true })
        .filter((ent) => ent.isDirectory())
        .map((ent) => ent.name)
        .sort();
      expect(paeMultiLangDirs).toEqual(['ar', 'en', 'es', 'fr', 'ht', 'ln', 'pt', 'rw', 'so', 'sw', 'vi', 'zh']);
      for (const langDir of paeMultiLangDirs) {
        const langMp3s = readdirSync(join(outDir, 'pae_multilingual_audio', langDir)).filter((f) => f.endsWith('.mp3'));
        expect(langMp3s, `pae_multilingual_audio/${langDir}`).toHaveLength(60);
      }

      const paePrelitRelFiles = walkRelFiles(join(outDir, 'pae_prelit_audio'));
      const paePrelitMp3s = paePrelitRelFiles.filter((f) => f.endsWith('.mp3'));
      expect(paePrelitRelFiles).toHaveLength(529);
      expect(paePrelitMp3s).toHaveLength(528);
      const paePrelitLangDirs = readdirSync(join(outDir, 'pae_prelit_audio'), { withFileTypes: true })
        .filter((ent) => ent.isDirectory())
        .map((ent) => ent.name)
        .sort();
      expect(paePrelitLangDirs).toEqual(['ar', 'es', 'fr', 'ht', 'ln', 'pt', 'rw', 'so', 'sw', 'vi', 'zh']);
      for (const langDir of paePrelitLangDirs) {
        const langMp3s = readdirSync(join(outDir, 'pae_prelit_audio', langDir)).filter((f) => f.endsWith('.mp3'));
        expect(langMp3s, `pae_prelit_audio/${langDir}`).toHaveLength(48);
      }

      const allopediaFiles = readdirSync(join(outDir, 'allopedia_audio'));
      const allopediaMp3s = allopediaFiles.filter((f) => f.endsWith('.mp3'));
      expect(allopediaFiles).toHaveLength(625);
      expect(allopediaMp3s).toHaveLength(624);

      const hiLoFiles = readdirSync(join(outDir, 'phs_hilo_audio'));
      const hiLoMp3s = hiLoFiles.filter((f) => f.endsWith('.mp3'));
      expect(hiLoFiles).toHaveLength(31);
      expect(hiLoMp3s).toHaveLength(30);

      const orfFiles = readdirSync(join(outDir, 'orf_model_audio'));
      const orfMp3s = orfFiles.filter((f) => f.endsWith('.mp3'));
      expect(orfFiles).toHaveLength(19);
      expect(orfMp3s).toHaveLength(18);

      expect(prompts.length + paeMp3s.length + paeMultiMp3s.length + paePrelitMp3s.length + allopediaMp3s.length + hiLoMp3s.length + orfMp3s.length).toBe(2257);

      // Verify _headers rules
      const hdrText = readFileSync(join(outDir, '_headers'), 'utf8');
      const blocks = parseHeaderBlocks(hdrText);

      for (const route of ['/packets-literacy-cbm', '/packets-literacy-cbm.html', '/pae-study', '/pae-study.html', '/pae-library', '/pae-library.html']) {
        const ppLine = (blocks.get(route) || []).find((l) => l.startsWith('Permissions-Policy:'));
        expect(ppLine, route).toBeDefined();
        expect(parsePermissionsPolicy(ppLine).microphone, route).toBe(route.startsWith('/pae-study') ? '()' : '(self)');
      }

      for (const audioRoute of ['/pae_audio/*', '/pae_bridge_audio/*', '/pae_multilingual_audio/*', '/pae_prelit_audio/*', '/allopedia_audio/*', '/phs_hilo_audio/*', '/orf_model_audio/*']) {
        const rules = blocks.get(audioRoute) || [];
        // Guided prompts retain their names when a reviewer corrects a recording.
        const expected = audioRoute === '/pae_bridge_audio/*'
          ? 'Cache-Control: public, max-age=0, must-revalidate'
          : 'Cache-Control: public, max-age=31536000, immutable';
        expect(rules.filter(line => line.startsWith('Cache-Control:')), audioRoute).toEqual([expected]);
        expect(rules, audioRoute).toContain('X-Content-Type-Options: nosniff');
      }

      for (const swRoute of ['/pae-offline-sw.js', '/allopedia-offline-sw.js']) {
        const rules = blocks.get(swRoute) || [];
        expect(rules, swRoute).toContain('Cache-Control: no-cache');
        expect(rules, swRoute).toContain('X-Content-Type-Options: nosniff');
      }

      for (const secRoute of ['/pps-launch*', '/ada-title2-workbench*']) {
        const rules = blocks.get(secRoute) || [];
        expect(rules, secRoute).toContain('X-Frame-Options: DENY');
        expect(rules, secRoute).toContain('Referrer-Policy: no-referrer');
        expect(rules, secRoute).toContain('X-Content-Type-Options: nosniff');
      }

      // Verify _redirects vanity routes
      const redirText = readFileSync(join(outDir, '_redirects'), 'utf8');
      expect(redirText).toContain('/pps /pps-launch.html 302');
      expect(redirText).toContain('/pps-tour /pps-launch.html?tour=1 302');
      expect(redirText).toContain('/pae /pae-study.html 302');
      expect(redirText).toContain('/ada /ada-title2-workbench.html 302');
      expect(redirText).toContain('/k3 /allopedia-k3.html 302');
      expect(redirText).toContain('/literacy-cbm /packets-literacy-cbm.html 302');

      // Verify manifest covers every single file on disk and spot-check SHA-256 hashes
      const manifest = JSON.parse(readFileSync(join(outDir, siteBuilder.MANIFEST), 'utf8'));
      const diskFiles = walkRelFiles(outDir).filter((f) => f !== siteBuilder.MANIFEST).sort();
      expect(manifest.kind).toBe('alloflow-packets-site/1');
      expect(manifest.bundle).toBe('pps-district-self-host/1');
      expect(manifest.files).toBe(diskFiles.length);
      expect(manifest.entries.map((e) => e.path)).toEqual(diskFiles);
      expect(manifest.ppsBundle.totalMp3s).toBe(2257);
      expect(Object.keys(manifest.ppsBundle.audio)).toEqual([
        'pae_audio',
        'pae_bridge_audio',
        'pae_multilingual_audio',
        'pae_prelit_audio',
        'allopedia_audio',
        'phs_hilo_audio',
        'orf_model_audio',
      ]);
      expect(manifest.ppsBundle.audio.pae_bridge_audio.mp3s).toBe(100);
      expect(manifest.ppsBundle.audio.pae_prelit_audio.mp3s).toBe(528);

      const entryByPath = new Map(manifest.entries.map((e) => [e.path, e]));
      for (const sample of ['pps-launch.html', 'ada-title2-workbench.html', 'packets-literacy-cbm.html', 'pae-offline-sw.js', 'allopedia-offline-sw.js', '_headers', '_redirects']) {
        const bytes = readFileSync(join(outDir, sample));
        const sha = createHash('sha256').update(bytes).digest('hex');
        expect(entryByPath.get(sample)).toEqual({ path: sample, bytes: bytes.length, sha256: sha });
      }
    } finally {
      rmSync(work, { recursive: true, force: true });
      expect(existsSync(work)).toBe(false);
    }
  }, 300000);

  it('supports --offline-only air-gapped bundling and safe rebuild over an existing manifest folder', () => {
    const work = mkdtempSync(join(tmpdir(), 'pps-district-bundle-offline-'));
    const outDir = join(work, 'pps-offline-deploy');
    try {
      const subset = ['packets.html', 'packets-literacy-cbm.html', 'packets-rti.html'];
      const first = ppsBundler.buildBundle({ out: outDir, pages: subset, offlineOnly: true, mathStudio: false, quiet: true });
      expect(first.totalMp3s).toBe(2257);

      // Rebuilding into the same manifest-bearing directory succeeds cleanly
      const second = ppsBundler.buildBundle({ out: outDir, pages: subset, offlineOnly: true, mathStudio: false, quiet: true });
      expect(second.files).toBe(first.files);

      const vRes = verifier.verifyBuild({ site: outDir, offlineOnly: true });
      expect(vRes.ok, vRes.errors.join('\n')).toBe(true);
      expect(vRes.errors).toEqual([]);

      // Extra HTML pages also receive air-gap meta & zero external CSP hosts in --offline-only mode
      for (const htmlFile of ['pps-launch.html', 'ada-title2-workbench.html', 'remediation.html', 'video_studio/video_studio.html']) {
        const html = readFileSync(join(outDir, htmlFile), 'utf8');
        expect(html, htmlFile).toContain('<meta name="alloflow-offline-only" content="1">');
        const csp = /<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*\bcontent="([^"]*)"/i.exec(html);
        expect(csp, htmlFile).not.toBeNull();
        expect(csp[1].match(/https?:\/\/[^\s;'"]+/gi) || [], htmlFile).toEqual([]);
      }
    } finally {
      rmSync(work, { recursive: true, force: true });
      expect(existsSync(work)).toBe(false);
    }
  }, 120000);

  it('documents the 2-command self-host recipe in DISTRICT-SELF-HOSTING-RUNBOOK.md with zero sensitive hits across owned files', () => {
    const runbookPath = resolve(ROOT, 'docs', 'pps-deployment', 'DISTRICT-SELF-HOSTING-RUNBOOK.md');
    const md = readFileSync(runbookPath, 'utf8');
    expect(md).toContain('node dev-tools/build_pps_district_bundle.cjs --out=../pps-static-deploy');
    expect(md).toContain('node dev-tools/verify_district_build.cjs --site=../pps-static-deploy');

    const ownedFiles = [
      resolve(ROOT, 'dev-tools', 'build_packets_site.cjs'),
      resolve(ROOT, 'dev-tools', 'build_pps_district_bundle.cjs'),
      runbookPath,
      resolve(ROOT, 'tests', 'wave_h_pps_district_bundler.test.js'),
    ];
    for (const filePath of ownedFiles) {
      const content = readFileSync(filePath, 'utf8');
      expect(statSync(filePath).isFile()).toBe(true);
      expect(trustEvidence.scanSensitiveHits(content), filePath).toEqual([]);
    }
  });
});

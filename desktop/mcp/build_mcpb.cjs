#!/usr/bin/env node
/**
 * Build the AlloFlow PDF Remediation connector as an MCPB bundle
 * (the one-click installable format for Claude Desktop; a .mcpb is a zip
 * with a manifest.json at its root).
 *
 *   node desktop/mcp/build_mcpb.cjs [--lean] [--allow-unvalidated]
 *
 * Output: desktop/dist/mcpb/alloflow-remediation.mcpb  (dir is gitignored)
 *
 * Bundle layout:
 *   manifest.json            — MCPB manifest; user_config prompts for the
 *                              Gemini API key (stored by the client, injected
 *                              as GEMINI_API_KEY; never in the bundle)
 *   PRIVACY.md               — data-flow disclosure (directory requirement)
 *   server/                  — the stdio server + headless driver (verbatim)
 *   assets/                  — the 3 pipeline modules + verapdf/ (the driver
 *                              resolves these via ALLOFLOW_MCP_ASSETS_DIR)
 *   skills/                  - canonical remediation workflow for clients that support skill import
 *   node_modules/ + package.json — playwright, unless --lean
 *
 * Two host-machine requirements survive packaging (disclosed in the manifest
 * description and checked by remediation_capabilities at runtime):
 *   - Node.js 22.12+ on PATH (MCPB node servers use the host node)
 *   - Chromium via `npx playwright install chromium` (a browser download
 *     cannot ride a bundle)
 * --lean also omits node_modules (~80MB): then the host machine must be able
 * to `require('playwright')` (e.g. the AlloFlow repo checkout) — fine for
 * personal installs, wrong for distribution.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

function runNpmTool(tool, args, opts = {}) {
  const npmBinDir = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin');
  const jsEntry = path.join(npmBinDir, tool === 'npx' ? 'npx-cli.js' : 'npm-cli.js');
  if (fs.existsSync(jsEntry)) {
    return execFileSync(process.execPath, [jsEntry, ...args], Object.assign({ windowsHide: true }, opts));
  }
  const cmd = process.platform === 'win32' ? tool + '.cmd' : tool;
  return execFileSync(cmd, args, Object.assign({ shell: process.platform === 'win32', windowsHide: true }, opts));
}

const MCP_DIR = __dirname;
const REPO_ROOT = path.resolve(MCP_DIR, '..', '..');
const OUT_DIR = path.join(REPO_ROOT, 'desktop', 'dist', 'mcpb');
const STAGING = path.join(OUT_DIR, 'staging');
const CORE_PDF = process.argv.includes('--core-pdf');
const BUNDLE = path.join(OUT_DIR, CORE_PDF ? 'alloflow-remediation-core-pdf.mcpb' : 'alloflow-remediation.mcpb');
const SBOM_PATH = path.join(OUT_DIR, 'SBOM.cdx.json');
const LEAN = process.argv.includes('--lean');
const ALLOW_UNVALIDATED = process.argv.includes('--allow-unvalidated');
const REQUIRE_OPTIONAL_ASSETS = process.argv.includes('--require-optional-assets');
const KEEP_STAGING = process.argv.includes('--keep-staging');
const MCPB_CLI_VERSION = '2.1.2';
const VERAPDF_CLI_REL = 'verapdf/verapdf-cli.jar';
const VERAPDF_CLI_BYTES = 16038834;
const VERAPDF_CLI_SHA256 = '287cc9c9757f99dcff4a2d39b68268245b48103fb6af443162d5a29df2afa332';

function assertVerapdfCliIntegrity(assetsRoot) {
  const jarPath = path.join(path.resolve(assetsRoot), 'verapdf', 'verapdf-cli.jar');
  if (!fs.existsSync(jarPath)) {
    throw new Error('Missing bundled veraPDF CLI JAR: ' + jarPath);
  }
  const st = fs.lstatSync(jarPath);
  if (st.isSymbolicLink() || !st.isFile() || st.size !== VERAPDF_CLI_BYTES) {
    throw new Error('Bundled veraPDF CLI JAR size mismatch or unsafe file: ' + jarPath);
  }
  const actual = crypto.createHash('sha256').update(fs.readFileSync(jarPath)).digest('hex');
  if (actual !== VERAPDF_CLI_SHA256) {
    throw new Error('Bundled veraPDF CLI JAR SHA-256 mismatch: expected ' + VERAPDF_CLI_SHA256 + ', got ' + actual);
  }
  return { path: jarPath, bytes: st.size, sha256: actual };
}

// zip_writer.cjs is required by the driver at load time — omitting it makes the packaged server
// fail to start, not merely lose a feature.
const SERVER_FILES = ['alloflow-remediation-mcp-stdio.cjs', 'mcp_tool_catalog.cjs', 'mcp_artifact_resources.cjs', 'mcp_evidence_sanitizers.cjs', 'mcp_day2_tool_handlers.cjs', 'mcp_document_tool_handlers.cjs', 'agent_core_stdio_security.cjs', 'remediation_headless_driver.cjs', 'driver_checkpoint_schema.cjs', 'driver_runtime_assets.cjs', 'driver_provider_transport.cjs', 'driver_html_transforms.cjs', 'remediation_node_exporters.cjs', 'offline_export_shims.cjs', 'remediation_pdf_core.cjs', 'remediation_chromium_pdf.cjs', 'remediation_acroform_overlay.cjs', 'remediation_fillable_form.cjs', 'xlsx_ooxml_extractor.cjs', 'remediation_visual_fidelity.cjs', 'remediation_batch_index.cjs', 'remediation_comprehensive_qa.cjs', 'remediation_compliance_exports.cjs', 'compliance_evidence_binder.cjs', 'multilingual_translation_kit.cjs', 'messy_pdf_heuristics.cjs', 'messy_pdf_auto_rescue.cjs', 'ocr_routing_policy.cjs', 'ocr_tessdata_manager.cjs', 'day2_intake_queue.cjs', 'review_workbench_builder.cjs', 'review_copy_side_by_side.cjs', 'review_telemetry_aggregator.cjs', 'review_hotspot_analyzer.cjs', 'decision_model_adapter.cjs', 'cms_adapters.cjs', 'cms_discovery_scanners.cjs', 'site_pdf_monitor.cjs', 'accessibility_tree_speech_dryrun.cjs', 'remediation_before_after.cjs', 'remediation_bundle_export.cjs', 'remediation_showcase_builder.cjs', 'remediation_google_intake.cjs', 'remediation_gemini_tts.cjs', 'remediation_active_content_sanitizer.cjs', 'zip_writer.cjs', 'remediation_narration.cjs', 'remediation_narration_plan.cjs', 'remediation_udl_reader_bar.cjs', 'accessible_html_edit.cjs', 'fact_review_core.cjs', 'scan_reading_corrections.cjs', 'pdf_annotations.cjs', 'remediation_verification.cjs', 'remediation_epub_validation.cjs', 'remediation_epub_archive.cjs', 'remediation_ace_worker.cjs', 'remediation_ace_browser.cjs', 'remediation_ace_playwright_runner.cjs', 'source_masthead_extractor.cjs', 'connector_version.cjs', 'README_REMEDIATION.md'];
// Standalone dev-tools companions shipped inside server/ so bundled review server and
// Title II evidence binder run cleanly outside a full repository checkout.
const DEV_TOOLS_SERVER_FILES = ['day2_review_server.cjs', 'validate_showcase_package.cjs'];
// The driver resolves this beside itself and verifies every byte against vendor/manifest.json.
// Omitting it produces a bundle that starts but fails as soon as a browser-backed tool runs.
const SERVER_DIRS = ['vendor'];
// document_exporters_module.js is the React-free ~245 KB bundle carrying AccessibleOfficeExport
// (DOCX/ODT), AltFormatExports (EPUB/DAISY/BRF), and DocumentNarrationExports. The ~2.1 MB
// browser UI module view_pdf_audit_module.js is intentionally excluded from packaged .mcpb assets.
const ASSET_FILES = ['accessibility_evidence_module.js', 'verification_policy_module.js', 'doc_builder_renderer_module.js', 'view_pdf_validator_module.js', 'doc_pipeline_module.js', 'ai_backend_module.js', 'document_exporters_module.js', 'audio_helpers_module.js', 'karaoke_audio_store_module.js', 'read_aloud_audio_service_module.js', 'read_aloud_artifact_audio_module.js', 'kokoro_tts_loader.js', 'piper_tts_loader.js', 'document_narration_text_module.js', 'lame.min.js', 'sre_loader.js', 'engine_runtime_integrity.json'];
const ASSET_DIRS = ['verapdf'];
// Vendored Stage 7 substitute TTF fonts (LiberationSans, Tinos, DejaVuSerif, DejaVuSansMono)
// and offline SRE 4.1.5 + locale mathmaps (sre-assets/). Optional so narrow sparse checkouts
// still stage cleanly while full checkouts and release builds bundle both directories offline.
const OPTIONAL_ASSET_DIRS = ['vendor/fonts/substitutes', 'sre-assets'];
const SKILL_DIRS = ['alloflow-pdf-remediation'];

function log(m) { process.stderr.write('[build-mcpb] ' + m + '\n'); }

function copyRecursive(src, dest) {
  fs.cpSync(src, dest, { recursive: true });
}

function safeJsonParse(raw) {
  return JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
}

// Compute exact byte-identical overlaps between desktop/mcp/vendor/* and
// runtime_assets/document/* so the staged .mcpb avoids shipping duplicate copies
// of pdfjs, pdf-lib, fontkit, pako, and tesseract while keeping hash-verified
// resolution via assetsAlias in staged server/vendor/manifest.json.
function computeVendorAssetAliasMap(repoRoot = REPO_ROOT, mcpDir = MCP_DIR) {
  const aliases = new Map();
  const vendorManifestPath = path.join(mcpDir, 'vendor', 'manifest.json');
  if (!fs.existsSync(vendorManifestPath)) return aliases;
  const vManifest = safeJsonParse(fs.readFileSync(vendorManifestPath, 'utf8'));
  if (!vManifest || vManifest.schema !== 1 || !Array.isArray(vManifest.files)) return aliases;
  const documentRuntime = require('./remediation_headless_driver.cjs').readDocumentRuntime(repoRoot);
  const byBytesAndSha256 = new Map();
  for (const rel of documentRuntime.sourceFiles) {
    if (!rel.startsWith('runtime_assets/document/') || !/^runtime_assets\/document\/[A-Za-z0-9._/-]+$/.test(rel) || rel.includes('..')) continue;
    const abs = path.join(repoRoot, ...rel.split('/'));
    if (!fs.existsSync(abs) || fs.lstatSync(abs).isSymbolicLink()) continue;
    const buf = fs.readFileSync(abs);
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    const key = buf.length + ':' + sha256;
    if (!byBytesAndSha256.has(key)) byBytesAndSha256.set(key, rel);
  }
  for (const entry of vManifest.files) {
    if (!entry || typeof entry.path !== 'string' || entry.normalization === 'lf') continue;
    if (!Number.isSafeInteger(entry.bytes) || !/^[a-f0-9]{64}$/.test(entry.sha256 || '')) continue;
    const match = byBytesAndSha256.get(entry.bytes + ':' + entry.sha256);
    if (match) aliases.set(entry.path, match);
  }
  return aliases;
}

function computeExpectedStagedVendorManifest({ corePdf = false, repoRoot = REPO_ROOT, mcpDir = MCP_DIR } = {}) {
  const vendorManifestPath = path.join(mcpDir, 'vendor', 'manifest.json');
  const vManifest = safeJsonParse(fs.readFileSync(vendorManifestPath, 'utf8'));
  if (!vManifest || vManifest.schema !== 1 || !Array.isArray(vManifest.files)) {
    throw new Error('Unsupported source vendor manifest: ' + vendorManifestPath);
  }
  const aliases = computeVendorAssetAliasMap(repoRoot, mcpDir);
  const out = Object.assign({}, vManifest);
  if (corePdf) out.profile = 'core-pdf';
  out.files = vManifest.files
    .filter((entry) => !(corePdf && entry && typeof entry.path === 'string' && entry.path.startsWith('epubcheck/')))
    .map((entry) => {
      const copy = Object.assign({}, entry);
      const alias = aliases.get(entry.path);
      if (alias) copy.assetsAlias = alias;
      return copy;
    });
  return out;
}

function pruneStagedNodeModules(nodeModulesDir) {
  const root = path.resolve(nodeModulesDir);
  if (!fs.existsSync(root)) return { filesRemoved: 0, bytesSaved: 0 };
  let filesRemoved = 0;
  let bytesSaved = 0;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && /\.(?:d\.[cm]?ts|[cm]?js\.map)$/i.test(entry.name)) {
        const size = fs.lstatSync(full).size;
        fs.unlinkSync(full);
        filesRemoved += 1;
        bytesSaved += size;
      }
    }
  };
  walk(root);
  return { filesRemoved, bytesSaved };
}

function materializeAndVerifyVendorBundle(vendorRoot, assetsRoot = null) {
  const root = path.resolve(vendorRoot);
  const assetsBase = assetsRoot ? path.resolve(assetsRoot) : null;
  const manifestPath = path.join(root, 'manifest.json');
  const manifest = safeJsonParse(fs.readFileSync(manifestPath, 'utf8'));
  if (!manifest || manifest.schema !== 1 || !Array.isArray(manifest.files) || !manifest.files.length) {
    throw new Error('Unsupported staged vendor manifest: ' + manifestPath);
  }
  const { normalizeVendorAssetBytes } = require('./remediation_headless_driver.cjs');
  const seen = new Set();
  for (const entry of manifest.files) {
    if (!entry || typeof entry.path !== 'string' || entry.path.startsWith('/') || entry.path.includes('..')
      || !/^[A-Za-z0-9._/-]+$/.test(entry.path) || seen.has(entry.path)
      || !Number.isSafeInteger(entry.bytes) || !/^[a-f0-9]{64}$/.test(entry.sha256)) {
      throw new Error('Unsafe staged vendor manifest entry: ' + JSON.stringify(entry));
    }
    seen.add(entry.path);
    if (typeof entry.assetsAlias === 'string') {
      if (!assetsBase) throw new Error('Staged vendor entry uses assetsAlias without assetsRoot: ' + entry.path);
      if (entry.assetsAlias.startsWith('/') || entry.assetsAlias.includes('..')
        || !/^runtime_assets\/document\/[A-Za-z0-9._/-]+$/.test(entry.assetsAlias)) {
        throw new Error('Unsafe staged vendor assetsAlias: ' + entry.assetsAlias);
      }
      const dupPath = path.resolve(root, entry.path);
      if (dupPath.startsWith(root + path.sep) && fs.existsSync(dupPath)) {
        throw new Error('Deduplicated vendor entry still present under vendor/: ' + entry.path);
      }
      const aliasAbs = path.resolve(assetsBase, ...entry.assetsAlias.split('/'));
      if (!aliasAbs.startsWith(assetsBase + path.sep)) throw new Error('Staged vendor assetsAlias escapes assets root: ' + entry.assetsAlias);
      const st = fs.lstatSync(aliasAbs);
      if (st.isSymbolicLink() || !st.isFile()) throw new Error('Staged vendor assetsAlias target is not a regular file: ' + entry.assetsAlias);
      const raw = fs.readFileSync(aliasAbs);
      const sha256 = crypto.createHash('sha256').update(raw).digest('hex');
      if (raw.length !== entry.bytes || sha256 !== entry.sha256) {
        throw new Error('Staged vendor assetsAlias target failed hash verification: ' + entry.assetsAlias);
      }
      continue;
    }
    const absolute = path.resolve(root, entry.path);
    if (!absolute.startsWith(root + path.sep)) throw new Error('Staged vendor entry escapes its root: ' + entry.path);
    const original = fs.readFileSync(absolute);
    const canonical = normalizeVendorAssetBytes(entry, original);
    if (!canonical.equals(original)) fs.writeFileSync(absolute, canonical);
    const sha256 = crypto.createHash('sha256').update(canonical).digest('hex');
    if (canonical.length !== entry.bytes || sha256 !== entry.sha256) {
      throw new Error('Staged vendor asset failed hash verification: ' + entry.path);
    }
  }
  return { files: seen.size, root };
}

function buildManifest() {
  // Derive tool metadata programmatically from mcp_tool_catalog.cjs so manifest.json
  // can never drift from the live server's default 50-tool registry.
  const { TOOLS } = require('./mcp_tool_catalog.cjs');
  const tools = TOOLS.map((t) => ({ name: t.name, description: t.description }));
  return {
    $schema: 'https://raw.githubusercontent.com/modelcontextprotocol/mcpb/main/schemas/mcpb-manifest-v0.4.schema.json',
    manifest_version: '0.4',
    name: 'alloflow-remediation',
    display_name: 'AlloFlow Document Accessibility',
    version: require('./connector_version.cjs'),
    description: 'Remediate PDFs (and DOCX/PPTX) for accessibility with AlloFlow\'s honesty-gated pipeline: audit, accessible-HTML rebuild, AI fix passes, tagged-PDF export, and independent PDF/UA-1 & PDF/UA-2 validation.',
    long_description: 'Runs the real AlloFlow remediation pipeline headlessly on your machine. Requires Node.js 22.12+ and a one-time Chromium download (plus Java 11+ for offline veraPDF and EPUBCheck validation). Full remediation defaults to the keyless agent bridge using your MCP client model, including resumable folders. Gemini is optional; deterministic tools remain available without a key (including offline Office/EPUB/DAISY/BRF exports, EPUBCheck + DAISY Ace validation, and veraPDF). Kokoro (English) and Piper (multilingual) can narrate the complete result locally in accessible or natural style; their first use downloads public voice models. A bundled remediation skill teaches supporting clients the safe sequence, privacy tiers, and honesty-reporting rules. Long runs use durable local job records and progress polling. See PRIVACY.md before processing student records. Results preserve AlloFlow\'s honesty surfaces: distribution verdict, sourced scores, fidelity notes, and a tagged PDF that only claims PDF/UA when it earned it.',
    author: { name: 'Aaron Pomeranz', url: 'https://github.com/Apomera' },
    homepage: 'https://apomera.github.io/AlloFlow/',
    documentation: 'https://github.com/Apomera/AlloFlow/blob/main/desktop/mcp/README_REMEDIATION.md',
    support: 'https://github.com/Apomera/AlloFlow/issues',
    repository: { type: 'git', url: 'https://github.com/Apomera/AlloFlow.git' },
    privacy_policies: ['https://github.com/Apomera/AlloFlow/blob/main/desktop/mcp/PRIVACY.md'],
    icon: 'icon.png',
    server: {
      type: 'node',
      entry_point: 'server/alloflow-remediation-mcp-stdio.cjs',
      mcp_config: {
        command: 'node',
        args: ['${__dirname}/server/alloflow-remediation-mcp-stdio.cjs'],
        env: {
          GEMINI_API_KEY: '${user_config.gemini_api_key}',
          ALLOFLOW_MCP_ALLOWED_ROOTS: '${user_config.allowed_roots}',
          ALLOFLOW_MCP_TOOLSETS: '${user_config.toolsets}',
          ALLOFLOW_MCP_MODEL_BACKEND: '${user_config.model_backend}',
          ALLOFLOW_MCP_JAVA_BIN: '${user_config.java_bin}',
          ALLOFLOW_MCP_ASSETS_DIR: '${__dirname}/assets',
          ALLOFLOW_MCP_SKILLS_DIR: '${__dirname}/skills',
          ALLOFLOW_MCP_NO_KEY_FILES: '1',
        },
      },
    },
    user_config: {
      allowed_roots: {
        type: 'directory',
        title: 'Allowed document folder',
        description: 'Recommended: restrict AlloFlow file reads and writes to a single documents folder so prompt injection in an audited file cannot reach unrelated files.',
        required: false,
      },
      gemini_api_key: {
        type: 'string',
        title: 'Gemini API key',
        description: 'From aistudio.google.com ("Get API key"; the free tier works). Documents you remediate are sent to the Gemini API under this key.',
        sensitive: true,
        required: false,
      },
      toolsets: {
        type: 'string',
        title: 'Optional toolsets / presets',
        description: 'Leave blank for the default 50 tools. Use quick (12 tools, ~12.6 KB) or auditor (12 tools, ~10.2 KB) for low-token setups, all,day2 (65 tools) for Day-2 intake & OCR, or all,day2,compliance (67 tools) to also enable Title II binder & OCR pack listing.',
        required: false,
      },
      model_backend: {
        type: 'string',
        title: 'Optional AI model backend',
        description: 'Leave blank for keyless client-model / Gemini mode, or set to vertex_express, openai_compat, ollama, or bedrock when using an institutional or local model backend.',
        required: false,
      },
      java_bin: {
        type: 'string',
        title: 'Optional Java executable path',
        description: 'Leave blank for automatic PATH & JDK auto-discovery (Eclipse Temurin, Zulu, Corretto, Homebrew), or set an explicit path to your java executable for offline veraPDF and EPUBCheck validation.',
        required: false,
      },
    },
    prompts: [
      {
        name: 'remediate-pdf-ua',
        description: 'Remediate a public PDF into accessible HTML and tagged PDF/UA with independent veraPDF and axe-core checks.',
        text: 'Audit and remediate the specified PDF using the local AlloFlow pipeline. Keep all outputs marked as unsigned drafts requiring human assistive-technology review, report exact veraPDF/axe/Equal Access counts, and never claim legal compliance certification.',
      },
      {
        name: 'run-day2-intake',
        description: 'Scan an intake folder, route messy/scanned docs fail-closed, generate WORKBENCH.html, and prep a formula-safe CMS CSV (requires ALLOFLOW_MCP_TOOLSETS=all,day2).',
        text: 'Requires ALLOFLOW_MCP_TOOLSETS=all,day2 (or all,day2,compliance for Title II binder & OCR pack inventory). Run the Day-2 runtime-prerequisite check first, then initialize or scan the specified intake workspace folder with fail-closed gates (OCR_PENDING, REQUIRES_RE_EXTRACTION, OCR_DRAFT_NEEDS_PROOFREAD), generate offline WORKBENCH.html, and preserve 3-stage human sign-off.',
      },
      {
        name: 'audit-showcase-package',
        description: 'Run a read-only pre-deploy accessibility, link, path-leak, and honesty check on an evidence package folder.',
        text: 'Audit the specified showcase directory read-only: confirm index/00_START_HERE parity, noindex headers, zero broken relative links, zero local host path leaks, zero files over 25 MiB, zero premature compliance claims, and formula-safe CSV manifests.',
      },
      {
        name: 'translate-multilingual-pack',
        description: 'Build accessible multilingual HTML drafts from clean source HTML with strict numeric, link, and RTL fidelity checks.',
        text: 'Translate the specified clean accessible HTML into the requested family languages, preserving headings, tables, signed numbers, dates, phone numbers, URLs, and logical RTL CSS for Arabic/Persian. Flag every language requiring native-speaker review.',
      },
    ],
    compatibility: { claude_desktop: '>=1.0.0', platforms: ['win32', 'darwin', 'linux'], runtimes: { node: '>=22.12.0' } },
    tools,
    keywords: ['accessibility', 'pdf', 'remediation', 'wcag', 'pdf-ua', 'education'],
    license: 'AGPL-3.0-or-later',
  };
}

function sha256FileStreaming(filePath) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile()) {
    throw new Error('Expected regular file to hash: ' + filePath);
  }
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) throw new Error('Expected regular file to hash: ' + filePath);
    const chunk = Buffer.allocUnsafe(1024 * 1024);
    let n = 0;
    while ((n = fs.readSync(fd, chunk, 0, chunk.length, null)) > 0) {
      hash.update(n === chunk.length ? chunk : chunk.subarray(0, n));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

function writeFileAtomicNoFollow(destPath, content) {
  try {
    const existing = fs.lstatSync(destPath);
    if (existing.isSymbolicLink() || existing.isDirectory()) {
      throw new Error('Refusing to overwrite symlink or directory: ' + destPath);
    }
  } catch (err) {
    if (!err || err.code !== 'ENOENT') throw err;
  }
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
  const tmpPath = destPath + '.tmp-' + process.pid + '-' + crypto.randomBytes(6).toString('hex');
  let fd = null;
  let renamed = false;
  try {
    fd = fs.openSync(tmpPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    let written = 0;
    while (written < buf.length) written += fs.writeSync(fd, buf, written, buf.length - written);
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    fd = null;
    fs.renameSync(tmpPath, destPath);
    renamed = true;
  } finally {
    if (fd !== null) { try { fs.closeSync(fd); } catch (_) {} }
    if (!renamed) { try { fs.unlinkSync(tmpPath); } catch (_) {} }
  }
}

// SHA256SUMS.txt beside the bundle, in the `sha256sum -c` format the release notes and pilot guide
// tell people to verify against. The GitHub release workflow publishes its own copy; this one lets a
// locally built bundle be shared with the same verification step.
function writeSha256Sums(bundlePath) {
  const digest = sha256FileStreaming(bundlePath);
  const sums = path.join(path.dirname(bundlePath), 'SHA256SUMS.txt');
  writeFileAtomicNoFollow(sums, digest + '  ' + path.basename(bundlePath) + '\n');
  return { path: sums, sha256: digest };
}

function assertServerFilesClosure(serverFiles = SERVER_FILES, mcpDir = MCP_DIR, extraServerFiles = DEV_TOOLS_SERVER_FILES) {
  const included = new Set([...serverFiles, ...(Array.isArray(extraServerFiles) ? extraServerFiles : [])]);
  const missing = [];
  for (const file of serverFiles) {
    if (!file.endsWith('.cjs')) continue;
    const full = path.join(mcpDir, file);
    if (!fs.existsSync(full)) continue;
    const src = fs.readFileSync(full, 'utf8');
    const localDeps = [];
    for (const m of src.matchAll(/require\(\s*['"]\.\/([^'"]+)['"]\s*\)/g)) localDeps.push(m[1]);
    for (const m of src.matchAll(/require\(\s*path\.join\(\s*__dirname\s*,\s*['"]([^'"]+)['"]\s*\)\s*\)/g)) localDeps.push(m[1]);
    for (const rawDep of localDeps) {
      const dep = (rawDep.endsWith('.cjs') || rawDep.endsWith('.js') || rawDep.endsWith('.json')) ? rawDep : (rawDep + '.cjs');
      if (dep.startsWith('vendor/') || dep.startsWith('runtime/') || dep.includes('/')) continue;
      if (!included.has(dep)) missing.push(file + ' -> ' + dep);
    }
  }
  if (missing.length) {
    throw new Error('SERVER_FILES is missing locally required server module(s): ' + missing.join(', '));
  }
  return { checked: serverFiles.length };
}

function stageBundle(stagingDir, options = {}) {
  const dest = path.resolve(stagingDir || STAGING);
  const corePdf = options && typeof options.corePdf === 'boolean' ? options.corePdf : CORE_PDF;
  assertServerFilesClosure(SERVER_FILES, MCP_DIR, DEV_TOOLS_SERVER_FILES);
  const documentRuntime = require('./remediation_headless_driver.cjs').readDocumentRuntime(REPO_ROOT);
  const vendorAliases = computeVendorAssetAliasMap(REPO_ROOT, MCP_DIR);
  // Preflight: every input must exist before we stage anything.
  const missing = []
    .concat(SERVER_FILES.filter((f) => !fs.existsSync(path.join(MCP_DIR, f))))
    .concat(DEV_TOOLS_SERVER_FILES.filter((f) => !fs.existsSync(path.join(REPO_ROOT, 'dev-tools', f))).map((f) => 'dev-tools/' + f))
    .concat(SERVER_DIRS.filter((d) => !fs.existsSync(path.join(MCP_DIR, d))))
    .concat(ASSET_FILES.filter((f) => !fs.existsSync(path.join(REPO_ROOT, f))))
    .concat(ASSET_DIRS.filter((d) => !fs.existsSync(path.join(REPO_ROOT, d))))
    .concat(SKILL_DIRS.filter((d) => !fs.existsSync(path.join(REPO_ROOT, 'agent_skills', d, 'SKILL.md'))).map((d) => 'agent_skills/' + d + '/SKILL.md'))
    .concat(!fs.existsSync(path.join(MCP_DIR, 'icon.png')) ? ['icon.png'] : [])
    .concat(!fs.existsSync(path.join(MCP_DIR, 'PRIVACY.md')) ? ['PRIVACY.md'] : [])
    .concat(!fs.existsSync(path.join(REPO_ROOT, 'LICENSE')) ? ['LICENSE'] : []);
  if (missing.length) throw new Error('MISSING bundle inputs: ' + missing.join(', '));

  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(path.join(dest, 'server'), { recursive: true });
  fs.mkdirSync(path.join(dest, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(dest, 'skills'), { recursive: true });

  for (const f of SERVER_FILES) copyRecursive(path.join(MCP_DIR, f), path.join(dest, 'server', f));
  for (const f of DEV_TOOLS_SERVER_FILES) copyRecursive(path.join(REPO_ROOT, 'dev-tools', f), path.join(dest, 'server', f));
  for (const f of ASSET_FILES) copyRecursive(path.join(REPO_ROOT, f), path.join(dest, 'assets', f));
  for (const d of ASSET_DIRS) {
    if (corePdf && d === 'verapdf') continue;
    copyRecursive(path.join(REPO_ROOT, d), path.join(dest, 'assets', d));
  }
  for (const d of OPTIONAL_ASSET_DIRS) {
    const srcDir = path.join(REPO_ROOT, d);
    if (!fs.existsSync(srcDir)) {
      if (REQUIRE_OPTIONAL_ASSETS) throw new Error('MISSING required release optional asset directory: ' + d);
      continue;
    }
    const dstDir = path.join(dest, 'assets', d);
    fs.mkdirSync(path.dirname(dstDir), { recursive: true });
    copyRecursive(srcDir, dstDir);
  }
  if (!corePdf) {
    assertVerapdfCliIntegrity(path.join(dest, 'assets'));
  }
  for (const f of documentRuntime.sourceFiles) {
    const target = path.join(dest, 'assets', f);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(REPO_ROOT, f), target);
  }
  require('./remediation_headless_driver.cjs').readDocumentRuntime(path.join(dest, 'assets'));
  for (const d of SERVER_DIRS) {
    if (d === 'vendor') {
      const srcVendor = path.join(MCP_DIR, 'vendor');
      const dstVendor = path.join(dest, 'server', 'vendor');
      fs.cpSync(srcVendor, dstVendor, {
        recursive: true,
        filter: (src) => {
          const rel = path.relative(srcVendor, src).replace(/\\/g, '/');
          if (!rel) return true;
          if (corePdf && /(?:^|\/)epubcheck(?:$|\/)/.test(rel)) return false;
          if (vendorAliases.has(rel)) return false;
          return true;
        },
      });
      const stagedManifest = computeExpectedStagedVendorManifest({ corePdf, repoRoot: REPO_ROOT, mcpDir: MCP_DIR });
      fs.writeFileSync(path.join(dstVendor, 'manifest.json'), JSON.stringify(stagedManifest, null, 2) + '\n', 'utf8');
    } else {
      copyRecursive(path.join(MCP_DIR, d), path.join(dest, 'server', d));
    }
  }
  // Git may leave a pre-.gitattributes Windows checkout with CRLF text while reporting a clean
  // worktree. Materialize the manifest-declared canonical package bytes and verify every staged
  // asset (including deduplicated assetsAlias targets) before packing.
  materializeAndVerifyVendorBundle(path.join(dest, 'server', 'vendor'), path.join(dest, 'assets'));
  for (const d of SKILL_DIRS) copyRecursive(path.join(REPO_ROOT, 'agent_skills', d), path.join(dest, 'skills', d));
  copyRecursive(path.join(MCP_DIR, 'icon.png'), path.join(dest, 'icon.png'));
  copyRecursive(path.join(MCP_DIR, 'PRIVACY.md'), path.join(dest, 'PRIVACY.md'));
  copyRecursive(path.join(REPO_ROOT, 'LICENSE'), path.join(dest, 'LICENSE'));
  const bundleNotices = path.join(MCP_DIR, 'THIRD_PARTY_NOTICES_BUNDLE.md');
  const vendorNotices = path.join(MCP_DIR, 'vendor', 'THIRD_PARTY_NOTICES.md');
  if (fs.existsSync(bundleNotices)) {
    copyRecursive(bundleNotices, path.join(dest, 'THIRD_PARTY_NOTICES.md'));
  } else if (fs.existsSync(vendorNotices)) {
    copyRecursive(vendorNotices, path.join(dest, 'THIRD_PARTY_NOTICES.md'));
  }
  fs.writeFileSync(path.join(dest, 'manifest.json'), JSON.stringify(buildManifest(), null, 2), 'utf8');
  return dest;
}

async function main() {
  // EPUBCheck is not in git: fetch (or copy from a local install) and hash-verify it first unless --core-pdf slim build.
  if (!CORE_PDF) {
    await require('./fetch_epubcheck.cjs').ensureEpubcheck();
  }
  stageBundle(STAGING);

  if (!LEAN) {
    log('installing pinned Playwright and Ace runtimes (browser downloads disabled)…');
    const runtimeManifest = JSON.parse(fs.readFileSync(path.join(MCP_DIR,'runtime','package.json'),'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    copyRecursive(path.join(MCP_DIR,'runtime','disabled-extract-zip'),path.join(STAGING,'disabled-extract-zip'));
    copyRecursive(path.join(MCP_DIR,'runtime','disabled-puppeteer'),path.join(STAGING,'disabled-puppeteer'));
    fs.writeFileSync(path.join(STAGING, 'package.json'), JSON.stringify({
      name: 'alloflow-remediation-mcpb', private: true, version: require('./connector_version.cjs'),
      engines: {node: '>=22.12.0'},
      dependencies: runtimeManifest.dependencies,
      overrides: runtimeManifest.overrides,
    }, null, 2), 'utf8');
    fs.copyFileSync(path.join(MCP_DIR,'runtime','package-lock.json'),path.join(STAGING,'package-lock.json'));
    // The official packer excludes conventional package-lock.json files. Keep
    // a byte-identical evidence copy that survives packing and is source-verified.
    fs.copyFileSync(path.join(MCP_DIR,'runtime','package-lock.json'),path.join(STAGING,'runtime-dependencies.lock.json'));
    const npmCiArgs = 'npm ci --omit=dev --ignore-scripts --install-links --no-audit --no-fund'.split(' ').slice(1);
    runNpmTool('npm', npmCiArgs, { cwd: STAGING, stdio: ['ignore', 'inherit', 'inherit'] });
    const pruned = pruneStagedNodeModules(path.join(STAGING, 'node_modules'));
    log('pruned ' + pruned.filesRemoved + ' type/sourcemap files from staged node_modules (-' + (pruned.bytesSaved / 1024 / 1024).toFixed(2) + ' MB)');
  } else {
    log('--lean: skipping node_modules; the host must be able to require(\'playwright\')');
  }

  // Pack. A .mcpb IS a zip with manifest.json at the root. Prefer the official
  // pinned CLI because it validates the manifest. Validation failures are release
  // failures, not evidence that the CLI is unavailable. A plain ZIP is available
  // only through an explicit development-only escape hatch.
  fs.rmSync(BUNDLE, { force: true });
  let packed = false;
  try {
    runNpmTool('npx', ['--yes', '@anthropic-ai/mcpb@' + MCPB_CLI_VERSION, 'pack', STAGING, BUNDLE], { stdio: ['ignore', 'inherit', 'inherit'] });
    packed = fs.existsSync(BUNDLE);
  } catch (error) {
    if (!ALLOW_UNVALIDATED) {
      log('ERROR: official MCPB validation/pack failed. No bundle was emitted.');
      log('Fix the manifest or toolchain failure; use --allow-unvalidated only for a local diagnostic ZIP that must not be distributed.');
      throw error;
    }
    log('--allow-unvalidated: official MCPB validation/pack failed; creating a diagnostic ZIP only');
  }
  if (!packed) {
    if (!ALLOW_UNVALIDATED) {
      throw new Error('Official MCPB CLI exited without producing the expected bundle.');
    }
    const zipTmp = BUNDLE + '.zip';
    fs.rmSync(zipTmp, { force: true });
    if (process.platform === 'win32') {
      const psExe = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
      const psQuote = (s) => "'" + String(s).replace(/'/g, "''") + "'";
      execFileSync(psExe, [
        '-NoProfile', '-NonInteractive', '-Command',
        'Compress-Archive -Path ' + psQuote(path.join(STAGING, '*')) + ' -DestinationPath ' + psQuote(zipTmp) + ' -Force',
      ], { stdio: ['ignore', 'inherit', 'inherit'], windowsHide: true });
    } else {
      execFileSync('zip', ['-qr', zipTmp, '.'], { cwd: STAGING, stdio: ['ignore', 'inherit', 'inherit'] });
    }
    fs.renameSync(zipTmp, BUNDLE);
  }
  const mb = (fs.statSync(BUNDLE).size / 1024 / 1024).toFixed(1);
  log((packed ? 'VALIDATED' : 'UNVALIDATED DIAGNOSTIC') + ' → ' + BUNDLE + ' (' + mb + ' MB)');
  log('extracting and boot-checking the emitted artifact...');
  const verifyArgs = [path.join(MCP_DIR, 'verify_mcpb_artifact.cjs'), BUNDLE];
  if (!LEAN && !CORE_PDF) verifyArgs.push('--require-playwright');
  else if (CORE_PDF) verifyArgs.push('--core-pdf');
  execFileSync(process.execPath, verifyArgs, { stdio: ['ignore', 'inherit', 'inherit'], windowsHide: true });
  const sums = writeSha256Sums(BUNDLE);
  const sbomOut = writeCycloneDxSbom(SBOM_PATH, { mcpDir: MCP_DIR, repoRoot: REPO_ROOT, profile: CORE_PDF ? 'core-pdf' : 'full-offline' });
  log('SHA256SUMS.txt → ' + sums.path + ' (' + sums.sha256 + ')');
  log('SBOM.cdx.json → ' + sbomOut.path + ' (' + sbomOut.components + ' components)');
  if (!KEEP_STAGING) {
    fs.rmSync(STAGING, { recursive: true, force: true });
    log('cleaned staging directory (pass --keep-staging to preserve for external audit/SBOM)');
  } else {
    log('--keep-staging: preserving ' + STAGING);
  }
  log('Install: Claude Desktop → Settings → Extensions → drag the .mcpb in; the Gemini API key field is optional and can be left blank for no-account tools.');
  log('First run on a fresh machine: ask Claude to run `remediation_setup` (one-time ~200MB Chromium download).');
  log('Claude Desktop provides the Node runtime for type:node MCPB extensions; other hosts need Node 22.12+ on PATH; veraPDF and EPUBCheck need a local Java runtime.');
}

// Guarded so the manifest can be imported and checked against the live tool registry without
// building a bundle as a side effect (tests/mcp_remediation_stdio_smoke.test.js pins that parity).
// Same require.main pattern as remediation_headless_driver.cjs's direct CLI.
function getBundleSourceFiles({ includeRuntime = true, corePdf = false } = {}) {
  const files = {};
  for (const file of SERVER_FILES) files['server/' + file] = path.join(MCP_DIR, file);
  for (const file of DEV_TOOLS_SERVER_FILES) files['server/' + file] = path.join(REPO_ROOT, 'dev-tools', file);
  const vendorManifestPath = path.join(MCP_DIR, 'vendor', 'manifest.json');
  const vendorAliases = computeVendorAssetAliasMap(REPO_ROOT, MCP_DIR);
  if (fs.existsSync(vendorManifestPath)) {
    const vManifest = safeJsonParse(fs.readFileSync(vendorManifestPath, 'utf8'));
    if (vManifest && vManifest.schema === 1 && Array.isArray(vManifest.files)) {
      // server/vendor/manifest.json is staged with assetsAlias stamps (and core-pdf filtering),
      // so verify_mcpb_artifact.cjs validates it canonically via computeExpectedStagedVendorManifest().
      for (const entry of vManifest.files) {
        if (!entry || typeof entry.path !== 'string' || entry.normalization === 'lf') continue;
        if (corePdf && entry.path.startsWith('epubcheck/')) continue;
        if (vendorAliases.has(entry.path)) continue;
        if (entry.path.startsWith('/') || entry.path.includes('..') || !/^[A-Za-z0-9._/-]+$/.test(entry.path)) continue;
        const abs = path.join(MCP_DIR, 'vendor', ...entry.path.split('/'));
        if (fs.existsSync(abs)) files['server/vendor/' + entry.path] = abs;
      }
    }
  }
  for (const file of ASSET_FILES) files['assets/' + file.replace(/\\/g, '/')] = path.join(REPO_ROOT, file);
  const walkOptionalDir = (absDir, relPrefix) => {
    for (const entry of fs.readdirSync(absDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.isSymbolicLink()) continue;
      const entryAbs = path.join(absDir, entry.name);
      const entryRel = relPrefix + '/' + entry.name;
      if (entry.isDirectory()) {
        walkOptionalDir(entryAbs, entryRel);
      } else if (entry.isFile()) {
        files[entryRel] = entryAbs;
      }
    }
  };
  for (const dir of OPTIONAL_ASSET_DIRS) {
    const srcDir = path.join(REPO_ROOT, dir);
    if (!fs.existsSync(srcDir)) continue;
    walkOptionalDir(srcDir, 'assets/' + dir);
  }
  for (const file of require('./remediation_headless_driver.cjs').readDocumentRuntime(REPO_ROOT).sourceFiles) {
    files['assets/' + file] = path.join(REPO_ROOT, file);
  }
  files['icon.png'] = path.join(MCP_DIR, 'icon.png');
  files['PRIVACY.md'] = path.join(MCP_DIR, 'PRIVACY.md');
  files['LICENSE'] = path.join(REPO_ROOT, 'LICENSE');
  const bundleNoticesSrc = path.join(MCP_DIR, 'THIRD_PARTY_NOTICES_BUNDLE.md');
  const noticesSrc = fs.existsSync(bundleNoticesSrc)
    ? bundleNoticesSrc
    : path.join(MCP_DIR, 'vendor', 'THIRD_PARTY_NOTICES.md');
  if (fs.existsSync(noticesSrc)) files['THIRD_PARTY_NOTICES.md'] = noticesSrc;
  for (const d of SKILL_DIRS) {
    const skillSrc = path.join(REPO_ROOT, 'agent_skills', d, 'SKILL.md');
    if (fs.existsSync(skillSrc)) files['skills/' + d + '/SKILL.md'] = skillSrc;
  }
  if (!corePdf) {
    const verapdfSrc = path.join(REPO_ROOT, 'verapdf', 'verapdf-cli.jar');
    if (fs.existsSync(verapdfSrc)) files['assets/' + VERAPDF_CLI_REL] = verapdfSrc;
  }
  if (includeRuntime) {
    for (const file of ['index.cjs', 'package.json', 'README.md']) {
      const source = path.join(MCP_DIR, 'runtime', 'disabled-extract-zip', file);
      files['disabled-extract-zip/' + file] = source;
      files['node_modules/extract-zip/' + file] = source;
      const puppSource = path.join(MCP_DIR, 'runtime', 'disabled-puppeteer', file);
      files['disabled-puppeteer/' + file] = puppSource;
      files['node_modules/puppeteer/' + file] = puppSource;
    }
    files['runtime-dependencies.lock.json'] = path.join(MCP_DIR, 'runtime', 'package-lock.json');
  }
  return files;
}
function generateCycloneDxSbom(opts = {}) {
  const mcpDir = opts.mcpDir ? path.resolve(opts.mcpDir) : MCP_DIR;
  const profile = opts.profile || 'full-offline';
  const safeParse = (raw) => JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
  const version = opts.version || require('./connector_version.cjs');
  const components = [];
  const seen = new Set();
  const pushComp = (comp) => {
    const key = `${comp.type}|${comp.name}|${comp.version || ''}`;
    if (seen.has(key)) return;
    seen.add(key);
    components.push(comp);
  };

  const runtimePkgPath = path.join(mcpDir, 'runtime', 'package.json');
  const runtimeLockPath = path.join(mcpDir, 'runtime', 'package-lock.json');
  const vendorManifestPath = path.join(mcpDir, 'vendor', 'manifest.json');
  let runtimeLicense = 'AGPL-3.0-or-later';
  if (fs.existsSync(runtimePkgPath)) {
    const pkg = safeParse(fs.readFileSync(runtimePkgPath, 'utf8'));
    if (pkg && typeof pkg.license === 'string') runtimeLicense = pkg.license;
  }
  if (fs.existsSync(runtimeLockPath)) {
    const lock = safeParse(fs.readFileSync(runtimeLockPath, 'utf8'));
    const packages = (lock && lock.packages && typeof lock.packages === 'object') ? lock.packages : {};
    for (const [pkgPath, meta] of Object.entries(packages)) {
      if (!pkgPath || !meta || typeof meta !== 'object') continue;
      if (profile === 'core-pdf' && /epubcheck/i.test(pkgPath)) continue;
      const name = meta.name || pkgPath.replace(/^.*node_modules\//, '');
      const ver = typeof meta.version === 'string' ? meta.version : 'unknown';
      const entry = {
        type: 'library',
        name,
        version: ver,
        purl: `pkg:npm/${name.startsWith('@') ? encodeURIComponent(name.split('/')[0]) + '/' + name.split('/')[1] : encodeURIComponent(name)}@${encodeURIComponent(ver)}`,
      };
      if (typeof meta.license === 'string' && meta.license.trim()) {
        entry.licenses = [{ license: { id: meta.license.trim() } }];
      }
      if (typeof meta.integrity === 'string' && /^sha512-/.test(meta.integrity)) {
        entry.hashes = [{ alg: 'SHA-512', content: Buffer.from(meta.integrity.slice(7), 'base64').toString('hex') }];
      }
      pushComp(entry);
    }
  }
  if (fs.existsSync(vendorManifestPath)) {
    const vm = safeParse(fs.readFileSync(vendorManifestPath, 'utf8'));
    const files = (vm && Array.isArray(vm.files)) ? vm.files : [];
    for (const f of files) {
      if (!f || typeof f.path !== 'string') continue;
      if (profile === 'core-pdf' && /epubcheck/i.test(f.path)) continue;
      const comp = {
        type: 'file',
        name: `vendor/${f.path}`,
        version: typeof f.version === 'string' ? f.version : String(version),
      };
      if (typeof f.sha256 === 'string' && /^[a-f0-9]{64}$/i.test(f.sha256)) {
        comp.hashes = [{ alg: 'SHA-256', content: f.sha256.toLowerCase() }];
      }
      if (typeof f.license === 'string' && f.license.trim()) {
        comp.licenses = [{ license: { id: f.license.trim() } }];
      }
      pushComp(comp);
    }
  }
  components.sort((a, b) => a.name.localeCompare(b.name) || String(a.version).localeCompare(String(b.version)));
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    version: 1,
    metadata: {
      timestamp: opts.timestamp || new Date().toISOString(),
      tools: [{ vendor: 'AlloFlow', name: 'build_mcpb.cjs', version: String(version) }],
      component: {
        type: 'application',
        name: profile === 'core-pdf' ? 'alloflow-remediation-core-pdf' : 'alloflow-remediation-mcpb',
        version: String(version),
        licenses: [{ license: { id: runtimeLicense } }],
      },
      properties: [{ name: 'alloflow:bundleProfile', value: profile }],
    },
    components,
  };
}

function writeCycloneDxSbom(outPath = SBOM_PATH, opts = {}) {
  const sbom = generateCycloneDxSbom(opts);
  writeFileAtomicNoFollow(outPath, JSON.stringify(sbom, null, 2) + '\n');
  return { path: outPath, components: sbom.components.length, sbom };
}

module.exports = { SERVER_FILES, DEV_TOOLS_SERVER_FILES, VERAPDF_CLI_BYTES, VERAPDF_CLI_SHA256, assertServerFilesClosure, assertVerapdfCliIntegrity, computeVendorAssetAliasMap, computeExpectedStagedVendorManifest, pruneStagedNodeModules, buildManifest, stageBundle, materializeAndVerifyVendorBundle, writeSha256Sums, getBundleSourceFiles, generateCycloneDxSbom, writeCycloneDxSbom };
if (require.main === module) main().catch((error) => { console.error('[build-mcpb] ERROR: ' + (error && error.stack || error)); process.exitCode = 1; });

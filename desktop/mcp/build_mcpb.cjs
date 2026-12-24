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
const SERVER_FILES = ['alloflow-remediation-mcp-stdio.cjs', 'mcp_tool_catalog.cjs', 'agent_core_stdio_security.cjs', 'remediation_headless_driver.cjs', 'remediation_node_exporters.cjs', 'offline_export_shims.cjs', 'remediation_pdf_core.cjs', 'remediation_chromium_pdf.cjs', 'remediation_acroform_overlay.cjs', 'remediation_fillable_form.cjs', 'xlsx_ooxml_extractor.cjs', 'remediation_visual_fidelity.cjs', 'remediation_batch_index.cjs', 'remediation_comprehensive_qa.cjs', 'remediation_compliance_exports.cjs', 'compliance_evidence_binder.cjs', 'multilingual_translation_kit.cjs', 'messy_pdf_heuristics.cjs', 'messy_pdf_auto_rescue.cjs', 'ocr_routing_policy.cjs', 'ocr_tessdata_manager.cjs', 'day2_intake_queue.cjs', 'review_workbench_builder.cjs', 'review_copy_side_by_side.cjs', 'review_telemetry_aggregator.cjs', 'review_hotspot_analyzer.cjs', 'decision_model_adapter.cjs', 'cms_adapters.cjs', 'cms_discovery_scanners.cjs', 'site_pdf_monitor.cjs', 'accessibility_tree_speech_dryrun.cjs', 'remediation_before_after.cjs', 'remediation_bundle_export.cjs', 'remediation_showcase_builder.cjs', 'remediation_google_intake.cjs', 'remediation_gemini_tts.cjs', 'remediation_active_content_sanitizer.cjs', 'zip_writer.cjs', 'remediation_narration.cjs', 'remediation_narration_plan.cjs', 'remediation_udl_reader_bar.cjs', 'accessible_html_edit.cjs', 'fact_review_core.cjs', 'scan_reading_corrections.cjs', 'pdf_annotations.cjs', 'remediation_verification.cjs', 'remediation_epub_validation.cjs', 'remediation_epub_archive.cjs', 'remediation_ace_worker.cjs', 'remediation_ace_browser.cjs', 'remediation_ace_playwright_runner.cjs', 'source_masthead_extractor.cjs', 'connector_version.cjs', 'README_REMEDIATION.md'];
// The driver resolves this beside itself and verifies every byte against vendor/manifest.json.
// Omitting it produces a bundle that starts but fails as soon as a browser-backed tool runs.
const SERVER_DIRS = ['vendor'];
// document_exporters_module.js is the React-free ~245 KB bundle carrying AccessibleOfficeExport
// (DOCX/ODT), AltFormatExports (EPUB/DAISY/BRF), and DocumentNarrationExports. view_pdf_audit_module.js
// remains included for legacy fallback/browser tooling parity.
const ASSET_FILES = ['accessibility_evidence_module.js', 'verification_policy_module.js', 'doc_builder_renderer_module.js', 'view_pdf_validator_module.js', 'doc_pipeline_module.js', 'ai_backend_module.js', 'document_exporters_module.js', 'view_pdf_audit_module.js', 'audio_helpers_module.js', 'karaoke_audio_store_module.js', 'read_aloud_audio_service_module.js', 'read_aloud_artifact_audio_module.js', 'kokoro_tts_loader.js', 'piper_tts_loader.js', 'document_narration_text_module.js', 'lame.min.js', 'sre_loader.js', 'engine_runtime_integrity.json'];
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

function materializeAndVerifyVendorBundle(vendorRoot) {
  const root = path.resolve(vendorRoot);
  const manifestPath = path.join(root, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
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
  // Tool metadata mirrors the server's registry (names + one-line summaries). Parity with the
  // real registry is PINNED by tests/mcp_remediation_stdio_smoke.test.js — this list silently
  // omitted remediation_setup until 2026-07-28, so the installed bundle advertised a tool set
  // the server did not have.
  const tools = [
    { name: 'remediation_capabilities', description: 'Report whether this machine can run PDF remediation (key, Chromium, assets). Read-only.' },
    { name: 'remediation_verify_key', description: 'Test whether the configured Gemini key actually works. Sends no document content and spends no generation quota; returns setup steps when no key or an invalid key is found.' },
    { name: 'remediation_selftest', description: 'Prove the install can actually remediate: real pipeline, scripted local model, no API key or quota.' },
    { name: 'generate_resource_pack', description: "Generate the normal app's student/teacher resource-pack HTML from app-shaped JSON. No API key." },
    { name: 'remediation_setup', description: 'One-time Chromium download via Playwright. Idempotent; needs no API key.' },
    { name: 'pdf_audit', description: 'Accessibility audit of a local PDF/DOCX/PPTX: score, issues, scanned detection, language.' },
    { name: 'pdf_validate_ua', description: 'Independent PDF/UA-1 (ISO 14289-1) validation via veraPDF. Needs no API key.' },
    { name: 'pdf_release_held_tagged_pdf', description: 'Release a held tagged PDF after a real person has checked every listed word. Needs no API key.' },
    { name: 'outline_accessible_html', description: 'List the headings, images, tables and landmarks of an accessible HTML file with ids, so a person can say what to change. No API key.' },
    { name: 'edit_accessible_html', description: 'Change heading levels, alt text, table headers, language, reading order or delete a leftover page number, as the person asked. Never rewords. No API key.' },
    { name: 'pdf_read_annotations', description: 'List the comments a person left on a PDF (highlights, notes, text boxes) with the words they mark and the HTML element they point at. No API key.' },
    { name: 'pdf_finalize_edited_html_start', description: 'The same finalize as a background job, for long documents. No API key.' },
    { name: 'pdf_finalize_edited_html', description: 'Build the tagged PDF from the original and an accessible version a person edited and approved. Needs no API key.' },
    { name: 'pdf_remediate', description: 'Full remediation (synchronous): accessible HTML + tagged PDF + honesty-checked verdict.' },
    { name: 'pdf_remediate_start', description: 'Start a remediation as a background job; returns a job id immediately.' },
    { name: 'pdf_batch_audit_start', description: 'Background job auditing a whole folder into one triage scoreboard (JSON + CSV). The cheap pass before remediating.' },
    { name: 'pdf_batch_remediate_start', description: 'Background job remediating every PDF in a folder, continuing past per-file failures.' },
    { name: 'pdf_remediate_from_scoreboard_start', description: 'Remediate only the documents a triage scoreboard flagged (default: the needs-work band).' },
    { name: 'export_accessible_office', description: 'Convert accessible HTML into an accessible Word (.docx) or OpenDocument (.odt) file. No API key.' },
    { name: 'export_alt_format', description: 'Convert accessible HTML into ePub 3, DAISY 3, Grade 1 Braille (.brf), a Before/After screen-reader diff, or a multi-format accessible bundle (including Large Print HTML). No API key, packages offline.' },
    { name: 'fix_contrast', description: 'Deterministic WCAG colour-contrast repair on accessible HTML. No API key.' },
    { name: 'generate_conformance_report', description: "AlloFlow's own Accessibility Conformance Report as HTML, from an axe audit and an optional veraPDF verdict. No API key." },
    { name: 'transcribe_media', description: 'Transcribe local audio/video into an accessible transcript (speech, visual, dual or synthesis). Needs an API key.' },
    { name: 'translate_accessible_html', description: 'Translate accessible HTML into another language, preserving structure and protecting embedded images. Needs an API key.' },
    { name: 'describe_images', description: 'Vision pass that writes alt text for images in accessible HTML, classifying equations, charts and decorative chrome. Needs an API key.' },
    { name: 'audit_two_engines', description: 'Audit HTML with axe-core AND IBM Equal Access and report where they disagree. No API key.' },
    { name: 'check_document_structure', description: 'Heading-hierarchy check (skipped levels) plus plain-text extraction. No API key.' },
    { name: 'redact_document', description: 'Remove named PII strings from accessible HTML and verify nothing survived. No API key.' },
    { name: 'extract_document_text', description: 'Deterministic text extraction from DOCX, PPTX, XLSX or PDF. No API key.' },
    { name: 'detect_form_fields', description: 'Find fillable blanks in accessible HTML and flag unlabelled ones. No API key.' },
    { name: 'apply_form_fields', description: 'Convert accepted blanks into labelled form inputs. No API key.' },
    { name: 'simplify_accessible_html', description: 'Rewrite accessible HTML in plain language, preserving structure. Needs an API key.' },
    { name: 'remediation_job_status', description: 'Job state plus recent pipeline telemetry lines. Read-only.' },
    { name: 'remediation_job_result', description: 'The completed job\'s summary (per-file for batches). Read-only.' },
    { name: 'remediation_job_cancel', description: 'Cancel a queued job or kill the running one.' },
    { name: 'remediation_job_diagnostics', description: 'Numbers-only run diagnostics: per-call ledger, throttle events, constants. Never document content.' },
    { name: 'audit_html', description: 'Accessibility audit (AI review + axe-core + IBM Equal Access) of a local HTML file. Never fetches URLs.' },
    { name: 'pdf_remediate_agent_start', description: "Full remediation with the MCP client's own model as the engine — no Gemini key, no Gemini egress; prompts surface to the client conversation." },
    { name: 'remediation_agent_requests', description: 'Fetch the agent-bridge run state and pending model requests (long-poll; vision requests include page images).' },
    { name: 'remediation_agent_respond', description: 'Answer one pending agent-bridge model request with the reply text.' },
    { name: 'remediation_agent_cancel', description: 'Cancel the agent-bridge run; written outputs stay.' },
  ];
  tools.push(
    {name:'document_narration_preflight',description:'Check local narration language routes and readiness for a document or folder without model downloads.'},
    {name:'document_narration_voices',description:'Discover local voices, languages, localized narration modes and model cards.'},
    {name:'remediation_agent_runs',description:'Find saved keyless and narration runs for recovery after restart.'},
    {name:'document_narrate_start',description:'Complete Kokoro/Piper local narration (or opt-in Gemini TTS): accessible or natural, with audio files, HTML playback and read-along EPUB.'},
    {name:'remediation_agent_resume',description:'Resume a saved keyless document, folder or narration run.'},
    {name:'remediation_agent_respond_batch',description:'Answer several pending client-model requests and fetch the next work.'},
    {name:'check_document_facts',description:'Extract numbered blocks, privacy sensitivity and arithmetic/date flags from accessible HTML, or validate and save candidate fact flags for human review. No API key.'},
    {name:'apply_text_correction',description:'Apply one human-confirmed wording correction to accessible HTML and write a hash-bound edit log. Requires explicit person confirmation or elicitation. No API key.'},
    {name:'pdf_remediate_build_batch_index',description:'Generate a self-contained WCAG 2.2 AA searchable Batch Review Hub (00_START_HERE.html + index.html + README.txt, plus optional BEFORE_AFTER_DEMO.html and REQUEST_ACCESSIBLE_COPY.html) from remediated documents on disk. Offline; no API key.'}
  );
  return {
    $schema: 'https://raw.githubusercontent.com/modelcontextprotocol/mcpb/main/schemas/mcpb-manifest-v0.4.schema.json',
    manifest_version: '0.4',
    name: 'alloflow-remediation',
    display_name: 'AlloFlow Document Accessibility',
    version: require('./connector_version.cjs'),
    description: 'Remediate PDFs (and DOCX/PPTX) for accessibility with AlloFlow\'s honesty-gated pipeline: audit, accessible-HTML rebuild, AI fix passes, tagged-PDF export, and independent PDF/UA-1 validation.',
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
        title: 'Optional toolsets',
        description: 'Leave blank for the default 50 tools, or set to all,day2 to enable Day-2 intake, auto-rescue, local OCR, and runtime-prerequisite doctor tools.',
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
        description: 'Scan an intake folder, route messy/scanned docs fail-closed, generate WORKBENCH.html, and prep a formula-safe CMS CSV.',
        text: 'Run the Day-2 runtime-prerequisite check first, then initialize or scan the specified intake workspace folder with fail-closed gates (OCR_PENDING, REQUIRES_RE_EXTRACTION, OCR_DRAFT_NEEDS_PROOFREAD), generate offline WORKBENCH.html, and preserve 3-stage human sign-off.',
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

// SHA256SUMS.txt beside the bundle, in the `sha256sum -c` format the release notes and pilot guide
// tell people to verify against. The GitHub release workflow publishes its own copy; this one lets a
// locally built bundle be shared with the same verification step.
function writeSha256Sums(bundlePath) {
  const digest = crypto.createHash('sha256').update(fs.readFileSync(bundlePath)).digest('hex');
  const sums = path.join(path.dirname(bundlePath), 'SHA256SUMS.txt');
  fs.writeFileSync(sums, digest + '  ' + path.basename(bundlePath) + '\n', 'utf8');
  return { path: sums, sha256: digest };
}

function assertServerFilesClosure(serverFiles = SERVER_FILES, mcpDir = MCP_DIR) {
  const included = new Set(serverFiles);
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

function stageBundle(stagingDir) {
  const dest = path.resolve(stagingDir || STAGING);
  assertServerFilesClosure(SERVER_FILES, MCP_DIR);
  const documentRuntime = require('./remediation_headless_driver.cjs').readDocumentRuntime(REPO_ROOT);
  // Preflight: every input must exist before we stage anything.
  const missing = []
    .concat(SERVER_FILES.filter((f) => !fs.existsSync(path.join(MCP_DIR, f))))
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
  for (const d of SERVER_DIRS) {
    if (CORE_PDF && d === 'vendor') {
      const dstVendor = path.join(dest, 'server', 'vendor');
      fs.cpSync(path.join(MCP_DIR, 'vendor'), dstVendor, {
        recursive: true,
        filter: (src) => !/(?:^|[\\/])epubcheck(?:$|[\\/])/.test(path.relative(path.join(MCP_DIR, 'vendor'), src)),
      });
      const vManifestPath = path.join(dstVendor, 'manifest.json');
      const vManifest = JSON.parse(fs.readFileSync(vManifestPath, 'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (vManifest && vManifest.schema === 1 && Array.isArray(vManifest.files)) {
        vManifest.profile = 'core-pdf';
        vManifest.files = vManifest.files.filter((entry) => entry && typeof entry.path === 'string' && !entry.path.startsWith('epubcheck/'));
        fs.writeFileSync(vManifestPath, JSON.stringify(vManifest, null, 2) + '\n', 'utf8');
      }
    } else {
      copyRecursive(path.join(MCP_DIR, d), path.join(dest, 'server', d));
    }
  }
  // Git may leave a pre-.gitattributes Windows checkout with CRLF text while reporting a clean
  // worktree. Materialize the manifest-declared canonical package bytes and verify every staged
  // asset before packing; executable assets remain byte-exact and are never normalized.
  materializeAndVerifyVendorBundle(path.join(dest, 'server', 'vendor'));
  for (const f of ASSET_FILES) copyRecursive(path.join(REPO_ROOT, f), path.join(dest, 'assets', f));
  for (const d of ASSET_DIRS) {
    if (CORE_PDF && d === 'verapdf') continue;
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
  if (!CORE_PDF) {
    assertVerapdfCliIntegrity(path.join(dest, 'assets'));
  }
  for (const f of documentRuntime.sourceFiles) {
    const target = path.join(dest, 'assets', f);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(REPO_ROOT, f), target);
  }
  require('./remediation_headless_driver.cjs').readDocumentRuntime(path.join(dest, 'assets'));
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
  const vendorManifestPath = path.join(MCP_DIR, 'vendor', 'manifest.json');
  if (fs.existsSync(vendorManifestPath)) {
    const vManifest = JSON.parse(fs.readFileSync(vendorManifestPath, 'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    if (vManifest && vManifest.schema === 1 && Array.isArray(vManifest.files)) {
      if (!corePdf) files['server/vendor/manifest.json'] = vendorManifestPath;
      for (const entry of vManifest.files) {
        if (!entry || typeof entry.path !== 'string' || entry.normalization === 'lf') continue;
        if (corePdf && entry.path.startsWith('epubcheck/')) continue;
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
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(sbom, null, 2) + '\n', 'utf8');
  return { path: outPath, components: sbom.components.length, sbom };
}

module.exports = { SERVER_FILES, VERAPDF_CLI_BYTES, VERAPDF_CLI_SHA256, assertServerFilesClosure, assertVerapdfCliIntegrity, buildManifest, stageBundle, materializeAndVerifyVendorBundle, writeSha256Sums, getBundleSourceFiles, generateCycloneDxSbom, writeCycloneDxSbom };
if (require.main === module) main().catch((error) => { console.error('[build-mcpb] ERROR: ' + (error && error.stack || error)); process.exitCode = 1; });
